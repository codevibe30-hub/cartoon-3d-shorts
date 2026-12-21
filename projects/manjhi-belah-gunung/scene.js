// Manjhi Belah Gunung — cerita panjang gaya cerita panjang, kit Sen Yapardin (tangan-kaki garis kit).
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#a8dcf2', fog: '#cfeaf5', fogDensity: 0.0022, exposure: 1.16, focus: 4, blur: 0,
                    bloom: [0.1, 0.35, 0.92], lineWidth: 1.45, seed: 73});
const {THREE, scene, camera, tex, line, paint, add, box, mix, smooth} = L;
const paintOf = c => paint({color: c, roughness: 0.35});
const M = {
  trunk: paint({color: '#6e4a26', roughness: 0.55}), trunkD: paint({color: '#54371c', roughness: 0.6}),
  leaf: paint({color: '#2e8b4a', roughness: 0.45}), leafL: paint({color: '#57b84a', roughness: 0.45}),
  leafD: paint({color: '#1e6b3a', roughness: 0.5}),
  rock: paint({color: '#9a8a76', roughness: 0.75}), rockD: paint({color: '#776855', roughness: 0.8}),
  rockL: paint({color: '#b8a88e', roughness: 0.7}),
  wood: paint({color: '#a8743c', roughness: 0.5}), woodD: paint({color: '#7a4f26', roughness: 0.55}),
  cream: paint({color: '#fdf3e0', roughness: 0.4}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  roof: paint({color: '#a85a34', roughness: 0.55}), roofB: paint({color: '#7a5a3a', roughness: 0.6}),
  water: new THREE.MeshStandardMaterial({color: '#2fa8d8', roughness: 0.08, transparent: true, opacity: 0.82}),
  gold: paint({color: '#e8a83c', metalness: 0.4, roughness: 0.25}),
  steel: paint({color: '#8a94a2', metalness: 0.55, roughness: 0.3}),
  red: paintOf('#d8362d'), blue: paintOf('#2b6fd6'), yellow: paintOf('#f2c531'),
  orange: paintOf('#f2722d'), dark: paint({color: '#2a2438', roughness: 0.4}),
};
scene.add(new THREE.HemisphereLight('#fff6e6', '#8a7a5a', 1.15));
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
const anim = {canopies: [], clouds: [], hammers: [], carts: [], flags: []};

const groundTex = (base, speck, crack) => tex(1024, 1024, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = speck[i % speck.length]; g.globalAlpha = 0.5;
    g.beginPath(); g.ellipse((i * 173) % w, (i * 269) % h, 8 + (i % 5) * 7, 4 + (i % 3) * 4, i, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  if (crack) { g.strokeStyle = 'rgba(90,60,30,0.7)'; g.lineWidth = 5;
    for (let i = 0; i < 22; i++) { let x = (i * 211) % w, y = (i * 331) % h; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 5; s++) { x += ((i * 37 + s * 53) % 90) - 45; y += 34; g.lineTo(x, y); } g.stroke(); } }
}, [4, 4]);
const dryTex = groundTex('#cfa968', ['#b98f4a', '#e3c07e', '#a87f3e'], true);
const grassTex = groundTex('#4da35d', ['#2e8b4a', '#6ac47c', '#1e7d46'], false);
const dirtTex = groundTex('#b08954', ['#96703e', '#c9a468', '#7d5c30'], false);
const fieldTex = tex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#c9b458'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { g.strokeStyle = i % 3 ? '#a89434' : '#e8d878'; g.lineWidth = 5;
    const x = (i * 149) % w, y = (i * 233) % h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 32); g.stroke(); }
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
function ground(cx, texture) {
  add(new THREE.PlaneGeometry(13, 11), paint({map: texture, roughness: 0.85}), [cx, 0, 0.4], [-Math.PI / 2, 0, 0], false);
}
function ridge(cx, gap = 0) {
  // punggung gunung batu besar di latar; gap>0 = celah jalan tembus di tengah
  const mats = [M.rock, M.rockD, M.rockL];
  for (let i = 0; i < 14; i++) {
    const dx = -4.6 + i * 0.72;
    if (gap && Math.abs(dx) < gap) continue;
    const h = 2.6 + Math.sin(i * 1.7) * 0.9 + (i % 3) * 0.35;
    const r = sph(1.05, mats[i % 3], [cx + dx, h - 1.15, -3.3], [0.85, h / 1.4, 0.75]);
    r.rotation.y = i * 0.7;
    const r2 = sph(0.7, mats[(i + 1) % 3], [cx + dx + 0.3, h - 0.35, -3.0], [0.8, 1.1, 0.7]);
    r2.rotation.y = i * 1.1;
  }
}
function cliffWall(x, z, s = 1) {
  // dinding batu yang dipukul hero
  const mats = [M.rock, M.rockD, M.rockL, M.rockD];
  for (let i = 0; i < 9; i++) {
    const r = sph(0.62 * s, mats[i % 4], [x + Math.sin(i * 2.1) * 0.55 * s, (0.45 + (i % 3) * 0.62) * s, z - (i % 2) * 0.25],
      [1.25, 0.95, 0.8]);
    r.rotation.y = i * 0.9;
  }
  // takik hasil pukulan
  sph(0.34 * s, M.rockL, [x - 0.55 * s, 1.05 * s, z + 0.42], [1, 1.25, 0.5]);
}
function rubble(x, z, n = 7, s = 1) {
  for (let i = 0; i < n; i++) {
    const r = sph((0.13 + (i % 3) * 0.08) * s, i % 2 ? M.rock : M.rockD,
      [x + Math.sin(i * 2.6) * 0.85 * s, 0.09 * s, z + Math.cos(i * 2.0) * 0.4 * s], [1.2, 0.65, 0.9]);
    r.rotation.y = i * 1.3;
  }
}
function tree(x, z, s = 1, bare = false) {
  cyl(0.09 * s, 0.16 * s, 1.5 * s, M.trunk, [x, 0.75 * s, z]);
  if (bare) {
    for (const a of [-0.7, -0.3, 0.25, 0.65]) cyl(0.025 * s, 0.05 * s, 0.95 * s, M.trunkD,
      [x + Math.sin(a) * 0.42 * s, (1.5 + Math.cos(a) * 0.42) * s, z], [0, 0, -a]);
    return;
  }
  const can = new THREE.Group(); can.position.set(x, 1.95 * s, z); scene.add(can);
  const mats = [M.leaf, M.leafL, M.leafD];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, r = (0.28 + (i % 4) * 0.2) * s;
    const leaf = sph(0.4 * s, mats[i % 3], [0, 0, 0], [1, 0.85, 0.9]);
    leaf.position.set(Math.cos(a) * r, Math.sin(i * 2.7) * 0.34 * s, Math.sin(a) * r * 0.7);
    can.add(leaf);
  }
  can.userData.ph = x * 1.3; anim.canopies.push(can);
}
function house(x, z, s = 1, wall = '#f0dcbc', roofM = M.roof) {
  box(1.9 * s, 1.35 * s, 1.3 * s, paint({color: wall, roughness: 0.65}), [x, 0.68 * s, z], 0.03);
  const roof = cone(1.75 * s, 0.95 * s, roofM, [x, 1.85 * s, z], 4);
  roof.rotation.y = Math.PI / 4; roof.scale.z = 0.78;
  box(0.44 * s, 0.85 * s, 0.07 * s, M.woodD, [x - 0.35 * s, 0.43 * s, z + 0.67 * s], 0.02);
  box(0.5 * s, 0.5 * s, 0.07 * s, paint({color: '#bfe6f2', roughness: 0.15}), [x + 0.45 * s, 0.85 * s, z + 0.67 * s], 0.02);
}
function sign(x, y, z, word, sub, bg = '#8a5a24', s = 1) {
  const t = tex(1024, 420, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.ellipse(w * 0.28, h * 0.2, w * 0.42, h * 0.24, -0.3, 0, 7); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    g.font = `900 ${word.length > 11 ? 100 : 140}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
    g.fillText(word, w / 2, sub ? h * 0.36 : h * 0.5);
    if (sub) { g.font = '900 74px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = '#ffd23c'; g.fillText(sub, w / 2, h * 0.74); }
    line(g, 12, 12, w - 12, 12, 9); line(g, w - 12, 12, w - 12, h - 12, 9); line(g, w - 12, h - 12, 12, h - 12, 9); line(g, 12, h - 12, 12, 12, 9);
  });
  cyl(0.06 * s, 0.07 * s, y, M.woodD, [x - 0.85 * s, y / 2, z - 0.06]);
  cyl(0.06 * s, 0.07 * s, y, M.woodD, [x + 0.85 * s, y / 2, z - 0.06]);
  return box(2.3 * s, 0.95 * s, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22}), [x, y, z], 0.04);
}
function hammer(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const handle = cyl(0.035 * s, 0.045 * s, 0.72 * s, M.wood, [0, 0, 0]); handle.position.set(0, 0.3 * s, 0); g.add(handle);
  const head = box(0.34 * s, 0.17 * s, 0.17 * s, M.steel, [0, 0, 0], 0.03); head.position.set(0.05 * s, 0.68 * s, 0); g.add(head);
  const chisel = cyl(0.02 * s, 0.045 * s, 0.4 * s, M.steel, [0, 0, 0]);
  chisel.position.set(0.42 * s, -0.15 * s, 0.08); chisel.rotation.z = 1.1; g.add(chisel);
  g.userData.ph = x; anim.hammers.push(g);
  return g;
}
function basket(x, z, s = 1) {
  cyl(0.3 * s, 0.22 * s, 0.34 * s, paint({color: '#c9a468', roughness: 0.8}), [x, 0.17 * s, z], [0, 0, 0], 20);
  rubble(x, z, 4, 0.55 * s);
}
function pot(x, z, mat = M.orange, s = 1) {
  sph(0.2 * s, mat, [x, 0.2 * s, z], [1, 0.95, 1]);
  cyl(0.09 * s, 0.12 * s, 0.14 * s, mat, [x, 0.42 * s, z]);
}
function cart(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const bed = box(1.5 * s, 0.12 * s, 0.85 * s, M.wood, [0, 0, 0], 0.03); bed.position.set(0, 0.62 * s, 0); g.add(bed);
  for (const sz of [-1, 1]) {
    const rail = box(1.5 * s, 0.3 * s, 0.07 * s, M.woodD, [0, 0, 0], 0.02); rail.position.set(0, 0.85 * s, sz * 0.42 * s); g.add(rail);
    const wheel = cyl(0.42 * s, 0.42 * s, 0.09 * s, M.woodD, [0, 0, 0], [Math.PI / 2, 0, 0], 24);
    wheel.position.set(-0.15 * s, 0.42 * s, sz * 0.48 * s); g.add(wheel);
    const hub = cyl(0.11 * s, 0.11 * s, 0.12 * s, M.steel, [0, 0, 0], [Math.PI / 2, 0, 0], 16);
    hub.position.set(-0.15 * s, 0.42 * s, sz * 0.48 * s); g.add(hub);
  }
  for (const sz of [-1, 1]) {
    const shaft = cyl(0.035 * s, 0.04 * s, 1.15 * s, M.wood, [0, 0, 0]);
    shaft.position.set(1.15 * s, 0.5 * s, sz * 0.3 * s); shaft.rotation.z = Math.PI / 2.25; g.add(shaft);
  }
  const load = sph(0.42 * s, paint({color: '#e8dcc4', roughness: 0.8}), [0, 0, 0], [1.5, 0.7, 0.85]);
  load.position.set(-0.1 * s, 0.85 * s, 0); g.add(load);
  g.userData = {x, ph: x}; anim.carts.push(g);
  return g;
}
function pathStones(x0, z0, dx, dz, n = 8) {
  for (let i = 0; i < n; i++) {
    const st = cyl(0.4, 0.46, 0.09, paint({color: '#e8dcc4', roughness: 0.8}),
      [x0 + dx * i, 0.045 + i * 0.03, z0 + dz * i], [0, 0, 0], 22);
    st.scale.z = 0.75;
  }
}
function tufts(cx, n = 20, color = '#8fae4e') {
  for (let i = 0; i < n; i++) {
    const x = cx - 3.6 + ((i * 0.83) % 7.2), z = -2.3 + ((i * 37) % 10) / 10 * 4.0;
    cone(0.14, 0.42, paint({color, roughness: 0.8}), [x, 0.2, z], 8);
  }
}

// AREA A x=0 hook: pukul dinding batu, tetangga tertawa
sky(0, '#3f9fd8', '#9fd4ee', '#ffdf9e', 0.82); ground(0, dryTex); ridge(0);
cliffWall(1.15, -1.15, 1.15); rubble(0.35, -0.35, 8); basket(-0.15, 0.35, 0.9);
tree(-3.2, -2.2, 0.95, true); tufts(0, 14, '#b8a04e');
hammer(0.28, 0.95, -0.55, 1);
L.dust(45, [-3.5, 0.3, -2.5], [3.5, 2.6, 1.5], '#ffe2a8', 0.022, 0.4);

// AREA B x=12 desa Gehlaur
sky(12); ground(12, dirtTex); ridge(12);
house(9.7, -2.6, 1.0, '#f0dcbc'); house(14.5, -2.7, 0.92, '#e8d0ae', M.roofB); house(12.1, -3.35, 0.78, '#f5e8cc');
sign(12.0, 2.55, -3.0, 'GEHLAUR', 'BIHAR', '#8a5a24', 0.85);
tree(10.4, -1.6, 0.85); tree(14.0, -1.5, 0.75, true);
pot(11.0, 0.25); pot(13.4, 0.3, M.blue, 0.9); basket(13.9, -0.4, 0.9); tufts(12, 14);

// AREA C x=24 jalur sempit gunung
sky(24, '#45a8e0', '#a5d8f0', '#ffe2a0', 0.8); ground(24, dryTex); ridge(24);
cliffWall(26.3, -1.5, 1.25); cliffWall(21.9, -1.7, 1.05);
pathStones(22.6, 0.9, 0.42, -0.3, 8);
rubble(25.3, -0.3, 7); pot(23.6, 0.15, M.orange, 0.95); basket(24.9, 0.45, 0.85);
tree(22.3, -2.6, 0.8, true); tufts(24, 12, '#b8a04e');
L.dust(40, [21, 0.4, -2.5], [27, 2.8, 1.2], '#ffe2a8', 0.022, 0.38);

// AREA D x=36 jalan memutar + kota Wazirganj
sky(36); ground(36, dirtTex); ridge(36);
house(38.6, -2.6, 1.0, '#fdf3e0', M.blue); house(34.2, -2.8, 0.85, '#f0dcbc');
sign(37.2, 2.6, -3.05, 'WAZIRGANJ', 'RUMAH SAKIT', '#1d52a8', 0.85);
pathStones(33.4, 1.0, 0.55, -0.32, 9);
cart(35.2, -0.15, 0.95);
tree(39.3, -1.6, 0.85); tree(33.6, -1.8, 0.75, true); tufts(36, 14);

// AREA E x=48 mulai membelah 1960
sky(48, '#3f9fd8', '#9fd4ee', '#ffdf9e', 0.85); ground(48, dryTex); ridge(48);
cliffWall(49.2, -1.2, 1.2); rubble(48.3, -0.3, 9); basket(47.5, 0.4, 1);
hammer(48.25, 0.95, -0.6, 1.05);
tree(45.8, -2.3, 0.9, true); tree(51.0, -2.2, 0.8); tufts(48, 13, '#b8a04e');
sign(46.6, 2.45, -2.95, '1960', 'MULAI MEMBELAH', '#776855', 0.8);
L.dust(50, [45, 0.3, -2.5], [51, 2.8, 1.5], '#ffe2a8', 0.024, 0.42);
const rainE = L.rain({count: 650, from: [44.5, 0, -3], to: [51.5, 5, 2.5], speed: 8.5, opacity: 0.5});
rainE.visible = false;

// AREA F x=60 montase tahun-tahun, takik makin dalam
sky(60); ground(60, dirtTex); ridge(60, 0.55);
cliffWall(61.5, -1.25, 1.15); cliffWall(58.7, -1.45, 1.0);
rubble(59.9, -0.25, 10); rubble(61.0, 0.55, 6, 0.85); basket(59.2, 0.45, 0.95); basket(60.8, -0.55, 0.85);
hammer(60.25, 0.95, -0.6, 1);
pathStones(58.2, 1.05, 0.5, -0.3, 7);
tree(57.5, -2.4, 0.85, true); tree(62.8, -2.3, 0.9); tufts(60, 14, '#b8a04e');
const rainF = L.rain({count: 650, from: [56.5, 0, -3], to: [63.5, 5, 2.5], speed: 8.5, opacity: 0.5});
rainF.visible = false;

// AREA G x=72 ladang + warga lewat jalan tembus awal
sky(72); add(new THREE.PlaneGeometry(13, 11), paint({map: fieldTex, roughness: 0.8}), [72, 0, 0.4], [-Math.PI / 2, 0, 0], false);
ridge(72, 0.95);
house(69.8, -2.7, 0.9, '#f0dcbc'); house(74.6, -2.8, 0.85, '#e8d0ae', M.roofB);
pathStones(69.9, 1.0, 0.55, -0.34, 9);
cart(73.6, -0.35, 0.9);
tree(70.6, -1.7, 0.9); tree(74.9, -1.6, 0.8); tufts(72, 18, '#a89434');
sign(72.0, 2.6, -3.05, '110 METER', 'JALAN TEMBUS', '#1e6b3a', 0.85);

// AREA H x=84 jalan Manjhi payoff
sky(84, '#4db2e8', '#b5e2f2', '#ffeec2', 0.78); ground(84, grassTex); ridge(84, 1.25);
// jalan tanah menembus celah
box(2.1, 0.07, 7.5, paint({color: '#d9c49a', roughness: 0.85}), [84, 0.035, -0.6], 0.02);
house(81.7, -2.6, 0.95, '#f0dcbc'); house(86.5, -2.7, 0.9, '#e8d0ae', M.roofB);
sign(84.0, 2.75, -3.1, 'JALAN MANJHI', '55 KM > 15 KM', '#1e6b3a', 0.88);
tree(81.2, -1.6, 0.95); tree(87.0, -1.7, 0.9); tufts(84, 22, '#2e8b4a');
cart(85.3, 0.15, 0.9); basket(82.8, 0.4, 0.9); pot(83.4, -0.35, M.orange, 0.9);
// bendera kecil perayaan
for (const dx of [-1.35, 1.35]) {
  cyl(0.035, 0.04, 2.0, M.woodD, [84 + dx, 1.0, -1.7]);
  const fl = box(0.62, 0.4, 0.04, dx < 0 ? M.orange : M.leafL, [84 + dx + (dx < 0 ? 0.32 : -0.32), 1.78, -1.7], 0.01);
  fl.userData.ph = dx; anim.flags.push(fl);
}

// karakter kit: Manjhi kurta krem, Falguni sari oranye, tetangga beda total dari episode sebelumnya
const manjhiYoung = {seed: 61, hair: '#17131f', top: '#f2ead8', topShade: '#d9cbb2', apron: null,
  hat: false, face: 'happy', holding: 'none', buttons: true, pants: '#7a5a3a', shoes: '#5a4028'};
const manjhiOld = {...manjhiYoung, seed: 62, hair: '#e8e4da'};
const falguni = {seed: 63, hair: '#17131f', top: '#f2722d', topShade: '#c4541a', apron: '#d8362d', apronShade: '#a82820',
  hat: false, face: 'happy', holding: 'none', buttons: false, pants: '#8a2e1a', shoes: '#f2f2f2', longHair: true, flour: false};
const neighA = {seed: 64, hair: '#241a12', top: '#2b6fd6', topShade: '#1d52a8', apron: null, hat: false,
  face: 'smirk', holding: 'none', buttons: false, zip: true, pants: '#2a2438', shoes: '#f2f2f2'};
const neighB = {seed: 65, hair: '#3a2a1a', top: '#0e7c86', topShade: '#0a5c64', apron: null, hat: true,
  face: 'smirk', holding: 'none', buttons: false, pants: '#4a3a28', shoes: '#f2f2f2'};
const womanB = {seed: 66, hair: '#17131f', top: '#c94f8e', topShade: '#a03c70', apron: '#f5e3c2', apronShade: '#d9c49a',
  hat: false, face: 'happy', holding: 'none', buttons: false, pants: '#5a2e4a', shoes: '#f2f2f2', longHair: true, flour: false};
const kidA = {seed: 67, hair: '#17131f', top: '#35b463', topShade: '#27854a', apron: null, hat: false,
  face: 'happy', holding: 'none', buttons: false, zip: true, pants: '#2b6fd6', shoes: '#d8362d'};
const kidB = {seed: 68, hair: '#241a12', top: '#ffd23c', topShade: '#d9ae1e', apron: null, hat: false,
  face: 'happy', holding: 'none', buttons: false, pants: '#c94f38', shoes: '#2b6fd6', longHair: true};
const doctor = {seed: 69, hair: '#2a2438', top: '#f7f9fc', topShade: '#cfd8e6', apron: null, hat: false,
  face: 'happy', holding: 'none', buttons: false, coat: true, pants: '#2a3a5a', shoes: '#2a2438'};

const P = {};
P.mA = L.person(manjhiYoung, [-0.55, 0, -0.45], 1.72, 0.16);
P.nA1 = L.person(neighA, [-1.85, 0, -0.6], 1.78, 0.16);
P.nA2 = L.person(neighB, [-2.5, 0, -0.25], 1.7, 0.16);
P.mB = L.person(manjhiYoung, [11.0, 0, -0.4], 1.72, 0.16);
P.fB = L.person(falguni, [12.9, 0, -0.35], 1.62, 0.16);
P.nB = L.person(neighA, [10.2, 0, -0.85], 1.78, 0.16);
P.mC = L.person(manjhiYoung, [25.2, 0, -0.5], 1.72, 0.16);
P.fC = L.person(falguni, [23.9, 0, -0.15], 1.62, 0.16);
P.mD = L.person(manjhiYoung, [34.9, 0, 0.15], 1.72, 0.16);
P.docD = L.person(doctor, [38.0, 0, -0.7], 1.74, 0.16);
P.wD = L.person(womanB, [36.6, 0, -0.45], 1.62, 0.16);
P.mE = L.person(manjhiYoung, [47.45, 0, -0.45], 1.72, 0.16);
P.nE = L.person(neighB, [46.1, 0, -0.7], 1.7, 0.16);
P.mF = L.person(manjhiYoung, [59.45, 0, -0.45], 1.72, 0.16);
P.mFold = L.person(manjhiOld, [63.9, 0, -0.4], 1.7, 0.16);
P.nF = L.person(neighA, [58.1, 0, -0.75], 1.78, 0.16);
P.mG = L.person(manjhiOld, [71.2, 0, -0.4], 1.7, 0.16);
P.kG1 = L.person(kidA, [72.5, 0, 0.1], 1.12, 0.16);
P.kG2 = L.person(kidB, [73.15, 0, 0.35], 1.08, 0.16);
P.wG = L.person(womanB, [70.4, 0, -0.6], 1.62, 0.16);
P.mH = L.person(manjhiOld, [83.15, 0, -0.4], 1.7, 0.16);
P.nH = L.person(neighA, [84.85, 0, -0.55], 1.78, 0.16);
P.wH = L.person(womanB, [85.6, 0, -0.2], 1.62, 0.16);
P.kH1 = L.person(kidA, [83.9, 0, 0.4], 1.12, 0.16);
P.kH2 = L.person(kidB, [84.65, 0, 0.55], 1.08, 0.16);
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
const hammerPose = (x, z) => t => ({face: 'tired', lean: 7 + Math.sin(t * 5.2) * 3.5,
  reach: [x, 1.15 + Math.abs(Math.sin(t * 5.2)) * 0.35, z], reachL: [x + 0.35, 0.85, z + 0.1]});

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

// L1 hook pukul gunung diejek
S(1, 0, 0.55, [-1.9, 1.65, 3.9], [-1.15, 1.55, 3.35], [-0.4, 1.1, -0.7], [-0.1, 1.05, -0.65], Z(1.04, 0.1),
  t => { pose(P.mA, t, hammerPose(0.3, -0.6)(t)); pose(P.nA1, t, {...laugh(t), phase: 2}); pose(P.nA2, t, {...laugh(t + 0.3), phase: 4}); });
S(1, 0.55, 1, [0.9, 1.5, 3.2], [0.45, 1.42, 2.75], [0.15, 1.05, -0.7], [0.05, 1.0, -0.65], Z(1.1, 0.12, [[lineAt(1).start + 2.6, 0.3, 0.4]]),
  t => { pose(P.mA, t, hammerPose(0.35, -0.65)(t)); pose(P.nA1, t, {...laugh(t), phase: 2}); });
// L2 perkenalan Gehlaur
S(2, 0, 0.55, [10.0, 1.9, 4.7], [10.7, 1.75, 4.2], [11.7, 1.2, -0.9], [11.6, 1.15, -0.85], Z(0.98, 0.1),
  t => { P.mB.position.x = mix([10.3], [11.0], smooth(Math.min(1, (t - lineAt(2).start) / 2)))[0];
         pose(P.mB, t, {face: 'happy', walk: t * 8}); pose(P.fB, t, {face: 'happy', phase: 2}); });
S(2, 0.55, 1, [12.0, 1.6, 3.3], [11.45, 1.5, 2.85], [11.4, 1.15, -0.6], [11.25, 1.15, -0.55], Z(1.1, 0.1),
  t => { pose(P.mB, t, {face: 'happy', wave: waveAt(t)}); pose(P.fB, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.6}); });
// L3 gunung memisah desa-kota
S(3, 0, 0.55, [-2.7, 2.5, 5.4], [-1.6, 2.2, 4.8], [0.3, 1.4, -1.6], [0.3, 1.35, -1.5], Z(0.92, 0.08),
  t => { pose(P.mA, t, {face: 'tired', reach: [1.0, 1.9, -1.2]}); pose(P.nA1, t, {face: 'tired', phase: 2}); });
S(3, 0.55, 1, [36.9, 1.85, 4.6], [36.3, 1.75, 4.1], [36.8, 1.3, -1.4], [36.9, 1.25, -1.35], Z(0.98, 0.1),
  t => { pose(P.docD, t, {face: 'happy', wave: waveAt(t) * 0.6}); pose(P.wD, t, {face: 'happy', phase: 2}); });
// L4 memutar jauh dokter sekolah pasar
S(4, 0, 0.55, [33.7, 1.75, 4.3], [34.4, 1.65, 3.8], [35.5, 1.1, -0.6], [35.7, 1.05, -0.55], Z(0.98, 0.08),
  t => { P.mD.position.x = mix([33.9], [35.0], smooth(Math.min(1, (t - lineAt(4).start) / 2.3)))[0];
         pose(P.mD, t, {face: 'tired', walk: t * 8, lean: 4}); pose(P.wD, t, {face: 'tired', phase: 2, walk: t * 6}); });
S(4, 0.55, 1, [37.6, 1.6, 3.4], [37.1, 1.52, 3.0], [37.2, 1.1, -0.7], [37.15, 1.1, -0.65], Z(1.06, 0.1),
  t => { pose(P.docD, t, {face: 'happy', reach: [37.2, 2.2, -2.6]}); pose(P.wD, t, {face: 'tired', phase: 2}); });
// L5 Falguni jalur sempit
S(5, 0, 0.55, [22.4, 1.75, 4.1], [23.1, 1.62, 3.6], [24.1, 1.1, -0.5], [24.25, 1.05, -0.45], Z(1.0, 0.1),
  t => { P.fC.position.x = mix([23.0], [24.0], smooth(Math.min(1, (t - lineAt(5).start) / 2.3)))[0];
         pose(P.fC, t, {face: 'happy', walk: t * 8}); pose(P.mC, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.6}); });
S(5, 0.55, 1, [25.7, 1.55, 3.3], [25.25, 1.48, 2.9], [24.8, 1.05, -0.5], [24.7, 1.05, -0.45], Z(1.08, 0.1),
  t => { pose(P.fC, t, {face: 'happy', lean: 4, reach: [24.9, 0.5, 0.45]}); pose(P.mC, t, {face: 'happy', phase: 2}); });
// L6 bawa air makanan
S(6, 0, 0.55, [23.2, 1.6, 3.4], [23.75, 1.52, 3.0], [24.3, 1.05, -0.4], [24.4, 1.05, -0.35], Z(1.06, 0.1),
  t => { pose(P.fC, t, {face: 'happy', reach: [23.6, 0.45, 0.15], reachL: [24.9, 0.5, 0.45]}); pose(P.mC, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.7}); });
S(6, 0.55, 1, [11.9, 1.6, 3.4], [11.45, 1.52, 3.0], [11.9, 1.1, -0.5], [11.8, 1.1, -0.45], Z(1.08, 0.1),
  t => { pose(P.fB, t, {face: 'happy', reach: [12.4, 0.9, -0.2]}); pose(P.mB, t, {face: 'happy', phase: 2, reach: [12.35, 0.95, -0.25]}); });
// L7 1959 Falguni jatuh terluka (tanpa grafis: duduk, Manjhi berlari datang)
S(7, 0, 0.55, [25.9, 1.7, 4.0], [25.3, 1.6, 3.5], [24.6, 1.0, -0.5], [24.5, 0.95, -0.45], Z(1.02, 0.1, [[lineAt(7).start + 2.8, 0.3, 0.4]]),
  t => { pose(P.fC, t, {face: 'shock', lean: 9, bob: 55, tilt: 7});
         P.mC.position.x = mix([25.9], [24.95], smooth(Math.min(1, (t - lineAt(7).start) / 1.9)))[0];
         pose(P.mC, t, {face: 'shock', walk: t * 10, lean: 6}); });
S(7, 0.55, 1, [23.4, 1.45, 3.1], [23.9, 1.4, 2.7], [24.4, 0.9, -0.4], [24.45, 0.85, -0.35], Z(1.12, 0.12),
  t => { pose(P.mC, t, {face: 'shock', lean: 9, reach: [24.15, 0.55, -0.2]}); pose(P.fC, t, {face: 'tired', phase: 2, bob: 60, tilt: 8}); });
// L8 dokter seberang gunung memutar
S(8, 0, 0.55, [34.1, 1.8, 4.4], [34.8, 1.7, 3.9], [35.9, 1.15, -0.8], [36.1, 1.1, -0.75], Z(0.98, 0.08),
  t => { P.mD.position.x = mix([34.4], [35.6], smooth(Math.min(1, (t - lineAt(8).start) / 2.4)))[0];
         pose(P.mD, t, {face: 'shock', walk: t * 9.5, lean: 6}); pose(P.wD, t, {face: 'shock', phase: 2}); });
S(8, 0.55, 1, [37.8, 1.65, 3.5], [37.35, 1.58, 3.1], [37.4, 1.1, -0.8], [37.35, 1.1, -0.75], Z(1.06, 0.1),
  t => { pose(P.docD, t, {face: 'tired', ...shakeHead(t)}); pose(P.mD, t, {face: 'tired', phase: 2, tilt: 6}); });
// L9 kehilangan istri
S(9, 0, 0.55, [10.3, 1.65, 3.8], [11.0, 1.55, 3.3], [11.6, 1.1, -0.7], [11.7, 1.05, -0.65], Z(1.0, 0.1),
  t => { pose(P.mB, t, {face: 'tired', tilt: 9, bob: 30}); pose(P.nB, t, {face: 'tired', phase: 2, tilt: 5}); });
S(9, 0.55, 1, [12.3, 1.5, 3.1], [11.9, 1.45, 2.7], [11.5, 1.05, -0.55], [11.35, 1.05, -0.5], Z(1.12, 0.12),
  t => pose(P.mB, t, {face: 'tired', tilt: 10, lean: 4}));
// L10 sumpah
S(10, 0, 0.55, [-1.8, 1.65, 3.8], [-1.05, 1.55, 3.3], [-0.2, 1.1, -0.7], [0.0, 1.05, -0.65], Z(1.02, 0.1, [[lineAt(10).start + 2.4, 0.32, 0.4]]),
  t => pose(P.mA, t, {face: 'angry', lean: 4, reach: [0.9, 1.8, -1.1]}));
S(10, 0.55, 1, [0.85, 1.5, 3.1], [0.45, 1.43, 2.7], [0.1, 1.05, -0.6], [0.0, 1.05, -0.55], Z(1.12, 0.12),
  t => pose(P.mA, t, {face: 'tired', lean: 6, reach: [0.35, 0.9, -0.6]}));
// L11 1960 mulai membelah
S(11, 0, 0.55, [46.2, 1.8, 4.2], [46.9, 1.68, 3.7], [47.9, 1.15, -0.8], [48.0, 1.1, -0.75], Z(0.98, 0.1),
  t => { pose(P.mE, t, hammerPose(48.3, -0.65)(t)); pose(P.nE, t, {face: 'smirk', phase: 2, ...shakeHead(t)}); });
S(11, 0.55, 1, [49.3, 1.5, 3.2], [48.85, 1.43, 2.8], [48.4, 1.05, -0.7], [48.3, 1.0, -0.65], Z(1.1, 0.12),
  t => pose(P.mE, t, hammerPose(48.45, -0.7)(t)));
// L12 palu pahat tangan
S(12, 0, 0.55, [48.9, 1.35, 2.9], [48.5, 1.28, 2.5], [48.3, 0.9, -0.6], [48.25, 0.85, -0.55], Z(1.16, 0.14),
  t => pose(P.mE, t, hammerPose(48.35, -0.65)(t)));
S(12, 0.55, 1, [47.0, 1.6, 3.4], [47.45, 1.53, 3.0], [47.8, 1.1, -0.6], [47.85, 1.1, -0.55], Z(1.08, 0.1),
  t => { pose(P.mE, t, {face: 'happy', wave: waveAt(t) * 0.8}); pose(P.nE, t, {face: 'shock', phase: 2}); });
// L13 tetangga tertawa
S(13, 0, 0.55, [45.4, 1.7, 3.9], [46.1, 1.6, 3.4], [47.0, 1.1, -0.7], [47.15, 1.05, -0.65], Z(1.0, 0.1),
  t => { pose(P.nE, t, {...laugh(t), phase: 2}); pose(P.mE, t, hammerPose(48.3, -0.65)(t)); });
S(13, 0.55, 1, [-2.4, 1.65, 3.8], [-1.75, 1.56, 3.3], [-1.2, 1.1, -0.6], [-1.05, 1.1, -0.55], Z(1.06, 0.1),
  t => { pose(P.nA1, t, {...laugh(t), phase: 2}); pose(P.nA2, t, {...laugh(t + 0.3), phase: 4}); pose(P.mA, t, hammerPose(0.3, -0.6)(t)); });
// L14 serpihan jatuh
S(14, 0, 0.55, [49.5, 1.45, 3.2], [49.05, 1.38, 2.8], [48.6, 0.95, -0.7], [48.5, 0.9, -0.65], Z(1.12, 0.12),
  t => pose(P.mE, t, hammerPose(48.5, -0.7)(t)));
S(14, 0.55, 1, [47.6, 1.2, 3.0], [48.0, 1.12, 2.6], [48.3, 0.6, -0.4], [48.35, 0.55, -0.35], Z(1.16, 0.14),
  t => pose(P.mE, t, {face: 'tired', lean: 9, reach: [48.35, 0.35, -0.3]}));
// L15 panas hujan tetap pukul
S(15, 0, 0.55, [46.5, 1.75, 4.0], [47.2, 1.64, 3.5], [48.1, 1.15, -0.8], [48.2, 1.1, -0.75], Z(0.98, 0.1),
  t => pose(P.mE, t, hammerPose(48.35, -0.65)(t)));
S(15, 0.55, 1, [49.4, 1.6, 3.5], [48.95, 1.52, 3.1], [48.45, 1.1, -0.7], [48.35, 1.05, -0.65], Z(1.06, 0.1),
  t => { rainE.visible = true; pose(P.mE, t, hammerPose(48.45, -0.7)(t)); });
// L16 angkut batu buang
S(16, 0, 0.55, [58.3, 1.65, 3.8], [59.0, 1.55, 3.3], [59.7, 1.05, -0.6], [59.85, 1.0, -0.55], Z(1.0, 0.1),
  t => { rainE.visible = false; P.mF.position.x = mix([58.9], [59.9], smooth(Math.min(1, (t - lineAt(16).start) / 2.2)))[0];
         pose(P.mF, t, {face: 'tired', walk: t * 8, lean: 8, reach: [60.35, 0.7, -0.3]}); });
S(16, 0.55, 1, [61.2, 1.45, 3.2], [60.75, 1.38, 2.8], [60.4, 0.9, -0.5], [60.3, 0.85, -0.45], Z(1.1, 0.12),
  t => pose(P.mF, t, {face: 'tired', lean: 10, reach: [60.85, 0.4, -0.55], reachL: [60.4, 0.35, -0.3]}));
// L17 takik makin dalam lebar
S(17, 0, 0.55, [58.0, 2.3, 5.2], [58.9, 2.05, 4.7], [60.2, 1.25, -1.2], [60.3, 1.2, -1.15], Z(0.93, 0.08),
  t => pose(P.mF, t, hammerPose(60.3, -0.65)(t)));
S(17, 0.55, 1, [61.6, 1.55, 3.4], [61.15, 1.48, 3.0], [60.6, 1.05, -0.7], [60.5, 1.0, -0.65], Z(1.08, 0.1),
  t => pose(P.mF, t, hammerPose(60.45, -0.7)(t)));
// L18 ejek gila tidak membalas
S(18, 0, 0.55, [57.2, 1.65, 3.8], [57.85, 1.56, 3.3], [58.7, 1.1, -0.7], [58.85, 1.05, -0.65], Z(1.02, 0.1),
  t => { pose(P.nF, t, {...laugh(t), phase: 2}); pose(P.mF, t, hammerPose(60.3, -0.65)(t)); });
S(18, 0.55, 1, [60.1, 1.5, 3.1], [59.7, 1.44, 2.7], [59.7, 1.05, -0.55], [59.65, 1.05, -0.5], Z(1.12, 0.12),
  t => pose(P.mF, t, {face: 'happy', tilt: -3, lean: 5, reach: [60.3, 1.0, -0.65]}));
// L19 rambut putih palu berbunyi
S(19, 0, 0.55, [61.9, 1.6, 3.6], [61.4, 1.52, 3.15], [60.7, 1.1, -0.6], [60.55, 1.05, -0.55], Z(1.04, 0.1),
  t => { P.mFold.position.x = 59.9; P.mF.position.x = 57.0; pose(P.mFold, t, hammerPose(60.45, -0.65)(t)); });
S(19, 0.55, 1, [59.3, 1.5, 3.1], [59.7, 1.44, 2.7], [60.0, 1.05, -0.55], [60.05, 1.05, -0.5], Z(1.12, 0.12, [[lineAt(19).start + 2.6, 0.3, 0.4]]),
  t => pose(P.mFold, t, hammerPose(60.4, -0.65)(t)));
// L20 22 tahun sendirian
S(20, 0, 0.55, [58.2, 2.0, 4.8], [59.0, 1.85, 4.3], [60.2, 1.2, -1.0], [60.3, 1.15, -0.95], Z(0.95, 0.08),
  t => pose(P.mFold, t, hammerPose(60.4, -0.65)(t)));
S(20, 0.55, 1, [61.7, 1.5, 3.3], [61.25, 1.44, 2.9], [60.6, 1.05, -0.65], [60.5, 1.0, -0.6], Z(1.1, 0.12),
  t => { rainF.visible = true; pose(P.mFold, t, hammerPose(60.45, -0.7)(t)); });
// L21 1982 tembus
S(21, 0, 0.55, [70.1, 1.95, 4.7], [70.8, 1.8, 4.2], [71.9, 1.3, -1.2], [72.0, 1.25, -1.15], Z(0.96, 0.08, [[lineAt(21).start + 2.8, 0.34, 0.45]]),
  t => { rainF.visible = false; pose(P.mG, t, {face: 'shock', reach: [72.0, 1.9, -2.2]}); pose(P.wG, t, {face: 'shock', phase: 2}); });
S(21, 0.55, 1, [73.4, 1.65, 3.7], [72.9, 1.56, 3.25], [72.3, 1.1, -0.7], [72.2, 1.05, -0.65], Z(1.05, 0.1),
  t => { pose(P.mG, t, {face: 'happy', wave: waveAt(t)}); pose(P.kG1, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.3)});
         pose(P.kG2, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.6)}); });
// L22 110 meter lebar 9
S(22, 0, 0.55, [70.4, 1.8, 4.3], [71.1, 1.68, 3.8], [72.1, 1.35, -1.4], [72.15, 1.3, -1.35], Z(0.97, 0.08),
  t => { pose(P.mG, t, {face: 'happy', reach: [72.0, 2.4, -2.8]}); pose(P.wG, t, {face: 'happy', phase: 2}); });
S(22, 0.55, 1, [72.9, 1.4, 3.2], [72.5, 1.34, 2.8], [72.25, 0.95, -0.6], [72.2, 0.9, -0.55], Z(1.1, 0.12),
  t => { P.kG1.position.x = mix([71.6], [72.6], smooth(Math.min(1, (t - lineAt(22).start - 2.2) / 1.8)))[0];
         pose(P.kG1, t, {face: 'happy', walk: t * 9}); pose(P.mG, t, {face: 'happy', phase: 2}); });
// L23 55 ke 15 km
S(23, 0, 0.55, [82.4, 1.9, 4.6], [83.1, 1.76, 4.1], [84.2, 1.4, -1.5], [84.25, 1.35, -1.45], Z(0.96, 0.08),
  t => { pose(P.mH, t, {face: 'happy', reach: [84.0, 2.55, -2.9]}); pose(P.nH, t, {face: 'shock', phase: 2}); });
S(23, 0.55, 1, [85.6, 1.55, 3.5], [85.1, 1.48, 3.1], [84.6, 1.05, -0.7], [84.5, 1.0, -0.65], Z(1.07, 0.1),
  t => { pose(P.nH, t, {face: 'happy', walk: t * 7.5}); pose(P.wH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.7}); });
// L24 warga lewat jalan buatannya
S(24, 0, 0.55, [82.7, 1.75, 4.1], [83.35, 1.64, 3.6], [84.3, 1.1, -0.8], [84.4, 1.05, -0.75], Z(0.99, 0.1),
  t => { P.nH.position.x = mix([84.0], [85.0], smooth(Math.min(1, (t - lineAt(24).start) / 2.2)))[0];
         pose(P.nH, t, {face: 'happy', walk: t * 8}); pose(P.mH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.7}); });
S(24, 0.55, 1, [85.9, 1.5, 3.4], [85.45, 1.43, 3.0], [85.0, 1.05, -0.6], [84.9, 1.0, -0.55], Z(1.08, 0.1),
  t => { pose(P.wH, t, {face: 'happy', walk: t * 7}); pose(P.kH1, t, {face: 'happy', phase: 2, walk: t * 9}); });
// L25 anak sekolah dokter cepat
S(25, 0, 0.55, [71.0, 1.6, 3.7], [71.65, 1.5, 3.25], [72.4, 1.0, -0.5], [72.5, 0.95, -0.45], Z(1.02, 0.1),
  t => { pose(P.kG1, t, {face: 'happy', walk: t * 9.5}); pose(P.kG2, t, {face: 'happy', phase: 2, walk: t * 9.5 + 2});
         pose(P.mG, t, {face: 'happy', phase: 4}); });
S(25, 0.55, 1, [37.7, 1.6, 3.5], [37.25, 1.53, 3.1], [37.3, 1.1, -0.8], [37.25, 1.1, -0.75], Z(1.06, 0.1),
  t => { pose(P.docD, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(P.wD, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4) * 0.7}); });
// L26 Mountain Man
S(26, 0, 0.55, [82.9, 1.8, 4.2], [83.55, 1.68, 3.7], [84.3, 1.25, -0.9], [84.35, 1.2, -0.85], Z(0.98, 0.1, [[lineAt(26).start + 2.2, 0.3, 0.4]]),
  t => { pose(P.mH, t, {face: 'happy', wave: waveAt(t)}); pose(P.nH, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.3)});
         pose(P.wH, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.6)}); });
S(26, 0.55, 1, [85.4, 1.45, 3.2], [85.0, 1.4, 2.8], [84.5, 1.0, -0.6], [84.4, 0.95, -0.55], Z(1.1, 0.12),
  t => { pose(P.kH1, t, {face: 'happy', bob: Math.abs(Math.sin(t * 7)) * -22, wave: waveAt(t)});
         pose(P.kH2, t, {face: 'happy', phase: 2, bob: Math.abs(Math.cos(t * 7)) * -22, wave: waveAt(t + 0.4)}); });
// L27 wafat 2007 pemakaman negara (hormat: warga berdiri, bendera)
S(27, 0, 0.55, [82.6, 1.9, 4.7], [83.3, 1.76, 4.2], [84.3, 1.3, -1.1], [84.35, 1.25, -1.05], Z(0.95, 0.08),
  t => { pose(P.nH, t, {face: 'tired', tilt: 6}); pose(P.wH, t, {face: 'tired', phase: 2, tilt: 6});
         pose(P.kH1, t, {face: 'tired', phase: 4, tilt: 5}); });
S(27, 0.55, 1, [85.7, 1.6, 3.6], [85.2, 1.52, 3.2], [84.7, 1.15, -0.8], [84.6, 1.1, -0.75], Z(1.05, 0.1),
  t => { pose(P.nH, t, {face: 'tired', reach: [84.0, 2.4, -2.7]}); pose(P.wH, t, {face: 'tired', phase: 2}); });
// L28 jalan resmi sesudah tiada
S(28, 0, 0.55, [82.5, 2.2, 5.2], [83.2, 2.0, 4.7], [84.4, 1.2, -1.2], [84.45, 1.15, -1.15], Z(0.93, 0.08),
  t => { pose(P.nH, t, {face: 'happy', walk: t * 7.5}); pose(P.wH, t, {face: 'happy', phase: 2, walk: t * 7});
         pose(P.kH2, t, {face: 'happy', phase: 4, walk: t * 9}); });
S(28, 0.55, 1, [85.8, 1.55, 3.5], [85.3, 1.48, 3.1], [84.8, 1.05, -0.7], [84.7, 1.0, -0.65], Z(1.07, 0.1),
  t => { pose(P.nH, t, {face: 'happy', wave: waveAt(t) * 0.7}); pose(P.kH1, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.3)}); });
// L29 perangko 2016 (papan jalan + warga menunjuk)
S(29, 0, 0.55, [83.0, 1.85, 4.3], [83.6, 1.74, 3.85], [84.25, 1.45, -1.6], [84.25, 1.4, -1.55], Z(1.0, 0.1, [[lineAt(29).start + 2.6, 0.3, 0.4]]),
  t => { pose(P.nH, t, {face: 'happy', reach: [84.0, 2.55, -2.9]}); pose(P.wH, t, {face: 'happy', phase: 2, wave: waveAt(t) * 0.7}); });
S(29, 0.55, 1, [85.5, 1.5, 3.3], [85.05, 1.44, 2.9], [84.6, 1.05, -0.7], [84.5, 1.0, -0.65], Z(1.09, 0.12),
  t => { pose(P.kH1, t, {face: 'happy', wave: waveAt(t)}); pose(P.kH2, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.4)}); });
// L30 palu kecil kalahkan gunung
S(30, 0, 0.55, [-2.2, 1.9, 4.6], [-1.4, 1.75, 4.1], [-0.2, 1.25, -1.0], [0.0, 1.2, -0.95], Z(0.95, 0.08),
  t => pose(P.mA, t, hammerPose(0.3, -0.6)(t)));
S(30, 0.55, 1, [82.8, 2.0, 4.9], [83.5, 1.85, 4.4], [84.4, 1.25, -1.2], [84.45, 1.2, -1.15], Z(0.94, 0.08),
  t => { pose(P.nH, t, {face: 'happy', walk: t * 7.5}); pose(P.wH, t, {face: 'happy', phase: 2, walk: t * 7});
         pose(P.kH1, t, {face: 'happy', phase: 4, walk: t * 9}); });
// L31 payoff
S(31, 0, 0.55, [82.9, 1.7, 3.9], [83.5, 1.62, 3.45], [84.0, 1.2, -0.8], [84.05, 1.15, -0.75], Z(1.0, 0.1),
  t => { P.mH.position.x = 83.15; pose(P.mH, t, {face: 'happy', tilt: -3, wave: waveAt(t) * 0.7});
         pose(P.nH, t, {face: 'happy', phase: 2}); pose(P.wH, t, {face: 'happy', phase: 4}); });
S(31, 0.55, 1, [84.0, 1.75, 3.7], [84.1, 2.7, 6.2], [84.2, 1.35, -1.2], [84.3, 1.55, -1.5], Z(1.12, -0.34),
  t => { pose(P.mH, t, {face: 'happy', wave: waveAt(t)}); pose(P.kH1, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.3)});
         pose(P.kH2, t, {face: 'happy', phase: 4, wave: waveAt(t + 0.6)}); });

function world(t) {
  for (const c of anim.canopies) c.rotation.z = Math.sin(t * 0.9 + c.userData.ph) * 0.018;
  for (const cl of anim.clouds) cl.position.x = cl.userData.x + Math.sin(t * 0.07 + cl.userData.ph) * 0.55;
  for (const h of anim.hammers) h.rotation.z = -0.25 + Math.sin(t * 5.2 + h.userData.ph) * 0.55;
  for (const c of anim.carts) c.position.y = Math.abs(Math.sin(t * 3.1 + c.userData.ph)) * 0.015;
  for (const f of anim.flags) f.rotation.y = Math.sin(t * 4.2 + f.userData.ph) * 0.35;
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.1, shots, captions: CAPTIONS, world});
