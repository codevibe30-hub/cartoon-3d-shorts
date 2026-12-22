// Katalog stok aset Sen v1 — 4 halaman rak berlabel, still di 0,5/1,5/2,5/3,5 dtk.
// Bukan episode: tidak ada caption/audio. look.js + person.js kit apa adanya.
import {makeLook} from '/cartoon/look.js';
import {makeAssets} from './assets.js';

const L = makeLook({bg: '#cfe0e2', fog: '#eadbc0', fogDensity: 0.012, exposure: 0.92, focus: 8.9, blur: 6.0,
                    bloom: [0.28, 0.45, 0.95], seed: 41});
const {THREE, scene, camera, tex, line, brush, paint, add, box} = L;
const A = makeAssets(L);

scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.3));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.55);
sun.position.set(2.5, 8, 5); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -3;
sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);

const shelfMat = paint({color: '#e8dcc0'});
const shelfEdge = paint({color: '#8a6238'});
function label(text, x, y, w = 0.95) {
  const t = tex(640, 150, (g, gw, gh) => {
    g.fillStyle = '#7a5330'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#8f653c', 26, 60, 0.4);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = `900 ${text.length > 13 ? 62 : 76}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif`;
    g.fillText(text, gw / 2, gh / 2 + 4);
    line(g, 8, 8, gw - 8, 8, 9); line(g, gw - 8, 8, gw - 8, gh - 8, 10);
    line(g, gw - 8, gh - 8, 8, gh - 8, 10); line(g, 8, gh - 8, 8, 8, 8);
  });
  box(w, w * 0.235, 0.04, paint({map: t}), [x, y, 0.62], 0.012);
}
function title(text) {
  const t = tex(1280, 200, (g, gw, gh) => {
    g.fillStyle = '#5d4023'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#7a5330', 36, 70, 0.45);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = '900 82px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif';
    g.fillText(text, gw / 2, gh / 2 + 5);
    line(g, 10, 10, gw - 10, 10, 12); line(g, gw - 10, 10, gw - 10, gh - 10, 13);
    line(g, gw - 10, gh - 10, 10, gh - 10, 13); line(g, 10, gh - 10, 10, 10, 11);
  });
  box(3.75, 0.55, 0.06, paint({map: t}), [0, 6.62, 0.1], 0.02);
}
const ROWS = [0.15, 2.25, 4.35];
function shelves() {
  for (const y of ROWS) {
    box(4.35, 0.14, 1.5, shelfMat, [0, y - 0.07, -0.1], 0.03);
    box(4.35, 0.09, 0.08, shelfEdge, [0, y - 0.16, 0.62], 0.02);
  }
  box(0.14, 6.35, 0.14, shelfEdge, [-2.12, 3.18, 0.45], 0.03);
  box(0.14, 6.35, 0.14, shelfEdge, [2.12, 3.18, 0.45], 0.03);
}
// bungkus satu halaman lalu geser x supaya 4 halaman tidak bertumpuk
function page(idx, build) {
  const before = new Set(scene.children);
  shelves(); build();
  const g = new THREE.Group();
  for (const c of [...scene.children]) if (!before.has(c)) g.add(c);
  g.position.x = idx * 14;
  scene.add(g);
  return g;
}
const lab = (text, x, row, w) => label(text, x, ROWS[row] + 0.14, w);

// ---------- halaman 1: alam besar ----------
let person1;
page(0, () => {
  title('ALAM 1 · GUNUNG');
  A.gunung({x: -1.08, y: ROWS[2], z: -0.35, scale: [0.19, 0.36, 0.19], variant: 1, seed: 7, lapisan: 2});
  A.gunung({x: 1.08, y: ROWS[2], z: -0.35, scale: [0.19, 0.36, 0.19], variant: 2, seed: 21});
  lab('gunung v1', -1.08, 2); lab('gunung v2', 1.08, 2);
  A.gunung({x: -1.08, y: ROWS[1], z: -0.35, scale: [0.19, 0.36, 0.19], variant: 3, seed: 33});
  A.bukit({x: 1.08, y: ROWS[1], z: -0.35, scale: [0.225, 0.42, 0.225], seed: 11});
  lab('gunung v3', -1.08, 1); lab('bukit', 1.08, 1);
  A.tebing({x: -1.38, y: ROWS[0], z: -0.35, scale: 0.44, seed: 5});
  person1 = L.person({seed: 31, hat: false, hair: '#2b211c', top: '#d96f32', topShade: '#b5501f',
                      apron: null, buttons: false, zip: false, face: 'smirk', holding: 'none'},
                     [-0.18, ROWS[0], 0.15], 1.74, 0.26);
  A.batuBesar({x: 0.72, y: ROWS[0], z: -0.1, scale: 0.82, seed: 3});
  A.batuKecil({x: 1.58, y: ROWS[0], z: 0.05, seed: 9, jumlah: 9, sebar: 0.42});
  lab('tebing', -1.38, 0, 0.8); lab('person 1,74m', -0.18, 0, 0.95);
  lab('batuBesar', 0.72, 0, 0.85); lab('batuKecil', 1.58, 0, 0.85);
});

