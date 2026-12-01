// Nikah Anime, Jepang, as one three.js scene
// for the Nikah Anime short — the SAMPLE style
// (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Japan day,
// and a GIANT Miku doll in a white wedding
// dress on the chapel altar — a groom in a
// white tuxedo holding a leek bouquet. Seven
// sets along X over one town: A the chapel
// garden + altar with the GIANT doll (0), B
// the ceremony aisle (-30), C the reception
// garden (+30), D the altar close-up (+60),
// E the city hall plaza (+90), F the home
// porch, golden evening (+120), G the snowy
// Sapporo street (+150). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered hills, Japanese houses with
// tiled roofs, sakura trees, and paved
// streets. NO square plane ever reads as a
// floating rectangle: the chapel is a full 3D
// building, the altar a full arch + table, the
// certificate hangs on a real house wall —
// never a bare vertical plane.
// Miku is drawn as a GENERIC doll/hologram
// (twin-tail turquoise hair, white dress) —
// no official design, no logos, no trademarks;
// her name lives only in the VO/subtitles.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GROUND_Y } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// sky dome texture: a SATURATED blue
// (the pale preset colours wash out to white
// on camera — the Bengkala pale-sky defect — so
// the stops are forced deep blue here)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#1e63c8"), 0.8), hor = untone(Lp.hor).lerp(new THREE.Color("#8ab8e8"), 0.7);
  const mid = untone(Lp.sky).lerp(new THREE.Color("#4a90d9"), 0.65);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${mid.getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};
