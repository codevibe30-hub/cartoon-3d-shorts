// Kesehatan: Pria yang Tidak Tidur 11 Hari Berturut-turut (Randy Gardner)
// Desain v3 kit garis Sen: wajah/badan glossy, tangan-kaki garis ujung bola/L.
import {makeLook} from '/cartoon/look.js';
import {CAPTIONS, LINES, TOTAL} from '/scene/timing.js';
console.log('SCENE START');
const L = makeLook({bg: '#e8e4f2', fog: '#e8e4f2', fogDensity: 0.003, exposure: 1.16, focus: 3.2, blur: 0,
                    bloom: [0.12, 0.35, 0.92], lineWidth: 1.45, seed: 701});
const {THREE, scene, camera, rnd, tex, line, brush, shade, paint, add, box, mix, smooth} = L;
const NAVY = '#2e3d5c', BROWN = '#8a5a2b', GOLD = '#e8a83c', CREAM = '#fdf3e0',
      RED = '#c93a3a', GREEN = '#3d7a44', PINK = '#e86a92', TEAL = '#0e7c86', PURPLE = '#6e4a8a', MUSTARD = '#d9a441';
const M = {
  gold: paint({color: GOLD, metalness: 0.4, roughness: 0.25}),
  cream: paint({color: CREAM}), white: paint({color: '#f7f9fc', roughness: 0.25}),
  chrome: paint({color: '#9aa5b1', metalness: 0.7, roughness: 0.28}),
  dark: paint({color: '#2c2620', roughness: 0.4}),
  wood: paint({color: '#a9743f', roughness: 0.45}), woodDark: paint({color: '#6f4522', roughness: 0.5}),
  navy: paint({color: NAVY}), red: paint({color: RED}), teal: paint({color: TEAL}),
  glass: new THREE.MeshStandardMaterial({color: '#d8eef2', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.32}),
  lampGlow: new THREE.MeshBasicMaterial({color: '#ffe2a8', toneMapped: false}),
  moonGlow: new THREE.MeshBasicMaterial({color: '#fff3c4', toneMapped: false}),
};
M.lampGlow.color.multiplyScalar(1.35);
const paintOf = c => paint({color: c, roughness: 0.3});
scene.add(new THREE.HemisphereLight('#ffffff', '#dcd4ee', 1.25));
const sun = new THREE.DirectionalLight('#fff2d8', 2.1);
sun.position.set(4, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 10; sun.shadow.camera.bottom = -4;
sun.shadow.camera.far = 40; sun.shadow.bias = -0.0004; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#e8e0ff', 0.55); fill.position.set(-6, 4, 7); scene.add(fill);
const cyl = (r1, r2, hgt, mat, at, rot = [0, 0, 0], seg = 28) => add(new THREE.CylinderGeometry(r1, r2, hgt, seg), mat, at, rot);
const sph = (r, mat, at, scale = [1, 1, 1]) => { const m = add(new THREE.SphereGeometry(r, 36, 26), mat, at); m.scale.set(...scale); return m; };
const floorTex = tex(1024, 1024, (g, w, h) => {
  const n = 6, t = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = shade((i + j) % 2 ? '#ddd6ee' : '#c9bfe0', (rnd() - 0.5) * 0.04); g.fillRect(i * t, j * t, t, t);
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
  g.font = `900 ${word.length > 14 ? 64 : word.length > 11 ? 78 : word.length > 9 ? 92 : 132}px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif`;
  g.fillText(word, w / 2, sub ? h * 0.34 : h * 0.48);
  if (sub) { g.font = '900 56px "Arial Rounded MT Bold","Arial Black","DejaVu Sans",sans-serif'; g.fillStyle = GOLD; g.fillText(sub, w / 2, h * 0.72); }
  line(g, 10, 10, w - 10, 10, 8); line(g, w - 10, 10, w - 10, h - 10, 8); line(g, w - 10, h - 10, 10, h - 10, 8); line(g, 10, h - 10, 10, 10, 8);
});
function signBoard(word, sub, bg, x, y, z, wdt = 2.3) {
  const t = signTex(word, sub, bg);
  box(wdt, 0.74, 0.1, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25}), [x, y, z], 0.04);
}
function clockUnit(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.4, 0.4, 0.09, paintOf(PURPLE), [0, 0, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(0.35, 0.35, 0.1, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 40));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.035, 0.09, 0.03, i % 3 ? M.dark : M.gold, [Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.07], 0.01, [0, 0, -a])); }
  const min = new THREE.Group(); min.position.set(0, 0, 0.09); g.add(min);
  min.add(box(0.04, 0.28, 0.025, paintOf(PURPLE), [0, 0.1, 0], 0.01));
  const sec = new THREE.Group(); sec.position.set(0, 0, 0.1); g.add(sec);
  sec.add(box(0.018, 0.31, 0.02, M.red, [0, 0.09, 0], 0.008));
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
function puff(x, y, z, color = '#ffe2a8', n = 8, rise = 0.9) {
  for (let i = 0; i < n; i++) {
    const o = sph(0.025 + (i % 3) * 0.013,
      new THREE.MeshBasicMaterial({color, toneMapped: false, transparent: true, opacity: 0.9}), [x, y, z]);
    o.userData = {x, y, z, ph: i / n, rise};
    puffs.push(o);
  }
}
// ---------- prop episode ----------
function bedUnit(x, z, blanket) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(2.5, 0.32, 1.15, M.wood, [0, 0.42, 0], 0.04));
  g.add(box(0.14, 1.25, 1.15, M.woodDark, [-1.28, 0.85, 0], 0.03));
  g.add(box(0.14, 0.8, 1.15, M.woodDark, [1.28, 0.62, 0], 0.03));
  g.add(box(2.4, 0.22, 1.05, M.white, [0, 0.66, 0], 0.05));
  g.add(box(1.55, 0.16, 1.08, paintOf(blanket), [0.38, 0.76, 0], 0.05));
  g.add(box(0.62, 0.18, 0.72, M.cream, [-0.85, 0.82, 0], 0.06));
  for (const [lx, lz] of [[-1.15, -0.45], [-1.15, 0.45], [1.15, -0.45], [1.15, 0.45]])
    g.add(cyl(0.05, 0.05, 0.3, M.woodDark, [lx, 0.15, lz]));
  return g;
}
function alarmClock(x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  for (const sx of [-0.42, 0.42]) {
    const bell = sph(0.24, M.gold, [sx, 0.52, 0], [1, 0.75, 0.8]); bell.rotation.z = sx > 0 ? -0.5 : 0.5; g.add(bell);
    g.add(cyl(0.035, 0.035, 0.34, M.chrome, [sx * 0.8, 0.36, 0], [0, 0, sx > 0 ? 0.6 : -0.6]));
    g.add(cyl(0.04, 0.04, 0.36, M.dark, [sx * 0.75, -0.62, 0], [0, 0, sx > 0 ? -0.35 : 0.35]));
  }
  g.add(cyl(0.58, 0.58, 0.16, M.red, [0, 0, 0], [Math.PI / 2, 0, 0], 44));
  g.add(cyl(0.5, 0.5, 0.17, M.cream, [0, 0, 0.01], [Math.PI / 2, 0, 0], 44));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    g.add(box(0.045, 0.11, 0.03, i % 3 ? M.dark : M.red, [Math.sin(a) * 0.4, Math.cos(a) * 0.4, 0.11], 0.01, [0, 0, -a])); }
  const hour = new THREE.Group(); hour.position.set(0, 0, 0.12); hour.rotation.z = -2.2; g.add(hour);
  hour.add(box(0.055, 0.3, 0.03, M.dark, [0, 0.1, 0], 0.01));
  const min = new THREE.Group(); min.position.set(0, 0, 0.13); g.add(min);
  min.add(box(0.04, 0.42, 0.03, M.dark, [0, 0.15, 0], 0.01));
  g.add(sph(0.06, M.gold, [0, 0, 0.15]));
  return {group: g, min};
}
function moonWindow(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(1.35, 1.6, 0.1, M.woodDark, [0, 0, 0], 0.03));
  g.add(box(1.18, 1.43, 0.11, paintOf('#232a4d'), [0, 0, 0.01], 0.02));
  const moon = sph(0.3, M.moonGlow, [0.24, 0.34, 0.09], [1, 1, 0.35]); g.add(moon);
  g.add(sph(0.26, paintOf('#232a4d'), [0.38, 0.42, 0.1], [1, 1, 0.35]));
  for (let i = 0; i < 9; i++)
    g.add(sph(0.028, M.moonGlow, [-0.48 + (i % 3) * 0.34, 0.55 - Math.floor(i / 3) * 0.48, 0.09]));
  g.add(box(0.06, 1.43, 0.12, M.woodDark, [0, 0, 0.03], 0.01));
  g.add(box(1.18, 0.06, 0.12, M.woodDark, [0, 0, 0.03], 0.01));
  return g;
}
function calendarWall(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  for (let i = 0; i < 4; i++) {
    const t = tex(256, 320, (gg, w, h) => {
      gg.fillStyle = '#fdf3e0'; gg.fillRect(0, 0, w, h);
      gg.fillStyle = RED; gg.fillRect(0, 0, w, 62);
      gg.textAlign = 'center'; gg.fillStyle = '#2c2620';
      gg.font = '900 120px "DejaVu Sans",sans-serif'; gg.fillText(String(i * 3 + 1), w / 2, 215);
      gg.font = '900 34px "DejaVu Sans",sans-serif'; gg.fillStyle = PURPLE; gg.fillText('HARI', w / 2, 285);
    });
    const p = box(0.52, 0.66, 0.04, paint({map: t}), [-0.84 + i * 0.56, Math.sin(i * 1.7) * 0.05, 0], 0.02);
    p.rotation.z = (i - 1.5) * 0.045; g.add(p);
  }
  return g;
}
function sodaCan(x, y, z, color = RED) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(cyl(0.11, 0.11, 0.34, paintOf(color), [0, 0.17, 0], [0, 0, 0], 26));
  g.add(cyl(0.115, 0.115, 0.09, M.white, [0, 0.19, 0], [0, 0, 0], 26));
  g.add(cyl(0.09, 0.1, 0.03, M.chrome, [0, 0.35, 0], [0, 0, 0], 26));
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
  const star = sph(0.13, M.moonGlow, [0, 0.58, 0.24], [1, 1, 0.4]); g.add(star);
  return g;
}
function radioUnit(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(1.5, 0.95, 0.55, paintOf('#7a4a2b'), [0, 0.85, 0], 0.06));
  g.add(cyl(0.32, 0.32, 0.08, M.dark, [-0.36, 0.85, 0.3], [Math.PI / 2, 0, 0], 36));
  g.add(cyl(0.2, 0.2, 0.09, paintOf(MUSTARD), [-0.36, 0.85, 0.31], [Math.PI / 2, 0, 0], 32));
  g.add(box(0.5, 0.3, 0.06, M.cream, [0.4, 1.02, 0.3], 0.02));
  for (const dx of [0.24, 0.56]) g.add(cyl(0.075, 0.075, 0.08, M.gold, [dx, 0.62, 0.3], [Math.PI / 2, 0, 0], 24));
  g.add(cyl(0.025, 0.025, 1.7, M.chrome, [0.72, 1.95, 0], [0, 0, -0.55]));
  g.add(sph(0.05, M.red, [1.16, 2.72, 0]));
  for (const sx of [-0.6, 0.6]) g.add(cyl(0.05, 0.05, 0.4, M.woodDark, [sx, 0.2, 0]));
  return g;
}
function deskUnit(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(box(1.7, 0.1, 0.8, M.wood, [0, 0.78, 0], 0.03));
  for (const sx of [-0.75, 0.75]) g.add(box(0.09, 0.75, 0.7, M.woodDark, [sx, 0.38, 0], 0.02));
  g.add(box(0.62, 0.05, 0.45, M.white, [-0.3, 0.86, 0.05], 0.01));
  g.add(box(0.5, 0.12, 0.36, paintOf(TEAL), [0.45, 0.89, 0], 0.02));
  g.add(cyl(0.03, 0.03, 0.5, M.gold, [0.05, 0.88, 0.22], [Math.PI / 2, 0, 0.7]));
  return g;
}
function pinball(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = box(1.05, 0.28, 1.7, paintOf(PURPLE), [0, 0.82, 0], 0.04); body.rotation.x = 0.16; g.add(body);
  const play = box(0.92, 0.06, 1.5, paintOf('#2e7d6b'), [0, 0.99, 0.02], 0.02); play.rotation.x = 0.16; g.add(play);
  const balls = [];
  for (const [bx, bz, c] of [[-0.28, -0.45, RED], [0.05, -0.2, GOLD], [0.3, -0.5, PINK], [-0.12, 0.18, TEAL]]) {
    g.add(cyl(0.11, 0.13, 0.12, paintOf(c), [bx, 1.06 - bz * 0.16, bz], [0, 0, 0], 24));
  }
  const ball = sph(0.075, M.chrome, [0.25, 1.12, 0.45]); g.add(ball); balls.push(ball);
  g.add(box(1.05, 1.05, 0.22, paintOf(NAVY), [0, 1.75, -0.82], 0.04));
  const t = signTex('PINBALL', 'SKOR TINGGI', '#3d2a5c');
  g.add(box(0.9, 0.62, 0.05, paint({map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.3}), [0, 1.78, -0.69], 0.02));
  for (const [lx, lz] of [[-0.45, -0.7], [0.45, -0.7], [-0.45, 0.7], [0.45, 0.7]])
    g.add(cyl(0.04, 0.04, 0.72, M.chrome, [lx, 0.36, lz]));
  return {group: g, ball};
}
function hoop(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(cyl(0.06, 0.06, 2.9, M.chrome, [0, 1.45, -0.3]));
  g.add(box(1.15, 0.8, 0.07, M.white, [0, 2.75, 0], 0.02));
  g.add(box(0.55, 0.42, 0.08, paintOf(RED), [0, 2.66, 0.01], 0.01));
  g.add(box(0.42, 0.3, 0.09, M.white, [0, 2.66, 0.02], 0.01));
  const rim = add(new THREE.TorusGeometry(0.26, 0.035, 12, 32), paintOf('#e86a2e'), [0, 2.42, 0.32], [Math.PI / 2, 0, 0]); g.add(rim);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    g.add(cyl(0.012, 0.012, 0.42, M.white, [Math.cos(a) * 0.2, 2.2, 0.32 + Math.sin(a) * 0.2], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]));
  }
  return g;
}
function basketBall(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(sph(0.27, paintOf('#e86a2e'), [0, 0, 0]));
  for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]]) {
    const tor = add(new THREE.TorusGeometry(0.27, 0.016, 8, 36), M.dark, [0, 0, 0], r); g.add(tor);
  }
  return g;
}
function clipboard(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(box(0.85, 1.2, 0.07, M.wood, [0, 0, 0], 0.03));
  const t = tex(512, 720, (gg, w, h) => {
    gg.fillStyle = '#fdf3e0'; gg.fillRect(0, 0, w, h);
    gg.textAlign = 'center'; gg.fillStyle = PURPLE; gg.font = '900 62px "DejaVu Sans",sans-serif';
    gg.fillText('CATATAN', w / 2, 92);
    for (let i = 0; i < 8; i++) {
      gg.fillStyle = i % 2 ? '#c9bfe0' : '#e8e0f2'; gg.fillRect(48, 150 + i * 64, w - 96, 34);
      gg.fillStyle = RED; gg.font = '900 40px "DejaVu Sans",sans-serif';
      gg.fillText('✓', 86, 182 + i * 64);
    }
  });
  g.add(box(0.72, 1.05, 0.04, paint({map: t}), [0, -0.02, 0.05], 0.01));
  g.add(box(0.34, 0.12, 0.08, M.chrome, [0, 0.62, 0.03], 0.02));
  return g;
}
function showerUnit(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  g.add(cyl(0.045, 0.045, 2.5, M.chrome, [0, 1.25, -0.25]));
  g.add(cyl(0.04, 0.04, 0.55, M.chrome, [0, 2.52, 0], [Math.PI / 2, 0, 0]));
  g.add(cyl(0.2, 0.26, 0.14, M.chrome, [0, 2.42, 0.28], [0, 0, 0], 28));
  for (let i = 0; i < 7; i++)
    g.add(cyl(0.014, 0.014, 0.75, paintOf('#7fc8e8'), [-0.16 + (i % 3) * 0.16, 1.95, 0.2 + Math.floor(i / 3) * 0.14]));
  g.add(box(0.9, 0.09, 0.9, M.white, [0, 0.05, 0.25], 0.02));
  return g;
}
function musicNote(x, y, z, color) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  g.add(sph(0.14, paintOf(color), [0, 0, 0], [1.25, 0.85, 0.7]));
  g.add(box(0.05, 0.52, 0.05, paintOf(color), [0.15, 0.26, 0], 0.01));
  const flag = box(0.24, 0.13, 0.04, paintOf(color), [0.27, 0.47, 0], 0.02); flag.rotation.z = -0.4; g.add(flag);
  return g;
}
function zzzSign(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const t = tex(512, 384, (gg, w, h) => {
    gg.clearRect(0, 0, w, h); gg.textAlign = 'center'; gg.fillStyle = '#8ab6ff';
    gg.font = '900 190px "DejaVu Sans",sans-serif'; gg.fillText('Z z z', w / 2, h * 0.68);
  });
  const m = add(new THREE.PlaneGeometry(1.25, 0.94),
    new THREE.MeshBasicMaterial({map: t, transparent: true, toneMapped: false}), [0, 0, 0], [0, 0, 0], false);
  g.add(m);
  return g;
}
// ---------- tekstur monitor ----------
const hoursTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#232a4d'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#a8b6ff'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('TANPA TIDUR', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 170px "DejaVu Sans",sans-serif'; g.fillText('264 JAM', w / 2, 282);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('11 HARI 25 MENIT', w / 2, 428);
});
const oldTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#3d2a10'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffd98a'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('REKOR LAMA', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 170px "DejaVu Sans",sans-serif'; g.fillText('260 JAM', w / 2, 282);
  g.fillStyle = GOLD; g.font = '900 54px "DejaVu Sans",sans-serif'; g.fillText('PENYIAR RADIO', w / 2, 428);
});
const eegTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#0d2b26'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#8ae6c3'; g.font = '900 52px "DejaVu Sans",sans-serif';
  g.fillText('GELOMBANG OTAK', w / 2, 72);
  g.strokeStyle = '#51ff9a'; g.lineWidth = 9; g.beginPath();
  for (let x = 30; x <= w - 30; x += 8) {
    const y = 265 + Math.sin(x * 0.055) * 58 + Math.sin(x * 0.16) * 26;
    x === 30 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = GOLD; g.font = '900 52px "DejaVu Sans",sans-serif'; g.fillText('DIPANTAU DOKTER', w / 2, 452);
});
const stopTex = tex(768, 512, (g, w, h) => {
  g.fillStyle = '#4d1420'; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#ffb8c4'; g.font = '900 54px "DejaVu Sans",sans-serif';
  g.fillText('GUINNESS STOP', w / 2, 78);
  g.fillStyle = '#ffffff'; g.font = '900 185px "DejaVu Sans",sans-serif'; g.fillText('1997', w / 2, 292);
  g.fillStyle = GOLD; g.font = '900 52px "DejaVu Sans",sans-serif'; g.fillText('TERLALU BERBAHAYA', w / 2, 428);
});
// ---------- AREA 1: kamar Randy malam (x=0) ----------
room(0, paint({map: wallTex('#d9d2ee', PURPLE)}));
signBoard('11 HARI', 'TANPA TIDUR SAMA SEKALI', '#3d2a5c', 0, 2.98, -3.22);
const bed1 = bedUnit(-1.75, -2.15, TEAL);
const alarm1 = alarmClock(1.55, 1.62, -1.85, 1.15);
box(0.85, 0.75, 0.6, M.woodDark, [1.55, 0.38, -1.85], 0.03);
moonWindow(-3.15, 2.35, -3.24);
const cal1 = calendarWall(2.35, 2.5, -3.24);
const monHours = monitor(2.85, 1.15, -2.75, hoursTex, 1.1);
sodaCan(-0.35, 0, -1.55); sodaCan(-0.05, 0, -1.75, TEAL); sodaCan(1.15, 0.76, -1.7, PURPLE);
const note1 = musicNote(-3.3, 1.35, -1.7, PINK);
const note2 = musicNote(-2.85, 1.75, -1.85, GOLD);
const clock1 = clockUnit(3.45, 3.15, -3.24);
puff(1.55, 2.6, -1.7, '#ffe2a8', 9, 0.9);
puff(-1.6, 1.35, -1.9, '#c9b8ff', 8, 0.8);
L.dust(45, [-3.5, 0.3, -3], [3.5, 3.3, 1.2], '#ffe2a8', 0.02, 0.35);
// ---------- AREA 2: lomba sains sekolah (x=-10) ----------
room(-10, paint({map: wallTex('#f2e8d2', MUSTARD)}));
signBoard('LOMBA SAINS', 'SAN DIEGO 1963', '#7a5210', -10, 2.98, -3.22);
const radio = radioUnit(-12.35, -2.2);
const trophyBig = trophy(-7.85, 0.85, -2.25, 1.25);
box(1.0, 0.85, 0.7, M.woodDark, [-7.85, 0.43, -2.25], 0.03);
deskUnit(-10.9, -2.3); deskUnit(-9.15, -2.35);
const monOld = monitor(-12.5, 2.45, -2.8, oldTex, 1.15);
const clip2 = clipboard(-8.15, 2.3, -3.15);
const clock2 = clockUnit(-13.35, 3.15, -3.24);
sodaCan(-10.35, 0.83, -2.2); sodaCan(-9.6, 0.83, -2.45, TEAL);
puff(-7.85, 2.2, -2.05, '#ffd9a8', 9, 0.9);
L.dust(45, [-13.5, 0.3, -3], [-6.5, 3.3, 1.2], '#ffd9a8', 0.02, 0.35);
// ---------- AREA 3: ruang pantau + pinball (x=10) ----------
room(10, paint({map: wallTex('#d8ecec', TEAL)}));
signBoard('DIAWASI PENELITI', 'DARI STANFORD', '#0d4d54', 10, 2.98, -3.22);
const pin = pinball(8.35, -2.05);
const hoopUnit = hoop(12.45, -2.55);
const ball1 = basketBall(11.35, 0.3, -1.55);
const monEeg = monitor(10.15, 2.02, -2.85, eegTex, 1.25);
cyl(0.05, 0.05, 1.45, M.chrome, [10.15, 0.72, -2.85]);
const clip3 = clipboard(12.6, 1.55, -2.6);
const shower = showerUnit(7.15, -2.45);
const clock3 = clockUnit(7.0, 3.15, -3.24);
puff(8.35, 2.5, -1.9, '#a8e6ff', 9, 0.9);
L.dust(45, [6.5, 0.3, -3], [13.5, 3.3, 1.2], '#a8e6ff', 0.02, 0.35);
// ---------- AREA 4: kamar pulih (x=20) ----------
room(20, paint({map: wallTex('#e2dcf2', NAVY)}));
signBoard('AKHIRNYA TIDUR', '14 JAM 46 MENIT', NAVY, 20, 2.98, -3.22);
const bed4 = bedUnit(19.55, -2.15, PURPLE);
const alarm4 = alarmClock(22.35, 1.5, -1.9, 0.95);
box(0.8, 0.72, 0.6, M.woodDark, [22.35, 0.36, -1.9], 0.03);
moonWindow(17.15, 2.35, -3.24);
const monStop = monitor(22.3, 2.5, -2.8, stopTex, 1.15);
const zzz = zzzSign(19.3, 2.05, -1.75);
const trophy4 = trophy(17.55, 0.8, -2.2, 1.0);
box(0.9, 0.8, 0.65, M.woodDark, [17.55, 0.4, -2.2], 0.03);
const clock4 = clockUnit(23.35, 3.15, -3.24);
puff(19.55, 1.6, -1.9, '#c9b8ff', 9, 0.85);
L.dust(45, [16.5, 0.3, -3], [23.5, 3.3, 1.2], '#c9b8ff', 0.02, 0.35);
// ---------- karakter (beda total) ----------
const randyLooks = {seed: 711, hair: '#4a3220', top: TEAL, topShade: '#0a5a62', apron: null, hat: false,
                    face: 'tired', holding: 'none', buttons: true};
