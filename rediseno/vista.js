/* STARS · Rediseño — vista
   Calcula lo que muestra cada pantalla a partir de los datos reales de la app.
   No reescribe ninguna lógica de datos: lee y escribe solo con las funciones que ya
   existen (getDevoHoy, marcarPaso, isDayComplete, calcularRacha, getRachaStars,
   getBancoStars, toggleBancoDiaActivo, activarDiaDevocional, window.FB…). */
(function () {
  'use strict';

  const IMG = 'rediseno/img/';
  const TINTA = IMG + 'estrella-azul-v3.png';
  const PAPEL = IMG + 'estrella-papel-v3.png';
  const GOLD = IMG + 'logo-dorado.png';

  const STEP_IDS = ['silencio', 'texto', 'analisis', 'reflexion', 'siembra'];
  const S_NAMES = ['Silencio', 'Texto', 'Análisis', 'Reflexión', 'Sembrar'];
  const S_LET = ['S', 'T', 'A', 'R', 'S'];
  const S_MIN = ['5', '3', '3', '2', '2'];
  const CC = ['c-silencio', 'c-texto', 'c-analisis', 'c-reflexion', 'c-siembra'];
  const PP_IDS = ['metodo', 'capitulo', 'versiculo', 'tema', 'tracker'];
  const PROF_ALL = PP_IDS.concat(['estudio', 'trackerFull', 'lector', 'intro', 'estaciones', 'verRes', 'libro']);
  const LIST_IDS = ['hoy', 'estudio', 'metodo', 'capitulo', 'versiculo', 'tema', 'tracker', 'musica', 'donaciones'];
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const PLAYLISTS = [
    { n: 'Word', d: 'Para escuchar la Palabra: canciones que acompañan la lectura y el estudio bíblico.', url: 'https://youtube.com/playlist?list=PLhpjqyFgOGlGKC_sDe5f-ZNAD9CN9b8OS' },
    { n: 'Spirit', d: 'Para meditar y orar: música que crea atmósfera de encuentro con Dios.', url: 'https://youtube.com/playlist?list=PLhpjqyFgOGlHoq6h8EH2tiOqU4xCiS5Lk' },
    { n: 'Music', d: 'Para disfrutar: música instrumental y vocal para cualquier momento del día.', url: 'https://youtube.com/playlist?list=PLhpjqyFgOGlF4k8iqgAbdaMMyScikbZWE' },
    { n: 'Work', d: 'Para enfocarse: lo que suena mientras se estudia, predica o trabaja.', url: 'https://youtube.com/playlist?list=PLhpjqyFgOGlE4lckbnviIr9q2ZtOD_rG5' },
    { n: 'Happy', d: 'Para celebrar: canciones alegres, con energía y gratitud.', url: 'https://youtube.com/playlist?list=PLhpjqyFgOGlGK_Ybcy89Ek9BzVA-2SJQN' }
  ];
  const PL_KEY = { Word: 'Para escuchar la Palabra', Spirit: 'Para meditar y orar', Music: 'Para disfrutar', Work: 'Para enfocarse', Happy: 'Para celebrar' };
  const PL_CC = { Word: 'c-texto', Spirit: 'c-silencio', Music: 'c-analisis', Work: 'c-reflexion', Happy: 'c-siembra' };
  const PL_MOM = { Word: 'Al leer la Palabra', Spirit: 'Para tu Silencio', Music: 'Para cualquier momento', Work: 'Al estudiar o trabajar', Happy: 'Para celebrar' };
  const LANDING_DIARIO = [['S', 'Silencio', '5 min', 'Detente un momento, aquieta tu atención y haz una oración breve.'], ['T', 'Texto', '3 min', 'Lee el pasaje en The Message y NBLA.'], ['A', 'Análisis', '3 min', 'Comprende el mensaje central del texto.'], ['R', 'Reflexión', '2 min', 'Responde con sinceridad a una pregunta para tu día.'], ['S', 'Sembrar', '2 min', 'Convierte tu reflexión en una práctica concreta.']];
  const LANDING_PROFUNDO = [['S', 'Silencio', '5 min', 'Para el corazón. Oración breve.'], ['T', 'Texto', '15 min', 'MSG + NBLA en paralelo.'], ['A', 'Análisis', '20 min', '10 estaciones de estudio.'], ['R', 'Reflexión', '10 min', 'Dios · Yo · Haré.'], ['S', 'Sembrar', '10 min', 'Archivo de predicación.']];
  const SOPORTE ='https://wa.me/573173708570?text=Hola%2C%20necesito%20ayuda%20con%20STARS.%20Me%20ocurri%C3%B3%20lo%20siguiente%3A';
  const LHSCOL = 'https://lhscolweb.netlify.app/';

  /* ── preferencias del rediseño (solo en este teléfono) ── */
  function pref(k, def) { try { const v = localStorage.getItem(k); return v === null ? def : v; } catch (_) { return def; } }
  function setPref(k, v) { try { localStorage.setItem(k, v); } catch (_) { /* sin almacenamiento */ } }

  const st = {
    screen: 'splash',
    sesion: 'esperando',
    lmode: 'diario',
    exp: pref('stars_rd_exp', ''),
    luz: pref('stars_modo', 'noche') === 'dia' ? 'dia' : 'noche',
    tema: pref('stars_tema', 'lhscol'),
    ver: 'nbla',
    pl: 'Spirit',
    w: window.innerWidth,
    speak: '',
    calY: null, calM: null,
    ob: 1, ol: '', oc: '',
    timer: { key: '', start: 0, done: false },
    lastMode: '',
    pfDesde: '',
    vidDesde: '',
    vidFun: '',
    sonando: '',
    canciones: [],
    ytPausa: false,
    ytT: 0,
    ytD: 0,
    ytLoop: false,
    ytShuf: false,
    cancAbierta: false,
    cancionIdx: -1,
    qL: '', qC: '', sel: {}, selOk: false, unoOk: false
  };
  if (['lhscol', 'oxigeno', 'mesa', 'sala'].indexOf(st.tema) < 0) st.tema = 'lhscol';

  let render = function () {};
  let pendiente = false;
  function pintar() {
    if (pendiente) return;
    pendiente = true;
    setTimeout(() => { pendiente = false; render(valores()); revisarVozPend(); pintarLector(); montarMusica(); pintarHistoria(); devoParaLanding(); if (vozEl) marcarVoz(false); botonFlotante(); }, 0);
  }
  // La landing muestra el Paso Diario de hoy en el teléfono: sin sesión también se carga el devocional.
  let landingDevo = false;
  function devoParaLanding() {
    if (st.screen !== 'landing' || landingDevo || g(() => Boolean(getDevoHoy() && getDevoHoy().titulo), false)) return;
    landingDevo = true;
    g(() => { const i = semanaISOConAnio(new Date()); cargarDevocionalSemana(i.year, i.week).then(() => pintar()); });
  }

  /* ── Música dentro de la app ──
     El reproductor de YouTube se arma en la misma pantalla (Silencio o Música), así la persona
     no sale de la app: el contador de Silencio sigue y la pantalla no se apaga mientras suena. */
  function tocar(n) { st.sonando = st.sonando === n ? '' : n; pintar(); }
  function listaId(n) {
    const l = PLAYLISTS.filter((x) => x.n === n)[0];
    const m = l ? /list=([\w-]+)/.exec(l.url) : null;
    return m ? m[1] : '';
  }
  /* La lista que suena en Silencio la escoge cada persona y queda guardada (29 dic 2026, Juan). Spirit, si no ha escogido. */
  function silLista() { const n = pref('stars_sil_lista', 'Spirit'); return PLAYLISTS.some((l) => l.n === n) ? n : 'Spirit'; }
  // En Silencio cada día empieza con una canción distinta: el largo de la lista se recuerda desde la primera vez.
  function cancionDelDia(largo) {
    const p = String(getTodayKey()).split('-').map(Number);
    return largo > 2 ? 1 + Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000) % (largo - 1) : 0;
  }
  let candado = null;
  async function pantallaEncendida(si) {
    try {
      if (si && !candado && navigator.wakeLock && document.visibilityState === 'visible') {
        candado = await navigator.wakeLock.request('screen');
        candado.addEventListener('release', () => { candado = null; });
      } else if (!si && candado) { const c = candado; candado = null; await c.release(); }
    } catch (_) { candado = null; }
  }
  function montarMusica() {
    if (['musica', 'silencio'].indexOf(st.screen) < 0 && st.sonando) { st.sonando = ''; pintar(); }
    const cajas = Array.from(document.querySelectorAll('#rd-root .rd-yt'));
    let usada = false;
    cajas.forEach((c) => {
      const n = c.getAttribute('data-rd-yt');
      if (!usada && c.offsetParent && n === st.sonando) {
        usada = true;
        if (c.__lista !== n) {
          c.__lista = n;
          c.innerHTML = '<iframe src="https://www.youtube.com/embed/videoseries?list=' + listaId(n) + (st.screen === 'silencio' && cancionDelDia(Number(pref('stars_largo_' + n, '0'))) ? '&index=' + cancionDelDia(Number(pref('stars_largo_' + n, '0'))) : '') + '&autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin) + '" title="' + n + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
          conectarReproductor(c.querySelector('iframe'), n);
        }
      } else if (c.__lista) { c.__lista = ''; c.innerHTML = ''; }
    });
    if (!usada && st.canciones.length) { st.canciones = []; st.cancionIdx = -1; repro.player = null; repro.lista = ''; pintar(); }
    const silencioCorre = st.screen === 'silencio' && st.timer.key === getTodayKey() && st.timer.start && !st.timer.done;
    pantallaEncendida(Boolean(st.sonando) || Boolean(silencioCorre));
  }
  /* Lista de canciones: el reproductor de YouTube entrega los videos de la playlist; el nombre de
     cada canción se pide a YouTube (oEmbed, sin claves). Tocar una canción la pone a sonar. */
  const repro = { player: null, lista: '' };
  function apiYouTube() {
    if (window.YT && window.YT.Player) return Promise.resolve(true);
    return new Promise((ok) => {
      const antes = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (typeof antes === 'function') antes(); ok(true); };
      if (!document.getElementById('rd-yt-api')) {
        const sc = document.createElement('script');
        sc.id = 'rd-yt-api';
        sc.src = 'https://www.youtube.com/iframe_api';
        sc.onerror = () => ok(false);
        document.head.appendChild(sc);
      }
    });
  }
  async function conectarReproductor(iframe, n) {
    st.canciones = []; st.cancionIdx = -1; st.cancAbierta = false; st.ytPausa = false; st.ytT = 0; st.ytD = 0; st.ytLoop = false; st.ytShuf = false; repro.lista = n; repro.player = null;
    if (!(await apiYouTube()) || !iframe || !iframe.isConnected || repro.lista !== n) return;
    const leer = (p) => {
      const ids = g(() => p.getPlaylist(), null) || [];
      if (ids.length && !st.canciones.length && repro.lista === n) {
        st.canciones = ids.slice(0, 60).map((id) => ({ id: id, t: '', img: 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg' }));
        nombresCanciones(n);
        const sinLargo = pref('stars_largo_' + n, '') === '';
        setPref('stars_largo_' + n, String(ids.length));
        if (sinLargo && st.screen === 'silencio' && cancionDelDia(ids.length)) g(() => p.playVideoAt(cancionDelDia(ids.length)));
      }
      const i = g(() => p.getPlaylistIndex(), -1);
      const pausa = g(() => p.getPlayerState(), 1) === 2;
      if (i !== st.cancionIdx || pausa !== st.ytPausa) { st.cancionIdx = i; st.ytPausa = pausa; pintar(); }
    };
    repro.player = new YT.Player(iframe, { events: { onReady: (e) => leer(e.target), onStateChange: (e) => leer(e.target) } });
  }
  async function nombresCanciones(n) {
    const lista = st.canciones;
    for (let i = 0; i < lista.length; i += 6) {
      await Promise.all(lista.slice(i, i + 6).map(async (c) => {
        try {
          const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + c.id));
          if (r.ok) c.t = (await r.json()).title || '';
        } catch (_) { /* sin nombre */ }
      }));
      if (repro.lista !== n) return;
      pintar();
    }
  }
  function minSeg(t) { const s = Math.max(0, Math.floor(t || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  // Mientras la lista está abierta, la barra de avance se actualiza cada segundo.
  setInterval(() => {
    const p = repro.player;
    if (!p || !st.cancAbierta || document.visibilityState !== 'visible') return;
    const t = g(() => p.getCurrentTime(), 0) || 0;
    const d = g(() => p.getDuration(), 0) || 0;
    if (Math.floor(t) !== Math.floor(st.ytT) || Math.floor(d) !== Math.floor(st.ytD)) { st.ytT = t; st.ytD = d; pintar(); }
  }, 1000);
  function controlMusica(q, ev) {
    const p = repro.player;
    if (!p) return;
    if (q === 'prev') g(() => p.previousVideo());
    else if (q === 'next') g(() => p.nextVideo());
    else if (q === 'shuf') { st.ytShuf = !st.ytShuf; g(() => p.setShuffle(st.ytShuf)); }
    else if (q === 'loop') { st.ytLoop = !st.ytLoop; g(() => p.setLoop(st.ytLoop)); }
    else if (q === 'seek') {
      const bar = ev && ev.target && ev.target.closest ? ev.target.closest('.rd-bar') : null;
      if (bar && st.ytD) { const r = bar.getBoundingClientRect(); const x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); st.ytT = x * st.ytD; g(() => p.seekTo(st.ytT, true)); }
    }
    else if (st.ytPausa) { g(() => p.playVideo()); st.ytPausa = false; }
    else { g(() => p.pauseVideo()); st.ytPausa = true; }
    pintar();
  }
  function elegirCancion(i) { if (repro.player && repro.player.playVideoAt) g(() => repro.player.playVideoAt(i)); st.cancionIdx = i; st.cancAbierta = false; pintar(); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { candado = null; montarMusica(); } });
  // Al entrar a Profundizar, las notas empiezan en la primera.
  function notasAlInicio(screen) { if (screen === 'profundizar' && st.screen !== 'profundizar') st.pfN = 0; }
  function set(o) { return () => { notasAlInicio(o.screen); Object.assign(st, o); pintar(); if (o.screen) arriba(); }; }
  function ir(screen, extra) { notasAlInicio(screen);
    // Del estudio o del lector se vuelve a la pantalla de donde se vino (23 dic 2026).
    if ((screen === 'estaciones' || screen === 'lector') && st.screen !== 'estaciones' && st.screen !== 'lector') st.desde = st.screen;
    if (screen !== st.screen) Object.assign(st, { sel: {}, selOk: false, unoOk: false, borrando: false }); Object.assign(st, extra || {}, { screen: screen }); pintar(); arriba(); }
  function arriba() {
    setTimeout(() => {
      document.querySelectorAll('#rd-root .content, #rd-root .ws-main, #rd-root .ws-left, #rd-root .frame').forEach((el) => { el.scrollTop = 0; });
    });
  }
  function aviso(t) { if (typeof showToast === 'function') showToast(t); }
  function abrir(url) { window.open(url, '_blank', 'noopener'); }
  function g(fn, def) { try { return fn(); } catch (e) { console.warn('[rediseño]', e); return def; } }

  /* ── datos del día ── */
  function partirTexto(cuerpo) {
    return String(cuerpo || '').split(/\n+/).map((t) => t.trim()).filter(Boolean).map((t) => {
      const m = /^(\d{1,3})\s+(.*)$/.exec(t);
      return m ? { n: m[1], t: m[2] } : { n: '', t: t };
    });
  }
  // Sembrar: la práctica se muestra en pasos numerados (una frase por paso). Las frases
  // entre «» van destacadas; si menciona «Profundizar el texto», ese nombre va en negrilla
  // y al final de la tarjeta sale el botón para abrirlo.
  function segmentosSembrar(txt) {
    const out = [];
    const re = /«([^»]+)»/g;
    let ultimo = 0;
    let m;
    while ((m = re.exec(txt)) !== null) {
      if (m.index > ultimo) out.push({ t: txt.slice(ultimo, m.index), plain: true });
      if (/^\s*profundizar (el )?texto\s*$/i.test(m[1])) out.push({ t: 'Profundizar el texto', b: true, link: true });
      else out.push({ t: m[1], q: true });
      ultimo = re.lastIndex;
    }
    if (ultimo < txt.length) out.push({ t: txt.slice(ultimo), plain: true });
    return out;
  }
  // La nota final (qué más hay en el Paso Diario) va aparte de la práctica: después de la línea en blanco
  // o, en semanas anteriores, desde «Después, abre «Profundizar el texto»».
  function partirSembrar(txt) {
    const s = String(txt || '').trim();
    let i = s.search(/\n\s*\n/);
    if (i < 0) i = s.search(/\s(Después|Luego),? abre «\s*Profundizar (el )?texto/i);
    return i < 0 ? { practica: s, nota: '' } : { practica: s.slice(0, i).trim(), nota: s.slice(i).trim() };
  }
  function pasosSembrar(txt) {
    // Se corta en frases sin partir lo que está entre «».
    const frases = [];
    let actual = '';
    let dentro = false;
    const s = String(txt || '').trim();
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charAt(i);
      actual += c;
      if (c === '«') dentro = true;
      else if (c === '»') dentro = false;
      else if (!dentro && /[.!?]/.test(c) && /\s/.test(s.charAt(i + 1) || ' ') && /[A-ZÁÉÍÓÚÑ¿¡«]/.test(s.slice(i + 1).trim().charAt(0) || 'A')) {
        frases.push(actual.trim()); actual = '';
      }
    }
    if (actual.trim()) frases.push(actual.trim());
    // Frases muy cortas se unen a la anterior para no hacer pasos de tres palabras.
    const pasos = [];
    frases.forEach((f) => { if (pasos.length && f.length < 40) pasos[pasos.length - 1] += ' ' + f; else pasos.push(f); });
    return pasos.map((p, i) => ({ n: String(i + 1), segs: segmentosSembrar(p) }));
  }
  // Un versículo NBLA puede venir entero (text) o por partes (clauses).
  function textoVersiculo(v) {
    if (!v) return '';
    if (typeof v.text === 'string') return v.text;
    return (v.clauses || []).map((c, i) => (i ? (c.separatorBefore || '') : '') + (c.text || '')).join('');
  }
  // Párrafo → trozos, con las citas «…» marcadas y, si se pide, la primera frase en negrilla.
  function trozos(p, primeraFuerte) {
    const txt = String(p || '');
    let cabeza = '';
    let resto = txt;
    if (primeraFuerte) {
      const m = /^(.{25,220}?[.!?])(\s+)(?=\S)/.exec(txt);
      if (m && m[1].indexOf('«') < 0) { cabeza = m[1]; resto = txt.slice(m[0].length); }
    }
    const out = cabeza ? [{ t: cabeza + ' ', c: 'fs' }] : [];
    resto.split(/(«[^»]+»)/).filter(Boolean).forEach((x) => out.push({ t: x, c: x.charAt(0) === '«' ? 'cq' : '' }));
    return out;
  }
  // Nota del análisis por versículo: «1. (v. 2) | inglés | español | NBLA | explicación».
  function notaVersion(x) {
    const crudo = String(x || '').trim();
    const partes = crudo.split('|').map((s) => s.trim()).filter(Boolean);
    if (partes.length < 3) return { exp: crudo.replace(/^\d+\.\s*/, ''), ref: '', en: '', nbla: '', es: '' };
    const ref = partes[0].replace(/^\d+\.\s*/, '').replace(/^\(\s*|\s*\)$/g, '');
    const exp = partes[partes.length - 1];
    const medio = partes.slice(1, -1);
    const en = medio[0] || '';
    let es = medio[1] || '';
    let nbla = medio[2] || '';
    const n = (s) => s.toLowerCase().replace(/[«»"“”.,;:]/g, '').trim();
    if (es && nbla && (n(nbla).indexOf(n(es)) >= 0 || n(es).indexOf(n(nbla)) >= 0)) { if (!nbla) nbla = es; es = ''; }
    if (!nbla && es) { nbla = es; es = ''; }
    return { ref: ref, en: en, es: es, nbla: nbla, exp: exp };
  }
  // Explicación breve de Profundizar: «En pocas palabras» destacada y el resto en párrafos cortos.
  // Si el texto trae un primer párrafo aparte (línea en blanco), ese es «En pocas palabras»; si no,
  // se toman las primeras frases hasta unas 25 palabras (máximo tres), para que no quede tan corta.
  function partirBreve(txt) {
    const bruto = String(txt || '').trim();
    const partir = (t) => t.split(/(?<=[.!?»])\s+(?=[«¿¡A-ZÁÉÍÓÚÑ0-9])/).map((s) => s.trim()).filter(Boolean);
    let lead = '';
    let frases = [];
    const parrafos = bruto.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    if (parrafos.length > 1) {
      lead = parrafos[0].replace(/\s+/g, ' ');
      frases = partir(parrafos.slice(1).join(' '));
    } else {
      frases = partir(bruto);
      let n = 0;
      const tomadas = [];
      while (frases.length && tomadas.length < 3 && n < 25) { const f = frases.shift(); tomadas.push(f); n += f.split(/\s+/).length; }
      lead = tomadas.join(' ');
    }
    const rest = [];
    for (let i = 0; i < frases.length; i += 2) rest.push(frases.slice(i, i + 2).join(' '));
    return { lead: lead, rest: rest, hayRest: rest.length > 0 };
  }
  // Modelo 2026 · la invitación final a «Estudio» sale de la última nota y pasa a botones.
  function quitarInvitacionEstudio(exp) {
    const m = /\s*[^.!?\n]*sección «Estudio»[\s\S]*$/.exec(String(exp || ''));
    if (!m) return { exp: exp, sug: '' };
    const e = /estudia\s+((?:\d\s)?[^\d,;.\n]+?\s\d+)/.exec(m[0]);
    return { exp: String(exp).slice(0, m.index).trim(), sug: e ? e[1].trim() : '' };
  }

  /* Saludo del día (14 dic 2026, aprobado por Juan): una frase distinta cada día,
     la misma todo el día y en los dos modelos. Sin nombre, va la versión sin nombre. */
  const SALUDOS = [
    ['Hola, {n}.', 'Hola.'],
    ['Qué bueno verte, {n}.', 'Qué bueno verte.'],
    ['{n}, este momento es tuyo.', 'Este momento es tuyo.'],
    ['Respira, {n}. Empecemos.', 'Respira. Empecemos.'],
    ['Hoy también hay algo para ti, {n}.', 'Hoy también hay algo para ti.'],
    ['Aquí estás, {n}.', 'Aquí estás.'],
    ['{n}, vamos paso a paso.', 'Vamos paso a paso.'],
    ['Hola, {n}. Sin prisa.', 'Hola. Sin prisa.'],
    ['Un día nuevo, {n}.', 'Un día nuevo.'],
    ['{n}, empecemos en silencio.', 'Empecemos en silencio.'],
    ['Gracias por volver, {n}.', 'Gracias por volver.'],
    ['{n}, tómate tu tiempo.', 'Tómate tu tiempo.'],
    ['Qué bueno que estás aquí, {n}.', 'Qué bueno que estás aquí.'],
    ['{h}, {n}.', '{h}.']
  ];
  function saludoDelDia(key, nombre, hora) {
    const p = String(key || '').split('-').map(Number);
    const dia = p.length === 3 ? Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000) : 0;
    const n = ((dia % SALUDOS.length) + SALUDOS.length) % SALUDOS.length;
    const par = SALUDOS[n];
    // Modelo 2027 (28 dic 2026): el nombre va arriba («Hola, Ana.»), igual que en THE WAY y BOOKCLUB; aquí, la frase sin nombre.
    if (expActual() === 'moderna') { nombre = ''; if (n === 0) return SALUDOS[2][1]; if (n === 7) return 'Sin prisa.'; }
    const h = hora < 12 ? 'Buenos días' : (hora < 19 ? 'Buenas tardes' : 'Buenas noches');
    return (nombre ? par[0] : par[1]).replace('{n}', nombre).replace('{h}', h);
  }
  function guardarApodo() {
    const escrito = ['apodoA', 'apodoB'].map(id => (document.getElementById(id) || {}).value || '').find(v => v.trim()) || '';
    const valor = String(escrito).replace(/\s+/g, ' ').trim().slice(0, 30);
    ['apodoA', 'apodoB'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    g(() => window.FB && window.FB.setApodo && window.FB.setApodo(valor));
    g(() => showToast(valor ? 'Listo: te saludaremos como ' + valor.split(' ')[0] : 'Usaremos el nombre de tu cuenta'));
    pintar();
  }

  function fechaLarga(key) {
    const f = fechaDesdeKey(key);
    return DIAS[f.getDay()] + ' ' + f.getDate() + ' de ' + MESES[f.getMonth()];
  }
  function datosDia() {
    const devo = g(() => getDevoHoy(), null) || {};
    const serie = (window.SERIE_DATA && window.SERIE_DATA.serie_titulo) || '';
    const sembrar = String(devo.sembrar || '');
    const pt = devo.profundizar_texto || {};
    const ref = String(devo.versiculo || '').replace(/\s*\((NBLA|MSG)\)\s*$/i, '');
    // 21 dic 2026 (Juan): en A Todo Color la cabecera es «Una vida a todo color», el cierre
    // «Él vino a ser tu vida.» y el enlace es la página de la temporada (23 dic). Va con el modelo (no con la fecha),
    // para que el administrador lo pruebe antes del 1 de enero.
    const atc = expActual() === 'moderna';
    return {
      hay: Boolean(devo.titulo),
      atc: atc,
      temporada: atc ? 'Una vida a todo color' : ((window.SERIE_DATA && window.SERIE_DATA.temporada) || ''),
      // 22 dic 2026 (Juan): lugar APAGADO. Vuelve solo cuando exista el blog de A Todo Color y Juan lo diga
      // (poner window.STARS_TARJETA_BLOG = true; aquí y en renderSerieCard de index.html).
      // En A Todo Color sigue «Un solo link» (Juan, 21 dic 2026).
      hayBlog: atc || (Boolean(window.STARS_TARJETA_BLOG) && Boolean(window.SERIE_DATA && window.SERIE_DATA.blog_url)),
      haySerie: Boolean(window.STARS_TARJETA_BLOG),
      blogK: atc ? 'Una vida a todo color' : 'Último mensaje · ' + ((window.SERIE_DATA && window.SERIE_DATA.temporada) || ''),
      blogT: atc ? 'Un solo link' : serie,
      blogGo: atc ? 'Abrir' : 'Leer el mensaje',
      blogSub: atc ? '' : ((window.SERIE_DATA && window.SERIE_DATA.serie_subtitulo) || ''),
      serie: serie,
      serieSub: (window.SERIE_DATA && window.SERIE_DATA.serie_subtitulo) || '',
      titulo: devo.titulo || 'Sin Paso Diario para este día',
      ref: ref,
      frase: devo.frase || pref('stars_rd_frase', '') || '',
      oracion: devo.oracion || '',
      idea: devo.idea_central || '',
      ana: Array.isArray(devo.analisis) ? devo.analisis : (devo.analisis ? [devo.analisis] : []),
      reflex: devo.reflexion || '',
      sembrarPasos: pasosSembrar(partirSembrar(sembrar).practica),
      sembrarNota: segmentosSembrar(partirSembrar(sembrar).nota),
      cierre: devo.oracion_cierre || '',
      breve: pt.explicacion_breve || '',
      nblaRef: (devo.texto_ntv && devo.texto_ntv.ref) || 'NBLA',
      msgRef: (devo.texto_msg && devo.texto_msg.ref) || 'The Message',
      nblaV: partirTexto(devo.texto_ntv && devo.texto_ntv.cuerpo),
      msgV: partirTexto(devo.texto_msg && devo.texto_msg.cuerpo),
      msgPlano: (devo.texto_msg && devo.texto_msg.cuerpo) || '',
      nblaPlano: (devo.texto_ntv && devo.texto_ntv.cuerpo) || '',
      notasRaw: Array.isArray(pt.notas) ? pt.notas : [],
      destino: g(() => pasoDiarioCapituloDesdeReferencia(pt.estudio_principal || (devo.paso_profundo && devo.paso_profundo.estudio_principal) || devo.versiculo), null)
    };
  }

  /* ENLACES HABLADOS (29 dic 2026, Juan: «que no se sienta frío»): frases que solo se oyen y unen un paso con el
     siguiente. Son fijas y rotan por día (cada grupo tiene un largo distinto, para que la combinación cambie);
     se graban una sola vez. Si una no tiene audio, ese día sale otra que sí lo tenga. */
  const ENLACES = {
    apertura: [
      'Qué bueno que estás aquí. Empecemos en silencio. Acompáñame en esta oración.',
      'Espero que tengas un buen día. Antes de seguir, hagamos una pausa y oremos.',
      'Gracias por sacar este momento. ¿Qué tal si empezamos con el silencio de hoy? Oremos.',
      'Hoy empezamos otra vez, sin prisa. Respira, y acompáñame en esta oración.',
      'Qué alegría encontrarnos hoy. Comencemos hablando con Dios.',
      'Como sea que llegues hoy, Dios está contigo. Oremos.',
      'Este momento es para ti y para Dios. Empecemos con una oración.',
      'Deja por un momento lo que estabas haciendo. Vamos a orar.',
      'Un día nuevo, y Dios ya está contigo. Acompáñame en esta oración.',
      'Qué bueno encontrarnos otra vez. Empecemos despacio, con esta oración.'],
    silencio: [
      'Ahora te invito a aquietar tu corazón mientras escuchas la música.',
      'Quédate un momento en silencio con Él. La música te acompaña.',
      'Toma estos cinco minutos para estar con Dios. No tienes que decir nada.',
      'Respira. Deja que tu alma descanse mientras suena la música.',
      'Quédate aquí, en silencio. Él está contigo.',
      'Tómate este tiempo sin prisa. Aquieta tu corazón en Su presencia.'],
    texto: [
      'Te invito a leer el texto de hoy.',
      'Leamos juntos el texto de hoy.',
      'Con el corazón más quieto, vayamos al texto de hoy.',
      'Ahora escuchemos lo que dice la Palabra.',
      'Abramos la Biblia. Este es el texto de hoy.',
      'Vamos a leer el texto en dos versiones. Escúchalo sin prisa.',
      'Este es el texto que nos acompaña hoy.'],
    analisis: [
      'Ahora miremos de cerca lo que acabamos de leer.',
      'Analicemos juntos el texto de hoy.',
      'Veamos con calma qué nos dice este texto.',
      'Quedémonos un poco más en este texto.',
      'Hay mucho en estas palabras. Vamos a verlas despacio.',
      'Entremos un poco más en lo que leímos.'],
    reflexion: [
      'Ahora llevemos esto a tu vida. Escucha esta pregunta.',
      'Después de oír todo esto, hay una pregunta para ti.',
      'Hagamos una pausa para pensar en esto.',
      'Te dejo una pregunta. Respóndela con sinceridad, delante de Dios.',
      'Piensa en tu propia vida por un momento.',
      'Esta es la pregunta de hoy. Respóndela sin prisa.',
      'Habla con Dios sobre esta pregunta.'],
    siembra: [
      'Ahora sembremos lo que recibimos hoy.',
      '¿Cómo se ve esto en tu día? Te propongo algo sencillo.',
      'Llevemos esta verdad a algo concreto.',
      'Antes de terminar, hay una práctica para hoy.',
      'Que esto te acompañe durante el día. Esta es la práctica de hoy.',
      'Ya casi terminamos. Te invito a hacer esto hoy.'],
    cierre: [
      '¿Qué tal si cerramos con esta oración?',
      'Terminemos como empezamos: hablando con Dios.',
      'Cerremos este tiempo con una oración.',
      'Acompáñame en esta última oración.',
      'Antes de irte, oremos juntos.',
      'Démosle gracias a Dios por este momento. Oremos.',
      'Hagamos nuestra esta oración.'],
    despedida: [
      'Amén. Te invito a descargar la frase de hoy y compartirla con alguien. Nos vemos mañana.',
      'Amén. Si quieres seguir, abre el capítulo del día. Nos vemos mañana.',
      'Amén. Comparte la frase de hoy con alguien que la necesite. Hasta mañana.',
      'Amén. Si tienes un momento más, profundiza en el texto o lee el capítulo del día. Nos vemos mañana.',
      'Amén. Que tengas un buen día. Dios va contigo. Nos vemos mañana.',
      'Amén. Guarda este día si quieres volver a él, y comparte la frase con alguien. Hasta mañana.'],
    // 1 ene 2027 (Juan): Profundizar y el capítulo completo no arrancan ni terminan en seco.
    pfInicio: [
      'Qué bueno que te quedaste un poco más. Vamos a mirar de cerca el texto de hoy.',
      'Te doy la bienvenida a este momento para profundizar. Volvamos juntos al texto de hoy.',
      'Gracias por seguir aquí. Este texto tiene más para darte.',
      'Ya leíste el texto. Ahora entremos un poco más en él.',
      'Me alegra que quieras ver más. Miremos juntos lo que hay en estas palabras.',
      'Hay textos que piden quedarse un rato. Hoy nos quedamos en este.',
      'Sin prisa, volvamos a lo que leímos hoy.',
      'Respira, ponte cómodo, y volvamos juntos al texto.'],
    pfBreve: [
      'Primero, entendamos de qué habla.',
      'Empecemos por lo principal.',
      'Miremos primero el cuadro completo.',
      'Comencemos por entender lo que pasa aquí.',
      'Antes de ir a los detalles, veamos el conjunto.'],
    pfPalabra: [
      'Ahora vayamos palabra por palabra.',
      'Ahora leamos versículo por versículo.',
      'Acerquémonos a algunas frases del texto.',
      'Miremos de cerca cómo lo dice.',
      'Hay palabras que vale la pena mirar despacio. Empecemos.',
      'Ahora detengámonos en lo que dice cada parte.'],
    pfSigue: [
      'Sigamos con la siguiente frase.',
      'Ahora mira esta otra parte.',
      'El texto continúa así.',
      'Hay otra frase que vale la pena mirar.',
      'Sigamos leyendo.',
      'Fíjate también en esto.',
      'Vamos a la que sigue.'],
    pfUltima: ['Y una última frase.', 'Terminemos con esta.', 'Por último, mira esta.', 'Nos queda una más.'],
    pfCierre: [
      'Qué bueno que te quedaste hasta aquí. Si quieres ver todo el panorama, te invito a leer el capítulo completo.',
      'Gracias por sacar este tiempo. Que estas palabras te acompañen hoy. Cuando quieras seguir, te espera el capítulo completo.',
      'Hasta aquí este texto. Si te quedaste con ganas de más, sigue con el capítulo completo.',
      'Gracias por mirar el texto con calma. Dios sigue hablando contigo durante el día. El capítulo completo está aquí mismo, cuando quieras.',
      'Me alegra que lo hayamos leído juntos. Te invito a dar un paso más y abrir el capítulo completo.',
      'Guarda en tu corazón lo que Dios te mostró. Y si tienes un rato más, entra al capítulo completo.',
      'Gracias por quedarte. Lo que leíste hoy hace parte de algo más grande: te invito a leer el capítulo completo.'],
    capInicio: [
      'Qué bueno que estás aquí. Te doy la bienvenida a la lectura completa del capítulo.',
      'Llegaste a la parte más profunda de STARS. Ponte cómodo, que vamos a recorrer el capítulo completo.',
      'Gracias por darte este tiempo. Hoy leemos el capítulo de principio a fin.',
      'Te doy la bienvenida. Vamos a entrar en este capítulo despacio, parte por parte.',
      'Qué alegría que quieras ir más profundo. Yo te acompaño en todo el capítulo.',
      'Este es un rato para ti, con la Biblia abierta. Empecemos el capítulo completo.',
      'Puedes escuchar mientras caminas, manejas o descansas. Vamos juntos por el capítulo completo.'],
    capTexto: ['Comencemos por el texto.', 'Primero, escuchemos el capítulo.', 'Abramos la Biblia y leamos.', 'Empecemos por lo más importante: la Palabra.', 'Escucha el capítulo sin prisa.'],
    capContexto: ['Ahora entendamos el contexto.', 'Ya lo leímos. Veamos ahora qué estaba pasando cuando se escribió.', 'Para entenderlo mejor, vayamos a su mundo.', 'Ahora miremos de dónde vienen estas palabras.', 'Pongamos el capítulo en su lugar y en su tiempo.'],
    capRecorrido: ['Con eso en mente, recorramos el capítulo por partes.', 'Ahora caminemos por el capítulo, de una parte a la otra.', 'Veamos cómo avanza el capítulo.', 'Volvamos al texto y sigamos su recorrido.', 'Ahora miremos el camino que hace este capítulo.'],
    capIdeas: ['Ahora quedémonos con las ideas más importantes.', 'Después del recorrido, hay unas ideas que vale la pena mirar.', '¿Qué nos quiere decir este capítulo? Veamos.', 'Vamos ahora al corazón del capítulo.', 'De todo lo que leímos, mira estas ideas.'],
    capJoyas: ['Ahora busquemos las joyas del texto.', 'Hay palabras que brillan cuando uno se acerca. Mirémoslas.', 'Detengámonos en algunas frases.', 'Este capítulo guarda pequeños tesoros. Vamos a verlos.', 'Acerquémonos a las palabras.'],
    capConexiones: ['Este capítulo no está solo. Veamos cómo se une con el resto de la Biblia.', 'Ahora abramos la mirada a toda la Biblia.', 'Esta historia se conecta con otras. Escucha.', 'Veamos en qué otros lugares de la Biblia aparece esto.', 'Ahora unamos este capítulo con la gran historia.'],
    capJesus: ['Y llegamos a Jesús. Veamos dónde aparece en este capítulo.', 'Ahora miremos a Jesús en estas palabras.', 'Toda la Biblia nos lleva a Él. Busquemos a Jesús aquí.', 'Ahora, lo que más nos importa: Jesús en este capítulo.', '¿Dónde vemos a Jesús en este capítulo?'],
    capEnsenar: ['Esto también es para compartir. Si tienes a quién enseñarle, aquí hay unas ideas.', 'Quizás quieras hablar de esto con alguien. Estas ideas te pueden servir.', 'Lo que recibimos también se comparte. Mira cómo podrías contarlo.', 'Ahora pensemos en cómo compartirlo con otros.', 'Si un día te toca enseñar este capítulo, puedes empezar por aquí.'],
    capResponder: ['Ahora estas preguntas son para ti.', 'Hagamos una pausa. Responde con sinceridad, delante de Dios.', 'Llevemos todo esto a tu vida con unas preguntas.', 'Escucha estas preguntas sin prisa. Puedes pausar cuando quieras.', 'Ahora habla con Dios sobre esto.'],
    capLlevar: ['Y para terminar, llévate esta frase.', 'Ya casi terminamos. Esta frase es para que te acompañe.', 'De todo el capítulo, quédate con esto.', 'Guarda esta frase para el resto del día.', 'Cerremos con una frase para llevar en el corazón.'],
    capCierre: [
      'Llegamos al final. Gracias por recorrer el capítulo completo. Dios va contigo.',
      'Qué bueno que llegaste hasta aquí. Que lo que escuchaste siga vivo en ti durante el día.',
      'Terminamos el capítulo. Gracias por este tiempo juntos. Vuelve cuando quieras, aquí te espera otro.',
      'Hasta aquí el capítulo de hoy. Descansa en lo que Dios te dijo. Nos encontramos en el próximo.',
      'Gracias por escuchar hasta el final. Ojalá tengas con quién conversar sobre esto. Nos vemos pronto.',
      'Este fue el capítulo completo. Lo que Dios empezó a mostrarte no termina aquí. Él sigue contigo.']
  };
  const CAP_GRUPOS = ['capTexto', 'capContexto', 'capRecorrido', 'capIdeas', 'capJoyas', 'capConexiones', 'capJesus', 'capEnsenar', 'capResponder', 'capLlevar'];
  // «salto»: corre la cuenta para que dos frases del mismo día no sean siempre la misma pareja.
  function enlace(grupo, salto) {
    let l = ENLACES[grupo];
    // Quien apagó la música de Silencio no oye que «la música lo acompaña».
    if (grupo === 'silencio' && pref('stars_sil_mus', '1') === '0') l = l.filter((t) => !/música/.test(t));
    const con = l.filter((t) => audioVoz(/^cap/.test(grupo) ? 'est|' : 'silencio', t));
    if (con.length) l = con;
    const p = String(getTodayKey()).split('-').map(Number);
    const dia = Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000) + (salto || 0);
    return { t: l[((dia % l.length) + l.length) % l.length], enlace: true };
  }
  // «Hola, Ana.» suena si ese nombre está grabado; si no, «Hola.».
  function holaVoz(nombre) {
    const con = nombre ? 'Hola, ' + nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase() + '.' : '';
    return { t: con && audioVoz('silencio', con) ? con : 'Hola.', enlace: true };
  }

  /* ── temporizador de Silencio (5 min) ── */
  let tick = null;
  function timerRestante() {
    const t = st.timer;
    if (t.key !== getTodayKey() || !t.start) return 300;
    return Math.max(0, 300 - Math.floor((Date.now() - t.start) / 1000));
  }
  // Fin del Silencio (26 dic 2026, Juan): se apaga la música, suena el cuenco y la lectura sigue sola con el Texto.
  function finSilencio() {
    if (st.timer.done) return;
    clearInterval(tick);
    st.timer.done = true;
    const seguir = st.screen === 'silencio' && st.timer.key === getTodayKey();
    if (seguir) st.sonando = '';
    if (typeof tocarPitidoFinal === 'function') g(() => tocarPitidoFinal());
    if (seguir) silencioVoz(5, () => { if (st.screen !== 'silencio') return; g(() => marcarPaso(0)); ir('texto'); sonarPaso('texto'); });
    pintar();
  }
  function iniciarTimer() {
    const key = getTodayKey();
    if (st.timer.key === key && st.timer.start) return;
    st.timer = { key: key, start: Date.now(), done: false };
    if (typeof prepararAvisoTimer === 'function') g(() => prepararAvisoTimer());
    // La música arranca con el contador (quien la pausa aquí no la vuelve a oír sola). El toque deja lista la voz.
    if (st.screen === 'silencio') {
      if (pref('stars_sil_mus', '1') !== '0') st.sonando = silLista();
      // Cuenta también con un audio mudo de 5 minutos: si se bloquea la pantalla, el conteo llega al final y la lectura arranca.
      silencioVoz(300, finSilencio);
    }
    clearInterval(tick);
    tick = setInterval(() => {
      if (timerRestante() <= 0) finSilencio();
      pintar();
    }, 1000);
    pintar();
  }

  /* ── Escuchar (voz del teléfono, español latino primero) ── */
  // Los textos largos (estudios, Profundizar) se leen por frases: algunos navegadores
  // cortan la voz si se le entrega todo de una vez.
  function trozosVoz(txt) {
    const limpio = String(txt || '').replace(/[«»“”*_|]/g, '').replace(/([.!?])\./g, '$1').replace(/\s+/g, ' ').trim();
    const frases = limpio.split(/(?<=[.!?;:])\s+/);
    const out = [];
    let cur = '';
    frases.forEach((f) => {
      while (f.length > 220) {
        let corte = f.lastIndexOf(', ', 220);
        if (corte < 60) corte = f.lastIndexOf(' ', 220);
        if (corte < 1) corte = 220;
        if (cur) { out.push(cur); cur = ''; }
        out.push(f.slice(0, corte + 1).trim());
        f = f.slice(corte + 1).trim();
      }
      if (cur && (cur + ' ' + f).length > 220) { out.push(cur); cur = f; } else cur = cur ? cur + ' ' + f : f;
    });
    if (cur) out.push(cur);
    return out.filter(Boolean);
  }
  /* Lector con resaltado (8 dic 2026, como el lector del EXP de MRV): si el texto llega por partes
     con su elemento, se resalta el párrafo que se está leyendo y la página baja sola cuando se sale de la vista. */
  let vozGen = 0, vozEl = null, vozMarcado = null;
  function marcarVoz(bajar) {
    const e = vozEl ? vozEl() : null;
    if (vozMarcado && vozMarcado !== e) vozMarcado.classList.remove('voz-on');
    vozMarcado = e;
    if (!e) return;
    e.classList.add('voz-on');
    if (!bajar) return;
    const r = e.getBoundingClientRect();
    const quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (r.top < 70 || r.bottom > window.innerHeight - 90) e.scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' });
  }
  /* Botón de escuchar flotante (9 dic 2026, como el EXP de MRV): queda en su sitio y, cuando la página
     baja y el botón se sale de la vista, flota arriba en el mismo punto para poder pausar o seguir. */
  function botonFlotante() {
    document.querySelectorAll('#rd-root .speak.oir, #rd-root .herospeak').forEach((b) => {
      const caja = b.parentElement;
      if (!caja || !caja.getClientRects().length) { b.classList.remove('flota'); b.style.left = ''; return; }
      const rc = caja.getBoundingClientRect();
      if (!b.classList.contains('flota')) {
        const r = b.getBoundingClientRect();
        b.dataset.dy = String(r.top - rc.top); b.dataset.x = String(Math.round(r.left)); b.dataset.h = String(r.height);
        if (r.bottom < 14) { b.classList.add('flota'); b.style.left = b.dataset.x + 'px'; }
      } else if (rc.top + Number(b.dataset.dy || 0) + Number(b.dataset.h || 36) >= 14) {
        b.classList.remove('flota'); b.style.left = '';
      }
    });
  }
  document.addEventListener('scroll', () => botonFlotante(), { capture: true, passive: true });
  window.addEventListener('resize', () => { document.querySelectorAll('#rd-root .speak.flota').forEach((b) => { b.classList.remove('flota'); b.style.left = ''; }); botonFlotante(); });

  function callarVoz() {
    vozGen++;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (vozAudio) { vozAudio.onended = vozAudio.onerror = null; vozAudio.pause(); }
    st.speak = '';
    lec = null;
    vozEl = null; marcarVoz(false);
    pintarLector();
  }
  /* Voz de STARS (9 dic 2026): en el Paso Diario (Texto, Análisis y Profundizar) cada párrafo suena
     con la voz grabada de STARS (Algieba; desde el 21 dic 2026 solo esta voz, decisión de Juan del 15-12). Cada audio se
     reconoce por la huella de su texto; si un párrafo no tiene audio, lo lee la voz del celular. */
  const VOZ_STARS = 'Algieba';
  // 30 dic 2026 (Juan): desde el 1 de enero de 2027 STARS suena con la voz gratis de Google (carpeta AlgiebaGratis), con
  // conexiones y saludo sin nombre. Los días anteriores conservan la voz de siempre. El 23-12 es la prueba, solo para Juan.
  const vozDelDia = () => { const k = g(() => getTodayKey(), ''); return k >= '2027-01-01' || (window.ADMIN_MODE && k === '2026-12-23') ? 'AlgiebaGratis' : VOZ_STARS; };
  const VOZ_DIR = '/audio-voz/';
  let vozIdx = null, vozAudio = null;
  function cargarIndiceVoz() {
    fetch(VOZ_DIR + 'indice.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { vozIdx = j || {}; pintar(); }).catch(() => { vozIdx = {}; });
  }
  cargarIndiceVoz();
  function huellaVoz(t) {
    const b = new TextEncoder().encode(String(t || '').replace(/\s+/g, ' ').trim());
    let h = 0x811c9dc5;
    for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0') + '-' + b.length.toString(16);
  }
  function audioVoz(clave, t) {
    if (!/^(silencio|completo|texto|analisis|reflexion|siembra|pf\||est\|)/.test(clave) || !vozIdx) return '';
    const voz = /^est\|/.test(clave) ? 'AlgiebaGratis' : vozDelDia();
    const hay = (x) => { const h = huellaVoz(x); return vozIdx[voz] && vozIdx[voz][h] ? VOZ_DIR + voz + '/' + h + '.mp3' : ''; };
    // 24 dic 2026 (Juan): el nombre se escribe STARS, sin puntos. Lo grabado antes se reconoce por
    // la huella del texto con puntos: si no aparece, se busca con las formas anteriores.
    const s = String(t || '');
    let r = hay(s);
    if (!r && s.indexOf('STARS') >= 0) ['S.T.A.R.S.', 'S·T·A·R·S', 'S · T · A · R · S'].some((n) => (r = hay(s.replace(/STARS/g, n)) || hay(s.replace(/STARS\.?/g, n))));
    return r;
  }
  /* 21 dic 2026 (Juan): la voz del navegador NUNCA suena. El botón ▶ solo aparece cuando todo
     lo que se va a leer tiene audio grabado de la voz de STARS. Se revisa después de pintar,
     con lo que está en pantalla, y se recuerda por día, paso y versión. */
  const vozListo = {};
  let vozPend = null;
  function vozCompleta(h, extra) {
    if (h && h.clave && typeof window.__vozCosecha === 'function') return true;  // preparar audios: mostrar todo
    if (!h || !h.clave || !vozIdx) return false;
    const k = h.clave + '|' + (extra || '') + '|' + st.ver + '|' + vozDelDia();
    if (k in vozListo) return vozListo[k];
    vozPend = { k: k, h: h };
    return false;
  }
  function revisarVozPend() {
    const p = vozPend; vozPend = null;
    if (!p || !vozIdx || (p.k in vozListo)) return;
    let partes = [];
    try { partes = p.h.txt(); } catch (e) { return; }
    partes = Array.isArray(partes) ? partes : [{ t: partes }];
    if (!partes.length) return;
    vozListo[p.k] = partes[/^est\|/.test(p.h.clave) ? 'every' : 'some']((x) => (x.enlace && /^est\|/.test(p.h.clave)) || (!x.enlace && audioVoz(p.h.clave, x.t)));  // 21-12: basta con una parte grabada; lo que falta se salta en silencio
    if (vozListo[p.k]) pintar();
  }
  /* Partes para el lector tomadas de lo que se ve en pantalla (8 dic 2026): cada bloque visible
     (párrafo, título, cita) se lee y se resalta en su turno. Los números de versículo no se leen. */
  function visiblesVoz(sel) {
    return Array.from(document.querySelectorAll(sel)).filter((e) => e.getClientRects().length && !e.closest('[aria-hidden="true"], button'));
  }
  function textoVoz(e) {
    const c = e.cloneNode(true);
    c.querySelectorAll('sup, .vnum, .vn, button, svg, [aria-hidden="true"]').forEach((x) => x.remove());
    if (e.matches('p.vv')) c.querySelectorAll('b').forEach((x) => x.remove());
    let t = c.textContent.replace(/\s+/g, ' ').trim();
    // Títulos de joyas y notas: «palabra · word» → solo la parte en español; «v. 3» → «Versículo 3».
    if (e.matches('.eh, .grp-h')) t = t.split(' · ')[0].replace(/^\(|\)$/g, '').replace(/^vv\.\s*/i, 'Versículos ').replace(/^v\.\s*/i, 'Versículo ').replace(/\s*[–-]\s*(?=\d)/g, ' al ');
    t = t.replace(/[«»“”]/g, '').trim();
    return t && !/[.!?:;]$/.test(t) ? t + '.' : t;
  }
  function partesDom(sel) {
    return visiblesVoz(sel).map((e, k) => ({ t: textoVoz(e), el: () => visiblesVoz(sel)[k] || null })).filter((x) => x.t);
  }
  /* Notas de una en una (Por versículo y Profundizar): ‹ › sin dar la vuelta; en la primera
     no hay «anterior» y en la última no hay «siguiente». */
  function carruselNotas(ns, idx, ir) {
    if (!ns.length) return null;
    const i = Math.max(0, Math.min(idx || 0, ns.length - 1));
    const n = ns[i];
    const hayAnt = i > 0, haySig = i < ns.length - 1;
    const ref = String(n.ref || '').replace(/^\(|\)$/g, '');
    return {
      v: ref ? (/^\d/.test(ref) ? 'Versículo ' + ref : ref.replace(/^vv\.\s*/, 'Versículos ').replace(/^v\.\s*/, 'Versículo ')) : '',
      es: n.es || n.nbla || n.en, ex: n.exp, pos: (i + 1) + ' de ' + ns.length, varias: ns.length > 1,
      prevC: 'vr2-ar' + (hayAnt ? '' : ' off'), nextC: 'vr2-ar' + (haySig ? ' on' : ' off'),
      prev: () => { if (hayAnt) ir(i - 1); }, next: () => { if (haySig) ir(i + 1); }
    };
  }
  /* LECTOR (21 dic 2026, como el lector del manuscrito del expediente 2027): solo audio grabado de
     Algieba. ▶ empieza desde el comienzo; tocar cualquier párrafo empieza ahí. El párrafo que suena se resalta. */
  let lec = null, lecDisp = null, lecBar = null;
  const lecVel = 1;
  function hablar(clave, textoFn) {
    const fn = (desde) => {
      const conIndice = typeof desde === 'number';
      if (!conIndice && st.speak === clave) { callarVoz(); pintar(); return; }
      // Si la lectura anterior pasó sola a The Message, ▶ vuelve a empezar en la NBLA (30 dic 2026).
      if (clave === 'texto' && !conIndice && st.verSola && st.ver === 'msg') { st.ver = 'nbla'; pintar(); }
      if (clave === 'texto') st.verSola = false;
      const crudo = textoFn();
      const partes = Array.isArray(crudo) ? crudo : [{ t: crudo }];
      // Para preparar los audios de la semana: entrega los textos tal como se leen, sin hablar.
      if (typeof window.__vozCosecha === 'function') { window.__vozCosecha(clave, partes.map((p) => ({ t: p.t, h: huellaVoz(p.t) }))); return; }
      callarVoz();
      const cola = [];
      partes.forEach((pt, k) => {
        const src = audioVoz(clave, pt.t);
        if (src) cola.push({ t: pt.t, pt: pt, src: src, k: k });
      });
      // Los enlaces no suenan solos: si lo del día no está grabado, no hay lectura.
      if (!cola.some((c) => !c.pt.enlace)) return;
      if (clave === 'silencio') { st.sonando = ''; if (typeof prepararAvisoTimer === 'function') g(() => prepararAvisoTimer()); }
      let inicio = 0;
      if (conIndice) { const x = cola.findIndex((c) => c.k >= desde); inicio = x < 0 ? 0 : x; }
      else if (clave === 'texto' && st.ver === 'msg') {
        // Una sola versión a la vista y es MSG: empieza en The Message. Con las dos a la vista, desde el comienzo.
        const nb = document.querySelector('.textostep .col-nbla');
        if (nb && !nb.getClientRects().length) { const x = cola.findIndex((c) => c.pt.ver === 'msg'); if (x >= 0) inicio = x; }
      }
      lec = { clave: clave, cola: cola, i: inicio, on: true, gen: vozGen };
      st.speak = clave;
      pintar();
      lecIr(inicio);
    };
    fn.clave = clave; fn.txt = textoFn;
    return fn;
  }
  /* LECTURA DE CORRIDO (26 dic 2026, Juan: «sin que yo tenga que parar la bicicleta»): al terminar un paso,
     la voz lo marca y sigue sola con el siguiente. 29 dic 2026 (Juan): saludo y oración → Silencio con música →
     Texto → Análisis → Reflexión → Sembrar → Día sembrado. Profundizar ya no entra en la cadena: se abre desde Día sembrado. En Reflexión quedan 8 segundos para pensar la pregunta. ❚❚ o salir del paso la detiene.
     La pausa es un audio en silencio por el mismo reproductor: así el celular no corta la lectura. */
  let lecFn = null;
  const mudos = {};
  function audioMudo(seg) {
    if (mudos[seg]) return mudos[seg];
    const n = 8000 * seg, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer);
    const tx = (o, t) => { for (let k = 0; k < t.length; k++) b[o + k] = t.charCodeAt(k); };
    tx(0, 'RIFF'); v.setUint32(4, 36 + n, true); tx(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); tx(36, 'data'); v.setUint32(40, n, true);
    return (mudos[seg] = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
  }
  function silencioVoz(seg, luego) {
    if (!vozAudio) vozAudio = new Audio();
    const gen = vozGen;
    vozAudio.onended = vozAudio.onerror = () => { if (gen === vozGen) luego(); };
    vozAudio.src = audioMudo(seg);
    const p = vozAudio.play();
    if (p && p.catch) p.catch(() => {});
  }
  function sonarPaso(id, intento) {
    if (st.screen !== id) return;
    if (lecFn && lecFn.paso === id && !pendiente) { lecFn(); if (st.speak) return; }
    if ((intento || 0) < 30) setTimeout(() => sonarPaso(id, (intento || 0) + 1), 120);
  }
  function corridoSigue(clave) {
    if (/^est\|/.test(clave)) {
      const c = st.capRef;
      if (c) { const k = claveCap(c.libro, c.cap); g(() => setEstudioMaxSec(k, 9)); if (!g(() => isCapLeido(c.libro, c.cap), false)) g(() => marcarCapituloLeido(k)); g(() => marcarCapituloActual('')); aviso('★ ' + c.libro + ' ' + c.cap + ' escuchado'); }
      return;
    }
    const i = STEP_IDS.indexOf(clave);
    if (i === 0 && st.screen === 'silencio') {
      const t = st.timer;
      if (t.key === getTodayKey() && t.start) {
        // El conteo ya venía corriendo: vuelve la música y sigue por donde iba. Si ya terminó, pasa al Texto.
        if (t.done || timerRestante() <= 0) { g(() => marcarPaso(0)); ir('texto'); sonarPaso('texto'); return; }
        if (pref('stars_sil_mus', '1') !== '0') st.sonando = silLista();
        silencioVoz(Math.max(1, timerRestante()), finSilencio);
      } else iniciarTimer();
    } else if (i > 0 && st.screen === clave) {
      if (i === 3 || i === 4) guardarTextoDiario(i);
      g(() => marcarPaso(i));
      const sig = i < 4 ? STEP_IDS[i + 1] : 'completo';
      ir(sig);
      sonarPaso(sig);
    }
  }
  function lecIr(i) {
    if (!lec || lec.gen !== vozGen) return;
    if (i < 0) i = 0;
    if (i >= lec.cola.length) {
      const fin = lec.clave;
      if (fin === 'reflexion' && !lec.pausa) { lec.pausa = true; silencioVoz(8, () => lecIr(i)); return; }
      callarVoz(); corridoSigue(fin); pintar(); return;
    }
    lec.i = i;
    const c = lec.cola[i];
    if (c.pt.antes) c.pt.antes();
    vozEl = c.pt.el || null;
    setTimeout(() => marcarVoz(true), 80);
    if (!vozAudio) vozAudio = new Audio();
    const yo = lec;
    vozAudio.onended = () => { if (lec === yo && yo.on) lecIr(yo.i + 1); };
    vozAudio.onerror = () => { if (lec === yo && yo.on) lecIr(yo.i + 1); };
    vozAudio.src = c.src;
    vozAudio.playbackRate = lecVel;
    if (yo.on) {
      const p = vozAudio.play();
      if (p && p.catch) p.catch((e) => { if (e && e.name !== 'AbortError' && lec === yo) { yo.on = false; pintarLector(); } });
    }
    pintarLector();
  }


  // 21 dic 2026 (Juan): sin barra de controles. Solo ▶ arriba (empezar y detener) y tocar un
  // párrafo para que la lectura siga desde ahí. Velocidad siempre 1×.
  function pintarLector() {
    if (lecBar || !document.body) return;
    lecBar = true;
    document.addEventListener('click', (ev) => {
      if (!lecDisp) return;
      const t = ev.target;
      if (!t || !t.closest || t.closest('button, a, input, textarea, select, label')) return;
      let partes = [];
      try { partes = lecDisp.txt(); } catch (e) { return; }
      const k = (Array.isArray(partes) ? partes : []).findIndex((p) => { const e = p.el && p.el(); return e && e.contains(t); });
      if (k >= 0) lecDisp(k);
    }, true);
  }


  /* ── pasos ── */
  function abrirPaso(i) {
    return () => {
      if (!g(() => pasoDesbloqueado(i), true)) { aviso('Se abre al terminar ' + S_NAMES[i - 1]); return; }
      ir(STEP_IDS[i]);
    };
  }
  function textoDiario(i) {
    const el = document.getElementById(i === 3 ? 'refA' : 'semA');
    return el ? el.value.trim() : '';
  }
  // Aviso veraz: «Guardado» solo cuando el servidor de la cuenta ya lo confirmó.
  function estadoDiario(campo, key) {
    const e = g(() => window.FB.diarioEstado(campo, key), '');
    return e === 'ok' ? 'Guardado en tu cuenta' : (e === 'pend' ? 'Pendiente de subir' : '');
  }
  function guardarTextoDiario(i) {
    const t = textoDiario(i);
    if (t && window.FB) g(() => (i === 3 ? window.FB.setReflexion(getTodayKey(), t) : window.FB.setSembrar(getTodayKey(), t)));
  }
  function completarPaso(i) {
    return () => {
      const key = getTodayKey();
      if (i === 0 && !window.ADMIN_MODE && !st.timer.done && !g(() => isStepDone(0), false)) {
        if (!(st.timer.key === key && st.timer.start)) iniciarTimer();
        aviso('Termina los cinco minutos de silencio');
        return;
      }
      if (i === 3 || i === 4) {
        const t = textoDiario(i);
        if (t && window.FB) g(() => (i === 3 ? window.FB.setReflexion(key, t) : window.FB.setSembrar(key, t)));
      }
      g(() => marcarPaso(i));
      if (i === 0 && window.speechSynthesis) window.speechSynthesis.cancel();
      ir(i < 4 ? STEP_IDS[i + 1] : 'completo');
    };
  }

  /* ── racha y calendario ── */
  function calendario() {
    const hoyKey = getActualTodayKey();
    const hoy = fechaDesdeKey(hoyKey);
    const y = st.calY === null ? hoy.getFullYear() : st.calY;
    const m = st.calM === null ? hoy.getMonth() : st.calM;
    const primero = new Date(y, m, 1, 12);
    const total = new Date(y, m + 1, 0).getDate();
    const offset = (primero.getDay() + 6) % 7;
    const celdas = [];
    for (let i = 0; i < offset; i += 1) celdas.push({ n: '', cls: 'mk' });
    for (let d = 1; d <= total; d += 1) {
      const key = dateToKey(new Date(y, m, d, 12));
      let cls = '';
      if (g(() => esDiaRestaurado(key), false) && g(() => isDayComplete(key), false)) cls = 'rest';
      else if (g(() => diaCuentaParaRacha(key), false)) cls = 'done';
      else if (g(() => puedeAbrirDiaParaRestaurar(key), false)) cls = 'can';
      if (key === hoyKey) cls = (cls ? cls + ' ' : '') + 'today';
      const abrible = key <= hoyKey;
      celdas.push({ n: String(d), cls: cls, pick: abrible ? () => abrirDia(key) : undefined });
    }
    while (celdas.length % 7) celdas.push({ n: '', cls: 'mk' });
    const filas = [];
    for (let i = 0; i < celdas.length; i += 7) {
      const row = celdas.slice(i, i + 7);
      const llena = row.every((c) => /\b(done|rest)\b/.test(c.cls));
      filas.push({ cls: llena ? 'fullweek' : '', days: row });
    }
    const mesCompleto = celdas.filter((c) => c.n).every((c) => /\b(done|rest)\b/.test(c.cls));
    if (mesCompleto) filas.forEach((f) => { f.cls += ' fullmonth'; });
    const nombre = MESES[m].charAt(0).toUpperCase() + MESES[m].slice(1) + ' ' + y;
    return { filas: filas, nombre: nombre, y: y, m: m };
  }
  async function abrirDia(key) {
    const ok = await activarDiaDevocional(key);
    if (ok) ir('hoy');
  }
  function moverMes(delta) {
    return () => {
      const c = calendario();
      const f = new Date(c.y, c.m + delta, 1);
      st.calY = f.getFullYear(); st.calM = f.getMonth();
      pintar();
    };
  }

  /* ── Paso Profundo: libros, capítulos y progreso ── */
  function librosOrdenados() {
    return (typeof BLOQUES !== 'undefined' ? BLOQUES : []);
  }
  function leidos() { return g(() => contarCapitulosLeidos(), 0) || 0; }

  const ESTACIONES = ['Texto del capítulo', 'Contexto', 'Recorrido', 'Ideas clave', 'Joyas del texto', 'Conexiones', 'Jesús en el capítulo', 'Para enseñar', 'Para responder', 'Para llevar'];
  const LEADS = ['Lee el capítulo completo, sin prisa.', 'Dónde y cuándo ocurre lo que vas a leer.', 'El capítulo en sus grandes movimientos.', 'Lo que el texto quiere que entiendas.', 'Palabras que vale la pena mirar de cerca.', 'Cómo este capítulo se une al resto de la Biblia.', 'Dónde aparece Jesús y qué revela de Él.', 'Ideas para compartir lo que aprendiste.', 'Preguntas para tu vida.', 'Una frase para llevar contigo.'];
  const KINDS = { verseBlocks: 'texto', editorialParagraphs: 'prosa', timeline: 'recorrido', ideaAccordion: 'prosa', lexicalCards: 'joyas', connectionAccordion: 'prosa', narrativeWithAnchor: 'prosa', teachingBlocks: 'ensenar', reflectionQuestions: 'responder', closingQuote: 'llevar' };
  const cacheV2 = {};

  function claveCap(libro, cap) { return String(libro).replace(/\s/g, '_') + '_' + cap; }
  function slugV2(libro) { return String(libro).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''); }
  function totalCaps(libro) {
    const l = (typeof BLOQUES !== 'undefined' ? BLOQUES : []).flatMap((b) => b.libros).find((x) => x.n === libro);
    return l ? l.c : 0;
  }
  function hayEstudio(libro, cap) {
    return g(() => Boolean(CAPITULOS_DISPONIBLES[claveCap(libro, cap)]), false);
  }
  async function cargarV2(libro, cap) {
    const k = claveCap(libro, cap);
    if (cacheV2[k]) return cacheV2[k];
    const base = '/estudios/v2/' + slugV2(libro) + cap;
    const [e, t] = await Promise.all([
      fetch(base + '_estudio_v2.json').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/estudios/v2/textos/' + slugV2(libro) + cap + '_textos_biblicos.json').then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);
    cacheV2[k] = { estudio: e, textos: t };
    return cacheV2[k];
  }

  const cargando = {};
  function precargar(libro, cap) {
    const k = claveCap(libro, cap);
    if (cargando[k] || cacheV2[k]) return;
    cargando[k] = true;
    cargarV2(libro, cap).then(() => { cargando[k] = false; pintar(); });
  }

  function capsDe(libro, total, modo) {
    const out = [];
    if (modo === 'metodo' && g(() => INTROS_DISPONIBLES.has(libro), false)) out.push({ n: 'Intro', cls: 'intro', pick: () => abrirIntro(libro) });
    for (let i = 1; i <= total; i += 1) {
      const leido = g(() => isCapLeido(libro, i), false);
      const hay = hayEstudio(libro, i);
      out.push({
        n: String(i), cls: leido ? 'leido' : (hay ? 'disp' : ''),
        pick: modo === 'lector' ? () => abrirLector(libro, i) : () => abrirCapitulo(libro, i)
      });
    }
    return out;
  }
  async function abrirCapitulo(libro, cap) {
    if (!hayEstudio(libro, cap)) { aviso(libro + ' ' + cap + ' todavía no tiene estudio. Puedes leerlo.'); abrirLector(libro, cap); return; }
    const key = claveCap(libro, cap);
    const avance = g(() => getEstudioMaxSec(key), 0) || 0;
    g(() => marcarCapituloActual(key));
    ir('estaciones', { capRef: { libro: libro, cap: cap }, station: Math.min(avance, 9) });
    await cargarV2(libro, cap);
    pintar();
  }
  async function abrirLector(libro, cap) {
    ir('lector', { lectRef: { libro: libro, cap: cap }, oc: libro });
    await cargarV2(libro, cap);
    pintar();
  }
  async function abrirIntro(libro) {
    ir('intro', { introLibro: libro, ib: -1, ol: libro, ob: etapaDe(libro) });
    await g(() => cargarIntroLibro(libro));
    pintar();
  }

  function textoPlano(o) {
    if (o === null || o === undefined) return [];
    if (typeof o === 'string') return [o];
    if (Array.isArray(o)) return o.flatMap(textoPlano);
    if (typeof o === 'object') {
      const out = [];
      ['titulo', 'termino', 'nombre'].forEach((k) => { if (typeof o[k] === 'string' && Object.keys(o).length > 1) out.push(o[k] + (o.texto || o.definicion || o.descripcion ? ':' : '')); });
      Object.keys(o).forEach((k) => { if (['titulo', 'termino', 'nombre', 'tipo', 'id', 'icono', 'color'].indexOf(k) < 0) out.push(...textoPlano(o[k])); });
      return out;
    }
    return [];
  }

  function itemsEstacion(sec, textos) {
    const c = (sec && sec.content) || {};
    switch (sec && sec.type) {
      case 'verseBlocks':
        if (st.ver === 'nbla' && textos && Array.isArray(textos.nblaVerses)) return textos.nblaVerses.map((v) => ({ h: 'v. ' + v.number, p: textoVersiculo(v) }));
        return (c.blocks || []).map((b) => ({ h: (String(b.range).indexOf('-') >= 0 ? 'vv. ' : 'v. ') + b.range, p: b.text }));
      case 'editorialParagraphs': return (c.paragraphs || []).map((x) => ({ h: '', p: x.text || x }));
      case 'timeline': return (c.stops || []).map((x) => ({ h: x.range, p: x.title + (x.text ? ' — ' + x.text : ''), cls: 'stop' })).concat((c.closing || []).map((x) => ({ h: '', p: x })));
      case 'ideaAccordion': return (c.items || []).flatMap((x) => (x.paragraphs || []).map((p, i) => ({ h: i === 0 ? (x.title || '') : '', p: p })));
      case 'lexicalCards': return (c.cards || []).map((x) => ({ h: 'v. ' + x.range + ' · «' + x.original + '»', p: (x.translation ? '«' + x.translation + '» ' : '') + (x.explanation || ''), cls: 'lexi' }));
      case 'connectionAccordion': return (c.items || []).flatMap((x) => (x.paragraphs || []).map((p, i) => ({ h: i === 0 ? (x.reference || x.title || '') : '', p: p })));
      case 'narrativeWithAnchor': return (c.paragraphs || []).map((p) => ({ h: '', p: p })).concat(c.anchor ? [{ h: 'Ancla', p: c.anchor }] : []);
      case 'teachingBlocks': return (c.blocks || []).map((x) => ({ h: x.heading || '', p: (x.paragraphs || []).join(' ') }));
      case 'reflectionQuestions': return (c.questions || []).map((x) => ({ h: x.label || '', p: x.text }));
      case 'closingQuote': return [{ h: c.reference || '', p: '«' + (c.quote || '') + '»' }].concat((c.reflection || []).map((p) => ({ h: '', p: p })));
      default: return [];
    }
  }

  /* El guion del capítulo sale de los datos, no de la pantalla: así cruza solo las diez partes. */
  function guionCapitulo(ref, secs, textos, unir, refVoz) {
    if (!ref || !secs || secs.length < 10) return [];
    const ps = [], k = claveCap(ref.libro, ref.cap);
    const nom = (ref.libro === 'Salmos' ? 'Salmo' : ref.libro) + ' ' + ref.cap + '.';
    secs.forEach((sec, s) => {
      const antes = () => { if (!s && st.ver !== 'nbla') { st.ver = 'nbla'; pintar(); } g(() => { if ((getEstudioMaxSec(k) || 0) < s) setEstudioMaxSec(k, s); }); if (st.station !== s) { st.station = s; pintar(); arriba(); } };
      const el = (i) => () => (st.station === s && (s || st.ver === 'nbla') ? visiblesVoz('.es-c .es-it')[i] || null : null);
      if (!s) { ps.push(Object.assign(enlace('capInicio'), { s: s, antes: antes }), { t: nom, s: s, antes: antes }); }
      ps.push(Object.assign(enlace(CAP_GRUPOS[s], s), { s: s, antes: antes }));
      if (sec.type === 'verseBlocks') {
        // La Biblia se lee en la NBLA. Los versículos que son una sola oración van en el mismo audio, para que no se corte.
        let t = '', ini = 0;
        const vs = (textos && textos.nblaVerses) || [];
        vs.forEach((v, i) => {
          if (!t) ini = i;
          t = (t + ' ' + String(textoVersiculo(v) || '').replace(/[«»“”]/g, '').replace(/\s+/g, ' ').trim()).trim();
          if (/[.!?]$/.test(t) || t.length > 600 || i === vs.length - 1) { ps.push({ t: unir([t]), s: s, antes: antes, el: el(ini) }); t = ''; }
        });
        return;
      }
      itemsEstacion(sec, textos).forEach((it, i) => {
        const h = String(it.h || ''), q = String(it.p || '').replace(/\*/g, '').replace(/\s+—\s+/g, sec.type === 'timeline' && it.cls === 'stop' ? '. ' : ', ');
        let t;
        if (sec.type === 'timeline') t = [h ? (/[–-]/.test(h) ? 'Versículos ' : 'Versículo ') + refVoz(h) : '', q];
        else if (sec.type === 'closingQuote') t = [q];
        else t = [h === 'Ancla' ? 'Para no olvidar' : refVoz(/[–-]/.test(h) ? h.replace(/^v\.\s*/, 'vv. ') : h).replace(/\s+—\s+/g, '. '), q];
        ps.push({ t: unir(t).replace(/([.:?!]) ([a-záéíóúñ])/, (m, a, z) => (sec.type === 'lexicalCards' ? a + ' ' + z.toUpperCase() : m)), s: s, antes: antes, el: el(i) });
      });
    });
    ps.push(Object.assign(enlace('capCierre'), { s: 9, antes: () => { if (st.station !== 9) { st.station = 9; pintar(); } } }));
    return ps;
  }

  function avanzarEstacion(delta) {
    return () => {
      const ref = st.capRef;
      if (!ref) return;
      const key = claveCap(ref.libro, ref.cap);
      const idx = st.station || 0;
      if (delta > 0) {
        g(() => setEstudioMaxSec(key, Math.min(9, idx + 1)));
        if (idx >= 9) {
          if (!g(() => isCapLeido(ref.libro, ref.cap), false)) g(() => marcarCapituloLeido(key));
          g(() => marcarCapituloActual(''));
          aviso('★ ' + ref.libro + ' ' + ref.cap + ' estudiado');
          ir('estudio');
          return;
        }
      }
      st.station = Math.max(0, Math.min(9, idx + delta));
      pintar(); arriba();
    };
  }

  /* ── Estudio por Versículo (IA) ── */
  async function analizar(ref) {
    // Los dos modelos tienen su casilla; se toma la que tenga texto (antes la Moderna se ignoraba).
    const escrito = ['buscaVer', 'buscaVerB'].map(id => (document.getElementById(id) || {}).value || '').find(v => v.trim()) || '';
    const valor = (ref || escrito).trim() || datosDia().ref;
    if (!valor || typeof pedirAnalisisVersiculo !== 'function') return;
    // Espera en tres pasos (7 dic 2026): buscando el texto → leyendo el contexto → escribiendo.
    const tok = (st.verTok || 0) + 1;
    ir('verRes', { verRef: valor, verPartes: null, verError: false, verEstado: '', verCargando: true, verPaso: 1, verTok: tok, verV: 'msg', verN: 0 });
    setTimeout(() => { if (st.verTok === tok && st.verCargando && st.verPaso < 2) { st.verPaso = 2; pintar(); } }, 2500);
    let texto = null, fallo = false;
    try {
      texto = await pedirAnalisisVersiculo(valor, (p) => {
        if (st.verTok !== tok) return;
        st.verPaso = p && p.reintento ? 2 : 3;
        pintar();
      });
    } catch (e) {
      fallo = true;
    }
    if (st.verTok !== tok) return; // la persona canceló o pidió otro versículo
    st.verPartes = fallo ? null : partesAnalisis(texto);
    st.verError = fallo;
    st.verCargando = false;
    pintar();
  }
  function cancelarAnalisis() {
    st.verTok = (st.verTok || 0) + 1;
    ir('versiculo', { lastMode: 'versiculo', verCargando: false, verRef: '', verPartes: null, verError: false });
  }

  // El análisis llega en secciones **VERSICULO**, **TEXTO EN INGLES**, **TEXTO EN ESPAÑOL**,
  // **NBLA**, **EXPLICACION** y **NOTAS DE LA VERSION** (las mismas que valida la app).
  function partesAnalisis(texto) {
    const norm = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toUpperCase();
    const re = /\*\*([^*]+)\*\*/g;
    const marcas = [];
    let m;
    while ((m = re.exec(texto)) !== null) marcas.push({ t: norm(m[1]), ini: re.lastIndex, enc: m.index });
    const sec = {};
    marcas.forEach((x, i) => { sec[x.t] = texto.slice(x.ini, marcas[i + 1] ? marcas[i + 1].enc : texto.length).trim(); });
    const limpio = (x) => String(x || '').replace(/\*\*|__/g, '').replace(/^\s*[-*]\s+/gm, '').trim();
    const parrafos = (x) => limpio(x).split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
    return {
      ref: limpio(sec.VERSICULO).split('\n')[0] || '',
      en: parrafos(sec['TEXTO EN INGLES']).join(' '),
      es: parrafos(sec['TEXTO EN ESPANOL']).join(' '),
      nbla: parrafos(sec.NBLA).join(' '),
      exp: parrafos(sec.EXPLICACION),
      notas: parrafos(sec['NOTAS DE LA VERSION']),
      // Voz nueva (7 dic 2026): secciones que van después de las notas.
      frase: parrafos(sec['FRASE CENTRAL']).join(' '),
      linea: parrafos(sec['EN UNA LINEA']).join(' ').replace(/^["«“]|["»”]$/g, ''),
      llevar: parrafos(sec['PARA LLEVAR']).join(' ').replace(/^["«“]|["»”]$/g, '')
    };
  }
  // Texto bíblico con sus marcas «(v. 3)» convertidas en números pequeños.
  function versosTexto(t) {
    const out = [];
    String(t || '').split(/\((vv?\.\s*[\d\s\-–]+)\)/).forEach((x, i) => {
      const s = x.trim();
      if (!s) return;
      if (i % 2) out.push({ n: s.replace(/^vv?\.\s*/, ''), t: '' });
      else if (out.length && !out[out.length - 1].t) out[out.length - 1].t = s;
      else out.push({ n: '', t: s });
    });
    return out;
  }

  /* Búsqueda de libros: filtra mientras se escribe (23 dic 2026). Entiende «lucas», «1 sam» y «lucas 3». */
  const nb = (t) => g(() => normalizarBusqueda(String(t || '').split(':')[0]), '').replace(/\s+/g, ' ');
  function partirBusca(q) {
    const t = nb(q);
    const m = /^(.*\D)\s*(\d+)$/.exec(t);
    return m ? { t: m[1].trim(), cap: parseInt(m[2], 10) } : { t: t, cap: 0 };
  }
  function coincide(nombre, t) {
    const n = nb(nombre);
    return n.indexOf(t) === 0 || n.split(' ').some((x) => x.indexOf(t) === 0) || n.replace(/ /g, '').indexOf(t.replace(/ /g, '')) === 0;
  }
  // El libro que se abre solo: el que se llama igual a lo escrito o el único que queda.
  function libroUnico(nombres, t) {
    if (!t) return '';
    const hay = nombres.filter((n) => coincide(n, t));
    return hay.find((n) => nb(n) === t) || (hay.length === 1 ? hay[0] : '');
  }
  function etapaDe(libro) { const b = librosOrdenados().find((x) => x.libros.some((l) => l.n === libro)); return b ? b.num : 0; }
  function buscarLibro() {
    const b = partirBusca(st.qL);
    if (!b.t) return;
    const nombres = librosOrdenados().flatMap((x) => x.libros.map((l) => l.n));
    const libro = libroUnico(nombres, b.t) || nombres.find((n) => coincide(n, b.t));
    if (!libro) { aviso('No encontré ese libro'); return; }
    if (b.cap && b.cap <= totalCaps(libro)) { abrirCapitulo(libro, b.cap); return; }
    Object.assign(st, { ob: etapaDe(libro), ol: libro, introLibro: '', ib: -1 });
    pintar();
  }
  function buscarCap() {
    const b = partirBusca(st.qC);
    if (!b.t) return;
    const nombres = (typeof BIBLIA_CANON_GRUPOS !== 'undefined' ? BIBLIA_CANON_GRUPOS : []).flatMap((x) => x.libros.map((l) => l.n));
    const libro = libroUnico(nombres, b.t) || nombres.find((n) => coincide(n, b.t));
    if (!libro) { aviso('No encontré ese libro'); return; }
    if (b.cap && b.cap <= totalCaps(libro)) { abrirLector(libro, b.cap); return; }
    st.oc = libro;
    pintar();
  }

  /* Borrar avances (23 dic 2026, Juan): el del capítulo abierto o varios desde el tracker. */
  function avancesGuardados() {
    const out = [];
    librosOrdenados().forEach((b) => b.libros.forEach((l) => {
      const caps = [];
      for (let i = 1; i <= l.c; i += 1) {
        const k = claveCap(l.n, i);
        const leido = g(() => isCapLeido(l.n, i), false);
        const av = leido ? 10 : Math.min(9, g(() => getEstudioMaxSec(k), 0) || 0);
        if (av) caps.push({ k: k, n: i, leido: leido, av: av });
      }
      if (caps.length) out.push({ n: l.n, caps: caps });
    }));
    return out;
  }
  function borrar(keys) {
    if (!keys.length) return;
    borrarAvances(keys);
    Object.assign(st, { sel: {}, selOk: false, unoOk: false, borrando: false });
    if (st.capRef && keys.indexOf(claveCap(st.capRef.libro, st.capRef.cap)) >= 0) st.station = 0;
    aviso(keys.length === 1 ? 'Avance borrado' : keys.length + ' avances borrados');
    pintar();
  }

  function moverChips(dir) {
    const el = document.querySelector('#rd-root .est-chips');
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: 'smooth' });
  }

  function datosProfundo(screen, d) {
    const CCx = CC;
    /* Sigue donde quedaste */
    const actual = g(() => sincronizarCapituloActualDesdeCuenta(), '') || '';
    let sigue;
    const pm = /^(.+)_(\d+)$/.exec(actual);
    if (pm) {
      const libro = pm[1].replace(/_/g, ' ');
      const cap = parseInt(pm[2], 10);
      const av = Math.min(g(() => getEstudioMaxSec(actual), 0) || 0, 9);
      sigue = { t: libro + ' ' + cap, sub: 'Estudio profundo · 10 estaciones', meta: 'Estación ' + (av + 1) + ' de 10 · ' + ESTACIONES[av], btn: 'Continuar con ' + ESTACIONES[av], av: av, ref: { libro: libro, cap: cap }, abrir: () => abrirCapitulo(libro, cap) };
    } else if (d.destino) {
      const kD = claveCap(d.destino.libro, d.destino.capitulo);
      const avD = Math.min(g(() => getEstudioMaxSec(kD), 0) || 0, 9);
      // Terminado o empezado: se muestra como está, no como «Estación 1 de 10» (23 dic 2026).
      if (g(() => isCapLeido(d.destino.libro, d.destino.capitulo), false)) sigue = { t: d.destino.libro + ' ' + d.destino.capitulo, sub: 'El capítulo del día', meta: 'Completado · 100%', btn: 'Volver al estudio', av: 10, ref: { libro: d.destino.libro, cap: d.destino.capitulo }, abrir: () => abrirCapitulo(d.destino.libro, d.destino.capitulo) };
      else if (avD) sigue = { t: d.destino.libro + ' ' + d.destino.capitulo, sub: 'El capítulo del día', meta: 'Estación ' + (avD + 1) + ' de 10 · ' + ESTACIONES[avD], btn: 'Continuar con ' + ESTACIONES[avD], av: avD, ref: { libro: d.destino.libro, cap: d.destino.capitulo }, abrir: () => abrirCapitulo(d.destino.libro, d.destino.capitulo) };
      else sigue = { t: d.destino.libro + ' ' + d.destino.capitulo, sub: 'El capítulo del día', meta: 'Estación 1 de 10 · ' + ESTACIONES[0], btn: 'Empezar el estudio', av: 0, ref: { libro: d.destino.libro, cap: d.destino.capitulo }, abrir: () => abrirCapitulo(d.destino.libro, d.destino.capitulo) };
    } else {
      sigue = { t: 'Paso Profundo', sub: 'Elige un capítulo para empezar', meta: '', btn: 'Elegir capítulo', av: 0, abrir: () => ir('capitulo', { lastMode: 'capitulo' }) };
    }
    const segs = Array.from({ length: 10 }, (_, i) => (i < sigue.av ? 'done' : (i === sigue.av ? 'now' : '')));

    /* Por Capítulo (orden canónico) */
    const grupos = typeof BIBLIA_CANON_GRUPOS !== 'undefined' ? BIBLIA_CANON_GRUPOS : [];
    const bC = partirBusca(st.qC);
    const autoC = libroUnico(grupos.flatMap((gr) => gr.libros.map((l) => l.n)), bC.t);
    const canon = grupos.map((gr, i) => ({
      n: gr.nombre, cc: CCx[i % 5],
      books: gr.libros.filter((l) => !bC.t || coincide(l.n, bC.t)).map((l) => {
        const open = st.oc === l.n || autoC === l.n;
        return { n: l.n, c: l.caps, open: open, oc: open ? 'on' : '', pick: set({ oc: st.oc === l.n ? '' : l.n }), caps: open ? capsDe(l.n, l.caps, 'lector').filter((c) => !bC.cap || c.n === String(bC.cap)) : [] };
      })
    })).filter((gr) => gr.books.length);
    const libroN = st.oc || (st.lectRef && st.lectRef.libro) || 'Génesis';
    const grupoAb = grupos.find((gr) => gr.libros.some((l) => l.n === libroN));
    const libroC = totalCaps(libroN) || ((grupoAb && grupoAb.libros.find((l) => l.n === libroN)) || {}).caps || 0;

    /* Estudio de 10 estaciones */
    // Sin un estudio abierto (portada en PC o tablet horizontal), el espacio de trabajo muestra «Sigue donde quedaste».
    const ref = st.capRef || sigue.ref || null;
    const datos = ref ? cacheV2[claveCap(ref.libro, ref.cap)] : null;
    if (ref && !datos) precargar(ref.libro, ref.cap);
    const secs = (datos && datos.estudio && datos.estudio.sections) || [];
    const sIdx = Math.min(st.capRef ? (st.station || 0) : sigue.av, 9);
    const sec = secs[sIdx];
    const items = sec ? itemsEstacion(sec, datos.textos) : [{ h: '', p: datos ? 'No se encontró el estudio de este capítulo.' : 'Cargando el estudio…', cls: '' }];
    const avance = ref ? (g(() => getEstudioMaxSec(claveCap(ref.libro, ref.cap)), 0) || 0) : 0;
    const stations = ESTACIONES.map((l, i) => ({ n: String(i + 1).padStart(2, '0'), n2: String(i + 1), l: (secs[i] && secs[i].label) || l, cc: CCx[i % 5], cls: i === sIdx ? 'on' : '', st: i < avance && i !== sIdx ? 'done' : (i === sIdx ? 'on' : ''), pick: () => { if (!st.capRef && ref) { st.capRef = ref; g(() => marcarCapituloActual(claveCap(ref.libro, ref.cap))); } st.station = i; pintar(); arriba(); } }));
    const stObj = {
      kind: (sec && KINDS[sec.type]) || 'prosa', lead: LEADS[sIdx], n: String(sIdx + 1), l: stations[sIdx].l,
      items: items.map((it) => ({ h: it.h, p: it.p, cls: it.cls || '' })),
      itemsB: items.map((it, i) => ({ h: it.h, p: it.p, cls: '', cc: CCx[i % 5] })),
      isTexto: sIdx === 0, noTexto: sIdx !== 0, isResp: sIdx === 8, isLlevar: sIdx === 9
    };
    /* Modelo 2026: el texto bíblico corrido, como en una Biblia impresa (número pequeño dentro
       del párrafo), y el resto agrupado en bloques con su título y las citas «…» destacadas. */
    const porParrafo = st.ver === 'nbla' ? 4 : 1;
    const versos = items.map((it) => ({ n: String(it.h || '').replace(/^vv?\.\s*/, ''), t: it.p }));
    stObj.bib = [];
    for (let i = 0; i < versos.length; i += porParrafo) stObj.bib.push(versos.slice(i, i + porParrafo));
    const kindA = stObj.kind;
    const gruposE = [];
    // En Conexiones, cada párrafo que empieza con una cita bíblica es su propia tarjeta.
    const REF_INICIO = /^((?:[1-3]\s)?[A-ZÁÉÍÓÚ][a-záéíóúñ]+(?:\s(?:de\s)?[A-ZÁÉÍÓÚ]?[a-záéíóúñ]+)?\s\d+(?::\d+(?:\s?[-–]\s?\d+)?)?)\b/;
    items.forEach((it0) => {
      let it = it0;
      if (sIdx === 5 && !it.h) {
        const rm = REF_INICIO.exec(String(it.p || ''));
        if (rm && /\d/.test(rm[1])) it = Object.assign({}, it, { h: rm[1] });
      }
      // En «Para llevar», solo la frase va en el póster; la reflexión sigue fuera.
      const trasFrase = kindA === 'llevar' && gruposE.length === 1 && gruposE[0].ps.length >= 1;
      if (it.h || trasFrase || !gruposE.length || (it.cls || '') !== gruposE[gruposE.length - 1].cls) gruposE.push({ h: it.h || '', ps: [], cls: it.cls || '' });
      gruposE[gruposE.length - 1].ps.push(it.p);
    });
    stObj.grupos = gruposE.map((gr, gi) => {
      const ancla = gr.h === 'Ancla';
      const llevarFrase = kindA === 'llevar' && gi === 0;
      const resp = kindA === 'responder';
      return {
        h: ancla ? 'Para no olvidar' : gr.h,
        num: resp ? String(gi + 1) : '',
        cls: [gr.h ? 'con-h' : 'sin-h', ancla ? 'ancla' : '', llevarFrase ? 'frase' : '', gr.cls].join(' '),
        // Primera frase en negrilla para leer por encima; el primer párrafo lleva letra capital.
        ps: kindA === 'recorrido' && /stop/.test(gr.cls)
          ? gr.ps.flatMap((p) => { const i = String(p).indexOf(' — '); return i > 0 ? [[{ t: p.slice(0, i), c: 'tt' }], trozos(p.slice(i + 3), false)] : [trozos(p, false)]; })
          : gr.ps.map((p, pi) => trozos(p, kindA === 'prosa' && !gr.h && !llevarFrase && !(gi === 0 && pi === 0)))
      };
    });

    /* Leer el capítulo */
    const lr = st.lectRef || (d.destino ? { libro: d.destino.libro, cap: d.destino.capitulo } : null);
    const ldat = lr ? cacheV2[claveCap(lr.libro, lr.cap)] : null;
    if (lr && !ldat) precargar(lr.libro, lr.cap);
    let lv = [];
    if (ldat && ldat.textos) {
      lv = st.ver === 'msg'
        ? (ldat.textos.msgBlocks || []).map((b) => ({ r: b.editorialRange || '', t: (b.msg && b.msg.es) || '' }))
        : (ldat.textos.nblaVerses || []).map((x) => ({ r: String(x.number), t: textoVersiculo(x) }));
    } else if (ldat) {
      lv = [{ r: '', t: 'Este capítulo todavía no tiene el texto cargado en STARS.' }];
    } else if (lr) {
      lv = [{ r: '', t: 'Cargando…' }];
    }
    const vecino = (delta) => {
      if (!lr) return null;
      const tot = totalCaps(lr.libro);
      const c = lr.cap + delta;
      if (c < 1 || (tot && c > tot)) return null;
      return { libro: lr.libro, cap: c };
    };
    const ant = vecino(-1); const sig = vecino(1);
    const lect = {
      t: lr ? lr.libro + ' ' + lr.cap : '', v: lv,
      prevT: ant ? ant.libro + ' ' + ant.cap : 'Inicio', nextT: sig ? sig.libro + ' ' + sig.cap : 'Fin',
      prev: () => { if (ant) abrirLector(ant.libro, ant.cap); }, next: () => { if (sig) abrirLector(sig.libro, sig.cap); },
      estudiar: () => { if (lr) abrirCapitulo(lr.libro, lr.cap); }
    };

    /* Introducción */
    const libroIntro = st.introLibro || st.ol || '';
    const hayIntro = g(() => INTROS_DISPONIBLES.has(libroIntro), false);
    const cap1 = libroIntro ? libroIntro + ' 1' : '';
    if (screen === 'metodo' && !st.introLibro && st.ol && g(() => INTROS_DISPONIBLES.has(st.ol), false) && !g(() => INTROS_LIBROS[st.ol], null)) {
      g(() => cargarIntroLibro(st.ol)).then(pintar);
    }
    const idat = g(() => INTROS_LIBROS[libroIntro], null);
    const portada = (idat && idat.portada) || {};
    const poster = idat && idat.recursos && idat.recursos.poster;
    const introRaw = (idat && idat.bloques) || [];
    const ib = st.ib === undefined ? -1 : st.ib;
    const introBlocks = introRaw.map((x, i) => ({
      t: x.titulo || '', d: x.descripcion || '', body: textoPlano(Object.assign({}, x, { titulo: undefined, descripcion: undefined })).join('\n\n'),
      open: ib === i, sign: ib === i ? '−' : '+', n: '0' + (i + 1), cc: CCx[i % 5], pick: () => { st.ib = st.ib === i ? -1 : i; pintar(); }
    }));
    const intro = {
      t: portada.titulo || libroIntro, sub: portada.subtitulo || '',
      cita: portada.cita ? portada.cita + (portada.referencia ? ' · ' + portada.referencia : '') : '',
      caps: (totalCaps(libroIntro) || '') + ' capítulos',
      hay: hayIntro, falta: !hayIntro,
      btn: (hayEstudio(libroIntro, 1) ? 'Estudiar ' : 'Leer ') + cap1,
      estudiar: () => { st.lastMode = 'metodo'; abrirCapitulo(libroIntro, 1); },
      hayPoster: Boolean(poster), verPoster: () => { if (poster) abrir('/' + String(poster.full || poster.preview || '').replace(/^\//, '')); },
      poster: poster ? '/' + String(poster.preview || poster.full || '').replace(/^\//, '') : '',
      posterAlt: poster ? (poster.alt || poster.titulo || '') : ''
    };

    return {
      ref: ref, secs: secs, textos: datos && datos.textos,
      sigue: sigue, stSegs: segs, stLines: segs.map((x, i) => x + ' ' + CCx[i % 5]),
      canon: canon, canonB: canon,
      libroAb: { n: libroN, c: libroC, caps: capsDe(libroN, libroC, 'lector') }, libroGrupo: grupoAb ? grupoAb.nombre : '',
      libroIntro: { hay: g(() => INTROS_DISPONIBLES.has(libroN), false), l: 'Introducción a ' + libroN, go: () => abrirIntro(libroN) },
      sinCap: bC.t && !canon.length ? 'No hay ningún libro con «' + st.qC.trim() + '».' : '', qC: st.qC,
      uno: { hay: Boolean(ref) && (avance > 0 || g(() => isCapLeido(ref.libro, ref.cap), false)) && !st.unoOk, conf: Boolean(st.unoOk && ref), q: ref ? '¿Borrar tu avance de ' + ref.libro + ' ' + ref.cap + '?' : '', pedir: () => { st.unoOk = true; pintar(); }, no: () => { st.unoOk = false; pintar(); }, si: () => { if (ref) borrar([claveCap(ref.libro, ref.cap)]); } },
      introLbl: 'Introducción a ' + libroIntro, introBlocks: introBlocks, introB: introBlocks, intro: intro,
      lect: lect,
      cap: { titulo: ref ? ref.libro + ' ' + ref.cap : '' }, stations: stations, stationsB: stations,
      trail: stations.map((x, i) => ({ cls: (i < sIdx ? 'done' : (i === sIdx ? 'now' : '')) + ' ' + CCx[i % 5], pos: 'left: ' + (4 + i * 10.2) + '%' })),
      st: stObj, stBadge: avance >= 10 || g(() => ref && isCapLeido(ref.libro, ref.cap), false) ? 'Completado · 100%' : 'En curso · ' + (avance * 10) + '%',
      stPrev: () => { if (!st.capRef && ref) { st.capRef = ref; st.station = sIdx; } avanzarEstacion(-1)(); }, stNext: () => { if (!st.capRef && ref) { st.capRef = ref; st.station = sIdx; } avanzarEstacion(1)(); }, stNextL: sIdx < 9 ? 'Sigue: ' + stations[sIdx + 1].l : 'Terminar el estudio',
      // Fila deslizable de estaciones: la actual queda a la vista al cambiar de estación.
      // En PC: flechas a los lados y la rueda del mouse mueven la fila.
      chipsMove: { prev: () => moverChips(-1), next: () => moverChips(1) },
      chipsRef: (el) => {
        if (!el.__rueda) {
          el.__rueda = true;
          el.addEventListener('wheel', (ev) => {
            if (Math.abs(ev.deltaY) <= Math.abs(ev.deltaX)) return;
            const max = el.scrollWidth - el.clientWidth;
            if (max <= 0 || (ev.deltaY < 0 && el.scrollLeft <= 0) || (ev.deltaY > 0 && el.scrollLeft >= max - 1)) return;
            el.scrollLeft += ev.deltaY;
            ev.preventDefault();
          }, { passive: false });
        }
        const marca = (ref ? ref.libro + ref.cap : '') + '|' + sIdx;
        if (el.__marca === marca) return;
        const primera = !el.__marca;
        el.__marca = marca;
        const on = el.querySelector('.on');
        if (on) el.scrollTo({ left: Math.max(0, on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2), behavior: primera ? 'auto' : 'smooth' });
      },
      compartir: () => { if (ref) g(() => compartirStars('study', claveCap(ref.libro, ref.cap))); },
      openJuan: sigue.abrir,
      analizar: () => analizar(), verHay: Boolean(st.verRef),
      vr: (() => {
        const pa = st.verPartes;
        return {
          ref: (pa && pa.ref) || st.verRef || 'Por Versículo', listo: Boolean(pa),
          estado: st.verRef ? '' : 'Escribe un versículo o un rango en el panel y toca «Analizar». La explicación aparece aquí.',
          cargando: Boolean(st.verRef && st.verCargando), error: Boolean(st.verRef && st.verError && !st.verCargando),
          pasos: [['Buscando el texto', 1], ['Leyendo el contexto', 2], ['Escribiendo la explicación', 3]].map(([l, n]) => {
            const p = st.verPaso || 1;
            return { l: l, cls: p > n ? 'hecho' : (p === n ? 'ahora' : ''), hecho: p > n };
          }),
          cancelar: cancelarAnalisis, reintentar: () => analizar(st.verRef),
          nbla: pa ? '«' + pa.nbla.replace(/^«|»$/g, '') + '»' : '', es: pa ? pa.es : '', en: pa ? pa.en : '',
          exp: pa ? pa.exp.map((t, i) => ({ t: t, cb: i === 0 ? 'ep' : 'ep ep2' })) : [],
          notas: pa && pa.notas.length ? pa.notas : null,
          notasA: pa && pa.notas.length ? pa.notas.map(notaVersion) : null,
          // Voz nueva (7 dic 2026): una versión a la vez, frase central, notas una por una y «Para llevar».
          linea: pa ? pa.linea : '', frase: pa ? pa.frase : '', llevar: pa ? pa.llevar : '',
          tabs: [['msg', 'The Message'], ['nbla', 'NBLA'], ['en', 'Inglés']].map(([id, l]) => ({
            l: l, on: (st.verV || 'msg') === id ? 'on' : '', pick: () => { st.verV = id; pintar(); }
          })),
          texto: pa ? versosTexto((st.verV || 'msg') === 'nbla' ? pa.nbla : ((st.verV || 'msg') === 'en' ? pa.en : pa.es)) : [],
          textoEn: (st.verV || 'msg') === 'en' ? 'en' : '',
          // Texto en un solo bloque, como las tarjetas de versículo de la app (7 dic 2026): «(v. 3) … (v. 4) …» y la versión debajo.
          textoF: pa ? '«' + versosTexto((st.verV || 'msg') === 'nbla' ? pa.nbla : ((st.verV || 'msg') === 'en' ? pa.en : pa.es)).map(x => (x.n ? '(v. ' + x.n + ') ' : '') + String(x.t).trim()).join(' ') + '»' : '',
          verL: ({ msg: 'The Message', nbla: 'NBLA', en: 'The Message · inglés' })[st.verV || 'msg'],
          nota: carruselNotas(pa && pa.notas.length ? pa.notas.map(notaVersion) : [], st.verN, (k) => { st.verN = k; pintar(); }),
          otra: () => ir('versiculo', { lastMode: 'versiculo' }),
          otraL: st.verError ? 'Buscar otro versículo' : 'Analizar otro versículo', verOtra: Boolean(st.verRef && !st.verCargando && !st.verError)
        };
      })(),
      ejemplos: [d.ref, 'Filipenses 4:6-7', 'Salmos 23'].filter(Boolean).map((t) => ({ t: t, pick: () => analizar(t) })),
      buscarLibro: buscarLibro, buscarCap: buscarCap
    };
  }

  /* ── valores para la plantilla ── */
  function valores() {
    const screen = st.screen;
    const w = st.w;
    const isA0 = expActual() === 'clasica';
    const isA = isA0 && screen !== 'elegir';
    const dev = w < 600 ? 'movil' : (w < 1100 ? 'tablet' : 'escritorio');
    const luz = st.luz;
    const tema = st.tema;
    const theme = isA ? (luz === 'noche' ? 'a-noche' : 'a-dia') : (luz === 'noche' ? 'b-noche' : 'b-alba');
    const star = theme === 'b-noche' ? PAPEL : TINTA;
    const logoA = tema === 'lhscol' ? GOLD : IMG + 'tema/logo-' + tema + '-' + (luz === 'dia' ? 'dia' : 'noche') + '.png';

    const go = {};
    ['hoy', 'completo', 'profundizar', 'frase', 'racha', 'guardados', 'novedades', 'rifa', 'estudio', 'trackerFull',
      'lector', 'intro', 'estaciones', 'verRes', 'musica', 'config', 'pin', 'diario', 'splash', 'elegir', 'libro', 'bono'].forEach((k) => { go[k] = set({ screen: k }); });
    PP_IDS.forEach((k) => { go[k] = set({ screen: k, lastMode: k }); });
    go.metodo = () => ir('metodo', { lastMode: 'metodo', qL: '' });
    go.capitulo = () => ir('capitulo', { lastMode: 'capitulo', qC: '' });
    // Un solo tracker (23 dic 2026, Juan): una pantalla, y de ella siempre se vuelve a Paso Profundo.
    go.tracker = go.trackerFull = () => ir('trackerFull', { lastMode: '', tb: 0 });
    const DESDE = { metodo: 'Por Método', intro: 'Introducción', capitulo: 'Por Capítulo', trackerFull: 'Tu recorrido', versiculo: 'Por Versículo', estudio: 'Paso Profundo' };
    const desde = DESDE[st.desde] ? st.desde : 'estudio';
    go.atras = () => ir(desde);
    STEP_IDS.forEach((k, i) => { go[k] = abrirPaso(i); });
    go.hoy = () => {
      if (st.screen === 'splash') { salirBienvenida(); return; }
      const desdeEntrada = st.screen === 'elegir';
      if (!st.exp) { st.exp = expActual(); setPref('stars_rd_exp', st.exp); }
      ir(desdeEntrada ? pantallaInicial() : 'hoy');
    };
    // Las Novedades ya no salen solas al entrar (28 dic 2026): son un aviso en el inicio, que se quita al abrirlas.
    if (expActual() === 'moderna') go.novedades = () => { g(() => window.FB.setNovedadesRachaVista()); ir('novedades'); };
    // En la landing, «Mis pasos» y «Entrar» abren el inicio de sesión con Google.
    go.splash = () => {
      // Tocó antes de saber si ya hay sesión: apenas se sepa, abre Google (o entra solo, si la había).
      if (st.sesion === 'esperando' && st.screen === 'landing') {
        const t = Date.now();
        const mirar = setInterval(() => {
          if (st.sesion === 'esperando' && Date.now() - t < 4500) return;
          clearInterval(mirar);
          if (st.sesion === 'fuera') go.splash(); else if (st.sesion === 'esperando') CUENTA27.aviso(CUENTA27.FALLO);
        }, 100);
        return;
      }
      if (st.sesion === 'fuera') { if (typeof loginConGoogle === 'function') loginConGoogle(); return; }
      ir('splash');
    };
    go.profundizar = () => ir('profundizar', { pfDesde: STEP_IDS.indexOf(st.screen) >= 0 ? st.screen : (st.screen === 'profundizar' ? st.pfDesde : (st.screen === 'completo' ? 'completo' : 'hoy')) });
    go.video = () => ir('video', { vidDesde: st.screen });
    // La Constelación (31 dic 2026): «Donaciones» para todos; al confirmarse la donación, la misma pestaña es «Constelación».
    const cst = !isA && st.sesion === 'juan' ? window.STARS_CST : null;
    if (cst) { cst.conectar({ pintar: pintar, leer: (l, c) => abrirLector(l, c), config: () => ir('config'), nombre: () => (nombreVer.indexOf("@") > 0 ? nombreVer.split("@")[0] : nombreVer) }); g(() => cst.cuenta(window.FB && window.FB.uid && window.FB.uid())); }
    if (cst && st.screen !== 'donaciones') g(() => cst.salir());
    go.donaciones = () => { cst.inicio(); ir('donaciones'); };
    go.donRenovar = () => { cst.avisoTocar(); ir('donaciones'); };
    go.pin = abrirDiario;
    go.diario = abrirDiario;
    go.landing = () => CUENTA27.cerrar('#6CC0C4', () => cerrarSesion());

    const v = { landing: screen === 'landing', splash: screen === 'splash', elegir: screen === 'elegir', video: screen === 'video' };
    // Entrada 2027 (24 dic 2026): la bienvenida y la entrada son la misma pantalla. La de El Buen Camino queda hasta el 31 de diciembre.
    v.entrada = !isA && (v.landing || v.splash);
    v.landingA = isA && v.landing;
    v.splashA = isA && v.splash;
    v.inApp = !v.landing && !v.splash && !v.elegir && !v.video;
    const isList = LIST_IDS.indexOf(screen) >= 0;
    v.showBot = v.inApp; // 2 ene 2027 (Juan): la barra inferior nunca se oculta

    const sec = PROF_ALL.indexOf(screen) >= 0 ? 'profundo' : (screen === 'musica' ? 'musica' : 'diario');
    let mainId = screen;
    if (isList && screen === 'metodo' && !st.introLibro && !st.ol) mainId = 'metodoVacio';
    else if (isList) mainId = sec === 'diario' ? 'hoyMain' : (sec === 'musica' ? 'musicaMain' : (screen === 'versiculo' ? 'verRes' : (screen === 'tracker' ? 'trackerFull' : (screen === 'capitulo' ? 'libro' : (screen === 'metodo' ? 'intro' : 'estaciones')))));
    const pairMode = { verRes: 'versiculo', trackerFull: 'estudio', lector: st.desde === 'trackerFull' || st.desde === 'estudio' ? 'estudio' : 'capitulo', intro: 'metodo', libro: 'capitulo', estaciones: st.desde === 'trackerFull' ? 'estudio' : (st.lastMode === 'metodo' || st.lastMode === 'capitulo') ? st.lastMode : 'estudio' };
    const leftMode = screen === 'estudio' ? 'estudio' : (PP_IDS.indexOf(screen) >= 0 ? screen : (pairMode[screen] || 'estudio'));
    const L = { diario: sec === 'diario', profundo: sec === 'profundo', musica: sec === 'musica' };
    const lmo = {}; PP_IDS.forEach((k) => { lmo[k] = leftMode === k; });
    const m = { step: STEP_IDS.indexOf(mainId) >= 0, musicaMain: mainId === 'musicaMain', hoyMain: mainId === 'hoyMain' };
    ['silencio', 'texto', 'analisis', 'reflexion', 'siembra', 'completo', 'profundizar', 'frase', 'racha', 'guardados', 'novedades', 'rifa',
      'trackerFull', 'lector', 'intro', 'estaciones', 'pin', 'diario', 'config', 'verRes', 'libro', 'metodoVacio', 'bono'].forEach((k) => { m[k] = mainId === k; });
    const diaIds = ['hoy', 'completo', 'profundizar', 'frase', 'racha', 'guardados', 'novedades', 'rifa', 'pin', 'diario', 'config', 'bono'].concat(STEP_IDS);
    const nav = { diario: diaIds.indexOf(screen) >= 0 ? 'on' : '', profundo: PROF_ALL.indexOf(screen) >= 0 ? 'on' : '', musica: screen === 'musica' ? 'on' : '',
      don: screen === 'donaciones' ? 'on' : '', hayDon: Boolean(cst), donN: cst && cst.activa() ? 'Constelación' : 'Donaciones', cuatro: cst ? 'cuatro' : '' };
    v.don = Boolean(cst) && screen === 'donaciones';
    v.ws = !v.don;
    const tuyo = cst ? cst.color() : '';

    /* día */
    const d = datosDia();
    const key = getTodayKey();
    const hechos = [0, 1, 2, 3, 4].map((i) => g(() => isStepDone(i), false));
    let cur = hechos.indexOf(false);
    if (cur < 0) cur = 5;
    const done = hechos.filter(Boolean).length;
    const racha = g(() => calcularRacha(), 0);
    // Sin datos de la cuenta todavía, el saldo se muestra «…» (14 dic 2026).
    const estrellasListas = g(() => !window.FB || !window.FB.datosListos || window.FB.datosListos(), true);
    const estrellas = estrellasListas ? g(() => getRachaStars(), 0) : '…';
    const steps = S_NAMES.map((n, i) => ({
      cc: CC[i], min: S_MIN[i] + ' min', L: S_LET[i], n: n,
      nodeMeta: hechos[i] ? 'Hecho' : (i === cur ? 'Ahora · ' + S_MIN[i] + ' min' : S_MIN[i] + ' min'),
      cls: hechos[i] ? 'done' : (i === cur ? 'now' : (i > cur ? 'locked' : '')),
      go: abrirPaso(i)
    }));
    const nextGo = cur < 5 ? abrirPaso(cur) : go.completo;
    const nextLbl = cur < 5 ? 'Continuar con ' + S_NAMES[cur] : 'Ver el día completo';
    const sIdx = Math.max(0, STEP_IDS.indexOf(mainId));
    const diaN = (fechaDesdeKey(key).getDay() + 6) % 7;

    const semana = g(() => getWeekDates(), []);
    const hoyAct = getActualTodayKey();
    const weekA = semana.map((f, i) => {
      const k = dateToKey(f);
      // 26 dic 2026 (Juan): tocar un día de «Tu racha» cambia todo el Paso Diario a ese día; el calendario se abre con su propio renglón.
      const falta = k > hoyAct && !window.ADMIN_MODE;
      return { d: ['L', 'M', 'M', 'J', 'V', 'S', 'D'][i], n: String(f.getDate()), l: fechaLarga(k) + (k === hoyAct ? ', hoy' : '') + (k === key ? ', el que estás viendo' : ''),
        cls: (g(() => isDayComplete(k), false) ? 'done' : (k === hoyAct ? 'today' : '')) + (k === key && k !== hoyAct ? ' ve' : '') + (falta ? ' fut' : ''),
        ver: () => { if (falta) aviso('Ese día todavía no está disponible'); else abrirDia(k); } };
    });

    const notas = d.notasRaw.map((n) => ({ ref: n.referencia || '', en: n.texto_en || '', es: n.texto_es || '', nbla: n.texto_nbla || '', exp: n.explicacion || '' }));
    let sugRef = '';
    const notasA = notas.map((n) => { const q = quitarInvitacionEstudio(n.exp); if (q.sug) sugRef = q.sug; return Object.assign({}, n, { exp: q.exp }); });
    const sugCap = sugRef ? g(() => pasoDiarioCapituloDesdeReferencia(sugRef), null) : null;
    const sugOtro = sugCap && !(d.destino && d.destino.libro === sugCap.libro && d.destino.capitulo === sugCap.capitulo);
    const pfIdx = STEP_IDS.indexOf(st.pfDesde);
    const cal = calendario();
    const banco = Object.values(g(() => getBancoStars(), {}) || {}).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    const saved = banco.map((x, i) => {
      const f = fechaDesdeKey(x.fecha);
      return { n: String(f.getDate()), wd: DIAS[f.getDay()] + ' · ' + MESES[f.getMonth()], ref: String(x.versiculo || '').replace(/\s*\((NBLA|MSG)\)\s*$/i, ''), cc: CC[i % 5], t: x.titulo || '', pick: () => abrirDia(x.fecha) };
    });
    const guardado = g(() => estaEnBancoStars(key), false);

    const perfilVoz = g(() => (window.FB && window.FB.perfil && window.FB.perfil()) || {}, {}) || {};
    const nombreVoz = String(perfilVoz.apodo || perfilVoz.nombre || '').trim().split(/\s+/)[0] || '';
    // 22 dic 2026 (Juan, REGLAS_DE_VOZ_STARS.md): Texto se lee corrido y anuncia siempre la versión: «Lucas 1:35–37,
    // NBLA», el pasaje; el selector pasa solo a MSG; «Lucas 1:35–37, The Message», el pasaje, y para ahí. El título
    // grande no se lee. Si la persona tiene MSG puesto (una columna a la vez), ▶ arranca en The Message.
    const colVoz = (v) => Array.from(document.querySelectorAll('.textostep .col-' + v + ' p.vv')).filter((e) => !e.closest('[aria-hidden="true"]'));
    const partesCol = (v) => {
      const els = colVoz(v);
      if (!els.length) return [];
      const antes = () => { const e = colVoz(v)[0]; if (e && !e.getClientRects().length && st.ver !== v) { st.ver = v; st.verSola = v === 'msg'; pintar(); } };
      const rotulo = () => document.querySelector('.textostep .col-' + v + ' > .label');
      const anuncio = { t: d.ref + ', ' + (v === 'msg' ? 'The Message' : 'NBLA') + '.', el: rotulo, antes: antes, ver: v };
      return [anuncio].concat(els.map((e, k) => ({ t: textoVoz(e), el: () => colVoz(v)[k] || null, antes: antes, ver: v })));
    };
    const hablarTexto = hablar('texto', () => [enlace('texto')].concat(partesCol('nbla'), partesCol('msg')));
    // 29 dic 2026 (Juan, cambia lo del 22): Silencio lleva ▶. Saluda, lee la oración, invita a aquietarse y ahí arranca la música.
    const hablarSil = hablar('silencio', () => [holaVoz(nombreVoz), enlace('apertura')].concat(partesDom('.silencio .prayer'), [enlace('silencio')]));
    const hablarAna = hablar('analisis', () => [enlace('analisis')].concat(partesDom('.analisisstep .pull blockquote, .analisisstep .read > p')));
    // 10 dic 2026: lector también en Reflexión (la pregunta) y Sembrar (los pasos de la práctica).
    const hablarRef = hablar('reflexion', () => [enlace('reflexion')].concat(partesDom('.reflexionstep .bigq')));
    const hablarSem = hablar('siembra', () => [enlace('siembra')].concat(partesDom('.siembrastep .sem-steps .ptext, .siembrastep .sem-nota')));
    const LEER = { silencio: [hablarSil, 'Escuchar la oración'], texto: [hablarTexto, 'Escuchar el pasaje'], analisis: [hablarAna, 'Escuchar el análisis'], reflexion: [hablarRef, 'Escuchar la reflexión'], siembra: [hablarSem, 'Escuchar la práctica de hoy'] };
    const esLeer = Boolean(LEER[mainId]);
    const hablando = st.speak === mainId;

    const restante = timerRestante();
    const timerActivo = st.timer.key === key && st.timer.start && restante > 0;

    /* Paso Profundo */
    const bloquesRaw = librosOrdenados();
    const bL = partirBusca(st.qL);
    const autoL = libroUnico(bloquesRaw.flatMap((b) => b.libros.map((l) => l.n)), bL.t);
    const openB = st.ob;
    const abreL = (l) => st.ol === l.n || autoL === l.n;
    const bloques = bloquesRaw.map((b, i) => ({
      num: String(b.num), name: b.name, desc: b.desc, count: b.libros.length + (b.libros.length === 1 ? ' libro' : ' libros'),
      open: bL.t ? true : openB === b.num, cls: (bL.t || openB === b.num ? 'open' : '') + (i === bloquesRaw.length - 1 ? ' last' : ''), cc: CC[i % 5],
      pick: set({ ob: openB === b.num ? 0 : b.num }),
      books: b.libros.filter((l) => !bL.t || coincide(l.n, bL.t)).map((l) => ({ n: l.n, c: l.c, open: abreL(l), oc: abreL(l) ? 'on' : '', pick: set({ ol: st.ol === l.n ? '' : l.n, introLibro: '', ib: -1 }), caps: abreL(l) ? capsDe(l.n, l.c, 'metodo').filter((c) => !bL.cap || c.n === String(bL.cap)) : [] }))
    })).filter((b) => b.books.length).map((b) => (bL.t ? Object.assign(b, { count: b.books.length + (b.books.length === 1 ? ' libro' : ' libros') }) : b));
    const totalLeidos = leidos();
    const pctN = totalLeidos / 1189 * 100;
    // Menos del 10 % se muestra con un decimal: con «0%» parecía que no había marcado nada (23 dic 2026).
    const pct = pctN > 0 && pctN < 10 ? Math.max(0.1, pctN).toFixed(1).replace('.', ',') : Math.round(pctN);
    const avs = sec === 'profundo' ? avancesGuardados() : [];
    const elegidos = avs.flatMap((l) => l.caps.map((c) => c.k)).filter((k) => st.sel[k]);
    const cuantos = (n) => n === 1 ? '1 capítulo' : n + ' capítulos';
    const porc = (x) => (x > 0 && x < 10 ? Math.max(0.1, x).toFixed(1).replace('.', ',').replace(',0', '') : Math.round(x)) + '%';
    const rec = {
      pct: porc(pctN),
      hay: avs.length > 0, btn: avs.length > 0 && !st.borrando, edit: Boolean(st.borrando), n: totalLeidos.toLocaleString('de-DE'),
      t: totalLeidos === 1 ? 'capítulo estudiado' : 'capítulos estudiados', w: 'width: ' + Math.max(totalLeidos ? 1 : 0, pctN) + '%',
      nota: st.borrando ? 'Toca los capítulos que quieras borrar.' : (avs.length ? 'Toca una etapa para ver tus capítulos.' : 'Cuando termines un estudio, tu avance aparece aquí.'),
      borrar: () => { Object.assign(st, { borrando: true, sel: {}, selOk: false }); pintar(); }, salir: () => { Object.assign(st, { borrando: false, sel: {}, selOk: false }); pintar(); },
      listo: st.borrando && elegidos.length > 0 && !st.selOk, listoL: 'Borrar ' + cuantos(elegidos.length), conf: st.borrando && elegidos.length > 0 && st.selOk,
      q: '¿Borrar tu avance de ' + cuantos(elegidos.length) + '? Tu racha y tus estrellas no cambian.', pedir: () => { st.selOk = true; pintar(); }, no: () => { st.selOk = false; pintar(); }, si: () => borrar(elegidos),
      etapas: bloquesRaw.map((b, i) => {
        const total = b.libros.reduce((a, l) => a + l.c, 0);
        const conAv = b.libros.map((l) => avs.find((x) => x.n === l.n)).filter(Boolean);
        const hechosB = conAv.reduce((a, l) => a + l.caps.filter((c) => c.leido).length, 0);
        const abierta = st.borrando ? conAv.length > 0 : st.tb === b.num;
        return {
          num: String(b.num), n: b.name, cc: CC[i % 5], prog: hechosB + ' de ' + total, pct: porc(total ? hechosB / total * 100 : 0), w: 'width: ' + (hechosB ? Math.max(2, hechosB / total * 100) : 0) + '%',
          cls: (abierta ? 'on ' : '') + (st.borrando && !conAv.length ? 'no' : ''), exp: abierta ? 'true' : 'false', pick: () => { if (st.borrando) return; st.tb = abierta ? 0 : b.num; pintar(); },
          open: abierta, nada: !conAv.length,
          libros: abierta ? conAv.map((l) => ({
            n: l.n, prog: l.caps.filter((c) => c.leido).length + ' de ' + totalCaps(l.n),
            caps: l.caps.map((c) => ({
              n: String(c.n), m: c.leido ? 'Listo' : c.av + ' de 10', cls: (c.leido ? 'fin ' : '') + (st.sel[c.k] ? 'sel' : ''), on: st.sel[c.k] ? 'true' : 'false',
              aria: l.n + ' ' + c.n + ', ' + (c.leido ? 'terminado' : 'vas en la estación ' + (c.av + 1) + ' de 10'),
              pick: () => { if (st.borrando) { if (st.sel[c.k]) delete st.sel[c.k]; else st.sel[c.k] = 1; st.selOk = false; pintar(); } else abrirCapitulo(l.n, c.n); }
            }))
          })) : []
        };
      })
    };

    /* Modelo 2026 · Capítulos estudiados: la Biblia en miniatura (66 libros, cada uno se llena
       según lo estudiado) y el capítulo de la semana con su avance. */
    let mapa = { at: [], nt: [], libros: 0, completos: 0 };
    if (isA && sec === 'profundo' && typeof BIBLIA_CANON_GRUPOS !== 'undefined') {
      const todos = [];
      BIBLIA_CANON_GRUPOS.forEach((gr) => gr.libros.forEach((l) => todos.push(l)));
      const barras = todos.map((l) => {
        const h = g(() => _capsLeidosLibro(l.n, l.caps), 0) || 0;
        const p = l.caps ? h / l.caps : 0;
        return { cls: h ? (p >= 1 ? 'full' : 'some') : '', fill: 'height: ' + (h ? Math.max(14, Math.round(p * 100)) : 0) + '%', n: l.n, h: h };
      });
      mapa = { at: barras.slice(0, 39), nt: barras.slice(39), libros: barras.filter((b) => b.h).length, completos: barras.filter((b) => b.cls === 'full').length };
    }
    let capSemMeta = 'Estudio profundo · 10 estaciones';
    if (d.destino) {
      const kS = claveCap(d.destino.libro, d.destino.capitulo);
      const avS = g(() => getEstudioMaxSec(kS), 0) || 0;
      if (g(() => isCapLeido(d.destino.libro, d.destino.capitulo), false)) capSemMeta = 'Ya lo estudiaste · vuelve cuando quieras';
      else if (avS > 0) capSemMeta = 'Vas en la estación ' + Math.min(avS + 1, 10) + ' de 10';
      else capSemMeta = 'El estudio que acompaña tu Paso Diario';
    }
    /* Modelo 2026 · Frase para hoy: cambia de estilo cada día con el color del tema. */
    const fv = estiloFrase(tema, key);

    /* Música */
    const plAll = PLAYLISTS.map((l, i) => ({
      sz: l.n === 'Spirit' ? 'tall' : '', no: '0' + (i + 1), mom: PL_MOM[l.n], n: l.n, d: l.d, k: PL_KEY[l.n], cc: PL_CC[l.n],
      cls: st.pl === l.n ? 'on' : '', spirit: l.n === silLista(),
      pick: () => { if (st.pl === l.n) tocar(l.n); else { st.pl = l.n; if (st.sonando) st.sonando = l.n; pintar(); } },
      open: () => abrir(l.url),
      sonando: st.sonando === l.n, quieto: st.sonando !== l.n,
      play: () => tocar(l.n), playTxt: st.sonando === l.n ? 'Pausar' : 'Escuchar', estado: st.sonando === l.n ? 'Sonando' : 'Lista'
    }));
    const silN = silLista();
    const silOn = st.sonando === silN && mainId === 'silencio';
    const plSel = plAll.filter((l) => l.n === st.pl)[0] || plAll[1];

    // Nombre de quien inició sesión (9 dic 2026). Sin nombre en la cuenta, el saludo va sin nombre.
    const perfil = g(() => (window.FB && window.FB.perfil && window.FB.perfil()) || {}, {}) || {};
    // Solo el primer nombre, tal como viene (decisión de Juan, 14 dic): el escrito en
    // Configuración o, si no hay, el de la cuenta de Google. La app nunca arma apodos.
    const primerNombre = (t) => String(t || '').trim().split(/\s+/)[0] || '';
    const nombre = primerNombre(perfil.apodo) || primerNombre(perfil.nombre);
    const nombreVer = nombre || perfil.email || '';
    const hora = new Date().getHours();

    const pp = datosProfundo(screen, d);

    /* Escuchar en Profundizar, estudio de 10 estaciones, lectura por capítulo y por versículo.
       La clave incluye lo que se está viendo: al cambiar de estación, capítulo o versión, la voz se detiene. */
    // En «Joyas del texto» el título trae la palabra en inglés: para la voz basta la referencia.
    const refVoz = (r) => String(r || '').split(' · ')[0].replace(/^\(|\)$/g, '').replace(/^vv\.\s*/i, 'Versículos ').replace(/^v\.\s*/i, 'Versículo ').replace(/\s*[–-]\s*/g, ' al ');
    const unir = (arr) => arr.map((x) => String(x || '').replace(/[«»“”]/g, '').trim()).filter(Boolean).map((x) => (/[.!?:;]$/.test(x) ? x : x + '.')).join(' ');
    let oirClave = '';
    let oirTexto = () => '';
    let oirQue = 'el estudio';
    if (mainId === 'completo') {
      // 29 dic 2026 (Juan, cambia lo del 22): Día sembrado cierra con la oración y una despedida.
      oirClave = 'completo';
      oirQue = 'la oración de cierre';
      oirTexto = () => [enlace('cierre')].concat(partesDom('.dca-cierre .quote, .dcb-cierre > p'), [enlace('despedida')]);
    } else if (mainId === 'profundizar') {
      oirClave = 'pf|' + key;
      oirQue = 'Profundizar';
      oirTexto = () => {
        // 22 dic 2026 (Juan): la cita; «En pocas palabras» con todos sus párrafos; «Palabra por palabra»; y cada
        // tarjeta igual: «Versículo N», la frase grande y la explicación. Para al final.
        const ps = [enlace('pfInicio')].concat(partesDom('.pf-top .oirrow .h1, .pf-top .oirrow .mx-big'), [enlace('pfBreve')], partesDom('.pf-breve .pf-lead p, .pf-breve .pf-p, .pf-lead-b, .mx-pf-rest p'));
        if (notasA.length) ps.push({ t: enlace('pfPalabra').t, enlace: true, antes: () => { if ((st.pfNKey === key ? st.pfN || 0 : 0) !== 0) { st.pfN = 0; st.pfNKey = key; pintar(); } }, el: () => visiblesVoz('.pf-notas .vr2-nh .label, .pf-notas .vr2-nh .mx-h2')[0] || null });
        notasA.forEach((n, k) => {
          const irA = () => { if ((st.pfNKey === key ? st.pfN || 0 : 0) !== k) { st.pfN = k; st.pfNKey = key; pintar(); } };
          const ref = String(n.ref || '').replace(/^\(|\)$/g, '');
          if (k) ps.push({ t: enlace(k === notasA.length - 1 ? 'pfUltima' : 'pfSigue', k).t, enlace: true, antes: irA });
          ps.push({ t: unir([].concat([/^\d/.test(ref) ? 'Versículo ' + ref : refVoz(ref), n.es || n.nbla])), antes: irA, el: () => visiblesVoz('.pf-notas .vr2-ne')[0] || null });
          ps.push({ t: unir([n.exp]), antes: irA, el: () => visiblesVoz('.pf-notas .vr2-nx, .pf-notas .mx-p')[0] || null });
        });
        ps.push(enlace('pfCierre'));
        return ps;
      };
    } else if (mainId === 'lector' && pp.lect.t) {
      oirClave = 'lect|' + pp.lect.t + '|' + st.ver;
      oirQue = 'el capítulo';
      oirTexto = () => partesDom('.lect-top .h1, .lect-top .mx-big, .read.lect-v > p, .lx > p');
    } else if (mainId === 'estaciones' && pp.cap.titulo) {
      // 1 ene 2027 (Juan): el capítulo completo, de corrido, con conexiones. Leerlo y escucharlo es de todos.
      oirClave = 'est|' + pp.cap.titulo;
      oirQue = 'el capítulo completo';
      oirTexto = () => guionCapitulo(pp.ref, pp.secs, pp.textos, unir, refVoz);
    } else if (mainId === 'verRes' && pp.vr.listo) {
      // Lee lo que está en pantalla y en el mismo orden (8 dic 2026): la versión elegida, la frase,
      // la explicación, todas las «Frases para mirar de cerca» y «Para llevar».
      // Nunca en inglés: con la pestaña «Inglés» se lee The Message en español.
      const vozV = st.verV === 'nbla' ? 'nbla' : 'msg';
      const vozT = st.verPartes ? versosTexto(vozV === 'nbla' ? st.verPartes.nbla : st.verPartes.es) : [];
      oirClave = 'ver|' + pp.vr.ref + '|' + vozV;
      oirQue = 'la explicación';
      // Cada parte lleva el elemento que se resalta mientras se lee (el modelo visible, A o B).
      const vis = (sel, k) => Array.from(document.querySelectorAll('#rd-root ' + sel)).filter((x) => x.getClientRects().length)[k || 0] || null;
      oirTexto = () => {
        const ps = [{ t: unir([pp.vr.ref, pp.vr.linea]) },
          { t: unir([vozV === 'nbla' ? 'NBLA' : 'The Message'].concat(vozT.flatMap((x) => [x.n ? refVoz('v. ' + x.n) : '', x.t]))), el: () => vis('.vr2-vt') }];
        if (pp.vr.frase) ps.push({ t: unir([pp.vr.frase]), el: () => vis('.vr2-lead, .vr2-fb') });
        pp.vr.exp.forEach((x, k) => ps.push({ t: unir(k ? [x.t] : ['Explicación', x.t]), el: () => vis('.vra-exp .read > p, .vrb-exp > p', k) }));
        (pp.vr.notasA || []).forEach((n, k) => {
          const irA = () => { if ((st.verN || 0) !== k) { st.verN = k; pintar(); } };
          ps.push({ t: unir((k ? [] : ['Frases para mirar de cerca']).concat([refVoz(/^\d/.test(n.ref || '') ? 'v. ' + n.ref : n.ref), n.es || n.nbla || n.en])), antes: irA, el: () => vis('.vr2-nota .vr2-ne, .vr2-nb .vr2-ne') });
          ps.push({ t: unir([n.exp]), antes: irA, el: () => vis('.vr2-nota .vr2-nx, .vr2-nb .mx-p') });
        });
        if (pp.vr.llevar) ps.push({ t: unir(['Para llevar', pp.vr.llevar]), el: () => vis('.grp.frase .grp-p, .vr2-lb .vr2-ne') });
        return ps;
      };
    }
    const claveActual = oirClave || (esLeer ? mainId : '');
    if (st.speak && st.speak !== claveActual) callarVoz();
    const oyendo = Boolean(oirClave) && st.speak === oirClave;
    const oirGo0 = hablar(oirClave, oirTexto);
    const esCap = oirClave.indexOf('est|') === 0;
    // La voz del capítulo es de todos (Juan, 2 ene 2027): ya no se limita a quien dona.
    const oirGo = !esCap ? oirGo0 : Object.assign((desde) => {
      // ▶ empieza en la parte que la persona tiene abierta.
      if (typeof desde !== 'number' && !oyendo && (st.station || 0) > 0) { const x = oirTexto().findIndex((p) => p.s === st.station); if (x > 0) { oirGo0(x); return; } }
      oirGo0(desde);
    }, { clave: oirClave, txt: oirTexto });
    // Si la persona pasa a otra parte mientras suena, la voz la sigue.
    if (esCap && lec && lec.on && lec.clave === oirClave && lec.cola[lec.i] && lec.cola[lec.i].pt.s !== st.station) { const yo = lec, a = st.station; setTimeout(() => { if (lec !== yo || st.station !== a) return; const x = yo.cola.findIndex((c) => c.pt.s === a); if (x >= 0 && yo.cola[yo.i].pt.s !== a) lecIr(x); }, 0); }
    const lecOkPaso = esLeer && vozCompleta(LEER[mainId][0], key);
    const lecOkOir = Boolean(oirClave) && vozCompleta(oirGo, key);
    lecFn = esLeer ? LEER[mainId][0] : (mainId === 'profundizar' || mainId === 'completo' ? oirGo : null);
    if (lecFn) lecFn.paso = mainId;
    lecDisp = lecOkPaso ? LEER[mainId][0] : (lecOkOir ? oirGo : null);
    const oir = {
      hay: lecOkOir, go: oirGo, on: oyendo ? 'on' : '',
      ico: oyendo ? '❚❚' : '▶', aria: oyendo ? 'Detener la lectura' : 'Escuchar ' + oirQue
    };

    return Object.assign({
      /* marco */
      frameCls: 'frame ' + (isA ? 'a ' : 'b ') + dev + (v.don ? cst.marco() : '') + (tuyo ? ' tuyo' : ''), frameTuyo: tuyo ? '--tuyo:' + tuyo : '', donMonta: (el) => cst.montar(el), donAviso: Boolean(cst) && cst.aviso(), bono: bonoDe(st.sesion === 'juan' ? nombreVer : '', go), theme: theme, tema: isA ? tema : '',
      v: v, L: L, lmo: lmo, m: m, go: go, nav: nav,
      ppEntry: leftMode === 'estudio', ppMode: leftMode !== 'estudio',
      wsCls: isList ? 'show-left' : 'show-main',
      wsTitle: mainId === 'hoyMain' ? 'Hoy' : (mainId === 'musicaMain' ? 'Música' : (m.step ? S_NAMES[sIdx] : '')),
      star: star, starDone: isA ? logoA : star, starSplash: isA ? logoA : star, logoA: logoA, railStar: PAPEL,  // el riel siempre es oscuro (21-12: el logo se perdía de día)
      inicial: (nombreVer.charAt(0) || '·').toUpperCase(), nombre: nombreVer,
      hola: nombre ? 'Hola, ' + nombre + '.' : 'Hola.',
      novAviso: expActual() === 'moderna' && !g(() => novedadesRachaYaVistas(), true),
      saludo: saludoDelDia(g(() => getActualTodayKey(), key), nombre, hora),
      apodoVer: String(perfil.apodo || '').trim() || (String(perfil.nombre || '').trim().split(/\s+/)[0] || 'Tu nombre'),
      apodoGuardar: guardarApodo,

      /* día */
      d: d, fechaLarga: fechaLarga(key), racha: racha, rachaDias: racha === 1 ? 'día' : 'días',
      estrellas: estrellas, estrellasTxt: estrellas + (estrellas === 1 ? ' disponible para restaurar' : ' disponibles para restaurar'),
      steps: steps, stepsDone: steps.map((x) => ({ L: x.L, n: x.n, go: x.go })),
      segs: [0, 1, 2, 3, 4].map((i) => ({ cls: hechos[i] ? 'done' : (i === cur ? 'now' : '') })),
      stories: [0, 1, 2, 3, 4].map((i) => (i <= Math.min(sIdx, 4) ? 'on' : '')),
      markCls: 'mark d' + done, pathCls: 'p' + Math.min(cur, 5),
      nextGo: nextGo, nextLbl: nextLbl, nextTxt: cur < 5 ? nextLbl + ' · ' + S_MIN[cur] + ' min' : nextLbl,
      progTxt: (done * 20) + '% completo · ' + done + ' de 5 pasos',
      weekA: weekA,
      // 21 dic 2026 (Juan): aviso para iPhone (el ícono nuevo solo aparece si se borra y se instala de nuevo).
      // Solo en iPhone/iPad, en A Todo Color; al tocarlo se cierra para siempre en ese aparato.
      avisoIphone: AVISO_IPHONE && expActual() === 'moderna' && /iPhone|iPad|iPod/.test(navigator.userAgent || '') && !pref('stars_aviso_iphone', ''),
      cerrarAvisoIphone: () => { setPref('stars_aviso_iphone', '1'); pintar(); },
      casa: casaCard(),
      abrirBlog: () => { if (expActual() === 'moderna') { window.open(casaCard().url, '_blank', 'noopener'); return; } if (typeof abrirBlog === 'function') abrirBlog(); },
      capSemana: d.destino ? (d.destino.libro === 'Salmos' ? 'Salmo' : d.destino.libro) + ' ' + d.destino.capitulo : 'el capítulo',
      openFil: () => { if (d.destino) abrirCapitulo(d.destino.libro, d.destino.capitulo); else aviso('No se pudo identificar el capítulo de hoy'); },
      stepCls: 's' + (sIdx + 1), stepL: S_LET[sIdx], stepNum: String(sIdx + 1), stepName: S_NAMES[sIdx],
      stepSub: ['Preparar el corazón', 'Lectura del pasaje', 'Profundidad del texto', 'Pregunta personal', 'Práctica del día'][sIdx],
      stepMin: ['5 min · Oración breve', '3 min · Lectura bíblica', '3 min · Desarrollo del texto', '2 min · Pregunta personal', '2 min · Práctica concreta'][sIdx],
      stepBtn: ['He completado el silencio', 'Leí el pasaje', 'He leído el análisis', 'Listo', 'Completar el día'][sIdx],
      stepNext: completarPaso(sIdx),
      stepAnt: { hay: sIdx > 0, n: S_NAMES[Math.max(0, sIdx - 1)], go: () => { if (sIdx === 3 || sIdx === 4) guardarTextoDiario(sIdx); ir(STEP_IDS[Math.max(0, sIdx - 1)]); } },
      stepMeta: ['Sigue: Texto', 'Sigue: Análisis', 'Sigue: Reflexión', 'Sigue: Sembrar', 'Último paso del día'][sIdx],
      hayLeer: lecOkPaso, leerPaso: esLeer ? LEER[mainId][0] : hablarTexto,
      leerPasoOn: hablando ? 'on' : '', leerPasoSt: 'st-' + mainId, leerPasoIco: hablando ? '❚❚' : '▶',
      leerPasoLbl: hablando ? 'Detener la lectura' : (esLeer ? LEER[mainId][1] : 'Escuchar el pasaje'),
      ver: { msg: st.ver === 'msg' ? 'on' : '', nbla: st.ver === 'nbla' ? 'on' : '' },
      setVer: { msg: set({ ver: 'msg' }), nbla: set({ ver: 'nbla' }) },
      parCls: st.ver === 'msg' ? 'show-msg' : 'show-nbla',
      verName: st.ver === 'msg' ? 'MSG · The Message' : 'NBLA · Versión de referencia',
      timer: iniciarTimer, timerCls: timerActivo ? 'run' : '',
      timerTxt: Math.floor(restante / 60) + ':' + String(restante % 60).padStart(2, '0'),
      timerSub: (hechos[0] || st.timer.done) ? 'Silencio completo' : (timerActivo ? 'Respira y ora' : 'Toca para iniciar'),
      notas: notas, nota5: notas.length ? notas[notas.length - 1].exp : '',
      fraseC: CC[diaN % 5], fraseK: (frasePant = d, diaN + '|' + key), profC: CC[(diaN + 2) % 5],
      fraseIG: () => tocarFrase('imagen', key, () => (isA ? descargarFraseA('9:16', fv, d, logoA) : descargarFraseA('9:16', fraseDelDia(diaN, d), d, PAPEL))),
      fraseFeed: () => tocarFrase('feed', key, () => (isA ? descargarFraseA('3:4', fv, d, logoA) : descargarFraseA('3:4', estiloFrase2027(diaN % 5), d, PAPEL))),
      fraseHisT: listaFrase('imagen', key) ? 'Guardar' : 'Historia', fraseFeedT: listaFrase('feed', key) ? 'Guardar' : 'Feed', fraseVidC: st.video ? st.video.txt : (listaFrase('video', key) ? 'Guardar' : 'Video'),
      fraseVideo: () => tocarFrase('video', key, () => (isA ? videoFraseA(fv, d, logoA) : videoFraseA(fraseDelDia(diaN, d), d, PAPEL))),
      fraseImgTxt: listaFrase('imagen', key) ? 'Guardar imagen' : 'Descargar imagen', fraseIgTxt: listaFrase('imagen', key) ? 'Guardar imagen' : 'Descargar para Instagram',
      fraseIgB: listaFrase('imagen', key) ? 'Guardar imagen' : 'Para Instagram', fraseImgSub: listaFrase('imagen', key) ? 'Lista: toca para guardarla' : 'Historia 9:16',
      fraseVidT: listaFrase('video', key) ? 'Guardar video' : 'Descargar video', fraseVidB: listaFrase('video', key) ? 'Guardar video' : 'Video',
      fraseVidOn: st.video ? 'on' : '', fraseVidSub: st.video ? 'Preparando… ' + st.video.txt : (listaFrase('video', key) ? 'Listo: toca para guardarlo' : 'En movimiento'),
      fraseVideoTxt: st.video ? 'Preparando el video… ' + st.video.txt : (listaFrase('video', key) ? 'Guardar video' : 'Descargar video'), fraseVideoCls: st.video ? 'btn ghost block vid on' : 'btn ghost block vid', fraseVideoDca: st.video ? 'dca-btn vid on' : 'dca-btn vid',
      fraseSt: fv.css, fraseCls: 'story fv-' + fv.id, fraseQ: '«' + limpiarFrase(d.frase) + '»', fraseNota: fv.nota,
      semPasos: d.sembrarPasos, semNota: d.sembrarNota, semHayNota: d.sembrarNota.length > 0, semVarios: d.sembrarPasos.length > 1 ? 'varios' : 'uno',
      brv: partirBreve(d.breve),
      notasA: notasA,
      pfNota: carruselNotas(notasA, st.pfNKey === key ? st.pfN : 0, (k) => { st.pfN = k; st.pfNKey = key; pintar(); }),
      oir: oir,
      canc: { hay: st.canciones.length > 0, abierta: st.canciones.length > 0 && st.cancAbierta, cls: st.cancAbierta ? 'on' : '', txt: st.cancAbierta ? 'Cerrar la lista de canciones' : 'Elegir canción',
        prev: () => controlMusica('prev'), next: () => controlMusica('next'), pp: () => controlMusica('pp'), pausa: st.ytPausa, suena: !st.ytPausa, ppTxt: st.ytPausa ? 'Reanudar' : 'Pausar',
        tA: minSeg(st.ytT), tT: minSeg(st.ytD), w: 'width: ' + (st.ytD ? Math.min(100, st.ytT / st.ytD * 100) : 0).toFixed(1) + '%', seek: (e) => controlMusica('seek', e),
        shuf: () => controlMusica('shuf'), loop: () => controlMusica('loop'), shufCls: st.ytShuf ? 'on' : '', loopCls: st.ytLoop ? 'on' : '', toggle: () => { st.cancAbierta = !st.cancAbierta; pintar(); }, items: st.canciones.map((c, i) => ({ t: c.t || 'Cargando…', img: c.img, cls: i === st.cancionIdx ? 'on' : '', go: () => elegirCancion(i) })) },
      musSil: { n: silN, on: silOn,
        listas: PLAYLISTS.map((l) => ({ n: l.n, cls: 'c-sl' + (l.n === silN ? ' on' : ''), sel: l.n === silN ? 'true' : 'false', go: () => { setPref('stars_sil_lista', l.n); if (st.sonando) st.sonando = l.n; pintar(); } })), cls: silOn ? 'on' : '', ico: silOn ? '❚❚' : '▶', toggle: () => { setPref('stars_sil_mus', silOn ? '0' : '1'); tocar(silN); } },
      pfSug: { hay: Boolean(sugOtro), t: sugCap ? sugCap.libro + ' ' + sugCap.capitulo : '', go: () => { if (sugCap) abrirCapitulo(sugCap.libro, sugCap.capitulo); } },
      pfVolver: st.pfDesde === 'completo' ? { t: 'Volver al cierre del día', d: 'Al cierre del día', go: go.completo } : { t: pfIdx >= 0 ? 'Volver a ' + S_NAMES[pfIdx] : 'Volver al Paso Diario', d: pfIdx >= 0 ? 'A ' + S_NAMES[pfIdx] : 'Al Paso Diario', go: pfIdx >= 0 ? () => ir(STEP_IDS[pfIdx]) : go.hoy },
      mapa: mapa, mapaTxt: mapa.libros + (mapa.libros === 1 ? ' libro empezado' : ' libros empezados') + (mapa.completos ? ' · ' + mapa.completos + (mapa.completos === 1 ? ' completo' : ' completos') : ''),
      capSemMeta: capSemMeta,
      guardarDia: () => { g(() => toggleBancoDiaActivo()); pintar(); },
      guardarTxt: guardado ? 'Día guardado' : 'Guardar este día', guardOn: guardado ? 'on' : '', guardIco: guardado ? '✓' : '',
      dow: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], cal: cal.filas, calMes: cal.nombre, calPrev: moverMes(-1), calNext: moverMes(1),
      saved: saved, guardTitulo: 'Todos tus días', guardN: saved.length + (saved.length === 1 ? ' día' : ' días'),
      guardNota: saved.length ? '' : 'Aún no tienes días guardados. Guarda uno desde Día completo.',

      /* Paso Profundo */
      bloques: bloques, bloquesB: bloques, rec: rec, atrasL: DESDE[desde], qL: st.qL, sinLibro: bL.t && !bloques.length ? 'No hay ningún libro con «' + st.qL.trim() + '».' : '',
      leidos: totalLeidos.toLocaleString('es-CO'), pendientes: (1189 - totalLeidos).toLocaleString('es-CO'), pct: pct + '%', pctW: 'width: ' + Math.max(pct, 1) + '%',

      /* Música */
      plTracks: plAll, plSel: plSel, plF: plAll[1],

      /* Ajustes */
      cfgTitle: isA ? 'Configuración' : 'Ajustes',
      expOn: { clasica: isA0 ? 'on' : '', moderna: isA0 ? '' : 'on' },
      setExp: { clasica: () => cambiarExp('clasica'), moderna: () => cambiarExp('moderna') },
      optAc: isA0 ? 'on' : '', optBc: isA0 ? '' : 'on', elGo: 'Continuar con ' + (isA0 ? 'El Buen Camino' : 'Una Vida a Todo Color'),
      temaOn: { lhscol: tema === 'lhscol' ? 'on' : '', oxigeno: tema === 'oxigeno' ? 'on' : '', mesa: tema === 'mesa' ? 'on' : '', sala: tema === 'sala' ? 'on' : '' },
      setTema: { lhscol: () => cambiarTema('lhscol'), oxigeno: () => cambiarTema('oxigeno'), mesa: () => cambiarTema('mesa'), sala: () => cambiarTema('sala') },
      toggleLuz: () => { st.luz = st.luz === 'noche' ? 'dia' : 'noche'; setPref('stars_modo', st.luz); pintar(); },
      diaOn: luz === 'dia' ? 'on' : '', luzN: luz === 'dia' ? '' : 'on',
      luzTxt: luz === 'dia' ? 'Activado · toca para volver a noche' : 'Desactivado · toca para cambiar',
      soporte: () => abrir(SOPORTE), lhscol: () => abrir(LHSCOL),
      adminBar: () => { if (window.STARS_ADMIN_ABRIR) window.STARS_ADMIN_ABRIR(); },
      esAdmin: Boolean(window.ADMIN_MODE),
      hayElegir: modelosVisibles().length > 1,
      lmode: { diario: st.lmode === 'profundo' ? '' : 'on', profundo: st.lmode === 'profundo' ? 'on' : '' },
      setLmode: { diario: set({ lmode: 'diario' }), profundo: set({ lmode: 'profundo' }) },
      lsteps: (st.lmode === 'profundo' ? LANDING_PROFUNDO : LANDING_DIARIO).map((x, i) => ({ L: x[0], n: x[1], min: x[2], d: x[3], cc: CC[i] })),
      verMetodo: () => { const el = Array.from(document.querySelectorAll('#rd-root .ld-seg')).filter((x) => x.offsetParent)[0]; if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
      splMeta: fechaLarga(key),
      salirVideo: salirVideo, vidBtn: st.vidDesde === 'config' ? 'Volver' : 'Empezar',
      vidSrc: st.vidFun ? VID_FUN_DIR + st.vidFun + '.mp4' : 'rediseno/video/stars-2027.mp4?v=1',
      vidPoster: st.vidFun ? VID_FUN_DIR + st.vidFun + '.jpg' : 'rediseno/video/stars-2027.jpg?v=1',
      videosFun: expActual() === 'moderna' && st.screen === 'config' ? (buscarVideosFun(), VIDEOS_FUNCIONES).filter((v) => vidFunHay[v.f]).map((v) => ({ n: v.n, ver: () => { st.vidFun = v.f; ir('video', { vidDesde: 'config' }); } })) : [],
      ldTag: isA0 ? 'Disfruta el Buen Camino.' : 'Mayor que mi realidad… es Su Verdad',
      ldStar: isA0 ? logoA : star,
      entCls: (v.splash ? 'espera' : 'lista') + (letraLista ? ' letra' : '') + (st.abre ? ' abre' + (st.abre === 2 ? ' larga' : '') : ''),
      cieloEnt: pintarCielo,
      splQ: isA0 ? '«Disfruta el Buen Camino.»' : 'Mayor que mi\u00a0realidad… es\u00a0Su\u00a0Verdad',
      anio: String(key).slice(0, 4), pieLink: () => abrir('https://lhscolweb.netlify.app/'), pieIG: () => abrir('https://instagram.com/lhscol'), pieStaff: () => abrir('https://lhscolweb.netlify.app/staff'),
      pinDots: [0, 1, 2, 3].map((i) => (i < pin.buf.length ? 'on' : '')),
      pinMsg: pin.modo === 'crear' ? 'Crea un PIN de 4 dígitos para tu diario.' : (pin.modo === 'confirmar' ? 'Escríbelo otra vez para confirmarlo.' : 'Solo tú puedes verlo. Ingresa tu PIN.'),
      keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => ({ k: k, cls: k === '' ? 'blank' : '', pick: () => tecla(k) })),
      keysB: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'Borrar'].map((k) => ({ k: k, cls: k.length > 1 ? 'fx' : (k === '' ? 'blank' : ''), pick: () => tecla(k) })),
      pinOlvido: olvidePin,
      cerrarDiario: () => { pin.abierto = false; abrirDiario(); },
      entries: entradasDiario(),
      drTabs: [['todo', 'Todo'], ['diario', 'Paso Diario'], ['profundo', 'Paso Profundo']].map((t) => ({ l: t[1], cls: pin.tab === t[0] ? 'on' : '', pick: () => { pin.tab = t[0]; pintar(); } })),
      diarioDia: key, refEstado: estadoDiario('reflexion', key), semEstado: estadoDiario('sembrar', key),
      refTexto: g(() => window.FB.getReflexion(key), ''), semTexto: g(() => window.FB.getSembrar(key), ''),
      fontBtns: [0, 1, 2, 3, 4].map((i) => ({ cls: i === fuenteIdx() ? 'on' : '', l: ['Muy pequeña', 'Pequeña', 'Normal', 'Grande', 'Muy grande'][i], pick: () => cambiarFuente(i) })),
      fontMenos: () => cambiarFuente(fuenteIdx() - 1), fontMas: () => cambiarFuente(fuenteIdx() + 1),
      nov: novedades(() => { if (d.destino) abrirCapitulo(d.destino.libro, d.destino.capitulo); }, go.video),
      rifa: rifa()
    }, pp);
  }

  /* ── Diario con PIN ──
     El diario muestra lo que la persona escribe en Reflexión y Sembrar (campos reflexion_… y
     sembrar_… de su cuenta, los mismos que ya existían). El PIN se guarda cifrado (SHA-256)
     en su cuenta; si lo olvida, entra con su cuenta, crea otro y no pierde nada. */
  const pin = { buf: '', modo: '', primero: '', abierto: false, tab: 'todo', q: '' };
  async function hashPin(p) {
    const datos = new TextEncoder().encode((window.FB ? window.FB.uid() : '') + ':' + p);
    const h = await crypto.subtle.digest('SHA-256', datos);
    return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  function pinGuardado() { return g(() => (window.FB.datos().diario_pin || {}).h, '') || ''; }
  function abrirDiario() {
    if (pin.abierto) { ir('diario'); return; }
    pin.buf = ''; pin.primero = '';
    pin.modo = pinGuardado() ? 'entrar' : 'crear';
    ir('pin');
  }
  async function tecla(k) {
    if (k === '⌫' || k === 'Borrar') { pin.buf = pin.buf.slice(0, -1); pintar(); return; }
    if (!/^\d$/.test(k) || pin.buf.length >= 4) return;
    pin.buf += k;
    pintar();
    if (pin.buf.length < 4) return;
    const valor = pin.buf;
    await new Promise((r) => setTimeout(r, 180));
    pin.buf = '';
    if (pin.modo === 'crear') { pin.primero = valor; pin.modo = 'confirmar'; pintar(); return; }
    if (pin.modo === 'confirmar') {
      if (valor !== pin.primero) { aviso('Los PIN no coinciden. Créalo de nuevo.'); pin.modo = 'crear'; pin.primero = ''; pintar(); return; }
      const h = await hashPin(valor);
      g(() => window.FB.setRachaMap('diario_pin', { h: h, creado: Date.now() }));
      pin.abierto = true; aviso('PIN creado'); ir('diario'); return;
    }
    const h = await hashPin(valor);
    if (h === pinGuardado()) { pin.abierto = true; ir('diario'); }
    else { aviso('PIN incorrecto'); pintar(); }
  }
  function olvidePin() {
    if (!confirm('Vas a crear un PIN nuevo. Lo que escribiste en tu diario no se pierde. ¿Continuar?')) return;
    pin.modo = 'crear'; pin.buf = ''; pin.primero = '';
    pintar();
  }
  function entradasDiario() {
    const datos = g(() => window.FB.datos(), {}) || {};
    const out = [];
    Object.keys(datos).forEach((k) => {
      const m = /^(reflexion|sembrar)_(\d{4}-\d{2}-\d{2})$/.exec(k);
      if (!m || !String(datos[k] || '').trim()) return;
      const f = fechaDesdeKey(m[2]);
      const devo = g(() => DEVOCIONALES[m[2]], null);
      out.push({
        key: m[2], tipo: m[1], dt: String(f.getDate()), mo: MESES[f.getMonth()].slice(0, 3),
        f: 'Paso Diario · ' + (m[1] === 'reflexion' ? 'Reflexión' : 'Mi paso de hoy') + (devo && devo.titulo ? ' · ' + devo.titulo : ''),
        t: String(datos[k]), cc: m[1] === 'reflexion' ? 'c-reflexion' : 'c-siembra'
      });
    });
    out.sort((a, b) => (a.key === b.key ? (a.tipo < b.tipo ? -1 : 1) : (a.key < b.key ? 1 : -1)));
    const q = g(() => normalizarBusqueda(pin.q), pin.q.toLowerCase());
    // Versiones que perdieron contra una más reciente de otro dispositivo: se conservan y se muestran.
    const copias = datos.diario_copias || {};
    Object.keys(copias).forEach((k) => {
      const m = /^(reflexion|sembrar)_(\d{4}-\d{2}-\d{2})$/.exec(k);
      if (!m) return;
      const f = fechaDesdeKey(m[2]);
      Object.keys(copias[k] || {}).forEach((c) => {
        if (!String(copias[k][c] || '').trim()) return;
        out.push({ key: m[2], tipo: m[1] + 'z', dt: String(f.getDate()), mo: MESES[f.getMonth()].slice(0, 3),
          f: 'Paso Diario · ' + (m[1] === 'reflexion' ? 'Reflexión' : 'Mi paso de hoy') + ' · Otra versión, escrita en otro dispositivo',
          t: String(copias[k][c]), cc: m[1] === 'reflexion' ? 'c-reflexion' : 'c-siembra' });
      });
    });
    out.sort((a, b) => (a.key === b.key ? (a.tipo < b.tipo ? -1 : 1) : (a.key < b.key ? 1 : -1)));
    return out.filter((e) => (pin.tab !== 'profundo') && (!q || g(() => normalizarBusqueda(e.t + ' ' + e.f), '').indexOf(q) >= 0));
  }

  /* ── Novedades: el mismo texto semanal que ya tiene la app (#novedades-modal) ── */
  function novedades(destinoCap, verVideo) {
    const modal = document.getElementById('novedades-modal');
    const txt = (sel, el) => ((el || modal) && (el || modal).querySelector(sel) ? (el || modal).querySelector(sel).textContent.replace(/\s+/g, ' ').trim() : '');
    const items = modal ? Array.from(modal.querySelectorAll('.novedades-item')).map((it, i, todos) => {
      const t = txt('.novedades-item-title', it);
      const p = txt('.novedades-item-copy', it);
      // Cada aviso según su título: pregunta, estudio, video o soporte (los tres últimos con botón).
      let pick = () => {}; let btn = ''; let wa = false;
      const preg = /^Pregunta/i.test(t);
      const cap = /^Profundiza en (.+)$/i.exec(t);
      if (/problemas con la app|soporte/i.test(t)) { pick = () => abrir(SOPORTE); wa = true; }
      else if (cap) { pick = destinoCap; btn = 'Estudiar ' + cap[1]; }
      else if (/cómo funciona/i.test(t + ' ' + p)) { pick = verVideo; btn = 'Ver cómo funciona'; }
      return { t: t, p: p, n: String(i + 1).padStart(2, '0'), cc: CC[(i + 3) % 5], sz: i === 0 ? 'tall' : (i === 2 || (i > 2 && i === todos.length - 1 && todos.length % 2 === 0) ? 'wide' : ''), na: 'n' + Math.min(i + 1, 4), pick: pick,
        preg: preg, card: !preg, btn: btn, wa: wa };
    }) : [];
    const dato = (n) => (modal && modal.getAttribute('data-' + n)) || '';
    return { t: txt('.novedades-title'), intro: txt('.novedades-intro'), items: items,
      portada: dato('portada'), hayPortada: Boolean(dato('portada')), fechas: dato('fechas'), serie: dato('serie'),
      soporte: () => abrir(SOPORTE) };
  }

  // El bono de la Biblia impresa (rediseno/bono.js)
  function bonoDe(nombre, go) {
    const B = window.STARS_BONO; if (!B || !nombre) return { hay: false, aviso: '' };
    B.conectar({ nombre: nombre.indexOf('@') > 0 ? nombre.split('@')[0] : nombre, salir: () => ir('racha') }); if (st.screen !== 'bono') B.dejar();
    return { hay: true, aviso: g(() => B.aviso(), ''), t: g(() => B.corto(), ''), monta: (el) => B.montar(el), ir: () => { g(() => B.visto()); go.bono(); } };
  }

  /* ── Aviso de rifa (lo escribe el servidor en la cuenta) ── */
  function rifa() {
    const a = g(() => avisoRifaPendiente(), null);
    if (!a) return { k: 'Rifa de racha', t: '¡Felicitaciones!', p: 'No tienes avisos de rifa pendientes.', ok: () => ir('hoy'), img: () => {}, luego: () => ir('hoy') };
    const partes = g(() => fechaRifaPartes(a.fecha), { dia: '', hora: '' });
    return {
      k: a.tipoNombre || 'Rifa de racha',
      t: a.nombre ? '¡Felicitaciones, ' + a.nombre + '!' : '¡Felicitaciones!',
      p: 'Completaste tu racha de ' + a.periodo + ' y estás participando en la ' + String(a.tipoNombre || 'rifa').toLowerCase() + '. La rifa será el ' + String(partes.dia).toLowerCase() + ' a las ' + partes.hora + ' ' + g(() => lugarRifaConEn(String(a.lugar || '')), '') + '. ¡Te esperamos!',
      ok: () => { g(() => window.FB.setAvisoRifaVisto(a.id)); ir('hoy'); },
      luego: () => {
        try {
          const pos = JSON.parse(sessionStorage.getItem(RIFA_AVISO_SESSION_KEY) || '{}') || {};
          pos[a.id] = true;
          sessionStorage.setItem(RIFA_AVISO_SESSION_KEY, JSON.stringify(pos));
        } catch (_) { /* nada */ }
        ir('hoy');
      },
      img: async () => {
        try {
          _rifaAvisoActual = a;
          _rifaAvisoImagenUrl = await generarImagenAvisoRifa(a);
          descargarImagenAvisoRifa();
        } catch (e) { aviso('No se pudo preparar la imagen'); }
      }
    };
  }
  // Después de la bienvenida: primero el aviso de rifa; si no hay, las Novedades nuevas.
  /* Video de lanzamiento: la primera vez que la persona abre El Buen Camino en este aparato, después
     de la bienvenida. Ese día no salen las Novedades; salen desde la siguiente vez que abra la app. */
  function hoyReal() { return g(() => getActualTodayKey(), '') || ''; }
  function salirVideo() {
    const desde = st.vidDesde;
    st.vidDesde = '';
    st.vidFun = '';
    ir(desde === 'config' ? 'config' : pantallaInicial());
  }
  function pantallaInicial() {
    if (g(() => avisoRifaPendiente(), null)) return 'rifa';
    if (expActual() === 'moderna') return 'hoy';
    if (!pref('stars_rd_video', '')) { setPref('stars_rd_video', hoyReal()); st.vidDesde = 'inicio'; return 'video'; }
    const vistas = g(() => novedadesRachaYaVistas(), true);
    // Las Novedades con fecha de inicio (data-desde) no salen solas ni quedan vistas antes de ese día (31 dic 2026).
    const desdeNov = g(() => document.getElementById('novedades-modal').getAttribute('data-desde'), '') || '';
    if (!vistas && hoyReal() >= desdeNov && pref('stars_rd_video', '') !== hoyReal() && sessionStorage.getItem('stars_rd_nov') !== '1') {
      try { sessionStorage.setItem('stars_rd_nov', '1'); } catch (_) { /* nada */ }
      g(() => window.FB.setNovedadesRachaVista());
      return 'novedades';
    }
    return 'hoy';
  }

  /* ── Tamaño de letra: el mismo ajuste de la app (stars_font, 5 tamaños) ── */
  function fuenteIdx() { const v = parseInt(pref('stars_font', '2'), 10); return isNaN(v) ? 2 : Math.max(0, Math.min(4, v)); }
  function aplicarZoom() {
    const escala = g(() => FONT_SIZES[fuenteIdx()].scale, 1) || 1;
    document.documentElement.style.setProperty('--rd-zoom', String(escala));
  }
  function cambiarFuente(i) {
    const idx = Math.max(0, Math.min(4, i));
    if (typeof _aplicarFontSize === 'function') g(() => _aplicarFontSize(idx)); else setPref('stars_font', String(idx));
    aplicarZoom();
    pintar();
  }

  /* Modelos lanzados para todos. El administrador ve todos para revisarlos antes de su fecha.
     30 nov 2026: El Buen Camino (clasica). 20 dic 2026: se suma Una Vida a Todo Color (moderna). */
  /* 21 dic 2026 (Juan): desde el 1-ene-2027 a las 00:00 hay UN solo modelo para todos, A Todo Color,
     y el administrador ve lo mismo que todos. Antes de esa fecha el administrador ve los dos para probar.
     Salida de emergencia hasta el 31-ene-2027: abrir la app con ?anterior=1 vuelve a El Buen Camino
     en ese aparato (y ?anterior=0 la quita). El cambio usa la fecha de administrador si está puesta. */
  const ATC_DESDE = new Date(2027, 0, 1, 0, 0, 0);
  /* 21 dic 2026: lugar listo para los 4 videos de funciones que hace Canales (tarea 13 del tablero).
     Basta con dejar cada archivo en rediseno/video/funciones/ (nombre.mp4 y nombre.jpg de portada):
     la fila aparece sola en Ajustes de A Todo Color. Mientras no exista el archivo, no se muestra nada. */
  const VID_FUN_DIR = 'rediseno/video/funciones/';
  const VIDEOS_FUNCIONES = [
    { n: 'Paso Diario', f: 'paso-diario' },
    { n: 'Silencio y música', f: 'silencio-y-musica' },
    { n: 'Tu diario', f: 'tu-diario' },
    { n: 'Guardados', f: 'guardados' },
  ];
  const vidFunHay = {};
  let vidFunVisto = false;
  /* Solo se pregunta por los videos al abrir Ajustes en A Todo Color (el público no hace esas consultas). */
  function buscarVideosFun() { if (vidFunVisto) return; vidFunVisto = true; VIDEOS_FUNCIONES.forEach((v) => {
    try { fetch(VID_FUN_DIR + v.f + '.mp4', { method: 'HEAD', cache: 'no-store' }).then((r) => { if (r.ok && /video/.test(r.headers.get('content-type') || '')) { vidFunHay[v.f] = true; pintar(); } }).catch(() => {}); } catch (_) { /* nada */ }
  }); }
  /* 22 dic 2026: aviso de iPhone APAGADO (falta decisión de Juan). El diario se guarda en la cuenta, no solo en el celular: quitar la app
     solo perdería lo que aún diga «Pendiente de subir». Para encenderlo: true. */
  const AVISO_IPHONE = false;
  /* 23 dic 2026 (Juan): «Un solo link» es algo interno y no le dice nada a la gente.
     El cuadro de abajo lleva a la página de la temporada. */
  function casaCard() {
    return { img: IMG + 'temporada-v.png', k: 'Temporada 2027', t: 'Una vida a todo color', url: 'https://lhscolweb.netlify.app/atodocolor' };
  }
  const ANTERIOR_HASTA = new Date(2027, 1, 1, 0, 0, 0);
  function ahoraModelo() { return window.ADMIN_DATE ? new Date(window.ADMIN_DATE) : new Date(); }
  function atcLanzado() { return ahoraModelo() >= ATC_DESDE; }
  (function salidaEmergencia() {
    try {
      const q = new URLSearchParams(location.search).get('anterior');
      if (q === '1') localStorage.setItem('stars_rd_anterior', '1');
      if (q === '0') localStorage.removeItem('stars_rd_anterior');
    } catch (_) { /* nada */ }
  })();
  function anteriorActiva() { return pref('stars_rd_anterior', '') === '1' && ahoraModelo() < ANTERIOR_HASTA; }
  function lanzados() { return atcLanzado() ? (anteriorActiva() ? ['clasica'] : ['moderna']) : ['clasica']; }
  /* 28 dic 2026 (Juan): el aparato donde el administrador ya escogió A Todo Color la abre así desde el primer instante,
     con la entrada nueva, sin esperar a que se confirme la cuenta. Al público nunca se le guarda «moderna» antes del 1-ene. */
  function modelosVisibles() { return ((window.ADMIN_MODE || pref('stars_rd_exp', '') === 'moderna') && !atcLanzado()) ? ['clasica', 'moderna'] : lanzados(); }
  function expActual() { const v = modelosVisibles(); const L = lanzados(); return v.indexOf(st.exp) >= 0 ? st.exp : L[L.length - 1]; }
  function tocaElegir() { return !st.exp && modelosVisibles().length > 1; }
  function cambiarExp(e) { if (modelosVisibles().indexOf(e) < 0) return; st.exp = e; setPref('stars_rd_exp', e); pintar(); }
  function cambiarTema(t) { st.tema = t; setPref('stars_tema', t); pintar(); }

  /* ── Frase para hoy · modelo 2026 ──
     Tres estilos que se turnan día a día, con el color del tema elegido
     (LHSCOL dorado, Oxígeno turquesa, La Mesa coral, La Sala verde). */
  const TEMA_COLOR = {
    lhscol: { c: '#c9a84c', osc: '#7a5e18' }, oxigeno: { c: '#00d8e0', osc: '#00686d' },
    mesa: { c: '#ff6b6b', osc: '#a3302c' }, sala: { c: '#a8ff3e', osc: '#3f6e0c' }
  };
  function estiloFrase(tema, key) {
    const col = TEMA_COLOR[tema] || TEMA_COLOR.lhscol;
    const f = fechaDesdeKey(key);
    const n = Math.floor(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 86400000);
    const estilos = [
      { id: 'noche', nota: 'Hoy: fondo oscuro con letras de color', bg: '#0d0b08', ink: '#f3ede2', acc: col.c, mut: '#a0957f', logo: col.c },
      { id: 'color', nota: 'Hoy: fondo de color', bg: col.c, ink: '#12100b', acc: '#12100b', mut: 'rgba(18,16,11,.66)', logo: '#12100b' },
      { id: 'papel', nota: 'Hoy: fondo claro', bg: '#f4eee1', ink: '#1c160d', acc: col.osc, mut: '#6b5d47', logo: '#1c160d' }
    ];
    const e = estilos[((n % 3) + 3) % 3];
    e.css = '--fbg:' + e.bg + ';--fink:' + e.ink + ';--facc:' + e.acc + ';--fmut:' + e.mut;
    return e;
  }
  // Modelo 2027 · el video usa el color del día de la tarjeta de la frase (colores de los pasos).
  function estiloFrase2027(i) {
    const c = ['#97a4e6', '#6cc0c4', '#e6b24c', '#ff7f57', '#a3cc72'][i] || '#ff7f57';
    const e = { id: 'color', atc: true, bg: c, ink: '#1b2145', acc: '#1b2145', mut: 'rgba(27,33,69,.72)', logo: '#1b2145' };
    e.css = '';
    return e;
  }
  function limpiarFrase(t) { return String(t || '').replace(/^[\s"'«“”]+|[\s"'»“”]+$/g, '').trim(); }
  function cargarImagen(src) {
    return new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  }
  // Prepara todo lo que se dibuja (letras, logo teñido, líneas de la frase) una sola vez.
  async function prepararFrase(formato, e, d, logoSrc) {
    const frase = limpiarFrase(d.frase);
    if (!frase) return null;
    const W = 1080;
    const H = formato === '9:16' ? 1920 : (formato === '3:4' ? 1440 : 1080);   // 3:4 = el feed de Instagram (26 dic 2026)
    if (e.atc) return prepararFraseAtc('«' + frase + '»', W, H, formato, e, d);
    try {
      await Promise.all([
        document.fonts.load('italic 400 80px "Cormorant Garamond"'),
        document.fonts.load('300 30px "Outfit"'), document.fonts.load('400 30px "Outfit"')
      ]);
    } catch (_) { /* se usa la letra de respaldo */ }
    const C = 150;
    const top = formato === '9:16' ? 190 : (formato === '3:4' ? 130 : 100);
    const img = await cargarImagen(logoSrc);
    let estrella = null;
    if (img) {
      const s = Math.round(C * 30 / 48);
      estrella = document.createElement('canvas');
      estrella.width = s; estrella.height = s;
      const tc = estrella.getContext('2d');
      tc.drawImage(img, 0, 0, s, s);
      tc.globalCompositeOperation = 'source-in';
      tc.fillStyle = e.logo; tc.fillRect(0, 0, s, s);
    }
    // Frase: el tamaño se ajusta para que quepa
    const medir = document.createElement('canvas').getContext('2d');
    const maxW = W - 200;
    const zonaAlto = formato === '9:16' ? 900 : (formato === '3:4' ? 720 : 500);
    let size = formato === '1:1' ? 84 : 108;
    let lineas = [];
    const partir = (fs) => {
      medir.font = 'italic 400 ' + fs + 'px "Cormorant Garamond", Georgia, serif';
      const palabras = ('«' + frase + '»').split(/\s+/);
      const out = [];
      let linea = '';
      palabras.forEach((p) => {
        const prueba = linea ? linea + ' ' + p : p;
        if (medir.measureText(prueba).width > maxW && linea) { out.push(linea); linea = p; } else linea = prueba;
      });
      if (linea) out.push(linea);
      return out;
    };
    for (;;) {
      lineas = partir(size);
      if (lineas.length * size * 1.22 <= zonaAlto || size <= 44) break;
      size -= 4;
    }
    return { W: W, H: H, e: e, d: d, formato: formato, C: C, top: top, estrella: estrella, lineas: lineas, size: size };
  }

  /* A Todo Color: el mismo diseño de la tarjeta .mx-story (comillas grandes, Bricolage, texto a la izquierda, color del día),
     llevado de 380 a 1080 de ancho. Sin halos ni desenfoques. */
  const LETRA_ATC = '"Bricolage Grotesque", system-ui, sans-serif';
  const espaciar = (cx, px) => { if ('letterSpacing' in cx) cx.letterSpacing = px + 'px'; };
  async function prepararFraseAtc(frase, W, H, formato, e, d) {
    try { await Promise.all([document.fonts.load('700 90px "Bricolage Grotesque"', frase), document.fonts.load('600 38px "Bricolage Grotesque"'), document.fonts.load('800 90px "Bricolage Grotesque"', frase)]); } catch (_) { /* letra de respaldo */ }
    const medir = document.createElement('canvas').getContext('2d');
    const zona = formato === '9:16' ? 980 : (formato === '3:4' ? 700 : 460);
    let size = formato === '1:1' ? 84 : 112;
    let lineas = [];
    for (;;) {
      medir.font = '700 ' + size + 'px ' + LETRA_ATC;
      espaciar(medir, -0.025 * size);
      lineas = [];
      let l = '';
      let ancho = 0;
      frase.split(/\s+/).forEach((p) => {
        const prueba = l ? l + ' ' + p : p;
        if (l && medir.measureText(prueba).width > W - 170) { lineas.push(l); l = p; } else l = prueba;
        ancho = Math.max(ancho, medir.measureText(l).width);
      });
      if (l) lineas.push(l);
      if ((lineas.length * size * 1.125 <= zona && ancho <= W - 170) || size <= 44) break;
      size -= 4;
    }
    return { atc: true, W: W, H: H, e: e, d: d, formato: formato, lineas: lineas, size: size };
  }
  // Video e historia: siete diseños, uno por color y por día (Juan, 2 ene 2027). El feed sigue con las comillas.
  // Lunes lila, comillas · martes turquesa, Estrella · miércoles mostaza, Órbitas · jueves coral, Cometa · viernes verde, Eco · sábado azul noche, Cielo · domingo crema, Cinco colores.
  const DIA_FRASE = [null, [0, '#6CC0C4'], [2, '#E6B24C'], [3, '#FF7F57'], [4, '#A3CC74'], [1, '#1B2145'], [5, '#F2EDE4']];
  function fraseDelDia(n, d) {
    const e = estiloFrase2027(n % 5), x = DIA_FRASE[n];
    if (x && window.STARS_CST && window.STARS_CST.videoCuadro) { e.bg = x[1]; e.dia = { f: x[0], c: x[1], frase: limpiarFrase(d.frase), ref: d.ref || '' }; }
    return e;
  }
  // La tarjeta de la pantalla muestra la misma historia que se descarga.
  function pintarHistoria() {
    const h = document.querySelector('#rd-root [data-historia]'); if (!h) return;
    const k = h.dataset.historia, d = frasePant; if (!d || h.dataset.lista === k) return;
    const e = fraseDelDia(Number(k.split('|')[0]), d); let cv = h.querySelector('canvas');
    if (!e.dia) { if (cv) cv.remove(); return; }
    document.fonts.load('800 90px "Bricolage Grotesque"', d.frase).catch(() => 0).then(() => { if (!h.isConnected || h.dataset.historia !== k) return; if (!cv) { cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; cv.setAttribute('aria-hidden', 'true'); if (e.dia.f === 1 || e.dia.f === 5) cv.className = 'bd'; h.appendChild(cv); } window.STARS_CST.videoCuadro(cv.getContext('2d'), e.dia); h.dataset.lista = k; });
  }
  let frasePant = null;
  function dibujarFraseAtc(cx, P, t) {
    if (P.e.dia) { window.STARS_CST.videoCuadro(cx, P.e.dia, t, VIDEO_SEG); return; }
    const { W, H, e, lineas, size } = P;
    const fijo = t === undefined;
    const ver = (ini, dur) => (fijo ? 1 : suave((t - ini) / dur));
    const X = 85;
    const alto = P.formato === '9:16';
    const feed = P.formato === '3:4';
    const arriba = alto ? 200 : (feed ? 90 : 70);
    const abajo = alto ? H - 200 : H - (feed ? 100 : 80);
    cx.globalAlpha = 1; cx.filter = 'none'; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
    cx.fillStyle = e.bg; cx.fillRect(0, 0, W, H);
    cx.fillStyle = e.ink;
    // Comillas grandes: suben a su lugar
    const q = ver(0.2, 0.9);
    const qs = alto ? 420 : (feed ? 380 : 300);
    cx.globalAlpha = 0.25 * q;
    espaciar(cx, 0);
    cx.font = '700 ' + qs + 'px Georgia, serif';
    cx.fillText('“', X - 12, arriba + qs * 0.75 + (1 - q) * 60);
    // Frase, palabra por palabra, siempre nítida
    const lh = size * 1.125;
    const bloque = lineas.length * lh + 100;
    const techo = arriba + qs * 0.45;
    let y = techo + (abajo - 60 - techo - bloque) / 2 + size * 0.8;
    cx.font = '700 ' + size + 'px ' + LETRA_ATC;
    espaciar(cx, -0.025 * size);
    let k = 0;
    lineas.forEach((l) => {
      let hecho = '';
      l.split(' ').forEach((w) => {
        const a = ver(1.1 + k * 0.22, 0.5);
        if (a > 0) { cx.globalAlpha = a; cx.fillText(w, X + cx.measureText(hecho).width, y + (1 - a) * 46); }
        hecho += w + ' ';
        k += 1;
      });
      y += lh;
    });
    // Cita y firma
    const fin = 1.1 + k * 0.22 + 0.5;
    cx.globalAlpha = 0.8 * ver(fin, 0.6);
    espaciar(cx, 0);
    cx.font = '600 40px ' + LETRA_ATC;
    cx.fillText(P.d.ref || '', X, y - lh + size * 0.3 + 90);
    cx.globalAlpha = 0.6 * ver(fin + 0.4, 0.6);
    cx.font = '600 32px ' + LETRA_ATC;
    espaciar(cx, 3.8);
    cx.fillText('STARS · @starsapp.co', X, abajo);
    espaciar(cx, 0);
    if (!fijo) {
      cx.globalAlpha = 0.18; cx.fillRect(X, H - 130, W - 2 * X, 6);
      cx.globalAlpha = 1; cx.fillRect(X, H - 130, (W - 2 * X) * Math.min(1, t / VIDEO_SEG), 6);
    }
    cx.globalAlpha = 1;
  }

  const suave = (x) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };

  // Dibuja la frase. t = segundos del video; sin t, la imagen final (todo visible y quieto).
  function dibujarFrase(cx, P, t) {
    if (P.atc) { dibujarFraseAtc(cx, P, t); return; }
    const { W, H, e, C, top, estrella, lineas, size } = P;
    const fijo = t === undefined;
    const tt = fijo ? 99 : t;
    // Fondo liso: sin halos ni desenfoques (Juan)
    cx.globalAlpha = 1;
    cx.filter = 'none';
    cx.fillStyle = e.bg; cx.fillRect(0, 0, W, H);
    // Logo: entra girando, aparecen los cinco círculos uno a uno y luego gira despacio
    const lx = W / 2;
    const ly = top - 15 + C / 2;
    const entra = fijo ? 1 : suave((tt - 0.2) / 1.4);
    const giro = fijo ? 0 : (1 - entra) * -Math.PI * 1.2 + tt * (Math.PI * 2 / 24);
    cx.save();
    cx.translate(lx, ly);
    cx.rotate(giro);
    cx.globalAlpha = entra;
    if (estrella) {
      const s = estrella.width * (0.7 + 0.3 * entra);
      cx.drawImage(estrella, -s / 2, -s / 2, s, s);
    }
    const r = C * 3 / 48;
    const pos = [[C / 2, r], [C - r, C * 0.3 + r], [C * 0.84 - r, C * 0.96 - r], [C * 0.16 + r, C * 0.96 - r], [r, C * 0.3 + r]];
    cx.fillStyle = e.acc;
    pos.forEach((p, i) => {
      const a = fijo ? 1 : suave((tt - 0.9 - i * 0.3) / 0.5);
      if (a <= 0) return;
      cx.globalAlpha = a;
      cx.beginPath(); cx.arc(p[0] - C / 2, p[1] - C / 2, r * (0.4 + 0.6 * a), 0, Math.PI * 2); cx.fill();
    });
    cx.restore();
    // Nombre
    cx.textAlign = 'center';
    cx.textBaseline = 'alphabetic';
    cx.globalAlpha = fijo ? 1 : suave((tt - 2.4) / 0.8);
    cx.fillStyle = e.acc;
    cx.font = '300 30px Outfit, sans-serif';
    cx.fillText('STARS', W / 2, top + 175);
    // Frase: en la imagen, completa; en el video, palabra por palabra, siempre nítida
    const lh = size * 1.22;
    const centro = P.formato === '9:16' ? H * 0.5 : H * 0.54;
    let y = centro - (lineas.length * lh) / 2 + size * 0.8;
    cx.font = 'italic 400 ' + size + 'px "Cormorant Garamond", Georgia, serif';
    cx.fillStyle = e.ink;
    let k = 0;
    const T0 = 3.2;
    const PASO = 0.16;
    lineas.forEach((l) => {
      if (fijo) { cx.globalAlpha = 1; cx.fillText(l, W / 2, y); y += lh; return; }
      const palabras = l.split(' ');
      const esp = cx.measureText(' ').width;
      let x = W / 2 - cx.measureText(l).width / 2;
      cx.textAlign = 'left';
      palabras.forEach((w) => {
        const a = suave((tt - T0 - k * PASO) / 0.9);
        const ancho = cx.measureText(w).width;
        if (a > 0) {
          cx.globalAlpha = a;
          cx.fillText(w, x, y + (1 - a) * 14);
        }
        x += ancho + esp;
        k += 1;
      });
      cx.textAlign = 'center';
      y += lh;
    });
    P.finFrase = T0 + k * PASO + 0.6;
    // Filete y referencia
    const af = fijo ? 1 : suave((tt - (P.finFrase || 6)) / 1);
    cx.globalAlpha = af;
    cx.fillStyle = e.acc;
    const ancho = 80 * af;
    cx.fillRect(W / 2 - ancho / 2, y + 10, ancho, 3);
    cx.fillStyle = e.mut;
    cx.font = '400 32px Outfit, sans-serif';
    cx.fillText((P.d.ref ? P.d.ref + '  ·  ' : '') + '@starsapp.co', W / 2, H - (P.formato === '9:16' ? 190 : 105));
    // En el video, una línea fina abajo que se llena en los 15 segundos (como en la bienvenida)
    if (!fijo) {
      const bx = 140;
      const bw = W - bx * 2;
      const by = H - 110;
      cx.globalAlpha = 1;
      cx.fillStyle = e.id === 'color' ? 'rgba(18,16,11,.18)' : (e.id === 'papel' ? 'rgba(28,22,13,.14)' : 'rgba(243,237,226,.14)');
      cx.fillRect(bx, by, bw, 3);
      cx.fillStyle = e.acc;
      cx.fillRect(bx, by, bw * Math.min(1, tt / VIDEO_SEG), 3);
    }
    cx.globalAlpha = 1;
  }

  /* Entrega la imagen o el video. En iPhone y iPad solo se puede con el menú de compartir, y Safari exige un toque
     reciente: si ya pasó mucho tiempo (el video tarda en prepararse), el mismo botón cambia a «Guardar…» y ese toque comparte. */
  function esIOS() { return /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); }
  function archivoCompartible(blob, nombre) {
    const f = typeof File === 'function' ? new File([blob], nombre, { type: blob.type }) : null;
    return esIOS() && f && g(() => navigator.canShare && navigator.canShare({ files: [f] }), false) ? f : null;
  }
  function descargarEnlace(blob, nombre, msg) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = nombre; a.href = url;
    document.body.appendChild(a); a.click(); a.remove();
    aviso(msg);
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function guardarArchivo(blob, nombre, msg, tipo, key) {
    const f = archivoCompartible(blob, nombre);
    if (!f) { descargarEnlace(blob, nombre, msg); return; }
    if (tipo !== 'video') {
      try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    st.listoFrase = { tipo: tipo, key: key, exp: expActual(), f: f, blob: blob, nombre: nombre, msg: msg };
    pintar();
    aviso(tipo === 'video' ? 'Tu video está listo. Toca «Guardar video».' : 'Tu imagen está lista. Toca «Guardar imagen».');
  }
  function listaFrase(tipo, key) { const l = st.listoFrase; return Boolean(l && l.tipo === tipo && l.key === key && l.exp === expActual()); }
  function tocarFrase(tipo, key, preparar) {
    if (!listaFrase(tipo, key)) { preparar(); return; }
    const l = st.listoFrase;
    navigator.share({ files: [l.f] }).then(() => { st.listoFrase = null; pintar(); }).catch((e) => {
      if (e && e.name === 'AbortError') return;   // la persona cerró el menú: el botón sigue listo
      st.listoFrase = null; pintar(); descargarEnlace(l.blob, l.nombre, l.msg);
    });
  }

  async function descargarFraseA(formato, e, d, logoSrc) {
    const key = getTodayKey();
    const P = await prepararFrase(formato, e, d, logoSrc);
    if (!P) { aviso('Hoy no hay frase'); return; }
    const cv = document.createElement('canvas');
    cv.width = P.W; cv.height = P.H;
    dibujarFrase(cv.getContext('2d'), P);
    const nombre = 'frase-stars-' + key + '-' + (formato === '9:16' ? 'historia' : 'feed') + '.png';
    cv.toBlob((blob) => {
      if (!blob) { aviso('No se pudo preparar la imagen'); return; }
      guardarArchivo(blob, nombre, 'Imagen guardada en Descargas', formato === '9:16' ? 'imagen' : 'feed', key);
    }, 'image/png');
  }

  /* Video de 15 segundos (historia 9:16): el logo entra girando, aparecen los cinco círculos,
     luego la frase y la referencia. Se graba en el mismo teléfono; nada sale a internet. */
  const VIDEO_SEG = 15;
  // Respaldo (teléfonos sin WebCodecs): grabación en vivo. Su MP4 puede no gustarle a Instagram.
  async function videoFraseGrabado(e, d, logoSrc) {
    const key = getTodayKey();
    if (st.video) return;
    const tipos = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const tipo = typeof MediaRecorder !== 'undefined' ? tipos.find((x) => { try { return MediaRecorder.isTypeSupported(x); } catch (_) { return false; } }) : null;
    const cvProbe = document.createElement('canvas');
    if (!tipo || typeof cvProbe.captureStream !== 'function') { aviso('Este teléfono no puede crear el video. Descarga la imagen.'); return; }
    const P = await prepararFrase('9:16', e, d, logoSrc);
    if (!P) { aviso('Hoy no hay frase'); return; }
    const cv = document.createElement('canvas');
    cv.width = P.W; cv.height = P.H;
    const cx = cv.getContext('2d');
    dibujarFrase(cx, P, 0);
    const flujo = cv.captureStream(30);
    let rec;
    try { rec = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: 8000000 }); } catch (_) { aviso('Este teléfono no puede crear el video. Descarga la imagen.'); return; }
    const trozosVideo = [];
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) trozosVideo.push(ev.data); };
    const fin = new Promise((ok) => { rec.onstop = ok; });
    st.video = { txt: VIDEO_SEG + ' s · no salgas de la app' };
    pintar();
    rec.start(500);
    const t0 = performance.now();
    let ultimo = -1;
    await new Promise((ok) => {
      (function cuadro() {
        const t = (performance.now() - t0) / 1000;
        dibujarFrase(cx, P, Math.min(t, VIDEO_SEG));
        const quedan = Math.max(0, Math.ceil(VIDEO_SEG - t));
        if (quedan !== ultimo) { ultimo = quedan; st.video = { txt: quedan + ' s · no salgas de la app' }; pintar(); }
        if (t >= VIDEO_SEG) ok(); else requestAnimationFrame(cuadro);
      })();
    });
    rec.stop();
    await fin;
    flujo.getTracks().forEach((x) => x.stop());
    st.video = null;
    pintar();
    const blob = new Blob(trozosVideo, { type: tipo.split(';')[0] });
    if (!blob.size) { aviso('No se pudo crear el video'); return; }
    const ext = tipo.indexOf('mp4') >= 0 ? 'mp4' : 'webm';
    await guardarArchivo(blob, 'frase-stars-' + key + '-video.' + ext, 'Video guardado en Descargas', 'video', key);
  }

  /* Video armado cuadro por cuadro (WebCodecs + mp4-muxer): MP4 estándar H.264, 30 cuadros
     por segundo parejos, índice al inicio y pista de audio en silencio, como lo espera Instagram.
     Si el teléfono no lo permite, se usa la grabación en vivo. */
  function cargarMuxer() {
    if (window.Mp4Muxer) return Promise.resolve(true);
    return new Promise((ok) => {
      const s = document.createElement('script');
      s.src = '/rediseno/mp4-muxer.js?v=1';
      s.onload = () => ok(Boolean(window.Mp4Muxer));
      s.onerror = () => ok(false);
      document.head.appendChild(s);
    });
  }
  async function configVideo(W, H) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return null;
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.42002a']) {
      const cfg = { codec: codec, width: W, height: H, bitrate: 6000000, framerate: 30, avc: { format: 'avc' } };
      try { const r = await VideoEncoder.isConfigSupported(cfg); if (r && r.supported) return cfg; } catch (_) { /* siguiente */ }
    }
    return null;
  }
  async function configAudio() {
    if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') return null;
    const cfg = { codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 1, bitrate: 64000 };
    try { const r = await AudioEncoder.isConfigSupported(cfg); return r && r.supported ? cfg : null; } catch (_) { return null; }
  }
  async function videoFraseA(e, d, logoSrc) {
    if (st.video) return;
    const key = getTodayKey();
    st.video = { txt: '0 %' };
    pintar();
    const listo = await cargarMuxer();
    const vcfg = listo ? await configVideo(1080, 1920) : null;
    if (!vcfg) { st.video = null; pintar(); await videoFraseGrabado(e, d, logoSrc); return; }
    const acfg = await configAudio();
    const P = await prepararFrase('9:16', e, d, logoSrc);
    if (!P) { st.video = null; pintar(); aviso('Hoy no hay frase'); return; }
    const FPS = 30;
    const total = VIDEO_SEG * FPS;
    try {
      const destino = new Mp4Muxer.ArrayBufferTarget();
      const opciones = { target: destino, video: { codec: 'avc', width: P.W, height: P.H, frameRate: FPS }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' };
      if (acfg) opciones.audio = { codec: 'aac', numberOfChannels: 1, sampleRate: 48000 };
      const muxer = new Mp4Muxer.Muxer(opciones);
      let fallo = null;
      const venc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (err) => { fallo = err; } });
      venc.configure(vcfg);
      let aenc = null;
      if (acfg) {
        aenc = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: () => { /* sin audio */ } });
        aenc.configure(acfg);
        // 15 s de silencio, en bloques de 1024 muestras
        const N = 1024;
        const silencio = new Float32Array(N);
        for (let i = 0; i * N < VIDEO_SEG * 48000; i += 1) {
          const ad = new AudioData({ format: 'f32', sampleRate: 48000, numberOfFrames: N, numberOfChannels: 1, timestamp: Math.round(i * N * 1e6 / 48000), data: silencio });
          aenc.encode(ad);
          ad.close();
        }
      }
      const cv = document.createElement('canvas');
      cv.width = P.W; cv.height = P.H;
      const cx = cv.getContext('2d');
      let ultimo = -1;
      for (let i = 0; i < total; i += 1) {
        if (fallo) throw fallo;
        dibujarFrase(cx, P, i / FPS);
        const frame = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        venc.encode(frame, { keyFrame: i % (FPS * 2) === 0 });
        frame.close();
        while (venc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 5));
        const pct = Math.floor((i + 1) / total * 100);
        if (pct !== ultimo && pct % 5 === 0) { ultimo = pct; st.video = { txt: pct + ' %' }; pintar(); await new Promise((r) => setTimeout(r, 0)); }
      }
      await venc.flush();
      if (aenc) { try { await aenc.flush(); } catch (_) { /* sin audio */ } }
      if (fallo) throw fallo;
      muxer.finalize();
      venc.close();
      if (aenc) { try { aenc.close(); } catch (_) { /* nada */ } }
      st.video = null;
      pintar();
      const blob = new Blob([destino.buffer], { type: 'video/mp4' });
      await guardarArchivo(blob, 'frase-stars-' + key + '-video.mp4', 'Video guardado en Descargas', 'video', key);
    } catch (err) {
      console.warn('[rediseño] video cuadro por cuadro', err);
      st.video = null;
      pintar();
      await videoFraseGrabado(e, d, logoSrc);
    }
  }

  /* ── montaje ── */
  function montar(raiz, plantilla) {
    render = window.STARS_MOTOR.crear(plantilla, raiz);
    aplicarZoom();
    // Cuando la cuenta cambia en otro dispositivo, la app vieja llama estas funciones: volver a pintar.
    ['updateRachaUI', 'initSteps', 'actualizarDevoContextoUI', 'renderBancoStars', 'updateTracker'].forEach((nombre) => {
      const orig = window[nombre];
      if (typeof orig !== 'function') return;
      window[nombre] = function () { const r = orig.apply(this, arguments); pintar(); return r; };
    });
    window.addEventListener('resize', () => { st.w = window.innerWidth; pintar(); });
    window.addEventListener('stars-diario', () => pintar());
    raiz.addEventListener('input', (e) => {
      if (e.target.id === 'refA' || e.target.id === 'semA') {
        const el = e.target;
        g(() => window.FB.diarioEscribir(el.id === 'refA' ? 'reflexion' : 'sembrar', el.dataset.dia, el.value, el.__base));
        el.__base = el.value;
        return;
      }
      if (e.target.id === 'buscaLibro' || e.target.id === 'buscaLibroB') { st.qL = e.target.value; pintar(); return; }
      if (e.target.id === 'buscaCap' || e.target.id === 'buscaCapB') { st.qC = e.target.value; pintar(); return; }
      if (e.target.id === 'drBusca' || e.target.id === 'drBuscaB') { pin.q = e.target.value; pintar(); }
    });
    raiz.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const id = e.target.id;
      if (id === 'buscaVer' || id === 'buscaVerB') analizar();
      else if (id === 'buscaCap' || id === 'buscaCapB') buscarCap();
      else if (id === 'buscaLibro' || id === 'buscaLibroB') buscarLibro();
      else if (id === 'apodoA' || id === 'apodoB') guardarApodo();
    });
    // Enlaces compartidos (?study=Juan_15 o ?read=Juan_15) se abren en el diseño nuevo.
    const params = new URLSearchParams(location.search);
    const enlace = params.get('study') || params.get('read');
    const em = enlace && /^(.+)_(\d+)$/.exec(enlace);
    const nueva = expActual() === 'moderna';
    if (em && nueva) {
      const libro = em[1].replace(/_/g, ' ');
      alEntrar = () => { if (params.get('study')) abrirCapitulo(libro, parseInt(em[2], 10)); else abrirLector(libro, parseInt(em[2], 10)); };
    } else if (em) {
      const libro = em[1].replace(/_/g, ' ');
      setTimeout(() => { if (params.get('study')) abrirCapitulo(libro, parseInt(em[2], 10)); else abrirLector(libro, parseInt(em[2], 10)); }, 9200);
    }
    // Entrada 2027 (28 dic 2026, igual en las tres apps): sin sesión, la puerta con sus botones desde el primer momento;
    // con sesión, no hay puerta ni animación: apenas se confirma la cuenta, abre el inicio.
    if (nueva) {
      const antes = pref('stars_rd_dentro', '') || (pref('stars_rd', '') === '1' ? '1' : '0');
      if (antes !== '1') st.screen = 'landing';
    }
    if (nueva && st.screen === 'splash') st.abre = 1;
    render(valores());
    if (nueva && st.screen === 'splash') { abreDesde = Date.now(); abrirEstrella(1); }
    // El nombre gigante espera su letra (máximo 2 segundos) para no aparecer con otra y cortarse.
    const t0 = Date.now();
    (function esperarLetra() {
      const listo = () => { letraLista = true; pintar(); };
      const otra = () => { if (Date.now() - t0 > 2000) listo(); else setTimeout(esperarLetra, 80); };
      try { document.fonts.load('800 100px "Bricolage Grotesque"').then((f) => (f.length ? listo() : otra()), otra); } catch (_) { listo(); }
    })();
    setTimeout(() => { if (!letraLista) { letraLista = true; pintar(); } }, 2200);
    // Bienvenida: 9 segundos o hasta que toque la pantalla. La primera vez, elegir modelo.
    if (!nueva) setTimeout(() => { if (st.screen === 'splash') salirBienvenida(); }, 9000);
  }

  /* ── Cielo estrellado de la entrada 2027 ──
     Las estrellas salen siempre en el mismo orden y nunca caen sobre el texto, los botones,
     la estrella ni el telescopio. Solo se vuelve a dibujar si cambia el tamaño o la letra. */
  let letraLista = false;
  function pintarCielo(ent) {
    const caja = ent.querySelector('.en-cielo');
    const R = caja.getBoundingClientRect();
    if (!R.width) return;
    // El telescopio y la estrella se miden en su lugar final, aunque todavía estén entrando.
    const G = ent.querySelector('.en-gr').getBoundingClientRect();
    const ct = getComputedStyle(ent.querySelector('.en-tel'));
    const tel = { width: parseFloat(ct.width), left: G.left + parseFloat(ct.left) };
    tel.top = G.bottom - parseFloat(ct.bottom) - (tel.width * 340) / 330;
    if (!(tel.width > 0)) return;
    const libres = Array.from(ent.querySelectorAll('[data-libre]')).map((el) => {
      let q = el.getBoundingClientRect();
      if (el.matches('.en-wm, .en-le')) { const g2 = document.createRange(); g2.selectNodeContents(el); q = g2.getBoundingClientRect(); }
      if (el.matches('.en-est')) q = { left: G.left + el.offsetLeft, right: G.left + el.offsetLeft + el.offsetWidth, top: G.top + el.offsetTop, bottom: G.top + el.offsetTop + el.offsetHeight, width: el.offsetWidth };
      const m = Number(el.dataset.libre) + 6;
      return q.width ? [q.left - R.left - m, q.right - R.left + m, q.top - R.top - m, q.bottom - R.top + m] : null;
    }).filter(Boolean);
    const e = tel.width / 330;
    const ox = tel.left - R.left - 30 * e;
    const oy = tel.top - R.top - 60 * e;
    libres.push([ox + 108 * e, ox + 304 * e, oy + 226 * e, R.height]);
    const llave = [R.width, R.height, tel.left, tel.top].concat(libres.join()).map((x) => (typeof x === 'number' ? Math.round(x) : x)).join('|');
    if (caja.__llave === llave) return;
    caja.__llave = llave;
    const k = R.width >= 900 ? 1.3 : (R.width >= 640 ? 1.5 : 1.05);
    const cuantas = Math.min(420, Math.round((R.width * R.height) / (2900 * k * k)));
    let semilla = 27;
    const azar = (a, b) => { semilla = (semilla * 16807) % 2147483647; return a + (b - a) * (semilla / 2147483647); };
    const cos = Math.cos(-0.576);
    const sen = Math.sin(-0.576);
    const puestas = [];
    let quietas = '';
    let vivas = '';
    for (let t = 0; t < 9000 && puestas.length < cuantas; t += 1) {
      const x = azar(14, R.width - 14);
      const y = azar(14, R.height - 16);
      const grande = puestas.length < cuantas * 0.16;
      if (libres.some((c) => x > c[0] && x < c[1] && y > c[2] && y < c[3])) continue;
      const dx = (x - ox) / e - 205;
      const dy = (y - oy) / e - 214;
      const u = dx * cos + dy * sen;
      const w = -dx * sen + dy * cos;
      const m = (14 * k) / e;
      if (u > -176 - m && u < 172 + m && Math.abs(w) < (u > 118 ? 52 : (u > -20 ? 42 : 30)) + m) continue;
      if (puestas.some((p) => (x - p[0]) * (x - p[0]) + (y - p[1]) * (y - p[1]) < Math.pow(k * (p[2] && grande ? 34 : 17), 2))) continue;
      puestas.push([x, y, grande]);
      const f = (n) => n.toFixed(1);
      if (grande) {
        const r = azar(6, 10) * k;
        const q = r * 0.1;
        const d = 'M' + f(x) + ' ' + f(y - r) + 'Q' + f(x + q) + ' ' + f(y - q) + ' ' + f(x + r) + ' ' + f(y) + 'Q' + f(x + q) + ' ' + f(y + q) + ' ' + f(x) + ' ' + f(y + r) + 'Q' + f(x - q) + ' ' + f(y + q) + ' ' + f(x - r) + ' ' + f(y) + 'Q' + f(x - q) + ' ' + f(y - q) + ' ' + f(x) + ' ' + f(y - r) + 'Z';
        if (puestas.length % 2) vivas += '<path class="tt' + (puestas.length % 3) + '" d="' + d + '"/>'; else quietas += '<path d="' + d + '"/>';
      } else quietas += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f([1.1, 1.4, 1.4, 1.9, 2.6][Math.floor(azar(0, 4.99))] * k) + '"/>';
    }
    caja.innerHTML = '<svg width="' + R.width + '" height="' + R.height + '" fill="#F2EDE4">' + quietas + vivas + '</svg>';
  }

  /* ── Bienvenida → landing (sin sesión) o la app (cuenta de Juan) ── */
  let esperaSalida = null;
  function salirBienvenida() {
    if (st.sesion === 'esperando') {
      // Todavía no se sabe si hay sesión: se espera, sin salir de la bienvenida.
      if (!esperaSalida) esperaSalida = setInterval(() => { if (st.sesion !== 'esperando') { clearInterval(esperaSalida); esperaSalida = null; salirBienvenida(); } }, 200);
      return;
    }
    if (st.sesion === 'fuera') { ir('landing'); return; }
    // Guardar la frase del día para la próxima bienvenida, por si el devocional tarda en cargar.
    const f = g(() => getDevoHoy().frase, '');
    if (f) setPref('stars_rd_frase', f);
    ir(tocaElegir() ? 'elegir' : pantallaInicial());
  }
  let alEntrar = null;
  let cruza = 0, abreDesde = Date.now();
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Mide dónde está la estrella de la puerta y a dónde va: el centro de la pantalla.
  function abrirEstrella(modo) {
    const est = document.querySelector('.ent27:not(#pre27) .en-est'), gr = est && est.parentElement;
    if (est) {
      const G = gr.getBoundingClientRect(), c = getComputedStyle(est), w = parseFloat(c.width), h = parseFloat(c.height);
      const z = G.width / gr.offsetWidth || 1, x = G.right - (parseFloat(c.right) + w / 2) * z, y = G.top + (h / 2) * z;
      // Que la estrella grande no tape el telescopio: encima de él, o a su izquierda en pantallas anchas.
      const tel = gr.querySelector('.en-tel').getBoundingClientRect(), ancha = tel.left > innerWidth * 0.4;
      const meta = Math.min(innerWidth * 0.76, innerHeight * 0.52, ancha ? tel.left * 0.8 : tel.top - 40), r = document.documentElement.style;
      const mx = ancha ? tel.left / 2 : innerWidth / 2, my = ancha ? innerHeight * 0.48 : Math.min(innerHeight * 0.45, tel.top - 16 - meta * 0.47);
      r.setProperty('--ex', (mx - x) / z + 'px'); r.setProperty('--ey', (my - y) / z + 'px'); r.setProperty('--ez', meta / (w * z));
    }
    st.abre = modo; pintar();
    // El dibujo quieto que se ve mientras carga se quita cuando el de verdad ya está en pantalla.
    if (window.quitaPre27) (function mira(n) {
      const i = document.querySelector('.ent27:not(#pre27) .en-est');
      if (n < 40 && !(i && i.complete && i.naturalWidth)) { setTimeout(() => mira(n + 1), 25); return; }
      const ya = () => requestAnimationFrame(() => setTimeout(window.quitaPre27, 120));
      if (i && i.decode) i.decode().then(ya, ya); else ya();
    })(0);
  }
  // El inicio aparece debajo mientras el cielo sube como un telón.
  function despedir() {
    const e = document.querySelector('.ent27:not(#pre27)');
    if (!e || QUIETO || !e.animate) return;
    const c = e.cloneNode(true), s = c.querySelector('.en-est'), v = e.querySelector('.en-est');
    if (s && v) { s.style.animation = 'none'; s.style.transform = getComputedStyle(v).transform; }
    c.classList.add('adios'); document.getElementById('rd-root').appendChild(c);
    c.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).onfinish = () => c.remove();
  }
  function sesion(s, desdeLanding) {
    st.sesion = s;
    setPref('stars_rd_dentro', s === 'fuera' ? '0' : '1');
    if (expActual() === 'moderna') {
      if (s === 'fuera') { clearTimeout(cruza); cruza = 0; st.abre = 0; ir('landing'); return; }
      if (cruza) return;
      if (st.screen === 'splash' || st.screen === 'landing') {
        // La transición (28 dic 2026): la estrella crece y gira. El mismo ritmo de THE WAY y BOOKCLUB, recién ingrese o ya tenga su cuenta:
        // quieta 0,5 s, se mueve 2,2 s y descansa 0,7 s. Al volver, parte de lo quieto ya pasó mientras cargaba (#pre27).
        if (st.screen === 'landing') { abreDesde = Date.now(); abrirEstrella(2); }
        const falta = (QUIETO ? 300 : st.abre === 2 ? 3400 : 3150) - (Date.now() - abreDesde);
        cruza = setTimeout(() => {
          // Bienvenida del 2027 (31 dic 2026): los colores tapan el cielo y el inicio queda listo debajo.
          if (!alEntrar && window.BIENV27 && BIENV27.toca()) {
            BIENV27.abrir(g(() => valores().hola, '').replace(/^Hola,? ?|\.$/g, ''));
            cruza = setTimeout(() => { cruza = 0; st.abre = 0; ir(tocaElegir() ? 'elegir' : pantallaInicial()); }, QUIETO ? 60 : 1150);
            return;
          }
          cruza = 0; despedir(); st.abre = 0;
          ir(tocaElegir() ? 'elegir' : pantallaInicial());
          if (alEntrar) { const abrir = alEntrar; alEntrar = null; abrir(); }
        }, Math.max(0, falta));
      } else pintar();
      return;
    }
    if (desdeLanding && st.screen !== 'splash') ir(tocaElegir() ? 'elegir' : pantallaInicial());
    else pintar();
  }
  function detener() { clearInterval(tick); clearInterval(esperaSalida); render = function () {}; }

  window.STARS_VISTA = { montar: montar, pintar: pintar, estado: st, ir: ir, sesion: sesion, detener: detener };
})();
