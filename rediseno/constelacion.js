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
  const VALORES = [20000, 50000, 100000], MINIMO = 20000; // mínimo: Juan, 1 ene 2027
  const PETALO = '<path d="M-13-287C-52-243-100-160-100-95C-100-82-97-72-93-62C-88-118-62-152-38-192C-20-222-10-250-11-280Q-11-290-13-287Z"/><path d="M19-283C38-252 66-205 88-160C40-153 2-128-20-100C-40-75-44-52-51-32C-64-52-62-88-46-124C-28-162-2-188 9-222C15-243 15-262 17-280Q17-286 19-283Z"/>';
  const ESTRELLA = '<symbol id="cst-e" viewBox="-320 -332 640 640" overflow="visible"><g fill="currentColor" stroke="currentColor" stroke-width="17" stroke-linejoin="round">' + [0, 72, 144, 216, 288].map((a) => '<g transform="rotate(' + a + ')">' + PETALO + '</g>').join('') + '</g></symbol>';

  const H = { uid: '', huella: '', est: null, host: null, pintar: () => {}, config: () => {}, nombre: () => '', vista: '', firma: '', don: null, dia: null, mes: 0, sem: null, im: null, re: null, no: null, n: 0 };
  const esc = (s) => String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cop = (n) => '$' + Number(n).toLocaleString('es-CO').replace(/,/g, '.');
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('stars_cst_' + k + '_' + H.uid)) || d; } catch (_) { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem('stars_cst_' + k + '_' + H.uid, JSON.stringify(v)); } catch (_) { /* sin almacenamiento */ } };
  const hasta = () => (H.est && H.est.hasta ? new Date(H.est.hasta) : null);
  // La cuenta de Juan entra siempre a la zona, sin donar (Juan, 1-ene). No se le pone fecha.
  const activa = () => Boolean(window.ADMIN_MODE || (hasta() && hasta() > new Date()));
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
        if (r.pendiente || activa()) { if (H.don && H.don.paso === 'enviado' && H.vista !== 'donar') H.don = null; }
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
    } else if (tipo === 'noche') { // solo la estrella, en el centro (la muestra que le gustó a Juan)
      const w = ancho ? W - 580 : W; grande = [w / 2, A / 2 + (ancho ? 0 : 14), Math.min(w * .37, A * .36)];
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
      if (H.don.paso === 'pagar' && !(H.don.valor >= MINIMO)) H.don.paso = 'datos';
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
      (d.otro ? '<input id="cst-otro" inputmode="numeric" autocomplete="off" aria-label="Otro valor, desde ' + cop(MINIMO) + '" placeholder="Desde ' + cop(MINIMO) + '" value="' + (d.valor ? cop(d.valor) : '') + '">' : '<button type="button" data-a="otro" aria-pressed="false">Otro valor</button>') + '</div>' +
      '<p class="cst-mal" role="alert" hidden></p><button class="cst-go">Continuar</button></form>'; };
  const pPagar = () => {
    const d = donacion(), f = (t, n, b) => '<div class="cst-cu"><span><small>' + t + '</small><b>' + n + '</b></span>' + b + '</div>';
    return cab('Atrás') + '<form class="cst-hoja" data-f="pagar" novalidate><h1>Envía ' + cop(d.valor) + '</h1>' + (d.cada === 'Cada mes' ? '<p class="cst-ze">Cada mes te lo recordamos.</p>' : '') +
      '<div class="cst-cus">' + f('Llave Bre-B', LLAVE, '<button type="button" data-a="copiar" data-v="' + LLAVE + '">Copiar</button>') + f('Ahorros Bancolombia', AHORROS, '<button type="button" data-a="copiar" data-v="' + AHORROS + '">Copiar</button>') +
      f('Tarjeta y otros medios', 'En línea', '<a href="' + LINEA + '" target="_blank" rel="noopener noreferrer">Abrir</a>') + '</div>' +
      '<label class="cst-adj"><span id="cst-fn">Adjuntar comprobante</span><input id="cst-f" type="file" accept="image/jpeg,image/png,application/pdf"></label><p class="cst-mal" role="alert" hidden></p><button class="cst-go">Enviar</button></form>';
  };
  // 1 ene 2027 (Juan): quien ya donó le avisa a él por WhatsApp, con el mensaje escrito. Es el celular que recibe los avisos.
  const AVISO_WA = '573173708570';
  function avisarWa() {
    const d = Object.assign({}, leer('datos', {}), H.est && H.est.valor ? { valor: H.est.valor, cada: H.est.cada } : {}), sigue = activa() && !window.ADMIN_MODE;
    const t = 'Hola. ' + (sigue ? 'Renové mi estrella en La Constelación de STARS.' : 'Encendí una estrella en La Constelación de STARS. Quedo pendiente de mi activación.')
      + (d.nombre || H.nombre() ? '\nSoy ' + (d.nombre || H.nombre()) + '.' : '') + (d.valor ? '\nMi donación: ' + cop(d.valor) + (d.cada ? ', ' + String(d.cada).toLowerCase() : '') + '.' : '');
    return 'https://wa.me/' + AVISO_WA + '?text=' + encodeURIComponent(t);
  }
  const pEspera = () => { const s = activa(); return cab(s ? 'Constelación' : '') + '<div class="cst-cielo" data-cielo="don"></div><div class="cst-fo" data-libre><h1>' + (s ? 'Gracias por seguir encendiendo estrellas' : 'Tu estrella está por encenderse') + '</h1><p class="cst-ze">' + (s ? 'Ya recibimos tu comprobante.' : 'Avísanos y la encendemos.') + '</p><a class="cst-go cst-wa" href="' + esc(avisarWa()) + '" target="_blank" rel="noopener">Avisar por WhatsApp</a></div>'; };
  const SIMBOLO = '<svg width="0" height="0" class="cst-sy" aria-hidden="true">' + ESTRELLA + '</svg>';
  const icono = '<svg viewBox="-320 -332 640 640" aria-hidden="true"><use href="#cst-e" x="-320" y="-332" width="640" height="640"/></svg>';
  const ZONA = [['cieloMes', 'Tu cielo', '#6CC0C4'], ['regalo', 'Regala una estrella', '#98A3E6'], ['dormir', 'Antes de dormir', '#E6B24C'], ['crear', 'Crea una imagen', '#FF7F57'], ['juego', 'Culebrita de estrellas', '#A3CC74'], ['nuevo', 'Los próximos 7 días', ''], ['libros', '5% menos en libros', '']];
  const pCielo = () => cab('') + '<div class="cst-cielo" data-cielo="cst"></div><h1 class="cst-nom" data-libre><span>' + esc(H.nombre()) + '</span></h1><div class="cst-ha" data-libre><span>' + fechaTxt() + '</span>' + (hasta() && faltan() <= 7 && !H.est.pendiente ? '<button type="button" data-a="renovar">Renovar</button>' : '') + '<button type="button" class="cst-co" data-a="ver" data-v="colores">' + icono + 'Tu color</button></div>' +
    '<div class="cst-nb"><div class="cst-dd">' + ZONA.map((z) => '<button type="button" data-a="ver" data-v="' + z[0] + '"' + (z[2] ? ' style="--c:' + z[2] + '"' : ' class="li"') + '>' + z[1] + '</button>').join('') + '</div></div>';

  /* Los próximos 7 días (antes «Lo nuevo, primero»; Juan, 1-ene: no se entendía): los Pasos Diarios de los siete días que vienen. Se leen aquí; no cuentan para la racha. */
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
    if (!H.sem) { cargarSemana(); return cab('Constelación') + '<div class="cst-hoja"><h1>Los próximos 7 días</h1></div>'; }
    return cab('Constelación') + '<div class="cst-hoja"><h1>Los próximos 7 días</h1><div class="cst-li">' + (H.sem.map((x, i) => '<button type="button" data-a="dia" data-v="' + i + '"><small>' + (x.f.getDate() === new Date(Date.now() + 864e5).getDate() ? 'Mañana' : DIAS[x.f.getDay()] + ' ' + x.f.getDate()) + '</small><b>' + esc(x.d.titulo) + '</b><span>' + refDe(x.d) + '</span></button>').join('') || '<p class="cst-ze">Vuelve pronto.</p>') + '</div></div>';
  }
  function pDia() {
    const x = H.sem[H.dia], d = x.d, ps = (t) => [].concat(t || []).join('\n').split(/\n+/).map((s) => s.trim()).filter(Boolean).map((s) => '<p>' + esc(s) + '</p>').join('');
    const nb = d.texto_ntv || {}, ms = d.texto_msg || {}, txt = (v) => (typeof v === 'string' ? v : v.texto || v.cuerpo || '');
    const parte = (t, c) => (c ? '<h2>' + t + '</h2>' + c : '');
    return cab('Los próximos 7 días') + '<article class="cst-hoja cst-lee"><small>' + DIAS[x.f.getDay()] + ' ' + x.f.getDate() + ' de ' + MESES[x.f.getMonth()] + '</small><h1>' + esc(d.titulo) + '</h1><p class="cst-ze">' + refDe(d) + '</p>' +
      parte('Texto', (ps(txt(nb)) ? '<small>' + esc(nb.ref || 'NBLA') + '</small>' + ps(txt(nb)) : '') + (ps(txt(ms)) ? '<small>' + esc(ms.ref || 'The Message') + '</small>' + ps(txt(ms)) : '')) + parte('Análisis', ps(d.analisis)) + parte('Reflexión', ps(d.reflexion)) + parte('Sembrar', ps(d.sembrar)) + '</article>';
  }
  /* ── Tu cielo (Juan, 1-ene): cada día completo enciende una estrella y entre todas forman un dibujo, uno por mes.
     Se encienden en orden, sin huecos: si la persona faltó un día, el dibujo sigue entero. ── */
  const FIG = [
    [[46, 302, 85, 353, 135, 383, 195, 391, 255, 383, 305, 353, 344, 302, 195, 302, 46, 302], [195, 302, 195, 247, 195, 28, 55, 247, 195, 247, 335, 247, 195, 28], [92, 442, 160, 450, 230, 450, 298, 442]],   // barca
    [[75, 430, 75, 190, 40, 190, 195, 50, 350, 190, 315, 190, 315, 430, 230, 430, 230, 310, 160, 310, 160, 430, 75, 430], [75, 190, 315, 190]],   // casa
    [[95, 440, 195, 440, 295, 440], [195, 440, 195, 300, 110, 235, 60, 170, 90, 90, 195, 40, 300, 90, 330, 170, 280, 235, 195, 300], [195, 300, 195, 185, 110, 235], [195, 185, 280, 235]],   // árbol
    [[70, 400, 320, 400, 320, 340, 70, 340, 70, 400], [70, 340, 45, 130, 130, 240, 195, 80, 260, 240, 345, 130, 320, 340]],   // corona
    [[90, 420, 90, 110, 135, 55, 185, 75, 235, 100, 290, 65, 335, 130, 285, 420, 235, 420, 185, 420, 135, 420, 90, 420], [135, 55, 135, 420], [185, 75, 185, 420], [235, 100, 235, 420]],   // arpa
    [[320, 240, 275, 165, 195, 135, 110, 165, 50, 240, 110, 315, 195, 345, 275, 315, 320, 240, 370, 170, 370, 310, 320, 240], [60, 420, 145, 432, 230, 420, 315, 432], [60, 60, 145, 48, 230, 60, 315, 48]],   // pez
    [[195, 110, 160, 72, 195, 34, 230, 72, 195, 110, 195, 170, 195, 420, 120, 395, 70, 330, 60, 260, 25, 310], [105, 170, 195, 170, 285, 170], [195, 420, 270, 395, 320, 330, 330, 260, 365, 310], [230, 72, 300, 50, 350, 95]],   // ancla
    [[120, 430, 195, 430, 270, 430], [195, 430, 195, 310, 195, 220, 195, 80], [45, 80, 60, 200, 115, 280, 195, 310, 275, 280, 330, 200, 345, 80], [120, 80, 130, 170, 195, 220, 260, 170, 270, 80]],   // candelabro
    [[80, 70, 310, 70, 295, 180, 250, 250, 195, 270, 140, 250, 95, 180, 80, 70], [95, 180, 195, 165, 295, 180], [195, 270, 195, 430], [110, 430, 195, 430, 280, 430]],   // copa
    [[150, 110, 240, 110, 290, 170, 290, 380, 100, 380, 100, 170, 150, 110, 150, 60, 195, 30, 240, 60, 240, 110], [100, 380, 75, 435, 315, 435, 290, 380], [195, 335, 160, 275, 195, 205, 230, 275, 195, 335]],   // lámpara
    [[285, 240, 273, 285, 240, 318, 195, 330, 150, 318, 117, 285, 105, 240, 117, 195, 150, 162, 195, 150, 240, 162, 273, 195, 285, 240], [195, 105, 195, 35], [195, 375, 195, 445], [330, 240, 375, 240], [60, 240, 15, 240], [290, 145, 335, 100], [100, 145, 55, 100], [290, 335, 335, 380], [100, 335, 55, 380]],   // sol
    [[195, 25, 225, 160, 345, 190, 225, 220, 195, 440, 165, 220, 45, 190, 165, 160, 195, 25], [165, 160, 95, 90], [225, 160, 295, 90], [165, 220, 95, 290], [225, 220, 295, 290]]   // estrella de Belén
  ];
  function figura(m, total) {
    const ps = [], id = {}, lados = [], sg = [];
    FIG[m].forEach((t) => { for (let i = 0; i < t.length; i += 2) { const k = t[i] + ',' + t[i + 1]; if (!(k in id)) id[k] = -1; if (i) sg.push({ a: [t[i - 2], t[i - 1]], b: [t[i], t[i + 1]], n: 0, l: lejos(t[i - 2], t[i - 1], t[i], t[i + 1]) }); } });
    for (let f = total - Object.keys(id).length; f > 0; f -= 1) sg.reduce((x, y) => (y.l / (y.n + 1) > x.l / (x.n + 1) ? y : x)).n += 1;
    const pon = (p) => { const k = p[0] + ',' + p[1]; if (!(id[k] >= 0)) { id[k] = ps.length; ps.push(p); } return id[k]; };
    sg.forEach((s) => { let u = pon(s.a); for (let i = 1; i <= s.n + 1; i += 1) { const q = i / (s.n + 1), v = i > s.n ? pon(s.b) : pon([s.a[0] + (s.b[0] - s.a[0]) * q, s.a[1] + (s.b[1] - s.a[1]) * q]); lados.push([u, v]); u = v; } });
    return { ps: ps, lados: lados };
  }
  const mesDe = () => { const h = new Date(); return new Date(h.getFullYear(), h.getMonth() + H.mes, 1, 12); };
  function completos(m) {
    const r = [], n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= n; i += 1) { const k = clave(new Date(m.getFullYear(), m.getMonth(), i, 12)); if (isDayComplete(k)) r.push(k); }
    return { k: r, n: n };
  }
  const fechaDe = (k) => new Date(k + 'T12:00:00');
  const larga = (k) => { const f = fechaDe(k); return DIAS[f.getDay()] + ' ' + f.getDate() + ' de ' + MESES[f.getMonth()]; };
  // Lo que se dibuja sale de aquí, en la pantalla y en la imagen que se descarga.
  function trazar(W, A, tocable) {
    const m = mesDe(), c = completos(m), F = figura(m.getMonth(), c.n), k = Math.min(W / 400, A / 490), ox = (W - 390 * k) / 2, oy = (A - 480 * k) / 2;
    const P = F.ps.map((p, i) => [ox + p[0] * k, oy + p[1] * k, [13, 16, 12, 14][i % 4] * k]), n = c.k.length, az = azar(m.getMonth() + 21), Q = [];
    [[9, 9], [6, 14], [4, 16]].forEach((g) => { const r = g[0] * k; for (let i = 0; i < Math.round(g[1] * Math.min(3, W * A / (390 * 480 * k * k))); i += 1) for (let j = 0; j < 90; j += 1) { const x = r + 4 + az() * (W - 2 * r - 8), y = r + 4 + az() * (A - 2 * r - 8); if (P.some((p) => lejos(x, y, p[0], p[1]) < r + 25 * k) || Q.some((p) => lejos(x, y, p[0], p[1]) < r + p[2] + 9 * k) || F.lados.some((l) => aLinea(x, y, P[l[0]], P[l[1]]) < r + 8 * k)) continue; Q.push([x, y, r]); break; } });
    P.forEach((p, i) => { P.forEach((q, j) => { if (i !== j) p[2] = Math.min(p[2], lejos(p[0], p[1], q[0], q[1]) * .44); }); });
    const ln = F.lados.filter((l) => l[0] < n && l[1] < n).map((l) => { const a = P[l[0]], b = P[l[1]], d = lejos(a[0], a[1], b[0], b[1]), s = Math.min(19 * k, d * .36), ux = (b[0] - a[0]) / d * s, uy = (b[1] - a[1]) / d * s; return [a[0] + ux, a[1] + uy, b[0] - ux, b[1] - uy]; });
    return { k: k, P: P, n: n, Q: Q, ln: ln, c: c };
  }
  function pintarFigura(caja) {
    const W = caja.clientWidth, A = caja.clientHeight, toca = caja.dataset.figura === 'toca';
    if (!W || !A) return;
    const t = trazar(W, A), f = (x) => x.toFixed(1);
    caja.innerHTML = '<svg width="' + W + '" height="' + A + '" viewBox="0 0 ' + W + ' ' + A + '"' + (toca ? '' : ' aria-hidden="true"') + '>' + ESTRELLA + '<g stroke="currentColor" stroke-width="' + f(2.5 * t.k) + '">' + t.ln.map((l) => '<line x1="' + f(l[0]) + '" y1="' + f(l[1]) + '" x2="' + f(l[2]) + '" y2="' + f(l[3]) + '"/>').join('') + '</g>' + t.Q.map((p) => una(p[0], p[1], p[2])).join('') +
      t.P.map((p, i) => (i >= t.n ? '<circle class="pt" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(3.5 * t.k) + '"/>' : toca ? '<g data-a="estrella" data-v="' + t.c.k[i] + '" role="button" tabindex="0" aria-label="' + larga(t.c.k[i]) + '"><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(23 * t.k) + '" fill="transparent"/>' + una(p[0], p[1], p[2]) + '</g>' : una(p[0], p[1], p[2]))).join('') + '</svg>';
  }
  const nomMes = (m) => { const s = MESES[m.getMonth()]; return s.charAt(0).toUpperCase() + s.slice(1); };
  function pCieloMes() {
    const m = mesDe(), n = completos(m).k.length;
    return cab('Constelación') + '<div class="cst-fig" data-figura="toca"></div><div class="cst-pie"><div class="cst-mm"><button type="button" data-a="mes" data-v="-1" aria-label="Mes anterior">‹</button><h1>' + nomMes(m) + '</h1><button type="button" data-a="mes" data-v="1" aria-label="Mes siguiente"' + (H.mes >= 0 ? ' disabled' : '') + '>›</button></div><p class="cst-ze">' + (n ? n + (n === 1 ? ' estrella encendida' : ' estrellas encendidas') : 'Tu primera estrella te espera') + '</p>' + (n ? '<button type="button" class="cst-go" data-a="ver" data-v="micielo">Descargar mi cielo</button>' : '') + '</div>';
  }
  const pMiCielo = () => { const m = mesDe(); return cab('Tu cielo') + '<div class="cst-fig" data-figura="ver"></div><div class="cst-pie"><h1 class="cst-nom"><span>' + esc(H.nombre()) + '</span></h1><p class="cst-ze">' + nomMes(m) + ' de ' + m.getFullYear() + '</p><div class="cst-bs">' + botones() + '</div></div>'; };

  /* ── las imágenes: la frase o el versículo del día, o la verdad para alguien. Todo sale de STARS: nadie redacta. ── */
  const TONOS = ['#6CC0C4', '#A3CC74', '#E6B24C', '#98A3E6', '#FF7F57', '#1B2145'];
  const tono = () => { const q = cual(); return q === 'verdad' ? H.im.c : q === 'micielo' ? TONOS[[2, 3, 1, 4, 0][mesDe().getMonth() % 5]] : ''; };
  const tinta = (c) => (c === '#1B2145' ? '#F2EDE4' : '#1B2145');
  const puedeEnviar = () => { try { return Boolean(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'stars.png', { type: 'image/png' })] })); } catch (_) { return false; } };
  const botones = () => '<button type="button" class="cst-go' + (puedeEnviar() ? ' li' : '') + '" data-a="bajar">Descargar</button>' + (puedeEnviar() ? '<button type="button" class="cst-go" data-a="mandar">Enviar</button>' : '');
  const diasLeidos = {};
  async function traerDia(k) {
    if (diasLeidos[k]) return diasLeidos[k];
    const s = semanaISOConAnio(fechaDe(k));
    try { const r = await fetch('/devocionales/devocional' + s.year + 'semana' + String(s.week).padStart(2, '0') + '.json'); if (r.ok && /json/.test(r.headers.get('content-type') || '')) Object.assign(diasLeidos, (await r.json()).dias || {}); } catch (_) { /* sin señal */ }
    return diasLeidos[k] || null;
  }
  const limpia = (t) => String(t || '').replace(/^\s*«/, '').replace(/»([.,]?)\s*$/, '$1').replace(/\s+/g, ' ').trim();
  function contenido() {
    const im = H.im, V = window.STARS_VERDADES;
    if (im.de === 'regalo') { const v = V.lista[V.como[im.e][1][im.i]]; return { para: im.para + ',', t: V.tras(v[0]), r: v[1], d: 'De ' + V.nombre(H.nombre()) }; }
    const d = im.d; if (!d) return null;
    const v = d.texto_ntv && d.texto_ntv.cuerpo;
    return im.v && v ? { t: limpia(v), r: refDe(d).replace(/&amp;/g, '&') + ' · NBLA', largo: true } : { t: limpia(d.frase), r: refDe(d).replace(/&amp;/g, '&') };
  }
  function abrirDia(de, k) {
    const v = H.im && H.im.de === de ? H.im.v : 0, es = estilo(), c = es[0], fo = es[1];
    H.im = { de: de, k: k, d: diasLeidos[k] || null, v: v, c: c, f: fo }; H.vista = 'verdad'; H.n += 1; repinta();
    if (!H.im.d) traerDia(k).then((d) => { if (H.im && H.im.k === k) { H.im.d = d; H.im.no = !d; H.n += 1; if (cual() === 'hacer') repinta(); } });
  }
  function pVerdad() {
    const im = H.im, x = contenido(), hoy = clave(new Date());
    const n = x ? x.t.length : 0, t = x && x.largo ? (n < 130 ? 1 : n < 240 ? 2 : n < 400 ? 3 : 4) : (n < 62 ? 0 : 1);
    return cab(im.de === 'dia' ? 'Tu cielo' : im.de === 'regalo' ? 'Atrás' : 'Constelación') + '<svg class="cst-gr" viewBox="-320 -332 640 640" aria-hidden="true">' + ESTRELLA + '<use href="#cst-e" x="-320" y="-332" width="640" height="640"/></svg>' +
      '<div class="cst-im">' + (im.de === 'crear' ? '<div class="cst-mm"><button type="button" data-a="otrodia" data-v="-1" aria-label="Día anterior">‹</button><b>' + (im.k === hoy ? 'Hoy' : larga(im.k)) + '</b><button type="button" data-a="otrodia" data-v="1" aria-label="Día siguiente"' + (im.k >= hoy ? ' disabled' : '') + '>›</button></div>' : im.de === 'dia' ? '<p class="cst-ze">' + larga(im.k) + '</p>' : '') +
      (x ? (x.para ? '<h1 class="para">' + esc(x.para) + '</h1>' : '') + '<h1 class="z' + t + '">' + esc(x.t) + '</h1><p class="cst-ze">' + esc(x.r) + '</p>' + (x.d ? '<p class="cst-ze">' + esc(x.d) + '</p>' : '') : '<p class="cst-ze">' + (im.no ? 'No se pudo abrir. Revisa tu conexión.' : '') + '</p>') + '</div>' +
      '<div class="cst-pie">' + (im.de === 'regalo' ? '<button type="button" class="cst-otra" data-a="otraverdad">Otra verdad</button>' : '<div class="cst-seg" role="group" aria-label="Qué lleva la imagen">' + ['Frase', 'Versículo'].map((s, i) => '<button type="button" data-a="modo" data-v="' + i + '" aria-pressed="' + (Number(im.v) === i) + '">' + s + '</button>').join('') + '</div>') +
      '<div class="cst-to" role="group" aria-label="Color">' + TONOS.slice(0, im.de === 'regalo' ? 5 : 6).map((c, i) => '<button type="button" data-a="tono" data-v="' + c + '" style="--c:' + c + '" aria-pressed="' + (c === im.c) + '" aria-label="' + ['Turquesa', 'Verde', 'Mostaza', 'Lila', 'Coral', 'Azul noche'][i] + '"></button>').join('') + '</div>' +
      '<div class="cst-bs">' + (im.de === 'regalo' ? '<button type="button" class="cst-go li" data-a="bajar">Descargar</button><a class="cst-go" target="_blank" rel="noopener" data-a="wa" href="' + esc(enlace()) + '">' + (delTel() ? 'Enviar' : 'Enviar por WhatsApp') + '</a>' : botones()) + '</div></div>';
  }
  // El enlace lleva los nombres después del #: no llegan a ningún servidor.
  const delTel = () => Boolean(navigator.share) && /Android|iP(hone|ad|od)/.test(navigator.userAgent);
  const mensaje = () => decodeURIComponent(enlace().split('?text=')[1]);
  function enlace() {
    const im = H.im, V = window.STARS_VERDADES, u = 'https://starsmsgapp.netlify.app/estrella/#' + [encodeURIComponent(im.para), encodeURIComponent(V.nombre(H.nombre())), V.como[im.e][1][im.i], TONOS.indexOf(im.c)].join('/');
    return 'https://wa.me/?text=' + encodeURIComponent(im.para + ', encendí una estrella para ti.\n' + u);
  }
  function lienzo(k, fo) {
    const q = cual(), K = k || 1, c = q === 'hacer' ? H.im.c : tono(), ti = tinta(c), W = 1080, A = 1920, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W * K; cv.height = A * K; g.scale(K, K);
    const B = '"Bricolage Grotesque",system-ui,sans-serif', O = 'Outfit,system-ui,sans-serif', pet = PETALO.match(/d="[^"]+"/g).map((d) => new Path2D(d.slice(3, -1)));
    const est = (x, y, r, gi) => { g.save(); g.translate(x, y); g.rotate(gi || 0); g.scale(r / 300, r / 300); g.lineWidth = 17; g.lineJoin = 'round'; for (let i = 0; i < 5; i += 1) { pet.forEach((p) => { g.fill(p); g.stroke(p); }); g.rotate(Math.PI * .4); } g.restore(); };
    const letra = (px, f, e) => { g.font = (f === O ? '600 ' : '800 ') + px + 'px ' + f; if ('letterSpacing' in g) g.letterSpacing = (px * (e || 0)).toFixed(1) + 'px'; };
    const partir = (t, an) => { const l = []; let s = ''; t.split(' ').forEach((w) => { const z = s ? s + ' ' + w : w; if (s && g.measureText(z).width > an) { l.push(s); s = w; } else s = z; }); l.push(s); return l; };
    g.fillStyle = c; g.fillRect(0, 0, W, A); g.fillStyle = g.strokeStyle = ti;
    const sello = (y) => { est(122, y - 14, 36); letra(46, B, -.03); g.fillText('STARS', 176, y + 2); };
    if (q === 'micielo') {
      const t = trazar(960, 1150); g.translate(60, 190);
      g.lineWidth = 2.5 * t.k; t.ln.forEach((l) => { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
      t.Q.forEach((p) => est(p[0], p[1], p[2])); t.P.forEach((p, i) => { if (i < t.n) est(p[0], p[1], p[2]); else { g.beginPath(); g.arc(p[0], p[1], 3.5 * t.k, 0, 7); g.fill(); } });
      g.setTransform(1, 0, 0, 1, 0, 0); const m = mesDe(); let px = 210; letra(px, B, -.045); while (g.measureText(H.nombre()).width > 900 && px > 60) { px -= 4; letra(px, B, -.045); }
      g.fillText(H.nombre(), 84, 1530); letra(50, O); g.fillText(nomMes(m) + ' de ' + m.getFullYear(), 90, 1612); sello(1740);
      return cv;
    }
    const x = contenido(), im = fo === undefined ? H.im : Object.assign({}, H.im, { f: fo }); fondo(g, im, c, est);
    const an = 912, alto = x.para ? 760 : im.f ? 800 : 960; let px = x.largo ? 92 : 124, l;
    for (;;) { letra(px, B, -.04); l = partir(x.t, an); if (l.length * px * 1.02 <= alto && l.every((s) => g.measureText(s).width <= an)) break; px -= 2; }
    let y = 1500 - l.length * px * 1.02;
    if (x.para) { let pp = 190; letra(pp, B, -.045); while (g.measureText(x.para).width > an) { pp -= 4; letra(pp, B, -.045); } g.fillText(x.para, 84, y - 56); letra(px, B, -.04); }
    l.forEach((s, i) => g.fillText(s, 84, y + px * .8 + i * px * 1.02));
    letra(44, O); g.fillText(x.r, 86, 1562); if (x.d) g.fillText(x.d, 86, 1626); sello(1760);
    return cv;
  }
  // La estrella del fondo es un color plano, el mismo de la pantalla.
  const mezcla = (c) => { const a = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), k = c === '#1B2145' ? [108, 192, 196] : [242, 237, 228], f = c === '#1B2145' ? .22 : .36; return 'rgb(' + a.map((v, i) => Math.round(v + (k[i] - v) * f)).join(',') + ')'; };
  /* ── Crea una imagen (2 ene 2027, Juan: más días, más fondos). Lo que se ve es la imagen que se descarga. ── */
  // El estilo lo escoge la app al azar, no la persona (Juan, 2 ene 2027): Estrella o Cielo, en uno de los seis colores, sin repetir el anterior.
  let usado = -1;
  function estilo() { let n; do n = Math.floor(Math.random() * 12); while (n === usado || (usado >= 0 && n % 6 === usado % 6)); usado = n; return [TONOS[n % 6], Math.floor(n / 6)]; }
  function cieloQ() { const az = azar(7), Q = []; for (let i = 0; i < 54; i += 1) for (let j = 0; j < 60; j += 1) { const r = i < 3 ? [120, 84, 62][i] : [34, 22, 13][i % 3], x = r + 40 + az() * (1000 - 2 * r), y = r + 60 + az() * (620 - 2 * r); if (Q.some((p) => lejos(x, y, p[0], p[1]) < r + p[2] + 20)) continue; Q.push([x, y, r]); break; } return Q; }
  /* Los diseños del video y de la historia del Paso Diario: uno por color (Juan, 2 ene 2027). Las comillas viven en vista.js.
     P = { f, c, frase, ref }; t = segundos; sin t, la imagen quieta de la historia. Colores planos, sin desenfoques.
     f: 0 Estrella · 1 Cielo · 2 Órbitas · 3 Cometa · 4 Eco · 5 Cinco colores */
  const PET2 = () => PETALO.match(/d="[^"]+"/g).map((d) => new Path2D(d.slice(3, -1)));
  const paso = (x) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
  const CINCO = ['#98A3E6', '#6CC0C4', '#E6B24C', '#FF7F57', '#A3CC74'];
  // Dónde va la frase en cada diseño: ancho, alto máximo, letra más grande y borde de arriba (o de abajo).
  const CAJA = [{ an: 912, al: 800, px: 124, ab: 1480 }, { an: 912, al: 720, px: 124, ab: 1480 }, { an: 730, al: 560, px: 104, me: 905 }, { an: 912, al: 640, px: 120, ar: 250 }, { an: 912, al: 640, px: 120, ar: 250 }, { an: 912, al: 640, px: 120, ar: 250 }];
  function videoCuadro(g, P, seg, dura) {
    const W = 1080, A = 1920, fijo = seg === undefined, t = fijo ? 14 : seg, ti = tinta(P.c), suave = P.c === '#F2EDE4' ? 'rgb(214,209,206)' : mezcla(P.c), B = '"Bricolage Grotesque",system-ui,sans-serif', K = CAJA[P.f], cen = P.f === 2;
    const pet = P.pet || (P.pet = PET2());
    const pinta = (c) => { g.fillStyle = g.strokeStyle = c; };
    const petalo = (x, y, r, gi) => { if (r <= .5) return; g.save(); g.translate(x, y); g.rotate(gi); g.scale(r / 300, r / 300); g.lineWidth = 17; g.lineJoin = 'round'; pet.forEach((p) => { g.fill(p); g.stroke(p); }); g.restore(); };
    const est = (x, y, r, gi) => { for (let i = 0; i < 5; i += 1) petalo(x, y, r, gi + i * Math.PI * .4); };
    const letra = (px, e, pe) => { g.font = (pe || 800) + ' ' + px + 'px ' + B; if ('letterSpacing' in g) g.letterSpacing = (px * (e || 0)).toFixed(1) + 'px'; };
    g.globalAlpha = 1; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; pinta(P.c); g.fillRect(0, 0, W, A);
    if (P.f === 0) { const a = paso((t - .1) / 1.6); pinta(suave); est(860, 380, 430 * a, (a - 1) * 2.4 + t * .16); }
    if (P.f === 1) { const Q = P.Q || (P.Q = cieloQ()); Q.forEach((p, i) => { const a = paso((t - .2 - (i * 7 % Q.length) * .05) / .6); pinta(i % 3 === 0 ? ti : suave); est(p[0], p[1], p[2] * a * (1 + .07 * Math.sin(t * 1.6 + i * 2.1)), i + t * (i % 2 ? .12 : -.12)); }); }
    if (P.f === 2) {
      // Un disco con la frase adentro y estrellas que giran a su alrededor.
      const X = 540, Y = 905, a = paso((t - .1) / 1); pinta(suave); g.beginPath(); g.arc(X, Y, 470 * a, 0, 7); g.fill();
      [[590, .07, [[-2.3, 62], [1.15, 34]]], [735, -.05, [[-1.05, 74], [1.95, 88]]], [890, .035, [[-2, 38], [-1.3, 54], [1.3, 64]]]].forEach((o, n) => {
        const b = paso((t - .5 - n * .3) / .9); pinta(ti); g.lineWidth = 4; g.beginPath(); g.arc(X, Y, o[0], -1.57, -1.57 + 6.284 * b); g.stroke();
        o[2].forEach((s) => { const z = s[0] + (t - 14) * o[1], x = X + Math.cos(z) * o[0], y = Y + Math.sin(z) * o[0], r = s[1] * paso((t - 1 - n * .3) / .6); pinta(P.c); g.beginPath(); g.arc(x, y, r * 1.28, 0, 7); g.fill(); pinta(ti); est(x, y, r, t * .5 + s[0]); });
      });
    }
    if (P.f === 5) for (let i = 0; i < 5; i += 1) { const a = paso((t - .2 - i * .22) / .7); pinta(CINCO[i]); petalo(540, 1650, 590 * a, i * Math.PI * .4 + (1 - a) * -1.1 + t * .05); }
    if (P.f === 3) {
      // Cometa: la cabeza abajo y la cola abierta que se curva hacia arriba.
      const a = paso((t - .1) / 1.7), X = 1180 - 850 * a, Y = 1020 + 470 * a, s = Math.sin(t * 1.1) * 14;
      [[-205, 905, 230, suave], [-118, 1010, 205, ti], [0, 1135, 205, suave], [118, 1275, 205, ti], [205, 1430, 230, suave]].forEach((c, i) => {
        // hoja que nace en la cabeza y termina en punta
        const n = .62, ox = c[0] * n, oy = c[0] * .78, w = 34, fx = X + 1150, fy = Y + (c[1] - 1490) * 1.12 + s * (i - 2) * .5, mx = X + 480, my = Y + 60 + c[0] * 1.25 + (c[1] - 1490) * .25;
        pinta(c[3]); g.beginPath(); g.moveTo(X + ox - w * .6, Y + oy - w); g.quadraticCurveTo(mx, my - w, fx, fy); g.quadraticCurveTo(mx, my + w, X + ox + w * .6, Y + oy + w); g.closePath(); g.fill();
      });
      pinta(P.c); g.beginPath(); g.arc(X, Y, 262, 0, 7); g.fill(); pinta(ti); est(X, Y, 245, -a * 4 - t * .2);
    }
    if (P.f === 4) {
      // La estrella entera y su eco.
      for (let i = 5; i > 0; i -= 1) { const a = paso((t - .5 - i * .16) / .8); if (a <= 0) continue; const w = (i * 96) * a; pinta(i % 2 ? P.c : suave); g.save(); g.translate(540, 1500); g.scale(.72, .72); g.rotate(.2 + Math.sin(t * .5) * .05); g.lineJoin = 'round'; g.lineWidth = 17 + w * 2 / .72 * (1 + .02 * Math.sin(t * 1.5 + i)); for (let k = 0; k < 5; k += 1) { pet.forEach((p) => { g.fill(p); g.stroke(p); }); g.rotate(Math.PI * .4); } g.restore(); }
      const a = paso((t - .1) / .9); pinta(ti); est(540, 1500, 216 * a, .2 + Math.sin(t * .5) * .05);
    }
    if (!P.l) { let px = K.px; for (;;) { letra(px, -.04); const l = []; let s = ''; P.frase.split(/\s+/).forEach((w) => { const z = s ? s + ' ' + w : w; if (s && g.measureText(z).width > K.an) { l.push(s); s = w; } else s = z; }); l.push(s); if ((l.length * px * 1.02 <= K.al && l.every((x) => g.measureText(x).width <= K.an)) || px <= 40) { P.l = l; P.px = px; break; } px -= 2; } }
    pinta(ti); letra(P.px, -.04); let k = 0; const alto = P.l.length * P.px * 1.02, y = K.ar || (K.me ? K.me - alto / 2 - 20 : K.ab - alto), x0 = (W - K.an) / 2;
    P.l.forEach((l, i) => { let h = ''; const x = cen ? 540 - g.measureText(l).width / 2 : x0; l.split(' ').forEach((w) => { const a = paso((t - 1.5 - k * .2) / .5); if (a > 0) { g.globalAlpha = a; g.fillText(w, x + g.measureText(h).width, y + P.px * .8 + i * P.px * 1.02 + (1 - a) * 46); } h += w + ' '; k += 1; }); });
    const fin = 1.5 + k * .2 + .4, yr = K.ab ? 1548 : y + alto + 66; g.globalAlpha = paso((t - fin) / .6); letra(42, 0, 600); if (cen) g.textAlign = 'center'; g.fillText(P.ref, cen ? 540 : x0 + 2, yr); g.textAlign = 'left';
    // La firma
    g.globalAlpha = paso((t - fin - .4) / .6);
    if (K.ab) { est(122, 1686, 36, 0); letra(46, -.03); g.fillText('STARS', 176, 1702); letra(34, 0, 600); g.textAlign = 'right'; g.fillText('@starsapp.co', 996, 1700); }
    else { letra(34, 0, 600); g.textAlign = cen ? 'center' : 'left'; g.fillText('STARS · @starsapp.co', cen ? 540 : x0 + 2, yr + 58); }
    g.textAlign = 'left'; g.globalAlpha = 1;
    if (!fijo && P.f < 2) { pinta(ti); g.globalAlpha = .25; g.fillRect(84, 1790, 912, 6); g.globalAlpha = 1; g.fillRect(84, 1790, 912 * Math.min(1, t / dura), 6); }
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  function fondo(g, im, c, est) {
    const f = im.f || 0, suave = mezcla(c), ti = tinta(c);
    g.save(); g.fillStyle = g.strokeStyle = suave;
    if (f === 0) est(860, 380, 430, .2);
    if (f === 1) cieloQ().forEach((p, i) => { g.fillStyle = g.strokeStyle = i % 3 === 0 ? ti : suave; est(p[0], p[1], p[2], i); });
    g.restore();
  }
  function pHacer() {
    const im = H.im, hoy = clave(new Date());
    return cab(im.de === 'dia' ? 'Tu cielo' : 'Constelación') + '<div class="cst-hz"><div class="cst-pv" data-previa></div><div class="cst-pie">' +
      '<div class="cst-pa2"><button type="button" class="cst-go" data-a="frases">' + (im.k === hoy ? 'Frase de hoy' : (fechaDe(im.k).getDate() + ' de ' + MESES[fechaDe(im.k).getMonth()])) + ' · Cambiar</button><button type="button" class="cst-go li" data-a="modo" data-v="' + (im.v ? 0 : 1) + '" aria-pressed="' + Boolean(im.v) + '">Versículo</button></div>' +
      '<div class="cst-bs">' + botones() + '</div></div></div>';
  }
  function pintarPrevia(s) {
    const im = H.im; if (!im) return;
    if (!contenido()) { s.innerHTML = im.no ? '<p class="cst-ze">No se pudo abrir. Revisa tu conexión.</p>' : ''; return; }
    const ya = () => { if (H.im !== im || !s.isConnected) return; s.replaceChildren(lienzo(.6)); };
    Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"'), document.fonts.load('600 40px Outfit')]).then(ya, ya);
  }
  // Las frases de todos los Pasos Diarios ya publicados, de la más nueva a la más vieja.
  const INICIO = '2026-05-18';
  async function masFrases() {
    const l = H.fr || (H.fr = { hasta: 0, pide: false }); if (l.pide) return; l.pide = true;
    const h = new Date(); await Promise.all([0, 7, 14, 21, 28].map((n) => traerDia(clave(new Date(h.getFullYear(), h.getMonth(), h.getDate() - l.hasta - n, 12)))));
    l.hasta += 28; l.pide = false; H.n += 1; if (cual() === 'frases') repinta();
  }
  function pFrases() {
    const l = H.fr; if (!l) masFrases();
    const o = [], h = new Date(); let mes = '', fin = false;
    for (let i = 0; i < (l ? l.hasta : 0); i += 1) { const f = new Date(h.getFullYear(), h.getMonth(), h.getDate() - i, 12), k = clave(f), d = diasLeidos[k]; if (k < INICIO) { fin = true; break; } if (!d || !d.frase) continue; if (mes !== nomMes(f)) { mes = nomMes(f); o.push('<h2>' + mes + '</h2>'); } o.push('<button type="button" data-a="frase" data-v="' + k + '"><small>' + (i ? DIAS[f.getDay()] + ' ' + f.getDate() : 'Hoy') + '</small><b>' + esc(limpia(d.frase)) + '</b></button>'); }
    return cab('Atrás') + '<div class="cst-hoja"><h1>Escoge una frase</h1><div class="cst-li cst-fr">' + o.join('') + '</div>' + (l && l.hasta && !fin ? '<button type="button" class="cst-go" data-a="masfrases">Ver más frases</button>' : '') + '</div>';
  }
  let lista = null;
  // La imagen se prepara al abrir la pantalla: en iPhone el menú solo sale si el toque es inmediato.
  function preparar() {
    const q = cual(); lista = null;
    if (q !== 'micielo' && !((q === 'verdad' || q === 'hacer') && contenido())) return;
    const yo = lista = { b: null };
    yo.p = Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"'), document.fonts.load('600 40px Outfit')]).catch(() => {}).then(() => new Promise((ok, no) => lienzo().toBlob((b) => (b ? ok(yo.b = b) : no()), 'image/png'))); yo.p.catch(() => {});
  }
  function bajar(b) {
    const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = cual() === 'micielo' ? 'mi-cielo-' + MESES[mesDe().getMonth()] + '-' + mesDe().getFullYear() + '.png' : 'stars.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  function entregar(bt, mandar) {
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), tx = bt.textContent;
    const ya = (b) => { if ((mandar || ios) && puedeEnviar()) { navigator.share({ files: [new File([b], 'stars.png', { type: 'image/png' })] }).catch(() => { /* cerró el menú */ }); return; } bajar(b); bt.textContent = 'Descargada'; setTimeout(() => { bt.textContent = tx; }, 2400); };
    if (!lista) return;
    if (lista.b) ya(lista.b); else lista.p.then(ya, () => { bt.textContent = 'No se pudo'; setTimeout(() => { bt.textContent = tx; }, 2400); });
  }

  /* ── Regala una estrella ── */
  const regalo = () => H.re || (H.re = { para: '', e: -1, g: -1 });
  const pRegalo = () => { const r = regalo(); if (r.g < 0) return cab('Constelación') + SIMBOLO + '<div class="cst-hoja"><h1>¿Para quién es esta estrella?</h1><div class="cst-dos"><button type="button" data-a="grupo" data-v="1">Para alguien que pasa por algo difícil</button><button type="button" data-a="grupo" data-v="0">Para alguien que está bien</button></div></div>'; return cab('Atrás') + SIMBOLO + '<form class="cst-hoja" data-f="regalo" novalidate><h1>¿Para quién es esta estrella?</h1><label>Su nombre<input id="cst-p" autocomplete="off" autocapitalize="words" maxlength="18" value="' + esc(r.para) + '"></label><p class="cst-et">¿Cómo está?</p><div class="cst-es" role="group" aria-label="Cómo está">' + window.STARS_VERDADES.como.map((c, i) => c[2] !== r.g ? '' : '<button type="button" data-a="como" data-v="' + i + '" aria-pressed="' + (r.e === i) + '">' + c[0] + '</button>').join('') + '</div><p class="cst-mal" role="alert" hidden></p><button class="cst-go">Encender</button></form>'; };
  function encender() {
    const r = regalo(); r.para = r.para.trim();
    if (r.para.length < 2) return mal('Escribe su nombre.');
    if (r.e < 0) return mal('Escoge cómo está.');
    H.im = { de: 'regalo', para: r.para, e: r.e, i: 0, c: TONOS[[0, 3, 2, 3, 4, 0, 2, 1][r.e % 8]] }; H.vista = 'verdad'; H.n += 1; return repinta();
  }

  /* ── Antes de dormir: la Escritura y la oración de cierre de ese mismo día, con la voz de STARS, y silencio.
     Todo va amarrado al fondo (un audio de cinco minutos que se repite), así sigue sonando con la pantalla apagada. ── */
  const AUD = '/rediseno/audio/noche-', LAPSO = 300;
  const noDia = () => clave(new Date(Date.now() - 4 * 36e5));   // después de medianoche sigue siendo la noche del mismo día
  const huellaDe = (t) => { const b = new TextEncoder().encode(String(t || '').replace(/[«»“”]/g, '').replace(/\s+/g, ' ').trim()); let h = 0x811c9dc5; for (let i = 0; i < b.length; i += 1) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0') + '-' + b.length.toString(16); };
  let vocesIdx = null, guion = null;
  async function prepararNoche() {
    const k = noDia(); if (guion && guion.k === k && guion.d) return;
    const d = await traerDia(k);
    try { vocesIdx = vocesIdx || await (await fetch('/audio-voz/indice.json')).json(); } catch (_) { /* sin señal */ }
    const voz = (t) => { const h = huellaDe(t), v = ['AlgiebaGratis', 'Algieba'].find((n) => vocesIdx && vocesIdx[n] && vocesIdx[n][h]); return v ? '/audio-voz/' + v + '/' + h + '.mp3' : ''; };
    guion = { k: k, d: d, s: [] };
    if (!d) return;
    const e = voz(d.texto_ntv && d.texto_ntv.cuerpo), o = voz(d.oracion_cierre);
    if (e) guion.s.push({ a: e, s: 5, c: refDe(d), t: limpia(d.frase) });
    if (o) guion.s.push({ a: AUD + 'oremos.mp3', s: 14, c: 'Oración', t: 'Vamos a orar.' }, { a: o, s: 2, c: 'Oración', t: (String(d.oracion_cierre).match(/^[^.!?]+[.!?]/) || [''])[0] });
  }
  const pDormir = () => { prepararNoche(); const m = leer('noche', 10); return cab('Constelación') + '<div class="cst-cielo" data-cielo="noche"></div><div class="cst-fo" data-libre><h1>Buenas noches, ' + esc(H.nombre().split(' ')[0]) + '.</h1><div class="cst-ch tres" role="group" aria-label="Cuánto tiempo">' + [5, 10, 20].map((n) => '<button type="button" data-a="minutos" data-v="' + n + '" aria-pressed="' + (m === n) + '">' + n + ' min</button>').join('') + '</div><button type="button" class="cst-go" data-a="apagar">Apagar el día</button></div>'; };
  const reloj = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function pNoche() {
    const o = H.no;
    if (!o || o.fin) return cab('Constelación') + SIMBOLO + '<div class="cst-fin">' + icono + '<h1>Descansa.<br>Él no se duerme.</h1></div>';
    return cab('Antes de dormir') + '<div class="cst-cielo" data-cielo="noche"></div><div class="cst-fo" data-libre><p class="cst-ze">' + o.c + '</p><h1>' + esc(o.t) + '</h1><div class="cst-ba"><i style="width:' + (100 * va() / o.total) + '%"></i></div><p class="cst-re"><span>' + reloj(va()) + '</span><span>' + reloj(o.total) + '</span></p><button type="button" class="cst-pa' + (o.pausa ? ' toca' : '') + '" data-a="pausa" aria-label="' + (o.pausa ? 'Seguir' : 'Pausar') + '"><i></i><i></i></button></div>';
  }
  const va = () => (H.no ? Math.min(H.no.total, H.no.vueltas * LAPSO + H.no.m.currentTime) : 0);
  const momento = (c, t) => { H.no.c = c; H.no.t = t; H.n += 1; if (cual() === 'noche') repinta(); };
  function empezarNoche() {
    pararNoche();
    const o = H.no = { total: leer('noche', 10) * 60, vueltas: 0, m: new Audio(AUD + 'fondo.mp3'), v: new Audio(AUD + 'saludo.mp3'), i: -1, sig: 0, habla: true, pausa: false, c: '', t: 'Quédate un momento aquí, con Dios.' };
    const sigue = () => { if (H.no !== o) return; o.habla = false; o.i += 1; const s = (guion && guion.s) || []; if (o.i < s.length) o.sig = va() + s[o.i].s; else { o.sig = Infinity; if (!o.adios) setTimeout(() => { if (H.no === o && !o.adios && !o.fin) momento('Silencio', 'Él está contigo.'); }, 3000); } };
    const di = (a) => { o.habla = true; o.v.src = a; o.v.play().catch(() => { if (!o.pausa) sigue(); }); };
    o.v.onended = () => { if (o.adios) o.habla = false; else sigue(); }; o.v.onerror = () => { if (o.adios) o.habla = false; else sigue(); };
    const fin = () => { if (H.no !== o || o.fin) return; o.m.pause(); o.v.pause(); o.fin = true; H.n += 1; if (cual() === 'noche') repinta(); };
    o.m.onended = () => { if (H.no !== o) return; o.vueltas += 1; if (o.vueltas * LAPSO >= o.total) fin(); else o.m.play().catch(() => {}); };
    o.m.ontimeupdate = () => {
      if (H.no !== o || o.fin || o.pausa) return;
      const s = va(), b = H.host && H.host.querySelector('.cst-ba i'), r = H.host && H.host.querySelector('.cst-re span');
      if (b) { b.style.width = 100 * s / o.total + '%'; r.textContent = reloj(s); }
      if (!o.adios && !o.habla && s > o.total - 14) { o.adios = true; momento('', 'Descansa. Él no se duerme.'); di(AUD + 'descansa.mp3'); }
      else if (!o.habla && !o.adios && s >= o.sig) { const x = guion.s[o.i]; momento(x.c, x.t); di(x.a); }
    };
    o.m.onerror = () => { if (H.no === o) { pararNoche(); H.vista = 'dormir'; repinta(); } };
    o.m.play().catch(() => {}); o.v.play().catch(() => {});
    if ('mediaSession' in navigator && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: 'Antes de dormir', artist: 'STARS', artwork: [{ src: '/icons/icon-512-v4.png', sizes: '512x512', type: 'image/png' }] }); ['play', 'pause'].forEach((n) => navigator.mediaSession.setActionHandler(n, () => pausar(n === 'pause'))); }
    H.vista = 'noche'; H.n += 1; repinta();
  }
  function pausar(si) {
    const o = H.no; if (!o || o.fin) return;
    o.pausa = si; if (si) { o.m.pause(); o.v.pause(); } else { o.m.play().catch(() => {}); if (o.habla) o.v.play().catch(() => {}); }
    H.n += 1; if (cual() === 'noche') repinta();
  }
  function pararNoche() {
    const o = H.no; if (!o) return;
    H.no = null; o.m.onended = o.m.ontimeupdate = o.m.onerror = o.v.onended = o.v.onerror = null; o.m.pause(); o.v.pause();
    if ('mediaSession' in navigator) { navigator.mediaSession.metadata = null; ['play', 'pause'].forEach((n) => navigator.mediaSession.setActionHandler(n, null)); }
  }

  function tocarZona(a, v, b, ev) {
    if (a === 'ver' && v === 'crear') { H.im = null; return abrirDia('crear', clave(new Date())); }
    if (a === 'estrella') return abrirDia('dia', v);
    if (a === 'frases') { H.vista = 'frases'; return repinta(); }
    if (a === 'masfrases') { b.textContent = 'Un momento…'; masFrases(); return undefined; }
    if (a === 'frase') return abrirDia(H.im.de, v);
    if (a === 'otrodia') { const f = fechaDe(H.im.k); f.setDate(f.getDate() + Number(v)); if (clave(f) > clave(new Date()) || Date.now() - f > 31 * 864e5) return undefined; return abrirDia('crear', clave(f)); }
    if (a === 'modo') { const es = estilo(); H.im.v = Number(v); H.im.c = es[0]; H.im.f = es[1]; H.n += 1; return repinta(); }
    if (a === 'tono') { H.im.c = v; H.n += 1; return repinta(); }
    if (a === 'grupo') { const r = regalo(); r.g = Number(v); r.e = -1; H.n += 1; return repinta(); }
    if (a === 'otraverdad') { H.im.i = (H.im.i + 1) % window.STARS_VERDADES.como[H.im.e][1].length; H.n += 1; return repinta(); }
    // El menú de compartir del teléfono entrega el mensaje directo a WhatsApp: el enlace sin número se quedaba cargando en «Enviar a…» (Juan, 2 ene 2027).
    if (a === 'wa') { if (ev && delTel()) { ev.preventDefault(); navigator.share({ text: mensaje() }).catch((e) => { if (!e || e.name !== 'AbortError') location.href = enlace(); }); } return true; }
    if (a === 'bajar' || a === 'mandar') return entregar(b, a === 'mandar');
    if (a === 'como') { regalo().e = Number(v); H.n += 1; return repinta(); }
    if (a === 'minutos') { guardar('noche', Number(v)); H.n += 1; return repinta(); }
    if (a === 'apagar') return empezarNoche();
    if (a === 'pausa') return pausar(!H.no.pausa);
    return false;
  }

  const pJuego = () => cab('Constelación') + '<div class="cst-jg" data-juego></div>';
  const pColores = () => cab('Constelación') + '<div class="cst-hoja"><h1>Tu color</h1><div class="cst-cc">' + COLORES.map((c) => '<button type="button" data-a="color" data-v="' + c[1] + '" style="--c:' + c[1] + '" aria-pressed="' + ((color() || COLORES[0][1]) === c[1]) + '"><svg viewBox="-320 -332 640 640" aria-hidden="true">' + ESTRELLA + '<use href="#cst-e" x="-320" y="-332" width="640" height="640"/></svg>' + c[0] + '</button>').join('') + '</div></div>';
  const pLibros = () => cab('Constelación') + '<div class="cst-hoja cst-lb"><strong>5%</strong><h1>menos en los libros de El Coffee</h1><p class="cst-ze">Muestra esta pantalla al pagar.</p><p class="cst-q"><b>' + esc(H.nombre()) + '</b><span>' + fechaTxt() + '</span></p></div>';

  function cual() {
    if (activa() && H.vista !== 'donar') return ({ nuevo: H.dia === null ? 'nuevo' : 'dia', cieloMes: 'cieloMes', micielo: 'micielo', verdad: H.im && H.im.de !== 'regalo' ? 'hacer' : 'verdad', frases: 'frases', juego: 'juego', regalo: 'regalo', dormir: 'dormir', noche: 'noche', colores: 'colores', libros: 'libros' })[H.vista] || 'cielo';
    if (!activa() && ((H.est && H.est.pendiente) || (H.don && H.don.paso === 'enviado'))) return 'espera';
    return donacion().paso;
  }
  const oscura = () => activa() && H.vista !== 'donar';
  const PANT = { valor: pValor, datos: pDatos, pagar: pPagar, espera: pEspera, enviado: pEspera, cielo: pCielo, nuevo: pNuevo, dia: pDia, cieloMes: pCieloMes, micielo: pMiCielo, verdad: pVerdad, hacer: pHacer, frases: pFrases, juego: pJuego, regalo: pRegalo, dormir: pDormir, noche: pNoche, colores: pColores, libros: pLibros };

  function llenarCielos() {
    if (!H.host) return;
    const n = H.host.querySelector('.cst-nom');
    if (n) { // el nombre siempre cabe en un renglón
      n.style.fontSize = ''; const s = n.firstChild, w = n.clientWidth;
      if (s.offsetWidth > w) n.style.fontSize = Math.floor(parseFloat(getComputedStyle(n).fontSize) * w / s.offsetWidth) + 'px';
    }
    H.host.querySelectorAll('[data-figura]').forEach(pintarFigura);
    const jg = H.host.querySelector('[data-juego]'); if (jg && window.STARS_JUEGO) window.STARS_JUEGO.montar(jg, { petalos: PETALO.match(/d="[^"]+"/g).map((d) => d.slice(3, -1)), color: color() || COLORES[0][1], record: () => leer('record', 0), marca: (n) => guardar('record', n), leer: (l, c) => H.leer(l, c) });
    H.host.querySelectorAll('[data-cielo]').forEach((c) => cielo(c, c.getAttribute('data-cielo')));
  }
  function dibujar(forzar) {
    if (!H.host) return;
    const q = cual(), f = [q, H.vista, H.dia, H.mes, color(), H.nombre(), JSON.stringify(H.est), H.sem ? H.sem.length : '', H.n, JSON.stringify(H.don && [H.don.cada, H.don.otro, H.don.otro ? 0 : H.don.valor])].join('|');
    if (!forzar && f === H.firma && H.host.firstChild) return;
    const otra = H.ultima !== q; H.firma = f; H.ultima = q;
    H.host.className = 'cst v-' + q + (oscura() ? ' osc' : '') + (tono() ? ' tono t' + TONOS.indexOf(tono()) : '');
    H.host.style.setProperty('--e', color() || COLORES[0][1]);
    H.host.innerHTML = (q === 'cielo' && !leer('prendida', 0) ? (guardar('prendida', 1), H.host.classList.add('nace'), '') : '') + PANT[q]();
    llenarCielos(); { const pv = H.host.querySelector('[data-previa]'); if (pv) pintarPrevia(pv); } preparar();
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
    if (tocarZona(a, v, b, e) !== false) return;
    if (a === 'ver') { if (v === 'regalo') H.re = null; if (v !== 'micielo') H.mes = 0; H.vista = v; H.dia = null; return repinta(); }
    if (a === 'dia') { H.dia = Number(v); return repinta(); }
    if (a === 'mes') { H.mes = Math.min(0, H.mes + Number(v)); return repinta(); }
    if (a === 'color') { guardar('color', v); return repinta(); }
    if (a === 'volver') {
      const q = cual();
      if (q === 'dia') H.dia = null; else if (q === 'regalo' && regalo().g >= 0) { regalo().g = -1; regalo().e = -1; H.n += 1; } else if (q === 'datos') d.paso = 'valor'; else if (q === 'pagar') d.paso = 'datos'; else if (q === 'enviado') { H.don = null; H.vista = ''; } else if (q === 'noche') { const f = H.no && H.no.fin; pararNoche(); H.vista = f ? '' : 'dormir'; } else if (q === 'micielo') H.vista = 'cieloMes'; else if (q === 'frases') H.vista = 'verdad'; else if (q === 'verdad' || q === 'hacer') H.vista = H.im.de === 'dia' ? 'cieloMes' : H.im.de === 'regalo' ? 'regalo' : ''; else H.vista = '';
      return repinta();
    }
  }
  async function enviar(e) {
    e.preventDefault();
    if (e.target.dataset.f === 'regalo') return encender();
    const d = donacion(), f = e.target.dataset.f, b = e.target.querySelector('.cst-go'), txt = b.textContent;
    mal('');
    if (f === 'datos') {
      d.nombre = document.getElementById('cst-n').value.trim(); d.whatsapp = document.getElementById('cst-w').value.trim();
      if (d.nombre.length < 3) return mal('Escribe tu nombre y apellido.');
      if (d.whatsapp.replace(/\D/g, '').length < 10) return mal('Escribe tu WhatsApp, con los 10 números.');
      if (!d.valor) return mal('Escribe el valor de tu donación.');
      if (d.valor < MINIMO) return mal('La donación mínima es de ' + cop(MINIMO) + '.');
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
      else if (arch) { guardar('datos', { nombre: d.nombre, whatsapp: d.whatsapp }); d.paso = 'enviado'; H.vista = activa() ? 'donar' : ''; H.est = Object.assign({}, H.est, { pendiente: true, cada: d.cada, valor: d.valor }); guardar('estado', H.est); H.don = d; repinta(); preguntar(); return; }
      // Si el celular cierra la app mientras la persona está en la del banco, sigue donde iba.
      else { d.id = r.id; d.paso = 'pagar'; guardar('datos', { nombre: d.nombre, whatsapp: d.whatsapp, cada: d.cada, valor: d.valor, otro: d.otro, id: d.id, paso: 'pagar' }); repinta(); return; }
    } catch (_) { mal('No se pudo enviar. Revisa tu conexión e intenta de nuevo.'); }
    b.disabled = false; b.textContent = txt;
  }
  function escribir(e) {
    if (e.target.id === 'cst-p') { const n = window.STARS_VERDADES.nombre(e.target.value); if (n !== e.target.value) e.target.value = n; regalo().para = n; mal(''); }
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
      el.addEventListener('click', tocar); el.addEventListener('submit', enviar); el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-a]')) { e.preventDefault(); tocar(e); } }); el.addEventListener('input', escribir); el.addEventListener('change', escribir);
      preguntar();
    }
    dibujar();
  }
  window.STARS_CST = {
    videoCuadro: videoCuadro,
    montar: montar, cuenta: cuenta, activa: activa, preguntar: preguntar, salir: () => { if (H.no) { pararNoche(); H.vista = 'dormir'; } },
    inicio: () => { pararNoche(); if (H.vista !== 'donar' || activa()) H.vista = ''; H.dia = null; },
    conectar: (o) => Object.assign(H, o),
    marco: () => (oscura() ? ' en-cst' : ' en-don'),
    color: () => (activa() ? color() : ''),
    // Recordatorio en el inicio, solo para quien escogió «Cada mes».
    aviso: () => Boolean(H.est && mensual() && !H.est.pendiente && hasta() && faltan() <= 3 && faltan() > -20),
    avisoTocar: () => { if (activa()) { H.don = null; H.vista = 'donar'; } }
  };
})();
