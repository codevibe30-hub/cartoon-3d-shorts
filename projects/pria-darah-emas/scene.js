// Kesehatan: Pria yang Darahnya Menyelamatkan 2,4 Juta Bayi (James Harrison)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#fdf0e2', fog: '#fdf0e2', fogDensity: 0.003, exposure: 1.16, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 401});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
const RED = '#c22f3d', DEEP = '#5e1220', GOLD = '#e8a83c', CREAM = '#fdf3e0',
      NAVY = '#1d2a52', TEAL = '#0e7c86', GREEN = '#1e9e5a', SKY = '#2b6fd6', PINK = '#e86a92', PLUM = '#7a2e5e';
const M = {
  gold: paint({color: GOLD, metalness: 0.4, roughness: 0.25}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#c7d3de', metalness: 0.65, roughness: 0.22}),
  dark: paint({color: '#26303a', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  navy: paint({color: NAVY}), red: paint({color: RED}), teal: paint({color: TEAL}),
  blood: paint({color: '#a31621', roughness: 0.15}),
  glass: new THREE.MeshStandardMaterial({color: '#f6d9a8', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.5}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});
scene.add(new THREE.HemisphereLight('#ffffff', '#e8c9a8', 1.25));
const sun = new THREE.DirectionalLight('#fff6e0', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#ffe8d8', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#f7e8d2' : '#eed9ba', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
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
const wallTex = (base, stripe) => tex(1024, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = stripe; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = shade(base, -0.08); g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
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
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.42, 0.42, 0.09, M.red, [0, 0, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(0.37, 0.37, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0.07], 0.01, [0, 0, -a])); }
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
const puffs = [];
function puff(x, y, z, color = '#ffd98a', n = 8, rise = 0.9) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.025 + (i % 3) * 0.013,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.userData = {x, y, z, ph: i / n, rise};
    puffs.push(o);
  }
}
function bloodBag(x, y, z, s = 1, goldGlow = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(box(0.42, 0.58, 0.16, goldGlow ? paint({color: '#d98a1f', emissive: '#8a4d00', emissiveIntensity: 0.55, roughness: 0.2}) : M.blood, [0, 0, 0], 0.09));
  g.add(box(0.3, 0.2, 0.03, M.cream, [0, 0.02, 0.09], 0.02));
  g.add(box(0.16, 0.05, 0.035, M.red, [0, 0.02, 0.1], 0.01));
  g.add(box(0.05, 0.16, 0.035, M.red, [0, 0.02, 0.1], 0.01));
  g.add(cyl(0.035, 0.035, 0.16, M.chrome, [0, 0.36, 0]));
  g.add(cyl(0.016, 0.016, 0.5, paintOf('#f2c9d8'), [0.08, -0.52, 0], [0, 0, 0.12]));
  return g;
}
function donorChair(x, z, color) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(0.95, 0.18, 1.5, paintOf(color), [0, 0.55, 0], 0.06));
  g.add(box(0.95, 1.15, 0.18, paintOf(color), [0, 1.1, -0.72], 0.06, [-0.18, 0, 0]));
  g.add(box(0.95, 0.14, 0.7, paintOf(color), [0, 0.32, 0.95], 0.05, [0.25, 0, 0]));
  for (const sx of [-1, 1]) g.add(box(0.14, 0.1, 0.85, M.woodDark, [sx * 0.56, 0.88, 0.05], 0.03));
  g.add(cyl(0.14, 0.2, 0.45, M.chrome, [0, 0.22, 0]));
  g.add(cyl(0.5, 0.58, 0.09, M.navy, [0, 0.05, 0]));
  return g;
}
function crib(x, z, blanket) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(1.25, 0.14, 0.75, M.white, [0, 0.62, 0], 0.04));
  g.add(box(1.1, 0.16, 0.62, paintOf(blanket), [0.05, 0.74, 0], 0.05));
  for (let i = 0; i < 7; i++) g.add(cyl(0.022, 0.022, 0.55, M.chrome, [-0.55 + i * 0.185, 0.95, 0.36]));
  g.add(cyl(0.03, 0.03, 1.25, M.chrome, [0, 1.24, 0.36], [0, 0, Math.PI / 2]));
  for (const sx of [-1, 1]) { g.add(box(0.08, 0.75, 0.75, M.white, [sx * 0.62, 0.95, 0], 0.03));
    g.add(cyl(0.09, 0.09, 0.05, M.dark, [sx * 0.5, 0.09, 0.28], [Math.PI / 2, 0, 0])); }
  const baby = new THREE.Group(); baby.position.set(-0.32, 0.86, 0); g.add(baby);
  baby.add(sph(0.17, paintOf('#f6c39a'), [0, 0, 0]));
  baby.add(sph(0.045, paintOf('#26303a'), [-0.06, 0.03, 0.15]));
  baby.add(sph(0.045, paintOf('#26303a'), [0.06, 0.03, 0.15]));
  baby.add(sph(0.05, paintOf(PINK), [0, -0.07, 0.15], [1.3, 0.6, 0.5]));
  return {group: g, baby};
}
function vial(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(cyl(0.3, 0.34, 0.95, M.glass, [0, 0, 0], [0, 0, 0], 36));
  g.add(cyl(0.25, 0.28, 0.62, paint({color: '#e8a83c', emissive: '#7a4400', emissiveIntensity: 0.5, roughness: 0.2}), [0, -0.12, 0], [0, 0, 0], 36));
  g.add(cyl(0.2, 0.2, 0.16, M.red, [0, 0.56, 0], [0, 0, 0], 36));
  g.add(box(0.4, 0.26, 0.03, M.cream, [0, -0.05, 0.33], 0.02));
  return g;
}

