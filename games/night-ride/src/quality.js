// Step 10: measures the frame time and moves one quality level at a time.
// Order: pixel ratio, mirror size, bloom size, rain drops (from here the rider also uses the light model), depth of field, then a last-resort level for weak phones.
import * as THREE from 'three';
const LEVELS = [
  { ratio: 2, mirror: 0.5, bloom: 1, rain: 1, dof: 1 }, { ratio: 1.6, mirror: 0.5, bloom: 1, rain: 1, dof: 1 }, { ratio: 1.3, mirror: 0.5, bloom: 1, rain: 1, dof: 1 }, { ratio: 1, mirror: 0.5, bloom: 1, rain: 1, dof: 1 },
  { ratio: 1, mirror: 0.32, bloom: 1, rain: 1, dof: 1 }, { ratio: 1, mirror: 0.32, bloom: 0.5, rain: 1, dof: 1 }, { ratio: 1, mirror: 0.32, bloom: 0.5, rain: 0.4, dof: 1 }, { ratio: 1, mirror: 0.32, bloom: 0.5, rain: 0.4, dof: 0 }, { ratio: 0.75, mirror: 0.25, bloom: 0.5, rain: 0.3, dof: 0 }
];
export class Quality {
  constructor(o) { Object.assign(this, o); this.level = this.enabled && matchMedia('(pointer: coarse)').matches ? 2 : 0; this.t = 0; this.n = 0; this.last = performance.now(); this.changed = this.last; this.good = 0; this.ceiling = 0; this.until = 0; this.fps = 0; this.size = new THREE.Vector2(); this.el = null; this.calls = 0; this.tris = 0; }
  apply() { const q = LEVELS[this.level], { renderer, view, mirror } = this, w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, q.ratio)); renderer.setSize(w, h); view.q.bloom = q.bloom; view.composer.setPixelRatio(renderer.getPixelRatio()); view.composer.setSize(w, h); mirror.scale = q.mirror; renderer.getDrawingBufferSize(this.size); mirror.setSize(this.size.x, this.size.y); if (this.drops) this.drops.geometry.setDrawRange(0, Math.round(this.drops.userData.full * q.rain) * 2); if (view.film.mat.uniforms.uDof.value !== q.dof && this.enabled) view.film.mat.uniforms.uDof.value = q.dof; this.onSize(); }
  go(d, now) { const to = Math.max(0, Math.min(LEVELS.length - 1, this.level + d)); if (to === this.level) return; if (d > 0) { this.ceiling = this.level; this.until = now + 30000; } this.level = to; this.changed = now; this.good = 0; this.apply(); }      // d > 0 is a lower quality
  tick(speed) { const now = performance.now(); this.n++; this.calls = this.renderer.info.render.calls; this.tris = this.renderer.info.render.triangles; if (now - this.last > 3000) { this.last = now; this.n = 0; return; } if (now - this.last < 1000) return;
    this.fps = (this.n * 1000) / (now - this.last); this.n = 0; this.last = now; if (this.el) this.write();
    if (!this.enabled || now - this.changed < 2000) return; if (this.fps < 50) { this.go(1, now); return; } this.good = this.fps > 58 ? this.good + 1 : 0; if (this.good >= 5 && this.level > 0 && !(this.level - 1 <= this.ceiling && now < this.until)) this.go(-1, now); }
  write() { this.el.textContent = `${this.fps.toFixed(0)} fps\nquality ${LEVELS.length - this.level} / ${LEVELS.length}\n${this.calls} draw calls\n${(this.tris / 1000).toFixed(0)}k triangles\n${this.copies} street parts`; }
  panel() { if (this.el) { this.el.remove(); this.el = null; return; } this.el = document.createElement('pre'); this.el.id = 'perf'; document.body.appendChild(this.el); this.write(); }
}
