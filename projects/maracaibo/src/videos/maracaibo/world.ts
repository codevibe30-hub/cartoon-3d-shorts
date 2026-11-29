// Lake Maracaibo, Venezuela, as one three.js scene for the
// Catatumbo lightning extreme-fact short: a bright violet
// night — graded indigo sky with moon and stars, a teal
// lake, a wooden dock, a palafito stilt village, Andes
// silhouettes — and the CATATUMBO STORM itself: a towering
// cloud over the river mouth at (0,-46) whose seeded
// lightning system (bolt sprites + flash glows + water
// reflections + a violet point light) strikes on a fixed
// schedule, so every parallel render chunk agrees. An old
// sailing ship (shots 5-6) steers by the storm's glow past
// a real lighthouse that stands dark. Layered light rig:
// moon key w/ soft shadows + hemisphere fill + rim + the
// storm's own flickering point light.
import * as THREE from "three";
import { Kit } from "./build";
import { ctex, rep, rng, cloudHD, planksHD, grassHD, stoneHD, roofHD, facadeHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, clamp01, STORM_POS, BOAT_POS, SHIP_POS } from "./story";

export const loadKit = (): Promise<Kit> => Promise.resolve({});

const lam2 = (p: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(p));
const NIGHT_CLOUD = { lit: "#a894d8", mid: "#6a5aa8", shade: "#3d3577" };

// ---------------- painted textures ----------------
/** Sky dome, night: deep indigo zenith melting through
 *  violet to a magenta horizon glow, sprinkled stars and a
 *  bright moon — dramatic but COLOURFUL, never murky. */