// ---------- tekstur episode ----------
const counterTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#2b0d14'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 56px "DejaVu Sans",sans-serif';
  g.fillText('TOTAL DONASI', w / 2, 80);
  g.fillStyle = '#ffffff'; g.font = '900 190px "DejaVu Sans",sans-serif'; g.fillText('1.173', w / 2, 290);
  g.fillStyle = '#ff8a94'; g.font = '900 58px "DejaVu Sans",sans-serif'; g.fillText('KALI DONOR', w / 2, 420);
});
const rhTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#10283e'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#bfe0ff'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('DARAH TIDAK COCOK', w / 2, 70);
  g.fillStyle = PINK; g.beginPath(); g.arc(200, 250, 105, 0, 7); g.fill();
  g.fillStyle = SKY; g.beginPath(); g.arc(568, 250, 105, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 84px "DejaVu Sans",sans-serif';
  g.fillText('Rh-', 200, 282); g.fillText('Rh+', 568, 282);
  g.strokeStyle = GOLD; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(330, 250); g.lineTo(430, 250); g.stroke();
  g.beginPath(); g.moveTo(405, 218); g.lineTo(445, 250); g.lineTo(405, 282); g.stroke();
  g.fillStyle = GOLD; g.font = '900 60px "DejaVu Sans",sans-serif'; g.fillText('ANTI-D MELINDUNGI', w / 2, 455);
});
const doseTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#123524'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#a8e6c3'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('DOSIS ANTI-D', w / 2, 80);
  g.fillStyle = '#ffffff'; g.font = '900 170px "DejaVu Sans",sans-serif'; g.fillText('3 JUTA+', w / 2, 285);
  g.fillStyle = GOLD; g.font = '900 56px "DejaVu Sans",sans-serif'; g.fillText('SEJAK 1967', w / 2, 425);
});

