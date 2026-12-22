// Manjhi MURNI kit Sen Yapardin — SAMPLE 10 dtk (bukan full episode).
// look.js + person.js dipakai apa adanya dari kit; karakter L.person flat gambar tangan,
// dunia 3D painted, outline tinta cokelat gelap, glow/haze/depth blur kit, zoom dinamis.
import {makeLook} from '/cartoon/look.js';

const L = makeLook({bg: '#cfe0e2', fog: '#eadbc0', fogDensity: 0.012, exposure: 0.92, focus: 3.2, blur: 6.0,
                    bloom: [0.28, 0.45, 0.95], seed: 41});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;

// ---------- painted textures (gaya golden milk-shop: flat + brush + garis cokelat) ----------
const groundTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#cdb27a'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#e3c98f', 130, 70, 0.35); brush(g, w, h, '#b3945a', 90, 55, 0.3);
  for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h; line(g, x, y, x + 40 + rnd() * 70, y + 18 + rnd() * 30, 3, 'rgba(107,74,44,0.5)'); }
}, [4, 4]);
const roadTex = tex(512, 1024, (g, w, h) => {
  g.fillStyle = '#a9835a'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#c09a68', 90, 60, 0.35); brush(g, w, h, '#8a6a44', 60, 45, 0.3);
  line(g, 14, 0, 14, h, 7); line(g, w - 14, 0, w - 14, h, 7);
  for (let y = 40; y < h; y += 90) line(g, w * 0.3, y, w * 0.7, y + 22, 4, 'rgba(107,74,44,0.45)');
}, [1, 3]);
const rockTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9a8a76'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#b3a28a', 120, 80, 0.4); brush(g, w, h, '#7d6f5c', 90, 65, 0.35);
  for (let i = 0; i < 20; i++) { const x = rnd() * w, y = rnd() * h; line(g, x, y, x + (rnd() - 0.5) * 160, y + 90 + rnd() * 160, 5, 'rgba(67,41,28,0.55)'); }
}, [1, 1]);
// tekstur gunung painted: strata bergelombang, retakan, bidang terang-gelap, semak — bukan permukaan cone polos
const mountainTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#96836c'; g.fillRect(0, 0, w, h);
  // bidang lereng terang (kiri-atas) vs gelap (kanan-bawah), diagonal tidak beraturan
  g.fillStyle = 'rgba(196,175,146,0.55)';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.3, h); g.lineTo(0, h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(110,94,74,0.5)';
  g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * 0.3, h); g.closePath(); g.fill();
  brush(g, w, h, '#b3a28a', 130, 85, 0.38); brush(g, w, h, '#7d6f5c', 110, 70, 0.36);
  brush(g, w, h, '#c9b797', 60, 55, 0.3);
  // strata batu: garis bergelombang bertingkat, jarak + tebal bervariasi
  for (let i = 0; i < 15; i++) {
    const y0 = 40 + i * 66 + rnd() * 26;
    for (let x = -20; x < w; x += 90) {
      line(g, x, y0 + Math.sin(x * 0.01 + i * 2.3) * 16, x + 90, y0 + Math.sin((x + 90) * 0.01 + i * 2.3) * 16,
           4 + rnd() * 5, i % 3 ? 'rgba(67,41,28,0.42)' : 'rgba(233,219,192,0.5)');
    }
  }
  // retakan + guratan batu miring mengikuti lereng
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w, y = rnd() * h, len = 70 + rnd() * 190, dx = (rnd() - 0.35) * 130;
    line(g, x, y, x + dx, y + len, 3.5 + rnd() * 3.5, 'rgba(67,41,28,0.55)');
    if (i % 3 === 0) line(g, x + dx * 0.55, y + len * 0.55, x + dx * 0.55 + 34 + rnd() * 50, y + len * 0.55 + 40 + rnd() * 60, 3, 'rgba(67,41,28,0.45)');
  }
  // semak kecil nempel lereng, makin rapat ke bawah
  for (let i = 0; i < 130; i++) {
    const x = rnd() * w, y = h * 0.3 + Math.pow(rnd(), 0.6) * h * 0.7, r = 7 + rnd() * 17;
    g.fillStyle = i % 3 ? 'rgba(78,125,63,0.75)' : 'rgba(109,163,84,0.75)';
    g.beginPath(); g.ellipse(x, y, r * 1.35, r * 0.72, rnd() * 0.8 - 0.4, 0, 7); g.fill();
  }
}, [0.28, 0.28]);
const fieldTex = tex(1024, 512, (g, w, h) => {
  g.fillStyle = '#c9b458'; g.fillRect(0, 0, w, h);
  brush(g, w, h, '#e0cc72', 80, 60, 0.35);
  for (let i = 0; i < 500; i++) { const x = rnd() * w, y = rnd() * h; line(g, x, y, x + 4, y - 26, 4, i % 3 ? 'rgba(168,148,52,0.8)' : 'rgba(232,216,120,0.8)'); }
}, [3, 1]);
const signTex = tex(1024, 360, (g, w, h) => {
  g.fillStyle = '#7a5330'; g.fillRect(0, 0, w, h); brush(g, w, h, '#8f653c', 40, 70, 0.4);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
  g.font = '900 150px "Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif';
  g.fillText('GEHLAUR', w / 2, h / 2 + 6);
  line(g, 10, 10, w - 10, 10, 11); line(g, w - 10, 10, w - 10, h - 10, 13); line(g, w - 10, h - 10, 10, h - 10, 13); line(g, 10, h - 10, 10, 10, 10);
});
const wallTex = tex(512, 512, (g, w, h) => {
  g.fillStyle = '#efe2c8'; g.fillRect(0, 0, w, h); brush(g, w, h, '#f7ecd6', 70, 55, 0.3); brush(g, w, h, '#dccbaa', 45, 45, 0.25);
  g.fillStyle = '#c95b4a'; g.fillRect(0, h * 0.85, w, 14); line(g, 0, h * 0.85, w, h * 0.85, 4);
});

