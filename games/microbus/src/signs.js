// Painted shop boards, billboards and road signs. Every name on them is made up.
import * as THREE from 'three';
import { SIGNS, BOARDS } from './text.js';
import { mulberry } from './config.js';
const fit = (g, t, font, size, w) => { g.font = `${size}px ${font}`; const m = g.measureText(t).width; if (m > w) g.font = `${Math.floor((size * w) / m)}px ${font}`; };
export const fitText = fit;
const tex = (c, r) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (r) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export function shopSheet() {                                   // 2 columns x 8 rows
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'), r = mulberry(4), fonts = ['Ruqaa', 'Rakkas', 'Lalezar', 'Ruqaa', 'Baloo'];
  const pal = [['#b3261e', '#fff1cf', '#f5b51e'], ['#0f5f5a', '#ffe9b0', '#e2452f'], ['#f2e6c9', '#a81f1a', '#0f5f5a'], ['#173f7a', '#ffffff', '#ffcf3a'], ['#e9b01f', '#1d1510', '#b3261e'], ['#1f6b34', '#fff7df', '#ffcf3a'], ['#f7f3e8', '#173f7a', '#d5352a'], ['#5a1d3c', '#ffd9e6', '#ffcf3a']];
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  SIGNS.forEach((s, i) => { const x = (i % 2) * 512, y = Math.floor(i / 2) * 128, [bg, fg, ac] = pal[(i * 5 + (i >> 3)) % 8]; g.save(); g.beginPath(); g.rect(x, y, 512, 128); g.clip(); g.fillStyle = bg; g.fillRect(x, y, 512, 128);
    const k = i % 4; g.fillStyle = ac; if (k === 0) { g.fillRect(x, y + 104, 512, 10); g.fillRect(x, y + 12, 512, 5); } if (k === 1) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120, y); g.lineTo(x + 70, y + 128); g.lineTo(x, y + 128); g.fill(); } if (k === 2) { g.lineWidth = 7; g.strokeStyle = ac; g.strokeRect(x + 12, y + 12, 488, 104); } if (k === 3) { for (let q = 0; q < 2; q++) { g.beginPath(); g.arc(x + 46 + q * 420, y + 64, 27, 0, 7); g.fill(); } }
    fit(g, s, fonts[i % 5], 74, k === 3 ? 340 : 400); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,.28)'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(s, x + (k === 1 ? 286 : 256) + 4, y + 66); g.fillStyle = fg; g.fillText(s, x + (k === 1 ? 286 : 256), y + 61);
    for (let q = 0; q < 26; q++) { g.fillStyle = `rgba(60,45,30,${0.05 + r() * 0.12})`; const w = 2 + r() * 5; g.fillRect(x + r() * 512, y + r() * 60, w, 30 + r() * 90); } const d = g.createLinearGradient(0, y, 0, y + 128); d.addColorStop(0, 'rgba(255,240,210,.10)'); d.addColorStop(1, 'rgba(40,25,10,.30)'); g.fillStyle = d; g.fillRect(x, y, 512, 128); g.restore(); });
  return tex(c);
}
export function boardSheet() {                                  // 2 columns x 4 rows of big adverts
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  const pal = [['#e9f1f4', '#0d4d63', '#e2452f'], ['#7a2413', '#ffe1a3', '#ffb52e'], ['#f7f7f2', '#1a6f8f', '#e2452f'], ['#15171c', '#ffd21f', '#ffffff'], ['#f3dfb8', '#6a2a1c', '#0f5f5a'], ['#0f5f5a', '#fff3d2', '#ffcf3a'], ['#2a1c6b', '#8ff0ff', '#ffffff'], ['#d9e021', '#1b5a22', '#143d18']];
  BOARDS.forEach(([a, b], i) => { const x = (i % 2) * 512, y = Math.floor(i / 2) * 256, [bg, fg, ac] = pal[i]; g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip(); const q = g.createLinearGradient(x, y, x + 512, y + 256); q.addColorStop(0, bg); q.addColorStop(1, bg); g.fillStyle = q; g.fillRect(x, y, 512, 256); g.fillStyle = ac; g.globalAlpha = 0.9;
    if (i === 0) for (let k = 0; k < 7; k++) { g.fillRect(x + 14 + k * 30, y + 236 - (40 + ((k * 53) % 90)), 24, 200); } else if (i === 1) { g.beginPath(); g.ellipse(x + 96, y + 176, 58, 46, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 52, y + 130, 88, 10); } else if (i === 2) { g.fillStyle = '#fff'; g.strokeStyle = ac; g.lineWidth = 8; g.beginPath(); g.moveTo(x + 50, y + 120); g.quadraticCurveTo(x + 95, y + 95, x + 140, y + 120); g.quadraticCurveTo(x + 150, y + 190, x + 118, y + 226); g.quadraticCurveTo(x + 95, y + 170, x + 72, y + 226); g.quadraticCurveTo(x + 40, y + 190, x + 50, y + 120); g.fill(); g.stroke(); } else if (i === 3) { g.fillRect(x + 40, y + 180, 120, 12); g.fillRect(x + 30, y + 158, 18, 56); g.fillRect(x + 152, y + 158, 18, 56); } else if (i === 6) { for (let k = 0; k < 4; k++) { g.beginPath(); g.lineWidth = 12; g.strokeStyle = fg; g.arc(x + 92, y + 226, 20 + k * 27, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); } } else { g.beginPath(); g.arc(x + 90, y + 182, 52, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = fg; fit(g, a, i % 3 === 1 ? 'Rakkas' : 'Lalezar', 100, 450); g.fillText(a, x + 262, y + 82); fit(g, b, 'Baloo', 50, 320); g.fillText(b, x + 330, y + 178); g.restore(); });
  return tex(c);
}
let last = null; export function roadSigns(level) { if (last && last.id === level.id) return last.t; last?.t.dispose(); last = { id: level.id, t: paintRoadSigns(level) }; return last.t; }   // one route at a time in memory
function paintRoadSigns(level) {                              // blue direction board for the gantries, checkpoint board, terminal arch
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  g.fillStyle = '#0d4a8f'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(14, 14, 996, 228); g.fillStyle = '#fff'; g.font = '92px Baloo'; g.fillText(level.to, 700, 92); g.font = '58px Baloo'; g.fillText('أول دوران، واسأل', 690, 182); g.lineWidth = 20; g.beginPath(); g.moveTo(190, 205); g.lineTo(190, 70); g.moveTo(140, 118); g.lineTo(190, 60); g.lineTo(240, 118); g.stroke();
  g.fillStyle = '#b3261e'; g.fillRect(0, 256, 512, 256); g.fillStyle = '#fff'; g.fillRect(16, 272, 480, 224); g.fillStyle = '#b3261e'; g.font = '110px Lalezar'; g.fillText('كمين', 256, 340); g.font = '64px Baloo'; g.fillText('هدّي تحت ٣٠', 256, 442);
  g.fillStyle = '#0f5f5a'; g.fillRect(512, 256, 512, 256); g.strokeStyle = '#ffcf3a'; g.lineWidth = 10; g.strokeRect(526, 270, 484, 228); g.fillStyle = '#fff1cf'; fit(g, 'موقف ' + level.to, 'Ruqaa', 120, 440); g.fillText('موقف ' + level.to, 768, 384);
  return tex(c);
}
