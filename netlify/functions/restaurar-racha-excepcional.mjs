import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers });
}

function configurationError(message) {
  const error = new Error(message);
  error.status = 503;
  return error;
}

function adminApp() {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw configurationError('La restauración administrativa aún no está configurada en el servidor.');
  let serviceAccount;
  try {
    serviceAccount = JSON.parse(raw);
  } catch {
    throw configurationError('La credencial administrativa de Firebase no tiene un formato válido.');
  }
  return initializeApp({ credential: cert(serviceAccount) });
}

function requestError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function cleanEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw requestError('Ingresa un correo válido.');
  return email;
}

function cleanDate(value) {
  const date = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw requestError('Ingresa una fecha válida.');
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw requestError('Ingresa una fecha válida.');
  }
  return date;
}

function allStepsComplete(data, date) {
  const steps = data[`pasos_${date}`];
  return [0, 1, 2, 3, 4].every(step => steps?.[step] === '1');
}

async function requireAdmin(req) {
  const authorization = req.headers.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) throw requestError('La solicitud no tiene una sesión autenticada.', 401);

  const app = adminApp();
  let decoded;
  try {
    decoded = await getAuth(app).verifyIdToken(token);
  } catch {
    throw requestError('La sesión no pudo verificarse. Inicia sesión nuevamente.', 401);
  }

  const allowedUid = String(process.env.STARS_RACHA_ADMIN_UID || '').trim();
  if (!allowedUid) throw configurationError('Falta definir la cuenta administradora en el servidor.');
  if (decoded.uid !== allowedUid) throw requestError('Tu cuenta no está autorizada para corregir rachas.', 403);
  return { app, adminUid: decoded.uid, adminEmail: decoded.email || '' };
}

function createCase({ user, data, date }) {
  const invalidated = Boolean(data.racha_invalidos?.[date]);
  const completed = allStepsComplete(data, date);
  const restored = Boolean(data.racha_restaurados?.[date]);
  let message = 'El día aún no estaba completo.';
  if (completed && invalidated) message = 'El día estaba completo, pero marcado como inválido.';
  else if (completed && restored) message = 'El día ya figuraba como restaurado con estrella.';
  else if (completed) message = 'El día ya contaba como completo.';
  return { fecha: date, completado: completed, invalido: invalidated, restaurado: restored, elegible: true, mensaje: message };
}

function hoyBogota() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

// 26 dic 2026: varias fechas a la vez. La app vieja sigue mandando una sola en «fecha».
export function cleanDates(body, hoy = hoyBogota()) {
  const lista = Array.isArray(body?.fechas) ? body.fechas : [body?.fecha];
  const fechas = [...new Set(lista.map(cleanDate))].sort();
  if (!fechas.length) throw requestError('Elige al menos un día.');
  if (fechas.length > 62) throw requestError('Son demasiados días a la vez: máximo 62.');
  if (fechas[fechas.length - 1] > hoy) throw requestError('No se puede restaurar un día que todavía no ha llegado.');
  return fechas;
}

// Solo dice qué días cuentan para la racha. No devuelve nada de lo que la persona escribió.
export function calendario(data) {
  const fechas = new Set();
  Object.keys(data).forEach(k => { const m = /^pasos_(\d{4}-\d{2}-\d{2})$/.exec(k); if (m) fechas.add(m[1]); });
  const dias = {};
  fechas.forEach(f => {
    const n = [0, 1, 2, 3, 4].filter(p => data[`pasos_${f}`]?.[p] === '1').length;
    const cuenta = n === 5 && (!data.racha_invalidos?.[f] || Boolean(data.racha_restaurados?.[f]));
    if (cuenta) dias[f] = data.racha_restaurados?.[f] || data.racha_excepciones_admin?.[f] ? 'restaurado' : 'completo';
    else if (n) dias[f] = 'falta';
  });
  return dias;
}

// Los mapas se escriben completos con update(): con set+merge Firestore no borra las fechas quitadas,
// y un día inválido seguía sin contar cuando la persona tenía otros días inválidos.
export function cambiosRestauracion(fresh, fechas, { now, adminUid, auditorias, reponerEstrella }) {
  const invalid = { ...(fresh.racha_invalidos || {}) };
  const restored = { ...(fresh.racha_restaurados || {}) };
  const reviews = { ...(fresh.racha_revisiones || {}) };
  const overrides = { ...(fresh.racha_excepciones_admin || {}) };
  const cambios = {};
  fechas.forEach(date => {
    delete invalid[date];
    delete restored[date];
    cambios[`pasos_${date}`] = { ...(fresh[`pasos_${date}`] || {}), 0: '1', 1: '1', 2: '1', 3: '1', 4: '1' };
    reviews[date] = { revisadoEn: now, motivo: 'restauracion_administrativa_excepcional', auditoriaId: auditorias[date] };
    overrides[date] = { restauradoEn: now, auditoriaId: auditorias[date], administradorUid: adminUid };
  });
  const estrellas = Math.max(0, Number.parseInt(fresh.racha_estrellas, 10) || 0);
  return {
    ...cambios,
    racha_invalidos: invalid,
    racha_restaurados: restored,
    racha_revisiones: reviews,
    racha_excepciones_admin: overrides,
    ...(reponerEstrella ? { racha_estrellas: estrellas + 1 } : {})
  };
}