// ---------- materials: paint kit apa adanya (roughness default 0.92, flat painted) ----------
const M = {
  ground: paint({map: groundTex}), road: paint({map: roadTex}), rock: paint({map: rockTex}),
  rockD: paint({color: '#7d6f5c'}), rockL: paint({color: '#b3a28a'}), field: paint({map: fieldTex}),
  mountain: paint({map: mountainTex}), mountainFar: paint({map: mountainTex, color: '#cbbca4'}),
  facetL: paint({color: '#c0ab8d', side: THREE.DoubleSide}), facetD: paint({color: '#77664f', side: THREE.DoubleSide}),
  path: paint({color: '#d8bd8a'}),
  trunk: paint({color: '#6e4a26'}), leaf: paint({color: '#4e7d3f'}), leafL: paint({color: '#6da354'}),
  wall: paint({map: wallTex}), roof: paint({color: '#a8573b'}), wood: paint({color: '#8a6238'}),
  sign: paint({map: signTex}), steel: paint({color: '#8a94a2', metalness: 0.35, roughness: 0.45}),
  dark: paint({color: '#43291c'}),
};

// ---------- set outdoor Bihar: tanah, jalan desa, ladang, gunung, tebing, rumah, pohon ----------
add(new THREE.PlaneGeometry(16, 14), M.ground, [0, 0, -1], [-Math.PI / 2, 0, 0], false);
add(new THREE.PlaneGeometry(1.5, 11), M.road, [-0.55, 0.012, -0.6], [-Math.PI / 2, 0, 0.1], false);
add(new THREE.PlaneGeometry(5.5, 2.6), M.field, [1.9, 0.008, -3.4], [-Math.PI / 2, 0, 0], false);