// ---------- halaman 2: pohon & air ----------
page(1, () => {
  title('ALAM 2 · POHON');
  A.pohonRindang({x: -1.38, y: ROWS[2], z: -0.2, scale: 0.66, seed: 13});
  A.pohonKurus({x: 0, y: ROWS[2], z: -0.2, scale: 0.64, seed: 15});
  A.pohonPinus({x: 1.38, y: ROWS[2], z: -0.2, scale: 0.66, seed: 17});
  lab('pohonRindang', -1.38, 2, 1.05); lab('pohonKurus', 0, 2, 1.0); lab('pohonPinus', 1.38, 2, 1.0);
  A.semak({x: -1.42, y: ROWS[1], z: 0, scale: 1.25, seed: 19});
  A.rumput({x: -0.52, y: ROWS[1], z: 0.05, scale: 1.7, seed: 23, jumlah: 16, sebar: 0.42});
  A.jembatan({x: 0.62, y: ROWS[1], z: -0.15, scale: 0.62, seed: 31});
  A.awan({x: 1.55, y: ROWS[1] + 1.25, z: -0.3, scale: 0.95, seed: 29});
  lab('semak', -1.42, 1, 0.75); lab('rumput', -0.52, 1, 0.8);
  lab('jembatan', 0.62, 1, 0.9); lab('awan', 1.55, 1, 0.7);
  A.sungai({x: 0, y: ROWS[0] + 0.01, z: -0.1, rotY: Math.PI / 2, panjang: 3.9, lebar: 1.05, seed: 37});
  lab('sungai + jembatan', 0, 0, 1.35);
});

// ---------- halaman 3: desa ----------
page(2, () => {
  title('DESA 1 · RUMAH');
  A.rumah({x: -1.4, y: ROWS[2], z: -0.25, scale: 0.64, variant: 1, seed: 41, rotY: -0.38});
  A.rumah({x: 0, y: ROWS[2], z: -0.25, scale: 0.64, variant: 2, seed: 43, color: '#d9e4c8', rotY: 0.32});
  A.rumah({x: 1.4, y: ROWS[2], z: -0.25, scale: 0.64, variant: 3, seed: 45, color: '#f2ddc0', rotY: -0.45});
  lab('rumah v1', -1.4, 2, 0.85); lab('rumah v2', 0, 2, 0.85); lab('rumah v3', 1.4, 2, 0.85);
  A.gubuk({x: -1.38, y: ROWS[1], z: -0.2, scale: 0.74, seed: 47, rotY: 0.42});
  A.sumur({x: -0.3, y: ROWS[1], z: -0.1, scale: 0.85, seed: 43, rotY: 0.35});
  A.gerobak({x: 1.08, y: ROWS[1], z: -0.1, scale: 0.8, seed: 53, rotY: -0.25});
  lab('gubuk', -1.38, 1, 0.75); lab('sumur', -0.3, 1, 0.75); lab('gerobak', 1.08, 1, 0.9);
  A.pagar({x: -1.25, y: ROWS[0], z: -0.05, panjang: 1.85, seed: 47});
  A.papanNama({x: 0.08, y: ROWS[0], z: -0.15, teks: 'DESA', scale: 0.92});
  A.tiangLampu({x: 0.82, y: ROWS[0], z: -0.2, scale: 0.78});
  A.jalanTanah({x: 1.62, y: ROWS[0] + 0.01, z: -0.05, panjang: 1.7, lebar: 0.72});
  lab('pagar', -1.25, 0, 0.75); lab('papanNama', 0.02, 0, 0.82);
  lab('tiangLampu', 0.86, 0, 0.82); lab('jalanTanah', 1.66, 0, 0.8);
});

