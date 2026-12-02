// Seoul, Korea, as one three.js scene
// for the Korea Sup Rumput Laut short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT day, and a
// GIANT bowl of dark green seaweed soup with
// glossy broth and steam curling up — the
// anomaly itself filling the frame. Seven
// sets along X over Korea: A the home dining
// room hook (0), B the birthday breakfast
// table (-30), C the postpartum room (+30),
// D the open sea with the whale (+60), E the
// kitchen (+90), F the exam hall, golden
// evening (+120), G the wide Seoul skyline at
// sunset with N Seoul Tower (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the giant bowl, the
// dining tables, the hanok houses, the whale,
// the exam desks and N Seoul Tower are full 3D
// volumes — never a bare vertical plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, ShotDef, SET_CXS, GROUND_Y } from "./story";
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
// warm wooden floor: planks + grain
const woodFloorTex = () => ctex("woodFloorHD", 512, 512, (g, r) => {
  g.fillStyle = "#a87948"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "#9a6a3c" : "#b08254";
    g.fillRect(0, i * 64, 512, 64);
    g.strokeStyle = "rgba(60,40,20,0.5)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${90 + r() * 60 | 0},${60 + r() * 40 | 0},${30 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 2);
  }
});
// green lawn: fine light speckle
const grassTex = () => ctex("grassHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a9a4a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${60 + r() * 60 | 0},${140 + r() * 60 | 0},${50 + r() * 40 | 0},${0.15 + r() * 0.3})`;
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
  private bowlProp!: T.Group;
  private whale!: T.Group;
  private boat!: T.Group;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const stoneM = lam2(rep(stoneTex(), 6, 6), "#9a9a92", { rough: 1 });
    const stoneLightM = lam2(rep(stoneTex(), 4, 4), "#b8b8ae", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 3, 3), "#7a7a72", { rough: 1 });
    const woodFloorM = lam2(rep(woodFloorTex(), 4, 4), "#a87948", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 2, 2), "#5a9a4a", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM = lam2(null, "#3a7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#2c6a32", { rough: 1 });
    const blossomM = lam2(null, "#f2a8c0", { rough: 1 });
    const blossomM2 = lam2(null, "#fdf6ec", { rough: 1 });
    const roseM = lam2(null, "#c81e1e", { rough: 1 });
    const roseM2 = lam2(null, "#e86e9a", { rough: 1 });
    const hillM = lam2(null, "#3a7a3a", { rough: 1 });
    const hillM2 = lam2(null, "#2c6a32", { rough: 1 });
    const redM = lam2(null, "#c81e1e", { rough: 0.8 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const woodLightM = lam2(null, "#c8a878", { rough: 1 });
    const roofM = lam2(null, "#2c3e50", { rough: 0.9 });
    const thatchM = lam2(null, "#b89a5a", { rough: 1 });
    const thatchDarkM = lam2(null, "#8a6a3a", { rough: 1 });
    const soupM = lam2(null, "#1e4a2a", { rough: 0.55 });
    const brothM = lam2(null, "#2c5a34", { rough: 0.5 });
    const seaweedM = lam2(null, "#16351e", { rough: 0.7 });
    const beefM = lam2(null, "#6a3a2a", { rough: 0.8 });
    const sesameM = lam2(null, "#c9a227", { rough: 0.4 });
    const milkM = lam2(null, "#f7f5ef", { rough: 0.8 });
    const seaM = lam2(null, "#2a6a8a", { rough: 0.45 });
    const seaDeepM = lam2(null, "#1e4a6a", { rough: 0.5 });
    const awningM = lam2(null, "#c0453a", { rough: 0.9 });
    const awningM2 = lam2(null, "#2c6a32", { rough: 0.9 });
    const hanokGreenM = lam2(null, "#2c5a34", { rough: 0.9 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = new T.MeshLambertMaterial({ color: "#b8d8e8", transparent: true, opacity: 0.25, side: T.DoubleSide });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const whaleM = lam2(null, "#5a7a9a", { rough: 0.7 });
    const whaleBellyM = lam2(null, "#d8e2ec", { rough: 0.7 });
    const chalkM = lam2(null, "#2c4a3a", { rough: 0.9 });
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
    // a leafy tree: slim trunk + stacked green cones
    const leafTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.18 * s, 3.0 * s, 7), trunkM);
      trunk.position.y = 1.5 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.3 * s, 2.0 * s, 8), leafM);
      c1.position.y = 3.4 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(0.95 * s, 1.8 * s, 8), leafM2);
      c2.position.y = 4.6 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.6 * s, 1.4 * s, 8), leafM);
      c3.position.y = 5.6 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a modern street lamp: dark pole + warm glowing head
    const streetLamp = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 3.4, 8), darkM);
      pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
      const head = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), warmWinM);
      head.position.y = 3.5; g.add(head);
      box(darkM, 0.5, 0.12, 0.5, 0, 3.28, 0, g);
      return g;
    };
    // string lights: two poles + glowing bulbs
    // sagging between them
    function stringLights(parent: THREE.Object3D, x0: number, x1: number, y: number, z: number) {
      const g = new T.Group(); g.position.set(0, 0, z); parent.add(g);
      for (const px of [x0, x1]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, y, 8), darkM);
        pole.position.set(px, y / 2, 0); pole.castShadow = true; g.add(pole);
      }
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const u = i / n, bx = x0 + (x1 - x0) * u;
        const by = y - Math.sin(u * Math.PI) * 0.7;
        const bulb = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), warmWinM);
        bulb.position.set(bx, by, 0); g.add(bulb);
      }
      return g;
    }
    // a park bench: seat + back + legs, sitting ON the ground
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.12, 0.6, 0, 0.5, 0, g);
      box(woodM, 2.2, 0.5, 0.1, 0, 0.85, -0.28, g);
      for (const px of [-0.9, 0.9]) box(woodDarkM, 0.12, 0.5, 0.55, px, 0.25, 0, g);
      return g;
    };
    // a hanok house: a wooden volume with paper
    // windows, a low stone base and a curved
    // tiled roof — never a bare plane
    const hanok = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, awn: THREE.Material) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, w, 0.8, d, 0, 0.4, 0, g);
      const body = box(woodLightM, w, h, d, 0, 0.8 + h / 2, 0, g);
      body.castShadow = true;
      for (let row = 0; row < Math.floor(h / 3); row++) {
        for (let col = 0; col < Math.floor(w / 2); col++) {
          if (r() < 0.5) box(warmWinM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 2 + row * 3, d / 2 + 0.02, g);
          else box(paperM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 2 + row * 3, d / 2 + 0.02, g);
        }
      }
      // a striped awning over the ground floor
      box(awn, w * 0.8, 0.12, 1.2, 0, 3.1, d / 2 + 0.5, g);
      box(woodDarkM, w * 0.8, 0.08, 0.08, 0, 2.6, d / 2 + 1.05, g);
      roof(g, 0, 0.8 + h, 0, w + 0.4, 1.2, d + 0.4, thatchDarkM);
      roof(g, 0, 0.8 + h, 0, w + 0.9, 0.35, d + 0.9, thatchM);
      return g;
    };
    // a low Korean dining table + round floor cushions
    const diningTable = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(woodM, 2.4, 0.1, 1.4, 0, 0.35, 0, g);
      for (const [lx, lz] of [[-1.0, -0.55], [1.0, -0.55], [-1.0, 0.55], [1.0, 0.55]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.35, 0.1), woodDarkM);
        leg.position.set(lx, 0.18, lz); g.add(leg);
      }
      // round floor cushions around it
      for (const [sx, sz, sm] of [[-1.6, 0.9, redM], [1.6, 0.9, awningM2], [-1.6, -0.9, awningM2], [1.6, -0.9, redM]] as const) {
        const cushion = new T.Mesh(new T.CylinderGeometry(0.32, 0.36, 0.14, 12), sm);
        cushion.position.set(sx, 0.07, sz); cushion.castShadow = true; g.add(cushion);
      }
      return g;
    };
    // a small bowl of miyeokguk: white bowl, dark
    // green broth, seaweed strands on top — sits
    // ON tables, never floats
    const soupBowl = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const bowl = new T.Mesh(new T.CylinderGeometry(0.2, 0.13, 0.16, 14), milkM);
      bowl.position.y = 0.08; bowl.castShadow = true; g.add(bowl);
      const broth = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.03, 14), brothM);
      broth.position.y = 0.15; g.add(broth);
      // seaweed strands floating on the broth
      for (let i = 0; i < 3; i++) {
        const strand = new T.Mesh(new T.BoxGeometry(0.16, 0.015, 0.05), seaweedM);
        strand.position.set(-0.06 + i * 0.06, 0.165, (i % 2 ? 0.04 : -0.04));
        strand.rotation.y = (i - 1) * 0.5; g.add(strand);
      }
      const saucer = new T.Mesh(new T.CylinderGeometry(0.26, 0.22, 0.03, 14), paperM);
      saucer.position.y = 0.015; g.add(saucer);
      return g;
    };
    // the GIANT bowl of miyeokguk of shot 1: a
    // huge white bowl (radius 2.2, height 2.4)
    // on a low stone table, dark green broth
    // inside, seaweed strands on top, steam
    // curling up — a full 3D volume, never a plane
    const giantBowl = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneDarkM, 6.4, 0.6, 6.4, 0, 0.3, 0, g);
      const bowl = new T.Mesh(new T.CylinderGeometry(2.3, 1.7, 2.4, 20), milkM);
      bowl.position.y = 1.8; bowl.castShadow = true; g.add(bowl);
      const broth = new T.Mesh(new T.CylinderGeometry(2.15, 2.15, 0.25, 20), brothM);
      broth.position.y = 2.9; g.add(broth);
      // big seaweed strands on the glossy broth
      for (let i = 0; i < 5; i++) {
        const strand = new T.Mesh(new T.BoxGeometry(1.6, 0.06, 0.4), seaweedM);
        strand.position.set(-1.2 + i * 0.6, 3.05, (i % 2 ? 0.5 : -0.5));
        strand.rotation.y = (i - 2) * 0.35; g.add(strand);
      }
      // a long wooden ladle resting on the rim
      const ladle = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 2.6, 8), woodM);
      ladle.position.set(1.4, 3.6, 0.4); ladle.rotation.z = 0.5; g.add(ladle);
      const scoop = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), woodDarkM);
      scoop.scale.set(1, 0.5, 1); scoop.position.set(2.0, 4.7, 0.4); g.add(scoop);
      return g;
    };
    // the birthday breakfast table: a long low
    // dining table with a soup pot, bowls of
    // miyeokguk and side dishes, floor cushions
    const birthdayTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 6.4, 0.12, 2.0, 0, 0.4, 0, g);
      for (const [lx, lz] of [[-2.9, -0.8], [2.9, -0.8], [-2.9, 0.8], [2.9, 0.8]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.12, 0.4, 0.12), woodDarkM);
        leg.position.set(lx, 0.2, lz); g.add(leg);
      }
      // the soup pot at the right end (mother serves from here)
      const pot = new T.Mesh(new T.CylinderGeometry(0.55, 0.45, 0.5, 14), steelM);
      pot.position.set(1.6, 0.7, 0); pot.castShadow = true; g.add(pot);
      const potBroth = new T.Mesh(new T.CylinderGeometry(0.48, 0.48, 0.04, 14), brothM);
      potBroth.position.set(1.6, 0.94, 0); g.add(potBroth);
      // bowls of miyeokguk down the table
      soupBowl(g, -2.2, 0.46, 0.3, 1);
      soupBowl(g, -0.8, 0.46, -0.3, 1);
      soupBowl(g, 0.4, 0.46, 0.3, 1);
      // small side-dish plates
      for (const [px, pz] of [[-1.5, -0.5], [0.9, -0.55], [2.5, 0.4]] as const) {
        const plate = new T.Mesh(new T.CylinderGeometry(0.22, 0.18, 0.05, 12), paperM);
        plate.position.set(px, 0.48, pz); g.add(plate);
      }
      // floor cushions on both sides
      for (const [sx, sz, sm] of [[-2.2, 1.3, redM], [-0.4, 1.3, awningM2], [1.4, 1.3, roseM2], [-2.2, -1.3, awningM2], [0.2, -1.3, redM], [2.2, -1.3, roseM2]] as const) {
        const cushion = new T.Mesh(new T.CylinderGeometry(0.32, 0.36, 0.14, 12), sm);
        cushion.position.set(sx, 0.07, sz); cushion.castShadow = true; g.add(cushion);
      }
      return g;
    };
    // the postpartum bed: a low wooden bed with a
    // mattress, pillow and blanket, a bedside tray
    // with soup, and the baby's bassinet beside it
    const postpartumBed = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 2.6, 0.5, 1.6, 0, 0.25, 0, g);
      box(milkM, 2.4, 0.25, 1.4, 0, 0.6, 0, g);
      // pillow + folded blanket
      box(paperM, 0.7, 0.18, 0.9, -0.8, 0.8, 0, g);
      box(roseM2, 1.2, 0.15, 1.3, 0.5, 0.78, 0, g);
      // bedside tray with a bowl of soup
      box(woodM, 1.0, 0.08, 0.7, 1.9, 0.45, 0.6, g);
      for (const [lx, lz] of [[1.5, 0.35], [2.3, 0.35], [1.5, 0.85], [2.3, 0.85]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.07, 0.45, 0.07), woodDarkM);
        leg.position.set(lx, 0.22, lz); g.add(leg);
      }
      soupBowl(g, 1.9, 0.49, 0.6, 1);
      // the baby's bassinet with a tiny bundle
      const bas = new T.Group(); bas.position.set(2.6, 0, -0.9); g.add(bas);
      box(woodM, 1.1, 0.4, 0.7, 0, 0.35, 0, bas);
      for (const [lx, lz] of [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.07, 0.35, 0.07), woodDarkM);
        leg.position.set(lx, 0.18, lz); bas.add(leg);
      }
      const bundle = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), blossomM2);
      bundle.scale.set(1.4, 0.6, 1); bundle.position.set(0, 0.6, 0); bas.add(bundle);
      return g;
    };
    // the GIANT WHALE of shot 4: a big blue-grey
    // whale surfacing, tail fluke raised, spout
    // spraying — a full 3D volume, never a plane
    const whale = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(2.2, 18, 12), whaleM);
      body.scale.set(2.2, 0.85, 1.0); body.position.set(0, 1.4, 0); body.castShadow = true; g.add(body);
      const belly = new T.Mesh(new T.SphereGeometry(2.0, 18, 12), whaleBellyM);
      belly.scale.set(2.0, 0.55, 0.95); belly.position.set(0, 0.9, 0); g.add(belly);
      // tail fluke raised at the rear — BIG so it
      // reads as a whale's tail, not debris
      const flukeL = new T.Mesh(new T.BoxGeometry(2.2, 0.35, 1.4), whaleM);
      flukeL.position.set(-4.9, 3.0, 0.5); flukeL.rotation.z = 0.85; flukeL.rotation.y = 0.3; g.add(flukeL);
      const flukeR = new T.Mesh(new T.BoxGeometry(2.2, 0.35, 1.4), whaleM);
      flukeR.position.set(-4.9, 3.0, -0.5); flukeR.rotation.z = 0.85; flukeR.rotation.y = -0.3; g.add(flukeR);
      // dorsal fin + pectoral fin
      const dorsal = new T.Mesh(new T.ConeGeometry(0.7, 1.6, 8), whaleM);
      dorsal.position.set(-0.8, 3.2, 0); dorsal.rotation.z = -0.3; g.add(dorsal);
      const pec = new T.Mesh(new T.BoxGeometry(1.4, 0.2, 0.6), whaleM);
      pec.position.set(1.2, 0.6, 1.6); pec.rotation.z = -0.4; g.add(pec);
      // an eye at the head end so the body reads as a whale
      const eye = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), darkM);
      eye.position.set(4.3, 1.9, 0.95); g.add(eye);
      // spout spray above the blowhole — SEATED on
      // the back, not floating above it
      const spout = new T.Mesh(new T.ConeGeometry(0.7, 2.2, 10), whiteM);
      spout.position.set(3.2, 3.5, 0); g.add(spout);
      const spoutTop = new T.Mesh(new T.SphereGeometry(0.7, 10, 8), whiteM);
      spoutTop.scale.set(1, 0.6, 1); spoutTop.position.set(3.2, 4.5, 0); g.add(spoutTop);
      return g;
    };
    // a small wooden fishing boat bobbing on the sea
    const boat = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(2.6, 0.5, 1.0), woodM);
      hull.position.y = 0.3; hull.castShadow = true; g.add(hull);
      const bow = new T.Mesh(new T.ConeGeometry(0.5, 1.0, 4), woodDarkM);
      bow.position.set(1.7, 0.3, 0); bow.rotation.z = -Math.PI / 2; g.add(bow);
      const mast = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 2.2, 8), woodDarkM);
      mast.position.set(0, 1.4, 0); g.add(mast);
      const sail = new T.Mesh(new T.BoxGeometry(0.06, 1.4, 1.1), paperM);
      sail.position.set(0, 1.5, 0); sail.rotation.z = 0.15; g.add(sail);
      return g;
    };
    // the kitchen stove + pot of shot 5: a big pot
    // of bubbling miyeokguk on a stove, a prep
    // counter with the soaking bowl, sesame oil
    // and beef — all sitting ON the counter
    const kitchenStove = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneDarkM, 2.2, 0.9, 1.6, 0, 0.45, 0, g);
      const pot = new T.Mesh(new T.CylinderGeometry(0.85, 0.7, 0.8, 16), steelM);
      pot.position.y = 1.3; pot.castShadow = true; g.add(pot);
      const potBroth = new T.Mesh(new T.CylinderGeometry(0.78, 0.78, 0.06, 16), brothM);
      potBroth.position.y = 1.68; g.add(potBroth);
      // seaweed strands in the bubbling broth
      for (let i = 0; i < 4; i++) {
        const strand = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.14), seaweedM);
        strand.position.set(-0.4 + i * 0.25, 1.72, (i % 2 ? 0.2 : -0.2));
        strand.rotation.y = (i - 1.5) * 0.5; g.add(strand);
      }
      // a wooden ladle across the pot
      const ladle = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.4, 8), woodM);
      ladle.position.set(0.3, 1.75, 0); ladle.rotation.z = 1.2; g.add(ladle);
      return g;
    };
    const prepCounter = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 3.2, 0.12, 1.6, 0, 0.9, 0, g);
      for (const [lx, lz] of [[-1.4, -0.6], [1.4, -0.6], [-1.4, 0.6], [1.4, 0.6]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.9, 0.1), woodDarkM);
        leg.position.set(lx, 0.45, lz); g.add(leg);
      }
      // the soaking bowl: dried miyeok swelling in water
      const soak = new T.Mesh(new T.CylinderGeometry(0.55, 0.4, 0.4, 14), milkM);
      soak.position.set(-0.9, 1.16, 0); soak.castShadow = true; g.add(soak);
      const soakWater = new T.Mesh(new T.CylinderGeometry(0.48, 0.48, 0.04, 14), seaM);
      soakWater.position.set(-0.9, 1.34, 0); g.add(soakWater);
      const soakWeed = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.2), seaweedM);
      soakWeed.position.set(-0.9, 1.36, 0); soakWeed.rotation.y = 0.4; g.add(soakWeed);
      // sesame oil bottle + beef plate
      const bottle = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 0.55, 10), sesameM);
      bottle.position.set(0.3, 1.23, -0.3); g.add(bottle);
      const beefPlate = new T.Mesh(new T.CylinderGeometry(0.3, 0.26, 0.05, 12), paperM);
      beefPlate.position.set(0.9, 0.99, 0.3); g.add(beefPlate);
      const beef = new T.Mesh(new T.BoxGeometry(0.35, 0.12, 0.25), beefM);
      beef.position.set(0.9, 1.06, 0.3); g.add(beef);
      return g;
    };
    // an exam desk: a school desk with a test
    // paper, a pencil, and a bowl of miyeokguk
    // pushed to the far edge — the forbidden soup
    const examDesk = (parent: THREE.Object3D, x: number, z: number, withBowl: boolean) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 1.6, 0.1, 1.0, 0, 0.75, 0, g);
      for (const [lx, lz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.09, 0.75, 0.09), woodDarkM);
        leg.position.set(lx, 0.38, lz); g.add(leg);
      }
      // the test paper + pencil, front and centre
      box(paperM, 0.55, 0.02, 0.75, 0, 0.81, 0.1, g);
      const pencil = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.4, 6), sesameM);
      pencil.position.set(0.45, 0.83, 0.1); pencil.rotation.z = Math.PI / 2 - 0.3; g.add(pencil);
      // the pushed-away bowl at the far corner
      if (withBowl) soupBowl(g, -0.6, 0.8, -0.35, 1);
      return g;
    };
    // a big wall clock: a white face + two hands,
    // mounted on a thin box so it is a volume
    const wallClock = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      box(woodDarkM, 1.6, 1.6, 0.15, 0, 0, 0, g);
      const face = new T.Mesh(new T.CylinderGeometry(0.65, 0.65, 0.08, 20), paperM);
      face.rotation.x = Math.PI / 2; face.position.set(0, 0, 0.1); g.add(face);
      const handH = new T.Mesh(new T.BoxGeometry(0.07, 0.4, 0.03), darkM);
      handH.position.set(0, 0.15, 0.16); handH.rotation.z = 0.5; g.add(handH);
      const handM = new T.Mesh(new T.BoxGeometry(0.05, 0.55, 0.03), darkM);
      handM.position.set(0.1, 0.2, 0.16); handM.rotation.z = -0.9; g.add(handM);
      return g;
    };
    // a school blackboard: a dark green board on
    // the wall, chalk marks on it
    const blackboard = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      box(woodDarkM, 6.4, 3.0, 0.18, 0, 0, 0, g);
      box(chalkM, 6.0, 2.6, 0.06, 0, 0, 0.12, g);
      // chalk scribbles: thin white bars
      for (let i = 0; i < 4; i++) {
        const mark = new T.Mesh(new T.BoxGeometry(1.2 - i * 0.2, 0.06, 0.02), paperM);
        mark.position.set(-1.5 + i * 0.3, 0.7 - i * 0.45, 0.16); mark.rotation.z = (i % 2 ? 0.06 : -0.05); g.add(mark);
      }
      return g;
    };
    // N Seoul Tower on its hill: a white shaft,
    // a red observation deck and an antenna
    const nSeoulTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const shaft = new T.Mesh(new T.CylinderGeometry(0.9, 1.3, 7.0, 14), milkM);
      shaft.position.y = 3.5; shaft.castShadow = true; g.add(shaft);
      const deck = new T.Mesh(new T.CylinderGeometry(1.9, 1.6, 1.8, 14), redM);
      deck.position.y = 7.8; deck.castShadow = true; g.add(deck);
      const deckWin = new T.Mesh(new T.CylinderGeometry(1.95, 1.95, 0.7, 14), warmWinM);
      deckWin.position.y = 7.8; g.add(deckWin);
      const cap = new T.Mesh(new T.CylinderGeometry(1.2, 1.9, 1.0, 14), milkM);
      cap.position.y = 9.2; g.add(cap);
      const antenna = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 3.2, 8), redM);
      antenna.position.y = 11.2; g.add(antenna);
      const tip = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), goldM);
      tip.position.y = 12.9; g.add(tip);
      return g;
    };

    // the hero's held bowl: a small bowl of
    // miyeokguk riding the hero's raised hand in
    // shot 7, hidden in other shots
    this.bowlProp = new T.Group();
    const hbowl = new T.Mesh(new T.CylinderGeometry(0.2, 0.13, 0.16, 14), milkM);
    hbowl.position.y = 0.08; hbowl.castShadow = true; this.bowlProp.add(hbowl);
    const hbroth = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.03, 14), brothM);
    hbroth.position.y = 0.15; this.bowlProp.add(hbroth);
    const hstrand = new T.Mesh(new T.BoxGeometry(0.16, 0.015, 0.05), seaweedM);
    hstrand.position.set(0, 0.165, 0); this.bowlProp.add(hstrand);
    const hsaucer = new T.Mesh(new T.CylinderGeometry(0.26, 0.22, 0.03, 14), paperM);
    hsaucer.position.y = 0.015; this.bowlProp.add(hsaucer);
    this.bowlProp.visible = false;
    this.group.add(this.bowlProp);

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
      // leafy trees OUTSIDE the camera corridor
      leafTree(g, -13.5, -24, 1.1);
      leafTree(g, 13.5, -26, 1.15);
      streetLamp(g, -7.5, -13, 1);
      streetLamp(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE HOME DINING ROOM HOOK: the
        // GIANT bowl on its stone table, low
        // dining tables + cushions at the sides
        // (never in the trio corridor), hanok
        // houses behind
        giantBowl(g, 0.3, -13);
        diningTable(g, -5.5, -9.5);
        diningTable(g, 5.5, -9.5);
        soupBowl(g, -5.5, 0.4, -9.5, 1);
        soupBowl(g, 5.5, 0.4, -9.5, 1);
        hanok(g, -8, -20, 7, 10, 5, awningM);
        hanok(g, 8, -20, 7, 12, 5, awningM2);
        leafTree(g, -13, -30, 1.0);
        leafTree(g, 13, -30, 1.05);
        streetLamp(g, -6.5, -19.5, 1.1);
        streetLamp(g, 6.5, -19.5, 1.1);
      }
      if (si === 1) {
        // B — THE BIRTHDAY BREAKFAST TABLE: the
        // long low table with the soup pot and
        // bowls, the mother serving at the right
        // end, a hanok facade behind
        birthdayTable(g, 0, -10);
        hanok(g, -9, -22, 8, 13, 6, awningM2);
        hanok(g, 9, -22, 8, 11, 6, awningM);
        leafTree(g, -12, -24, 1.0);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 2) {
        // C — THE POSTPARTUM ROOM: the bed with
        // the tray of soup, the baby's bassinet
        // beside it, a wooden floor under the
        // whole set, a hanok wall behind.
        // The bed sits LEFT of the trio (it was
        // dead-centre behind the hero in the
        // first draft, who would occlude it).
        const floor = new T.Mesh(new T.PlaneGeometry(16, 26), woodFloorM);
        floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -12);
        floor.receiveShadow = true; g.add(floor);
        postpartumBed(g, -3.2, -11);
        diningTable(g, 5.5, -9.5);
        soupBowl(g, 5.5, 0.4, -9.5, 1);
        hanok(g, 0, -30, 6, 8, 5, awningM);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE OPEN SEA: the sea behind the
        // pier, the GIANT WHALE surfacing and
        // grazing on floating seaweed, a small
        // fishing boat bobbing beside it, the
        // trio standing on the pier pointing up.
        // A wooden pier deck overlays the ground
        // in front of the sea.
        const pier = new T.Mesh(new T.PlaneGeometry(16, 12), woodFloorM);
        pier.rotation.x = -Math.PI / 2; pier.position.set(0, 0.02, -10);
        pier.receiveShadow = true; g.add(pier);
        const sea = new T.Mesh(new T.PlaneGeometry(30, 34), seaM);
        sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.05, -30);
        sea.receiveShadow = true; g.add(sea);
        const seaDeep = new T.Mesh(new T.PlaneGeometry(30, 10), seaDeepM);
        seaDeep.rotation.x = -Math.PI / 2; seaDeep.position.set(0, 0.06, -44);
        g.add(seaDeep);
        this.whale = whale(g, 1, -26);
        this.bobs.push({ g: this.whale, by: 0, ph: 0.5, amp: 0.25, rate: 0.5 });
        this.boat = boat(g, -4.5, -18);
        this.bobs.push({ g: this.boat, by: 0, ph: 1.2, amp: 0.15, rate: 0.9 });
        // floating seaweed strands the whale grazes on — BIG and
        // mid-green so they read as seaweed, near the whale's mouth
        for (let i = 0; i < 5; i++) {
          const strand = new T.Mesh(new T.BoxGeometry(1.8, 0.08, 0.45), brothM);
          strand.position.set(0.5 + i * 1.2, 0.12, -23 - (i % 2) * 2);
          strand.rotation.y = (i - 2) * 0.4; g.add(strand);
          this.bobs.push({ g: strand, by: 0.12, ph: i * 1.1, amp: 0.05, rate: 0.7 });
        }
        leafTree(g, -12, -20, 1.0);
        leafTree(g, 12, -24, 1.1);
      }
      if (si === 4) {
        // E — THE KITCHEN: the stove with the big
        // bubbling pot, the prep counter with the
        // soaking bowl, sesame oil and beef, a
        // hanok wall behind
        kitchenStove(g, -1.6, -10.5);
        prepCounter(g, 3.4, -9.5);
        diningTable(g, -5.5, -9.5);
        hanok(g, 0, -30, 6, 8, 5, awningM);
        leafTree(g, -11, -20, 1.0);
        leafTree(g, 11, -20, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE EXAM HALL (golden evening):
        // rows of school desks with test papers,
        // the student's bowl pushed to the far
        // corner of his desk, a blackboard and a
        // big wall clock on the back wall, warm
        // houses pushed OUT so their dark sides
        // leave the frame
        const floor = new T.Mesh(new T.PlaneGeometry(16, 26), woodFloorM);
        floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -12);
        floor.receiveShadow = true; g.add(floor);
        examDesk(g, -2.6, -9.0, true);
        examDesk(g, 0.4, -9.5, false);
        examDesk(g, 3.2, -9.5, false);
        examDesk(g, -5.0, -11.5, false);
        examDesk(g, 2.2, -11.5, false);
        blackboard(g, -1.5, 4.5, -19.8);
        wallClock(g, 3.5, 5.2, -19.8, 1);
        hanok(g, -15, -30, 7, 12, 6, awningM);
        hanok(g, 15, -30, 8, 14, 6, awningM2);
        streetLamp(g, -2.5, -11, 1);
        streetLamp(g, 1.5, -11, 1);
      }
      if (si === 6) {
        // G — SEOUL AT SUNSET: N Seoul Tower on
        // its hill, hanok rooftops, benches, the
        // family waving with their soup bowls
        hill(g, 4, -30, 6, 8, hillM2);
        nSeoulTower(g, 4, -28, 1);
        const pav = new T.Group(); pav.position.set(-6, 0, -14); g.add(pav);
        box(stoneM, 5, 0.4, 4, 0, 0.2, 0, pav);
        for (const [px, pz] of [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]] as const) {
          const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 2.6, 8), woodDarkM);
          post.position.set(px, 1.7, pz); post.castShadow = true; pav.add(post);
        }
        roof(pav, 0, 3.0, 0, 6.2, 1.6, 5.2, thatchM);
        roof(pav, 0, 3.0, 0, 6.6, 0.4, 5.6, thatchDarkM);
        bench(pav, 0, 0.5);
        bench(g, -2.8, -7.5);
        bench(g, 2.8, -7.5);
        hanok(g, -11, -22, 7, 13, 6, awningM);
        hanok(g, 12, -24, 8, 16, 6, awningM2);
        leafTree(g, -12, -22, 1.15);
        leafTree(g, 13, -24, 1.1);
        streetLamp(g, -8, -12, 1.1);
        streetLamp(g, 2, -11, 1);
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
    // seaweed wisps drifting across the world (the "petals" of this Korean story)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#2c5a34" : "#7ab88a", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }
    // steam: puffs above the giant bowl in set A and the cooking pot in set E
    // (the E steam follows the stove at (88.4, -10.5))
    for (const [bx, by, bz] of [[0.3, 6.5, -13], [88.4, 2.2, -10.5]] as const) {
      for (let i = 0; i < 3; i++) {
        const sm = new T.SpriteMaterial({ map: petT, color: "#e8e8e8", transparent: true, depthWrite: false, opacity: 0.5 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.9, 1.4);
        s.scale.set(sz, sz * 0.7, 1);
        const px = bx + (r() - 0.5) * 0.5, py = by + i * 0.5, pz = bz + (r() - 0.5) * 0.5;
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
    // seaweed wisps drift and fall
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
    // steam rises and drifts — SHORT drift so puffs stay above the
    // pot/bowl instead of wandering onto the wall behind
    for (const sm of this.smokes) {
      const cyc = (tt * sm.speed * 0.1 + sm.ph * 0.13) % 1;
      sm.s.position.set(
        sm.bx + cyc * 2.5,
        sm.by + cyc * 2,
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
    // the hero's held bowl rides his raised hand in shot 7 only,
    // hidden elsewhere. Lowered to the hand (1.55) and scaled up
    // 1.3x so it reads as held, not hovering (the kopi-telur fix).
    if (id === 7) {
      this.bowlProp.visible = true;
      this.bowlProp.scale.setScalar(1.3);
      this.bowlProp.position.set(cx + 0.30, 1.55 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.bowlProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.bowlProp.visible = false;
    }
    // the whale bobs and the boat rocks — the sea is alive in shot 4
    if (this.whale) {
      this.whale.rotation.z = Math.sin(tt * 0.4) * 0.03;
      this.whale.rotation.y = Math.sin(tt * 0.25) * 0.05;
    }
    if (this.boat) {
      this.boat.rotation.z = Math.sin(tt * 0.8 + 1) * 0.05;
      this.boat.rotation.x = Math.cos(tt * 0.6) * 0.03;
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
