// Kesehatan: Wanita yang Melihat Warna yang Tidak Dilihat Manusia Lain (Concetta Antico)
// Kit Sen Yapardin patched: glossy stickman, sendi v2, palette warna kaya tapi rapi.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';

console.log('SCENE START');
const L = makeLook({bg: '#f2e7f5', fog: '#f2e7f5', fogDensity: 0.003, exposure: 1.18, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 97});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;

const PURPLE = '#7b2d8e', VIOLET = '#a04fc0', GOLD = '#e8a83c', TEAL = '#0e7c86', GREEN = '#1e9e5a',
      RED = '#d8362d', PINK = '#f272b8', BLUE = '#2b6fd6', CREAM = '#fdf3e0', NAVY = '#1d2a52';
const RAINBOW = [RED, '#f07f13', GOLD, GREEN, TEAL, BLUE, PURPLE, PINK];
const M = {
  purple: paint({color: PURPLE}), violet: paint({color: VIOLET}), gold: paint({color: GOLD, metalness: 0.35, roughness: 0.28}),
  teal: paint({color: TEAL}), cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#c7d3de', metalness: 0.65, roughness: 0.22}), dark: paint({color: '#2a2438', roughness: 0.4}),
  wood: paint({color: '#b07a42', roughness: 0.45}), woodDark: paint({color: '#7a4f26', roughness: 0.5}),
  leaf: paint({color: '#1e7d5a', roughness: 0.5}), navy: paint({color: NAVY}),
  glass: new THREE.MeshStandardMaterial({color: '#bfe6f2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});

scene.add(new THREE.HemisphereLight('#fff6e6', '#9a8ab5', 1.2));
const sun = new THREE.DirectionalLight('#fff1d6', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#ffe0f2', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);

// ---------- textures ----------
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#c99a63' : '#b07a42', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.32)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
  }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 3); line(g, 0, i * t, w, i * t, 3); }
}, [5, 5]);
const signTex = (word, sub, bg = PURPLE, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  for (let i = 0; i < 8; i++) { g.fillStyle = RAINBOW[i]; g.fillRect(i * w / 8, h - 26, w / 8, 26); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = '900 138px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif';
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 62px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 10); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
// lukisan warna-warni (vivid / pudar)
const paintingTex = (vivid, seedOff) => tex(640, 800, (g, w, h) => {
  const cols = vivid ? RAINBOW : ['#9a958c', '#a8a29a', '#8f8a82', '#b0aa9f', '#97928a', '#a39d94', '#8a857d', '#aca69c'];
  g.fillStyle = vivid ? '#2b1a4a' : '#6e6a63'; g.fillRect(0, 0, w, h);
  let s = seedOff;
  const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 90; i++) {
    g.fillStyle = cols[i % 8]; g.globalAlpha = vivid ? 0.85 : 0.7;
    g.beginPath(); g.ellipse(rr() * w, rr() * h, 30 + rr() * 110, 18 + rr() * 60, rr() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  // daun besar di tengah
  g.fillStyle = vivid ? GREEN : '#8a9484';
  g.beginPath(); g.ellipse(w / 2, h / 2, 150, 240, 0.5, 0, 7); g.fill();
  for (let i = 0; i < 26; i++) { g.fillStyle = cols[i % 8]; g.globalAlpha = vivid ? 0.9 : 0.55;
    g.beginPath(); g.ellipse(w / 2 + (rr() - 0.5) * 220, h / 2 + (rr() - 0.5) * 380, 16 + rr() * 44, 10 + rr() * 26, rr() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.strokeStyle = vivid ? GOLD : '#7d786f'; g.lineWidth = 10;
  g.beginPath(); g.moveTo(w / 2 - 90, h / 2 + 210); g.quadraticCurveTo(w / 2, h / 2, w / 2 + 90, h / 2 - 210); g.stroke();
});
const conesTex = tex(768, 768, (g, w, h) => {
  const grd = g.createRadialGradient(w/2, h/2, 60, w/2, h/2, w/2);
  grd.addColorStop(0, '#241448'); grd.addColorStop(1, '#12082e'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#e6ccff';
  g.font = '900 52px "DejaVu Sans",sans-serif'; g.fillText('SEL KERUCUT MATA', w/2, 76);
  g.font = '900 44px "DejaVu Sans",sans-serif'; g.fillStyle = '#ffffff';
  g.fillText('NORMAL: 3', w * 0.27, 168); g.fillStyle = GOLD; g.fillText('CONCETTA: 4', w * 0.74, 168);
  const cone = (x, y, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 95); g.lineTo(x - 52, y + 60); g.lineTo(x + 52, y + 60); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(x - 16, y - 20, 12, 42, 0.25, 0, 7); g.fill();
    g.fillStyle = c; g.fillRect(x - 52, y + 60, 104, 26); };
  cone(w * 0.27 - 95, 400, BLUE); cone(w * 0.27, 400, GREEN); cone(w * 0.27 + 95, 400, RED);
  cone(w * 0.74 - 135, 400, BLUE); cone(w * 0.74 - 45, 400, GREEN); cone(w * 0.74 + 45, 400, '#f07f13'); cone(w * 0.74 + 135, 400, RED);
  g.strokeStyle = GOLD; g.lineWidth = 12; g.beginPath(); g.arc(w * 0.74 + 45, 400, 118, 0, 7); g.stroke();
  g.fillStyle = GOLD; g.font = '900 58px "DejaVu Sans",sans-serif'; g.fillText('EKSTRA!', w * 0.74 + 45, 610);
  g.fillStyle = '#ffffff'; g.font = '900 46px "DejaVu Sans",sans-serif';
  g.fillText('1 JUTA WARNA', w * 0.27, 680); g.fillStyle = GOLD; g.fillText('100 JUTA WARNA', w * 0.74, 680);
});
const spectrumTex = tex(768, 768, (g, w, h) => {
  g.fillStyle = '#160b33'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#e6ccff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('MERAH — HIJAU', w/2, 84);
  for (let i = 0; i < 24; i++) {
    const k = i / 23;
    g.fillStyle = `rgb(${Math.round(216 - k * 186)},${Math.round(54 + k * 104)},${Math.round(45 + k * 45)})`;
    g.fillRect(64 + i * 27, 190, 24, 300);
  }
  g.strokeStyle = GOLD; g.lineWidth = 12; g.strokeRect(64 + 10 * 27 - 6, 178, 24 * 4 + 12, 324);
  g.fillStyle = GOLD; g.font = '900 56px "DejaVu Sans",sans-serif';
  g.fillText('DIA LIHAT BEDANYA', w/2, 600);
  g.fillStyle = '#ffffff'; g.font = '900 42px "DejaVu Sans",sans-serif';
  g.fillText('KITA LIHAT SAMA', w/2, 672);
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
    gr.addColorStop(0, '#8fd4f2'); gr.addColorStop(0.7, '#ffe9b8'); gr.addColorStop(1, '#ffd98a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * 0.72, h * 0.26, 34, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; for (const [cx, cy, r] of [[60, 70, 30], [95, 62, 24], [180, 130, 26]]) { g.beginPath(); g.ellipse(cx, cy, r * 1.5, r * 0.6, 0, 0, 7); g.fill(); } });
  add(new THREE.PlaneGeometry(1.5, 1.9), new THREE.MeshBasicMaterial({map: sky, toneMapped: false}), [x, y, z + 0.07], [0, 0, 0], false);
  box(0.07, 1.9, 0.06, M.white, [x, y, z + 0.09], 0.01); box(1.5, 0.07, 0.06, M.white, [x, y, z + 0.09], 0.01);
  box(1.86, 0.1, 0.24, M.white, [x, y - 1.1, z + 0.06], 0.02);
}
function easel(x, z, vivid, seedOff, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const B = (w, h, d, mat, at, r = 0.03, rot) => { const m = box(w, h, d, mat, [0, 0, 0], r, rot); m.position.set(...at); g.add(m); return m; };
  for (const sx of [-1, 1]) B(0.09 * s, 2.5 * s, 0.09 * s, M.woodDark, [sx * 0.62 * s, 1.2 * s, 0], 0.02, [0, 0, sx * 0.1]);
  B(0.09 * s, 2.3 * s, 0.09 * s, M.woodDark, [0, 1.1 * s, -0.45 * s], 0.02, [0.32, 0, 0]);
  B(1.55 * s, 0.1 * s, 0.16 * s, M.wood, [0, 0.55 * s, 0.08 * s], 0.02);
  B(1.5 * s, 1.9 * s, 0.07 * s, M.woodDark, [0, 1.62 * s, 0.02 * s], 0.02);
  const cv = add(new THREE.PlaneGeometry(1.36 * s, 1.76 * s), paint({map: paintingTex(vivid, seedOff), roughness: 0.35}), [0, 0, 0], [0, 0, 0], false);
  cv.position.set(0, 1.62 * s, 0.065 * s); g.add(cv);
  return g;
}
function paintTable(x, z) {
  box(2.0, 0.1, 0.9, M.wood, [x, 0.82, z], 0.03);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.045, 0.045, 0.8, M.woodDark, [x + sx * 0.88, 0.4, z + sz * 0.34]);
  // palet cat
  const pal = cyl(0.42, 0.42, 0.05, paint({color: '#e8d5ae', roughness: 0.5}), [x - 0.45, 0.9, z + 0.1], [0, 0, 0], 36);
  pal.scale.z = 0.78;
  RAINBOW.forEach((c, i) => { const a = i / 8 * Math.PI * 2;
    sph(0.085, paintOf(c), [x - 0.45 + Math.cos(a) * 0.28, 0.95, z + 0.1 + Math.sin(a) * 0.2], [1, 0.45, 1]); });
  // tube cat
  RAINBOW.slice(0, 6).forEach((c, i) => { const tx = x + 0.25 + (i % 3) * 0.3, tz = z - 0.18 + Math.floor(i / 3) * 0.34;
    cyl(0.075, 0.09, 0.34, paintOf(c), [tx, 1.04, tz]);
    cyl(0.05, 0.05, 0.08, M.dark, [tx, 1.25, tz]);
    box(0.1, 0.12, 0.02, M.white, [tx, 1.04, tz + 0.085], 0.01); });
  // kuas di gelas
  cyl(0.11, 0.09, 0.3, M.glass, [x + 0.82, 1.02, z + 0.22]);
  for (let i = 0; i < 4; i++) { const bx = x + 0.76 + i * 0.045;
    cyl(0.016, 0.016, 0.55, M.wood, [bx, 1.32, z + 0.22], [0, 0, (i - 1.5) * 0.16]);
    sph(0.04, paintOf(RAINBOW[i * 2]), [bx + (i - 1.5) * -0.045, 1.62, z + 0.22], [0.7, 1.5, 0.7]); }
}
function shelfPaintings(x, z) {
  box(2.2, 2.5, 0.4, M.woodDark, [x, 1.25, z], 0.04);
  for (let r = 0; r < 3; r++) { box(2.05, 0.07, 0.36, M.wood, [x, 0.45 + r * 0.8, z + 0.02], 0.02);
    for (let i = 0; i < 4; i++) { const px = x - 0.78 + i * 0.52;
      box(0.44, 0.6, 0.05, M.wood, [px, 0.8 + r * 0.8, z + 0.16], 0.015, [0, (i - 1.5) * 0.06, 0]);
      add(new THREE.PlaneGeometry(0.36, 0.52), paint({map: paintingTex(true, 1000 + r * 137 + i * 31)}), [px, 0.8 + r * 0.8, z + 0.19], [0, (i - 1.5) * 0.06, 0], false); } }
}
function plant(x, z, s = 1) {
  cyl(0.3 * s, 0.23 * s, 0.52 * s, paintOf(PURPLE), [x, 0.26 * s, z]);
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
function monitor(x, y, z, screen, w = 1.45) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const frame = box(w, w * 0.82, 0.09, M.dark, [0, 0, 0], 0.04); g.add(frame);
  const scr = add(new THREE.PlaneGeometry(w * 0.92, w * 0.74),
    new THREE.MeshBasicMaterial({map: screen, toneMapped: false}), [0, 0, 0.055], [0, 0, 0], false); g.add(scr);
  const dotM = sph(0.028, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [w * 0.42, -w * 0.36, 0.06]); g.add(dotM);
  return g;
}
function desk(x, z) {
  box(1.9, 0.09, 0.85, M.white, [x, 0.78, z], 0.03);
  for (const sx of [-1, 1]) { box(0.55, 0.72, 0.75, paintOf('#e6def2'), [x + sx * 0.62, 0.38, z], 0.03);
    for (let i = 0; i < 3; i++) box(0.46, 0.03, 0.03, M.purple, [x + sx * 0.62, 0.2 + i * 0.22, z + 0.39], 0.01); }
  box(0.62, 0.05, 0.24, M.dark, [x - 0.3, 0.85, z + 0.18], 0.015);
  box(0.34, 0.03, 0.46, M.cream, [x + 0.45, 0.84, z + 0.1], 0.01, [0, 0.3, 0]);
  cyl(0.07, 0.06, 0.16, paintOf(PINK), [x + 0.78, 0.9, z - 0.2]);
}
function cabinet(x, z) {
  box(1.0, 2.1, 0.45, M.white, [x, 1.05, z], 0.04);
  box(1.06, 0.1, 0.5, M.purple, [x, 2.14, z], 0.03);
  for (const sx of [-1, 1]) {
    add(new THREE.PlaneGeometry(0.4, 1.8), M.glass, [x + sx * 0.24, 1.05, z + 0.235], [0, 0, 0], false);
    box(0.04, 0.5, 0.04, M.chrome, [x + sx * 0.05, 1.05, z + 0.26], 0.015);
  }
  for (let r = 0; r < 4; r++) { box(0.9, 0.04, 0.38, M.violet, [x, 0.32 + r * 0.48, z], 0.01);
    for (let i = 0; i < 5; i++) { const bx = x - 0.34 + i * 0.17;
      cyl(0.05, 0.05, 0.24, paintOf(RAINBOW[(r + i) % 8]), [bx, 0.47 + r * 0.48, z]);
      cyl(0.032, 0.032, 0.06, M.dark, [bx, 0.62 + r * 0.48, z]); } }
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const rim = cyl(0.42, 0.42, 0.09, M.purple, [0, 0, 0], [Math.PI / 2, 0, 0], 40); g.add(rim);
  const face = cyl(0.37, 0.37, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40); g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    const tick = box(0.035, 0.09, 0.03, paintOf(RAINBOW[i % 8]), [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0.07], 0.01, [0, 0, -a]); g.add(tick); }
  const hour = box(0.05, 0.2, 0.03, M.dark, [0, 0.07, 0.08], 0.01); g.add(hour);
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  const minHand = box(0.04, 0.3, 0.025, M.teal, [0, 0.11, 0], 0.01); min.add(minHand);
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  const secHand = box(0.018, 0.33, 0.02, paintOf(RED), [0, 0.1, 0], 0.008); sec.add(secHand);
  const pin = sph(0.045, M.gold, [0, 0, 0.11]); g.add(pin);
  return {min, sec};
}
// bola warna melayang
const orbs = [];
function colorOrbs(cx, cy, cz, n = 14, spread = 2.6) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.09 + (i % 3) * 0.035, new THREE.MeshBasicMaterial({color: RAINBOW[i % 8], toneMapped: false}),
      [cx + Math.sin(i * 2.4) * spread * 0.5, cy + Math.cos(i * 1.7) * 0.8, cz + Math.cos(i * 3.1) * 0.7]);
    o.material.color.multiplyScalar(1.15);
    o.userData = {x: o.position.x, y: o.position.y, z: o.position.z, ph: i * 1.37};
    orbs.push(o);
  }
}

// ---------- AREA 1: studio seni (x=0) ----------
const studioWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f7ead9'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 60, 60, 0.25);
  g.fillStyle = PURPLE; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#e8d5f2'; g.fillRect(0, h * 0.83, w, h * 0.17);
  for (let i = 0; i < 24; i++) { g.fillStyle = RAINBOW[i % 8]; g.globalAlpha = 0.35;
    g.beginPath(); g.ellipse((i * 197) % w, (i * 89) % (h * 0.6) + 30, 26, 14, i, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}, [3, 1]);
room(0, paint({map: studioWall}));
windowUnit(-3.1, 2.35, -3.24);
const signStudio = box(2.5, 0.82, 0.1, paint({map: signTex('100 JUTA', 'WARNA!'), emissive: '#ffffff', emissiveMap: signTex('100 JUTA', 'WARNA!'), emissiveIntensity: 0.25}), [0.3, 3.55, -3.22], 0.04);
const easelMain = easel(1.7, -2.2, true, 4242, 1.05);
easel(-1.15, -2.55, true, 777, 0.8);
paintTable(0.15, -1.55);
shelfPaintings(3.75, -2.95);
const plant1 = plant(-4.0, -2.6, 1.05);
const clock1 = clockUnit(-1.85, 3.1, -3.24);
// karpet pelangi
RAINBOW.forEach((c, i) => cyl(1.5 - i * 0.16, 1.5 - i * 0.16, 0.03 + i * 0.004, paint({color: c, roughness: 0.7}), [0.2, 0.015 + i * 0.002, -0.35], [0, 0, 0], 44));
colorOrbs(0.4, 2.5, -1.6, 14);
L.dust(70, [-3.5, 0.3, -3], [3.5, 3.4, 1.5], '#ffd9f2', 0.02, 0.4);

// ---------- AREA 2: taman bunga (x=-10) ----------
const grassTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#3da35d'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.strokeStyle = i % 3 ? '#2e8b4a' : '#57c47c'; g.lineWidth = 4;
    const x = (i * 173) % w, y = (i * 269) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 26); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = RAINBOW[i % 8]; g.beginPath(); g.arc((i * 311) % w, (i * 197) % h, 9, 0, 7); g.fill(); }
}, [4, 4]);
add(new THREE.PlaneGeometry(11, 12), paint({map: grassTex, roughness: 0.8}), [-10, 0, 0.6], [-Math.PI / 2, 0, 0], false);
const skyTex = tex(1024, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#5db9ec'); gr.addColorStop(0.65, '#bfe9f7'); gr.addColorStop(1, '#ffe9b8');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * 0.82, h * 0.2, 52, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.95)';
  for (const [cx, cy, r] of [[150, 90, 46], [215, 76, 36], [520, 120, 40], [800, 170, 34]]) { g.beginPath(); g.ellipse(cx, cy, r * 1.6, r * 0.62, 0, 0, 7); g.fill(); }
  // pelangi
  RAINBOW.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 17; g.globalAlpha = 0.75;
    g.beginPath(); g.arc(w * 0.3, h * 1.02, 330 - i * 18, Math.PI, Math.PI * 2); g.stroke(); });
  g.globalAlpha = 1;
});
add(new THREE.PlaneGeometry(11, 4.6), new THREE.MeshBasicMaterial({map: skyTex, toneMapped: false}), [-10, 2.3, -3.45], [0, 0, 0], false);
for (const sx of [-1, 1]) box(0.5, 1.5, 9, paintOf('#2e7d4a'), [-10 + sx * 4.7, 0.75, -0.4], 0.18);
// pohon besar daun warna-warni
function bigTree(x, z, s = 1) {
  cyl(0.16 * s, 0.26 * s, 1.9 * s, paint({color: '#6b4423', roughness: 0.6}), [x, 0.95 * s, z]);
  const canopy = new THREE.Group(); canopy.position.set(x, 2.5 * s, z); scene.add(canopy);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2, r = (0.35 + (i % 4) * 0.3) * s;
    const leaf = sph(0.42 * s, paintOf(i % 4 === 0 ? RAINBOW[i % 8] : (i % 2 ? '#2fae5f' : '#1e8b4a')), [0, 0, 0], [1, 0.82, 1]);
    leaf.position.set(Math.cos(a) * r, Math.sin(i * 2.7) * 0.5 * s, Math.sin(a) * r * 0.7);
    canopy.add(leaf);
  }
  return canopy;
}
const tree1 = bigTree(-12.9, -2.3, 1.15);
const tree2 = bigTree(-7.3, -2.6, 0.9);
// bunga-bunga
const flowers = [];
for (let i = 0; i < 34; i++) {
  const fx = -13.6 + (i * 0.83) % 7.4, fz = -1.9 + ((i * 37) % 10) * 0.34;
  if (Math.abs(fx + 10.2) < 0.9 && fz > -1.2) continue;
  cyl(0.022, 0.028, 0.42, paintOf('#2e8b4a'), [fx, 0.21, fz]);
  const head = new THREE.Group(); head.position.set(fx, 0.48, fz); scene.add(head);
  for (let p = 0; p < 6; p++) { const a = p / 6 * Math.PI * 2;
    const petal = sph(0.085, paintOf(RAINBOW[i % 8]), [0, 0, 0], [1, 0.45, 1]);
    petal.position.set(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1); head.add(petal); }
  const center = sph(0.07, M.gold, [0, 0.03, 0]); head.add(center);
  flowers.push(head);
}
// bangku taman + jalan setapak
for (let i = 0; i < 3; i++) box(1.9, 0.09, 0.3, M.wood, [-10.2, 0.52, -1.75 + i * 0.02], 0.03, [0, 0, 0]);
box(1.9, 0.5, 0.09, M.wood, [-10.2, 0.95, -1.95], 0.03, [-0.15, 0, 0]);
for (const sx of [-1, 1]) cyl(0.04, 0.04, 0.52, M.dark, [-10.2 + sx * 0.8, 0.26, -1.72]);
for (let i = 0; i < 5; i++) cyl(0.42, 0.46, 0.05, paint({color: '#e8dcc4', roughness: 0.7}), [-10.2 + Math.sin(i * 1.4) * 0.35, 0.025, 1.9 - i * 0.72], [0, 0, 0], 26);
// bayangan mosaik di tanah
const shadowTex = tex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  let s = 99; const rr = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 130; i++) { g.fillStyle = RAINBOW[i % 8]; g.globalAlpha = 0.5;
    g.beginPath(); g.ellipse(rr() * w, rr() * h, 18 + rr() * 52, 12 + rr() * 30, rr() * 3, 0, 7); g.fill(); }
});
const mosaic = add(new THREE.PlaneGeometry(3.4, 2.2),
  new THREE.MeshBasicMaterial({map: shadowTex, transparent: true, opacity: 0.85, toneMapped: false}),
  [-11.6, 0.03, 0.55], [-Math.PI / 2, 0, 0.4], false);
