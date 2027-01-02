/* STARS · Culebrita de estrellas (2 ene 2027, idea de Juan)
   La culebrita es una constelación: cada estrella que alcanza se le une y enciende una letra de una palabra escondida.
   Al completarla sale la verdad de STARS donde está esa palabra y se puede abrir el capítulo. */
(function () {
  'use strict';
  // [palabra, verdad (literal de un Paso Diario), cita, libro, capítulo]
  const PAL = [
    ['PAZ', 'La paz de Jesús no espera a que el mundo se calme para empezar a sostenerte.', 'Juan 16:31–33', 'Juan', 16],
    ['CASA', 'Si hasta el gorrión encontró casa cerca de Dios, también hay lugar para ti.', 'Salmo 84:1–4', 'Salmos', 84],
    ['AMOR', 'Lo que te pasó puede doler mucho, pero no tiene poder para separarte del amor de Dios.', 'Romanos 8:31–39', 'Romanos', 8],
    ['MIEDO', 'Puedes tener miedo y correr hacia Dios al mismo tiempo.', 'Salmo 91:1–2', 'Salmos', 91],
    ['NOCHE', 'Todavía es de noche, y Dios ya está contigo esperando la mañana.', 'Salmo 130:5–6', 'Salmos', 130],
    ['CAMINO', 'No necesitas dominar toda la ruta cuando el Camino tiene nombre: Jesús.', 'Juan 14:5–6', 'Juan', 14],
    ['CARIÑO', 'Cuando ya no puedes levantar la cara, Dios te la levanta con cariño.', 'Salmo 3:3–5', 'Salmos', 3],
    ['MAÑANA', 'Si el pensamiento de siempre vuelve cada mañana, la misericordia de Dios también.', 'Lamentaciones 3:19–24', 'Lamentaciones', 3],
    ['REFUGIO', 'Cuando el suelo deja de sentirse firme, Dios no deja de ser refugio.', 'Salmo 46:1–3, 8–11', 'Salmos', 46],
    ['HERMANO', 'Muchas veces Dios te abraza con los brazos de un hermano.', 'Salmo 133:1', 'Salmos', 133],
    ['TORMENTA', 'Jesús está presente aun cuando la tormenta no ha terminado.', 'Marcos 4:35–41', 'Marcos', 4],
    ['ESTRELLA', 'El que conoce cada estrella por su nombre también sabe dónde te duele.', 'Salmo 147:3–5', 'Salmos', 147]
  ];
  const COL = ['#6CC0C4', '#A3CC74', '#E6B24C', '#98A3E6', '#FF7F57'], CREMA = '#F2EDE4';
  let J = null, O = null, caja = null, cv = null, cx = null, cel = 30, nx = 11, ny = 14, cuadro = 0, pet = [];
  const dia = () => Math.floor(Date.now() / 864e5);
  const azar = (n) => Math.floor(Math.random() * n);
  // Cada día empieza con otra palabra; las cortas van primero.
  const palabra = () => { const t = J.p < 3 ? PAL.slice(0, 5) : J.p < 6 ? PAL.slice(5, 9) : PAL.slice(9); return t[(dia() + J.p) % t.length]; };
  function nueva() {
    const y = Math.floor(ny / 2), x = Math.floor(nx / 2);
    J = { c: [[x, y], [x - 1, y], [x - 2, y]], d: [1, 0], cola: [], p: 0, l: 0, n: 0, f: null, t: 0, est: 'inicio', crece: 0, ap: [] };
    apagar(3); poner();
  }
  function poner() { for (let i = 0; i < 400; i += 1) { const f = [azar(nx), azar(ny)]; if (!J.c.concat(J.ap).some((q) => q[0] === f[0] && q[1] === f[1])) { J.f = f; J.fc = COL[J.n % 5]; return; } } }
  // Se puede perder (Juan, 2 ene 2027): chocan el borde, las estrellas apagadas y la propia cola; cada palabra trae más apagadas y cada estrella, más velocidad.
  function apagar(n) {
    const h = J.c[0];
    for (let i = 0; i < 600 && n && J.ap.length < 14; i += 1) {
      const f = [1 + azar(nx - 2), 1 + azar(ny - 2)];
      if (Math.abs(f[0] - h[0]) + Math.abs(f[1] - h[1]) < 4 || f[1] === h[1] && J.est === 'inicio' || J.c.some((q) => q[0] === f[0] && q[1] === f[1]) || (J.f && J.f[0] === f[0] && J.f[1] === f[1]) || J.ap.some((q) => Math.max(Math.abs(q[0] - f[0]), Math.abs(q[1] - f[1])) < 2)) continue;
      J.ap.push(f); n -= 1;
    }
  }
  const ritmo = () => Math.max(85, 185 - J.n * 4);
  function paso() {
    if (J.cola.length) J.d = J.cola.shift();
    const h = [J.c[0][0] + J.d[0], J.c[0][1] + J.d[1]], come = h[0] === J.f[0] && h[1] === J.f[1];
    J.antes = J.c.map((q) => q.slice());
    if (h[0] < 0 || h[1] < 0 || h[0] >= nx || h[1] >= ny || J.ap.concat(J.c.slice(0, come ? undefined : -1)).some((q) => q[0] === h[0] && q[1] === h[1])) { J.est = 'fin'; J.antes = null; J.marca = J.n > O.record(); if (J.marca) O.marca(J.n); return pinta(); }
    J.c.unshift(h); if (!come) J.c.pop();
    if (come) { J.n += 1; J.l += 1; if (J.l >= palabra()[0].length) J.est = 'palabra'; else poner(); pinta(); }
    return undefined;
  }
  function girar(x, y) {
    if (!J || J.est !== 'va') return;
    const u = J.cola.length ? J.cola[J.cola.length - 1] : J.d;
    if ((x && u[0]) || (y && u[1]) || J.cola.length > 2) return;
    J.cola.push([x, y]);
  }
  function estrella(x, y, r, gi, c) {
    cx.save(); cx.translate(x, y); cx.rotate(gi); cx.scale(r / 300, r / 300); cx.fillStyle = cx.strokeStyle = c; cx.lineWidth = 17; cx.lineJoin = 'round';
    for (let i = 0; i < 5; i += 1) { pet.forEach((p) => { cx.fill(p); cx.stroke(p); }); cx.rotate(Math.PI * .4); } cx.restore();
  }
  function dibujar(q) {
    const W = nx * cel, A = ny * cel, t = performance.now() / 1000; cx.clearRect(0, 0, W, A);
    cx.fillStyle = 'rgb(61,68,104)'; for (let i = 0; i < nx; i += 1) for (let j = 0; j < ny; j += 1) { cx.beginPath(); cx.arc((i + .5) * cel, (j + .5) * cel, 1.3, 0, 7); cx.fill(); }
    const pos = J.c.map((c, i) => { const a = J.antes && J.antes[i]; return a && Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) === 1 ? [(a[0] + (c[0] - a[0]) * q + .5) * cel, (a[1] + (c[1] - a[1]) * q + .5) * cel] : [(c[0] + .5) * cel, (c[1] + .5) * cel]; });
    cx.lineWidth = Math.max(2, cel * .08); cx.strokeStyle = CREMA;
    for (let i = 1; i < pos.length; i += 1) { const a = pos[i - 1], b = pos[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < cel * 1.6) { cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); } }
    J.ap.forEach((p, i) => estrella((p[0] + .5) * cel, (p[1] + .5) * cel, cel * .5, i, '#3D4468'));
    if (J.est !== 'palabra') estrella((J.f[0] + .5) * cel, (J.f[1] + .5) * cel, cel * (.62 + .06 * Math.sin(t * 4)), t * .6, J.fc);
    for (let i = pos.length - 1; i >= 0; i -= 1) { const r = i ? cel * .36 : cel * .58; cx.fillStyle = '#1B2145'; cx.beginPath(); cx.arc(pos[i][0], pos[i][1], r * 1.04, 0, 7); cx.fill(); estrella(pos[i][0], pos[i][1], r, i ? i * .7 : t * 1.4, i ? COL[(i - 1) % 5] : CREMA); }
  }
  function ciclo(ms) {
    if (!cv || !cv.isConnected) { cuadro = 0; if (J && J.est === 'va') J.est = 'pausa'; return; }
    if (J.est === 'va') { J.t += Math.min(60, ms - (J.ms || ms)); while (J.est === 'va' && J.t >= ritmo()) { J.t -= ritmo(); paso(); } }
    J.ms = ms; dibujar(J.est === 'va' ? Math.max(0, J.t / ritmo()) : 1);
    cuadro = requestAnimationFrame(ciclo);
  }
  function pinta() {
    if (!caja) return;
    const w = palabra(), lleno = J.est === 'palabra';
    caja.querySelector('.jg-w').innerHTML = w[0].split('').map((l, i) => '<i class="' + (i < J.l ? 'si' : '') + '"' + (i < J.l ? ' style="--c:' + COL[i % 5] + '"' : '') + '>' + (i < J.l ? l : '') + '</i>').join('');
    caja.querySelector('.jg-n').textContent = J.n + (J.n === 1 ? ' estrella' : ' estrellas');
    const p = caja.querySelector('.jg-p'), b = (a, t, li) => '<button type="button" class="cst-go' + (li ? ' li' : '') + '" data-j="' + a + '">' + t + '</button>';
    p.hidden = J.est === 'va';
    p.innerHTML = J.est === 'inicio' ? '<h1>Alcanza las estrellas y descubre la palabra</h1>' + b('jugar', 'Jugar') :
      J.est === 'pausa' ? '<h1>En pausa</h1>' + b('jugar', 'Seguir') :
      lleno ? '<h1>' + w[1] + '</h1><p>' + w[2] + '</p><div>' + b('sigue', 'Otra palabra') + b('leer', 'Leer ' + w[2].split(':')[0], 1) + '</div>' :
      J.est === 'fin' ? '<h1>' + J.n + (J.n === 1 ? ' estrella' : ' estrellas') + '</h1><p>' + (w[0].length - J.l === 1 ? 'Te faltó 1 letra. ' : 'Te faltaron ' + (w[0].length - J.l) + ' letras. ') + (J.marca ? '¡Tu mejor constelación!' : 'Tu mejor: ' + O.record()) + '</p>' + b('otra', 'Jugar otra vez') : '';
  }
  function toque(a) {
    if (a === 'jugar') J.est = 'va';
    if (a === 'sigue') { J.p += 1; J.l = 0; J.est = 'va'; apagar(2); poner(); }
    if (a === 'otra') { nueva(); J.est = 'va'; }
    if (a === 'leer') { const w = palabra(); J.p += 1; J.l = 0; J.est = 'pausa'; apagar(2); poner(); O.leer(w[3], w[4]); return; }
    J.t = -700; J.ms = 0; J.antes = null; pinta(); // un respiro antes de arrancar
  }
  function medir() {
    const t = caja.querySelector('.jg-t'), W = t.clientWidth, A = t.clientHeight; if (!W || !A) return;
    const a = [nx, ny];
    if (!J || J.est === 'inicio') { cel = Math.max(26, Math.min(58, Math.sqrt(W * A / 165))); nx = Math.max(9, Math.floor(W / cel)); ny = Math.max(6, Math.floor(A / cel)); }
    cel = Math.min(W / nx, A / ny); const k = Math.min(3, window.devicePixelRatio || 1);
    cv.width = nx * cel * k; cv.height = ny * cel * k; cv.style.width = nx * cel + 'px'; cv.style.height = ny * cel + 'px'; cx.setTransform(k, 0, 0, k, 0, 0);
    if (!J || (J.est === 'inicio' && (a[0] !== nx || a[1] !== ny))) nueva();
  }
  function montar(el, op) {
    O = op; caja = el; pet = op.petalos.map((d) => new Path2D(d));
    if (!el.firstChild) {
      el.innerHTML = '<div class="jg-h"><div class="jg-w" aria-live="polite"></div><b class="jg-n"></b></div><div class="jg-t"><canvas aria-label="Culebrita de estrellas"></canvas><div class="jg-p" hidden></div></div>';
      cv = el.querySelector('canvas'); cx = cv.getContext('2d');
      const t = el.querySelector('.jg-t'); let o = null;
      // Se maneja deslizando el dedo por el cielo, sin levantarlo si se quiere.
      t.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) { o = [e.clientX, e.clientY]; try { t.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } } });
      t.addEventListener('pointermove', (e) => { if (!o) return; const x = e.clientX - o[0], y = e.clientY - o[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 20) return; if (Math.abs(x) > Math.abs(y)) girar(Math.sign(x), 0); else girar(0, Math.sign(y)); o = [e.clientX, e.clientY]; });
      ['pointerup', 'pointercancel'].forEach((n) => t.addEventListener(n, () => { o = null; }));
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-j]'); if (b) { e.stopPropagation(); toque(b.dataset.j); } });
    }
    medir(); pinta(); if (!cuadro) cuadro = requestAnimationFrame(ciclo);
  }
  document.addEventListener('keydown', (e) => {
    if (!cv || !cv.isConnected) return;
    const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (k && J.est === 'va') { e.preventDefault(); girar(k[0], k[1]); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && J && J.est === 'va') { J.est = 'pausa'; pinta(); } });
  window.STARS_JUEGO = { montar: montar, estado: () => J, girar: girar, palabras: PAL };
})();
