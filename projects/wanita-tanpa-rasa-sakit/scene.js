// Kesehatan: Wanita yang Tidak Bisa Merasakan Sakit Sama Sekali (Jo Cameron)
// Kit Sen Yapardın (patched: thin outline, glossy, articulated limbs), palette biru-teal-emas.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';

console.log('SCENE START');
const L = makeLook({bg: '#dcebf2', fog: '#dcebf2', fogDensity: 0.003, exposure: 1.18, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 41});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, at, mix, smooth, ease} = L;

// palette terbatas: navy, teal, emas, krem, aksen merah kecil
const NAVY = '#173a6e', TEAL = '#0e7c86', TEAL2 = '#2aa7b5', GOLD = '#e8a83c', CREAM = '#f4ead8', RED = '#d8362d', INK = '#43291c';
const M = {
  navy: paint({color: NAVY}), teal: paint({color: TEAL}), teal2: paint({color: TEAL2}),
  gold: paint({color: GOLD, metalness: 0.35, roughness: 0.28}), cream: paint({color: CREAM}),
  white: paint({color: '#f7f9fc', roughness: 0.25}), chrome: paint({color: '#c7d3de', metalness: 0.65, roughness: 0.22}),
  dark: paint({color: '#22304a', roughness: 0.4}), red: paint({color: RED}),
  wood: paint({color: '#c98d4e', roughness: 0.45}), leaf: paint({color: '#1e7d5a', roughness: 0.5}),
  glass: new THREE.MeshStandardMaterial({color: '#bfe6f2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);

// lights: key tegas buat shadow + fill + lampu hangat
scene.add(new THREE.HemisphereLight('#fff6e6', '#7d94ad', 1.2));
const sun = new THREE.DirectionalLight('#fff1d6', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#cfe8ff', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);

// ---------- textures ----------
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#c98d4e' : '#a96f35', (rnd() - 0.5) * 0.05); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
  }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 3); line(g, 0, i * t, w, i * t, 3); }
}, [5, 5]);
const wallTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#dcebf2'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 70, 60, 0.25);
  g.fillStyle = TEAL; g.fillRect(0, h * 0.78, w, h * 0.22);
  g.fillStyle = GOLD; g.fillRect(0, h * 0.76, w, 10);
  for (let i = 0; i <= 6; i++) line(g, i * w / 6, 0, i * w / 6, h * 0.76, 3);
}, [3, 1]);
const signTex = (word, sub, bg = NAVY, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = '900 150px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif';
  g.fillText(word, w / 2, sub ? h * 0.36 : h * 0.52);
  if (sub) { g.font = '900 64px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.76); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 10); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
// ---------- asset builders (bervolume, detail) ----------
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
function room(cx, wallMat) {
  add(new THREE.PlaneGeometry(11, 12), paint({map: floorTex, roughness: 0.22}), [cx, 0, 0.6], [-Math.PI / 2, 0, 0], false);
  box(11, 4.4, 0.24, wallMat, [cx, 2.2, -3.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx - 4.6, 2.2, -0.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx + 4.6, 2.2, -0.4], 0.02);
  box(11, 0.22, 9.4, M.cream, [cx, 4.42, -0.4], 0.02);
  // lampu langit-langit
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
function plant(x, z, s = 1) {
  cyl(0.3 * s, 0.23 * s, 0.52 * s, M.white, [x, 0.26 * s, z]);
  cyl(0.31 * s, 0.31 * s, 0.09 * s, M.gold, [x, 0.5 * s, z]);
  cyl(0.035 * s, 0.05 * s, 0.8 * s, paint({color: '#5a4028'}), [x, 0.85 * s, z]);
  const leaves = new THREE.Group(); leaves.position.set(x, 1.25 * s, z); scene.add(leaves);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, leaf = sph(0.3 * s, i % 3 ? M.leaf : paint({color: '#2fae72', roughness: 0.35}),
      [Math.cos(a) * 0.3 * s, (i % 4) * 0.16 * s, Math.sin(a) * 0.3 * s], [0.55, 1.15, 0.22]);
    leaf.rotation.set(Math.sin(a) * 0.7, a, Math.cos(a) * 0.7); leaves.add(leaf); leaf.position.set(Math.cos(a) * 0.3 * s, (i % 4) * 0.16 * s, Math.sin(a) * 0.3 * s);
  }
  return leaves;
}
function bed(x, z, blanket = TEAL) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const B = (w, h, d, mat, at, r = 0.04, rot) => { const m = box(w, h, d, mat, [0, 0, 0], r, rot); m.position.set(...at); g.add(m); return m; };
  B(1.05, 0.16, 2.3, M.white, [0, 0.72, 0], 0.06);
  B(0.95, 0.14, 1.5, paint({color: blanket, roughness: 0.5}), [0, 0.84, 0.32], 0.07);
  B(0.7, 0.16, 0.45, M.cream, [0, 0.88, -0.82], 0.08);
  B(1.0, 0.5, 0.09, M.teal2, [0, 0.95, -1.16], 0.04); B(1.0, 0.42, 0.09, M.teal2, [0, 0.9, 1.16], 0.04);
  for (const sx of [-1, 1]) { B(0.05, 0.05, 1.1, M.chrome, [sx * 0.56, 1.02, 0.1], 0.02);
    for (const dz of [-0.4, 0.6]) B(0.045, 0.3, 0.045, M.chrome, [sx * 0.56, 0.86, dz], 0.015); }
  B(0.8, 0.34, 1.7, M.navy, [0, 0.38, 0], 0.05);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const wheel = cyl(0.11, 0.11, 0.07, M.dark, [0, 0, 0], [0, 0, Math.PI / 2]); wheel.position.set(sx * 0.42, 0.11, sz * 0.85); g.add(wheel);
  }
  return g;
}
function monitor(x, y, z, screen, w = 1.25) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const frame = box(w, w * 0.82, 0.09, M.dark, [0, 0, 0], 0.04); g.add(frame);
  const scr = add(new THREE.PlaneGeometry(w * 0.92, w * 0.74),
    new THREE.MeshBasicMaterial({map: screen, toneMapped: false}), [0, 0, 0.055], [0, 0, 0], false); g.add(scr);
  const dotM = sph(0.028, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [w * 0.42, -w * 0.36, 0.06]); g.add(dotM);
  return g;
}
function desk(x, z) {
  box(1.9, 0.09, 0.85, M.wood, [x, 0.78, z], 0.03);
  for (const sx of [-1, 1]) { box(0.55, 0.72, 0.75, M.white, [x + sx * 0.62, 0.38, z], 0.03);
    for (let i = 0; i < 3; i++) { box(0.46, 0.03, 0.03, M.gold, [x + sx * 0.62, 0.2 + i * 0.22, z + 0.39], 0.01); } }
  box(0.62, 0.05, 0.24, M.white, [x - 0.3, 0.85, z + 0.18], 0.015);
  box(0.34, 0.03, 0.46, M.cream, [x + 0.45, 0.84, z + 0.1], 0.01, [0, 0.3, 0]);
  cyl(0.07, 0.06, 0.16, M.red, [x + 0.78, 0.9, z - 0.2]);
}
function cabinet(x, z) {
  box(1.0, 2.1, 0.45, M.white, [x, 1.05, z], 0.04);
  box(1.06, 0.1, 0.5, M.navy, [x, 2.14, z], 0.03);
  for (const sx of [-1, 1]) {
    add(new THREE.PlaneGeometry(0.4, 1.8), M.glass, [x + sx * 0.24, 1.05, z + 0.235], [0, 0, 0], false);
    box(0.04, 0.5, 0.04, M.chrome, [x + sx * 0.05, 1.05, z + 0.26], 0.015);
  }
  for (let r = 0; r < 4; r++) { box(0.9, 0.04, 0.38, M.teal2, [x, 0.32 + r * 0.48, z], 0.01);
    for (let i = 0; i < 5; i++) { const bx = x - 0.34 + i * 0.17;
      cyl(0.05, 0.05, 0.24, paint({color: [TEAL2, '#ffffff', GOLD, NAVY, RED][(r + i) % 5], roughness: 0.25}), [bx, 0.47 + r * 0.48, z]);
      cyl(0.032, 0.032, 0.06, M.dark, [bx, 0.62 + r * 0.48, z]); } }
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const rim = cyl(0.42, 0.42, 0.09, M.navy, [0, 0, 0], [Math.PI / 2, 0, 0], 40); g.add(rim);
  const face = cyl(0.37, 0.37, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40); g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    const tick = box(0.035, 0.09, 0.03, M.navy, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0.07], 0.01, [0, 0, -a]); g.add(tick); }
  const hour = box(0.05, 0.2, 0.03, M.navy, [0, 0.07, 0.08], 0.01); g.add(hour);
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  const minHand = box(0.04, 0.3, 0.025, M.teal, [0, 0.11, 0], 0.01); min.add(minHand);
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  const secHand = box(0.018, 0.33, 0.02, M.red, [0, 0.1, 0], 0.008); sec.add(secHand);
  const pin = sph(0.045, M.gold, [0, 0, 0.11]); g.add(pin);
  return {min, sec};
}
function bench(x, z, cols = [TEAL, '#f4ead8', NAVY]) {
  for (let i = 0; i < 3; i++) {
    box(0.62, 0.16, 0.6, paint({color: cols[i], roughness: 0.4}), [x - 0.66 + i * 0.66, 0.52, z], 0.07);
    box(0.62, 0.62, 0.16, paint({color: cols[i], roughness: 0.4}), [x - 0.66 + i * 0.66, 0.92, z - 0.26], 0.07, [-0.12, 0, 0]);
  }
  for (const sx of [-1, 1]) { box(0.08, 0.08, 0.62, M.wood, [x + sx * 1.05, 0.78, z], 0.03);
    cyl(0.035, 0.035, 0.5, M.chrome, [x + sx * 1.0, 0.25, z + 0.22]); cyl(0.035, 0.035, 0.5, M.chrome, [x + sx * 1.0, 0.25, z - 0.22]); }
}
function sofa(x, z) {
  box(2.3, 0.5, 0.95, paint({color: '#8e2434', roughness: 0.45}), [x, 0.45, z], 0.12);
  box(2.3, 0.85, 0.28, paint({color: '#8e2434', roughness: 0.45}), [x, 0.95, z - 0.36], 0.12);
  for (const sx of [-1, 1]) box(0.34, 0.42, 0.95, paint({color: '#a92c40', roughness: 0.45}), [x + sx * 1.12, 0.82, z], 0.12);
  for (const [dx, c] of [[-0.55, GOLD], [0.05, CREAM], [0.62, NAVY]])
    box(0.48, 0.48, 0.16, paint({color: c, roughness: 0.55}), [x + dx, 0.88, z - 0.18], 0.1, [-0.15, dx * 0.2, dx * 0.12]);
  box(0.7, 0.08, 0.9, paint({color: '#e9f2ee', roughness: 0.8}), [x + 0.85, 0.74, z + 0.05], 0.04, [0, 0.15, 0]);
}

