// Kesehatan: Pria yang Cegukan 68 Tahun (Charles Osborne)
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
    g.fillStyle = shade((i + j) % 2 ? '#eef4f2' : '#bcd9dc', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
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
// layar cegukan: tengkorak, lapisan tipis, cairan besar di tengah
const brainScan = (thin) => tex(768, 768, (g, w, h) => {
  const grd = g.createRadialGradient(w/2, h/2, 60, w/2, h/2, w/2);
  grd.addColorStop(0, '#0d2c52'); grd.addColorStop(1, '#061a33'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(80,200,230,0.25)'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
  // cairan (ventrikel membesar)
  g.fillStyle = '#39c2e8';
  g.beginPath(); g.ellipse(w/2, h/2, w * (thin ? 0.34 : 0.13), h * (thin ? 0.3 : 0.11), 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(190,240,255,0.85)';
  g.beginPath(); g.ellipse(w * 0.42, h * 0.42, w * 0.1, h * 0.05, -0.5, 0, 7); g.fill();
  // jaringan: penuh atau lapisan tipis
  g.strokeStyle = '#ffb7c9'; g.lineCap = 'round';
  const rings = thin ? [0.4] : [0.2, 0.27, 0.34, 0.4];
  for (const r of rings) {
    g.lineWidth = thin ? 26 : 34;
    g.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, wob = 1 + 0.045 * Math.sin(a * 9 + r * 40);
      const x = w/2 + Math.cos(a) * w * r * wob, y = h/2 + Math.sin(a) * h * r * 0.88 * wob;
      i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = '#f4f8ff'; g.lineWidth = 14;
  g.beginPath(); g.ellipse(w/2, h/2, w * 0.45, h * 0.4, 0, 0, 7); g.stroke();
  g.fillStyle = '#9fe8ff'; g.font = '900 44px "DejaVu Sans",sans-serif'; g.textAlign = 'left';
  g.fillText(thin ? 'CEGUKAN 68 THN' : 'REKOR DUNIA', 36, 64);
});
const posterTex = tex(512, 768, (g, w, h) => {
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, w, h);
  g.fillStyle = RED; g.fillRect(w/2 - 34, 70, 68, 200); g.fillRect(w/2 - 100, 136, 200, 68);
  g.textAlign = 'center'; g.fillStyle = NAVY;
  g.font = '900 72px "Arial Black","DejaVu Sans",sans-serif'; g.fillText('HIK!', w/2, 400);
  g.font = '900 44px "Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = TEAL; g.fillText('68 TAHUN', w/2, 470);
  line(g, 12, 12, w - 12, 12, 7); line(g, w - 12, 12, w - 12, h - 12, 9); line(g, w - 12, h - 12, 12, h - 12, 7); line(g, 12, h - 12, 12, 12, 7);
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
  box(2.3, 0.5, 0.95, M.teal, [x, 0.45, z], 0.12);
  box(2.3, 0.85, 0.28, M.teal, [x, 0.95, z - 0.36], 0.12);
  for (const sx of [-1, 1]) box(0.34, 0.42, 0.95, M.teal2, [x + sx * 1.12, 0.82, z], 0.12);
  for (const [dx, c] of [[-0.55, GOLD], [0.05, CREAM], [0.62, NAVY]])
    box(0.48, 0.48, 0.16, paint({color: c, roughness: 0.55}), [x + dx, 0.88, z - 0.18], 0.1, [-0.15, dx * 0.2, dx * 0.12]);
  box(0.7, 0.08, 0.9, paint({color: '#e9f2ee', roughness: 0.8}), [x + 0.85, 0.74, z + 0.05], 0.04, [0, 0.15, 0]);
}
function brainModel(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const pink = paint({color: '#f2a7bb', roughness: 0.22});
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, b = sph(0.16 * s, i % 3 ? pink : paint({color: '#f7c3d0', roughness: 0.2}),
      [Math.cos(a) * 0.3 * s, Math.sin(i * 2.3) * 0.13 * s, Math.sin(a) * 0.24 * s], [1.15, 0.85, 1]);
    g.add(b);
  }
  const core = sph(0.3 * s, pink, [0, 0, 0], [1.25, 0.95, 1]); g.add(core);
  return g;
}

// ---------- AREA 1: ruang periksa (x=0) ----------
room(0, paint({map: wallTex}));
windowUnit(-2.9, 2.35, -3.24);
add(new THREE.PlaneGeometry(0.85, 1.28), paint({map: posterTex}), [2.95, 2.3, -3.26], [0, 0, 0], false);
box(0.95, 1.38, 0.06, M.wood, [2.95, 2.3, -3.3], 0.02);
const signRS = box(2.2, 0.82, 0.1, paint({map: signTex('IOWA', 'AMERIKA · 1922'), emissive: '#ffffff', emissiveMap: signTex('IOWA', 'AMERIKA · 1922'), emissiveIntensity: 0.25}), [0, 3.55, -3.22], 0.04);
bed(-2.75, -1.5);
desk(2.35, -2.45);
cabinet(3.85, -2.9);
const clock1 = clockUnit(1.55, 3.0, -3.24);
const plant1 = plant(-3.9, -2.7, 1.05);
bench(-3.55, -2.75);
const monStand = cyl(0.05, 0.05, 1.15, M.chrome, [2.0, 0.58, -2.25]);
cyl(0.34, 0.4, 0.09, M.navy, [2.0, 0.05, -2.25]);
const monExam = monitor(2.0, 1.85, -2.25, brainScan(true), 1.35);
const brainStand = cyl(0.04, 0.04, 0.95, M.gold, [-1.15, 0.48, -2.5]);
cyl(0.3, 0.36, 0.08, M.navy, [-1.15, 0.04, -2.5]);
const brain1 = brainModel(-1.15, 1.28, -2.5, 1.0);
L.dust(90, [-3.5, 0.3, -3], [3.5, 3.4, 1.5], '#ffe9bb', 0.02, 0.4);

// ---------- AREA 2: MRI (x=10) ----------
room(10, paint({map: wallTex}));
const signMRI = box(2.0, 0.75, 0.1, paint({map: signTex('DOKTER', 'MENYERAH'), emissive: '#ffffff', emissiveMap: signTex('DOKTER', 'MENYERAH'), emissiveIntensity: 0.25}), [10, 3.55, -3.22], 0.04);
const mriRing = add(new THREE.TorusGeometry(1.05, 0.42, 28, 56), M.white, [10.9, 1.62, -1.9]);
const mriInner = add(new THREE.TorusGeometry(0.78, 0.16, 24, 48), M.teal2, [10.9, 1.62, -1.82]);
const mriBase = box(1.7, 0.5, 1.1, M.navy, [10.9, 0.25, -1.9], 0.08);
box(0.85, 0.16, 2.5, M.cream, [10.9, 0.95, -0.55], 0.06);
box(0.7, 0.12, 0.5, M.teal2, [10.9, 1.06, -1.55], 0.05);
box(0.95, 0.55, 2.2, M.white, [10.9, 0.55, -0.55], 0.08);
const mriLights = [];
for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2;
  mriLights.push(sph(0.055, new THREE.MeshBasicMaterial({color: i % 2 ? '#51ff9a' : GOLD, toneMapped: false}),
    [10.9 + Math.cos(a) * 1.32, 1.62 + Math.sin(a) * 1.32, -1.62])); }
const monMRI = monitor(8.15, 1.95, -2.2, brainScan(true), 1.5);
cyl(0.05, 0.05, 1.3, M.chrome, [8.15, 0.65, -2.2]); cyl(0.36, 0.42, 0.09, M.navy, [8.15, 0.05, -2.2]);
desk(12.6, -2.5);
const plant2 = plant(13.9, -2.7, 0.95);
const clock2 = clockUnit(12.2, 3.0, -3.24);
L.dust(60, [7, 0.3, -3], [13.5, 3.4, 1.2], '#bfeaff', 0.02, 0.35);

// ---------- AREA 3: rumah (x=-10) ----------
const homeWall = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#f7ecd4'; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 60, 60, 0.25);
  g.fillStyle = GOLD; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = TEAL; g.fillRect(0, h * 0.83, w, h * 0.17);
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

// ---------- AREA 4: kantor + kota (x=20) ----------
room(20, paint({map: wallTex}));
windowUnit(17.4, 2.35, -3.24); windowUnit(22.6, 2.35, -3.24);
desk(18.6, -2.3); desk(21.6, -2.3);
monitor(18.6, 1.45, -2.55, brainScan(false), 0.95);
monitor(21.6, 1.45, -2.55, signTex('LADANG', 'TETAP KERJA'), 0.95);
cabinet(23.9, -2.9);
bench(23.1, -2.75, [TEAL2, GOLD, TEAL]);
const plant4 = plant(16.2, -2.7, 1.0);
const signIQ = box(1.7, 0.64, 0.1, paint({map: signTex('430 JUTA', 'CEGUKAN'), emissive: '#ffffff', emissiveMap: signTex('430 JUTA', 'CEGUKAN'), emissiveIntensity: 0.25}), [20, 3.55, -3.22], 0.04);
// kota mini di meja panjang (metafora adaptasi)
box(3.4, 0.1, 0.9, M.wood, [20, 0.72, -2.05], 0.03);
const cityLights = [];
for (let i = 0; i < 11; i++) {
  const bx = 18.6 + i * 0.28, bh = 0.35 + ((i * 37) % 5) * 0.16;
  box(0.22, bh, 0.3, paint({color: [NAVY, TEAL, GOLD, TEAL2][i % 4], roughness: 0.35}), [bx, 0.77 + bh / 2, -2.05], 0.02);
  for (let wy = 0; wy < 3; wy++) cityLights.push(box(0.05, 0.05, 0.02, M.lampGlow, [bx - 0.05 + (wy % 2) * 0.1, 0.9 + wy * 0.18, -1.89], 0.005));
}
L.dust(60, [16.5, 0.3, -3], [23.5, 3.4, 1.2], '#ffe9bb', 0.02, 0.35);

// ---------- karakter stickman glossy ----------
const heroLooks = {seed: 5, hair: '#5a3a24', top: TEAL, topShade: '#0a5a63', apron: null, hat: false, face: 'smirk',
                   holding: 'none', buttons: false, zip: true, pants: NAVY, shoes: '#8a5426', stubble: true};
const doctorLooks = {seed: 9, hair: '#3a2a1c', top: '#12808e', topShade: '#0d6672', apron: null, hat: false, face: 'smirk',
                     holding: 'none', buttons: false, coat: true, pants: NAVY, shoes: '#f2f2f2', longHair: true};
const wifeLooks = {seed: 13, hair: '#2e1f16', top: GOLD, topShade: '#c07f24', apron: null, hat: false, face: 'happy',
                   holding: 'none', buttons: true, pants: NAVY, shoes: '#8a5426', longHair: true};
const kidLooks = {seed: 17, hair: '#5a3a24', top: RED, topShade: '#a92820', apron: null, hat: false, face: 'happy',
                  holding: 'none', buttons: false, pants: TEAL, shoes: '#f2f2f2'};
const hero = L.person(heroLooks, [-0.55, 0, -0.7], 1.78, 0.16);
const doctor = L.person(doctorLooks, [0.75, 0, -1.05], 1.7, 0.16);
const heroMRI = L.person(heroLooks, [9.35, 0, -0.35], 1.78, 0.16);
const doctorMRI = L.person(doctorLooks, [11.95, 0, -0.5], 1.7, 0.16);
const heroHome = L.person(heroLooks, [-10.15, 0, 0.05], 1.78, 0.16);
const wife = L.person(wifeLooks, [-11.35, 0, -0.1], 1.66, 0.16);
const kid = L.person(kidLooks, [-9.25, 0, 0.15], 1.12, 0.16);
const heroOffice = L.person(heroLooks, [19.35, 0, -0.35], 1.78, 0.16);
const colleague = L.person({...wifeLooks, seed: 21, top: TEAL2, topShade: TEAL}, [20.75, 0, -0.5], 1.66, 0.16);
const allPeople = [hero, doctor, heroMRI, doctorMRI, heroHome, wife, kid, heroOffice, colleague];

// pose helper: gerak manusiawi, sendi easing + offset fase, kedip berkala
const blinkAt = (t, off = 0) => ((t + off) % 3.1) < 0.09;
function pose(p, t, o = {}) {
  const sway = Math.sin(t * 1.7 + (o.phase || 0)) * 1.6;
  L.act(p, {
    face: o.face, blink: blinkAt(t, o.phase || 0),
    lean: (o.lean || 0) + sway * 0.55,
    tilt: (o.tilt || 0) + Math.sin(t * 1.3 + (o.phase || 0) + 0.7) * 2.4,
    bob: (o.bob || 0) + Math.sin(t * 2.6 + (o.phase || 0)) * 7 - (o.hik ? Math.abs(Math.sin(t * 4.6)) * 34 : 0),
    walk: o.walk, wave: o.wave, armL: o.armL, reach: o.reach, reachL: o.reachL,
  });
}
const waveAt = t => 28 + 16 * Math.sin(t * 7.5);

// ---------- shots per baris VO ----------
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
// kamera sinematik: dolly, orbit, crane, tracking — badan selalu utuh, kamera di ruang terbuka z>0.6
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i); shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
// 1 hook: tracking hero jalan pincang masuk ruang periksa
S(1, 0, 0.55, [-2.6, 1.5, 3.4], [-1.2, 1.35, 3.1], [-1.6, 1.05, -0.7], [-0.7, 1.05, -0.7], {start: 1.0, creep: 0.12},
  (t, k) => { hero.position.x = mix([-2.1], [-0.55], smooth(k))[0]; pose(hero, t, {hik: true, face: 'tired', walk: t * 8.5, lean: 4, phase: 0}); pose(doctor, t, {face: 'smirk', phase: 2}); });
S(1, 0.55, 1, [-1.2, 1.35, 3.1], [-0.2, 1.15, 2.55], [-0.7, 1.05, -0.7], [-0.45, 0.95, -0.7], {start: 1.12, creep: 0.1, punches: [[lineAt(1).start + 2.2, 0.22, 0.35]]},
  (t, k) => { pose(hero, t, {hik: true, face: 'tired', lean: 5, tilt: -4, reachL: [-0.95, 0.45, -0.5]}); pose(doctor, t, {face: 'smirk', phase: 2, tilt: 3}); });
// 2 dokter memeriksa -> orbit ke monitor
S(2, 0, 0.5, [0.4, 1.6, 3.2], [1.5, 1.7, 2.7], [0.1, 1.1, -0.9], [0.8, 1.25, -1.2], {start: 1.05, creep: 0.12},
  (t) => { pose(hero, t, {hik: true, face: 'tired', lean: 3}); pose(doctor, t, {face: 'smirk', phase: 2, reach: [2.0, 1.85, -2.1]}); });
S(2, 0.5, 1, [1.5, 1.7, 2.7], [2.15, 1.95, 1.15], [0.8, 1.25, -1.2], [2.0, 1.85, -2.25], {start: 1.15, creep: 0.15},
  (t) => { pose(hero, t, {hik: true, face: 'down', lean: 2}); pose(doctor, t, {face: 'smirk', phase: 2, reach: [2.0, 1.85, -2.1]}); });
// 3 hasil keluar, ruangan sunyi: crane turun + punch ke wajah
S(3, 0, 0.55, [1.6, 2.3, 3.4], [0.9, 1.8, 3.2], [0.5, 1.3, -1.0], [0.1, 1.2, -0.9], {start: 1.0, creep: 0.1},
  (t) => { pose(hero, t, {hik: true, face: 'shock'}); pose(doctor, t, {face: 'shock', phase: 2}); });
S(3, 0.55, 1, [0.9, 1.8, 3.2], [0.1, 1.5, 2.7], [0.1, 1.2, -0.9], [-0.2, 1.25, -0.8], {start: 1.05, creep: 0.06, punches: [[lineAt(3).start + 2.0, 0.35, 0.4]]},
  (t) => { pose(hero, t, {hik: true, face: 'shock', lean: -3, tilt: 5}); pose(doctor, t, {face: 'shock', phase: 2, lean: -2}); });
// 4 cegukan tidak berhenti: extreme zoom in ke layar pindai
S(4, 0, 0.5, [0.4, 1.7, 2.8], [1.35, 1.9, 1.6], [0.4, 1.4, -1.0], [2.0, 1.85, -2.25], {start: 1.0, creep: 0.1},
  (t) => { pose(hero, t, {hik: true, face: 'shock'}); pose(doctor, t, {face: 'shock', phase: 2, reach: [2.0, 1.85, -2.1]}); });
S(4, 0.5, 1, [1.35, 1.9, 1.6], [1.35, 1.88, 0.15], [2.0, 1.85, -2.25], [2.0, 1.85, -2.25], {start: 1.1, creep: 0.05, punches: [[lineAt(4).start + 1.7, 0.85, 0.55]]},
  (t) => { pose(hero, t, {hik: true, face: 'shock'}); pose(doctor, t, {face: 'shock', phase: 2}); });
// 5 yang ada cuma cairan: extreme zoom out balik ke dua karakter
S(5, 0, 1, [2.0, 1.88, -0.35], [0.2, 1.65, 3.6], [2.0, 1.85, -2.25], [0.1, 1.15, -0.9], {start: 1.95, creep: -0.75},
  (t) => { pose(hero, t, {hik: true, face: 'shock', lean: -4, wave: waveAt(t) * 0.4}); pose(doctor, t, {face: 'tired', phase: 2, tilt: -5}); });
// 6 Prancis 2007: crane naik lebar, papan RS
S(6, 0, 1, [-1.8, 1.2, 3.8], [-0.6, 2.6, 4.4], [-0.4, 1.1, -0.8], [0, 1.9, -1.6], {start: 0.92, creep: 0.06},
  (t) => { pose(hero, t, {hik: true, face: 'tired', lean: 3}); pose(doctor, t, {face: 'smirk', phase: 2, wave: waveAt(t)}); });
// 7 pria 44 pegawai berkeluarga: rumah, tracking keluarga
S(7, 0, 0.55, [-12.6, 1.6, 3.3], [-11.2, 1.45, 3.0], [-11.2, 1.05, -0.9], [-10.5, 1.05, -0.8], {start: 1.0, creep: 0.12},
  (t) => { pose(heroHome, t, {hik: true, face: 'happy', wave: waveAt(t)}); pose(wife, t, {face: 'happy', phase: 1.4, wave: waveAt(t + 0.4)}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });
S(7, 0.55, 1, [-11.2, 1.45, 3.2], [-10.4, 1.45, 3.5], [-10.5, 1.05, -0.5], [-10.35, 1.05, -0.3], {start: 1.05, creep: 0.08, punches: [[lineAt(7).start + 2.4, 0.2, 0.4]]},
  (t) => { pose(heroHome, t, {hik: true, face: 'happy', lean: 3}); pose(wife, t, {face: 'happy', phase: 1.4, lean: -3}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });
// 8 hidup normal: orbit sofa
S(8, 0, 1, [-8.6, 1.7, 3.2], [-10.2, 1.5, 3.5], [-10.2, 1.0, -0.9], [-10.4, 1.05, -0.9], {start: 1.05, creep: 0.1},
  (t) => { pose(heroHome, t, {hik: true, face: 'happy', walk: t * 7});
          pose(wife, t, {face: 'happy', phase: 1.4}); pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 22}); });
// 9 kaki lemah dua minggu: dolly rendah ke kaki lalu naik
S(9, 0, 0.5, [-0.4, 0.55, 2.6], [-0.5, 0.75, 2.1], [-0.55, 0.45, -0.7], [-0.55, 0.6, -0.7], {start: 1.15, creep: 0.1},
  (t) => { pose(hero, t, {hik: true, face: 'tired', lean: 6, walk: t * 6}); pose(doctor, t, {face: 'smirk', phase: 2}); });
S(9, 0.5, 1, [-0.5, 0.75, 2.1], [0.5, 1.7, 3.0], [-0.55, 0.6, -0.7], [0.1, 1.2, -0.9], {start: 1.2, creep: -0.08},
  (t) => { pose(hero, t, {hik: true, face: 'tired', lean: 4, reachL: [-0.95, 0.45, -0.5]}); pose(doctor, t, {face: 'smirk', phase: 2, reach: [0.1, 1.2, -0.8]}); });
// 10 lapisan tipis: MRI orbit + zoom ring
S(10, 0, 0.5, [8.0, 1.75, 3.8], [9.3, 1.85, 3.3], [9.7, 1.3, -0.9], [10.2, 1.4, -1.3], {start: 0.98, creep: 0.1},
  (t) => { pose(heroMRI, t, {hik: true, face: 'shock'}); pose(doctorMRI, t, {face: 'smirk', phase: 2, reach: [10.9, 1.7, -1.5]}); });
S(10, 0.5, 1, [9.6, 1.85, 2.9], [10.85, 1.75, 1.35], [10.4, 1.45, -1.4], [10.9, 1.62, -1.9], {start: 1.12, creep: 0.1, punches: [[lineAt(10).start + 2.6, 0.55, 0.5]]},
  (t) => { pose(heroMRI, t, {hik: true, face: 'shock', lean: -3}); pose(doctorMRI, t, {face: 'shock', phase: 2}); });
// 11 sepuluh persen: extreme zoom monitor MRI lalu pull
S(11, 0, 0.55, [9.2, 1.9, 1.8], [8.15, 1.97, 0.1], [8.4, 1.9, -2.0], [8.15, 1.95, -2.2], {start: 1.1, creep: 0.05, punches: [[lineAt(11).start + 0.6, 0.8, 0.55]]},
  (t) => { pose(heroMRI, t, {hik: true, face: 'shock'}); pose(doctorMRI, t, {face: 'shock', phase: 2}); });
S(11, 0.55, 1, [8.15, 1.97, 0.1], [9.9, 1.7, 3.7], [8.15, 1.95, -2.2], [10.2, 1.25, -0.9], {start: 1.9, creep: -0.7},
  (t) => { pose(heroMRI, t, {hik: true, face: 'tired', lean: 3}); pose(doctorMRI, t, {face: 'tired', phase: 2, tilt: -4}); });
// 12 dokter menyerah: model + dokter menjelaskan, crane
S(12, 0, 0.55, [-1.9, 1.6, 3.4], [-0.9, 1.65, 3.0], [-0.7, 1.15, -1.2], [-0.4, 1.2, -1.1], {start: 1.05, creep: 0.1},
  (t) => { pose(hero, t, {hik: true, face: 'down'}); pose(doctor, t, {face: 'smirk', phase: 2, reach: [-1.15, 1.35, -2.35]}); });
S(12, 0.55, 1, [-1.15, 1.65, 2.2], [0.3, 2.3, 3.4], [-0.8, 1.25, -1.8], [0.1, 1.35, -1.0], {start: 1.18, creep: -0.05},
  (t) => { pose(hero, t, {hik: true, face: 'tired', tilt: 4}); pose(doctor, t, {face: 'smirk', phase: 2, wave: waveAt(t) * 0.6}); });
// 13 tidak koma: hero bangun semangat, punch
S(13, 0, 1, [-1.6, 1.45, 3.1], [-0.35, 1.35, 2.45], [-0.6, 1.05, -0.75], [-0.5, 1.15, -0.72], {start: 1.05, creep: 0.1, punches: [[lineAt(13).start + 1.5, 0.45, 0.35]]},
  (t) => { pose(hero, t, {hik: true, face: 'happy', wave: waveAt(t), bob: -Math.abs(Math.sin(t * 5)) * 18}); pose(doctor, t, {face: 'shock', phase: 2}); });
// 14 bekerja mengurus keluarga ngobrol: kantor tracking
S(14, 0, 0.55, [17.9, 1.6, 3.3], [19.2, 1.45, 3.0], [18.9, 1.05, -0.8], [19.7, 1.05, -0.7], {start: 1.0, creep: 0.12},
  (t) => { pose(heroOffice, t, {hik: true, face: 'happy', walk: t * 8});
          pose(colleague, t, {face: 'happy', phase: 1.2, wave: waveAt(t)}); });
S(14, 0.55, 1, [19.2, 1.45, 3.0], [20.1, 1.35, 2.5], [19.7, 1.05, -0.7], [20.05, 1.1, -0.7], {start: 1.12, creep: 0.12},
  (t) => { pose(heroOffice, t, {hik: true, face: 'happy', lean: 3}); pose(colleague, t, {face: 'happy', phase: 1.2, lean: -3, wave: waveAt(t + 0.3)}); });
// 15 430 juta cegukan: papan rekor + orbit
S(15, 0, 0.5, [18.4, 2.2, 3.6], [19.6, 1.9, 3.2], [19.8, 1.8, -1.4], [20.0, 1.5, -1.0], {start: 1.0, creep: 0.1, punches: [[lineAt(15).start + 2.2, 0.35, 0.4]]},
  (t) => { pose(heroOffice, t, {hik: true, face: 'smirk'}); pose(colleague, t, {face: 'happy', phase: 1.2}); });
S(15, 0.5, 1, [19.6, 1.9, 3.4], [20.5, 1.6, 3.4], [20.0, 1.4, -1.0], [20.05, 1.1, -0.7], {start: 1.05, creep: 0.08},
  (t) => { pose(heroOffice, t, {hik: true, face: 'happy', wave: waveAt(t)}); pose(colleague, t, {face: 'happy', phase: 1.2, wave: waveAt(t + 0.5)}); });
// 16 adaptasi sejak kecil: rumah hangat, crane turun
S(16, 0, 1, [-12.4, 2.7, 3.9], [-11.0, 1.6, 3.1], [-10.6, 1.6, -1.2], [-10.4, 1.05, -0.85], {start: 0.95, creep: 0.12},
  (t) => { pose(heroHome, t, {hik: true, face: 'happy', lean: 2}); pose(wife, t, {face: 'happy', phase: 1.4, lean: -2});
          pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 24}); });
