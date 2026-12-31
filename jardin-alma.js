/* DREAMVERSE — compañero emocional, ilustraciones y menú principal */
(() => {
'use strict';
const J = window.Jardin, T = window.THREE;
const PET = { felicidad: 'zorro', amor: 'ave', tristeza: 'ciervo', desamor: 'ciervo', melancolia: 'ciervo', nostalgia: 'zorro', soledad: 'zorro', reflexion: 'ciervo', libertad: 'ballena', euforia: 'ballena', epica: 'ave', aventura: 'zorro', esperanza: 'ave', fantasia: 'ciervo', tranquilidad: 'espiritu', misterio: 'espiritu', terror: 'espiritu', psicodelia: 'ballena', pasion: 'ave', rabia: 'zorro' };
const COLOR = { zorro: 0xe8823c, ave: 0x9fd4ff, ciervo: 0xbfd0ff, ballena: 0x5f8fd8, espiritu: 0xd9c2ff };
const ART = {
  aves: 'M20 90Q60 40 100 90Q140 40 180 90M110 160Q140 125 170 160Q200 125 235 160',
  ciervo: 'M70 230L75 170Q70 140 110 135L160 135Q185 130 185 105L190 75L215 85L205 100L195 130Q190 170 175 180L180 230M110 175L105 230M150 175L155 230M190 75Q170 45 180 20M183 50L160 35M195 75Q215 45 205 20M208 48L230 35M30 230Q45 150 35 90M38 140L10 110M37 120L65 85',
  flor: 'M128 240Q118 180 128 120M128 120C60 100 80 20 128 80C176 20 196 100 128 120C90 150 60 100 128 100C196 100 166 150 128 120M126 190Q80 190 75 160Q115 160 126 190M128 175Q175 170 182 140Q140 142 128 175',
  mariposa: 'M128 60L128 190M128 90C60 0 0 90 128 130C40 140 60 240 128 160M128 90C196 0 256 90 128 130C216 140 196 240 128 160M128 62Q110 30 95 28M128 62Q146 30 161 28',
  luna: 'M160 30C40 40 40 210 160 225C100 180 100 80 160 30M200 70L205 90M192 80L213 80M55 60L58 72M50 66L64 66',
  ola: 'M10 170C60 60 190 60 190 140C190 200 110 190 125 140C135 115 165 125 158 148M20 205Q70 175 120 205T240 200',
  montana: 'M10 220L90 80L130 150L170 60L246 220M70 115L90 130L108 112M150 100L170 115L188 98M40 50a20 20 0 1 0 1 0'
};
const WORDS = [[/flor|rosa|jard/i, 'flor'], [/ave|vol|p[aá]jar|cielo/i, 'aves'], [/luna|noche|estrell/i, 'luna'], [/mar\b|ola|r[ií]o|agua|lluvia/i, 'ola'], [/mariposa|sue[ñn]/i, 'mariposa'], [/monta|camino|lejos/i, 'montana']];
const FOR = { amor: ['aves', 'flor'], tristeza: ['ciervo', 'luna'], felicidad: ['flor', 'mariposa'], psicodelia: ['ola', 'mariposa'], libertad: ['aves', 'montana'] };

J.Alma = (scene, camera, groundY) => {
  const cfg = Object.assign({ pet: true, art: true }, JSON.parse(localStorage.getItem('dv-cfg') || '{}'));
  /* ---------- Compañero ---------- */
  let pet, kind, still = 0, size = 0; const last = new T.Vector3(), goal = new T.Vector3();
  function makePet(k) {
    const g = new T.Group(), c = COLOR[k], ghost = k === 'ciervo' || k === 'espiritu';
    const mat = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: ghost ? .5 : .12, roughness: .7, transparent: ghost, opacity: ghost ? .75 : 1 });
    const dark = new T.MeshBasicMaterial({ color: 0x140d18 });
    const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, m = mat) => { const o = new T.Mesh(new T.SphereGeometry(r, 24, 18), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
    const cone = (r, h, x, y, z, rx = 0, rz = 0) => { const o = new T.Mesh(new T.ConeGeometry(r, h, 12), mat); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; g.add(o); return o; };
    g.userData = { wings: [], legs: [], fly: k === 'ave' || k === 'ballena' || k === 'espiritu' };
    if (k === 'espiritu') { ball(.22, 0, 0, 0); for (let i = 1; i < 6; i++) ball(.2 - i * .03, 0, -i * .05, -i * .2); }
    else {
      const whale = k === 'ballena', bird = k === 'ave';
      ball(.3, 0, 0, 0, whale ? 1.3 : .85, whale ? 1.1 : .85, whale ? 2.6 : bird ? 1.3 : 1.6);
      if (!whale) { ball(.2, 0, .3, .45); [-.1, .1].forEach(x => cone(.07, .2, x, .52, .44)); }
      [-.08, .08].forEach(x => ball(.028, whale ? x * 4 : x, whale ? .06 : .34, whale ? .68 : .63, 1, 1, 1, dark));
      if (bird || whale) [-1, 1].forEach(s => { const w = ball(.3, s * .45, 0, 0, 1.5, .1, .7); g.userData.wings.push([w, s]); });
      if (whale) cone(.34, .12, 0, 0, -.9, Math.PI / 2);
      if (k === 'zorro') { cone(.17, .7, 0, .12, -.72, -1.9); cone(.08, .18, 0, .27, .66, Math.PI / 2); }
      if (!bird && !whale) [[-.15, .28], [.15, .28], [-.15, -.28], [.15, -.28]].forEach(([x, z]) => { const l = new T.Mesh(new T.CylinderGeometry(.04, .03, .5, 8), mat); l.position.set(x, -.36, z); l.castShadow = true; g.add(l); g.userData.legs.push(l); });
      if (k === 'ciervo') [-1, 1].forEach(s => { cone(.025, .45, s * .14, .7, .42, 0, -s * .5); cone(.018, .25, s * .27, .75, .42, 0, -s * 1.3); });
      if (whale) g.scale.setScalar(2.2);
    }
    g.userData.base = g.scale.x; return g;
  }
  function companion(dt, t, emo) {
    const want = PET[emo] || 'espiritu';
    if (want !== kind) { size -= dt * 1.5; if (size <= 0) { if (pet) { scene.remove(pet); pet.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } kind = want; pet = makePet(kind); scene.add(pet); pet.position.copy(camera.position); pet.position.z -= 4; size = 0; } }
    else size = Math.min(1, size + dt);
    if (!pet) return;
    const u = pet.userData, c = camera.position, moved = c.distanceTo(last); last.copy(c); still = moved > .01 ? 0 : still + dt;
    const yaw = camera.rotation.y, far = kind === 'ballena' ? 11 : 3.2;
    goal.set(c.x - Math.sin(yaw) * far - Math.cos(yaw) * far * .5, 0, c.z - Math.cos(yaw) * far + Math.sin(yaw) * far * .5);
    const rest = still > 6, hop = (J.phys.bass > .6 ? .2 : 0) + (J.phys.g < .1 ? .7 : 0);
    goal.y = u.fly ? (kind === 'ballena' ? c.y + 4 : c.y - (rest ? .8 : .1)) + Math.sin(t * 1.6) * .25 : groundY(goal.x, goal.z) + (rest ? .35 : .62) + hop;
    const dx = goal.x - pet.position.x, dz = goal.z - pet.position.z, walking = Math.hypot(dx, dz) > .25;
    pet.position.lerp(goal, 1 - Math.exp(-dt * 1.7));
    const look = still > 12 ? Math.atan2(-pet.position.x, -200 - pet.position.z) : walking ? Math.atan2(dx, dz) : Math.atan2(c.x - pet.position.x, c.z - pet.position.z);
    pet.rotation.y += Math.atan2(Math.sin(look - pet.rotation.y), Math.cos(look - pet.rotation.y)) * Math.min(1, dt * 3);
    u.wings.forEach(([w, s]) => w.rotation.z = s * Math.sin(t * (kind === 'ballena' ? 1.5 : 9)) * .5);
    u.legs.forEach((l, i) => l.rotation.x = walking ? Math.sin(t * 9 + (i === 1 || i === 2 ? Math.PI : 0)) * .5 : rest ? 1.3 : 0);
    pet.scale.setScalar(Math.max(.001, u.base * size)); pet.visible = cfg.pet;
  }
  /* ---------- Ilustraciones que se dibujan ---------- */
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d');
  const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
  const sheet = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false })); sheet.scale.set(2.6, 2.6, 1); sheet.visible = false; scene.add(sheet);
  let age = 99, name = 'aves', wait = 3, side = 1, seen = -1, song;
  function start(n) {
    name = n; age = 0; side = -side; wait = 16; const d = new T.Vector3(side * 3.1, .7, -6).applyQuaternion(camera.quaternion); sheet.position.copy(camera.position).add(d);
  }
  function draw(dt, emo) {
    const m = J.mood || {};
    if (cfg.art && m.playing) {
      wait -= dt; const hit = m.line !== seen && m.text && WORDS.find(w => w[0].test(m.text)); seen = m.line;
      if (hit && age > 7) start(hit[1]); else if (wait <= 0 || m.song !== song) { const l = FOR[emo] || Object.keys(ART); start(l[Math.random() * l.length | 0]); }
      song = m.song;
    }
    age += dt; sheet.visible = age < 9; if (!sheet.visible) return;
    const p = Math.min(1, age / 3.5); x.clearRect(0, 0, 512, 512); x.save(); x.scale(2, 2); x.lineCap = x.lineJoin = 'round';
    x.setLineDash([700, 700]); x.lineDashOffset = 700 * (1 - p); x.shadowColor = '#f6a8d8'; x.shadowBlur = 14; x.strokeStyle = '#fff6ea'; x.lineWidth = 3; const path = new Path2D(ART[name]); x.stroke(path);
    x.globalAlpha = .35; x.lineWidth = 9; x.stroke(path); x.restore();
    if (age > 6.5) { const k = (age - 6.5) / 2.5; x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < k * 900; i++) x.fillRect(Math.abs(Math.sin(i * 91.7)) * 512, Math.abs(Math.sin(i * 47.3)) * 512, 22, 22); x.globalCompositeOperation = 'source-over'; }
    sheet.position.y += dt * .08; sheet.material.opacity = Math.min(1, 9 - age); tex.needsUpdate = true;
  }
  /* ---------- Menú principal ---------- */
  const TUTOR = [['Moverte', 'W A S D para caminar, ratón para mirar, Espacio para saltar.'], ['Audífonos', 'M saca el MP3 y los audífonos. Vuelve a pulsarla para guardarlos.'], ['Música', 'L abre la biblioteca: añade MP3 o enlaces de YouTube. Flechas cambian de canción y P pausa.'], ['Letras', 'Carga un archivo LRC, SRT o VTT, o pega la letra con tiempos.'], ['Dimensiones y emociones', 'Cada emoción abre un escenario. Puedes elegir emoción y escenario a mano.'], ['Físicas', 'Al flotar, Espacio sube y C o Shift bajan.'], ['Tu compañero', 'Te sigue, descansa si te detienes, contempla el horizonte y salta con los graves.']];
  document.head.insertAdjacentHTML('beforeend', `<style>#dv{position:fixed;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;overflow:auto;padding:20px;background:radial-gradient(#1b0f2e55,#0b0716d9);color:#fff4ee;text-align:center;font-family:Jost,system-ui,sans-serif}#dv[hidden]{display:none}#welcome{display:none!important}#dv:not([hidden])~#mp{display:none}
  #dv h1{font:300 clamp(34px,8vw,84px) 'Cormorant Garamond',serif;letter-spacing:.3em;margin:0 0 18px;text-shadow:0 0 30px #f6a8d8}#dv button{width:min(320px,90%);padding:12px;border-radius:40px;border:1px solid #fff5;background:#ffffff12;color:inherit;letter-spacing:.15em;cursor:pointer;transition:.3s}#dv button:hover,#dv button:focus-visible{background:#f6a8d844;transform:scale(1.04)}#dvx{max-width:480px;line-height:1.6}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="dv"><h1>DREAMVERSE</h1>${['COMENZAR EXPERIENCIA', 'CÓMO JUGAR', 'BIBLIOTECA MUSICAL', 'PERSONALIZACIÓN', 'CONFIGURACIÓN'].map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}<div id="dvx"></div></div>`);
  const menu = document.getElementById('dv'), box = document.getElementById('dvx'); J.panelOpen = true; let step = 0, playing = false;
  const enter = () => { menu.hidden = true; J.panelOpen = false; document.getElementById('pause').hidden = true; if (!playing) { playing = true; document.getElementById('start').click(); } else document.getElementById('world').requestPointerLock?.(); menu.querySelector('button').textContent = 'VOLVER AL JUEGO'; };
  const button = (text, fn) => { const b = document.createElement('button'); b.textContent = text; b.onclick = fn; box.append(b); };
  function page(i) {
    box.textContent = '';
    if (i === 0) return enter();
    if (i === 1) { const [h, p] = TUTOR[step % TUTOR.length]; box.innerHTML = `<h3>${h}</h3><p>${p}</p>`; button('SIGUIENTE', () => { step++; page(1); }); button('SALTAR', () => box.textContent = ''); }
    if (i === 2) { enter(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyL' })); }
    if (i === 3) [['pet', 'Compañero'], ['art', 'Ilustraciones']].forEach(([k, l]) => button(`${l}: ${cfg[k] ? 'sí' : 'no'}`, () => { cfg[k] = !cfg[k]; localStorage.setItem('dv-cfg', JSON.stringify(cfg)); page(3); }));
    if (i === 4) ['baja', 'media', 'alta'].forEach(q => button(`CALIDAD ${q.toUpperCase()}`, () => location.search = `?calidad=${q}`));
  }
  menu.querySelectorAll('[data-i]').forEach(b => b.onclick = () => page(+b.dataset.i));
  addEventListener('keydown', e => { if (e.code === 'KeyH' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && menu.hidden) { menu.hidden = false; J.panelOpen = true; document.exitPointerLock?.(); document.getElementById('pause').hidden = true; } });
  return { update(dt, t) { const emo = J.mood?.emo || 'tranquilidad'; if (playing) companion(dt, t, emo); draw(dt, emo); } };
};
})();