colorOrbs(-10.2, 2.7, -1.4, 12);
L.dust(60, [-13.5, 0.3, -3], [-7, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- AREA 3: lab mata (x=10) ----------
const labWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e3f0fb'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 60, 60, 0.25);
  g.fillStyle = BLUE; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#c9def5'; g.fillRect(0, h * 0.83, w, h * 0.17);
  for (let i = 0; i <= 6; i++) line(g, i * w / 6, 0, i * w / 6, h * 0.76, 3);
}, [3, 1]);
room(10, paint({map: labWall}));
windowUnit(7.1, 2.35, -3.24);
const signLab = box(2.7, 0.82, 0.1, paint({map: signTex('TETRAKROMASI', 'MATA LANGKA', NAVY), emissive: '#ffffff', emissiveMap: signTex('TETRAKROMASI', 'MATA LANGKA', NAVY), emissiveIntensity: 0.25}), [10.4, 3.55, -3.22], 0.04);
const monCones = monitor(8.6, 1.95, -2.35, conesTex, 1.5);
cyl(0.05, 0.05, 1.3, M.chrome, [8.6, 0.65, -2.35]); cyl(0.36, 0.42, 0.09, M.navy, [8.6, 0.05, -2.35]);
const monSpec = monitor(12.9, 1.95, -2.35, spectrumTex, 1.35);
cyl(0.05, 0.05, 1.3, M.chrome, [12.9, 0.65, -2.35]); cyl(0.36, 0.42, 0.09, M.navy, [12.9, 0.05, -2.35]);
// model mata raksasa
const eyeGroup = new THREE.Group(); eyeGroup.position.set(10.75, 1.75, -2.2); scene.add(eyeGroup);
cyl(0.05, 0.05, 1.0, M.gold, [10.75, 0.5, -2.2]); cyl(0.42, 0.5, 0.1, M.navy, [10.75, 0.05, -2.2]);
const eyeball = sph(0.78, paint({color: '#ffffff', roughness: 0.12}), [0, 0, 0]); eyeGroup.add(eyeball);
const irisTex = tex(512, 512, (g, w, h) => {
  for (let i = 0; i < 36; i++) { g.fillStyle = RAINBOW[i % 8];
    g.beginPath(); g.moveTo(w/2, h/2);
    g.arc(w/2, h/2, w/2, i / 36 * Math.PI * 2, (i + 1) / 36 * Math.PI * 2); g.closePath(); g.fill(); }
  g.fillStyle = '#14101f'; g.beginPath(); g.arc(w/2, h/2, 78, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(w/2 - 52, h/2 - 58, 34, 0, 7); g.fill();
});
const iris = add(new THREE.CircleGeometry(0.42, 44), new THREE.MeshBasicMaterial({map: irisTex, toneMapped: false}), [0, 0, 0.72], [0, 0, 0], false);
eyeGroup.add(iris);
for (let i = 0; i < 5; i++) { const a = -0.7 + i * 0.35;
  const vein = cyl(0.016, 0.016, 0.5, paintOf(RED), [0, 0, 0], [0, 0, a + Math.PI / 2]);
  vein.position.set(Math.sin(a) * 0.58, Math.cos(a) * 0.58, 0.55); eyeGroup.add(vein); }
desk(12.3, -1.1);
cabinet(13.9, -2.9);
const plant2 = plant(6.6, -2.7, 0.95);
const clock2 = clockUnit(12.3, 3.05, -3.24);
colorOrbs(10.6, 2.9, -1.5, 10);
L.dust(60, [7, 0.3, -3], [13.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- AREA 4: galeri (x=20) ----------
const galWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#241a3d'; g.fillRect(0, 0, w, h); brush(g, w, h, '#4a3577', 50, 60, 0.2);
  g.fillStyle = GOLD; g.fillRect(0, h * 0.82, w, 8); g.fillStyle = '#180f2c'; g.fillRect(0, h * 0.85, w, h * 0.15);
}, [3, 1]);
room(20, paint({map: galWall}));
const signGal = box(2.6, 0.82, 0.1, paint({map: signTex('VERSI PUDAR?', 'ATAU ASLINYA', NAVY), emissive: '#ffffff', emissiveMap: signTex('VERSI PUDAR?', 'ATAU ASLINYA', NAVY), emissiveIntensity: 0.25}), [20, 3.55, -3.22], 0.04);
easel(18.35, -2.3, false, 4242, 1.0);
easel(21.65, -2.3, true, 4242, 1.0);
easel(20, -2.75, true, 31337, 0.72);
// spotlight galeri
for (const sx of [-1.65, 0, 1.65]) {
  cyl(0.03, 0.03, 0.5, M.dark, [20 + sx, 4.15, -1.6], [0.5, 0, 0]);
  cyl(0.13, 0.19, 0.3, M.dark, [20 + sx, 3.92, -1.75], [0.5, 0, 0]);
  cyl(0.15, 0.15, 0.04, M.lampGlow, [20 + sx, 3.82, -1.82], [0.5, 0, 0]);
  const spot = new THREE.PointLight('#ffd9a0', 10, 6, 1.8); spot.position.set(20 + sx, 3.7, -1.7); scene.add(spot);
}
for (const sx of [-1, 1]) { cyl(0.035, 0.035, 0.85, M.gold, [20 + sx * 1.7, 0.43, -0.55]); sph(0.07, M.gold, [20 + sx * 1.7, 0.9, -0.55]); }
const rope = cyl(0.028, 0.028, 3.4, paintOf(RED), [20, 0.82, -0.55], [0, 0, Math.PI / 2]);
const plant3 = plant(16.3, -2.7, 1.0);
const clock3 = clockUnit(23.2, 3.05, -3.24);
colorOrbs(20, 2.8, -1.4, 14);
L.dust(60, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#ffd9f2', 0.02, 0.35);

// ---------- karakter ----------
const concettaLooks = {seed: 71, hair: '#7a2e1d', top: GOLD, topShade: '#c07f24', apron: PURPLE, apronShade: '#5a1f6b',
                       hat: false, face: 'happy', holding: 'none', buttons: false, pants: '#1e7d5a', shoes: RED, longHair: true};
const visitorLooks = {seed: 83, hair: '#e3c878', top: '#1e9e5a', topShade: '#157347', apron: null, hat: false, face: 'smirk',
                      holding: 'none', buttons: false, zip: true, pants: '#7a4f26', shoes: '#f2f2f2'};
const researcherLooks = {seed: 89, hair: '#17131f', top: PINK, topShade: '#cf4f92', apron: null, hat: false, face: 'smirk',
                         holding: 'none', buttons: false, coat: true, pants: NAVY, shoes: '#f2f2f2', longHair: true};
const scientistLooks = {seed: 97, hair: '#4a4a55', top: BLUE, topShade: '#1d52a8', apron: null, hat: false, face: 'happy',
                        holding: 'none', buttons: false, coat: true, pants: '#2a2438', shoes: '#8a5426', stubble: true};
const concetta = L.person(concettaLooks, [0.55, 0, -0.55], 1.68, 0.16);
const visitor = L.person(visitorLooks, [-1.55, 0, -0.35], 1.8, 0.16);
const concettaGarden = L.person(concettaLooks, [-10.0, 0, -0.25], 1.68, 0.16);
const visitorGarden = L.person(visitorLooks, [-11.45, 0, -0.1], 1.8, 0.16);
const concettaLab = L.person(concettaLooks, [9.85, 0, -0.4], 1.68, 0.16);
const researcher = L.person(researcherLooks, [11.35, 0, -0.55], 1.7, 0.16);
const scientist = L.person(scientistLooks, [12.35, 0, -0.35], 1.76, 0.16);
const concettaGal = L.person(concettaLooks, [19.35, 0, -0.35], 1.68, 0.16);
const visitorGal = L.person(visitorLooks, [20.75, 0, -0.3], 1.8, 0.16);
const allPeople = [concetta, visitor, concettaGarden, visitorGarden, concettaLab, researcher, scientist, concettaGal, visitorGal];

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
  shots.push({from, to, fade, zoom, focusOn: () => lookB,
    camera(t, k) {
      const e = smooth(k);
      camera.position.set(...mix(camA, camB, e));
      camera.lookAt(...mix(lookA, lookB, e));
      for (const p of allPeople) L.face(p);
      if (actFn) actFn(t, k);
    }});
}
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i); shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
// 1 hook taman: daun/pohon warna, Concetta jalan masuk frame 0 bergerak
S(1, 0, 0.55, [-12.3, 1.7, 3.5], [-11.2, 1.55, 3.2], [-11.3, 1.3, -1.2], [-10.4, 1.15, -0.7], {start: 1.02, creep: 0.12},
  (t, k) => { concettaGarden.position.x = mix([-11.6], [-10.0], smooth(k))[0];
    pose(concettaGarden, t, {face: 'happy', walk: t * 8.5}); pose(visitorGarden, t, {face: 'smirk', phase: 2}); });
