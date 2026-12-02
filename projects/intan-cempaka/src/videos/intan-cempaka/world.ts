// Cempaka, as one three.js scene
// for the INTAN CEMPAKA short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and a GIANT
// sparkling diamond rising out of the river
// mud — the anomaly itself filling the frame.
// Seven sets along X over Cempaka: A the river
// with the giant diamond + mud mound (0), B
// the 1965 find with the diamond on a pedestal
// + the CEMPAKA 1965 sign (-30), C the panning
// channel with wooden dulang pans (+30), D the
// deep digging pit with tripod + bucket (+60),
// E the find moment — the miner lifting the
// giant diamond from the mud (+90), F the
// golden-evening value table with the diamond +
// gold coins + scales (+120), G the wide sunset
// closing over the river + Meratus hills (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the giant diamond, the
// sign board, the pit tripod and the value
// table are full 3D volumes — never a bare
// vertical plane. Tone is warm and bright —
// golden river light over a working riverbank.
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
// sandy riverbank: warm tan speckle + soft patches
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#c8a878"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 50 | 0},${120 + r() * 45 | 0},${80 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${210 + r() * 20 | 0},${185 + r() * 25 | 0},${140 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // soft darker patches: wet sand near the water
  for (let i = 0; i < 24; i++) {
    g.fillStyle = `rgba(120,90,55,${0.05 + r() * 0.08})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 20 + r() * 50, 0, Math.PI * 2); g.fill();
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
// THE CEMPAKA SIGN: a wooden board with
// "CEMPAKA" over "1965" — Latin text only
// (headless Chrome has no CJK font, so no
// non-Latin glyphs in canvas textures: they
// render as tofu boxes)
const signTex = () => ctex("cempakaSign", 512, 384, (g) => {
  g.fillStyle = "#8a6a3c"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#5a3a1a"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 364);
  g.fillStyle = "#f7f5ef";
  g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("CEMPAKA", 256, 140);
  g.strokeStyle = "#f7f5ef"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(90, 210); g.lineTo(422, 210); g.stroke();
  g.font = "bold 80px sans-serif";
  g.fillText("1965", 256, 290);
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
  private diamondProp!: T.Group;
  private dulangProp!: T.Group;
  private giantDiamond!: T.Group;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const sandM = lam2(rep(sandTex(), 6, 6), "#c8a878", { rough: 1 });
    const sandLightM = lam2(rep(sandTex(), 4, 4), "#d8bc8c", { rough: 1 });
    const sandDarkM = lam2(rep(sandTex(), 3, 3), "#a8885a", { rough: 1 });
    const woodFloorM = lam2(rep(woodFloorTex(), 4, 4), "#a87948", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 2, 2), "#5a9a4a", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM = lam2(null, "#3a7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#2c6a32", { rough: 1 });
    const palmM = lam2(null, "#2c7a3a", { rough: 1 });
    const palmM2 = lam2(null, "#3a8a44", { rough: 1 });
    const hillM = lam2(null, "#3a7a3a", { rough: 1 });
    const hillM2 = lam2(null, "#2c6a32", { rough: 1 });
    const mudM = lam2(null, "#6a4a2a", { rough: 1 });
    const mudDarkM = lam2(null, "#4a3018", { rough: 1 });
    const riverM = new T.MeshLambertMaterial({ color: "#2a7ab8", transparent: true, opacity: 0.92 });
    const riverDeepM = new T.MeshLambertMaterial({ color: "#1a5596", transparent: true, opacity: 0.95 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.4 });
    const goldBrightM = lam2(null, "#e8c33a", { rough: 0.3 });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const woodLightM = lam2(null, "#c8a878", { rough: 1 });
    const roofM = lam2(null, "#2c3e50", { rough: 0.9 });
    const thatchM = lam2(null, "#b89a5a", { rough: 1 });
    const thatchDarkM = lam2(null, "#8a6a3a", { rough: 1 });
    // Cempaka palette: river blue, wet mud brown,
    // sandy bank tan, gold coins, diamond ice-blue,
    // stilt-house cream + thatch, palm green
    const diamondM = new T.MeshLambertMaterial({ color: "#cfe8ff", flatShading: true });
    const diamondCoreM = new T.MeshLambertMaterial({ color: "#9fd4ff", flatShading: true });
    const sparkleM = new T.MeshBasicMaterial({ color: "#ffffff" });
    const stiltWallM = lam2(null, "#f2e6c8", { rough: 0.9 });
    const stiltRoofM = lam2(null, "#8a6a3a", { rough: 0.9 });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = new T.MeshLambertMaterial({ color: "#b8d8e8", transparent: true, opacity: 0.25, side: T.DoubleSide });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const ropeM = lam2(null, "#c8b088", { rough: 1 });
    const bucketM = lam2(null, "#4a4a52", { rough: 0.7 });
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
    // a palm tree: tall slim trunk + drooping fronds
    // — the Kalimantan riverbank tree
    const palmTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.13 * s, 0.2 * s, 5.2 * s, 7), trunkM);
      trunk.position.y = 2.6 * s; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new T.Mesh(new T.ConeGeometry(0.55 * s, 2.6 * s, 6), i % 2 ? palmM : palmM2);
        frond.position.set(Math.cos(a) * 1.1 * s, 5.4 * s, Math.sin(a) * 1.1 * s);
        frond.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
        frond.castShadow = true; g.add(frond);
      }
      const crown = new T.Mesh(new T.SphereGeometry(0.7 * s, 8, 6), palmM);
      crown.position.y = 5.5 * s; g.add(crown);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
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
    // THE RIVER: a wide blue water plane at the
    // back of the set, its near edge lapping the
    // sandy bank where the trio stands
    const riverPlane = (parent: THREE.Object3D, x: number, z: number, w: number, d: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const water = new T.Mesh(new T.PlaneGeometry(w, d), riverM);
      water.rotation.x = -Math.PI / 2; water.position.y = 0.06; water.receiveShadow = true; g.add(water);
      const deep = new T.Mesh(new T.PlaneGeometry(w, d * 0.4), riverDeepM);
      deep.rotation.x = -Math.PI / 2; deep.position.set(0, 0.08, -d * 0.28); g.add(deep);
      return g;
    };
    // A MUD MOUND: a wet brown dome of sieved
    // river mud — the diamond rises out of it
    const mudMound = (parent: THREE.Object3D, x: number, z: number, rad: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const dome = new T.Mesh(new T.SphereGeometry(rad, 16, 10), mudM);
      dome.scale.set(1.3, h / rad, 1.0); dome.position.y = 0; dome.castShadow = true; dome.receiveShadow = true; g.add(dome);
      const wet = new T.Mesh(new T.SphereGeometry(rad * 0.55, 12, 8), mudDarkM);
      wet.scale.set(1.2, 0.5, 1.0); wet.position.set(rad * 0.3, h * 0.25, rad * 0.2); g.add(wet);
      return g;
    };
    // A DIAMOND: a faceted octahedron — pale
    // ice-blue, flat-shaded so the facets catch
    // the front sun. `s` scales the whole stone.
    const diamond = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const main = new T.Mesh(new T.OctahedronGeometry(1.0, 0), diamondM);
      main.scale.set(1, 1.35, 1); main.castShadow = true; g.add(main);
      const top = new T.Mesh(new T.OctahedronGeometry(0.55, 0), diamondCoreM);
      top.position.y = 1.15; g.add(top);
      return g;
    };
    // THE GIANT DIAMOND: the anomaly itself — a
    // HUGE faceted diamond (~5 m) rising out of
    // the mud mound, slowly turning so the facets
    // flash in the front sun
    const giantDiamond = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const main = new T.Mesh(new T.OctahedronGeometry(1.9, 0), diamondM);
      main.scale.set(1, 1.4, 1); main.castShadow = true; g.add(main);
      const top = new T.Mesh(new T.OctahedronGeometry(1.0, 0), diamondCoreM);
      top.position.y = 2.4; g.add(top);
      // white sparkle glints riding the facets
      for (const [sx, sy, sz] of [[1.2, 1.0, 0.9], [-1.3, 0.4, 1.0], [0.4, 2.2, -1.0], [-0.6, -1.2, -1.1]] as const) {
        const sp = new T.Mesh(new T.OctahedronGeometry(0.22, 0), sparkleM);
        sp.position.set(sx, sy, sz); g.add(sp);
        this.bobs.push({ g: sp, by: sy, ph: sx * 3, amp: 0.12, rate: 2.2 });
      }
      return g;
    };
    // THE CEMPAKA SIGN: a wooden board on two
    // posts — "CEMPAKA" over "1965", a full 3D
    // volume, never a bare plane
    const signBoard = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-2.4, 2.4]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 4.4, 8), woodDarkM);
        post.position.set(px, 2.2, 0); post.castShadow = true; g.add(post);
      }
      const back = box(woodM, 6.4, 4.4, 0.18, 0, 3.4, 0, g);
      back.castShadow = true;
      const face = new T.Mesh(new T.PlaneGeometry(6.0, 4.0), lam2(signTex(), "#8a6a3c", { rough: 0.9 }));
      face.position.set(0, 3.4, 0.11); g.add(face);
      roof(g, 0, 5.6, 0, 7.0, 0.8, 0.6, thatchM);
      return g;
    };
    // A DULANG PAN: the cone-shaped wooden pan
    // (linggangan) — an inverted cone, tilted as
    // if mid-swirl, sitting ON the ground
    const dulangPan = (parent: THREE.Object3D, x: number, z: number, tilt = 0.25) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(0.85, 0.7, 12, 1, true), woodLightM);
      cone.rotation.x = Math.PI; cone.rotation.z = tilt;
      cone.position.y = 0.4; cone.castShadow = true; g.add(cone);
      const rim = new T.Mesh(new T.TorusGeometry(0.85, 0.06, 8, 16), woodDarkM);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.72; g.add(rim);
      const mud = new T.Mesh(new T.CircleGeometry(0.7, 12), mudDarkM);
      mud.rotation.x = -Math.PI / 2; mud.position.y = 0.55; g.add(mud);
      return g;
    };
    // THE WATER CHANNEL: a long wooden trough
    // with running water — the panning station
    const waterChannel = (parent: THREE.Object3D, x: number, z: number, w = 7) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const lx of [-w / 2 + 0.4, w / 2 - 0.4]) for (const lz of [-0.7, 0.7]) box(woodDarkM, 0.14, 0.6, 0.14, lx, 0.3, lz, g);
      box(woodDarkM, w, 0.5, 1.6, 0, 0.85, 0, g);
      box(woodM, w, 0.25, 0.14, 0, 1.15, -0.75, g);
      box(woodM, w, 0.25, 0.14, 0, 1.15, 0.75, g);
      const water = new T.Mesh(new T.PlaneGeometry(w - 0.3, 1.3), riverM);
      water.rotation.x = -Math.PI / 2; water.position.y = 1.12; g.add(water);
      // white splash puffs riding the water
      const puffT = puffTex();
      for (let i = 0; i < 4; i++) {
        const sm = new T.SpriteMaterial({ map: puffT, color: "#f7f5ef", transparent: true, depthWrite: false, opacity: 0.7 });
        const s = new T.Sprite(sm);
        s.scale.set(0.6, 0.6, 1);
        s.position.set(-w / 2 + 1 + i * (w - 2) / 3, 1.25, 0);
        g.add(s);
        this.bobs.push({ g: s, by: 1.25, ph: i * 2.1, amp: 0.18, rate: 1.4 });
      }
      return g;
    };
    // THE DIGGING PIT: a dark hole with a wooden
    // rim, a tripod over it, a rope + bucket
    // hanging down, a ladder going in
    const digPit = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const hole = new T.Mesh(new T.CircleGeometry(1.7, 20), mudDarkM);
      hole.rotation.x = -Math.PI / 2; hole.position.y = 0.03; g.add(hole);
      const rim = new T.Mesh(new T.TorusGeometry(1.7, 0.18, 8, 20), woodM);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.1; g.add(rim);
      // tripod: three poles leaning together
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 4.6, 7), woodM);
        pole.position.set(Math.cos(a) * 1.1, 2.1, Math.sin(a) * 1.1);
        pole.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
        pole.castShadow = true; g.add(pole);
      }
      // rope down the hole + the mud bucket
      const rope = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.2, 6), ropeM);
      rope.position.set(0.3, 3.2, 0.2); g.add(rope);
      const bucket = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 0.6, 10), bucketM);
      bucket.position.set(0.3, 1.9, 0.2); bucket.castShadow = true; g.add(bucket);
      this.bobs.push({ g: bucket, by: 1.9, ph: 0.7, amp: 0.12, rate: 0.9 });
      // ladder leaning into the pit
      const lad = new T.Group(); lad.position.set(-1.9, 0, 0.6); lad.rotation.z = 0.5; g.add(lad);
      for (const px of [-0.3, 0.3]) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 3.4, 6), woodM);
        rail.position.set(px, 1.7, 0); lad.add(rail);
      }
      for (let i = 0; i < 5; i++) {
        const rung = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.6, 6), woodDarkM);
        rung.rotation.z = Math.PI / 2; rung.position.set(0, 0.5 + i * 0.6, 0); lad.add(rung);
      }
      return g;
    };
    // THE VALUE TABLE: a wooden table with the
    // diamond + gold coins + a balance scale —
    // the "ten trillion" made visible
    const valueTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const top = box(woodM, 3.6, 0.14, 1.5, 0, 0.9, 0, g);
      top.castShadow = true;
      for (const px of [-1.6, 1.6]) for (const pz of [-0.6, 0.6]) box(woodDarkM, 0.14, 0.9, 0.14, px, 0.45, pz, g);
      // the diamond on a small velvet cloth
      box(darkM, 1.0, 0.06, 0.8, -0.9, 1.0, 0, g);
      diamond(g, -0.9, 1.25, 0, 0.55);
      // piles of gold coins
      for (let i = 0; i < 9; i++) {
        const c = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.07, 12), i % 2 ? goldM : goldBrightM);
        c.position.set(0.5 + (i % 3) * 0.5, 1.0 + Math.floor(i / 3) * 0.08, -0.35 + Math.floor(i / 3) * 0.3);
        c.castShadow = true; g.add(c);
      }
      // the balance scale: post + beam + two pans
      const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 1.1, 8), steelM);
      post.position.set(1.35, 1.5, 0.2); g.add(post);
      const beam = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.6, 8), steelM);
      beam.rotation.z = Math.PI / 2; beam.position.set(1.35, 2.0, 0.2); g.add(beam);
      for (const px of [0.6, 2.1]) {
        const pan = new T.Mesh(new T.CylinderGeometry(0.35, 0.2, 0.12, 10), goldM);
        pan.position.set(px, 1.75, 0.2); g.add(pan);
      }
      return g;
    };
    // THE DIAMOND PEDESTAL: a wooden pedestal
    // with a diamond on top — the 1965 find on
    // display at the riverbank
    const diamondPedestal = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const base = box(woodDarkM, 1.4, 0.25, 1.4, 0, 0.12, 0, g);
      base.castShadow = true;
      const column = box(woodM, 0.9, 1.1, 0.9, 0, 0.8, 0, g);
      column.castShadow = true;
      box(paperM, 1.1, 0.08, 1.1, 0, 1.4, 0, g);
      diamond(g, 0, 1.75, 0, 0.6);
      return g;
    };
    // THE STILT HOUSE: a Banjar riverbank house —
    // cream walls on wooden stilts, warm windows,
    // a thatch gable roof — a full 3D volume
    const stiltHouse = (parent: THREE.Object3D, x: number, z: number, w: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-w / 2 + 0.5, -w / 4, w / 4, w / 2 - 0.5]) for (const pz of [-1.8, 1.8]) {
        const stilt = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 1.4, 7), woodDarkM);
        stilt.position.set(px, 0.7, pz); g.add(stilt);
      }
      const body = box(stiltWallM, w, 3.0, 4.5, 0, 2.9, 0, g);
      body.castShadow = true;
      for (const px of [-w / 2 + 0.4, -w / 4, w / 4, w / 2 - 0.4]) box(woodM, 0.25, 3.0, 0.25, px, 2.9, 2.3, g);
      box(warmWinM, 1.6, 2.0, 0.08, -w / 4, 3.0, 2.3, g);
      box(warmWinM, 1.6, 2.0, 0.08, w / 4, 3.0, 2.3, g);
      box(darkM, 1.2, 2.2, 0.08, 0, 3.0, 2.3, g);
      roof(g, 0, 4.4, 0, w + 1.2, 1.1, 5.4, stiltRoofM);
      roof(g, 0, 5.5, 0, w * 0.6, 0.7, 4.2, stiltRoofM);
      box(woodM, w + 1.2, 0.18, 5.4, 0, 4.45, 0, g);
      return g;
    };

    // the miner's held DIAMOND: a diamond riding
    // the miner's raised hand in shot 5 only,
    // hidden in other shots — the find prop:
    // the giant diamond lifted from the mud
    this.diamondProp = new T.Group();
    const dMain = new T.Mesh(new T.OctahedronGeometry(0.55, 0), diamondM);
    dMain.scale.set(1, 1.35, 1); dMain.castShadow = true; this.diamondProp.add(dMain);
    const dTop = new T.Mesh(new T.OctahedronGeometry(0.3, 0), diamondCoreM);
    dTop.position.y = 0.62; this.diamondProp.add(dTop);
    this.diamondProp.visible = false;
    this.group.add(this.diamondProp);
    // the hero's held DULANG: a wooden pan riding
    // the hero's raised hand in shot 7 only,
    // hidden in other shots — the punchline prop:
    // the simple tool that found the fortune
    this.dulangProp = new T.Group();
    const duCone = new T.Mesh(new T.ConeGeometry(0.5, 0.42, 12, 1, true), woodLightM);
    duCone.rotation.x = Math.PI; duCone.position.y = 0.2; this.dulangProp.add(duCone);
    const duRim = new T.Mesh(new T.TorusGeometry(0.5, 0.04, 8, 16), woodDarkM);
    duRim.rotation.x = Math.PI / 2; duRim.position.y = 0.4; this.dulangProp.add(duRim);
    this.dulangProp.visible = false;
    this.group.add(this.dulangProp);

    // sets
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // sandy riverbank ground under every set
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), sandM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // distant green hills behind every set
      hill(g, -16, -55, 8, 13, hillM);
      hill(g, 14, -60, 10, 15, hillM2);
      hill(g, 2, -70, 12, 18, hillM);
      // palms + leafy trees OUTSIDE the camera corridor
      palmTree(g, -13.5, -24, 1.1);
      palmTree(g, 13.5, -26, 1.15);
      leafTree(g, -12, -30, 1.0);
      streetLamp(g, -7.5, -13, 1);
      streetLamp(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE GIANT DIAMOND HOOK: the HUGE
        // diamond rising out of the mud mound in
        // the river shallows, the stilt house +
        // palms behind — never in the trio
        // corridor
        riverPlane(g, 0, -20, 26, 16);
        mudMound(g, 0, -10.5, 3.2, 1.4);
        this.giantDiamond = giantDiamond(g, 0, 2.6, -10.5);
        stiltHouse(g, 0, -26, 11);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        bench(g, -4.5, -7.5);
        bench(g, 4.5, -7.5);
      }
      if (si === 1) {
        // B — THE 1965 FIND: the CEMPAKA 1965
        // sign pushed BACK so the whole sign +
        // elder stay in frame, the diamond on
        // its pedestal in front of the elder
        signBoard(g, 0, -14);
        diamondPedestal(g, -1.5, -10.0);
        stiltHouse(g, 0, -26, 11);
        riverPlane(g, 0, -22, 26, 10);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        bench(g, 4.5, -7.5);
      }
      if (si === 2) {
        // C — PANNING: the water channel with
        // the dulang pans, the miner swirling
        // his pan in the channel, splash puffs
        // riding the water
        waterChannel(g, -2.5, -9.0, 8);
        dulangPan(g, -3.2, -8.3, 0.25);
        dulangPan(g, 0.8, -8.6, -0.2);
        dulangPan(g, 2.5, -8.3, 0.3);
        stiltHouse(g, 0, -30, 8);
        riverPlane(g, 0, -22, 26, 10);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        bench(g, 4.5, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE DEEP PIT: the tripod + rope +
        // bucket over the dark hole, the ladder
        // going down, mud piles around
        digPit(g, 0, -11.0);
        mudMound(g, -4.5, -12.5, 1.8, 0.9);
        mudMound(g, 4.5, -12.0, 1.5, 0.8);
        dulangPan(g, -3.5, -8.5, 0.2);
        stiltHouse(g, 0, -26, 11);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        bench(g, -4.5, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 4) {
        // E — THE FIND MOMENT: the mud mound
        // the diamond came out of, the miner
        // lifting it overhead, the whole village
        // cheering around him
        mudMound(g, 0, -11.0, 3.0, 1.3);
        mudMound(g, -5.0, -12.5, 1.6, 0.8);
        dulangPan(g, 3.8, -8.5, -0.25);
        stiltHouse(g, 0, -26, 11);
        riverPlane(g, 0, -22, 26, 10);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE VALUE (golden evening): the
        // diamond + gold coins + scales on the
        // wooden table, the stilt house behind,
        // a bench for the hero to lean on
        valueTable(g, -3.0, -9.0);
        stiltHouse(g, 0, -26, 11);
        riverPlane(g, 0, -22, 26, 10);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        bench(g, 3.8, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 6) {
        // G — SUNSET CLOSING: the river + Meratus
        // hills behind at sunset, palms + benches
        // for the waving crowd
        riverPlane(g, 0, -20, 28, 16);
        hill(g, -18, -48, 9, 14, hillM2);
        hill(g, 16, -52, 11, 16, hillM);
        stiltHouse(g, -8, -28, 9);
        palmTree(g, -12, -22, 1.15);
        palmTree(g, 13, -24, 1.1);
        bench(g, -2.8, -7.5);
        bench(g, 2.8, -7.5);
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
    // river sparkles drifting over the water
    // (the "glints" of this Cempaka story)
    const petT = puffTex();
    for (let i = 0; i < 12; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#bfe8ff" : "#ffffff", transparent: true, depthWrite: false, opacity: 0.6 });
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
    // river sparkles drift and glint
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
    // the giant diamond turns slowly so its
    // facets flash, and bobs gently out of the mud
    if (this.giantDiamond) {
      this.giantDiamond.rotation.y = tt * 0.35;
      this.giantDiamond.position.y = 2.6 + Math.sin(tt * 0.8) * 0.12;
    }
    // the miner's held DIAMOND rides his raised hand in shot 5 only,
    // hidden elsewhere. Lowered to the hand (1.55) and scaled up
    // 1.3x so it reads as held, not hovering (the kopi-telur fix).
    // Miner shot-5 spot: cx + (-1.0), z -9.4.
    if (id === 5) {
      this.diamondProp.visible = true;
      this.diamondProp.scale.setScalar(1.15);
      this.diamondProp.position.set(cx - 1.0 + 0.85, 1.45 + Math.sin(tt * 1.4) * 0.03, -9.05);
      this.diamondProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.diamondProp.visible = false;
    }
    // the hero's held DULANG rides his raised hand in shot 7 only,
    // hidden elsewhere.
    if (id === 7) {
      this.dulangProp.visible = true;
      this.dulangProp.scale.setScalar(1.3);
      this.dulangProp.position.set(cx + 0.30, 1.55 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.dulangProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.dulangProp.visible = false;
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
