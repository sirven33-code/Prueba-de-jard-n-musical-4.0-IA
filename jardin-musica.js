/* Jardín Eterno — música, emociones, atmósfera y letras */
(() => {
'use strict';
const J = window.Jardin, T = window.THREE, TAU = Math.PI * 2;
// nombre: [cielo, horizonte, partícula, niebla+, luz, velocidad vertical, figura, objeto]
const EMO = {
  tristeza:    ['#0b1430','#3b4d6e','#9fc4ff',.022,.55,-5,  'gota','gota'],
  felicidad:   ['#3f9bf0','#ffe3a8','#ffe066',-.006,1.25,.3,'punto','flor'],
  amor:        ['#7a3f86','#ff9bb0','#ff8fb3',.002,1.05,-.35,'corazon','corazon'],
  desamor:     ['#343c55','#8b93a8','#c9b3d6',.016,.7,-.8,  'petalo','cristal'],
  nostalgia:   ['#5a4638','#d9a66b','#ffd9a0',.009,.85,-.12,'punto','foto'],
  soledad:     ['#030616','#17284a','#8fb2ff',.02,.45,-.08, 'punto','silueta'],
  esperanza:   ['#4668a8','#ffc879','#fff0b0',0,1.15,.9,    'punto','orbe'],
  tranquilidad:['#4d8fb8','#bfe3df','#d8fff4',.001,.95,.08, 'punto','onda'],
  euforia:     ['#3a0f70','#ff4fa3','#6ffcff',-.002,1.15,1.8,'punto','anillo'],
  melancolia: ['#232a4a','#8a86a8','#b8c4ee',.012,.7,-.6,'gota','gota'],
  libertad: ['#2f7fe0','#d8f0ff','#ffffff',-.003,1.15,.6,'punto','onda'],
  pasion: ['#4a0f2e','#ff6a5a','#ff8a70',.004,1,.5,'petalo','corazon'],
  rabia: ['#1c0508','#a8231c','#ff5a3c',.012,.8,2,'punto','cristal'],
  terror: ['#04060a','#1f3a30','#8affc0',.03,.4,.1,'punto','forma'],
  psicodelia: ['#2a0a6a','#40e0c0','#ff7af0',0,1.1,.7,'punto','anillo'],
  fantasia: ['#3b3f98','#ffc6f0','#c8ffe8',.002,1,.3,'punto','flor'],
  epica: ['#14295c','#ffb45e','#ffe0a0',0,1.15,1,'punto','orbe'],
  aventura: ['#2e78b8','#ffe0a8','#fff0c0',-.002,1.15,.2,'petalo','flor'],
  reflexion: ['#2c3554','#b9b0c8','#e0d8ff',.008,.85,-.1,'punto','foto'],
  misterio:    ['#080414','#2b1a4d','#b58cff',.028,.5,.15,  'punto','forma']
};
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const rng = s => () => (s = (s * 16807) % 2147483647 || 1) / 2147483647;

J.Music = (scene, camera, renderer, groundY) => {
  /* ---------- Biblioteca (IndexedDB) ---------- */
  let db, tracks = [], cur = -1, emo = 'tranquilidad', playing = false, yt = null, ytReady = false, ac, an, data, url;
  const audio = new Audio();
  const store = () => db.transaction('t', 'readwrite').objectStore('t');
  const save = t => db && store().put(t);
  const req = indexedDB.open('jardin-musica', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('t', { keyPath: 'id' });
  req.onsuccess = () => { db = req.result; store().getAll().onsuccess = e => { tracks = e.target.result; list(); }; };

  /* ---------- Interfaz ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
  #mp{position:fixed;z-index:6;right:18px;bottom:18px;width:300px;max-height:calc(100% - 36px);overflow:auto;padding:16px;border-radius:30px;border:1px solid #fff4;background:linear-gradient(160deg,#2a1d33e8,#0d0a14ee);backdrop-filter:blur(14px);font-size:12px}
  #mp.min>:not(#mpyt):not(#mpo){display:none}#mp.min{width:232px}
  #mp input,#mp select,#mp button,#mpo{background:#ffffff14;color:#f5e9e5;border:1px solid #fff3;border-radius:20px;padding:7px 10px;font:inherit;margin:3px 0;cursor:pointer}
  #mp input:not([type=range]),#mp select{width:100%}#mp option{color:#000}#mpc{height:110px;border-radius:14px;background:center/cover}
  #mpl{max-height:110px;overflow:auto}#mpl div{padding:5px;cursor:pointer}#mpl .on{color:#f18aae}
  #mpw{display:flex;gap:6px;justify-content:center}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="mp" class="min"><button id="mpo">♫ Biblioteca (L)</button>
  <div id="mpc"></div><h3 id="mpn">Sin canción</h3><div id="mpa"></div>
  <input id="mpp" type="range" min="0" max="1000" value="0" aria-label="Progreso"><div id="mpt">0:00 / 0:00</div>
  <div id="mpw"><button id="mpb">⏮</button><button id="mpy">▶ / ⏸</button><button id="mpf">⏭</button></div>
  <label>Volumen <input id="mpv" type="range" max="100" value="70"></label>
  <label>Emoción<select id="mpe">${Object.keys(EMO).map(e => `<option>${e}</option>`)}</select></label>
  <input id="mpg" placeholder="Lista de esta canción (Enter)">
  <input id="mps" placeholder="Buscar en biblioteca o lista">
  <div id="mpl"></div>
  <label>Añadir MP3 <input id="mpm" type="file" accept="audio/*" multiple></label>
  <input id="mpu" placeholder="Pega enlace de YouTube y Enter">
  <label>Letra LRC / SRT / VTT <input id="mpr" type="file" accept=".lrc,.srt,.vtt"></label>
  <textarea id="mpx" rows="3" style="width:100%" placeholder="O pega letra LRC: [00:12.0] frase"></textarea><button id="mpk">Usar letra</button>
  <input id="mpz" placeholder="Emociones: 0:00 tristeza, 1:10 amor (Enter)">
  <div id="mpmsg" role="status"></div><div id="mpyt"></div></div>`);
  const $ = i => document.getElementById('mp' + i), panel = document.getElementById('mp');
  const say = m => $('msg').textContent = m;
  const toggle = () => {
    const open = !panel.classList.toggle('min'); J.panelOpen = open;
    if (open) { document.exitPointerLock?.(); document.getElementById('pause').hidden = true; }
    else document.getElementById('world').requestPointerLock?.();
  };
  $('o').onclick = toggle;
  let mode = false, seq = 0, tap = 0;
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && J.panelOpen) return toggle();
    if (e.repeat || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.getElementById('hud').hidden) return;
    if (e.code === 'KeyL') toggle();
    if (e.code === 'KeyM') { mode = !mode; if (mode) audioInit(); }
    if (!mode) return;
    if (e.code === 'ArrowRight') { tap = 1; step(1); }
    if (e.code === 'ArrowLeft') { tap = 1; step(-1); }
    if (e.code === 'KeyP' || (e.code === 'Space' && J.panelOpen)) { e.preventDefault(); tap = 1; $('y').click(); }
  });
  function audioInit() {
    if (!ac) { ac = new AudioContext(); an = ac.createAnalyser(); an.fftSize = 512; data = new Uint8Array(256); ac.createMediaElementSource(audio).connect(an); an.connect(ac.destination); }
    ac.resume();
  }
  const shown = () => { const q = $('s').value.toLowerCase(); return tracks.filter(t => `${t.name} ${t.artist} ${t.list}`.toLowerCase().includes(q)); };
  function list() {
    $('l').replaceChildren(...shown().map(t => {
      const d = document.createElement('div'); d.textContent = `${t.name} · ${t.artist || 'Desconocido'}`;
      if (tracks[cur] === t) d.className = 'on'; d.onclick = () => play(t); return d;
    }));
  }
  function add(t) { tracks.push(t); save(t); list(); if (cur < 0) play(t); }
  $('m').onchange = e => [...e.target.files].forEach(f => {
    const p = f.name.replace(/\.[^.]+$/, '').split(' - ');
    add({ id: f.name + f.size, type: 'mp3', blob: f, artist: p.length > 1 ? p.shift() : '', name: p.join(' - '), list: '', emo: '' });
  });
  $('u').onchange = e => {
    const id = e.target.value.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];
    if (!id) return say('Ese enlace de YouTube no es válido.');
    add({ id, type: 'yt', name: 'Video de YouTube', artist: '', list: '', emo: '' }); e.target.value = '';
  };

  /* ---------- Reproducción ---------- */
  function withYT(fn) {
    if (ytReady) return fn();
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player('mpyt', { width: 200, height: 200, events: {
        onReady: () => { ytReady = true; fn(); },
        onStateChange: e => {
          const t = tracks[cur]; if (t?.type !== 'yt') return;
          playing = e.data === 1; if (e.data === 0) step(1);
          const d = yt.getVideoData();
          if (playing && d.title && t.name === 'Video de YouTube') { t.name = d.title; t.artist = d.author; save(t); info(); list(); }
        },
        onError: () => say('YouTube no permite reproducirlo aquí. Abre el juego desde un servidor local, no como archivo.')
      } });
    };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => say('Sin conexión con YouTube. Los MP3 siguen funcionando.'); document.head.append(s);
  }
  function info() {
    const t = tracks[cur]; $('n').textContent = t.name; $('a').textContent = t.artist; $('e').value = emo; $('g').value = t.list; const q = document.getElementById('mpq'); if (q) q.value = t.world || '';
    $('c').style.background = t.type === 'yt' ? `url(https://i.ytimg.com/vi/${t.id}/hqdefault.jpg) center/cover` : `linear-gradient(135deg,${EMO[emo][0]},${EMO[emo][1]})`;
    if (t.genre) $('a').textContent = `${t.artist} · ${t.genre}`;
    poster(t); genre(t);
  }
  // Género según el catálogo de iTunes (JSONP: funciona en GitHub Pages sin claves).
  const MOODS = [[/reggaet|urbano|dance|electr|house|edm/i, 'euforia'], [/mexican|regional|banda|corrido|ranchera/i, 'nostalgia'], [/bolero|balad|r&b|soul/i, 'amor'], [/blues|emo/i, 'tristeza'],
    [/classical|cl[aá]sica|ambient|new age|jazz/i, 'tranquilidad'], [/metal|rock|hip|rap/i, 'euforia'], [/alternativ|indie/i, 'nostalgia'], [/soundtrack|banda sonora/i, 'misterio'], [/salsa|cumbia|bachata|merengue|tropical|pop|reggae/i, 'felicidad']];
  function genre(t) {
    if (t.genre !== undefined || t.name === 'Video de YouTube') return;
    t.genre = '';
    const who = t.type === 'yt' && / [-–—] /.test(t.name) ? '' : t.artist.replace(/ - Topic$|VEVO$/i, '');
    const term = `${who} ${t.name.split('|')[0].replace(/[-–—]/g, ' ')}`.replace(/\(.*?\)|\[.*?\]|official|video|oficial|letra|lyrics|audio/gi, ' ').trim();
    const fn = 'genero' + Date.now(), sc = document.createElement('script');
    const end = () => { delete window[fn]; sc.remove(); };
    window[fn] = data => {
      end(); const g = data.results?.[0]?.primaryGenreName;
      if (!g) return say('No encontré el género. Elige la emoción a mano.');
      t.genre = g; const mood = MOODS.find(m => m[0].test(g))?.[1];
      if (mood && !t.emo) { t.emo = mood; if (tracks[cur] === t) { emo = mood; stats = null; compose(t); } }
      save(t); if (tracks[cur] === t) { info(); say(`Género: ${g}. Puedes cambiar la emoción.`); }
    };
    sc.onerror = () => { end(); delete t.genre; say('No pude consultar el género (sin conexión).'); };
    sc.src = `https://itunes.apple.com/search?media=music&entity=song&limit=1&country=mx&term=${encodeURIComponent(term)}&callback=${fn}`;
    document.head.append(sc);
  }
  let stats, lines = [], line = -1;
  function play(t) {
    cur = tracks.indexOf(t); audio.pause(); if (ytReady) yt.stopVideo(); playing = false; say('');
    emo = t.emo || 'tranquilidad'; lines = t.lyrics || []; line = -1; stats = t.emo ? null : { n: 0, e: 0, low: 0, hi: 0, beats: 0, prev: 0, time: 0 };
    if (t.type === 'mp3') {
      audioInit();
      URL.revokeObjectURL(url); audio.src = url = URL.createObjectURL(t.blob);
      audio.volume = $('v').value / 100; audio.play().catch(() => say('Pulsa ▶ para empezar.'));
    } else {
      if (!t.emo) say('YouTube no deja analizar su audio: elige tú la emoción.');
      withYT(() => { if (tracks[cur] === t) { yt.setVolume(+$('v').value); yt.loadVideoById(t.id); } });
    }
    info(); list(); compose(t);
  }
  function step(d) { const l = shown(); if (l.length) play(l[(l.indexOf(tracks[cur]) + d + l.length) % l.length]); }
  audio.onplay = () => playing = true; audio.onpause = () => playing = false; audio.onended = () => step(1);
  const isYT = () => tracks[cur]?.type === 'yt';
  const now = () => isYT() ? (ytReady ? yt.getCurrentTime() : 0) : audio.currentTime;
  const dur = () => (isYT() ? (ytReady ? yt.getDuration() : 0) : audio.duration) || 0;
  $('y').onclick = () => {
    if (cur < 0) return step(1);
    if (isYT()) { if (ytReady) playing ? yt.pauseVideo() : yt.playVideo(); } else audio.paused ? audio.play() : audio.pause();
  };
  $('b').onclick = () => step(-1); $('f').onclick = () => step(1); $('s').oninput = list;
  $('v').oninput = e => { audio.volume = e.target.value / 100; if (ytReady) yt.setVolume(+e.target.value); };
  $('p').oninput = e => { const s = e.target.value / 1000 * dur(); if (isYT()) { if (ytReady) yt.seekTo(s, true); } else audio.currentTime = s; };
  $('e').onchange = e => { const t = tracks[cur]; if (!t) return; t.emo = emo = e.target.value; stats = null; save(t); info(); compose(t); };
  $('g').onchange = e => { const t = tracks[cur]; if (t) { t.list = e.target.value; save(t); list(); } };

  /* ---------- Letras sincronizadas (solo las que aporta la persona) ---------- */
  $('r').onchange = async e => { const f = e.target.files[0]; if (f) lyrics(await f.text(), /\.lrc$/i.test(f.name)); };
  $('k').onclick = () => lyrics($('x').value, true);
  $('z').onchange = e => {
    const t = tracks[cur]; if (!t) return;
    t.timeline = [...e.target.value.toLowerCase().matchAll(/(\d+):(\d\d)\s+([a-z]+)/g)].filter(m => EMO[m[3]]).map(m => ({ a: m[1] * 60 + +m[2], e: m[3] })).sort((a, b) => a.a - b.a);
    stats = null; save(t); say(`${t.timeline.length} cambios de emoción guardados.`);
  };
  function lyrics(raw, lrc) {
    const t = tracks[cur]; if (!t) return say('Elige primero una canción.');
    const out = [], sec = s => s.replace(',', '.').split(':').reduce((a, v) => a * 60 + +v, 0);
    const text = raw.replace(/\r/g, '');
    if (lrc) {
      text.split('\n').forEach(r => { const words = r.replace(/\[[^\]]*\]/g, '').trim(); for (const m of r.matchAll(/\[(\d+:\d+(?:\.\d+)?)\]/g)) out.push({ a: sec(m[1]), text: words }); });
      out.sort((a, b) => a.a - b.a).forEach((l, i) => l.z = out[i + 1]?.a ?? l.a + 6);
    } else text.split('\n\n').forEach(b => {
      const r = b.split('\n'), i = r.findIndex(x => x.includes('-->')); if (i < 0) return;
      const [a, z] = r[i].split('-->').map(x => sec(x.trim().split(' ')[0]));
      out.push({ a, z, text: r.slice(i + 1).join(' ').replace(/<[^>]+>/g, '') });
    });
    t.lyrics = lines = out; line = -1; save(t); say(out.length ? `${out.length} frases cargadas.` : 'No encontré tiempos en ese archivo.');
  };
  const texture = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
  const lyricScene = new T.Scene(), rig = new T.Group(), words = []; lyricScene.add(rig);
  const cfg = Object.assign({ size: 1, y: -.1, d: 5.5 }, JSON.parse(localStorage.getItem('jardin-letra') || '{}'));
  function sprite(text) {
    const c = document.createElement('canvas').getContext('2d'), font = '600 76px Jost, system-ui, sans-serif'; c.font = font;
    const rows = ['']; for (const w of text.split(/\s+/)) { const n = (rows[rows.length - 1] + ' ' + w).trim(); if (c.measureText(n).width > 1100 && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = n; }
    const width = Math.max(...rows.map(x => c.measureText(x).width)) + 120, height = rows.length * 100 + 60;
    const map = texture(width, height, x => { x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      rows.forEach((row, i) => { const y = 80 + i * 100; x.shadowColor = '#000c'; x.shadowBlur = 24; x.lineWidth = 11; x.strokeStyle = '#1a1020dd'; x.strokeText(row, width / 2, y);
        x.shadowColor = EMO[emo][2]; x.shadowBlur = 18; x.fillStyle = '#fff'; x.fillText(row, width / 2, y); }); });
    const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, opacity: 0, depthTest: false, toneMapped: false })); s.userData = { w: width, h: height }; rig.add(s); return s;
  }
  function showLine(i) {
    words.forEach(w => w.slot = 9);
    [-1, 0, 1].forEach(k => { const l = lines[i + k]; if (i >= 0 && l?.text) words.push({ s: sprite(l.text), slot: k, age: 0, fresh: true }); });
  }
  function drawLyrics(dt) {
    const speed = { euforia: 9, felicidad: 7, tristeza: 2.5, soledad: 2.5 }[emo] || 4, k = 1 - Math.exp(-dt * speed);
    const view = 2 * Math.tan(camera.fov * Math.PI / 360) * cfg.d * camera.aspect;
    for (let i = words.length - 1; i >= 0; i--) {
      const o = words[i], u = o.s.userData, gone = o.slot === 9; o.age += dt;
      const px = Math.min(.0062 * cfg.size * (o.slot ? .55 : 1), view * .9 / u.w);
      const y = cfg.y - (gone ? -1.3 : o.slot * .62) * cfg.size + Math.sin(o.age * 1.4) * .025;
      if (o.fresh) { o.s.position.set(0, y - .5, -cfg.d - 1); o.fresh = false; }
      o.s.position.lerp(tmpV.set(0, y, -cfg.d), k);
      const beat = o.slot || emo !== 'euforia' ? 1 : 1 + Math.sin(o.age * 8) * .02; o.s.scale.set(u.w * px * beat, u.h * px * beat, 1);
      o.s.material.opacity += ((gone ? 0 : o.slot ? .38 : 1) - o.s.material.opacity) * k;
      if (gone && o.s.material.opacity < .02) { rig.remove(o.s); o.s.material.map.dispose(); o.s.material.dispose(); words.splice(i, 1); }
    }
  }
  const tmpV = new T.Vector3();
  panel.insertAdjacentHTML('beforeend', `<label>Escenario<select id="mpq"><option value="">Automático</option>${J.WORLDS.map(w => `<option>${w}</option>`)}</select></label>
  ${[['size', 'Tamaño de letra', .6, 1.6], ['y', 'Altura', -1.2, 1.2], ['d', 'Distancia', 4, 9]].map(([n, l, a, b]) => `<label>${l}<input type="range" data-c="${n}" min="${a}" max="${b}" step=".05" value="${cfg[n]}"></label>`).join('')}`);
  panel.querySelectorAll('[data-c]').forEach(i => i.oninput = () => { cfg[i.dataset.c] = +i.value; localStorage.setItem('jardin-letra', JSON.stringify(cfg)); });
  panel.insertAdjacentHTML('beforeend', `<label>Física<select id="mph"><option value="">Según el escenario</option>${J.LAWS.map(w => `<option>${w}</option>`)}</select></label>`);
  $('h').onchange = e => { J.phys.force = e.target.value; e.target.blur(); };
  $('q').onchange = e => { const t = tracks[cur]; if (t) { t.world = e.target.value; save(t); } };
  const PICK = { melancolia: ['lagos', 'lagos'], libertad: ['islas', 'islas'], pasion: ['jardin', 'jardin'], rabia: ['ciudad', 'ciudad'], terror: ['noche', 'noche'], psicodelia: ['surreal', 'surreal'], fantasia: ['surreal', 'surreal'], epica: ['montanas', 'montanas'], aventura: ['montanas', 'montanas'], reflexion: ['lagos', 'lagos'], amor: ['jardin', 'islas'], felicidad: ['jardin', 'montanas'], tristeza: ['lagos', 'noche'], desamor: ['noche', 'lagos'], nostalgia: ['lagos', 'ciudad'], soledad: ['noche', 'lagos'], esperanza: ['montanas', 'islas'], tranquilidad: ['bosque', 'lagos'], euforia: ['montanas', 'surreal'], misterio: ['ciudad', 'surreal'] };

  /* ---------- Atmósfera: partículas y objetos ---------- */
  const glyph = kind => texture(64, 64, g => {
    g.fillStyle = '#fff'; g.translate(32, 32); g.beginPath();
    if (kind === 'corazon') { g.moveTo(0, 24); g.bezierCurveTo(-42, -6, -16, -36, 0, -12); g.bezierCurveTo(16, -36, 42, -6, 0, 24); }
    else if (kind === 'gota') g.ellipse(0, 0, 3, 28, 0, 0, TAU);
    else if (kind === 'petalo') g.ellipse(0, 0, 12, 24, .7, 0, TAU);
    else g.arc(0, 0, 14, 0, TAU);
    g.shadowColor = '#fff'; g.shadowBlur = 8; g.fill();
  });
  const N = 900, pos = new Float32Array(N * 3).map((_, i) => i % 3 === 1 ? Math.random() * 14 : Math.random() * 40 - 20);
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
  const pm = new T.PointsMaterial({ size: .16, transparent: true, opacity: 0, depthWrite: false });
  const points = new T.Points(pg, pm); points.frustumCulled = false; scene.add(points);
  const heart = new T.Shape(); heart.moveTo(0, -.5); heart.bezierCurveTo(-.9, .1, -.4, .8, 0, .3); heart.bezierCurveTo(.4, .8, .9, .1, 0, -.5);
  const G = {
    corazon: () => new T.ExtrudeGeometry(heart, { depth: .15, bevelSize: .05, bevelThickness: .05 }),
    cristal: () => new T.TetrahedronGeometry(.55), gota: () => new T.SphereGeometry(.12, 12, 8).scale(1, 2.4, 1),
    foto: () => new T.BoxGeometry(.9, 1.1, .03), orbe: () => new T.SphereGeometry(.16, 16, 12),
    flor: () => new T.TorusKnotGeometry(.28, .09, 64, 8, 2, 5), anillo: () => new T.TorusGeometry(1, .04, 8, 48),
    onda: () => new T.TorusGeometry(1.4, .015, 6, 64).rotateX(Math.PI / 2), forma: () => new T.TorusKnotGeometry(.7, .12, 90, 10, 3, 7),
    silueta: () => new T.CylinderGeometry(.14, .34, 1.7, 10)
  };
  let groups = [];
  function compose(t) { // cada canción: misma emoción, composición propia según su semilla
    const r = rng(hash(t.id + emo)), kind = EMO[emo][7], g = new T.Group(), c = new T.Color(EMO[emo][2]).offsetHSL(r() * .12 - .06, 0, 0);
    const geo = G[kind](), mat = new T.MeshStandardMaterial({ color: kind === 'silueta' ? 0x07070d : c, emissive: kind === 'silueta' ? 0x000000 : c, emissiveIntensity: .45, roughness: .25, transparent: true, opacity: .9 });
    const n = kind === 'silueta' ? 3 : 14 + Math.floor(r() * 14), ground = kind === 'silueta' || kind === 'onda';
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(geo, mat), a = r() * TAU, d = (kind === 'silueta' ? 16 : 5) + r() * 18;
      const x = camera.position.x + Math.cos(a) * d, z = camera.position.z + Math.sin(a) * d;
      m.position.set(x, groundY(x, z) + (ground ? (kind === 'onda' ? .2 : .85) : 1 + r() * 4), z); m.rotation.y = r() * TAU; m.userData = { y: m.position.y, p: r() * TAU, s: .5 + r() * .8 };
      if (kind === 'silueta') { const head = new T.Mesh(new T.SphereGeometry(.18, 12, 8), mat); head.position.y = 1.02; m.add(head); m.userData.s = 1; }
      m.scale.setScalar(.001); g.add(m);
    }
    portal.material.color.copy(c); warp = 0;
    groups.forEach(o => o.on = false); groups.push({ g, geo, mat, w: 0, on: true }); scene.add(g);
    pm.map = glyph(EMO[emo][6]); pm.color.set(c); pm.needsUpdate = true;
  }

  /* ---------- Reproductor como objeto del mundo ---------- */
  const screen = document.createElement('canvas'); screen.width = 256; screen.height = 384;
  const screenTex = new T.CanvasTexture(screen); screenTex.encoding = T.sRGBEncoding;
  function poster(t) {
    const g = screen.getContext('2d'); g.fillStyle = '#140d1c'; g.fillRect(0, 0, 256, 384);
    g.fillStyle = EMO[emo][1]; g.fillRect(20, 20, 216, 180); g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = '24px serif'; g.fillText(t ? t.name.slice(0, 20) : 'Jardín Eterno', 128, 240, 230); g.font = '18px serif'; g.fillText(t ? t.artist : 'Pulsa M', 128, 270, 230);
    g.strokeStyle = '#fff8'; g.lineWidth = 3; g.beginPath(); g.arc(128, 325, 34, 0, TAU); g.stroke(); screenTex.needsUpdate = true;
  }
  poster();
  const flat = c => new T.MeshBasicMaterial({ color: c, toneMapped: false });
  const part = (parent, geo, c, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, flat(c)); o.position.set(x, y, z); parent.add(o); return o; };
  const device = new T.Group(), phones = new T.Group(); rig.add(device, phones);
  part(device, new T.BoxGeometry(.34, .54, .04), 0xb9a6d4);
  const face = new T.Mesh(new T.PlaneGeometry(.3, .45), new T.MeshBasicMaterial({ map: screenTex, toneMapped: false })); face.position.set(0, .025, .022); device.add(face);
  part(device, new T.SphereGeometry(.09, 16, 12), 0xb87f6c, .13, -.33, -.03).scale.set(1, 1.5, .8);
  const thumb = part(device, new T.CylinderGeometry(.028, .035, .2, 10), 0xc68c78, .1, -.24, .03); thumb.rotation.z = .7;
  part(phones, new T.TorusGeometry(.42, .025, 10, 48, Math.PI), 0x2b2236);
  [-.42, .42].forEach(x => part(phones, new T.CylinderGeometry(.11, .11, .09, 24).rotateZ(Math.PI / 2), 0xd8a0c0, x, -.03));
  const portal = part(rig, new T.TorusGeometry(3, .08, 12, 80), 0xffffff); portal.material.transparent = true; portal.visible = false;
  const wave = new T.Mesh(new T.RingGeometry(.92, 1, 64).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); scene.add(wave);
  let warp = 1, waveAge = 1, drawn = 0;
  const ease = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
  function ritual(dt, t, bass) {
    const before = seq; seq = Math.min(1, Math.max(0, seq + (mode ? dt : -dt) / 4));
    if (before < 1 && seq === 1) { if (cur < 0) { if (tracks.length) step(1); else say('Pulsa L y añade una canción.'); } else if (!playing) $('y').click(); }
    if (before === 1 && seq < 1 && playing) $('y').click();
    const up = ease(0, .35, seq), dock = ease(.85, 1, seq), on = ease(.5, .9, seq);
    tap = Math.max(0, tap - dt * 4);
    device.visible = seq > 0; device.position.set(.25 * (1 - up) + .62 * dock * Math.min(1, camera.aspect), -1.2 + .95 * up - .2 * dock, -1.1);
    device.rotation.set(-.15, -.25 * dock, .6 * (1 - up)); device.scale.setScalar(1 - .3 * dock);
    thumb.position.z = .03 - .025 * Math.max(tap, seq > .35 && seq < .55 ? Math.sin((seq - .35) * 5 * Math.PI) : 0);
    phones.visible = on > 0 && on < 1; phones.position.set(0, -1 + 1.9 * on, -1.3 + 1.1 * ease(.75, .9, seq));
    const fov = 74 - 7 * ease(.5, 1, seq); if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    warp += dt / 3; portal.visible = warp < 1; portal.position.z = -30 + 31 * warp; portal.rotation.z = warp * 3; portal.material.opacity = 1 - warp * warp;
    waveAge += dt; if (bass > .55 && waveAge > .45) { waveAge = 0; wave.position.set(camera.position.x, groundY(camera.position.x, camera.position.z) + .35, camera.position.z); }
    wave.scale.setScalar(1 + waveAge * 12); wave.material.opacity = Math.max(0, .5 - waveAge * .5) * seq;
    drawn += dt; if (seq > 0 && cur >= 0 && drawn > .25) { drawn = 0; poster(tracks[cur]); const g = screen.getContext('2d'); g.fillStyle = '#f18aae'; g.fillRect(20, 292, 216 * (dur() ? now() / dur() : 0), 4); g.fillStyle = '#fff'; g.fillText(`←   P ${playing ? '❚❚' : '▶'}   →`, 128, 368); screenTex.needsUpdate = true; }
  }

  /* ---------- Actualización por fotograma ---------- */
  const top = new T.Color(EMO[emo][0]), hor = new T.Color(EMO[emo][1]), tmp = new T.Color(), m = { w: 0, fog: 0, light: 1, vy: 0 };
  return {
    update(dt, t, sky, light, sun, hemi) {
      const e = EMO[emo], k = 1 - Math.exp(-dt / 2.5); // transición de unos 8 s
      let bass = 0, high = 0;
      if (playing && !isYT() && an) {
        an.getByteFrequencyData(data);
        const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += data[i]; return s / (b - a) / 255; };
        bass = avg(1, 8); high = avg(50, 160);
        if (stats) { // estimación orientativa con los primeros 20 s
          const level = avg(1, 160); stats.n++; stats.time += dt; stats.e += level; stats.low += bass; stats.hi += high;
          if (bass - stats.prev > .08) stats.beats++; stats.prev = bass;
          if (stats.time > 20) {
            const en = stats.e / stats.n, bpm = stats.beats / stats.time * 60, bright = stats.hi / (stats.low || 1);
            emo = en > .42 ? (bpm > 100 ? 'euforia' : 'felicidad') : en > .27 ? (bpm > 95 ? 'esperanza' : bright > .3 ? 'amor' : 'nostalgia') : bright > .3 ? 'tranquilidad' : 'tristeza';
            tracks[cur].emo = emo; save(tracks[cur]); stats = null; info(); compose(tracks[cur]); say(`Emoción estimada: ${emo}. Puedes corregirla.`);
          }
        }
      }
      J.phys.bass = bass; J.mood = { emo, playing, song: tracks[cur]?.id, line, text: lines[line]?.text }; ritual(dt, t, bass);
      const part2 = tracks[cur]?.timeline?.filter(x => x.a <= now()).pop();
      if (part2 && part2.e !== emo) { emo = part2.e; info(); compose(tracks[cur]); }
      m.w += ((playing && seq === 1 ? 1 : 0) - m.w) * k; top.lerp(tmp.set(e[0]), k); hor.lerp(tmp.set(e[1]), k);
      m.fog += (e[3] - m.fog) * k; m.light += (e[4] - m.light) * k; m.vy += (e[5] - m.vy) * k;
      const w = m.w, pulse = 1 + bass * .18;
      sky.uTop.value.lerp(top, w * .85); sky.uHorizon.value.lerp(hor, w * .85);
      scene.background.lerp(top, w * .85); scene.fog.color.lerp(hor, w * .7); light.fogColor.copy(scene.fog.color);
      light.fogDensity = Math.max(.004, light.fogDensity + m.fog * w);
      const lum = 1 + (m.light - 1) * w; sun.intensity *= lum * (1 + bass * .12 * w); hemi.intensity *= lum;
      pm.opacity = w * .85; pm.size = .14 + high * .2;
      for (let i = 0; i < N; i++) {
        let y = pos[i * 3 + 1] + m.vy * (J.phys.g < 0 ? -1 : J.phys.g < .05 ? .05 : 1) * dt * J.phys.ts; pos[i * 3 + 1] = (y % 14 + 14) % 14;
        pos[i * 3] += Math.sin(t * .6 + i) * dt * .25;
      }
      pg.attributes.position.needsUpdate = true; points.position.set(camera.position.x, camera.position.y - 4, camera.position.z);
      groups = groups.filter(o => {
        o.w += ((o.on ? w : 0) - o.w) * k; o.mat.opacity = o.w * .9; o.mat.emissiveIntensity = .35 + bass * .6;
        o.g.children.forEach(c => { const u = c.userData; c.scale.setScalar(Math.max(.001, u.s * o.w * pulse)); c.position.y = u.y + Math.sin(t * .5 + u.p) * .2; if (!u.still) c.rotation.y += dt * .15; });
        if (!o.on && o.w < .01) { scene.remove(o.g); o.g.traverse(c => c.geometry?.dispose()); o.mat.dispose(); return false; }
        return true;
      });
      if (cur >= 0) {
        const s = now(), d = dur(), f = x => `${x / 60 | 0}:${String(x % 60 | 0).padStart(2, '0')}`;
        $('t').textContent = `${f(s)} / ${f(d)}`; if (d && document.activeElement !== $('p')) $('p').value = s / d * 1000;
        const i = lines.findIndex(l => s >= l.a && s < l.z);
        if (i !== line) { line = i; if (i >= 0) showLine(i); }
      }
      drawLyrics(dt);
      const track = tracks[cur];
      J.mundos.go(seq === 1 && track ? track.world || PICK[emo][hash(track.id) % 2] : 'jardin', track ? hash(track.id) : 0);
    },
    overlay() { rig.position.copy(camera.position); rig.quaternion.copy(camera.quaternion); const auto = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); renderer.render(lyricScene, camera); renderer.autoClear = auto; }
  };
};
})();