// ---------- gunung latar: punggungan tidak beraturan (BUKAN cone/piramida) ----------
// Siluet diekstrusi: beberapa puncak beda tinggi + bahu bertingkat + lembah miring,
// permukaan painted strata/retakan/semak dari mountainTex, outline tinta dari edge pass kit.
function ridge(pts, depth, mat, z) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], -0.25);
  for (const [x, y] of pts) s.lineTo(x, y);
  s.lineTo(pts[pts.length - 1][0], -0.25); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 2, steps: 1});
  return add(geo, mat, [0, 0, z]);
}
// bidang segitiga terang/gelap di muka lereng (facet painted, nempel di depan siluet)
function facet(a, b, c, mat, z) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, z, ...b, z, ...c, z]), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0.5, 1]), 2));
  geo.computeVertexNormals();
  const m = add(geo, mat, [0, 0, 0], [0, 0, 0], false); m.material = mat; return m;
}
function slopeBush(x, y, z, s) {
  const b = add(new THREE.SphereGeometry(0.13 * s, 12, 9), (x * 7 + y * 3) % 2 > 0.8 ? M.leafL : M.leaf, [x, y, z], [0, 0, 0], false);
  b.scale.set(1.45, 0.72, 0.55);
  const b2 = add(new THREE.SphereGeometry(0.09 * s, 11, 8), M.leafL, [x + 0.13 * s, y + 0.05 * s, z + 0.02], [0, 0, 0], false);
  b2.scale.set(1.3, 0.7, 0.5);
}
function slopeTree(x, y, z, s) {
  add(new THREE.CylinderGeometry(0.018 * s, 0.03 * s, 0.3 * s, 7), M.trunk, [x, y + 0.13 * s, z], [0, 0, 0.08], false);
  const c = add(new THREE.SphereGeometry(0.17 * s, 12, 9), M.leaf, [x + 0.03 * s, y + 0.38 * s, z], [0, 0, 0], false);
  c.scale.set(1.2, 0.9, 0.6);
  const c2 = add(new THREE.SphereGeometry(0.12 * s, 11, 8), M.leafL, [x + 0.16 * s, y + 0.3 * s, z + 0.02], [0, 0, 0], false);
  c2.scale.set(1.15, 0.85, 0.55);
}
// punggungan jauh (lebih pucat kena haze, puncak bergeser dari punggungan utama)
ridge([[-5.6, 1.6], [-5.0, 2.55], [-4.6, 2.72], [-4.05, 2.3], [-3.45, 3.2], [-3.05, 3.32], [-2.45, 2.62],
       [-1.85, 2.95], [-1.45, 2.55], [-0.8, 3.28], [-0.4, 3.18], [0.3, 2.6], [0.95, 3.42], [1.35, 3.3],
       [2.0, 2.72], [2.65, 3.18], [3.05, 3.05], [3.7, 2.5], [4.4, 2.95], [4.85, 2.6], [5.6, 1.8]],
      0.8, M.mountainFar, -7.1);
// punggungan utama: puncak lebar berplateau, lembah dangkal, bahu bertingkat, lereng asimetris
const mainRidge = [[-5.4, 0.8], [-4.9, 1.6], [-4.55, 1.95], [-4.1, 1.7], [-3.55, 2.45], [-3.25, 2.55],
  [-2.8, 2.0], [-2.35, 2.15], [-1.95, 2.85], [-1.65, 2.8], [-1.2, 2.1], [-0.7, 2.3], [-0.25, 1.95],
  [0.35, 2.55], [0.65, 2.62], [1.15, 2.1], [1.6, 2.3], [2.15, 2.95], [2.5, 2.88], [3.0, 2.25],
  [3.55, 2.45], [4.05, 1.9], [4.6, 2.3], [5.0, 1.75], [5.4, 1.0]];
