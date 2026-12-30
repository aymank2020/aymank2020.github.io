// A tiny endless motorcycle game, now with ten named upgrades. Left / right arrows, or drag, to steer.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STEP, NIGHT, WET, ROAD, L, MOOD, U } from './config.js';
import { bakeTextures } from './textures.js';
import { buildCity } from './city.js';
import { Mirror, buildGround, nightEnvironment } from './road.js';
import { loadBikes, contactShadows } from './bikes.js';
import { rain, spray, beams } from './particles.js';
import { pipeline } from './post.js';
import { Quality } from './quality.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); renderer.info.autoReset = false; document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.1, 600);
scene.add(new THREE.HemisphereLight(STEP === 1 ? '#ffffff' : NIGHT ? '#8fb0d8' : '#dfe8f0', STEP === 1 ? '#8899aa' : NIGHT ? '#3a2a1c' : '#5b5a58', MOOD.hemi)); const sun = new THREE.DirectionalLight(NIGHT ? '#8fb4ff' : '#ffffff', MOOD.sun); sun.position.set(-20, 40, 25); scene.add(sun);

const tex = bakeTextures(renderer); U.uNoise.value = tex.noise;
if (STEP >= 2) { if (NIGHT) scene.environment = nightEnvironment(renderer); else { const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; } scene.environmentIntensity = MOOD.env; }
const mirror = new Mirror(), ground = buildGround(scene, tex, mirror), city = buildCity(scene, tex);

// the box motorcycle of the starter game stays until the real one has loaded
const flat = (color) => new THREE.MeshLambertMaterial({ color }), box = (w, h, d, color, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); m.position.set(x, y, z); parent.add(m); return m; };
function motorcycle(body, suit) { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); g.userData.boxes = b; box(0.2, 0.7, 0.7, '#22252c', 0, 0.35, 0, b); box(0.18, 0.7, 0.7, '#22252c', 0, 0.35, -1.45, b); box(0.42, 0.42, 1.3, body, 0, 0.8, -0.65, b); box(0.3, 0.12, 0.06, '#d62828', 0, 0.92, 0.02, b);
  box(0.5, 0.66, 0.34, suit, 0, 1.32, -0.45, b); box(0.34, 0.34, 0.34, body, 0, 1.84, -0.52, b); for (const s of [-1, 1]) { box(0.14, 0.14, 0.66, suit, s * 0.34, 1.26, -0.76, b); box(0.18, 0.2, 0.62, '#22252c', s * 0.3, 0.72, -0.4, b); } scene.add(g); return g; }
const player = motorcycle('#ffd21f', '#3b6fd4');
const traffic = ['#e2453c', '#3b7be0', '#38b56b', '#ffffff'].map((c, i) => { const m = motorcycle(c, '#444a55'); m.position.set([-3.8, 0, 3.8, -3.8][i], 0, -40 - i * 55); return m; });
const vehicles = [...traffic, player], shadows = STEP >= 7 ? contactShadows(scene, vehicles.length) : null, cones = STEP >= 5 ? beams(scene, vehicles.length) : null, drops = STEP >= 8 ? rain(scene) : null, mist = STEP >= 8 ? spray(scene, vehicles) : null; U.uTravel = { value: 0 }; if (drops) drops.material.uniforms.uTravel = U.uTravel;
let bikes = null; const note = document.getElementById('load');
if (STEP >= 7) loadBikes(scene, traffic, (a) => { if (note) note.textContent = `loading the bike ${(a / 1048576).toFixed(1)} MB`; }).then((b) => { b.player.visible = true; player.add(b.player); for (const v of vehicles) v.userData.boxes.visible = false; bikes = b; b.update(0, player, 0); b.mirror(false); if (note) note.remove(); }).catch((e) => { console.error(e); if (note) note.textContent = 'the bike model did not load, playing with the box bike'; }); else if (note) note.remove();

const view = pipeline(renderer, scene, camera), hidden = city.group.children.filter((m) => m.userData.noMirror);
const hide = (on) => { ground.road.visible = !on; for (const m of hidden) m.visible = !on; if (drops) drops.visible = !on; if (mist) mist.mesh.visible = !on; if (cones) cones.visible = !on; if (shadows) shadows.visible = !on; if (bikes) { bikes.lite = quality.level >= 6; bikes.mirror(on); } };

