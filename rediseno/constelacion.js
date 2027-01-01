/* STARS · La Constelación (31 dic 2026, Juan)
   Una sola pestaña: «Donaciones» para todos (cielo turquesa) y, cuando Juan o Carlos confirman la donación en Staff,
   «Constelación» durante un mes (azul noche). STARS sigue gratis para todos.
   La donación entra a la cuenta de La HouSe por Generosidad (lhscolweb). Allá la cuenta de STARS llega como una huella,
   nunca el identificador real. Dibujo aprobado: 06_ENTREGABLES/AYUDA_A_STARS_OPCIONES_2026-12-31/DOS_PANTALLAS_*. */
(function () {
  'use strict';
  const WEB = window.STARS_WEB_PRUEBA || 'https://lhscolweb.netlify.app';
  const API = WEB + '/api/generosidad';
  const LLAVE = '0065346082', AHORROS = '62300002793', LINEA = 'https://checkout.wompi.co/l/VPOS_nEkNT7';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const COLORES = [['Turquesa', '#6CC0C4'], ['Verde', '#A3CC74'], ['Mostaza', '#E6B24C'], ['Lila', '#98A3E6'], ['Coral', '#FF7F57']];
  const VALORES = [20000, 50000, 100000];
  const PETALO = '<path d="M-13-287C-52-243-100-160-100-95C-100-82-97-72-93-62C-88-118-62-152-38-192C-20-222-10-250-11-280Q-11-290-13-287Z"/><path d="M19-283C38-252 66-205 88-160C40-153 2-128-20-100C-40-75-44-52-51-32C-64-52-62-88-46-124C-28-162-2-188 9-222C15-243 15-262 17-280Q17-286 19-283Z"/>';
  const ESTRELLA = '<symbol id="cst-e" viewBox="-320 -332 640 640" overflow="visible"><g fill="currentColor" stroke="currentColor" stroke-width="17" stroke-linejoin="round">' + [0, 72, 144, 216, 288].map((a) => '<g transform="rotate(' + a + ')">' + PETALO + '</g>').join('') + '</g></symbol>';

  const H = { uid: '', huella: '', est: null, host: null, pintar: () => {}, config: () => {}, nombre: () => '', vista: '', firma: '', don: null, dia: null, mes: 0, sem: null };
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cop = (n) => '$' + Number(n).toLocaleString('es-CO').replace(/,/g, '.');
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('stars_cst_' + k + '_' + H.uid)) || d; } catch (_) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem('stars_cst_' + k + '_' + H.uid, JSON.stringify(v)); } catch (_) { /* sin almacenamiento */ } };
  const hasta = () => (H.est && H.est.hasta ? new Date(H.est.hasta) : null);
  const activa = () => Boolean(hasta() && hasta() > new Date());
  const faltan = () => (hasta() ? (hasta() - Date.now()) / 864e5 : 0);
  const fechaTxt = () => { const h = hasta(); return h ? 'Hasta el ' + h.getDate() + ' de ' + MESES[h.getMonth()] : ''; };
  const mensual = () => Boolean(H.est && H.est.cada === 'Cada mes');
  const color = () => { const p = leer('color', ''); return COLORES.some((c) => c[1] === p) ? p : ''; };

  /* ── la cuenta: ¿la zona está abierta? ── */
  async function hacerHuella(uid) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('stars:' + uid));
    return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let pidiendo = false;
  async function preguntar() {
    if (!H.uid || pidiendo) return;
    pidiendo = true;
    const uid = H.uid;
    try {
      H.huella = H.huella || await hacerHuella(uid);
      const r = await (await fetch(API + '/stars/' + H.huella, { cache: 'no-store' })).json();
      if (r.ok && uid === H.uid) {
        const antes = JSON.stringify(H.est);
        H.est = { hasta: r.hasta, pendiente: r.pendiente, cada: r.cada, valor: r.valor };
        guardar('estado', H.est);
        if (r.pendiente || activa()) { if (H.don && H.don.paso === 'enviado') H.don = null; }
        if (antes !== JSON.stringify(H.est)) H.pintar();
      }
    } catch (_) { /* sin señal: queda lo último que se supo */ }
    pidiendo = false;
  }
  function cuenta(uid) {
    if (!uid || uid === H.uid) return;
    H.uid = uid; H.huella = ''; H.vista = ''; H.don = null; H.sem = null;
    H.est = leer('estado', null);
    preguntar();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') preguntar(); });

  /* ── el cielo: las estrellas unidas son las del dibujo; las pequeñas llenan el espacio que haya ── */
  const DON_P = [[40, 190, 22], [105, 95, 30], [190, 150, 24], [262, 52, 34], [338, 112, 26], [150, 262, 26], [280, 240, 54]];
  const DON_L = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6], [6, 5], [5, 2]];
  // [ancho, alto, [estrella grande], [caminos]]
  const CST = {
    m: [390, 440, [285, 190, 190], [[[98, 131, 0], [48, 62, 22], [140, 36, 14]], [[98, 131, 0], [38, 212, 17], [62, 322, 28], [160, 392, 19], [285, 392, 27]]]],
    s: [360, 262, [262, 118, 122], [[[142, 80, 0], [92, 38, 15], [36, 66, 20]], [[142, 80, 0], [98, 134, 16], [40, 186, 22], [102, 226, 15], [166, 241, 15]]]],
    t: [820, 560, [590, 235, 280], [[[316, 150, 0], [170, 90, 38], [56, 180, 24]], [[316, 150, 0], [205, 265, 28], [80, 370, 44], [225, 470, 30], [365, 510, 36]]]],
    d: [1270, 640, [960, 250, 300], [[[668, 160, 0], [505, 90, 38], [335, 180, 26], [170, 95, 46], [50, 225, 24]], [[668, 160, 0], [565, 300, 30], [625, 455, 44], [750, 575, 27], [930, 560, 38]]]]
  };
  function azar(n) { let a = n; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const una = (x, y, r, c) => '<use href="#cst-e"' + (c ? ' class="' + c + '"' : '') + ' x="' + (x - r * 1.067).toFixed(1) + '" y="' + (y - r * 1.107).toFixed(1) + '" width="' + (r * 2.133).toFixed(1) + '" height="' + (r * 2.133).toFixed(1) + '"/>';
  const lejos = (x, y, a, b) => Math.hypot(x - a, y - b);
  function aLinea(x, y, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    return lejos(x, y, a[0] + u * dx, a[1] + u * dy);
  }
  function cielo(caja, tipo) {
    const W = caja.clientWidth, A = caja.clientHeight;
    if (!W || !A) return;
    const ancho = window.innerWidth >= 1000, e = W >= 600 ? 1.6 : 1, aire = W >= 600 ? 12 : 7, base = caja.getBoundingClientRect();
    const P = [], L = [];
    let grande = null;
    if (tipo === 'don') {
      const fo = ancho ? caja.nextElementSibling.offsetLeft : 0, corto = W < 600 && W / A > 1.5;
      const caj = ancho ? [fo * .13, A * .195, fo * .7, A * .573] : corto ? [W * .12, A * .17, W * .6, A * .655] : [W * .12, A * (W >= 600 ? .18 : .17), W * (W >= 600 ? .71 : .74), A * (W >= 600 ? .65 : .655)];
      const k = Math.min(caj[2] / 298, caj[3] / 210) * (ancho ? 1.1 : 1);
      DON_P.forEach((p) => P.push([caj[0] + (p[0] - 40) / 298 * caj[2], caj[1] + (p[1] - 52) / 210 * caj[3], p[2] * Math.min(k, 1.9)]));
      DON_L.forEach((l) => L.push([P[l[0]], P[l[1]]]));
    } else {
      const v = CST[ancho ? 'd' : (W >= 600 ? 't' : (W / A > 1.08 ? 's' : 'm'))];
      const k = Math.min(W / v[0], A / v[1]), ox = W - v[0] * k, oy = (A - v[1] * k) / 2;
      const pon = (p) => [ox + p[0] * k, oy + p[1] * k, p[2] * k];
      grande = pon(v[2]);
      v[3].forEach((c) => { const q = c.map(pon); q.forEach((x) => { if (x[2]) P.push(x); }); for (let i = 1; i < q.length; i += 1) L.push([q[i - 1], q[i]]); });
    }
    const trazo = L.map((l) => {
      const a = l[0], b = l[1], d = lejos(a[0], a[1], b[0], b[1]);
      const f = (p, q) => { const s = p[2] ? p[2] * 1.13 + 3.5 * e : 0; return [p[0] + (q[0] - p[0]) * s / d, p[1] + (q[1] - p[1]) * s / d]; };
      const u = f(a, b), w = f(b, a);
      return '<line x1="' + u[0].toFixed(1) + '" y1="' + u[1].toFixed(1) + '" x2="' + w[0].toFixed(1) + '" y2="' + w[1].toFixed(1) + '"/>';
    }).join('');
    // Nada de estrellitas detrás de las letras, los botones ni la inicial.
    const tapan = Array.from(caja.closest('.cst').querySelectorAll('[data-libre]')).map((x) => { const r = x.getBoundingClientRect(); return [r.left - base.left - 14, r.top - base.top - 10, r.right - base.left + 14, r.bottom - base.top + 10]; });
    const az = azar(11), Q = [], n = Math.min(2.6, W * A / (390 * 440) / (e * e));
    [[11, 15], [7, 30], [4.5, 34]].forEach((g) => {
      const r = g[0] * e;
      for (let i = 0; i < Math.round(g[1] * n); i += 1) {
        for (let j = 0; j < 260; j += 1) {
          const x = r + 6 + az() * (W - 2 * r - 12), y = r + 6 + az() * (A - 2 * r - 10);
          if (grande && lejos(x, y, grande[0], grande[1]) < grande[2] + r + 5 * e) continue;
          if (tapan.some((z) => x > z[0] - r && x < z[2] + r && y > z[1] - r && y < z[3] + r)) continue;
          if (P.some((p) => lejos(x, y, p[0], p[1]) < r + p[2] * 1.12 + aire)) continue;
          if (L.some((l) => aLinea(x, y, l[0], l[1]) < r + aire)) continue;
          if (Q.some((p) => lejos(x, y, p[0], p[1]) < r + p[2] + 9 * e)) continue;
          Q.push([x, y, r]); break;
        }
      }
    });
    caja.innerHTML = '<svg width="' + W + '" height="' + A + '" viewBox="0 0 ' + W + ' ' + A + '" aria-hidden="true">' + ESTRELLA + '<g stroke="currentColor" stroke-width="' + (W >= 600 ? 4 : 2.5) + '">' + trazo + '</g>' +
      P.map((p) => una(p[0], p[1], p[2])).join('') + Q.map((p) => una(p[0], p[1], p[2])).join('') + (grande ? una(grande[0], grande[1], grande[2], 'gr') : '') + '</svg>';
  }

  /* ── pantallas ── */
  const cab = (volver) => '<header class="cst-h">' + (volver ? '<button type="button" class="cst-v" data-a="volver" data-libre>‹ ' + volver + '</button>' : '<span></span>') + '<button type="button" class="cst-av" data-a="ajustes" aria-label="Ajustes" data-libre>' + esc((H.nombre() || '·').charAt(0).toUpperCase()) + '</button></header>';
  function donacion() {
    if (!H.don) {
      const p = leer('datos', {}), v = (H.est && H.est.valor) || 50000;
      H.don = Object.assign({ paso: 'valor', cada: 'Cada mes', valor: v, otro: VALORES.indexOf(v) < 0, nombre: '', whatsapp: '', id: '' }, p);
    }
    return H.don;
  }
  function pValor() {
    const dentro = activa();
    return cab(dentro ? 'Constelación' : '') + '<div class="cst-cielo" data-cielo="don"></div><div class="cst-fo" data-libre><h1>Sé parte de la<br>constelación</h1><p class="cst-ze">Dona y enciende tu estrella.<br>Se abre una zona solo para ti.</p>' +
      '<button type="button" class="cst-go" data-a="donar">Donar</button></div>';
  }
  // La entrada va limpia; quién, cada cuánto y cuánto se escriben aquí, en una sola pantalla (Juan, 1-ene).
  const pDatos = () => { const d = donacion(); return cab('Donaciones') + '<form class="cst-hoja" data-f="datos" novalidate><h1>¿Quién enciende esta estrella?</h1><label>Nombre y apellido<input id="cst-n" autocomplete="name" maxlength="80" value="' + esc(d.nombre) + '"></label><label>WhatsApp<input id="cst-w" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" value="' + esc(d.whatsapp) + '"></label><p class="cst-et">Tu donación</p>' +
      '<div class="cst-seg" role="group" aria-label="Cada cuánto">' + ['Cada mes', 'Una vez'].map((c) => '<button type="button" data-a="cada" data-v="' + c + '" aria-pressed="' + (d.cada === c) + '">' + c + '</button>').join('') + '</div>' +
      '<div class="cst-ch" role="group" aria-label="Valor">' + VALORES.map((v) => '<button type="button" data-a="valor" data-v="' + v + '" aria-pressed="' + (!d.otro && d.valor === v) + '">' + cop(v) + '</button>').join('') +
      (d.otro ? '<input id="cst-otro" inputmode="numeric" autocomplete="off" aria-label="Otro valor" placeholder="$" value="' + (d.valor ? cop(d.valor) : '') + '">' : '<button type="button" data-a="otro" aria-pressed="false">Otro valor</button>') + '</div>' +
      '<p class="cst-mal" role="alert" hidden></p><button class="cst-go">Continuar</button></form>'; };
  const pPagar = () => {
    const d = donacion(), f = (t, n, b) => '<div class="cst-cu"><span><small>' + t + '</small><b>' + n + '</b></span>' + b + '</div>';
    return cab('Atrás') + '<form class="cst-hoja" data-f="pagar" novalidate><h1>Envía ' + cop(d.valor) + '</h1>' + (d.cada === 'Cada mes' ? '<p class="cst-ze">Cada mes te lo recordamos.</p>' : '') +
      '<div class="cst-cus">' + f('Llave Bre-B', LLAVE, '<button type="button" data-a="copiar" data-v="' + LLAVE + '">Copiar</button>') + f('Ahorros Bancolombia', AHORROS, '<button type="button" data-a="copiar" data-v="' + AHORROS + '">Copiar</button>') +
      f('Tarjeta y otros medios', 'En línea', '<a href="' + LINEA + '" target="_blank" rel="noopener noreferrer">Abrir</a>') + '</div>' +
      '<label class="cst-adj"><span id="cst-fn">Adjuntar comprobante</span><input id="cst-f" type="file" accept="image/jpeg,image/png,application/pdf"></label><p class="cst-mal" role="alert" hidden></p><button class="cst-go">Enviar</button></form>';
  };
  const pEspera = () => cab('') + '<div class="cst-cielo" data-cielo="don"></div><div class="cst-fo" data-libre><h1>Tu estrella está por encenderse</h1><p class="cst-ze">Apenas confirmemos tu donación,<br>se abre tu zona.</p></div>';
  const pCielo = () => cab('') + '<div class="cst-cielo" data-cielo="cst"></div><h1 class="cst-nom" data-libre><span>' + esc(H.nombre()) + '</span></h1><p class="cst-ha" data-libre>' + fechaTxt() + (faltan() <= 7 && !H.est.pendiente ? ' <button type="button" data-a="renovar">Renovar</button>' : '') + '</p>' +
    '<div class="cst-nb"><div class="cst-dd">' + [['nuevo', 'Lo nuevo,<br>primero'], ['mes', 'Tu resumen<br>del mes'], ['colores', 'Tus<br>colores'], ['libros', '5% menos<br>en libros']].map((b) => '<button type="button" data-a="ver" data-v="' + b[0] + '">' + b[1] + '</button>').join('') + '</div></div>';

  /* Lo nuevo, primero: los Pasos Diarios de los siete días que vienen. Se leen aquí; no cuentan para la racha. */
  const clave = (f) => f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
  async function cargarSemana() {
    const dias = [], hoy = new Date(), sem = {};
    for (let i = 1; i <= 7; i += 1) { const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i, 12), s = semanaISOConAnio(f); dias.push(f); sem['devocional' + s.year + 'semana' + String(s.week).padStart(2, '0')] = 1; }
    const todo = {};
    await Promise.all(Object.keys(sem).map(async (n) => {
      try { const r = await fetch('/devocionales/' + n + '.json'); if (r.ok && /json/.test(r.headers.get('content-type') || '')) Object.assign(todo, (await r.json()).dias || {}); } catch (_) { /* sin señal */ }
    }));
    H.sem = dias.filter((f) => todo[clave(f)] && todo[clave(f)].titulo).map((f) => ({ f: f, d: todo[clave(f)] }));
    H.firma = ''; H.pintar();
  }
  const refDe = (d) => esc(String(d.versiculo || '').replace(/\s*\((NBLA|MSG)\)\s*$/i, '').replace(/^Salmos /, 'Salmo '));
  function pNuevo() {
    if (!H.sem) { cargarSemana(); return cab('Constelación') + '<div class="cst-hoja"><h1>Lo nuevo, primero</h1></div>'; }
    return cab('Constelación') + '<div class="cst-hoja"><h1>Lo nuevo, primero</h1><div class="cst-li">' + (H.sem.map((x, i) => '<button type="button" data-a="dia" data-v="' + i + '"><small>' + DIAS[x.f.getDay()] + ' ' + x.f.getDate() + ' de ' + MESES[x.f.getMonth()] + '</small><b>' + esc(x.d.titulo) + '</b><span>' + refDe(x.d) + '</span></button>').join('') || '<p class="cst-ze">Vuelve pronto.</p>') + '</div></div>';
  }
  function pDia() {
    const x = H.sem[H.dia], d = x.d, ps = (t) => [].concat(t || []).join('\n').split(/\n+/).map((s) => s.trim()).filter(Boolean).map((s) => '<p>' + esc(s) + '</p>').join('');
    const nb = d.texto_ntv || {}, ms = d.texto_msg || {}, txt = (v) => (typeof v === 'string' ? v : v.texto || v.cuerpo || '');
    const parte = (t, c) => (c ? '<h2>' + t + '</h2>' + c : '');
    return cab('Lo nuevo') + '<article class="cst-hoja cst-lee"><small>' + DIAS[x.f.getDay()] + ' ' + x.f.getDate() + ' de ' + MESES[x.f.getMonth()] + '</small><h1>' + esc(d.titulo) + '</h1><p class="cst-ze">' + refDe(d) + '</p>' +
      parte('Texto', (ps(txt(nb)) ? '<small>' + esc(nb.ref || 'NBLA') + '</small>' + ps(txt(nb)) : '') + (ps(txt(ms)) ? '<small>' + esc(ms.ref || 'The Message') + '</small>' + ps(txt(ms)) : '')) + parte('Análisis', ps(d.analisis)) + parte('Reflexión', ps(d.reflexion)) + parte('Sembrar', ps(d.sembrar)) + '</article>';
  }
  /* Tu resumen del mes: cada día completo es una estrella encendida. */
  function pMes() {
    const hoy = new Date(), m = new Date(hoy.getFullYear(), hoy.getMonth() + H.mes, 1, 12), total = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    let n = 0, re = 0, si = 0, dd = '';
    for (let i = 1; i <= total; i += 1) {
      const k = clave(new Date(m.getFullYear(), m.getMonth(), i, 12)), ok = Boolean(isDayComplete(k));
      if (ok) n += 1;
      if (String(window.FB.getReflexion(k) || '').trim()) re += 1;
      if (String(window.FB.getSembrar(k) || '').trim()) si += 1;
      dd += '<span class="' + (ok ? 'si' : '') + '" role="img" aria-label="' + i + (ok ? ', completo' : '') + '"><svg viewBox="-320 -332 640 640"><use href="#cst-e" x="-320" y="-332" width="640" height="640"/></svg><i>' + i + '</i></span>';
    }
    const mes = MESES[m.getMonth()], c = (x, a, b) => '<div><b>' + x + '</b><span>' + (x === 1 ? a : b) + '</span></div>';
    return cab('Constelación') + '<div class="cst-hoja"><svg width="0" height="0" class="cst-sy" aria-hidden="true">' + ESTRELLA + '</svg><div class="cst-mm"><button type="button" data-a="mes" data-v="-1" aria-label="Mes anterior">‹</button><h1>' + mes.charAt(0).toUpperCase() + mes.slice(1) + '</h1><button type="button" data-a="mes" data-v="1" aria-label="Mes siguiente"' + (H.mes >= 0 ? ' disabled' : '') + '>›</button></div><div class="cst-ds">' + dd + '</div><div class="cst-nn">' + c(n, 'día completo', 'días completos') + c(re, 'reflexión', 'reflexiones') + c(si, 'siembra', 'siembras') + '</div></div>';
  }
  const pColores = () => cab('Constelación') + '<div class="cst-hoja"><h1>Tus colores</h1><div class="cst-cc">' + COLORES.map((c) => '<button type="button" data-a="color" data-v="' + c[1] + '" style="--c:' + c[1] + '" aria-pressed="' + ((color() || COLORES[0][1]) === c[1]) + '"><svg viewBox="-320 -332 640 640" aria-hidden="true">' + ESTRELLA + '<use href="#cst-e" x="-320" y="-332" width="640" height="640"/></svg>' + c[0] + '</button>').join('') + '</div></div>';
  const pLibros = () => cab('Constelación') + '<div class="cst-hoja cst-lb"><strong>5%</strong><h1>menos en los libros de El Coffee</h1><p class="cst-ze">Muestra esta pantalla al pagar.</p><p class="cst-q"><b>' + esc(H.nombre()) + '</b><span>' + fechaTxt() + '</span></p></div>';

  function cual() {
    if (activa() && H.vista !== 'donar') return ({ nuevo: H.dia === null ? 'nuevo' : 'dia', mes: 'mes', colores: 'colores', libros: 'libros' })[H.vista] || 'cielo';
    if (!activa() && ((H.est && H.est.pendiente) || (H.don && H.don.paso === 'enviado'))) return 'espera';
    return donacion().paso;
  }
  const oscura = () => activa() && H.vista !== 'donar';
  const PANT = { valor: pValor, datos: pDatos, pagar: pPagar, espera: pEspera, enviado: pEspera, cielo: pCielo, nuevo: pNuevo, dia: pDia, mes: pMes, colores: pColores, libros: pLibros };

  function llenarCielos() {
    if (!H.host) return;
    const n = H.host.querySelector('.cst-nom');
    if (n) { // el nombre siempre cabe en un renglón
      n.style.fontSize = ''; const s = n.firstChild, w = n.clientWidth;
      if (s.offsetWidth > w) n.style.fontSize = Math.floor(parseFloat(getComputedStyle(n).fontSize) * w / s.offsetWidth) + 'px';
    }
    H.host.querySelectorAll('[data-cielo]').forEach((c) => cielo(c, c.getAttribute('data-cielo')));
  }
  function dibujar(forzar) {
    if (!H.host) return;
    const q = cual(), f = [q, H.vista, H.dia, H.mes, color(), H.nombre(), JSON.stringify(H.est), H.sem ? H.sem.length : '', JSON.stringify(H.don && [H.don.cada, H.don.otro, H.don.otro ? 0 : H.don.valor])].join('|');
    if (!forzar && f === H.firma && H.host.firstChild) return;
    const otra = H.ultima !== q; H.firma = f; H.ultima = q;
    H.host.className = 'cst v-' + q + (oscura() ? ' osc' : '');
    H.host.style.setProperty('--e', color() || COLORES[0][1]);
    H.host.innerHTML = (q === 'cielo' && !leer('prendida', 0) ? (guardar('prendida', 1), H.host.classList.add('nace'), '') : '') + PANT[q]();
    llenarCielos();
    if (otra) { const c = H.host.closest('.content'); if (c) c.scrollTop = 0; }
  }
  let ancho = 0;
  window.addEventListener('resize', () => { clearTimeout(ancho); ancho = setTimeout(llenarCielos, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(llenarCielos);

  /* ── toques ── */
  const mal = (t) => { const e = H.host.querySelector('.cst-mal'); if (e) { e.textContent = t || ''; e.hidden = !t; llenarCielos(); } };
  const repinta = () => { H.pintar(); dibujar(); };
  function tocar(e) {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const v = b.dataset.v, d = donacion(), a = b.dataset.a;
    if (a === 'ajustes') return H.config();
    if (a === 'cada') { d.cada = v; return repinta(); }
    if (a === 'valor') { d.valor = Number(v); d.otro = false; return repinta(); }
    if (a === 'otro') { d.otro = true; d.valor = 0; repinta(); const i = document.getElementById('cst-otro'); if (i) i.focus(); return; }
    if (a === 'donar') { d.paso = 'datos'; if (!d.nombre) d.nombre = String((window.FB && window.FB.perfil && (window.FB.perfil() || {}).nombre) || ''); return repinta(); }
    if (a === 'copiar') { const ok = () => { b.textContent = 'Copiado'; setTimeout(() => { b.textContent = 'Copiar'; }, 2200); }; navigator.clipboard.writeText(v).then(ok, () => { b.textContent = v; }); return; }
    if (a === 'renovar') { H.don = null; donacion().paso = 'valor'; H.vista = 'donar'; return repinta(); }
    if (a === 'ver') { H.vista = v; H.dia = null; H.mes = 0; return repinta(); }
    if (a === 'dia') { H.dia = Number(v); return repinta(); }
    if (a === 'mes') { H.mes = Math.min(0, H.mes + Number(v)); return repinta(); }
    if (a === 'color') { guardar('color', v); return repinta(); }
    if (a === 'volver') {
      const q = cual();
      if (q === 'dia') H.dia = null; else if (q === 'datos') d.paso = 'valor'; else if (q === 'pagar') d.paso = 'datos'; else H.vista = '';
      return repinta();
    }
  }
  async function enviar(e) {
    e.preventDefault();
    const d = donacion(), f = e.target.dataset.f, b = e.target.querySelector('.cst-go'), txt = b.textContent;
    mal('');
    if (f === 'datos') {
      d.nombre = document.getElementById('cst-n').value.trim(); d.whatsapp = document.getElementById('cst-w').value.trim();
      if (d.nombre.length < 3) return mal('Escribe tu nombre y apellido.');
      if (d.whatsapp.replace(/\D/g, '').length < 10) return mal('Escribe tu WhatsApp, con los 10 números.');
      if (!(d.valor >= 1000)) return mal('Escribe el valor de tu donación.');
    }
    const arch = f === 'pagar' ? document.getElementById('cst-f').files[0] : null;
    if (f === 'pagar' && !arch) return mal('Adjunta la foto o el PDF del comprobante.');
    if (arch && arch.size > 5 * 1024 * 1024) return mal('El archivo supera los 5 MB. Prueba con una captura.');
    b.disabled = true; b.textContent = 'Un momento…';
    try {
      H.huella = H.huella || await hacerHuella(H.uid);
      const campos = { id: d.id, para: 'STARS', detalle: d.cada, valor: String(d.valor), nombre: d.nombre, whatsapp: d.whatsapp, cuenta: H.huella };
      let cuerpo = JSON.stringify(campos);
      if (arch) { cuerpo = new FormData(); Object.keys(campos).forEach((k) => cuerpo.set(k, campos[k])); cuerpo.set('archivo', arch); }
      const r = await (await fetch(API + (arch ? '' : '/inicio'), { method: 'POST', body: cuerpo })).json();
      if (!r.ok) { mal(r.message); }
      else if (arch) { guardar('datos', { nombre: d.nombre, whatsapp: d.whatsapp }); d.paso = 'enviado'; H.vista = ''; H.est = Object.assign({}, H.est, { pendiente: true, cada: d.cada, valor: d.valor }); guardar('estado', H.est); H.don = activa() ? null : d; repinta(); preguntar(); return; }
      // Si el celular cierra la app mientras la persona está en la del banco, sigue donde iba.
      else { d.id = r.id; d.paso = 'pagar'; guardar('datos', { nombre: d.nombre, whatsapp: d.whatsapp, cada: d.cada, valor: d.valor, otro: d.otro, id: d.id, paso: 'pagar' }); repinta(); return; }
    } catch (_) { mal('No se pudo enviar. Revisa tu conexión e intenta de nuevo.'); }
    b.disabled = false; b.textContent = txt;
  }
  function escribir(e) {
    if (e.target.id === 'cst-n') { donacion().nombre = e.target.value; mal(''); }
    if (e.target.id === 'cst-w') { donacion().whatsapp = e.target.value; mal(''); }
    if (e.target.id === 'cst-otro') { const n = Number(e.target.value.replace(/\D/g, '').slice(0, 9)); donacion().valor = n; e.target.value = n ? cop(n) : ''; mal(''); }
    if (e.target.id === 'cst-f') { const a = e.target.files[0]; document.getElementById('cst-fn').textContent = a ? a.name : 'Adjuntar comprobante'; mal(''); }
  }
  // La plantilla de STARS entrega el espacio; se llama cada vez que la app se dibuja.
  // El motor cuida los atributos de su propio elemento: lo de esta pantalla va en una caja aparte, adentro.
  function montar(sitio) {
    let el = sitio.firstChild;
    if (!el) {
      el = document.createElement('div'); sitio.appendChild(el);
      H.host = el; H.firma = '';
      el.addEventListener('click', tocar); el.addEventListener('submit', enviar); el.addEventListener('input', escribir); el.addEventListener('change', escribir);
      preguntar();
    }
    dibujar();
  }
  window.STARS_CST = {
    montar: montar, cuenta: cuenta, activa: activa, preguntar: preguntar,
    inicio: () => { if (H.vista !== 'donar' || activa()) H.vista = ''; H.dia = null; },
    conectar: (o) => Object.assign(H, o),
    marco: () => (oscura() ? ' en-cst' : ' en-don'),
    color: () => (activa() ? color() : ''),
    // Recordatorio en el inicio, solo para quien escogió «Cada mes».
    aviso: () => Boolean(H.est && mensual() && !H.est.pendiente && hasta() && faltan() <= 3 && faltan() > -20),
    avisoTocar: () => { if (activa()) { H.don = null; H.vista = 'donar'; } }
  };
})();