// tekstur khusus topik: skala nyeri + DNA
const painTex = tex(768, 768, (g, w, h) => {
  const grd = g.createRadialGradient(w/2, h/2, 60, w/2, h/2, w/2);
  grd.addColorStop(0, '#0d2c52'); grd.addColorStop(1, '#061a33'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#9fe8ff';
  g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('SKALA NYERI', w/2, 92);
  for (let i = 0; i < 10; i++) {
    const x = 84 + i * 62, bh = 70 + i * 38;
    g.fillStyle = i === 0 ? '#51ff9a' : (i < 4 ? '#2aa7b5' : (i < 7 ? '#e8a83c' : '#d8362d'));
    g.fillRect(x, h - 150 - bh, 44, bh);
    g.fillStyle = '#ffffff'; g.font = '900 40px "DejaVu Sans",sans-serif'; g.fillText(String(i + 1), x + 22, h - 92);
  }
  g.strokeStyle = '#51ff9a'; g.lineWidth = 12; g.beginPath(); g.arc(106, h - 255, 58, 0, 7); g.stroke();
  g.fillStyle = '#51ff9a'; g.font = '900 64px "DejaVu Sans",sans-serif'; g.fillText('1', 106, h - 232);
});
const dnaTex = tex(768, 768, (g, w, h) => {
  const grd = g.createRadialGradient(w/2, h/2, 60, w/2, h/2, w/2);
  grd.addColorStop(0, '#0d2c52'); grd.addColorStop(1, '#061a33'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(80,200,230,0.22)'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); }
  for (let i = 0; i <= 40; i++) {
    const y = 90 + i * 15, x1 = w/2 + Math.sin(i * 0.55) * 150, x2 = w/2 - Math.sin(i * 0.55) * 150;
    g.strokeStyle = i % 2 ? '#e8a83c' : '#2aa7b5'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
    g.fillStyle = '#39c2e8'; g.beginPath(); g.arc(x1, y, 17, 0, 7); g.fill();
    g.fillStyle = '#ffb7c9'; g.beginPath(); g.arc(x2, y, 17, 0, 7); g.fill();
  }
  g.fillStyle = '#9fe8ff'; g.font = '900 52px "DejaVu Sans",sans-serif'; g.textAlign = 'center';
  g.fillText('DNA · FAAH-OUT', w/2, 66);
});
const posterTex = tex(512, 768, (g, w, h) => {
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, w, h);
  g.fillStyle = RED; g.fillRect(w/2 - 34, 70, 68, 200); g.fillRect(w/2 - 100, 136, 200, 68);
  g.textAlign = 'center'; g.fillStyle = NAVY;
  g.font = '900 66px "Arial Black","DejaVu Sans",sans-serif'; g.fillText('TANPA', w/2, 400);
  g.fillStyle = TEAL; g.fillText('SAKIT', w/2, 478);
  line(g, 12, 12, w - 12, 12, 7); line(g, w - 12, 12, w - 12, h - 12, 9); line(g, w - 12, h - 12, 12, h - 12, 7); line(g, 12, h - 12, 12, 12, 7);
});
function stove(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const B = (w, h, d, mat, at, r = 0.04, rot) => { const m = box(w, h, d, mat, [0, 0, 0], r, rot); m.position.set(...at); g.add(m); return m; };
  B(1.25, 0.92, 0.85, M.white, [0, 0.46, 0], 0.05);
  B(1.3, 0.09, 0.9, M.dark, [0, 0.96, 0], 0.03);
  B(0.95, 0.55, 0.05, M.glass, [0, 0.42, 0.44], 0.02);
  B(1.0, 0.06, 0.06, M.chrome, [0, 0.78, 0.47], 0.02);
  for (let i = 0; i < 4; i++) { const k = cyl(0.055, 0.055, 0.06, i === 1 ? M.red : M.navy, [0, 0, 0], [Math.PI / 2, 0, 0]); k.position.set(-0.42 + i * 0.28, 0.86, 0.45); g.add(k); }
  const flames = [];
  for (const [dx, dz] of [[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.22], [0.32, 0.22]]) {
    const ring = cyl(0.19, 0.21, 0.045, M.dark, [0, 0, 0]); ring.position.set(dx, 1.02, dz); g.add(ring);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
      const f = sph(0.055, new THREE.MeshBasicMaterial({color: i % 2 ? '#39c2e8' : '#7fe0ff', toneMapped: false}), [0, 0, 0], [0.7, 1.7, 0.7]);
      f.position.set(dx + Math.cos(a) * 0.13, 1.1, dz + Math.sin(a) * 0.13); g.add(f); flames.push(f); }
  }
  const pot = cyl(0.3, 0.26, 0.34, M.chrome, [0, 0, 0]); pot.position.set(0.32, 1.22, -0.2); g.add(pot);
  const lid = cyl(0.32, 0.32, 0.06, M.teal2, [0, 0, 0]); lid.position.set(0.32, 1.42, -0.2); g.add(lid);
  const knob = sph(0.07, M.dark, [0, 0, 0]); knob.position.set(0.32, 1.5, -0.2); g.add(knob);
  const kettle = sph(0.17, M.red, [0, 0, 0], [1, 0.85, 1]); kettle.position.set(-0.32, 1.16, 0.22); g.add(kettle);
  const spout = cyl(0.035, 0.06, 0.22, M.red, [0, 0, 0], [0, 0, -0.8]); spout.position.set(-0.15, 1.22, 0.22); g.add(spout);
  const handle = add(new THREE.TorusGeometry(0.13, 0.028, 12, 24, Math.PI), M.dark, [0, 0, 0]); handle.position.set(-0.32, 1.28, 0.22); g.add(handle);
  const klid = cyl(0.09, 0.11, 0.05, M.dark, [0, 0, 0]); klid.position.set(-0.32, 1.31, 0.22); g.add(klid);
  return {g, flames};
}
function dnaHelix(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  for (let i = 0; i <= 26; i++) {
    const yy = -1.05 * s + i * 0.082 * s, a = i * 0.52;
    const p1 = [Math.cos(a) * 0.42 * s, yy, Math.sin(a) * 0.42 * s];
    const p2 = [-Math.cos(a) * 0.42 * s, yy, -Math.sin(a) * 0.42 * s];
    const b1 = sph(0.11 * s, paint({color: '#39c2e8', roughness: 0.18}), [0, 0, 0]); b1.position.set(...p1); g.add(b1);
    const b2 = sph(0.11 * s, paint({color: '#f2a7bb', roughness: 0.18}), [0, 0, 0]); b2.position.set(...p2); g.add(b2);
    if (i % 2 === 0) { const rung = cyl(0.032 * s, 0.032 * s, 0.84 * s, i % 4 ? M.gold : M.teal2, [0, 0, 0], [0, 0, Math.PI / 2]);
      rung.position.set(0, yy, 0); rung.rotation.y = -a; g.add(rung); }
  }
  return g;
}
function testTubes(x, z) {
  box(1.5, 0.09, 0.5, M.wood, [x, 0.78, z], 0.03);
  for (const sx of [-1, 1]) box(0.09, 0.78, 0.45, M.navy, [x + sx * 0.65, 0.39, z], 0.02);
  const cols = ['#39c2e8', '#f2a7bb', GOLD, TEAL2, RED, '#51ff9a'];
  for (let i = 0; i < 6; i++) {
    const tx = x - 0.55 + i * 0.22;
    cyl(0.07, 0.055, 0.52, M.glass, [tx, 1.1, z]);
    cyl(0.058, 0.048, 0.3 + (i % 3) * 0.07, paint({color: cols[i], roughness: 0.15}), [tx, 0.98 + (i % 3) * 0.035, z]);
    sph(0.045, paint({color: cols[i], roughness: 0.2}), [tx, 1.42 + (i % 3) * 0.06, z]);
  }
}
function pillBottle(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const body = cyl(0.3 * s, 0.3 * s, 0.85 * s, M.white, [0, 0, 0]); body.position.y = 0.43 * s; g.add(body);
  const cap = cyl(0.32 * s, 0.32 * s, 0.2 * s, M.teal, [0, 0, 0]); cap.position.y = 0.95 * s; g.add(cap);
  const label = box(0.44 * s, 0.4 * s, 0.03, M.gold, [0, 0, 0], 0.01); label.position.set(0, 0.45 * s, 0.3 * s); g.add(label);
  const c1 = box(0.09 * s, 0.28 * s, 0.035, M.red, [0, 0, 0], 0.01); c1.position.set(0, 0.45 * s, 0.325 * s); g.add(c1);
  const c2 = box(0.28 * s, 0.09 * s, 0.035, M.red, [0, 0, 0], 0.01); c2.position.set(0, 0.45 * s, 0.325 * s); g.add(c2);
  return g;
}

