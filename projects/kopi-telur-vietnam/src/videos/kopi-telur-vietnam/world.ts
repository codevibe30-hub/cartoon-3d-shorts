// Hanoi, Vietnam, as one three.js scene
// for the Kopi Telur Vietnam short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT day, and a
// GIANT glass cup of egg coffee with a thick
// golden custard foam cap, steam curling up —
// the anomaly itself filling the frame. Seven
// sets along X over Old Quarter Hanoi: A the
// street cafe hook (0), B the 1946 Metropole
// hotel bar (-30), C the whisking close-up
// (+30), D the pouring station (+60), E the
// tasting table (+90), F the Cafe Giang alley,
// golden evening (+120), G the wide Hoan Kiem
// Lake at sunset with the Turtle Tower (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the giant cup, the bar,
// the shophouse facades, the lake pavilion and
// the Turtle Tower are full 3D volumes — never
// a bare vertical plane.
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
// green lawn: fine light speckle
const grassTex = () => ctex("grassHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a9a4a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${60 + r() * 60 | 0},${140 + r() * 60 | 0},${50 + r() * 40 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
});
// the Cafe Giang shop sign: a physical prop
// (dark green board, gold letters) hanging over
// the shop door in shot 6 — a shop sign, not a
// claim board
const shopSignTex = () => ctex("cafegiang", 1024, 320, (g) => {
  g.fillStyle = "#1e4a32"; g.fillRect(0, 0, 1024, 320);
  g.strokeStyle = "#c9a227"; g.lineWidth = 8; g.strokeRect(16, 16, 992, 288);
  g.fillStyle = "#f2d06a"; g.font = "bold 120px sans-serif"; g.textAlign = "center";
  g.fillText("CAFE GIANG", 512, 160);
  g.font = "bold 44px sans-serif"; g.fillStyle = "#f7f5ef";
  g.fillText("EST. 1946  •  CA PHE TRUNG", 512, 250);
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
  private cupProp!: T.Group;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const stoneM = lam2(rep(stoneTex(), 6, 6), "#9a9a92", { rough: 1 });
    const stoneLightM = lam2(rep(stoneTex(), 4, 4), "#b8b8ae", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 3, 3), "#7a7a72", { rough: 1 });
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
    const roofM = lam2(null, "#2c3e50", { rough: 0.9 });
    const thatchM = lam2(null, "#b89a5a", { rough: 1 });
    const thatchDarkM = lam2(null, "#8a6a3a", { rough: 1 });
    const coffeeM = lam2(null, "#241207", { rough: 0.6 });
    const foamM = lam2(null, "#e8c45a", { rough: 0.7 });
    const foamLightM = lam2(null, "#f2d06a", { rough: 0.7 });
    const yolkM = lam2(null, "#f2a516", { rough: 0.5 });
    const milkM = lam2(null, "#f7f5ef", { rough: 0.8 });
    const lakeM = lam2(null, "#4a8ab8", { rough: 0.5 });
    const awningM = lam2(null, "#c0453a", { rough: 0.9 });
    const awningM2 = lam2(null, "#2c6a32", { rough: 0.9 });
    const shopGreenM = lam2(null, "#1e4a32", { rough: 0.9 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = new T.MeshLambertMaterial({ color: "#b8d8e8", transparent: true, opacity: 0.25, side: T.DoubleSide });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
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
    // an Old Quarter shophouse: a tall narrow volume
    // with shutter windows, a balcony and a tiled
    // gable roof — never a bare plane
    const shophouse = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, awn: THREE.Material) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(stoneLightM, w, h, d, 0, h / 2, 0, g);
      body.castShadow = true;
      for (let row = 0; row < Math.floor(h / 3); row++) {
        for (let col = 0; col < Math.floor(w / 2); col++) {
          if (r() < 0.5) box(warmWinM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 2 + row * 3, d / 2 + 0.02, g);
          else box(woodDarkM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 2 + row * 3, d / 2 + 0.02, g);
        }
      }
      // a striped awning over the ground floor
      box(awn, w * 0.8, 0.12, 1.2, 0, 3.1, d / 2 + 0.5, g);
      box(woodDarkM, w * 0.8, 0.08, 0.08, 0, 2.6, d / 2 + 1.05, g);
      roof(g, 0, h, 0, w + 0.4, 1.2, d + 0.4, roofM);
      return g;
    };
    // a low Hanoi street-cafe table + tiny plastic stools
    const streetCafeTable = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(woodM, 1.6, 0.08, 1.0, 0, 0.55, 0, g);
      for (const [lx, lz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.08, 0.55, 0.08), woodDarkM);
        leg.position.set(lx, 0.28, lz); g.add(leg);
      }
      // tiny plastic stools around it
      for (const [sx, sz, sm] of [[-1.4, 0.6, redM], [1.4, 0.6, awningM2], [-1.2, -0.9, awningM2], [1.2, -0.9, redM]] as const) {
        const stool = new T.Mesh(new T.CylinderGeometry(0.28, 0.32, 0.28, 10), sm);
        stool.position.set(sx, 0.14, sz); stool.castShadow = true; g.add(stool);
      }
      return g;
    };
    // a small egg coffee cup: white cup, dark robusta,
    // golden foam cap — sits ON tables, never floats
    const eggCup = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const cup = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.22, 12), milkM);
      cup.position.y = 0.11; cup.castShadow = true; g.add(cup);
      const cof = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.03, 12), coffeeM);
      cof.position.y = 0.2; g.add(cof);
      const foam = new T.Mesh(new T.SphereGeometry(0.15, 12, 8), foamM);
      foam.scale.set(1, 0.55, 1); foam.position.y = 0.23; g.add(foam);
      const saucer = new T.Mesh(new T.CylinderGeometry(0.24, 0.2, 0.03, 12), paperM);
      saucer.position.y = 0.015; g.add(saucer);
      return g;
    };
    // the GIANT egg coffee cup of shot 1: a huge
    // glass cup (radius 2.2, height 5) on a low
    // stone table, dark robusta inside, a thick
    // golden custard foam dome on top — a full
    // 3D volume, never a plane
    const giantCup = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneDarkM, 6.4, 0.6, 6.4, 0, 0.3, 0, g);
      const glass = new T.Mesh(new T.CylinderGeometry(2.2, 1.9, 5.0, 20), glassM);
      glass.position.y = 3.1; g.add(glass);
      const cof = new T.Mesh(new T.CylinderGeometry(2.05, 1.8, 3.6, 20), coffeeM);
      cof.position.y = 2.4; g.add(cof);
      const foam = new T.Mesh(new T.SphereGeometry(2.1, 20, 12), foamM);
      foam.scale.set(1, 0.55, 1); foam.position.y = 5.6; foam.castShadow = true; g.add(foam);
      const foam2 = new T.Mesh(new T.SphereGeometry(1.5, 16, 10), foamLightM);
      foam2.scale.set(1, 0.6, 1); foam2.position.set(0.4, 6.3, 0.3); g.add(foam2);
      const handle = new T.Mesh(new T.TorusGeometry(0.9, 0.18, 8, 16), glassM);
      handle.position.set(2.3, 3.2, 0); handle.rotation.y = Math.PI / 2; g.add(handle);
      // a long spoon leaning on the foam
      const spoon = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 2.6, 8), steelM);
      spoon.position.set(1.2, 6.4, 0.4); spoon.rotation.z = 0.5; g.add(spoon);
      return g;
    };
    // the 1946 Metropole bar: a long wooden
    // counter, tall back shelves with bottle
    // rows, tipped-over empty milk bottles on
    // the counter, hanging warm lamps
    const hotelBar = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 9, 1.1, 1.2, 0, 0.55, 0, g);
      box(woodM, 9.4, 0.12, 1.5, 0, 1.16, 0, g);
      // back shelves: a tall volume with bottle rows
      box(woodDarkM, 9, 4.2, 0.6, 0, 2.1, -2.2, g);
      for (let row = 0; row < 3; row++) {
        box(woodM, 9, 0.1, 0.7, 0, 1.0 + row * 1.3, -1.85, g);
        for (let bx = -4; bx <= 4; bx += 1.1) {
          if (r() < 0.75) {
            const bottle = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 0.7, 8), row % 2 ? foamM : yolkM);
            bottle.position.set(bx, 1.4 + row * 1.3, -1.85); g.add(bottle);
          }
        }
      }
      // tipped-over empty milk bottles on the counter
      for (const [bx, bz] of [[-3.2, 0.2], [-2.6, -0.2], [2.8, 0.1]] as const) {
        const bottle = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.8, 8), milkM);
        bottle.position.set(bx, 1.35, bz); bottle.rotation.z = Math.PI / 2 - 0.15; g.add(bottle);
      }
      // two hanging lamps over the bar
      for (const lx of [-2.5, 2.5]) {
        const cord = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2, 6), darkM);
        cord.position.set(lx, 3.6, 0); g.add(cord);
        const lamp = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), warmWinM);
        lamp.position.set(lx, 2.9, 0); g.add(lamp);
      }
      return g;
    };
    // the whisking bowl of shot 3: a big bowl on
    // a table, golden foam peaks inside, a whisk
    // standing in it, egg shells + a sugar bowl
    // beside it — all sitting ON the table
    const whiskingBowl = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 3.2, 0.12, 2.0, 0, 0.9, 0, g);
      for (const [lx, lz] of [[-1.4, -0.8], [1.4, -0.8], [-1.4, 0.8], [1.4, 0.8]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.9, 0.1), woodDarkM);
        leg.position.set(lx, 0.45, lz); g.add(leg);
      }
      const bowl = new T.Mesh(new T.CylinderGeometry(1.1, 0.7, 0.7, 16), milkM);
      bowl.position.y = 1.3; bowl.castShadow = true; g.add(bowl);
      const foam = new T.Mesh(new T.SphereGeometry(1.0, 16, 10), foamM);
      foam.scale.set(1, 0.5, 1); foam.position.y = 1.65; g.add(foam);
      const peak = new T.Mesh(new T.ConeGeometry(0.35, 0.7, 10), foamLightM);
      peak.position.set(0.3, 2.0, 0.2); g.add(peak);
      const whisk = new T.Mesh(new T.CylinderGeometry(0.06, 0.12, 1.4, 8), steelM);
      whisk.position.set(-0.4, 2.1, -0.2); whisk.rotation.z = 0.4; g.add(whisk);
      // cracked egg shells + sugar bowl on the table
      const shell = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), milkM);
      shell.scale.set(1, 0.7, 1); shell.position.set(1.2, 1.02, 0.5); g.add(shell);
      const sugar = new T.Mesh(new T.CylinderGeometry(0.22, 0.18, 0.25, 10), paperM);
      sugar.position.set(1.25, 1.08, -0.5); g.add(sugar);
      return g;
    };
    // the pouring station of shot 4: a table with
    // three phin filters dripping dark robusta
    // into small cups, a bowl of hot water with
    // steam, a spoon resting on a cup
    const phinStation = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 3.6, 0.12, 2.0, 0, 0.9, 0, g);
      for (const [lx, lz] of [[-1.6, -0.8], [1.6, -0.8], [-1.6, 0.8], [1.6, 0.8]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.9, 0.1), woodDarkM);
        leg.position.set(lx, 0.45, lz); g.add(leg);
      }
      for (const px of [-1.1, 0, 1.1]) {
        eggCup(g, px, 0.96, 0.3, 1);
        const phin = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.3, 10), steelM);
        phin.position.set(px, 0.36 + 0.96, 0.3); g.add(phin);
        const drip = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.12, 6), coffeeM);
        drip.position.set(px, 0.28 + 0.96, 0.3); g.add(drip);
      }
      // the bowl of hot water the cup stands in
      const bowl = new T.Mesh(new T.CylinderGeometry(0.5, 0.35, 0.3, 14), milkM);
      bowl.position.set(0, 1.1, -0.55); g.add(bowl);
      const water = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.03, 14), lakeM);
      water.position.set(0, 1.24, -0.55); g.add(water);
      eggCup(g, 0, 1.26, -0.55, 0.9);
      return g;
    };
    // the Turtle Tower (Thap Rua) on its island
    // in Hoan Kiem Lake: a small stone tower with
    // arched windows and a pyramid roof
    const turtleTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(stoneM, 5, 0.5, 4, 0, 0.25, 0, g);
      box(stoneLightM, 2.6, 3.2, 2.2, 0, 2.1, 0, g);
      box(stoneM, 3.0, 0.5, 2.6, 0, 3.9, 0, g);
      box(stoneLightM, 1.8, 1.6, 1.5, 0, 4.9, 0, g);
      roof(g, 0, 5.7, 0, 2.4, 1.2, 2.0, thatchDarkM);
      const fin = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), goldM);
      fin.position.set(0, 7.1, 0); g.add(fin);
      box(warmWinM, 0.5, 0.9, 0.06, 0, 2.2, 1.12, g);
      box(warmWinM, 0.5, 0.9, 0.06, -0.6, 2.2, 1.12, g);
      box(warmWinM, 0.5, 0.9, 0.06, 0.6, 2.2, 1.12, g);
      return g;
    };
    // a lakeside pavilion: four posts + a curved
    // tiled roof, a bench inside
    const lakePavilion = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 5, 0.4, 4, 0, 0.2, 0, g);
      for (const [px, pz] of [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]] as const) {
        const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 2.6, 8), woodDarkM);
        post.position.set(px, 1.7, pz); post.castShadow = true; g.add(post);
      }
      roof(g, 0, 3.0, 0, 6.2, 1.6, 5.2, thatchM);
      roof(g, 0, 3.0, 0, 6.6, 0.4, 5.6, thatchDarkM);
      bench(g, 0, 0.5);
      return g;
    };

    // the hero's held cup: a small egg coffee cup
    // riding the hero's raised hand in shots 5
    // and 6, hidden in other shots
    this.cupProp = new T.Group();
    const hcup = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.22, 12), milkM);
    hcup.position.y = 0.11; hcup.castShadow = true; this.cupProp.add(hcup);
    const hcof = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.03, 12), coffeeM);
    hcof.position.y = 0.2; this.cupProp.add(hcof);
    const hfoam = new T.Mesh(new T.SphereGeometry(0.15, 12, 8), foamM);
    hfoam.scale.set(1, 0.55, 1); hfoam.position.y = 0.23; this.cupProp.add(hfoam);
    const hsaucer = new T.Mesh(new T.CylinderGeometry(0.24, 0.2, 0.03, 12), paperM);
    hsaucer.position.y = 0.015; this.cupProp.add(hsaucer);
    this.cupProp.visible = false;
    this.group.add(this.cupProp);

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
        // A — THE STREET CAFE HOOK: the GIANT
        // cup on its stone table, low cafe tables
        // + stools at the sides (never in the trio
        // corridor), shophouses behind
        giantCup(g, 0.3, -13);
        streetCafeTable(g, -5.5, -9.5);
        streetCafeTable(g, 5.5, -9.5);
        eggCup(g, -5.5, 0.59, -9.5, 1);
        eggCup(g, 5.5, 0.59, -9.5, 1);
        shophouse(g, -8, -20, 7, 10, 5, awningM);
        shophouse(g, 8, -20, 7, 12, 5, awningM2);
        leafTree(g, -13, -30, 1.0);
        leafTree(g, 13, -30, 1.05);
        streetLamp(g, -6.5, -19.5, 1.1);
        streetLamp(g, 6.5, -19.5, 1.1);
      }
      if (si === 1) {
        // B — THE 1946 METROPOLE BAR: the long
        // bar counter with shelves and tipped
        // milk bottles, a hotel facade behind
        hotelBar(g, 0, -13);
        shophouse(g, -9, -22, 8, 13, 6, awningM2);
        shophouse(g, 9, -22, 8, 11, 6, awningM);
        leafTree(g, -12, -24, 1.0);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 2) {
        // C — THE WHISKING CLOSE-UP: the big
        // bowl with golden foam peaks, egg shells
        // and a sugar bowl on the table, a
        // shophouse behind
        // R2: the bowl sits LEFT of the trio
        // (it was dead-centre behind the hero,
        // who occluded it) with Giang at its side
        whiskingBowl(g, -2.8, -11);
        streetCafeTable(g, -5.5, -9.5);
        streetCafeTable(g, 5.5, -9.5);
        shophouse(g, 0, -20, 9, 11, 5, awningM);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE POURING STATION: three phin
        // filters dripping into cups, the hot
        // water bowl, shelves behind
        // R2: the station sits LEFT of the trio
        // and nearer (it was a tiny line dead
        // behind the hero) with Giang at its side
        phinStation(g, -2.5, -9.5);
        streetCafeTable(g, -5.5, -9.5);
        streetCafeTable(g, 5.5, -9.5);
        shophouse(g, -8, -20, 7, 10, 5, awningM2);
        shophouse(g, 8, -20, 7, 12, 5, awningM);
        leafTree(g, -12, -20, 1.0);
        leafTree(g, 12, -24, 1.1);
      }
      if (si === 4) {
        // E — THE TASTING TABLE: the street-cafe
        // table with egg coffee cups, string
        // lights, shophouses behind
        streetCafeTable(g, 0, -10);
        eggCup(g, -0.4, 0.59, -10, 1);
        eggCup(g, 0.4, 0.59, -10, 1);
        streetCafeTable(g, -5.5, -9.5);
        streetCafeTable(g, 5.5, -9.5);
        stringLights(g, -4, 4, 3.2, -11);
        shophouse(g, 0, -20, 10, 12, 5, awningM);
        leafTree(g, -11, -20, 1.0);
        leafTree(g, 11, -20, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE CAFE GIANG ALLEY (golden
        // evening): the shophouse with the big
        // CAFE GIANG sign over the door, festive
        // string lights across the alley, low
        // tables + stools, warm houses pushed OUT
        // so their dark sides leave the frame
        shophouse(g, 0, -16, 10, 12, 6, shopGreenM);
        const sign = new T.Mesh(new T.PlaneGeometry(4.4, 1.4), new T.MeshLambertMaterial({ map: shopSignTex(), side: T.DoubleSide }));
        sign.position.set(0, 4.2, -12.9); g.add(sign);
        box(woodDarkM, 4.8, 0.15, 0.3, 0, 4.95, -12.9, g);
        stringLights(g, -3.2, 1.2, 2.9, -9.0);
        streetCafeTable(g, -5.5, -9.5);
        streetCafeTable(g, 5.5, -9.5);
        eggCup(g, -5.5, 0.59, -9.5, 1);
        eggCup(g, 5.5, 0.59, -9.5, 1);
        leafTree(g, -12, -20, 1.0);
        leafTree(g, 12, -24, 1.1);
        bench(g, 2.8, -7.5);
        shophouse(g, -15, -30, 7, 12, 6, awningM);
        shophouse(g, 15, -30, 8, 14, 6, awningM2);
        streetLamp(g, -2.5, -11, 1);
        streetLamp(g, 1.5, -11, 1);
      }
      if (si === 6) {
        // G — HOAN KIEM LAKE AT SUNSET: the lake
        // water behind the promenade, the Turtle
        // Tower on its island, a lakeside
        // pavilion, benches, shophouses + trees
        const lake = new T.Mesh(new T.PlaneGeometry(30, 34), lakeM);
        lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.05, -29);
        lake.receiveShadow = true; g.add(lake);
        const island = new T.Mesh(new T.CylinderGeometry(4.2, 4.8, 0.6, 16), stoneM);
        island.position.set(4, 0.3, -24); g.add(island);
        turtleTower(g, 4, -24, 1.1);
        lakePavilion(g, -6, -14);
        bench(g, -2.8, -7.5);
        bench(g, 2.8, -7.5);
        shophouse(g, -11, -22, 7, 13, 6, awningM);
        shophouse(g, 12, -24, 8, 16, 6, awningM2);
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
    // coffee blossoms drifting across the world (the "petals" of this Hanoi story)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#fdf6ec" : "#f2d06a", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }
    // steam: puffs above the giant cup in set A and the hot-water bowl in set D
    // (R2: the D steam follows the station's move to (-2.5, -9.5))
    for (const [bx, by, bz] of [[0.3, 6.5, -13], [57.5, 1.6, -10.05]] as const) {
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
    // coffee blossoms drift and fall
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
    // steam rises and drifts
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
    // the hero's held cup rides his raised hand in shots 5 and 6, hidden elsewhere.
    // R2: lowered to the hand (1.55, was 1.82 — it floated above the hand) and
    // scaled up 1.3x so it reads as held, not hovering.
    if (id === 5 || id === 6) {
      this.cupProp.visible = true;
      this.cupProp.scale.setScalar(1.3);
      this.cupProp.position.set(cx + 0.30, 1.55 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.cupProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.cupProp.visible = false;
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
