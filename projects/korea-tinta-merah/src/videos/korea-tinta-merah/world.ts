// Korea, as one three.js scene
// for the KOREA TINTA MERAH short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and a GIANT red
// pen writing the name "MIN-JUN" in red ink
// on a giant paper sheet in a schoolyard —
// the anomaly itself filling the frame. Seven
// sets along X over Korea: A the schoolyard
// with the giant pen + name paper (0), B the
// classroom with the blackboard + name list
// (-30), C the hanok with the family register
// jokbo (+30), D the funeral hall with the
// white wreath + memorial table (+60), E the
// office with the greeting card (+90), F the
// golden-evening grading desk (+120), G the
// wide sunset closing with N Seoul Tower +
// the Seoul skyline (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the giant pen, the
// paper sheet, the hanok, the wreath and the
// Seoul Tower are full 3D volumes — never a
// bare vertical plane. Tone is warm with a
// touch of spooky in the funeral shot: a red
// name is a death wish.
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
// THE NAME PAPER: a giant sheet with "MIN-JUN"
// written in big red ink — the written name
// itself, the heart of the taboo
const namePaperTex = () => ctex("namePaper", 512, 384, (g) => {
  g.fillStyle = "#f7f5ef"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "rgba(120,120,110,0.35)"; g.lineWidth = 2;
  for (let y = 60; y < 384; y += 48) { g.beginPath(); g.moveTo(40, y); g.lineTo(472, y); g.stroke(); }
  g.fillStyle = "#c81e1e";
  g.font = "bold 92px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("MIN-JUN", 256, 150);
  g.strokeStyle = "#c81e1e"; g.lineWidth = 7;
  g.beginPath(); g.moveTo(90, 210); g.lineTo(422, 210); g.stroke();
  // a red dojang seal square under the name — the one red mark
  // allowed for a name (headless Chrome has no CJK font, so no
  // Korean glyphs in canvas textures: they render as tofu boxes)
  g.fillStyle = "#c81e1e";
  g.fillRect(226, 262, 60, 60);
  g.fillStyle = "#f7f5ef";
  g.fillRect(246, 282, 20, 20);
});
// THE FAMILY REGISTER (jokbo): an old open book —
// rows of names, the dead written in red
const jokboTex = () => ctex("jokbo", 512, 384, (g) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "rgba(90,70,40,0.4)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(256, 20); g.lineTo(256, 364); g.stroke();
  const rows = ["KIM", "LEE", "PARK", "CHOI", "JUNG", "KANG"];
  g.font = "bold 40px sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
  rows.forEach((n, i) => {
    const y = 60 + i * 52;
    g.fillStyle = i === 1 || i === 4 ? "#c81e1e" : "#2a2a22";
    g.fillText(n, 40, y);
    g.fillStyle = i === 1 || i === 4 ? "#c81e1e" : "#2a2a22";
    g.fillText(n, 280, y);
  });
});
// THE BLACKBOARD: dark green board with chalk
// names — one of them written in red chalk
const blackboardTex = () => ctex("blackboard", 512, 256, (g) => {
  g.fillStyle = "#2c4a3a"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(Math.random() * 512, Math.random() * 256); g.lineTo(Math.random() * 512, Math.random() * 256); g.stroke(); }
  g.font = "bold 64px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#f7f5ef"; g.fillText("NAMA", 256, 52);
  const names = ["MIN-JUN", "SEO-YEON", "JI-WOO", "HA-EUN"];
  g.font = "bold 44px sans-serif";
  names.forEach((n, i) => {
    g.fillStyle = i === 2 ? "#e86e6e" : "#f7f5ef";
    g.font = "bold 24px sans-serif";
    g.fillText(n, 64 + i * 128, 160);
  });
});
// THE GREETING CARD: a cream card with the
// boss's name written in red — the office taboo
const cardTex = () => ctex("greetCard", 256, 192, (g) => {
  g.fillStyle = "#fdf6e0"; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = "#c9a227"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 176);
  g.fillStyle = "#c81e1e";
  g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("MIN-JUN", 128, 96);
});
// THE TAEGEUKGI: a simple Korean flag — white
// field, red-over-blue taegeuk circle
const flagTex = () => ctex("taegeukgi", 256, 170, (g) => {
  g.fillStyle = "#f7f5ef"; g.fillRect(0, 0, 256, 170);
  g.save();
  g.translate(128, 85);
  g.fillStyle = "#c81e1e";
  g.beginPath(); g.arc(0, 0, 42, Math.PI, 0); g.fill();
  g.fillStyle = "#2c4a8a";
  g.beginPath(); g.arc(0, 0, 42, 0, Math.PI); g.fill();
  g.fillStyle = "#c81e1e";
  g.beginPath(); g.arc(-21, 0, 21, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2c4a8a";
  g.beginPath(); g.arc(21, 0, 21, 0, Math.PI * 2); g.fill();
  g.restore();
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
  private penProp!: T.Group;
  private giantPen!: T.Group;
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
    // Korea palette: red ink, school blue, hanok
    // wood + dark tiles, office grey-blue, Seoul
    // tower grey with warm windows, cherry pink
    const inkRedM = lam2(null, "#c81e1e", { rough: 0.7 });
    const inkRedDarkM = lam2(null, "#8a1414", { rough: 0.7 });
    const penBlackM = lam2(null, "#1a1a22", { rough: 0.5 });
    const schoolBlueM = lam2(null, "#2c5a8a", { rough: 0.9 });
    const schoolWhiteM = lam2(null, "#f2ede2", { rough: 0.9 });
    const boardGreenM = lam2(null, "#2c4a3a", { rough: 0.9 });
    const boardFrameM = lam2(null, "#8a6a44", { rough: 1 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const paperAgedM = new T.MeshLambertMaterial({ color: "#e8dcc0", side: T.DoubleSide });
    const deskM = lam2(null, "#6a4a2a", { rough: 1 });
    const hanokWallM = lam2(null, "#f2e6c8", { rough: 0.9 });
    const hanokRoofM = lam2(null, "#3a3a44", { rough: 0.9 });
    const officeGreyM = lam2(null, "#7a8a9a", { rough: 0.6 });
    const officeGlassM = lam2(null, "#2a3440", { rough: 0.3 });
    const towerM = lam2(null, "#8a94a2", { rough: 0.6 });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = new T.MeshLambertMaterial({ color: "#b8d8e8", transparent: true, opacity: 0.25, side: T.DoubleSide });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const candleM = lam2(null, "#f7f5ef", { rough: 0.8 });
    const flameM = new T.MeshBasicMaterial({ color: "#ffb84a" });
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
    // a cherry tree: slim trunk + pink blossom
    // spheres — the Korean spring tree
    const cherryTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.2 * s, 3.2 * s, 7), trunkM);
      trunk.position.y = 1.6 * s; trunk.castShadow = true; g.add(trunk);
      for (const [ox, oy, oz, rr, m] of [[0, 4.2, 0, 1.6, blossomM], [-1.1, 3.6, 0.3, 1.1, blossomM2], [1.1, 3.7, -0.2, 1.15, blossomM], [0.3, 5.0, 0.1, 1.0, blossomM2]] as const) {
        const b = new T.Mesh(new T.SphereGeometry(rr * s, 10, 8), m);
        b.position.set(ox * s, oy * s, oz * s); b.castShadow = true; g.add(b);
      }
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
    // THE SCHOOL: a Korean school building — white
    // walls, blue roof, rows of windows, a flag
    // pole with the Taegeukgi — a full 3D volume
    const schoolBuilding = (parent: THREE.Object3D, x: number, z: number, w: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(schoolWhiteM, w, 6.0, 6, 0, 3.0, 0, g);
      body.castShadow = true;
      box(schoolBlueM, w + 0.4, 0.3, 6.4, 0, 6.1, 0, g);
      roof(g, 0, 6.2, 0, w + 0.6, 1.4, 6.6, schoolBlueM);
      for (let i = -2; i <= 2; i++) {
        box(warmWinM, 1.2, 1.3, 0.08, i * 2.4, 4.2, 3.05, g);
        box(warmWinM, 1.2, 1.3, 0.08, i * 2.4, 1.8, 3.05, g);
      }
      box(darkM, 1.4, 2.4, 0.1, 0, 1.2, 3.05, g);
      // flag pole + Taegeukgi beside the door
      const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 7.5, 8), steelM);
      pole.position.set(w / 2 + 1.2, 3.75, 3.6); pole.castShadow = true; g.add(pole);
      const flag = new T.Mesh(new T.PlaneGeometry(2.0, 1.33), lam2(flagTex(), "#f7f5ef", { rough: 0.9 }));
      flag.position.set(w / 2 + 2.25, 6.6, 3.6); flag.castShadow = true; g.add(flag);
      return g;
    };
    // THE GIANT RED PEN: the anomaly itself — a
    // HUGE red pen (~6 m) leaning on the giant
    // paper, its tip at the last letter of the
    // name. A full 3D volume: red barrel, dark
    // tip cone, silver clip, white band.
    const giantPen = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      g.rotation.set(0.2, 0, -0.9);
      const barrel = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 5.2, 14), inkRedM);
      barrel.position.y = 2.9; barrel.castShadow = true; g.add(barrel);
      const band = new T.Mesh(new T.CylinderGeometry(0.57, 0.57, 0.5, 14), paperM);
      band.position.y = 4.6; g.add(band);
      const tip = new T.Mesh(new T.ConeGeometry(0.55, 1.6, 14), inkRedDarkM);
      tip.position.y = 6.3; tip.castShadow = true; g.add(tip);
      const nib = new T.Mesh(new T.ConeGeometry(0.16, 0.7, 10), darkM);
      nib.position.y = 7.3; g.add(nib);
      const clip = box(steelM, 0.14, 1.4, 0.1, 0.58, 3.4, 0, g);
      clip.rotation.z = 0.06;
      const capEnd = new T.Mesh(new T.CylinderGeometry(0.56, 0.5, 0.4, 14), inkRedDarkM);
      capEnd.position.y = 0.2; g.add(capEnd);
      return g;
    };
    // THE NAME PAPER: a giant sheet on an easel
    // with "MIN-JUN" written in red ink — the
    // written name itself. Backing board + the
    // textured sheet in front of it.
    const namePaper = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const back = box(paperM, 6.4, 5.0, 0.15, 0, 3.2, 0, g);
      back.castShadow = true;
      const sheet = new T.Mesh(new T.PlaneGeometry(6.0, 4.6), lam2(namePaperTex(), "#f7f5ef", { rough: 0.9 }));
      sheet.position.set(0, 3.2, 0.09); g.add(sheet);
      // easel legs, planted ON the ground
      for (const lx of [-2.6, 2.6]) {
        const leg = box(woodM, 0.18, 1.2, 0.18, lx, 0.6, -0.3, g);
        leg.rotation.x = 0.35;
      }
      return g;
    };
    // THE BLACKBOARD: a big dark-green board in a
    // wooden frame, chalk names on it — one of
    // them in red chalk. A full 3D volume.
    const blackboard = (parent: THREE.Object3D, x: number, z: number, w = 8) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const frame = box(boardFrameM, w + 0.3, 3.6, 0.18, 0, 3.0, 0, g);
      frame.castShadow = true;
      const face = new T.Mesh(new T.PlaneGeometry(w, 3.3), lam2(blackboardTex(), "#2c4a3a", { rough: 0.9 }));
      face.position.set(0, 3.0, 0.11); g.add(face);
      box(boardFrameM, w + 0.3, 0.12, 0.5, 0, 1.15, 0.1, g);
      return g;
    };
    // a student desk + chair, sitting ON the ground
    const studentDesk = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const top = box(deskM, 1.6, 0.1, 0.9, 0, 0.78, 0, g);
      top.castShadow = true;
      for (const px of [-0.7, 0.7]) box(woodDarkM, 0.1, 0.78, 0.8, px, 0.39, 0, g);
      box(paperM, 0.9, 0.06, 0.6, -0.2, 0.86, 0, g);
      const chair = box(woodM, 0.7, 0.08, 0.6, 0, 0.45, 0.9, g);
      chair.castShadow = true;
      box(woodM, 0.7, 0.7, 0.08, 0, 0.85, 1.18, g);
      for (const px of [-0.3, 0.3]) box(woodDarkM, 0.08, 0.45, 0.5, px, 0.22, 0.9, g);
      return g;
    };
    // a teacher's desk: a long wooden desk with a
    // dark top, papers + a red pen ON it
    const teacherDesk = (parent: THREE.Object3D, x: number, z: number, withPapers = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const desk = box(deskM, 3.6, 0.9, 1.3, 0, 0.45, 0, g);
      desk.castShadow = true;
      box(darkM, 3.7, 0.1, 1.4, 0, 0.95, 0, g);
      if (withPapers) {
        for (let i = 0; i < 3; i++) box(paperM, 0.9, 0.07, 0.65, -1.0 + i * 0.9, 1.03 + i * 0.07, 0.1, g);
        // the grading red pen, lying ON the desk's front edge
        // (R1: invisible at render scale)
        const pen = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.9, 8), inkRedM);
        pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.4;
        pen.position.set(0.9, 1.1, 0.45); pen.castShadow = true; g.add(pen);
      } else {
        // the name list: a sheet of paper ON the desk
        box(paperM, 1.1, 0.05, 0.8, -0.6, 1.02, 0.1, g);
        const pen = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 8), inkRedM);
        pen.rotation.z = Math.PI / 2; pen.rotation.y = -0.3;
        pen.position.set(0.7, 1.06, 0.15); pen.castShadow = true; g.add(pen);
      }
      return g;
    };
    // THE HANOK: a traditional Korean house —
    // cream walls, wooden columns, dark curved
    // tile roof, paper doors — a full 3D volume
    const hanok = (parent: THREE.Object3D, x: number, z: number, w: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(hanokWallM, w, 3.2, 4.5, 0, 1.6, 0, g);
      body.castShadow = true;
      for (const px of [-w / 2 + 0.4, -w / 4, w / 4, w / 2 - 0.4]) box(woodM, 0.25, 3.2, 0.25, px, 1.6, 2.3, g);
      // paper sliding doors, warm-lit
      box(warmWinM, 1.6, 2.2, 0.08, -w / 4, 1.3, 2.3, g);
      box(warmWinM, 1.6, 2.2, 0.08, w / 4, 1.3, 2.3, g);
      box(darkM, 1.2, 2.2, 0.08, 0, 1.3, 2.3, g);
      // the curved tile roof: a wide gable + a
      // second smaller tier on top
      roof(g, 0, 3.2, 0, w + 1.2, 1.1, 5.4, hanokRoofM);
      roof(g, 0, 4.3, 0, w * 0.6, 0.7, 4.2, hanokRoofM);
      box(woodM, w + 1.2, 0.18, 5.4, 0, 3.25, 0, g);
      return g;
    };
    // THE JOKBO BOOK: an old family register open
    // on a low wooden table — names in black,
    // the dead in red
    const jokboBook = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.6, 0.12, 1.6, 0, 0.45, 0, g);
      for (const px of [-1.1, 1.1]) for (const pz of [-0.65, 0.65]) box(woodDarkM, 0.12, 0.45, 0.12, px, 0.22, pz, g);
      const left = box(paperAgedM, 1.15, 0.06, 1.3, -0.58, 0.56, 0, g);
      left.rotation.z = 0.06;
      const right = box(paperAgedM, 1.15, 0.06, 1.3, 0.58, 0.56, 0, g);
      right.rotation.z = -0.06;
      const tex = new T.Mesh(new T.PlaneGeometry(2.2, 1.2), lam2(jokboTex(), "#e8dcc0", { rough: 0.9 }));
      tex.rotation.x = -Math.PI / 2; tex.rotation.z = Math.PI / 2;
      tex.position.set(0, 0.62, 0); g.add(tex);
      return g;
    };
    // THE WHITE WREATH: a big chrysanthemum
    // wreath on a stand — white flowers, a red
    // name ribbon — the funeral hall's heart
    const wreath = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const stand = new T.Mesh(new T.CylinderGeometry(0.1, 0.14, 1.2, 8), darkM);
      stand.position.y = 0.6; g.add(stand);
      const ring = new T.Mesh(new T.TorusGeometry(1.5, 0.42, 10, 20), blossomM2);
      ring.position.y = 2.6; ring.castShadow = true; g.add(ring);
      // blossom clusters sit IN FRONT of the ring (R1: the small
      // spheres hid behind the ring plane and it read as a plain
      // white donut) — big pink/white flowers all around it
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const b = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), i % 3 === 0 ? blossomM : blossomM2);
        b.position.set(Math.cos(a) * 1.5, 2.6 + Math.sin(a) * 1.5, 0.4); b.castShadow = true; g.add(b);
      }
      // the red name ribbon hanging below the wreath, LEFT of the
      // hero so he never covers it (R1: it hid behind the hero)
      box(inkRedM, 0.7, 1.4, 0.06, -1.0, 1.35, 0.45, g);
      return g;
    };
    // THE MEMORIAL TABLE: a framed photo, two
    // candles with warm flames, an incense
    // burner with rising smoke
    const memorialTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(darkM, 2.4, 0.1, 1.0, 0, 0.9, 0, g);
      for (const px of [-1.05, 1.05]) for (const pz of [-0.4, 0.4]) box(woodDarkM, 0.1, 0.9, 0.1, px, 0.45, pz, g);
      // framed photo: dark frame + pale photo
      box(woodDarkM, 0.9, 1.1, 0.08, 0, 1.55, -0.2, g);
      box(paperM, 0.7, 0.9, 0.09, 0, 1.55, -0.2, g);
      // a flat dark silhouette portrait ON the photo plane
      // (R1: the grey ball on a stand read like a microphone)
      const head = new T.Mesh(new T.CircleGeometry(0.14, 12), darkM);
      head.position.set(0, 1.68, -0.14); g.add(head);
      const shoulders = new T.Mesh(new T.PlaneGeometry(0.42, 0.22), darkM);
      shoulders.position.set(0, 1.42, -0.14); g.add(shoulders);
      // candles with warm flames
      for (const cx of [-0.8, 0.8]) {
        const c = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.5, 8), candleM);
        c.position.set(cx, 1.2, 0.15); c.castShadow = true; g.add(c);
        const fl = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), flameM);
        fl.position.set(cx, 1.52, 0.15); g.add(fl);
        this.bobs.push({ g: fl, by: 1.52, ph: cx * 3, amp: 0.03, rate: 6 });
      }
      // incense burner + three thin sticks + smoke puffs
      const bowl = new T.Mesh(new T.CylinderGeometry(0.22, 0.14, 0.18, 10), darkM);
      bowl.position.set(0, 1.05, 0.25); g.add(bowl);
      for (let i = -1; i <= 1; i++) {
        const stick = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.5, 6), inkRedM);
        stick.position.set(i * 0.06, 1.35, 0.25); stick.rotation.z = i * 0.12; g.add(stick);
      }
      const puffT = puffTex();
      for (let i = 0; i < 3; i++) {
        const sm = new T.SpriteMaterial({ map: puffT, color: "#f7f5ef", transparent: true, depthWrite: false, opacity: 0.55 });
        const s = new T.Sprite(sm);
        s.scale.set(0.5, 0.5, 1);
        s.position.set(i * 0.12 - 0.12, 1.9 + i * 0.25, 0.25);
        g.add(s);
        this.bobs.push({ g: s, by: 1.9 + i * 0.25, ph: i * 2.1, amp: 0.22, rate: 0.7 });
      }
      return g;
    };
    // THE OFFICE DESK: a desk with a monitor,
    // keyboard and the greeting card the
    // colleague is writing on
    const officeDesk = (parent: THREE.Object3D, x: number, z: number, withCard = true) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const desk = box(deskM, 3.4, 0.9, 1.4, 0, 0.45, 0, g);
      desk.castShadow = true;
      box(darkM, 3.5, 0.1, 1.5, 0, 0.95, 0, g);
      // monitor: dark screen on a stand
      box(officeGlassM, 1.3, 0.85, 0.08, -0.9, 1.55, -0.4, g);
      box(steelM, 0.12, 0.5, 0.12, -0.9, 1.1, -0.4, g);
      box(paperM, 0.9, 0.05, 0.6, -0.9, 1.02, 0.1, g);
      // the greeting card, propped open on the desk's RIGHT side
      // where the colleague stands, name in red — bigger so it
      // reads at render scale (R1: small + covered by the elder)
      if (withCard) {
        const card = new T.Mesh(new T.PlaneGeometry(1.1, 0.85), lam2(cardTex(), "#fdf6e0", { rough: 0.9 }));
        card.position.set(0.9, 1.35, 0.2); card.rotation.x = -0.5; card.rotation.y = -0.15; g.add(card);
      }
      // the red pen in the colleague's hand zone
      const pen = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 8), inkRedM);
      pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.5;
      pen.position.set(0.9, 1.15, 0.4); pen.castShadow = true; g.add(pen);
      return g;
    };
    // THE OFFICE BUILDING: a tall grey-blue tower
    // with warm windows behind the office set
    const officeBuilding = (parent: THREE.Object3D, x: number, z: number, w: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(officeGreyM, w, h, 5, 0, h / 2, 0, g);
      body.castShadow = true;
      for (let wy = 2; wy < h - 1; wy += 2) for (let wx = -w / 2 + 1.2; wx < w / 2 - 0.5; wx += 2.2) {
        box(warmWinM, 1.0, 1.0, 0.08, wx, wy, 2.55, g);
      }
      box(officeGlassM, w + 0.4, 0.4, 5.4, 0, h + 0.2, 0, g);
      return g;
    };
    // N SEOUL TOWER: the tall tower on the hill —
    // tapered shaft, observation deck, antenna —
    // the sunset skyline's heart
    const seoulTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const shaft = new T.Mesh(new T.CylinderGeometry(1.1, 1.7, 10.0, 12), towerM);
      shaft.position.y = 5.0; shaft.castShadow = true; g.add(shaft);
      const deck = new T.Mesh(new T.CylinderGeometry(2.6, 2.2, 1.6, 12), towerM);
      deck.position.y = 10.6; deck.castShadow = true; g.add(deck);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        box(warmWinM, 0.5, 0.5, 0.06, Math.cos(a) * 2.45, 10.6, Math.sin(a) * 2.45, g);
      }
      const top = new T.Mesh(new T.CylinderGeometry(0.5, 1.0, 1.4, 10), towerM);
      top.position.y = 12.0; g.add(top);
      const ant = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 3.2, 8), steelM);
      ant.position.y = 14.2; g.add(ant);
      const tip = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), flameM);
      tip.position.y = 15.8; g.add(tip);
      return g;
    };
    // THE SKYLINE: a row of Seoul buildings with
    // warm windows behind the tower
    const skyline = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const specs: [number, number, number][] = [[-8, 7, 3.4], [-3.5, 9, 4], [6, 6.5, 3], [10.5, 8, 3.6]];
      for (const [bx, bh, bw] of specs) {
        const b = box(officeGreyM, bw, bh, 3.5, bx, bh / 2, 0, g);
        b.castShadow = true;
        for (let wy = 2; wy < bh - 0.5; wy += 2) for (let wx = -bw / 2 + 0.8; wx < bw / 2 - 0.3; wx += 1.6) {
          box(warmWinM, 0.6, 0.7, 0.06, bx + wx, wy, 1.8, g);
        }
      }
      return g;
    };

    // the hero's held BLACK pen: a small black pen
    // riding the hero's raised hand in shot 7,
    // hidden in other shots — the punchline prop:
    // in Korea a black pen is for names, not red
    this.penProp = new T.Group();
    const pbody = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.55, 10), penBlackM);
    pbody.position.y = 0.27; pbody.castShadow = true; this.penProp.add(pbody);
    const ptip = new T.Mesh(new T.ConeGeometry(0.09, 0.18, 10), steelM);
    ptip.position.y = 0.62; this.penProp.add(ptip);
    this.penProp.visible = false;
    this.group.add(this.penProp);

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
        // A — THE GIANT RED PEN HOOK: the HUGE
        // red pen writing "MIN-JUN" on the giant
        // paper sheet in the schoolyard, the
        // school building + flag behind — never
        // in the trio corridor
        schoolBuilding(g, 0, -24, 13);
        namePaper(g, 0, -12.5);
        this.giantPen = giantPen(g, -1.8, 0.2, -10.6);
        // the pen slides a little as it "writes"
        this.drivers.push({ g: this.giantPen, bx: -1.8, mode: "sine", span: 0.35, speed: 0.35, ph: 0 });
        cherryTree(g, -12, -22, 1.0);
        cherryTree(g, 12, -24, 1.05);
        bench(g, -4.5, -7.5);
        bench(g, 4.5, -7.5);
      }
      if (si === 1) {
        // B — THE CLASSROOM: the blackboard pushed
        // BACK so the whole board + teacher stay
        // in frame, the teacher's desk CENTRED
        // so the teacher beside it stays in frame
        blackboard(g, 0, -14, 9);
        teacherDesk(g, -2.2, -9.9, false);
        studentDesk(g, -3.8, -9.5);
        studentDesk(g, 3.6, -9.5);
        studentDesk(g, 4.2, -7.5);
        cherryTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 2) {
        // C — THE FAMILY REGISTER: the hanok
        // behind, the low table with the open
        // jokbo book in front of the elder
        hanok(g, 0, -24, 11);
        // the book sits LEFT of the elder so he never covers it
        // (R1: the elder stood directly in front of the book)
        jokboBook(g, -2.8, -9.8);
        cherryTree(g, -12, -22, 1.0);
        cherryTree(g, 12, -24, 1.05);
        bench(g, 4.5, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE FUNERAL HALL: the big white
        // wreath with its red ribbon, the
        // memorial table with the framed photo
        // + candles + incense beside it
        wreath(g, 0, -12);
        memorialTable(g, 2.6, -10.0);
        cherryTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        bench(g, -4.5, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 4) {
        // E — THE OFFICE: the desk with the
        // greeting card moved LEFT of the trio
        // with the colleague standing BEHIND it
        // and a second desk + monitor on the
        // right, the office tower behind
        officeDesk(g, -2.4, -9.9, true);
        officeDesk(g, 3.2, -10.5, false);
        // narrower + further back + a second shorter tower beside
        // it (R1: the 12 m wide slab read as a flat grey wall)
        officeBuilding(g, -2, -28, 9, 11);
        officeBuilding(g, 7, -27, 7, 8);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — GRADING (golden evening): the
        // teacher's desk with the stack of
        // exam papers + the red grading pen,
        // the blackboard behind, a bench for
        // the hero to lean on
        teacherDesk(g, -2.0, -9.7, true);
        blackboard(g, 0, -15, 8);
        studentDesk(g, 3.0, -9.5);
        cherryTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        bench(g, 3.8, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 6) {
        // G — SUNSET CLOSING: N Seoul Tower +
        // the skyline behind at sunset, cherry
        // trees + benches for the waving crowd
        seoulTower(g, 2, -26, 1.3);
        skyline(g, 0, -24);
        cherryTree(g, -12, -22, 1.15);
        cherryTree(g, 13, -24, 1.1);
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
    // cherry-blossom petals drifting across the
    // world (the "petals" of this Korea story)
    const petT = puffTex();
    for (let i = 0; i < 12; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#f2a8c0" : "#fdf6ec", transparent: true, depthWrite: false, opacity: 0.6 });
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
    // cherry-blossom petals drift and fall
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
    // the hero's held BLACK pen rides his raised hand in shot 7 only,
    // hidden elsewhere. Lowered to the hand (1.55) and scaled up
    // 1.3x so it reads as held, not hovering (the kopi-telur fix).
    if (id === 7) {
      this.penProp.visible = true;
      this.penProp.scale.setScalar(1.3);
      this.penProp.position.set(cx + 0.30, 1.55 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.penProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.penProp.visible = false;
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
