// Estrellas de restauración perdidas (14 dic 2026).
// Hasta este arreglo, si la app abría sin poder leer la cuenta (señal débil,
// Firebase lento), guardaba racha_estrellas = 1 encima del saldo real.
// Esta función, solo para la cuenta administradora:
//  - «revisar»: calcula el saldo esperado de cada cuenta y lista a quienes
//    tienen menos. NO escribe nada.
//  - «devolver»: solo con confirmación explícita y para las cuentas elegidas;
//    vuelve a calcular en una transacción y nunca baja un saldo.
// Saldo esperado = 1 (bienvenida) + estrellas ganadas (racha_recompensas
// semana_*/mes_*) − días restaurados con estrella (racha_restaurados).
// Antes del 28 oct 2026 el saldo tenía tope 3: en cuentas antiguas el cálculo
// puede dar de más; por eso se informan aparte las ganadas antes de esa fecha.
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
const FIN_TOPE = Date.UTC(2026, 9, 28, 12); // 28 oct 2026: se quitó el tope de 3

function json(body, status = 200) { return new Response(JSON.stringify(body), { status, headers }); }
function fallo(message, status = 400) { const e = new Error(message); e.status = status; return e; }

function adminApp() {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw fallo('La herramienta administrativa aún no está configurada en el servidor.', 503);
  let cuenta;
  try { cuenta = JSON.parse(raw); } catch { throw fallo('La credencial administrativa de Firebase no tiene un formato válido.', 503); }
  return initializeApp({ credential: cert(cuenta) });
}

async function requireAdmin(req) {
  const authorization = req.headers.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) throw fallo('La solicitud no tiene una sesión autenticada.', 401);
  const app = adminApp();
  let decoded;
  try { decoded = await getAuth(app).verifyIdToken(token); } catch { throw fallo('La sesión no pudo verificarse. Inicia sesión nuevamente.', 401); }
  const permitido = String(process.env.STARS_RACHA_ADMIN_UID || '').trim();
  if (!permitido) throw fallo('Falta definir la cuenta administradora en el servidor.', 503);
  if (decoded.uid !== permitido) throw fallo('Tu cuenta no está autorizada para esta herramienta.', 403);
  return { app, adminUid: decoded.uid, adminEmail: decoded.email || '' };
}

function marcaTiempo(valor) {
  const n = Number(valor);
  if (Number.isFinite(n) && n > 0) return n;
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}/.test(valor)) return Date.parse(valor.slice(0, 10) + 'T12:00:00Z');
  return 0;
}

export function calcularSaldo(data) {
  const recompensas = data.racha_recompensas && typeof data.racha_recompensas === 'object' ? data.racha_recompensas : {};
  const claves = Object.keys(recompensas).filter(k => /^(semana|mes)_/.test(k));
  // Dato antiguo: primer_mes sin su clave mes_AAAA-MM también fue una estrella.
  const primerMes = String(recompensas.primer_mes || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(primerMes) && !recompensas['mes_' + primerMes.slice(0, 7)]) claves.push('primer_mes');
  const ganadas = claves.length;
  const ganadasAntesTope = claves.filter(k => { const t = marcaTiempo(recompensas[k]); return t && t < FIN_TOPE; }).length;
  const restaurados = data.racha_restaurados && typeof data.racha_restaurados === 'object' ? Object.keys(data.racha_restaurados).length : 0;
  const actual = Math.max(0, Number.parseInt(data.racha_estrellas, 10) || 0);
  const esperado = Math.max(0, 1 + ganadas - restaurados);
  return { actual, esperado, faltan: Math.max(0, esperado - actual), ganadas, ganadasAntesTope, restaurados };
}

async function correosDe(auth, uids) {
  const mapa = {};
  for (let i = 0; i < uids.length; i += 100) {
    const lote = uids.slice(i, i + 100).map(uid => ({ uid }));
    const r = await auth.getUsers(lote);
    r.users.forEach(u => { mapa[u.uid] = { email: u.email || '', nombre: u.displayName || '' }; });
  }
  return mapa;
}

export default async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  try {
    let body;
    try { body = await req.json(); } catch { throw fallo('La solicitud no tiene un formato válido.'); }
    const accion = String(body?.action || '');
    if (!['revisar', 'devolver'].includes(accion)) throw fallo('Acción no permitida.');
    const admin = await requireAdmin(req);
    const db = getFirestore(admin.app);
    const auth = getAuth(admin.app);

    if (accion === 'revisar') {
      const snap = await db.collection('usuarios').get();
      const casos = [];
      snap.forEach(doc => {
        const s = calcularSaldo(doc.data() || {});
        if (s.faltan > 0) casos.push({ uid: doc.id, ...s });
      });
      const datos = await correosDe(auth, casos.map(c => c.uid));
      casos.forEach(c => Object.assign(c, datos[c.uid] || { email: '', nombre: '' }));
      casos.sort((a, b) => b.faltan - a.faltan || a.email.localeCompare(b.email));
      return json({ cuentasRevisadas: snap.size, afectadas: casos.length, estrellasFaltantes: casos.reduce((n, c) => n + c.faltan, 0), casos });
    }

    // devolver
    if (body?.confirmacion !== 'DEVOLVER') throw fallo('Confirma explícitamente la devolución antes de aplicarla.');
    const uids = Array.isArray(body?.uids) ? [...new Set(body.uids.map(String))].filter(Boolean) : [];
    if (!uids.length) throw fallo('No hay cuentas elegidas.');
    if (uids.length > 2000) throw fallo('Demasiadas cuentas en una sola solicitud.');
    const ahora = Date.now();
    const resultados = [];
    for (const uid of uids) {
      const ref = db.collection('usuarios').doc(uid);
      const auditRef = db.collection('auditoria_racha').doc();
      const r = await db.runTransaction(async t => {
        const snap = await t.get(ref);
        if (!snap.exists) return { uid, ok: false, motivo: 'sin_datos' };
        const s = calcularSaldo(snap.data() || {});
        if (s.faltan <= 0) return { uid, ok: true, devueltas: 0, antes: s.actual, despues: s.actual };
        t.set(ref, { racha_estrellas: s.esperado, racha_estrellas_devueltas: { [String(ahora)]: { antes: s.actual, despues: s.esperado, auditoriaId: auditRef.id } } }, { merge: true });
        t.set(auditRef, {
          tipo: 'devolucion_estrellas_perdidas', administradoEn: ahora,
          administrador: { uid: admin.adminUid, email: admin.adminEmail }, persona: { uid },
          antes: { estrellas: s.actual }, despues: { estrellas: s.esperado },
          calculo: { ganadas: s.ganadas, ganadasAntesTope: s.ganadasAntesTope, restaurados: s.restaurados }
        });
        return { uid, ok: true, devueltas: s.faltan, antes: s.actual, despues: s.esperado };
      });
      resultados.push(r);
    }
    return json({ ok: true, cuentas: resultados.length, estrellasDevueltas: resultados.reduce((n, r) => n + (r.devueltas || 0), 0), resultados });
  } catch (error) {
    console.error('revisar-estrellas-racha', error);
    return json({ error: error?.message || 'No se pudo procesar la solicitud.' }, error?.status || 500);
  }
}