// 17 kota pinggiran: kota mini dolly + lampu menyala bergelombang
S(17, 0, 0.55, [18.0, 1.9, 3.4], [19.4, 1.75, 3.1], [19.7, 1.1, -1.2], [20.0, 1.1, -1.2], {start: 1.05, creep: 0.1},
  (t) => { pose(heroOffice, t, {hik: true, face: 'smirk', reach: [20.0, 1.15, -1.0]}); pose(colleague, t, {face: 'happy', phase: 1.2}); });
S(17, 0.55, 1, [19.4, 1.75, 3.1], [20.6, 2.2, 3.6], [20.0, 1.1, -1.2], [20.05, 1.25, -0.9], {start: 1.12, creep: -0.05},
  (t) => { pose(heroOffice, t, {hik: true, face: 'happy', wave: waveAt(t) * 0.7}); pose(colleague, t, {face: 'happy', phase: 1.2, wave: waveAt(t)}); });
// 18 twist: extreme zoom in wajah hero di rumah sakit
S(18, 0, 1, [0.3, 1.6, 3.2], [-0.35, 1.5, 1.55], [-0.2, 1.25, -0.8], [-0.52, 1.38, -0.72], {start: 1.05, creep: 0.05, punches: [[lineAt(18).start + 0.25, 0.75, 0.4]]},
  (t) => { pose(hero, t, {hik: true, face: 'shock', lean: -2}); pose(doctor, t, {face: 'shock', phase: 2}); });
