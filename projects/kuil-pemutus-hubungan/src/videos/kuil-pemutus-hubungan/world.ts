// Tokeiji, Kamakura, as one three.js scene
// for the Kuil Pemutus Hubungan short — the
// SAMPLE style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT day, and a
// GIANT red sanmon gate filling the frame —
// cherry petals drifting, a kimono woman
// running through the gate, her husband stopped
// at the gate. Seven sets along X over one
// temple grounds: A the giant sanmon gate hook
// (0), B the stone path + hondo (-30), C the
// letter close-up with the hondo behind (+30),
// D the refuge garden (+60), E the barred gate
// with shimenawa (+90), F the ema board, golden
// evening (+120), G the temple grounds at
// sunset with hondo + pagoda (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered maple + cherry trees, stone
// lanterns, green hills behind. NO square
// plane ever reads as a floating rectangle:
// the gate, the hall, the pagoda and the ema
// board are full 3D volumes — never a bare
// vertical plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, ShotDef, SET_CXS, GROUND_Y, WRITER_SPOT, THREAD_SPOT } from "./story";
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

// grey stone paving: speckle + slab joints
const stoneTex = () => ctex("stoneHD", 512, 512, (g, r) => {
  g.fillStyle = "#9a9a92"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 50 | 0},${120 + r() * 45 | 0},${112 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${185 + r() * 20 | 0},${185 + r() * 25 | 0},${175 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // slab joints: soft dark grid lines
  g.strokeStyle = "rgba(70,70,66,0.35)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
  }
});
// pale zen-garden gravel: fine light speckle
const gravelTex = () => ctex("gravelHD", 256, 256, (g, r) => {
  g.fillStyle = "#d8d2c2"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${170 + r() * 60 | 0},${160 + r() * 55 | 0},${140 + r() * 45 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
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
type Smoke = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };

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
  private smokes: Smoke[] = [];
  private sways: Sway[] = [];
  private bobs: Bob[] = [];
  private drivers: Driver[] = [];
  private letter!: T.Group;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const stoneM = lam2(rep(stoneTex(), 6, 6), "#9a9a92", { rough: 1 });
    const stoneLightM = lam2(rep(stoneTex(), 4, 4), "#b8b8ae", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 3, 3), "#7a7a72", { rough: 1 });
    const gravelM = lam2(rep(gravelTex(), 2, 2), "#d8d2c2", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const mapleM = lam2(null, "#c0452c", { rough: 1 });
    const mapleM2 = lam2(null, "#e86a1c", { rough: 1 });
    const cherryM = lam2(null, "#f2a8c0", { rough: 1 });
    const cherryM2 = lam2(null, "#e88aa8", { rough: 1 });
    const hillM = lam2(null, "#3a7a3a", { rough: 1 });
    const hillM2 = lam2(null, "#2c6a32", { rough: 1 });
    const vermilionM = lam2(null, "#c81e1e", { rough: 0.8 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const roofM = lam2(null, "#2c3e50", { rough: 0.9 });
    const bambooM = lam2(null, "#7a9a4a", { rough: 1 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const threadM = new T.MeshLambertMaterial({ color: "#c81e1e", side: T.DoubleSide });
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
    this.hemi = new T.HemisphereLight(0xdcecff, 0xb8b8ae, 0.55);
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
    // a gabled roof: extruded triangle, ridge along X after the Y-rotation.
    // w = span along X, h = rise, d = depth along Z.
    const roof = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material) => {
      const shape = new T.Shape();
      shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
      const geo = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
      geo.translate(0, 0, -d / 2);
      const rf = new T.Mesh(geo, m);
      rf.position.set(x, y, z); rf.castShadow = true; parent.add(rf);
      return rf;
    };
    // a green hill: a big smooth flattened dome.
    const hill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number, m = hillM) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const dome = new T.Mesh(new T.SphereGeometry(rad, 20, 12), m);
      dome.scale.set(1.5, h / rad, 1.0); dome.position.y = 0; dome.castShadow = true; dome.receiveShadow = true; g.add(dome);
      return g;
    };
    // a maple tree: slim trunk + stacked red-orange cones
    const mapleTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.18 * s, 3.0 * s, 7), trunkM);
      trunk.position.y = 1.5 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.3 * s, 2.0 * s, 8), mapleM);
      c1.position.y = 3.4 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(0.95 * s, 1.8 * s, 8), mapleM2);
      c2.position.y = 4.6 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.6 * s, 1.4 * s, 8), mapleM);
      c3.position.y = 5.6 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a cherry tree: trunk + layered pink blossom puffs
    const cherryTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.2 * s, 3.2 * s, 7), trunkM);
      trunk.position.y = 1.6 * s; trunk.castShadow = true; g.add(trunk);
      const b1 = new T.Mesh(new T.SphereGeometry(1.5 * s, 10, 8), cherryM);
      b1.scale.set(1.2, 0.75, 1.2); b1.position.y = 3.8 * s; b1.castShadow = true; g.add(b1);
      const b2 = new T.Mesh(new T.SphereGeometry(1.1 * s, 10, 8), cherryM2);
      b2.scale.set(1.2, 0.75, 1.2); b2.position.set(0.4 * s, 4.7 * s, 0.2 * s); b2.castShadow = true; g.add(b2);
      const b3 = new T.Mesh(new T.SphereGeometry(0.8 * s, 10, 8), cherryM);
      b3.scale.set(1.2, 0.75, 1.2); b3.position.set(-0.3 * s, 5.3 * s, -0.2 * s); b3.castShadow = true; g.add(b3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.01 });
      return g;
    };
    // a stone lantern (toro): base + pillar + light box + cap roof
    const stoneLantern = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(stoneDarkM, 0.9, 0.25, 0.9, 0, 0.12, 0, g);
      box(stoneM, 0.5, 0.9, 0.5, 0, 0.7, 0, g);
      box(stoneLightM, 0.7, 0.6, 0.7, 0, 1.45, 0, g);
      box(warmWinM, 0.4, 0.35, 0.05, 0, 1.45, 0.36, g);
      const cap = new T.Mesh(new T.ConeGeometry(0.62, 0.5, 4), stoneDarkM);
      cap.position.y = 2.0; cap.rotation.y = Math.PI / 4; cap.castShadow = true; g.add(cap);
      box(stoneDarkM, 0.2, 0.25, 0.2, 0, 2.35, 0, g);
      return g;
    };
    // a bamboo fence: a row of thin poles + two rails
    const bambooFence = (parent: THREE.Object3D, x: number, z: number, len: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const n = Math.round(len / 0.35);
      for (let i = 0; i <= n; i++) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.6, 6), bambooM);
        pole.position.set(-len / 2 + i * 0.35, 0.8, 0); pole.castShadow = true; g.add(pole);
      }
      for (const ry of [0.5, 1.3]) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, len, 6), woodDarkM);
        rail.rotation.z = Math.PI / 2; rail.position.set(0, ry, 0); g.add(rail);
      }
      return g;
    };
    // the sanmon gate: two vermilion pillars, a
    // crossbeam, and a double gabled roof with a
    // gold plaque — the giant red gate of shot 1
    const sanmonGate = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-3.2 * s, 3.2 * s]) {
        const pillar = new T.Mesh(new T.CylinderGeometry(0.42 * s, 0.48 * s, 6.0 * s, 10), vermilionM);
        pillar.position.set(px, 3.0 * s, 0); pillar.castShadow = true; g.add(pillar);
        box(stoneDarkM, 1.1 * s, 0.4 * s, 1.1 * s, px, 0.2 * s, 0, g);
      }
      box(vermilionM, 8.0 * s, 0.5 * s, 0.7 * s, 0, 5.6 * s, 0, g);
      box(woodDarkM, 8.6 * s, 0.35 * s, 1.0 * s, 0, 6.1 * s, 0, g);
      roof(g, 0, 6.3 * s, 0, 9.6 * s, 1.6 * s, 3.2 * s, roofM);
      roof(g, 0, 8.1 * s, 0, 6.4 * s, 1.2 * s, 2.4 * s, roofM);
      box(goldM, 1.4 * s, 0.9 * s, 0.15 * s, 0, 5.0 * s, 0.4 * s, g);
      box(woodDarkM, 1.6 * s, 1.1 * s, 0.1 * s, 0, 5.0 * s, 0.35 * s, g);
      return g;
    };
    // the hondo (main hall): platform, wooden
    // walls, columns, and a big gabled roof
    const hondo = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 9.0 * s, 0.8 * s, 6.0 * s, 0, 0.4 * s, 0, g);
      box(woodM, 7.0 * s, 2.6 * s, 4.4 * s, 0, 2.1 * s, 0, g);
      for (const px of [-3.0 * s, -1.0 * s, 1.0 * s, 3.0 * s]) {
        const col = new T.Mesh(new T.CylinderGeometry(0.22 * s, 0.22 * s, 2.6 * s, 8), woodDarkM);
        col.position.set(px, 2.1 * s, 2.25 * s); col.castShadow = true; g.add(col);
      }
      box(warmWinM, 1.2 * s, 1.4 * s, 0.1 * s, 0, 2.0 * s, 2.25 * s, g);
      box(roofM, 8.2 * s, 0.4 * s, 5.6 * s, 0, 3.5 * s, 0, g);
      roof(g, 0, 3.7 * s, 0, 9.2 * s, 1.8 * s, 6.0 * s, roofM);
      for (let i = 0; i < 3; i++) box(stoneLightM, 3.0 * s, 0.25 * s, 0.7 * s, 0, 0.12 + i * 0.25, 3.3 * s + i * 0.6 * s, g);
      return g;
    };
    // a three-tier pagoda: stacked boxes with
    // shrinking gabled roofs
    const pagoda = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const tiers = [[3.2, 1.6, 4.2], [2.4, 1.5, 3.4], [1.7, 1.4, 2.6]];
      let y = 0;
      for (const [w, h, rw] of tiers) {
        box(vermilionM, w * s, h * s, w * s, 0, y + (h * s) / 2, 0, g);
        box(warmWinM, (w * 0.5) * s, 0.5 * s, 0.1 * s, 0, y + (h * s) / 2, (w * s) / 2 + 0.02, g);
        roof(g, 0, y + h * s, 0, rw * s, 0.9 * s, rw * s, roofM);
        y += h * s + 0.9 * s;
      }
      box(goldM, 0.15 * s, 1.0 * s, 0.15 * s, 0, y + 0.4 * s, 0, g);
      return g;
    };
    // the ema board: a wall of wooden wish
    // plaques under a small roof, on two posts
    const emaBoard = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-4.2, 4.2]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.18, 0.2, 3.4, 8), woodDarkM);
        post.position.set(px, 1.7, 0); post.castShadow = true; g.add(post);
      }
      box(woodM, 8.6, 2.6, 0.25, 0, 1.7, 0, g);
      const cols = [0xc81e1e, 0xd4a017, 0x2c6a8a, 0x3a7a3a, 0xd97b29, 0x8a5aa8];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 12; col++) {
          const px = -3.7 + col * 0.68, py = 0.75 + row * 0.6;
          const plaque = new T.Mesh(new T.BoxGeometry(0.5, 0.48, 0.06), lam2(null, cols[(row * 12 + col) % 6], { rough: 1 }));
          plaque.position.set(px, py, 0.16); plaque.rotation.z = (r() - 0.5) * 0.12; g.add(plaque);
        }
      }
      roof(g, 0, 3.1, 0, 9.4, 0.9, 1.6, roofM);
      return g;
    };
    // the shimenawa rope across the gate: two
    // posts, a thick rope, white paper shide
    const shimenawa = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-4.0, 4.0]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 2.0, 8), woodDarkM);
        post.position.set(px, 1.0, 0); post.castShadow = true; g.add(post);
      }
      const ropeM = lam2(null, "#9a7f4a", { rough: 1 });
      const rope = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 8.0, 8), ropeM);
      rope.rotation.z = Math.PI / 2; rope.position.set(0, 1.75, 0); rope.castShadow = true; g.add(rope);
      for (const sx of [-2.5, 0, 2.5]) {
        const shide = new T.Mesh(new T.BoxGeometry(0.14, 0.55, 0.02), paperM);
        shide.position.set(sx, 1.45, 0); shide.rotation.z = (r() - 0.5) * 0.3; g.add(shide);
      }
      return g;
    };
    // the writing desk: a low table with a
    // white sheet of paper + an inkstone
    const writingDesk = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 1.4, 0.35, 0.8, 0, 0.45, 0, g);
      for (const [lx, lz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.3, 0.1), woodDarkM);
        leg.position.set(lx, 0.15, lz); g.add(leg);
      }
      const sheet = new T.Mesh(new T.PlaneGeometry(0.55, 0.75), paperM);
      sheet.rotation.x = -Math.PI / 2; sheet.position.set(-0.2, 0.64, 0); g.add(sheet);
      box(darkM, 0.25, 0.08, 0.2, 0.45, 0.66, 0.1, g);
      return g;
    };
    // the thread station: two posts with a red
    // thread stretched between them — the woman
    // at THREAD_SPOT cuts it with scissors
    const threadStation = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-0.4, 0.4]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.2, 6), woodDarkM);
        post.position.set(px, 0.6, 0); post.castShadow = true; g.add(post);
      }
      const thread = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.8, 6), threadM);
      thread.rotation.z = Math.PI / 2; thread.position.set(0, 1.1, 0); g.add(thread);
      return g;
    };
    // the zen garden: a raked gravel patch
    // with three standing rocks
    const zenGarden = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const patch = new T.Mesh(new T.PlaneGeometry(12, 8), gravelM);
      patch.rotation.x = -Math.PI / 2; patch.position.set(0, 0.05, 0); patch.receiveShadow = true; g.add(patch);
      const rocks: [number, number, number, number][] = [[-3.5, -2, 1.1, 0.9], [0.5, 1.5, 1.5, 1.2], [3.8, -1, 0.8, 0.7]];
      for (const [rx, rz, rh, rw] of rocks) {
        const rock = new T.Mesh(new T.SphereGeometry(rw, 10, 8), rockM);
        rock.scale.set(1, rh / rw, 0.8); rock.position.set(rx, rh * 0.4, rz); rock.castShadow = true; g.add(rock);
      }
      return g;
    };

    // the divorce letter: a white sheet with
    // three thin lines, riding the hero's raised
    // hand in shot 3, hidden in other shots
    this.letter = new T.Group();
    const sheetMesh = new T.Mesh(new T.PlaneGeometry(0.34, 0.46), paperM);
    sheetMesh.castShadow = true; this.letter.add(sheetMesh);
    for (let i = 0; i < 3; i++) {
      const line = new T.Mesh(new T.BoxGeometry(0.24, 0.02, 0.01), darkM);
      line.position.set(0, 0.12 - i * 0.1, 0.01); this.letter.add(line);
    }
    this.letter.visible = false;
    this.group.add(this.letter);

    // sets
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // stone-paved ground under every set
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), stoneM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // distant green hills behind every set
      hill(g, -16, -55, 8, 13, hillM);
      hill(g, 14, -60, 10, 15, hillM2);
      hill(g, 2, -70, 12, 18, hillM);
      // maple + cherry OUTSIDE the camera corridor
      mapleTree(g, -13.5, -24, 1.1);
      cherryTree(g, 13.5, -26, 1.15);
      stoneLantern(g, -7.5, -13, 1);
      stoneLantern(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE SANMON GATE: the giant red
        // gate fills the frame, cherry tree
        // arching over the gate, lanterns at
        // the gate base
        sanmonGate(g, 0, -21, 1.15);
        cherryTree(g, -11.5, -19, 1.2);
        cherryTree(g, 11.5, -19, 1.1);
        mapleTree(g, -13, -30, 1.0);
        mapleTree(g, 13, -30, 1.05);
        stoneLantern(g, -4.6, -19.5, 1.1);
        stoneLantern(g, 4.6, -19.5, 1.1);
      }
      if (si === 1) {
        // B — THE STONE PATH: the hondo ahead,
        // a bamboo fence along the path, an
        // incense burner smoking by the hall
        hondo(g, 0, -18, 1);
        bambooFence(g, -9, -12, 10);
        bambooFence(g, 9, -12, 10);
        mapleTree(g, -11, -20, 1.0);
        cherryTree(g, 11, -22, 1.1);
        const burner = new T.Mesh(new T.CylinderGeometry(0.5, 0.35, 0.7, 10), goldM);
        burner.position.set(-4.5, 0.35, -15); burner.castShadow = true; g.add(burner);
      }
      if (si === 2) {
        // C — THE LETTER: the hondo behind the
        // writer's desk, lanterns flanking the
        // close-up, cherry overhead
        hondo(g, 2, -20, 0.85);
        writingDesk(g, WRITER_SPOT[0], WRITER_SPOT[1]);
        stoneLantern(g, -5.5, -12, 1);
        stoneLantern(g, 5.5, -12, 1);
        cherryTree(g, -12, -22, 1.0);
        mapleTree(g, 12, -22, 1.0);
      }
      if (si === 3) {
        // D — THE REFUGE GARDEN: the zen
        // garden with standing rocks, a bamboo
        // fence, the hondo peeking behind
        zenGarden(g, 0, -14);
        bambooFence(g, 0, -19, 16);
        hondo(g, 6, -26, 0.7);
        mapleTree(g, -12, -20, 1.0);
        cherryTree(g, 12, -24, 1.1);
        stoneLantern(g, -6.5, -10, 1);
      }
      if (si === 4) {
        // E — THE BARRED GATE: the shimenawa
        // rope across the gate, a small gate
        // behind it, cherry + maple framing
        shimenawa(g, 0, -10.5);
        sanmonGate(g, 0, -22, 0.8);
        cherryTree(g, -11, -20, 1.0);
        mapleTree(g, 11, -20, 1.05);
        stoneLantern(g, -5.5, -12, 1);
        stoneLantern(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE EMA BOARD: the wall of wish
        // plaques, the thread station, cherry
        // + lanterns in golden evening
        emaBoard(g, 0, -14);
        threadStation(g, THREAD_SPOT[0], THREAD_SPOT[1]);
        cherryTree(g, -12, -20, 1.1);
        mapleTree(g, 12, -20, 1.0);
        stoneLantern(g, -6.5, -11, 1);
        stoneLantern(g, 6.5, -11, 1);
      }
      if (si === 6) {
        // G — THE GROUNDS AT SUNSET: the hondo
        // + the three-tier pagoda, cherry +
        // maple + lanterns, hills behind
        hondo(g, -4, -20, 0.95);
        pagoda(g, 7, -24, 1.1);
        cherryTree(g, -12, -22, 1.15);
        mapleTree(g, 13, -24, 1.1);
        stoneLantern(g, -8, -12, 1.1);
        stoneLantern(g, 2, -11, 1);
      }
    });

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
    // cherry petals drifting across the world (the "sand dust" of this temple)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: "#f2a8c0", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }
    // incense smoke: puffs above the burner by the hondo in set B (x=-30)
    // and above the hondo in set G (x=150)
    for (const [bx, bz] of [[-34.5, -15], [146, -20]] as const) {
      for (let i = 0; i < 3; i++) {
        const sm = new T.SpriteMaterial({ map: petT, color: "#e8e8e8", transparent: true, depthWrite: false, opacity: 0.5 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.9, 1.4);
        s.scale.set(sz, sz * 0.7, 1);
        const px = bx + (r() - 0.5) * 0.5, py = 1.0 + i * 0.5, pz = bz + (r() - 0.5) * 0.5;
        s.position.set(px, py, pz);
        this.group.add(s);
        this.smokes.push({ s, bx: px, by: py, bz: pz, ph: r() * 6.28, speed: rr2(0.2, 0.4), size: sz });
      }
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
      (pt.s.material as T.SpriteMaterial).opacity = 0.6 * Math.sin(Math.PI * Math.min(1, cyc * 1.1 + 0.05));
      const sc2 = pt.size * (1 + 0.15 * Math.sin(tt * 2 + pt.ph));
      pt.s.scale.set(sc2, sc2, 1);
    }
    // incense smoke rises and drifts
    for (const sm of this.smokes) {
      const cyc = (tt * sm.speed * 0.1 + sm.ph * 0.13) % 1;
      sm.s.position.set(
        sm.bx + cyc * 6,
        sm.by + cyc * 4,
        sm.bz,
      );
      (sm.s.material as T.SpriteMaterial).opacity = 0.8 * (1 - cyc * 0.6);
      const sc3 = sm.size * (1 + cyc * 0.8);
      sm.s.scale.set(sc3, sc3 * 0.5, 1);
    }
    // trees sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // props bob (never frozen props)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    for (const d of this.drivers) {
      if (d.mode === "sine") d.g.position.x = d.bx + Math.sin(tt * d.speed + d.ph) * d.span;
      else d.g.position.x = d.bx + (((tt * d.speed + d.ph) % d.span) - d.span / 2);
    }
    // the divorce letter rides the hero's raised hand in shot 3, hidden elsewhere
    if (id === 3) {
      this.letter.visible = true;
      this.letter.position.set(cx + 0.38, 1.82 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.letter.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.letter.visible = false;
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
