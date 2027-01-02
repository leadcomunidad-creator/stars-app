/* STARS · El bono de la Biblia impresa (2 ene 2027, Juan): reemplaza la rifa de racha.
   La racha completa da un descuento para comprar una Biblia impresa, MSG o NBLA. Un bono, una compra; no se suman.
   El bono ganado no se pierde si la racha se corta. Al usarlo, se empieza a contar uno nuevo. */
(function () {
  'use strict';
  const NIVELES = [[30, 5, '1 mes'], [90, 10, '3 meses'], [180, 15, '6 meses'], [365, 20, '1 año']];
  // Arranca con diciembre de 2026 (Juan, 2 ene 2027): quien completó ese mes empieza con el 5%. Los días de antes no cuentan para el bono.
  const INICIO = '2026-11-30';
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const H = { nombre: '', salir: () => {} }; let caja = null, vista = '', reloj = 0, sucio = false;
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clave = (f) => f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
  const guardado = () => Object.assign({ nivel: 0, desde: '', visto: '', usados: [], dic: 0 }, (window.FB && window.FB.getBono && window.FB.getBono()) || {});
  const guardar = (b) => window.FB.setBono(b);
  function diciembre() {
    for (let i = 1; i <= 31; i += 1) { const k = '2026-12-' + String(i).padStart(2, '0'); if (!window.isDayComplete(k) || (window.esDiaInvalidoParaRacha(k) && !window.esDiaRestaurado(k))) return false; }
    return true;
  }
  function estado() {
    const b = guardado(); let d = window.calcularRacha();
    d = Math.min(d, Math.round((new Date(clave(new Date()) + 'T12:00:00') - new Date((b.desde || INICIO) + 'T12:00:00')) / 864e5));
    const n = NIVELES.filter((x) => d >= x[0]).pop();
    // Diciembre completo da el 5% una sola vez, aunque la racha se haya cortado en enero.
    if (!b.dic && !b.usados.length && !window.ADMIN_DATE && diciembre()) { b.dic = 1; b.nivel = Math.max(b.nivel, 5); guardar(b); }
    if (n && n[1] > b.nivel && !window.ADMIN_DATE) { b.nivel = n[1]; guardar(b); }
    return { b: b, dias: d, sig: NIVELES.find((x) => x[1] > b.nivel && x[0] > d) || null };
  }
  const faltan = (e) => { const f = e.sig[0] - e.dias; return f + (f === 1 ? ' día' : ' días'); };
  const corto = () => { const e = estado(); return e.b.nivel ? 'Tienes ' + e.b.nivel + '% de descuento' : 'Te faltan ' + faltan(e) + ' para tu ' + e.sig[1] + '%'; };
  const aviso = () => { const e = estado(); if (e.b.nivel) return e.b.visto !== 'n' + e.b.nivel + e.b.desde ? 'Ganaste ' + e.b.nivel + '% para tu Biblia' : ''; return e.b.visto ? '' : 'Tu racha te da una Biblia con descuento'; };
  const visto = () => { const b = estado().b, v = b.nivel ? 'n' + b.nivel + b.desde : 'si'; if (b.visto !== v) { b.visto = v; guardar(b); } };
  const hora = () => { const f = new Date(); return f.getDate() + ' de ' + MES[f.getMonth()] + ', ' + f.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', second: '2-digit' }); };
  function pintar() {
    if (!caja) return;
    const e = estado(), n = e.b.nivel, cab = '<button type="button" class="bn-v" data-b="volver">‹ ' + (vista ? 'Atrás' : 'Tu racha') + '</button>';
    clearInterval(reloj);
    if (vista === 'caja') { caja.innerHTML = cab + '<div class="bn-c"><strong>' + n + '%</strong><h1>' + esc(H.nombre) + '</h1><p>Biblia impresa, MSG o NBLA</p></div><h2>Tócalo en la caja, al pagar.</h2><button type="button" class="bn-go" data-b="usar">Usar mi bono ahora</button>'; return; }
    if (vista === 'usado') {
      const u = e.b.usados[e.b.usados.length - 1];
      caja.innerHTML = '<button type="button" class="bn-v" data-b="volver">‹ Tu racha</button><div class="bn-c us"><strong>' + u.nivel + '%</strong><h1>' + esc(H.nombre) + '</h1><p>Bono usado</p><p class="bn-h"></p></div><h2>Que la disfrutes.</h2>';
      const p = () => { const x = caja.querySelector('.bn-h'); if (x) x.textContent = hora(); else clearInterval(reloj); }; p(); reloj = setInterval(p, 1000); return;
    }
    caja.innerHTML = cab + (n ? '<div class="bn-c"><strong>' + n + '%</strong><h1>para tu Biblia impresa</h1><p>MSG o NBLA</p></div><div class="bn-bs"><button type="button" class="bn-go" data-b="caja">Usar en El Coffee</button></div>' : '<h1 class="bn-t">Tu racha te da descuento en tu Biblia impresa</h1>') +
      (e.sig ? '<h2>' + (n ? 'Si esperas, en ' + faltan(e) + ' será ' + e.sig[1] + '%.' : 'Te faltan ' + faltan(e) + ' para tu ' + e.sig[1] + '%.') + '</h2>' : '') +
      '<ol>' + NIVELES.map((x) => '<li class="' + (x[1] <= n ? 'si' : '') + '"><span>' + x[2] + '</span><i><u style="width:' + Math.min(100, x[1] <= n ? 100 : e.dias / x[0] * 100) + '%"></u></i><b>' + x[1] + '%</b></li>').join('') + '</ol><p class="bn-r">Un bono, una compra. Al usarlo, empiezas uno nuevo.</p>';
  }
  function toque(ev) {
    const t = ev.target.closest('[data-b]'); if (!t) return; const a = t.dataset.b;
    if (a === 'volver') { if (vista === 'caja') vista = ''; else { dejar(); H.salir(); return; } }
    if (a === 'caja') vista = 'caja';
    if (a === 'usar') { const b = estado().b; if (!b.nivel) return; b.usados = b.usados.concat([{ nivel: b.nivel, fecha: new Date().toISOString() }]); b.nivel = 0; b.desde = clave(new Date()); b.visto = 'si'; guardar(b); vista = 'usado'; }
    pintar(); const c = caja.closest('.content'); if (c) c.scrollTop = 0;
  }
  function montar(sitio) {
    if (!sitio.firstChild) { caja = document.createElement('div'); caja.className = 'bono'; sitio.appendChild(caja); caja.addEventListener('click', toque); vista = ''; sucio = false; pintar(); } else if (sucio) { sucio = false; pintar(); }
  }
  // Al salir de la pantalla no queda abierta la de «Bono usado»: no se puede volver a mostrar.
  function dejar() { vista = ''; sucio = true; clearInterval(reloj); }
  window.STARS_BONO = { conectar: (o) => Object.assign(H, o), corto: corto, aviso: aviso, visto: visto, montar: montar, dejar: dejar, niveles: NIVELES };
})();
