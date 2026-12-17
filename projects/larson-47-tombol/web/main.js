import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);


// ---------- world ----------
// Studio kuis 1984 buatan sendiri: ruang TV/VCR -> panggung + papan 18 kotak ->
// ruang kontrol -> jalan lampu lalu lintas -> cek raksasa + perahu layar.
const DECK = 0;
const dyn = { cells: [], coins: [], confetti: [], cars: [], reels: [], flags: [], birds: [], clouds2: [] };
const signTex = (text, bg, fg = '#2e211d') => {
  const c = document.createElement('canvas'); c.width = 640; c.height = 200;
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 640, 200);
  g.strokeStyle = '#2e211d'; g.lineWidth = 16; g.strokeRect(8, 8, 624, 184);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 74; g.font = `bold ${size}px sans-serif`;
  while (g.measureText(text).width > 590 && size > 24) { size -= 4; g.font = `bold ${size}px sans-serif`; }
  g.fillText(text, 320, 104);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const sign = (text, bg, w, x, y, z, ry = 0) => {
  const grp = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.32, 0.09),
    [M.wood, M.wood, M.wood, M.wood, new THREE.MeshBasicMaterial({ map: signTex(text, bg) }), M.wood]);
  grp.add(board);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, y, 6), M.wood);
  post.position.y = -y / 2; grp.add(post);
  grp.position.set(x, y, z); grp.rotation.y = ry; scene.add(grp); return grp;
};
const cm = (color) => new THREE.MeshPhongMaterial({ color, shininess: 70, specular: new THREE.Color(0x888899) });
// lantai studio + karpet rute
add(new THREE.PlaneGeometry(70, 90), cm('#cfd8c2'), 0, -0.02, -8, scene, { cast: false }).rotation.x = -Math.PI / 2;
add(new THREE.PlaneGeometry(10, 46), texM(P.plaster(21, 36), 3, 14), 0, 0, -8, scene, { cast: false }).rotation.x = -Math.PI / 2;
for (let i = 0; i < 24; i++) {
  const st = add(new THREE.PlaneGeometry(9.6, 0.55), cm(i % 2 ? '#e8d9b8' : '#dcc9a0'), 0, 0.015, 8 - i * 1.85, scene, { cast: false });
  st.rotation.x = -Math.PI / 2;
}
// dinding samping studio warna-warni + tiang lampu
for (const side of [-1, 1]) {
  for (let i = 0; i < 9; i++) {
    add(tbox(0.35, 6.5, 4.6, 2), cm(['#2471a3', '#7d3c98', '#16a085', '#c0392b'][i % 4]), side * 6.4, 3.25, 7 - i * 4.8);
    const bulb = add(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd76a' }), side * 6.1, 5.6, 7 - i * 4.8);
    bulb.userData.ndSkip = true; dyn.flags.push(bulb);
  }
}
// ruang TV: sofa, TV besar, VCR berkaset berputar, truk es krim mini
add(tbox(3.4, 1.0, 1.2, 1), cm('#c0392b'), -2.6, 0.5, 6.4);
add(tbox(3.4, 1.1, 0.35, 1), cm('#922b21'), -2.6, 1.2, 6.95);
add(tbox(2.6, 1.9, 0.5, 1), cm('#2c3e50'), 4.4, 1.65, 6.2);
dyn.tvScreen = add(new THREE.PlaneGeometry(2.25, 1.55), new THREE.MeshBasicMaterial({ color: '#7cc4ff' }), 4.4, 1.7, 5.93);
dyn.tvScreen.rotation.y = Math.PI; dyn.tvScreen.userData.ndSkip = true;
add(tbox(1.7, 0.42, 0.9, 1), cm('#22232b'), 4.4, 0.55, 6.0);
for (const dx of [-0.4, 0.4]) {
  const reel = add(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 14), cm('#f6f3ee'), 4.4 + dx, 0.62, 5.52);
  reel.rotation.x = Math.PI / 2; dyn.reels.push(reel);
}
{ // truk es krim
  const truck = new THREE.Group(); truck.position.set(-4.3, 0, 1.2); truck.rotation.y = 0.5; scene.add(truck);
  add(tbox(1.9, 1.7, 3.6, 1), cm('#fdf6e3'), 0, 1.3, 0, truck);
  add(tbox(1.7, 0.8, 1.0, 1), cm('#aed6f1'), 0, 1.5, 2.2, truck);
  add(tbox(1.94, 0.45, 3.64, 1), cm('#e84393'), 0, 0.72, 0, truck);
  const cone = add(new THREE.ConeGeometry(0.42, 1.0, 10), cm('#d9a05b'), 0, 2.75, -0.6, truck); cone.rotation.x = Math.PI;
  add(new THREE.SphereGeometry(0.48, 12, 10), cm('#fd79a8'), 0, 3.35, -0.6, truck);
  for (const [wx, wz] of [[-0.95, 1.5], [0.95, 1.5], [-0.95, -1.4], [0.95, -1.4]]) {
    const w = add(new THREE.CylinderGeometry(0.4, 0.4, 0.22, 12), cm('#222222'), wx, 0.4, wz, truck);
    w.rotation.z = Math.PI / 2;
  }
}
// podium peserta + tombol merah besar
for (const [x, z, col] of [[-2.7, -2.6, '#e84393'], [0, -3.4, '#2471a3'], [2.7, -4.6, '#1e8449']]) {
  add(tbox(1.5, 1.15, 0.9, 1), cm(col), x, 0.58, z);
  add(tbox(1.6, 0.14, 1.0, 1), cm('#f6f3ee'), x, 1.2, z);
}
dyn.button = add(new THREE.CylinderGeometry(0.34, 0.4, 0.22, 16), cm('#e74c3c'), 0, 1.38, -3.4);
// PAPAN 18 KOTAK (6x3) di z=-7.5, kotak 4 & 8 emas
add(tbox(8.6, 5.2, 0.4, 2), cm('#1a237e'), 0, 5.9, -7.9);
const cellCols = ['#f39c12', '#27ae60', '#3498db', '#e84393', '#9b59b6', '#16a085'];
for (let i = 0; i < 18; i++) {
  const cx = -3.55 + (i % 6) * 1.42, cy = 7.65 - Math.floor(i / 6) * 1.55;
  const safe = i === 3 || i === 7;
  const cell = add(tbox(1.24, 1.34, 0.22, 1), new THREE.MeshBasicMaterial({ color: safe ? '#f2c14e' : cellCols[i % 6] }), cx, cy, -7.62);
  cell.userData.base = safe ? '#f2c14e' : cellCols[i % 6];
  cell.userData.safe = safe;
  dyn.cells.push(cell);
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62),
    new THREE.MeshBasicMaterial({ map: signTex(String(i + 1), safe ? '#fff3b0' : '#ffffff'), transparent: false }));
  num.position.set(cx, cy, -7.49); num.userData.ndSkip = true; scene.add(num);
}
// ruang kontrol: meja, monitor, kursi
for (const x of [-2.9, 2.9]) {
  add(tbox(2.0, 0.95, 0.9, 1), cm('#5d4037'), x, 0.48, -12.2);
  add(tbox(1.15, 0.85, 0.35, 1), cm('#2c3e50'), x, 1.45, -12.35);
  const scr = add(new THREE.PlaneGeometry(0.95, 0.65), new THREE.MeshBasicMaterial({ color: '#aef2c0' }), x, 1.48, -12.16);
  scr.userData.ndSkip = true; dyn.flags.push(scr);
}
// jalan lampu lalu lintas + mobil
add(new THREE.PlaneGeometry(10, 7), cm('#3b3f52'), 0, 0.02, -16.8, scene, { cast: false }).rotation.x = -Math.PI / 2;
for (let i = 0; i < 5; i++) add(new THREE.PlaneGeometry(0.28, 1.1), cm('#ffffff'), 0, 0.035, -19.6 + i * 1.5, scene, { cast: false }).rotation.x = -Math.PI / 2;
add(new THREE.CylinderGeometry(0.09, 0.09, 3.6, 8), cm('#2c3e50'), 3.4, 1.8, -15.2);
add(tbox(0.62, 1.7, 0.5, 1), cm('#22232b'), 3.4, 4.1, -15.2);
dyn.tlights = ['#e74c3c', '#f39c12', '#27ae60'].map((c, i) => {
  const l = add(new THREE.SphereGeometry(0.21, 12, 10), new THREE.MeshBasicMaterial({ color: c }), 3.4, 4.62 - i * 0.52, -14.92);
  l.userData.ndSkip = true; l.userData.base = c; return l;
});
for (let i = 0; i < 4; i++) {
  const car = new THREE.Group(); scene.add(car);
  add(tbox(1.7, 0.62, 3.2, 1), cm(['#e74c3c', '#3498db', '#f39c12', '#2ecc71'][i]), 0, 0.62, 0, car);
  add(tbox(1.45, 0.6, 1.7, 1), cm('#aed6f1'), 0, 1.2, -0.15, car);
  for (const [wx, wz] of [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]]) {
    const w = add(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 10), cm('#222222'), wx, 0.34, wz, car);
    w.rotation.z = Math.PI / 2;
  }
  car.position.set(i % 2 ? 2.6 : -2.6, 0, -14 - i * 2.2);
  car.rotation.y = i % 2 ? Math.PI : 0;
  dyn.cars.push(car);
}
// finale: cek raksasa + perahu layar + tumpukan uang
dyn.check = new THREE.Group(); dyn.check.position.set(0, 3.4, -26.8); scene.add(dyn.check);
{
  const board = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.7, 0.18),
    [M.wood, M.wood, M.wood, M.wood, new THREE.MeshBasicMaterial({ map: signTex('CEK $110.237', '#fdf6e3') }), M.wood]);
  dyn.check.add(board);
}
{ const boat = new THREE.Group(); boat.position.set(3.6, 0, -22.5); boat.rotation.y = -0.5; scene.add(boat); dyn.boat = boat;
  add(tbox(1.5, 0.7, 3.6, 1), cm('#c0392b'), 0, 0.55, 0, boat);
  add(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 8), M.wood, 0, 2.4, 0, boat);
  const sailShape = new THREE.Shape(); sailShape.moveTo(0, 0); sailShape.lineTo(0, 2.9); sailShape.lineTo(1.7, 0.25); sailShape.closePath();
  const sail = add(new THREE.ExtrudeGeometry(sailShape, { depth: 0.06, bevelEnabled: false }), cm('#ffffff'), 0.08, 1.05, 0, boat);
  sail.rotation.y = Math.PI / 2;
}
for (let i = 0; i < 10; i++) add(tbox(0.95, 0.32, 0.55, 1), cm('#8fbf6a'), -3.6 + (i % 3) * 0.4, 0.18 + Math.floor(i / 3) * 0.34, -22.8);

