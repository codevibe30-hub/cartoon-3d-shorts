// Kesehatan: Wanita yang Mencium Penyakit Parkinson 12 Tahun Sebelum Dokter Tahu (Joy Milne)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';

console.log('SCENE START');
const L = makeLook({bg: '#e8f3f1', fog: '#e8f3f1', fogDensity: 0.003, exposure: 1.18, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 131});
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
const noseTex = tex(768, 768, (g, w, h) => {
  const grd = g.createRadialGradient(w/2, h/2, 60, w/2, h/2, w/2);
  grd.addColorStop(0, '#0e3a44'); grd.addColorStop(1, '#07222a'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#bff0e8'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('HIPEROSMIA', w/2, 82);
  // hidung besar
  g.strokeStyle = '#ffd9b0'; g.lineWidth = 34; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w/2 - 30, 190); g.quadraticCurveTo(w/2 + 95, 360, w/2 + 70, 470);
  g.quadraticCurveTo(w/2 + 20, 535, w/2 - 95, 500); g.stroke();
  g.fillStyle = '#8a5426'; g.beginPath(); g.arc(w/2 - 55, 492, 17, 0, 7); g.fill();
  // gelombang bau masuk
  for (let i = 0; i < 4; i++) { g.strokeStyle = [GOLD, CORAL, '#51d6c2', '#f272b8'][i]; g.lineWidth = 16;
    g.beginPath(); for (let x = 0; x <= 20; x++) { const px = 90 + x * 11, py = 300 + i * 62 + Math.sin(x * 0.9 + i) * 22;
      x ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.fillStyle = GOLD; g.font = '900 58px "DejaVu Sans",sans-serif'; g.fillText('HIDUNG SUPER PEKA', w/2, 640);
  g.fillStyle = '#ffffff'; g.font = '900 40px "DejaVu Sans",sans-serif'; g.fillText('BAU PALING TIPIS PUN KETANGKAP', w/2, 700);
});
const sebumTex = tex(768, 768, (g, w, h) => {
  g.fillStyle = '#10233f'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('SEBUM DI KULIT', w/2, 80);
  // lapisan kulit
  g.fillStyle = '#f2c79b'; g.fillRect(90, 300, w - 180, 150);
  g.fillStyle = '#e8a87c'; g.fillRect(90, 450, w - 180, 130);
  g.fillStyle = GOLD; g.beginPath(); g.ellipse(w/2, 295, 300, 42, 0, 0, 7); g.fill();
  for (let i = 0; i < 26; i++) { g.fillStyle = [GOLD, CORAL, '#51d6c2', '#ffffff'][i % 4];
    g.beginPath(); g.arc(150 + (i * 83) % 470, 250 - (i * 37) % 90, 13 + (i % 3) * 6, 0, 7); g.fill(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 10;
  for (const x of [220, 384, 548]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 205); g.stroke();
    g.beginPath(); g.moveTo(x - 18, 228); g.lineTo(x, 198); g.lineTo(x + 18, 228); g.stroke(); }
  g.fillStyle = GOLD; g.font = '900 56px "DejaVu Sans",sans-serif'; g.fillText('MOLEKUL BAU NAIK', w/2, 660);
  g.fillStyle = '#ffffff'; g.font = '900 40px "DejaVu Sans",sans-serif'; g.fillText('LEHER + PUNGGUNG ATAS', w/2, 718);
});
const graphTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#0a1c2e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(140,200,255,0.35)'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 40); g.lineTo(i * w / 8, h - 70); g.stroke();
    g.beginPath(); g.moveTo(50, i * (h - 110) / 8 + 40); g.lineTo(w - 40, i * (h - 110) / 8 + 40); g.stroke(); }
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 44px "DejaVu Sans",sans-serif';
  g.fillText('TANDA KIMIA PARKINSON', w/2, 52);
  const peaks = [70, 190, 110, 300, 150, 360, 120, 240, 90, 180];
  peaks.forEach((p, i) => { const x = 90 + i * 64;
    g.fillStyle = i === 5 ? GOLD : '#51d6c2'; g.fillRect(x - 13, h - 70 - p, 26, p); });
  g.strokeStyle = CORAL; g.lineWidth = 12; g.beginPath(); g.arc(90 + 5 * 64, h - 70 - 360, 62, 0, 7); g.stroke();
  g.fillStyle = GOLD; g.font = '900 46px "DejaVu Sans",sans-serif'; g.fillText('KETEMU!', 90 + 5 * 64, 120);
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
// kaos gantung
const shirts = [];
function tshirt(x, y, z, color, num = null) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const body = box(0.52, 0.66, 0.07, paintOf(color), [0, -0.36, 0], 0.05); g.add(body);
  for (const sx of [-1, 1]) { const sl = box(0.24, 0.3, 0.07, paintOf(color), [sx * 0.34, -0.16, 0], 0.05, [0, 0, sx * 0.5]); g.add(sl); }
  const collar = cyl(0.09, 0.09, 0.05, M.cream, [0, -0.04, 0.02], [Math.PI / 2, 0, 0], 24); g.add(collar);
  if (num != null) {
    const tag = tex(160, 160, (gg, w, h) => { gg.fillStyle = '#ffffff'; gg.fillRect(0, 0, w, h);
      gg.strokeStyle = DEEP; gg.lineWidth = 10; gg.strokeRect(6, 6, w - 12, h - 12);
      gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillStyle = DEEP;
      gg.font = '900 92px "DejaVu Sans",sans-serif'; gg.fillText(String(num), w/2, h/2 + 4); });
    const plate = add(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({map: tag, toneMapped: false}), [0, -0.38, 0.045], [0, 0, 0], false);
    g.add(plate);
  }
  g.userData = {x, ph: x * 1.7 + y};
  shirts.push(g);
  return g;
}
function checkMark(x, y, z, color = GREEN, q = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const disc = cyl(0.17, 0.17, 0.05, paintOf(color), [0, 0, 0], [Math.PI / 2, 0, 0], 32); g.add(disc);
  if (q) {
    const qt = tex(160, 160, (gg, w, h) => { gg.clearRect(0, 0, w, h); gg.textAlign = 'center'; gg.textBaseline = 'middle';
      gg.fillStyle = '#ffffff'; gg.font = '900 118px "DejaVu Sans",sans-serif'; gg.fillText('?', w/2, h/2 + 6); });
    g.add(add(new THREE.PlaneGeometry(0.26, 0.26), new THREE.MeshBasicMaterial({map: qt, transparent: true, toneMapped: false}), [0, 0, 0.035], [0, 0, 0], false));
  } else {
    const a = box(0.07, 0.2, 0.04, M.white, [-0.06, -0.03, 0.04], 0.02, [0, 0, 0.7]); g.add(a);
    const b = box(0.07, 0.32, 0.04, M.white, [0.055, 0.02, 0.04], 0.02, [0, 0, -0.55]); g.add(b);
  }
  g.visible = false;
  return g;
}

// ---------- AREA 1: ruang cuci rumah Perth (x=0) ----------
const laundryWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e6f0ec'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  for (let i = 0; i <= 10; i++) line(g, i * w / 10, 0, i * w / 10, h * 0.78, 3);
  for (let i = 0; i <= 4; i++) line(g, 0, i * h * 0.2, w, i * h * 0.2, 3);
  g.fillStyle = TEAL; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#c4ddd8'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(0, paint({map: laundryWall}));
windowUnit(-3.2, 2.4, -3.24);
box(2.6, 0.82, 0.1, paint({map: signTex('BARU MANDI?', 'BAUNYA BERUBAH!', BURG), emissive: '#ffffff', emissiveMap: signTex('BARU MANDI?', 'BAUNYA BERUBAH!', BURG), emissiveIntensity: 0.25}), [0.4, 3.55, -3.22], 0.04);
// mesin cuci + pengering
const drums = [];
function washer(x, z, color) {
  box(1.05, 1.35, 0.85, M.white, [x, 0.68, z], 0.06);
  box(1.05, 0.22, 0.86, paintOf(color), [x, 1.28, z], 0.04);
  const door = cyl(0.4, 0.4, 0.1, M.chrome, [x, 0.68, z + 0.44], [Math.PI / 2, 0, 0], 40);
  const drum = new THREE.Group(); drum.position.set(x, 0.68, z + 0.5); scene.add(drum);
  const glassD = cyl(0.34, 0.34, 0.05, paint({color: '#274b63', roughness: 0.15}), [0, 0, 0], [Math.PI / 2, 0, 0], 40); drum.add(glassD);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2;
    const cloth = sph(0.13, paintOf([TEAL, GOLD, CORAL, '#f2f2f2', SKY][i]), [0, 0, 0.03], [1, 0.8, 0.5]);
    cloth.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.03); drum.add(cloth); }
  for (let i = 0; i < 3; i++) cyl(0.045, 0.045, 0.06, M.dark, [x - 0.32 + i * 0.22, 1.28, z + 0.45], [Math.PI / 2, 0, 0]);
  cyl(0.09, 0.09, 0.07, M.gold, [x + 0.38, 1.28, z + 0.45], [Math.PI / 2, 0, 0]);
  drums.push(drum);
  return door;
}
washer(-2.35, -2.55, TEAL);
washer(-1.15, -2.55, BURG);
// rak deterjen
box(1.7, 0.08, 0.45, M.wood, [2.9, 2.05, -3.05], 0.02);
[TEAL, CORAL, GOLD, SKY, PLUM].forEach((c, i) => {
  const bx = 2.3 + i * 0.32;
  cyl(0.11, 0.13, 0.42, paintOf(c), [bx, 2.3, -3.05]);
  cyl(0.055, 0.055, 0.12, M.white, [bx, 2.57, -3.05]);
  box(0.14, 0.18, 0.02, M.cream, [bx, 2.3, -2.92], 0.01);
});
// jemuran kaos
cyl(0.025, 0.025, 4.6, M.chrome, [1.15, 2.95, -2.7], [0, 0, Math.PI / 2]);
tshirt(0.15, 2.92, -2.7, '#f2f2f2'); tshirt(1.15, 2.92, -2.7, SKY); tshirt(2.15, 2.92, -2.7, GOLD);
// keranjang cucian + handuk
box(0.95, 0.55, 0.65, paintOf(TEAL), [3.35, 0.28, -1.5], 0.05);
for (let i = 0; i < 4; i++) sph(0.22, paintOf([CORAL, '#ffffff', GOLD, SKY][i]), [3.1 + (i % 2) * 0.45, 0.62, -1.62 + Math.floor(i / 2) * 0.28], [1, 0.65, 1]);
cyl(0.03, 0.03, 1.1, M.chrome, [-3.9, 1.95, -3.1], [0, 0, Math.PI / 2]);
box(0.55, 0.95, 0.06, paintOf(CORAL), [-4.12, 1.45, -3.05], 0.03);
box(0.5, 0.85, 0.06, paintOf('#ffffff'), [-3.62, 1.5, -3.05], 0.03);
const clock1 = clockUnit(3.9, 3.15, -3.24);
const plant1 = plant(-4.05, -2.55, 0.95);
// karpet
cyl(1.45, 1.45, 0.03, paint({color: '#bfe0da', roughness: 0.8}), [0.3, 0.015, -0.35], [0, 0, 0], 44);
cyl(1.1, 1.1, 0.035, paint({color: '#8fc7bd', roughness: 0.8}), [0.3, 0.02, -0.35], [0, 0, 0], 44);
scent(1.35, 1.55, -0.75, GOLD, 10, 1.25);
L.dust(60, [-3.5, 0.3, -3], [3.5, 3.4, 1.5], '#c8f2e8', 0.02, 0.35);