export default async function handler(req) {
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);

  try {
    let body;
    try {
      body = await req.json();
    } catch {
      throw requestError('La solicitud no tiene un formato válido.');
    }
    const action = String(body?.action || '');
    if (!['revisar', 'restaurar', 'calendario'].includes(action)) throw requestError('Acción no permitida.');
    const email = cleanEmail(body?.email);
    const fechas = action === 'calendario' ? [] : cleanDates(body);
    const date = fechas[0];
    const admin = await requireAdmin(req);
    const auth = getAuth(admin.app);
    const target = await auth.getUserByEmail(email).catch(() => null);
    if (!target) throw requestError('No existe una cuenta registrada con ese correo.', 404);

    const db = getFirestore(admin.app);
    const userRef = db.collection('usuarios').doc(target.uid);
    const snapshot = await userRef.get();
    if (!snapshot.exists) throw requestError('La cuenta no tiene datos de STARS para revisar.', 404);
    const current = snapshot.data() || {};

    if (action === 'calendario') {
      return json({
        persona: { email: target.email || email, nombre: target.displayName || '' },
        estrellas: Math.max(0, Number.parseInt(current.racha_estrellas, 10) || 0),
        hoy: hoyBogota(),
        dias: calendario(current)
      });
    }

    if (action === 'revisar') {
      return json({
        persona: { email: target.email || email, uid: target.uid },
        caso: createCase({ user: target, data: current, date })
      });
    }

    if (body?.confirmacion !== 'RESTAURAR') throw requestError('Confirma explícitamente la corrección antes de aplicarla.');
    const reason = String(body?.motivo || '').trim();
    if (reason.length > 500) throw requestError('La nota no puede superar 500 caracteres.');

    const refs = Object.fromEntries(fechas.map(f => [f, db.collection('auditoria_racha').doc()]));
    const auditorias = Object.fromEntries(fechas.map(f => [f, refs[f].id]));
    const now = Date.now();
    const reponerEstrella = body?.reponerEstrella === true;
    let estrellasAntes = 0;
    let estrellasDespues = 0;
    await db.runTransaction(async transaction => {
      const freshSnapshot = await transaction.get(userRef);
      if (!freshSnapshot.exists) throw requestError('La cuenta dejó de estar disponible.', 404);
      const fresh = freshSnapshot.data() || {};
      estrellasAntes = Math.max(0, Number.parseInt(fresh.racha_estrellas, 10) || 0);
      estrellasDespues = estrellasAntes + (reponerEstrella ? 1 : 0);
      transaction.update(userRef, cambiosRestauracion(fresh, fechas, { now, adminUid: admin.adminUid, auditorias, reponerEstrella }));
      fechas.forEach((f, i) => transaction.set(refs[f], {
        tipo: 'correccion_racha_excepcional',
        fechaAfectada: f,
        ...(fechas.length > 1 ? { fechasDelGrupo: fechas } : {}),
        nota: reason || null,
        administradoEn: now,
        administrador: { uid: admin.adminUid, email: admin.adminEmail },
        persona: { uid: target.uid, email: target.email || email },
        antes: {
          invalido: Boolean(fresh.racha_invalidos?.[f]),
          restauradoConEstrella: Boolean(fresh.racha_restaurados?.[f]),
          completado: allStepsComplete(fresh, f),
          estrellas: estrellasAntes
        },
        despues: {
          invalido: false,
          restauradoConEstrella: false,
          completado: true,
          estrellas: estrellasDespues,
          estrellaRepuesta: reponerEstrella && i === 0
        }
      }));
    });

    return json({ ok: true, auditoriaId: auditorias[date], fecha: date, fechas, estrellaRepuesta: reponerEstrella, estrellasAntes, estrellasDespues });
  } catch (error) {
    console.error('restaurar-racha-excepcional', error);
    return json({ error: error?.message || 'No se pudo procesar la corrección.' }, error?.status || 500);
  }
}
