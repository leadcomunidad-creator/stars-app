/* 31-dic-2026 · Bienvenida del año nuevo (pedido de Juan): «Bienvenid@ a STARS a todo color» y, enseguida, el 2027.
   Sale una vez por aparato, la primera vez que la persona entra entre el 1 y el 10 de enero de 2027.
   Lo que la persona toca no se guarda ni se envía. ?bienvenida=1 en la dirección la muestra siempre (para revisarla).
   Las frases son las de los devocionales del 1, 24, 30-12, 12, 4, 7, 2, 8 y 11 de enero, en ese orden.
   Primero dos caminos («Llego bien» y «No llego tan bien») y, según el que toque, sus alternativas (Juan, 31-dic). */
(function () { 'use strict';
  var CLAVE = 'stars_bienvenida_2027', N = '#1B2145', K = '#F2EDE4', T = '#6CC0C4', V = '#A3CC74', M = '#E6B24C', L = '#98A3E6', C = '#FF7F57';
  var LLEGO = [
    ['Esperanza', 'Llego con esperanza', 'No sé qué trae este año, pero sé quién va conmigo, y Él no se duerme.', 'del Salmo 121:1–4', V],
    ['Alegría', 'Llego con alegría', 'Hoy no es un día más. Dios lo hizo, y te espera en él.', 'del Salmo 118:24', M],
    ['Gratitud', 'Llego con gratitud', 'Hasta aquí Dios te ha ayudado, y no te va a soltar ahora.', 'de 1 Samuel 7:12', T],
    ['Expectativas', 'Llego con expectativas', 'No tienes que ver todo el camino. Vas con el que lo conoce.', 'del Salmo 25:4–7', C],
    ['Cansancio', 'Llego con cansancio', 'Haz hoy lo que te toca. Dios se queda cuidando lo que tú no alcanzas.', 'del Salmo 127:1–2', L],
    ['Miedo', 'Llego con miedo', 'Puedes tener miedo y correr hacia Dios al mismo tiempo.', 'del Salmo 91:1–2', T],
    ['Una herida', 'Llego con una herida', 'El que conoce cada estrella por su nombre también sabe dónde te duele.', 'del Salmo 147:3–5', M],
    ['Culpa', 'Llego con culpa', 'Dios ya sabe lo que escondes, y te está esperando para perdonarte.', 'del Salmo 32:1–5', C],
    // «Otra cosa» dice lo que la persona ya escogió: si llegó bien o no tan bien (Juan, 1-ene).
    ['Otra cosa', 'Empiezo el año muy bien', 'Antes de que el día te pida algo, ya hay Alguien que quiere oírte.', 'del Salmo 5:3', K],
    ['Otra cosa', 'No estoy tan bien', 'Antes de que el día te pida algo, ya hay Alguien que quiere oírte.', 'del Salmo 5:3', K]
  ];
  var CIFRAS = [['2', 202], ['0', 405], ['2', 611], ['7', 804]];   // el 2027 de la marca de agua (Juan escogió la 2: de pie, sin línea de vida)
  var PETALO = '<path d="M-13-287C-52-243-100-160-100-95C-100-82-97-72-93-62C-88-118-62-152-38-192C-20-222-10-250-11-280Q-11-290-13-287Z"/><path d="M19-283C38-252 66-205 88-160C40-153 2-128-20-100C-40-75-44-52-51-32C-64-52-62-88-46-124C-28-162-2-188 9-222C15-243 15-262 17-280Q17-286 19-283Z"/>';   // el mismo dibujo de la estrella rellena de STARS
  var vista = false;
  function toca() {
    if (vista) return false;
    if (/[?&]bienvenida=1/.test(location.search)) return true;
    var d = new Date(), dia = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    if (dia < 20270101 || dia > 20270110) return false;
    try { return localStorage.getItem(CLAVE) !== '1'; } catch (_) { return false; }
  }
  function estilo() {
    if (document.getElementById('bnv27css')) return;
    var B = '"Bricolage Grotesque",system-ui,sans-serif', s = document.createElement('style'); s.id = 'bnv27css'; s.dataset.rd = '1';
    s.textContent = '#bnv27{position:fixed;inset:0;z-index:9000;overflow:hidden;color:' + N + ';font-family:Outfit,system-ui,sans-serif;--a:env(safe-area-inset-top,0px);--b:env(safe-area-inset-bottom,0px)}'
      + '#bnv27 *{box-sizing:border-box;margin:0;letter-spacing:normal}#bnv27 .p{position:absolute;inset:0;display:flex;flex-direction:column;overflow-y:auto;scrollbar-width:none}#bnv27 .p::-webkit-scrollbar{display:none}'
      + '#bnv27 .f{flex:1 1 0;min-height:64px;display:flex;align-items:center;padding:0 24px;overflow:hidden;animation:bnvF .5s cubic-bezier(.2,.8,.2,1) both}#bnv27 .f:first-child{padding-top:var(--a)}#bnv27 .f:last-child{padding-bottom:var(--b)}'
      + '#bnv27 .f span{font:800 60px/1 ' + B + ';letter-spacing:-.03em;white-space:nowrap;padding:0 .05em .08em 0}'
      + '#bnv27 .fel{color:' + K + '}#bnv27 .fel .go{background:' + K + ';color:' + N + ';animation:bnvS .5s 1.75s cubic-bezier(.2,.8,.2,1) both}#bnv27 .est{flex:1 1 0;min-height:170px;display:flex;align-items:center;justify-content:center;margin:14px -14px}'
      + '#bnv27 .est svg{display:block;width:100%;height:100%;max-width:560px;overflow:visible;transform-origin:50% 51.9%;animation:bnvR 1.9s cubic-bezier(.2,.7,.2,1) both}#bnv27 .pe{transform-origin:0 0;animation:bnvP .75s cubic-bezier(.2,1.2,.4,1) both}'
      + '#bnv27 .fel h2{font-size:clamp(50px,17.2vw,68px);line-height:.98;letter-spacing:-.03em;margin:0 0 32px;animation:bnvS .6s 1.35s cubic-bezier(.2,.8,.2,1) both}#bnv27 .fel h2 span{display:block;width:max-content}'
      + '#bnv27 h1{display:contents}#bnv27 h2{font:800 clamp(38px,11.4vw,46px)/1 ' + B + ';letter-spacing:-.045em}#bnv27 h2:focus{outline:none}'
      + '#bnv27 button{font:600 18px/1.2 Outfit,system-ui,sans-serif;border:0;cursor:pointer;width:100%;text-align:center}#bnv27 button:focus-visible{outline:3px solid ' + K + ';outline-offset:3px}#bnv27 .claro button:focus-visible{outline-color:' + N + '}'
      + '#bnv27 .go{flex:none;min-height:60px;border-radius:99px;background:' + N + ';color:' + K + '}'
      + '#bnv27 .m{width:100%;max-width:640px;margin:auto;min-height:100%;display:flex;flex-direction:column;padding:calc(34px + var(--a)) 28px calc(30px + var(--b))}'
      + '#bnv27 .mar{display:flex;align-items:center;gap:9px;font:800 20px/1 ' + B + ';letter-spacing:-.02em}#bnv27 .mar img{width:32px;height:32px}'
      + '#bnv27 .preg{color:' + K + '}#bnv27 .preg h2{margin:44px 0 30px}#bnv27 .ops{margin-top:auto;display:grid;gap:11px}'
      + '#bnv27 .dos{flex:1 1 auto;display:grid;gap:12px;grid-auto-rows:1fr}#bnv27 .dos button{min-height:110px;padding:18px 24px;border-radius:30px;color:' + N + ';text-align:left;font:800 clamp(38px,12.6vw,52px)/.96 ' + B + ';letter-spacing:-.045em;animation:bnvS .45s cubic-bezier(.2,.8,.2,1) both}'
      + '#bnv27 .op{min-height:70px;padding:10px 24px;border-radius:24px;color:' + N + ';text-align:left;font:800 25px/1.1 ' + B + ';letter-spacing:-.02em;animation:bnvS .45s cubic-bezier(.2,.8,.2,1) both}'
      + '#bnv27 .no{min-height:48px;margin-top:10px;background:none;color:' + K + ';font-size:16px;font-weight:500}'
      + '#bnv27 .mi{margin-top:44px;font-weight:600;font-size:16px}#bnv27 .mi b{display:block;font:800 25px/1.2 ' + B + ';letter-spacing:-.03em;margin-top:4px}'
      + '#bnv27 .su{margin:38px 0 20px}#bnv27 .su i{font-style:normal;font-weight:600;font-size:18px}#bnv27 .su h2{font-size:clamp(40px,13.4vw,56px);line-height:.98;margin:10px 0 20px;transform-origin:0 0;animation:bnvG .6s cubic-bezier(.2,.8,.2,1) both}#bnv27 .su p{font-size:18px;font-weight:600}'
      + '#bnv27 .agua{position:fixed;inset:0;overflow:hidden;pointer-events:none;display:flex;align-items:center;justify-content:center}#bnv27 .agua svg{flex:none;width:106vh;transform:rotate(-90deg);overflow:visible;font:800 370px ' + B + '}#bnv27 .ver{position:relative}#bnv27 .nm{margin-top:auto;padding-bottom:14px;font:800 24px/1 ' + B + ';letter-spacing:-.03em}'
      + '#bnv27 .dosb{display:flex;gap:10px}#bnv27 .dosb .go{flex:1 1 0;width:auto;margin:0;padding:0 8px}#bnv27 .baja{flex:0 1 auto;width:auto!important;min-width:122px;min-height:60px;padding:0 16px;border-radius:99px;background:none;color:' + N + ';border:2px solid ' + N + '!important}'
      + '@keyframes bnvR{from{transform:rotate(-110deg)}}@keyframes bnvP{from{transform:scale(0)}}@keyframes bnvF{from{transform:translateX(-101%)}}@keyframes bnvS{from{transform:translateY(40px);opacity:0}}@keyframes bnvG{from{transform:scale(.35);opacity:0}}'
      + '@media(min-width:700px){#bnv27 .f{padding:0 56px}#bnv27 h2{font-size:64px}#bnv27 .su h2{font-size:72px}#bnv27 .op{min-height:86px;font-size:29px}#bnv27 .dos button{padding:30px 36px;font-size:76px}#bnv27 .f .go{max-width:420px}}'
      + '@media(min-width:900px){#bnv27 .m{max-width:900px}#bnv27 .ops,#bnv27 .dos{grid-template-columns:1fr 1fr}#bnv27 .no,#bnv27 .op:nth-child(5){grid-column:1/-1}}'
      + '@media(min-width:700px) and (max-height:820px){#bnv27 .preg h2,#bnv27 .mi{margin-top:30px}#bnv27 .su{margin:24px 0}#bnv27 .su h2{font-size:60px}#bnv27 .op{min-height:70px}}'
      + '@media(max-height:640px){#bnv27 .preg h2,#bnv27 .mi{margin-top:24px}#bnv27 .preg h2{margin-bottom:20px}#bnv27 .su{margin:20px 0}#bnv27 .op{min-height:52px;font-size:22px}#bnv27 .dos button{min-height:84px}#bnv27 .m{padding-top:calc(22px + var(--a));padding-bottom:calc(16px + var(--b))}}'
      + '@media(min-width:700px){#bnv27 .fel h2{font-size:88px}#bnv27 .fel .go{max-width:420px}#bnv27 .dosb{max-width:560px}}'
      + '@media(min-aspect-ratio:1/1){#bnv27 .agua svg{width:96vw;transform:none}}@media(max-height:660px){#bnv27 .nm{font-size:0;padding:0}}@media(max-width:359px){#bnv27 .dosb button{font-size:16px;white-space:nowrap}#bnv27 .baja{min-width:0;padding:0 12px}}'
      + '@media(min-width:700px) and (min-aspect-ratio:1/1){#bnv27 .fel{max-width:1060px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr;column-gap:48px}#bnv27 .fel .mar{grid-column:1/-1}#bnv27 .fel .est{margin:0;min-height:0;max-height:calc(100vh - 150px)}#bnv27 .fel .fin{align-self:center}}'
      + '@media(prefers-reduced-motion:reduce){#bnv27 *{animation:none!important}}';
    document.head.appendChild(s);
  }
  var esc = function (t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var marca = function (c) { return '<div class="mar"><img src="rediseno/img/estrella-' + c + '-v3.png" alt="">STARS</div>'; };
  function esIOS() { return /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
  function entregar(blob, bt) {   // igual que «la frase» de STARS: descarga directa y, en iPhone, el menú de guardar
    var nom = 'mi-2027-stars.png', f = null;
    try { f = new File([blob], nom, { type: 'image/png' }); } catch (_) { /* navegador viejo */ }
    if (f && esIOS() && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () { /* cerró el menú */ }); return; }
    var u = URL.createObjectURL(blob), a = document.createElement('a'); a.download = nom; a.href = u;
    document.body.appendChild(a); a.click(); a.remove(); bt.textContent = 'Descargada'; setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  /* La imagen (1080 × 1920, tamaño historia). Se hace en el mismo aparato: nada se envía. */
  function imagen(o, nombre, y) {
    var B = '"Bricolage Grotesque",system-ui,sans-serif', O = 'Outfit,system-ui,sans-serif';
    var logo = new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = 'rediseno/img/estrella-azul-v3.png'; });
    var letras = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"', '2027'), document.fonts.load('600 40px Outfit')]).catch(function () {}) : null;
    return Promise.all([logo, letras]).then(function (z) {
      var W = 1080, H = 1920, X = 84, A = W - X * 2, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W; cv.height = H;
      function letra(px, fam, esp) { c.font = (fam === O ? '600 ' : '800 ') + px + 'px ' + fam; if ('letterSpacing' in c) c.letterSpacing = (px * esp).toFixed(1) + 'px'; }
      function cabe(t, px, esp) { letra(px, B, esp); while (c.measureText(t).width > A && px > 30) { px -= 2; letra(px, B, esp); } return px; }
      function partir(t) { var l = [], s = ''; t.split(' ').forEach(function (w) { var q = s ? s + ' ' + w : w; if (s && c.measureText(q).width > A) { l.push(s); s = w; } else s = q; }); l.push(s); return l; }
      c.fillStyle = o[4]; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.scale(2.165, 2.165); c.translate(-500, -160); c.globalAlpha = o[4] === K ? .34 : .24; c.fillStyle = y; c.textAlign = 'center'; letra(370, B, 0);
      CIFRAS.forEach(function (q) { c.fillText(q[0], q[1], 290); }); c.restore();
      if ('letterSpacing' in c) c.letterSpacing = '0px'; c.fillStyle = N; c.textBaseline = 'alphabetic';
      if (z[0]) c.drawImage(z[0], X - 4, 136, 92, 92);
      letra(56, B, -.02); c.fillText('STARS', X + 106, 202);
      letra(42, O, 0); c.fillText('Mi realidad', X, 340); cabe(o[1], 66, -.03); c.fillText(o[1], X, 412);
      letra(42, O, 0); c.fillText('Su Verdad', X, 540);
      letra(42, O, 0); c.fillText('@starsapp.co', X, 1826); var libre = A - c.measureText('@starsapp.co').width - 50;
      if (nombre) { var pn = 66; do { pn -= 2; letra(pn, B, -.03); } while (c.measureText(nombre).width > libre && pn > 30); c.textAlign = 'right'; c.fillText(nombre, W - X, 1826); c.textAlign = 'left'; }
      var techo = 1720;
      // la verdad: lo más grande que quepa en el espacio que queda
      var px = 150, l; do { px -= 2; letra(px, B, -.045); l = partir(o[2]); } while (570 + l.length * px * .98 + 90 > techo && px > 60);
      l.forEach(function (s, i) { c.fillText(s, X, 570 + px * .82 + i * px * .98); });
      letra(42, O, 0); c.fillText('Sale ' + o[3], X, 570 + l.length * px * .98 + 58);
      return new Promise(function (ok, no) { cv.toBlob(function (q) { if (q) ok(q); else no(); }, 'image/png'); });
    });
  }
  function abrir(nombre) {
    if (document.getElementById('bnv27')) return;
    estilo(); vista = true;
    var d = document.createElement('div'), app = document.getElementById('rd-root'); d.id = 'bnv27';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Bienvenida');
    function ajustar() {   // cada renglón llena su franja, a lo ancho o a lo alto
      d.querySelectorAll('.f span').forEach(function (s) {
        var f = s.parentElement, c = getComputedStyle(f), an = f.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), al = f.clientHeight - parseFloat(c.paddingTop);
        var t = 100; s.style.fontSize = '100px';   // dos vueltas: la letra cambia de ancho según el tamaño
        for (var i = 0; i < 2; i += 1) { t = Math.floor(Math.min(t * an / s.offsetWidth, al * 0.9)); s.style.fontSize = t + 'px'; }
      });
      var h = d.querySelector('.fel h2'); if (!h) return;   // un nombre largo baja la letra, no se corta
      h.style.fontSize = '';
      for (var v = 0; v < 4; v += 1) {   // varias vueltas: la letra es más ancha cuando es más pequeña
        var an0 = 0; h.querySelectorAll('span').forEach(function (s) { an0 = Math.max(an0, s.offsetWidth); });
        if (an0 <= h.clientWidth) break;
        h.style.fontSize = Math.floor(parseFloat(getComputedStyle(h).fontSize) * h.clientWidth / an0 - 0.5) + 'px';
      }
    }
    function tecla(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(); return; }
      if (e.key !== 'Tab') return;
      var b = Array.prototype.slice.call(d.querySelectorAll('button')), i = b.indexOf(document.activeElement);
      e.preventDefault(); e.stopPropagation(); if (b.length) b[(i + (e.shiftKey ? (i < 0 ? 0 : -1) : 1) + b.length) % b.length].focus();
    }
    function fin() {
      try { localStorage.setItem(CLAVE, '1'); } catch (_) { /* sin almacenamiento */ }
      document.removeEventListener('keydown', tecla, true); window.removeEventListener('resize', ajustar);
      if (app) app.inert = false;
      var quita = function () { d.remove(); };
      if (d.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) d.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 600, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).onfinish = quita; else quita();
    }
    function foco() { var h = d.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }
    function feliz() {   // la estrella de STARS se abre pétalo por pétalo y aparece «Feliz 2027, Juan.» (Juan, 31-dic)
      d.innerHTML = '<div class="p" style="background:' + N + '"><div class="m fel">' + marca('papel') + '<div class="est" aria-hidden="true"><svg viewBox="-320 -332 640 640">'
        + [L, T, M, C, V].map(function (c, i) { return '<g transform="rotate(' + i * 72 + ')"><g class="pe" fill="' + c + '" stroke="' + c + '" stroke-width="15" stroke-linejoin="round" style="animation-delay:' + (150 + i * 190) + 'ms">' + PETALO + '</g></g>'; }).join('')
        + '</svg></div><div class="fin"><h2 tabindex="-1"><span>Feliz 2027' + (nombre ? ',</span> <span>' + esc(nombre) : '') + '.</span></h2><button type="button" class="go">Seguir</button></div></div></div>';
      d.querySelector('.go').onclick = pregunta; ajustar(); foco();
    }
    function pregunta() {
      d.innerHTML = '<div class="p" style="background:' + N + '"><div class="m preg">' + marca('papel') + '<h2 tabindex="-1">¿Cómo llegas a este año?</h2><div class="dos">'
        + '<button type="button" style="background:' + M + '">Llego bien</button><button type="button" style="background:' + L + ';animation-delay:90ms">No llego tan bien</button></div><button type="button" class="no">Ahora no</button></div></div>';
      var b = d.querySelectorAll('.dos button');
      b[0].onclick = function () { opciones('Qué bueno.', [0, 1, 2, 3, 8]); }; b[1].onclick = function () { opciones('Puedes llegar así.', [4, 5, 6, 7, 9]); };
      d.querySelector('.no').onclick = fin; foco();
    }
    function opciones(saludo, cuales) {
      d.innerHTML = '<div class="p" style="background:' + N + '"><div class="m preg">' + marca('papel') + '<h2 tabindex="-1">' + saludo + '<br>¿Qué traes?</h2><div class="ops">'
        + cuales.map(function (n, i) { return '<button type="button" class="op" style="background:' + LLEGO[n][4] + ';animation-delay:' + (i * 70) + 'ms">' + LLEGO[n][0] + '</button>'; }).join('') + '<button type="button" class="no">Volver</button></div></div></div>';
      d.querySelectorAll('.op').forEach(function (b, i) { b.onclick = function () { verdad(LLEGO[cuales[i]]); }; });
      d.querySelector('.no').onclick = pregunta; foco();
    }
    function verdad(o) {   // la verdad de la persona, con su nombre y el 2027; se puede descargar (Juan, 31-dic)
      var y = o[4] === K ? L : K;
      d.innerHTML = '<div class="p claro" style="background:' + o[4] + '"><div class="agua" aria-hidden="true"><svg viewBox="30 10 940 300" fill="' + y + '" style="opacity:' + (o[4] === K ? .34 : .24) + '">' + CIFRAS.map(function (q) { return '<text x="' + q[1] + '" y="290" text-anchor="middle">' + q[0] + '</text>'; }).join('') + '</svg></div><div class="m ver">' + marca('azul') + '<div class="mi">Mi realidad<b>' + o[1] + '</b></div><div class="su"><i>Su Verdad</i><h2 tabindex="-1">' + o[2] + '</h2><p>Sale ' + o[3] + '</p></div>'
        + '<b class="nm">' + esc(nombre || '') + '</b><div class="dosb"><button type="button" class="baja">Descargar</button><button type="button" class="go">Empezar el año</button></div></div></div>';
      var lista = imagen(o, nombre, y), bt = d.querySelector('.baja');   // se prepara de una vez: el iPhone exige compartir apenas se toca
      var ya = null; lista.then(function (x) { ya = x; }, function () {});
      bt.onclick = function () {
        if (ya) { entregar(ya, bt); return; }
        bt.textContent = 'Preparando…';
        lista.then(function (x) { bt.textContent = 'Descargar'; entregar(x, bt); }, function () { bt.textContent = 'No se pudo'; });
      };
      d.querySelector('.go').onclick = fin; ajustar(); foco();
    }
    d.innerHTML = '<div class="p claro"><h1 aria-label="Bienvenid@ a STARS a todo color">' + [['Bienvenid@', L], ['a STARS', T], ['a todo', M], ['color.', C]].map(function (x, i) {
      return '<div class="f" aria-hidden="true" style="background:' + x[1] + ';animation-delay:' + (i * 130) + 'ms"><span>' + x[0] + '</span></div>'; }).join('') + '</h1><div class="f" style="background:' + V + ';animation-delay:520ms"><button type="button" class="go">Seguir</button></div></div>';
    d.querySelector('.go').onclick = feliz;
    document.body.appendChild(d); if (app) app.inert = true; ajustar();
    if (document.fonts && document.fonts.load) document.fonts.load('800 60px "Bricolage Grotesque"').then(ajustar, function () {});
    document.addEventListener('keydown', tecla, true); window.addEventListener('resize', ajustar);
  }
  window.BIENV27 = { toca: toca, abrir: abrir };
})();