// ---- detail revisi: lantai ubin, panel dinding, truss + spotlight, kursi penonton, tirai, gedung ----
for (let i = 0; i < 16; i++) { const tl = add(new THREE.PlaneGeometry(9.8, 0.07), cm('#9aa88e'), 0, 0.028, 9 - i * 2.4, scene, { cast: false }); tl.rotation.x = -Math.PI / 2; }
for (let i = 0; i < 7; i++) { const tl = add(new THREE.PlaneGeometry(0.07, 38), cm('#9aa88e'), -4.5 + i * 1.5, 0.028, -8, scene, { cast: false }); tl.rotation.x = -Math.PI / 2; }
for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
  add(tbox(0.12, 5.4, 0.5, 1), cm('#f2c14e'), side * 6.15, 3.1, 5.2 - i * 4.8);
  add(tbox(0.12, 0.5, 4.2, 1), cm('#ffffff'), side * 6.15, 5.9, 7 - i * 4.8);
  const star = add(new THREE.OctahedronGeometry(0.34), new THREE.MeshBasicMaterial({ color: '#ffe27a' }), side * 6.05, 4.6, 7 - i * 4.8);
  star.userData.ndSkip = true; dyn.flags.push(star);
  // tirai samping berlipat
  for (let k = 0; k < 5; k++) add(new THREE.CylinderGeometry(0.16, 0.16, 6.4, 7), cm(k % 2 ? '#922b21' : '#c0392b'), side * (5.55 + k * 0.17), 3.2, 8.6);
}
for (let i = 0; i < 6; i++) { // truss langit-langit + spotlight berkilau
  add(tbox(11, 0.16, 0.16, 1), cm('#2c3e50'), 0, 7.6, 6 - i * 6);
  for (const sx of [-3.4, 0, 3.4]) {
    add(new THREE.CylinderGeometry(0.2, 0.3, 0.55, 10), cm('#22232b'), sx, 7.25, 6 - i * 6);
    const cone = add(new THREE.ConeGeometry(1.5, 6.6, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }), sx, 3.9, 6 - i * 6, scene, { cast: false });
    cone.userData.ndSkip = true;
  }
}
for (const side of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) // kursi penonton bertingkat
  add(tbox(0.72, 0.55 + r * 0.35, 0.7, 1), cm(['#c0392b', '#2471a3', '#7d3c98', '#16a085'][(i + r) % 4]), side * (4.35 + r * 0.55), 0.3 + r * 0.18, 4.5 - i * 3.1);