S(1, 0.55, 1, [-11.2, 1.55, 3.2], [-10.2, 1.45, 2.55], [-10.4, 1.15, -0.7], [-10.0, 1.2, -0.6], {start: 1.1, creep: 0.1, punches: [[lineAt(1).start + 2.4, 0.35, 0.4]]},
  (t) => { pose(concettaGarden, t, {face: 'happy', reach: [-11.3, 1.9, -1.6]}); pose(visitorGarden, t, {face: 'shock', phase: 2}); });
// 2 studio papan 100 juta crane
S(2, 0, 0.55, [-1.7, 1.3, 3.9], [-0.5, 2.5, 4.2], [-0.4, 1.15, -0.9], [0.3, 1.9, -1.6], {start: 0.94, creep: 0.06},
  (t) => { pose(concetta, t, {face: 'happy', wave: waveAt(t)}); pose(visitor, t, {face: 'shock', phase: 2}); });
S(2, 0.55, 1, [-0.5, 2.5, 4.2], [0.4, 1.55, 3.2], [0.3, 1.9, -1.6], [0.45, 1.15, -0.8], {start: 1.0, creep: 0.1, punches: [[lineAt(2).start + 2.6, 0.3, 0.4]]},
  (t) => { pose(concetta, t, {face: 'happy', reach: [1.7, 1.9, -2.0]}); pose(visitor, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4) * 0.5}); });
