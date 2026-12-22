// Preview revisi gunung stok Sen v3 — massa 3D berfaset, muka dominan batu,
// nol ijo-ijo gumpalan. 3 varian skala natural, person + tebing pembanding.
// v2 ditolak Baginda Raja: "Itu yang ijo ijo apaan" / "Jelek amat". Bukan episode.
import {makeLook} from '/cartoon/look.js';
import {makeAssets} from './assets.js';

const L = makeLook({bg: '#d8e6e2', fog: '#eadbc0', fogDensity: 0.008, exposure: 0.95, focus: 24, blur: 6.0,
                    bloom: [0.28, 0.45, 0.95], seed: 41});
const {THREE, scene, camera, tex, line, brush, paint, add, box} = L;
const A = makeAssets(L);

scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.25));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.6);
sun.position.set(7, 16, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -9; sun.shadow.camera.right = 9;
sun.shadow.camera.top = 20; sun.shadow.camera.bottom = -2;
sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);

function label(text, x, y, w = 3.2) {
  const t = tex(1024, 200, (g, gw, gh) => {
    g.fillStyle = '#7a5330'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#8f653c', 30, 70, 0.4);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = `900 ${text.length > 17 ? 60 : 82}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif`;
    g.fillText(text, gw / 2, gh / 2 + 4);
    line(g, 10, 10, gw - 10, 10, 12); line(g, gw - 10, 10, gw - 10, gh - 10, 13);
    line(g, gw - 10, gh - 10, 10, gh - 10, 13); line(g, 10, gh - 10, 10, 10, 11);
  });
  box(w, w * 0.195, 0.06, paint({map: t}), [x, y, 3.1], 0.02);
}
function title(text) {
  const t = tex(1600, 220, (g, gw, gh) => {
    g.fillStyle = '#5d4023'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#7a5330', 40, 80, 0.45);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = '900 104px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif';
    g.fillText(text, gw / 2, gh / 2 + 5);
    line(g, 12, 12, gw - 12, 12, 14); line(g, gw - 12, 12, gw - 12, gh - 12, 15);
    line(g, gw - 12, gh - 12, 12, gh - 12, 15); line(g, 12, gh - 12, 12, 12, 13);
  });
  box(8.8, 1.2, 0.08, paint({map: t}), [0, 17.9, 0.2], 0.03);
}

title('GUNUNG REVISI V3');
const groundMat = paint({color: '#cdb27a'});
const groundEdge = paint({color: '#a98a58'});
const ROWS = [
  {y: 11.55, variant: 1, seed: 7, text: 'v1 · massa plateau', lapisan: 2},
  {y: 5.8, variant: 2, seed: 21, text: 'v2 · punggungan panjang', lapisan: 1},
  {y: 0.05, variant: 3, seed: 33, text: 'v3 · dua massa berlembah', lapisan: 1},
];
for (const row of ROWS) {
  box(12.1, 0.24, 6.4, groundMat, [0, row.y - 0.12, 0.1], 0.04);
  box(12.1, 0.3, 0.35, groundEdge, [0, row.y - 0.15, 3.25], 0.04);
  A.gunung({x: 0, y: row.y, z: -0.55, variant: row.variant, seed: row.seed, lapisan: row.lapisan});
  label(row.text, -3.55, row.y + 0.42, 4.1);
}
// pembanding skala di baris bawah: tebing (tidak menyentuh rak di atasnya) + person
A.tebing({x: 4.35, y: 0.05, z: 1.15, seed: 5, scale: 0.82});
const person = L.person({seed: 31, hat: false, hair: '#2b211c', top: '#d96f32', topShade: '#b5501f',
                         apron: null, buttons: false, zip: false, face: 'smirk', holding: 'none'},
                        [2.35, 0.05, 2.75], 1.74, 0.26);
label('person 1,74m', 0.55, 0.42, 2.9);

const shots = [{
  from: 0, to: 1, fade: 0, zoom: {start: 1, creep: 0},
  focusOn: () => [0, 8.9, 0],
  camera(t) {
    camera.position.set(0, 9.6, 24.5);
    camera.lookAt(0, 8.9, 0);
    person.rotation.set(0, 0, 0);
    L.act(person, {face: 'smirk', lean: 3, wave: 26 + 10 * Math.sin(t * 9)});
  },
}];
L.play({seconds: 1, fade: 0, shots, captions: [], world() {}});
