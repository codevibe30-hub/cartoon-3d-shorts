// Nama Bayi Islandia, as one three.js scene
// for the Nama Bayi Islandia short — the SAMPLE style
// (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Iceland day,
// and a GIANT BABY sitting on a giant birth
// certificate in front of the committee hall
// — a giant red DITOLAK stamp slamming down
// beside it. Seven sets along X over one
// village: A the committee hall + GIANT baby
// (0), B the committee desk with the big
// register book (-30), C the registry counter
// close-up (+30), D the Reykjavík street with
// the toppling C/Q/W/Z letter blocks (+60), E
// the courtroom (+90), F the family home,
// golden evening (+120), G the village at
// sunrise with colourful houses, the church
// tower, snowy mountains + the sea (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered snowy hills, colourful
// Icelandic houses with steep slate roofs +
// snow caps, birch + pine trees, lava rocks
// and paved streets. NO square plane ever reads
// as a floating rectangle: the hall is a full
// 3D building with columns + pediment, the
// church a full stepped tower, the letter
// blocks real 3D cubes — never a bare vertical
// plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GROUND_Y, STAMP_SPOTS } from "./story";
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

// courtyard stone: warm grey speckle (the Reykjavík street ground)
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
// grass: green lawn with speckle
const grassTex = () => ctex("grassHD", 256, 256, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${40 + r() * 60 | 0},${120 + r() * 60 | 0},${40 + r() * 40 | 0},${0.12 + r() * 0.25})`;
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
// slate roof: dark blue-grey rows
const slateTex = () => ctex("slateHD", 256, 256, (g, r) => {
  g.fillStyle = "#3a4a5a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) { g.fillStyle = "rgba(15,20,28,0.55)"; g.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${70 + r() * 40 | 0},${90 + r() * 40 | 0},${110 + r() * 40 | 0},${0.1 + r() * 0.18})`;
    g.fillRect(r() * 256, r() * 256, 8 + r() * 16, 3);
  }
});
// snow: white speckle
const snowTex = () => ctex("snowHD", 256, 256, (g, r) => {
  g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${215 + r() * 30 | 0},${240 + r() * 15 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
// a toy letter block face: bright colour + one big white letter
const letterTex = (letter: string, bg: string) => ctex(`letter_${letter}`, 256, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 10; g.strokeRect(14, 14, 228, 228);
  g.fillStyle = "#ffffff"; g.font = "bold 150px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(letter, 128, 138);
});
// the DITOLAK stamp mark: bold red letters + red border on transparent
const ditolakTex = () => ctex("ditolak", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256);
  g.strokeStyle = "#c81e1e"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = "#c81e1e"; g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("DITOLAK", 256, 132);
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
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
    const grassM = lam2(rep(grassTex(), 4, 4), "#4a8a3a", { rough: 1 });
    const wallM = lam2(rep(wallTex(), 1, 1), "#f0e8d8", { rough: 1 });
    const wallRedM = lam2(rep(wallTex(), 1, 1), "#c0453a", { rough: 1 });
    const wallBlueM = lam2(rep(wallTex(), 1, 1), "#3a6ab4", { rough: 1 });
    const wallYellowM = lam2(rep(wallTex(), 1, 1), "#e8c33a", { rough: 1 });
    const wallGreenM = lam2(rep(wallTex(), 1, 1), "#3a8a5a", { rough: 1 });
    const slateM = lam2(rep(slateTex(), 2, 2), "#3a4a5a", { rough: 1 });
    const brickM = lam2(null, "#9a4a3a", { rough: 1 });
    const snowM = lam2(rep(snowTex(), 2, 2), "#f4f8ff", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const birchM = lam2(null, "#e8e4da", { rough: 1 });
    const leafM1 = lam2(null, "#2c7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#3a9a4a", { rough: 1 });
    const pineM = lam2(null, "#1e4a2c", { rough: 1 });
    const hillM = lam2(null, "#3a7a5a", { rough: 1 });
    const hillFarM = lam2(null, "#5a8ab0", { rough: 1 });
    const hillSnowM = lam2(null, "#dfe8f2", { rough: 1 });
    const seaM = lam2(null, "#2c6a9a", { rough: 0.6 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const redM = lam2(null, "#c81e1e", { rough: 0.8 });
    const greenM = lam2(null, "#3a8a4a", { rough: 0.8 });
    const skinM = lam2(null, "#f5c9a0", { rough: 0.8 });
    const columnM = lam2(null, "#8a8a82", { rough: 1 });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const stoneM = lam2(null, "#8a8a82", { rough: 1 });
    const concreteM = lam2(null, "#9aa4ae", { rough: 1 });
    const lavaM = lam2(null, "#2a2a30", { rough: 1 });
    const poleM = stoneM;
    const steelM = lam2(null, "#b8bcc4", { rough: 0.4 });
    const flagBlueM = lam2(null, "#02529c", { rough: 0.8 });
    const flagRedM = lam2(null, "#dc1e35", { rough: 0.8 });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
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
    // a SNOWY MOUNTAIN far behind the village set: a big blue cone with a white cap
    const snowMountain = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(24, 30, 8), hillFarM);
      cone.position.y = 15; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(11, 12, 8), hillSnowM);
      cap.position.y = 24; g.add(cap);
      return g;
    };
    // a birch tree: slim white trunk + small green crown clusters (never a flat circle)
    const birchTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.1 * s, 0.14 * s, 3.6 * s, 7), birchM);
      trunk.position.y = 1.8 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.1 * s, 1.8 * s, 8), leafM1);
      c1.position.y = 4.2 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.5 * s, 8), leafM2);
      c2.position.y = 5.2 * s; c2.castShadow = true; g.add(c2);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a pine tree: dark green stacked cones
    const pineTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.18 * s, 0.9 * s, 7), trunkM);
      trunk.position.y = 0.45 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.5 * s, 2.0 * s, 8), pineM);
      c1.position.y = 1.8 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(1.15 * s, 1.8 * s, 8), pineM);
      c2.position.y = 3.0 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.6 * s, 8), leafM1);
      c3.position.y = 4.1 * s; c3.castShadow = true; g.add(c3);
      const cap = new T.Mesh(new T.ConeGeometry(0.5 * s, 0.7 * s, 8), snowM);
      cap.position.y = 4.9 * s; cap.castShadow = true; g.add(cap);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.01 });
      return g;
    };
    // a lava rock: dark basalt lump with a snow patch on top
    const lavaRock = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const rock = new T.Mesh(new T.SphereGeometry(0.9 * s, 8, 6), lavaM);
      rock.scale.set(1.4, 0.55, 1.1); rock.position.y = 0.3 * s; rock.castShadow = true; g.add(rock);
      const patch = new T.Mesh(new T.SphereGeometry(0.55 * s, 8, 6), snowM);
      patch.scale.set(1.2, 0.25, 0.9); patch.position.y = 0.62 * s; g.add(patch);
      return g;
    };
    // an Icelandic house: coloured corrugated-iron walls + a steep slate
    // gable roof + a snow cap on the ridge + chimney + warm windows
    const iceHouse = (parent: THREE.Object3D, x: number, z: number, w = 6, s = 1, wall = wallM) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(stoneM, w, 0.9, 4.2, 0, 0.45, 0, g);
      box(wall, w, 2.2, 4.0, 0, 2.0, 0, g);
      const roofShape = new T.Shape();
      roofShape.moveTo(-3.4, 0); roofShape.lineTo(3.4, 0); roofShape.lineTo(0, 2.0); roofShape.closePath();
      const roofGeo = new T.ExtrudeGeometry(roofShape, { depth: w + 0.8, bevelEnabled: false });
      roofGeo.translate(0, 0, -(w + 0.8) / 2);
      const rf = new T.Mesh(roofGeo, slateM);
      rf.rotation.y = Math.PI / 2;
      rf.position.set(0, 3.1, 0); rf.castShadow = true; g.add(rf);
      // snow cap along the roof ridge
      box(snowM, 0.7, 0.14, w + 0.9, 0, 5.15, 0, g);
      // chimney
      box(brickM, 0.5, 1.2, 0.5, w / 2 - 1.4, 4.4, -0.8, g);
      // door + windows on the front face
      box(darkM, 0.9, 1.7, 0.1, -w / 2 + 1.2, 1.75, 2.02, g);
      for (const wx of [-w / 2 + 3.0, w / 2 - 1.2]) {
        box(warmWinM, 1.1, 0.9, 0.08, wx, 2.5, 2.02, g);
        box(whiteM, 1.2, 0.08, 0.06, wx, 2.98, 2.04, g);
      }
      return g;
    };
    // THE ICELAND FLAG on a pole: blue field + white cross + red cross
    const flagPole = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 5.2, 8), steelM);
      pole.position.y = 2.6; pole.castShadow = true; g.add(pole);
      const fin = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), goldM);
      fin.position.y = 5.3; g.add(fin);
      // flag: blue field, white cross, red cross (thin boxes, proud of the pole)
      box(flagBlueM, 1.9, 1.15, 0.05, 1.0, 4.55, 0, g);
      box(whiteM, 0.28, 1.15, 0.06, 0.62, 4.55, 0, g);
      box(whiteM, 1.9, 0.28, 0.06, 1.0, 4.55, 0, g);
      box(flagRedM, 0.14, 1.15, 0.07, 0.62, 4.55, 0, g);
      box(flagRedM, 1.9, 0.14, 0.07, 1.0, 4.55, 0, g);
      return g;
    };
    // THE COMMITTEE HALL (shots 1-2): a stone civic building —
    // steps + four columns + a triangular pediment + a big door,
    // the Iceland flag flying beside it. A full 3D building,
    // never a flat backdrop.
    const committeeHall = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 12, 0.35, 6.0, 0, 0.17, 0, g);
      box(stoneM, 11, 0.35, 5.2, 0, 0.5, 0, g);
      box(concreteM, 10, 3.4, 4.6, 0, 2.4, 0, g);
      for (const [sx, sz] of [[-4.2, 2.0], [-1.4, 2.0], [1.4, 2.0], [4.2, 2.0]] as const) {
        const col = new T.Mesh(new T.CylinderGeometry(0.28, 0.34, 3.4, 10), columnM);
        col.position.set(sx, 2.4, sz); col.castShadow = true; g.add(col);
      }
      const pedShape = new T.Shape();
      pedShape.moveTo(-5.4, 0); pedShape.lineTo(5.4, 0); pedShape.lineTo(0, 2.2); pedShape.closePath();
      const pedGeo = new T.ExtrudeGeometry(pedShape, { depth: 1.2, bevelEnabled: false });
      pedGeo.translate(0, 0, -0.6);
      const ped = new T.Mesh(pedGeo, concreteM);
      ped.position.set(0, 4.1, 1.7); ped.castShadow = true; g.add(ped);
      box(darkM, 1.6, 2.6, 0.12, 0, 1.95, 2.32, g);
      box(goldM, 1.8, 0.12, 0.06, 0, 3.3, 2.34, g);
      for (const wx of [-3.4, 3.4]) {
        box(warmWinM, 1.0, 1.2, 0.08, wx, 2.6, 2.32, g);
      }
      flagPole(g, -6.8, 1.5, 1.1);
      return g;
    };
    // THE GIANT BIRTH CERTIFICATE (shot 1): a HUGE white paper on a
    // low platform — the giant baby sits on its left half, the giant
    // stamp slams its right half. A red DITOLAK mark lies flat on it.
    const birthCert = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 5.6, 0.3, 3.6, 0, 0.15, 0, g);
      box(whiteM, 5.0, 0.12, 3.0, 0, 0.36, 0, g);
      // printed lines on the paper (thin grey strips)
      for (let i = 0; i < 4; i++) box(new T.MeshLambertMaterial({ color: "#c8ccd4" }), 3.6, 0.02, 0.14, -0.4, 0.43, -1.0 + i * 0.45, g);
      // the red DITOLAK stamp mark, flat on the paper's right half
      const mark = new T.Mesh(new T.PlaneGeometry(2.6, 1.3),
        new T.MeshBasicMaterial({ map: ditolakTex(), transparent: true, depthWrite: false }));
      mark.rotation.x = -Math.PI / 2; mark.rotation.z = -0.12;
      mark.position.set(1.35, 0.44, 0.1); g.add(mark);
      return g;
    };
    // THE GIANT BABY (shot 1): a HUGE sitting baby — round head,
    // white onesie, one arm raised waving. It IS the frame.
    // Built at ~4 m tall; the raised arm slides side to side (driver).
    const giantBaby = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0.42, z); parent.add(g);
      const blanket = new T.Mesh(new T.CylinderGeometry(1.5, 1.7, 0.3, 12), new T.MeshLambertMaterial({ color: "#f2b8c8" }));
      blanket.position.y = 0.15; blanket.castShadow = true; g.add(blanket);
      const body = new T.Mesh(new T.SphereGeometry(1.05, 16, 12), whiteM);
      body.scale.set(1.05, 1.25, 0.95); body.position.y = 1.35; body.castShadow = true; g.add(body);
      const head = new T.Mesh(new T.SphereGeometry(1.05, 16, 12), skinM);
      head.position.y = 3.0; head.castShadow = true; g.add(head);
      // eyes + open mouth (shock) on the front of the head
      for (const ex of [-0.38, 0.38]) {
        const eye = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), darkM);
        eye.position.set(ex, 3.15, 0.98); g.add(eye);
      }
      const mouth = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), darkM);
      mouth.scale.set(1.2, 1.5, 0.6); mouth.position.set(0, 2.7, 0.98); g.add(mouth);
      // hair tuft
      const tuft = new T.Mesh(new T.ConeGeometry(0.22, 0.55, 8), goldM);
      tuft.position.set(0, 4.1, 0); tuft.rotation.z = 0.25; tuft.castShadow = true; g.add(tuft);
      // resting arm (left)
      const armL = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 1.1, 8), skinM);
      armL.position.set(-1.15, 1.5, 0.3); armL.rotation.z = 0.5; armL.castShadow = true; g.add(armL);
      // raised waving arm (right) — slides side to side via a driver
      const armR = new T.Group(); armR.position.set(1.15, 2.1, 0.3); g.add(armR);
      const armRc = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 1.15, 8), skinM);
      armRc.position.y = 0.55; armRc.rotation.z = -0.5; armRc.castShadow = true; armR.add(armRc);
      const hand = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), skinM);
      hand.position.set(0.32, 1.15, 0); hand.castShadow = true; armR.add(hand);
      this.drivers.push({ g: armR, bx: 1.15, mode: "sine", span: 0.22, speed: 2.2, ph: 0 });
      // feet
      for (const fx of [-0.55, 0.55]) {
        const foot = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), skinM);
        foot.scale.set(1.2, 0.7, 1.4); foot.position.set(fx, 0.42, 0.85); foot.castShadow = true; g.add(foot);
      }
      this.bobs.push({ g, by: 0.42, ph: 0, amp: 0.05, rate: 1.2 });
      return g;
    };
    // THE GIANT STAMP (shot 1): a HUGE red stamp — handle + base —
    // slamming down on the birth certificate (bob, big amp).
    // s = scale; the small desk stamp (shots 2-3) reuses it at s 0.45.
    // y = the surface it sits on (0.42 = birth certificate top,
    // 1.05 = desk/counter top); the slam bob bottoms out exactly
    // on that surface, never under it.
    const giantStamp = (parent: THREE.Object3D, x: number, z: number, s = 1, slam = false, y = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.CylinderGeometry(0.85, 0.95, 0.35, 14), redM);
      base.position.y = 0.18; base.castShadow = true; g.add(base);
      const pad = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 0.08, 14), darkM);
      pad.position.y = 0.04; g.add(pad);
      const neck = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 0.7, 10), woodM);
      neck.position.y = 0.7; neck.castShadow = true; g.add(neck);
      const handle = new T.Mesh(new T.SphereGeometry(0.42, 12, 8), woodDarkM);
      handle.position.y = 1.25; handle.castShadow = true; g.add(handle);
      if (slam) this.bobs.push({ g, by: y + 0.45, ph: 0.6, amp: 0.45, rate: 1.6 });
      return g;
    };
    // THE COMMITTEE DESK (shot 2): a long dark desk + the BIG
    // register book open on it + three chairs behind.
    const committeeDesk = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 6.5, 0.14, 1.5, 0, 0.95, 0, g);
      box(woodDarkM, 6.5, 0.9, 1.4, 0, 0.45, 0, g);
      box(goldM, 6.5, 0.06, 1.52, 0, 1.02, 0, g);
      // the big open register book: two angled white pages + dark cover
      const pageL = new T.Mesh(new T.BoxGeometry(1.5, 0.08, 1.1), whiteM);
      pageL.position.set(-0.75, 1.12, 0); pageL.rotation.z = 0.08; pageL.castShadow = true; g.add(pageL);
      const pageR = new T.Mesh(new T.BoxGeometry(1.5, 0.08, 1.1), whiteM);
      pageR.position.set(0.75, 1.12, 0); pageR.rotation.z = -0.08; pageR.castShadow = true; g.add(pageR);
      for (let i = 0; i < 3; i++) box(new T.MeshLambertMaterial({ color: "#8a8a92" }), 1.1, 0.02, 0.1, -0.75, 1.17, -0.3 + i * 0.3, g);
      for (let i = 0; i < 3; i++) box(new T.MeshLambertMaterial({ color: "#8a8a92" }), 1.1, 0.02, 0.1, 0.75, 1.17, -0.3 + i * 0.3, g);
      // three chairs behind the desk
      for (const cx2 of [-1.3, 0, 1.3]) {
        box(woodDarkM, 0.9, 0.1, 0.9, cx2, 0.55, -1.3, g);
        box(woodDarkM, 0.9, 1.0, 0.1, cx2, 1.0, -1.7, g);
      }
      return g;
    };
    // THE REGISTRY COUNTER (shot 3): a counter with a white top,
    // a small certificate, and the COIN STACK (the 4,300 krona fee).
    const registryCounter = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 5.5, 0.12, 1.3, 0, 0.95, 0, g);
      box(woodM, 5.5, 0.9, 1.2, 0, 0.45, 0, g);
      box(whiteM, 5.5, 0.06, 1.32, 0, 1.02, 0, g);
      // small certificate on the counter
      box(whiteM, 1.4, 0.04, 1.0, -0.6, 1.08, 0, g);
      for (let i = 0; i < 2; i++) box(new T.MeshLambertMaterial({ color: "#8a8a92" }), 1.0, 0.02, 0.08, -0.6, 1.11, -0.25 + i * 0.35, g);
      // the coin stack: three gold piles (the fee)
      for (let i = 0; i < 3; i++) {
        const pile = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.34, 12), goldM);
        pile.position.set(1.6 + i * 0.65, 1.22, 0.25); pile.castShadow = true; g.add(pile);
      }
      return g;
    };
    // THE PRAM (shots 3-4): a baby carriage — basket + hood +
    // wheels + handle. The baby sprite sits in it (story BABY_SPOTS).
    const pram = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const basket = new T.Mesh(new T.BoxGeometry(1.1, 0.45, 0.6), new T.MeshLambertMaterial({ color: "#3a6ab4" }));
      basket.position.y = 0.62; basket.castShadow = true; g.add(basket);
      const hood = new T.Mesh(new T.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshLambertMaterial({ color: "#2c4a7a" }));
      hood.position.set(-0.35, 0.85, 0); hood.rotation.z = 0.5; hood.castShadow = true; g.add(hood);
      for (const [wx, wz] of [[-0.4, 0.32], [0.4, 0.32], [-0.4, -0.32], [0.4, -0.32]] as const) {
        const wheel = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.08, 10), darkM);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.16, wz); wheel.castShadow = true; g.add(wheel);
      }
      const handle = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.7, 6), steelM);
      handle.position.set(0.62, 0.9, 0); handle.rotation.z = 0.6; g.add(handle);
      return g;
    };
    // THE LETTER BLOCKS (shot 4): four giant toy cubes — C, Q, W, Z —
    // on a low table, tilted and mid-topple. The visual for the
    // alphabet rule: these letters don't exist in Icelandic.
    const letterBlocks = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 6.0, 0.5, 1.6, 0, 0.25, 0, g);
      const defs: [string, string, number, number, number, number][] = [
        ["C", "#c0453a", -2.1, 1.05, 0, 0.18],
        ["Q", "#3a6ab4", -0.7, 1.05, 0, -0.28],
        ["W", "#e8c33a", 0.7, 1.05, 0, 0.32],
        ["Z", "#3a8a5a", 2.1, 1.15, 0.5, 0.9],
      ];
      for (const [letter, bg, lx, ly, lz, tilt] of defs) {
        const m = new T.Mesh(new T.BoxGeometry(1.15, 1.15, 1.15),
          new T.MeshLambertMaterial({ map: letterTex(letter, bg) }));
        m.position.set(lx, ly, lz); m.rotation.z = tilt; m.rotation.x = 0.1; m.castShadow = true; g.add(m);
        this.bobs.push({ g: m, by: ly, ph: lx, amp: 0.03, rate: 1.4 });
      }
      return g;
    };
    // THE JUDGE'S BENCH (shot 5): a long dark bench + the gavel +
    // the Iceland flag behind it.
    const judgeBench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 7.0, 0.16, 1.6, 0, 1.0, 0, g);
      box(woodDarkM, 7.0, 1.0, 1.5, 0, 0.5, 0, g);
      box(goldM, 7.0, 0.06, 1.62, 0, 1.08, 0, g);
      // gavel: head + handle, lying on the bench
      const head = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.5, 10), woodM);
      head.rotation.z = Math.PI / 2; head.position.set(0.9, 1.2, 0.3); head.castShadow = true; g.add(head);
      const handle = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.8, 8), woodM);
      handle.rotation.z = Math.PI / 2; handle.position.set(0.9, 1.2, 0.75); handle.castShadow = true; g.add(handle);
      const block = new T.Mesh(new T.CylinderGeometry(0.22, 0.24, 0.1, 10), woodDarkM);
      block.position.set(1.6, 1.14, 0.3); block.castShadow = true; g.add(block);
      flagPole(g, -3.2, -1.6, 0.9);
      flagPole(g, 3.2, -1.6, 0.9);
      return g;
    };
    // THE CHURCH TOWER (shots 4 + 7): Hallgrímskirkja — a tall
    // stepped concrete tower with vertical ribs. A full 3D tower,
    // never a flat backdrop.
    const churchTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(concreteM, 7.0, 1.0, 5.0, 0, 0.5, 0, g);
      for (let i = 0; i < 4; i++) {
        const w = 4.6 - i * 0.7;
        box(concreteM, w, 2.4, 3.6 - i * 0.4, 0, 2.2 + i * 2.4, 0, g);
      }
      const spire = new T.Mesh(new T.ConeGeometry(1.4, 2.6, 4), concreteM);
      spire.position.y = 12.4; spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      // vertical ribs on the front face
      for (const rx of [-1.6, -0.8, 0, 0.8, 1.6]) box(concreteM, 0.22, 9.6, 0.18, rx, 5.8, 1.85, g);
      box(warmWinM, 0.9, 2.2, 0.1, 0, 2.4, 1.9, g);
      return g;
    };
    // THE NAME BOOK (shot 6): a big open book on a stand — the
    // mother reads the name Blær from it. "Blær" is written on the
    // right page (canvas texture).
    const nameBook = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 0.12, 1.1, 0.9, 0, 0.55, 0, g);
      box(woodDarkM, 2.2, 0.08, 1.2, 0, 1.12, 0, g);
      const pageL = new T.Mesh(new T.BoxGeometry(1.05, 0.06, 1.1), whiteM);
      pageL.position.set(-0.52, 1.45, 0); pageL.rotation.z = 0.1; pageL.rotation.x = -0.5; pageL.castShadow = true; g.add(pageL);
      const pageR = new T.Mesh(new T.BoxGeometry(1.05, 0.06, 1.1),
        new T.MeshLambertMaterial({ map: ctex("blaer_page", 256, 256, (gg) => {
          gg.fillStyle = "#ffffff"; gg.fillRect(0, 0, 256, 256);
          gg.fillStyle = "#22222a"; gg.font = "bold 64px sans-serif"; gg.textAlign = "center"; gg.textBaseline = "middle";
          gg.fillText("Blær", 128, 128);
        }) }));
      pageR.position.set(0.52, 1.45, 0); pageR.rotation.z = -0.1; pageR.rotation.x = -0.5; pageR.castShadow = true; g.add(pageR);
      return g;
    };
    // THE SEA (shot 7): a wide blue band beyond the village
    const seaStrip = (parent: THREE.Object3D, x: number, z: number) => {
      const sea = new T.Mesh(new T.PlaneGeometry(60, 16), seaM);
      sea.rotation.x = -Math.PI / 2; sea.position.set(x, 0.06, z); parent.add(sea);
      return sea;
    };
    // a park bench (shot 7): seat + back + legs
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 1.8, 0.12, 0.5, 0, 0.45, 0, g);
      box(woodM, 1.8, 0.6, 0.1, 0, 0.8, -0.25, g);
      for (const lx of [-0.8, 0.8]) box(stoneM, 0.08, 0.45, 0.08, lx, 0.22, 0, g);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // paved courtyard + the grass band behind the actors
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), paveM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const lawn = new T.Mesh(new T.PlaneGeometry(30, 7), grassM);
      lawn.rotation.x = -Math.PI / 2; lawn.position.set(cx, 0.01, -14); lawn.receiveShadow = true; g.add(lawn);
      // hills + trees behind EVERY set
      hill(g, cx - 16, -52, 16, 12);
      hill(g, cx + 14, -56, 19, 14);
      hill(g, cx + 28, -48, 12, 10);
      birchTree(g, cx - 11, -30, 1.4);
      pineTree(g, cx + 12, -32, 1.6);
      birchTree(g, cx - 13, -24, 1.3);
      pineTree(g, cx + 13, -26, 1.2);
      lavaRock(g, cx - 8, -18, 1.0);
      lavaRock(g, cx + 8.5, -19, 0.8);

      if (si === 0) {
        // THE COMMITTEE HALL (hook): the hall
        // behind, the GIANT birth certificate
        // with the GIANT BABY on it, the GIANT
        // stamp slamming beside the baby
        // (STAMP_SPOTS[0] = stamp at +1.4 x),
        // flag poles flanking the hall
        committeeHall(g, cx, -20);
        birthCert(g, cx, -12);
        giantBaby(g, cx - 1.2, -12);
        const [sx, sz] = STAMP_SPOTS[0];
        giantStamp(g, cx + sx, sz, 1, true, 0.42);
        flagPole(g, cx - 8.5, -18, 1.0);
        flagPole(g, cx + 8.5, -18, 1.0);
        birchTree(g, cx - 9.5, -20, 1.5);
        pineTree(g, cx + 10, -22, 1.4);
      }
      if (si === 1) {
        // THE COMMITTEE DESK: the long desk +
        // the big register book, the small stamp
        // on the desk (STAMP_SPOTS[1]), the hall
        // behind
        committeeHall(g, cx, -24);
        committeeDesk(g, cx, -11);
        const [sx, sz] = STAMP_SPOTS[1];
        giantStamp(g, cx + sx, sz, 0.45, false, 1.05);
        birchTree(g, cx - 9.5, -20, 1.5);
        pineTree(g, cx + 10, -22, 1.4);
      }
      if (si === 2) {
        // THE REGISTRY (close-up): the counter
        // with the coin stack, the pram with the
        // baby (cast: cx-2.6, z -10.5), the stamp
        // in the clerk's raised hand
        // (STAMP_SPOTS[2]), houses behind
        registryCounter(g, cx, -11);
        pram(g, cx - 3.6, -9.5);
        const [sx, sz] = STAMP_SPOTS[2];
        giantStamp(g, cx + sx, sz, 0.45, false, 1.05);
        iceHouse(g, cx - 7.5, -20, 6, 1.0, wallRedM);
        pineTree(g, cx + 10, -22, 1.4);
      }
      if (si === 3) {
        // THE STREET: the toppling C/Q/W/Z
        // letter blocks, the pram, colourful
        // houses + the church tower behind
        letterBlocks(g, cx, -11);
        pram(g, cx - 2.8, -9.5);
        iceHouse(g, cx - 7.5, -20, 6, 1.0, wallBlueM);
        iceHouse(g, cx + 7.0, -22, 6, 1.0, wallYellowM);
        churchTower(g, cx + 12, -30, 0.85);
        birchTree(g, cx - 9.5, -19, 1.3);
        pineTree(g, cx + 9.0, -20, 1.2);
      }
      if (si === 4) {
        // THE COURTROOM: the judge's bench +
        // gavel + flags, houses behind
        judgeBench(g, cx, -12);
        iceHouse(g, cx - 8.5, -24, 6, 1.0, wallGreenM);
        iceHouse(g, cx + 8.0, -26, 6, 1.0, wallM);
        birchTree(g, cx - 10, -26, 1.4);
        pineTree(g, cx + 11, -27, 1.3);
      }
      if (si === 5) {
        // HOME (golden evening): the family
        // house with warm windows, the name
        // book on its stand, the bench
        iceHouse(g, cx, -14, 7, 1.1, wallRedM);
        nameBook(g, cx - 2.6, -10.0);
        bench(g, cx + 2.8, -8.5);
        birchTree(g, cx - 9.0, -20, 1.4);
        pineTree(g, cx + 9.5, -21, 1.3);
      }
      if (si === 6) {
        // THE VILLAGE (sunrise): colourful
        // houses, the church tower, snowy
        // mountains + the sea far behind
        iceHouse(g, cx - 7.5, -20, 6, 1.0, wallBlueM);
        iceHouse(g, cx + 7.0, -22, 6, 1.0, wallYellowM);
        iceHouse(g, cx - 12, -26, 5, 0.9, wallRedM);
        churchTower(g, cx + 12, -28, 1.0);
        bench(g, cx + 3.0, -8.2);
        seaStrip(g, cx, -52);
        snowMountain(g, cx + 34, -95);
        snowMountain(g, cx - 30, -98);
        birchTree(g, cx - 9.5, -18, 1.5);
        pineTree(g, cx + 9.5, -19, 1.4);
        pineTree(g, cx - 12, -26, 1.6);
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
    // drifting snowflakes (white dots, cold Icelandic air)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: "#ffffff", transparent: true, depthWrite: false, opacity: 0.75 });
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
    // snowflakes drift and fall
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
    // trees sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // the letter blocks + the giant baby + the giant stamp bob (never frozen props)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    // the giant baby's raised arm waves side to side (shot 1)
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