// 3 perkenalan Concetta melukis
S(3, 0, 1, [2.6, 1.6, 3.2], [1.5, 1.45, 2.8], [1.2, 1.15, -1.1], [0.9, 1.15, -0.9], {start: 1.05, creep: 0.12},
  (t) => { pose(concetta, t, {face: 'happy', lean: 4, reach: [1.55, 1.75, -2.05]}); pose(visitor, t, {face: 'happy', phase: 2}); });
// 4 lab monitor kerucut normal 3
S(4, 0, 0.55, [9.7, 1.8, 3.1], [8.9, 1.92, 1.6], [9.4, 1.5, -1.4], [8.6, 1.95, -2.35], {start: 1.06, creep: 0.06, punches: [[lineAt(4).start + 2.0, 0.55, 0.5]]},
  (t) => { pose(concettaLab, t, {face: 'happy'}); pose(researcher, t, {face: 'smirk', phase: 2, reach: [8.7, 1.95, -2.15]}); pose(scientist, t, {face: 'smirk', phase: 4}); });
S(4, 0.55, 1, [8.9, 1.92, 1.6], [10.3, 1.6, 3.4], [8.6, 1.95, -2.35], [10.5, 1.2, -0.8], {start: 1.55, creep: -0.45},
  (t) => { pose(concettaLab, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(researcher, t, {face: 'happy', phase: 2}); pose(scientist, t, {face: 'happy', phase: 4}); });
// 5 empat tipe extreme zoom mata raksasa
S(5, 0, 0.55, [10.3, 1.75, 2.2], [10.75, 1.78, 0.35], [10.6, 1.6, -1.5], [10.75, 1.75, -2.2], {start: 1.1, creep: 0.05, punches: [[lineAt(5).start + 2.2, 0.8, 0.55]]},
  (t) => { pose(concettaLab, t, {face: 'happy'}); pose(researcher, t, {face: 'shock', phase: 2}); pose(scientist, t, {face: 'shock', phase: 4}); });
S(5, 0.55, 1, [10.75, 1.78, 0.35], [10.2, 1.65, 3.6], [10.75, 1.75, -2.2], [10.55, 1.2, -0.8], {start: 1.9, creep: -0.7},
  (t) => { pose(concettaLab, t, {face: 'happy', wave: waveAt(t)}); pose(researcher, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4) * 0.5}); pose(scientist, t, {face: 'happy', phase: 4}); });