// ---------- AREA 1: pusat donor Sydney (x=0) ----------
room(0, paint({map: wallTex('#fbeedd', RED)}));
signBoard('2,4 JUTA BAYI', 'LENGAN EMAS', RED, 0.3, 3.38, -3.22, 3.1);
donorChair(-1.15, -1.25, TEAL); donorChair(1.55, -1.35, PLUM);
// mesin plasma
box(0.95, 1.35, 0.75, paintOf('#d5e4f5'), [0.25, 0.72, -2.15], 0.05);
cyl(0.34, 0.34, 0.12, M.dark, [0.25, 1.55, -2.0], [Math.PI / 2, 0, 0], 36);
cyl(0.26, 0.26, 0.13, paintOf(GOLD), [0.25, 1.55, -1.99], [Math.PI / 2, 0, 0], 36);
for (let i = 0; i < 4; i++) sph(0.06, new THREE.MeshBasicMaterial({color: i % 2 ? '#51ff9a' : GOLD, toneMapped: false}), [-0.05 + i * 0.2, 0.85, -1.75]);
const bagGold = bloodBag(2.75, 1.85, -2.2, 1.25, true);
bloodBag(-2.85, 1.8, -2.25, 1.05); bloodBag(-3.45, 1.75, -2.3, 0.95);
cyl(0.035, 0.035, 2.3, M.chrome, [2.75, 1.15, -2.2]); cyl(0.035, 0.035, 2.3, M.chrome, [-3.15, 1.15, -2.28]);
const monCount = monitor(3.35, 2.35, -2.55, counterTex, 1.35);
cyl(0.05, 0.05, 1.7, M.chrome, [3.35, 0.85, -2.55]);
const clock1 = clockUnit(-3.35, 3.2, -3.24);
puff(2.75, 1.4, -2.1, '#ffd98a', 9, 1.0);
L.dust(45, [-3.5, 0.3, -3], [3.5, 3.4, 1.2], '#ffd98a', 0.02, 0.35);