// input (unchanged)
let steer = 0, x = 0, speed = 30; const keys = {};
addEventListener('keydown', (e) => (keys[e.key] = 1)); addEventListener('keyup', (e) => (keys[e.key] = 0));
addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') steer = (e.clientX / innerWidth) * 2 - 1; }); addEventListener('pointerup', () => (steer = 0)); addEventListener('pointercancel', () => (steer = 0));
addEventListener('keydown', (e) => { if (e.key === 'g' || e.key === 'G') { if (view.grade) view.grade.uniforms.uOn.value = view.grade.uniforms.uOn.value ? 0 : 1; } if (e.key === 'p' || e.key === 'P') quality.panel(); });
document.getElementById('hud').addEventListener('click', () => quality.panel());              // phones have no P key: tap the speed
const quality = new Quality({ renderer, view, mirror, drops, enabled: STEP >= 10, copies: city.stats.copies, onSize: () => { if (mist) mist.uPx.value = innerHeight * renderer.getPixelRatio(); } });
const resize = () => { camera.aspect = innerWidth / innerHeight; quality.apply(); }; addEventListener('resize', resize); resize();

const clock = new THREE.Clock(), kmh = document.getElementById('kmh'), v = new THREE.Vector3(), M = new THREE.Matrix4(); let shown = -1, lean = 0, travel = 0;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), s = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0) || steer;
  speed = Math.min(55, speed + dt * 1.5); x = THREE.MathUtils.clamp(x + s * dt * 7, -ROAD + 0.8, ROAD - 0.8);
  player.position.x = x; player.rotation.z = THREE.MathUtils.lerp(player.rotation.z, -s * 0.35, dt * 8);
  U.uScroll.value += speed * dt; if (U.uScroll.value >= L) { U.uScroll.value -= L; U.uLap.value = (U.uLap.value + 1) % 64; }
  for (const m of traffic) { m.position.z += (speed - 20) * dt; if (m.position.z > 10) { m.position.z -= 230; m.position.x = [-3.8, 0, 3.8][Math.floor(Math.random() * 3)]; } if (Math.abs(m.position.z) < 1.6 && Math.abs(m.position.x - x) < 0.7) speed = 12; }
  // picture only, from here on
  travel = (travel + speed * dt * 0.75) % 3400; U.uTravel.value = travel; U.uTime.value = (U.uTime.value + dt) % 3600; U.uSpeed.value = speed; U.uPlayer.value.set(x, 0, -1.7);
  const fast = STEP >= 9 ? THREE.MathUtils.smoothstep(speed, 28, 55) : 0, tall = innerWidth < innerHeight ? 1 : 0, t = U.uTime.value; lean = THREE.MathUtils.lerp(lean, STEP >= 9 ? player.rotation.z * 0.13 : 0, dt * 6);
  if (STEP >= 7) { const sh = fast * fast * 0.012; camera.position.set(x * 0.78 + Math.sin(t * 31) * sh, 2.12 + Math.sin(t * 43 + 1) * sh, 3.75 - fast * 0.45 + tall * 0.5); camera.lookAt(x * 0.72, 1.02, -7); camera.rotateZ(lean); camera.fov = 58 + fast * 9 + tall * 9; } else { camera.position.set(x * 0.7, 2.5, 5); camera.lookAt(x * 0.6, 1.4, -9); camera.fov = 60; }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (bikes) bikes.update(dt, player, speed); if (mist) mist.update(speed);
  for (let i = 0; i < vehicles.length; i++) { const o = vehicles[i]; if (shadows) { M.makeTranslation(o.position.x, 0.02, o.position.z - 0.72); shadows.setMatrixAt(i, M); } if (cones) { M.makeTranslation(o.position.x, 0, o.position.z); cones.setMatrixAt(i, M); } } if (shadows) shadows.instanceMatrix.needsUpdate = true; if (cones) cones.instanceMatrix.needsUpdate = true;
  const fu = view.film.mat.uniforms; v.set(x * 0.72, 1.35, -300).project(camera); fu.uVan.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); v.set(x, 0.72, -0.6).project(camera); const hh = 0.98 / (2 * Math.tan((camera.fov * Math.PI) / 360) * 4.5); fu.uRider.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, (hh * 0.72) / camera.aspect, hh); fu.uBlur.value = fast * 0.075; fu.uT.value = Math.floor(t * 60) % 64;
  if (view.grade) { view.grade.uniforms.uT.value = t; view.grade.uniforms.uAsp.value = camera.aspect; }
  const k = Math.round(speed * 4); if (k !== shown) kmh.textContent = shown = k;
  renderer.info.reset(); if (WET) mirror.render(renderer, scene, camera, hide); view.composer.render(dt); quality.tick(speed);
}
const run = () => renderer.setAnimationLoop(document.hidden ? null : frame); document.addEventListener('visibilitychange', () => { clock.getDelta(); run(); }); run();
globalThis.__game = { renderer, scene, camera, U, city, quality, view, get bikes() { return bikes; }, get speed() { return speed; }, set speed(a) { speed = a; }, get x() { return x; }, traffic, player };
