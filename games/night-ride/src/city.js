// Step 1: a whole street from code. One InstancedMesh per part, every copy scrolls and repeats in the vertex shader.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STEP, NIGHT, ROAD, L, LAMP_GAP, U, mulberry } from './config.js';
import { patch, COMMON, SCROLL } from './shared.js';
import { signSheet } from './signs.js';

const B = (w, h, d, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
const join = (a) => mergeGeometries(a.map((g) => (g.index ? g.toNonIndexed() : g)));
const cyl = (r, h, n = 7) => new THREE.CylinderGeometry(r, r, h, n, 1, true);

function geometries() {
  const frame = join([B(1, 0.05, 0.16, 0, 0.475), B(1, 0.05, 0.16, 0, -0.475), B(0.06, 0.9, 0.16, -0.47), B(0.06, 0.9, 0.16, 0.47), B(0.05, 0.9, 0.12), B(0.94, 0.035, 0.12, 0, 0.14)]);
  const bars = []; for (let i = 0; i <= 8; i++) bars.push(B(0.025, 0.95, 0.025, -1.4 + i * 0.35, 0.5, 0.95)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bars.push(B(0.025, 0.95, 0.025, s * 1.4, 0.5, 0.1 + i * 0.3));
  const slats = []; for (let i = 0; i < 9; i++) slats.push(B(2.85, 0.035, 0.07, 0, 0, 0.06 + i * 0.112));
  const stair = []; for (let i = 0; i < 9; i++) stair.push(B(0.24, 0.03, 0.5, -1.0 + i * 0.235, 0.3 + i * 0.32, 0.62));
  const escape = join([...bars, ...slats, ...stair, B(2.85, 0.04, 0.04, 0, 0.98, 0.95), B(0.04, 0.04, 0.95, -1.4, 0.98, 0.48), B(0.04, 0.04, 0.95, 1.4, 0.98, 0.48), B(3.55, 0.09, 0.035, 0.05, 1.62, 0.36, 0, 0.94), B(3.55, 0.09, 0.035, 0.05, 1.62, 0.88, 0, 0.94)]);
  const fins = []; for (let i = 0; i < 6; i++) fins.push(B(0.03, 0.5, 0.02, -0.38 + i * 0.05, 0, 0.17)); const fan = new THREE.TorusGeometry(0.21, 0.02, 5, 14); fan.translate(0.14, 0, 0.165); const hub = new THREE.CylinderGeometry(0.19, 0.19, 0.02, 14); hub.rotateX(Math.PI / 2); hub.translate(0.14, 0, 0.14);
  const ac = join([B(0.9, 0.6, 0.3), ...fins, fan, hub, B(0.05, 0.05, 0.5, -0.35, -0.33, -0.05), B(0.05, 0.05, 0.5, 0.35, -0.33, -0.05)]);
  const post = cyl(0.075, 7.3, 8); post.translate(0, 3.65, 0); const base = cyl(0.15, 0.9, 8); base.translate(0, 0.45, 0);
  const lamp = join([post, base, B(1.75, 0.07, 0.08, 0.8, 7.42, 0, 0, 0.06), B(0.8, 0.1, 0.27, 1.55, 7.42)]);
  const cable = new THREE.CylinderGeometry(0.018, 0.018, 2, 3, 14, true); cable.rotateZ(Math.PI / 2);
  const awn = new THREE.BufferGeometry(); { const p = [[-0.5, 0, 0], [0.5, 0, 0], [0.5, -0.45, 1], [-0.5, -0.45, 1], [0.5, -0.68, 1], [-0.5, -0.68, 1]]; const q = [0, 3, 2, 0, 2, 1, 3, 5, 4, 3, 4, 2]; awn.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap((i) => p[i]), 3)); awn.setAttribute('uv', new THREE.Float32BufferAttribute(q.flatMap((i) => [p[i][0] + 0.5, p[i][2]]), 2)); awn.computeVertexNormals(); }
  const bag = new THREE.IcosahedronGeometry(0.5, 1); { const p = bag.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.3) p.setXYZ(i, p.getX(i) * 0.4, y * 1.15, p.getZ(i) * 0.4); if (y < -0.35) p.setY(i, -0.35); } bag.computeVertexNormals(); }
  const signal = join([B(0.34, 0.95, 0.24), B(0.4, 0.03, 0.2, 0, 0.16, 0.18), B(0.4, 0.03, 0.2, 0, 0.46, 0.18), B(0.4, 0.03, 0.2, 0, -0.14, 0.18)]);
  const cone = new THREE.CylinderGeometry(0.2, 2.9, 7.1, 28, 10, true); cone.translate(0, 3.75, 0);
  return { box: B(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1), pipe: cyl(0.5, 1, 7), frame, escape, ac, lamp, cable, awn, bag, signal, cone };
}

