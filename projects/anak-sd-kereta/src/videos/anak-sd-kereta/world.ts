// Anak SD Naik Kereta, Jepang, as one three.js scene
// for the Anak SD short — the SAMPLE style
// (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Japan
// morning, and a GIANT green-white TRAIN
// rolling into the station — a tiny first
// grader with a HUGE red randoseru boarding
// alone. Seven sets along X over one town:
// A the station platform + giant train (0),
// B the group-walk street (-30), C the
// randoseru close-up (+30), D the kodomo
// 110-ban house (+60), E the zebra crossing
// (+90), F the golden evening street (+120),
// G the wide farewell station (+150). Every
// camera looks roughly -Z and the cast sprites
// act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered hills, Japanese houses with
// tiled roofs, sakura trees, and paved
// streets. NO square plane ever reads as a
// floating rectangle: the train is a full 3D
// body, houses are full buildings, the 110
// sign hangs on a real house wall — never a
// bare vertical plane.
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
// the 110 sign: a small white sticker with a red 110 —
// a REAL prop on the house wall, not a claim board
const sign110Tex = () => ctex("sign110", 128, 128, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#c0353a"; g.lineWidth = 8; g.strokeRect(6, 6, 116, 116);
  g.fillStyle = "#c0353a"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("110", 64, 52);
  g.font = "bold 15px sans-serif"; g.fillStyle = "#22222a";
  g.fillText("こども", 64, 100);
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
    const trainGreenM = lam2(null, "#2e7d5a", { rough: 0.6 });
    const trainWhiteM = lam2(null, "#f0f2ee", { rough: 0.6 });
    const trainDarkM = lam2(null, "#1e2a33", { rough: 0.4 });
    const yellowM = lam2(null, "#f2c200", { rough: 0.8 });
    const redM = lam2(null, "#c0353a", { rough: 0.8 });
    const carBlueM = lam2(null, "#3d6fb4", { rough: 0.5 });
    const carWhiteM = lam2(null, "#e8e8e8", { rough: 0.5 });
    const poleM = lam2(null, "#4a4a50", { rough: 1 });
    const benchM = lam2(null, "#8a6a42", { rough: 1 });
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
    // Mt Fuji far behind the farewell set: a big blue cone with a snow cap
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
    // THE TRAIN (hook): a green-white JR-style train — a
    // long body on bogies, a row of windows, doors, a
    // white roof stripe, headlights. len = body length
    // in metres; scale 1.3 in shot 1 so it fills the
    // frame. That train IS the fact. The body runs
    // along X; the camera sees its near side (+Z).
    const train = (parent: THREE.Object3D, x: number, z: number, len = 26, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const BODY_Y = 2.4; // body centre height
      // bogies + wheels
      for (const wx of [-len / 2 + 2.5, len / 2 - 2.5]) {
        box(darkM, 2.2, 0.5, 2.2, wx, 0.55, 0, g);
        for (const wz of [-0.9, 0.9]) {
          const wheel = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.18, 12), darkM);
          wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.42, wz); g.add(wheel);
        }
      }
      // rails under the train
      for (const rz of [-0.9, 0.9]) box(darkM, len + 6, 0.08, 0.12, 0, 0.06, rz, g);
      // body: green lower + white upper + roof
      box(trainGreenM, len, 1.5, 2.6, 0, BODY_Y - 0.55, 0, g);
      box(trainWhiteM, len, 1.5, 2.6, 0, BODY_Y + 0.7, 0, g);
      box(trainDarkM, len + 0.2, 0.25, 2.7, 0, BODY_Y + 1.55, 0, g);
      // windows along the white band
      for (let i = 0; i < Math.floor(len / 2.2); i++) {
        const wx = -len / 2 + 1.4 + i * 2.2;
        box(trainDarkM, 1.3, 0.9, 0.06, wx, BODY_Y + 0.7, 1.32, g);
      }
      // doors: two double doors, one OPEN at the boarding spot (x +2.0 local)
      for (const dx of [-len / 4, len / 4]) {
        box(trainDarkM, 1.5, 2.4, 0.08, dx, BODY_Y - 0.1, 1.32, g);
        box(trainWhiteM, 0.06, 2.4, 0.1, dx, BODY_Y - 0.1, 1.34, g);
      }
      // the open door at the boarding spot: dark gap + slid panel beside it
      box(darkM, 1.5, 2.4, 0.1, 2.0, BODY_Y - 0.1, 1.31, g);
      box(trainGreenM, 1.5, 2.4, 0.08, 3.6, BODY_Y - 0.1, 1.33, g);
      // headlight
      const lamp = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshLambertMaterial({ color: "#fff8d0" }));
      lamp.position.set(-len / 2 - 0.05, BODY_Y - 0.6, 0.8); g.add(lamp);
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
    // the 110 sign on a house wall: small white sticker, red 110
    const sign110 = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const tex = sign110Tex();
      const m = new T.Mesh(new T.PlaneGeometry(0.55, 0.55), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide }));
      m.castShadow = true; g.add(m);
      return g;
    };
    // a utility pole with a crossarm
    const utilityPole = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 5.6, 6), poleM);
      pole.position.y = 2.8; pole.castShadow = true; g.add(pole);
      box(poleM, 1.6, 0.1, 0.1, 0, 5.1, 0, g);
      box(poleM, 1.2, 0.1, 0.1, 0, 4.6, 0, g);
      return g;
    };
    // the randoseru (shots 1 + 2): the first grader's
    // HUGE red backpack — a red box with a darker
    // flap + straps + top handle, wider than the
    // kid himself. It sits BEHIND the kid (z more
    // negative), so the sprite occludes its centre
    // and the red reads as a backpack on his back.
    // ROUND-2 FIX (v1): the first build was 1.5
    // tall (top 1.75) — taller than the kid, so it
    // read as a freestanding red booth and hid the
    // hero behind it in the close-up. This build
    // tops out at 1.15 — just above the kid's
    // shoulders, below his chin — so the kid's
    // head + the hero behind stay fully visible.
    const randoseru = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(redM, 1.05, 1.0, 0.42, 0, 0.65, 0, g);
      box(new T.MeshLambertMaterial({ color: "#8a1e22" }), 1.09, 0.45, 0.06, 0, 0.95, 0.24, g);
      box(new T.MeshLambertMaterial({ color: "#8a1e22" }), 0.14, 0.85, 0.06, -0.38, 0.6, 0.24, g);
      box(new T.MeshLambertMaterial({ color: "#8a1e22" }), 0.14, 0.85, 0.06, 0.38, 0.6, 0.24, g);
      box(new T.MeshLambertMaterial({ color: "#8a1e22" }), 0.3, 0.07, 0.07, 0, 1.18, 0, g);
      return g;
    };
    // the yellow hat (shot 5): the hero holds a
    // yellow first-grader cap up in his raised
    // hand. ROUND-2 FIX (v1): the Betang mandau
    // math (group cx-0.10 + -0.35 tilt) was built
    // for a LONG blade — on this small cap it
    // pushed the hat +0.70 in x, so it floated
    // beside the hand, detached. Now NO tilt:
    // the group sits right at the raised hand
    // (hero.x+0.44) with the cap just above it,
    // clear of the face (brim y 2.01 clears the
    // head top ~1.93).
    const yellowHat = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cap = new T.Mesh(new T.CylinderGeometry(0.24, 0.26, 0.16, 12), yellowM);
      cap.position.y = 2.08; cap.castShadow = true; g.add(cap);
      const brim = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.04, 12), yellowM);
      brim.position.y = 2.01; brim.castShadow = true; g.add(brim);
      return g;
    };
    // the leader's little flag (shot 2): a short
    // pole + red triangle, held in the raised
    // hand — pole base floats at hand height,
    // reading as held, not planted.
    const leaderFlag = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.95, 6), poleM);
      pole.position.y = 1.95; pole.castShadow = true; g.add(pole);
      const flagShape = new T.Shape();
      flagShape.moveTo(0, 0); flagShape.lineTo(0.55, 0.16); flagShape.lineTo(0, 0.32); flagShape.closePath();
      const flag = new T.Mesh(new T.ShapeGeometry(flagShape), new T.MeshLambertMaterial({ color: "#c0353a", side: T.DoubleSide }));
      flag.position.set(0, 2.28, 0); g.add(flag);
      return g;
    };
    // the car (shot 5): a small blue hatchback on
    // the road behind the crossing — it DRIVES
    // across the frame during the shot (update()
    // moves it), so the danger is already moving.
    const car = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(carBlueM, 2.6, 0.55, 1.4, 0, 0.55, 0, g);
      box(carWhiteM, 1.5, 0.5, 1.3, -0.1, 1.05, 0, g);
      box(trainDarkM, 1.4, 0.35, 1.32, -0.1, 1.05, 0, g);
      for (const [wx, wz] of [[-0.9, -0.72], [0.9, -0.72], [-0.9, 0.72], [0.9, 0.72]] as const) {
        const wheel = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.16, 10), darkM);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.32, wz); wheel.castShadow = true; g.add(wheel);
      }
      return g;
    };
    // the station bench + sign post (shots 1 + 7)
    const platformBits = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(benchM, 1.8, 0.12, 0.5, -5.5, 0.45, -13.5, g);
      for (const lx of [-6.2, -4.8]) box(poleM, 0.08, 0.45, 0.08, lx, 0.22, -13.5, g);
      const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 2.6, 6), poleM);
      post.position.set(5.8, 1.3, -13.2); post.castShadow = true; g.add(post);
      box(trainWhiteM, 0.9, 0.6, 0.06, 5.8, 2.5, -13.2, g);
      return g;
    };
    // a red vending machine (shot 3): a Japan street staple
    const vendingMachine = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(redM, 1.0, 1.9, 0.8, 0, 0.95, 0, g);
      box(trainWhiteM, 0.8, 0.7, 0.06, 0, 1.35, 0.42, g);
      box(darkM, 0.8, 0.5, 0.06, 0, 0.6, 0.42, g);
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
        // THE STATION (hook): the TRAIN GIANT in
        // the frame (scale 1.3), the platform,
        // bench + sign, sakura at the sides —
        // the train creeps slowly (drivers).
        const tg = train(g, cx, -12.5, 26, 1.3);
        this.drivers.push({ g: tg, bx: cx, mode: "sine", span: 1.2, speed: 0.12, ph: r() * 6.28 });
        // the platform slab + yellow tactile strip
        box(paveM, 20, 0.06, 12, cx, 0.03, -8, g);
        box(yellowM, 20, 0.03, 0.5, cx, 0.07, -10.6, g);
        platformBits(g, cx, 0);
        // the first grader's randoseru at the open door (kid at cx+2.0, z -10.6)
        randoseru(g, cx + 2.0, -10.95);
        cityTree(g, cx - 9.5, -20, 1.5);
        sakuraTree(g, cx + 10, -22, 1.4);
      }
      if (si === 1) {
        // THE GIANT RANDOSERU (moved here in
        // round 2 — v1 played the group walk
        // under the randoseru VO line, and the
        // randoseru close-up under the group-walk
        // line: the two shots were swapped vs
        // the script. Slot 2 now carries the
        // close-up, slot 3 the walk): the street
        // up close — houses behind, a red
        // vending machine at the side; the
        // randoseru on the first grader's back
        // (kid at cx+0, z -5.2 — prop 0.35
        // behind him)
        jpHouse(g, cx - 7.5, -18, 6, 1.0, wallBlueM, tileM);
        jpHouse(g, cx + 7.0, -20, 6, 1.0, wallM, tileBrownM);
        vendingMachine(g, cx - 5.8, -9.5);
        randoseru(g, cx + 0.0, -5.55);
        cityTree(g, cx - 8.5, -18, 1.3);
        sakuraTree(g, cx + 8.0, -19, 1.2);
      }
      if (si === 2) {
        // THE GROUP WALK (moved here in round 2
        // — see the si===1 note): a residential
        // street — houses along the road,
        // utility poles, sakura, the marching
        // line; the leader's little flag in his
        // raised hand (leader spot cx-1.25,
        // hand at +0.44 → cx-0.81)
        jpHouse(g, cx - 7.0, -20, 6, 1.0, wallM, tileM);
        jpHouse(g, cx + 6.5, -22, 6, 1.0, wallBlueM, tileBrownM);
        jpHouse(g, cx + 13, -25, 5, 0.9, wallPinkM, tileM);
        utilityPole(g, cx - 8.5, -12);
        utilityPole(g, cx + 8.0, -12);
        leaderFlag(g, cx - 0.81, -8.05);
        cityTree(g, cx - 10, -26, 1.5);
        sakuraTree(g, cx + 11, -27, 1.3);
      }
      if (si === 3) {
        // THE 110 HOUSE: the safe house up close
        // — a cream house with the red 110 sticker
        // by its door (door at local x -w/2+1.2,
        // so the sign sits just right of it)
        jpHouse(g, cx, -14, 7, 1.0, wallM, tileM);
        sign110(g, cx + 0.9, 1.6, -11.95);
        cityTree(g, cx - 8.0, -20, 1.3);
        sakuraTree(g, cx + 7.5, -19, 1.2);
      }
      if (si === 4) {
        // THE CROSSING: zebra stripes across the
        // road, a blue car driving past behind,
        // a traffic-light pole, houses behind —
        // the yellow hat in the hero's raised
        // hand (hero spot cx+0.02, hand at +0.44
        // → group x cx+0.46, no tilt — round-2
        // fix, v1 floated beside the hand)
        for (let i = 0; i < 6; i++) {
          box(whiteM, 0.6, 0.02, 5.5, cx - 2.5 + i * 1.0, 0.03, -14, g);
        }
        const cg = car(g, cx + 6, -17);
        this.drivers.push({ g: cg, bx: cx + 6, mode: "drive", span: 26, speed: 1.6, ph: r() * 6.28 });
        const tl = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 4.2, 6), poleM);
        tl.position.set(cx - 4.5, 2.1, -16.5); tl.castShadow = true; g.add(tl);
        box(darkM, 0.4, 0.9, 0.3, cx - 4.5, 4.4, -16.5, g);
        box(redM, 0.22, 0.22, 0.06, cx - 4.5, 4.6, -16.3, g);
        yellowHat(g, cx + 0.46, -6.95);
        jpHouse(g, cx - 7.5, -22, 6, 1.0, wallPinkM, tileM);
        jpHouse(g, cx + 7.0, -24, 6, 1.0, wallBlueM, tileBrownM);
        cityTree(g, cx - 8.5, -20, 1.3);
        sakuraTree(g, cx + 8.0, -21, 1.2);
      }
      if (si === 5) {
        // GOLDEN STREET: kids walking home at
        // sunset — houses, a small train at the
        // end of the street, sakura
        jpHouse(g, cx - 7.0, -20, 6, 1.0, wallM, tileM);
        jpHouse(g, cx - 13, -24, 5, 0.9, wallBlueM, tileBrownM);
        const tg = train(g, cx + 9, -19, 14, 0.9);
        this.drivers.push({ g: tg, bx: cx + 9, mode: "sine", span: 0.8, speed: 0.12, ph: r() * 6.28 });
        utilityPole(g, cx - 8.5, -12);
        cityTree(g, cx - 10, -26, 1.4);
        sakuraTree(g, cx + 11, -27, 1.3);
      }
      if (si === 6) {
        // FAREWELL: the whole station at sunrise
        // — the train, the platform, the town,
        // Mt Fuji far behind
        const tg = train(g, cx - 5.0, -14, 22, 1.1);
        this.drivers.push({ g: tg, bx: cx - 5.0, mode: "sine", span: 1.0, speed: 0.12, ph: r() * 6.28 });
        box(paveM, 20, 0.06, 12, cx, 0.03, -8, g);
        box(yellowM, 20, 0.03, 0.5, cx, 0.07, -10.6, g);
        jpHouse(g, cx + 8.0, -20, 6, 1.0, wallBlueM, tileM);
        fuji(g, cx + 34, -95);
        hill(g, cx - 24, -60, 22, 15);
        hill(g, cx + 22, -62, 24, 17);
        sakuraTree(g, cx + 9.5, -9, 1.3);
        cityTree(g, cx - 9.0, -8.5, 1.2);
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
    // trains creep, cars drive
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