ridge(mainRidge, 0.95, M.mountain, -6.25);
// facet terang di lereng kiri puncak, gelap di lereng kanan — muka gunung tidak rata polos
const FZ = -5.24;
facet([-3.4, 2.5], [-2.82, 2.02], [-3.3, 0.95], M.facetD, FZ);
facet([-3.4, 2.5], [-4.08, 1.72], [-3.85, 0.9], M.facetL, FZ);
facet([-1.8, 2.82], [-2.33, 2.17], [-1.95, 1.1], M.facetL, FZ);
facet([-1.8, 2.82], [-1.22, 2.12], [-1.35, 1.0], M.facetD, FZ);
facet([0.5, 2.58], [-0.23, 1.97], [0.15, 0.9], M.facetL, FZ);
facet([0.5, 2.58], [1.13, 2.12], [0.95, 0.95], M.facetD, FZ);
facet([2.32, 2.92], [1.62, 2.32], [2.05, 1.05], M.facetL, FZ);
facet([2.32, 2.92], [2.98, 2.27], [2.8, 1.0], M.facetD, FZ);
facet([3.55, 2.43], [3.02, 2.27], [3.4, 1.0], M.facetL, FZ);
facet([4.6, 2.28], [4.07, 1.92], [4.45, 0.95], M.facetD, FZ);
// garis punggung (crest) mengikuti siluet, warna batu terang
{
  const crestPts = mainRidge.map(([x, y]) => new THREE.Vector3(x, y - 0.03, FZ + 0.015));
  const crest = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crestPts, false, 'catmullrom', 0.08), 140, 0.032, 7),
                               paint({color: '#d6c3a2'}));
  crest.castShadow = false; crest.receiveShadow = true; scene.add(crest);
}
// jalur tanah zigzag naik lereng kanan + semak/pohon kecil nempel lereng
for (const [[x1, y1], [x2, y2]] of [[[2.95, 0.35], [3.35, 0.72]], [[3.35, 0.72], [3.02, 1.08]], [[3.02, 1.08], [3.42, 1.44]], [[3.42, 1.44], [3.18, 1.78]]]) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  box(len, 0.075, 0.03, M.path, [(x1 + x2) / 2, (y1 + y2) / 2, FZ + 0.01], 0.03, [0, 0, Math.atan2(y2 - y1, x2 - x1)]);
}
for (const [x, y, s] of [[-4.15, 1.15, 1.1], [-3.15, 1.35, 0.9], [-2.05, 1.5, 1], [-1.3, 1.25, 0.85], [-0.35, 1.35, 0.95],
                         [0.62, 1.45, 0.9], [1.62, 1.3, 1], [2.62, 1.55, 0.9], [3.75, 1.25, 1.05], [4.45, 1.4, 0.9],
                         [-3.6, 0.65, 1.2], [-0.85, 0.7, 1.15], [1.15, 0.68, 1.2], [3.3, 0.6, 1.1]]) slopeBush(x, y, FZ + 0.03, s);
for (const [x, y, s] of [[-4.5, 1.35, 0.9], [-2.65, 1.55, 0.8], [-0.95, 1.5, 0.85], [1.95, 1.6, 0.8], [3.95, 1.5, 0.9], [-1.7, 0.95, 1]]) slopeTree(x, y, FZ + 0.04, s);
// bahu bukit depan kiri/kanan (rendah, celah tengah buat papan GEHLAUR + jalan tetap kelihatan)
ridge([[-5.4, 0.5], [-4.7, 1.05], [-4.25, 1.18], [-3.65, 0.85], [-3.0, 1.28], [-2.6, 1.2], [-2.05, 0.82], [-1.55, 0.92], [-1.2, 0.38]], 0.7, M.mountain, -4.75);
ridge([[2.6, 0.4], [3.15, 0.95], [3.55, 1.02], [4.1, 0.75], [4.75, 1.15], [5.15, 1.05], [5.4, 0.55]], 0.7, M.mountain, -4.75);
// matahari + awan painted
const sunDisc = add(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({color: '#fff3c4', toneMapped: false}), [1.55, 3.15, -5.9], [0, 0, 0], false);
for (const [x, y, s] of [[-1.7, 3.0, 1], [0.2, 3.45, 0.8], [2.6, 2.75, 0.7]]) {
  for (const [dx, dy, r] of [[0, 0, 0.34], [0.34, -0.05, 0.26], [-0.34, -0.04, 0.25]]) {
    const b = add(new THREE.SphereGeometry(r * s, 14, 11), paint({color: '#ffffff'}), [x + dx * s, y + dy * s, -5.4], [0, 0, 0], false);
    b.scale.set(1.5, 0.55, 0.5);
  }
}
// tebing yang dipukul Manjhi (kanan): tumpukan batu painted beroutline tinta
const cliffParts = [
  [1.35, 0.55, -0.55, 1.5, 1.1, 1.1, 0.06], [1.45, 1.45, -0.6, 1.35, 0.95, 1.0, -0.05],
  [1.55, 2.25, -0.65, 1.15, 0.85, 0.95, 0.09], [1.7, 2.95, -0.7, 0.9, 0.7, 0.85, -0.07],
  [0.95, 0.3, -0.25, 0.7, 0.6, 0.8, 0.14], [1.05, 1.95, -0.45, 0.65, 0.6, 0.75, -0.12],
];
cliffParts.forEach(([x, y, z, w, h, d, rz], i) => box(w, h, d, i % 3 === 1 ? M.rockL : M.rock, [x, y, z], 0.09, [0, i * 0.35, rz]));
// bahu gunung di belakang tebing: lempeng batu miring naik ke belakang, menyambung tebing
// ke punggungan latar — tebing terbaca dinding gunung yang sama, bukan blok terpisah.
// Semua di z <= -1.15 (di belakang aktor/palu), tekstur gunung yang sama.
for (const [x, y, z, w, h, d, ry, rz] of [
  [1.85, 1.15, -1.35, 1.7, 2.3, 0.9, 0.35, 0.1], [2.25, 1.7, -2.15, 1.9, 3.0, 0.95, 0.5, -0.06],
  [2.6, 2.15, -3.1, 2.1, 3.7, 1.0, 0.42, 0.08], [1.55, 0.75, -1.7, 1.15, 1.5, 0.85, -0.3, 0.16],
  [2.95, 1.35, -2.6, 1.3, 2.2, 0.9, 0.75, -0.12],
]) box(w, h, d, M.mountain, [x, y, z], 0.14, [0, ry, rz]);
for (const [x, y, z, s] of [[2.05, 2.55, -1.9, 0.9], [2.5, 3.15, -2.8, 1], [1.8, 1.7, -1.45, 0.8]]) slopeBush(x, y, z, s);
// takik hasil pukulan + puing di kaki tebing
box(0.34, 0.5, 0.12, M.rockL, [0.83, 1.28, -0.18], 0.05, [0, 0.3, 0.15]);
for (let i = 0; i < 9; i++) {
  const s = 0.1 + (i % 3) * 0.05;
  box(s * 1.5, s, s * 1.2, i % 2 ? M.rockD : M.rockL, [0.55 + Math.sin(i * 2.6) * 0.5, s / 2, 0.15 + Math.cos(i * 2.1) * 0.3], 0.03, [0, i * 1.3, 0]);
}
// serpihan batu jatuh tiap pukulan
const chips = [];
for (let i = 0; i < 6; i++) chips.push(box(0.055, 0.045, 0.05, M.rockL, [0.85, 1.25, 0.02], 0.015, [0, i, 0]));