// ---------- AREA 2: aula kelompok dukungan (x=-10) ----------
const hallWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f3e9d7'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = BURG; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#e2cfb4'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(-10, paint({map: hallWall}));
windowUnit(-13.2, 2.4, -3.24);
windowUnit(-6.9, 2.4, -3.24);
box(3.1, 0.82, 0.1, paint({map: signTex('KELOMPOK DUKUNGAN', 'PARKINSON', BURG), emissive: '#ffffff', emissiveMap: signTex('KELOMPOK DUKUNGAN', 'PARKINSON', BURG), emissiveIntensity: 0.25}), [-10, 3.55, -3.22], 0.04);
// lingkaran kursi
function chair(x, z, color, rotY = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
  const seat = box(0.52, 0.08, 0.5, paintOf(color), [0, 0, 0], 0.03); seat.position.set(0, 0.48, 0); g.add(seat);
  const back = box(0.52, 0.45, 0.07, paintOf(color), [0, 0, 0], 0.03); back.position.set(0, 0.72, -0.24); g.add(back);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = cyl(0.028, 0.028, 0.48, M.chrome, [0, 0, 0]); leg.position.set(sx * 0.21, 0.24, sz * 0.2); g.add(leg); }
  return g;
}
chair(-12.3, -1.15, TEAL, 0.5); chair(-11.35, -1.85, CORAL, 0.25); chair(-10.15, -2.05, GOLD, 0);
chair(-8.95, -1.85, SKY, -0.25); chair(-8.05, -1.15, PLUM, -0.5);
// meja teh tengah
cyl(0.62, 0.62, 0.07, M.wood, [-10.15, 0.58, -0.95], [0, 0, 0], 36);
cyl(0.06, 0.08, 0.56, M.woodDark, [-10.15, 0.28, -0.95]);
for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2;
  cyl(0.07, 0.055, 0.1, paintOf([TEAL, CORAL, GOLD, SKY, PLUM][i]), [-10.15 + Math.cos(a) * 0.4, 0.67, -0.95 + Math.sin(a) * 0.4]); }
