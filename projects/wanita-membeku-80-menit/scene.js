// Kesehatan: Wanita yang Membeku 80 Menit dan Jantungnya Hidup Lagi (Anna Bagenholm)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#dff2fb', fog: '#dff2fb', fogDensity: 0.003, exposure: 1.16, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 307});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
const ICE = '#7fd4f2', DEEP = '#0b4f6c', GOLD = '#e8a83c', RED = '#d63a2f', CREAM = '#fdf3e0',
      NAVY = '#1d2a52', TEAL = '#0e7c86', GREEN = '#1e9e5a', SKY = '#2b6fd6', PINK = '#e86a92';
const M = {
  ice: paint({color: ICE, roughness: 0.15}), deep: paint({color: DEEP}),
  gold: paint({color: GOLD, metalness: 0.35, roughness: 0.28}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  snow: paint({color: '#ffffff', roughness: 0.55}),
  chrome: paint({color: '#c7d3de', metalness: 0.65, roughness: 0.22}),
  dark: paint({color: '#26303a', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  navy: paint({color: NAVY}), red: paint({color: RED}), teal: paint({color: TEAL}),
  glass: new THREE.MeshStandardMaterial({color: '#bfe6f2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});
scene.add(new THREE.HemisphereLight('#ffffff', '#8fc3d8', 1.25));
const sun = new THREE.DirectionalLight('#fff6e0', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#d8f2ff', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#e3f0f7' : '#c9dfec', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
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
const signTex = (word, sub, bg = DEEP, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  g.fillStyle = GOLD; g.fillRect(0, h - 26, w, 26);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = `900 ${word.length > 12 ? 72 : word.length > 9 ? 92 : 132}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 58px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 10); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
function signBoard(word, sub, bg, x, y, z, wdt = 3.0) {
  const t = signTex(word, sub, bg);
  box(wdt, 0.82, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}), [x, y, z], 0.04);
}
function windowSnow(x, y, z) {
  box(1.7, 2.1, 0.12, M.white, [x, y, z], 0.03);
  const sky = tex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#8fc8e8'); gr.addColorStop(0.65, '#e8f6fc'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.35, h * 0.45); g.lineTo(w * 0.6, h); g.fill();
    g.beginPath(); g.moveTo(w * 0.4, h); g.lineTo(w * 0.75, h * 0.35); g.lineTo(w, h); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h * 0.7, 2.5, 0, 7); g.fill(); } });
  add(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({map: sky, toneMapped: false}), [x, y, z + 0.07], [0, 0, 0], false);
  box(0.07, 1.9, 0.06, M.white, [x, y, z + 0.09], 0.01); box(1.5, 0.07, 0.06, M.white, [x, y, z + 0.09], 0.01);
  box(1.86, 0.1, 0.24, M.white, [x, y - 1.1, z + 0.06], 0.02);
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.42, 0.42, 0.09, M.teal, [0, 0, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(0.37, 0.37, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0.07], 0.01, [0, 0, -a])); }
  g.add(box(0.05, 0.2, 0.03, M.dark, [0, 0.07, 0.08], 0.01));
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  min.add(box(0.04, 0.3, 0.025, M.teal, [0, 0.11, 0], 0.01));
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  sec.add(box(0.018, 0.33, 0.02, M.red, [0, 0.1, 0], 0.008));
  g.add(sph(0.045, M.gold, [0, 0, 0.11]));
  return {min, sec};
}
function monitor(x, y, z, screen, w = 1.45) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(w, w * 0.82, 0.09, M.dark, [0, 0, 0], 0.04));
  const scr = add(new THREE.PlaneGeometry(w * 0.92, w * 0.74),
    new THREE.MeshBasicMaterial({map: screen, toneMapped: false}), [0, 0, 0.055], [0, 0, 0], false); g.add(scr);
  g.add(sph(0.028, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [w * 0.42, -w * 0.36, 0.06]));
  return {group: g, screen: scr};
}
function pine(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(cyl(0.09 * s, 0.13 * s, 0.7 * s, M.woodDark, [0, 0.35 * s, 0]));
  [[1.05, 1.15], [0.82, 1.75], [0.58, 2.3]].forEach(([r, y], i) => {
    g.add(add(new THREE.ConeGeometry(r * s, 1.25 * s, 26), paintOf(i % 2 ? '#1c6e4e' : '#23855c'), [0, y * s, 0]));
    g.add(add(new THREE.ConeGeometry(r * 0.72 * s, 0.55 * s, 26), M.snow, [0, (y + 0.42) * s, 0]));
  });
  return g;
}
function skis(x, z, color, rotY = 0) {
  const g = new THREE.Group(); g.position.set(x, 0.05, z); g.rotation.y = rotY; scene.add(g);
  for (const dx of [-0.16, 0.16]) {
    g.add(box(0.13, 0.045, 1.7, paintOf(color), [dx, 0, 0], 0.02));
    g.add(box(0.13, 0.045, 0.34, paintOf(color), [dx, 0.09, 0.98], 0.02, [-0.55, 0, 0]));
    g.add(box(0.17, 0.12, 0.3, M.dark, [dx, 0.09, -0.05], 0.02));
  }
  return g;
}
const puffs = [];
function puff(x, y, z, color = '#ffffff', n = 8, rise = 0.9) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.025 + (i % 3) * 0.013,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.userData = {x, y, z, ph: i / n, rise};
    puffs.push(o);
  }
}
const flakes = [];
function snowfall(cx, n = 70) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.02 + rnd() * 0.025, new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.95}),
      [cx + (rnd() - 0.5) * 8, rnd() * 4.2, -2.8 + rnd() * 3.6]);
    o.userData = {cx, ph: rnd() * 10, sp: 0.25 + rnd() * 0.35};
    flakes.push(o);
  }
}

// ---------- tekstur episode ----------
const ecgTex = beat => tex(768, 512, (g, w, h) => {
  g.fillStyle = '#07182b'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,220,255,0.3)'; g.lineWidth = 2;
  for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(i * w / 10, 30); g.lineTo(i * w / 10, h - 60); g.stroke();
    g.beginPath(); g.moveTo(30, i * (h - 90) / 10 + 30); g.lineTo(w - 30, i * (h - 90) / 10 + 30); g.stroke(); }
  g.textAlign = 'center'; g.fillStyle = beat ? '#51ff9a' : '#ff6b5e'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText(beat ? 'JANTUNG BERDETAK!' : 'JANTUNG BERHENTI', w / 2, 66);
  g.strokeStyle = beat ? '#51ff9a' : '#ff6b5e'; g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  if (beat) { g.moveTo(40, 290);
    for (let x = 40; x < w - 60; x += 150) { g.lineTo(x + 55, 290); g.lineTo(x + 80, 190); g.lineTo(x + 105, 380); g.lineTo(x + 125, 290); }
  } else { g.moveTo(40, 290); g.lineTo(w - 40, 290); }
  g.stroke();
  g.fillStyle = '#bfe0ff'; g.font = '900 46px "DejaVu Sans",sans-serif';
  g.fillText(beat ? 'HIDUP LAGI' : 'GARIS DATAR', w / 2, 465);
});
const tempTex = tex(640, 768, (g, w, h) => {
  g.fillStyle = '#0a2c44'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('SUHU BADAN', w / 2, 76);
  g.fillStyle = '#eaf7ff'; g.beginPath(); g.roundRect(w / 2 - 55, 130, 110, 430, 55); g.fill();
  g.fillStyle = ICE; g.beginPath(); g.roundRect(w / 2 - 38, 430, 76, 113, 38); g.fill();
  g.beginPath(); g.arc(w / 2, 610, 72, 0, 7); g.fill();
  g.strokeStyle = '#26303a'; g.lineWidth = 7;
  for (let i = 0; i <= 8; i++) { const y = 165 + i * 48; g.beginPath(); g.moveTo(w / 2 + 70, y); g.lineTo(w / 2 + 115, y); g.stroke(); }
  g.fillStyle = '#ffffff'; g.font = '900 104px "DejaVu Sans",sans-serif'; g.fillText('13,7°', w / 2, 745);
});
const heartTex = tex(640, 640, (g, w, h) => {
  g.fillStyle = '#10283e'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 50px "DejaVu Sans",sans-serif';
  g.fillText('OTAK TERLINDUNGI', w / 2, 70);
  g.fillStyle = '#f2a7bb'; g.beginPath(); g.ellipse(w / 2, 300, 175, 140, 0, 0, 7); g.fill();
  g.strokeStyle = '#d96b8c'; g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w / 2, 185); g.quadraticCurveTo(w / 2 - 70, 300, w / 2, 415); g.stroke();
  g.beginPath(); g.moveTo(w / 2 - 140, 265); g.quadraticCurveTo(w / 2, 330, w / 2 + 140, 265); g.stroke();
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(70 + rnd() * (w - 140), 120 + rnd() * 360, 5, 0, 7); g.fill(); }
  g.fillStyle = GOLD; g.font = '900 58px "DejaVu Sans",sans-serif'; g.fillText('DINGIN = PELINDUNG', w / 2, 565);
});

// ---------- AREA 1: lereng salju Norwegia (x=0) ----------
add(new THREE.PlaneGeometry(11, 12), paint({color: '#f4faff', roughness: 0.5}), [0, 0, 0.6], [-Math.PI / 2, 0, 0], false);
const skyWall = tex(1024, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#6fb6e0'); gr.addColorStop(0.6, '#cdeefb'); gr.addColorStop(1, '#ffffff');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * 0.82, h * 0.18, 46, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.95)';
  for (const [cx, cy, r] of [[150, 80, 42], [210, 68, 32], [560, 60, 36]]) { g.beginPath(); g.ellipse(cx, cy, r * 1.6, r * 0.55, 0, 0, 7); g.fill(); }
  g.fillStyle = '#eaf6fd'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.42); g.lineTo(w * 0.55, h); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.42, h); g.lineTo(w * 0.72, h * 0.34); g.lineTo(w, h); g.fill();
  g.fillStyle = '#dceef8'; g.beginPath(); g.moveTo(w * 0.62, h * 0.52); g.lineTo(w * 0.72, h * 0.34); g.lineTo(w * 0.83, h * 0.55); g.lineTo(w * 0.72, h * 0.47); g.fill();
}, [1, 1]);
box(11, 4.4, 0.24, paint({map: skyWall}), [0, 2.2, -3.4], 0.02);
signBoard('80 MENIT', 'DI BAWAH ES', RED, 0.4, 3.38, -3.2, 3.2);
const pine1 = pine(-3.9, -2.5, 1.05), pine2 = pine(4.0, -2.6, 0.9), pine3 = pine(-2.9, -2.9, 0.7);
// sungai beku retak di depan
cyl(1.9, 1.9, 0.07, M.ice, [0.9, 0.035, -1.15], [0, 0, 0], 48);
cyl(1.55, 1.55, 0.09, paint({color: '#a8e2f7', roughness: 0.12}), [0.9, 0.045, -1.15], [0, 0, 0], 48);
cyl(0.62, 0.62, 0.11, paint({color: '#1c6f96', roughness: 0.1}), [0.9, 0.055, -1.15], [0, 0, 0], 40);
for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2;
  box(0.85, 0.03, 0.07, M.white, [0.9 + Math.cos(a) * 1.05, 0.1, -1.15 + Math.sin(a) * 1.05], 0.01, [0, -a, 0]); }
puff(0.9, 0.25, -1.15, '#dff6ff', 9, 1.0);
skis(-1.7, -0.7, RED, 0.5); skis(2.9, -0.55, SKY, -0.4);
// bendera jalur ski
for (const [fx, fc] of [[-2.6, RED], [3.4, GOLD]]) {
  cyl(0.025, 0.025, 1.5, M.chrome, [fx, 0.75, -2.1]);
  box(0.52, 0.32, 0.03, paintOf(fc), [fx + 0.27, 1.32, -2.1], 0.01);
}
snowfall(0, 80);
L.dust(40, [-3.5, 0.3, -3], [3.5, 3.4, 1.2], '#ffffff', 0.02, 0.35);

// ---------- AREA 2: penyelamatan di es + helikopter (x=-10) ----------
add(new THREE.PlaneGeometry(11, 12), paint({color: '#eef8ff', roughness: 0.45}), [-10, 0, 0.6], [-Math.PI / 2, 0, 0], false);
box(11, 4.4, 0.24, paint({map: skyWall}), [-10, 2.2, -3.4], 0.02);
signBoard('DITARIK KELUAR', 'JANTUNG DIPOMPA', DEEP, -10, 3.38, -3.2, 3.3);
const pine4 = pine(-13.9, -2.55, 1.0), pine5 = pine(-6.2, -2.65, 0.85);
// lubang es besar
cyl(2.1, 2.1, 0.07, M.ice, [-10.6, 0.035, -1.5], [0, 0, 0], 48);
cyl(1.25, 1.25, 0.1, paint({color: '#155e80', roughness: 0.1}), [-10.6, 0.05, -1.5], [0, 0, 0], 44);
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3;
  box(0.9, 0.03, 0.08, M.white, [-10.6 + Math.cos(a) * 1.55, 0.1, -1.5 + Math.sin(a) * 1.55], 0.01, [0, -a, 0]); }
puff(-10.6, 0.3, -1.5, '#dff6ff', 10, 1.1);
// tandu oranye
box(2.3, 0.14, 0.85, paintOf('#f2762e'), [-8.6, 0.32, -0.75], 0.04);
box(2.05, 0.12, 0.68, paintOf(RED), [-8.6, 0.45, -0.75], 0.04);
for (const sx of [-1, 1]) { cyl(0.035, 0.035, 0.3, M.chrome, [-8.6 + sx * 0.95, 0.15, -1.05]);
  cyl(0.035, 0.035, 0.3, M.chrome, [-8.6 + sx * 0.95, 0.15, -0.45]); }
skis(-12.3, -0.6, RED, 1.1);
// helikopter penyelamat
const heli = new THREE.Group(); heli.position.set(-12.6, 2.55, -2.35); scene.add(heli);
heli.add(sph(0.62, paintOf(RED), [0, 0, 0], [1.35, 0.85, 0.9]));
heli.add(sph(0.42, M.glass, [0.42, 0.08, 0.18], [1, 0.8, 0.9]));
heli.add(box(1.5, 0.16, 0.16, paintOf(RED), [-1.15, 0.18, 0], 0.04));
heli.add(box(0.08, 0.55, 0.3, paintOf(GOLD), [-1.85, 0.32, 0], 0.02));
const rotor = new THREE.Group(); rotor.position.set(0, 0.58, 0); heli.add(rotor);
rotor.add(box(2.6, 0.045, 0.16, M.dark, [0, 0, 0], 0.02));
rotor.add(box(0.16, 0.045, 2.6, M.dark, [0, 0, 0], 0.02));
heli.add(cyl(0.05, 0.05, 0.22, M.dark, [0, 0.48, 0]));
for (const sx of [-1, 1]) heli.add(box(1.15, 0.06, 0.09, M.chrome, [0.05, -0.62, sx * 0.42], 0.02));
snowfall(-10, 70);

// ---------- AREA 3: ruang operasi RS Tromso (x=10) ----------
const orWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e6f2f4'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = TEAL; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#c4e2dc'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(10, paint({map: orWall}));
windowSnow(6.85, 2.4, -3.24);
signBoard('RS TROMSO', 'DIHANGATKAN PELAN', NAVY, 10.6, 3.38, -3.22, 3.1);
// meja operasi
box(2.6, 0.2, 1.05, M.white, [9.7, 0.78, -1.7], 0.05);
box(2.6, 0.13, 1.0, paintOf('#9fd8d2'), [9.7, 0.94, -1.7], 0.04);
box(0.8, 0.15, 0.72, M.cream, [8.75, 1.05, -1.7], 0.05);
cyl(0.16, 0.22, 0.68, M.chrome, [9.7, 0.36, -1.7]);
cyl(0.55, 0.62, 0.09, M.navy, [9.7, 0.05, -1.7]);
// lampu operasi
cyl(0.04, 0.04, 1.1, M.chrome, [9.7, 3.85, -1.7]);
const opLamp = cyl(0.55, 0.68, 0.22, M.white, [9.7, 3.25, -1.7], [0, 0, 0], 36);
cyl(0.45, 0.45, 0.06, M.lampGlow, [9.7, 3.13, -1.7], [0, 0, 0], 36);
// monitor ECG (layar berganti datar -> berdetak di world)
const monEcg = monitor(12.15, 2.15, -2.5, ecgTex(false), 1.5);
const ecgBeatTex = ecgTex(true);
cyl(0.05, 0.05, 1.45, M.chrome, [12.15, 0.72, -2.5]); cyl(0.36, 0.42, 0.09, M.navy, [12.15, 0.05, -2.5]);
// termometer raksasa
const monTemp = monitor(13.85, 1.95, -2.5, tempTex, 1.15);
cyl(0.05, 0.05, 1.3, M.chrome, [13.85, 0.65, -2.5]); cyl(0.36, 0.42, 0.09, M.navy, [13.85, 0.05, -2.5]);
// mesin jantung-paru: kotak + tabung + selang merah/biru
box(1.15, 1.25, 0.8, paintOf('#d5e4f5'), [7.55, 0.68, -2.3], 0.05);
cyl(0.3, 0.3, 0.75, M.glass, [7.55, 1.55, -2.3]);
cyl(0.24, 0.24, 0.5, paintOf('#c22f3d'), [7.55, 1.42, -2.3]);
for (let i = 0; i < 4; i++) sph(0.07, new THREE.MeshBasicMaterial({color: i % 2 ? '#51ff9a' : GOLD, toneMapped: false}), [7.2 + i * 0.24, 0.95, -1.88]);
const tubeR = add(new THREE.TorusGeometry(0.85, 0.055, 12, 40, Math.PI * 0.95), paintOf('#c22f3d'), [8.45, 1.55, -2.05], [0, 0, 2.6]);
const tubeB = add(new THREE.TorusGeometry(0.85, 0.055, 12, 40, Math.PI * 0.95), paintOf(SKY), [8.45, 1.35, -1.9], [0, 0, 2.75]);
const clock3 = clockUnit(12.3, 3.25, -3.24);
puff(9.7, 1.3, -1.7, '#ffffff', 7, 0.8);
L.dust(50, [6.5, 0.3, -3], [13.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- AREA 4: pemulihan + kerja lagi (x=20) ----------
const rehabWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f6ecdd'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = PINK; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#ecd9bd'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(20, paint({map: rehabWall}));
windowSnow(16.85, 2.4, -3.24);
signBoard('KERJA LAGI', 'DI RS YANG SAMA', TEAL, 20.6, 3.38, -3.22, 3.1);
// palang rehabilitasi jalan
for (const sx of [-1, 1]) { cyl(0.04, 0.04, 0.95, M.chrome, [19.2 + sx * 1.5, 0.48, -1.15]);
  cyl(0.04, 0.04, 0.95, M.chrome, [19.2 + sx * 1.5, 0.48, -1.95]); }
for (const zz of [-1.15, -1.95]) cyl(0.035, 0.035, 3.1, M.chrome, [19.2, 0.97, zz], [0, 0, Math.PI / 2]);
box(3.3, 0.05, 1.15, paintOf('#f2d7e4'), [19.2, 0.025, -1.55], 0.02);
// meja dokter + monitor otak
box(1.9, 0.09, 0.85, M.wood, [22.6, 0.8, -2.2], 0.03);
for (const sx of [-1, 1]) box(0.09, 0.76, 0.7, M.woodDark, [22.6 + sx * 0.85, 0.4, -2.2], 0.02);
const monBrain = monitor(22.6, 1.55, -2.45, heartTex, 1.05);
box(0.5, 0.3, 0.35, paintOf(RED), [21.95, 1.0, -2.1], 0.03);
sph(0.16, paintOf(PINK), [23.25, 1.02, -2.15], [1, 0.85, 1]);
// ranjang pemulihan + bunga
box(2.3, 0.2, 1.0, M.white, [17.6, 0.68, -2.35], 0.05);
box(2.3, 0.13, 0.95, paintOf('#f2c9d8'), [17.6, 0.83, -2.35], 0.04);
box(0.72, 0.15, 0.68, M.cream, [16.8, 0.94, -2.35], 0.05);
cyl(0.14, 0.1, 0.34, paintOf(TEAL), [18.55, 1.02, -2.5]);
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
  sph(0.09, paintOf([PINK, GOLD, RED][i % 3]), [18.55 + Math.cos(a) * 0.16, 1.3 + (i % 2) * 0.1, -2.5 + Math.sin(a) * 0.16]); }
const clock4 = clockUnit(22.6, 3.2, -3.24);
const pine6 = pine(16.35, -2.7, 0.55);
cyl(1.4, 1.4, 0.03, paint({color: '#f2d7e4', roughness: 0.8}), [20.2, 0.015, -0.25], [0, 0, 0], 44);
L.dust(50, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#ffd9e8', 0.02, 0.35);

// ---------- karakter (beda total dari episode lama) ----------
const annaLooks = {seed: 311, hair: '#e8c96a', top: RED, topShade: '#a82a21', apron: null, hat: false,
                   face: 'happy', holding: 'none', buttons: false, zip: true, longHair: true};
const annaDocLooks = {seed: 311, hair: '#e8c96a', top: '#334155', topShade: '#22303f', apron: null, hat: false,
                      face: 'happy', holding: 'none', buttons: false, coat: true, longHair: true};
const friendMLooks = {seed: 313, hair: '#22262e', top: SKY, topShade: '#1d4f9e', apron: null, hat: false,
                      face: 'smirk', holding: 'none', buttons: false, zip: true, stubble: true};
const friendFLooks = {seed: 317, hair: '#5a3a24', top: GREEN, topShade: '#14663c', apron: null, hat: false,
                      face: 'happy', holding: 'none', buttons: false, zip: true, longHair: true};
const gilbertLooks = {seed: 319, hair: '#9aa3ad', top: '#334155', topShade: '#22303f', apron: null, hat: false,
                      face: 'smirk', holding: 'none', buttons: false, coat: true};
const nurseLooks = {seed: 323, hair: '#8a4b2a', top: TEAL, topShade: '#0a5a63', apron: '#f7f9fc', apronShade: '#d7e3ee', hat: false,
                    face: 'happy', holding: 'none', buttons: true, longHair: true};
const annaSlope = L.person(annaLooks, [-0.9, 0, -0.35], 1.68, 0.16);
const friendMSlope = L.person(friendMLooks, [-2.35, 0, -0.6], 1.8, 0.16);
const friendFSlope = L.person(friendFLooks, [2.75, 0, -0.55], 1.64, 0.16);
const annaIce = L.person(annaLooks, [-8.6, 0.52, -0.75], 1.68, 0.16);
const friendMIce = L.person(friendMLooks, [-9.85, 0, -0.45], 1.8, 0.16);
const friendFIce = L.person(friendFLooks, [-7.55, 0, -0.5], 1.64, 0.16);
const annaOr = L.person(annaLooks, [11.15, 0, -0.4], 1.68, 0.16);
const gilbertOr = L.person(gilbertLooks, [8.6, 0, -0.5], 1.78, 0.16);
const nurseOr = L.person(nurseLooks, [12.7, 0, -0.45], 1.66, 0.16);
const annaRehab = L.person(annaDocLooks, [19.2, 0, -1.55], 1.68, 0.16);
const gilbertRehab = L.person(gilbertLooks, [21.35, 0, -0.5], 1.78, 0.16);
const nurseRehab = L.person(nurseLooks, [17.55, 0, -0.5], 1.66, 0.16);
const allPeople = [annaSlope, friendMSlope, friendFSlope, annaIce, friendMIce, friendFIce,
                   annaOr, gilbertOr, nurseOr, annaRehab, gilbertRehab, nurseRehab];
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
      const cp = mix(camA, camB, e); cp[2] += 0.55;
      camera.position.set(...cp);
      camera.lookAt(...mix(lookA, lookB, e));
      for (const p of allPeople) L.face(p);
      if (actFn) actFn(t, k);
    }});
}
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i); shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
// 1 hook: Anna meluncur jalan di salju ke lubang es, salju turun frame 0
S(1, 0, 0.55, [-1.9, 1.65, 3.5], [-0.3, 1.55, 3.2], [-1.2, 1.2, -0.7], [0.2, 1.15, -0.8], {start: 1.28, creep: 0.12},
  (t, k) => { annaSlope.position.x = mix([-1.5], [0.05], smooth(k))[0];
    pose(annaSlope, t, {face: 'shock', walk: t * 8.5, lean: 5});
    pose(friendMSlope, t, {face: 'shock', phase: 2}); pose(friendFSlope, t, {face: 'shock', phase: 4}); });
S(1, 0.55, 1, [-0.3, 1.55, 3.2], [0.6, 1.5, 2.8], [0.2, 1.15, -0.8], [0.75, 1.1, -0.9], {start: 1.08, creep: 0.1, punches: [[lineAt(1).start + 3.2, 0.4, 0.4]]},
  (t) => { annaSlope.position.x = 0.05;
    pose(annaSlope, t, {face: 'shock', lean: 5, reach: [0.95, 0.7, -1.15]});
    pose(friendMSlope, t, {face: 'shock', phase: 2}); pose(friendFSlope, t, {face: 'shock', phase: 4}); });
// 2 delapan puluh menit: crane papan + lubang es
S(2, 0, 1, [-0.5, 1.35, 3.9], [0.4, 2.4, 4.0], [0.2, 1.25, -1.0], [0.4, 2.1, -1.8], {start: 1.06, creep: 0.08, punches: [[lineAt(2).start + 1.6, 0.4, 0.45]]},
  (t) => { pose(annaSlope, t, {face: 'tired', tilt: 4});
    pose(friendMSlope, t, {face: 'shock', phase: 2}); pose(friendFSlope, t, {face: 'shock', phase: 4}); });
// 3 perkenalan Anna
S(3, 0, 1, [1.9, 1.6, 3.2], [0.9, 1.5, 2.9], [1.2, 1.2, -0.8], [0.35, 1.15, -0.7], {start: 1.22, creep: 0.12},
  (t) => { annaSlope.position.x = 0.05;
    pose(annaSlope, t, {face: 'happy', wave: waveAt(t)});
    pose(friendMSlope, t, {face: 'smirk', phase: 2}); pose(friendFSlope, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4) * 0.6}); });
// 4 main ski Norwegia: bertiga jalan menyusuri lereng
S(4, 0, 1, [-2.7, 1.65, 3.7], [-0.7, 1.55, 3.4], [-1.9, 1.2, -0.8], [0.1, 1.15, -0.8], {start: 1.26, creep: 0.12},
  (t, k) => { annaSlope.position.x = mix([-2.1], [-0.35], smooth(k))[0];
    friendMSlope.position.x = mix([-3.3], [-1.75], smooth(k))[0];
    friendFSlope.position.x = mix([1.7], [2.55], smooth(k))[0];
    pose(annaSlope, t, {face: 'happy', walk: t * 8, lean: 4});
    pose(friendMSlope, t, {face: 'happy', phase: 2, walk: t * 7.5});
    pose(friendFSlope, t, {face: 'happy', phase: 4, walk: t * 7.5}); });
// 5 jatuh ke sungai beku
S(5, 0, 1, [-0.9, 1.6, 3.3], [0.5, 1.45, 2.8], [-0.3, 1.15, -0.8], [0.7, 1.05, -0.95], {start: 1.06, creep: 0.12, punches: [[lineAt(5).start + 2.2, 0.45, 0.45]]},
  (t, k) => { annaSlope.position.x = mix([-0.35], [0.35], smooth(k))[0];
    pose(annaSlope, t, {face: 'shock', lean: 9, reach: [0.95, 0.55, -1.15], reachL: [0.7, 0.8, -1.0]});
    pose(friendMSlope, t, {face: 'shock', phase: 2, reach: [-0.2, 1.3, -0.7]});
    pose(friendFSlope, t, {face: 'shock', phase: 4}); });
// 6 cuma kaki dan ski kelihatan: zoom lubang + ski merah
S(6, 0, 0.55, [-0.6, 1.5, 2.6], [0.55, 1.05, 0.7], [0.2, 1.0, -1.0], [0.9, 0.55, -1.15], {start: 0.88, creep: 0.05, punches: [[lineAt(6).start + 2.0, 0.65, 0.5]]},
  (t) => { pose(annaSlope, t, {face: 'shock', lean: 7}); pose(friendMSlope, t, {face: 'shock', phase: 2}); });
S(6, 0.55, 1, [0.55, 1.05, 0.7], [0.2, 1.6, 3.6], [0.9, 0.55, -1.15], [0.3, 1.2, -0.8], {start: 1.45, creep: -0.5},
  (t) => { pose(annaSlope, t, {face: 'tired', tilt: 5});
    pose(friendMSlope, t, {face: 'shock', phase: 2}); pose(friendFSlope, t, {face: 'shock', phase: 4}); });
// 7 kantong udara: gelembung naik dari lubang
S(7, 0, 1, [1.8, 1.6, 3.1], [1.1, 1.45, 2.7], [1.1, 1.1, -0.9], [0.8, 1.0, -0.95], {start: 1.08, creep: 0.1, punches: [[lineAt(7).start + 2.2, 0.4, 0.45]]},
  (t) => { pose(annaSlope, t, {face: 'tired', lean: 6, reach: [0.95, 0.9, -1.15]});
    pose(friendMSlope, t, {face: 'shock', phase: 2}); pose(friendFSlope, t, {face: 'shock', phase: 4}); });
// 8 empat puluh menit lalu berhenti
S(8, 0, 1, [-1.6, 1.6, 3.4], [-0.4, 1.5, 3.0], [-0.9, 1.15, -0.8], [0.2, 1.1, -0.85], {start: 1.24, creep: 0.12},
  (t) => { pose(annaSlope, t, {face: 'tired', lean: 8, tilt: 7});
    pose(friendMSlope, t, {face: 'shock', phase: 2, reach: [0.1, 1.2, -0.7]});
    pose(friendFSlope, t, {face: 'shock', phase: 4, wave: waveAt(t) * 0.5}); });
// 9 jantung berhenti: Anna di tandu, teman pompa
S(9, 0, 1, [-9.9, 1.6, 3.3], [-8.9, 1.5, 2.9], [-9.3, 1.15, -0.8], [-8.7, 1.1, -0.8], {start: 1.06, creep: 0.12, punches: [[lineAt(9).start + 1.7, 0.4, 0.45]]},
  (t) => { pose(annaIce, t, {face: 'tired', tilt: 8});
    pose(friendMIce, t, {face: 'shock', phase: 2, lean: 6, reach: [-8.7, 1.05, -0.75], bob: Math.sin(t * 9) * 16});
    pose(friendFIce, t, {face: 'shock', phase: 4}); });
// 10 ditarik keluar delapan puluh menit
S(10, 0, 1, [-11.9, 1.65, 3.6], [-9.7, 1.55, 3.3], [-11.2, 1.2, -0.9], [-9.3, 1.15, -0.85], {start: 1.26, creep: 0.12},
  (t, k) => { annaIce.position.x = mix([-10.35], [-8.6], smooth(k))[0];
    pose(annaIce, t, {face: 'tired', tilt: 8});
    pose(friendMIce, t, {face: 'smirk', phase: 2, walk: t * 7.5, reach: [-9.6, 1.0, -0.75]});
    pose(friendFIce, t, {face: 'smirk', phase: 4, walk: t * 7.5}); });
// 11 pompa jantung tunggu helikopter
S(11, 0, 1, [-8.1, 1.6, 3.1], [-8.7, 1.5, 2.7], [-8.5, 1.15, -0.8], [-8.65, 1.1, -0.8], {start: 1.08, creep: 0.12},
  (t) => { annaIce.position.x = -8.6;
    pose(annaIce, t, {face: 'tired', tilt: 8});
    pose(friendMIce, t, {face: 'shock', phase: 2, lean: 6, reach: [-8.7, 1.05, -0.75], bob: Math.sin(t * 9) * 16});
    pose(friendFIce, t, {face: 'shock', phase: 4, wave: waveAt(t)}); });
// 12 penerbangan helikopter: zoom heli
S(12, 0, 0.55, [-11.4, 2.2, 2.2], [-12.25, 2.55, 0.35], [-11.9, 2.1, -1.6], [-12.6, 2.55, -2.35], {start: 0.88, creep: 0.05, punches: [[lineAt(12).start + 2.2, 0.65, 0.5]]},
  (t) => { pose(friendFIce, t, {face: 'shock', phase: 4, wave: waveAt(t)}); });
S(12, 0.55, 1, [-12.25, 2.55, 0.35], [-9.4, 1.6, 3.6], [-12.6, 2.55, -2.35], [-9.2, 1.2, -0.85], {start: 1.45, creep: -0.5},
  (t) => { pose(annaIce, t, {face: 'tired', tilt: 8});
    pose(friendMIce, t, {face: 'smirk', phase: 2, reach: [-8.7, 1.05, -0.75], bob: Math.sin(t * 9) * 14});
    pose(friendFIce, t, {face: 'happy', phase: 4, wave: waveAt(t)}); });
// 13 suhu 13,7: zoom termometer RS
S(13, 0, 0.55, [12.9, 1.9, 2.4], [13.55, 1.95, 0.35], [13.4, 1.65, -1.6], [13.85, 1.95, -2.5], {start: 0.88, creep: 0.05, punches: [[lineAt(13).start + 2.4, 0.7, 0.5]]},
  (t) => { pose(annaOr, t, {face: 'tired', tilt: 6}); pose(nurseOr, t, {face: 'shock', phase: 4}); });
S(13, 0.55, 1, [13.55, 1.95, 0.35], [10.9, 1.6, 3.6], [13.85, 1.95, -2.5], [10.8, 1.2, -0.85], {start: 1.5, creep: -0.55},
  (t) => { pose(annaOr, t, {face: 'tired', tilt: 6});
    pose(gilbertOr, t, {face: 'shock', phase: 2}); pose(nurseOr, t, {face: 'shock', phase: 4}); });
// 14 normalnya 37: dokter tunjuk termometer
S(14, 0, 1, [11.9, 1.65, 3.2], [11.2, 1.55, 2.9], [11.5, 1.25, -0.95], [11.1, 1.2, -0.85], {start: 1.06, creep: 0.12, punches: [[lineAt(14).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(annaOr, t, {face: 'tired', tilt: 6});
    pose(gilbertOr, t, {face: 'smirk', phase: 2, reach: [13.5, 1.9, -2.3]});
    pose(nurseOr, t, {face: 'shock', phase: 4, reach: [13.6, 1.8, -2.3]}); });
// 15 belum mati sampai hangat: Gilbert bicara
S(15, 0, 1, [9.6, 1.65, 3.2], [9.0, 1.55, 2.8], [9.3, 1.2, -0.85], [8.85, 1.15, -0.8], {start: 1.07, creep: 0.12, punches: [[lineAt(15).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(gilbertOr, t, {face: 'smirk', phase: 2, wave: waveAt(t) * 0.55, lean: -3});
    pose(annaOr, t, {face: 'tired', tilt: 6}); pose(nurseOr, t, {face: 'happy', phase: 4}); });
// 16 mesin jantung-paru: zoom mesin + selang
S(16, 0, 0.55, [8.3, 1.6, 2.3], [7.75, 1.35, 0.25], [8.0, 1.2, -1.5], [7.55, 1.3, -2.3], {start: 0.88, creep: 0.05, punches: [[lineAt(16).start + 2.4, 0.65, 0.5]]},
  (t) => { pose(gilbertOr, t, {face: 'smirk', phase: 2, reachL: [7.6, 1.5, -2.2]}); });
S(16, 0.55, 1, [7.75, 1.35, 0.25], [10.2, 1.6, 3.6], [7.55, 1.3, -2.3], [10.2, 1.2, -0.85], {start: 1.45, creep: -0.5},
  (t) => { pose(gilbertOr, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.5});
    pose(annaOr, t, {face: 'tired', tilt: 4}); pose(nurseOr, t, {face: 'happy', phase: 4}); });
// 17 jantung berdetak lagi: zoom ECG berdetak
S(17, 0, 0.55, [11.3, 2.0, 2.3], [11.9, 2.15, 0.3], [11.8, 1.8, -1.6], [12.15, 2.15, -2.5], {start: 0.88, creep: 0.05, punches: [[lineAt(17).start + 2.2, 0.7, 0.5]]},
  (t) => { pose(annaOr, t, {face: 'happy'}); pose(nurseOr, t, {face: 'happy', phase: 4}); });
S(17, 0.55, 1, [11.9, 2.15, 0.3], [10.6, 1.6, 3.6], [12.15, 2.15, -2.5], [10.6, 1.2, -0.85], {start: 1.5, creep: -0.55},
  (t) => { pose(annaOr, t, {face: 'happy', wave: waveAt(t)});
    pose(gilbertOr, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(nurseOr, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
// 18 dingin melindungi otak: monitor otak area pemulihan
S(18, 0, 0.55, [21.8, 1.75, 2.2], [22.35, 1.6, 0.15], [22.2, 1.4, -1.5], [22.6, 1.55, -2.45], {start: 0.88, creep: 0.05, punches: [[lineAt(18).start + 2.4, 0.65, 0.5]]},
  (t) => { pose(gilbertRehab, t, {face: 'smirk', phase: 2, reach: [22.5, 1.6, -2.3]}); });
S(18, 0.55, 1, [22.35, 1.6, 0.15], [20.4, 1.6, 3.6], [22.6, 1.55, -2.45], [20.4, 1.2, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(annaRehab, t, {face: 'happy', wave: waveAt(t) * 0.6});
    pose(gilbertRehab, t, {face: 'happy', phase: 2}); pose(nurseRehab, t, {face: 'happy', phase: 4}); });
// 19 buka mata, lumpuh sementara: ranjang pemulihan
S(19, 0, 1, [18.3, 1.6, 3.2], [19.0, 1.5, 2.9], [18.4, 1.15, -0.95], [19.1, 1.15, -1.1], {start: 1.22, creep: 0.12},
  (t) => { annaRehab.position.x = 18.35;
    pose(annaRehab, t, {face: 'tired', tilt: 6, lean: 3});
    pose(nurseRehab, t, {face: 'happy', phase: 4, reach: [18.4, 1.2, -1.2]});
    pose(gilbertRehab, t, {face: 'smirk', phase: 2}); });
// 20 belajar jalan lagi: palang rehabilitasi
S(20, 0, 1, [17.9, 1.65, 3.6], [19.6, 1.55, 3.3], [18.6, 1.2, -1.1], [19.9, 1.15, -1.1], {start: 1.0, creep: 0.12, punches: [[lineAt(20).start + 2.4, 0.35, 0.4]]},
  (t, k) => { annaRehab.position.x = mix([18.05], [20.15], smooth(k))[0];
    pose(annaRehab, t, {face: 'happy', walk: t * 6.5, lean: 3, reach: [20.5, 1.0, -1.2], reachL: [19.9, 1.0, -1.9]});
    pose(nurseRehab, t, {face: 'happy', phase: 4, wave: waveAt(t) * 0.6});
    pose(gilbertRehab, t, {face: 'happy', phase: 2}); });
// 21 kerja di RS yang sama: Anna dokter di meja
S(21, 0, 1, [21.2, 1.6, 3.3], [20.5, 1.5, 2.9], [20.9, 1.2, -0.9], [20.4, 1.15, -0.85], {start: 1.06, creep: 0.12, punches: [[lineAt(21).start + 2.4, 0.4, 0.45]]},
  (t) => { annaRehab.position.x = 20.15;
    pose(annaRehab, t, {face: 'happy', wave: waveAt(t)});
    pose(gilbertRehab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6});
    pose(nurseRehab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8) * 0.6}); });
// 22 rekor suhu terendah selamat: zoom termometer + semua melambai
S(22, 0, 0.5, [12.9, 1.9, 2.4], [13.55, 1.95, 0.35], [13.4, 1.65, -1.6], [13.85, 1.95, -2.5], {start: 0.9, creep: 0.05, punches: [[lineAt(22).start + 1.8, 0.7, 0.5]]},
  (t) => { pose(annaOr, t, {face: 'happy'}); pose(nurseOr, t, {face: 'happy', phase: 4}); });
S(22, 0.5, 1, [13.55, 1.95, 0.35], [10.6, 2.3, 5.2], [13.85, 1.95, -2.5], [10.6, 1.4, -1.2], {start: 1.5, creep: -0.6},
  (t) => { pose(annaOr, t, {face: 'happy', wave: waveAt(t)});
    pose(gilbertOr, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)});
    pose(nurseOr, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });

function world(t) {
  for (const c of [clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  [pine1, pine2, pine3, pine4, pine5, pine6].forEach((p, i) => { p.rotation.z = Math.sin(t * 1.3 + i) * 0.015; });
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monEcg.group.scale.set(pulse, pulse, 1); monTemp.group.scale.set(pulse, pulse, 1); monBrain.group.scale.set(pulse, pulse, 1);
  heli.position.y = 2.55 + Math.sin(t * 2.4) * 0.09;
  heli.rotation.z = Math.sin(t * 1.8) * 0.04;
  rotor.rotation.y = t * 28;
  opLamp.rotation.y = Math.sin(t * 1.2) * 0.2;
  tubeR.scale.setScalar(1 + Math.sin(t * 5) * 0.02);
  tubeB.scale.setScalar(1 + Math.cos(t * 5) * 0.02);
  puffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
  flakes.forEach(o => { const u = o.userData;
    o.position.y = 4.2 - ((t * u.sp + u.ph) % 4.2);
    o.position.x += Math.sin(t * 1.5 + u.ph) * 0.0015; });
  // ECG: garis datar sampai baris 17, lalu berdetak
  const beat = t >= lineAt(17).start;
  if (monEcg.screen.material.map !== (beat ? ecgBeatTex : monEcg.screen.material.map) && beat) {
    monEcg.screen.material.map = ecgBeatTex; monEcg.screen.material.needsUpdate = true;
  }
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