// ---------- halaman 4: desa kecil & props ----------
let person4;
page(3, () => {
  title('DESA 2 · PROPS');
  A.kayuBakar({x: -1.38, y: ROWS[2], z: -0.15, scale: 1.05, seed: 59});
  A.gentong({x: -0.38, y: ROWS[2], z: -0.1, scale: 1.05});
  A.ember({x: 0.42, y: ROWS[2], z: 0, scale: 1.5});
  A.keranjang({x: 1.32, y: ROWS[2], z: -0.05, scale: 1.25, seed: 61});
  lab('kayuBakar', -1.38, 2, 0.95); lab('gentong', -0.38, 2, 0.85);
  lab('ember', 0.42, 2, 0.75); lab('keranjang', 1.32, 2, 0.95);
  A.palu({x: -1.62, y: ROWS[1] + 0.04, z: 0, scale: 1.5, rotY: 0.3});
  A.pahat({x: -1.02, y: ROWS[1] + 0.48, z: 0, scale: 2.3});
  A.kapak({x: -0.42, y: ROWS[1] + 0.04, z: 0, scale: 1.45, rotY: -0.2});
  A.cangkul({x: 0.28, y: ROWS[1] + 0.04, z: 0, scale: 1.3, rotY: 0.65});
  A.sekop({x: 0.98, y: ROWS[1] + 0.06, z: 0, scale: 1.3});
  person4 = L.person({seed: 17, hat: false, hair: '#5a3a24', top: '#3b8fd9', topShade: '#2a6aa8',
                      apron: null, buttons: false, zip: true, face: 'happy', holding: 'none'},
                     [1.68, ROWS[1], 0.1], 1.72, 0.26);
  lab('palu', -1.62, 1, 0.65); lab('pahat', -1.02, 1, 0.7); lab('kapak', -0.42, 1, 0.75);
  lab('cangkul', 0.28, 1, 0.85); lab('sekop', 0.98, 1, 0.75); lab('person', 1.68, 1, 0.75);
  A.karung({x: -1.35, y: ROWS[0], z: -0.05, scale: 1.15});
  A.tali({x: -0.4, y: ROWS[0], z: 0.05, scale: 1.15});
  A.palu({x: 0.62, y: ROWS[0] + 0.98, z: 0.3, rotY: 0.2});
  const p4b = L.person({seed: 23, hat: false, hair: '#8f8a86', top: '#4cab6a', topShade: '#37854f',
                        apron: null, buttons: false, zip: false, face: 'smirk', holding: 'none'},
                       [0.35, ROWS[0], 0.1], 1.7, 0.26);
  person4.userData.mate = p4b;
  A.semak({x: 1.45, y: ROWS[0], z: -0.1, scale: 1.1, seed: 67, color: '#5d8f46'});
  lab('karung', -1.35, 0, 0.8); lab('tali', -0.4, 0, 0.65);
  lab('palu di tangan', 0.5, 0, 1.05); lab('semak var.', 1.45, 0, 0.9);
});


