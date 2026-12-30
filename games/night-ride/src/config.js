// Everything you may want to tune is here.
import * as THREE from 'three';
const m = /step-(\d+)/.exec(location.hash);
export const STEP = m ? Math.max(1, Math.min(10, +m[1])) : 10;   // open the page with #step-1 ... #step-10 to see the game after each upgrade
export const ROAD = 6, L = 480, BEHIND = 40, LAMP_GAP = 30;       // half road width, street length before it repeats, metres kept behind the camera, metres between lamps
export const NIGHT = STEP >= 4, WET = STEP >= 3;

// final colour grade (step 6). G turns it on and off.
export const GRADE = { shadows: [-0.012, 0.012, 0.022], highlights: [0.045, 0.018, -0.03], contrast: 0.32, vignette: 0.42, aberration: 0.0016, grain: 0.035, saturation: 1.06 };
export const BLOOM = { strength: 0.34, radius: 0.45, threshold: 1 };

const day = { cold: '#2f8088', warm: '#2f8088', density: 0.0042, hemi: 2, sun: 2, env: 0, lamps: 0, neon: 0, windows: 0.25, headlight: 0 };
const dusk = { cold: '#77838c', warm: '#8d959a', density: 0.0052, hemi: 1.15, sun: 1.1, env: 0.55, lamps: 0, neon: 0, windows: 0.12, headlight: 0 };
const night = { cold: '#0a1119', warm: '#0f1720', density: 0.0066, hemi: 0.85, sun: 0.22, env: 0.7, lamps: 1, neon: 1, windows: 1, headlight: 1 };
const mist = { ...night, cold: '#101b26', warm: '#7a5730', density: 0.0098 };
export const MOOD = STEP === 1 ? day : STEP < 4 ? dusk : STEP === 4 ? night : mist;

// uniforms shared by every material
export const U = {
  uScroll: { value: 0 }, uLap: { value: 0 }, uTime: { value: 0 }, uSpeed: { value: 0 }, uNoise: { value: null },
  uCold: { value: new THREE.Color(MOOD.cold) }, uWarm: { value: new THREE.Color(MOOD.warm) }, uDensity: { value: MOOD.density },
  uLamp: { value: MOOD.lamps }, uNeon: { value: MOOD.neon }, uWin: { value: MOOD.windows }, uHead: { value: MOOD.headlight },
  uPlayer: { value: new THREE.Vector3() }, uSign: { value: STEP >= 4 ? 1 : 0 }
};
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
