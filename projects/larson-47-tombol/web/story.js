// "Pria yang Menekan Satu Tombol 47 Kali" — Michael Larson, Press Your Luck 1984.
// Timing dari tools/timing.py: voice_tight 99.13 dtk, TOTAL 2986 frame (99.53 dtk).
import { M, camFromKeys, blinkAt, q, clamp, lerp } from './motion.js';
export const FPS = 30, TOTAL = 2986, DECK = 0;
const SHOT_LEN = 66;
export const SHOTS = Array.from({ length: Math.ceil(TOTAL / SHOT_LEN) }, (_, i) => ({
  id: 's' + i, a: i * SHOT_LEN, b: Math.min(TOTAL - 1, (i + 1) * SHOT_LEN - 1), light: i % 9 === 8 ? 'golden' : 'day',
}));
export const shotAt = (f) => SHOTS[Math.min(SHOTS.length - 1, Math.floor(f / SHOT_LEN))];
export const LIGHTS = {
  day: { az: 130, el: 48, sky: '#d6e6ff', ground: '#8a7a5a', hemi: 1.25, sun: '#fff1dc', sunI: 2.4, fog: '#cfe0f2', fogNear: 60, fogFar: 500,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.18, shadowExt: 22 },
  golden: { az: 20, el: 22, sky: '#ffe0c0', ground: '#7a5a48', hemi: 1.15, sun: '#ffb46c', sunI: 2.7, fog: '#f2d2ae', fogNear: 55, fogFar: 480,
    skyTop: '#7a6ab0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.14, vig: 0.22, shadowExt: 22 },
};
export const lightFor = (S) => LIGHTS[S.light];
// rute hero: ruang TV -> panggung -> papan -> ruang kontrol -> jalan -> cek/perahu
const PATH = [[0, 4.5], [560, 3.2], [900, 0.5], [1250, -2.5], [1700, -4.2], [2050, -8.5], [2350, -13.5], [2600, -17.5], [2986, -20.5]];
export const heroZ = (f) => {
  for (let i = 1; i < PATH.length; i++) if (f <= PATH[i][0]) {
    const [f0, z0] = PATH[i - 1], [f1, z1] = PATH[i];
    return lerp(z0, z1, M.smooth((f - f0) / (f1 - f0)));
  }
  return PATH[PATH.length - 1][1];
};
const KEYS = [];
for (let i = 0; i <= 46; i++) {
  const f = Math.min(TOTAL - 1, i * SHOT_LEN), hz = heroZ(f);
  const v = i % 4;
  const pos = v === 0 ? [2.9, 2.1, hz + 5.2] : v === 1 ? [-2.9, 1.75, hz + 4.7] : v === 2 ? [0.7, 3.6, hz + 7.4] : [1.7, 1.65, hz + 3.6];
  const look = v === 2 ? [0, 1.6, hz - 2.5] : [0, 1.45, hz];
  KEYS.push({ f, pos, look, fov: v === 3 ? 38 : 44, roll: (i % 3 - 1) * 2 });
}
export const camAt = (f) => camFromKeys(KEYS, f, { kicks: [{ f: 1330, a: 0.05 }, { f: 1960, a: 0.05 }, { f: 2560, a: 0.06 }] });
export const dofAt = (f) => ({ focus: 5.2, cinf: 7, near: 1 });
export const worldAt = (f) => ({ f, heroZ: heroZ(f) });

const CAST = {
  michael: { outfit: 'suit', top: '#1d3557', tie: '#c0392b', shirt: '#f6f3ee', hairStyle: 'hair', hair: '#4a2c17', moustache: '#4a2c17' },
  host: { outfit: 'suit', top: '#6c3483', tie: '#f2c14e', hairStyle: 'spiky', hair: '#222222' },
  janie: { outfit: 'dress', top: '#e84393', hairStyle: 'long', hair: '#6b3a1f' },
  ed: { outfit: 'suit', top: '#1e8449', tie: '#f6f3ee', hairStyle: 'bald', hair: '#cccccc', beard: '#aaaaaa' },
  exec: { outfit: 'suit', top: '#2b2f3d', tie: '#7d3c98', hairStyle: 'hair', hair: '#888888', glasses: 'round' },
  exec2: { outfit: 'suit', top: '#5d4037', tie: '#16a085', hairStyle: 'curly', hair: '#111111' },
  friend: { outfit: 'hoodie', top: '#e67e22', hat: 'cap', hatCol: '#2471a3' },
};
const EXPRS = ['grin', 'beam', 'shock', 'laugh', 'smirk', 'nervous', 'think', 'wink'];
const ARMS = [['hold', 'hold'], ['up', 'wave'], ['point', 'hold'], ['wave', 'up'], ['hip', 'point'], ['holdUp', 'hold']];
const actor = (T, who, f, pos, seed, extra = {}) => {
  const beat = Math.floor(f / 16 + seed);
  const o = {
    expr: extra.expr || EXPRS[beat % EXPRS.length],
    L: ARMS[beat % ARMS.length][0], R: ARMS[beat % ARMS.length][1],
    look: q(Math.sin(f * 0.04 + seed) * 0.7, 2), headTilt: beat % 2 ? 5 : -5,
    blink: blinkAt(f, seed), ...(extra.opts || {}),
  };
  return {
    key: who + JSON.stringify(o),
    draw: (p) => { p.g.translate(300, 975); p.g.scale(1.35, 1.35); T.rick(p.g, CAST[who], o); },
    x: pos[0], y: pos[1] + Math.abs(Math.sin(f * 0.22 + seed * 2)) * 0.07, z: pos[2],
    s: extra.s || 1, ground: 0, order: extra.order || 2,
  };
};
export const actorsAt = (f, T) => {
  const hz = heroZ(f), out = [];
  const heroExpr = f < 560 ? 'nervous' : f < 1250 ? 'think' : f < 2050 ? 'grin' : f < 2450 ? 'shock' : 'beam';
  out.push(actor(T, 'michael', f, [Math.sin(f * 0.02) * 0.3, 0, hz], 1, { expr: heroExpr, s: 1.12, order: 3 }));
  out.push(actor(T, 'friend', f, [-2.6, 0, 3.6], 2, { expr: f > 560 && f < 700 ? 'laugh' : undefined }));
  out.push(actor(T, 'host', f, [2.7, 0, -1.8], 3));
  out.push(actor(T, 'janie', f, [-2.7, 0, -2.6], 4));
  out.push(actor(T, 'ed', f, [2.7, 0, -4.6], 5));
  out.push(actor(T, 'exec', f, [-2.5, 0, -10.5], 6, { expr: f > 1800 ? 'shock' : 'stern' }));
  out.push(actor(T, 'exec2', f, [2.5, 0, -11.5], 7, { expr: f > 1800 ? 'nervous' : undefined }));
  out.push(actor(T, 'host', f, [-2.8, 0, -16.5], 8));
  out.push(actor(T, 'janie', f, [2.8, 0, -19.5], 9, { expr: 'beam' }));
  out.push(actor(T, 'ed', f, [-2.8, 0, -21.5], 10, { expr: 'laugh' }));
  // penonton dua sisi sepanjang rute
  const crowd = ['friend', 'janie', 'ed', 'host', 'exec2'];
  for (let i = 0; i < 12; i++) {
    out.push(actor(T, crowd[i % crowd.length], f, [i % 2 ? 3.9 : -3.9, 0, 5 - i * 2.3], 20 + i, { s: 0.92 }));
  }
  return out;
};
export const fxAt = (f, T) => {
  const out = [], hz = heroZ(f);
  if (f > 1250) {
    const t = q((f % 45) / 45, 2);
    out.push({ key: 'burst' + t, draw: (p) => { p.g.translate(50, 250); T.fxBurst(p, t, '#ffe27a'); },
      x: 0, y: 2.6, z: hz - 1.5, s: 0.8, blob: false, shadow: false, order: 5 });
  }
  if (f > 2450) {
    const t = q((f % 60) / 60, 2);
    out.push({ key: 'stars' + t, draw: (p) => { p.g.translate(90, 320); T.fxStars(p, t); },
      x: 0, y: 2.8, z: hz - 1, s: 0.9, blob: false, shadow: false, order: 5 });
  }
  return out;
};