sph(0.16, M.chrome, [-10.15, 0.72, -0.95], [1, 0.85, 1]);
cyl(0.025, 0.04, 0.16, M.chrome, [-10.15, 0.9, -0.95]);
const clock2 = clockUnit(-12.1, 3.15, -3.24);
const plant2 = plant(-13.95, -2.6, 1.0);
const plant2b = plant(-6.15, -2.6, 0.9);
scent(-11.5, 1.5, -1.2, GOLD, 7, 1.0);
scent(-10.15, 1.55, -1.35, CORAL, 7, 1.0);
scent(-8.8, 1.5, -1.2, GOLD, 7, 1.0);
L.dust(60, [-13.5, 0.3, -3], [-6.5, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- AREA 3: ruang tes kaos Edinburgh (x=10) ----------
const testWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#eef1f6'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = NAVY; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#cfd9ea'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(10, paint({map: testWall}));
box(2.9, 0.82, 0.1, paint({map: signTex('TES 12 KAOS', '6 PARKINSON + 6 SEHAT', NAVY), emissive: '#ffffff', emissiveMap: signTex('TES 12 KAOS', '6 PARKINSON + 6 SEHAT', NAVY), emissiveIntensity: 0.25}), [10, 3.6, -3.22], 0.04);
// rak dua baris 12 kaos bernomor
const shirtCols = ['#f2f2f2', SKY, '#f2f2f2', CORAL, '#f2f2f2', TEAL, GOLD, '#f2f2f2', PLUM, '#f2f2f2', GREEN, '#f2f2f2'];
const checks = [], qMark = {m: null};
for (let r = 0; r < 2; r++) {
  cyl(0.025, 0.025, 5.6, M.chrome, [10, 2.62 - r * 1.12, -2.75], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 6; i++) {
    const idx = r * 6 + i, sx = 7.55 + i * 0.98, sy = 2.6 - r * 1.12;
    tshirt(sx, sy, -2.75, shirtCols[idx], idx + 1);
    // pasien Parkinson: nomor 2,5,7,9,11 + (kontrol ditandai: 4)
    if ([1, 4, 6, 8, 10].includes(idx)) checks.push(checkMark(sx + 0.3, sy - 0.12, -2.62, GREEN));
    if (idx === 3) qMark.m = checkMark(sx + 0.3, sy - 0.12, -2.62, CORAL, true);
    if (idx === 11) checks.push(checkMark(sx + 0.3, sy - 0.12, -2.62, GREEN));
  }
}
for (const sx of [-1, 1]) cyl(0.04, 0.04, 2.7, M.chrome, [10 + sx * 2.85, 1.35, -2.75]);
// meja kantong sampel
box(2.2, 0.09, 0.85, M.white, [12.9, 0.8, -1.15], 0.03);
for (const sx of [-1, 1]) box(0.5, 0.74, 0.72, paintOf('#dbe4f2'), [12.9 + sx * 0.78, 0.38, -1.15], 0.03);
for (let i = 0; i < 4; i++) { const bx = 12.25 + i * 0.44;
  box(0.36, 0.44, 0.1, M.glass, [bx, 1.07, -1.2], 0.02);
  box(0.3, 0.3, 0.06, paintOf(shirtCols[i * 3]), [bx, 1.02, -1.2], 0.02);
  box(0.36, 0.07, 0.11, paintOf(NAVY), [bx, 1.32, -1.2], 0.01); }
const monNose = monitor(6.75, 1.95, -2.5, noseTex, 1.25);
cyl(0.05, 0.05, 1.3, M.chrome, [6.75, 0.65, -2.5]); cyl(0.36, 0.42, 0.09, M.navy, [6.75, 0.05, -2.5]);
const clock3 = clockUnit(13.7, 3.15, -3.24);
const plant3 = plant(6.15, -2.7, 0.9);
scent(8.6, 1.9, -2.45, GOLD, 8, 0.9);
scent(11.4, 1.0, -2.45, CORAL, 8, 0.9);
L.dust(60, [6.5, 0.3, -3], [13.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- AREA 4: lab Manchester (x=20) ----------
const labWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e2eefb'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = SKY; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#c3d9f2'; g.fillRect(0, h * 0.83, w, h * 0.17);
  for (let i = 0; i <= 6; i++) line(g, i * w / 6, 0, i * w / 6, h * 0.76, 3);
}, [3, 1]);
room(20, paint({map: labWall}));
windowUnit(16.9, 2.4, -3.24);
box(3.2, 0.82, 0.1, paint({map: signTex('TES USAPAN KULIT', 'MANCHESTER', NAVY), emissive: '#ffffff', emissiveMap: signTex('TES USAPAN KULIT', 'MANCHESTER', NAVY), emissiveIntensity: 0.25}), [20.5, 3.6, -3.22], 0.04);
// mesin spektrometri massa
box(1.9, 1.75, 0.95, paintOf('#e8eef6'), [22.55, 0.95, -2.35], 0.07);
box(1.9, 0.3, 0.97, M.navy, [22.55, 1.72, -2.35], 0.05);
const monGraph = monitor(22.55, 1.28, -1.83, graphTex, 1.35);
for (let i = 0; i < 4; i++) sph(0.045, new THREE.MeshBasicMaterial({color: ['#51ff9a', GOLD, CORAL, SKY][i], toneMapped: false}), [21.95 + i * 0.4, 0.42, -1.86]);
cyl(0.16, 0.2, 0.5, M.chrome, [21.35, 2.05, -2.35]);
cyl(0.05, 0.05, 0.7, M.chrome, [21.35, 1.55, -2.1], [0.6, 0, 0]);
const monSebum = monitor(18.35, 1.95, -2.45, sebumTex, 1.4);
cyl(0.05, 0.05, 1.3, M.chrome, [18.35, 0.65, -2.45]); cyl(0.36, 0.42, 0.09, M.navy, [18.35, 0.05, -2.45]);
// meja lab + rak vial + swab
box(2.3, 0.09, 0.9, M.white, [20.35, 0.8, -1.25], 0.03);
for (const sx of [-1, 1]) { box(0.55, 0.72, 0.78, paintOf('#d5e4f5'), [20.35 + sx * 0.82, 0.38, -1.25], 0.03);
  for (let i = 0; i < 3; i++) box(0.46, 0.03, 0.03, M.teal, [20.35 + sx * 0.82, 0.2 + i * 0.22, -0.84], 0.01); }
box(1.15, 0.09, 0.42, M.teal, [19.85, 0.9, -1.35], 0.02);
for (let i = 0; i < 8; i++) { const vx = 19.42 + (i % 4) * 0.29, vz = -1.47 + Math.floor(i / 4) * 0.24;
  cyl(0.075, 0.075, 0.3, M.glass, [vx, 1.1, vz]);
  cyl(0.06, 0.06, 0.16, paintOf([GOLD, CORAL, TEAL, PLUM][i % 4]), [vx, 1.03, vz]);
  cyl(0.05, 0.05, 0.07, M.dark, [vx, 1.28, vz]); }
// cotton swab raksasa di stand
cyl(0.035, 0.035, 1.15, M.wood, [21.15, 1.45, -1.15], [0, 0, 0.35]);
sph(0.13, M.white, [20.95, 2.02, -1.15], [0.8, 1.35, 0.8]);
cyl(0.22, 0.28, 0.08, M.navy, [21.35, 0.88, -1.15]);
// lemari kaca
box(1.0, 2.1, 0.45, M.white, [23.95, 1.05, -2.95], 0.04);
box(1.06, 0.1, 0.5, M.teal, [23.95, 2.14, -2.95], 0.03);
for (const sx of [-1, 1]) { add(new THREE.PlaneGeometry(0.4, 1.8), M.glass, [23.95 + sx * 0.24, 1.05, -2.71], [0, 0, 0], false);
  box(0.04, 0.5, 0.04, M.chrome, [23.95 + sx * 0.05, 1.05, -2.68], 0.015); }
for (let r = 0; r < 4; r++) { box(0.9, 0.04, 0.38, paintOf(SKY), [23.95, 0.32 + r * 0.48, -2.95], 0.01);
  for (let i = 0; i < 5; i++) { const bx = 23.61 + i * 0.17;
    cyl(0.05, 0.05, 0.24, paintOf([TEAL, GOLD, CORAL, SKY, PLUM][(r + i) % 5]), [bx, 0.47 + r * 0.48, -2.95]);
    cyl(0.032, 0.032, 0.06, M.dark, [bx, 0.62 + r * 0.48, -2.95]); } }
const clock4 = clockUnit(22.4, 3.05, -3.24);
const plant4 = plant(16.35, -2.7, 0.95);
scent(20.4, 1.15, -1.1, '#51d6c2', 9, 1.1);
L.dust(60, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- karakter (beda total dari episode lama) ----------
const joyLooks = {seed: 141, hair: '#8f96a6', top: TEAL, topShade: '#0a5a63', apron: null, hat: false,
                  face: 'smirk', holding: 'none', buttons: true, collar: CREAM};
const lesLooks = {seed: 149, hair: '#6e625a', top: BURG, topShade: '#6b2230', apron: null, hat: false,
                  face: 'tired', holding: 'none', buttons: false, tie: NAVY, collar: '#f2e8d8'};
const tiloLooks = {seed: 157, hair: '#2c2620', top: '#334155', topShade: '#22303f', apron: null, hat: false,
                   face: 'smirk', holding: 'none', buttons: false, coat: true};
const perditaLooks = {seed: 163, hair: '#d9b45c', top: PLUM, topShade: '#5c2146', apron: null, hat: false,
                      face: 'happy', holding: 'none', buttons: false, coat: true, longHair: true};
const crowdA = {seed: 167, hair: '#e8e8e8', top: CORAL, topShade: '#b83f1d', apron: null, hat: false, face: 'tired', holding: 'none', buttons: true};
const crowdB = {seed: 173, hair: '#4a3626', top: GOLD, topShade: '#c07f24', apron: null, hat: false, face: 'smirk', holding: 'none', buttons: false, zip: true, stubble: true};
const crowdC = {seed: 179, hair: '#8a8a96', top: SKY, topShade: '#1d52a8', apron: null, hat: false, face: 'tired', holding: 'none', buttons: false, longHair: true};

const joyHome = L.person(joyLooks, [-0.7, 0, -0.45], 1.62, 0.16);
const lesHome = L.person(lesLooks, [1.35, 0, -0.75], 1.76, 0.16);
const joyHall = L.person(joyLooks, [-10.15, 0, 0.15], 1.62, 0.16);
const lesHall = L.person(lesLooks, [-11.5, 0, -0.55], 1.76, 0.16);
const crowd1 = L.person(crowdA, [-12.35, 0, -0.35], 1.6, 0.16);
const crowd2 = L.person(crowdB, [-8.85, 0, -0.5], 1.74, 0.16);
const crowd3 = L.person(crowdC, [-7.95, 0, -0.3], 1.64, 0.16);
const joyTest = L.person(joyLooks, [9.55, 0, -0.55], 1.62, 0.16);
const tiloTest = L.person(tiloLooks, [11.15, 0, -0.65], 1.78, 0.16);
const joyLab = L.person(joyLooks, [19.55, 0, -0.35], 1.62, 0.16);
const perdita = L.person(perditaLooks, [20.95, 0, -0.5], 1.7, 0.16);
const tiloLab = L.person(tiloLooks, [22.15, 0, -0.35], 1.78, 0.16);
const allPeople = [joyHome, lesHome, joyHall, lesHall, crowd1, crowd2, crowd3, joyTest, tiloTest, joyLab, perdita, tiloLab];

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
function shot(from, to, camA, camB, lookA, lookB, zoom, actFn, fade = 0.38) {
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
// 1 hook: Joy jalan masuk ruang cuci menuju Les, gelombang bau bergerak frame 0
S(1, 0, 0.55, [-1.9, 1.65, 3.6], [-0.7, 1.55, 3.3], [-0.4, 1.2, -0.8], [0.45, 1.15, -0.7], {start: 1.02, creep: 0.12},
  (t, k) => { joyHome.position.x = mix([-1.55], [-0.35], smooth(k))[0];
    pose(joyHome, t, {face: 'shock', walk: t * 8.5}); pose(lesHome, t, {face: 'tired', phase: 2}); });
S(1, 0.55, 1, [-0.7, 1.55, 3.3], [0.35, 1.45, 2.7], [0.45, 1.15, -0.7], [0.75, 1.2, -0.7], {start: 1.08, creep: 0.1, punches: [[lineAt(1).start + 3.2, 0.4, 0.4]]},
  (t) => { joyHome.position.x = -0.35;
    pose(joyHome, t, {face: 'shock', lean: 5, reach: [1.3, 1.75, -0.8]}); pose(lesHome, t, {face: 'shock', phase: 2, tilt: -4}); });
// 2 dua belas tahun kemudian: crane ke papan
S(2, 0, 0.55, [-1.5, 1.3, 3.9], [-0.3, 2.45, 4.1], [-0.2, 1.15, -0.9], [0.4, 1.95, -1.6], {start: 1.08, creep: 0.06},
  (t) => { pose(joyHome, t, {face: 'smirk', wave: waveAt(t) * 0.6}); pose(lesHome, t, {face: 'tired', phase: 2}); });
S(2, 0.55, 1, [-0.3, 2.45, 4.1], [0.5, 1.55, 3.2], [0.4, 1.95, -1.6], [0.55, 1.15, -0.8], {start: 1.0, creep: 0.1, punches: [[lineAt(2).start + 3.4, 0.35, 0.4]]},
  (t) => { pose(joyHome, t, {face: 'shock', reach: [1.35, 1.8, -0.85]}); pose(lesHome, t, {face: 'shock', phase: 2}); });
// 3 perkenalan Joy depan jemuran
S(3, 0, 1, [1.9, 1.6, 3.3], [0.9, 1.45, 2.9], [0.7, 1.2, -1.0], [0.25, 1.15, -0.7], {start: 1.05, creep: 0.12},
  (t) => { pose(joyHome, t, {face: 'happy', wave: waveAt(t)}); pose(lesHome, t, {face: 'smirk', phase: 2}); });
// 4 hiperosmia: zoom monitor hidung di ruang tes (preview kemampuan)
S(4, 0, 0.55, [8.1, 1.85, 2.6], [7.05, 1.95, 0.55], [7.6, 1.6, -1.6], [6.75, 1.95, -2.5], {start: 1.08, creep: 0.05, punches: [[lineAt(4).start + 2.2, 0.7, 0.5]]},
  (t) => { pose(joyTest, t, {face: 'smirk'}); pose(tiloTest, t, {face: 'shock', phase: 2}); });
S(4, 0.55, 1, [7.05, 1.95, 0.55], [9.3, 1.6, 3.5], [6.75, 1.95, -2.5], [9.9, 1.2, -0.8], {start: 1.8, creep: -0.65},
  (t) => { pose(joyTest, t, {face: 'happy', wave: waveAt(t)}); pose(tiloTest, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4) * 0.5}); });
// 5 tahun 1982 bau berubah: mesin cuci + Les
S(5, 0, 1, [-2.7, 1.6, 3.2], [-1.2, 1.5, 3.0], [-1.5, 1.1, -1.2], [-0.1, 1.15, -0.8], {start: 1.04, creep: 0.12, punches: [[lineAt(5).start + 3.0, 0.3, 0.4]]},
  (t) => { pose(joyHome, t, {face: 'shock', lean: 4, reach: [1.3, 1.7, -0.85]}); pose(lesHome, t, {face: 'tired', phase: 2, tilt: 5}); });
// 6 dikira kurang bersih mandi: handuk + shower area kiri
S(6, 0, 1, [-3.1, 1.6, 3.1], [-1.9, 1.5, 2.9], [-2.2, 1.15, -1.1], [-0.9, 1.15, -0.8], {start: 1.06, creep: 0.12},
  (t) => { pose(joyHome, t, {face: 'angry', lean: 3, reachL: [-3.85, 1.7, -2.9]}); pose(lesHome, t, {face: 'tired', phase: 2}); });
// 7 diagnosis 12 tahun kemudian: aula, Les + Joy
S(7, 0, 0.55, [-12.6, 1.6, 3.4], [-11.5, 1.5, 3.1], [-11.7, 1.2, -0.9], [-10.9, 1.15, -0.7], {start: 1.04, creep: 0.1},
  (t) => { pose(joyHall, t, {face: 'tired'}); pose(lesHall, t, {face: 'tired', phase: 2, tilt: 5});
    pose(crowd1, t, {face: 'tired', phase: 4}); pose(crowd2, t, {face: 'smirk', phase: 1}); pose(crowd3, t, {face: 'tired', phase: 3}); });
S(7, 0.55, 1, [-11.5, 1.5, 3.1], [-10.6, 2.35, 3.9], [-10.9, 1.15, -0.7], [-10.2, 1.8, -1.5], {start: 1.1, creep: 0.02, punches: [[lineAt(7).start + 3.2, 0.3, 0.4]]},
  (t) => { pose(joyHall, t, {face: 'shock', reach: [-11.45, 1.75, -0.7]}); pose(lesHall, t, {face: 'tired', phase: 2});
    pose(crowd1, t, {face: 'smirk', phase: 4}); pose(crowd2, t, {face: 'smirk', phase: 1}); pose(crowd3, t, {face: 'smirk', phase: 3}); });
// 8 bau sama di semua orang: Joy jalan di aula mencium
S(8, 0, 1, [-11.8, 1.65, 3.6], [-9.3, 1.55, 3.3], [-11.0, 1.2, -0.8], [-9.5, 1.15, -0.7], {start: 1.0, creep: 0.12, punches: [[lineAt(8).start + 2.8, 0.3, 0.4]]},
  (t, k) => { joyHall.position.x = mix([-11.3], [-9.55], smooth(k))[0];
    pose(joyHall, t, {face: 'shock', walk: t * 7.5, lean: 4});
    pose(lesHall, t, {face: 'tired', phase: 2}); pose(crowd1, t, {face: 'shock', phase: 4});
    pose(crowd2, t, {face: 'shock', phase: 1}); pose(crowd3, t, {face: 'shock', phase: 3}); });
// 9 bertanya ke peneliti 2012: ruang tes, Joy + Tilo
S(9, 0, 1, [8.6, 1.6, 3.4], [9.9, 1.5, 3.0], [9.6, 1.2, -0.9], [10.35, 1.15, -0.8], {start: 1.04, creep: 0.12, punches: [[lineAt(9).start + 3.6, 0.35, 0.4]]},
  (t) => { joyHall.position.x = -10.15;
    pose(joyTest, t, {face: 'smirk', lean: 3, reach: [11.1, 1.7, -0.8]});
    pose(tiloTest, t, {face: 'shock', phase: 2, tilt: -5}); });
// 10 tes 12 kaos: rak kaos wide crane
S(10, 0, 0.55, [8.3, 1.35, 4.0], [9.5, 2.4, 4.2], [9.3, 1.3, -1.2], [10.0, 1.9, -1.8], {start: 0.96, creep: 0.06},
  (t) => { pose(joyTest, t, {face: 'smirk', wave: waveAt(t) * 0.6}); pose(tiloTest, t, {face: 'smirk', phase: 2}); });
S(10, 0.55, 1, [9.5, 2.4, 4.2], [10.3, 1.6, 3.4], [10.0, 1.9, -1.8], [10.3, 1.25, -1.0], {start: 1.02, creep: 0.08},
  (t) => { pose(joyTest, t, {face: 'happy', reach: [10.5, 2.2, -2.5]}); pose(tiloTest, t, {face: 'happy', phase: 2}); });
// 11 enam pasien enam sehat: zoom rak atas ke bawah
S(11, 0, 1, [8.9, 2.15, 2.4], [10.9, 1.45, 2.6], [9.4, 2.0, -2.4], [11.0, 1.35, -2.4], {start: 1.12, creep: 0.08, punches: [[lineAt(11).start + 1.9, 0.4, 0.4]]},
  (t) => { pose(joyTest, t, {face: 'smirk'}); pose(tiloTest, t, {face: 'smirk', phase: 2, reach: [11.5, 1.9, -2.5]}); });
// 12 mencium satu per satu: Joy jalan sepanjang rak
S(12, 0, 1, [8.2, 1.6, 3.5], [10.6, 1.55, 3.3], [8.9, 1.25, -1.0], [10.7, 1.2, -0.9], {start: 1.02, creep: 0.12},
  (t, k) => { joyTest.position.x = mix([8.35], [10.55], smooth(k))[0];
    pose(joyTest, t, {face: 'smirk', walk: t * 7.5, lean: 5, reach: [joyTest.position.x + 0.75, 1.85, -2.4]});
    pose(tiloTest, t, {face: 'shock', phase: 2}); });
// 13 enam tepat: centang hijau muncul (world), Joy melambai
S(13, 0, 1, [9.2, 1.65, 3.6], [10.2, 1.55, 3.2], [9.9, 1.35, -1.2], [10.35, 1.4, -1.3], {start: 1.04, creep: 0.1, punches: [[lineAt(13).start + 1.8, 0.4, 0.45]]},
  (t) => { joyTest.position.x = 9.55;
    pose(joyTest, t, {face: 'happy', wave: waveAt(t)});
    pose(tiloTest, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4)}); });