// ---------- halaman 5: BUKTI PAKAI ULANG — komposisi scene BEDA dari Manjhi ----------
// Desa tepi sungai "Sukamaju": dirangkai HANYA dari aset stok + 1 person kit,
// tanpa satu baris pun dari scene Manjhi. Ini cara episode lain memakai stok ini.
let person5;
page(4, () => {
  add(new THREE.PlaneGeometry(18, 16), paint({color: '#cdb27a'}), [0, -0.01, -2], [-Math.PI / 2, 0, 0], false);
  A.gunung({x: 0, y: 0, z: -6.4, variant: 2, seed: 99, lapisan: 2});
  A.bukit({x: -2.6, y: 0, z: -4.6, scale: 0.62, seed: 77});
  A.awan({x: -1.7, y: 3.6, z: -5.2, scale: 1.15, seed: 5});
  A.awan({x: 1.9, y: 4.05, z: -5.4, scale: 0.9, seed: 8});
  A.rumah({x: -1.85, y: 0, z: -3.1, variant: 1, seed: 101, rotY: 0.3, jendelaNyala: true});
  A.rumah({x: 2.05, y: 0, z: -3.45, variant: 3, seed: 103, rotY: -0.35, color: '#f2ddc0'});
  A.gubuk({x: 1.15, y: 0, z: -2.5, scale: 0.8, seed: 107, rotY: -0.5});
  A.pohonRindang({x: -2.5, y: 0, z: -1.7, seed: 109});
  A.pohonPinus({x: 2.75, y: 0, z: -1.9, scale: 0.92, seed: 111});
  A.sungai({x: 0.35, y: 0.01, z: -0.55, rotY: Math.PI / 2, panjang: 9, lebar: 1.35, seed: 113});
  A.jalanTanah({x: -1.15, y: 0.02, z: 0.9, panjang: 4.6, lebar: 1.25, rotY: 0.16});
  A.pagar({x: -2.15, y: 0, z: -0.75, panjang: 2.1, seed: 115, rotY: 0.22});
  A.papanNama({x: -1.55, y: 0, z: 0.55, teks: 'SUKAMAJU', rotY: 0.18});
  A.tiangLampu({x: 1.75, y: 0, z: 0.35, rotY: -0.4});
  A.semak({x: 1.15, y: 0, z: 0.95, seed: 117});
  A.semak({x: -2.6, y: 0, z: 0.75, scale: 0.85, seed: 119, color: '#5d8f46'});
  A.rumput({x: 0.9, y: 0, z: 1.35, seed: 121, jumlah: 18, sebar: 1.1});
  A.batuKecil({x: -0.35, y: 0, z: 1.5, seed: 123, jumlah: 8, sebar: 0.8});
  A.keranjang({x: -0.28, y: 0, z: 1.05, seed: 125});
  A.karung({x: 2.35, y: 0, z: 0.85, scale: 0.9});
  A.gerobak({x: -2.35, y: 0, z: 1.15, scale: 0.85, seed: 127, rotY: 0.5});
  person5 = L.person({seed: 9, hat: false, hair: '#2b211c', top: '#7a4fa3', topShade: '#5d3a80',
                      apron: null, buttons: false, zip: false, face: 'happy', holding: 'none'},
                     [0.28, 0, 0.95], 1.7, 0.26);
});

const shots = [0, 1, 2, 3, 4].map(i => ({
  from: i, to: i + 1, fade: 0, zoom: {start: 1, creep: 0},
  focusOn: () => [i * 14, i === 4 ? 1.2 : 3.3, i === 4 ? 0.6 : 0],
  camera(t) {
    if (i === 4) {   // framing episode biasa, bukan rak katalog
      camera.position.set(i * 14 - 0.15, 1.62, 5.6);
      camera.lookAt(i * 14 - 0.1, 1.28, -0.8);
      person5.rotation.set(0, 0, 0);
      L.act(person5, {face: 'happy', walk: t * 9.5, bob: -Math.abs(Math.sin(t * 9.5)) * 14,
                      lean: 3, tilt: 2, wave: 26 + 10 * Math.sin(t * 9)});
      sun.position.set(i * 14 + 2.5, 8, 5); sun.target.position.set(i * 14, 0, 0);
      return;
    }
    camera.position.set(i * 14, 3.45, 8.9);
    camera.lookAt(i * 14, 3.32, 0);
    sun.position.set(i * 14 + 2.5, 8, 5); sun.target.position.set(i * 14, 0, 0);
    if (i === 0) { person1.rotation.set(0, 0, 0); L.act(person1, {face: 'smirk', lean: 3, wave: 26 + 10 * Math.sin(t * 9)}); }
    if (i === 3) {
      person4.rotation.set(0, 0, 0); L.act(person4, {face: 'happy', lean: 2, wave: 24 + 10 * Math.sin(t * 9)});
      const mate = person4.userData.mate;
      mate.rotation.set(0, 0, 0); L.act(mate, {face: 'smirk', lean: 4, reach: [3 * 14 + 0.62, ROWS[0] + 0.98, 0.3]});
    }
  },
}));
L.play({seconds: 5, fade: 0, shots, captions: [], world() {}});