// 19 kalau kaki tidak pegal: hero jalan normal keluar, tracking
S(19, 0, 0.55, [-0.35, 1.5, 1.55], [-1.5, 1.45, 3.2], [-0.52, 1.3, -0.72], [-1.1, 1.05, -0.7], {start: 1.8, creep: -0.65},
  (t) => { pose(hero, t, {hik: true, face: 'smirk', lean: 2}); pose(doctor, t, {face: 'smirk', phase: 2}); });
S(19, 0.55, 1, [-1.5, 1.45, 3.2], [-2.5, 1.55, 3.4], [-1.1, 1.05, -0.7], [-1.9, 1.05, -0.7], {start: 1.08, creep: 0.08},
  (t, k) => { hero.position.x = mix([-0.55], [-2.3], smooth(k))[0]; pose(hero, t, {hik: true, face: 'happy', walk: t * 8.5, wave: waveAt(t)});
             pose(doctor, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// 20 hidup sampai tua 10 persen: rumah, extreme zoom out penutup + keluarga melambai
S(20, 0, 0.5, [-11.3, 1.45, 2.6], [-10.6, 1.55, 3.1], [-10.6, 1.1, -0.85], [-10.4, 1.1, -0.85], {start: 1.15, creep: 0.05, punches: [[lineAt(20).start + 3.4, 0.4, 0.45]]},
  (t) => { pose(heroHome, t, {hik: true, face: 'happy', wave: waveAt(t)}); pose(wife, t, {face: 'happy', phase: 1.4, wave: waveAt(t + 0.4)});
          pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });
S(20, 0.5, 1, [-10.6, 1.55, 3.1], [-10.3, 2.5, 5.2], [-10.4, 1.1, -0.85], [-10.4, 1.35, -1.1], {start: 1.2, creep: -0.45},
  (t) => { pose(heroHome, t, {hik: true, face: 'happy', wave: waveAt(t)}); pose(wife, t, {face: 'happy', phase: 1.4, wave: waveAt(t + 0.4)});
          pose(kid, t, {face: 'happy', phase: 2.8, bob: -Math.abs(Math.sin(t * 6)) * 26}); });

// dunia selalu bergerak
function world(t) {
  brain1.rotation.y = t * 0.7; brain1.position.y = 1.28 + Math.sin(t * 2.2) * 0.045;
  const pulse = 1 + Math.sin(t * 4.2) * 0.03; monExam.scale.set(pulse, pulse, 1); monMRI.scale.set(pulse, pulse, 1);
  mriLights.forEach((m, i) => { const on = Math.sin(t * 6 - i * 0.9) > 0; m.scale.setScalar(on ? 1.35 : 0.75); });
  cityLights.forEach((m, i) => { m.visible = Math.sin(t * 2.4 - i * 0.55) > -0.55; });
  for (const c of [clock1, clock2, clock3]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  plant1.rotation.z = Math.sin(t * 1.4) * 0.02; plant2.rotation.z = Math.sin(t * 1.4 + 1) * 0.02;
  plant3.rotation.z = Math.sin(t * 1.4 + 2) * 0.02; plant4.rotation.z = Math.sin(t * 1.4 + 3) * 0.02;
  lampLight.intensity = 14 + Math.sin(t * 7.3) * 0.8;
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.38, shots, captions: CAPTIONS, world});
