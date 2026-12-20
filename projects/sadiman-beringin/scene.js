// Sadiman Beringin — gaya Asal Mula: satu rig tetap, set outdoor low-poly dipakai ulang, hard cut per beat.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#a8dcf2', fog: '#cfeaf5', fogDensity: 0.0022, exposure: 1.16, focus: 4, blur: 0,
                    bloom: [0.1, 0.35, 0.92], lineWidth: 1.45, seed: 41});
const {THREE, scene, camera, rnd, tex, line, shade, paint, add, box, mix, smooth} = L;
const paintOf = c => paint({color: c, roughness: 0.32});
const M = {
  trunk: paint({color: '#6e4a26', roughness: 0.55}), trunkD: paint({color: '#54371c', roughness: 0.6}),
  leaf: paint({color: '#1e8b4a', roughness: 0.45}), leafL: paint({color: '#35b463', roughness: 0.45}),
  leafD: paint({color: '#14663a', roughness: 0.5}), dry: paint({color: '#c9a45c', roughness: 0.8}),
  rock: paint({color: '#8d8578', roughness: 0.7}), rockD: paint({color: '#6f675c', roughness: 0.75}),
  wood: paint({color: '#a8743c', roughness: 0.5}), woodD: paint({color: '#7a4f26', roughness: 0.55}),
  cream: paint({color: '#fdf3e0', roughness: 0.4}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  roof: paint({color: '#b5502e', roughness: 0.5}), roofB: paint({color: '#8a5a33', roughness: 0.55}),
  water: new THREE.MeshStandardMaterial({color: '#2fa8d8', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.82}),
  gold: paint({color: '#e8a83c', metalness: 0.4, roughness: 0.25}),
  red: paintOf('#d8362d'), blue: paintOf('#2b6fd6'), yellow: paintOf('#f2c531'), dark: paint({color: '#2a2438', roughness: 0.4}),
  flame: new THREE.MeshBasicMaterial({color: '#ff7a1a', toneMapped: false}),
  flameY: new THREE.MeshBasicMaterial({color: '#ffd23c', toneMapped: false}),
};
scene.add(new THREE.HemisphereLight('#fff6e6', '#7a9a6a', 1.15));
const sun = new THREE.DirectionalLight('#fff1d6', 2.2);
sun.position.set(5, 9, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -18; sun.shadow.camera.right = 18; sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 60; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#dff2ff', 0.5); fill.position.set(-6, 4, 8); scene.add(fill);

const cyl = (r1, r2, h, mat, at, rot = [0, 0, 0], seg = 24) => add(new THREE.CylinderGeometry(r1, r2, h, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 32, 22), mat, at); m.scale.set(...scale); return m; };
const cone = (r, h, mat, at, seg = 24) => add(new THREE.ConeGeometry(r, h, seg), mat, at);
const anim = {canopies: [], flames: [], clouds: [], streams: [], drips: [], goats: [], swayers: []};

// ---------- tekstur tanah ----------
const groundTex = (base, speck, crack) => tex(1024, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = speck[i % speck.length]; g.globalAlpha = 0.5;
    g.beginPath(); g.ellipse((i * 173) % w, (i * 269) % h, 8 + (i % 5) * 7, 4 + (i % 3) * 4, i, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  if (crack) { g.strokeStyle = 'rgba(90,60,30,0.75)'; g.lineWidth = 5;
    for (let i = 0; i < 26; i++) { let x = (i * 211) % w, y = (i * 331) % h; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 5; s++) { x += ((i * 37 + s * 53) % 90) - 45; y += 34; g.lineTo(x, y); } g.stroke(); } }
}, [4, 4]);
const dryTex = groundTex('#cfa968', ['#b98f4a', '#e3c07e', '#a87f3e'], true);
const grassTex = groundTex('#3da35d', ['#2e8b4a', '#57c47c', '#1e7d46'], false);
const dirtTex = groundTex('#b08954', ['#96703e', '#c9a468', '#7d5c30'], false);
const sawahTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#57b84a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1600; i++) { g.strokeStyle = i % 3 ? '#3f9c34' : '#7ed957'; g.lineWidth = 5;
    const x = (i * 149) % w, y = (i * 233) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 34); g.stroke(); }
  g.fillStyle = 'rgba(120,200,235,0.5)'; for (let r = 0; r < 4; r++) g.fillRect(0, r * 256 + 110, w, 26);
}, [3, 3]);