// 6 tetrakromasi papan lab crane
S(6, 0, 1, [8.4, 1.3, 3.9], [9.6, 2.5, 4.2], [9.6, 1.2, -0.9], [10.4, 1.9, -1.6], {start: 0.94, creep: 0.08, punches: [[lineAt(6).start + 2.4, 0.3, 0.4]]},
  (t) => { pose(concettaLab, t, {face: 'happy', wave: waveAt(t)}); pose(researcher, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); pose(scientist, t, {face: 'happy', phase: 4}); });
// 7 satu juta: studio lukisan pudar easel kiri
S(7, 0, 1, [-2.5, 1.6, 3.1], [-1.4, 1.45, 2.7], [-1.5, 1.15, -1.0], [-0.8, 1.15, -0.8], {start: 1.06, creep: 0.12},
  (t) => { pose(concetta, t, {face: 'smirk', reach: [-1.15, 1.6, -2.4]}); pose(visitor, t, {face: 'tired', phase: 2, tilt: 5}); });
// 8 seratus juta: easel utama vivid punch
S(8, 0, 0.55, [0.2, 1.55, 3.3], [1.2, 1.6, 2.2], [0.7, 1.2, -1.0], [1.5, 1.5, -1.7], {start: 1.06, creep: 0.08, punches: [[lineAt(8).start + 2.4, 0.65, 0.5]]},
  (t) => { pose(concetta, t, {face: 'happy', lean: 4, reach: [1.6, 1.9, -2.05]}); pose(visitor, t, {face: 'shock', phase: 2}); });
