// Katalog 100 daun/tanaman stok Sen — perintah Baginda Raja 2026-12-22
// ("Daun variasi dari smeua daun yang ada minimal 100", "Kaya daun singkng,
// kelapa, rumput ilalang kaya gitu", "Tanaman rambat juga").
// 10 halaman x 10 tanaman, still di 0,5/1,5/.../9,5 dtk. Skala tampilan
// DINORMALKAN per tanaman (tinggi tampil ±2,6 m) supaya bentuk daun terbaca;
// tinggi alami tiap tanaman ada di README-daun-100.md. Person kit 1,74 m di
// halaman 1 buat pembanding ukuran sel katalog. Bukan episode: tanpa
// caption/audio. look.js + person.js kit apa adanya.
import {makeLook} from '/cartoon/look.js';
import {makeDaun100, DAUN100} from './daun-100.js';

const L = makeLook({bg: '#d8e6e2', fog: '#e3ecd8', fogDensity: 0.008, exposure: 1.04, focus: 24, blur: 6.0,
                    bloom: [0.28, 0.45, 0.95], seed: 41});
const {THREE, scene, camera, tex, line, brush, paint, add, box} = L;
const T = makeDaun100(L);

scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.25));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.6);
sun.position.set(7, 16, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -2;
sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);

function label(text, x, y, w = 2.9) {
  const t = tex(1024, 190, (g, gw, gh) => {
    g.fillStyle = '#7a5330'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#8f653c', 26, 60, 0.4);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = `900 ${text.length > 20 ? 58 : text.length > 15 ? 72 : 88}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif`;
    g.fillText(text, gw / 2, gh / 2 + 4);
    line(g, 10, 10, gw - 10, 10, 12); line(g, gw - 10, 10, gw - 10, gh - 10, 13);
    line(g, gw - 10, gh - 10, 10, gh - 10, 13); line(g, 10, gh - 10, 10, 10, 11);
  });
  box(w, w * 0.185, 0.06, paint({map: t}), [x, y, 2.2], 0.02);
}
function title(text, x) {
  const t = tex(1600, 220, (g, gw, gh) => {
    g.fillStyle = '#5d4023'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#7a5330', 40, 80, 0.45);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = '900 92px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif';
    g.fillText(text, gw / 2, gh / 2 + 5);
    line(g, 12, 12, gw - 12, 12, 14); line(g, gw - 12, 12, gw - 12, gh - 12, 15);
    line(g, gw - 12, gh - 12, 12, gh - 12, 15); line(g, 12, gh - 12, 12, 12, 13);
  });
  box(9.2, 1.26, 0.08, paint({map: t}), [x, 15.95, 0.2], 0.03);
}

const groundMat = paint({color: '#7fa653'});
const groundEdge = paint({color: '#5d7d3e'});
const ROW_Y = [12.4, 9.5, 6.6, 3.7, 0.8];
const COL_X = [-2.65, 2.65];
let person = null;

for (let page = 0; page < 10; page++) {
  const px = page * 30;
  const first = page * 10 + 1;
  title(`DAUN INDO ${first}-${first + 9}`, px);
  label('skala tampilan dinormalkan', px, -0.25, 4.6);
  for (let row = 0; row < 5; row++) {
    const y = ROW_Y[row];
    box(11, 0.24, 5.6, groundMat, [px, y - 0.12, 0], 0.04);
    box(11, 0.3, 0.35, groundEdge, [px, y - 0.15, 2.8], 0.04);
    for (let col = 0; col < 2; col++) {
      const n = first + row * 2 + col;
      const d = DAUN100[n - 1];
      const effH = (d[2] === 'pohon' || d[2] === 'palem') ? d[5] * 1.14 : d[5];
      const scale = Math.min(2.38 / effH, 2.85 / d[6]);
      const tanah = d[7].mode === 'tanah';
      if (tanah) box(3.1, 0.5, 2.2, paint({color: '#8a6a48'}), [px + COL_X[col], y + 0.25, 1.15], 0.08);
      T.tanaman({nomor: n, x: px + COL_X[col], y: tanah ? y + 0.5 : y, z: tanah ? 1.15 : 0.35, seed: 7 + n, scale});
      label(`${String(n).padStart(2, '0')} ${d[0]}`, px + COL_X[col], y + 0.3, 2.7);
    }
  }
  if (page === 0) {
    person = L.person({seed: 31, hat: false, hair: '#2b211c', top: '#d96f32', topShade: '#b5501f',
                       apron: null, buttons: false, zip: false, face: 'smirk', holding: 'none'},
                      [0, ROW_Y[0], 2.1], 1.74, 0.26);
    label('person 1,74m', 0, ROW_Y[0] + 2.05, 2.2);
  }
}

const shots = Array.from({length: 10}, (_, i) => ({
  from: i, to: i + 1, fade: 0, zoom: {start: 1, creep: 0},
  focusOn: () => [i * 30, 7.2, 0],
  camera(t) {
    camera.position.set(i * 30, 7.5, 21.5);
    camera.lookAt(i * 30, 7.2, 0);
    sun.position.set(i * 30 + 7, 16, 10);
    sun.target.position.set(i * 30, 0, 0);
    sun.target.updateMatrixWorld();
    if (person) {
      person.rotation.set(0, 0, 0);
      L.act(person, {face: 'smirk', lean: 3, wave: 26 + 10 * Math.sin(t * 9)});
    }
  },
}));
L.play({seconds: 10, fade: 0, shots, captions: [], world() {}});