function sky(cx, top = '#4db2e8', mid = '#a8dcf2', bot = '#ffe9b8', sunX = 0.8) {
  const t = tex(1024, 640, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(0.6, mid); gr.addColorStop(1, bot);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sg = g.createRadialGradient(w * sunX, h * 0.2, 10, w * sunX, h * 0.2, 150);
    sg.addColorStop(0, 'rgba(255,244,190,1)'); sg.addColorStop(0.35, 'rgba(255,230,150,0.85)'); sg.addColorStop(1, 'rgba(255,230,150,0)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * sunX, h * 0.2, 46, 0, 7); g.fill();
  });
  add(new THREE.PlaneGeometry(13, 8), new THREE.MeshBasicMaterial({map: t, toneMapped: false}), [cx, 3.4, -4.6], [0, 0, 0], false);
  for (let i = 0; i < 3; i++) {
    const cl = new THREE.Group(); cl.position.set(cx - 3.4 + i * 3.2, 4.6 - (i % 2) * 0.7, -4.2); scene.add(cl);
    for (const [dx, dy, r] of [[0, 0, 0.55], [0.55, -0.08, 0.42], [-0.55, -0.1, 0.4], [0.15, 0.22, 0.4]]) {
      const s = sph(r, paint({color: '#ffffff', roughness: 0.9}), [0, 0, 0], [1.5, 0.55, 0.7]);
      s.position.set(dx, dy, 0); cl.add(s);
    }
    cl.userData = {x: cl.position.x, ph: i * 2.1 + cx}; anim.clouds.push(cl);
  }
}
function ground(cx, texture, rough = 0.85) {
  add(new THREE.PlaneGeometry(13, 11), paint({map: texture, roughness: rough}), [cx, 0, 0.4], [-Math.PI / 2, 0, 0], false);
}
function hills(cx, color, color2) {
  for (const [dx, r, h, c] of [[-3.6, 3.4, 2.6, color2], [0.4, 4.4, 3.4, color], [3.9, 3.2, 2.4, color2]]) {
    sph(r, paint({color: c, roughness: 0.85}), [cx + dx, -r + h, -4.1], [1.15, 1, 0.5]);
  }
}
function tree(x, z, s = 1, leafMat = M.leaf, bare = false) {
  cyl(0.09 * s, 0.16 * s, 1.5 * s, M.trunk, [x, 0.75 * s, z]);
  if (bare) {
    for (const a of [-0.7, -0.3, 0.25, 0.65]) cyl(0.025 * s, 0.05 * s, 0.95 * s, M.trunkD,
      [x + Math.sin(a) * 0.42 * s, (1.5 + Math.cos(a) * 0.42) * s, z], [0, 0, -a]);
    return null;
  }
  const can = new THREE.Group(); can.position.set(x, 1.95 * s, z); scene.add(can);
  const mats = [leafMat, M.leafL, M.leafD];
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, r = (0.28 + (i % 4) * 0.2) * s;
    const leaf = sph(0.4 * s, mats[i % 3], [0, 0, 0], [1, 0.85, 0.9]);
    leaf.position.set(Math.cos(a) * r, Math.sin(i * 2.7) * 0.34 * s, Math.sin(a) * r * 0.7);
    can.add(leaf);
  }
  can.userData.ph = x * 1.3; anim.canopies.push(can);
  return can;
}
function beringin(x, z, s = 1) {
  // batang besar + akar gantung + kanopi lebar berlapis
  cyl(0.34 * s, 0.55 * s, 2.2 * s, M.trunk, [x, 1.1 * s, z], [0, 0, 0], 28);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    cyl(0.05 * s, 0.1 * s, 1.1 * s, M.trunkD, [x + Math.cos(a) * 0.62 * s, 0.45 * s, z + Math.sin(a) * 0.4 * s],
        [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]);
    cyl(0.022 * s, 0.03 * s, 1.5 * s, M.trunkD, [x + Math.cos(a * 1.7) * 1.25 * s, 1.85 * s, z + Math.sin(a * 1.7) * 0.7 * s]);
  }
  const can = new THREE.Group(); can.position.set(x, 3.0 * s, z); scene.add(can);
  const mats = [M.leafD, M.leaf, M.leafL];
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * Math.PI * 2, r = (0.5 + (i % 5) * 0.34) * s;
    const leaf = sph(0.52 * s, mats[i % 3], [0, 0, 0], [1.15, 0.8, 0.95]);
    leaf.position.set(Math.cos(a) * r, Math.sin(i * 2.3) * 0.42 * s + (i % 3) * 0.16 * s, Math.sin(a) * r * 0.62);
    can.add(leaf);
  }
  can.userData.ph = x; anim.canopies.push(can);
  return can;
}
function bibit(x, z, s = 1, pot = true) {
  if (pot) { cyl(0.17 * s, 0.13 * s, 0.3 * s, paintOf('#b5502e'), [x, 0.15 * s, z]); cyl(0.18 * s, 0.18 * s, 0.06 * s, paintOf('#8f3c20'), [x, 0.31 * s, z]); }
  cyl(0.025 * s, 0.04 * s, 0.55 * s, M.trunk, [x, (pot ? 0.55 : 0.28) * s, z]);
  const top = new THREE.Group(); top.position.set(x, (pot ? 0.95 : 0.62) * s, z); scene.add(top);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const leaf = sph(0.17 * s, i % 2 ? M.leafL : M.leaf, [0, 0, 0], [0.6, 1.1, 0.35]);
    leaf.position.set(Math.cos(a) * 0.17 * s, (i % 3) * 0.09 * s, Math.sin(a) * 0.12 * s);
    leaf.rotation.set(Math.sin(a) * 0.7, a, Math.cos(a) * 0.7); top.add(leaf);
  }
  top.userData.ph = x * 2; anim.canopies.push(top);
  return top;
}
function house(x, z, s = 1, wall = '#f5e3c2', roofM = M.roof) {
  box(1.9 * s, 1.35 * s, 1.3 * s, paint({color: wall, roughness: 0.6}), [x, 0.68 * s, z], 0.03);
  const roof = cone(1.75 * s, 0.95 * s, roofM, [x, 1.85 * s, z], 4);
  roof.rotation.y = Math.PI / 4; roof.scale.z = 0.78;
  box(0.44 * s, 0.85 * s, 0.07 * s, M.woodD, [x - 0.35 * s, 0.43 * s, z + 0.67 * s], 0.02);
  box(0.5 * s, 0.5 * s, 0.07 * s, paint({color: '#bfe6f2', roughness: 0.15}), [x + 0.45 * s, 0.85 * s, z + 0.67 * s], 0.02);
  box(0.56 * s, 0.07 * s, 0.1 * s, M.wood, [x + 0.45 * s, 1.13 * s, z + 0.68 * s], 0.02);
}
function jeriken(x, z, mat = M.blue, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = box(0.34 * s, 0.46 * s, 0.2 * s, mat, [0, 0, 0], 0.05); body.position.set(0, 0.23 * s, 0); g.add(body);
  const neck = cyl(0.06 * s, 0.06 * s, 0.12 * s, mat, [0, 0, 0]); neck.position.set(0.09 * s, 0.5 * s, 0); g.add(neck);
  const cap = cyl(0.07 * s, 0.07 * s, 0.06 * s, M.dark, [0, 0, 0]); cap.position.set(0.09 * s, 0.58 * s, 0); g.add(cap);
  const handle = box(0.24 * s, 0.06 * s, 0.08 * s, mat, [0, 0, 0], 0.03); handle.position.set(-0.03 * s, 0.52 * s, 0); g.add(handle);
  return g;
}
function goat(x, z, s = 1, flip = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.x = flip; scene.add(g);
  const fur = paint({color: '#f2ead8', roughness: 0.7});
  const body = sph(0.42 * s, fur, [0, 0, 0], [1.25, 0.82, 0.72]); body.position.set(0, 0.72 * s, 0); g.add(body);
  const headG = new THREE.Group(); headG.position.set(0.52 * s, 0.95 * s, 0); g.add(headG);
  const head = sph(0.21 * s, fur, [0, 0, 0], [1.25, 0.9, 0.8]); headG.add(head);
  const snout = sph(0.13 * s, paint({color: '#e8d5c0', roughness: 0.7}), [0, 0, 0], [1.2, 0.8, 0.8]);
  snout.position.set(0.22 * s, -0.06 * s, 0); headG.add(snout);
  for (const sz of [-1, 1]) {
    const eye = sph(0.035 * s, M.dark, [0, 0, 0]); eye.position.set(0.1 * s, 0.07 * s, sz * 0.15 * s); headG.add(eye);
    const ear = sph(0.11 * s, fur, [0, 0, 0], [0.5, 1.1, 0.3]); ear.position.set(-0.08 * s, 0.02 * s, sz * 0.2 * s);
    ear.rotation.x = sz * 0.7; headG.add(ear);
    const horn = cone(0.045 * s, 0.34 * s, paint({color: '#a8895a', roughness: 0.6}), [0, 0, 0], 12);
    horn.position.set(-0.1 * s, 0.26 * s, sz * 0.09 * s); horn.rotation.z = 0.55; headG.add(horn);
  }
  const beard = cone(0.07 * s, 0.26 * s, fur, [0, 0, 0], 12); beard.position.set(0.16 * s, -0.3 * s, 0);
  beard.rotation.z = Math.PI; headG.add(beard);
  for (const [lx, lz] of [[-0.34, 0.16], [-0.34, -0.16], [0.36, 0.16], [0.36, -0.16]]) {
    const leg = cyl(0.05 * s, 0.04 * s, 0.62 * s, fur, [0, 0, 0]); leg.position.set(lx * s, 0.31 * s, lz * s); g.add(leg);
    const hoof = box(0.11 * s, 0.07 * s, 0.09 * s, M.dark, [0, 0, 0], 0.02); hoof.position.set(lx * s + 0.02, 0.035 * s, lz * s); g.add(hoof);
  }
  const tail = cyl(0.035 * s, 0.05 * s, 0.4 * s, fur, [0, 0, 0]); tail.position.set(-0.56 * s, 0.92 * s, 0);
  tail.rotation.z = -0.8; g.add(tail);
  g.userData = {headG, tail, ph: x * 1.7}; anim.goats.push(g);
  return g;
}
function sign(x, y, z, word, sub, bg = '#1e7d46', s = 1) {
  const t = tex(1024, 420, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.ellipse(w * 0.28, h * 0.2, w * 0.42, h * 0.24, -0.3, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    g.font = `900 ${word.length > 11 ? 104 : 142}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
    g.fillText(word, w / 2, sub ? h * 0.36 : h * 0.5);
    if (sub) { g.font = '900 76px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = '#ffd23c'; g.fillText(sub, w / 2, h * 0.74); }
    line(g, 12, 12, w - 12, 12, 9); line(g, w - 12, 12, w - 12, h - 12, 9); line(g, w - 12, h - 12, 12, h - 12, 9); line(g, 12, h - 12, 12, 12, 9);
  });
  cyl(0.06 * s, 0.07 * s, y, M.woodD, [x - 0.85 * s, y / 2, z - 0.06]);
  cyl(0.06 * s, 0.07 * s, y, M.woodD, [x + 0.85 * s, y / 2, z - 0.06]);
  return box(2.3 * s, 0.95 * s, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22}), [x, y, z], 0.04);
}
function fence(x, z, n = 5, s = 1) {
  for (let i = 0; i < n; i++) cyl(0.035 * s, 0.04 * s, 0.62 * s, M.wood, [x + (i - (n - 1) / 2) * 0.3 * s, 0.31 * s, z], [0, 0, (i % 2 ? 0.05 : -0.05)]);
  cyl(0.028 * s, 0.028 * s, n * 0.3 * s, M.woodD, [x, 0.48 * s, z], [0, 0, Math.PI / 2]);
}
function rocks(x, z, n = 5, s = 1) {
  for (let i = 0; i < n; i++) {
    const r = sph((0.22 + (i % 3) * 0.13) * s, i % 2 ? M.rock : M.rockD,
      [x + Math.sin(i * 2.4) * 0.9 * s, 0.14 * s, z + Math.cos(i * 1.9) * 0.35 * s], [1.2, 0.7, 0.9]);
    r.rotation.y = i * 1.1;
  }
}
function grassTufts(cx, n = 26, color = '#2e8b4a', zMin = -2.4, zMax = 1.8) {
  for (let i = 0; i < n; i++) {
    const x = cx - 3.6 + ((i * 0.83) % 7.2), z = zMin + ((i * 37) % 10) / 10 * (zMax - zMin);
    cone(0.14, 0.42, paint({color, roughness: 0.8}), [x, 0.2, z], 8);
  }
}
function stream(x, y, z, len = 1.2, r = 0.05) {
  const m = cyl(r, r * 1.5, len, M.water, [x, y - len / 2, z], [0, 0, 0], 14);
  m.userData = {y, len}; anim.streams.push(m); return m;
}
function pool(x, z, r = 1.1) {
  const m = cyl(r, r * 1.05, 0.07, M.water, [x, 0.035, z], [0, 0, 0], 36);
  m.scale.z = 0.62; return m;
}

// ---------- AREA A x=0: bukit tandus (hook) ----------
sky(0, '#3f9fd8', '#9fd4ee', '#ffdf9e', 0.82); ground(0, dryTex); hills(0, '#b98f4a', '#a87f3e');
tree(-3.1, -2.2, 1.15, M.leaf, true); tree(3.3, -2.5, 0.95, M.leaf, true); tree(2.2, -1.4, 0.7, M.leaf, true);
rocks(-2.4, 0.9, 5); rocks(2.9, 0.4, 4, 0.8); grassTufts(0, 18, '#b8a04e');
bibit(0.15, -0.35, 0.9, false); fence(0.15, -0.72, 5, 0.9);
const moundA = sph(0.42, paint({color: '#8a6234', roughness: 0.9}), [0.15, 0.02, -0.35], [1.3, 0.35, 1]);
sign(-2.55, 2.5, -2.9, 'BUKIT GENDOL', 'WONOGIRI', '#8a5a24', 0.85);
L.dust(50, [-3.5, 0.3, -2.5], [3.5, 2.6, 1.5], '#ffe2a8', 0.022, 0.4);

// ---------- AREA B x=12: desa kering ----------
sky(12, '#4db2e8', '#a8dcf2', '#ffe9b8', 0.78); ground(12, dirtTex); hills(12, '#c2a05e', '#b08a48');
house(9.6, -2.6, 1.05); house(14.6, -2.7, 0.95, '#f2d8b8', M.roofB); house(12.1, -3.3, 0.8, '#e8ecc8');
tree(10.3, -1.7, 0.85, M.leaf, true); tree(14.1, -1.5, 0.75, M.leaf, true);
// sumur kering
cyl(0.55, 0.62, 0.75, M.rock, [12.9, 0.38, -0.7], [0, 0, 0], 28);
cyl(0.46, 0.46, 0.08, paint({color: '#4a3826', roughness: 0.95}), [12.9, 0.72, -0.7], [0, 0, 0], 28);
for (const sx of [-1, 1]) cyl(0.045, 0.05, 1.5, M.woodD, [12.9 + sx * 0.62, 0.75, -0.7]);
cyl(0.04, 0.04, 1.35, M.wood, [12.9, 1.48, -0.7], [0, 0, Math.PI / 2]);
cyl(0.015, 0.015, 0.75, M.dark, [12.9, 1.1, -0.7]);
cyl(0.16, 0.12, 0.26, M.wood, [12.9, 0.62, -0.7]);
jeriken(11.2, 0.15, M.red); jeriken(11.65, 0.3, M.yellow); jeriken(13.9, 0.2, M.blue); jeriken(10.7, -0.5, M.blue, 0.9);
rocks(15.2, 0.6, 4, 0.8); grassTufts(12, 14, '#b8a04e');

// ---------- AREA C x=24: bukit hijau → bakar ----------
sky(24, '#45a8e0', '#a5d8f0', '#ffe2a0', 0.8); ground(24, grassTex); hills(24, '#2e8b4a', '#57a86a');
tree(21.4, -2.3, 1.2); tree(22.6, -1.5, 0.9); tree(26.8, -2.4, 1.1); tree(25.9, -1.3, 0.8);
tree(23.4, -2.9, 1.0); grassTufts(24, 30);
// tunggul ditebang + api
for (const [x, z] of [[22.1, -0.4], [25.6, -0.2], [24.1, 0.7]]) {
  cyl(0.24, 0.3, 0.42, M.trunk, [x, 0.21, z], [0, 0, 0], 20);
  cyl(0.23, 0.23, 0.05, paint({color: '#e3c07e', roughness: 0.8}), [x, 0.44, z], [0, 0, 0], 20);
}
for (const [x, z, s] of [[23.1, -0.9, 1], [24.9, -1.1, 1.25], [26.1, 0.15, 0.85], [22.3, 0.45, 0.8]]) {
  const f = cone(0.34 * s, 1.15 * s, M.flame, [x, 0.58 * s, z], 16);
  const f2 = cone(0.2 * s, 0.8 * s, M.flameY, [x, 0.42 * s, z + 0.05], 14);
  f.userData = {s, ph: x}; f2.userData = {s: s * 0.8, ph: x + 2};
  anim.flames.push(f, f2);
  cyl(0.07, 0.09, 0.85, M.trunkD, [x, 0.1, z], [Math.PI / 2.3, 0, 0.6]);
}
L.dust(60, [21, 0.5, -2.5], [27, 3.2, 1], '#ffb27a', 0.03, 0.5);

// ---------- AREA D x=36: beringin tua + mata air hidup ----------
sky(36, '#4db2e8', '#b5e2f2', '#ffeec2', 0.75); ground(36, grassTex); hills(36, '#3da35d', '#2e8b4a');
beringin(37.3, -1.9, 1.05);
tree(33.9, -2.4, 0.95); tree(39.2, -2.6, 0.85);
rocks(36.2, -0.9, 6, 1.1); pool(36.1, -0.15, 1.25);
stream(36.35, 0.95, -0.75, 0.85, 0.055);
grassTufts(36, 30);
for (let i = 0; i < 12; i++) sph(0.09, paintOf(['#f272b8', '#ffd23c', '#ffffff'][i % 3]),
  [33.8 + (i * 0.47) % 4.6, 0.16, 0.9 - (i % 3) * 0.5], [1, 0.7, 1]);

// ---------- AREA E x=48: pasar hewan ----------
sky(48, '#4db2e8', '#a8dcf2', '#ffe9b8', 0.8); ground(48, dirtTex); hills(48, '#7fae5a', '#5d9450');
// lapak pasar: tiang + atap terpal
for (const [x, c] of [[46.1, '#d8362d'], [49.9, '#2b6fd6']]) {
  for (const [dx, dz] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]])
    cyl(0.05, 0.06, 2.1, M.woodD, [x + dx, 1.05, -1.9 + dz]);
  const tarp = box(2.7, 0.09, 1.9, paintOf(c), [x, 2.18, -1.9], 0.03); tarp.rotation.x = 0.1;
  box(2.3, 0.09, 1.1, M.wood, [x, 0.82, -1.75], 0.03);
  for (const dx of [-1, 1]) box(0.12, 0.82, 0.9, M.woodD, [x + dx, 0.41, -1.75], 0.02);
}
sign(47.7, 3.0, -3.1, 'PASAR HEWAN', null, '#b5502e', 0.82);
goat(46.9, -0.35, 0.95, 1); goat(49.6, -0.5, 0.85, -1); goat(48.3, -1.15, 0.7, 1);
fence(46.9, -0.95, 7, 1); fence(49.6, -1.1, 7, 1);
bibit(47.5, 0.35, 1); bibit(48.55, 0.45, 0.85); bibit(46.35, -1.7, 0.8);
for (let i = 0; i < 6; i++) bibit(49.35 + (i % 3) * 0.42, -1.55 + Math.floor(i / 3) * 0.4, 0.62);
grassTufts(48, 12, '#8fae4e');

// ---------- AREA F x=60: jalan setapak naik bukit ----------
sky(60, '#3f9fd8', '#9fd4ee', '#ffdf9e', 0.85); ground(60, dryTex); hills(60, '#a8a04e', '#8f8a42');
// jalan setapak menanjak: batu pijakan diagonal
for (let i = 0; i < 9; i++) {
  const st = cyl(0.42, 0.48, 0.09, paint({color: '#e8dcc4', roughness: 0.8}),
    [58.3 + i * 0.42, 0.045 + i * 0.055, 1.15 - i * 0.34], [0, 0, 0], 22);
  st.scale.z = 0.75;
}
tree(57.6, -2.2, 1.0, M.leaf, true); tree(62.6, -2.4, 0.9); tree(61.8, -1.2, 0.7, M.leaf, true);
rocks(58.2, -0.6, 5); rocks(62.2, 0.7, 4, 0.9); grassTufts(60, 16, '#b8a04e');
bibit(60.9, -0.85, 0.8, false); fence(60.9, -1.2, 5, 0.85);
const rainF = L.rain({count: 700, from: [56.5, 0, -3], to: [63.5, 5, 2.5], speed: 8.5, opacity: 0.5});
rainF.visible = false;
L.dust(40, [57, 0.3, -2], [63, 2.4, 1.5], '#ffe2a8', 0.022, 0.35);

// ---------- AREA G x=72: hutan hijau + tebing mata air ----------
sky(72, '#4db2e8', '#b5e2f2', '#ffeec2', 0.76); ground(72, grassTex); hills(72, '#1e7d46', '#2e9c5a');
beringin(70.6, -2.1, 1.15); beringin(74.1, -2.3, 0.95);
tree(69.2, -1.4, 0.9); tree(72.4, -2.9, 1.05); tree(75.3, -1.5, 0.85); tree(71.5, -1.1, 0.7);
grassTufts(72, 34);
// tebing batu + tetes air
for (const [x, y, z, s] of [[72.9, 0.5, -0.85, 1.15], [72.2, 0.35, -0.7, 0.85], [73.6, 0.4, -0.75, 0.9], [72.9, 1.15, -1.0, 0.8]]) {
  const r = sph(0.62 * s, M.rock, [x, y, z], [1.25, 0.85, 0.8]); r.rotation.y = x;
}
pool(72.85, 0.05, 1.05);
const drip = sph(0.07, M.water, [72.75, 1.05, -0.55], [0.8, 1.4, 0.8]);
anim.drips.push(drip);
stream(72.75, 1.0, -0.55, 0.9, 0.035);
sign(69.7, 2.35, -2.95, 'HUTAN SADIMAN', null, '#14663a', 0.9);

// ---------- AREA H x=84: desa subur + keran + sawah ----------
sky(84, '#4db2e8', '#b5e2f2', '#ffeec2', 0.78);
add(new THREE.PlaneGeometry(13, 11), paint({map: sawahTex, roughness: 0.7}), [84, 0, 0.4], [-Math.PI / 2, 0, 0], false);
hills(84, '#2e9c5a', '#57b84a');
house(81.7, -2.6, 1.05); house(86.5, -2.7, 0.95, '#f2d8b8', M.roofB); house(84.1, -3.4, 0.8, '#e8ecc8');
beringin(87.3, -1.8, 0.8); tree(81.1, -1.5, 0.85);
// pipa + keran umum
cyl(0.07, 0.07, 3.4, paintOf('#3a7ca8'), [84.6, 1.05, -1.15], [0, 0, Math.PI / 2]);
for (const dx of [-1.5, 0, 1.5]) cyl(0.055, 0.06, 1.05, M.woodD, [84.6 + dx, 0.52, -1.15]);
cyl(0.06, 0.06, 0.55, paintOf('#3a7ca8'), [84.6, 0.82, -0.95], [Math.PI / 2.6, 0, 0]);
sph(0.11, M.red, [84.6, 1.12, -0.82]);
stream(84.6, 0.68, -0.72, 0.6, 0.045);
pool(84.6, -0.55, 0.85);
jeriken(83.7, -0.35, M.blue); jeriken(85.5, -0.3, M.yellow);
sign(83.8, 3.0, -3.15, 'KALPATARU', '2016', '#8a5a24', 0.88);
// trofi Kalpataru di meja kecil
box(0.9, 0.08, 0.6, M.wood, [82.9, 0.78, -0.9], 0.03);
for (const dx of [-0.36, 0.36]) box(0.09, 0.78, 0.5, M.woodD, [82.9 + dx, 0.39, -0.9], 0.02);
cyl(0.16, 0.22, 0.12, M.woodD, [82.9, 0.88, -0.9]);
cyl(0.05, 0.07, 0.34, M.gold, [82.9, 1.1, -0.9]);
const trophyTop = sph(0.24, M.gold, [82.9, 1.48, -0.9], [0.75, 1.25, 0.75]);
cone(0.14, 0.3, M.leafL, [82.9, 1.78, -0.9], 14);
grassTufts(84, 22, '#2e8b4a', -2.2, 1.9);

// ---------- karakter: satu rig tetap ----------
const sadimanYoung = {seed: 11, hair: '#241a12', top: '#c94f38', topShade: '#a03c28', plaid: '#7a2418', apron: null,
  hat: false, caping: true, face: 'happy', holding: 'none', buttons: true, pants: '#4a3a28', shoes: '#5a4028'};
const sadimanOld = {...sadimanYoung, seed: 12, hair: '#e8e4da'};
const neighborA = {seed: 21, hair: '#17131f', top: '#2b6fd6', topShade: '#1d52a8', apron: null, hat: false,
  face: 'smirk', holding: 'none', buttons: false, zip: true, pants: '#2a2438', shoes: '#f2f2f2'};
const neighborB = {seed: 22, hair: '#4a2e1a', top: '#e8a83c', topShade: '#c07f24', apron: null, hat: true,
  face: 'smirk', holding: 'none', buttons: false, caping: true, pants: '#7a4f26', shoes: '#f2f2f2'};
const womanA = {seed: 31, hair: '#241a12', top: '#c94f8e', topShade: '#a03c70', apron: '#f5e3c2', apronShade: '#d9c49a',
  hat: false, face: 'happy', holding: 'none', buttons: false, pants: '#5a2e4a', shoes: '#f2f2f2', longHair: true, flour: false};
const kidA = {seed: 41, hair: '#17131f', top: '#35b463', topShade: '#27854a', apron: null, hat: false,
  face: 'happy', holding: 'none', buttons: false, zip: true, pants: '#2b6fd6', shoes: '#d8362d'};
const kidB = {seed: 42, hair: '#241a12', top: '#ffd23c', topShade: '#d9ae1e', apron: null, hat: false,
  face: 'happy', holding: 'none', buttons: false, pants: '#c94f38', shoes: '#2b6fd6', longHair: true};
const trader = {seed: 51, hair: '#3a2a1a', top: '#0e7c86', topShade: '#0a5c64', apron: '#e9d6b4', apronShade: '#c9ad84',
  hat: false, caping: true, face: 'smirk', holding: 'none', buttons: false, pants: '#2a2438', shoes: '#5a4028', flour: false};

const P = {};
P.sadA = L.person(sadimanYoung, [-0.75, 0, -0.3], 1.72, 0.16);
P.nA1 = L.person(neighborA, [1.35, 0, -0.55], 1.78, 0.16);
P.nB1 = L.person(neighborB, [2.15, 0, -0.25], 1.7, 0.16);
P.sadB = L.person(sadimanYoung, [11.1, 0, -0.45], 1.72, 0.16);
P.wB = L.person(womanA, [13.85, 0, -0.35], 1.62, 0.16);
P.nB2 = L.person(neighborA, [10.35, 0, -0.8], 1.78, 0.16);
P.sadC = L.person(sadimanYoung, [23.2, 0, -0.35], 1.72, 0.16);
P.sadD = L.person(sadimanYoung, [35.1, 0, -0.3], 1.72, 0.16);
P.sadE = L.person(sadimanYoung, [47.6, 0, -0.25], 1.72, 0.16);
P.trE = L.person(trader, [49.15, 0, -0.7], 1.74, 0.16);
P.sadF = L.person(sadimanYoung, [59.3, 0, 0.15], 1.72, 0.16);
P.sadFold = L.person(sadimanOld, [63.8, 0, -0.35], 1.7, 0.16);
P.nF = L.person(neighborB, [61.6, 0, -0.5], 1.7, 0.16);
P.sadG = L.person(sadimanOld, [71.3, 0, -0.3], 1.7, 0.16);
P.sadH = L.person(sadimanOld, [83.3, 0, -0.45], 1.7, 0.16);
P.nH = L.person(neighborA, [85.6, 0, -0.5], 1.78, 0.16);
P.wH = L.person(womanA, [86.35, 0, -0.2], 1.62, 0.16);
P.kH1 = L.person(kidA, [84.05, 0, 0.35], 1.12, 0.16);
P.kH2 = L.person(kidB, [85.15, 0, 0.45], 1.08, 0.16);
const allPeople = Object.values(P);

const blinkAt = (t, off = 0) => ((t + off) % 3.1) < 0.09;
function pose(p, t, o = {}) {
  L.act(p, {face: o.face, blink: blinkAt(t, o.phase || 0),
    lean: (o.lean || 0) + Math.sin(t * 1.7 + (o.phase || 0)) * 1.1,
    tilt: (o.tilt || 0) + Math.sin(t * 1.3 + (o.phase || 0) + 0.7) * 2.2,
    bob: (o.bob || 0) + Math.sin(t * 2.6 + (o.phase || 0)) * 6,
    walk: o.walk, wave: o.wave, armL: o.armL, reach: o.reach, reachL: o.reachL});
}
const waveAt = t => 28 + 16 * Math.sin(t * 7.5);
const laugh = t => ({face: 'happy', tilt: Math.sin(t * 9) * 7, bob: Math.abs(Math.sin(t * 9)) * -16, wave: waveAt(t) * 0.7});
const shakeHead = t => ({tilt: Math.sin(t * 3.4) * 9});

// ---------- shots: hard cut per beat, kamera diam/zoom mekanis ----------
const lineAt = i => LINES[i - 1];
const shots = [];
function shot(from, to, camA, camB, lookA, lookB, zoom, actFn) {
  shots.push({from, to, fade: 0.1, zoom, focusOn: () => lookB,
    camera(t, k) {
      const e = smooth(k);
      camera.position.set(...mix(camA, camB, e));
      camera.lookAt(...mix(lookA, lookB, e));
      for (const p of allPeople) L.face(p);
      if (actFn) actFn(t, k);
    }});
}
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i);
  shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
const Z = (start, creep = 0.1, punches) => ({start, creep, punches});

// L1 hook frame 0: tanam bibit, tetangga tertawa
S(1, 0, 0.55, [-1.6, 1.6, 3.6], [-0.7, 1.5, 3.1], [0.1, 1.05, -0.5], [0.35, 1.0, -0.5], Z(1.04, 0.1),
  t => { pose(P.sadA, t, {face: 'happy', lean: 7, reach: [0.15, 0.55, -0.35]});
         pose(P.nA1, t, {...laugh(t), phase: 2}); pose(P.nB1, t, {...laugh(t + 0.3), phase: 4}); });
S(1, 0.55, 1, [1.7, 1.65, 4.2], [1.35, 1.58, 3.75], [0.75, 1.05, -0.5], [0.85, 1.05, -0.5], Z(1.08, 0.1, [[lineAt(1).start + 3.4, 0.3, 0.4]]),
  t => { pose(P.sadA, t, {face: 'tired', lean: 5, reach: [0.15, 0.5, -0.35]});
         pose(P.nA1, t, {...laugh(t), phase: 2}); pose(P.nB1, t, {...laugh(t + 0.4), phase: 4}); });
// L2 perkenalan desa
S(2, 0, 0.55, [9.9, 1.95, 4.8], [10.7, 1.8, 4.25], [11.7, 1.15, -0.8], [11.5, 1.1, -0.7], Z(0.98, 0.1),
  t => { P.sadB.position.x = mix([10.2], [11.1], smooth(Math.min(1, (t - lineAt(2).start) / 2)))[0];
         pose(P.sadB, t, {face: 'happy', walk: t * 8}); pose(P.wB, t, {face: 'happy', phase: 2}); });
S(2, 0.55, 1, [11.9, 1.6, 3.3], [11.35, 1.5, 2.8], [11.3, 1.15, -0.6], [11.15, 1.15, -0.55], Z(1.1, 0.1),
  t => { pose(P.sadB, t, {face: 'happy', wave: waveAt(t)}); pose(P.wB, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6}); });
// L3 hijau ditebang kebakaran
S(3, 0, 0.5, [22.2, 1.8, 4.2], [23.0, 1.7, 3.7], [23.8, 1.25, -1.2], [23.9, 1.2, -1.1], Z(0.98, 0.08),
  t => pose(P.sadC, t, {face: 'happy', reach: [22.6, 1.8, -1.5]}));
S(3, 0.5, 1, [26.1, 1.95, 5.0], [25.4, 1.85, 4.5], [23.9, 1.15, -0.9], [23.8, 1.1, -0.85], Z(1.06, 0.1, [[lineAt(3).start + 3.2, 0.3, 0.4]]),
  t => pose(P.sadC, t, {face: 'shock', lean: -4, wave: waveAt(t) * 0.5}));
// L4 gersang retak
S(4, 0, 0.55, [-2.6, 2.3, 5.2], [-1.4, 2.0, 4.6], [0.2, 1.0, -1.2], [0.2, 0.95, -1.0], Z(0.94, 0.08),
  t => { pose(P.sadA, t, {face: 'tired', tilt: 4}); pose(P.nA1, t, {face: 'tired', phase: 2}); });
S(4, 0.55, 1, [0.9, 0.85, 2.9], [0.35, 0.75, 2.4], [0.15, 0.4, -0.5], [0.1, 0.35, -0.45], Z(1.12, 0.12),
  t => pose(P.sadA, t, {face: 'tired', lean: 8, reach: [0.15, 0.3, -0.35]}));
// L5 sumur kering
S(5, 0, 0.55, [14.6, 1.8, 4.2], [14.0, 1.7, 3.7], [13.3, 1.05, -0.8], [13.15, 1.0, -0.75], Z(1.04, 0.1),
  t => { pose(P.wB, t, {face: 'tired', lean: 6, reach: [12.9, 0.75, -0.7]}); pose(P.sadB, t, {face: 'tired', phase: 2}); });
S(5, 0.55, 1, [12.2, 2.2, 2.6], [12.7, 2.0, 2.1], [12.9, 0.7, -0.7], [12.9, 0.65, -0.7], Z(1.15, 0.1),
  t => { pose(P.wB, t, {face: 'shock', phase: 1}); pose(P.sadB, t, {face: 'tired', phase: 3, tilt: 5}); });
// L6 antre jeriken
S(6, 0, 0.55, [10.3, 1.75, 4.5], [11.0, 1.65, 4.0], [12.0, 1.05, -0.7], [12.1, 1.0, -0.7], Z(1.0, 0.1),
  t => { pose(P.nB2, t, {face: 'tired', walk: t * 5}); pose(P.sadB, t, {face: 'tired', phase: 2, lean: 4});
         pose(P.wB, t, {face: 'tired', phase: 4, reach: [13.9, 0.45, 0.2]}); });
S(6, 0.55, 1, [13.1, 1.5, 3.2], [12.5, 1.45, 2.8], [12.6, 1.0, -0.6], [12.4, 1.0, -0.55], Z(1.08, 0.1),
  t => { pose(P.wB, t, {face: 'tired', lean: 7, reach: [13.9, 0.4, 0.2]}); pose(P.sadB, t, {face: 'tired', phase: 2}); });
// L7 beringin tua air mengalir
S(7, 0, 0.55, [34.2, 1.8, 4.1], [34.9, 1.65, 3.6], [35.9, 1.3, -1.0], [36.1, 1.25, -0.95], Z(0.98, 0.1),
  t => { P.sadD.position.x = mix([34.5], [35.1], smooth(Math.min(1, (t - lineAt(7).start) / 2.2)))[0];
         pose(P.sadD, t, {face: 'happy', walk: t * 8}); });
S(7, 0.55, 1, [36.9, 1.35, 2.9], [36.45, 1.25, 2.45], [36.25, 0.85, -0.6], [36.2, 0.8, -0.55], Z(1.12, 0.1, [[lineAt(7).start + 4.2, 0.3, 0.4]]),
  t => pose(P.sadD, t, {face: 'shock', lean: 6, reach: [36.2, 0.55, -0.4]}));
// L8 kalau gundul kehabisan air
S(8, 0, 0.55, [35.9, 1.55, 3.2], [35.35, 1.5, 2.75], [35.5, 1.15, -0.6], [35.3, 1.15, -0.5], Z(1.08, 0.1),
  t => pose(P.sadD, t, {face: 'tired', tilt: -4, reach: [37.0, 2.2, -1.7]}));
S(8, 0.55, 1, [33.9, 2.4, 5.0], [34.6, 2.15, 4.5], [36.0, 1.2, -1.2], [36.1, 1.15, -1.1], Z(0.94, 0.08),
  t => pose(P.sadD, t, {face: 'tired', phase: 2, ...shakeHead(t)}));
// L9 akar mengikat tanah
S(9, 0, 0.55, [37.7, 1.55, 4.6], [37.25, 1.48, 4.15], [36.35, 0.95, -0.9], [36.3, 0.9, -0.85], Z(1.1, 0.12),
  t => pose(P.sadD, t, {face: 'happy', lean: 5, reach: [36.9, 0.5, -1.3]}));
S(9, 0.55, 1, [35.2, 1.5, 3.1], [35.7, 1.45, 2.7], [36.2, 1.0, -0.7], [36.3, 0.95, -0.65], Z(1.08, 0.1),
  t => pose(P.sadD, t, {face: 'happy', wave: waveAt(t) * 0.6}));
// L10 1996 mulai menanam
S(10, 0, 0.55, [-1.9, 1.65, 3.8], [-1.1, 1.55, 3.3], [-0.2, 1.05, -0.6], [0.0, 1.0, -0.55], Z(1.0, 0.1),
  t => { pose(P.sadA, t, {face: 'happy', lean: 8, reach: [0.15, 0.5, -0.35]}); pose(P.nA1, t, {face: 'smirk', phase: 2, ...shakeHead(t)}); });
S(10, 0.55, 1, [0.95, 1.3, 2.9], [0.55, 1.2, 2.45], [0.1, 0.8, -0.45], [0.05, 0.75, -0.4], Z(1.14, 0.12, [[lineAt(10).start + 2.8, 0.3, 0.4]]),
  t => pose(P.sadA, t, {face: 'happy', lean: 9, reach: [0.15, 0.45, -0.35], reachL: [-0.1, 0.4, -0.2]}));
// L11 bibit mahal
S(11, 0, 0.55, [46.4, 1.7, 3.9], [47.1, 1.6, 3.4], [47.9, 1.1, -0.7], [48.0, 1.05, -0.65], Z(1.0, 0.1),
  t => { pose(P.sadE, t, {face: 'tired', reach: [48.55, 0.8, 0.45]}); pose(P.trE, t, {face: 'smirk', phase: 2, ...shakeHead(t)}); });
S(11, 0.55, 1, [48.9, 1.35, 2.9], [48.5, 1.25, 2.45], [48.45, 0.75, 0.1], [48.5, 0.7, 0.15], Z(1.14, 0.12),
  t => { pose(P.sadE, t, {face: 'shock', phase: 1}); pose(P.trE, t, {face: 'smirk', phase: 3, wave: waveAt(t) * 0.4}); });
// L12 cengkeh vs mistis
S(12, 0, 0.55, [50.5, 1.8, 4.4], [49.9, 1.7, 3.9], [48.9, 1.1, -0.8], [48.75, 1.05, -0.75], Z(1.02, 0.1),
  t => { pose(P.trE, t, {face: 'smirk', reach: [49.7, 0.85, -1.55]}); pose(P.sadE, t, {face: 'tired', phase: 2, tilt: 4}); });
S(12, 0.55, 1, [47.0, 1.55, 3.2], [47.45, 1.5, 2.75], [47.7, 1.1, -0.4], [47.75, 1.1, -0.35], Z(1.1, 0.1),
  t => { pose(P.sadE, t, {face: 'happy', lean: 4, reach: [47.5, 0.85, 0.35]}); pose(P.trE, t, {face: 'shock', phase: 2}); });
// L13 jual kambing tukar bibit
S(13, 0, 0.55, [45.9, 1.7, 4.0], [46.6, 1.6, 3.5], [47.6, 1.05, -0.7], [47.8, 1.0, -0.65], Z(0.98, 0.1),
  t => { pose(P.sadE, t, {face: 'happy', reach: [46.9, 0.95, -0.35]}); pose(P.trE, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.6}); });
S(13, 0.55, 1, [48.6, 1.55, 3.3], [48.15, 1.5, 2.85], [48.3, 1.1, -0.6], [48.25, 1.1, -0.55], Z(1.08, 0.1),
  t => { pose(P.sadE, t, {face: 'happy', reach: [48.55, 0.85, 0.45]}); pose(P.trE, t, {face: 'happy', phase: 2, reach: [47.9, 1.0, -0.4]}); });
// L14 sepuluh cengkeh satu beringin
S(14, 0, 0.55, [50.1, 1.3, 3.0], [49.65, 1.2, 2.55], [49.6, 0.8, -1.1], [49.65, 0.75, -1.05], Z(1.12, 0.12),
  t => { pose(P.trE, t, {face: 'smirk', reach: [49.7, 0.8, -1.55]}); pose(P.sadE, t, {face: 'tired', phase: 2}); });
S(14, 0.55, 1, [47.4, 1.75, 4.0], [47.75, 1.68, 3.55], [48.15, 0.9, 0.0], [48.2, 0.85, 0.05], Z(1.14, 0.12, [[lineAt(14).start + 2.6, 0.3, 0.4]]),
  t => pose(P.sadE, t, {face: 'happy', lean: 6, reach: [48.55, 0.8, 0.45]}));
// L15 jalan naik bukit bawa bibit jeriken
S(15, 0, 0.55, [57.9, 1.7, 4.1], [58.6, 1.6, 3.6], [59.2, 1.1, -0.2], [59.5, 1.1, -0.3], Z(0.98, 0.08),
  t => { P.sadF.position.x = mix([58.5], [59.6], smooth(Math.min(1, (t - lineAt(15).start) / 2.4)))[0];
         P.sadF.position.z = mix([0.55], [-0.25], smooth(Math.min(1, (t - lineAt(15).start) / 2.4)))[0];
         pose(P.sadF, t, {face: 'happy', walk: t * 8.5, lean: 5}); });
S(15, 0.55, 1, [60.6, 1.6, 3.3], [60.15, 1.52, 2.9], [59.8, 1.1, -0.4], [59.7, 1.1, -0.4], Z(1.08, 0.1),
  t => { P.sadF.position.x = mix([59.6], [60.3], smooth(Math.min(1, (t - lineAt(15).start - 2.4) / 1.8)))[0];
         pose(P.sadF, t, {face: 'tired', walk: t * 8, lean: 7}); });
// L16 gali tanam siram terik
S(16, 0, 0.55, [59.9, 1.5, 3.2], [60.4, 1.42, 2.8], [60.6, 0.95, -0.7], [60.7, 0.9, -0.7], Z(1.06, 0.1),
  t => pose(P.sadF, t, {face: 'tired', lean: 10, reach: [60.9, 0.45, -0.85], reachL: [60.55, 0.4, -0.6]}));
S(16, 0.55, 1, [61.7, 1.3, 2.9], [61.3, 1.22, 2.5], [60.95, 0.7, -0.8], [60.9, 0.65, -0.8], Z(1.14, 0.12),
  t => pose(P.sadF, t, {face: 'happy', lean: 8, reach: [60.9, 0.75, -0.85]}));
// L17 tetangga geleng tertawa
S(17, 0, 0.55, [62.3, 1.6, 3.5], [61.8, 1.52, 3.05], [61.5, 1.1, -0.6], [61.4, 1.1, -0.55], Z(1.04, 0.1),
  t => { pose(P.nF, t, {...laugh(t), phase: 2}); pose(P.sadF, t, {face: 'tired', lean: 7, reach: [60.9, 0.5, -0.85]}); });
S(17, 0.55, 1, [60.2, 1.55, 3.2], [60.55, 1.48, 2.8], [60.7, 1.05, -0.6], [60.75, 1.05, -0.55], Z(1.08, 0.1),
  t => { pose(P.sadF, t, {face: 'happy', lean: 6, reach: [60.9, 0.55, -0.85]}); pose(P.nF, t, {face: 'smirk', phase: 2, ...shakeHead(t)}); });
// L18 ternak rusak dicabut
S(18, 0, 0.55, [1.8, 1.6, 3.6], [1.25, 1.52, 3.15], [0.7, 1.0, -0.6], [0.55, 0.95, -0.55], Z(1.04, 0.1),
  t => { pose(P.nA1, t, {face: 'smirk', lean: 9, reach: [0.15, 0.5, -0.35]}); pose(P.sadA, t, {face: 'shock', phase: 2}); });
S(18, 0.55, 1, [-1.5, 1.5, 3.2], [-1.05, 1.45, 2.8], [-0.5, 1.05, -0.5], [-0.4, 1.05, -0.45], Z(1.08, 0.1),
  t => { pose(P.sadA, t, {face: 'tired', tilt: 6, lean: 5}); pose(P.nB1, t, {face: 'smirk', phase: 3, walk: t * 6}); });
// L19 angker
S(19, 0, 0.55, [10.4, 1.65, 3.8], [11.0, 1.55, 3.35], [11.7, 1.1, -0.7], [11.8, 1.05, -0.65], Z(1.0, 0.1),
  t => { pose(P.nB2, t, {face: 'shock', ...shakeHead(t), wave: waveAt(t) * 0.4}); pose(P.wB, t, {face: 'shock', phase: 2});
         pose(P.sadB, t, {face: 'tired', phase: 4, tilt: 4}); });
S(19, 0.55, 1, [12.4, 1.55, 3.2], [11.95, 1.48, 2.8], [11.5, 1.1, -0.6], [11.35, 1.1, -0.55], Z(1.1, 0.1),
  t => pose(P.sadB, t, {face: 'happy', lean: 3, wave: waveAt(t) * 0.5}));
// L20 tanam lagi
S(20, 0, 0.55, [-1.7, 1.6, 3.7], [-0.95, 1.52, 3.25], [-0.1, 1.05, -0.6], [0.05, 1.0, -0.55], Z(1.02, 0.1),
  t => { P.sadA.position.x = mix([-1.5], [-0.75], smooth(Math.min(1, (t - lineAt(20).start) / 1.8)))[0];
         pose(P.sadA, t, {face: 'happy', walk: t * 8}); });
S(20, 0.55, 1, [0.85, 1.35, 3.0], [0.5, 1.28, 2.6], [0.1, 0.85, -0.45], [0.05, 0.8, -0.4], Z(1.12, 0.12, [[lineAt(20).start + 2.4, 0.3, 0.4]]),
  t => pose(P.sadA, t, {face: 'happy', lean: 9, reach: [0.15, 0.45, -0.35], reachL: [-0.12, 0.4, -0.2]}));
// L21 musim hujan kemarau tumbuh
S(21, 0, 0.55, [59.6, 1.75, 4.0], [60.2, 1.65, 3.55], [60.5, 1.1, -0.7], [60.6, 1.05, -0.7], Z(1.0, 0.08),
  t => { rainF.visible = true; pose(P.sadF, t, {face: 'happy', wave: waveAt(t)}); });
S(21, 0.55, 1, [61.6, 1.45, 3.2], [61.2, 1.38, 2.8], [60.9, 0.9, -0.8], [60.9, 0.85, -0.8], Z(1.1, 0.1),
  t => { rainF.visible = false; pose(P.sadF, t, {face: 'happy', lean: 6, reach: [60.9, 0.7, -0.85]}); });
// L22 lutut ke orang rambut putih
S(22, 0, 0.55, [60.0, 1.5, 3.3], [60.45, 1.45, 2.9], [60.55, 1.05, -0.6], [60.6, 1.05, -0.6], Z(1.06, 0.1),
  t => { P.sadFold.position.x = 60.15; P.sadF.position.x = 57.0; pose(P.sadFold, t, {face: 'happy', lean: 5, reach: [60.9, 0.9, -0.85]}); });
S(22, 0.55, 1, [61.5, 1.6, 3.1], [61.05, 1.55, 2.7], [60.7, 1.15, -0.6], [60.55, 1.15, -0.55], Z(1.1, 0.1, [[lineAt(22).start + 3.0, 0.3, 0.4]]),
  t => pose(P.sadFold, t, {face: 'happy', tilt: -3, wave: waveAt(t) * 0.6}));
// L23 ribuan pohon
S(23, 0, 0.55, [69.9, 2.5, 5.4], [70.7, 2.25, 4.9], [72.2, 1.3, -1.4], [72.3, 1.25, -1.3], Z(0.92, 0.08),
  t => pose(P.sadG, t, {face: 'happy', wave: waveAt(t)}));
S(23, 0.55, 1, [73.4, 1.75, 4.0], [72.8, 1.65, 3.55], [72.0, 1.2, -0.9], [71.8, 1.15, -0.85], Z(1.0, 0.1),
  t => { P.sadG.position.x = mix([70.6], [71.3], smooth(Math.min(1, (t - lineAt(23).start - 2.8) / 2)))[0];
         pose(P.sadG, t, {face: 'happy', walk: t * 7.5}); });
// L24 akar lembap
S(24, 0, 0.55, [70.1, 1.2, 3.1], [70.55, 1.12, 2.7], [70.9, 0.75, -1.0], [71.0, 0.7, -0.95], Z(1.1, 0.12),
  t => pose(P.sadG, t, {face: 'happy', lean: 8, reach: [70.7, 0.4, -1.2]}));
S(24, 0.55, 1, [72.1, 1.4, 3.2], [71.7, 1.35, 2.8], [71.6, 0.95, -0.7], [71.5, 0.9, -0.65], Z(1.08, 0.1),
  t => pose(P.sadG, t, {face: 'shock', lean: 5, reach: [72.4, 0.5, -0.8]}));
// L25 tetes pertama tebing
S(25, 0, 0.55, [73.9, 1.75, 4.8], [73.5, 1.68, 4.35], [72.45, 1.0, -0.7], [72.4, 0.95, -0.65], Z(1.1, 0.12, [[lineAt(25).start + 2.2, 0.35, 0.45]]),
  t => pose(P.sadG, t, {face: 'shock', lean: 6, reach: [72.75, 0.8, -0.55]}));
S(25, 0.55, 1, [71.9, 1.5, 3.2], [72.3, 1.45, 2.8], [72.5, 1.0, -0.6], [72.55, 0.95, -0.55], Z(1.08, 0.1),
  t => pose(P.sadG, t, {face: 'happy', wave: waveAt(t)}));
// L26 mata air pipa ke desa
S(26, 0, 0.55, [82.9, 1.8, 4.2], [83.6, 1.68, 3.7], [84.5, 1.15, -0.9], [84.6, 1.1, -0.85], Z(0.98, 0.1),
  t => { pose(P.sadH, t, {face: 'happy', reach: [84.6, 0.75, -0.75]}); pose(P.nH, t, {face: 'shock', phase: 2}); });
S(26, 0.55, 1, [85.7, 1.4, 3.1], [85.25, 1.33, 2.7], [84.85, 0.85, -0.7], [84.75, 0.8, -0.65], Z(1.12, 0.12),
  t => { pose(P.nH, t, {face: 'shock', lean: 6, reach: [84.6, 0.6, -0.72]}); pose(P.wH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.7}); });
// L27 Hutan Sadiman
S(27, 0, 0.55, [68.6, 2.2, 4.9], [69.3, 2.0, 4.45], [70.6, 1.35, -1.5], [70.8, 1.3, -1.4], Z(0.94, 0.08),
  t => pose(P.sadG, t, {face: 'happy', reach: [69.7, 2.35, -2.9]}));
S(27, 0.55, 1, [71.9, 1.7, 3.9], [71.4, 1.62, 3.45], [71.3, 1.2, -0.9], [71.3, 1.15, -0.85], Z(1.02, 0.1),
  t => pose(P.sadG, t, {face: 'happy', wave: waveAt(t)}));
// L28 warga terkejut kemarau
S(28, 0, 0.55, [86.6, 1.65, 3.7], [86.05, 1.56, 3.25], [85.6, 1.1, -0.6], [85.45, 1.05, -0.55], Z(1.04, 0.1),
  t => { pose(P.nH, t, {face: 'shock', lean: 5, reach: [84.6, 0.65, -0.72]}); pose(P.wH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.8}); });
S(28, 0.55, 1, [84.9, 1.45, 3.1], [84.55, 1.4, 2.7], [84.5, 0.95, -0.6], [84.55, 0.9, -0.55], Z(1.1, 0.12, [[lineAt(28).start + 2.8, 0.3, 0.4]]),
  t => { pose(P.nH, t, {face: 'happy', lean: 7, reach: [84.6, 0.55, -0.72]}); pose(P.sadH, t, {face: 'happy', phase: 2}); });
// L29 bukit hijau sawah anak main air
S(29, 0, 0.55, [82.6, 2.3, 5.1], [83.3, 2.05, 4.6], [84.6, 1.15, -1.1], [84.7, 1.1, -1.0], Z(0.93, 0.08),
  t => { pose(P.kH1, t, {face: 'happy', walk: t * 9}); pose(P.kH2, t, {face: 'happy', phase: 2, walk: t * 9 + 2});
         pose(P.sadH, t, {face: 'happy', phase: 4}); });
S(29, 0.55, 1, [85.6, 1.35, 3.3], [85.1, 1.28, 2.9], [84.7, 0.8, 0.0], [84.6, 0.75, 0.05], Z(1.08, 0.12),
  t => { pose(P.kH1, t, {face: 'happy', bob: Math.abs(Math.sin(t * 7)) * -22, wave: waveAt(t)});
         pose(P.kH2, t, {face: 'happy', phase: 2, bob: Math.abs(Math.cos(t * 7)) * -22, wave: waveAt(t + 0.4)}); });
// L30 ratusan keluarga air bersih
S(30, 0, 0.55, [83.1, 1.7, 3.9], [83.75, 1.6, 3.45], [84.5, 1.1, -0.8], [84.6, 1.05, -0.75], Z(1.0, 0.1),
  t => { pose(P.wH, t, {face: 'happy', reach: [85.5, 0.45, -0.3]}); pose(P.nH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.6});
         pose(P.sadH, t, {face: 'happy', phase: 4}); });
S(30, 0.55, 1, [85.9, 1.55, 3.4], [85.4, 1.48, 3.0], [85.2, 1.05, -0.6], [85.1, 1.05, -0.55], Z(1.06, 0.1),
  t => { pose(P.nH, t, {face: 'happy', lean: 5, reach: [85.5, 0.45, -0.3]}); pose(P.wH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.7}); });
// L31 Kalpataru 2016
S(31, 0, 0.55, [82.2, 1.85, 4.1], [82.85, 1.72, 3.65], [83.6, 1.35, -1.2], [83.7, 1.3, -1.1], Z(0.98, 0.1, [[lineAt(31).start + 3.4, 0.3, 0.4]]),
  t => { pose(P.sadH, t, {face: 'happy', wave: waveAt(t)}); pose(P.nH, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.3)});
         pose(P.wH, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.6)}); });
S(31, 0.55, 1, [84.1, 1.55, 3.6], [83.7, 1.5, 3.2], [83.3, 1.1, -0.7], [83.2, 1.1, -0.65], Z(1.12, 0.12),
  t => pose(P.sadH, t, {face: 'happy', lean: 4, reach: [82.9, 1.35, -0.9]}));
// L32 payoff beringin raksasa
S(32, 0, 0.55, [70.0, 1.65, 3.9], [70.6, 1.58, 3.45], [71.2, 1.25, -0.9], [71.3, 1.2, -0.85], Z(1.0, 0.1),
  t => pose(P.sadG, t, {face: 'happy', tilt: -3, wave: waveAt(t) * 0.7}));
S(32, 0.55, 1, [71.4, 1.7, 3.6], [71.5, 2.6, 6.0], [71.5, 1.3, -1.1], [72.0, 1.5, -1.4], Z(1.12, -0.34),
  t => pose(P.sadG, t, {face: 'happy', wave: waveAt(t)}));

function world(t) {
  for (const c of anim.canopies) c.rotation.z = Math.sin(t * 0.9 + c.userData.ph) * 0.018;
  for (const f of anim.flames) {
    const k = 1 + Math.sin(t * 11 + f.userData.ph) * 0.22;
    f.scale.set(2 - k > 0 ? 1 / Math.sqrt(k) : 1, k, 1);
    f.rotation.z = Math.sin(t * 7 + f.userData.ph) * 0.12;
  }
  for (const cl of anim.clouds) cl.position.x = cl.userData.x + Math.sin(t * 0.07 + cl.userData.ph) * 0.55;
  for (const s of anim.streams) s.scale.x = s.scale.z = 1 + Math.sin(t * 9 + s.position.x) * 0.18;
  for (const d of anim.drips) {
    const k = (t * 0.9) % 1;
    d.position.y = 1.05 - k * 0.85;
    d.scale.set(0.8, 1.1 + k * 0.9, 0.8);
    d.material.opacity = 0.85;
  }
  for (const g of anim.goats) {
    g.userData.headG.rotation.z = Math.sin(t * 1.8 + g.userData.ph) * 0.16 - 0.05;
    g.userData.tail.rotation.x = Math.sin(t * 6 + g.userData.ph) * 0.5;
    g.position.y = Math.abs(Math.sin(t * 2.2 + g.userData.ph)) * 0.02;
  }
  trophyTop.rotation.y = t * 0.8;
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.1, shots, captions: CAPTIONS, world});