S(8, 0.55, 1, [1.2, 1.6, 2.2], [0.1, 1.6, 3.6], [1.5, 1.5, -1.7], [0.2, 1.2, -0.8], {start: 1.65, creep: -0.5},
  (t) => { pose(concetta, t, {face: 'happy', wave: waveAt(t)}); pose(visitor, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4)}); });
// 9 daun lapisan warna taman tracking
S(9, 0, 1, [-12.6, 1.65, 3.3], [-10.9, 1.5, 3.0], [-11.4, 1.2, -0.9], [-10.4, 1.15, -0.7], {start: 1.02, creep: 0.12, punches: [[lineAt(9).start + 2.2, 0.3, 0.4]]},
  (t) => { pose(concettaGarden, t, {face: 'happy', walk: t * 7.5, reach: [-12.2, 1.8, -1.7]}); pose(visitorGarden, t, {face: 'shock', phase: 2}); });
// 10 bayangan mosaik dolly rendah
S(10, 0, 0.55, [-12.5, 0.75, 2.7], [-11.7, 0.95, 2.2], [-11.5, 0.45, 0.2], [-11.3, 0.7, -0.2], {start: 1.12, creep: 0.1},
  (t) => { pose(concettaGarden, t, {face: 'happy', lean: 6, reach: [-11.4, 0.35, 0.45]}); pose(visitorGarden, t, {face: 'shock', phase: 2}); });