const skyTexNight = () => ctex("marSkyNight", 2048, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#141438"); grad.addColorStop(0.4, "#2c2a6e"); grad.addColorStop(0.64, "#4a3f8f");
  grad.addColorStop(0.82, "#7a55ae"); grad.addColorStop(1, "#c97bb0");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 420; i++) {
    const x = r() * 2048, y = Math.pow(r(), 1.35) * 620, s = r() * 2.4 + 0.6;
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`;
    g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
    if (r() < 0.05) { g.fillStyle = "rgba(190,210,255,0.5)"; g.fillRect(x - 6, y - 0.8, 12, 1.6); g.fillRect(x - 0.8, y - 6, 1.6, 12); }
  }
  const mx = 1560, my = 170;
  const halo = g.createRadialGradient(mx, my, 10, mx, my, 240);
  halo.addColorStop(0, "rgba(230,240,255,0.5)"); halo.addColorStop(1, "rgba(230,240,255,0)");
  g.fillStyle = halo; g.fillRect(mx - 250, my - 250, 500, 500);
  g.fillStyle = "#eef4ff"; g.beginPath(); g.arc(mx, my, 58, 0, 7); g.fill();
  g.fillStyle = "rgba(190,205,235,0.5)";
  g.beginPath(); g.arc(mx - 20, my - 12, 13, 0, 7); g.fill();
  g.beginPath(); g.arc(mx + 24, my + 20, 10, 0, 7); g.fill();
  g.beginPath(); g.arc(mx + 12, my - 32, 8, 0, 7); g.fill();
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "230,225,255" : "20,16,50"},${0.02 + r() * 0.03})`; g.fillRect(r() * 2048, r() * 1024, 2.2, 2.2); }
});
/** soft radial glow sprite (lanterns, flashes, moonlight) */
const glowTex = () => ctex("marGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,244,214,1)"); gr.addColorStop(0.18, "rgba(255,226,160,0.75)");
  gr.addColorStop(0.5, "rgba(255,205,120,0.28)"); gr.addColorStop(1, "rgba(255,205,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const glowVioletTex = () => ctex("marGlowViolet", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, "rgba(225,210,255,1)"); gr.addColorStop(0.3, "rgba(180,150,255,0.6)");
  gr.addColorStop(0.65, "rgba(130,100,255,0.25)"); gr.addColorStop(1, "rgba(130,100,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** one lightning bolt: a jagged main channel with branches,
 *  drawn hot-white over a violet halo — 4 seeded variants */
/** Night lake water as a PLAIN colour map (the house
 *  waterMarks texture is an RGB channel-encoded shader
 *  input — never use it as a colour map): deep blue-violet
 *  base, soft pale crest arcs, sparse glint dashes. */
const nightWaterTex = () => ctex("marNightWater", 1024, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#27356b"); grad.addColorStop(0.5, "#212e5e"); grad.addColorStop(1, "#1b2650");
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "140,160,220" : "10,14,40"},${0.03 + r() * 0.04})`; g.fillRect(r() * 1024, r() * 1024, 2.4, 2.4); }
  g.lineCap = "round";
  for (let i = 0; i < 150; i++) {
    const x = r() * 1024, y = r() * 1024, len = 16 + r() * 30;
    g.strokeStyle = `rgba(168,196,238,${0.10 + r() * 0.16})`; g.lineWidth = 2.5 + r() * 2;
    g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x, y - 4 - r() * 4, x + len / 2, y); g.stroke();
  }
  for (let i = 0; i < 42; i++) {
    const x = r() * 1024, y = r() * 1024, len = 30 + r() * 80;
    g.strokeStyle = `rgba(214,232,255,${0.12 + r() * 0.2})`; g.lineWidth = 1.4 + r() * 1.2;
    g.beginPath(); g.moveTo(x - len / 2, y); g.lineTo(x + len / 2, y); g.stroke();
  }
});
const boltTex = (v: number) => ctex(`marBolt${v}`, 256, 1024, (g, r) => {
  const pts: [number, number][] = []; let x = 118 + r() * 20;
  for (let y = 0; y <= 1024; y += 64) { pts.push([x, y]); x += (r() - 0.5) * 56; x = Math.max(30, Math.min(226, x)); }
  const draw = (wdt: number, style: string) => {
    g.strokeStyle = style; g.lineWidth = wdt; g.lineJoin = "round"; g.lineCap = "round";
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
    for (let i = 2; i < pts.length - 2; i++) {
      if (r() < 0.55) {
        const dir = r() < 0.5 ? -1 : 1; let bx = pts[i][0], by = pts[i][1];
        g.beginPath(); g.moveTo(bx, by);
        const segs = 2 + Math.floor(r() * 3);
        for (let sIdx = 0; sIdx < segs; sIdx++) { bx += dir * (14 + r() * 26); by += 26 + r() * 34; g.lineTo(bx, by); }
        g.stroke();
      }
    }
  };
  draw(26, "rgba(150,120,255,0.20)"); draw(11, "rgba(190,175,255,0.55)"); draw(4.5, "rgba(255,255,255,0.98)");
});

// ---------------- lightning schedule (seeded, frame-pure) ----------------
type Strike = { t0: number; dur: number; x: number; z: number; h: number; v: number; p: number; glowOnly: boolean };
const STRIKES: Strike[] = [];
{
  const r = rng(777);
  const add = (t0: number, o: Partial<Strike> = {}) => STRIKES.push({
    t0, dur: 0.16 + r() * 0.16, x: (r() - 0.5) * 11, z: STORM_POS[2] + (r() - 0.5) * 7,
    h: 21 + r() * 6, v: Math.floor(r() * 4), p: 0.85 + r() * 0.45, glowOnly: false, ...o,
  });
  const span = (id: number) => { const s = SHOTS[id - 1]; return [s.a / 30, s.b / 30]; };
  let [a, b] = span(1); for (let t = a + 0.05; t < b - 0.2;) { add(t); t += 0.45 + r() * 0.4; }
  [a, b] = span(2); for (let t = a + 0.3; t < b - 0.2;) { add(t); t += 0.7 + r() * 0.45; }
  [a, b] = span(3); for (let t = a + 0.1; t < b - 0.15;) { add(t, { p: 0.7 + r() * 0.4 }); t += 0.22 + r() * 0.2; }
  [a, b] = span(4);
  for (let t = a + 0.25; t < b - 0.4;) {
    const n = 3 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) add(t + (r() - 0.5) * 0.05, { x: (r() - 0.5) * 17, p: 0.9 + r() * 0.5 });
    t += 1.05 + r() * 0.45;
  }
  [a, b] = span(5); for (let t = a + 0.4; t < b - 0.3;) { add(t, { z: -58, h: 15, p: 0.75, glowOnly: r() < 0.45 }); t += 0.85 + r() * 0.55; }
  [a, b] = span(6); for (let t = a + 0.3; t < b - 0.2;) { add(t); t += 0.6 + r() * 0.45; }
  [a, b] = span(7);
  add(a + 0.18, { x: -1.5, z: -30, h: 30, p: 2.3, dur: 0.42 });
  for (let t = a + 1.6; t < b - 0.4;) { add(t, { p: 0.6 + r() * 0.3 }); t += 1.2 + r() * 0.7; }
}
const strikeEnv = (s: Strike, t: number) => {
  const dt = t - s.t0; if (dt < 0 || dt > s.dur) return 0;
  const decay = Math.pow(1 - dt / s.dur, 1.4);
  const flick = dt < 0.03 ? dt / 0.03 : 0.6 + 0.4 * Math.sin(dt * 150);
  return Math.max(0, Math.min(1.2, decay * flick * s.p));
};

// ---------------- builders ----------------
const woodDark = () => lam2({ color: "#4a3421" });
const makePalm = (s: number, lean: number) => {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * s, 0.2 * s, 3.4 * s, 8), lam2({ color: "#4d3a26" }));
  trunk.position.y = 1.7 * s; trunk.rotation.z = lean; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const fr = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 2.6 * s, 5), lam2({ color: "#2c5d43" }));
    const a = (i / 6) * Math.PI * 2;
    fr.position.set(Math.cos(a) * 0.9 * s - lean * 3, 3.5 * s, Math.sin(a) * 0.9 * s);
    fr.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); g.add(fr);
  }
  return g;
};
const makePalafito = (wall: string, roofC: string, s: number, seed: number) => {
  const g = new THREE.Group();
  for (const [px, pz] of [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.6, 8), woodDark());
    post.position.set(px * s, 0.4, pz * s); post.castShadow = true; g.add(post);
  }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.4 * s, 0.25, 2.8 * s), lam2({ color: "#6b4a2c" }));
  floor.position.y = 1.65; g.add(floor);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(3.0 * s, 1.9 * s, 2.4 * s),
    lam2({ map: facadeHD("marPal" + seed, 2, 1, { wall, shutter: "#3d5a78", door: true }), color: "#aebadd" }));
  walls.position.y = 2.7; walls.castShadow = true; g.add(walls);
  const roofM = new THREE.Mesh(new THREE.ConeGeometry(2.6 * s, 1.5 * s, 4), lam2({ map: roofHD(roofC), color: "#8d99c4" }));
  roofM.position.y = 4.4; roofM.rotation.y = Math.PI / 4; g.add(roofM);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62 * s, 0.62 * s), new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
  win.position.set(0.7 * s, 2.8, 1.21 * s); g.add(win);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
  gl.position.set(0.7 * s, 2.8, 1.6 * s); gl.scale.setScalar(1.1 * s); gl.layers.set(NOINK); g.add(gl);
  return g;
};
const makeRidge = (s: number, col: string, seed: number) => {
  const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), lam2({ color: col }));
    const wdt = (7 + r() * 6) * s, hgt = (3.2 + r() * 2.6) * s;
    m.scale.set(wdt, hgt, wdt * 0.45);
    m.position.set((i - 2) * 8.5 * s, -hgt * 0.22, (r() - 0.5) * 5);
    g.add(m);
  }
  return g;
};
const makeBoat = () => {
  const g = new THREE.Group();
  const plankT = rep(planksHD(), 2, 2);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 3.6), lam2({ map: plankT, color: "#7a5a36" }));
  hull.position.y = 0.32; hull.castShadow = true; g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.1, 4), lam2({ map: plankT, color: "#7a5a36" }));
  bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(0, 0.32, -2.25); g.add(bow);
  for (const bz of [-0.7, 0.8]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.5), lam2({ color: "#6b4a2c" }));
    bench.position.set(0, 0.55, bz); g.add(bench);
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 8), woodDark());
  pole.position.set(0.7, 1.1, -1.5); g.add(pole);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.26), new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
  lamp.position.set(0.7, 1.95, -1.5); g.add(lamp);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
  gl.position.set(0.7, 1.95, -1.5); gl.scale.setScalar(1.05); gl.layers.set(NOINK); g.add(gl);
  return g;
};
const makeShip = () => {
  const g = new THREE.Group();
  const plankT = rep(planksHD(), 3, 3);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 6.6), lam2({ map: plankT, color: "#5d4126" }));
  hull.position.y = 0.55; hull.castShadow = true; g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.0, 4), lam2({ map: plankT, color: "#5d4126" }));
  bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(0, 0.55, -4.2); g.add(bow);
  const deckM = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 6.4), lam2({ map: plankT, color: "#8a6a44" }));
  deckM.position.y = 1.12; g.add(deckM);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.2, 6.64), lam2({ color: "#c8553c" }));
  stripe.position.y = 0.92; g.add(stripe);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.6, 8), woodDark());
  mast.position.set(0, 3.9, -0.6); g.add(mast);
  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.9, 8), woodDark());
  yard.rotation.z = Math.PI / 2; yard.position.set(0, 5.6, -0.6); g.add(yard);
  const sailShape = new THREE.Shape(); sailShape.moveTo(0, 0); sailShape.lineTo(0, 4.3); sailShape.lineTo(2.5, 0.4); sailShape.lineTo(0, 0);
  const sailMain = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), lam2({ color: "#f2e8d5", side: THREE.DoubleSide }));
  sailMain.position.set(0.05, 1.35, -0.55); g.add(sailMain);
  const foreShape = new THREE.Shape(); foreShape.moveTo(0, 0); foreShape.lineTo(0, 3.3); foreShape.lineTo(-1.9, 0.3); foreShape.lineTo(0, 0);
  const sailFore = new THREE.Mesh(new THREE.ShapeGeometry(foreShape), lam2({ color: "#e8dcc4", side: THREE.DoubleSide }));
  sailFore.position.set(-0.05, 1.35, -0.65); g.add(sailFore);
  const stern = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.8), lam2({ color: "#6b4a2c" }));
  stern.position.set(0, 1.6, 3.1); g.add(stern);
  const sLamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.26), new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
  sLamp.position.set(0, 2.35, 3.2); g.add(sLamp);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
  gl.position.set(0, 2.35, 3.2); gl.scale.setScalar(1.15); gl.layers.set(NOINK); g.add(gl);
  return { g, sailMain, sailFore };
};
const makeLighthouse = () => {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 10), lam2({ color: "#3a4266" }));
  rock.scale.set(1.3, 0.5, 1.1); rock.position.y = -0.4; g.add(rock);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.35, 1.2, 12), lam2({ map: rep(stoneHD(), 2, 1), color: "#7d86a8" }));
  base.position.y = 0.9; g.add(base);
  const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.0, 2.6, 12), lam2({ color: "#d8dce8" }));
  seg1.position.y = 2.8; seg1.castShadow = true; g.add(seg1);
  const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 2.6, 12), lam2({ color: "#8e2f26" }));
  seg2.position.y = 5.4; g.add(seg2);
  const seg3 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 2.2, 12), lam2({ color: "#d8dce8" }));
  seg3.position.y = 7.8; g.add(seg3);
  const lampRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.0, 8), lam2({ color: "#232838" }));
  lampRoom.position.y = 9.35; g.add(lampRoom);
  const roofL = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.0, 8), lam2({ color: "#2c3247" }));
  roofL.position.y = 10.35; g.add(roofL);
  return g;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private stormLight: THREE.PointLight;
  private fog = new THREE.Fog("#252f5c", 48, 384);
  private sky: THREE.Mesh;
  private skyGolden = false;
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private clouds: THREE.Sprite[] = [];
  private cloudBase: { x: number; y: number; z: number; sp: number }[] = [];
  private waterTex: THREE.Texture;
  private tower = new THREE.Group();
  private towerGlow: THREE.Sprite;
  private stormGlowWater: THREE.Mesh;
  private lanternGlows: THREE.Sprite[] = [];
  private glints: THREE.Sprite[] = [];
  private boltPool: THREE.Sprite[] = [];
  private flashPool: THREE.Sprite[] = [];
  private waterPool: THREE.Mesh[] = [];
  private boat = makeBoat();
  private shipG: THREE.Group; private sailMain: THREE.Mesh; private sailFore: THREE.Mesh;

  constructor(_kit: Kit) {
    const R = this.root;
    const r = rng(1492);
    // ---- light rig ----
    this.hemi = new THREE.HemisphereLight("#4a6db3", "#1d2a3d", 0.55);
    this.sun = new THREE.DirectionalLight("#bcd2ff", 1.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.rim = new THREE.DirectionalLight("#ffd9b0", 0.35);
    this.stormLight = new THREE.PointLight("#b9a8ff", 0, 110, 1.6);
    this.stormLight.position.set(STORM_POS[0], 15, STORM_POS[2] + 2);
    R.add(this.hemi, this.sun, this.sun.target, this.rim, this.rim.target, this.stormLight);
    // ---- backdrop dome ----
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(680, 28, 18),
      new THREE.MeshBasicMaterial({ map: skyTexNight(), side: THREE.BackSide, fog: false }));
    this.sky.layers.set(NOINK); R.add(this.sky);
    // ---- drifting layered clouds (violet night palette) ----
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudHD(37 + i * 7, NIGHT_CLOUD), transparent: true, depthWrite: false, opacity: 0.85 }));
      const bx = -90 + r() * 180, by = 24 + r() * 26, bz = -130 + r() * 80;
      sp.position.set(bx, by, bz);
      const w = 26 + r() * 30;
      sp.scale.set(w, w * 0.42, 1); sp.layers.set(NOINK);
      R.add(sp); this.clouds.push(sp);
      this.cloudBase.push({ x: bx, y: by, z: bz, sp: 0.24 + r() * 0.3 });
    }
    // ---- the lake ----
    this.waterTex = rep(nightWaterTex(), 9, 9);
    this.waterTex.wrapS = THREE.RepeatWrapping; this.waterTex.wrapT = THREE.RepeatWrapping;
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(240, 130), lam2({ map: this.waterTex, color: "#7d94c8" }));
    lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0, -45); lake.receiveShadow = true; R.add(lake);
    this.stormGlowWater = new THREE.Mesh(new THREE.PlaneGeometry(46, 30),
      new THREE.MeshBasicMaterial({ map: glowVioletTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.15 }));
    this.stormGlowWater.rotation.x = -Math.PI / 2; this.stormGlowWater.position.set(0, 0.07, -45);
    this.stormGlowWater.layers.set(NOINK); R.add(this.stormGlowWater);
    // ---- shore + dock ----
    const shore = new THREE.Mesh(new THREE.BoxGeometry(240, 1.2, 12), lam2({ map: rep(grassHD(), 8, 3), color: "#5d7d5a" }));
    shore.position.set(0, -0.1, 12); shore.receiveShadow = true; R.add(shore);
    const dock = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.36, 5.6), lam2({ map: rep(planksHD(), 3, 3), color: "#9a7a52" }));
    deck.position.y = 0.92; deck.castShadow = true; deck.receiveShadow = true; dock.add(deck);
    for (const [px, pz] of [[-3.4, -2.4], [3.4, -2.4], [-3.4, 2.4], [3.4, 2.4], [0, -2.4], [0, 2.4]] as const) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.2, 8), woodDark());
      post.position.set(px, 0, pz); dock.add(post);
    }
    for (const lx of [-3.1, 3.1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.3, 8), woodDark());
      pole.position.set(lx, 2.2, -2.2); dock.add(pole);
      const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.34), new THREE.MeshBasicMaterial({ color: "#ffd98a" }));
      lampBox.position.set(lx, 3.45, -2.2); dock.add(lampBox);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.75 }));
      gl.position.set(lx, 3.45, -2.2); gl.scale.setScalar(1.3); gl.layers.set(NOINK); dock.add(gl); this.lanternGlows.push(gl);
    }
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), lam2({ map: rep(planksHD(), 1, 1), color: "#8a6a44" }));
    crate1.position.set(-2.9, 1.55, 1.9); crate1.rotation.y = 0.4; crate1.castShadow = true; dock.add(crate1);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.85, 10), lam2({ color: "#6b4a2c" }));
    barrel.position.set(3.0, 1.52, 1.8); dock.add(barrel);
    dock.position.set(0, 0, 6.2); R.add(dock);
    // ---- palms on the shore ----
    for (const [x, z, s, lean] of [[-5.6, 8.6, 1.15, 0.1], [6.1, 9.4, 0.95, -0.13], [-8.2, 10.5, 0.8, 0.06]] as const) {
      const palm = makePalm(s, lean); palm.position.set(x, 0.4, z); R.add(palm);
    }
    // ---- palafito stilt village ----
    const palSpecs: [number, number, string, string, number][] = [
      [-6.4, -13, "#e8b4a0", "#b0503c", 1.0], [-7.6, -21, "#a8d8c8", "#3c7a68", 1.15],
      [-6.8, -29, "#f2d492", "#b0783c", 1.3], [7.2, -17, "#b8c8ec", "#4a5a9e", 1.1], [8.0, -26, "#e8a8c0", "#8e4a6a", 1.25],
    ];
    palSpecs.forEach(([x, z, wall, roofC, s], i) => { const p = makePalafito(wall, roofC, s, i + 1); p.position.set(x, 0, z); R.add(p); });
    // ---- Andes ridges ----
    const ridgeSpecs: [number, number, number, string, number][] = [
      [-36, -52, 1.5, "#232a52", 11], [37, -54, 1.6, "#262e5e", 23], [-14, -66, 1.8, "#1d2450", 37], [18, -68, 1.9, "#202858", 41],
    ];
    for (const [x, z, s, col, seed] of ridgeSpecs) { const rd = makeRidge(s, col, seed); rd.position.set(x, 0, z); R.add(rd); }
    // ---- the storm tower ----
    {
      const rr = rng(99);
      for (let i = 0; i < 15; i++) {
        const yy = 7 + i * 1.55, rad = i < 3 ? 5 + i : 8 + Math.sin(i * 0.7) * 2.5 + (i > 11 ? (i - 11) * 3.4 : 0);
        const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudHD(300 + i, NIGHT_CLOUD), transparent: true, depthWrite: false, opacity: 0.96 }));
        spr.position.set((rr() - 0.5) * 5, yy, (rr() - 0.5) * 3);
        spr.scale.set(rad * 2.1, rad * 1.05, 1); spr.layers.set(NOINK);
        this.tower.add(spr);
      }
    }
    this.tower.position.set(STORM_POS[0], 0, STORM_POS[2]); R.add(this.tower);
    this.towerGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowVioletTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.12, fog: false }));
    this.towerGlow.position.set(0, 15, -47); this.towerGlow.scale.set(62, 44, 1); this.towerGlow.layers.set(NOINK); R.add(this.towerGlow);
    // ---- lightning pools ----
    const boltTexs = [boltTex(1), boltTex(2), boltTex(3), boltTex(4)];
    for (let i = 0; i < 10; i++) {
      const bSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: boltTexs[i % 4], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      bSpr.layers.set(NOINK); R.add(bSpr); this.boltPool.push(bSpr);
      const fSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowVioletTex(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      fSpr.layers.set(NOINK); R.add(fSpr); this.flashPool.push(fSpr);
      const wPln = new THREE.Mesh(new THREE.PlaneGeometry(11, 20),
        new THREE.MeshBasicMaterial({ map: glowVioletTex(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      wPln.rotation.x = -Math.PI / 2; wPln.layers.set(NOINK); R.add(wPln); this.waterPool.push(wPln);
    }
    // ---- water glints ----
    {
      const rr = rng(31);
      for (let i = 0; i < 34; i++) {
        const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2, color: "#aFC4ee" }));
        spr.position.set((rr() - 0.5) * 55, 0.12, -4 - rr() * 52);
        spr.scale.set(1.6 + rr() * 2.2, 0.5 + rr() * 0.5, 1); spr.layers.set(NOINK);
        R.add(spr); this.glints.push(spr);
      }
    }
    // ---- boat, ship, lighthouse ----
    R.add(this.boat);
    const shipParts = makeShip();
    this.shipG = shipParts.g; this.sailMain = shipParts.sailMain; this.sailFore = shipParts.sailFore;
    R.add(this.shipG);
    const lh = makeLighthouse(); lh.position.set(4.0, 0, -13); R.add(lh);
  }

  private shotSun(id: number, s: ShotDef, Lp: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(Lp.az), el = THREE.MathUtils.degToRad(Lp.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    v.y = Math.max(v.y, 0.34);
    v.normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tt = s.tau(t), Lp = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = new THREE.Vector3(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
    this.rim.position.set(focus.x - 55, focus.y + 34, focus.z - 75);
    this.rim.target.position.copy(focus);
    this.rim.intensity = 0.35;
    TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
    CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    untone(Lp.fog, this.fog.color);
    this.fog.near = Lp.fogNear * 1.6; this.fog.far = Lp.fogFar * 1.6;
    scene.fog = this.fog; scene.background = null;
    this.sky.visible = true;
    // ---- STANDAR GERAK: everything that should move, moves ----
    for (let i = 0; i < this.clouds.length; i++) {
      const b = this.cloudBase[i], sp = this.clouds[i];
      sp.position.x = b.x + ((tt * b.sp) % 26);
      sp.position.y = b.y + Math.sin(tt * 0.11 + i * 1.7) * 0.5;
    }
    this.waterTex.offset.set(0, (t * 0.006) % 1);
    this.tower.rotation.y = Math.sin(t * 0.11) * 0.05;
    this.lanternGlows.forEach((gl, i) => { (gl.material as THREE.SpriteMaterial).opacity = 0.42 + Math.sin(t * 9 + i * 2.4) * 0.06; });
    this.glints.forEach((spr, i) => { (spr.material as THREE.SpriteMaterial).opacity = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * (1.3 + (i % 5) * 0.23) + i * 1.93)); });
    // boat + ship placement (positions MUST match cast.ts)
    const boatAmp = id === 3 ? 1.9 : 1;
    if (id === 2 || id === 3) {
      const bp = BOAT_POS[id];
      this.boat.visible = true;
      this.boat.position.set(bp[0], 0.1 + Math.sin(t * (id === 2 ? 1.25 : 1.7)) * (id === 2 ? 0.07 : 0.09 * boatAmp), bp[2]);
      this.boat.rotation.set(Math.sin(t * 1.45) * 0.028 * boatAmp, 0.12, Math.sin(t * 1.1) * 0.04 * boatAmp);
    } else this.boat.visible = false;
    if (id === 5 || id === 6) {
      const sp2 = SHIP_POS[id];
      this.shipG.visible = true;
      this.shipG.position.set(sp2[0], 0.12 + Math.sin(t * (id === 5 ? 1.2 : 1.05)) * 0.08, sp2[2]);
      this.shipG.rotation.set(Math.sin(t * 0.95 + 1) * 0.02, id === 6 ? 0.35 : 0.08, Math.sin(t * 0.85) * 0.03);
    } else this.shipG.visible = false;
    this.sailMain.rotation.y = Math.sin(t * 1.6) * 0.07;
    this.sailFore.rotation.y = Math.sin(t * 1.6 + 0.8) * 0.09;
    // ---- lightning ----
    let maxEnv = 0;
    const active: { s: Strike; e: number }[] = [];
    for (const st of STRIKES) { const e = strikeEnv(st, t); if (e > 0.01) { active.push({ s: st, e }); if (e > maxEnv) maxEnv = e; } }
    active.sort((a2, b2) => b2.e - a2.e);
    const boltTexs = [boltTex(1), boltTex(2), boltTex(3), boltTex(4)];
    for (let i = 0; i < 10; i++) {
      const bm = this.boltPool[i].material as THREE.SpriteMaterial;
      const fm = this.flashPool[i].material as THREE.SpriteMaterial;
      const wm = this.waterPool[i].material as THREE.MeshBasicMaterial;
      if (i < active.length) {
        const { s: st, e } = active[i];
        if (!st.glowOnly) {
          bm.map = boltTexs[st.v]; bm.opacity = Math.min(1, e); bm.needsUpdate = true;
          this.boltPool[i].position.set(st.x, st.h / 2 + 1, st.z);
          this.boltPool[i].scale.set(st.h * 0.44, st.h, 1);
        } else bm.opacity = 0;
        fm.opacity = 0.5 * e; this.flashPool[i].position.set(st.x, st.h * 0.55, st.z + 2); this.flashPool[i].scale.setScalar(24 + st.p * 10);
        wm.opacity = 0.5 * e; this.waterPool[i].position.set(st.x, 0.07, st.z); this.waterPool[i].scale.setScalar(0.8 + st.p * 0.35);
      } else { bm.opacity = 0; fm.opacity = 0; wm.opacity = 0; }
    }
    (this.towerGlow.material as THREE.SpriteMaterial).opacity = 0.11 + 0.34 * Math.min(1.2, maxEnv) + Math.sin(t * 0.8) * 0.015;
    (this.stormGlowWater.material as THREE.MeshBasicMaterial).opacity = 0.13 + 0.3 * Math.min(1.2, maxEnv);
    this.stormLight.intensity = 26 + maxEnv * 210;
    // ---------------- cast + effects ----------------
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const dir = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1);
    const st2 = stage(id, t, { pos: cam.position, right, dir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st2.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(p.pitch ?? 0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = true;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st2.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
