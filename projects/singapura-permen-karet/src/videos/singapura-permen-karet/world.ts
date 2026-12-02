// Singapore, as one three.js scene
// for the SINGAPURA PERMEN KARET short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and a GIANT pink
// chewing-gum pack with a giant gum bubble on
// an MRT platform — the anomaly itself filling
// the frame. Seven sets along X over Singapore:
// A the giant gum pack on the MRT platform
// (0), B the shop with the EMPTY gum shelf
// (-30), C the jammed MRT door (+30), D the
// stalled-train platform transfer (+60), E the
// customs hall (+90), F the closed gum stall,
// golden evening (+120), G the wide sunset
// closing with the pharmacy + Marina Bay
// skyline (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the gum pack, the MRT
// train, the shophouse, the customs desk and
// the Marina Bay Sands are full 3D volumes —
// never a bare vertical plane. Tone is playful:
// the cleanest country on earth banning a
// pocket snack.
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
  private gumProp!: T.Group;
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
    // Singapore palette: bubblegum pink, MRT silver + red, shophouse
    // teal/yellow/cream, Marina Bay grey-blue, Supertree green
    const gumPinkM = lam2(null, "#f28ab2", { rough: 0.7 });
    const gumPinkDarkM = lam2(null, "#d94f7e", { rough: 0.7 });
    const gumWhiteM = lam2(null, "#fdf6ec", { rough: 0.8 });
    const gumBubbleM = new T.MeshLambertMaterial({ color: "#f2a8c0", transparent: true, opacity: 0.92 });
    const mrtSilverM = lam2(null, "#c8ccd2", { rough: 0.4 });
    const mrtRedM = lam2(null, "#c8102e", { rough: 0.5 });
    const mrtGlassM = lam2(null, "#2a3440", { rough: 0.3 });
    const doorDarkM = lam2(null, "#3a3a44", { rough: 0.9 });
    const shopTealM = lam2(null, "#2a9a8a", { rough: 0.9 });
    const shopYellowM = lam2(null, "#e8c33a", { rough: 0.9 });
    const shopCreamM = lam2(null, "#f2e6c8", { rough: 0.9 });
    const shelfWoodM = lam2(null, "#8a6a44", { rough: 1 });
    const deskM = lam2(null, "#6a4a2a", { rough: 1 });
    const suitcaseM = lam2(null, "#8a2a3a", { rough: 0.8 });
    const stallGreyM = lam2(null, "#8a8a92", { rough: 0.9 });
    const mbsM = lam2(null, "#7a8a9a", { rough: 0.6 });
    const supertreeM = lam2(null, "#3a7a3a", { rough: 1 });
    const pharmacyGreenM = lam2(null, "#2c7a4a", { rough: 0.9 });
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
    // a park bench: seat + back + legs, sitting ON the ground
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.12, 0.6, 0, 0.5, 0, g);
      box(woodM, 2.2, 0.5, 0.1, 0, 0.85, -0.28, g);
      for (const px of [-0.9, 0.9]) box(woodDarkM, 0.12, 0.5, 0.55, px, 0.25, 0, g);
      return g;
    };
    // a Singapore shophouse: a colourful two-storey row house with a
    // shopfront, shutter windows and a gabled roof — a full 3D volume
    const shophouse = (parent: THREE.Object3D, x: number, z: number, w: number, c1: THREE.Material, c2: THREE.Material) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(c1, w, 5.0, 5, 0, 2.5, 0, g);
      body.castShadow = true;
      // ground-floor front: a dark DOOR + warm windows — NEVER a giant
      // black void (the R1 defect: the 7 m black recess read as a hole)
      box(darkM, 0.9, 2.0, 0.1, -w * 0.28, 1.0, 2.55, g);
      box(warmWinM, 1.0, 1.1, 0.08, w * 0.05, 1.4, 2.55, g);
      box(warmWinM, 1.0, 1.1, 0.08, w * 0.32, 1.4, 2.55, g);
      // upper windows with warm light + white trim
      for (let i = -1; i <= 1; i++) {
        box(warmWinM, 1.0, 1.2, 0.08, i * 2.2, 3.8, 2.55, g);
        box(paperM, 1.2, 0.25, 0.1, i * 2.2, 4.6, 2.55, g);
      }
      // awning stripe
      box(c2, w + 0.4, 0.3, 5.4, 0, 2.6, 0, g);
      roof(g, 0, 5.0, 0, w + 0.6, 1.2, 5.6, thatchDarkM);
      return g;
    };
    // THE GIANT GUM PACK: the anomaly itself — a HUGE pink chewing-gum
    // pack (~7 m tall) with a white band, a dark pink stripe and a giant
    // gum bubble on top, standing ON the platform. A full 3D volume.
    const gumPack = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const body = box(gumPinkM, 4.4, 7.0, 1.6, 0, 3.5, 0, g);
      body.castShadow = true;
      // white band across the middle + dark pink stripe on top
      box(gumWhiteM, 4.45, 1.2, 1.65, 0, 4.2, 0, g);
      box(gumPinkDarkM, 4.45, 0.8, 1.65, 0, 6.6, 0, g);
      // the giant gum bubble on top-right
      const bub = new T.Mesh(new T.SphereGeometry(1.5, 16, 12), gumBubbleM);
      bub.position.set(1.6, 7.6, 0.3); bub.castShadow = true; g.add(bub);
      const hi = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), gumWhiteM);
      hi.position.set(1.1, 8.1, 1.2); g.add(hi);
      // gum sticks fanning at the base
      for (let i = 0; i < 3; i++) {
        const stick = box(gumWhiteM, 0.9, 0.25, 0.5, -1.6 + i * 1.0, 0.15, 1.0, g);
        stick.rotation.y = (i - 1) * 0.3;
      }
      return g;
    };
    // a blob of stuck gum: a flattened pink lump — the villain of the story
    const gumBlob = (parent: THREE.Object3D, x: number, y: number, z: number, r2 = 0.16) => {
      const b = new T.Mesh(new T.SphereGeometry(r2, 10, 8), gumPinkDarkM);
      b.scale.set(1, 0.55, 0.7); b.position.set(x, y, z); parent.add(b); return b;
    };
    // THE MRT TRAIN: a long silver train with a red stripe, dark windows
    // and sliding doors, sitting ON its track (rails + sleepers). The
    // jammed variant has one door half-open with pink gum on the sensor
    // strip; the open variant has both doors slid apart.
    const mrtTrain = (parent: THREE.Object3D, x: number, z: number, opts: { jammed?: boolean; openDoors?: boolean } = {}) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // track: two rails + sleepers, sitting ON the ground
      for (const rz of [-0.8, 0.8]) box(steelM, 16, 0.12, 0.18, 0, 0.12, rz, g);
      for (let i = -8; i <= 8; i++) box(woodDarkM, 0.3, 0.08, 2.2, i * 1.0, 0.05, 0, g);
      // body + red stripe + roof
      const body = box(mrtSilverM, 15, 2.6, 2.6, 0, 1.9, 0, g);
      body.castShadow = true;
      box(mrtRedM, 15.05, 0.35, 2.65, 0, 1.1, 0, g);
      box(mrtSilverM, 15, 0.3, 2.4, 0, 3.3, 0, g);
      // windows along the camera-facing side
      for (let i = -6; i <= 6; i += 2) box(mrtGlassM, 1.3, 0.9, 0.06, i, 2.4, 1.32, g);
      // doors at x = -3.2 and +3.2: dark opening + two sliding panels
      for (const dx of [-3.2, 3.2]) {
        box(doorDarkM, 1.6, 2.0, 0.08, dx, 1.6, 1.32, g);
        const jammed = opts.jammed && dx < 0;
        const open = opts.openDoors;
        const off = jammed ? 0.35 : open ? 0.7 : 0;
        const lp = box(mrtSilverM, 0.75, 1.9, 0.06, dx - 0.4 - off, 1.55, 1.34, g);
        const rp = box(mrtSilverM, 0.75, 1.9, 0.06, dx + 0.4 + off, 1.55, 1.34, g);
        lp.castShadow = true; rp.castShadow = true;
      }
      // the sensor strip above the jammed door + pink gum stuck on it
      // (blobs enlarged in R2 so the sensor gum reads at render scale)
      if (opts.jammed) {
        box(goldM, 1.8, 0.12, 0.1, -3.2, 2.72, 1.36, g);
        gumBlob(g, -3.0, 2.62, 1.42, 0.24);
        gumBlob(g, -2.55, 2.5, 1.42, 0.2);
        gumBlob(g, -3.45, 2.68, 1.42, 0.18);
        gumBlob(g, -2.85, 1.9, 1.42, 0.15);
      }
      return g;
    };
    // the EMPTY gum shelf: bare wooden boards — the joke is the emptiness.
    // A few non-gum cans sit on the bottom shelf so the bare boards read.
    const shopShelf = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-1.4, 1.4]) box(shelfWoodM, 0.15, 2.4, 0.5, px, 1.2, 0, g);
      for (const sy of [0.6, 1.4, 2.2]) box(shelfWoodM, 3.0, 0.1, 0.6, 0, sy, 0, g);
      for (let i = 0; i < 3; i++) {
        const can = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.4, 10), i % 2 ? goldM : redM);
        can.position.set(-0.8 + i * 0.8, 0.85, 0); can.castShadow = true; g.add(can);
      }
      return g;
    };
    // the customs desk: a long wooden desk with a dark top, barrier
    // posts with gold balls behind it — the arrivals hall
    const customsDesk = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const desk = box(deskM, 4.0, 1.0, 1.4, 0, 0.5, 0, g);
      desk.castShadow = true;
      box(darkM, 4.1, 0.12, 1.5, 0, 1.05, 0, g);
      for (const px of [-3.2, 3.2]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 1.1, 8), steelM);
        post.position.set(px, 0.55, -1.2); g.add(post);
        const ball = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), goldM);
        ball.position.set(px, 1.15, -1.2); g.add(ball);
      }
      return g;
    };
    // the seized suitcase: open, lid tilted back, FULL of small pink
    // and white gum packs — the smuggled goods
    const suitcase = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const base = box(suitcaseM, 1.6, 0.5, 1.0, 0, 0.25, 0, g);
      base.castShadow = true;
      const lid = box(suitcaseM, 1.6, 0.08, 1.0, 0, 0.55, -0.55, g);
      lid.rotation.x = -0.9;
      for (let i = 0; i < 6; i++) {
        const p = box(i % 2 ? gumPinkM : gumWhiteM, 0.45, 0.18, 0.3, -0.55 + (i % 3) * 0.55, 0.55, -0.25 + Math.floor(i / 3) * 0.5, g);
        p.rotation.y = (i - 2.5) * 0.2;
      }
      return g;
    };
    // the CLOSED gum stall: counter + grey roller shutter DOWN with
    // slats + pink awning — the shop that may not sell gum anymore
    const closedStall = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const counter = box(woodM, 3.4, 1.0, 1.2, 0, 0.5, 0, g);
      counter.castShadow = true;
      box(stallGreyM, 3.4, 2.6, 0.12, 0, 2.3, -0.5, g);
      for (let i = 0; i < 5; i++) box(darkM, 3.4, 0.06, 0.14, 0, 1.2 + i * 0.5, -0.5, g);
      box(gumPinkM, 3.8, 0.15, 1.6, 0, 3.8, 0.3, g);
      return g;
    };
    // the pharmacy: a small white shop with a green awning and a big
    // display window — medicinal gum packs sit in the window
    const pharmacy = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(whiteM, 5.0, 3.6, 3.4, 0, 1.8, 0, g);
      body.castShadow = true;
      box(pharmacyGreenM, 5.4, 0.3, 3.8, 0, 3.0, 0, g);
      box(glassM, 3.6, 1.6, 0.1, 0, 1.6, 1.75, g);
      for (let i = 0; i < 4; i++) box(i % 2 ? gumPinkM : gumWhiteM, 0.5, 0.35, 0.3, -1.2 + i * 0.8, 1.3, 1.6, g);
      roof(g, 0, 3.6, 0, 5.6, 1.0, 4.0, roofM);
      return g;
    };
    // MARINA BAY: three grey-blue towers with warm windows + the boat
    // on top, and a Supertree beside it — the sunset skyline
    const marinaBay = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = -1; i <= 1; i++) {
        const t = box(mbsM, 2.6, 9.0, 2.6, i * 3.4, 4.5, 0, g);
        t.castShadow = true;
        for (let wy = 2; wy <= 8; wy += 2) box(warmWinM, 1.2, 0.5, 0.06, i * 3.4, wy, 1.32, g);
      }
      const boat = box(mbsM, 12.0, 1.0, 3.4, 0, 9.6, 0, g);
      boat.castShadow = true;
      // Supertree beside the towers — on the LEFT so it stays inside the
      // portrait frame (R1 parked it right, off-frame)
      const st = new T.Group(); st.position.set(-7.5, 0, -2); g.add(st);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.3, 0.5, 7.0, 8), trunkM);
      trunk.position.y = 3.5; trunk.castShadow = true; st.add(trunk);
      const canopy = new T.Mesh(new T.ConeGeometry(2.6, 2.2, 10), supertreeM);
      canopy.position.y = 8.0; canopy.castShadow = true; st.add(canopy);
      const canopy2 = new T.Mesh(new T.ConeGeometry(1.8, 1.6, 10), leafM2);
      canopy2.position.y = 9.4; st.add(canopy2);
      return g;
    };

    // the hero's held gum pack: a small pink pack riding the hero's
    // raised hand in shot 7, hidden in other shots
    this.gumProp = new T.Group();
    const gpack = new T.Mesh(new T.BoxGeometry(0.5, 0.32, 0.36), gumPinkM);
    gpack.position.y = 0.16; gpack.castShadow = true; this.gumProp.add(gpack);
    const gband = new T.Mesh(new T.BoxGeometry(0.54, 0.1, 0.4), gumWhiteM);
    gband.position.y = 0.2; this.gumProp.add(gband);
    this.gumProp.visible = false;
    this.group.add(this.gumProp);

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
        // A — THE GIANT GUM PACK HOOK: the HUGE
        // pink pack + bubble on the platform,
        // the MRT train behind it, shophouses
        // behind — never in the trio corridor
        mrtTrain(g, 0, -16);
        gumPack(g, 0.3, -13, 1.0);
        gumBlob(g, 2.5, 0.1, -9.5, 0.18);
        gumBlob(g, -2.0, 0.1, -8.8, 0.14);
        shophouse(g, -9, -22, 8, shopTealM, shopYellowM);
        shophouse(g, 9, -22, 8, shopYellowM, shopTealM);
        leafTree(g, -13, -30, 1.0);
        leafTree(g, 13, -30, 1.05);
        streetLamp(g, -6.5, -19.5, 1.1);
        streetLamp(g, 6.5, -19.5, 1.1);
      }
      if (si === 1) {
        // B — THE EMPTY SHELF: the shophouse pushed
        // BACK and narrower (R1: it filled the frame),
        // the bare shelf CENTRED so the shopkeeper
        // beside it stays in frame
        shophouse(g, 0, -19, 8, shopCreamM, gumPinkM);
        shopShelf(g, -0.8, -11);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 2) {
        // C — THE JAMMED DOOR: the MRT train
        // with its door half-open, pink gum on
        // the sensor strip, a bench for the
        // waiting commuters
        mrtTrain(g, 0, -11, { jammed: true });
        bench(g, 4.5, -7.5);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE STALLED TRAIN: the train with
        // both doors slid open, luggage on the
        // platform, a shophouse peeking over
        // the train roof for depth
        mrtTrain(g, 0, -14, { openDoors: true });
        suitcase(g, -3.4, -8.2);
        suitcase(g, 3.4, -8.5);
        bench(g, -4.5, -7.5);
        bench(g, 4.5, -7.5);
        shophouse(g, 0, -26, 10, shopTealM, shopCreamM);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
      }
      if (si === 4) {
        // E — CUSTOMS: the desk moved LEFT of the
        // trio (R1: it hid behind them) with the
        // officer standing BEHIND it and the seized
        // suitcase full of gum packs in front of it
        customsDesk(g, -3.2, -10);
        suitcase(g, -3.2, -9.0);
        box(darkM, 0.8, 6, 0.8, -6, 3, -16, g);
        box(darkM, 0.8, 6, 0.8, 6, 3, -16, g);
        shophouse(g, 0, -26, 10, shopYellowM, shopTealM);
        leafTree(g, -11, -20, 1.0);
        leafTree(g, 11, -20, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE CLOSED STALL (golden
        // evening): the shutter-down stall moved
        // RIGHT (R1: cropped at the left edge),
        // a shophouse behind, a bench for the
        // hero to lean on
        closedStall(g, -1.6, -11);
        shophouse(g, 3, -20, 8, shopYellowM, shopTealM);
        bench(g, 3.8, -7.5);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 6) {
        // G — SUNSET CLOSING: the pharmacy with
        // medicinal gum in its window, Marina
        // Bay Sands + the Supertree behind at
        // sunset, benches for the waving crowd
        pharmacy(g, -6, -12);
        marinaBay(g, 2, -26, 1.3);
        bench(g, -2.8, -7.5);
        bench(g, 2.8, -7.5);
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
    // pink + white gum wrappers drifting across the world (the
    // "petals" of this Singapore story)
    const petT = puffTex();
    for (let i = 0; i < 12; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#f28ab2" : "#fdf6ec", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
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
    // gum wrappers drift and fall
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
    // the hero's held gum pack rides his raised hand in shot 7 only,
    // hidden elsewhere. Lowered to the hand (1.55) and scaled up
    // 1.3x so it reads as held, not hovering (the kopi-telur fix).
    if (id === 7) {
      this.gumProp.visible = true;
      this.gumProp.scale.setScalar(1.3);
      this.gumProp.position.set(cx + 0.30, 1.55 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.gumProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.gumProp.visible = false;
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
