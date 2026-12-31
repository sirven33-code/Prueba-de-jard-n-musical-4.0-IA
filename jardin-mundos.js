/* Jardín Eterno — ocho dimensiones 3D */
(() => {
'use strict';
const J = window.Jardin, T = window.THREE, TAU = Math.PI * 2;
J.WORLDS = ['jardin','bosque','lagos','montanas','islas','ciudad','surreal','noche'];
J.Mundos = (scene, groundY) => {
  const W = J.W, built = {}, C = c => new T.Color(c);
  let seed = 1; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const std = o => new T.MeshStandardMaterial(Object.assign({ roughness: .85, envMapIntensity: .4 }, o));
  const mesh = (g, geo, mat, x, y, z, cast = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const rough = (geo, amt, f) => { const p = geo.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = J.fbm(v.x * f + v.y * f * .7 + 9, v.z * f - v.y * f * .4 + 9, 64, 5); v.x *= 1 + (n - .5) * amt; v.z *= 1 + (n - .5) * amt; p.setXYZ(i, v.x, v.y + (n - .5) * amt * (v.y < 0 ? 4 : .6), v.z); } geo.computeVertexNormals(); return geo; };
  const tiled = (t, n) => { const c = t.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(n, n); c.needsUpdate = true; return c; };
  const rock = std({ map: tiled(W.tex.rock.map, 5), normalMap: tiled(W.tex.rock.normalMap, 5), color: 0x9a8676 });
  const turf = std({ map: tiled(W.tex.turf.map, 6), color: 0xc5d6a0 });
  const spot = (min, max) => { const a = r() * TAU, d = min + r() * (max - min); return [Math.cos(a) * d, Math.sin(a) * d - 10]; };
  function forest(g, n, min, max, s0, s1) {
    const tree = J.treeGeometry(5, false, 1), o = new T.Object3D();
    const wood = new T.InstancedMesh(tree.wood, W.bark, n), crown = new T.InstancedMesh(tree.crown, W.green.mat, n);
    for (let i = 0; i < n; i++) { const [x, z] = spot(min, max), s = s0 + r() * (s1 - s0); o.position.set(x, groundY(x, z) - .1, z); o.rotation.y = r() * TAU; o.scale.set(s, s * (1 + r() * .4), s); o.updateMatrix(); wood.setMatrixAt(i, o.matrix); crown.setMatrixAt(i, o.matrix); }
    [wood, crown].forEach(m => m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3)); wood.castShadow = crown.castShadow = true; crown.customDepthMaterial = W.green.depth; wood.frustumCulled = crown.frustumCulled = false; g.add(wood, crown);
  }
  const fall = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t; varying vec2 u; float h(float x){return fract(sin(x*91.7)*437.5);} void main(){float c=floor(u.x*28.);float s=fract(u.y*(2.+h(c))+t*(.8+h(c+3.))+h(c));float edge=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x);float a=edge*(.08+.42*s*s*s)*smoothstep(0.,.25,u.y);gl_FragColor=vec4(mix(vec3(.55,.75,.9),vec3(1.),s),a);}' });
  const make = {
    jardin() {},
    bosque(g) { forest(g, 230, 11, 75, 1.3, 2.4); },
    lagos(g) { const geo = new T.PlaneGeometry(236, 236, 1, 1).rotateX(-Math.PI / 2); geo.setAttribute('aDepth', new T.Float32BufferAttribute([1.5,1.5,1.5,1.5], 1)); mesh(g, geo, W.water.material, 0, 1.05, 0, false).userData.lake = true; },
    montanas(g) {
      for (let i = 0; i < 16; i++) { const [x, z] = spot(45, 105), h = 14 + r() * 24, w = 14 + r() * 16; mesh(g, rough(new T.ConeGeometry(w, h, 64, 24), .45, .12), i % 3 ? turf : rock, x, h * .4, z); }
      forest(g, 40, 12, 45, .7, 1.2);
    },
    islas(g) {
      for (let i = 0; i < 9; i++) {
        const [x, z] = spot(18, 70), s = 6 + r() * 6, y = 10 + r() * 16, I = new T.Group(); I.position.set(x, y, z); I.userData.bob = r() * TAU; g.add(I);
        mesh(I, rough(new T.ConeGeometry(s, s * 1.7, 48, 20).rotateX(Math.PI), .4, .5), rock, 0, -s * .85, 0);
        mesh(I, new T.SphereGeometry(s * 1.02, 48, 12, 0, TAU, 0, Math.PI / 2).scale(1, .18, 1), turf, 0, -.1, 0);
        const tr = J.treeGeometry(11, true, 1); [tr.wood, tr.crown].forEach((geo, k) => mesh(I, geo, k ? W.blossom.mat : W.bark, 0, s * .1, 0).scale.setScalar(s * .13));
        mesh(I, new T.PlaneGeometry(s * .35, y + 2, 1, 1), fall, 0, -(y + 2) / 2, s * .98, false);
      }
    },
    ciudad(g) {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#8d8590'; x.fillRect(0, 0, 256, 256);
      const e = c.cloneNode(), q = e.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 64; i++) { const px = i % 8 * 32 + 8, py = (i / 8 | 0) * 32 + 6; x.fillStyle = '#1d2030'; x.fillRect(px, py, 16, 22); if (r() < .22) { q.fillStyle = '#ffc77a'; q.fillRect(px, py, 16, 22); } }
      const tex = k => { const t = new T.CanvasTexture(k); t.encoding = T.sRGBEncoding; return t; };
      const wall = std({ map: tex(c), emissiveMap: tex(e), emissive: 0xffffff, emissiveIntensity: .9 }), trim = std({ color: 0x55505c });
      for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, z = 20 - (i >> 1) * 6, px = side * (11 + r() * 18), h = 7 + r() * 22, w = 4 + r() * 3, y = groundY(px, z);
        mesh(g, new T.BoxGeometry(w, h, w), [wall, wall, trim, trim, wall, wall], px, y + h / 2 - .5, z); mesh(g, new T.BoxGeometry(w + .5, .4, w + .5), trim, px, y + h - .4, z); }
      for (let z = 20; z > -110; z -= 3) mesh(g, new T.BoxGeometry(8, .1, 3.05), std({ color: 0x121116, roughness: .6 }), 0, groundY(0, z) + .08, z, false);
    },
    surreal(g) {
      const pal = [0xf6b8d8, 0xb8e6d2, 0xcdb6ff, 0xffe1a8].map(c => std({ color: c, roughness: .25, metalness: .35, envMapIntensity: 1 }));
      for (let i = 0; i < 14; i++) mesh(g, new T.TorusGeometry(5 + r() * 3, .45, 20, 80, Math.PI), pal[i % 4], Math.sin(i * .7) * 7, groundY(0, 4 - i * 7), 4 - i * 7);
      for (let i = 0; i < 40; i++) mesh(g, new T.BoxGeometry(3, .25, 1), pal[2], -16 - Math.sin(i * .16) * 6, i * .55, -8 - i * .9);
      for (let i = 0; i < 30; i++) { const [x, z] = spot(14, 55); mesh(g, new T.SphereGeometry(.4 + r() * 1.6, 32, 20), pal[i % 4], x, 3 + r() * 16, z); }
      for (let i = 0; i < 8; i++) { const [x, z] = spot(12, 40), f = J.flowerGeometry(i % J.SPECIES_COUNT, 0); mesh(g, f, W.flower, x, groundY(x, z), z).scale.setScalar(9 + r() * 7); }
    },
    noche(g) {
      const glow = new T.MeshBasicMaterial({ color: new T.Color(3, 2, .9) });
      for (let i = 0; i < 90; i++) { const [x, z] = spot(4, 55), y = groundY(x, z), h = .5 + r() * 1.3; mesh(g, new T.CylinderGeometry(.015, .03, h, 6), rock, x, y + h / 2, z, false); mesh(g, new T.SphereGeometry(.07 + r() * .06, 12, 8), glow, x, y + h, z, false); }
    }
  };
  // cielo alto, horizonte, niebla extra, noche, flores, árboles, planeta, río
  const LOOK = {
    jardin: [null, null, 0, 0, 1, 1, 1, 1], bosque: ['#5d86a8', '#d9e6b0', .006, 0, 0, 1, 0, 1], lagos: ['#7d86c0', '#ffd9c0', -.001, 0, 0, 0, 1, 0],
    montanas: ['#3f7fd0', '#cfe6f5', -.002, 0, 1, 0, 1, 1], islas: ['#6c79c8', '#ffc9d8', 0, 0, 1, 0, 1, 1], ciudad: ['#3a3458', '#c98a7a', .006, 0, 0, 0, 0, 0],
    surreal: ['#8f9bf0', '#ffd0ea', 0, 0, 1, 1, 1, 1], noche: ['#030718', '#202a5c', .002, 1, 1, 1, 1, 1]
  };
  let now = 'jardin', next = 'jardin', p = 1, variant = 0;
  const show = k => {
    const L = LOOK[k]; W.flowers.forEach(m => m.visible = !!L[4]); W.trees.forEach(m => m.visible = !!L[5]); W.planet.visible = !!L[6]; W.water.visible = !!L[7];
    J.waterY = k === 'lagos' ? 1.05 : null;
    for (const n in built) built[n].visible = n === k;
  };
  const build = k => {
    if (built[k]) return; seed = 99 + J.WORLDS.indexOf(k) * 7919; const g = built[k] = new T.Group(); make[k](g); g.visible = false;
    g.traverse(o => o.layers.enable(1)); scene.add(g);
  };
  return {
    get current() { return next; },
    go(k, v = 0) { variant = v; if (k === next || !make[k]) return; if (p < .5) { next = k; build(k); return; } now = next; next = k; build(k); p = 0; },
    update(dt, t, sky, light, sun, hemi) {
      p = Math.min(1, p + dt / 5); fall.uniforms.t.value = t;
      const k = p < .5 ? now : next, L = LOOK[k], veil = Math.sin(p * Math.PI); show(k);
      const g = built[k];
      if (g) { const e = p < .5 ? p * 2 : (1 - p) * 2; g.position.y = k === 'lagos' ? -e * 3 : -e * e * 30; g.children.forEach(o => { if (o.userData.bob !== undefined) o.position.y += Math.sin(t * .5 + o.userData.bob) * dt * .25; }); }
      if (L[0]) {
        const hue = (variant % 7 - 3) * .012;
        sky.uTop.value.lerp(C(L[0]).offsetHSL(hue, 0, 0), L[3] ? 1 : .7); sky.uHorizon.value.lerp(C(L[1]).offsetHSL(hue, 0, 0), L[3] ? 1 : .7);
        light.fogColor.lerp(C(L[1]), L[3] ? 1 : .6); scene.background.copy(sky.uTop.value);
      }
      light.fogDensity += L[2] + veil * .09; scene.fog.density = .0046 + Math.max(0, L[2]) + veil * .06;
      if (L[3]) { sky.uNight.value = 1; sun.intensity = .55; sun.color.set('#8fa8ff'); sun.intensity = .3; hemi.intensity = .25; hemi.color.set("#40508a"); light.night = 1; light.exposure = 1.05; light.rayStrength = 0; W.cloud.color.multiplyScalar(.12); }
    }
  };
};
})();