// ---------- AREA 1: dapur (x=0) ----------
const kitchenWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e8f3ef'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 60, 60, 0.25);
  g.fillStyle = TEAL; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = GOLD; g.fillRect(0, h * 0.76, w, 10);
  for (let i = 0; i <= 8; i++) line(g, i * w / 8, 0, i * w / 8, h * 0.76, 3);
  for (let i = 0; i <= 3; i++) line(g, 0, i * h * 0.25, w, i * h * 0.25, 3);
}, [3, 1]);
room(0, paint({map: kitchenWall}));
windowUnit(-3.0, 2.35, -3.24);
const signScot = box(2.3, 0.82, 0.1, paint({map: signTex('SKOTLANDIA', 'JO CAMERON'), emissive: '#ffffff', emissiveMap: signTex('SKOTLANDIA', 'JO CAMERON'), emissiveIntensity: 0.25}), [0.2, 3.55, -3.22], 0.04);
add(new THREE.PlaneGeometry(0.85, 1.28), paint({map: posterTex}), [3.1, 2.3, -3.26], [0, 0, 0], false);
box(0.95, 1.38, 0.06, M.wood, [3.1, 2.3, -3.3], 0.02);
const stove1 = stove(1.55, -2.35);
box(2.4, 0.1, 0.95, M.wood, [-1.35, 0.92, -2.5], 0.03);
box(2.3, 0.85, 0.85, M.teal, [-1.35, 0.45, -2.55], 0.04);
for (let i = 0; i < 3; i++) box(0.62, 0.62, 0.04, M.teal2, [-2.05 + i * 0.72, 0.45, -2.1], 0.02);
cyl(0.34, 0.3, 0.22, M.chrome, [-1.9, 1.08, -2.5]);
box(0.5, 0.04, 0.34, M.cream, [-0.85, 0.99, -2.45], 0.01, [0, 0.25, 0]);
box(0.42, 0.07, 0.09, M.chrome, [-0.6, 1.02, -2.35], 0.02, [0, -0.5, 0]);
box(0.95, 2.25, 0.8, M.chrome, [3.75, 1.13, -2.7], 0.06);
box(0.85, 0.05, 0.05, M.dark, [3.75, 1.62, -2.28], 0.01);
cyl(0.035, 0.035, 0.55, M.dark, [3.42, 1.15, -2.26]);
const clock1 = clockUnit(-1.7, 3.05, -3.24);
const plant1 = plant(-3.95, -2.65, 1.0);
bench(3.55, -1.15, [GOLD, TEAL, NAVY]);
L.dust(70, [-3.5, 0.3, -3], [3.5, 3.4, 1.5], '#ffe9bb', 0.02, 0.4);