S(10, 0.55, 1, [-11.7, 0.95, 2.2], [-10.5, 1.6, 3.2], [-11.3, 0.7, -0.2], [-10.5, 1.15, -0.6], {start: 1.18, creep: -0.08},
  (t) => { pose(concettaGarden, t, {face: 'happy', wave: waveAt(t)}); pose(visitorGarden, t, {face: 'happy', phase: 2}); });
// 11 kulit semburat: studio dekat pengunjung
S(11, 0, 1, [-2.4, 1.55, 2.9], [-1.2, 1.45, 2.5], [-1.3, 1.15, -0.6], [-0.6, 1.15, -0.6], {start: 1.1, creep: 0.1, punches: [[lineAt(11).start + 1.9, 0.35, 0.4]]},
  (t) => { pose(concetta, t, {face: 'happy', lean: 3, reach: [-1.45, 1.45, -0.45]}); pose(visitor, t, {face: 'shock', phase: 2, tilt: -4}); });
// 12 lukisan berlebihan rak lukisan orbit
S(12, 0, 1, [1.9, 1.7, 3.3], [3.0, 1.55, 2.9], [2.2, 1.25, -1.2], [2.7, 1.25, -1.3], {start: 1.04, creep: 0.12},
  (t) => { pose(concetta, t, {face: 'happy', walk: t * 7}); pose(visitor, t, {face: 'shock', phase: 2}); });
// 13 melukis persis yang dilihat: palet + kanvas
S(13, 0, 0.55, [-0.9, 1.7, 2.6], [0.3, 1.55, 2.1], [0.1, 1.1, -1.2], [0.8, 1.3, -1.4], {start: 1.1, creep: 0.1},
  (t) => { pose(concetta, t, {face: 'happy', lean: 5, reach: [0.15, 0.95, -1.45]}); pose(visitor, t, {face: 'smirk', phase: 2}); });
S(13, 0.55, 1, [0.3, 1.55, 2.1], [1.3, 1.6, 2.7], [0.8, 1.3, -1.4], [1.2, 1.3, -1.3], {start: 1.14, creep: 0.08, punches: [[lineAt(13).start + 2.6, 0.35, 0.4]]},
  (t) => { pose(concetta, t, {face: 'happy', reach: [1.6, 1.95, -2.05]}); pose(visitor, t, {face: 'happy', phase: 2}); });
// 14 tes genetik 2012 lab meja peneliti
S(14, 0, 1, [11.0, 1.6, 3.2], [12.0, 1.5, 2.8], [11.5, 1.15, -0.8], [11.9, 1.15, -0.8], {start: 1.05, creep: 0.12, punches: [[lineAt(14).start + 1.7, 0.3, 0.4]]},
  (t) => { pose(concettaLab, t, {face: 'happy'}); pose(researcher, t, {face: 'happy', phase: 2, reach: [12.3, 0.95, -1.0]}); pose(scientist, t, {face: 'shock', phase: 4}); });