// golden sky: warm sunset/sunrise, so shots 6-7 read as real
// golden hour, not a blue day
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a4a72");
  gr.addColorStop(0.55, "#c98a7a");
  gr.addColorStop(0.78, "#ffd08a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});

// pavement: light grey sidewalk speckle (the town ground)
const paveTex = () => ctex("paveHD", 512, 512, (g, r) => {
  g.fillStyle = "#b8b4a8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 50 | 0},${115 + r() * 50 | 0},${105 + r() * 40 | 0},${0.15 + r() * 0.3})` : `rgba(${200 + r() * 40 | 0},${195 + r() * 40 | 0},${185 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 2 + r() * 6);
  }
  for (let i = 0; i < 8; i++) {
    g.fillStyle = `rgba(90,88,80,${0.25 + r() * 0.2})`;
    g.fillRect(0, r() * 512, 512, 2);
  }
});
// asphalt: dark road with a pale centre dash
const roadTex = () => ctex("roadHD", 256, 256, (g, r) => {
  g.fillStyle = "#4a4a50"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(${60 + r() * 50 | 0},${60 + r() * 50 | 0},${66 + r() * 50 | 0},${0.12 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
// house wall: warm cream plaster
const wallTex = () => ctex("wallHD", 256, 256, (g, r) => {
  g.fillStyle = "#f0e8d8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 800; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${185 + r() * 35 | 0},${160 + r() * 30 | 0},${0.08 + r() * 0.14})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 3);
  }
});
// roof tiles: blue-grey rows
const tileTex = () => ctex("tileHD", 256, 256, (g, r) => {
  g.fillStyle = "#4a5a6e"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) { g.fillStyle = "rgba(20,26,36,0.6)"; g.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${70 + r() * 40 | 0},${90 + r() * 40 | 0},${110 + r() * 40 | 0},${0.1 + r() * 0.18})`;
    g.fillRect(r() * 256, r() * 256, 6 + r() * 14, 2);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// the marriage certificate: a framed paper with a gold
// border, text lines and a red round seal — a REAL prop
// on a real house wall, not a claim board
const certTex = () => ctex("certMarriage", 256, 320, (g) => {
  g.fillStyle = "#fffdf5"; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = "#c9a227"; g.lineWidth = 10; g.strokeRect(10, 10, 236, 300);
  g.strokeStyle = "#c9a227"; g.lineWidth = 3; g.strokeRect(22, 22, 212, 276);
  g.fillStyle = "#33333a"; g.textAlign = "center";
  g.font = "bold 26px sans-serif"; g.fillText("MARRIAGE", 128, 70);
  g.font = "bold 22px sans-serif"; g.fillText("CERTIFICATE", 128, 100);
  g.fillStyle = "#8a8a90";
  for (let i = 0; i < 5; i++) g.fillRect(48, 130 + i * 24, 160, 4);
  g.fillStyle = "#c0353a";
  g.beginPath(); g.arc(196, 258, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fffdf5"; g.font = "bold 16px sans-serif"; g.fillText("認", 196, 264);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Group; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xb8d0ec, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private skyDayTex!: T.Texture;
  private skyGoldenTex!: T.Texture;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private leaves: Leaf[] = [];
  private sways: Sway[] = [];
  private bobs: Bob[] = [];
  private drivers: Driver[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const paveM = lam2(rep(paveTex(), 6, 6), "#b8b4a8", { rough: 1 });
    const roadM = lam2(rep(roadTex(), 4, 1), "#4a4a50", { rough: 1 });
    const wallM = lam2(rep(wallTex(), 1, 1), "#f0e8d8", { rough: 1 });
    const wallBlueM = lam2(rep(wallTex(), 1, 1), "#b8c8d8", { rough: 1 });
    const wallPinkM = lam2(rep(wallTex(), 1, 1), "#e8c8c0", { rough: 1 });
    const tileM = lam2(rep(tileTex(), 2, 2), "#4a5a6e", { rough: 1 });
    const tileBrownM = lam2(rep(tileTex(), 2, 2), "#7a5a4a", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM1 = lam2(null, "#2c7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#3a9a4a", { rough: 1 });
    const leafM3 = lam2(null, "#4ab85a", { rough: 1 });
    const sakuraM1 = lam2(null, "#e89ab0", { rough: 1 });
    const sakuraM2 = lam2(null, "#f2b8c8", { rough: 1 });
    const sakuraM3 = lam2(null, "#f8d0da", { rough: 1 });
    const hillM = lam2(null, "#3a7a5a", { rough: 1 });
    const hillFarM = lam2(null, "#5a8ab0", { rough: 1 });
    const snowM = lam2(null, "#f4f8ff", { rough: 1 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const redM = lam2(null, "#c0353a", { rough: 0.8 });
    const greenM = lam2(null, "#3a8a4a", { rough: 0.8 });
    const leekM = lam2(null, "#4a9a3a", { rough: 0.8 });
    const dressM = lam2(null, "#fdfbf5", { rough: 0.7 });
    const hairM = lam2(null, "#39c5bb", { rough: 0.7 });
    const skinM = lam2(null, "#f5c9a0", { rough: 0.8 });
    const columnM = lam2(null, "#e8e4da", { rough: 1 });
    const woodM = lam2(null, "#8a6a42", { rough: 1 });
    const benchM = lam2(null, "#8a6a42", { rough: 1 });
    const poleM = lam2(null, "#4a4a50", { rough: 1 });
    const cakeM = lam2(null, "#fff8f0", { rough: 0.7 });
    const glassM = new T.MeshLambertMaterial({ color: "#a8d8e8", transparent: true, opacity: 0.35, side: T.DoubleSide });
    const holoM = new T.MeshBasicMaterial({ color: "#39c5bb", transparent: true, opacity: 0.85 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — warm FRONT sun (day preset az 150 / el 34)
    this.hemi = new T.HemisphereLight(0xdcecff, 0x8aa86a, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff3e0, 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0x9fd4ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffe0b0, 8, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };
    // a distant hill: layered green cone with a lighter cap
    const hill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 8), hillM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(rad * 0.45, h * 0.4, 8), leafM2);
      cap.position.y = h * 0.8; cap.castShadow = true; g.add(cap);
      return g;
    };
    // a snowy mountain far behind the Sapporo set: a big blue cone with a snow cap
    const fuji = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(24, 30, 8), hillFarM);
      cone.position.y = 15; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(9, 11, 8), snowM);
      cap.position.y = 25; g.add(cap);
      return g;
    };
    // a street tree: trunk + three layered leaf cones (never a flat circle)
    const cityTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.24 * s, 1.8 * s, 7), trunkM);
      trunk.position.y = 0.9 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.5 * s, 2.6 * s, 8), leafM1);
      c1.position.y = 2.6 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(1.15 * s, 2.2 * s, 8), leafM2);
      c2.position.y = 3.9 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.8 * s, 8), leafM3);
      c3.position.y = 5.0 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a sakura tree: same shape, pink blossom layers
    const sakuraTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.24 * s, 1.8 * s, 7), trunkM);
      trunk.position.y = 0.9 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.6 * s, 2.4 * s, 8), sakuraM1);
      c1.position.y = 2.6 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(1.25 * s, 2.0 * s, 8), sakuraM2);
      c2.position.y = 3.8 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.85 * s, 1.6 * s, 8), sakuraM3);
      c3.position.y = 4.9 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // a snow tree for Sapporo: trunk + white-capped cones
    const snowTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.24 * s, 1.8 * s, 7), trunkM);
      trunk.position.y = 0.9 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.5 * s, 2.6 * s, 8), leafM1);
      c1.position.y = 2.6 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(1.15 * s, 2.2 * s, 8), snowM);
      c2.position.y = 3.9 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.8 * s, 8), snowM);
      c3.position.y = 5.0 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a Japanese house: plaster body + tiled gable roof + windows + door
    const jpHouse = (parent: THREE.Object3D, x: number, z: number, w = 6, s = 1, wall = wallM, roof = tileM) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(wall, w, 2.6, 4.0, 0, 1.3, 0, g);
      const roofShape = new T.Shape();
      roofShape.moveTo(-2.9, 0); roofShape.lineTo(2.9, 0); roofShape.lineTo(0, 1.7); roofShape.closePath();
      const roofGeo = new T.ExtrudeGeometry(roofShape, { depth: w + 0.6, bevelEnabled: false });
      roofGeo.translate(0, 0, -(w + 0.6) / 2);
      const rf = new T.Mesh(roofGeo, roof);
      rf.rotation.y = Math.PI / 2;
      rf.position.set(0, 2.6, 0); rf.castShadow = true; g.add(rf);
      // door + windows on the front face
      box(darkM, 0.9, 1.7, 0.1, -w / 2 + 1.2, 0.85, 2.02, g);
      for (const wx of [-w / 2 + 3.0, w / 2 - 1.2]) {
        box(darkM, 1.1, 0.9, 0.08, wx, 1.6, 2.02, g);
        box(whiteM, 1.2, 0.08, 0.06, wx, 2.08, 2.04, g);
      }
      return g;
    };
    // THE CHAPEL (shots 1-2): a white wedding chapel —
    // a wide plaster body, a tall gable, a steeple
    // tower with a cross, arched stained-glass
    // windows set INTO the wall (coloured boxes,
    // never bare planes), double doors. A full 3D
    // building, never a flat backdrop.
    const chapel = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(wallM, 12, 4.5, 6, 0, 2.25, 0, g);
      const roofShape = new T.Shape();
      roofShape.moveTo(-6.6, 0); roofShape.lineTo(6.6, 0); roofShape.lineTo(0, 3.0); roofShape.closePath();
      const roofGeo = new T.ExtrudeGeometry(roofShape, { depth: 6.6, bevelEnabled: false });
      roofGeo.translate(0, 0, -3.3);
      const rf = new T.Mesh(roofGeo, tileM);
      rf.rotation.y = Math.PI / 2;
      rf.position.set(0, 4.5, 0); rf.castShadow = true; g.add(rf);
      // steeple tower + cross
      box(wallM, 1.6, 3.2, 1.6, 0, 7.2, 0, g);
      const spire = new T.Mesh(new T.ConeGeometry(1.15, 2.2, 4), tileM);
      spire.position.y = 9.9; spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      box(goldM, 0.08, 0.9, 0.08, 0, 11.4, 0, g);
      box(goldM, 0.5, 0.08, 0.08, 0, 11.4, 0, g);
      // arched stained-glass windows (coloured glass boxes proud of the wall)
      for (const wx of [-4.2, -2.4, 2.4, 4.2]) {
        const glass = new T.MeshLambertMaterial({ color: wx < 0 ? "#7ab8e8" : "#e89ab0" });
        box(glass, 0.9, 2.0, 0.12, wx, 2.4, 3.02, g);
        box(goldM, 1.0, 0.1, 0.14, wx, 3.45, 3.02, g);
      }
      // double doors
      box(darkM, 2.0, 2.8, 0.12, 0, 1.4, 3.02, g);
      box(goldM, 0.08, 2.8, 0.14, 0, 1.4, 3.04, g);
      return g;
    };
    // THE ALTAR (shots 1, 2, 4): a white altar table
    // + a flower arch (two columns + a top beam +
    // flower balls) + candles. The doll stands on
    // the low platform in front of it.
    const altar = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(whiteM, 3.2, 0.3, 1.2, 0, 0.15, 0, g);
      box(whiteM, 2.6, 0.9, 0.9, 0, 0.75, 0, g);
      for (const sx of [-1.7, 1.7]) {
        const col = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 3.4, 8), columnM);
        col.position.set(sx, 1.7, 0); col.castShadow = true; g.add(col);
        const ball = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), sakuraM2);
        ball.position.set(sx, 3.55, 0); ball.castShadow = true; g.add(ball);
      }
      box(columnM, 3.9, 0.18, 0.18, 0, 3.4, 0, g);
      for (const sx of [-1.2, 1.2]) {
        const ball = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), sakuraM1);
        ball.position.set(sx, 3.55, 0); ball.castShadow = true; g.add(ball);
      }
      // candles on the altar table
      for (const cx2 of [-1.0, 1.0]) {
        const candle = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 8), whiteM);
        candle.position.set(cx2, 1.45, 0.2); candle.castShadow = true; g.add(candle);
        const flame = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), new T.MeshBasicMaterial({ color: "#ffd08a" }));
        flame.position.set(cx2, 1.78, 0.2); g.add(flame);
      }
      return g;
    };
    // THE MIKU DOLL (shots 1-4, 7): a GENERIC
    // twin-tail doll in a white wedding dress —
    // white cone skirt + bodice, skin head,
    // turquoise twin tails + bangs, a sheer veil.
    // NO official design, NO logos. `mats` lets
    // the Gatebox hologram reuse the same shape
    // in glowing cyan. The doll gently bobs
    // (this.bobs) so she is never a frozen prop.
    const mikuDoll = (parent: THREE.Object3D, x: number, z: number, s = 1, mats?: { dress: THREE.Material; hair: THREE.Material; skin: THREE.Material }, y = 0) => {
      const dm = mats?.dress ?? dressM, hm = mats?.hair ?? hairM, sm = mats?.skin ?? skinM;
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const skirt = new T.Mesh(new T.ConeGeometry(0.85, 1.5, 12), dm);
      skirt.position.y = 0.75; skirt.castShadow = true; g.add(skirt);
      const bodice = new T.Mesh(new T.CylinderGeometry(0.32, 0.45, 0.55, 10), dm);
      bodice.position.y = 1.7; bodice.castShadow = true; g.add(bodice);
      const head = new T.Mesh(new T.SphereGeometry(0.34, 12, 10), sm);
      head.position.y = 2.25; head.castShadow = true; g.add(head);
      for (const sx of [-1, 1]) {
        const tail = new T.Mesh(new T.CylinderGeometry(0.13, 0.09, 1.15, 8), hm);
        tail.position.set(sx * 0.42, 1.65, -0.05); tail.rotation.z = sx * 0.12; tail.castShadow = true; g.add(tail);
        const tip = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), hm);
        tip.position.set(sx * 0.5, 1.05, -0.05); g.add(tip);
        const bun = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), hm);
        bun.position.set(sx * 0.36, 2.3, -0.05); g.add(bun);
      }
      const bangs = new T.Mesh(new T.SphereGeometry(0.35, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hm);
      bangs.position.y = 2.28; g.add(bangs);
      const veil = new T.Mesh(new T.ConeGeometry(0.5, 1.1, 10), new T.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, side: T.DoubleSide }));
      veil.position.set(0, 2.1, -0.35); veil.rotation.x = 0.25; g.add(veil);
      // a small red bow at the neck
      box(redM, 0.22, 0.1, 0.06, 0, 1.95, 0.42, g);
      this.bobs.push({ g, by: y, ph: r() * 6.28, amp: 0.04, rate: 1.2 });
      return g;
    };
    // THE LEEK BOUQUET (shots 1-2, 4): Miku's
    // trademark — 4 green stalks with white
    // bases, tied with a red ribbon. It sits
    // right at the groom's raised hand (Kondo
    // spot +0.44 x), clear of his face.
    const leekBouquet = (parent: THREE.Object3D, x: number, z: number, lying = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      if (lying) g.rotation.z = Math.PI / 2 - 0.15;
      for (let i = 0; i < 4; i++) {
        const stalk = new T.Mesh(new T.CylinderGeometry(0.045, 0.055, 1.1, 6), i % 2 ? leekM : greenM);
        stalk.position.set(-0.12 + i * 0.08, 1.55, 0); stalk.rotation.z = (-0.1 + i * 0.07); stalk.castShadow = true; g.add(stalk);
        const base = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.35, 6), whiteM);
        base.position.set(-0.12 + i * 0.08, 0.95, 0); g.add(base);
      }
      box(redM, 0.22, 0.12, 0.12, 0, 1.05, 0, g);
      return g;
    };
    // THE WEDDING CAKE (shot 3): three white
    // tiers on a stand, with two tiny figures
    // on top, on the reception table.
    const weddingCake = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const stand = new T.Mesh(new T.CylinderGeometry(0.75, 0.6, 0.12, 12), goldM);
      stand.position.y = 1.05; stand.castShadow = true; g.add(stand);
      const t1 = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.32, 14), cakeM);
      t1.position.y = 1.27; t1.castShadow = true; g.add(t1);
      const t2 = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.3, 14), cakeM);
      t2.position.y = 1.58; t2.castShadow = true; g.add(t2);
      const t3 = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.28, 14), cakeM);
      t3.position.y = 1.87; t3.castShadow = true; g.add(t3);
      const f1 = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), darkM);
      f1.position.set(-0.08, 2.08, 0); g.add(f1);
      const f2 = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), dressM);
      f2.position.set(0.08, 2.08, 0); g.add(f2);
      return g;
    };
    // THE RECEPTION TABLE (shot 3): a long
    // white-clothed table with plates, glasses
    // and flower vases — the cake stands at its
    // centre.
    const receptionTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(whiteM, 6.5, 0.12, 1.4, 0, 0.95, 0, g);
      box(whiteM, 6.5, 0.9, 1.3, 0, 0.45, 0, g);
      for (let i = 0; i < 5; i++) {
        const plate = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.04, 12), whiteM);
        plate.position.set(-2.6 + i * 1.3, 1.03, 0.45); g.add(plate);
        const glass = new T.Mesh(new T.CylinderGeometry(0.07, 0.05, 0.22, 8), glassM);
        glass.position.set(-2.6 + i * 1.3, 1.12, -0.4); g.add(glass);
      }
      for (const vx of [-2.2, 2.2]) {
        const vase = new T.Mesh(new T.CylinderGeometry(0.12, 0.15, 0.4, 8), redM);
        vase.position.set(vx, 1.2, 0); vase.castShadow = true; g.add(vase);
        const bloom = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), sakuraM1);
        bloom.position.set(vx, 1.5, 0); bloom.castShadow = true; g.add(bloom);
      }
      return g;
    };
    // THE RING CUSHION (shot 4): a small red
    // cushion on the altar table with a gold
    // ring on top — the close-up's proof.
    const ringCushion = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(redM, 0.5, 0.12, 0.4, 0, 1.28, 0, g);
      const ring = new T.Mesh(new T.TorusGeometry(0.11, 0.035, 8, 16), goldM);
      ring.position.set(0, 1.42, 0); ring.rotation.x = Math.PI / 2.4; ring.castShadow = true; g.add(ring);
      return g;
    };
    // THE CITY HALL (shot 5): a formal grey
    // government building — columns, steps,
    // and a service counter in front where the
    // clerk sits. The counter is a real desk
    // between the camera and the clerk.
    const cityHall = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(wallBlueM, 12, 5, 5, 0, 2.5, 0, g);
      box(tileM, 13, 0.4, 5.6, 0, 5.2, 0, g);
      for (const cx2 of [-4.5, -1.5, 1.5, 4.5]) {
        const col = new T.Mesh(new T.CylinderGeometry(0.35, 0.4, 4.6, 10), columnM);
        col.position.set(cx2, 2.3, 2.6); col.castShadow = true; g.add(col);
      }
      box(whiteM, 12.5, 0.25, 6.5, 0, 0.12, 3.2, g);
      box(whiteM, 11, 0.25, 5.5, 0, 0.37, 2.6, g);
      box(darkM, 1.6, 2.6, 0.12, 0, 1.3, 2.52, g);
      return g;
      // NOTE (round-2 fix, v1): the service counter used to be built
      // INSIDE this group at local z 0 (= world z -20) — buried inside
      // the building body, invisible. The counter now lives as a
      // standalone prop in buildSet si===4, in front of the clerk.
    };
    // THE GATEBOX (shot 6): a dark base + a glass
    // tube with the glowing hologram Miku inside
    // — she bobs and shimmers (bobs), so the
    // device reads as alive, not a lamp.
    const gatebox = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(darkM, 0.9, 0.25, 0.9, 0, 0.12, 0, g);
      const tube = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 1.5, 14), glassM);
      tube.position.y = 1.0; g.add(tube);
      box(darkM, 0.95, 0.12, 0.95, 0, 1.8, 0, g);
      mikuDoll(g, 0, 0.25, 0.42, { dress: holoM, hair: holoM, skin: holoM }, 0.25);
      return g;
    };
    // THE CERTIFICATE (shot 6): the framed
    // Gatebox certificate, hung on the house
    // wall (its back touches the wall — never a
    // floating plane).
    const certificate = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const tex = certTex();
      box(goldM, 0.72, 0.92, 0.06, 0, 0, 0, g);
      const m = new T.Mesh(new T.PlaneGeometry(0.6, 0.8), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide }));
      m.position.z = 0.04; m.castShadow = true; g.add(m);
      return g;
    };
    // a pew row (shots 1-2): a bench + backrest,
    // two columns flanking the aisle
    const pews = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.12, 0.5, 0, 0.45, 0, g);
      box(woodM, 2.2, 0.7, 0.1, 0, 0.8, -0.25, g);
      for (const lx of [-1.0, 1.0]) box(poleM, 0.08, 0.45, 0.08, lx, 0.22, 0, g);
      return g;
    };
    // a flower stand by the altar (shots 1-2): a
    // pedestal + a pink flower ball
    const flowerStand = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const ped = new T.Mesh(new T.CylinderGeometry(0.14, 0.2, 0.9, 8), columnM);
      ped.position.y = 0.45; ped.castShadow = true; g.add(ped);
      const ball = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), sakuraM2);
      ball.position.y = 1.15; ball.castShadow = true; g.add(ball);
      return g;
    };
    // a small paper in the groom's hand (shot 5):
    // a white sheet, held up, clear of the face
    const paperInHand = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(whiteM, 0.32, 0.42, 0.02, 0, 2.05, 0, g);
      return g;
    };
    // a toast glass in the groom's raised hand (shot 3)
    const toastGlass = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const glass = new T.Mesh(new T.CylinderGeometry(0.08, 0.06, 0.24, 8), glassM);
      glass.position.y = 2.1; glass.castShadow = true; g.add(glass);
      return g;
    };
    // a park bench (shot 7): seat + back + legs
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(benchM, 1.8, 0.12, 0.5, 0, 0.45, 0, g);
      box(benchM, 1.8, 0.6, 0.1, 0, 0.8, -0.25, g);
      for (const lx of [-0.8, 0.8]) box(poleM, 0.08, 0.45, 0.08, lx, 0.22, 0, g);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // paved town ground + the road band behind the actors
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), paveM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const road = new T.Mesh(new T.PlaneGeometry(30, 7), roadM);
      road.rotation.x = -Math.PI / 2; road.position.set(cx, 0.01, -14); road.receiveShadow = true; g.add(road);
      // hills + trees behind EVERY set
      hill(g, cx - 16, -52, 16, 12);
      hill(g, cx + 14, -56, 19, 14);
      hill(g, cx + 28, -48, 12, 10);
      cityTree(g, cx - 11, -30, 1.4);
      cityTree(g, cx + 12, -32, 1.6);
      sakuraTree(g, cx - 13, -24, 1.3);
      sakuraTree(g, cx + 13, -26, 1.2);

      if (si === 0) {
        // THE CHAPEL GARDEN (hook): the chapel
        // behind, the altar with the GIANT doll
        // (scale 2.2 — she IS the frame), pews
        // flanking the aisle, flower stands, the
        // leek bouquet in the groom's raised hand
        // (Kondo cx+1.8, hand at +0.44 → cx+2.24)
        chapel(g, cx, -20);
        altar(g, cx, -12);
        box(whiteM, 4.0, 0.3, 2.0, cx, 0.15, -12, g);
        mikuDoll(g, cx, -12, 2.2, undefined, 0.3);
        pews(g, cx - 3.6, -6.5); pews(g, cx + 3.6, -6.5);
        pews(g, cx - 3.6, -9.0); pews(g, cx + 3.6, -9.0);
        flowerStand(g, cx - 2.6, -11.5); flowerStand(g, cx + 2.6, -11.5);
        leekBouquet(g, cx + 2.24, -10.45);
        sakuraTree(g, cx - 9.5, -20, 1.5);
        sakuraTree(g, cx + 10, -22, 1.4);
      }
      if (si === 1) {
        // THE CEREMONY: the chapel + altar with
        // the doll (scale 1.3), pews full of
        // guests, the leek bouquet in the groom's
        // raised hand (Kondo cx+1.5 → cx+1.94)
        chapel(g, cx, -20);
        altar(g, cx, -11);
        box(whiteM, 4.0, 0.3, 2.0, cx, 0.15, -11, g);
        mikuDoll(g, cx, -11, 1.3, undefined, 0.3);
        pews(g, cx - 3.6, -6.5); pews(g, cx + 3.6, -6.5);
        pews(g, cx - 3.6, -9.0); pews(g, cx + 3.6, -9.0);
        flowerStand(g, cx - 2.6, -10.5); flowerStand(g, cx + 2.6, -10.5);
        leekBouquet(g, cx + 1.94, -10.45);
        sakuraTree(g, cx - 9.5, -20, 1.5);
        sakuraTree(g, cx + 10, -22, 1.4);
      }
      if (si === 2) {
        // THE RECEPTION: the long table with the
        // tiered cake, the doll seated at the
        // table (scale 0.9, on a chair at
        // cx-0.5, z -9.5), the toast glass in the
        // groom's raised hand (Kondo cx+0.5 →
        // cx+0.94), houses + sakura behind
        receptionTable(g, cx, -11);
        weddingCake(g, cx, -11);
        box(woodM, 0.9, 0.12, 0.5, cx - 0.5, 0.45, -9.5, g);
        for (const lx of [-0.85, -0.15]) box(poleM, 0.08, 0.45, 0.08, cx + lx, 0.22, -9.5, g);
        mikuDoll(g, cx - 0.5, -9.5, 0.9, undefined, 0.51);
        toastGlass(g, cx + 0.94, -7.95);
        jpHouse(g, cx - 7.5, -20, 6, 1.0, wallBlueM, tileM);
        jpHouse(g, cx + 7.0, -22, 6, 1.0, wallM, tileBrownM);
        sakuraTree(g, cx - 9.5, -19, 1.3);
        sakuraTree(g, cx + 9.0, -20, 1.2);
      }
      if (si === 3) {
        // THE RINGS (close-up): the altar up close
        // — the doll (scale 1.3) at the altar, the
        // ring cushion on the table, the leek
        // bouquet lying on the table beside her
        altar(g, cx, -11);
        box(whiteM, 4.0, 0.3, 2.0, cx, 0.15, -11, g);
        mikuDoll(g, cx, -11, 1.3, undefined, 0.3);
        ringCushion(g, cx + 0.6, -10.3);
        leekBouquet(g, cx - 0.8, -10.8, true);
        flowerStand(g, cx - 2.6, -10.5); flowerStand(g, cx + 2.6, -10.5);
        chapel(g, cx, -24);
        sakuraTree(g, cx - 9.5, -20, 1.5);
        sakuraTree(g, cx + 10, -22, 1.4);
      }
      if (si === 4) {
        // THE CITY HALL: the formal building +
        // columns + steps, the service counter
        // with the stamped paper, the groom's
        // paper in his raised hand (Kondo cx+0.5
        // → cx+0.94); the clerk stands behind
        // the counter (cast: cx-1.6, z -10.5)
        cityHall(g, cx, -20);
        jpHouse(g, cx - 8.5, -24, 6, 1.0, wallBlueM, tileM);
        jpHouse(g, cx + 8.0, -26, 6, 1.0, wallPinkM, tileBrownM);
        // ROUND-2 FIX: the service counter stands in the plaza at
        // (cx-0.5, -10) — a real desk between the camera and the clerk
        // (cast: cx-1.6, z -10.5), with the stamped paper on top
        box(woodM, 2.6, 0.15, 0.9, cx - 0.5, 1.05, -10, g);
        box(woodM, 2.6, 1.0, 0.8, cx - 0.5, 0.5, -10, g);
        box(whiteM, 0.45, 0.03, 0.6, cx - 0.5, 1.15, -10, g);
        const stamp2 = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.04, 12), redM);
        stamp2.position.set(cx - 0.5, 1.18, -9.9); stamp2.castShadow = true; g.add(stamp2);
        paperInHand(g, cx + 0.94, -7.95);
        cityTree(g, cx - 10, -26, 1.4);
        sakuraTree(g, cx + 11, -27, 1.3);
      }
      if (si === 5) {
        // THE HOME PORCH (golden evening): the
        // house with the framed certificate on
        // its wall, the Gatebox glowing on a
        // small porch table, flower pots
        jpHouse(g, cx, -14, 7, 1.0, wallPinkM, tileBrownM);
        certificate(g, cx - 2.5, 2.2, -11.95);
        box(woodM, 5.0, 0.2, 2.0, cx, 0.1, -11.5, g);
        // ROUND-2 FIX: the Gatebox table sits at cx-1.8 (was cx) — v1 had
        // it directly behind the hero, so the glowing tube + hologram
        // were fully occluded; here it shows in the gap left of him
        box(woodM, 0.9, 0.9, 0.9, cx - 1.8, 0.55, -10.5, g);
        gatebox(g, cx - 1.8, -10.5);
        const pot1 = new T.Mesh(new T.CylinderGeometry(0.25, 0.2, 0.4, 8), redM);
        pot1.position.set(cx - 3.4, 0.2, -11.0); pot1.castShadow = true; g.add(pot1);
        const bloom1 = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), sakuraM1);
        bloom1.position.set(cx - 3.4, 0.65, -11.0); bloom1.castShadow = true; g.add(bloom1);
        cityTree(g, cx - 9.0, -20, 1.4);
        sakuraTree(g, cx + 9.5, -21, 1.3);
      }
      if (si === 6) {
        // SAPPORO (snowy sunrise): a snow-covered
        // street — white ground, snow trees, the
        // bench with the small doll (scale 0.5)
        // beside the groom, snowy houses, Mt Fuji
        // far behind
        const snow = new T.Mesh(new T.PlaneGeometry(30, 50), snowM);
        snow.rotation.x = -Math.PI / 2; snow.position.set(cx, 0.02, -16); snow.receiveShadow = true; g.add(snow);
        bench(g, cx + 1.3, -8.2);
        mikuDoll(g, cx + 1.7, -8.2, 0.6, undefined, 0.51);
        jpHouse(g, cx - 7.5, -20, 6, 1.0, wallBlueM, tileM);
        jpHouse(g, cx + 7.0, -22, 6, 1.0, wallM, tileBrownM);
        // ROUND-2 FIX: snow ridge strips ON TOP of the roofs (y 4.3 —
        // v1 buried them at y 2.75 inside the roof, invisible)
        box(snowM, 6.6, 0.25, 1.0, cx - 7.5, 4.32, -20, g);
        box(snowM, 6.6, 0.25, 1.0, cx + 7.0, 4.32, -22, g);
        snowTree(g, cx - 9.5, -18, 1.5);
        snowTree(g, cx + 9.5, -19, 1.4);
        snowTree(g, cx - 12, -26, 1.6);
        // ROUND-2 FIX: snow drifts — flattened white mounds on the street
        for (const [dx, dz, dr] of [[-3.5, -5.5, 1.1], [3.8, -6.0, 1.3], [-5.2, -11.5, 1.5], [5.0, -12.0, 1.2], [0.5, -13.5, 1.4]] as const) {
          const drift = new T.Mesh(new T.SphereGeometry(dr, 10, 8), snowM);
          drift.scale.y = 0.35; drift.position.set(cx + dx, 0.05, dz); drift.receiveShadow = true; g.add(drift);
        }
        // ROUND-2 FIX: no extra hills here — v1's cx+22 hill sat directly
        // in front of Fuji from the pull-back camera, hiding it entirely
        fuji(g, cx + 34, -95);
      }
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

    // drifting clouds — TWO PARKED ABOVE EVERY SET (the twice-learned
    // lesson: 12 random high clouds kept missing the narrow portrait
    // corridor, leaving the day sky empty in 5 of 7 shots). Parked low
    // (y 22-26, z -57..-61, just above the hills) with a drift phase
    // that zeroes the random x-offset, so every shot's camera sees its
    // own clouds in the upper frame; plus 4 high ambient clouds for the
    // wide farewell pull-back.
    const cloudT = cloudHD(12);
    const mkCloud = (bx: number, by: number, bz: number, w: number, speed: number) => {
      const sm = new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: 0.95 });
      const s = new T.Sprite(sm);
      s.scale.set(w, w * 0.42, 1);
      s.position.set(bx, by, bz);
      this.group.add(s);
      this.clouds.push({ s, bx, by, bz, ph: 5.625, speed, w });
    };
    for (let s = 0; s < 7; s++) {
      const cx = SET_CXS[s];
      mkCloud(cx - 6 + (s % 2) * 3, 22 + (s % 3) * 1.5, -57, 28 + ((s * 7) % 6), 0.12);
      mkCloud(cx + 7 - (s % 2) * 3, 24 + (s % 3) * 1.5, -61, 26 + ((s * 11) % 6), 0.12);
    }
    for (let i = 0; i < 4; i++) mkCloud(-120 + i * 80, 29 + (i % 3) * 3, -68, 32 + (i % 3) * 6, 0.2);
    // drifting cherry-blossom petals (pale pink dots, spring air)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#f2b8c8" : "#f8d0da", transparent: true, depthWrite: false, opacity: 0.75 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.14, 0.3);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }

    // cast sprite pools
    for (let i = 0; i < 20; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 48; i++) this.fxs.push(new Fx(this.group));
    this.group.traverse((o) => { o.layers.enable(NOINK); });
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
    const az = T.MathUtils.degToRad(Lp.az), el = T.MathUtils.degToRad(Lp.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new T.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    v.y = Math.max(v.y, 0.34);
    v.normalize();
    this.sunCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: T.PerspectiveCamera, scene: T.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tt = s.tau(t), Lp = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = new T.Vector3(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = T.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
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
    this.sky.position.copy(cam.position);
    // golden shots: swap in the warm sunset sky dome
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantGolden = s.light === "golden";
    const wantTex = wantGolden ? this.skyGoldenTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // a warm bounce rides the current set's trio
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = 8 * flick;
    this.bounce.color.set("#ffe0b0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift across the sky (warmer at golden hour)
    for (const cl of this.clouds) {
      cl.s.position.x = cl.bx + ((tt * cl.speed + cl.ph * 8) % 90) - 45;
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + cl.ph) * 0.7;
      (cl.s.material as T.SpriteMaterial).opacity = 0.95;
    }
    // cherry petals drift and fall
    for (const pt of this.leaves) {
      const cyc = (tt * pt.speed * 0.12 + pt.ph * 0.13) % 1;
      pt.s.position.set(
        pt.bx + Math.sin(tt * 0.4 + pt.ph) * 1.2 + cyc * 3,
        Math.max(0.1, pt.by + 8 - cyc * 9),
        pt.bz + Math.cos(tt * 0.3 + pt.ph) * 0.6,
      );
      (pt.s.material as T.SpriteMaterial).opacity = 0.75 * Math.sin(Math.PI * Math.min(1, cyc * 1.1 + 0.05));
      const sc2 = pt.size * (1 + 0.15 * Math.sin(tt * 2 + pt.ph));
      pt.s.scale.set(sc2, sc2, 1);
    }
    // trees + sakura sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // the Miku dolls + hologram gently bob (never frozen props)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    // trains creep, cars drive (none in this episode — the loop stays for safety)
    for (const d of this.drivers) {
      if (d.mode === "sine") d.g.position.x = d.bx + Math.sin(tt * d.speed + d.ph) * d.span;
      else d.g.position.x = d.bx + (((tt * d.speed + d.ph) % d.span) - d.span / 2);
    }

    // ---------------- cast + effects ----------------
    const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const dir = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1);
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
      const e2 = this.fxGet(fi++);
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
