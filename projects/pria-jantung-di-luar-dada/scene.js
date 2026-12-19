// Kesehatan: Pria yang Jantungnya Berdetak di Luar Dada (Christopher Wall)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#f2e9e4', fog: '#f2e9e4', fogDensity: 0.003, exposure: 1.16, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 907});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
const NAVY = '#2e3d5c', GOLD = '#e8a83c', CREAM = '#fdf3e0',
      RED = '#c93a3a', HEART = '#d63a4a', GREEN = '#3d7a44', PINK = '#e86a92', TEAL = '#0e7c86',
      SKY = '#4a90c9', ORANGE = '#e86a2e', SAGE = '#7a9a6b';
const M = {
  gold: paint({color: GOLD, metalness: 0.4, roughness: 0.25}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#9aa5b1', metalness: 0.7, roughness: 0.28}),
  dark: paint({color: '#2c2620', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  navy: paint({color: NAVY}), red: paint({color: RED, roughness: 0.22}),
  heart: paint({color: HEART, roughness: 0.18}),
  glass: new THREE.MeshStandardMaterial({color: '#d8eef2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.3}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});
scene.add(new THREE.HemisphereLight('#ffffff', '#e8dcd4', 1.25));
const sun = new THREE.DirectionalLight('#fff2d8', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#ffe8e0', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#e8ddd4' : '#d9c8bc', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
    g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.ellipse(i * t + t * 0.3, j * t + t * 0.25, t * 0.28, t * 0.1, -0.4, 0, 7); g.fill();
  }
  for (let i = 0; i <= n; i++) { line(g, i * t, 0, i * t, h, 3); line(g, 0, i * t, w, i * t, 3); }
}, [5, 5]);
function room(cx, wallMat) {
  add(new THREE.PlaneGeometry(11, 12), paint({map: floorTex, roughness: 0.25}), [cx, 0, 0.6], [-Math.PI / 2, 0, 0], false);
  box(11, 4.4, 0.24, wallMat, [cx, 2.2, -3.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx - 4.6, 2.2, -0.4], 0.02);
  box(0.24, 4.4, 9, wallMat, [cx + 4.6, 2.2, -0.4], 0.02);
  box(11, 0.22, 9.4, M.cream, [cx, 4.42, -0.4], 0.02);
  for (const dx of [-2.2, 0, 2.2]) { box(1.5, 0.09, 0.5, M.white, [cx + dx, 4.28, -0.6], 0.03); box(1.34, 0.05, 0.36, M.lampGlow, [cx + dx, 4.22, -0.6], 0.02); }
}
const wallTex = (base, stripe) => tex(1024, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); brush(g, w, h, '#ffffff', 50, 60, 0.25);
  g.fillStyle = stripe; g.fillRect(0, h * 0.8, w, 12); g.fillStyle = shade(base, -0.08); g.fillRect(0, h * 0.83, w, h * 0.17);
}, [3, 1]);
const signTex = (word, sub, bg, fg = '#ffffff') => tex(1024, 384, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.ellipse(w * 0.25, h * 0.2, w * 0.4, h * 0.22, -0.3, 0, 7); g.fill();
  g.fillStyle = GOLD; g.fillRect(0, h - 26, w, 26);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  g.font = `900 ${word.length > 14 ? 60 : word.length > 11 ? 74 : word.length > 9 ? 88 : 126}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 54px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 8); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
function signBoard(word, sub, bg, x, y, z, wdt = 2.3) {
  const t = signTex(word, sub, bg);
  box(wdt, 0.74, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}), [x, y, z], 0.04);
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.4, 0.4, 0.09, paintOf(RED), [0, 0, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(0.35, 0.35, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.07], 0.01, [0, 0, -a])); }
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  min.add(box(0.04, 0.28, 0.025, paintOf(RED), [0, 0.1, 0], 0.01));
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  sec.add(box(0.018, 0.31, 0.02, M.dark, [0, 0.09, 0], 0.008));
  g.add(sph(0.045, M.gold, [0, 0, 0.11]));
  return {min, sec};
}
function monitor(x, y, z, screen, w = 1.2) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(w, w * 0.82, 0.09, M.dark, [0, 0, 0], 0.04));
  const scr = add(new THREE.PlaneGeometry(w * 0.92, w * 0.74),
    new THREE.MeshBasicMaterial({map: screen, toneMapped: false}), [0, 0, 0.055], [0, 0, 0], false); g.add(scr);
  g.add(sph(0.028, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [w * 0.42, -w * 0.36, 0.06]));
  return {group: g, screen: scr};
}
const puffs = [];
function puff(x, y, z, color = '#ffd9d9', n = 8, rise = 0.9) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.025 + (i % 3) * 0.013,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.userData = {x, y, z, ph: i / n, rise};
    puffs.push(o);
  }
}
// ---------- prop episode ----------
const hearts = [];
function heartUnit(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(sph(0.34, M.heart, [-0.2, 0.16, 0], [1, 1.05, 0.85]));
  g.add(sph(0.34, M.heart, [0.2, 0.16, 0], [1, 1.05, 0.85]));
  const cone = add(new THREE.ConeGeometry(0.44, 0.78, 32), M.heart, [0, -0.28, 0], [Math.PI, 0, 0]);
  cone.scale.set(1, 1, 0.8); g.add(cone);
  g.add(cyl(0.11, 0.13, 0.42, paintOf('#a82e3a'), [0.08, 0.55, -0.05], [0, 0, -0.25]));
  g.add(cyl(0.085, 0.1, 0.36, paintOf('#8a2430'), [-0.22, 0.52, -0.05], [0, 0, 0.35]));
  const shine = sph(0.13, new THREE.MeshBasicMaterial({color: '#ffd9de', toneMapped: false, transparent: true, opacity: 0.75}), [-0.24, 0.28, 0.27], [1, 0.6, 0.3]);
  g.add(shine);
  hearts.push({group: g, s, ph: hearts.length * 0.7});
  return g;
}
function incubator(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(1.9, 0.55, 1.0, paintOf(TEAL), [0, 0.55, 0], 0.05));
  g.add(box(1.75, 0.16, 0.88, M.white, [0, 0.9, 0], 0.04));
  const dome = sph(0.82, M.glass, [0, 1.02, 0], [1.08, 0.62, 0.55]); g.add(dome);
  g.add(box(0.95, 0.14, 0.55, paintOf(PINK), [0, 0.99, 0], 0.05));
  const baby = sph(0.2, paintOf('#f2c49b'), [-0.32, 1.1, 0]); g.add(baby);
  g.add(sph(0.16, paintOf('#f2c49b'), [0.12, 1.08, 0.05], [1.5, 0.8, 0.9]));
  for (const sx of [-0.55, 0.55]) {
    const ring = add(new THREE.TorusGeometry(0.17, 0.035, 12, 28), M.chrome, [sx, 1.12, 0.44]); g.add(ring);
  }
  for (const [lx, lz] of [[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]]) {
    g.add(cyl(0.045, 0.045, 0.3, M.chrome, [lx, 0.15, lz]));
    g.add(sph(0.075, M.dark, [lx, 0.05, lz]));
  }
  g.add(box(0.6, 0.22, 0.05, M.dark, [0, 0.58, 0.52], 0.02));
  g.add(sph(0.04, new THREE.MeshBasicMaterial({color: '#51ff9a', toneMapped: false}), [-0.18, 0.58, 0.56]));
  g.add(sph(0.04, new THREE.MeshBasicMaterial({color: '#ffb84d', toneMapped: false}), [0.05, 0.58, 0.56]));
  return g;
}
function opTable(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(2.4, 0.18, 1.0, paintOf('#7fc8bc'), [0, 0.95, 0], 0.04));
  g.add(box(2.25, 0.12, 0.9, M.white, [0, 1.08, 0], 0.04));
  g.add(box(1.3, 0.14, 0.92, paintOf(TEAL), [0.4, 1.16, 0], 0.04));
  g.add(box(0.55, 0.16, 0.62, M.cream, [-0.85, 1.18, 0], 0.05));
  g.add(cyl(0.14, 0.2, 0.85, M.chrome, [0, 0.48, 0]));
  g.add(box(1.1, 0.12, 0.8, M.dark, [0, 0.06, 0], 0.02));
  g.add(cyl(0.03, 0.03, 1.9, M.chrome, [1.35, 0.95, -0.3]));
  const bag = box(0.34, 0.52, 0.1, paintOf('#cfe8f2'), [1.35, 1.78, -0.3], 0.05); g.add(bag);
  g.add(cyl(0.016, 0.016, 0.8, paintOf('#cfe8f2'), [1.15, 1.3, -0.2], [0, 0, 0.35]));
  return g;
}
function opLamp(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.05, 0.05, 1.1, M.chrome, [0, 0.75, 0]));
  g.add(cyl(0.42, 0.52, 0.2, M.white, [0, 0, 0], [0.35, 0, 0], 36));
  g.add(cyl(0.37, 0.37, 0.06, M.lampGlow, [0, -0.1, 0.08], [0.35, 0, 0], 36));
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    g.add(sph(0.075, M.lampGlow, [Math.cos(a) * 0.25, -0.12, 0.08 + Math.sin(a) * 0.25]));
  }
  return g;
}
function ventilator(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(0.95, 1.35, 0.75, paintOf('#d7e3ee'), [0, 0.85, 0], 0.06));
  const t = tex(512, 384, (gg, w, h) => {
    gg.fillStyle = '#0d2b26'; gg.fillRect(0, 0, w, h);
    gg.strokeStyle = '#51d6ff'; gg.lineWidth = 10; gg.beginPath();
    for (let px = 24; px <= w - 24; px += 8) {
      const py = 200 - Math.abs(Math.sin(px * 0.028)) * 110;
      px === 24 ? gg.moveTo(px, py) : gg.lineTo(px, py);
    }
    gg.stroke();
    gg.textAlign = 'center'; gg.fillStyle = '#8ae6ff'; gg.font = '900 52px "DejaVu Sans",sans-serif';
    gg.fillText('NAPAS', w / 2, 72);
  });
  g.add(box(0.72, 0.55, 0.05, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.35}), [0, 1.18, 0.4], 0.02));
  const bellows = cyl(0.26, 0.3, 0.5, paintOf('#7fc8e8'), [0, 0.52, 0.42], [0, 0, 0], 28); g.add(bellows);
  g.add(cyl(0.05, 0.05, 1.1, paintOf('#cfe8f2'), [0.62, 1.15, 0.2], [0, 0, -0.7]));
  for (const [lx, lz] of [[-0.38, -0.3], [0.38, -0.3], [-0.38, 0.3], [0.38, 0.3]])
    g.add(sph(0.08, M.dark, [lx, 0.08, lz]));
  return {group: g, bellows};
}
function bike(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const wheels = [];
  for (const wx of [-0.72, 0.72]) {
    const w = new THREE.Group(); w.position.set(wx, 0.52, 0); g.add(w);
    const tire = add(new THREE.TorusGeometry(0.52, 0.055, 14, 40), M.dark, [0, 0, 0]); w.add(tire);
    for (let i = 0; i < 6; i++) {
      const sp = cyl(0.014, 0.014, 1.0, M.chrome, [0, 0, 0], [0, 0, i * Math.PI / 6]); w.add(sp);
    }
    w.add(sph(0.07, M.gold, [0, 0, 0]));
    wheels.push(w);
  }
  const frame = paintOf(RED);
  g.add(cyl(0.04, 0.04, 1.15, frame, [0, 0.82, 0], [0, 0, Math.PI / 2 - 0.18]));
  g.add(cyl(0.04, 0.04, 0.85, frame, [-0.42, 0.78, 0], [0, 0, 0.72]));
  g.add(cyl(0.04, 0.04, 0.8, frame, [0.45, 0.8, 0], [0, 0, -0.62]));
  g.add(box(0.42, 0.09, 0.24, M.dark, [-0.48, 1.18, 0], 0.03));
  g.add(cyl(0.035, 0.035, 0.55, M.chrome, [0.72, 1.22, 0], [Math.PI / 2, 0, 0]));
  g.add(sph(0.11, M.gold, [0, 0.55, 0.06]));
  return {group: g, wheels};
}
function hoop(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(cyl(0.06, 0.06, 2.9, M.chrome, [0, 1.45, -0.3]));
  g.add(box(1.15, 0.8, 0.07, M.white, [0, 2.75, 0], 0.02));
  g.add(box(0.55, 0.42, 0.08, paintOf(RED), [0, 2.66, 0.01], 0.01));
  g.add(box(0.42, 0.3, 0.09, M.white, [0, 2.66, 0.02], 0.01));
  const rim = add(new THREE.TorusGeometry(0.26, 0.035, 12, 32), paintOf(ORANGE), [0, 2.42, 0.32], [Math.PI / 2, 0, 0]); g.add(rim);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    g.add(cyl(0.012, 0.012, 0.42, M.white, [Math.cos(a) * 0.2, 2.2, 0.32 + Math.sin(a) * 0.2], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]));
  }
  return g;
}
function basketBall(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(sph(0.27, paintOf(ORANGE), [0, 0, 0]));
  for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]]) {
    const tor = add(new THREE.TorusGeometry(0.27, 0.016, 8, 36), M.dark, [0, 0, 0], r); g.add(tor);
  }
  return g;
}
function plateShield(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(0.9, 0.12, 0.6, M.woodDark, [0, 0.06, 0], 0.02));
  g.add(cyl(0.045, 0.045, 1.0, M.chrome, [0, 0.55, -0.12]));
  const plate = sph(0.5, paint({color: '#e8eef2', roughness: 0.15, metalness: 0.25}), [0, 1.35, 0], [0.95, 1.25, 0.28]);
  g.add(plate);
  const rim = add(new THREE.TorusGeometry(0.45, 0.035, 12, 40), paintOf(SKY), [0, 1.35, 0.13]); rim.scale.set(0.95, 1.25, 1); g.add(rim);
  const mini = heartUnit(0, 0, 0, 0.3); mini.position.set(x, 1.42, z + 0.2);
  return g;
}
function pipes(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const cols = ['#7a8a99', '#5c7a8a', '#99a5b1'];
  for (let i = 0; i < 3; i++) {
    g.add(cyl(0.3, 0.3, 2.3, paintOf(cols[i]), [0, 0.32 + i * 0.58, -i * 0.12], [0, 0, Math.PI / 2], 32));
    g.add(cyl(0.24, 0.24, 2.34, M.dark, [0, 0.32 + i * 0.58, -i * 0.12], [0, 0, Math.PI / 2], 32));
    g.add(cyl(0.3, 0.3, 0.1, paintOf(ORANGE), [-1.05, 0.32 + i * 0.58, -i * 0.12], [0, 0, Math.PI / 2], 32));
  }
  g.add(cyl(0.22, 0.22, 1.7, paintOf('#5c7a8a'), [1.35, 0.85, 0.15], [0, 0, 0], 28));
  const valve = add(new THREE.TorusGeometry(0.3, 0.05, 12, 32), M.red, [1.35, 1.55, 0.42]); g.add(valve);
  for (let i = 0; i < 3; i++) g.add(box(0.56, 0.05, 0.05, M.red, [1.35, 1.55, 0.42], 0.01, [0, 0, i * Math.PI / 3]));
  return {group: g, valve};
}
function wrench(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(0.16, 1.15, 0.09, M.chrome, [0, -0.25, 0], 0.03));
  const head = add(new THREE.TorusGeometry(0.3, 0.13, 14, 32, Math.PI * 1.45), M.chrome, [0, 0.48, 0], [0, 0, 2.2]);
  g.add(head);
  g.add(sph(0.12, M.gold, [0, -0.78, 0.02]));
  return g;
}
function trophy(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(cyl(0.3, 0.16, 0.55, M.gold, [0, 0.55, 0], [0, 0, 0], 32));
  g.add(cyl(0.32, 0.32, 0.07, M.gold, [0, 0.85, 0], [0, 0, 0], 32));
  for (const sx of [-1, 1]) {
    const tor = add(new THREE.TorusGeometry(0.2, 0.045, 12, 28), M.gold, [sx * 0.34, 0.58, 0]); g.add(tor);
  }
  g.add(cyl(0.07, 0.09, 0.3, M.gold, [0, 0.15, 0]));
  g.add(box(0.55, 0.14, 0.4, M.woodDark, [0, 0.02, 0], 0.02));
  g.add(sph(0.13, M.lampGlow, [0, 0.58, 0.24], [1, 1, 0.4]));
  return g;
}
function karateMat(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(2.2, 0.09, 1.5, paintOf(SKY), [0, 0.05, 0], 0.02));
  g.add(box(2.2, 0.1, 0.22, M.white, [0, 0.05, 0.64], 0.01));
  g.add(box(0.5, 0.34, 0.06, M.white, [-0.6, 0.55, -0.5], 0.02));
  g.add(box(0.52, 0.1, 0.07, M.dark, [-0.6, 0.42, -0.5], 0.01));
  return g;
}
// ---------- tekstur monitor ----------
const ecgTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#2b0d12'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffb8c4'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('DETAK JANTUNG', w / 2, 72);
  g.strokeStyle = '#ff5a6e'; g.lineWidth = 11; g.beginPath();
  let px = 24; g.moveTo(px, 280);
  while (px < w - 90) {
    g.lineTo(px + 55, 280); g.lineTo(px + 78, 205); g.lineTo(px + 100, 355); g.lineTo(px + 122, 155); g.lineTo(px + 145, 280);
    px += 165;
  }
  g.stroke();
  g.fillStyle = GOLD; g.font = '900 52px "DejaVu Sans",sans-serif'; g.fillText('TERLIHAT DARI LUAR', w / 2, 452);
});
const rareTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#33240d'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('SANGAT LANGKA', w / 2, 72);
  g.fillStyle = '#ffffff'; g.font = '900 150px "DejaVu Sans",sans-serif'; g.fillText('6 DARI', w / 2, 262);
  g.font = '900 118px "DejaVu Sans",sans-serif'; g.fillText('1 JUTA BAYI', w / 2, 398);
});
const opsTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#0d2b33'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#8ae6ff'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('TOTAL OPERASI', w / 2, 72);
  g.fillStyle = '#ffffff'; g.font = '900 215px "DejaVu Sans",sans-serif'; g.fillText('21x', w / 2, 312);
  g.fillStyle = GOLD; g.font = '900 52px "DejaVu Sans",sans-serif'; g.fillText('AGAR BISA BERNAPAS', w / 2, 452);
});
const guinTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#2e2408'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 56px "DejaVu Sans",sans-serif';
  g.fillText('GUINNESS', w / 2, 80);
  g.fillStyle = '#ffffff'; g.font = '900 104px "DejaVu Sans",sans-serif';
  g.fillText('PENYINTAS', w / 2, 232); g.fillText('TERLAMA', w / 2, 352);
  g.fillStyle = GOLD; g.font = '900 52px "DejaVu Sans",sans-serif'; g.fillText('JANTUNG DI LUAR DADA', w / 2, 456);
});
// ---------- AREA 1: ruang bayi RS (x=0) ----------
room(0, paint({map: wallTex('#f2e2da', RED)}));
signBoard('JANTUNG DI LUAR DADA', 'DETAKNYA TERLIHAT', '#7a1f2b', 0, 2.72, -3.22);
const inc1 = incubator(-1.85, -2.1);
const heartBig = heartUnit(1.35, 1.7, -2.0, 1.12);
box(0.8, 0.72, 0.6, M.woodDark, [1.35, 0.36, -2.0], 0.03);
const monEcg = monitor(3.0, 1.3, -2.75, ecgTex, 1.12);
const monRare = monitor(-3.25, 2.5, -2.8, rareTex, 1.08);
const clock1 = clockUnit(3.5, 3.15, -3.24);
puff(1.7, 2.75, -1.8, '#ffd9d9', 9, 0.9);
puff(-1.85, 1.8, -1.9, '#ffe2a8', 8, 0.8);
L.dust(45, [-3.5, 0.3, -3], [3.5, 3.3, 1.2], '#ffd9d9', 0.02, 0.35);
// ---------- AREA 2: ruang operasi (x=-10) ----------
room(-10, paint({map: wallTex('#dcecea', TEAL)}));
signBoard('TANPA TULANG DADA', 'JANTUNG DITUTUP KULIT', '#0d4d54', -10, 2.72, -3.22);
const table2 = opTable(-10.6, -2.15);
const lamp2 = opLamp(-11.45, 2.72, -2.4);
const vent2 = ventilator(-13.1, -2.2);
const monOps = monitor(-7.55, 2.35, -2.8, opsTex, 1.15);
const heartOp = heartUnit(-8.35, 1.1, -1.8, 0.72);
box(0.7, 0.62, 0.55, M.woodDark, [-8.35, 0.31, -1.8], 0.03);
const clock2 = clockUnit(-13.4, 3.15, -3.24);
puff(-10.6, 2.1, -1.85, '#a8e6ff', 9, 0.85);
L.dust(45, [-13.5, 0.3, -3], [-6.5, 3.3, 1.2], '#a8e6ff', 0.02, 0.35);
// ---------- AREA 3: lapangan sekolah (x=10) ----------
room(10, paint({map: wallTex('#e4eed8', GREEN)}));
signBoard('PELAT PELINDUNG', 'DI DALAM BAJU', '#2a5a32', 10, 2.72, -3.22);
const bike3 = bike(7.95, -2.15);
const hoop3 = hoop(12.5, -2.55);
const ball3 = basketBall(11.35, 0.3, -1.5);
const plate3 = plateShield(10.15, -2.45);
const mat3 = karateMat(8.6, -0.95);
const clock3 = clockUnit(7.0, 3.15, -3.24);
puff(10.15, 2.4, -2.2, '#d9f2c9', 9, 0.9);
L.dust(45, [6.5, 0.3, -3], [13.5, 3.3, 1.2], '#d9f2c9', 0.02, 0.35);
// ---------- AREA 4: bengkel pipa Philadelphia (x=20) ----------
room(20, paint({map: wallTex('#e8e0d2', ORANGE)}));
signBoard('PHILADELPHIA', 'KERJA KONSTRUKSI PIPA', '#7a3d10', 20, 2.72, -3.22);
const pipes4 = pipes(17.95, -2.35);
const wrench4 = wrench(22.5, 1.75, -2.5);
const trophy4 = trophy(22.35, 0.8, -2.2, 1.1);
box(0.9, 0.8, 0.65, M.woodDark, [22.35, 0.4, -2.2], 0.03);
const monGuin = monitor(20.2, 2.02, -2.85, guinTex, 1.22);
cyl(0.05, 0.05, 1.45, M.chrome, [20.2, 0.72, -2.85]);
const heartHome = heartUnit(18.6, 1.42, -1.75, 0.78);
box(0.72, 0.66, 0.55, M.woodDark, [18.6, 0.33, -1.75], 0.03);
const clock4 = clockUnit(23.4, 3.15, -3.24);
puff(20.2, 2.9, -2.5, '#ffd9a8', 9, 0.85);
L.dust(45, [16.5, 0.3, -3], [23.5, 3.3, 1.2], '#ffd9a8', 0.02, 0.35);
// ---------- karakter (beda total) ----------
const chrisLooks = {seed: 911, hair: '#3a2a1c', top: SKY, topShade: '#2e6a99', apron: null, hat: false,
                    face: 'happy', holding: 'none', buttons: true};
const motherLooks = {seed: 919, hair: '#1f1a16', top: SAGE, topShade: '#55704a', apron: null, hat: false,
                     face: 'happy', holding: 'none', buttons: false, longHair: true};
const doctorLooks = {seed: 929, hair: '#c9a24a', top: '#f7f9fc', topShade: '#d7e3ee', apron: PINK, apronShade: '#b34a6e', hat: false,
                     face: 'happy', holding: 'none', buttons: true, longHair: true};
const nurseLooks = {seed: 937, hair: '#6b4226', top: TEAL, topShade: '#0a5a62', apron: '#f7f9fc', apronShade: '#d7e3ee', hat: false,
                    face: 'happy', holding: 'none', buttons: true};
const friendLooks = {seed: 941, hair: '#1f1a16', top: '#d9a441', topShade: '#a87c2a', apron: null, hat: false,
                     face: 'happy', holding: 'none', buttons: true};
const workerLooks = {seed: 947, hair: '#2c2620', top: ORANGE, topShade: '#b34a1a', apron: null, hat: true,
                     face: 'smirk', holding: 'none', buttons: false};
const chrisRoom = L.person(chrisLooks, [-0.3, 0, -0.45], 1.72, 0.16);
const motherRoom = L.person(motherLooks, [1.05, 0, -0.5], 1.62, 0.16);
const doctorRoom = L.person(doctorLooks, [-2.3, 0, -0.5], 1.68, 0.16);
const nurseRoom = L.person(nurseLooks, [2.65, 0, -0.5], 1.66, 0.16);
const chrisOp = L.person(chrisLooks, [-9.7, 0, -0.45], 1.72, 0.16);
const doctorOp = L.person(doctorLooks, [-11.5, 0, -0.5], 1.68, 0.16);
const nurseOp = L.person(nurseLooks, [-8.55, 0, -0.5], 1.66, 0.16);
const motherOp = L.person(motherLooks, [-12.65, 0, -0.5], 1.62, 0.16);
const chrisSchool = L.person(chrisLooks, [9.7, 0, -0.45], 1.72, 0.16);
const friendSchool = L.person(friendLooks, [11.1, 0, -0.5], 1.7, 0.16);
const motherSchool = L.person(motherLooks, [8.35, 0, -0.5], 1.62, 0.16);
const nurseSchool = L.person(nurseLooks, [12.45, 0, -0.45], 1.66, 0.16);
const chrisWork = L.person(chrisLooks, [20.55, 0, -0.4], 1.72, 0.16);
const workerWork = L.person(workerLooks, [19.15, 0, -0.5], 1.74, 0.16);
const motherWork = L.person(motherLooks, [21.85, 0, -0.5], 1.62, 0.16);
const doctorWork = L.person(doctorLooks, [18.35, 0, -0.45], 1.68, 0.16);
const allPeople = [chrisRoom, motherRoom, doctorRoom, nurseRoom, chrisOp, doctorOp, nurseOp, motherOp,
                   chrisSchool, friendSchool, motherSchool, nurseSchool, chrisWork, workerWork, motherWork, doctorWork];
// jantung kecil di dada luar tiap Christopher, berdenyut mengikuti posisi
const chestHearts = [chrisRoom, chrisOp, chrisSchool, chrisWork].map(p => {
  const h = heartUnit(p.position.x, 0.76, -0.08, 0.155);
  return {person: p, group: h};
});
const blinkAt = (t, off = 0) => ((t + off) % 3.1) < 0.09;
function pose(p, t, o = {}) {
  const sway = Math.sin(t * 1.7 + (o.phase || 0)) * 1.6;
  L.act(p, {face: o.face, blink: blinkAt(t, o.phase || 0),
    lean: (o.lean || 0) + sway * 0.55,
    tilt: (o.tilt || 0) + Math.sin(t * 1.3 + (o.phase || 0) + 0.7) * 2.4,
    bob: (o.bob || 0) + Math.sin(t * 2.6 + (o.phase || 0)) * 7,
    walk: o.walk, wave: o.wave, armL: o.armL, reach: o.reach, reachL: o.reachL});
}
const waveAt = t => 28 + 16 * Math.sin(t * 7.5);
const lineAt = i => LINES[i - 1];
const shots = [];
function shot(from, to, camA, camB, lookA, lookB, zoom, actFn, fade = 0.2) {
  const z2 = {start: (zoom.start || 1) * 0.98, creep: (zoom.creep || 0) * 0.6,
              punches: (zoom.punches || []).map(([a, b, c]) => [a, b * 0.5, c])};
  shots.push({from, to, fade, zoom: z2, focusOn: () => lookB,
    camera(t, k) {
      const e = smooth(k);
      const cp = mix(camA, camB, e); cp[2] += 0.9;
      camera.position.set(...cp);
      camera.lookAt(...mix(lookA, lookB, e));
      for (const p of allPeople) L.face(p);
      if (actFn) actFn(t, k);
    }});
}
const S = (i, a, b, camA, camB, lookA, lookB, zoom, fn) => {
  const ln = lineAt(i); shot(ln.start + a * (ln.end - ln.start), ln.start + b * (ln.end - ln.start), camA, camB, lookA, lookB, zoom, fn);
};
// 1 hook: Christopher + jantung raksasa berdenyut + papan
S(1, 0, 1, [-0.5, 1.7, 3.3], [0.5, 1.65, 2.9], [-0.1, 1.45, -0.95], [0.6, 1.45, -1.0], {start: 1.0, creep: 0.12, punches: [[lineAt(1).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(chrisRoom, t, {face: 'happy', wave: waveAt(t)}); pose(motherRoom, t, {face: 'shock', phase: 3}); pose(doctorRoom, t, {face: 'happy', phase: 5}); });
// 2 zoom monitor detak jantung
S(2, 0, 0.55, [2.6, 1.55, 1.6], [3.05, 1.3, -0.35], [2.8, 1.4, -1.6], [3.0, 1.3, -2.75], {start: 0.9, creep: 0.05, punches: [[lineAt(2).start + 1.2, 0.65, 0.5]]},
  (t) => { pose(nurseRoom, t, {face: 'shock', phase: 4, reach: [2.85, 1.2, -2.5]}); });
S(2, 0.55, 1, [3.05, 1.3, -0.35], [0.1, 1.65, 3.5], [3.0, 1.3, -2.75], [0.1, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(chrisRoom, t, {face: 'happy'}); pose(motherRoom, t, {face: 'happy', phase: 3}); });
// 3 perkenalan Christopher 1975
S(3, 0, 1, [-1.3, 1.65, 3.3], [-0.3, 1.55, 2.9], [-0.9, 1.25, -0.95], [-0.2, 1.25, -0.9], {start: 0.98, creep: 0.12},
  (t) => { pose(chrisRoom, t, {face: 'happy', wave: waveAt(t)}); pose(motherRoom, t, {face: 'happy', phase: 3}); });
// 4 ektopia kordis langka: inkubator
S(4, 0, 1, [-2.5, 1.7, 3.2], [-1.6, 1.6, 2.8], [-2.1, 1.35, -1.1], [-1.5, 1.3, -1.1], {start: 0.96, creep: 0.12},
  (t) => { pose(doctorRoom, t, {face: 'smirk', phase: 5, reach: [-1.85, 1.25, -1.85]}); pose(chrisRoom, t, {face: 'happy'}); });
// 5 zoom monitor 6 dari 1 juta
S(5, 0, 0.55, [-3.45, 2.35, 1.6], [-3.3, 2.5, -0.35], [-3.3, 2.25, -1.6], [-3.25, 2.5, -2.8], {start: 0.9, creep: 0.05, punches: [[lineAt(5).start + 1.5, 0.65, 0.5]]},
  (t) => { pose(doctorRoom, t, {face: 'shock', phase: 5, reach: [-3.1, 2.35, -2.55]}); });
S(5, 0.55, 1, [-3.3, 2.5, -0.35], [-0.4, 1.65, 3.5], [-3.25, 2.5, -2.8], [-0.3, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(chrisRoom, t, {face: 'happy'}); pose(nurseRoom, t, {face: 'happy', phase: 4}); });
// 6 kebanyakan tidak hidup dua hari
S(6, 0, 1, [0.6, 1.65, 3.3], [1.4, 1.55, 2.9], [0.3, 1.25, -0.9], [1.1, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(motherRoom, t, {face: 'shock', phase: 3, tilt: 5}); pose(chrisRoom, t, {face: 'smirk'}); pose(nurseRoom, t, {face: 'shock', phase: 4}); });
// 7 tanpa tulang dada: ruang operasi
S(7, 0, 1, [-11.2, 1.7, 3.3], [-10.3, 1.6, 2.9], [-10.8, 1.35, -1.0], [-10.1, 1.35, -1.0], {start: 0.96, creep: 0.12, punches: [[lineAt(7).start + 1.6, 0.4, 0.45]]},
  (t) => { pose(doctorOp, t, {face: 'smirk', phase: 5, reach: [-10.4, 1.3, -1.9]}); pose(chrisOp, t, {face: 'happy'}); });
// 8 jantung menonjol keluar: jalan Christopher
S(8, 0, 1, [-10.4, 1.65, 3.4], [-9.4, 1.55, 3.0], [-10.0, 1.25, -0.95], [-9.3, 1.25, -0.95], {start: 1.0, creep: 0.12},
  (t, k) => { chrisOp.position.x = mix([-10.5], [-9.5], smooth(k))[0];
    pose(chrisOp, t, {face: 'happy', walk: t * 7.5, wave: waveAt(t) * 0.6}); pose(nurseOp, t, {face: 'happy', phase: 4}); });
// 9 dokter tidak berani memasukkan kembali
S(9, 0, 1, [-12.0, 1.65, 3.3], [-11.1, 1.55, 2.9], [-11.6, 1.25, -0.95], [-10.9, 1.25, -0.9], {start: 0.96, creep: 0.12},
  (t) => { chrisOp.position.x = -9.7; pose(doctorOp, t, {face: 'shock', phase: 5, tilt: 5}); pose(motherOp, t, {face: 'shock', phase: 3}); });
// 10 kasus sebelumnya selalu gagal
S(10, 0, 1, [-9.3, 1.7, 3.2], [-8.5, 1.6, 2.8], [-8.9, 1.4, -1.0], [-8.4, 1.35, -1.0], {start: 0.95, creep: 0.12},
  (t) => { pose(nurseOp, t, {face: 'shock', phase: 4, reach: [-8.35, 1.3, -1.6]}); pose(chrisOp, t, {face: 'smirk'}); });
// 11 ditutup lipatan kulit tipis
S(11, 0, 1, [-10.9, 1.65, 3.2], [-10.0, 1.55, 2.8], [-10.5, 1.3, -0.9], [-9.8, 1.3, -0.9], {start: 0.96, creep: 0.12},
  (t) => { pose(doctorOp, t, {face: 'happy', phase: 5, reach: [-9.85, 1.25, -0.75]}); pose(chrisOp, t, {face: 'happy'}); });
// 12 detak terlihat jelas dari luar: zoom jantung besar
S(12, 0, 1, [1.1, 1.8, 2.6], [1.75, 1.75, 1.2], [1.45, 1.65, -1.2], [1.7, 1.7, -2.0], {start: 0.92, creep: 0.1, punches: [[lineAt(12).start + 1.2, 0.5, 0.45]]},
  (t) => { pose(motherRoom, t, {face: 'shock', phase: 3, reach: [1.55, 1.6, -1.7]}); pose(chrisRoom, t, {face: 'happy'}); });
// 13 lima belas operasi 18 bulan: meja operasi
S(13, 0, 1, [-11.4, 1.75, 3.4], [-10.5, 1.65, 3.0], [-11.0, 1.45, -1.1], [-10.3, 1.4, -1.1], {start: 0.96, creep: 0.12},
  (t) => { pose(doctorOp, t, {face: 'smirk', phase: 5}); pose(nurseOp, t, {face: 'happy', phase: 4, wave: waveAt(t) * 0.7}); pose(chrisOp, t, {face: 'happy'}); });
// 14 zoom monitor 21 operasi
S(14, 0, 0.55, [-7.9, 2.2, 1.7], [-7.6, 2.35, -0.35], [-7.7, 2.1, -1.5], [-7.55, 2.35, -2.8], {start: 0.9, creep: 0.05, punches: [[lineAt(14).start + 1.6, 0.65, 0.5]]},
  (t) => { pose(nurseOp, t, {face: 'shock', phase: 4, reach: [-7.6, 2.2, -2.55]}); });
S(14, 0.55, 1, [-7.6, 2.35, -0.35], [-9.9, 1.65, 3.5], [-7.55, 2.35, -2.8], [-9.8, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(chrisOp, t, {face: 'happy'}); pose(doctorOp, t, {face: 'happy', phase: 5}); });
// 15 alat bantu napas: ventilator
S(15, 0, 1, [-13.6, 1.7, 3.1], [-12.8, 1.6, 2.7], [-13.2, 1.35, -1.1], [-12.6, 1.3, -1.05], {start: 0.95, creep: 0.12},
  (t) => { pose(motherOp, t, {face: 'shock', phase: 3, reach: [-13.0, 1.3, -1.85]}); pose(doctorOp, t, {face: 'happy', phase: 5}); });
// 16 tulang pinggul ditanam umur enam
S(16, 0, 1, [-10.6, 1.65, 3.3], [-9.7, 1.55, 2.9], [-10.2, 1.25, -0.95], [-9.5, 1.25, -0.9], {start: 0.96, creep: 0.12, punches: [[lineAt(16).start + 1.5, 0.4, 0.45]]},
  (t) => { pose(doctorOp, t, {face: 'happy', phase: 5, reach: [-9.85, 1.1, -0.75]}); pose(chrisOp, t, {face: 'happy', wave: waveAt(t) * 0.7}); });
// 17 pengganti tulang dada: pelat sekolah
S(17, 0, 1, [9.4, 1.7, 3.2], [10.2, 1.6, 2.8], [9.7, 1.4, -1.1], [10.25, 1.4, -1.15], {start: 0.96, creep: 0.12},
  (t) => { pose(chrisSchool, t, {face: 'happy', reach: [10.1, 1.45, -2.15]}); pose(motherSchool, t, {face: 'happy', phase: 3}); });
// 18 pelat plastik di dalam baju: jalan
S(18, 0, 1, [9.0, 1.65, 3.4], [10.1, 1.55, 3.0], [9.3, 1.25, -0.95], [10.2, 1.25, -0.95], {start: 1.0, creep: 0.12},
  (t, k) => { chrisSchool.position.x = mix([9.1], [10.15], smooth(k))[0];
    pose(chrisSchool, t, {face: 'happy', walk: t * 7.5}); pose(friendSchool, t, {face: 'happy', phase: 6}); });
// 19 pelat melindungi benturan
S(19, 0, 1, [10.8, 1.65, 3.2], [10.0, 1.55, 2.8], [10.4, 1.3, -0.9], [9.9, 1.3, -0.9], {start: 0.95, creep: 0.12},
  (t) => { chrisSchool.position.x = 9.7; pose(friendSchool, t, {face: 'shock', phase: 6, reach: [10.05, 1.35, -2.15]}); pose(chrisSchool, t, {face: 'smirk'}); });
// 20 sepeda dan basket
S(20, 0, 1, [8.4, 1.7, 3.5], [9.6, 1.6, 3.1], [8.8, 1.35, -1.1], [9.8, 1.35, -1.05], {start: 0.95, creep: 0.1, punches: [[lineAt(20).start + 1.8, 0.45, 0.45]]},
  (t) => { pose(chrisSchool, t, {face: 'happy', wave: waveAt(t)}); pose(friendSchool, t, {face: 'happy', phase: 6, wave: waveAt(t + 0.4)}); pose(nurseSchool, t, {face: 'happy', phase: 4}); });
// 21 karate: matras
S(21, 0, 1, [8.0, 1.65, 3.3], [8.9, 1.55, 2.9], [8.4, 1.25, -0.95], [9.1, 1.25, -0.95], {start: 0.96, creep: 0.12},
  (t) => { pose(motherSchool, t, {face: 'shock', phase: 3, wave: waveAt(t) * 0.7}); pose(chrisSchool, t, {face: 'happy', reach: [8.6, 1.5, -1.2]}); });
// 22 lulus sekolah bekerja biasa: bengkel
S(22, 0, 1, [19.7, 1.65, 3.3], [20.6, 1.55, 2.9], [20.0, 1.25, -0.95], [20.7, 1.25, -0.9], {start: 0.97, creep: 0.12},
  (t) => { pose(chrisWork, t, {face: 'happy', wave: waveAt(t)}); pose(workerWork, t, {face: 'happy', phase: 7}); });
// 23 konstruksi pipa Philadelphia: pipa + kunci
S(23, 0, 1, [18.2, 1.7, 3.5], [19.3, 1.6, 3.1], [18.6, 1.35, -1.15], [19.5, 1.35, -1.1], {start: 0.95, creep: 0.1},
  (t) => { pose(workerWork, t, {face: 'smirk', phase: 7, reach: [18.4, 1.2, -2.0]}); pose(chrisWork, t, {face: 'happy'}); pose(doctorWork, t, {face: 'happy', phase: 5}); });
// 24 zoom monitor Guinness penyintas terlama
S(24, 0, 0.55, [19.8, 1.95, 2.1], [20.3, 2.05, 0.25], [19.95, 1.85, -1.5], [20.2, 2.02, -2.85], {start: 0.9, creep: 0.05, punches: [[lineAt(24).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(motherWork, t, {face: 'shock', phase: 3, reach: [20.05, 1.9, -2.6]}); });
S(24, 0.55, 1, [20.3, 2.05, 0.25], [20.4, 1.65, 3.6], [20.2, 2.02, -2.85], [20.4, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(chrisWork, t, {face: 'happy'}); pose(workerWork, t, {face: 'happy', phase: 7}); });
// 25 penutup lebar semua wave + trofi
S(25, 0, 1, [20.1, 1.9, 4.6], [20.15, 2.15, 5.1], [20.1, 1.5, -1.2], [20.15, 1.5, -1.2], {start: 0.95, creep: 0.06},
  (t, k) => { chrisWork.position.x = mix([19.9], [20.55], smooth(k))[0];
    pose(chrisWork, t, {face: 'happy', walk: t * 7, wave: waveAt(t) * 0.7});
    pose(workerWork, t, {face: 'happy', phase: 7, wave: waveAt(t + 0.4)});
    pose(motherWork, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.8)});
    pose(doctorWork, t, {face: 'happy', phase: 5, wave: waveAt(t + 1.2)}); });

function world(t) {
  for (const c of [clock1, clock2, clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monEcg.group.scale.set(pulse, pulse, 1); monRare.group.scale.set(pulse, pulse, 1);
  monOps.group.scale.set(pulse, pulse, 1); monGuin.group.scale.set(pulse, pulse, 1);
  // denyut jantung: lub-dub
  for (const h of hearts) {
    const beat = Math.pow(Math.max(0, Math.sin(t * 5.6 + h.ph)), 3) * 0.16 + Math.pow(Math.max(0, Math.sin(t * 5.6 + h.ph + 0.55)), 6) * 0.09;
    const s = h.s * (1 + beat);
    h.group.scale.set(s, s, s);
  }
  for (const c of chestHearts) {
    c.group.position.set(c.person.position.x, 0.76 + Math.sin(t * 2.6) * 0.015, -0.08);
  }
  inc1.position.y = Math.sin(t * 1.8) * 0.012;
  lamp2.rotation.z = Math.sin(t * 1.1) * 0.04;
  vent2.bellows.scale.y = 1 + Math.sin(t * 2.8) * 0.22;
  vent2.bellows.position.y = 0.52 + Math.sin(t * 2.8) * 0.04;
  table2.position.y = Math.sin(t * 1.5 + 1) * 0.01;
  bike3.wheels.forEach(w => { w.rotation.z = -t * 2.4; });
  bike3.group.position.y = Math.abs(Math.sin(t * 3.2)) * 0.02;
  ball3.position.y = 0.3 + Math.abs(Math.sin(t * 3.4)) * 0.55;
  ball3.rotation.x = t * 2.2;
  hoop3.rotation.y = Math.sin(t * 0.8) * 0.03;
  plate3.rotation.y = Math.sin(t * 1.0) * 0.07;
  mat3.position.y = Math.abs(Math.sin(t * 2.6)) * 0.015;
  pipes4.valve.rotation.z = t * 0.9;
  wrench4.rotation.z = Math.sin(t * 1.6) * 0.14;
  trophy4.rotation.y = Math.sin(t * 1.2 + 2) * 0.16;
  puffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