const friendLooks = {seed: 713, hair: '#c9a24a', top: MUSTARD, topShade: '#a87c2a', apron: null, hat: false,
                     face: 'happy', holding: 'none', buttons: true};
const friend2Looks = {seed: 719, hair: '#1f1a16', top: GREEN, topShade: '#2a5a32', apron: null, hat: false,
                      face: 'happy', holding: 'none', buttons: true};
const dementLooks = {seed: 727, hair: '#9aa0a8', top: NAVY, topShade: '#1f2a42', apron: null, hat: false,
                     face: 'smirk', holding: 'none', buttons: true, tie: RED};
const navyDocLooks = {seed: 733, hair: '#2c2620', top: '#f7f9fc', topShade: '#d7e3ee', apron: TEAL, apronShade: '#0a5a62', hat: false,
                      face: 'happy', holding: 'none', buttons: true};
const reporterLooks = {seed: 739, hair: '#5c2e4a', top: PINK, topShade: '#b34a6e', apron: null, hat: false,
                       face: 'happy', holding: 'none', buttons: false, longHair: true};
const randyRoom = L.person(randyLooks, [-0.35, 0, -0.45], 1.72, 0.16);
const friendRoom = L.person(friendLooks, [1.05, 0, -0.5], 1.7, 0.16);
const friend2Room = L.person(friend2Looks, [-2.35, 0, -0.5], 1.74, 0.16);
const reporterRoom = L.person(reporterLooks, [2.7, 0, -0.5], 1.62, 0.16);
const randySchool = L.person(randyLooks, [-10.15, 0, -0.45], 1.72, 0.16);
const friendSchool = L.person(friendLooks, [-11.55, 0, -0.5], 1.7, 0.16);
const friend2School = L.person(friend2Looks, [-8.8, 0, -0.45], 1.74, 0.16);
const reporterSchool = L.person(reporterLooks, [-12.7, 0, -0.5], 1.62, 0.16);
const randyLab = L.person(randyLooks, [9.55, 0, -0.45], 1.72, 0.16);
const dementLab = L.person(dementLooks, [11.05, 0, -0.5], 1.76, 0.16);
const navyLab = L.person(navyDocLooks, [12.45, 0, -0.45], 1.72, 0.16);
const friendLab = L.person(friendLooks, [7.85, 0, -0.5], 1.7, 0.16);
const randyHome = L.person(randyLooks, [20.65, 0, -0.4], 1.72, 0.16);
const friendHome = L.person(friendLooks, [18.65, 0, -0.45], 1.7, 0.16);
const reporterHome = L.person(reporterLooks, [22.15, 0, -0.5], 1.62, 0.16);
const dementHome = L.person(dementLooks, [21.55, 0, -0.45], 1.76, 0.16);
const allPeople = [randyRoom, friendRoom, friend2Room, reporterRoom, randySchool, friendSchool, friend2School,
                   reporterSchool, randyLab, dementLab, navyLab, friendLab, randyHome, friendHome, reporterHome, dementHome];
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
// 1 hook: Randy + alarm raksasa + papan
S(1, 0, 1, [-0.5, 1.7, 3.3], [0.45, 1.65, 2.9], [-0.2, 1.45, -0.95], [0.5, 1.45, -1.0], {start: 1.0, creep: 0.12, punches: [[lineAt(1).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(randyRoom, t, {face: 'tired', wave: waveAt(t)}); pose(friendRoom, t, {face: 'shock', phase: 3}); pose(friend2Room, t, {face: 'happy', phase: 5}); });
// 2 zoom monitor 264 jam
S(2, 0, 0.55, [2.55, 1.45, 1.6], [2.95, 1.2, -0.35], [2.7, 1.25, -1.6], [2.85, 1.15, -2.75], {start: 0.9, creep: 0.05, punches: [[lineAt(2).start + 1.6, 0.65, 0.5]]},
  (t) => { pose(reporterRoom, t, {face: 'shock', phase: 4, reach: [2.7, 1.1, -2.5]}); });
S(2, 0.55, 1, [2.95, 1.2, -0.35], [0.1, 1.65, 3.5], [2.85, 1.15, -2.75], [0.1, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(randyRoom, t, {face: 'tired'}); pose(friendRoom, t, {face: 'happy', phase: 3}); });
// 3 perkenalan Randy di sekolah
S(3, 0, 1, [-11.3, 1.65, 3.3], [-10.3, 1.55, 2.9], [-10.9, 1.25, -0.95], [-10.2, 1.25, -0.9], {start: 0.98, creep: 0.12},
  (t) => { pose(randySchool, t, {face: 'happy', wave: waveAt(t)}); pose(friendSchool, t, {face: 'happy', phase: 3}); pose(friend2School, t, {face: 'happy', phase: 5}); });
// 4 lomba sains 1963, trofi
S(4, 0, 1, [-9.5, 1.7, 3.3], [-8.6, 1.6, 2.9], [-9.1, 1.35, -1.0], [-8.4, 1.35, -1.0], {start: 0.96, creep: 0.12, punches: [[lineAt(4).start + 1.8, 0.4, 0.45]]},
  (t) => { pose(friend2School, t, {face: 'happy', phase: 5, reach: [-7.95, 1.6, -2.05]}); pose(randySchool, t, {face: 'happy'}); });
// 5 rekor lama 260 zoom monitor + radio
S(5, 0, 0.55, [-12.15, 2.25, 1.7], [-12.6, 2.45, -0.35], [-12.3, 2.15, -1.6], [-12.5, 2.45, -2.8], {start: 0.9, creep: 0.05, punches: [[lineAt(5).start + 1.6, 0.65, 0.5]]},
  (t) => { pose(reporterSchool, t, {face: 'shock', phase: 4, reach: [-12.45, 2.3, -2.55]}); });
S(5, 0.55, 1, [-12.6, 2.45, -0.35], [-10.4, 1.65, 3.5], [-12.5, 2.45, -2.8], [-10.3, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(randySchool, t, {face: 'smirk'}); pose(friendSchool, t, {face: 'happy', phase: 3}); });
// 6 dua teman bergantian menjaga: jalan
S(6, 0, 1, [-11.9, 1.65, 3.4], [-10.5, 1.55, 3.0], [-11.3, 1.25, -0.95], [-10.2, 1.25, -0.95], {start: 1.0, creep: 0.12},
  (t, k) => { friendSchool.position.x = mix([-12.3], [-11.0], smooth(k))[0];
    pose(friendSchool, t, {face: 'happy', phase: 3, walk: t * 7.5}); pose(randySchool, t, {face: 'happy', wave: waveAt(t) * 0.7}); });
// 7 mencatat semua kejadian: clipboard
S(7, 0, 1, [-9.3, 1.9, 2.6], [-8.5, 1.95, 1.9], [-8.9, 1.7, -1.4], [-8.35, 1.9, -2.2], {start: 0.94, creep: 0.1},
  (t) => { friendSchool.position.x = -11.55; pose(friend2School, t, {face: 'smirk', phase: 5, reach: [-8.2, 2.05, -2.9]}); pose(randySchool, t, {face: 'tired'}); });
// 8 soda, mandi dingin, musik keras: kamar
S(8, 0, 1, [-2.3, 1.65, 3.5], [-1.3, 1.55, 3.1], [-1.9, 1.35, -1.0], [-1.0, 1.35, -0.95], {start: 0.96, creep: 0.12, punches: [[lineAt(8).start + 2.0, 0.4, 0.45]]},
  (t) => { pose(friend2Room, t, {face: 'happy', phase: 5, wave: waveAt(t)}); pose(randyRoom, t, {face: 'tired', tilt: 4}); });
// 9 hari kedua mata sulit fokus
S(9, 0, 1, [-1.2, 1.65, 3.2], [-0.3, 1.55, 2.8], [-0.8, 1.3, -0.9], [0.0, 1.3, -0.9], {start: 0.96, creep: 0.12},
  (t) => { pose(randyRoom, t, {face: 'tired', tilt: 7}); pose(friendRoom, t, {face: 'shock', phase: 3}); });
// 10 hari ketiga suasana hati berubah
S(10, 0, 1, [0.7, 1.65, 3.3], [1.5, 1.55, 2.9], [0.4, 1.25, -0.9], [1.2, 1.25, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(randyRoom, t, {face: 'angry', tilt: 5}); pose(reporterRoom, t, {face: 'shock', phase: 4}); pose(friendRoom, t, {face: 'shock', phase: 3}); });
// 11 hari keempat halusinasi: kalender + bulan
S(11, 0, 1, [-2.4, 1.9, 3.6], [-1.4, 1.8, 3.2], [-2.0, 1.65, -1.2], [-1.1, 1.6, -1.1], {start: 0.94, creep: 0.1, punches: [[lineAt(11).start + 1.8, 0.45, 0.45]]},
  (t) => { pose(randyRoom, t, {face: 'shock', tilt: 8, reach: [-2.6, 2.1, -2.6]}); pose(friend2Room, t, {face: 'shock', phase: 5}); });
// 12 mengira pemain sepak bola: basket lab
S(12, 0, 1, [11.3, 1.7, 3.4], [12.2, 1.6, 3.0], [11.6, 1.35, -1.0], [12.3, 1.4, -1.1], {start: 0.96, creep: 0.12},
  (t) => { pose(randyLab, t, {face: 'happy', wave: waveAt(t)}); pose(navyLab, t, {face: 'shock', phase: 6}); pose(dementLab, t, {face: 'smirk', phase: 2}); });
// 13 peneliti Stanford datang
S(13, 0, 1, [10.2, 1.65, 3.3], [11.1, 1.55, 2.9], [10.6, 1.25, -0.95], [11.2, 1.25, -0.9], {start: 0.96, creep: 0.12},
  (t, k) => { dementLab.position.x = mix([12.1], [11.05], smooth(k))[0];
    pose(dementLab, t, {face: 'smirk', phase: 2, walk: t * 7}); pose(randyLab, t, {face: 'tired'}); });
// 14 dokter angkatan laut memeriksa: zoom EEG
S(14, 0, 0.55, [9.75, 1.95, 2.1], [10.25, 2.05, 0.25], [9.9, 1.85, -1.5], [10.15, 2.02, -2.85], {start: 0.9, creep: 0.05, punches: [[lineAt(14).start + 1.6, 0.65, 0.5]]},
  (t) => { dementLab.position.x = 11.05; pose(navyLab, t, {face: 'happy', phase: 6, reachL: [10.3, 1.9, -2.6]}); });
S(14, 0.55, 1, [10.25, 2.05, 0.25], [10.6, 1.65, 3.5], [10.15, 2.02, -2.85], [10.5, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(randyLab, t, {face: 'tired'}); pose(dementLab, t, {face: 'happy', phase: 2}); });
// 15 pinball + basket supaya tidak tertidur
S(15, 0, 1, [7.6, 1.75, 3.2], [8.6, 1.65, 2.8], [8.0, 1.45, -1.1], [8.7, 1.45, -1.1], {start: 0.96, creep: 0.12},
  (t) => { pose(friendLab, t, {face: 'happy', phase: 3, reach: [8.3, 1.25, -1.75]}); pose(randyLab, t, {face: 'tired'}); });
// 16 hari kesepuluh menang pinball
S(16, 0, 1, [8.9, 1.7, 3.2], [9.8, 1.6, 2.8], [9.2, 1.35, -1.0], [9.9, 1.35, -0.95], {start: 0.97, creep: 0.12, punches: [[lineAt(16).start + 2.2, 0.45, 0.45]]},
  (t) => { pose(randyLab, t, {face: 'happy', wave: waveAt(t)}); pose(dementLab, t, {face: 'shock', phase: 2}); pose(friendLab, t, {face: 'happy', phase: 3}); });
// 17 ingatan jangka pendek kacau
S(17, 0, 1, [10.9, 1.65, 3.2], [10.0, 1.55, 2.8], [10.5, 1.3, -0.9], [9.8, 1.3, -0.9], {start: 0.95, creep: 0.12},
  (t) => { pose(randyLab, t, {face: 'tired', tilt: 8}); pose(navyLab, t, {face: 'shock', phase: 6}); });
// 18 hitung mundur dari seratus
S(18, 0, 1, [11.8, 1.65, 3.3], [11.0, 1.55, 2.9], [11.4, 1.25, -0.95], [10.7, 1.25, -0.9], {start: 0.96, creep: 0.12},
  (t) => { pose(dementLab, t, {face: 'smirk', phase: 2, reach: [9.85, 1.6, -0.75]}); pose(randyLab, t, {face: 'tired'}); });
// 19 berhenti di enam puluh lima
S(19, 0, 1, [9.9, 1.65, 3.2], [10.7, 1.55, 2.8], [10.1, 1.3, -0.9], [10.8, 1.3, -0.9], {start: 0.96, creep: 0.12, punches: [[lineAt(19).start + 1.6, 0.45, 0.45]]},
  (t) => { pose(randyLab, t, {face: 'shock', tilt: 9}); pose(dementLab, t, {face: 'shock', phase: 2}); pose(navyLab, t, {face: 'shock', phase: 6}); });
// 20 rekor baru tercipta: crane kamar trofi
S(20, 0, 1, [18.6, 1.6, 3.7], [19.7, 2.2, 3.9], [18.9, 1.4, -1.1], [19.8, 1.85, -1.6], {start: 0.93, creep: 0.08, punches: [[lineAt(20).start + 1.8, 0.45, 0.45]]},
  (t) => { pose(randyHome, t, {face: 'happy', wave: waveAt(t)}); pose(friendHome, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.4)}); pose(reporterHome, t, {face: 'happy', phase: 4}); });