// 15 kromosom X monitor kerucut lagi zoom
S(15, 0, 0.55, [9.6, 1.85, 2.4], [8.75, 1.95, 0.7], [9.3, 1.6, -1.6], [8.6, 1.95, -2.35], {start: 1.08, creep: 0.05, punches: [[lineAt(15).start + 1.8, 0.7, 0.5]]},
  (t) => { pose(concettaLab, t, {face: 'happy'}); pose(researcher, t, {face: 'shock', phase: 2, reach: [8.9, 1.9, -2.15]}); pose(scientist, t, {face: 'happy', phase: 4}); });
S(15, 0.55, 1, [8.75, 1.95, 0.7], [10.2, 1.65, 3.5], [8.6, 1.95, -2.35], [10.5, 1.2, -0.8], {start: 1.75, creep: -0.6},
  (t) => { pose(concettaLab, t, {face: 'happy', wave: waveAt(t)}); pose(researcher, t, {face: 'happy', phase: 2}); pose(scientist, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); });
// 16 wilayah merah-hijau monitor spektrum
S(16, 0, 1, [11.6, 1.85, 2.7], [12.75, 1.95, 0.9], [12.2, 1.6, -1.6], [12.9, 1.95, -2.35], {start: 1.08, creep: 0.06, punches: [[lineAt(16).start + 1.5, 0.65, 0.5]]},
  (t) => { pose(concettaLab, t, {face: 'happy'}); pose(researcher, t, {face: 'smirk', phase: 2}); pose(scientist, t, {face: 'shock', phase: 4, reach: [12.8, 1.9, -2.15]}); });
// 17 beda yang kita lihat sama: spektrum zoom out ke orang
S(17, 0, 0.55, [12.75, 1.95, 0.9], [11.9, 1.7, 2.6], [12.9, 1.95, -2.35], [11.9, 1.3, -1.0], {start: 1.7, creep: -0.5},
  (t) => { pose(concettaLab, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(researcher, t, {face: 'shock', phase: 2}); pose(scientist, t, {face: 'shock', phase: 4}); });
S(17, 0.55, 1, [11.9, 1.7, 2.6], [10.4, 1.6, 3.4], [11.9, 1.3, -1.0], [10.6, 1.2, -0.8], {start: 1.18, creep: -0.04},
  (t) => { pose(concettaLab, t, {face: 'happy', lean: 3}); pose(researcher, t, {face: 'happy', phase: 2}); pose(scientist, t, {face: 'happy', phase: 4}); });
// 18 peneliti bertahun-tahun lab wide orbit mata
S(18, 0, 1, [8.2, 1.9, 3.9], [10.0, 1.8, 3.6], [9.8, 1.35, -1.2], [10.6, 1.35, -1.2], {start: 0.97, creep: 0.12, punches: [[lineAt(18).start + 2.0, 0.3, 0.4]]},
  (t) => { pose(concettaLab, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(researcher, t, {face: 'happy', phase: 2}); pose(scientist, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.4)}); });
// 19 versi pudar galeri lukisan kiri vs kanan
S(19, 0, 0.55, [17.6, 1.65, 3.4], [18.6, 1.55, 2.9], [18.4, 1.3, -1.4], [19.2, 1.25, -1.2], {start: 1.02, creep: 0.1},
  (t) => { pose(concettaGal, t, {face: 'smirk', reach: [18.35, 1.8, -2.15]}); pose(visitorGal, t, {face: 'tired', phase: 2, tilt: 5}); });
S(19, 0.55, 1, [18.6, 1.55, 2.9], [20.2, 1.6, 3.2], [19.2, 1.25, -1.2], [20.2, 1.3, -1.3], {start: 1.08, creep: 0.06, punches: [[lineAt(19).start + 2.0, 0.35, 0.4]]},
  (t) => { pose(concettaGal, t, {face: 'happy', reach: [21.6, 1.9, -2.15]}); pose(visitorGal, t, {face: 'shock', phase: 2}); });
// 20 penutup galeri extreme zoom out melambai
S(20, 0, 0.5, [19.2, 1.5, 2.7], [19.9, 1.6, 3.2], [19.9, 1.15, -0.9], [20.05, 1.2, -1.0], {start: 1.14, creep: 0.05, punches: [[lineAt(20).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(concettaGal, t, {face: 'happy', wave: waveAt(t)}); pose(visitorGal, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
S(20, 0.5, 1, [19.9, 1.6, 3.2], [20.0, 2.5, 5.3], [20.05, 1.2, -1.0], [20.0, 1.4, -1.3], {start: 1.18, creep: -0.42},
  (t) => { pose(concettaGal, t, {face: 'happy', wave: waveAt(t)}); pose(visitorGal, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });

function world(t) {
  iris.rotation.z = t * 0.6;
  eyeGroup.position.y = 1.75 + Math.sin(t * 1.8) * 0.05;
  const pulse = 1 + Math.sin(t * 4.2) * 0.03; monCones.scale.set(pulse, pulse, 1); monSpec.scale.set(pulse, pulse, 1);
  for (const c of [clock1, clock2, clock3]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  plant1.rotation.z = Math.sin(t * 1.4) * 0.02; plant2.rotation.z = Math.sin(t * 1.4 + 1) * 0.02; plant3.rotation.z = Math.sin(t * 1.4 + 2) * 0.02;
  tree1.rotation.z = Math.sin(t * 0.9) * 0.015; tree2.rotation.z = Math.sin(t * 0.9 + 1.3) * 0.015;
  flowers.forEach((f, i) => { f.rotation.z = Math.sin(t * 2.2 + i * 0.9) * 0.14; f.rotation.x = Math.cos(t * 1.9 + i) * 0.08; });
  orbs.forEach(o => { const u = o.userData;
    o.position.set(u.x + Math.sin(t * 0.9 + u.ph) * 0.22, u.y + Math.sin(t * 1.6 + u.ph * 2) * 0.18, u.z + Math.cos(t * 0.8 + u.ph) * 0.15); });
  mosaic.material.opacity = 0.7 + Math.sin(t * 2.4) * 0.2;
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.38, shots, captions: CAPTIONS, world});
