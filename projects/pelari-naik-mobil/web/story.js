// "Pelari yang Memenangkan Maraton dengan Naik Mobil" — Fred Lorz, Saint Louis 1904.
// Murni kit Nbill27/StyleRicksClipskit: karakter rick.js, satu penerbangan kamera,
// komposisi baru <=2,2 dtk, >=4 layer gerak/shot, caption Lilita One 1 kata (tools/captions.py).
// Timing dari tools/timing.py: voice_tight 69,03 dtk, TOTAL 2080 frame (69,33 dtk).
import { M, camFromKeys, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 2080, DECK = 0;
const SHOT_LEN = 45;
export const SHOTS = Array.from({ length: Math.ceil(TOTAL / SHOT_LEN) }, (_, i) => ({
  id: 's' + i, a: i * SHOT_LEN, b: Math.min(TOTAL - 1, (i + 1) * SHOT_LEN - 1),
  light: i >= 4 && i <= 6 ? 'night' : (i >= 29 ? 'golden' : 'day'),
}));
export const shotAt = (f) => SHOTS[Math.min(SHOTS.length - 1, Math.floor(f / SHOT_LEN))];
export const LIGHTS = {
  day: { az: 130, el: 52, sky: '#d6e6ff', ground: '#8a7a5a', hemi: 0.95, sun: '#fff1dc', sunI: 3.1, fog: '#cfe0f2', fogNear: 95, fogFar: 800,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.28, vig: 0.16, shadowExt: 22 },
  night: { az: 200, el: 35, sky: '#a8c8f0', ground: '#4a5678', hemi: 1.05, sun: '#bcd6ff', sunI: 2.6, fog: '#5a76b8', fogNear: 80, fogFar: 700,
    skyTop: '#274b8f', skyHor: '#7aa0d8', sat: 1.3, vig: 0.2, shadowExt: 22 },
  golden: { az: 20, el: 24, sky: '#ffe0c0', ground: '#7a5a48', hemi: 0.88, sun: '#ffb46c', sunI: 3.3, fog: '#f2d2ae', fogNear: 90, fogFar: 760,
    skyTop: '#7a6ab0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.3, vig: 0.2, shadowExt: 22 },
};
export const lightFor = (S) => LIGHTS[S.light];
// rute hero satu arah menyusuri set luar ruangan: finis stadion -> jalan malam ->
// start berdebu -> ejekan -> kram+mobil -> naik mobil -> mogok -> finis -> medali ->
// kolam analogi -> protes/larangan -> finis Boston
const PATH = [[0, 6.5], [200, 3.5], [340, 0.5], [530, -3.5], [630, -6.5], [800, -10], [950, -14.5],
  [1160, -19], [1310, -22.5], [1410, -25.5], [1510, -28.5], [1740, -33], [1850, -36.5], [2080, -41]];
export const heroZ = (f) => {
  for (let i = 1; i < PATH.length; i++) if (f <= PATH[i][0]) {
    const [f0, z0] = PATH[i - 1], [f1, z1] = PATH[i];
    return lerp(z0, z1, M.smooth((f - f0) / (f1 - f0)));
  }
  return PATH[PATH.length - 1][1];
};
// seberapa "duduk di mobil" hero (0..1), semua transisi smoothstep -> tidak ada teleport
export const sitAmt = (f) => M.smooth(ramp(f, 745, 800)) * (1 - M.smooth(ramp(f, 995, 1050)));
export const carAt = (f) => {
  // mobil datang dari belakang hero (f 680-760), jalan bareng hero, mogok & tertinggal sesudah 1000
  const hz = heroZ(f);
  const arrive = M.smooth(ramp(f, 680, 760));
  const leave = M.smooth(ramp(f, 1000, 1150));
  const z = lerp(hz + 7, hz - 0.2, arrive) + leave * 6;
  // v3: mobil TIDAK motong jalur kamera — datang dari kanan luar, mogok menepi kanan
  const x = lerp(3.9, 1.7, arrive * arrive) + leave * leave * 2.6;
  return { x, z, moving: arrive * (1 - leave), smoke: M.smooth(ramp(f, 950, 1010)) };
};
// Kamera: satu penerbangan kontinu, kunci tiap ~2 dtk bergantian skala/sudut (kit F28-F31)
const BEATS = [];
for (let i = 0, f = 0; f <= TOTAL; i++, f += 45) {
  // v3: sudut dibatasi |ang|<=0.24 (kamera |x|<=1,85, jauh dari elemen samping >=5,7),
  // ayunan radius/fov/y diperlebar + kunci 45 frame -> komposisi berubah <=2,2 dtk
  const ang = [ -0.24, 0.20, -0.08, 0.24, -0.18, 0.10 ][i % 6];
  const rad = [ 8.0, 6.1, 7.3, 5.9, 7.7, 6.5 ][i % 6];
  const y = [ 3.0, 1.8, 2.6, 1.7, 2.9, 2.1 ][i % 6];
  const fov = [ 52, 37, 46, 36, 49, 40 ][i % 6];
  BEATS.push([Math.min(f, TOTAL), ang, rad, y, 1.42, fov]);
}
const KEYS = BEATS.map(([f, ang0, rad, y, lookY, fov]) => {
  const hz = heroZ(f), sit = sitAmt(f);
  const ang = sit > 0.05 ? -Math.abs(ang0) - 0.04 : ang0; // v4: kamera kiri saat di mobil, bodi mobil tidak foreground
  return { f, ease: 'smooth', pos: [Math.sin(ang) * rad, y, hz + Math.cos(ang) * rad],
           look: [lerp(Math.sin(ang) * 0.3, 1.15, sit), lerp(lookY, 1.85, sit), hz - 0.5], fov, roll: Math.sin(f * 0.004) * 1.2 };
});
export const camAt = (f) => camFromKeys(KEYS, f, { creep: 0, kicks: [{ f: 1153, a: 0.03 }, { f: 1992, a: 0.035 }] });
export const dofAt = () => ({ focus: 5.6, cinf: 4, near: 1 });
export const worldAt = (f) => ({ f, heroZ: heroZ(f), car: carAt(f), sit: sitAmt(f) });

const CAST = {
  fred: { outfit: 'tee', top: '#c0392b', pants: '#f6f3ee', hairStyle: 'hair', hair: '#3a2415' },
  manager: { outfit: 'suit', top: '#7a4a2a', tie: '#b83a3a', hat: 'bowler', hatCol: '#2a2428', moustache: '#3a2415' },
  alice: { outfit: 'dress', top: '#2e6da4', hairStyle: 'long', hair: '#5a3a1f' },
  official: { outfit: 'suit', top: '#22232b', tie: '#f2c14e', hairStyle: 'bald', beard: '#888888', glasses: 'round' },
  rival1: { outfit: 'tee', top: '#b83a3a', hairStyle: 'spiky', hair: '#111111' },
  rival2: { outfit: 'tee', top: '#2a7f8f', hairStyle: 'curly', hair: '#222222' },
  rival3: { outfit: 'tee', top: '#d9a441', hat: 'cap', hatCol: '#b83a3a' },
  fan: { outfit: 'hoodie', top: '#5f8a3c', hat: 'flatcap', hatCol: '#6b5a48' },
};
// aktor generik: semua parameter kontinu terhadap f (QC gerak: tanpa lompatan pose)
const actor = (T, who, f, pos, seed, extra = {}) => {
  const run = extra.run ?? 0;                       // 0 diam .. 1 lari penuh
  const phase = (f * (0.012 + run * 0.055) + seed * 0.37) % 1;
  const beatF = f / 36 + seed, beat = Math.floor(beatF), bt = beatF - beat;
  const easeJoint = (delay, over) => { const u = clamp((bt - delay) / 0.75); return u <= 0 ? 0 : M.anticip(u, over); };
  const ARMS = extra.arms || [['hold', 'hold'], ['up', 'wave'], ['point', 'hold'], ['wave', 'up'], ['hip', 'point'], ['holdUp', 'hold']];
  const A = ARMS[beat % ARMS.length], B = ARMS[(beat + 1) % ARMS.length];
  const expr = extra.expr || ['grin', 'beam', 'smirk', 'laugh', 'wink', 'think'][Math.floor(f / 72 + seed) % 6];
  const o = {
    expr,
    L: { a: A[0], b: B[0], t: easeJoint(0.02, 0.10), ph: q(f * 0.045 + seed, 3) },
    R: { a: A[1], b: B[1], t: easeJoint(0.10, 0.14), ph: q(f * 0.045 + seed + 2.1, 3) },
    look: q(Math.sin(f * 0.021 + seed * 2.1) * 0.75, 2),
    headTilt: q(Math.sin(f * 0.03 + seed) * 6 + Math.sin(f * 0.11 + seed) * 1.6, 1),
    blink: blinkAt(f, seed), weight: 1.35,
    walk: q(phase, 3),
    squash: q(Math.sin(f * (0.1 + run * 0.22) + seed * 2) * (0.012 + run * 0.02), 3),
    ...(extra.opts || {}),
  };
  if (extra.laurel) o.laurel = true;
  return {
    key: who + JSON.stringify(o),
    draw: (p) => { p.g.translate(300, 975); p.g.scale(1.55, 1.08); T.rick(p.g, CAST[who], o); },
    x: pos[0] + Math.sin(f * 0.017 + seed * 3) * 0.1,
    y: pos[1] + Math.abs(Math.sin(phase * Math.PI * 2)) * (0.02 + run * 0.07),
    z: pos[2], s: extra.s || 1, ground: 0, order: extra.order || 2,
  };
};
export const actorsAt = (f, T) => {
  const hz = heroZ(f), sit = sitAmt(f), car = carAt(f), out = [];
  const heroExpr = f < 200 ? 'beam' : f < 530 ? 'think' : f < 700 ? 'nervous' : f < 950 ? 'smirk'
    : f < 1310 ? 'beam' : f < 1510 ? 'shock' : f < 1740 ? 'nervous' : 'beam';
  const runAmt = (1 - sit) * (f > 620 && f < 700 ? 0.15 : 1);
  out.push(actor(T, 'fred', f, [lerp(Math.sin(f * 0.02) * 0.25, car.x - 0.45, sit), sit * 1.02, hz], 1, {
    expr: heroExpr, s: 1.12, order: 3, run: runAmt,
    arms: sit > 0.5 ? [['wave', 'hold'], ['wave', 'up'], ['hold', 'wave']] : undefined,
    opts: sit > 0.05 ? { pose: 'sit' } : {},
    laurel: f > 1205 && f < 1650,
  }));
  // manajer di mobil (selalu duduk, ikut posisi mobil)
  out.push(actor(T, 'manager', f, [car.x + 0.45, 1.02, car.z - 0.15], 5, {
    expr: f > 950 && f < 1100 ? 'shock' : 'grin', s: 1.0, order: 3, opts: { pose: 'sit' },
    arms: [['hold', 'hold'], ['point', 'hold']],
  }));
  // rival lari di samping hero (reactors), tertinggal saat hero naik mobil
  const lag = sit * 2.2;
  out.push(actor(T, 'rival1', f, [-1.8, 0, hz - 0.6 - lag], 2, { run: 1, expr: sit > 0.5 ? 'shock' : undefined }));
  out.push(actor(T, 'rival2', f, [2.7, 0, hz - 1.4 - lag * 0.7], 3, { run: 1 }));
  out.push(actor(T, 'rival3', f, [-1.7, 0, hz + 1.3], 4, { run: 1 }));
  // Alice + ofisial di zona medali/protes
  out.push(actor(T, 'alice', f, [1.75, 0, -21.6], 6, { expr: f > 1505 ? 'shock' : 'beam' }));
  out.push(actor(T, 'official', f, [-1.75, 0, -22.2], 7, { expr: f > 1505 && f < 1740 ? 'angry' : 'stern' }));
  out.push(actor(T, 'official', f, [-1.8, 0, -32.6], 8, { expr: 'angry', arms: [['point', 'point'], ['up', 'point']] }));
  // penonton dua sisi sepanjang rute (extras >=25% frame, kit D21)
  const crowd = ['fan', 'alice', 'rival3', 'manager', 'rival1', 'rival2'];
  for (let i = 0; i < 16; i++) {
    out.push(actor(T, crowd[i % crowd.length], f, [i % 2 ? 5.7 : -5.7, 0, 7 - i * 3.1], 20 + i, { s: 0.8 }));
  }
  return out;
};
export const fxAt = (f, T) => {
  const out = [], hz = heroZ(f);
  if (f > 1850) { // confetti 2D dilarang kit D22b -> pakai bintang fx kit hanya sbg glow kartu? tidak: kosong, confetti 3D di main
  }
  if (f > 1100 && f < 1350) {
    const t = q((f % 45) / 45, 2);
    out.push({ key: 'burst' + t, draw: (p) => { p.g.translate(50, 250); T.fxBurst(p, t, '#ffe27a'); },
      x: 0, y: 2.7, z: hz - 1.6, s: 0.8, blob: false, shadow: false, order: 5 });
  }
  return out;
};