export function buildCity(scene, tex, env) {
  const G = geometries(), parts = {}, r = mulberry(20260), pick = (a) => a[Math.floor(r() * a.length)], col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const add = (name, geo, x, y, z, sx, sy, sz, color = '#fff', o = {}) => { const p = (parts[name] ||= { geo, m: [], c: [], k: [], e: [] }); Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0)); M.compose(P.set(x, y, z), Q, S.set(sx, sy, sz)); p.m.push(...M.elements); col.set(color); if (o.v) col.multiplyScalar(o.v); p.c.push(col.r, col.g, col.b); p.k.push(cz); p.e.push(...(o.e || [r(), r(), r(), r()])); };
  let cz = 0; const flatWall = ['#d98a35', '#a8483a', '#2f7f7c', '#c8742c', '#35598c'];
  const tint = { brick: ['#ffffff', '#e8d2c4', '#c9b7ad', '#ffe6d6'], concrete: ['#ffffff', '#d9dde0', '#c8c2b8'], plaster: ['#e9dcc0', '#b9c7c4', '#d8b99a', '#c9c9bd', '#a9b8c2'] };

  for (const s of [-1, 1]) { let z = 0; const face = -s;                                  // face: which way the shop front looks (towards the road)
    while (z < L - 0.01) { let w = 9 + Math.floor(r() * 4) * 2.2; if (L - z < w + 9) w = L - z; const mid = -(z + w / 2); cz = mid;
      const gap = w < 17 && r() < 0.22 ? 2.4 : 0, bw = w - gap, bz = mid + gap / 2, floors = 3 + Math.floor(r() * r() * 9) + (r() < 0.3 ? 2 : 0), H = 4.4 + floors * 3.2, x0 = ROAD + 5 + r() * 0.5, X = (d) => s * (x0 - d), kind = pick(['brick', 'brick', 'concrete', 'plaster', 'plaster']);
      const color = STEP === 1 ? pick(flatWall) : pick(tint[kind]);
      add(kind, G.box, s * (x0 + 6), H / 2, bz, 12, H, bw, color);
      add('concrete', G.box, s * (x0 + 5.8), H + 0.35, bz, 12.4, 0.7, bw + 0.1, STEP === 1 ? '#77839a' : '#bdb7ab');            // parapet
      add('concrete', G.box, X(0.16), 4.3, bz, 0.7, 0.42, bw, STEP === 1 ? '#77839a' : '#cfc8ba');                              // ledge above the shops
      if (r() < 0.6) for (let k = 1; k <= floors; k += r() < 0.5 ? 1 : 2) add('concrete', G.box, X(0.07), 4.4 + k * 3.2 - 0.12, bz, 0.36, 0.2, bw, '#b9b2a5');
      const pil = r() < 0.55; const nx = Math.max(2, Math.round(bw / 2.5)), step = bw / nx;
      if (pil) for (let i = 0; i <= nx; i += 2) add(kind === 'brick' ? 'brick' : 'concrete', G.box, X(0.08), 4.4 + floors * 1.6, bz - bw / 2 + i * step, 0.4, floors * 3.2, 0.5, color, { v: 0.9 });
      const ww = Math.min(1.75, step * 0.66), wh = 1.75, esc = r() < 0.45 ? Math.floor(r() * (nx - 1)) : -9, style = r();
      for (let k = 0; k < floors; k++) for (let i = 0; i < nx; i++) { const y = 4.4 + k * 3.2 + 1.65, zz = bz - bw / 2 + (i + 0.5) * step, ry = face * Math.PI / 2;
          add('glass', G.plane, X(0.03), y, zz, ww, wh, 1, '#fff', { ry, e: [r(), r() < 0.72 ? r() * 0.5 : 0.6 + r() * 0.4, 0, r()] });
          add('frame', G.frame, X(0.05), y, zz, ww + 0.12, wh + 0.12, 1, style < 0.4 ? '#2a2f33' : style < 0.7 ? '#8d8a80' : '#4b2f22', { ry });
          add('concrete', G.box, X(0.12), y - wh / 2 - 0.12, zz, 0.42, 0.11, ww + 0.34, '#a8a297');
          if (Math.abs(i - esc) > 1 && r() < 0.26) add('ac', G.ac, X(0.38), y - wh / 2 - 0.52, zz + (r() - 0.5) * 0.6, 1, 1, 1, '#c9ccc6', { ry, v: 0.55 + r() * 0.45 });
          if (i === esc && k < floors - 0) add('escape', G.escape, X(0.02), y - wh / 2 - 0.05, zz + step / 2, 1, 1, 1, '#2c2a29', { ry });
      }
      // windows on the side wall that looks at the rider
      for (let k = 1; k < floors; k++) for (const xx of [2.2, 5.2]) if (r() < 0.6) { const y = 4.4 + k * 3.2 + 1.6; add('glass', G.plane, s * (x0 + xx), y, bz + bw / 2 + 0.03, 1.2, 1.5, 1, '#fff', { e: [r(), r() * 0.6, 0, r()] }); add('frame', G.frame, s * (x0 + xx), y, bz + bw / 2 + 0.05, 1.32, 1.62, 1, '#4a4a48'); if (r() < 0.4) add('ac', G.ac, s * (x0 + xx), y - 1.25, bz + bw / 2 + 0.36, 1, 1, 1, '#b9bdb8'); }
      for (let i = 0; i < 3; i++) { const zz = bz + (r() - 0.5) * (bw - 0.6), rad = 0.09 + r() * 0.13; add('pipe', G.pipe, X(0.2), H / 2, zz, rad, H, rad, pick(['#5d5a55', '#7a4a33', '#3d4448', '#8b8d8a'])); for (let y = 2; y < H; y += 3.2) add('metal', G.box, X(0.16), y, zz, 0.34, 0.08, rad + 0.1, '#33363a'); }
      // ground floor: shops, shutters, doors
      const ns = Math.max(1, Math.round(bw / 4.4)), sw = bw / ns;
      for (let i = 0; i < ns; i++) { const zz = bz - bw / 2 + (i + 0.5) * sw, ry = face * Math.PI / 2, t = r();
        add('concrete', G.box, X(0.12), 2.1, zz - sw / 2, 0.5, 4.2, 0.5, '#8f8a80');
        if (t < 0.45) { add('shutter', G.box, X(0.06), 1.62, zz, 0.12, 3.0, sw - 0.7, pick(['#9fb0b5', '#8aa39a', '#b59a7c', '#a9a9a4', '#7f94ab'])); add('metal', G.box, X(0.2), 3.25, zz, 0.42, 0.34, sw - 0.6, '#5b6064'); }
        else if (t < 0.88) { add('glass', G.plane, X(0.06), 1.75, zz, sw - 0.8, 2.7, 1, '#fff', { ry, e: [r(), t < 0.8 ? 0.02 : 0.9, 1, r()] }); add('frame', G.frame, X(0.09), 1.75, zz, sw - 0.68, 2.8, 1, '#23272a', { ry }); add('concrete', G.box, X(0.12), 0.3, zz, 0.3, 0.3, sw - 0.6, '#77736b'); }
        else { add('metal', G.box, X(0.05), 1.5, zz, 0.1, 2.7, 1.3, '#4d2b22'); add('concrete', G.box, X(0.35), 0.24, zz, 0.7, 0.18, 1.8, '#8d887e'); }
        if (r() < 0.42) add('awning', G.awn, X(0.1), 3.55, zz, sw - 0.5, 1, 1.45, pick(['#7d2b22', '#1f4f52', '#8a6a2f', '#39424e', '#5a5a52']), { ry });
        if (r() < 0.62) { const k = Math.floor(r() * 8); add('sign', G.box, X(0.22), 3.95, zz, 0.2, 0.86, Math.min(3.5, sw - 0.6), '#fff', { e: [(k % 2) * 0.5, 0.375 - Math.floor(k / 2) * 0.125, 0.5, 0.125] }); }
      }
      // tall signs that stand out over the pavement
      const nsn = r() < 0.75 ? 1 + (r() < 0.4 ? 1 : 0) : 0; for (let i = 0; i < nsn; i++) { const k = Math.floor(r() * 8), h = 3 + r() * 2.2, y = 6 + r() * 3 + h / 2, zz = bz + (r() - 0.5) * (bw - 3); add('sign', G.box, X(1.15), y, zz, h * 0.27, h, 0.26, '#fff', { e: [k * 0.125, 0.5, 0.125, 0.5] }); for (const q of [-0.3, 0.3]) add('metal', G.box, X(0.4), y + q * h, zz, 1.0, 0.07, 0.07, '#25282b'); }
      for (let i = 0; i < 4; i++) if (r() < 0.6) { const t = r(), zz = bz + (r() - 0.5) * bw * 0.8, xx = X(0.7 + r() * 0.6);
          if (t < 0.45) for (let q = 0; q < 3; q++) add('bag', G.bag, xx + (r() - 0.5) * 0.7, 0.36, zz + (r() - 0.5) * 0.9, 0.7 + r() * 0.4, 0.6 + r() * 0.35, 0.7 + r() * 0.3, pick(['#15171a', '#1b1f24', '#22262b']));
          else if (t < 0.65) { add('metal', G.box, X(0.55), 1.05, zz, 0.8, 1.8, 1.05, '#8f1d17'); add('sign', G.box, X(0.99), 1.15, zz, 0.06, 1.35, 0.86, '#fff', { e: [Math.floor(r() * 8) * 0.125, 0.5, 0.125, 0.4] }); }
          else if (t < 0.85) add('metal', G.box, X(0.5), 0.78, zz, 0.6, 1.25, 0.9, pick(['#3f4a44', '#5b5f60'])); else add('plastic', G.box, xx, 0.5, zz, 0.5, 0.7, 0.42, pick(['#1f5a4a', '#7a2f1e', '#2d3f63'])); }
      if (gap) { cz = mid; add('concrete', G.box, s * (x0 + 9), 6, bz - bw / 2 - gap / 2, 0.3, 12, gap + 0.4, '#6f6a62'); }
      if (r() < 0.55 && s < 0) { const y = 7.5 + r() * 5; for (let i = 0; i < 1 + r() * 3; i++) add('cable', G.cable, 0, y + r() * 1.5, mid + (r() - 0.5) * 5, 11.4, 1, 1, '#0c0d0f', { ry: (r() - 0.5) * 0.3, e: [0.8 + r() * 1.3, 0, 0, 0] }); }
      z += w; } }
  // lamps, poles with long cables, kerbs, bollards, signals
  for (let i = 0; i < L / LAMP_GAP; i++) for (const s of [-1, 1]) { const z = -(i * LAMP_GAP) - (s > 0 ? L - LAMP_GAP / 2 - (L - LAMP_GAP) : 0); cz = z; add('lamp', G.lamp, s * 6.75, 0.1, z, 1, 1, 1, '#2b2f33', { ry: s > 0 ? Math.PI : 0 }); add('bulb', G.box, s * 5.2, 7.43, z, 0.62, 0.05, 0.2, '#ffb070'); add('cone', G.cone, s * 5.2, 0.1, z, 1, 1, 1);
      const z2 = z - LAMP_GAP / 2; cz = z2; add('metal', G.pipe, s * 7.1, 5, z2, 0.24, 10, 0.24, '#3b3733'); for (const y of [9.6, 9, 8.3]) { add('metal', G.box, s * 7.1, y, z2, 1.5, 0.08, 0.1, '#2a2826'); for (const q of [-0.6, 0.6]) add('cable', G.cable, s * 7.1 + q, y + 0.05, z2 - LAMP_GAP / 2, LAMP_GAP / 2, 1, 1, '#08090a', { ry: Math.PI / 2, e: [0.65, 0, 0, 0] }); }
      if (i % 2) for (let k = 0; k < 5; k++) { cz = z2 - 5; add('metal', G.pipe, s * 6.35, 0.55, z2 - 2 - k * 1.8, 0.1, 0.9, 0.1, '#6d6f6c'); } }
  for (let z = 0; z < L; z += 4) for (const s of [-1, 1]) { cz = -z; add('concrete', G.box, s * (ROAD + 0.12), 0.06, -z - 2, 0.26, 0.2, 3.97, '#9a968d'); }
  for (let i = 0; i < 3; i++) { cz = -80 - i * 160; for (const s of [-1, 1]) add('metal', G.pipe, s * 6.5, 3.6, cz, 0.2, 7.2, 0.2, '#2b2f33'); add('metal', G.box, 0, 7.1, cz, 13.2, 0.16, 0.16, '#2b2f33'); for (const x of [-3.9, 0, 3.9]) { add('signal', G.signal, x, 6.75, cz + 0.05, 1, 1, 1, '#15181a'); add('go', G.bulbDisc ||= new THREE.CircleGeometry(0.115, 14), x, 6.45, cz + 0.2, 1, 1, 1, '#39f0a0'); } }
  if (STEP === 1) for (let z = 0; z < L; z += 8) for (const x of [-2, 2]) { cz = -z; add('metal', G.box, x, 0.02, -z, 0.15, 0.02, 3, '#ffffff'); }

  // materials
  const std = (p) => new THREE.MeshStandardMaterial(STEP === 1 ? { roughness: 1 } : p), T = (n) => ({ map: tex[n].map, normalMap: tex[n].normalMap, roughnessMap: tex[n].orm, metalnessMap: tex[n].orm, metalness: 1, roughness: 1 }), t = (n) => (STEP === 1 ? 0 : n), k = STEP === 1 ? 0 : 1;
  const signs = signSheet();
  const windows = { replace: [['#include <emissivemap_fragment>', /* glsl */`
    { vec2 q=vUv2; float lap=vLap; float rnd=hash1(vE.x*911.+lap*17.); bool shop=vE.z>.5; float lit=step(vE.y,.16); if(!shop) lit=step(rnd,${NIGHT ? '.2' : '.3'}); 
      float warm=step(.24,vE.w); vec3 lc=mix(vec3(.62,.82,1.),vec3(1.,.62,.28),warm); float br=mix(.45,1.35,hash1(vE.w*733.+lap));
      float curtain=smoothstep(.10,.34,abs(q.x-.5)); float fold=.86+.14*sin(q.x*44.+vE.x*40.); float top=smoothstep(.2,1.,q.y); vec3 room=mix(vec3(.34),vec3(1.),top); float slat=vE.x>.7?mix(.72,1.,smoothstep(.35,.65,abs(fract(q.y*11.)-.5)*2.)):1.;
      float body=smoothstep(.16,.10,length((q-vec2(.3+vE.w*.4,.30))*vec2(1.,.55)))*step(.72,vE.w); vec3 e=lc*room*mix(1.,fold*.72,curtain)*slat*(1.-body*.8);
      if(shop){ float shelf=smoothstep(.02,.05,abs(fract(q.y*3.2)-.5)); vec2 gi=floor(vec2(q.x*16.,q.y*3.2)); float item=step(.35,hash1(gi.x*7.+gi.y*31.+vE.x*99.))*step(.18,fract(q.x*16.))*step(fract(q.y*3.2),.35+.5*hash1(gi.x+gi.y*13.)); vec3 ic=.5+.5*cos(6.28*(hash1(gi.x*3.+gi.y)+vec3(0.,.33,.67))); e=lc*(.55+.75*smoothstep(.35,1.,q.y)); e=mix(e,e*ic*.55,item*step(q.y,.86)); e*=shelf*.4+.6; br*=1.05; }
      totalEmissiveRadiance+=e*lit*br*uWin; diffuseColor.rgb*=mix(1.,.55+.45*curtain,1.); }`]], varying: 'varying vec2 vUv2;', vert: 'vUv2=uv;' };
  const mats = {
    brick: patch(std(k && T('brick')), { scroll: 1, tile: t(2), dirt: k ? 0.75 : 0 }), concrete: patch(std(k && T('concrete')), { scroll: 1, tile: t(3), dirt: k ? 0.7 : 0 }), plaster: patch(std(k && T('plaster')), { scroll: 1, tile: t(3.6), dirt: k ? 0.7 : 0 }),
    shutter: patch(std(k && T('shutter')), { scroll: 1, tile: t(1.6), dirt: k ? 0.4 : 0 }), metal: patch(std({ roughness: 0.42, metalness: 0.7 }), { scroll: 1, dirt: k ? 0.35 : 0 }), plastic: patch(std({ roughness: 0.55 }), { scroll: 1 }), pipe: patch(std({ roughness: 0.5, metalness: 0.45 }), { scroll: 1, dirt: k ? 0.5 : 0 }),
    frame: patch(std({ roughness: 0.6 }), { scroll: 1 }), ac: patch(std({ roughness: 0.62 }), { scroll: 1, dirt: k ? 0.6 : 0 }), escape: patch(std({ roughness: 0.65, metalness: 0.4 }), { scroll: 1 }), lamp: patch(std({ roughness: 0.4, metalness: 0.6 }), { scroll: 1 }), signal: patch(std({ roughness: 0.5 }), { scroll: 1 }),
    glass: patch(new THREE.MeshStandardMaterial({ color: STEP === 1 ? '#5b4a33' : '#0c1217', roughness: STEP === 1 ? 1 : 0.08, metalness: 0, emissive: '#000' }), { scroll: 1, ...windows, key: 'glass' }),
    awning: patch(Object.assign(std({ roughness: 0.85 }), { side: THREE.DoubleSide }), { scroll: 1, dirt: k ? 0.4 : 0 }), bag: patch(std({ roughness: 0.28 }), { scroll: 1 }),
    sign: patch(new THREE.MeshStandardMaterial({ color: '#17191c', roughness: 0.35 }), { scroll: 1, key: 'sign', uniforms: { uSheet: { value: signs } }, fragHead: 'uniform sampler2D uSheet;', varying: 'varying vec2 vUv2; varying float vFace;', vert: 'vUv2=uv; vec3 sn=abs(mat3(instanceMatrix)*normal); vec3 sc=vec3(length(instanceMatrix[0]),length(instanceMatrix[1]),length(instanceMatrix[2])); float mn=min(sc.x,sc.z); vFace=(sc.x<=sc.z?abs(normal.x):abs(normal.z));',
      replace: [['#include <emissivemap_fragment>', /* glsl */`if(vFace>.5){ vec3 sg=texture2D(uSheet,vE.xy+vUv2*vE.zw).rgb; float fl=hash1(vE.x*31.+vE.y*17.+vLap+floor(vW.z*0.)); float bad=step(.88,fl)*step(.93,fract(sin(floor(uTime*14.)*3.7)*43.)); diffuseColor.rgb=sg*.5; totalEmissiveRadiance+=sg*mix(.0,1.42,uSign)*(1.-bad*.75); }`]] }),
    cable: patch(std({ roughness: 0.8 }), { scroll: 1, vert: 'transformed.y+=aE.x*(position.x*position.x-1.);' }),
    bulb: patch(new THREE.MeshBasicMaterial({ color: '#000' }), { scroll: 1 }), go: null, cone: null };
  const glow = (c) => new THREE.ShaderMaterial({ uniforms: { ...U, uC: { value: new THREE.Color(c) } }, vertexShader: COMMON + SCROLL + 'attribute float aC; varying vec3 vW; void main(){ vec4 w=instanceMatrix*vec4(position,1.); w.z+=wrapZ(aC); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: COMMON + 'uniform vec3 uC; varying vec3 vW; void main(){ gl_FragColor=vec4(applyFog(uC,vW),1.); }' });
  mats.bulb = glow(NIGHT ? '#ffffff' : '#6b6a66'); if (NIGHT) mats.bulb.uniforms.uC.value.setRGB(2.6, 1.75, 0.95); mats.go = glow('#0a5c3c'); if (NIGHT) mats.go.uniforms.uC.value.setRGB(0.25, 1.9, 1.15);
  if (STEP >= 5) mats.cone = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: COMMON + SCROLL + 'attribute float aC; varying vec3 vW,vN; varying float vY,vL; void main(){ vec4 w=instanceMatrix*vec4(position,1.); w.z+=wrapZ(aC); vL=w.z-wrapZ(aC); vY=position.y/7.3; vW=w.xyz; vN=normalize(vec3(normal.x,normal.y*.3,normal.z)); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: COMMON + /* glsl */`varying vec3 vW,vN; varying float vY,vL; void main(){ vec3 v=cameraPosition-vW; float dist=length(v); v/=dist; float edge=pow(abs(dot(normalize(vN.xz),normalize(v.xz))),2.4); float a=pow(clamp(vY,0.,1.),1.9)*smoothstep(0.,.1,vY);
      float n=texture2D(uNoise,vec2(vL*.06+vW.x*.09+uTime*.012,vW.y*.07-uTime*.02)).r*.65+texture2D(uNoise,vec2(vW.x*.15-uTime*.02,vL*.11+vW.y*.1)).g*.55; a*=smoothstep(.22,.85,n)*edge; a*=smoothstep(3.,14.,dist)*exp(-dist*.009); gl_FragColor=vec4(vec3(1.,.66,.34)*a*.50,1.); }` });

  const group = new THREE.Group(), stats = { copies: 0 }; group.name = 'city'; const small = new Set(['cable', 'cone', 'frame', 'pipe', 'ac', 'bag', 'plastic', 'awning']);
  for (const [n, p] of Object.entries(parts)) { if (!mats[n]) continue; const g = p.geo.clone(), c = p.k.length; g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(p.k), 1)); g.setAttribute('aE', new THREE.InstancedBufferAttribute(new Float32Array(p.e), 4));
    const mesh = new THREE.InstancedMesh(g, mats[n], c); mesh.instanceMatrix.array.set(p.m); mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(p.c), 3); mesh.frustumCulled = false; mesh.name = n; mesh.userData.noMirror = small.has(n); if (n === 'cone') mesh.renderOrder = 5; group.add(mesh); stats.copies += c; }
  scene.add(group); return { group, stats, signs };
}
