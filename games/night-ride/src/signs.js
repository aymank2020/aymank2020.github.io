// A sheet of invented neon signs: 8 tall ones on top, 8 wide ones below. No real letters or brands.
import * as THREE from 'three';
import { mulberry } from './config.js';
export function signSheet() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), r = mulberry(77);
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
  const pal = [['#d5281c', '#ffe9c9'], ['#08181c', '#4fe3f2'], ['#f3e6c8', '#b3261a'], ['#12100e', '#ffb14a'], ['#0d5f6b', '#f5efe0'], ['#1a0d10', '#ff5a48'], ['#e9a227', '#20140a'], ['#0b1420', '#dff3ff']];
  // one invented character: strokes on a 3 x 4 grid, always joined
  const glyph = (x, y, s, col, w) => { const px = (i) => x + s * (0.14 + 0.36 * i), py = (j) => y + s * (0.12 + 0.253 * j); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'square'; g.lineJoin = 'miter'; g.beginPath();
    const k = Math.floor(r() * 6); for (let j = 0; j < 4; j++) if (r() < 0.62) { g.moveTo(px(r() < 0.75 ? 0 : 1), py(j)); g.lineTo(px(r() < 0.75 ? 2 : 1), py(j)); }
    for (let i = 0; i < 3; i++) if (r() < 0.6) { const a = Math.floor(r() * 2); g.moveTo(px(i), py(a)); g.lineTo(px(i), py(a + 1 + Math.floor(r() * (3 - a)))); }
    if (k === 1) { g.moveTo(px(0), py(3)); g.lineTo(px(1), py(1)); g.lineTo(px(2), py(3)); } if (k === 2) { g.moveTo(px(2), py(0)); g.lineTo(px(0), py(2)); } if (k === 3) { g.moveTo(px(1.5), py(1.5)); g.arc(px(1), py(1.5), s * 0.18, 0, 6.3); } g.stroke(); };
  const icon = (x, y, s, col, k) => { g.strokeStyle = g.fillStyle = col; g.lineWidth = s * 0.08; g.beginPath(); if (k === 0) { g.arc(x, y, s * 0.32, 0.6, 5.7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.1, 0, 7); g.fill(); } if (k === 1) { for (let i = 0; i < 3; i++) { g.moveTo(x - s * 0.3, y - s * 0.2 + i * s * 0.2); g.quadraticCurveTo(x, y - s * 0.38 + i * s * 0.2, x + s * 0.3, y - s * 0.2 + i * s * 0.2); } g.stroke(); } if (k === 2) { g.moveTo(x, y - s * 0.35); g.lineTo(x + s * 0.3, y + s * 0.25); g.lineTo(x - s * 0.3, y + s * 0.25); g.closePath(); g.stroke(); } if (k === 3) { g.rect(x - s * 0.28, y - s * 0.28, s * 0.56, s * 0.56); g.moveTo(x - s * 0.28, y); g.lineTo(x + s * 0.28, y); g.stroke(); } };
  const panel = (x, y, w, h, [bg, fg]) => { g.fillStyle = bg; g.fillRect(x, y, w, h); const q = g.createLinearGradient(x, y, x, y + h); q.addColorStop(0, 'rgba(0,0,0,.28)'); q.addColorStop(0.5, 'rgba(255,255,255,.06)'); q.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(x + 9, y + 9, w - 18, h - 18); };
  for (let i = 0; i < 8; i++) { const x = i * 128, p = pal[i]; panel(x, 0, 128, 512, p); icon(x + 64, 68, 96, p[1], i % 4); const n = 3 + (i % 2), s = 372 / n; for (let k = 0; k < n; k++) glyph(x + 64 - Math.min(s, 104) / 2, 124 + k * s, Math.min(s, 104), p[1], 11); }
  for (let i = 0; i < 8; i++) { const x = (i % 2) * 512, y = 512 + Math.floor(i / 2) * 128, p = pal[(i * 3 + 2) % 8]; panel(x, y, 512, 128, p); icon(x + 66, y + 64, 100, p[1], (i + 1) % 4); const n = 4; for (let k = 0; k < n; k++) glyph(x + 124 + k * 92, y + 20, 88, p[1], 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