// ---------- AREA 2: RS remaja operasi (x=-10) ----------
room(-10, paint({map: wallTex('#e2eef2', TEAL)}));
signBoard('UMUR 14 TAHUN', 'OPERASI DADA', NAVY, -9.7, 3.38, -3.22, 3.1);
box(2.6, 0.2, 1.05, M.white, [-10.3, 0.78, -1.7], 0.05);
box(2.6, 0.13, 1.0, paintOf('#9fd8d2'), [-10.3, 0.94, -1.7], 0.04);
box(0.8, 0.15, 0.72, M.cream, [-11.25, 1.05, -1.7], 0.05);
cyl(0.16, 0.22, 0.68, M.chrome, [-10.3, 0.36, -1.7]);
cyl(0.04, 0.04, 1.1, M.chrome, [-10.3, 3.85, -1.7]);
cyl(0.55, 0.68, 0.22, M.white, [-10.3, 3.25, -1.7], [0, 0, 0], 36);
cyl(0.45, 0.45, 0.06, M.lampGlow, [-10.3, 3.13, -1.7], [0, 0, 0], 36);
// rak 13 kantong darah
box(2.2, 0.09, 0.5, M.wood, [-7.6, 2.15, -2.6], 0.03);
box(2.2, 0.09, 0.5, M.wood, [-7.6, 1.35, -2.6], 0.03);
for (let i = 0; i < 7; i++) bloodBag(-8.5 + i * 0.3, 2.52, -2.6, 0.62);
for (let i = 0; i < 6; i++) bloodBag(-8.35 + i * 0.3, 1.72, -2.6, 0.62);
const clock2 = clockUnit(-12.9, 3.2, -3.24);
puff(-10.3, 1.3, -1.7, '#bfeaff', 7, 0.8);
L.dust(45, [-13.5, 0.3, -3], [-6.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- AREA 3: lab anti-D (x=10) ----------
room(10, paint({map: wallTex('#e8e2f4', PLUM)}));
signBoard('ANTI-D', 'ANTIBODI LANGKA', PLUM, 10.3, 3.38, -3.22, 3.1);
box(3.4, 0.1, 1.0, M.wood, [10, 0.85, -2.0], 0.03);
for (const sx of [-1, 1]) box(0.1, 0.82, 0.85, M.woodDark, [10 + sx * 1.55, 0.42, -2.0], 0.02);
const vialBig = vial(9.1, 1.55, -2.05, 1.35);
vial(10.15, 1.3, -2.1, 0.85); vial(10.85, 1.3, -2.1, 0.85); vial(11.55, 1.3, -2.1, 0.85);
// mikroskop
box(0.55, 0.09, 0.4, M.dark, [8.05, 0.95, -1.95], 0.03);
cyl(0.07, 0.09, 0.75, M.chrome, [8.05, 1.35, -1.95], [0, 0, 0.35]);
cyl(0.16, 0.2, 0.1, M.dark, [7.9, 1.68, -1.95], [0, 0, 0.35]);
const monRh = monitor(12.6, 2.2, -2.55, rhTex, 1.5);
cyl(0.05, 0.05, 1.55, M.chrome, [12.6, 0.78, -2.55]);
const monDose = monitor(7.45, 2.35, -2.55, doseTex, 1.3);
cyl(0.05, 0.05, 1.7, M.chrome, [7.45, 0.85, -2.55]);
puff(9.1, 2.2, -2.0, '#ffd98a', 9, 0.9);
L.dust(45, [6.5, 0.3, -3], [13.5, 3.4, 1.2], '#e6ccff', 0.02, 0.35);

// ---------- AREA 4: ruang bayi (x=20) ----------
room(20, paint({map: wallTex('#fde8ef', PINK)}));
signBoard('BAYI SELAMAT', 'TERIMA KASIH JAMES', TEAL, 20.3, 3.38, -3.22, 3.2);
const crib1 = crib(18.35, -1.55, PINK), crib2 = crib(20.15, -1.85, SKY), crib3 = crib(21.95, -1.55, GOLD);
// balon
const balloons = [];
for (const [bx, bc] of [[17.1, RED], [23.1, GOLD], [22.55, PINK]]) {
  const b = sph(0.34, paintOf(bc), [bx, 2.75, -2.5], [1, 1.18, 1]);
  cyl(0.012, 0.012, 1.1, M.dark, [bx, 2.0, -2.5]);
  balloons.push(b);
}
const clock4 = clockUnit(23.2, 3.2, -3.24);
puff(20.15, 1.5, -1.7, '#ffc9da', 8, 0.9);
L.dust(45, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#ffd9e8', 0.02, 0.35);

// ---------- karakter (beda total) ----------
const jamesLooks = {seed: 411, hair: '#4a3220', top: '#d98a1f', topShade: '#a8660f', apron: null, hat: false,
                    face: 'happy', holding: 'none', buttons: true};
const jamesOldLooks = {seed: 411, hair: '#c9ccd2', top: '#7a2436', topShade: '#571826', apron: null, hat: false,
                       face: 'happy', holding: 'none', buttons: true, stubble: true};
const nurseLooks = {seed: 413, hair: '#1d1d24', top: TEAL, topShade: '#0a5a63', apron: '#f7f9fc', apronShade: '#d7e3ee', hat: false,
                    face: 'happy', holding: 'none', buttons: true, longHair: true};
const doctorLooks = {seed: 417, hair: '#6b6f78', top: '#334155', topShade: '#22303f', apron: null, hat: false,
                     face: 'smirk', holding: 'none', buttons: false, coat: true};
const motherLooks = {seed: 419, hair: '#8a4b2a', top: PINK, topShade: '#b84a6e', apron: null, hat: false,
                     face: 'happy', holding: 'none', buttons: false, longHair: true};
const jamesDonor = L.person(jamesLooks, [-1.15, 0.18, -0.95], 1.78, 0.16);
const nurseDonor = L.person(nurseLooks, [1.15, 0, -0.45], 1.66, 0.16);
const jamesOld = L.person(jamesOldLooks, [-2.2, 0, -0.45], 1.72, 0.16);
const jamesTeen = L.person(jamesLooks, [-8.55, 0, -0.45], 1.6, 0.16);
const doctorOr = L.person(doctorLooks, [-11.9, 0, -0.5], 1.78, 0.16);
const nurseOr = L.person(nurseLooks, [-10.15, 0, -0.4], 1.66, 0.16);
const jamesLab = L.person(jamesLooks, [10.6, 0, -0.45], 1.78, 0.16);
const doctorLab = L.person(doctorLooks, [8.7, 0, -0.5], 1.78, 0.16);
const nurseLab = L.person(nurseLooks, [12.35, 0, -0.45], 1.66, 0.16);
const jamesBaby = L.person(jamesOldLooks, [19.15, 0, -0.4], 1.72, 0.16);
const motherBaby = L.person(motherLooks, [21.15, 0, -0.45], 1.66, 0.16);
const nurseBaby = L.person(nurseLooks, [17.6, 0, -0.5], 1.66, 0.16);
const allPeople = [jamesDonor, nurseDonor, jamesOld, jamesTeen, doctorOr, nurseOr,
                   jamesLab, doctorLab, nurseLab, jamesBaby, motherBaby, nurseBaby];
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
// 1 hook: James donor, kantong emas berdenyut, papan 2,4 juta
S(1, 0, 1, [-0.4, 1.6, 3.3], [0.5, 1.55, 2.9], [-0.3, 1.25, -0.9], [0.6, 1.3, -1.0], {start: 1.22, creep: 0.12, punches: [[lineAt(1).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(jamesDonor, t, {face: 'happy', wave: waveAt(t)}); pose(nurseDonor, t, {face: 'happy', phase: 3}); pose(jamesOld, t, {face: 'happy', phase: 5}); });
// 2 1.173 kali: zoom papan penghitung
S(2, 0, 0.55, [2.6, 2.1, 2.2], [3.1, 2.35, 0.2], [3.0, 1.9, -1.5], [3.35, 2.35, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(2).start + 2.0, 0.65, 0.5]]},
  (t) => { pose(nurseDonor, t, {face: 'happy', phase: 3, reach: [3.2, 2.2, -2.3]}); });
S(2, 0.55, 1, [3.1, 2.35, 0.2], [0.6, 1.6, 3.5], [3.35, 2.35, -2.55], [0.4, 1.25, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(jamesDonor, t, {face: 'happy'}); pose(nurseDonor, t, {face: 'happy', phase: 3, wave: waveAt(t) * 0.6}); });
// 3 perkenalan James
S(3, 0, 1, [-2.9, 1.6, 3.2], [-1.9, 1.5, 2.8], [-2.4, 1.2, -0.8], [-1.5, 1.2, -0.85], {start: 1.24, creep: 0.12},
  (t, k) => { jamesOld.position.x = mix([-2.7], [-1.95], smooth(k))[0];
    pose(jamesOld, t, {face: 'happy', walk: t * 7.5}); pose(jamesDonor, t, {face: 'happy', wave: waveAt(t)}); });
// 4 umur 14 operasi
S(4, 0, 1, [-11.6, 1.6, 3.3], [-10.6, 1.55, 2.9], [-11.2, 1.2, -0.9], [-10.4, 1.2, -0.95], {start: 1.2, creep: 0.12},
  (t) => { pose(jamesTeen, t, {face: 'tired', tilt: 6}); pose(doctorOr, t, {face: 'smirk', phase: 2}); pose(nurseOr, t, {face: 'happy', phase: 4}); });
// 5 13 kantong: zoom rak kantong
S(5, 0, 0.55, [-8.6, 1.9, 2.0], [-7.85, 2.0, 0.1], [-8.1, 1.7, -1.6], [-7.6, 2.0, -2.6], {start: 0.9, creep: 0.05, punches: [[lineAt(5).start + 2.0, 0.65, 0.5]]},
  (t) => { pose(nurseOr, t, {face: 'happy', phase: 4, reach: [-7.8, 1.9, -2.3]}); });
S(5, 0.55, 1, [-7.85, 2.0, 0.1], [-10.0, 1.6, 3.5], [-7.6, 2.0, -2.6], [-9.9, 1.25, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(jamesTeen, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(doctorOr, t, {face: 'happy', phase: 2}); });
// 6 janji donor umur 18
S(6, 0, 1, [-9.4, 1.6, 3.2], [-8.6, 1.5, 2.8], [-9.0, 1.2, -0.85], [-8.55, 1.2, -0.8], {start: 1.08, creep: 0.12, punches: [[lineAt(6).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(jamesTeen, t, {face: 'happy', wave: waveAt(t)}); pose(nurseOr, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4) * 0.6}); pose(doctorOr, t, {face: 'smirk', phase: 2}); });
// 7 1954 mulai donor: James jalan ke kursi donor
S(7, 0, 1, [-2.6, 1.65, 3.6], [-0.9, 1.55, 3.2], [-2.0, 1.2, -0.8], [-0.6, 1.2, -0.9], {start: 1.24, creep: 0.12},
  (t, k) => { jamesOld.position.x = mix([-2.9], [-2.2], smooth(k))[0];
    pose(jamesDonor, t, {face: 'happy', reach: [0.25, 1.4, -2.0]}); pose(nurseDonor, t, {face: 'happy', phase: 3, walk: t * 7}); nurseDonor.position.x = mix([2.2], [1.15], smooth(k))[0]; });
// 8 antibodi anti-D: zoom vial besar
S(8, 0, 0.55, [8.5, 1.75, 2.1], [8.95, 1.6, 0.15], [8.9, 1.45, -1.5], [9.1, 1.55, -2.05], {start: 0.9, creep: 0.05, punches: [[lineAt(8).start + 1.8, 0.7, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'smirk', phase: 2, reach: [9.1, 1.7, -1.9]}); });
S(8, 0.55, 1, [8.95, 1.6, 0.15], [10.4, 1.6, 3.5], [9.1, 1.55, -2.05], [10.4, 1.25, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(jamesLab, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(doctorLab, t, {face: 'happy', phase: 2}); pose(nurseLab, t, {face: 'happy', phase: 4}); });
// 9 melindungi bayi rhesus
S(9, 0, 1, [11.5, 1.65, 3.3], [10.7, 1.55, 2.9], [11.2, 1.25, -0.9], [10.6, 1.2, -0.85], {start: 1.08, creep: 0.12, punches: [[lineAt(9).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(jamesLab, t, {face: 'happy', reach: [9.1, 1.7, -1.9]}); pose(nurseLab, t, {face: 'happy', phase: 4}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 10 darah tidak cocok: zoom monitor Rh
S(10, 0, 0.55, [11.8, 2.0, 2.2], [12.35, 2.2, 0.2], [12.2, 1.85, -1.5], [12.6, 2.2, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(10).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(nurseLab, t, {face: 'shock', phase: 4, reach: [12.4, 2.1, -2.3]}); });
S(10, 0.55, 1, [12.35, 2.2, 0.2], [10.5, 1.6, 3.5], [12.6, 2.2, -2.55], [10.5, 1.25, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(jamesLab, t, {face: 'smirk'}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 11 tubuh ibu menyerang bayi: ruang bayi, ibu cemas
S(11, 0, 1, [20.9, 1.6, 3.3], [20.2, 1.5, 2.9], [20.6, 1.2, -0.95], [20.1, 1.2, -1.0], {start: 1.2, creep: 0.12},
  (t) => { pose(motherBaby, t, {face: 'shock', tilt: 5, reach: [20.15, 1.0, -1.6]}); pose(nurseBaby, t, {face: 'happy', phase: 4}); pose(jamesBaby, t, {face: 'smirk', phase: 2}); });
// 12 suntikan anti-D menghentikan: vial + ibu lega
S(12, 0, 1, [19.0, 1.6, 3.3], [19.8, 1.5, 2.9], [19.3, 1.2, -0.9], [20.0, 1.2, -0.95], {start: 1.08, creep: 0.12, punches: [[lineAt(12).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(jamesBaby, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(motherBaby, t, {face: 'happy', wave: waveAt(t + 0.4) * 0.7}); pose(nurseBaby, t, {face: 'happy', phase: 4}); });
// 13 sejak 1967 seluruh Australia: zoom dosis
S(13, 0, 0.55, [8.2, 2.15, 2.1], [7.65, 2.35, 0.15], [7.8, 2.0, -1.5], [7.45, 2.35, -2.55], {start: 0.9, creep: 0.05, punches: [[lineAt(13).start + 2.2, 0.65, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'happy', phase: 2, reachL: [7.6, 2.2, -2.3]}); });
S(13, 0.55, 1, [7.65, 2.35, 0.15], [10.3, 1.6, 3.5], [7.45, 2.35, -2.55], [10.3, 1.25, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(jamesLab, t, {face: 'happy', wave: waveAt(t)}); pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4) * 0.6}); });
// 14 tiga juta dosis: deretan vial
S(14, 0, 1, [9.2, 1.65, 3.3], [10.4, 1.55, 2.9], [9.7, 1.3, -1.1], [10.7, 1.25, -1.0], {start: 1.1, creep: 0.14},
  (t, k) => { jamesLab.position.x = mix([9.6], [10.9], smooth(k))[0];
    pose(jamesLab, t, {face: 'happy', walk: t * 7.5, reach: [11.55, 1.5, -2.0]}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 15 setiap ampul dari darahnya
S(15, 0, 1, [11.9, 1.6, 3.2], [11.1, 1.5, 2.8], [11.5, 1.25, -0.95], [10.9, 1.2, -0.9], {start: 1.08, creep: 0.12, punches: [[lineAt(15).start + 1.8, 0.4, 0.45]]},
  (t) => { jamesLab.position.x = 10.6; pose(jamesLab, t, {face: 'happy', wave: waveAt(t)}); pose(nurseLab, t, {face: 'happy', phase: 4, reach: [11.55, 1.5, -2.0]}); });
// 16 anaknya sendiri menerima: ibu + James tua
S(16, 0, 1, [18.6, 1.6, 3.4], [19.9, 1.5, 3.0], [19.0, 1.2, -0.9], [20.1, 1.2, -0.95], {start: 1.22, creep: 0.12},
  (t) => { pose(jamesBaby, t, {face: 'happy', reach: [20.15, 1.0, -1.6]}); pose(motherBaby, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(nurseBaby, t, {face: 'happy', phase: 4}); });
// 17 donor sampai 81: James tua jalan masuk pusat donor
S(17, 0, 1, [-3.1, 1.65, 3.6], [-1.4, 1.55, 3.2], [-2.5, 1.2, -0.8], [-1.1, 1.2, -0.9], {start: 1.24, creep: 0.12},
  (t, k) => { jamesOld.position.x = mix([-3.2], [-2.0], smooth(k))[0];
    pose(jamesOld, t, {face: 'happy', walk: t * 6.5}); pose(nurseDonor, t, {face: 'happy', phase: 3, wave: waveAt(t)}); });
// 18 donasi terakhir 2018 lengan kanan
S(18, 0, 1, [-0.2, 1.6, 3.3], [0.7, 1.55, 2.9], [0.0, 1.25, -0.95], [0.8, 1.3, -1.0], {start: 1.1, creep: 0.12, punches: [[lineAt(18).start + 2.2, 0.4, 0.45]]},
  (t) => { pose(jamesDonor, t, {face: 'happy', reach: [2.75, 1.85, -2.1]}); pose(nurseDonor, t, {face: 'happy', phase: 3}); pose(jamesOld, t, {face: 'happy', phase: 5, wave: waveAt(t) * 0.6}); });
// 19 hanya 10 kali lengan kiri
S(19, 0, 1, [-2.4, 1.6, 3.2], [-1.7, 1.5, 2.8], [-2.1, 1.2, -0.85], [-1.6, 1.2, -0.85], {start: 1.08, creep: 0.12},
  (t) => { pose(jamesOld, t, {face: 'happy', wave: waveAt(t)}); pose(jamesDonor, t, {face: 'happy'}); });
// 20 Australia mandiri pertama: lab semua melambai
S(20, 0, 1, [9.0, 1.65, 3.5], [10.5, 1.55, 3.1], [9.6, 1.25, -0.95], [10.7, 1.25, -0.95], {start: 1.2, creep: 0.12},
  (t) => { pose(jamesLab, t, {face: 'happy', wave: waveAt(t)}); pose(doctorLab, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); pose(nurseLab, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); });
// 21 meninggal 2025 umur 88: ruang bayi tenang
S(21, 0, 1, [19.2, 1.6, 3.3], [20.0, 1.5, 2.9], [19.5, 1.2, -0.9], [20.1, 1.2, -0.95], {start: 1.1, creep: 0.1},
  (t) => { pose(jamesBaby, t, {face: 'tired', tilt: 4}); pose(motherBaby, t, {face: 'happy', phase: 3}); pose(nurseBaby, t, {face: 'happy', phase: 4}); });
// 22 jutaan bayi warisan lengannya: crane papan bayi selamat
S(22, 0, 1, [19.3, 1.35, 3.9], [20.3, 2.35, 4.0], [19.7, 1.25, -1.0], [20.3, 2.05, -1.8], {start: 1.06, creep: 0.08, punches: [[lineAt(22).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(jamesBaby, t, {face: 'happy', wave: waveAt(t)}); pose(motherBaby, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.4)}); });
// 23 cuma 200 donor: pusat donor sepi
S(23, 0, 1, [1.9, 1.65, 3.5], [0.9, 1.55, 3.1], [1.4, 1.25, -0.95], [0.7, 1.25, -0.95], {start: 1.2, creep: 0.12},
  (t, k) => { nurseDonor.position.x = mix([2.4], [1.3], smooth(k))[0];
    pose(nurseDonor, t, {face: 'smirk', phase: 3, walk: t * 7}); pose(jamesOld, t, {face: 'happy', phase: 5}); });
// 24 DNA disimpan peneliti: zoom vial + mikroskop
S(24, 0, 0.55, [8.6, 1.8, 2.1], [9.0, 1.65, 0.15], [8.95, 1.5, -1.5], [9.1, 1.6, -2.05], {start: 0.9, creep: 0.05, punches: [[lineAt(24).start + 2.0, 0.65, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'smirk', phase: 2, reach: [9.1, 1.8, -1.9]}); });
S(24, 0.55, 1, [9.0, 1.65, 0.15], [10.4, 1.6, 3.5], [9.1, 1.6, -2.05], [10.4, 1.25, -0.9], {start: 1.45, creep: -0.5},
  (t) => { pose(jamesLab, t, {face: 'happy'}); pose(nurseLab, t, {face: 'happy', phase: 4}); });
// 25 satu lengan 2,4 juta nyawa: zoom kantong emas lalu lebar semua melambai
S(25, 0, 0.5, [2.2, 1.95, 2.0], [2.6, 1.9, 0.1], [2.55, 1.7, -1.5], [2.75, 1.85, -2.2], {start: 0.9, creep: 0.05, punches: [[lineAt(25).start + 1.6, 0.7, 0.5]]},
  (t) => { pose(jamesDonor, t, {face: 'happy'}); });
S(25, 0.5, 1, [2.6, 1.9, 0.1], [0.3, 2.2, 5.0], [2.75, 1.85, -2.2], [0.3, 1.4, -1.2], {start: 1.5, creep: -0.6},
  (t) => { pose(jamesDonor, t, {face: 'happy', wave: waveAt(t)}); pose(nurseDonor, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.4)}); pose(jamesOld, t, {face: 'happy', phase: 5, wave: waveAt(t + 0.8)}); });

function world(t) {
  for (const c of [clock1, clock2, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monCount.group.scale.set(pulse, pulse, 1); monRh.group.scale.set(pulse, pulse, 1); monDose.group.scale.set(pulse, pulse, 1);
  const bp = 1.25 * (1 + Math.sin(t * 3.6) * 0.045);
  bagGold.scale.set(bp, bp, bp);
  bagGold.rotation.z = Math.sin(t * 1.8) * 0.05;
  vialBig.rotation.y = Math.sin(t * 1.4) * 0.25;
  balloons.forEach((b, i) => { b.position.y = 2.75 + Math.sin(t * 1.9 + i * 1.7) * 0.09; b.rotation.z = Math.sin(t * 1.5 + i) * 0.08; });
  [crib1, crib2, crib3].forEach((c, i) => { c.baby.position.y = 0.86 + Math.sin(t * 2.8 + i * 2.1) * 0.035; c.baby.rotation.z = Math.sin(t * 2.2 + i) * 0.09; });
  puffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