for (let i = 0; i < 26; i++) { const bulb = add(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd76a' : '#ffffff' }), -4.15 + i * 0.333, 8.62, -7.55); bulb.userData.ndSkip = true; dyn.flags.push(bulb); }
for (let i = 0; i < 26; i++) { const bulb = add(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffffff' : '#ffd76a' }), -4.15 + i * 0.333, 3.18, -7.55); bulb.userData.ndSkip = true; dyn.flags.push(bulb); }
for (const [x, z, col] of [[-2.7, -2.6, '#e84393'], [0, -3.4, '#2471a3'], [2.7, -4.6, '#1e8449']])
  for (let i = 0; i < 5; i++) { const d = add(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffe27a' }), x - 0.55 + i * 0.28, 0.92, z + 0.48); d.userData.ndSkip = true; dyn.flags.push(d); }
add(tbox(1.1, 0.55, 0.25, 1), cm('#e74c3c'), -3.4, 1.05, 6.05); add(tbox(1.1, 0.55, 0.25, 1), cm('#f39c12'), -1.8, 1.05, 6.05); // bantal sofa
for (const s of [-1, 1]) { const ant = add(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 5), cm('#b6bec7'), 4.4 + s * 0.3, 3.35, 6.2); ant.rotation.z = s * 0.55; }
for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 10), cm('#f2c14e'), 5.45, 1.15 + i * 0.34, 5.95).rotation.x = Math.PI / 2;
for (let i = 0; i < 7; i++) { // gedung + jendela menyala di belakang jalan
  const bh = 3.5 + (i % 3) * 1.6;
  add(tbox(2.2, bh, 1.6, 1), cm(['#5d6d7e', '#7d6608', '#6c3483', '#1a5276'][i % 4]), -7.5 + i * 2.5, bh / 2, -25.5);
  for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 3; wx++) {
    const win = add(new THREE.PlaneGeometry(0.34, 0.42), new THREE.MeshBasicMaterial({ color: (wx + wy + i) % 3 ? '#ffe9a8' : '#2c3e50' }), -8.15 + i * 2.5 + wx * 0.65, 0.9 + wy * 0.95, -24.68, scene, { cast: false });
    win.userData.ndSkip = true;
  }
}
for (let i = 0; i < 8; i++) { const tr = new THREE.Group(); tr.position.set(i % 2 ? 5.1 : -5.1, 0, -13.5 - i * 1.15); scene.add(tr);
  add(new THREE.CylinderGeometry(0.13, 0.18, 1.3, 7), M.trunk, 0, 0.65, 0, tr);
  add(new THREE.SphereGeometry(0.85, 10, 8), cm('#2e7d4f'), 0, 1.85, 0, tr);
  add(new THREE.SphereGeometry(0.55, 10, 8), cm('#3f9e63'), 0.45, 2.35, 0.2, tr); }

// papan in-world
sign('CURANG?', '#f5b7b1', 3.2, -4.2, 3.8, 5.6, 0.4);
sign('18 KOTAK', '#aed6f1', 3.2, 4.3, 3.9, 0.6, -0.4);
sign('CUMA 5 POLA!', '#f9e79f', 3.6, -4.3, 4.0, -5.4, 0.4);
sign('KOTAK 4 + 8 AMAN', '#abebc6', 3.8, 4.3, 4.0, -8.8, -0.4);
sign('PRODUSER PANIK', '#f5cba7', 3.6, -4.3, 3.9, -12.6, 0.4);
sign('BUKAN CURANG!', '#d2b4de', 3.8, 4.3, 4.1, -18.8, -0.4);
sign('+27 POLA BARU', '#f9e79f', 3.8, -4.2, 4.0, -22.2, 0.4);
// bendera gantung + awan 3D + burung
const flagCols = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) {
  const flag = add(new THREE.PlaneGeometry(0.55, 0.7),
    new THREE.MeshBasicMaterial({ color: flagCols[(i + row * 2) % 6], side: THREE.DoubleSide }),
    -4.4 + i * 1.1, 6.1 - Math.sin((i / 8) * Math.PI) * 0.7, 6 - row * 6.5);
  flag.userData.ndSkip = true; dyn.flags.push(flag);
}
for (let i = 0; i < 5; i++) {
  const cl = new THREE.Group(); cl.position.set(-14 + i * 7, 13 + (i % 3), -18 + i * 5); scene.add(cl);
  for (const [ox, r] of [[0, 1.7], [1.6, 1.15], [-1.6, 1.25]]) {
    const puff = add(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), ox, 0, 0, cl, { cast: false });
    puff.scale.y = 0.55; puff.userData.ndSkip = true;
  }
  dyn.clouds2.push(cl);
}
for (let i = 0; i < 7; i++) {
  const bird = add(new THREE.ConeGeometry(0.16, 0.55, 5), cm('#2c3e50'), 0, 9, 0);
  bird.rotation.z = -Math.PI / 2; dyn.birds.push(bird);
}
const sunBall = add(new THREE.SphereGeometry(2.4, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd93b' }), -16, 17, -34, scene, { cast: false });
sunBall.userData.ndSkip = true;
// koin + confetti 3D
for (let i = 0; i < 44; i++) {
  const coin = add(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 12), cm('#f2c14e'), 0, -5, 0);
  dyn.coins.push(coin);
}
for (let i = 0; i < 36; i++) {
  const cf = add(new THREE.BoxGeometry(0.16, 0.24, 0.03), cm(flagCols[i % 6]), 0, -5, 0);
  dyn.confetti.push(cf);
}
// 5 pola lampu papan (urutan indeks kotak)
const PATTERNS = [
  [0, 1, 2, 3, 9, 15, 14, 13, 12, 6],
  [5, 4, 3, 9, 10, 11, 17, 16, 15, 9],
  [12, 13, 14, 15, 9, 3, 4, 5, 11, 17],
  [17, 11, 5, 4, 10, 16, 15, 14, 8, 2],
  [6, 7, 8, 14, 13, 12, 6, 0, 1, 7],
];

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  const t = f / 30;
  // papan: lampu berjalan dalam 5 pola; kotak aman menyala emas saat "berhenti"
  const pat = PATTERNS[Math.floor(f / 90) % 5];
  const lit = pat[Math.floor(f / 4) % pat.length];
  dyn.cells.forEach((cell, i) => {
    const on = i === lit;
    cell.material.color.set(on ? '#ffffff' : cell.userData.base);
    const sc = on ? 1.14 : 1;
    cell.scale.set(sc, sc, 1);
  });
  dyn.button.scale.y = 1 - Math.max(0, Math.sin(f * 0.55)) * 0.45;
  dyn.reels.forEach((r, i) => { r.rotation.z = f * (i ? -0.22 : 0.22); });
  dyn.tvScreen.material.color.set(['#7cc4ff', '#ffd76a', '#aef2c0', '#f5b7b1'][Math.floor(f / 20) % 4]);
  dyn.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 3.1 + i * 0.9) * 0.5; });
  dyn.clouds2.forEach((c, i) => { c.position.x = -14 + i * 7 + Math.sin(t * 0.07 + i * 2) * 2.4; });
  dyn.birds.forEach((b, i) => {
    const a = t * 0.35 + i * 0.9;
    b.position.set(Math.sin(a) * 11, 9.5 + Math.sin(t * 1.7 + i) * 0.7, -8 + Math.cos(a) * 10);
    b.rotation.y = -a;
  });
  dyn.cars.forEach((car, i) => {
    const dir = i % 2 ? -1 : 1;
    car.position.z = -16.8 + dir * (((t * 1.6 + i * 3.1) % 9) - 4.5);
    car.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.03;
  });
  const tl = Math.floor(f / 55) % 3;
  dyn.tlights.forEach((l, i) => l.material.color.set(i === tl ? l.userData.base : '#3a3a3a'));
  dyn.check.visible = f > 2400;
  dyn.check.position.y = 3.4 + Math.sin(t * 1.6) * 0.14;
  dyn.check.rotation.y = Math.sin(t * 0.7) * 0.06;
  dyn.boat.position.y = Math.abs(Math.sin(t * 2.2)) * 0.16;
  dyn.boat.rotation.z = Math.sin(t * 1.8) * 0.05;
  const hz = S.heroZ;
  dyn.coins.forEach((cn, i) => {
    const ph = (t * 0.22 + i / 44) % 1;
    cn.position.set(Math.sin(i * 7.3) * 4.0, 7.6 - ph * 7.4, hz - 2 - (i % 6) * 0.8);
    cn.rotation.set(t * 3 + i, t * 2.2 + i * 0.7, 0);
    cn.visible = f > 1250;
  });
  dyn.confetti.forEach((cf, i) => {
    const ph = (t * 0.16 + i / 36) % 1;
    cf.position.set(Math.sin(i * 5.1 + t) * 4.2, 7.2 - ph * 7.0, hz - 1 - (i % 5) * 0.9);
    cf.rotation.set(t * 2.6 + i, t * 2 + i * 0.8, 0.4);
    cf.visible = f > 2450;
  });
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const helmetState = () => {};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 1.05; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