// ---------- AREA 2: rumah (x=-10) ----------
const homeWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#cfe0c3'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 60, 60, 0.25);
  g.fillStyle = '#8e2434'; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#5a7d4f'; g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
room(-10, paint({map: homeWall}));
windowUnit(-12.8, 2.35, -3.24);
sofa(-10.7, -2.45);
cyl(1.45, 1.45, 0.035, paint({color: NAVY, roughness: 0.7}), [-10.4, 0.02, -0.5], [0, 0, 0], 44);
cyl(1.15, 1.15, 0.04, paint({color: GOLD, roughness: 0.7}), [-10.4, 0.025, -0.5], [0, 0, 0], 44);
box(1.25, 0.09, 0.65, M.wood, [-10.4, 0.42, -0.55], 0.03);
for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.035, 0.035, 0.4, M.dark, [-10.4 + sx * 0.52, 0.2, -0.55 + sz * 0.24]);
cyl(0.09, 0.07, 0.2, M.teal2, [-10.75, 0.57, -0.55]);
box(0.4, 0.07, 0.3, M.red, [-10.05, 0.5, -0.5], 0.02, [0, 0.4, 0]);
const lampPole = cyl(0.035, 0.035, 1.55, M.gold, [-8.55, 0.78, -2.2]);
cyl(0.3, 0.34, 0.07, M.navy, [-8.55, 0.04, -2.2]);
add(new THREE.CylinderGeometry(0.3, 0.42, 0.55, 30, 1, true), M.lampGlow, [-8.55, 1.78, -2.2]);
const lampLight = new THREE.PointLight('#ffd9a0', 14, 7, 1.8); lampLight.position.set(-8.55, 1.75, -2.0); scene.add(lampLight);
for (let i = 0; i < 3; i++) {
  box(0.62, 0.78, 0.06, M.wood, [-11.9 + i * 0.85, 2.85, -3.26], 0.02);
  const ph = tex(256, 320, (g, w, h) => { g.fillStyle = ['#bfe6f2', '#ffe9b8', '#c9ecd8'][i]; g.fillRect(0, 0, w, h);
    g.fillStyle = TEAL; g.beginPath(); g.arc(w * 0.38, h * 0.42, 34, 0, 7); g.fill();
    g.fillStyle = GOLD; g.beginPath(); g.arc(w * 0.62, h * 0.46, 28, 0, 7); g.fill();
    g.fillStyle = NAVY; g.fillRect(w * 0.2, h * 0.62, w * 0.6, h * 0.3); });
  add(new THREE.PlaneGeometry(0.5, 0.66), paint({map: ph}), [-11.9 + i * 0.85, 2.85, -3.22], [0, 0, 0], false);
}
const plant3 = plant(-13.9, -2.6, 1.1);
const clock3 = clockUnit(-8.3, 3.05, -3.24);
L.dust(60, [-13.5, 0.3, -3], [-7, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- AREA 3: rumah sakit (x=10) ----------
const rsWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#e6def2'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 60, 60, 0.25);
  g.fillStyle = '#6b4fa1'; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = GOLD; g.fillRect(0, h * 0.76, w, 10);
  for (let i = 0; i <= 6; i++) line(g, i * w / 6, 0, i * w / 6, h * 0.76, 3);
}, [3, 1]);
room(10, paint({map: rsWall}));
const signRS = box(2.2, 0.82, 0.1, paint({map: signTex('65 TAHUN', 'BARU KETAHUAN'), emissive: '#ffffff', emissiveMap: signTex('65 TAHUN', 'BARU KETAHUAN'), emissiveIntensity: 0.25}), [10, 3.55, -3.22], 0.04);
bed(8.35, -1.55);
const opLampArm = cyl(0.045, 0.045, 1.1, M.chrome, [8.35, 3.75, -1.55]);
const opLamp = cyl(0.62, 0.78, 0.28, M.white, [8.35, 3.12, -1.55], [0, 0, 0], 36);
cyl(0.5, 0.62, 0.1, M.lampGlow, [8.35, 2.96, -1.55], [0, 0, 0], 36);
const monPain = monitor(11.15, 1.95, -2.3, painTex, 1.45);
cyl(0.05, 0.05, 1.3, M.chrome, [11.15, 0.65, -2.3]); cyl(0.36, 0.42, 0.09, M.navy, [11.15, 0.05, -2.3]);
cabinet(13.55, -2.85);
desk(12.35, -1.15);
const pill1 = pillBottle(12.0, 0.83, -1.15, 0.62);
const plant2 = plant(7.0, -2.7, 0.95);
const clock2 = clockUnit(12.35, 3.05, -3.24);
bench(13.3, -1.1, [TEAL, CREAM, NAVY]);
L.dust(60, [7, 0.3, -3], [13.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- AREA 4: laboratorium DNA (x=20) ----------
const labWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#16283f'; g.fillRect(0, 0, w, h); brush(g, w, h, '#2aa7b5', 50, 60, 0.18);
  g.fillStyle = TEAL; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = '#0e1a2c'; g.fillRect(0, h * 0.83, w, h * 0.17);
  g.fillStyle = 'rgba(159,232,255,0.5)';
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 173) % w, (i * 97) % (h * 0.7), 3, 0, 7); g.fill(); }
}, [3, 1]);
room(20, paint({map: labWall}));
windowUnit(17.4, 2.35, -3.24); windowUnit(22.6, 2.35, -3.24);
const signDNA = box(2.3, 0.82, 0.1, paint({map: signTex('FAAH-OUT', 'MUTASI LANGKA'), emissive: '#ffffff', emissiveMap: signTex('FAAH-OUT', 'MUTASI LANGKA'), emissiveIntensity: 0.25}), [20, 3.55, -3.22], 0.04);
const helixStand = cyl(0.05, 0.05, 0.5, M.gold, [20, 0.25, -2.15]);
cyl(0.55, 0.65, 0.1, M.navy, [20, 0.05, -2.15]);
const helix = dnaHelix(20, 1.85, -2.15, 1.15);
const monDNA = monitor(17.85, 1.95, -2.35, dnaTex, 1.35);
cyl(0.05, 0.05, 1.3, M.chrome, [17.85, 0.65, -2.35]); cyl(0.36, 0.42, 0.09, M.navy, [17.85, 0.05, -2.35]);
testTubes(22.35, -2.35);
testTubes(22.35, -1.35);
const pillBig = pillBottle(18.35, 0, -1.15, 1.25);
cabinet(23.9, -2.9);
const plant4 = plant(16.2, -2.7, 1.0);
const clock4 = clockUnit(22.9, 3.05, -3.24);
L.dust(60, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- karakter stickman glossy ----------
const joLooks = {seed: 47, hair: '#8f8f96', top: '#8e2434', topShade: '#641826', apron: '#f4ead8', apronShade: '#d9c9a8', hat: false, face: 'happy',
                 holding: 'none', buttons: true, pants: '#5a4028', shoes: '#22304a'};
const doctorLooks = {seed: 59, hair: '#a96f35', top: '#12808e', topShade: '#0d6672', apron: null, hat: false, face: 'smirk',
                     holding: 'none', buttons: false, coat: true, pants: NAVY, shoes: '#f2f2f2', longHair: true};
const husbandLooks = {seed: 53, hair: '#1c1c22', top: NAVY, topShade: '#0f2748', apron: null, hat: false, face: 'smirk',
                      holding: 'none', buttons: false, zip: true, pants: NAVY, shoes: '#8a5426', stubble: true};
const kidLooks = {seed: 17, hair: '#5a3a24', top: RED, topShade: '#a92820', apron: null, hat: false, face: 'happy',
                  holding: 'none', buttons: false, pants: TEAL, shoes: '#f2f2f2'};
const jo = L.person(joLooks, [0.35, 0, -0.85], 1.66, 0.16);
const husband = L.person(husbandLooks, [-2.35, 0, -0.35], 1.78, 0.16);
const joHome = L.person(joLooks, [-10.15, 0, 0.05], 1.66, 0.16);
const husbandHome = L.person(husbandLooks, [-11.35, 0, -0.1], 1.78, 0.16);
const kid = L.person(kidLooks, [-9.25, 0, 0.15], 1.12, 0.16);
const joRS = L.person(joLooks, [9.75, 0, -0.35], 1.66, 0.16);
const doctor = L.person(doctorLooks, [11.0, 0, -0.55], 1.7, 0.16);
const joLab = L.person(joLooks, [19.1, 0, -0.4], 1.66, 0.16);
const scientist = L.person({...doctorLooks, seed: 23, hair: '#2e1f16'}, [21.15, 0, -0.55], 1.7, 0.16);
const allPeople = [jo, husband, joHome, husbandHome, kid, joRS, doctor, joLab, scientist];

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
// 1 hook dapur: tracking Jo jalan ke kompor, tangan nempel
S(1, 0, 0.55, [-1.9, 1.55, 3.4], [-0.6, 1.4, 3.15], [-1.0, 1.05, -0.8], [0.2, 1.05, -0.85], {start: 1.0, creep: 0.12},
  (t, k) => { jo.position.x = mix([-1.5], [0.35], smooth(k))[0]; pose(jo, t, {face: 'happy', walk: t * 8.5, phase: 0}); pose(husband, t, {face: 'smirk', phase: 2}); });
S(1, 0.55, 1, [-0.6, 1.4, 3.15], [0.55, 1.3, 2.5], [0.2, 1.05, -0.85], [0.85, 1.05, -1.3], {start: 1.12, creep: 0.1, punches: [[lineAt(1).start + 2.6, 0.3, 0.35]]},
  (t) => { pose(jo, t, {face: 'happy', lean: 4, reach: [1.45, 1.12, -2.05]}); pose(husband, t, {face: 'shock', phase: 2, lean: -3}); });
// 2 extreme zoom kompor + wajah tenang
S(2, 0, 0.5, [0.55, 1.3, 2.5], [1.15, 1.35, 0.9], [0.85, 1.05, -1.3], [1.5, 1.08, -2.3], {start: 1.12, creep: 0.08, punches: [[lineAt(2).start + 1.2, 0.7, 0.5]]},
  (t) => { pose(jo, t, {face: 'happy', lean: 4, reach: [1.45, 1.12, -2.05]}); pose(husband, t, {face: 'shock', phase: 2}); });
S(2, 0.5, 1, [1.15, 1.35, 0.9], [0.1, 1.5, 3.3], [1.5, 1.08, -2.3], [0.1, 1.15, -0.85], {start: 1.85, creep: -0.7},
  (t) => { pose(jo, t, {face: 'happy', wave: waveAt(t)}); pose(husband, t, {face: 'shock', phase: 2, wave: waveAt(t + 0.4) * 0.5}); });
// 3 papan Skotlandia crane
S(3, 0, 1, [-1.6, 1.25, 3.8], [-0.4, 2.55, 4.3], [-0.3, 1.1, -0.85], [0.2, 1.9, -1.6], {start: 0.92, creep: 0.06},
  (t) => { pose(jo, t, {face: 'happy', wave: waveAt(t)}); pose(husband, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// 4 luka tanpa sadar: meja dapur, suami kaget
S(4, 0, 0.55, [-2.7, 1.6, 3.2], [-1.5, 1.45, 2.9], [-1.5, 1.05, -0.8], [-0.7, 1.05, -0.85], {start: 1.05, creep: 0.12},
  (t) => { pose(jo, t, {face: 'happy', lean: 4, reach: [-0.7, 1.0, -2.3]}); pose(husband, t, {face: 'shock', phase: 2}); });
S(4, 0.55, 1, [-1.5, 1.45, 2.9], [-0.3, 1.35, 2.45], [-0.7, 1.05, -0.85], [0.25, 1.15, -0.85], {start: 1.12, creep: 0.1, punches: [[lineAt(4).start + 2.4, 0.3, 0.4]]},
  (t) => { pose(jo, t, {face: 'happy', tilt: 4}); pose(husband, t, {face: 'shock', phase: 2, lean: -4}); });
// 5 bau gosong: zoom kompor asap lalu wajah
S(5, 0, 0.5, [0.3, 1.5, 2.9], [1.1, 1.4, 1.2], [0.6, 1.1, -1.2], [1.5, 1.1, -2.3], {start: 1.08, creep: 0.08, punches: [[lineAt(5).start + 2.2, 0.65, 0.5]]},
  (t) => { pose(jo, t, {face: 'smirk', lean: 5, reach: [1.45, 1.12, -2.05]}); pose(husband, t, {face: 'shock', phase: 2}); });
S(5, 0.5, 1, [1.1, 1.4, 1.2], [0.2, 1.55, 3.2], [1.5, 1.1, -2.3], [0.1, 1.2, -0.85], {start: 1.8, creep: -0.65},
  (t) => { pose(jo, t, {face: 'happy', tilt: -4}); pose(husband, t, {face: 'tired', phase: 2, tilt: 5}); });
// 6 kecil patah lengan: rumah, anak + Jo tenang
S(6, 0, 0.55, [-12.4, 1.55, 3.2], [-11.1, 1.4, 2.9], [-11.0, 1.0, -0.7], [-10.3, 1.0, -0.6], {start: 1.05, creep: 0.12},
  (t) => { pose(joHome, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(husbandHome, t, {face: 'shock', phase: 1.4}); pose(kid, t, {face: 'tired', phase: 2.8, lean: 6, reachL: [-9.6, 0.55, -0.1]}); });
S(6, 0.55, 1, [-11.1, 1.4, 2.9], [-10.2, 1.35, 2.45], [-10.3, 1.0, -0.6], [-9.9, 1.05, -0.4], {start: 1.12, creep: 0.1},
  (t) => { pose(joHome, t, {face: 'happy', lean: 3}); pose(kid, t, {face: 'smirk', phase: 2.8, bob: -Math.abs(Math.sin(t * 5)) * 16}); pose(husbandHome, t, {face: 'shock', phase: 1.4}); });
// 7 merasa normal: orbit sofa
S(7, 0, 1, [-8.6, 1.7, 3.2], [-10.2, 1.5, 3.5], [-10.2, 1.0, -0.9], [-10.4, 1.05, -0.9], {start: 1.05, creep: 0.1},
  (t) => { pose(joHome, t, {face: 'happy', walk: t * 7}); pose(husbandHome, t, {face: 'happy', phase: 1.4}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 22}); });
// 8 menikah dua anak: tracking keluarga
S(8, 0, 1, [-12.6, 1.6, 3.3], [-10.6, 1.45, 3.1], [-11.2, 1.05, -0.9], [-10.4, 1.05, -0.8], {start: 1.0, creep: 0.12, punches: [[lineAt(8).start + 1.8, 0.2, 0.4]]},
  (t) => { pose(joHome, t, {face: 'happy', wave: waveAt(t)}); pose(husbandHome, t, {face: 'happy', phase: 1.4, wave: waveAt(t + 0.4)}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });
// 9 usia 65 RS: crane papan
S(9, 0, 0.55, [8.2, 1.3, 3.9], [9.3, 2.4, 4.2], [9.4, 1.15, -0.8], [10, 1.85, -1.5], {start: 0.94, creep: 0.06},
  (t) => { pose(joRS, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(doctor, t, {face: 'smirk', phase: 2}); });
S(9, 0.55, 1, [9.3, 2.4, 4.2], [10.2, 1.6, 3.2], [10, 1.85, -1.5], [10.35, 1.15, -0.7], {start: 1.0, creep: 0.1},
  (t) => { pose(joRS, t, {face: 'happy', lean: 3}); pose(doctor, t, {face: 'shock', phase: 2, reach: [9.9, 1.1, -0.6]}); });
// 10 pinggul rusak: dolly rendah lalu naik
S(10, 0, 0.5, [9.3, 0.6, 2.6], [9.5, 0.8, 2.1], [9.75, 0.5, -0.35], [9.75, 0.65, -0.35], {start: 1.15, creep: 0.1},
  (t) => { pose(joRS, t, {face: 'happy', walk: t * 7, lean: 4}); pose(doctor, t, {face: 'shock', phase: 2}); });
S(10, 0.5, 1, [9.5, 0.8, 2.1], [10.4, 1.7, 3.1], [9.75, 0.65, -0.35], [10.35, 1.2, -0.7], {start: 1.2, creep: -0.08},
  (t) => { pose(joRS, t, {face: 'happy', wave: waveAt(t)}); pose(doctor, t, {face: 'shock', phase: 2, tilt: -5}); });
// 11 operasi tangan: lampu operasi + bed
S(11, 0, 1, [7.3, 2.1, 3.5], [8.7, 1.8, 3.2], [8.8, 1.5, -1.2], [9.4, 1.25, -0.8], {start: 1.0, creep: 0.1, punches: [[lineAt(11).start + 1.9, 0.35, 0.4]]},
  (t) => { pose(joRS, t, {face: 'happy', reach: [8.9, 1.05, -1.2]}); pose(doctor, t, {face: 'smirk', phase: 2, reach: [9.2, 1.1, -1.0]}); });
// 12 skala 1/10 extreme zoom monitor
S(12, 0, 0.55, [10.1, 1.85, 2.6], [11.15, 1.98, 0.15], [10.7, 1.7, -1.8], [11.15, 1.95, -2.3], {start: 1.08, creep: 0.05, punches: [[lineAt(12).start + 1.6, 0.85, 0.55]]},
  (t) => { pose(joRS, t, {face: 'happy'}); pose(doctor, t, {face: 'shock', phase: 2, reach: [11.15, 1.9, -2.1]}); });
S(12, 0.55, 1, [11.15, 1.98, 0.15], [10.2, 1.65, 3.6], [11.15, 1.95, -2.3], [10.35, 1.15, -0.7], {start: 1.95, creep: -0.75},
  (t) => { pose(joRS, t, {face: 'happy', wave: waveAt(t)}); pose(doctor, t, {face: 'shock', phase: 2}); });
// 13 parasetamol saja: botol obat + lemari
S(13, 0, 0.55, [11.2, 1.55, 2.9], [12.1, 1.45, 2.2], [11.6, 1.1, -0.9], [12.1, 1.05, -1.1], {start: 1.1, creep: 0.1},
  (t) => { pose(joRS, t, {face: 'happy', reach: [12.0, 1.15, -1.1]}); pose(doctor, t, {face: 'shock', phase: 2}); });
S(13, 0.55, 1, [12.1, 1.45, 2.2], [10.6, 1.6, 3.3], [12.1, 1.05, -1.1], [10.5, 1.15, -0.7], {start: 1.18, creep: -0.06},
  (t) => { pose(joRS, t, {face: 'happy', tilt: 4}); pose(doctor, t, {face: 'tired', phase: 2, tilt: -5}); });
// 14 periksa DNA: lab wide orbit helix
S(14, 0, 0.55, [17.8, 1.8, 3.9], [19.0, 1.9, 3.4], [19.5, 1.4, -1.2], [20.0, 1.5, -1.4], {start: 0.97, creep: 0.1},
  (t) => { pose(joLab, t, {face: 'happy'}); pose(scientist, t, {face: 'smirk', phase: 2, reach: [20.0, 1.9, -2.0]}); });
S(14, 0.55, 1, [19.0, 1.9, 3.4], [20.9, 1.75, 2.6], [20.0, 1.5, -1.4], [20.0, 1.75, -2.15], {start: 1.08, creep: 0.12},
  (t) => { pose(joLab, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(scientist, t, {face: 'shock', phase: 2}); });
// 15 FAAH-OUT extreme zoom helix
S(15, 0, 0.55, [20.0, 1.85, 1.6], [20.0, 1.88, 0.05], [20.0, 1.8, -2.15], [20.0, 1.85, -2.15], {start: 1.1, creep: 0.05, punches: [[lineAt(15).start + 2.0, 0.85, 0.55]]},
  (t) => { pose(joLab, t, {face: 'happy'}); pose(scientist, t, {face: 'shock', phase: 2}); });
S(15, 0.55, 1, [20.0, 1.88, 0.05], [19.9, 1.7, 3.7], [20.0, 1.85, -2.15], [20.1, 1.25, -0.9], {start: 1.95, creep: -0.75},
  (t) => { pose(joLab, t, {face: 'happy', wave: waveAt(t)}); pose(scientist, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// 16 zat 2x lipat: monitor DNA + tabung
S(16, 0, 0.55, [18.9, 1.7, 3.2], [18.2, 1.9, 2.2], [19.3, 1.35, -1.2], [18.4, 1.7, -1.8], {start: 1.08, creep: 0.1},
  (t) => { pose(joLab, t, {face: 'happy', lean: 3}); pose(scientist, t, {face: 'smirk', phase: 2, reach: [17.85, 1.95, -2.15]}); });
S(16, 0.55, 1, [18.2, 1.9, 2.2], [20.3, 1.6, 3.3], [18.4, 1.7, -1.8], [20.1, 1.15, -0.8], {start: 1.18, creep: -0.06, punches: [[lineAt(16).start + 2.6, 0.3, 0.4]]},
  (t) => { pose(joLab, t, {face: 'happy', wave: waveAt(t)}); pose(scientist, t, {face: 'happy', phase: 2}); });
// 17 tidak cemas: rumah santai crane turun
S(17, 0, 1, [-12.4, 2.7, 3.9], [-11.0, 1.6, 3.1], [-10.6, 1.6, -1.2], [-10.4, 1.05, -0.85], {start: 0.95, creep: 0.12},
  (t) => { pose(joHome, t, {face: 'happy', lean: 2}); pose(husbandHome, t, {face: 'happy', phase: 1.4, lean: -2}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 24}); });
// 18 sembuh cepat tapi lupa: dapur meja, cari kunci
S(18, 0, 0.55, [-2.5, 1.6, 3.2], [-1.3, 1.45, 2.8], [-1.4, 1.05, -0.8], [-0.6, 1.05, -0.85], {start: 1.05, creep: 0.12},
  (t) => { pose(jo, t, {face: 'happy', lean: 5, reach: [-0.85, 1.0, -2.35]}); pose(husband, t, {face: 'smirk', phase: 2, reach: [-0.6, 1.02, -2.3]}); });
S(18, 0.55, 1, [-1.3, 1.45, 2.8], [-0.2, 1.4, 2.5], [-0.6, 1.05, -0.85], [0.2, 1.15, -0.85], {start: 1.12, creep: 0.08},
  (t) => { pose(jo, t, {face: 'smirk', tilt: 6}); pose(husband, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.6}); });
// 19 ilmuwan obat baru: lab botol besar + helix
S(19, 0, 0.55, [17.9, 1.65, 3.4], [19.1, 1.55, 3.0], [18.9, 1.15, -1.0], [19.8, 1.25, -1.2], {start: 1.02, creep: 0.12},
  (t) => { pose(joLab, t, {face: 'happy', reach: [18.35, 1.15, -1.1]}); pose(scientist, t, {face: 'happy', phase: 2, wave: waveAt(t)}); });
S(19, 0.55, 1, [19.1, 1.55, 3.0], [20.4, 1.9, 3.5], [19.8, 1.25, -1.2], [20.05, 1.4, -1.3], {start: 1.1, creep: -0.04, punches: [[lineAt(19).start + 2.5, 0.35, 0.4]]},
  (t) => { pose(joLab, t, {face: 'happy', wave: waveAt(t)}); pose(scientist, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// 20 penutup rumah extreme zoom out keluarga melambai
S(20, 0, 0.5, [-11.3, 1.45, 2.6], [-10.6, 1.55, 3.1], [-10.6, 1.1, -0.85], [-10.4, 1.1, -0.85], {start: 1.15, creep: 0.05, punches: [[lineAt(20).start + 2.8, 0.4, 0.45]]},
  (t) => { pose(joHome, t, {face: 'happy', wave: waveAt(t)}); pose(husbandHome, t, {face: 'happy', phase: 1.4, wave: waveAt(t + 0.4)}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });
S(20, 0.5, 1, [-10.6, 1.55, 3.1], [-10.3, 2.5, 5.2], [-10.4, 1.1, -0.85], [-10.4, 1.35, -1.1], {start: 1.2, creep: -0.45},
  (t) => { pose(joHome, t, {face: 'happy', wave: waveAt(t)}); pose(husbandHome, t, {face: 'happy', phase: 1.4, wave: waveAt(t + 0.4)}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });

function world(t) {
  helix.rotation.y = t * 0.85;
  const pulse = 1 + Math.sin(t * 4.2) * 0.03; monPain.scale.set(pulse, pulse, 1); monDNA.scale.set(pulse, pulse, 1);
  stove1.flames.forEach((f, i) => { const s = 0.85 + Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.55; f.scale.set(0.7 * s, 1.7 * s, 0.7 * s); });
  for (const c of [clock1, clock2, clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  plant1.rotation.z = Math.sin(t * 1.4) * 0.02; plant2.rotation.z = Math.sin(t * 1.4 + 1) * 0.02;
  plant3.rotation.z = Math.sin(t * 1.4 + 2) * 0.02; plant4.rotation.z = Math.sin(t * 1.4 + 3) * 0.02;
  lampLight.intensity = 14 + Math.sin(t * 7.3) * 0.8;
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.38, shots, captions: CAPTIONS, world});
