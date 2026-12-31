/* Jardín Eterno — DimensionPhysicsManager */
(() => {
'use strict';
const J = window.Jardin, T = window.THREE, TAU = Math.PI * 2;
// g: gravedad (1 normal, <0 invertida) · speed · accel: respuesta · wind · ts: tiempo ambiental · water · orbit
const BASE = { g: 1, speed: 1, accel: 14, wind: 0, ts: 1, water: 0, orbit: 0 };
const LAWS = {
  normal: {}, lento: { ts: .2, g: .8 }, agua: { g: .12, speed: .45, accel: 2.5, water: 1, ts: .6 },
  viento: { wind: 1 }, lunar: { g: .3, accel: 5 }, invertida: { g: -.2, speed: .8, accel: 4 },
  surreal: { g: .1, orbit: 1, accel: 4, ts: .7 }, cero: { g: 0, speed: .65, accel: 1.8, ts: .5 }
};
const BY_WORLD = { jardin: 'normal', bosque: 'lento', lagos: 'agua', montanas: 'viento', islas: 'lunar', ciudad: 'invertida', surreal: 'surreal', noche: 'cero' };
J.LAWS = Object.keys(LAWS);
J.phys = Object.assign({ time: 0, force: '', law: 'normal', bass: 0 }, BASE);

J.Physics = (scene, camera, groundY) => {
  const P = J.phys, o = new T.Object3D();
  const petal = new T.CircleGeometry(.09, 8).scale(1, .6, 1);
  const sets = [
    { n: 80, geo: new T.DodecahedronGeometry(.13), mat: new T.MeshStandardMaterial({ map: J.W.tex.rock.map, roughness: .9 }), lift: .08 },
    { n: 180, geo: petal, mat: new T.MeshStandardMaterial({ color: 0xf6a8c4, emissive: 0x3a1522, side: T.DoubleSide }), lift: .01 }
  ].map((s, k) => {
    s.mesh = new T.InstancedMesh(s.geo, s.mat, s.n); s.mesh.frustumCulled = false; s.mesh.castShadow = !k; scene.add(s.mesh);
    s.items = Array.from({ length: s.n }, () => {
      const x = camera.position.x + (Math.random() - .5) * 28, z = camera.position.z + (Math.random() - .5) * 28;
      return { p: new T.Vector3(x, groundY(x, z) + s.lift, z), v: new T.Vector3(), h: .6 + Math.random() * 6, a: Math.random() * TAU, s: .5 + Math.random() };
    });
    return s;
  });
  const ripple = new T.Mesh(new T.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0, depthWrite: false })); scene.add(ripple);
  let age = 0, beat = 0;
  return {
    update(dt) {
      const law = P.force || BY_WORLD[J.mundos.current] || 'normal', target = Object.assign({}, BASE, LAWS[law]), k = 1 - Math.exp(-dt / 1.6);
      P.law = law; for (const key in BASE) P[key] += (target[key] - P[key]) * k;
      const adt = dt * P.ts; P.time += adt;
      const windX = P.wind * (2.2 + Math.sin(P.time * .7) * 1.4), windZ = P.wind * Math.sin(P.time * .31);
      P.windX = windX; P.windZ = windZ;
      beat -= dt; const kick = P.bass > .6 && beat <= 0; if (kick) beat = .7;
      const c = camera.position;
      for (const s of sets) {
        s.items.forEach((d, i) => {
          const floor = groundY(d.p.x, d.p.z) + s.lift, above = d.p.y - floor, light = s.lift < .05 ? 1 : .35;
          if (P.g > .5) d.v.y -= 9 * (s.lift < .05 ? .2 : 1) * P.g * adt;
          else d.v.y += ((P.g < -.05 ? d.h * 1.4 : d.h) - above) * .7 * adt; // flota hacia su altura
          d.v.x += windX * light * adt; d.v.z += windZ * light * adt;
          if (P.orbit > .05) { const dx = d.p.x - c.x, dz = d.p.z - c.z, r = Math.hypot(dx, dz) || 1; d.v.x += (-dz / r * 3 - dx / r * (r - 7) * .5) * P.orbit * adt; d.v.z += (dx / r * 3 - dz / r * (r - 7) * .5) * P.orbit * adt; }
          if (kick) { const dx = d.p.x - c.x, dz = d.p.z - c.z, r = Math.hypot(dx, dz) || 1; if (r < 10) { d.v.x += dx / r * 1.2; d.v.z += dz / r * 1.2; d.v.y += 1.2; } }
          d.v.multiplyScalar(Math.exp(-adt * (above < .02 && P.g > .5 ? 6 : .8))).clampLength(0, 8);
          d.p.addScaledVector(d.v, adt);
          const low = groundY(d.p.x, d.p.z) + s.lift; if (d.p.y < low) { d.p.y = low; d.v.y = 0; }
          if (Math.abs(d.p.x - c.x) > 16) { d.p.x = c.x - Math.sign(d.p.x - c.x) * 15; d.p.y = groundY(d.p.x, d.p.z) + s.lift; d.v.set(0, 0, 0); }
          if (Math.abs(d.p.z - c.z) > 16) { d.p.z = c.z - Math.sign(d.p.z - c.z) * 15; d.p.y = groundY(d.p.x, d.p.z) + s.lift; d.v.set(0, 0, 0); }
          o.position.copy(d.p); const spin = d.a + (d.p.y - floor) * .8; o.rotation.set(spin, spin * 1.3, 0); o.scale.setScalar(d.s); o.updateMatrix(); s.mesh.setMatrixAt(i, o.matrix);
        });
        s.mesh.instanceMatrix.needsUpdate = true;
      }
      age = (age + dt) % 1.4; ripple.position.set(c.x, c.y - 1.2, c.z); ripple.scale.setScalar(.5 + age * 3); ripple.material.opacity = P.water * .5 * (1 - age / 1.4);
    }
  };
};
})();