// 14 satu kaos sehat ditandai: zoom kaos nomor 4 + tanda tanya
S(14, 0, 0.55, [10.2, 1.9, 2.2], [10.55, 2.35, 0.35], [10.4, 2.1, -2.0], [10.5, 2.45, -2.75], {start: 1.1, creep: 0.05, punches: [[lineAt(14).start + 1.9, 0.75, 0.5]]},
  (t) => { pose(joyTest, t, {face: 'smirk', reach: [10.5, 2.4, -2.55]}); pose(tiloTest, t, {face: 'shock', phase: 2}); });
S(14, 0.55, 1, [10.55, 2.35, 0.35], [10.1, 1.65, 3.5], [10.5, 2.45, -2.75], [10.3, 1.25, -1.0], {start: 1.85, creep: -0.7},
  (t) => { pose(joyTest, t, {face: 'smirk', lean: 3}); pose(tiloTest, t, {face: 'shock', phase: 2, tilt: -5}); });
// 15 dikira kesalahan: Tilo geleng, Joy tenang
S(15, 0, 1, [11.9, 1.6, 3.2], [10.9, 1.5, 2.9], [11.2, 1.2, -0.9], [10.5, 1.15, -0.8], {start: 1.06, creep: 0.12},
  (t) => { pose(joyTest, t, {face: 'smirk', tilt: 3});
    pose(tiloTest, t, {face: 'tired', phase: 2, tilt: Math.sin(t * 5) * 6}); });
