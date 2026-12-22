// Preview aset stok DAUN RIMBUN murni kit Sen — 3 varian + pohon utuh + person
// pembanding skala. Bukan episode, tanpa caption/audio.
import {makeLook} from '/cartoon/look.js';
import {makeDaunRimbun} from './daun-rimbun.js';

const L = makeLook({bg: '#cfe0e2', fog: '#eadbc0', fogDensity: 0.012, exposure: 0.92, focus: 14.4, blur: 6.0,
                    bloom: [0.28, 0.45, 0.95], seed: 53});
const {THREE, scene, camera, tex, line, brush, paint, add, box} = L;
const D = makeDaunRimbun(L);

scene.add(new THREE.HemisphereLight('#fff3df', '#8a7a64', 1.3));
const sun = new THREE.DirectionalLight('#ffe7c2', 1.55);
sun.position.set(3, 14, 8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -2;
sun.shadow.bias = -0.0015; sun.shadow.radius = 5;
scene.add(sun, sun.target);

function label(text, x, y, w = 2.6) {
  const t = tex(1024, 200, (g, gw, gh) => {
    g.fillStyle = '#7a5330'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#8f653c', 30, 70, 0.4);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = `900 ${text.length > 15 ? 64 : 86}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif`;
    g.fillText(text, gw / 2, gh / 2 + 4);
    line(g, 10, 10, gw - 10, 10, 12); line(g, gw - 10, 10, gw - 10, gh - 10, 13);
    line(g, gw - 10, gh - 10, 10, gh - 10, 13); line(g, 10, gh - 10, 10, 10, 11);
  });
  box(w, w * 0.195, 0.06, paint({map: t}), [x, y, 1.05], 0.02);
}
function title(text) {
  const t = tex(1600, 220, (g, gw, gh) => {
    g.fillStyle = '#5d4023'; g.fillRect(0, 0, gw, gh);
    brush(g, gw, gh, '#7a5330', 40, 80, 0.45);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
    g.font = '900 112px "Arial Rounded MT Bold", "Nunito", "Arial Black", "DejaVu Sans", sans-serif';
    g.fillText(text, gw / 2, gh / 2 + 5);
    line(g, 12, 12, gw - 12, 12, 14); line(g, gw - 12, 12, gw - 12, gh - 12, 15);
    line(g, gw - 12, gh - 12, 12, gh - 12, 15); line(g, 12, gh - 12, 12, 12, 13);
  });
  box(6.4, 0.88, 0.08, paint({map: t}), [0, 10.15, 0.2], 0.03);
}

title('DAUN RIMBUN');
const groundMat = paint({color: '#cdb27a'});
const grassMat = paint({color: '#8fae5e'});
for (const y of [6.05, 3.35, 0.3]) {
  box(8.3, 0.22, 2.6, groundMat, [0, y - 0.11, -0.2], 0.04);
  box(8.3, 0.07, 2.6, grassMat, [0, y + 0.015, -0.2], 0.03);
}

// baris 1: pohon utuh + person 1,74 m di bawah naungan + tajuk saja (v1)
D.pohonRimbun({x: -2.05, y: 6.08, z: -0.35, seed: 7});
const person = L.person({seed: 31, hat: false, hair: '#2b211c', top: '#d96f32', topShade: '#b5501f',
                         apron: null, buttons: false, zip: false, face: 'smirk', holding: 'none'},
                        [-0.55, 6.08, 0.55], 1.74, 0.26);
D.daunRimbun({x: 2.0, y: 8.15, z: -0.3, variant: 1, seed: 21, scale: 0.8});
label('pohon rimbun', -2.5, 5.82, 2.15);
label('person 1,74m', -0.45, 5.82, 2.0);
label('v1 · tajuk saja', 1.95, 5.82, 2.15);

// baris 2: semak rimbun (v2) dua seed + satu warna musim lain
D.daunRimbun({x: -2.15, y: 3.38, z: -0.25, variant: 2, seed: 5, scale: 1.3});
D.daunRimbun({x: 0.45, y: 3.38, z: 0.05, variant: 2, seed: 17, scale: 1.0});
D.daunRimbun({x: 2.55, y: 3.38, z: -0.1, variant: 2, seed: 29, scale: 0.85, color: '#8a8f3a'});
label('v2 · semak rimbun', -1.7, 3.12, 2.4);
label('warna lain', 2.35, 3.12, 1.9);

// baris 3: kanopi menjuntai (v3) di atas jalan, digantung di balok kayu
const postMat = paint({color: '#7a5330'});
for (const x of [-2.85, 2.85])
  add(new THREE.CylinderGeometry(0.07, 0.09, 2.15, 9), postMat, [x, 0.33 + 1.07, -0.55]);
add(new THREE.CylinderGeometry(0.06, 0.06, 6.0, 9), postMat, [0, 2.52, -0.55], [0, 0, Math.PI / 2]);
D.daunRimbun({x: 0, y: 2.48, z: -0.3, variant: 3, seed: 9, scale: 0.92});
label('v3 · kanopi menjuntai', 0, 0.58, 2.7);

const shots = [{
  from: 0, to: 1, fade: 0, zoom: {start: 1, creep: 0},
  focusOn: () => [0, 5.2, 0],
  camera(t) {
    camera.position.set(0, 5.45, 15.2);
    camera.lookAt(0, 5.2, 0);
    person.rotation.set(0, 0, 0);
    L.act(person, {face: 'smirk', lean: 3, wave: 26 + 10 * Math.sin(t * 9)});
  },
}];
L.play({seconds: 1, fade: 0, shots, captions: [], world() {}});