// 21 tidur 14 jam 46 menit: ranjang + Zzz
S(21, 0, 1, [19.0, 1.7, 3.3], [20.0, 1.6, 2.9], [19.4, 1.4, -1.0], [20.2, 1.4, -1.0], {start: 0.95, creep: 0.1},
  (t) => { pose(randyHome, t, {face: 'tired', tilt: 6}); pose(friendHome, t, {face: 'happy', phase: 3}); });
// 22 tidur lagi sepuluh setengah jam, normal: jalan
S(22, 0, 1, [19.3, 1.65, 3.4], [20.6, 1.55, 3.0], [19.7, 1.25, -0.95], [20.8, 1.25, -0.95], {start: 1.0, creep: 0.12},
  (t, k) => { randyHome.position.x = mix([19.7], [20.8], smooth(k))[0];
    pose(randyHome, t, {face: 'happy', walk: t * 7.5, wave: waveAt(t) * 0.6}); pose(dementHome, t, {face: 'happy', phase: 2}); });
// 23 otak mengejar tidur dalam + mimpi: zoom EEG lab
S(23, 0, 0.55, [9.75, 1.95, 2.1], [10.25, 2.05, 0.25], [9.9, 1.85, -1.5], [10.15, 2.02, -2.85], {start: 0.9, creep: 0.05, punches: [[lineAt(23).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(dementLab, t, {face: 'smirk', phase: 2, reach: [10.0, 1.9, -2.6]}); });
S(23, 0.55, 1, [10.25, 2.05, 0.25], [20.2, 1.65, 3.6], [10.15, 2.02, -2.85], [20.2, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { randyHome.position.x = 20.65; pose(randyHome, t, {face: 'happy'}); pose(friendHome, t, {face: 'happy', phase: 3}); });
// 24 Guinness stop 1997 zoom monitor
S(24, 0, 0.55, [21.95, 2.3, 1.8], [22.4, 2.5, -0.3], [22.1, 2.2, -1.5], [22.3, 2.5, -2.8], {start: 0.9, creep: 0.05, punches: [[lineAt(24).start + 1.8, 0.65, 0.5]]},
  (t) => { pose(reporterHome, t, {face: 'shock', phase: 4, reach: [22.15, 2.35, -2.55]}); });
S(24, 0.55, 1, [22.4, 2.5, -0.3], [20.4, 1.65, 3.6], [22.3, 2.5, -2.8], [20.4, 1.3, -0.95], {start: 1.45, creep: -0.5},
  (t) => { pose(randyHome, t, {face: 'smirk'}); pose(dementHome, t, {face: 'happy', phase: 2}); });
// 25 terlalu berbahaya: lebar semua wave
S(25, 0, 1, [20.1, 1.9, 4.6], [20.15, 2.15, 5.1], [20.1, 1.5, -1.2], [20.15, 1.5, -1.2], {start: 0.95, creep: 0.06},
  (t) => { pose(randyHome, t, {face: 'happy', wave: waveAt(t)}); pose(friendHome, t, {face: 'happy', phase: 3, wave: waveAt(t + 0.4)}); pose(dementHome, t, {face: 'happy', phase: 2, wave: waveAt(t + 0.8)}); pose(reporterHome, t, {face: 'happy', phase: 4, wave: waveAt(t + 1.2)}); });

function world(t) {
  for (const c of [clock1, clock2, clock3, clock4]) { c.sec.rotation.z = -t * Math.PI / 30 * 6; c.min.rotation.z = -t * Math.PI / 180; }
  const pulse = 1 + Math.sin(t * 4.2) * 0.03;
  monHours.group.scale.set(pulse, pulse, 1); monOld.group.scale.set(pulse, pulse, 1);
  monEeg.group.scale.set(pulse, pulse, 1); monStop.group.scale.set(pulse, pulse, 1);
  alarm1.min.rotation.z = -t * 2.4; alarm4.min.rotation.z = -t * 1.8;
  alarm1.group.rotation.z = Math.sin(t * 9) * 0.035;
  alarm4.group.rotation.z = Math.sin(t * 7 + 1) * 0.03;
  cal1.rotation.y = Math.sin(t * 1.1) * 0.05;
  note1.position.y = 1.35 + Math.sin(t * 2.2) * 0.14; note1.rotation.z = Math.sin(t * 1.8) * 0.18;
  note2.position.y = 1.75 + Math.cos(t * 1.9) * 0.14; note2.rotation.z = Math.cos(t * 1.6) * 0.18;
  trophyBig.rotation.y = Math.sin(t * 1.3) * 0.16;
  trophy4.rotation.y = Math.sin(t * 1.1 + 2) * 0.16;
  radio.rotation.y = Math.sin(t * 0.9) * 0.04;
  pin.ball.position.set(0.25 + Math.sin(t * 3.1) * 0.3, 1.12 + Math.abs(Math.sin(t * 4.3)) * 0.05, 0.45 - Math.abs(Math.cos(t * 2.2)) * 0.85);
  ball1.position.y = 0.3 + Math.abs(Math.sin(t * 3.4)) * 0.55;
  ball1.rotation.x = t * 2.2;
  hoopUnit.rotation.y = Math.sin(t * 0.8) * 0.03;
  clip2.rotation.z = Math.sin(t * 1.4) * 0.04;
  clip3.rotation.z = Math.cos(t * 1.2) * 0.04;
  shower.position.y = Math.sin(t * 5) * 0.012;
  zzz.position.y = 2.05 + Math.sin(t * 1.6) * 0.12;
  zzz.rotation.z = Math.sin(t * 1.3) * 0.06;
  bed1.position.y = Math.sin(t * 1.8) * 0.012;
  bed4.position.y = Math.sin(t * 1.5 + 1) * 0.012;
  puffs.forEach(o => { const u = o.userData, k = (t * 0.32 + u.ph) % 1;
    o.position.set(u.x + Math.sin(k * 9 + u.ph * 7) * 0.14, u.y + k * u.rise, u.z + Math.cos(k * 7) * 0.05);
    const s = 0.65 + k * 0.7; o.scale.set(s, s, s);
    o.material.opacity = 0.9 * (1 - k * 0.75); });
}
console.log('SCENE BUILT, PLAY');
L.play({seconds: TOTAL, fps: 30, fade: 0.2, shots, captions: CAPTIONS, world});