// 16 ternyata diagnosis: punch Joy + Tilo kaget, tanda tanya jadi centang (world)
S(16, 0, 0.55, [9.3, 1.6, 3.3], [10.1, 1.55, 2.8], [10.0, 1.2, -0.9], [10.35, 1.2, -0.9], {start: 1.06, creep: 0.08, punches: [[lineAt(16).start + 2.6, 0.6, 0.5]]},
  (t) => { pose(joyTest, t, {face: 'happy', wave: waveAt(t)});
    pose(tiloTest, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4)}); });
S(16, 0.55, 1, [10.1, 1.55, 2.8], [9.6, 2.3, 4.1], [10.35, 1.2, -0.9], [10.0, 1.85, -1.7], {start: 1.55, creep: -0.5},
  (t) => { pose(joyTest, t, {face: 'happy', wave: waveAt(t)});
    pose(tiloTest, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// 17 leher + punggung atas: lab monitor sebum zoom
S(17, 0, 0.55, [19.5, 1.85, 2.5], [18.65, 1.95, 0.45], [19.1, 1.6, -1.6], [18.35, 1.95, -2.45], {start: 1.08, creep: 0.05, punches: [[lineAt(17).start + 2.0, 0.7, 0.5]]},
  (t) => { pose(joyLab, t, {face: 'smirk', reach: [18.5, 1.9, -2.25]});
    pose(perdita, t, {face: 'happy', phase: 2}); pose(tiloLab, t, {face: 'smirk', phase: 4}); });
S(17, 0.55, 1, [18.65, 1.95, 0.45], [20.1, 1.6, 3.5], [18.35, 1.95, -2.45], [20.3, 1.2, -0.8], {start: 1.8, creep: -0.65},
  (t) => { pose(joyLab, t, {face: 'happy', wave: waveAt(t) * 0.6});
    pose(perdita, t, {face: 'happy', phase: 2}); pose(tiloLab, t, {face: 'happy', phase: 4}); });
// 18 sebum molekul bau: meja vial + swab
S(18, 0, 1, [19.0, 1.7, 2.9], [20.2, 1.6, 2.6], [19.7, 1.2, -1.1], [20.4, 1.25, -1.0], {start: 1.08, creep: 0.1, punches: [[lineAt(18).start + 2.6, 0.4, 0.45]]},
  (t) => { pose(joyLab, t, {face: 'happy', lean: 4, reach: [20.95, 1.95, -1.2]});
    pose(perdita, t, {face: 'happy', phase: 2, reach: [19.9, 1.15, -1.3]});
    pose(tiloLab, t, {face: 'smirk', phase: 4}); });
// 19 tes usapan kulit Manchester: mesin spektrometri zoom grafik
S(19, 0, 0.55, [21.3, 1.6, 2.6], [22.35, 1.35, 0.25], [21.9, 1.3, -1.4], [22.55, 1.28, -1.85], {start: 1.08, creep: 0.05, punches: [[lineAt(19).start + 2.8, 0.75, 0.5]]},
  (t) => { pose(joyLab, t, {face: 'happy'}); pose(perdita, t, {face: 'happy', phase: 2, reach: [22.4, 1.3, -1.8]});
    pose(tiloLab, t, {face: 'shock', phase: 4}); });
S(19, 0.55, 1, [22.35, 1.35, 0.25], [20.6, 1.65, 3.7], [22.55, 1.28, -1.85], [20.6, 1.25, -0.9], {start: 1.85, creep: -0.7},
  (t) => { pose(joyLab, t, {face: 'happy', wave: waveAt(t)});
    pose(perdita, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(tiloLab, t, {face: 'happy', phase: 4}); });
// 20 penutup: extreme zoom out lab, semua melambai
S(20, 0, 0.5, [19.7, 1.5, 2.8], [20.3, 1.6, 3.3], [20.3, 1.15, -0.8], [20.5, 1.2, -0.9], {start: 1.14, creep: 0.05, punches: [[lineAt(20).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(joyLab, t, {face: 'happy', wave: waveAt(t)});
    pose(perdita, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(tiloLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
S(20, 0.5, 1, [20.3, 1.6, 3.3], [20.4, 2.5, 5.4], [20.5, 1.2, -0.9], [20.4, 1.45, -1.3], {start: 1.18, creep: -0.42},
  (t) => { pose(joyLab, t, {face: 'happy', wave: waveAt(t)});
    pose(perdita, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(tiloLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });

function world(t) {
  drums.forEach((d, i) => { d.rotation.z = t * (i ? -2.6 : 3.1); });
  for (const c of [clock1, clock2, clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  plant1.rotation.z = Math.sin(t * 1.4) * 0.02; plant2.rotation.z = Math.sin(t * 1.4 + 1) * 0.02;
  plant2b.rotation.z = Math.sin(t * 1.4 + 2) * 0.02; plant3.rotation.z = Math.sin(t * 1.4 + 3) * 0.02;
  plant4.rotation.z = Math.sin(t * 1.4 + 4) * 0.02;
  shirts.forEach(s => { s.rotation.z = Math.sin(t * 1.8 + s.userData.ph) * 0.045; });
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monNose.scale.set(pulse, pulse, 1); monSebum.scale.set(pulse, pulse, 1); monGraph.scale.set(pulse, pulse, 1);
  scentPuffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.16, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.06);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.95 * (1 - k * 0.75); });
  // centang hijau muncul di baris 13, tanda tanya di 14, berubah hijau di 16
  const showChecks = t >= lineAt(13).start + 0.7;
  checks.forEach((c, i) => { c.visible = showChecks && t >= lineAt(13).start + 0.7 + i * 0.28;
    if (c.visible) { const s = 1 + Math.sin(t * 5 + i) * 0.08; c.scale.set(s, s, 1); } });
  if (qMark.m) { qMark.m.visible = t >= lineAt(14).start + 1.2 && t < lineAt(16).start + 2.4;
    if (qMark.m.visible) { const s = 1 + Math.sin(t * 6) * 0.1; qMark.m.scale.set(s, s, 1); } }
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.38, shots, captions: CAPTIONS, world});
