// Kesehatan: Pria yang Kepalanya Tertembus Besi dan Tetap Hidup (Phineas Gage)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#f3ead8', fog: '#f3ead8', fogDensity: 0.003, exposure: 1.16, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 607});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
const NAVY = '#2e3d5c', BROWN = '#8a5a2b', RUST = '#b5522e', GOLD = '#e8a83c', CREAM = '#fdf3e0',
      RED = '#c93a3a', GREEN = '#3d7a44', PINK = '#e86a92', TEAL = '#0e7c86', GREY = '#7d8590';
const M = {
  gold: paint({color: GOLD, metalness: 0.4, roughness: 0.25}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#9aa5b1', metalness: 0.7, roughness: 0.28}),
  iron: paint({color: '#5b6068', metalness: 0.65, roughness: 0.35}),
  dark: paint({color: '#2c2620', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  stone: paint({color: '#8d9299', roughness: 0.6}), stoneDark: paint({color: '#646a72', roughness: 0.65}),
  navy: paint({color: NAVY}), red: paint({color: RED}), teal: paint({color: TEAL}),
  glass: new THREE.MeshStandardMaterial({color: '#d8eef2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.32}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});
scene.add(new THREE.HemisphereLight('#ffffff', '#e8dcc4', 1.25));
const sun = new THREE.DirectionalLight('#fff2d8', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#ffeedd', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#e9dcc2' : '#dcc9a4', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
  }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 3); line(g, 0, i * t, w, i * t, 3); }
}, [5, 5]);
function room(cx, wallMat) {
  add(new THREE.PlaneGeometry(11, 12), paint({map: floorTex, roughness: 0.25}), [cx, 0, 0.6], [-Math.PI / 2, 0, 0], false);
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
const signTex = (word, sub, bg, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  g.fillStyle = GOLD; g.fillRect(0, h - 26, w, 26);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = `900 ${word.length > 14 ? 64 : word.length > 11 ? 78 : word.length > 9 ? 92 : 132}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 56px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 10); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
function signBoard(word, sub, bg, x, y, z, wdt = 2.45) {
  const t = signTex(word, sub, bg);
  box(wdt, 0.78, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}), [x, y, z], 0.04);
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.4, 0.4, 0.09, paintOf(BROWN), [0, 0, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(0.35, 0.35, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.07], 0.01, [0, 0, -a])); }
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  min.add(box(0.04, 0.28, 0.025, paintOf(BROWN), [0, 0.1, 0], 0.01));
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
function puff(x, y, z, color = '#ffe2a8', n = 8, rise = 0.9) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.025 + (i % 3) * 0.013,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.userData = {x, y, z, ph: i / n, rise};
    puffs.push(o);
  }
}
// ---------- prop episode ----------
function rails(cx, cz) {
  const g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  for (let i = 0; i < 9; i++) g.add(box(0.34, 0.09, 1.5, M.woodDark, [-2.4 + i * 0.6, 0.05, 0], 0.02));
  for (const sz of [-0.42, 0.42]) g.add(box(5.4, 0.11, 0.13, M.iron, [0, 0.15, sz], 0.02));
  return g;
}
function rock(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const r = add(new THREE.DodecahedronGeometry(0.85, 0), M.stone, [0, 0.62, 0]); r.scale.set(1.25, 0.85, 0.95); g.add(r);
  const r2 = add(new THREE.DodecahedronGeometry(0.45, 0), M.stoneDark, [0.75, 0.3, 0.35]); g.add(r2);
  const r3 = add(new THREE.DodecahedronGeometry(0.32, 0), M.stone, [-0.8, 0.22, 0.3]); g.add(r3);
  g.add(cyl(0.13, 0.13, 0.1, M.dark, [0.1, 1.28, 0.1], [0, 0, 0], 24));
  return g;
}
function ironRod(x, y, z, len = 2.2, tiltZ = 0.5) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = tiltZ; scene.add(g);
  g.add(cyl(0.035, 0.075, len, M.iron, [0, 0, 0], [0, 0, 0], 24));
  g.add(sph(0.085, M.chrome, [0, len / 2, 0]));
  const tip = add(new THREE.ConeGeometry(0.04, 0.22, 20), M.chrome, [0, -len / 2 - 0.1, 0], [Math.PI, 0, 0]); g.add(tip);
  return g;
}
function barrel(x, z, label) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(cyl(0.34, 0.3, 0.85, M.wood, [0, 0.43, 0], [0, 0, 0], 28));
  for (const y of [0.18, 0.68]) g.add(cyl(0.355, 0.355, 0.07, M.iron, [0, y, 0], [0, 0, 0], 28));
  if (label) { const t = signTex(label, '', '#7a2e1d'); g.add(box(0.5, 0.24, 0.03, paint({map: t}), [0, 0.45, 0.33], 0.01)); }
  return g;
}
function tree(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  g.add(cyl(0.11, 0.16, 1.5, M.woodDark, [0, 0.75, 0]));
  g.add(sph(0.72, paintOf(GREEN), [0, 2.05, 0], [1, 1.1, 1]));
  g.add(sph(0.5, paintOf('#4c8a52'), [0.5, 1.65, 0.15]));
  g.add(sph(0.45, paintOf('#356b3c'), [-0.5, 1.7, -0.1]));
  return g;
}
function cartOx(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(1.7, 0.14, 1.05, M.wood, [0, 0.72, 0], 0.03));
  for (const sx of [-0.78, 0.78]) g.add(box(0.1, 0.55, 1.05, M.woodDark, [sx, 1.0, 0], 0.02));
  g.add(box(1.7, 0.55, 0.1, M.woodDark, [0, 1.0, -0.5], 0.02));
  const wheels = [];
  for (const sx of [-0.62, 0.62]) {
    const w = new THREE.Group(); w.position.set(sx, 0.48, 0.56); g.add(w);
    const tor = add(new THREE.TorusGeometry(0.44, 0.06, 14, 36), M.woodDark, [0, 0, 0]); w.add(tor);
    for (let i = 0; i < 4; i++) w.add(box(0.07, 0.84, 0.06, M.wood, [0, 0, 0], 0.02, [0, 0, i * Math.PI / 4]));
    wheels.push(w);
  }
  // sapi
  const ox = new THREE.Group(); ox.position.set(1.85, 0, 0.1); g.add(ox);
  ox.add(sph(0.52, paintOf('#9c6b4f'), [0, 0.85, 0], [1.35, 0.9, 0.8]));
  ox.add(sph(0.34, paintOf('#b07d5c'), [0.78, 1.0, 0], [1.05, 0.9, 0.85]));
  ox.add(sph(0.2, paintOf('#d9a0a8'), [1.08, 0.86, 0], [0.9, 0.7, 0.9]));
  for (const sz of [-0.3, 0.3]) {
    const horn = add(new THREE.ConeGeometry(0.07, 0.42, 16), M.cream, [0.68, 1.42, sz], [sz > 0 ? -0.9 : 0.9, 0, 0]); ox.add(horn);
    ox.add(sph(0.05, M.dark, [0.98, 1.1, sz * 0.72]));
  }
  for (const [lx, lz] of [[-0.42, -0.26], [-0.42, 0.26], [0.45, -0.26], [0.45, 0.26]])
    ox.add(cyl(0.075, 0.065, 0.62, paintOf('#8a5c42'), [lx, 0.31, lz]));
  g.add(cyl(0.04, 0.04, 1.15, M.woodDark, [1.12, 0.95, 0.1], [0, 0, Math.PI / 2.25]));
  return {group: g, wheels, ox};
}
function brain(x, y, z, s = 1) {
  // otak tampak samping: satu belahan profil, lobus frontal oranye di depan (kiri)
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(sph(0.68, paintOf('#f2a7bb'), [0.08, 0.05, 0], [1.3, 0.92, 0.82]));
  g.add(sph(0.42, paintOf('#f08c3c'), [-0.62, 0.12, 0.12], [0.85, 0.95, 0.8]));
  for (let i = 0; i < 6; i++) {
    const a = 0.35 + i / 6 * (Math.PI - 0.7);
    g.add(sph(0.17, paintOf(i % 2 ? '#f6bcc9' : '#e87f9c'),
      [Math.cos(a) * 0.78 + 0.05, Math.sin(a) * 0.52 + 0.12, 0.34]));
  }
  for (let i = 0; i < 5; i++)
    g.add(sph(0.15, paintOf('#f6bcc9'), [-0.45 + i * 0.3, 0.42 - Math.abs(i - 2) * 0.09, 0.42]));
  g.add(cyl(0.11, 0.14, 0.55, paintOf('#e87f9c'), [0.62, -0.55, 0], [0, 0, 0.35]));
  g.add(sph(0.24, paintOf('#ec8fa9'), [0.78, -0.32, 0], [1, 0.8, 0.8]));
  return g;
}
function skullCase(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(1.5, 0.95, 0.95, paintOf(NAVY), [0, 0.48, 0], 0.04));
  g.add(box(1.34, 1.15, 0.82, M.glass, [0, 1.55, 0], 0.02));
  g.add(box(1.44, 0.09, 0.9, M.gold, [0, 2.16, 0], 0.02));
  // tengkorak
  const sk = new THREE.Group(); sk.position.set(-0.22, 1.62, 0); g.add(sk);
  sk.add(sph(0.34, M.cream, [0, 0.08, 0], [0.92, 1.05, 1]));
  sk.add(box(0.42, 0.3, 0.4, M.cream, [0, -0.3, 0.05], 0.06));
  for (const sx of [-0.14, 0.14]) sk.add(sph(0.085, M.dark, [sx, 0.02, 0.3]));
  sk.add(sph(0.05, M.dark, [0, -0.14, 0.33], [0.7, 1.2, 0.6]));
  for (let i = 0; i < 5; i++) sk.add(box(0.05, 0.13, 0.03, M.white, [-0.13 + i * 0.065, -0.36, 0.26], 0.01));
  const rod = ironRod(0, 0, 0, 1.5, 0.42); rod.position.set(x + 0.48, 1.62, z);
  return {group: g, skull: sk, rod};
}
function house(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(2.6, 2.1, 0.3, paintOf('#e8d9b8'), [0, 1.05, 0], 0.03));
  const roof = add(new THREE.ConeGeometry(2.0, 0.95, 4), paintOf(RUST), [0, 2.55, 0], [0, Math.PI / 4, 0]); roof.scale.set(1, 1, 0.55); g.add(roof);
  g.add(box(0.62, 1.25, 0.12, M.woodDark, [-0.55, 0.63, 0.18], 0.02));
  for (const wx of [0.55, -1.0]) { g.add(box(0.55, 0.62, 0.1, M.white, [wx, 1.45, 0.17], 0.02)); g.add(box(0.44, 0.5, 0.12, paintOf('#bfe3f2'), [wx, 1.45, 0.18], 0.01)); }
  g.add(box(2.9, 0.12, 0.85, M.wood, [0, 0.06, 0.55], 0.02));
  return g;
}
function stageWheel(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  const tor = add(new THREE.TorusGeometry(0.62, 0.075, 14, 40), paintOf(RUST), [0, 0, 0]); g.add(tor);
  for (let i = 0; i < 4; i++) g.add(box(0.08, 1.18, 0.07, M.wood, [0, 0, 0], 0.02, [0, 0, i * Math.PI / 4]));
  g.add(sph(0.13, M.gold, [0, 0, 0.03]));
  return g;
}

// ---------- tekstur monitor ----------
const rodTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#2c2620'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('TONGKAT BESI', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 168px "DejaVu Sans",sans-serif'; g.fillText('1 METER', w / 2, 282);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('BERAT 6 KILOGRAM', w / 2, 428);
});
const yearTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#33240d'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('13 SEPTEMBER', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 185px "DejaVu Sans",sans-serif'; g.fillText('1848', w / 2, 292);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('VERMONT, AMERIKA', w / 2, 425);
});
const brainTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#3d1030'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffb8d1'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('BAGIAN DEPAN OTAK', w / 2, 76);
  g.fillStyle = '#ffffff'; g.font = '900 96px "DejaVu Sans",sans-serif'; g.fillText('SIFAT +', w / 2, 230);
  g.fillText('KENDALI DIRI', w / 2, 352);
  g.fillStyle = GOLD; g.font = '900 50px "DejaVu Sans",sans-serif'; g.fillText('BUKTI AWAL SAINS OTAK', w / 2, 462);
});
const liveTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#12331f'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#a8e6c3'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('HIDUP LAGI', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 185px "DejaVu Sans",sans-serif'; g.fillText('12 THN', w / 2, 292);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('SOPIR KERETA DI CHILE', w / 2, 425);
});

// ---------- AREA 1: rel Vermont (x=0) ----------
room(0, paint({map: wallTex('#e9e2cc', BROWN)}));
signBoard('BESI 1 METER', 'MENEMBUS KEPALANYA', '#5c3317', 0.45, 2.95, -3.22);
rails(0.1, -2.05);
const rockBig = rock(2.15, -2.15, 1.15);
rock(-2.9, -2.5, 0.7);
barrel(-2.15, -1.85, 'MESIU'); barrel(-2.95, -2.15, '');
const rodHero = ironRod(-1.35, 2.05, -1.35, 2.5, 0.52);
tree(-3.55, -2.6, 1.05); tree(3.7, -2.65, 0.9);
const monRod = monitor(2.95, 2.2, -2.6, rodTex, 1.25);
cyl(0.05, 0.05, 1.55, M.chrome, [2.95, 0.78, -2.6]);
const clock1 = clockUnit(-3.35, 3.0, -3.24);
puff(2.15, 1.6, -1.95, '#ffd9a8', 10, 1.2);
puff(-1.35, 2.8, -1.3, '#ffe2a8', 8, 0.9);
L.dust(45, [-3.5, 0.3, -3], [3.5, 3.3, 1.2], '#ffe2a8', 0.02, 0.35);

// ---------- AREA 2: kota Cavendish (x=-10) ----------
room(-10, paint({map: wallTex('#f0e6d2', RUST)}));
signBoard('DIA MASIH BICARA', 'BEBERAPA MENIT KEMUDIAN', '#7a2e1d', -10.0, 2.95, -3.22);
house(-12.1, -2.75);
const cart = cartOx(-10.05, -2.0);
tree(-7.15, -2.6, 0.95);
const monYear = monitor(-7.85, 2.2, -2.6, yearTex, 1.25);
cyl(0.05, 0.05, 1.55, M.chrome, [-7.85, 0.78, -2.6]);
barrel(-13.1, -1.9, '');
const clock2 = clockUnit(-13.0, 3.0, -3.24);
puff(-9.3, 1.9, -1.6, '#ffd9a8', 8, 0.9);
L.dust(45, [-13.5, 0.3, -3], [-6.5, 3.3, 1.2], '#ffd9a8', 0.02, 0.35);

// ---------- AREA 3: ruang dokter + otak (x=10) ----------
room(10, paint({map: wallTex('#f3e3ea', PINK)}));
signBoard('SIFATNYA BERUBAH', 'KATA TEMAN-TEMANNYA', '#6e2447', 10.0, 2.95, -3.22);
box(2.9, 0.1, 0.95, M.wood, [10, 0.82, -2.1], 0.03);
for (const sx of [-1, 1]) box(0.1, 0.8, 0.8, M.woodDark, [10 + sx * 1.3, 0.4, -2.1], 0.02);
const brainBig = brain(10, 1.68, -2.1, 0.88);
const rodLab = ironRod(8.35, 1.55, -2.0, 2.0, 0.45);
const monBrain = monitor(12.2, 2.2, -2.6, brainTex, 1.3);
cyl(0.05, 0.05, 1.55, M.chrome, [12.2, 0.78, -2.6]);
const clock3 = clockUnit(7.35, 3.0, -3.24);
puff(10, 2.6, -1.95, '#ffc9da', 9, 0.9);
L.dust(45, [6.5, 0.3, -3], [13.5, 3.3, 1.2], '#ffc9da', 0.02, 0.35);

// ---------- AREA 4: museum Harvard (x=20) ----------
room(20, paint({map: wallTex('#e2e8f2', NAVY)}));
signBoard('MUSEUM HARVARD', 'TENGKORAK + BESINYA', NAVY, 20.0, 2.95, -3.22);
const caseMuseum = skullCase(20.15, -2.15);
const wheel1 = stageWheel(17.7, 1.15, -2.55, 1.0);
const wheel2 = stageWheel(22.75, 1.05, -2.6, 0.82);
const monLive = monitor(22.25, 2.45, -2.65, liveTex, 1.2);
cyl(0.05, 0.05, 1.8, M.chrome, [22.25, 0.9, -2.65]);
const clock4 = clockUnit(17.35, 3.0, -3.24);
puff(20.15, 2.5, -1.9, '#ffe2a8', 9, 0.9);
L.dust(45, [16.5, 0.3, -3], [23.5, 3.3, 1.2], '#ffe2a8', 0.02, 0.35);

// ---------- karakter (beda total) ----------
const gageLooks = {seed: 613, hair: '#3a2a1c', top: '#b5522e', topShade: '#7e3a1f', apron: null, hat: false,
                   face: 'happy', holding: 'none', buttons: true, stubble: true};
const workerLooks = {seed: 617, hair: '#1f1a16', top: '#3d5a80', topShade: '#2a405c', apron: null, hat: false,
                     face: 'shock', holding: 'none', buttons: true};
const worker2Looks = {seed: 619, hair: '#6e4a2f', top: GREEN, topShade: '#2a5a32', apron: null, hat: false,
                      face: 'happy', holding: 'none', buttons: true, stubble: true};
const doctorLooks = {seed: 631, hair: '#9aa0a8', top: '#2c2620', topShade: '#171310', apron: '#f7f9fc', apronShade: '#d7e3ee', hat: false,
                     face: 'smirk', holding: 'none', buttons: true};
const womanLooks = {seed: 641, hair: '#7a3b2e', top: '#a84a6e', topShade: '#75324c', apron: null, hat: false,
                    face: 'happy', holding: 'none', buttons: false, longHair: true};
const gageRail = L.person(gageLooks, [-0.75, 0, -0.45], 1.8, 0.16);
const workerRail = L.person(workerLooks, [1.15, 0, -0.45], 1.72, 0.16);
const worker2Rail = L.person(worker2Looks, [-2.5, 0, -0.5], 1.74, 0.16);
const womanRail = L.person(womanLooks, [2.75, 0, -0.5], 1.62, 0.16);
const gageTown = L.person(gageLooks, [-10.6, 0, -0.45], 1.8, 0.16);
const doctorTown = L.person(doctorLooks, [-8.9, 0, -0.5], 1.7, 0.16);
const workerTown = L.person(workerLooks, [-12.35, 0, -0.45], 1.72, 0.16);
const gageLab = L.person(gageLooks, [10.85, 0, -0.45], 1.8, 0.16);
const doctorLab = L.person(doctorLooks, [8.95, 0, -0.5], 1.7, 0.16);
const workerLab = L.person(worker2Looks, [12.4, 0, -0.45], 1.74, 0.16);
const gageMus = L.person(gageLooks, [19.05, 0, -0.4], 1.8, 0.16);
const doctorMus = L.person(doctorLooks, [21.35, 0, -0.45], 1.7, 0.16);
const womanMus = L.person(womanLooks, [17.8, 0, -0.5], 1.62, 0.16);
const workerMus = L.person(workerLooks, [22.5, 0, -0.5], 1.72, 0.16);
const allPeople = [gageRail, workerRail, worker2Rail, womanRail, gageTown, doctorTown, workerTown,
                   gageLab, doctorLab, workerLab, gageMus, doctorMus, womanMus, workerMus];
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
// 1 hook: Gage + besi raksasa miring di atasnya, papan
S(1, 0, 1, [-0.6, 1.7, 3.3], [0.3, 1.65, 2.9], [-0.5, 1.45, -0.95], [0.3, 1.45, -1.0], {start: 1.0, creep: 0.12, punches: [[lineAt(1).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(gageRail, t, {face: 'happy', wave: waveAt(t)}); pose(workerRail, t, {face: 'shock', phase: 3}); pose(worker2Rail, t, {face: 'shock', phase: 5}); });
// 2 beberapa menit kemudian bisa bicara: kota
S(2, 0, 1, [-11.5, 1.65, 3.3], [-10.5, 1.55, 2.9], [-11.1, 1.25, -0.95], [-10.4, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(gageTown, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(doctorTown, t, {face: 'shock', phase: 2}); pose(workerTown, t, {face: 'happy', phase: 4}); });
// 3 perkenalan Gage mandor rel
S(3, 0, 1, [-2.7, 1.65, 3.2], [-1.7, 1.55, 2.8], [-2.2, 1.25, -0.9], [-1.3, 1.25, -0.9], {start: 1.02, creep: 0.12},
  (t, k) => { worker2Rail.position.x = mix([-2.9], [-2.2], smooth(k))[0];
    pose(worker2Rail, t, {face: 'happy', phase: 5, walk: t * 7.5}); pose(gageRail, t, {face: 'happy', wave: waveAt(t)}); });
// 4 tanggal 1848 zoom monitor tahun
S(4, 0, 0.55, [-8.25, 2.0, 2.1], [-7.75, 2.2, 0.15], [-8.15, 1.85, -1.5], [-7.85, 2.2, -2.6], {start: 0.9, creep: 0.05, punches: [[lineAt(4).start + 2.0, 0.65, 0.5]]},
  (t) => { pose(doctorTown, t, {face: 'smirk', phase: 2, reach: [-7.95, 2.05, -2.35]}); });
S(4, 0.55, 1, [-7.75, 2.2, 0.15], [-10.4, 1.65, 3.5], [-7.85, 2.2, -2.6], [-10.3, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(gageTown, t, {face: 'happy'}); pose(workerTown, t, {face: 'happy', phase: 4}); });
// 5 meledakkan batu buat rel: zoom batu
S(5, 0, 0.55, [1.45, 1.7, 2.0], [1.95, 1.6, 0.1], [1.8, 1.35, -1.5], [2.15, 1.35, -2.15], {start: 0.9, creep: 0.05, punches: [[lineAt(5).start + 1.4, 0.65, 0.5]]},
  (t) => { pose(workerRail, t, {face: 'smirk', phase: 3, reach: [2.1, 1.45, -1.9]}); });
S(5, 0.55, 1, [1.95, 1.6, 0.1], [0.1, 1.65, 3.5], [2.15, 1.35, -2.15], [0.1, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(gageRail, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(womanRail, t, {face: 'happy', phase: 4}); });
// 6 mesiu dipadatkan tongkat besi: barrel + batu
S(6, 0, 1, [-2.9, 1.65, 3.3], [-1.9, 1.55, 2.9], [-2.4, 1.25, -1.0], [-1.5, 1.25, -0.95], {start: 0.95, creep: 0.12, punches: [[lineAt(6).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(worker2Rail, t, {face: 'smirk', phase: 5, reach: [-2.15, 1.1, -1.75]}); pose(gageRail, t, {face: 'happy'}); });
// 7 tongkat 1 meter 6 kg zoom monitor besi
S(7, 0, 0.55, [2.6, 2.0, 2.1], [3.1, 2.2, 0.15], [2.7, 1.85, -1.5], [2.95, 2.2, -2.6], {start: 0.9, creep: 0.05, punches: [[lineAt(7).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(womanRail, t, {face: 'shock', phase: 4, reach: [2.85, 2.05, -2.35]}); });
S(7, 0.55, 1, [2.8, 2.2, 0.15], [0.0, 1.65, 3.5], [2.95, 2.2, -2.6], [0.0, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(gageRail, t, {face: 'smirk'}); pose(workerRail, t, {face: 'happy', phase: 3}); });
// 8 mesiu meledak terlalu cepat
S(8, 0, 1, [1.8, 1.7, 3.4], [0.8, 1.6, 3.0], [1.3, 1.3, -1.0], [0.5, 1.3, -1.0], {start: 0.95, creep: 0.12, punches: [[lineAt(8).start + 1.8, 0.5, 0.5]]},
  (t) => { pose(workerRail, t, {face: 'shock', phase: 3, tilt: 6}); pose(gageRail, t, {face: 'shock'}); pose(womanRail, t, {face: 'shock', phase: 4}); });
// 9 masuk pipi kiri tembus otak depan
S(9, 0, 1, [-1.7, 1.7, 3.3], [-0.7, 1.65, 2.9], [-1.2, 1.4, -0.95], [-0.4, 1.4, -0.95], {start: 1.0, creep: 0.12},
  (t) => { pose(gageRail, t, {face: 'shock', tilt: 5}); pose(workerRail, t, {face: 'shock', phase: 3}); pose(worker2Rail, t, {face: 'shock', phase: 5}); });
// 10 keluar atas kepala, mendarat 25 meter: crane
S(10, 0, 1, [-0.5, 1.5, 3.9], [0.4, 2.3, 4.0], [-0.1, 1.35, -1.1], [0.3, 1.95, -1.9], {start: 0.92, creep: 0.08, punches: [[lineAt(10).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(gageRail, t, {face: 'smirk', wave: waveAt(t) * 0.6}); pose(womanRail, t, {face: 'shock', phase: 4}); });
// 11 semua mengira mati
S(11, 0, 1, [2.3, 1.65, 3.3], [1.5, 1.55, 2.9], [1.9, 1.25, -0.9], [1.3, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(workerRail, t, {face: 'shock', phase: 3, tilt: 6}); pose(womanRail, t, {face: 'shock', phase: 4}); pose(gageRail, t, {face: 'smirk'}); });
// 12 sadar, jalan, naik kereta sapi
S(12, 0, 1, [-11.6, 1.65, 3.4], [-10.4, 1.55, 3.0], [-11.1, 1.25, -0.95], [-10.2, 1.25, -0.95], {start: 1.0, creep: 0.12},
  (t, k) => { gageTown.position.x = mix([-11.6], [-10.5], smooth(k))[0];
    pose(gageTown, t, {face: 'happy', walk: t * 7, wave: waveAt(t) * 0.6}); pose(workerTown, t, {face: 'happy', phase: 4}); });
// 13 dokter melihat lubang besar
S(13, 0, 1, [-9.6, 1.65, 3.3], [-10.3, 1.55, 2.9], [-9.9, 1.3, -0.95], [-10.5, 1.3, -0.9], {start: 0.95, creep: 0.12, punches: [[lineAt(13).start + 1.6, 0.4, 0.45]]},
  (t) => { gageTown.position.x = -10.6; pose(doctorTown, t, {face: 'shock', phase: 2, reach: [-10.45, 1.75, -0.7]}); pose(gageTown, t, {face: 'smirk'}); });
// 14 ingatan + bicara utuh: lab
S(14, 0, 1, [11.7, 1.65, 3.3], [10.9, 1.55, 2.9], [11.3, 1.25, -0.95], [10.8, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(gageLab, t, {face: 'happy', wave: waveAt(t)}); pose(doctorLab, t, {face: 'happy', phase: 2}); pose(workerLab, t, {face: 'happy', phase: 5}); });
// 15 mata kiri buta permanen
S(15, 0, 1, [9.8, 1.65, 3.2], [10.7, 1.55, 2.8], [10.2, 1.3, -0.95], [10.9, 1.3, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(gageLab, t, {face: 'tired', tilt: 4}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 16 infeksi hampir meninggal
S(16, 0, 1, [11.9, 1.65, 3.3], [11.0, 1.55, 2.9], [11.5, 1.25, -0.95], [10.8, 1.25, -0.9], {start: 0.94, creep: 0.1},
  (t) => { pose(gageLab, t, {face: 'tired', tilt: 7}); pose(workerLab, t, {face: 'shock', phase: 5}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 17 pulih, kembali bekerja: rel lagi jalan
S(17, 0, 1, [-2.6, 1.65, 3.4], [-1.2, 1.55, 3.0], [-2.0, 1.25, -0.95], [-0.8, 1.25, -0.95], {start: 1.0, creep: 0.12},
  (t, k) => { gageRail.position.x = mix([-2.2], [-0.9], smooth(k))[0];
    pose(gageRail, t, {face: 'happy', walk: t * 7.5, wave: waveAt(t) * 0.6}); pose(workerRail, t, {face: 'happy', phase: 3}); });
// 18 sifat berubah kata teman
S(18, 0, 1, [11.6, 1.65, 3.3], [10.8, 1.55, 2.9], [11.2, 1.25, -0.95], [10.7, 1.25, -0.9], {start: 0.95, creep: 0.12, punches: [[lineAt(18).start + 1.6, 0.4, 0.45]]},
  (t) => { pose(gageLab, t, {face: 'angry', tilt: 5}); pose(workerLab, t, {face: 'shock', phase: 5}); pose(doctorLab, t, {face: 'smirk', phase: 2}); });
// 19 dulu sopan, sekarang gampang marah
S(19, 0, 1, [9.4, 1.65, 3.3], [10.6, 1.55, 2.9], [9.9, 1.25, -0.95], [10.8, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(gageLab, t, {face: 'angry', wave: waveAt(t)}); pose(doctorLab, t, {face: 'shock', phase: 2}); pose(workerLab, t, {face: 'shock', phase: 5}); });
// 20 bukan Gage yang dulu
S(20, 0, 1, [12.0, 1.65, 3.2], [11.2, 1.55, 2.8], [11.6, 1.25, -0.95], [10.9, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(workerLab, t, {face: 'shock', phase: 5, tilt: 6}); pose(gageLab, t, {face: 'smirk'}); });
// 21 otak depan atur sifat: zoom otak raksasa
S(21, 0, 0.55, [9.3, 2.0, 2.0], [9.8, 1.9, 0.1], [9.7, 1.75, -1.5], [10, 1.85, -2.1], {start: 0.9, creep: 0.05, punches: [[lineAt(21).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(doctorLab, t, {face: 'smirk', phase: 2, reach: [9.7, 1.95, -1.85]}); });
S(21, 0.55, 1, [9.8, 1.9, 0.1], [10.6, 1.65, 3.5], [10, 1.85, -2.1], [10.6, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(gageLab, t, {face: 'happy'}); pose(workerLab, t, {face: 'happy', phase: 5}); });
// 22 bukti awal tiap bagian otak beda tugas: zoom monitor otak
S(22, 0, 0.55, [11.85, 2.0, 2.1], [12.35, 2.2, 0.15], [11.9, 1.85, -1.5], [12.2, 2.2, -2.6], {start: 0.9, creep: 0.05, punches: [[lineAt(22).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(workerLab, t, {face: 'happy', phase: 5, reach: [12.05, 2.05, -2.35]}); });
S(22, 0.55, 1, [12.35, 2.2, 0.15], [10.5, 1.65, 3.5], [12.2, 2.2, -2.6], [10.5, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(gageLab, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(doctorLab, t, {face: 'happy', phase: 2}); });
// 23 hidup 12 tahun, sopir Chile: museum roda kereta
S(23, 0, 1, [18.4, 1.7, 3.4], [19.5, 1.6, 3.0], [18.8, 1.3, -1.0], [19.7, 1.3, -0.95], {start: 0.98, creep: 0.12},
  (t, k) => { gageMus.position.x = mix([18.2], [19.2], smooth(k))[0];
    pose(gageMus, t, {face: 'happy', walk: t * 7.5}); pose(womanMus, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); });
// 24 meninggal 1860 kejang
S(24, 0, 1, [21.9, 1.65, 3.3], [20.9, 1.55, 2.9], [21.5, 1.3, -0.95], [20.7, 1.3, -0.95], {start: 0.94, creep: 0.1},
  (t) => { gageMus.position.x = 19.05; pose(doctorMus, t, {face: 'tired', phase: 2, tilt: 5}); pose(gageMus, t, {face: 'tired', tilt: 5}); pose(workerMus, t, {face: 'tired', phase: 3}); });
// 25 tengkorak + besi di museum Harvard: zoom etalase lalu lebar
S(25, 0, 0.5, [19.5, 1.95, 1.9], [19.95, 1.85, 0.0], [19.85, 1.7, -1.5], [20.15, 1.75, -2.15], {start: 0.9, creep: 0.05, punches: [[lineAt(25).start + 1.6, 0.7, 0.5]]},
  (t) => { pose(doctorMus, t, {face: 'smirk', phase: 2, reachL: [20.35, 1.8, -1.95]}); });
S(25, 0.5, 1, [19.95, 1.85, 0.0], [20.1, 2.2, 5.0], [20.15, 1.75, -2.15], [20.1, 1.45, -1.2], {start: 1.5, creep: -0.6},
  (t) => { pose(gageMus, t, {face: 'happy', wave: waveAt(t)}); pose(doctorMus, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); pose(womanMus, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.8)}); pose(workerMus, t, {face: 'happy', phase: 3, wave: waveAt(t + 1.2)}); });

function world(t) {
  for (const c of [clock1, clock2, clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monRod.group.scale.set(pulse, pulse, 1); monYear.group.scale.set(pulse, pulse, 1);
  monBrain.group.scale.set(pulse, pulse, 1); monLive.group.scale.set(pulse, pulse, 1);
  rodHero.rotation.z = 0.52 + Math.sin(t * 1.8) * 0.045;
  rodHero.position.y = 2.05 + Math.sin(t * 2.3) * 0.06;
  rodLab.rotation.z = 0.45 + Math.sin(t * 1.6 + 1.2) * 0.04;
  rockBig.rotation.y = Math.sin(t * 0.9) * 0.03;
  cart.wheels.forEach(w => { w.rotation.z = Math.sin(t * 1.4) * 0.12; });
  cart.ox.position.y = Math.abs(Math.sin(t * 2.6)) * 0.035;
  cart.ox.rotation.y = Math.sin(t * 0.8) * 0.08;
  const breathe = 1 + Math.sin(t * 2.1) * 0.035;
  brainBig.scale.set(0.88 * breathe, 0.88 * breathe, 0.88);
  brainBig.rotation.y = Math.sin(t * 1.1) * 0.07;
  caseMuseum.skull.rotation.y = Math.sin(t * 1.2) * 0.22;
  caseMuseum.rod.rotation.z = 0.42 + Math.sin(t * 1.7) * 0.03;
  wheel1.rotation.z = t * 0.55; wheel2.rotation.z = -t * 0.45;
  puffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
