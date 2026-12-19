// Kesehatan: Pria yang Tidak Makan 382 Hari dan Tetap Hidup (Angus Barbieri)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';

console.log('SCENE START');
const L = makeLook({bg: '#fdf0dc', fog: '#fdf0dc', fogDensity: 0.003, exposure: 1.18, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 211});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;

const TEAL = '#0e7c86', DEEP = '#0b4f5c', GOLD = '#e8a83c', CORAL = '#e4572e', CREAM = '#fdf3e0',
      NAVY = '#1d2a52', BURG = '#8e2f3c', GREEN = '#1e9e5a', SKY = '#2b6fd6', PLUM = '#7b2d5e';
const M = {
  teal: paint({color: TEAL}), deep: paint({color: DEEP}), gold: paint({color: GOLD, metalness: 0.35, roughness: 0.28}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#c7d3de', metalness: 0.65, roughness: 0.22}), dark: paint({color: '#26303a', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  navy: paint({color: NAVY}), burg: paint({color: BURG}),
  glass: new THREE.MeshStandardMaterial({color: '#bfe6f2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});

scene.add(new THREE.HemisphereLight('#fff6e6', '#7fa3a0', 1.2));
const sun = new THREE.DirectionalLight('#fff1d6', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#d8f2ff', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);

// ---------- textures ----------
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#cfe4e0' : '#a9cbc6', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
  }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 3); line(g, 0, i * t, w, i * t, 3); }
}, [5, 5]);
const signTex = (word, sub, bg = DEEP, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  g.fillStyle = GOLD; g.fillRect(0, h - 26, w, 26);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = `900 ${word.length > 12 ? 76 : word.length > 9 ? 92 : 132}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 60px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 10); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
// ---------- builders ----------
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
function room(cx, wallMat) {
  add(new THREE.PlaneGeometry(11, 12), paint({map: floorTex, roughness: 0.22}), [cx, 0, 0.6], [-Math.PI / 2, 0, 0], false);
  box(11, 4.4, 0.24, wallMat, [cx, 2.2, -3.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx - 4.6, 2.2, -0.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx + 4.6, 2.2, -0.4], 0.02);
  box(11, 0.22, 9.4, M.cream, [cx, 4.42, -0.4], 0.02);
  for (const dx of [-2.2, 0, 2.2]) { box(1.5, 0.09, 0.5, M.white, [cx + dx, 4.28, -0.6], 0.03); box(1.34, 0.05, 0.36, M.lampGlow, [cx + dx, 4.22, -0.6], 0.02); }
}
function windowUnit(x, y, z) {
  box(1.7, 2.1, 0.12, M.white, [x, y, z], 0.03);
  const sky = tex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#7fb8d8'); gr.addColorStop(0.7, '#cfe8f2'); gr.addColorStop(1, '#9fc4a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.92)'; for (const [cx, cy, r] of [[60, 70, 30], [95, 62, 24], [180, 120, 26]]) { g.beginPath(); g.ellipse(cx, cy, r * 1.5, r * 0.6, 0, 0, 7); g.fill(); }
    g.fillStyle = '#5d8a66'; g.beginPath(); g.ellipse(w * 0.2, h, 130, 60, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(w * 0.85, h, 120, 78, 0, 0, 7); g.fill(); });
  add(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({map: sky, toneMapped: false}), [x, y, z + 0.07], [0, 0, 0], false);
  box(0.07, 1.9, 0.06, M.white, [x, y, z + 0.09], 0.01); box(1.5, 0.07, 0.06, M.white, [x, y, z + 0.09], 0.01);
  box(1.86, 0.1, 0.24, M.white, [x, y - 1.1, z + 0.06], 0.02);
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const rim = cyl(0.42, 0.42, 0.09, M.teal, [0, 0, 0], [Math.PI / 2, 0, 0], 40); g.add(rim);
  const face = cyl(0.37, 0.37, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40); g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    const tick = box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0.07], 0.01, [0, 0, -a]); g.add(tick); }
  const hour = box(0.05, 0.2, 0.03, M.dark, [0, 0.07, 0.08], 0.01); g.add(hour);
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  min.add(box(0.04, 0.3, 0.025, M.teal, [0, 0.11, 0], 0.01));
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  sec.add(box(0.018, 0.33, 0.02, paintOf(CORAL), [0, 0.1, 0], 0.008));
  const pin = sph(0.045, M.gold, [0, 0, 0.11]); g.add(pin);
  return {min, sec};
}
function monitor(x, y, z, screen, w = 1.45) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(w, w * 0.82, 0.09, M.dark, [0, 0, 0], 0.04));
  const scr = add(new THREE.PlaneGeometry(w * 0.92, w * 0.74),
    new THREE.MeshBasicMaterial({map: screen, toneMapped: false}), [0, 0, 0.055], [0, 0, 0], false); g.add(scr);
  g.add(sph(0.028, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [w * 0.42, -w * 0.36, 0.06]));
  return g;
}
function plant(x, z, s = 1) {
  cyl(0.3 * s, 0.23 * s, 0.52 * s, paintOf(BURG), [x, 0.26 * s, z]);
  cyl(0.31 * s, 0.31 * s, 0.09 * s, M.gold, [x, 0.5 * s, z]);
  cyl(0.035 * s, 0.05 * s, 0.8 * s, paint({color: '#5a4028'}), [x, 0.85 * s, z]);
  const leaves = new THREE.Group(); leaves.position.set(x, 1.25 * s, z); scene.add(leaves);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    const leaf = sph(0.3 * s, paintOf(i % 3 ? '#1e7d5a' : '#2fae72'), [0, 0, 0], [0.55, 1.15, 0.22]);
    leaf.position.set(Math.cos(a) * 0.3 * s, (i % 4) * 0.16 * s, Math.sin(a) * 0.3 * s);
    leaf.rotation.set(Math.sin(a) * 0.7, a, Math.cos(a) * 0.7); leaves.add(leaf);
  }
  return leaves;
}
// gelombang bau: bola-bola kecil naik berliku dari sumber
const scentPuffs = [];
function scent(x, y, z, color = GOLD, n = 9, rise = 1.1) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.022 + (i % 3) * 0.011,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.material.color.multiplyScalar(1.15);
    o.userData = {x, y, z, ph: i / n, rise};
    scentPuffs.push(o);
  }
}

// ---------- textures episode ----------
const scaleTex = tex(768, 768, (g, w, h) => {
  const grd = g.createRadialGradient(w/2, h/2, 60, w/2, h/2, w/2);
  grd.addColorStop(0, '#123a5c'); grd.addColorStop(1, '#081f36'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('BERAT AWAL', w/2, 84);
  g.beginPath(); g.arc(w/2, 380, 215, 0, 7); g.fillStyle = '#fdf3e0'; g.fill();
  g.lineWidth = 18; g.strokeStyle = GOLD; g.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    g.strokeStyle = '#26303a'; g.lineWidth = i % 5 ? 6 : 12; g.beginPath();
    g.moveTo(w/2 + Math.cos(a) * 168, 380 + Math.sin(a) * 168);
    g.lineTo(w/2 + Math.cos(a) * 198, 380 + Math.sin(a) * 198); g.stroke(); }
  const na = Math.PI * 0.75 + 0.92 * Math.PI * 1.5;
  g.strokeStyle = CORAL; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath();
  g.moveTo(w/2, 380); g.lineTo(w/2 + Math.cos(na) * 175, 380 + Math.sin(na) * 175); g.stroke();
  g.fillStyle = '#26303a'; g.beginPath(); g.arc(w/2, 380, 26, 0, 7); g.fill();
  g.fillStyle = GOLD; g.font = '900 118px "DejaVu Sans",sans-serif'; g.fillText('207 KG', w/2, 678);
});
const weightTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#0a1c2e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(140,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 40); g.lineTo(i * w / 8, h - 70); g.stroke();
    g.beginPath(); g.moveTo(50, i * (h - 110) / 8 + 40); g.lineTo(w - 40, i * (h - 110) / 8 + 40); g.stroke(); }
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 44px "DejaVu Sans",sans-serif';
  g.fillText('BERAT TURUN TERUS', w/2, 52);
  g.strokeStyle = GOLD; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
  g.moveTo(80, 110); g.quadraticCurveTo(360, 190, 660, 390); g.stroke();
  g.fillStyle = CORAL; g.beginPath(); g.arc(80, 110, 24, 0, 7); g.fill();
  g.fillStyle = GREEN; g.beginPath(); g.arc(660, 390, 24, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('207', 110, 175); g.fillText('82 KG', 620, 465);
});
const calendarTex = (big, sub) => tex(640, 768, (g, w, h) => {
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, w, h);
  g.fillStyle = CORAL; g.fillRect(0, 0, w, 150);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 72px "DejaVu Sans",sans-serif';
  g.fillText('KALENDER', w/2, 102);
  g.fillStyle = '#26303a'; g.font = `900 ${big.length > 3 ? 190 : 250}px "DejaVu Sans",sans-serif`;
  g.fillText(big, w/2, 430);
  g.fillStyle = TEAL; g.font = '900 62px "DejaVu Sans",sans-serif'; g.fillText(sub, w/2, 600);
  g.strokeStyle = 'rgba(38,48,58,0.25)'; g.lineWidth = 4;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(70, 650 + i * 22); g.lineTo(w - 70, 650 + i * 22); g.stroke(); }
});
function signBoard(word, sub, bg, x, y, z, wdt = 3.0) {
  const t = signTex(word, sub, bg);
  box(wdt, 0.82, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}), [x, y, z], 0.04);
}
function cup(x, y, z, color) {
  cyl(0.11, 0.085, 0.16, paintOf(color), [x, y, z]);
  cyl(0.095, 0.095, 0.02, paint({color: '#6b3a1e', roughness: 0.2}), [x, y + 0.075, z]);
  const handle = add(new THREE.TorusGeometry(0.07, 0.018, 10, 24), paintOf(color), [x + 0.13, y, z], [0, 0, -0.4]);
  scent(x, y + 0.14, z, '#ffffff', 5, 0.55);
  return handle;
}
function bottle(x, y, z, color, label) {
  cyl(0.09, 0.1, 0.34, paintOf(color), [x, y, z]);
  cyl(0.045, 0.045, 0.1, M.dark, [x, y + 0.21, z]);
  box(0.13, 0.16, 0.02, M.cream, [x, y, z + 0.095], 0.01);
}

// ---------- AREA 1: bangsal RS Maryfield Dundee (x=0) ----------
const wardWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e8f4f1'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = TEAL; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#c4e2dc'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(0, paint({map: wardWall}));
windowUnit(-3.4, 2.4, -3.24);
signBoard('382 HARI', 'TANPA MAKANAN PADAT', CORAL, 0.5, 3.58, -3.22, 3.3);
// ranjang RS
box(2.5, 0.22, 1.05, M.white, [-2.5, 0.72, -2.15], 0.05);
box(2.5, 0.14, 1.0, paintOf('#9fd8d2'), [-2.5, 0.88, -2.15], 0.04);
box(0.75, 0.16, 0.7, M.cream, [-3.35, 0.98, -2.15], 0.05);
for (const sx of [-1, 1]) { cyl(0.035, 0.035, 0.72, M.chrome, [-2.5 + sx * 1.12, 0.36, -2.55]);
  cyl(0.035, 0.035, 0.72, M.chrome, [-2.5 + sx * 1.12, 0.36, -1.75]);
  box(0.07, 0.75, 1.0, M.teal, [-2.5 + sx * 1.28, 0.85, -2.15], 0.03); }
// tiang infus + kantong
cyl(0.03, 0.03, 2.15, M.chrome, [-0.85, 1.08, -2.45]);
cyl(0.3, 0.36, 0.07, M.chrome, [-0.85, 0.04, -2.45]);
box(0.3, 0.46, 0.09, M.glass, [-0.68, 1.92, -2.45], 0.03);
box(0.24, 0.3, 0.06, paintOf('#ffd166'), [-0.68, 1.84, -2.45], 0.02);
// timbangan raksasa + monitor 207
box(1.25, 0.16, 1.0, M.navy, [2.35, 0.08, -1.35], 0.04);
box(1.05, 0.07, 0.82, paintOf('#dbe4f2'), [2.35, 0.19, -1.35], 0.03);
const monScale = monitor(3.55, 1.95, -2.45, scaleTex, 1.3);
cyl(0.05, 0.05, 1.3, M.chrome, [3.55, 0.65, -2.45]); cyl(0.36, 0.42, 0.09, M.navy, [3.55, 0.05, -2.45]);
// meja samping + teko + cangkir
box(1.15, 0.08, 0.7, M.wood, [0.15, 0.78, -2.35], 0.03);
for (const sx of [-1, 1]) box(0.09, 0.74, 0.6, M.woodDark, [0.15 + sx * 0.48, 0.38, -2.35], 0.02);
sph(0.21, M.chrome, [-0.12, 0.98, -2.4], [1, 0.85, 1]);
cyl(0.03, 0.05, 0.2, M.chrome, [-0.12, 1.2, -2.4]);
cup(0.42, 0.9, -2.25, CORAL);
const clock1 = clockUnit(-4.05, 3.2, -3.24);
const plant1 = plant(4.15, -2.6, 0.95);
cyl(1.5, 1.5, 0.03, paint({color: '#cdeae4', roughness: 0.8}), [1.15, 0.015, -0.3], [0, 0, 0], 44);
L.dust(60, [-3.5, 0.3, -3], [3.5, 3.4, 1.5], '#c8f2e8', 0.02, 0.35);

// ---------- AREA 2: toko fish and chips ayahnya (x=-10) ----------
const shopWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#fdeed3'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  for (let i = 0; i <= 8; i++) line(g, i * w / 8, 0, i * w / 8, h * 0.78, 3);
  g.fillStyle = CORAL; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#f2d3a4'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(-10, paint({map: shopWall}));
signBoard('FISH & CHIPS', 'TOKO AYAHNYA', BURG, -10, 3.58, -3.22, 3.2);
windowUnit(-13.3, 2.4, -3.24);
// konter + etalase kaca + penggorengan
box(4.4, 0.95, 0.95, paintOf(BURG), [-10.2, 0.48, -2.35], 0.05);
box(4.55, 0.1, 1.05, M.cream, [-10.2, 1.0, -2.35], 0.03);
box(2.0, 0.62, 0.75, M.glass, [-11.25, 1.36, -2.35], 0.03);
for (let i = 0; i < 6; i++) sph(0.17, paintOf(i % 2 ? GOLD : '#e8b34b'), [-11.95 + (i % 3) * 0.62, 1.22 + Math.floor(i / 3) * 0.24, -2.35], [1.35, 0.55, 0.8]);
box(1.35, 0.5, 0.8, M.chrome, [-8.85, 1.3, -2.35], 0.04);
box(1.15, 0.08, 0.62, paint({color: '#f7c948', roughness: 0.15}), [-8.85, 1.58, -2.35], 0.02);
for (let i = 0; i < 9; i++) box(0.07, 0.3, 0.07, paintOf('#f2c14e'), [-9.3 + (i % 3) * 0.4, 1.72, -2.5 + Math.floor(i / 3) * 0.18], 0.02, [0.3, 0, (i % 3 - 1) * 0.35]);
scent(-8.85, 1.75, -2.35, '#ffffff', 8, 0.8);
// menu board + rak botol saus
signBoard('MENU', 'IKAN + KENTANG', DEEP, -7.15, 2.75, -3.22, 1.9);
box(1.7, 0.07, 0.4, M.wood, [-12.9, 2.0, -3.05], 0.02);
[TEAL, CORAL, GOLD, SKY].forEach((c, i) => bottle(-13.5 + i * 0.4, 2.22, -3.05, c));
// meja + kursi pelanggan
function cafeTable(x, z) {
  cyl(0.55, 0.55, 0.06, M.white, [x, 0.78, z], [0, 0, 0], 32);
  cyl(0.05, 0.07, 0.76, M.chrome, [x, 0.38, z]);
  cyl(0.3, 0.34, 0.05, M.chrome, [x, 0.03, z]);
  sph(0.2, paintOf(GOLD), [x - 0.15, 0.86, z], [1.4, 0.45, 0.85]);
  for (let i = 0; i < 5; i++) box(0.06, 0.24, 0.06, paintOf('#f2c14e'), [x + 0.22, 0.92, z - 0.14 + i * 0.07], 0.015, [0, 0, 0.25]);
}
cafeTable(-12.35, -0.75); cafeTable(-8.0, -0.85);
const clock2 = clockUnit(-12.15, 3.2, -3.24);
const plant2 = plant(-6.15, -2.65, 0.9);
L.dust(60, [-13.5, 0.3, -3], [-6.5, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- AREA 3: rumah Tayport, kalender + teh (x=10) ----------
const homeWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f3e9d7'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = PLUM; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#e2cfb4'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(10, paint({map: homeWall}));
windowUnit(6.85, 2.4, -3.24);
signBoard('DI RUMAH SAJA', 'KONTROL KE RS', PLUM, 10.6, 3.58, -3.22, 3.0);
// sofa
box(2.5, 0.55, 0.95, paintOf(PLUM), [12.55, 0.48, -2.3], 0.07);
box(2.5, 0.85, 0.24, paintOf('#6b2450'), [12.55, 0.95, -2.72], 0.06);
for (const sx of [-1, 1]) box(0.34, 0.5, 0.95, paintOf('#6b2450'), [12.55 + sx * 1.32, 0.72, -2.3], 0.06);
for (let i = 0; i < 3; i++) box(0.72, 0.16, 0.8, paintOf([GOLD, TEAL, CORAL][i]), [11.85 + i * 0.72, 0.82, -2.28], 0.05);
// kalender dinding besar (halaman berganti di world)
const calPages = [];
[[ '1', 'HARI KE-1'], ['100', 'HARI KE-100'], ['200', 'HARI KE-200'], ['382', 'HARI KE-382']].forEach(([big, sub], i) => {
  const p = add(new THREE.PlaneGeometry(1.05, 1.26),
    new THREE.MeshBasicMaterial({map: calendarTex(big, sub), toneMapped: false, side: THREE.DoubleSide}),
    [8.55, 2.25, -3.18 + i * 0.012], [0, 0, 0], false);
  p.visible = i === 0; calPages.push(p);
});
box(1.17, 1.38, 0.05, M.woodDark, [8.55, 2.25, -3.24], 0.02);
// meja teh: teko, cangkir teh/kopi, botol soda, vitamin
box(2.3, 0.09, 0.9, M.wood, [10.15, 0.78, -1.35], 0.03);
for (const sx of [-1, 1]) box(0.09, 0.74, 0.7, M.woodDark, [10.15 + sx * 1.02, 0.38, -1.35], 0.02);
sph(0.24, paintOf(TEAL), [9.45, 1.0, -1.45], [1, 0.85, 1]);
cyl(0.035, 0.055, 0.22, paintOf(TEAL), [9.45, 1.24, -1.45]);
cup(10.0, 0.92, -1.2, GOLD); cup(10.45, 0.92, -1.5, BURG);
cyl(0.09, 0.1, 0.52, M.glass, [10.95, 1.09, -1.35]);
cyl(0.075, 0.085, 0.4, paint({color: '#bfe6f2', roughness: 0.1}), [10.95, 1.03, -1.35]);
cyl(0.04, 0.04, 0.08, M.gold, [10.95, 1.39, -1.35]);
scent(10.95, 1.45, -1.35, '#bfe6f2', 6, 0.6);
bottle(9.15, 1.0, -1.15, CORAL); bottle(11.35, 1.0, -1.55, GREEN); bottle(11.65, 1.0, -1.2, SKY);
// monitor grafik berat
const monWeight = monitor(13.85, 1.95, -2.45, weightTex, 1.45);
cyl(0.05, 0.05, 1.3, M.chrome, [13.85, 0.65, -2.45]); cyl(0.36, 0.42, 0.09, M.navy, [13.85, 0.05, -2.45]);
const clock3 = clockUnit(12.15, 3.2, -3.24);
const plant3 = plant(6.15, -2.65, 0.95);
cyl(1.45, 1.45, 0.03, paint({color: '#e8d9bd', roughness: 0.8}), [10.2, 0.015, -0.25], [0, 0, 0], 44);
L.dust(60, [6.5, 0.3, -3], [13.5, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- AREA 4: lab RS + makan pertama + trofi (x=20) ----------
const labWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e2eefb'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = SKY; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#c3d9f2'; g.fillRect(0, h * 0.83, w, h * 0.17);
  for (let i = 0; i <= 6; i++) line(g, i * w / 6, 0, i * w / 6, h * 0.76, 3);
}, [3, 1]);
room(20, paint({map: labWall}));
windowUnit(16.85, 2.4, -3.24);
signBoard('82 KG!', 'REKOR DUNIA', NAVY, 20.4, 3.58, -3.22, 2.9);
// meja lab + rak vial darah/urine
box(2.3, 0.09, 0.9, M.white, [18.6, 0.8, -1.3], 0.03);
for (const sx of [-1, 1]) box(0.55, 0.72, 0.78, paintOf('#d5e4f5'), [18.6 + sx * 0.82, 0.38, -1.3], 0.03);
box(1.3, 0.09, 0.42, M.teal, [18.6, 0.9, -1.4], 0.02);
for (let i = 0; i < 8; i++) { const vx = 18.08 + (i % 4) * 0.35, vz = -1.52 + Math.floor(i / 4) * 0.24;
  cyl(0.08, 0.08, 0.34, M.glass, [vx, 1.12, vz]);
  cyl(0.065, 0.065, 0.2, paintOf(i % 2 ? '#c22f3d' : '#f7c948'), [vx, 1.05, vz]);
  cyl(0.055, 0.055, 0.07, M.dark, [vx, 1.32, vz]); }
// mikroskop
box(0.5, 0.08, 0.36, M.dark, [19.85, 0.89, -1.25], 0.02);
cyl(0.035, 0.035, 0.55, M.chrome, [19.78, 1.18, -1.32], [0, 0, 0.35]);
cyl(0.07, 0.09, 0.34, M.navy, [19.95, 1.38, -1.22], [0, 0, -0.5]);
cyl(0.045, 0.045, 0.12, M.gold, [20.08, 1.2, -1.18], [0, 0, -0.5]);
// timbangan akhir + piring telur roti raksasa
box(1.25, 0.16, 1.0, M.navy, [21.55, 0.08, -1.25], 0.04);
box(1.05, 0.07, 0.82, paintOf('#dbe4f2'), [21.55, 0.19, -1.25], 0.03);
cyl(0.62, 0.45, 0.09, M.white, [23.15, 0.85, -1.55], [0, 0, 0], 40);
cyl(0.07, 0.1, 0.78, M.chrome, [23.15, 0.42, -1.55]);
sph(0.3, M.white, [22.95, 1.05, -1.55], [1, 0.62, 1]);
sph(0.15, paintOf('#f7a928'), [22.95, 1.13, -1.55], [1, 0.6, 1]);
box(0.55, 0.12, 0.5, paintOf('#e8b34b'), [23.45, 0.98, -1.5], 0.05, [0, 0.3, 0]);
box(0.48, 0.05, 0.43, paintOf('#ffd166'), [23.45, 1.06, -1.5], 0.02, [0, 0.3, 0]);
scent(23.1, 1.25, -1.55, '#ffffff', 7, 0.7);
// trofi emas
const trophy = new THREE.Group(); trophy.position.set(20.55, 1.55, -2.6); scene.add(trophy);
{ const cupG = cyl(0.34, 0.2, 0.55, M.gold, [0, 0, 0], [0, 0, 0], 36); trophy.add(cupG);
  const stem = cyl(0.07, 0.07, 0.3, M.gold, [0, -0.42, 0]); trophy.add(stem);
  const base = box(0.55, 0.14, 0.4, M.woodDark, [0, -0.63, 0], 0.03); trophy.add(base);
  for (const sx of [-1, 1]) { const ear = add(new THREE.TorusGeometry(0.17, 0.04, 10, 28), M.gold, [sx * 0.38, 0.08, 0], [0, 0, sx * 0.3]); trophy.add(ear); }
  const star = sph(0.13, new THREE.MeshBasicMaterial({color: '#ffe9a8', toneMapped: false}), [0, 0.05, 0.3]); trophy.add(star); }
box(0.95, 0.85, 0.6, paintOf(NAVY), [20.55, 0.43, -2.6], 0.04);
const clock4 = clockUnit(22.5, 3.15, -3.24);
const plant4 = plant(16.3, -2.65, 0.95);
L.dust(60, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- karakter (beda total dari episode lama) ----------
const angusLooks = {seed: 211, hair: '#3a2a1c', top: '#e8a83c', topShade: '#c07f24', apron: null, hat: false,
                    face: 'smirk', holding: 'none', buttons: false, zip: true, stubble: true};
const doctorLooks = {seed: 223, hair: '#22262e', top: '#334155', topShade: '#22303f', apron: null, hat: false,
                     face: 'smirk', holding: 'none', buttons: false, coat: true};
const nurseLooks = {seed: 227, hair: '#8a4b2a', top: TEAL, topShade: '#0a5a63', apron: '#f7f9fc', apronShade: '#d7e3ee', hat: false,
                    face: 'happy', holding: 'none', buttons: true, longHair: true};
const dadLooks = {seed: 229, hair: '#6e625a', top: BURG, topShade: '#6b2230', apron: '#f2e8d8', apronShade: '#d9c9a8', hat: true,
                  face: 'tired', holding: 'none', buttons: false};
const angusWard = L.person(angusLooks, [1.15, 0, -0.45], 1.78, 0.16); angusWard.scale.x = 1.55;
const doctorWard = L.person(doctorLooks, [-0.55, 0, -0.65], 1.8, 0.16);
const nurseWard = L.person(nurseLooks, [3.15, 0, -0.5], 1.66, 0.16);
const angusShop = L.person(angusLooks, [-10.3, 0, -0.55], 1.78, 0.16); angusShop.scale.x = 1.5;
const dadShop = L.person(dadLooks, [-11.7, 0, -1.35], 1.72, 0.16);
const angusHome = L.person(angusLooks, [10.15, 0, -0.35], 1.78, 0.16); angusHome.scale.x = 1.45;
const nurseHome = L.person(nurseLooks, [11.85, 0, -0.55], 1.66, 0.16);
const angusLab = L.person(angusLooks, [21.55, 0.22, -1.25], 1.78, 0.16); angusLab.scale.x = 0.95;
const doctorLab = L.person(doctorLooks, [19.6, 0, -0.45], 1.8, 0.16);
const nurseLab = L.person(nurseLooks, [22.85, 0, -0.4], 1.66, 0.16);
const allPeople = [angusWard, doctorWard, nurseWard, angusShop, dadShop, angusHome, nurseHome, angusLab, doctorLab, nurseLab];

const blinkAt = (t, off = 0) => ((t + off) % 3.1) < 0.09;
function pose(p, t, o = {}) {
  const sway = Math.sin(t * 1.7 + (o.phase || 0)) * 1.6;
  L.act(p, {
    face: o.face, blink: blinkAt(t, o.phase || 0),
    lean: (o.lean || 0) + sway * 0.55,
    tilt: (o.tilt || 0) + Math.sin(t * 1.3 + (o.phase || 0) + 0.7) * 2.4,
    bob: (o.bob || 0) + Math.sin(t * 2.6 + (o.phase || 0)) * 7,
    walk: o.walk, wave: o.wave, armL: o.armL, reach: o.reach, reachL: o.reachL,
  });
}
const waveAt = t => 28 + 16 * Math.sin(t * 7.5);
const lineAt = i => LINES[i - 1];
const shots = [];
function shot(from, to, camA, camB, lookA, lookB, zoom, actFn, fade = 0.2) {
  const z2 = {start: (zoom.start || 1) * 0.86, creep: (zoom.creep || 0) * 0.6,
              punches: (zoom.punches || []).map(([a, b, c]) => [a, b * 0.5, c])};
  shots.push({from, to, fade, zoom: z2, focusOn: () => lookB,
    camera(t, k) {
      const e = smooth(k);
      const cp = mix(camA, camB, e); cp[2] += 1.25;
      camera.position.set(...cp);
      camera.lookAt(...mix(lookA, lookB, e));
      for (const p of allPeople) L.face(p);
      if (actFn) actFn(t, k);
    }});
}
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i); shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
// 1 hook: Angus gemuk jalan ke timbangan, uap teh bergerak frame 0
S(1, 0, 0.55, [-0.6, 1.65, 3.6], [0.7, 1.55, 3.3], [0.3, 1.2, -0.8], [1.35, 1.15, -0.7], {start: 1.02, creep: 0.12},
  (t, k) => { angusWard.position.x = mix([0.15], [1.55], smooth(k))[0];
    pose(angusWard, t, {face: 'shock', walk: t * 8.5}); pose(doctorWard, t, {face: 'shock', phase: 2});
    pose(nurseWard, t, {face: 'shock', phase: 4}); });
S(1, 0.55, 1, [0.7, 1.55, 3.3], [1.6, 1.45, 2.7], [1.35, 1.15, -0.7], [1.95, 1.2, -0.8], {start: 1.08, creep: 0.1, punches: [[lineAt(1).start + 3.0, 0.4, 0.4]]},
  (t) => { angusWard.position.x = 1.55;
    pose(angusWard, t, {face: 'shock', lean: 4, reach: [2.6, 1.8, -1.2]});
    pose(doctorWard, t, {face: 'shock', phase: 2}); pose(nurseWard, t, {face: 'happy', phase: 4}); });
// 2 lebih dari setahun: crane ke papan 382
S(2, 0, 0.55, [0.1, 1.3, 3.9], [0.9, 2.45, 4.1], [0.7, 1.15, -0.9], [0.7, 2.0, -1.6], {start: 1.08, creep: 0.06},
  (t) => { pose(angusWard, t, {face: 'smirk', wave: waveAt(t) * 0.6});
    pose(doctorWard, t, {face: 'smirk', phase: 2}); pose(nurseWard, t, {face: 'happy', phase: 4}); });
S(2, 0.55, 1, [0.9, 2.45, 4.1], [1.3, 1.55, 3.1], [0.7, 2.0, -1.6], [1.5, 1.15, -0.8], {start: 1.0, creep: 0.1, punches: [[lineAt(2).start + 2.4, 0.35, 0.4]]},
  (t) => { pose(angusWard, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorWard, t, {face: 'shock', phase: 2}); pose(nurseWard, t, {face: 'shock', phase: 4}); });
// 3 perkenalan Angus
S(3, 0, 1, [2.7, 1.6, 3.3], [1.8, 1.45, 2.9], [1.9, 1.2, -0.9], [1.5, 1.15, -0.7], {start: 1.05, creep: 0.12},
  (t) => { pose(angusWard, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorWard, t, {face: 'smirk', phase: 2}); pose(nurseWard, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4) * 0.6}); });
// 4 berat 207: extreme zoom monitor timbangan
S(4, 0, 0.55, [2.9, 1.85, 2.5], [3.35, 1.95, 0.4], [3.2, 1.6, -1.6], [3.55, 1.95, -2.45], {start: 1.08, creep: 0.05, punches: [[lineAt(4).start + 1.8, 0.7, 0.5]]},
  (t) => { pose(angusWard, t, {face: 'tired'}); pose(nurseWard, t, {face: 'shock', phase: 4}); });
S(4, 0.55, 1, [3.35, 1.95, 0.4], [1.7, 1.6, 3.5], [3.55, 1.95, -2.45], [1.5, 1.2, -0.8], {start: 1.8, creep: -0.65},
  (t) => { pose(angusWard, t, {face: 'tired', tilt: 4}); pose(doctorWard, t, {face: 'smirk', phase: 2});
    pose(nurseWard, t, {face: 'smirk', phase: 4}); });
// 5 masuk RS Maryfield: ranjang + dokter
S(5, 0, 1, [-2.9, 1.6, 3.2], [-1.3, 1.5, 3.0], [-2.0, 1.1, -1.2], [-0.2, 1.15, -0.8], {start: 1.04, creep: 0.12, punches: [[lineAt(5).start + 2.8, 0.3, 0.4]]},
  (t) => { pose(angusWard, t, {face: 'smirk', lean: 3, reachL: [-0.7, 1.8, -2.3]});
    pose(doctorWard, t, {face: 'smirk', phase: 2, reach: [0.6, 1.6, -0.9]});
    pose(nurseWard, t, {face: 'happy', phase: 4}); });
// 6 minta lanjut: Angus reach ke dokter
S(6, 0, 1, [0.9, 1.6, 3.2], [0.4, 1.5, 2.8], [0.7, 1.2, -0.9], [0.45, 1.15, -0.8], {start: 1.06, creep: 0.12, punches: [[lineAt(6).start + 2.6, 0.35, 0.4]]},
  (t) => { pose(angusWard, t, {face: 'happy', lean: -4, reachL: [-0.45, 1.75, -0.8]});
    pose(doctorWard, t, {face: 'shock', phase: 2, tilt: -5});
    pose(nurseWard, t, {face: 'shock', phase: 4}); });
// 7 toko fish and chips: Angus jalan keluar, ayah melambai
S(7, 0, 1, [-11.9, 1.65, 3.6], [-9.6, 1.55, 3.3], [-11.2, 1.2, -0.9], [-9.7, 1.15, -0.8], {start: 1.0, creep: 0.12, punches: [[lineAt(7).start + 2.8, 0.3, 0.4]]},
  (t, k) => { angusShop.position.x = mix([-11.15], [-9.35], smooth(k))[0];
    pose(angusShop, t, {face: 'smirk', walk: t * 7.5, lean: 3});
    pose(dadShop, t, {face: 'tired', phase: 2, wave: waveAt(t) * 0.6}); });
// 8 teh kopi soda: meja rumah zoom cangkir
S(8, 0, 0.55, [9.3, 1.7, 2.6], [10.0, 1.25, 0.9], [9.8, 1.15, -1.0], [10.15, 1.0, -1.35], {start: 1.1, creep: 0.05, punches: [[lineAt(8).start + 2.0, 0.6, 0.5]]},
  (t) => { pose(angusHome, t, {face: 'smirk', reach: [10.05, 1.0, -1.25]});
    pose(nurseHome, t, {face: 'happy', phase: 2}); });
S(8, 0.55, 1, [10.0, 1.25, 0.9], [10.2, 1.6, 3.5], [10.15, 1.0, -1.35], [10.4, 1.2, -0.8], {start: 1.75, creep: -0.62},
  (t) => { pose(angusHome, t, {face: 'happy', wave: waveAt(t) * 0.6});
    pose(nurseHome, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6}); });
// 9 vitamin elektrolit ragi: botol-botol meja
S(9, 0, 1, [11.6, 1.65, 2.9], [10.7, 1.55, 2.6], [11.2, 1.2, -1.0], [10.55, 1.2, -0.9], {start: 1.08, creep: 0.1, punches: [[lineAt(9).start + 2.4, 0.4, 0.45]]},
  (t) => { pose(angusHome, t, {face: 'happy', lean: 4, reach: [11.35, 1.15, -1.45]});
    pose(nurseHome, t, {face: 'happy', phase: 2, reachL: [11.6, 1.15, -1.3]}); });
// 10 tinggal di rumah kontrol RS: Angus jalan sofa ke meja
S(10, 0, 1, [11.9, 1.65, 3.6], [10.1, 1.55, 3.3], [11.4, 1.2, -0.9], [10.3, 1.15, -0.8], {start: 1.0, creep: 0.12},
  (t, k) => { angusHome.position.x = mix([11.9], [10.35], smooth(k))[0];
    pose(angusHome, t, {face: 'smirk', walk: t * 7.5});
    pose(nurseHome, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.5}); });
// 11 cek darah urine: lab vial zoom
S(11, 0, 0.55, [17.9, 1.7, 2.5], [18.45, 1.25, 0.55], [18.4, 1.2, -1.1], [18.6, 1.1, -1.4], {start: 1.1, creep: 0.05, punches: [[lineAt(11).start + 2.2, 0.65, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'smirk', reachL: [18.5, 1.2, -1.35]});
    pose(angusLab, t, {face: 'smirk', phase: 2}); pose(nurseLab, t, {face: 'happy', phase: 4}); });
S(11, 0.55, 1, [18.45, 1.25, 0.55], [20.2, 1.6, 3.6], [18.6, 1.1, -1.4], [20.5, 1.2, -0.9], {start: 1.8, creep: -0.65},
  (t) => { pose(doctorLab, t, {face: 'happy', wave: waveAt(t) * 0.5});
    pose(angusLab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6});
    pose(nurseLab, t, {face: 'happy', phase: 4}); });
// 12 hari berganti bulan: kalender + Angus jalan, badan mengecil (world)
S(12, 0, 1, [8.0, 1.7, 3.7], [9.9, 1.6, 3.4], [8.8, 1.35, -1.1], [10.1, 1.25, -0.9], {start: 1.0, creep: 0.12, punches: [[lineAt(12).start + 2.6, 0.35, 0.4]]},
  (t, k) => { angusHome.position.x = mix([8.9], [10.55], smooth(k))[0];
    pose(angusHome, t, {face: 'smirk', walk: t * 7.5, lean: 3, reach: [10.0, 1.05, -1.25]});
    pose(nurseHome, t, {face: 'shock', phase: 2}); });
// 13 turun sepertiga kg per hari: monitor grafik zoom
S(13, 0, 0.55, [12.9, 1.85, 2.5], [13.6, 1.95, 0.4], [13.4, 1.6, -1.6], [13.85, 1.95, -2.45], {start: 1.08, creep: 0.05, punches: [[lineAt(13).start + 2.0, 0.7, 0.5]]},
  (t) => { pose(angusHome, t, {face: 'happy'}); pose(nurseHome, t, {face: 'happy', phase: 2, reach: [13.6, 1.9, -2.3]}); });
S(13, 0.55, 1, [13.6, 1.95, 0.4], [11.0, 1.6, 3.6], [13.85, 1.95, -2.45], [10.9, 1.2, -0.8], {start: 1.8, creep: -0.65},
  (t) => { angusHome.position.x = 10.35;
    pose(angusHome, t, {face: 'happy', wave: waveAt(t)});
    pose(nurseHome, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// 14 tinggal 82 kg: Angus langsing di timbangan akhir
S(14, 0, 1, [20.3, 1.6, 3.4], [21.2, 1.5, 2.9], [20.9, 1.2, -0.9], [21.45, 1.2, -1.0], {start: 1.05, creep: 0.12, punches: [[lineAt(14).start + 2.8, 0.4, 0.45]]},
  (t) => { pose(angusLab, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorLab, t, {face: 'shock', phase: 2}); pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); });
// 15 hilang 125 kg: crane papan + trofi
S(15, 0, 0.55, [19.8, 1.35, 3.9], [20.4, 2.4, 4.1], [20.3, 1.3, -1.1], [20.4, 2.0, -1.7], {start: 1.0, creep: 0.06},
  (t) => { pose(angusLab, t, {face: 'happy', wave: waveAt(t) * 0.7});
    pose(doctorLab, t, {face: 'happy', phase: 2}); pose(nurseLab, t, {face: 'happy', phase: 4}); });
S(15, 0.55, 1, [20.4, 2.4, 4.1], [20.9, 1.6, 3.2], [20.4, 2.0, -1.7], [21.2, 1.25, -0.9], {start: 1.05, creep: 0.08, punches: [[lineAt(15).start + 3.0, 0.35, 0.4]]},
  (t) => { pose(angusLab, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorLab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6});
    pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8) * 0.6}); });
// 16 disiapkan pelan-pelan: dokter + piring
S(16, 0, 1, [21.9, 1.6, 3.1], [22.3, 1.5, 2.7], [22.2, 1.2, -1.0], [22.45, 1.15, -1.0], {start: 1.07, creep: 0.12},
  (t) => { pose(angusLab, t, {face: 'smirk', lean: 4, reach: [23.0, 1.15, -1.45]});
    pose(doctorLab, t, {face: 'smirk', phase: 2, reach: [21.2, 1.5, -1.1]});
    pose(nurseLab, t, {face: 'happy', phase: 4}); });
// 17 telur rebus + roti: extreme zoom piring
S(17, 0, 0.55, [22.2, 1.45, 1.9], [22.95, 1.15, 0.15], [22.8, 1.05, -1.2], [23.15, 1.0, -1.55], {start: 1.12, creep: 0.05, punches: [[lineAt(17).start + 1.6, 0.7, 0.5]]},
  (t) => { pose(angusLab, t, {face: 'happy', reach: [23.05, 1.1, -1.45]});
    pose(nurseLab, t, {face: 'happy', phase: 4}); });
S(17, 0.55, 1, [22.95, 1.15, 0.15], [21.2, 1.6, 3.5], [23.15, 1.0, -1.55], [21.2, 1.2, -0.9], {start: 1.85, creep: -0.7},
  (t) => { pose(angusLab, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorLab, t, {face: 'happy', phase: 2}); pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); });
// 18 rekor Guinness: trofi zoom + semua melambai
S(18, 0, 0.55, [19.9, 1.8, 2.4], [20.45, 1.65, 0.35], [20.4, 1.55, -1.7], [20.55, 1.55, -2.6], {start: 1.1, creep: 0.05, punches: [[lineAt(18).start + 2.2, 0.7, 0.5]]},
  (t) => { pose(angusLab, t, {face: 'happy'}); pose(doctorLab, t, {face: 'happy', phase: 2});
    pose(nurseLab, t, {face: 'happy', phase: 4}); });
S(18, 0.55, 1, [20.45, 1.65, 0.35], [20.6, 1.65, 3.7], [20.55, 1.55, -2.6], [20.7, 1.25, -0.9], {start: 1.85, creep: -0.7},
  (t) => { pose(angusLab, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorLab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
// 19 lima tahun kemudian 89 kg: rumah, Angus langsing di sofa area
S(19, 0, 1, [11.8, 1.6, 3.4], [10.9, 1.5, 3.0], [11.3, 1.2, -0.9], [10.7, 1.15, -0.8], {start: 1.05, creep: 0.12, punches: [[lineAt(19).start + 3.0, 0.35, 0.4]]},
  (t) => { angusHome.position.x = 10.35;
    pose(angusHome, t, {face: 'happy', wave: waveAt(t)});
    pose(nurseHome, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6}); });
// 20 jangan meniru: zoom out lab, semua melambai
S(20, 0, 0.5, [20.2, 1.5, 2.9], [20.7, 1.6, 3.4], [20.7, 1.15, -0.9], [20.9, 1.2, -0.9], {start: 1.14, creep: 0.05, punches: [[lineAt(20).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(angusLab, t, {face: 'smirk', wave: waveAt(t)});
    pose(doctorLab, t, {face: 'smirk', phase: 2, wave: waveAt(t + 0.4)});
    pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
S(20, 0.5, 1, [20.7, 1.6, 3.4], [20.6, 2.5, 5.4], [20.9, 1.2, -0.9], [20.6, 1.45, -1.3], {start: 1.18, creep: -0.42},
  (t) => { pose(angusLab, t, {face: 'happy', wave: waveAt(t)});
    pose(doctorLab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });

function world(t) {
  for (const c of [clock1, clock2, clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  plant1.rotation.z = Math.sin(t * 1.4) * 0.02; plant2.rotation.z = Math.sin(t * 1.4 + 1) * 0.02;
  plant3.rotation.z = Math.sin(t * 1.4 + 2) * 0.02; plant4.rotation.z = Math.sin(t * 1.4 + 3) * 0.02;
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monScale.scale.set(pulse, pulse, 1); monWeight.scale.set(pulse, pulse, 1);
  trophy.rotation.y = Math.sin(t * 1.6) * 0.35;
  trophy.position.y = 1.55 + Math.sin(t * 2.2) * 0.045;
  scentPuffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
  // kalender berganti + badan Angus di rumah mengecil sepanjang baris 8-14
  const l8 = lineAt(8).start, l14 = lineAt(14).start;
  const k = Math.max(0, Math.min(1, (t - l8) / (l14 - l8)));
  angusHome.scale.x = 1.45 - 0.48 * k;
  const page = t < lineAt(10).start ? 0 : t < lineAt(12).start ? 1 : t < lineAt(13).start ? 2 : 3;
  calPages.forEach((p, i) => { p.visible = i === page;
    if (p.visible) p.rotation.z = Math.sin(t * 2.4) * 0.02; });
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
