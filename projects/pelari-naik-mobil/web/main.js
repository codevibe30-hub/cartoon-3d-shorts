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
sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 1;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);


// ---------- world ----------
// Dunia luar ruangan 1904 buatan sendiri (kit docs/08: set detail = atraksi utama):
// stadion finis -> jalan malam kota -> jalan tanah start -> mobil terbuka 1904 ->
// stadion medali -> kolam analogi -> papan larangan -> finis Boston. Semua 3D + ink.
const DECK = 0;
const dyn = { flags: [], birds: [], clouds2: [], dust: [], confetti: [], smoke: [] };
const blobTex = P.tex(P.radial('10,8,20', 0.92));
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
const cm = (color) => new THREE.MeshPhongMaterial({ color, shininess: 120, specular: new THREE.Color(0xd8d8e8) });
// tanah: rumput luas + jalan tanah rute hero
add(new THREE.PlaneGeometry(90, 120), M.grass, 0, -0.03, -18, scene, { cast: false }).rotation.x = -Math.PI / 2;
add(new THREE.PlaneGeometry(9, 62), M.dirt, 0, 0, -17, scene, { cast: false }).rotation.x = -Math.PI / 2;
for (let i = 0; i < 30; i++) { // garis lintasan kapur
  for (const lx of [-2.6, 0, 2.6]) {
    const st = add(new THREE.PlaneGeometry(0.16, 1.1), cm('#ffffff'), lx, 0.015, 10 - i * 1.9, scene, { cast: false });
    st.rotation.x = -Math.PI / 2;
  }
}
// tribun stadion dua sisi + atap + bendera (zona finis awal & medali & Boston)
const grandstand = (zc) => {
  for (const side of [-1, 1]) {
    for (let r = 0; r < 4; r++)
      add(tbox(1.1, 0.55, 13, 1), cm(['#b83a3a', '#d9a441', '#2e6da4', '#5f8a3c'][r]), side * (6.6 + r * 0.85), 0.4 + r * 0.55, zc);
    add(tbox(0.3, 4.6, 13, 1), M.plank, side * 10.2, 2.3, zc);
    const roof = add(tbox(3.2, 0.18, 13.4, 1), M.roof, side * 8.6, 5.1, zc); roof.rotation.z = side * -0.18;
    for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.09, 0.09, 4.4, 7), M.wood, side * 7.2, 2.2, zc - 5.6 + i * 2.8);
  }
};
grandstand(4); grandstand(-20); grandstand(-39);
// gerbang finis + pita (3 zona)
const finishGate = (zc, label, col) => {
  for (const side of [-1, 1]) add(new THREE.CylinderGeometry(0.16, 0.2, 4.6, 9), cm(col), side * 3.1, 2.3, zc);
  add(new THREE.BoxGeometry(7.0, 0.85, 0.3), [M.wood, M.wood, M.wood, M.wood, new THREE.MeshBasicMaterial({ map: signTex(label, '#fdf6e3') }), M.wood], 0, 4.55, zc);
  const tape = add(tbox(6.2, 0.18, 0.05, 1), cm('#e8e2d2'), 0, 1.25, zc); tape.userData.tape = true;
  for (let i = 0; i < 9; i++) {
    const flag = add(new THREE.PlaneGeometry(0.5, 0.65),
      new THREE.MeshBasicMaterial({ color: ['#b83a3a', '#f2c14e', '#2e6da4', '#5f8a3c'][i % 4], side: THREE.DoubleSide }),
      -3.2 + i * 0.8, 3.85 - Math.sin((i / 8) * Math.PI) * 0.45, zc);
    flag.userData.ndSkip = true; dyn.flags.push(flag);
  }
  return tape;
};
dyn.tapes = [finishGate(4.6, 'FINIS OLIMPIADE', '#b83a3a'), finishGate(-19.4, 'FINIS', '#2e6da4'), finishGate(-39.6, 'BOSTON 1905', '#5f8a3c')];
// jalan malam kota: rumah bata, lentera menyala, tumpukan bata tukang
for (let i = 0; i < 6; i++) {
  const side = i % 2 ? 1 : -1, z = 1.5 - Math.floor(i / 2) * 3.4, bh = 3.6 + (i % 3);
  add(tbox(3.0, bh, 3.0, 1.4), texM(P.plaster(30 + i, 24), 1, 1), side * 6.4, bh / 2, z);
  const rf = add(new THREE.ConeGeometry(2.5, 1.3, 4), M.roof, side * 6.4, bh + 0.65, z); rf.rotation.y = Math.PI / 4;
  for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 2; wx++) {
    const win = add(new THREE.PlaneGeometry(0.42, 0.55), new THREE.MeshBasicMaterial({ color: (wx + wy + i) % 3 ? '#ffe9a8' : '#2c3e50' }),
      side * 4.88, 1.0 + wy * 1.15, z - 0.7 + wx * 1.4, scene, { cast: false });
    win.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; win.userData.ndSkip = true;
  }
}
for (const [x, z] of [[-4.6, 1.8], [4.6, -0.6], [-4.6, -3.0], [4.6, -5.2], [-4.6, -8], [4.6, -11], [-4.6, -14], [4.6, -17], [-4.6, -24], [4.6, -30], [-4.6, -36]]) {
  add(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 7), cm('#2c3e50'), x, 1.7, z);
  const lamp = add(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd76a' }), x, 3.55, z);
  lamp.userData.ndSkip = true; dyn.flags.push(lamp);
}
for (let i = 0; i < 18; i++) add(tbox(0.62, 0.3, 0.32, 1), cm(i % 2 ? '#b85c3a' : '#a34a2e'), -3.9 + (i % 3) * 0.68, 0.16 + Math.floor(i / 6) * 0.32, 0.8 - Math.floor(i / 3) % 2 * 0.4);
// pohon + semak + batu sepanjang rute (parallax foreground kit G)
for (let i = 0; i < 22; i++) {
  const side = i % 2 ? 1 : -1, z = 9 - i * 2.45, x = side * (6.3 + (i % 3) * 0.9);
  const tr = new THREE.Group(); tr.position.set(x, 0, z); scene.add(tr);
  add(new THREE.CylinderGeometry(0.14, 0.22, 1.7, 7), M.trunk, 0, 0.85, 0, tr);
  add(new THREE.SphereGeometry(1.05, 10, 8), cm(i % 3 ? '#3f7a34' : '#5c8a3c'), 0, 2.45, 0, tr);
  add(new THREE.SphereGeometry(0.68, 10, 8), cm('#6c9a42'), 0.55, 3.05, 0.25, tr);
  add(new THREE.SphereGeometry(0.5, 8, 7), cm('#7aa64c'), -0.6, 2.9, -0.2, tr);
}
for (let i = 0; i < 26; i++) {
  const side = i % 2 ? 1 : -1;
  add(new THREE.SphereGeometry(0.32 + (i % 4) * 0.09, 8, 7), cm('#8a8f96'), side * (4.35 + (i % 3) * 0.35), 0.22, 8 - i * 2.0);
  add(new THREE.ConeGeometry(0.3, 0.65, 7), cm('#5f8a3c'), -side * 4.4, 0.32, 6.8 - i * 2.0);
}
// tiang kilometer + papan in-world (kit G37: 3-6 papan lelucon/fakta)
sign('SAINT LOUIS 1904', '#bcd6ea', 3.6, -5.0, 3.6, -3.4, 0.35);
sign('32°C', '#f9e79f', 2.2, 5.0, 3.4, -6.2, -0.35);
sign('KM 14', '#e8c9a8', 2.2, -5.0, 3.2, -9.6, 0.35);
sign('KM 30', '#e8c9a8', 2.2, 5.0, 3.2, -15.6, -0.35);
sign('CURANG?', '#f2c9c9', 2.8, -5.0, 3.6, -27.6, 0.35);
sign('DILARANG SEUMUR HIDUP', '#c9d4e4', 4.2, -4.7, 3.9, -33.8, 0.35);
sign('2:38:25', '#cfe0c8', 2.6, 5.0, 3.4, -37.6, -0.35);
// MOBIL TERBUKA 1904 (hero prop): bodi, kursi, roda jari-jari, lampu kuningan, setir
dyn.car = new THREE.Group(); scene.add(dyn.car);
{
  const car = dyn.car;
  add(tbox(1.7, 0.55, 3.3, 1), cm('#7a1f24'), 0, 0.78, 0, car);                 // bodi
  add(tbox(1.78, 0.16, 3.38, 1), cm('#f2c14e'), 0, 1.1, 0, car);                // trim emas
  add(tbox(1.55, 0.75, 0.5, 1), cm('#5a161b'), 0, 1.35, 1.55, car);             // kap mesin depan (+z arah datang kamera)
  add(tbox(1.6, 0.95, 0.22, 1), cm('#4a3222'), 0, 1.45, -1.45, car);            // sandaran kursi belakang
  add(tbox(1.6, 0.22, 1.15, 1), cm('#6b4a2f'), 0, 1.02, -0.85, car);            // jok
  add(tbox(1.6, 0.8, 0.2, 1), cm('#4a3222'), 0, 1.35, 0.15, car);               // sandaran depan
  const wheel = add(new THREE.TorusGeometry(0.34, 0.05, 8, 18), cm('#2c3e50'), -0.45, 1.55, 0.55, car);
  wheel.rotation.x = -0.5; dyn.steer = wheel;
  for (const sx of [-0.62, 0.62]) {
    const lamp = add(new THREE.SphereGeometry(0.19, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd76a' }), sx, 1.5, 1.85, car);
    lamp.userData.ndSkip = true;
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6), cm('#b08a4a'), sx, 1.22, 1.8, car);
  }
  dyn.wheels = [];
  for (const [wx, wz, wr] of [[-0.92, 1.25, 0.52], [0.92, 1.25, 0.52], [-0.92, -1.2, 0.62], [0.92, -1.2, 0.62]]) {
    const wg = new THREE.Group(); wg.position.set(wx, wr, wz); car.add(wg);
    const tire = add(new THREE.TorusGeometry(wr, 0.09, 8, 20), cm('#222222'), 0, 0, 0, wg); tire.rotation.y = Math.PI / 2;
    for (let s = 0; s < 6; s++) {
      const spoke = add(new THREE.CylinderGeometry(0.03, 0.03, wr * 2 - 0.1, 5), cm('#d9c9a8'), 0, 0, 0, wg);
      spoke.rotation.x = s * Math.PI / 6;
    }
    dyn.wheels.push(wg);
  }
  add(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 6), cm('#b08a4a'), 0.8, 1.7, 1.3, car); // klakson tiang
  const horn = add(new THREE.ConeGeometry(0.22, 0.45, 10), cm('#f2c14e'), 0.8, 2.5, 1.3, car); horn.rotation.x = Math.PI;
}
// kolam analogi renang (set analogi kit docs/08 #9)
{
  const pool = new THREE.Group(); pool.position.set(-5.6, 0, -27.2); pool.rotation.y = 0.5; scene.add(pool);
  add(tbox(7.6, 0.5, 4.6, 1), cm('#e8e2d2'), 0, 0.25, 0, pool);
  const water = add(new THREE.PlaneGeometry(6.9, 3.9), new THREE.MeshPhongMaterial({ color: '#3fa8d8', shininess: 200, transparent: true, opacity: 0.92 }), 0, 0.52, 0, pool, { cast: false });
  water.rotation.x = -Math.PI / 2; dyn.water = water;
  for (let i = 0; i < 4; i++) add(new THREE.PlaneGeometry(6.9, 0.14), cm('#ffffff'), 0, 0.54, -1.5 + i * 1.0, pool, { cast: false }).rotation.x = -Math.PI / 2;
  for (const sx of [-3.2, 3.2]) { // papan loncat
    add(tbox(0.5, 1.6, 0.5, 1), cm('#2e6da4'), sx, 0.8, 2.6, pool);
    add(tbox(0.7, 0.14, 1.7, 1), cm('#f6f3ee'), sx, 1.68, 1.9, pool);
  }
}
// medali emas raksasa melayang zona medali
dyn.medal = new THREE.Group(); dyn.medal.position.set(3.0, 3.5, -22.6); dyn.medal.scale.setScalar(0.72); scene.add(dyn.medal);
{
  const disc = add(new THREE.CylinderGeometry(0.85, 0.85, 0.14, 24), cm('#f2c14e'), 0, 0, 0, dyn.medal);
  disc.rotation.x = Math.PI / 2;
  const star = add(new THREE.OctahedronGeometry(0.42), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 0, 0.16, dyn.medal);
  star.userData.ndSkip = true;
  for (const s of [-1, 1]) { const rib = add(tbox(0.34, 1.5, 0.06, 1), cm(s < 0 ? '#b83a3a' : '#2e6da4'), s * 0.3, 1.15, -0.05, dyn.medal); rib.rotation.z = s * 0.28; }
}
// awan 3D + burung + matahari (lingkungan hidup kit F)
for (let i = 0; i < 6; i++) {
  const cl = new THREE.Group(); cl.position.set(-16 + i * 6.5, 13 + (i % 3), -6 - i * 6); scene.add(cl);
  for (const [ox, r] of [[0, 1.8], [1.7, 1.2], [-1.7, 1.3]]) {
    const puff = add(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), ox, 0, 0, cl, { cast: false });
    puff.scale.y = 0.55; puff.userData.ndSkip = true;
  }
  dyn.clouds2.push(cl);
}
for (let i = 0; i < 7; i++) {
  const bird = add(new THREE.ConeGeometry(0.16, 0.55, 5), cm('#2c3e50'), 0, 9, 0);
  bird.rotation.z = -Math.PI / 2; dyn.birds.push(bird);
}
const sunBall = add(new THREE.SphereGeometry(2.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd93b' }), -18, 18, -40, scene, { cast: false });
sunBall.userData.ndSkip = true;
// debu jalan 3D (kit D22b: partikel = geometri 3D) + asap mogok + confetti finis Boston
for (let i = 0; i < 40; i++) {
  const d = add(new THREE.SphereGeometry(0.07 + (i % 4) * 0.03, 7, 6),
    new THREE.MeshBasicMaterial({ color: '#d8c39a', transparent: true, opacity: 0.16 }), 0, -5, 0, scene, { cast: false });
  d.userData.ndSkip = true; dyn.dust.push(d);
}
for (let i = 0; i < 16; i++) {
  const s = add(new THREE.SphereGeometry(0.3, 8, 7),
    new THREE.MeshBasicMaterial({ color: '#9aa0a8', transparent: true, opacity: 0.6 }), 0, -5, 0, scene, { cast: false });
  s.userData.ndSkip = true; dyn.smoke.push(s);
}
const flagCols = ['#b83a3a', '#f2c14e', '#2e6da4', '#5f8a3c'];
for (let i = 0; i < 44; i++) {
  const cf = add(new THREE.BoxGeometry(0.16, 0.24, 0.03), cm(flagCols[i % 4]), 0, -5, 0);
  dyn.confetti.push(cf);
}
// bayangan kontak blob di bawah properti besar
for (const [x, z, r] of [[-5.6, 4, 3], [5.6, 4, 3], [-5.6, -20, 3], [5.6, -20, 3], [0, -27.2, 3.4], [-5.6, -39, 3], [5.6, -39, 3]]) {
  const ao = add(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }), x, 0.04, z, scene, { cast: false });
  ao.rotation.x = -Math.PI / 2; ao.userData.ndSkip = true; ao.renderOrder = 1;
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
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
  const t = f / 30, hz = S.heroZ, car = S.car;
  // mobil: posisi dari story, roda berputar sebanding gerak, goyang jalan tanah
  dyn.car.position.set(car.x, Math.abs(Math.sin(t * 9)) * 0.035 * car.moving, car.z);
  dyn.car.rotation.y = 0;
  dyn.car.rotation.z = Math.sin(t * 7.3) * 0.012 * car.moving;
  dyn.wheels.forEach((w) => { w.rotation.x = -f * 0.16 * Math.max(car.moving, 0.001) - (f > 1000 ? 160 : f * 0.16 * car.moving); });
  if (dyn.steer) dyn.steer.rotation.z = Math.sin(t * 1.7) * 0.5 * car.moving;
  // pita finis: putus (skala x menyusut) saat hero melewati gerbangnya
  const tapeAt = [4.6, -19.4, -39.6];
  dyn.tapes.forEach((tape, i) => {
    const d = tapeAt[i] - hz; // hero bergerak ke -z
    const broken = Math.min(1, Math.max(0, (0.4 - d) / 0.8));
    tape.scale.x = 1 - broken * 0.92;
    tape.position.y = 1.25 - broken * 0.8; tape.position.x = broken * 2.6;
    tape.rotation.z = broken * 0.5;
  });
  dyn.medal.visible = f > 1150 && f < 1750;
  dyn.medal.position.y = 3.5 + Math.sin(t * 1.8) * 0.16;
  dyn.medal.rotation.y = Math.sin(t * 0.9) * 0.35;
  if (dyn.water) dyn.water.position.y = 0.52 + Math.sin(t * 2.6) * 0.02;
  dyn.flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 3.1 + i * 0.9) * 0.5; });
  dyn.clouds2.forEach((c, i) => { c.position.x = -16 + i * 6.5 + Math.sin(t * 0.07 + i * 2) * 2.6; });
  dyn.birds.forEach((b, i) => {
    const a = t * 0.35 + i * 0.9;
    b.position.set(Math.sin(a) * 12, 9.5 + Math.sin(t * 1.7 + i) * 0.7, hz - 6 + Math.cos(a) * 10);
    b.rotation.y = -a;
  });
  // debu di kaki pelari/mobil sepanjang rute
  dyn.dust.forEach((d, i) => {
    const ph = (t * 0.5 + i / 40) % 1;
    d.position.set(Math.sin(i * 7.3) * 3.4, 0.25 + ph * 1.5, hz + 2.5 - ph * 7);
    const sc = 0.7 + ph * 1.6; d.scale.set(sc, sc * 0.7, sc);
    d.material.opacity = 0.16 * (1 - ph);
  });
  // asap mogok dari kap mobil
  dyn.smoke.forEach((s, i) => {
    const ph = (t * 0.45 + i / 16) % 1;
    s.position.set(car.x + Math.sin(i * 3.1 + t) * 0.3, 1.9 + ph * 2.6, car.z - 1.7);
    const sc = (0.6 + ph * 1.8) * car.smoke; s.scale.set(Math.max(sc, 0.001), Math.max(sc, 0.001), Math.max(sc, 0.001));
    s.material.opacity = 0.6 * (1 - ph) * car.smoke;
    s.visible = car.smoke > 0.02;
  });
  // confetti 3D finis Boston
  dyn.confetti.forEach((cf, i) => {
    const ph = (t * 0.16 + i / 44) % 1;
    cf.position.set(Math.sin(i * 5.1 + t) * 4.2, 7.4 - ph * 7.2, hz - 1 - (i % 5) * 0.9);
    cf.rotation.set(t * 2.6 + i, t * 2 + i * 0.8, 0.4);
    cf.visible = f > 1880;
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
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(1.35 * s, 0.85 * s, 1); }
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