// rumah desa kiri-latar + pohon
for (const [x, z, s] of [[-2.15, -3.1, 1], [-1.25, -3.5, 0.82]]) {
  box(1.05 * s, 0.8 * s, 0.8 * s, M.wall, [x, 0.4 * s, z], 0.02);
  const roof = add(new THREE.ConeGeometry(0.85 * s, 0.55 * s, 4), M.roof, [x, 1.05 * s, z]);
  roof.rotation.y = Math.PI / 4;
  box(0.24 * s, 0.42 * s, 0.05, M.dark, [x, 0.24 * s, z + 0.42 * s], 0.01);
}
const trees = [];
for (const [x, z, s] of [[-2.35, -1.7, 1], [2.15, -2.5, 1.15], [-2.5, -0.6, 0.8]]) {
  add(new THREE.CylinderGeometry(0.07 * s, 0.12 * s, 1.25 * s, 10), M.trunk, [x, 0.62 * s, z]);
  const can = new THREE.Group(); can.position.set(x, 1.65 * s, z); scene.add(can); trees.push(can);
  for (const [dx, dy, r] of [[0, 0.18, 0.52], [-0.4, -0.05, 0.38], [0.4, -0.02, 0.4], [0.05, 0.5, 0.4]]) {
    const b = add(new THREE.SphereGeometry(r * s, 14, 11), (dx + dy) > 0.2 ? M.leafL : M.leaf, [0, 0, 0]);
    b.position.set(dx * s, dy * s, 0); b.scale.set(1.15, 0.85, 0.9); can.add(b);
  }
}
// papan GEHLAUR di latar tengah, tinggi di atas jalan (utuh di frame lebar)
add(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 8), M.trunk, [0.12, 0.75, -3.35]);
box(0.92, 0.33, 0.05, M.sign, [0.12, 1.62, -3.35], 0.015, [0, 0.05, 0]);

