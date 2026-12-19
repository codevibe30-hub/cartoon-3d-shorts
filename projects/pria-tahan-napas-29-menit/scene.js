// Kesehatan: Pria yang Menahan Napas 29 Menit di Dalam Air (Vitomir Maricic)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#e8f6fb', fog: '#e8f6fb', fogDensity: 0.003, exposure: 1.16, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 503});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
const NAVY = '#16324f', TEAL = '#0e7c86', AQUA = '#17b6cf', DEEP = '#0b4f6c', GOLD = '#e8a83c',
      CREAM = '#fdf3e0', RED = '#d63a4a', GREEN = '#1e9e5a', PINK = '#e86a92', CORAL = '#ff7a59';
const M = {
  gold: paint({color: GOLD, metalness: 0.4, roughness: 0.25}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#c7d3de', metalness: 0.65, roughness: 0.22}),
  dark: paint({color: '#26303a', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  navy: paint({color: NAVY}), red: paint({color: RED}), teal: paint({color: TEAL}),
  water: new THREE.MeshStandardMaterial({color: '#25b8d8', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.78}),
  glass: new THREE.MeshStandardMaterial({color: '#cdeef7', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});
scene.add(new THREE.HemisphereLight('#ffffff', '#bfe6f2', 1.25));
const sun = new THREE.DirectionalLight('#fff6e0', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#dff4ff', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#eaf6fa' : '#d8edf5', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
  }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 3); line(g, 0, i * t, w, i * t, 3); }
}, [5, 5]);
function room(cx, wallMat) {
  add(new THREE.PlaneGeometry(11, 12), paint({map: floorTex, roughness: 0.22}), [cx, 0, 0.6], [-Math.PI / 2, 0, 0], false);
  box(11, 4.4, 0.24, wallMat, [cx, 2.2, -3.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx - 4.6, 2.2, -0.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx + 4.6, 2.2, -0.4], 0.02);
  box(11, 0.22, 9.4, M.cream, [cx, 4.42, -0.4], 0.02);
  for (const dx of [-2.2, 0, 2.2]) { box(1.5, 0.09, 0.5, M.white, [cx + dx, 4.28, -0.6], 0.03); box(1.34, 0.05, 0.36, M.lampGlow, [cx + dx, 4.22, -0.6], 0.02); }
}
const wallTex = (base, stripe) => tex(1024, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = stripe; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = shade(base, -0.08); g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
const signTex = (word, sub, bg = DEEP, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  g.fillStyle = GOLD; g.fillRect(0, h - 26, w, 26);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = `900 ${word.length > 14 ? 64 : word.length > 11 ? 78 : word.length > 9 ? 92 : 132}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 56px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 10); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
function signBoard(word, sub, bg, x, y, z, wdt = 2.9) {
  const t = signTex(word, sub, bg);
  box(wdt, 0.78, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}), [x, y, z], 0.04);
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.4, 0.4, 0.09, M.teal, [0, 0, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(0.35, 0.35, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.07], 0.01, [0, 0, -a])); }
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  min.add(box(0.04, 0.28, 0.025, M.teal, [0, 0.1, 0], 0.01));
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  sec.add(box(0.018, 0.31, 0.02, M.red, [0, 0.09, 0], 0.008));
  g.add(sph(0.045, M.gold, [0, 0, 0.11]));
  return {min, sec};
}
function monitor(x, y, z, screen, w = 1.4) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(w, w * 0.82, 0.09, M.dark, [0, 0, 0], 0.04));
  const scr = add(new THREE.PlaneGeometry(w * 0.92, w * 0.74),
    new THREE.MeshBasicMaterial({map: screen, toneMapped: false}), [0, 0, 0.055], [0, 0, 0], false); g.add(scr);
  g.add(sph(0.028, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [w * 0.42, -w * 0.36, 0.06]));
  return {group: g, screen: scr};
}
const puffs = [];
function puff(x, y, z, color = '#bfefff', n = 8, rise = 0.9) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.025 + (i % 3) * 0.013,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.userData = {x, y, z, ph: i / n, rise};
    puffs.push(o);
  }
}
function pool(cx, cz) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  g.add(box(4.6, 0.5, 1.9, paintOf('#e8f4f8'), [0, 0.25, 0], 0.05));
  const surf = box(4.3, 0.1, 1.6, M.water, [0, 0.52, 0], 0.03); g.add(surf);
  for (let i = 0; i < 3; i++) {
    const laneZ = -0.5 + i * 0.5;
    for (let j = 0; j < 9; j++) g.add(sph(0.07, paintOf(j % 2 ? RED : '#ffffff'), [-1.9 + j * 0.48, 0.6, laneZ]));
  }
  for (const sx of [-1, 1]) g.add(box(0.55, 0.75, 0.55, paintOf(NAVY), [sx * 2.55, 0.38, -0.5], 0.05));
  return {group: g, surf};
}
function o2Tank(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  g.add(cyl(0.3, 0.3, 1.5, paintOf(GREEN), [0, 0.78, 0], [0, 0, 0], 36));
  g.add(sph(0.3, paintOf(GREEN), [0, 1.53, 0], [1, 0.6, 1]));
  g.add(box(0.42, 0.34, 0.04, M.cream, [0, 0.95, 0.29], 0.02));
  g.add(cyl(0.09, 0.09, 0.18, M.chrome, [0, 1.78, 0]));
  g.add(cyl(0.14, 0.14, 0.05, M.red, [0.16, 1.86, 0], [0, 0, Math.PI / 2], 24));
  g.add(cyl(0.03, 0.03, 0.9, M.dark, [0.3, 1.35, 0.1], [0, 0, 0.35]));
  return g;
}
function ring(x, y, z, color) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const tor = add(new THREE.TorusGeometry(0.42, 0.15, 20, 40), paintOf(color), [0, 0, 0], [Math.PI / 2.4, 0, 0]); g.add(tor);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2;
    g.add(box(0.2, 0.2, 0.34, M.white, [Math.cos(a) * 0.42, Math.sin(a) * 0.18, Math.sin(a) * 0.3], 0.04, [0.4, 0, a])); }
  return g;
}
function trophy(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  g.add(cyl(0.42, 0.24, 0.65, M.gold, [0, 1.25, 0], [0, 0, 0], 36));
  g.add(cyl(0.1, 0.14, 0.4, M.gold, [0, 0.72, 0]));
  g.add(box(0.65, 0.16, 0.65, M.woodDark, [0, 0.45, 0], 0.03));
  g.add(box(0.85, 0.4, 0.85, paintOf(NAVY), [0, 0.2, 0], 0.04));
  for (const sx of [-1, 1]) {
    const h = add(new THREE.TorusGeometry(0.24, 0.055, 16, 32), M.gold, [sx * 0.46, 1.3, 0], [0, 0, sx * 0.3]); g.add(h);
  }
  return g;
}
function fish(x, y, z, color, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(sph(0.3, paintOf(color), [0, 0, 0], [1.5, 0.85, 0.55]));
  g.add(box(0.3, 0.42, 0.08, paintOf(color), [-0.52, 0, 0], 0.05, [0, 0, 0.5]));
  g.add(sph(0.055, M.dark, [0.3, 0.08, 0.14]));
  return g;
}

// ---------- tekstur episode ----------
const timerTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#062a3a'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#8fe3ff'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('WAKTU TAHAN NAPAS', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 190px "DejaVu Sans",sans-serif'; g.fillText('29:03', w / 2, 292);
  g.fillStyle = GOLD; g.font = '900 56px "DejaVu Sans",sans-serif'; g.fillText('MENIT : DETIK', w / 2, 425);
});
const o2Tex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#0d3325'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#a8e6c3'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('OKSIGEN SEBELUM MULAI', w / 2, 72);
  g.fillStyle = '#ffffff'; g.font = '900 175px "DejaVu Sans",sans-serif'; g.fillText('100%', w / 2, 282);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('UDARA BIASA CUMA 21%', w / 2, 428);
});
const heartTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#1a1030'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#c9b8ff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('JANTUNG MELAMBAT', w / 2, 72);
  g.strokeStyle = '#51ff9a'; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath();
  const pts = [[40, 280], [180, 280], [230, 190], [290, 360], [340, 280], [520, 280], [570, 190], [630, 360], [680, 280], [730, 280]];
  pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('HEMAT OKSIGEN', w / 2, 452);
});
const oldTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#33240d'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('REKOR LAMA 2021', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 185px "DejaVu Sans",sans-serif'; g.fillText('24:37', w / 2, 292);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('BUDIMIR SOBAT', w / 2, 425);
});

// ---------- AREA 1: kolam hotel Opatija (x=0) ----------
room(0, paint({map: wallTex('#e3f2f8', AQUA)}));
signBoard('29 MENIT 3 DETIK', 'TANPA BERNAPAS', DEEP, 0.2, 3.05, -3.22, 2.9);
const pool1 = pool(0.2, -2.0);
const monTimer = monitor(3.3, 2.25, -2.55, timerTex, 1.35);
cyl(0.05, 0.05, 1.6, M.chrome, [3.3, 0.8, -2.55]);
const ring1 = ring(-3.1, 1.05, -1.7, RED);
const ring2 = ring(2.9, 0.85, -1.15, GOLD);
const clock1 = clockUnit(-3.3, 3.05, -3.24);
puff(-0.9, 0.75, -1.8, '#bfefff', 10, 1.3);
puff(1.3, 0.75, -2.1, '#8fe3ff', 8, 1.1);
L.dust(45, [-3.5, 0.3, -3], [3.5, 3.3, 1.2], '#bfefff', 0.02, 0.35);

// ---------- AREA 2: persiapan oksigen (x=-10) ----------
room(-10, paint({map: wallTex('#e6f4ec', GREEN)}));
signBoard('OKSIGEN MURNI', '10 MENIT SEBELUM MULAI', '#14532d', -9.8, 3.05, -3.22, 2.9);
const tankBig = o2Tank(-11.3, -2.0, 1.25);
o2Tank(-12.4, -2.2, 0.95); o2Tank(-8.1, -2.25, 0.9);
box(3.2, 0.1, 0.95, M.wood, [-9.9, 0.82, -2.05], 0.03);
for (const sx of [-1, 1]) box(0.1, 0.8, 0.8, M.woodDark, [-9.9 + sx * 1.45, 0.4, -2.05], 0.02);
// masker di meja
sph(0.26, paintOf('#9fd8d2'), [-9.5, 1.05, -2.0], [1.15, 0.8, 0.9]);
cyl(0.035, 0.035, 1.1, M.dark, [-10.15, 1.15, -2.0], [0, 0, 1.15]);
const monO2 = monitor(-7.55, 2.25, -2.55, o2Tex, 1.4);
cyl(0.05, 0.05, 1.6, M.chrome, [-7.55, 0.8, -2.55]);
const clock2 = clockUnit(-12.95, 3.05, -3.24);
puff(-11.3, 2.35, -1.95, '#c9f5d8', 9, 0.9);
L.dust(45, [-13.5, 0.3, -3], [-6.5, 3.3, 1.2], '#c9f5d8', 0.02, 0.35);

// ---------- AREA 3: lab tubuh (x=10) ----------
room(10, paint({map: wallTex('#ece7f7', '#7a5ec9')}));
signBoard('MODE HEMAT', 'JANTUNG MELAMBAT', '#3b2a6e', 10.2, 3.05, -3.22, 2.9);
// paru-paru raksasa
const lungL = sph(0.62, paintOf(PINK), [9.35, 1.75, -2.15], [0.85, 1.35, 0.7]);
const lungR = sph(0.62, paintOf('#f28bb0'), [10.65, 1.75, -2.15], [0.85, 1.35, 0.7]);
cyl(0.11, 0.13, 0.85, paintOf('#c9b8ff'), [10, 2.75, -2.15]);
cyl(0.08, 0.08, 0.75, paintOf('#c9b8ff'), [9.68, 2.35, -2.15], [0, 0, 0.7]);
cyl(0.08, 0.08, 0.75, paintOf('#c9b8ff'), [10.32, 2.35, -2.15], [0, 0, -0.7]);
box(2.6, 0.1, 0.9, M.wood, [10, 0.82, -2.1], 0.03);
for (const sx of [-1, 1]) box(0.1, 0.8, 0.75, M.woodDark, [10 + sx * 1.15, 0.4, -2.1], 0.02);
const monHeart = monitor(12.65, 2.25, -2.55, heartTex, 1.45);
cyl(0.05, 0.05, 1.6, M.chrome, [12.65, 0.8, -2.55]);
const monOld = monitor(7.5, 2.3, -2.55, oldTex, 1.3);
cyl(0.05, 0.05, 1.65, M.chrome, [7.5, 0.82, -2.55]);
puff(10, 2.5, -2.0, '#d9ccff', 9, 0.9);
L.dust(45, [6.5, 0.3, -3], [13.5, 3.3, 1.2], '#d9ccff', 0.02, 0.35);

// ---------- AREA 4: podium + laut (x=20) ----------
room(20, paint({map: wallTex('#e0f4f7', CORAL)}));
signBoard('REKOR DUNIA BARU', 'GUINNESS 2025', '#0b5e63', 20.2, 3.05, -3.22, 2.9);
const trophyBig = trophy(20.1, -2.15, 1.35);
trophy(18.35, -2.3, 0.8); trophy(21.9, -2.3, 0.8);
const pool4 = pool(20.1, -1.15);
const fish1 = fish(17.6, 2.35, -2.6, CORAL, 1.0);
const fish2 = fish(22.7, 2.5, -2.6, AQUA, 0.85);
const fish3 = fish(21.9, 1.85, -2.7, GOLD, 0.7);
// koral
for (const [kx, kc] of [[17.3, CORAL], [23.0, PINK], [22.45, '#ff9e6e']]) {
  cyl(0.07, 0.11, 0.65, paintOf(kc), [kx, 0.33, -2.55], [0, 0, 0.25]);
  cyl(0.06, 0.09, 0.5, paintOf(kc), [kx + 0.18, 0.25, -2.5], [0, 0, -0.4]);
  sph(0.1, paintOf(kc), [kx - 0.08, 0.68, -2.55]);
}
const clock4 = clockUnit(23.25, 3.05, -3.24);
puff(20.1, 1.9, -2.0, '#ffe2a8', 9, 1.0);
L.dust(45, [16.5, 0.3, -3], [23.5, 3.3, 1.2], '#ffe2a8', 0.02, 0.35);

// ---------- karakter (beda total) ----------
const vitoLooks = {seed: 521, hair: '#2b2118', top: '#0b3d5c', topShade: '#072a40', apron: null, hat: false,
                   face: 'happy', holding: 'none', buttons: false, zip: true};
const judgeLooks = {seed: 523, hair: '#e3b959', top: '#f2f5f9', topShade: '#cdd8e4', apron: null, hat: false,
                    face: 'smirk', holding: 'none', buttons: true, longHair: true};
const coachLooks = {seed: 527, hair: '#8a8f98', top: CORAL, topShade: '#c2522f', apron: null, hat: false,
                    face: 'happy', holding: 'none', buttons: true, stubble: true};
const doctorLooks = {seed: 529, hair: '#4a3220', top: TEAL, topShade: '#0a5a63', apron: '#f7f9fc', apronShade: '#d7e3ee', hat: false,
                     face: 'smirk', holding: 'none', buttons: true, longHair: true};
const fanLooks = {seed: 531, hair: '#7a2e5e', top: GOLD, topShade: '#b87a1f', apron: null, hat: false,
                  face: 'happy', holding: 'none', buttons: false, longHair: true};
const vitoPool = L.person(vitoLooks, [-0.9, 0.32, -1.15], 1.8, 0.16);
const judgePool = L.person(judgeLooks, [1.35, 0, -0.45], 1.66, 0.16);
const coachPool = L.person(coachLooks, [-2.35, 0, -0.45], 1.74, 0.16);
const fanPool = L.person(fanLooks, [2.6, 0, -0.5], 1.62, 0.16);
const vitoO2 = L.person(vitoLooks, [-10.35, 0, -0.45], 1.8, 0.16);
const doctorO2 = L.person(doctorLooks, [-8.75, 0, -0.5], 1.66, 0.16);
const coachO2 = L.person(coachLooks, [-12.15, 0, -0.45], 1.74, 0.16);
const vitoLab = L.person(vitoLooks, [10.7, 0, -0.45], 1.8, 0.16);
const doctorLab = L.person(doctorLooks, [8.8, 0, -0.5], 1.66, 0.16);
const judgeLab = L.person(judgeLooks, [12.35, 0, -0.45], 1.66, 0.16);
const vitoPod = L.person(vitoLooks, [19.2, 0, -0.4], 1.8, 0.16);
const judgePod = L.person(judgeLooks, [21.25, 0, -0.45], 1.66, 0.16);
const fanPod = L.person(fanLooks, [17.75, 0, -0.5], 1.62, 0.16);
const coachPod = L.person(coachLooks, [22.45, 0, -0.5], 1.74, 0.16);
const allPeople = [vitoPool, judgePool, coachPool, fanPool, vitoO2, doctorO2, coachO2,
                   vitoLab, doctorLab, judgeLab, vitoPod, judgePod, fanPod, coachPod];
const blinkAt = (t, off = 0) => ((t + off) % 3.1) < 0.09;
function pose(p, t, o = {}) {
  const sway = Math.sin(t * 1.7 + (o.phase || 0)) * 1.6;
  L.act(p, {face: o.face, blink: blinkAt(t, o.phase || 0),
    lean: (o.lean || 0) + sway * 0.55,
    tilt: (o.tilt || 0) + Math.sin(t * 1.3 + (o.phase || 0) + 0.7) * 2.4,
    bob: (o.bob || 0) + Math.sin(t * 2.6 + (o.phase || 0)) * 7,
    walk: o.walk, wave: o.wave, armL: o.armL, reach: o.reach, reachL: o.reachL});
}
const waveAt = t => 28 + 16 * Math.sin(t * 7.5);
const lineAt = i => LINES[i - 1];
const shots = [];
function shot(from, to, camA, camB, lookA, lookB, zoom, actFn, fade = 0.2) {
  const z2 = {start: (zoom.start || 1) * 0.98, creep: (zoom.creep || 0) * 0.6,
              punches: (zoom.punches || []).map(([a, b, c]) => [a, b * 0.5, c])};
  shots.push({from, to, fade, zoom: z2, focusOn: () => lookB,
    camera(t, k) {
      const e = smooth(k);
      const cp = mix(camA, camB, e); cp[2] += 0.9;
      camera.position.set(...cp);
      camera.lookAt(...mix(lookA, lookB, e));
      for (const p of allPeople) L.face(p);
      if (actFn) actFn(t, k);
    }});
}
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i); shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
// 1 hook: Vitomir di kolam, gelembung naik, papan 29 menit
S(1, 0, 1, [-0.5, 1.65, 3.3], [0.4, 1.6, 2.9], [-0.4, 1.3, -0.95], [0.5, 1.35, -1.05], {start: 1.22, creep: 0.12, punches: [[lineAt(1).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(vitoPool, t, {face: 'happy', wave: waveAt(t)}); pose(judgePool, t, {face: 'shock', phase: 3}); pose(coachPool, t, {face: 'happy', phase: 5}); });
// 2 tanpa bernapas: zoom timer
S(2, 0, 0.55, [2.5, 2.05, 2.2], [3.05, 2.25, 0.2], [2.9, 1.85, -1.5], [3.3, 2.25, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(2).start + 2.0, 0.65, 0.5]]},
  (t) => { pose(judgePool, t, {face: 'shock', phase: 3, reach: [3.15, 2.1, -2.3]}); });
S(2, 0.55, 1, [3.05, 2.25, 0.2], [0.4, 1.65, 3.5], [3.3, 2.25, -2.55], [0.3, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(vitoPool, t, {face: 'happy'}); pose(fanPool, t, {face: 'happy', phase: 4, wave: waveAt(t)}); });
// 3 perkenalan Vitomir
S(3, 0, 1, [-2.8, 1.65, 3.2], [-1.8, 1.55, 2.8], [-2.3, 1.25, -0.85], [-1.4, 1.25, -0.9], {start: 1.24, creep: 0.12},
  (t, k) => { coachPool.position.x = mix([-2.8], [-2.1], smooth(k))[0];
    pose(coachPool, t, {face: 'happy', walk: t * 7.5}); pose(vitoPool, t, {face: 'happy', wave: waveAt(t)}); });
// 4 tanggal + berbaring dasar kolam
S(4, 0, 1, [-1.9, 1.7, 3.4], [-0.7, 1.6, 3.0], [-1.4, 1.25, -0.95], [-0.5, 1.25, -1.0], {start: 1.2, creep: 0.12},
  (t) => { pose(vitoPool, t, {face: 'smirk', tilt: 5, reach: [0.4, 0.7, -1.9]}); pose(judgePool, t, {face: 'smirk', phase: 3}); pose(coachPool, t, {face: 'happy', phase: 5}); });
// 5 kolam 3 meter hotel Opatija: crane papan
S(5, 0, 1, [-0.6, 1.4, 3.9], [0.3, 2.3, 4.0], [-0.2, 1.3, -1.1], [0.2, 2.0, -1.9], {start: 1.06, creep: 0.08, punches: [[lineAt(5).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(vitoPool, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(fanPool, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); });
// 6 juri + penonton
S(6, 0, 1, [2.4, 1.65, 3.3], [1.6, 1.55, 2.9], [2.0, 1.25, -0.9], [1.4, 1.25, -0.9], {start: 1.2, creep: 0.12},
  (t) => { pose(judgePool, t, {face: 'smirk', phase: 3, wave: waveAt(t) * 0.6}); pose(fanPool, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); pose(vitoPool, t, {face: 'happy'}); });
// 7 rahasia oksigen murni: zoom tabung besar
S(7, 0, 0.55, [-12.0, 1.85, 2.1], [-11.5, 1.75, 0.15], [-11.6, 1.6, -1.5], [-11.3, 1.7, -2.0], {start: 0.9, creep: 0.05, punches: [[lineAt(7).start + 1.8, 0.7, 0.5]]},
  (t) => { pose(coachO2, t, {face: 'smirk', phase: 5, reach: [-11.3, 1.8, -1.85]}); });
S(7, 0.55, 1, [-11.5, 1.75, 0.15], [-10.2, 1.65, 3.5], [-11.3, 1.7, -2.0], [-10.1, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(vitoO2, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(doctorO2, t, {face: 'happy', phase: 2}); });
// 8 sepuluh menit tabung 100%
S(8, 0, 1, [-11.4, 1.65, 3.3], [-10.6, 1.55, 2.9], [-11.0, 1.25, -0.95], [-10.4, 1.25, -0.9], {start: 1.08, creep: 0.12, punches: [[lineAt(8).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(vitoO2, t, {face: 'happy', reach: [-11.3, 1.7, -1.85]}); pose(doctorO2, t, {face: 'smirk', phase: 2}); pose(coachO2, t, {face: 'happy', phase: 5}); });
// 9 udara biasa 21%: zoom monitor O2
S(9, 0, 0.55, [-8.3, 2.05, 2.2], [-7.8, 2.25, 0.2], [-8.0, 1.9, -1.5], [-7.55, 2.25, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(9).start + 1.6, 0.65, 0.5]]},
  (t) => { pose(doctorO2, t, {face: 'shock', phase: 2, reach: [-7.7, 2.1, -2.3]}); });
S(9, 0.55, 1, [-7.8, 2.25, 0.2], [-10.1, 1.65, 3.5], [-7.55, 2.25, -2.55], [-10.0, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(vitoO2, t, {face: 'smirk'}); pose(coachO2, t, {face: 'happy', phase: 5}); });
// 10 paru-paru penuh cadangan: zoom paru raksasa
S(10, 0, 0.55, [9.3, 1.9, 2.1], [9.8, 1.8, 0.15], [9.7, 1.65, -1.5], [10, 1.8, -2.15], {start: 0.9, creep: 0.05, punches: [[lineAt(10).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'smirk', phase: 2, reach: [9.5, 1.8, -1.95]}); });
S(10, 0.55, 1, [9.8, 1.8, 0.15], [10.5, 1.65, 3.5], [10, 1.8, -2.15], [10.5, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(vitoLab, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(judgeLab, t, {face: 'happy', phase: 4}); });
// 11 kategori mengizinkan
S(11, 0, 1, [11.6, 1.65, 3.3], [10.8, 1.55, 2.9], [11.2, 1.25, -0.95], [10.7, 1.25, -0.9], {start: 1.08, creep: 0.12, punches: [[lineAt(11).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(vitoLab, t, {face: 'happy', wave: waveAt(t)}); pose(judgeLab, t, {face: 'smirk', phase: 4, wave: waveAt(t + 0.4) * 0.6}); pose(doctorLab, t, {face: 'happy', phase: 2}); });
// 12 tanpa bantuan 10 menit 8 detik: kolam lagi
S(12, 0, 1, [-1.8, 1.65, 3.4], [-0.6, 1.55, 3.0], [-1.3, 1.25, -0.95], [-0.4, 1.25, -0.95], {start: 1.22, creep: 0.12},
  (t, k) => { coachPool.position.x = mix([-3.0], [-2.2], smooth(k))[0];
    pose(coachPool, t, {face: 'happy', phase: 5, walk: t * 7}); pose(vitoPool, t, {face: 'happy', wave: waveAt(t)}); });
// 13 orang biasa menyerah <1 menit
S(13, 0, 1, [2.2, 1.65, 3.3], [1.5, 1.55, 2.9], [1.9, 1.25, -0.9], [1.4, 1.25, -0.9], {start: 1.1, creep: 0.12, punches: [[lineAt(13).start + 1.4, 0.4, 0.45]]},
  (t) => { pose(fanPool, t, {face: 'shock', phase: 4, tilt: 6}); pose(judgePool, t, {face: 'shock', phase: 3}); pose(vitoPool, t, {face: 'smirk'}); });
// 14 latih otak tahan CO2: lab
S(14, 0, 1, [9.1, 1.65, 3.3], [10.3, 1.55, 2.9], [9.6, 1.3, -1.05], [10.6, 1.25, -0.95], {start: 1.1, creep: 0.14},
  (t, k) => { vitoLab.position.x = mix([9.7], [10.9], smooth(k))[0];
    pose(vitoLab, t, {face: 'happy', walk: t * 7.5, reach: [10.4, 1.9, -1.95]}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 15 CO2 bikin panik
S(15, 0, 1, [11.9, 1.65, 3.2], [11.1, 1.55, 2.8], [11.5, 1.25, -0.95], [10.9, 1.25, -0.9], {start: 1.08, creep: 0.12},
  (t) => { vitoLab.position.x = 10.7; pose(vitoLab, t, {face: 'smirk', tilt: 4}); pose(doctorLab, t, {face: 'shock', phase: 2}); pose(judgeLab, t, {face: 'happy', phase: 4}); });
// 16 jantung melambat: zoom monitor jantung
S(16, 0, 0.55, [11.9, 2.05, 2.2], [12.4, 2.25, 0.2], [12.2, 1.9, -1.5], [12.65, 2.25, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(16).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(judgeLab, t, {face: 'happy', phase: 4, reach: [12.45, 2.1, -2.3]}); });
S(16, 0.55, 1, [12.4, 2.25, 0.2], [10.5, 1.65, 3.5], [12.65, 2.25, -2.55], [10.5, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(vitoLab, t, {face: 'tired', tilt: 5}); pose(doctorLab, t, {face: 'happy', phase: 2}); });
// 17 menit demi menit diam di dasar
S(17, 0, 1, [-0.4, 1.7, 3.5], [0.6, 1.6, 3.1], [0.0, 1.3, -1.05], [0.7, 1.3, -1.05], {start: 1.2, creep: 0.12},
  (t) => { pose(vitoPool, t, {face: 'tired', tilt: 6}); pose(judgePool, t, {face: 'smirk', phase: 3}); pose(coachPool, t, {face: 'happy', phase: 5}); pose(fanPool, t, {face: 'happy', phase: 4}); });
// 18 rekor lama 24:37 zoom monitor lama
S(18, 0, 0.55, [8.2, 2.1, 2.1], [7.7, 2.3, 0.15], [7.9, 1.95, -1.5], [7.5, 2.3, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(18).start + 1.6, 0.65, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'smirk', phase: 2, reachL: [7.65, 2.15, -2.3]}); });
S(18, 0.55, 1, [7.7, 2.3, 0.15], [10.4, 1.65, 3.5], [7.5, 2.3, -2.55], [10.4, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(vitoLab, t, {face: 'happy'}); pose(judgeLab, t, {face: 'happy', phase: 4}); });
// 19 Budimir Sobat Kroasia juga
S(19, 0, 1, [9.2, 1.65, 3.4], [10.5, 1.55, 3.0], [9.7, 1.25, -0.95], [10.7, 1.25, -0.95], {start: 1.2, creep: 0.12},
  (t) => { pose(vitoLab, t, {face: 'happy', wave: waveAt(t)}); pose(doctorLab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); pose(judgeLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
// 20 melewati hampir 5 menit: kolam tegang
S(20, 0, 1, [1.9, 1.65, 3.4], [0.9, 1.55, 3.0], [1.4, 1.25, -0.95], [0.7, 1.25, -0.95], {start: 1.1, creep: 0.12, punches: [[lineAt(20).start + 1.4, 0.45, 0.45]]},
  (t) => { pose(judgePool, t, {face: 'shock', phase: 3, reach: [3.15, 2.1, -2.3]}); pose(vitoPool, t, {face: 'tired', tilt: 6}); pose(fanPool, t, {face: 'shock', phase: 4}); });
// 21 muncul ke permukaan 29:03
S(21, 0, 1, [-1.7, 1.6, 3.3], [-0.5, 1.65, 2.9], [-1.2, 1.25, -0.95], [-0.3, 1.35, -1.0], {start: 1.22, creep: 0.12, punches: [[lineAt(21).start + 2.2, 0.45, 0.45]]},
  (t) => { pose(vitoPool, t, {face: 'happy', wave: waveAt(t)}); pose(coachPool, t, {face: 'happy', phase: 5, wave: waveAt(t + 0.4)}); pose(fanPool, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
// 22 Guinness rekor dunia baru: podium trofi
S(22, 0, 1, [18.7, 1.65, 3.4], [19.9, 1.55, 3.0], [19.1, 1.25, -0.95], [20.0, 1.25, -0.95], {start: 1.22, creep: 0.12},
  (t) => { pose(vitoPod, t, {face: 'happy', wave: waveAt(t)}); pose(judgePod, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.4) * 0.7}); pose(fanPod, t, {face: 'happy', phase: 4}); });
// 23 konservasi laut: ikan + koral
S(23, 0, 1, [21.8, 1.7, 3.4], [20.9, 1.6, 3.0], [21.4, 1.35, -1.05], [20.7, 1.3, -1.0], {start: 1.1, creep: 0.12},
  (t) => { pose(vitoPod, t, {face: 'happy', reach: [21.9, 1.9, -2.4]}); pose(coachPod, t, {face: 'happy', phase: 5}); pose(judgePod, t, {face: 'happy', phase: 3}); });
// 24 jangan ditiru fatal
S(24, 0, 1, [19.0, 1.65, 3.3], [19.9, 1.55, 2.9], [19.4, 1.25, -0.9], [20.1, 1.25, -0.95], {start: 1.1, creep: 0.1},
  (t) => { pose(vitoPod, t, {face: 'smirk', tilt: 4}); pose(fanPod, t, {face: 'shock', phase: 4}); pose(judgePod, t, {face: 'smirk', phase: 3}); });
// 25 satu tarikan napas: zoom timer lalu lebar semua melambai
S(25, 0, 0.5, [2.5, 2.05, 2.0], [3.05, 2.25, 0.1], [2.9, 1.9, -1.5], [3.3, 2.25, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(25).start + 1.8, 0.7, 0.5]]},
  (t) => { pose(vitoPool, t, {face: 'happy'}); });
S(25, 0.5, 1, [3.05, 2.25, 0.1], [0.2, 2.2, 5.0], [3.3, 2.25, -2.55], [0.2, 1.45, -1.2], {start: 1.5, creep: -0.6},
  (t) => { pose(vitoPool, t, {face: 'happy', wave: waveAt(t)}); pose(judgePool, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.4)}); pose(coachPool, t, {face: 'happy', phase: 5, wave: waveAt(t + 0.8)}); pose(fanPool, t, {face: 'happy', phase: 4, wave: waveAt(t + 1.2)}); });

function world(t) {
  for (const c of [clock1, clock2, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monTimer.group.scale.set(pulse, pulse, 1); monO2.group.scale.set(pulse, pulse, 1);
  monHeart.group.scale.set(pulse, pulse, 1); monOld.group.scale.set(pulse, pulse, 1);
  pool1.surf.position.y = 0.52 + Math.sin(t * 2.6) * 0.018;
  pool4.surf.position.y = 0.52 + Math.sin(t * 2.6 + 1.4) * 0.018;
  ring1.position.y = 1.05 + Math.sin(t * 2.1) * 0.07; ring1.rotation.z = Math.sin(t * 1.6) * 0.09;
  ring2.position.y = 0.85 + Math.sin(t * 2.4 + 1.2) * 0.06; ring2.rotation.z = Math.sin(t * 1.8 + 0.6) * 0.09;
  const breathe = 1 + Math.sin(t * 1.9) * 0.045;
  lungL.scale.set(0.85 * breathe, 1.35 * breathe, 0.7); lungR.scale.set(0.85 * breathe, 1.35 * breathe, 0.7);
  tankBig.rotation.z = Math.sin(t * 1.5) * 0.015;
  trophyBig.rotation.y = Math.sin(t * 1.3) * 0.22;
  [[fish1, 17.6, 2.35], [fish2, 22.7, 2.5], [fish3, 21.9, 1.85]].forEach(([f, fx, fy], i) => {
    f.position.x = fx + Math.sin(t * 1.1 + i * 2.0) * 0.32;
    f.position.y = fy + Math.sin(t * 2.0 + i * 1.6) * 0.08;
    f.rotation.y = Math.cos(t * 1.1 + i * 2.0) * 0.55;
  });
  puffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
