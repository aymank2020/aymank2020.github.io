// Step 7: the real bike. bike-lod.glb holds two sizes of the same model: "hi" for the player, "lo" for traffic and for the mirror image.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NIGHT, U } from './config.js';
import { patch } from './shared.js';
const PAINT = ['#d5261d', '#2a62d6', '#1f9c57', '#d9dde0', '#ffd21f'];

const plain = (mesh, keep) => { const g = mesh.geometry, o = new THREE.BufferGeometry(); for (const k of keep) { const a = g.getAttribute(k); if (!a) continue; const n = a.itemSize, d = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) for (let j = 0; j < n; j++) d[i * n + j] = a.getComponent(i, j); o.setAttribute(k, new THREE.BufferAttribute(d, n)); } o.setIndex(g.index.clone()); o.applyMatrix4(mesh.matrixWorld); return o; };
const tinted = (g, c, k = 1) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

export async function loadBikes(scene, traffic, onProgress) {
  const loader = new GLTFLoader(); loader.register((p) => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'plain-textures' }; });   // <img> textures work under stricter page rules than fetch()
  const gltf = await loader.loadAsync('./assets/bike-lod.glb', (e) => onProgress(e.loaded, e.total)); gltf.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(gltf.scene), size = box.getSize(new THREE.Vector3()), scale = 2.1 / size.z, SHIFT = -0.72;              // 2.1 m long, wheels on the road, centred on the old box bike
  const fit = new THREE.Matrix4().makeTranslation(0, 0, SHIFT).multiply(new THREE.Matrix4().makeScale(scale, scale, scale)).multiply(new THREE.Matrix4().makeTranslation(0, -box.min.y, -(box.min.z + box.max.z) / 2));
  const hi = [], lo = []; gltf.scene.traverse((o) => { if (o.isMesh) { let top = o; while (top.parent && top.name !== 'hi' && top.name !== 'lo') top = top.parent; let n = o; while (n && !/^(hi|lo)_/.test(n.name)) n = n.parent; (top.name === 'hi' ? hi : lo).push({ mesh: o, name: (n || o).name.slice(3) }); } });
  const wheelOf = (n) => (n.startsWith('front_') ? 'front' : n.startsWith('rear_') ? 'rear' : null), pivots = {};
  for (const { mesh, name } of lo) if (/_tyre$/.test(name)) { const b = new THREE.Box3().setFromObject(mesh).applyMatrix4(fit), c = b.getCenter(new THREE.Vector3()); pivots[wheelOf(name)] = { c, r: (b.max.y - b.min.y) / 2 }; }
  // player
  const player = new THREE.Group(), wheels = {}; for (const k of ['front', 'rear']) { wheels[k] = new THREE.Group(); wheels[k].position.copy(pivots[k].c); player.add(wheels[k]); }
  const done = new Map(), prep = (m) => { if (done.has(m)) return done.get(m); if (m.name === 'red') m.emissiveIntensity = NIGHT ? 2.3 : 1.2; if (m.name === 'cyan') m.emissiveIntensity = NIGHT ? 1.7 : 1; if (m.name === 'hot') m.emissiveIntensity = NIGHT ? 1.7 : 1; if (m.name === 'glass') m.roughness = 0.08; m.envMapIntensity = 1.35; patch(m, { rim: NIGHT ? 1.05 : 0.0001 }); done.set(m, m); return m; };
  for (const { mesh, name } of hi) { const g = plain(mesh, ['position', 'normal', 'uv']); g.applyMatrix4(fit); const w = wheelOf(name), m = new THREE.Mesh(g, prep(mesh.material)); if (w) { g.translate(-pivots[w].c.x, -pivots[w].c.y, -pivots[w].c.z); wheels[w].add(m); } else player.add(m); m.frustumCulled = false; }
  // traffic + the player's mirror image: one InstancedMesh per part, five copies
  const sets = { body: [], glow: [], front: [], rear: [], frontGlow: [], rearGlow: [] }, tex = [], P = ['position', 'normal'];
  for (const { mesh, name } of lo) { const m = mesh.material, w = wheelOf(name); if (m.name === 'backnum') continue; if (m.map) { const g = plain(mesh, [...P, 'uv']); g.applyMatrix4(fit); tex.push([g, m]); continue; } const g = plain(mesh, P); g.applyMatrix4(fit); if (w) g.translate(-pivots[w].c.x, -pivots[w].c.y, -pivots[w].c.z); const lit = m.emissive.r + m.emissive.b > 0.1; sets[(w || (lit ? '' : 'body')) + (lit ? (w ? 'Glow' : 'glow') : '')].push(tinted(g, lit ? m.emissive : m.color, lit ? (m.name === 'red' ? 2.2 : 1.6) * (NIGHT ? 1 : 0.6) : 1.4)); }
  const N = traffic.length + 1, inst = [], paint = new Float32Array(N * 3), col = new THREE.Color(); PAINT.forEach((c, i) => { col.set(c); paint.set([col.r, col.g, col.b], i * 3); });
  const add = (g, mat, kind) => { g.setAttribute('aP', new THREE.InstancedBufferAttribute(paint, 3)); const m = new THREE.InstancedMesh(g, mat, N); m.frustumCulled = false; m.userData.kind = kind; scene.add(m); inst.push(m); };
  const recolour = { varying: 'varying vec3 vP;', vertHead: 'attribute vec3 aP;\n', vert: 'vP=aP;', key: 'paint', replace: [['#include <color_fragment>', 'float yl=smoothstep(.06,.28,diffuseColor.r-diffuseColor.b); float lum=dot(diffuseColor.rgb,vec3(.4,.55,.05)); diffuseColor.rgb=mix(diffuseColor.rgb,vP*lum*1.75,yl);']] };
  for (const [g, m] of tex) { const c = m.clone(); c.normalMap = null; add(g, patch(c, { ...recolour, rim: NIGHT ? 0.5 : 0.0001 }), 'body'); }
  const dark = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.5 }), { rim: NIGHT ? 0.5 : 0.0001, key: 'dark' }), glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  for (const [k, a] of Object.entries(sets)) if (a.length) add(mergeGeometries(a), /glow/i.test(k) ? glow : dark, k.startsWith('front') ? 'front' : k.startsWith('rear') ? 'rear' : 'body');
  const M = new THREE.Matrix4(), W = new THREE.Matrix4(), spin = { player: 0, traffic: 0 };
  return { player, pivots, triangles: gltf.scene,
    update(dt, playerProxy, speed, step) { const r = pivots.rear.r; spin.player -= (speed * dt) / r; spin.traffic -= (20 * dt) / r; wheels.front.rotation.x = wheels.rear.rotation.x = spin.player;
      for (let i = 0; i < N; i++) { const o = i < N - 1 ? traffic[i] : playerProxy; o.updateMatrixWorld(); for (const m of inst) { const k = m.userData.kind; if (k === 'body') m.setMatrixAt(i, o.matrixWorld); else { const p = pivots[k].c; W.makeRotationX(i < N - 1 ? spin.traffic : spin.player).setPosition(p.x, p.y, p.z); M.multiplyMatrices(o.matrixWorld, W); m.setMatrixAt(i, M); } } } for (const m of inst) m.instanceMatrix.needsUpdate = true; },
    mirror(on) { player.visible = !on && !this.lite; for (const m of inst) m.count = on || this.lite ? N : N - 1; }, lite: false };
}

export function contactShadows(scene, n) {                       // soft dark patch under each vehicle, fades to nothing
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15, 2.7), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=length(v*vec2(1.,1.)); float a=pow(max(0.,1.-d),1.7)*.62; gl_FragColor=vec4(0.,0.,0.,a); }' }), n);
  m.geometry.rotateX(-Math.PI / 2); m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return m;
}
export { U };