// ---------- light: siang hangat sekelas golden milk-shop ----------
scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.3));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.55); sun.position.set(2.5, 5, 4); sun.target.position.set(-0.4, 0, -1.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
sun.shadow.bias = -0.0015; sun.shadow.radius = 5; scene.add(sun, sun.target);

// ---------- aktor: L.person kit murni, looks cuma warna/preset kit ----------
const manjhi = L.person({seed: 31, hat: false, hair: '#2b211c', top: '#d96f32', topShade: '#b5501f',
                         apron: null, buttons: false, zip: false, face: 'tired', holding: 'none'}, [0.3, 0, -0.05], 1.74, 0.26);
const neigh1 = L.person({seed: 17, hat: false, hair: '#5a3a24', top: '#3b8fd9', topShade: '#2a6aa8',
                         apron: null, buttons: false, zip: true, face: 'happy', holding: 'none'}, [-0.5, 0, -0.25], 1.72, 0.26);
const neigh2 = L.person({seed: 23, hat: false, hair: '#8f8a86', top: '#4cab6a', topShade: '#37854f',
                         apron: null, buttons: false, zip: false, face: 'happy', holding: 'none'}, [-0.98, 0, 0.1], 1.68, 0.26);
const air = L.dust(36, [-1.6, 0.4, -2.2], [1.4, 2.6, 0.8], '#fff4dc', 0.02, 0.5);

// palu + pahat: prop painted di dunia, tangan reach ke prop
const hammer = new THREE.Group(); scene.add(hammer);
const handle = add(new THREE.CylinderGeometry(0.017, 0.02, 0.5, 10), M.wood, [0, 0.25, 0]); hammer.add(handle);
const head = box(0.21, 0.1, 0.1, M.steel, [0, 0.5, 0], 0.02); hammer.add(head);
const chisel = add(new THREE.CylinderGeometry(0.016, 0.026, 0.34, 8), M.steel, [0.98, 1.24, 0.02], [0, 0, 1.25]);

const MX = 0.3; // posisi dasar Manjhi saat memukul
function poseHit(t, mx = MX, face = 'tired') {
  manjhi.position.x = mx; manjhi.position.z = -0.05;
  const p = t * Math.PI * 2 * 1.35;                       // 1,35 pukulan/detik
  const swing = Math.sin(p);
  const grip = [mx + 0.35 + 0.04 * Math.cos(p), 0.96 + 0.09 * Math.max(0, swing), 0.14];
  hammer.position.set(...grip); hammer.rotation.z = -0.38 + 0.42 * swing;
  chisel.visible = true; chisel.position.set(mx + 0.46, 1.2, 0.1); chisel.rotation.z = 1.25;
  L.act(manjhi, {face, lean: 5 + 3.5 * swing, tilt: 3 + 3 * swing, bob: -4 * Math.max(0, -swing),
                 reach: grip, reachL: [mx + 0.37, 1.14, 0.12],
                 blink: (t % 2.7) > 2.55 && (t % 2.7) < 2.62});
  chips.forEach((c, i) => {
    const k = ((t * 1.35 + i / 6) % 1);
    c.position.set(0.86 + Math.sin(i * 2.4) * 0.14 * k, 1.26 - k * k * 1.15, 0.05 + Math.cos(i * 1.9) * 0.1 * k);
    c.rotation.set(k * 5 + i, i, k * 3);
  });
}
function poseLaugh(t) {
  neigh1.position.set(-0.5, neigh1.position.y, -0.25);
  neigh2.position.set(-0.98, neigh2.position.y, 0.1);
  L.act(neigh1, {face: 'happy', lean: -4 + 4 * Math.sin(t * 7.5), tilt: 8 + 5 * Math.sin(t * 7.5 + 1),
                 bob: -11 * Math.abs(Math.sin(t * 7.5)), wave: 24 + 18 * Math.sin(t * 11)});
  L.act(neigh2, {face: 'happy', lean: 5 + 4 * Math.sin(t * 6.8 + 2), tilt: -7 + 5 * Math.sin(t * 6.8),
                 bob: -10 * Math.abs(Math.sin(t * 6.8 + 1)), armL: -55 + 20 * Math.sin(t * 9)});
}
function poseWalk(t, k) {
  const mx = -0.75 + 1.05 * k;
  manjhi.position.x = mx; manjhi.position.z = 0.35;
  const grip = [mx + 0.38, 0.66 + 0.04 * Math.sin(t * 9.5), 0.55];
  hammer.position.set(...grip); hammer.rotation.z = 1.05 + 0.12 * Math.sin(t * 9.5);
  chisel.visible = true; chisel.position.set(mx - 0.34, 0.78, 0.48); chisel.rotation.z = -0.5;
  L.act(manjhi, {face: 'tired', walk: t * 9.5, bob: -Math.abs(Math.sin(t * 9.5)) * 16,
                 lean: 3, tilt: 2, reach: grip, reachL: [mx - 0.32, 0.8, 0.48]});
  chips.forEach(c => { c.position.y = -1; });
}

// ---------- sample 10 dtk: 6 shot 1,4–1,8 dtk, zoom punch kit, caption 2 kata ----------
L.play({
  seconds: 10,
  captions: [[0.25, 1.05, 'Pria ini'], [1.05, 1.9, 'diejek gila'], [1.9, 2.75, 'cuma gara-gara'],
             [2.75, 3.6, 'memukul gunung'], [3.6, 4.45, 'pakai palu kecil'], [4.7, 5.55, 'Namanya Dashrath'],
             [5.55, 6.4, 'Manjhi, buruh'], [6.4, 7.25, 'miskin dari'], [7.25, 8.1, 'Desa Gehlaur'],
             [8.1, 9.0, 'Bihar, India']],
  shots: [
    {from: 0, to: 1.8, zoom: {punches: [[0, 0.22], [0.9, 0.14]]}, focusOn: () => manjhi.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([-0.1, 1.42, 5.15], [-0.02, 1.4, 4.9], smooth(k))); camera.lookAt(-0.08, 1.18, -0.4);
       L.face(manjhi); L.face(neigh1); L.face(neigh2);
       poseHit(t); poseLaugh(t);
     }},
    {from: 1.8, to: 3.6, zoom: {punches: [[1.75, 0.2], [2.8, 0.12]]}, focusOn: () => manjhi.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([0.05, 1.32, 2.9], [0.12, 1.3, 2.65], smooth(k))); camera.lookAt(0.42, 1.12, -0.2);
       L.face(manjhi); poseHit(t, MX, 'angry'); poseLaugh(t);
     }},
    {from: 3.6, to: 5.2, zoom: {punches: [[3.55, 0.2], [4.4, 0.1]]}, focusOn: () => neigh1.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([-0.82, 1.32, 2.95], [-0.8, 1.3, 2.75], smooth(k))); camera.lookAt(-0.82, 1.1, -0.2);
       L.face(neigh1); L.face(neigh2); L.face(manjhi);
       poseLaugh(t); poseHit(t);
     }},
    {from: 5.2, to: 7.0, zoom: {start: 1.3, punches: [[5.15, -0.28, 0.6]]}, focusOn: () => manjhi.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([-0.3, 1.35, 4.3], [-0.1, 1.33, 4.1], smooth(k))); camera.lookAt(-0.15, 1.1, 0);
       L.face(manjhi); L.face(neigh1); L.face(neigh2);
       poseWalk(t, smooth(k)); poseLaugh(t);
     }},
    {from: 7.0, to: 8.6, zoom: {punches: [[6.95, 0.2], [7.8, 0.12]]}, focusOn: () => manjhi.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([-0.35, 1.5, 3.3], [-0.25, 1.46, 3.05], smooth(k))); camera.lookAt(0.35, 1.18, -0.3);
       L.face(manjhi); L.face(neigh1); L.face(neigh2);
       poseHit(t, MX, 'tired'); poseLaugh(t);
     }},
    {from: 8.6, to: 10, zoom: {start: 1.35, punches: [[8.55, -0.4, 0.7]]}, focusOn: () => manjhi.position.toArray(),
     camera(t, k) {
       camera.position.set(...mix([-0.05, 1.45, 4.7], [-0.12, 1.52, 5.6], smooth(k))); camera.lookAt(-0.1, 1.22, -0.6);
       L.face(manjhi); L.face(neigh1); L.face(neigh2);
       poseHit(t); poseLaugh(t);
     }},
  ],
  world(t) {
    air.position.y = t * 0.03; air.rotation.y = t * 0.02;
    trees.forEach((c, i) => { c.rotation.z = Math.sin(t * 1.4 + i * 2.1) * 0.02; });
  },
});
