/* STARS · Administración (26 dic 2026)
   Reemplaza la barra vieja. Se abre con la llavecita de Ajustes y solo la descarga la cuenta administradora.
   Cuatro cosas: ver otra fecha, restaurar racha (varios días a la vez), rifas y estrellas perdidas.
   Rifas y Estrellas usan la misma lógica de siempre (index.html): aquí solo cambian de casa y de diseño. */
(function () {
  'use strict';
  if (window.STARS_ADMIN) return;

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const LLAVE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg>';
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dos = (n) => String(n).padStart(2, '0');
  const clave = (a, m, d) => a + '-' + dos(m + 1) + '-' + dos(d);
  const hoyReal = () => { const h = new Date(); return clave(h.getFullYear(), h.getMonth(), h.getDate()); };
  const dia = (k) => { const p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };
  const largo = (k) => dia(k).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  // «9, 10 y 11 de diciembre»
  function listaDias(ks) {
    const grupos = [];
    ks.slice().sort().forEach((k) => {
      const [a, m, d] = k.split('-').map(Number); const g = grupos[grupos.length - 1];
      if (g && g.a === a && g.m === m) g.d.push(d); else grupos.push({ a: a, m: m, d: [d] });
    });
    const y = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : String(l[0]));
    return y(grupos.map((g) => y(g.d) + ' de ' + MESES[g.m - 1]));
  }

  const CSS = `
#adm{position:fixed;inset:0;z-index:10001;background:#f2ede4;color:#1b2145;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;font:400 16px/1.45 "Outfit",system-ui,sans-serif}
#adm::-webkit-scrollbar{display:none}
#adm[hidden],#adm [hidden]{display:none!important}
#adm *{box-sizing:border-box}
#adm button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
#adm button:focus-visible,#adm input:focus-visible,#adm select:focus-visible,#adm textarea:focus-visible{outline:3px solid #1b2145;outline-offset:2px}
#adm svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;width:22px;height:22px;display:block}
.adm-top{position:sticky;top:0;z-index:2;background:var(--c,#ff7f57);color:#1b2145;padding:calc(env(safe-area-inset-top) + 14px) 20px 14px}
.adm-top>div{max-width:860px;margin:0 auto;display:flex;align-items:center;gap:12px}
.adm-top h1{flex:1;min-width:0;margin:0;font:800 28px/32px "Bricolage Grotesque",sans-serif;letter-spacing:-.03em}
.adm-top button{width:44px;height:44px;flex:none;display:grid!important;place-items:center;border-radius:14px;border:2px solid #1b2145!important}
.adm-c{max-width:860px;margin:0 auto;padding:24px 20px 60px}
.adm-m{display:grid;gap:14px}
#adm .adm-op{display:flex;flex-direction:column;gap:6px;min-height:132px;padding:22px;border-radius:26px;background:var(--c);justify-content:flex-end}
.adm-op strong{font:800 27px/30px "Bricolage Grotesque",sans-serif;letter-spacing:-.03em}
.adm-op span{font-size:16px}
.adm-p{margin:0 0 18px;max-width:60ch}
.adm-l{display:block;font-weight:600;margin:0 0 8px}
.adm-f{display:flex;gap:10px;flex-wrap:wrap}
#adm .adm-in{flex:1 1 220px;min-width:0;width:100%;min-height:52px;padding:12px 16px;border:2px solid #1b2145;border-radius:16px;background:#fff;color:#1b2145;font:400 16px/1.4 "Outfit",sans-serif}
#adm .adm-b{min-height:52px;padding:0 24px;border-radius:999px;background:#1b2145;color:#f2ede4;font-weight:600;text-align:center}
#adm .adm-b.linea{background:transparent;color:#1b2145;border:2px solid #1b2145}
#adm .adm-b:disabled{background:#cfcbc6;color:#5c6080;cursor:default}
.adm-e{min-height:24px;margin:14px 0 0}
.adm-e:empty{min-height:0;margin:0}
.adm-e.mal{color:#a3231b;font-weight:600}
.adm-per{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:baseline;margin:0 0 18px}
.adm-per strong{font:800 24px/28px "Bricolage Grotesque",sans-serif;letter-spacing:-.02em;overflow-wrap:anywhere}
.adm-cal{background:#fff;border-radius:26px;padding:18px 16px;max-width:520px}
.adm-mes{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.adm-mes strong{font:700 20px/24px "Bricolage Grotesque",sans-serif}
.adm-mes strong::first-letter{text-transform:uppercase}
#adm .adm-mes button{width:44px;height:44px;display:grid;place-items:center;border-radius:14px}
#adm .adm-mes button:disabled{opacity:.25;cursor:default}
.adm-g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;justify-items:center}
.adm-g i{font:600 13px/22px "Outfit",sans-serif;color:#5c6080}
#adm .adm-d{position:relative;width:100%;max-width:52px;aspect-ratio:1;border-radius:50%;border:2px solid #c3c4d0;display:grid;place-items:center;font-weight:600;text-align:center}
#adm .adm-d:disabled{cursor:default}
#adm .adm-d.ok{background:#a3cc72;border-color:#a3cc72}
#adm .adm-d.no{border-color:transparent;color:#8c8fa6}
#adm .adm-d.sel{background:#1b2145;border-color:#1b2145;color:#f2ede4}
.adm-ley{display:flex;flex-wrap:wrap;gap:6px 18px;margin:14px 2px 0;font-size:14px}
.adm-ley span{display:inline-flex;align-items:center;gap:7px}
.adm-ley b{width:16px;height:16px;border-radius:50%;border:2px solid #c3c4d0}
.adm-ley b.ok{background:#a3cc72;border-color:#a3cc72}.adm-ley b.sel{background:#1b2145;border-color:#1b2145}
.adm-res{margin:20px 0 0;max-width:520px;display:grid;gap:14px}
.adm-ck{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.adm-ck input{width:22px;height:22px;accent-color:#1b2145}
.adm-conf{background:#e6b24c;border-radius:26px;padding:22px;max-width:520px;margin-top:20px}
.adm-conf strong,.adm-listo strong{display:block;font:800 24px/28px "Bricolage Grotesque",sans-serif;letter-spacing:-.02em;margin-bottom:6px}
.adm-conf p,.adm-listo p{margin:0 0 18px;overflow-wrap:anywhere}
.adm-listo{background:#a3cc72;border-radius:26px;padding:28px 24px;max-width:520px}
.adm-listo strong{font-size:34px;line-height:37px}
/* Rifas y Estrellas: la misma ventana de antes, vestida con el diseño nuevo */
#adm .adm-viejo section{width:auto!important;max-height:none!important;overflow:visible!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;color:#1b2145!important}
#adm .adm-viejo section>div:first-child,#adm .adm-viejo section>h2,#adm .adm-viejo .adm-cerrar{display:none!important}
#adm .adm-viejo *{color:#1b2145!important}
#adm .adm-viejo p,#adm .adm-viejo label,#adm .adm-viejo [role=status]{font-size:16px!important}
#adm .adm-viejo input:not([type=checkbox]),#adm .adm-viejo select{background:#fff!important;border:2px solid #1b2145!important;border-radius:16px!important;min-height:50px!important;width:100%!important;font-size:16px!important}
#adm .adm-viejo label{flex:1 1 220px}
#adm .adm-viejo input[type=checkbox]{accent-color:#1b2145!important;width:20px!important;height:20px!important}
#adm .adm-viejo button{min-height:50px;padding:0 22px!important;border-radius:999px!important;border:2px solid #1b2145!important;background:transparent!important;font-weight:600!important;text-align:center!important;font-size:16px!important}
#adm .adm-viejo button[onclick*=Consultar]{background:#1b2145!important;color:#f2ede4!important;order:-1}
#adm .adm-viejo button:disabled{border-color:#c3c4d0!important;color:#8c8fa6!important}
#adm .adm-viejo section>div:last-child{justify-content:flex-start!important}
#adm .adm-viejo #admin-informe-resultados,#adm .adm-viejo #admin-estrellas-lista{overflow-x:auto;background:#fff;border-radius:22px;padding:14px;scrollbar-width:none}
#adm .adm-viejo #admin-informe-resultados div,#adm .adm-viejo #admin-informe-evento{background-color:transparent!important}
#adm .adm-viejo #admin-informe-evento{border:2px solid #c3c4d0!important;border-radius:22px!important;padding:18px!important}
@media(min-width:700px){.adm-m{grid-template-columns:1fr 1fr}#adm .adm-op{min-height:180px;padding:26px}.adm-top h1{font-size:36px;line-height:40px}.adm-top{padding-left:32px;padding-right:32px}.adm-c{max-width:924px;padding:32px 32px 70px}.adm-dos{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:start}.adm-dos .adm-res,.adm-dos .adm-conf{margin-top:0}}
`;

  const VISTAS = {
    menu: { t: 'Administración', c: '#ff7f57' },
    fecha: { t: 'Ver otra fecha', c: '#97a4e6' },
    racha: { t: 'Restaurar racha', c: '#a3cc72' },
    rifas: { t: 'Rifas', c: '#e6b24c' },
    estrellas: { t: 'Estrellas perdidas', c: '#6cc0c4' }
  };
  let raiz = null, vista = 'menu', antes = null, turno = 0;
  let r = null;   // restaurar racha: persona, días, marcados, mes que se ve
  let f = null;   // ver otra fecha: mes que se ve

  const q = (s) => raiz.querySelector(s);
  const ESTADO = '<p class="adm-e" role="status"></p>';
  function decir(t, mal) { const e = q('.adm-e'); if (e) { e.textContent = t || ''; e.classList.toggle('mal', Boolean(mal)); } }

  function calendario(a, m, celda, siguiente) {
    const vacios = (new Date(a, m, 1).getDay() + 6) % 7, total = new Date(a, m + 1, 0).getDate();
    let h = '<div class="adm-mes"><button data-a="mes-" aria-label="Mes anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><strong>' + MESES[m] + ' ' + a +
      '</strong><button data-a="mes+" aria-label="Mes siguiente"' + (siguiente ? '' : ' disabled') + '><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="adm-g">' +
      ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => '<i>' + d + '</i>').join('') + '<span></span>'.repeat(vacios);
    for (let d = 1; d <= total; d++) {
      const k = clave(a, m, d), c = celda(k);
      h += '<button class="adm-d ' + c.cls + '" data-dia="' + k + '" aria-label="' + esc(largo(k) + (c.l ? ', ' + c.l : '')) + '"' + (c.sel != null ? ' aria-pressed="' + c.sel + '"' : '') + (c.no ? ' disabled' : '') + '>' + d + '</button>';
    }
    return h + '</div>';
  }

  function verMenu() {
    const op = (v, d) => '<button class="adm-op" style="--c:' + VISTAS[v].c + '" data-ir="' + v + '"><strong>' + VISTAS[v].t + '</strong><span>' + d + '</span></button>';
    return '<div class="adm-m">' + op('fecha', 'Abrir la app como se ve otro día.') + op('racha', 'Devolverle uno o varios días a una persona.') +
      op('rifas', 'Quién completó la racha, avisos y sorteo.') + op('estrellas', 'Revisar saldos y devolver las que faltan.') + '</div>';
  }

  function verFecha() {
    const hoy = hoyReal(), puesta = window.ADMIN_DATE ? clave(window.ADMIN_DATE.getFullYear(), window.ADMIN_DATE.getMonth(), window.ADMIN_DATE.getDate()) : hoy;
    return '<p class="adm-p">' + (puesta === hoy ? 'Toque un día y la app se abre como se ve ese día.' : 'Está viendo el <b>' + largo(puesta) + '</b>. Toque otro día o vuelva a hoy.') + '</p>' +
      '<div class="adm-cal">' + calendario(f.a, f.m, (k) => ({ cls: k === puesta ? 'sel' : (k === hoy ? 'ok' : ''), l: k === hoy ? 'hoy' : '' }), true) + '</div>' +
      (puesta === hoy ? '' : '<div class="adm-ley"><span><b class="ok"></b>Hoy</span><span><b class="sel"></b>El que está viendo</span></div>') + ESTADO +
      (puesta === hoy ? '' : '<button class="adm-b" data-a="hoy">Volver a hoy</button>');
  }

  function verRacha() {
    if (r.listo) {
      return '<div class="adm-listo" tabindex="-1"><strong>Listo, racha restaurada</strong><p>' + esc(r.listo) + '</p><div class="adm-f"><button class="adm-b" data-a="terminar">Terminar</button><button class="adm-b linea" data-a="otra">Otra persona</button></div></div>';
    }
    if (!r.dias) {
      return '<form data-f="buscar"><label class="adm-l" for="adm-correo">Correo de la persona</label><div class="adm-f"><input id="adm-correo" class="adm-in" type="email" inputmode="email" autocomplete="off" autocapitalize="none" placeholder="persona@correo.com" value="' + esc(r.correo) + '"><button class="adm-b">Ver sus días</button></div></form>' + ESTADO;
    }
    const n = r.sel.size;
    const cel = (k) => {
      if (k > r.hoy) return { cls: 'no', no: true };
      if (r.dias[k] === 'completo' || r.dias[k] === 'restaurado') return { cls: 'ok', no: true, l: 'completo' };
      const s = r.sel.has(k); return { cls: s ? 'sel' : '', sel: s, l: s ? 'para restaurar' : 'sin completar', no: r.ocupado };
    };
    const [ha, hm] = r.hoy.split('-').map(Number);
    let h = '<div class="adm-per"><strong>' + esc(r.persona.nombre || r.persona.email) + '</strong>' + (r.persona.nombre ? '<span>' + esc(r.persona.email) + '</span>' : '') + '</div>' +
      '<div class="adm-dos"><div class="adm-cal">' + calendario(r.a, r.m, cel, r.a < ha || (r.a === ha && r.m < hm - 1)) +
      '<div class="adm-ley"><span><b class="ok"></b>Completo</span><span><b></b>Sin completar</span><span><b class="sel"></b>Para restaurar</span></div></div>';
    if (r.confirma) {
      return h + '<div class="adm-conf"><strong>¿' + (n === 1 ? 'Restaurar este día' : 'Restaurar estos ' + n + ' días') + '?</strong><p>' + esc(listaDias([...r.sel])) + (r.estrella ? ', y reponer 1 estrella' : '') + '. Para ' + esc(r.persona.nombre || r.persona.email) + '.</p><div class="adm-f"><button class="adm-b" data-a="si"' + (r.ocupado ? ' disabled' : '') + '>' + (r.ocupado ? 'Restaurando…' : 'Sí, restaurar') + '</button><button class="adm-b linea" data-a="no"' + (r.ocupado ? ' disabled' : '') + '>Todavía no</button></div>' + ESTADO + '</div></div>';
    }
    return h + '<div class="adm-res"><p style="margin:0">' + (n ? 'Va a restaurar: <b>' + esc(listaDias([...r.sel])) + '</b>.' : 'Toque los días que quiere restaurar. Pueden ser varios y de varios meses.') + '</p>' +
      '<label class="adm-ck"><input type="checkbox" data-k="estrella"' + (r.estrella ? ' checked' : '') + '>Reponerle también 1 estrella (tiene ' + r.estrellas + ')</label>' +
      '<div><label class="adm-l" for="adm-nota">Nota (opcional)</label><textarea id="adm-nota" class="adm-in" rows="2" maxlength="500">' + esc(r.nota) + '</textarea></div>' +
      '<div class="adm-f"><button class="adm-b" data-a="revisar"' + (n ? '' : ' disabled') + '>' + (n > 1 ? 'Restaurar ' + n + ' días' : (n ? 'Restaurar 1 día' : 'Restaurar')) + '</button><button class="adm-b linea" data-a="otra">Otra persona</button></div>' + ESTADO + '</div></div>';
  }

  function pintar(arriba) {
    const v = VISTAS[vista];
    const foco = document.activeElement && raiz.contains(document.activeElement) ? document.activeElement : null;
    const sel = foco && (foco.dataset.dia ? '[data-dia="' + foco.dataset.dia + '"]' : (foco.dataset.a ? '[data-a="' + foco.dataset.a + '"]' : ''));
    q('.adm-top').style.setProperty('--c', v.c);
    q('.adm-top').innerHTML = '<div>' + (vista === 'menu' ? '' : '<button data-ir="menu" aria-label="Volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>') + '<h1>' + v.t + '</h1><button data-a="cerrar" aria-label="Cerrar">' + X + '</button></div>';
    const viejo = vista === 'rifas' || vista === 'estrellas';
    q('.adm-n').hidden = viejo;
    q('.adm-v-rifas').hidden = vista !== 'rifas';
    q('.adm-v-estrellas').hidden = vista !== 'estrellas';
    if (!viejo) q('.adm-n').innerHTML = vista === 'menu' ? verMenu() : (vista === 'fecha' ? verFecha() : verRacha());
    if (arriba) raiz.scrollTop = 0;
    else if (sel) { const e = q(sel); if (e && !e.disabled) e.focus({ preventScroll: true }); }
  }

  function abrirVista(v) {
    turno++;
    vista = v;
    const h = window.ADMIN_DATE ? new Date(window.ADMIN_DATE) : new Date();
    if (v === 'fecha') f = { a: h.getFullYear(), m: h.getMonth() };
    if (v === 'racha') r = { correo: '', nota: '', sel: new Set() };
    // Mismas funciones de siempre: dejan el formulario listo. Sus ventanas viejas quedan vacías y no se ven.
    if (v === 'rifas') window.adminAbrirInformeRacha();
    if (v === 'estrellas') window.adminAbrirEstrellasPerdidas();
    esconderVentanas();
    pintar(true);
    if (v === 'racha' && matchMedia('(hover:hover)').matches) q('#adm-correo').focus();
  }
  function esconderVentanas() {
    ['admin-informe-racha-modal', 'admin-estrellas-modal'].forEach((id) => { const m = document.getElementById(id); if (m) { m.hidden = true; m.style.display = 'none'; m.setAttribute('aria-hidden', 'true'); } });
  }

  async function pedir(cuerpo) {
    const token = await (window.FB && window.FB.getIdToken && window.FB.getIdToken());
    if (!token) throw new Error('Su sesión se venció. Cierre sesión en Ajustes y vuelva a entrar.');
    let res;
    try {
      res = await fetch('/.netlify/functions/restaurar-racha-excepcional', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(cuerpo) });
    } catch (_) { throw new Error('No hay conexión. Revise el internet e intente de nuevo.'); }
    const b = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(b.error || 'No se pudo completar. Intente de nuevo.');
    return b;
  }

  async function buscar() {
    const correo = q('#adm-correo').value.trim(); if (r.ocupado) return;
    r.correo = correo;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { decir('Escriba el correo completo.', true); return; }
    const t = turno, yo = r; yo.ocupado = true; decir('Buscando…');
    try {
      const b = await pedir({ action: 'calendario', email: correo });
      if (t !== turno || yo !== r) return;
      const [a, m] = b.hoy.split('-').map(Number);
      Object.assign(yo, { ocupado: false, persona: b.persona, dias: b.dias, estrellas: b.estrellas, hoy: b.hoy, a: a, m: m - 1 });
      pintar(true);
    } catch (e) { yo.ocupado = false; if (t === turno && yo === r) decir(e.message, true); }
  }

  async function restaurar() {
    const t = turno, yo = r, fechas = [...yo.sel].sort();
    if (yo.ocupado || !fechas.length) return;
    yo.ocupado = true; pintar();
    try {
      const b = await pedir({ action: 'restaurar', confirmacion: 'RESTAURAR', email: yo.persona.email, fechas: fechas, motivo: yo.nota.trim(), reponerEstrella: Boolean(yo.estrella) });
      yo.ocupado = false;
      yo.listo = (yo.persona.nombre || yo.persona.email) + ': ' + listaDias(b.fechas) + (b.estrellaRepuesta ? '. Ahora tiene ' + b.estrellasDespues + ' estrellas' : '') + '.';
      if (t === turno && yo === r) { pintar(true); q('.adm-listo').focus(); }
    } catch (e) { yo.ocupado = false; if (t === turno && yo === r) { pintar(); decir(e.message, true); } }
  }

  async function ponerFecha(k) {
    const t = ++turno;
    decir('Abriendo ' + (k ? 'el ' + largo(k) : 'hoy') + '…');
    const d = dia(k || hoyReal());
    const s = semanaISOConAnio(d);
    // «FECHA_DEVOCIONAL_ACTIVA» es el día guardado que se estuviera mirando: se suelta para ver la fecha pedida.
    FECHA_DEVOCIONAL_ACTIVA = null;
    if (k) {
      document.getElementById('admin-year').value = s.year;
      document.getElementById('admin-week').value = s.week;
      document.getElementById('admin-day').value = d.getDay();
      window.adminCargar();
    } else {
      window.ADMIN_DATE = window.ADMIN_WEEK = window.ADMIN_YEAR = undefined;
      SEMANA_CARGADA = null; DEVOCIONALES = {}; window.SERIE_DATA = null;
      window._initApp();
    }
    const fin = Date.now() + 9000, clv = k || hoyReal();
    while (Date.now() < fin && !DEVOCIONALES[clv]) await new Promise((ok) => setTimeout(ok, 150));
    if (t !== turno) return;
    if (!DEVOCIONALES[clv]) { pintar(); decir('Ese día todavía no tiene Paso Diario publicado.', true); return; }
    cerrar();
    window.STARS_VISTA.ir('hoy');
  }

  function mover(o, n) { const d = new Date(o.a, o.m + n, 1); o.a = d.getFullYear(); o.m = d.getMonth(); pintar(); }

  function clic(ev) {
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (b.dataset.ir) { abrirVista(b.dataset.ir); return; }
    if (b.dataset.dia) {
      const k = b.dataset.dia;
      if (vista === 'fecha') { ponerFecha(k === hoyReal() ? '' : k); return; }
      if (r.sel.has(k)) r.sel.delete(k); else r.sel.add(k);
      if (!r.sel.size) r.confirma = false;
      pintar(); return;
    }
    if (a === 'cerrar' || a === 'terminar') cerrar();
    else if (a === 'mes-') mover(vista === 'fecha' ? f : r, -1);
    else if (a === 'mes+') mover(vista === 'fecha' ? f : r, 1);
    else if (a === 'hoy') ponerFecha('');
    else if (a === 'otra') abrirVista('racha');
    else if (a === 'revisar') { r.confirma = true; pintar(); q('.adm-conf').scrollIntoView({ block: 'nearest' }); }
    else if (a === 'no') { r.confirma = false; pintar(); }
    else if (a === 'si') restaurar();
  }

  function crear() {
    const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    raiz = document.createElement('div');
    raiz.id = 'adm'; raiz.hidden = true;
    raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.setAttribute('aria-label', 'Administración');
    raiz.innerHTML = '<div class="adm-top"></div><div class="adm-c"><div class="adm-n"></div><div class="adm-viejo adm-v-rifas"></div><div class="adm-viejo adm-v-estrellas"></div></div>';
    document.body.appendChild(raiz);
    [['rifas', 'admin-informe-racha-modal'], ['estrellas', 'admin-estrellas-modal']].forEach(([v, id]) => {
      const s = document.querySelector('#' + id + ' section'); if (!s) return;
      s.removeAttribute('role'); s.removeAttribute('aria-modal');
      const c = s.querySelector('button[onclick^="adminCerrar"]'); if (c) c.classList.add('adm-cerrar');
      q('.adm-v-' + v).appendChild(s);
    });
    raiz.addEventListener('click', clic);
    raiz.addEventListener('submit', (ev) => { if (ev.target.dataset.f === 'buscar') { ev.preventDefault(); buscar(); } });
    raiz.addEventListener('input', (ev) => { if (ev.target.id === 'adm-nota') r.nota = ev.target.value; if (ev.target.dataset.k === 'estrella') r.estrella = ev.target.checked; });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !raiz.hidden) cerrar(); });
  }

  function abrir() {
    if (!window.ADMIN_MODE) return;
    if (!raiz) crear();
    antes = document.activeElement;
    raiz.hidden = false;
    abrirVista('menu');
    q('[data-a=cerrar]').focus({ preventScroll: true });
  }
  function cerrar() {
    turno++;
    esconderVentanas();
    raiz.hidden = true;
    if (antes && antes.isConnected) antes.focus({ preventScroll: true });
  }

  window.STARS_ADMIN = { abrir: abrir, cerrar: cerrar };
})();
