// PERPUSTAKAAN KELELAWAR (the Joanina Library of Coimbra), as one three.js scene —
// the SAMPLE style (mromidev/claude-animated-shorts): textured low-poly 3D, a WARM
// GOLDEN Baroque library interior. THE ANOMALY is the BAT SWARM flying before the
// GIANT GILDED BOOKSHELVES, the long reading tables below — some draped in the
// brown LEATHER SHEETS the staff lay out every evening — the painted ceiling,
// the chandeliers, and the portrait of King Joao V. Sets A-D are enclosed halls
// (ceiling + walls built, cameras stay inside); set E is the golden Coimbra hill.
// Five sets along X: A the main reading hall (0), B the second hall (+30),
// C the shelf close-up (-30), D the leather-table close-up (+60), E the
// university hill exterior (+90).
// Every camera looks roughly -Z. Ground y = 0 runs FAR past every camera, and
// every wide foreground is dressed (book piles, tables, shelves).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, STREET_A, PLAZA_B, JUMP_C, MATTRESS_D, VIEW_E, ROW_X0, ROW_X1, ROW_Z } from "./story";
import { ctex, rep, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};
const basic = (color: THREE.ColorRepresentation, o: { transparent?: boolean; opacity?: number } = {}) =>
  new T.MeshBasicMaterial({ color, transparent: o.transparent ?? false, opacity: o.opacity ?? 1 });

// day sky: bright blue graded, lighter at the
// horizon, warm sun glow low — never flat
const skyTexDay = () => ctex("sky_day", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.4, "#5e93d9");
  gr.addColorStop(0.75, "#9cbfea");
  gr.addColorStop(1, "#cfe0f2");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(200, 420, 4, 200, 420, 90);
  sg.addColorStop(0, "rgba(255,236,180,0.9)"); sg.addColorStop(0.4, "rgba(255,220,150,0.35)"); sg.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
// cobbled street: warm stone blocks + speckle
const cobbleTex = () => ctex("cobbleHD", 512, 512, (g, r) => {
  g.fillStyle = "#a89880"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 50 | 0},${150 + r() * 40 | 0},${115 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${110 + r() * 40 | 0},${95 + r() * 35 | 0},${70 + r() * 25 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 2 + r() * 6);
  }
  g.strokeStyle = "rgba(70,60,45,0.45)"; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke();
  }
});
// meadow grass: layered greens
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40 | 0},${140 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${30 + r() * 30 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// paving stone: grey blocks with speckle + joints
const stoneTex = () => ctex("stoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 36 | 0},${135 + r() * 36 | 0},${105 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${90 + r() * 24 | 0},${80 + r() * 24 | 0},${60 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(60,52,40,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
});
// broadleaf foliage: layered greens, round blobs
const leafTex = () => ctex("leafHD", 256, 256, (g, r) => {
  g.fillStyle = "#256b2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 30 | 0},${110 + r() * 45 | 0},${35 + r() * 25 | 0},${0.3 + r() * 0.35})` : `rgba(${90 + r() * 55 | 0},${165 + r() * 50 | 0},${65 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dark wood planks
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a4030"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = `rgba(${20 + r() * 16 | 0},${14 + r() * 12 | 0},${8 + r() * 6 | 0},0.55)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${80 + r() * 36 | 0},${56 + r() * 26 | 0},${34 + r() * 16 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 256, y + 3 + r() * 26, 2 + r() * 10, 1 + r() * 2);
    }
  }
});
// roof tiles: warm red-brown rows (Spanish terracotta)
const tileTex = () => ctex("tileHD", 256, 256, (g, r) => {
  g.fillStyle = "#9a4a30"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    g.fillStyle = `rgba(${40 + r() * 20 | 0},${18 + r() * 12 | 0},${10 + r() * 8 | 0},0.5)`;
    g.fillRect(0, y, 256, 4);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${170 + r() * 50 | 0},${85 + r() * 35 | 0},${50 + r() * 25 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + 4 + r() * 18, 3 + r() * 9, 2 + r() * 4);
    }
  }
});
// warm plaster: cream base, stains + speckle
const plasterTex = () => ctex("plasterHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${175 + r() * 35 | 0},${130 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${160 + r() * 30 | 0},${130 + r() * 30 | 0},${90 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${150 + r() * 30 | 0},${120 + r() * 25 | 0},${80 + r() * 20 | 0},${0.08 + r() * 0.1})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 22, 4 + r() * 12, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// woven cloth: bright stripes

// book spines: rows of colourful vertical spines with gold bands
const bookTex = () => ctex("bookHD", 512, 512, (g, r) => {
  g.fillStyle = "#3a2c20"; g.fillRect(0, 0, 512, 512);
  const cols = ["#a52a3a", "#2a5a7a", "#2a6a4a", "#c9982a", "#5a3b6a", "#7a5230", "#8a2a2e", "#3a6a8a"];
  for (let row = 0; row < 4; row++) {
    const y0 = row * 128;
    let x = 0;
    while (x < 512) {
      const w = 22 + r() * 26;
      g.fillStyle = cols[(r() * cols.length) | 0];
      g.fillRect(x, y0 + 8, w - 3, 112);
      g.fillStyle = "rgba(232,196,90,0.85)";
      g.fillRect(x, y0 + 18, w - 3, 4);
      g.fillRect(x, y0 + 100, w - 3, 4);
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(x, y0 + 8, 3, 112);
      x += w;
    }
    g.fillStyle = "#2a1c12"; g.fillRect(0, y0 + 120, 512, 8);
  }
});
// gilded carved wood: gold + brown speckle
const goldTex = () => ctex("goldHD", 256, 256, (g, r) => {
  g.fillStyle = "#c9982a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,209,102,${0.2 + r() * 0.4})` : `rgba(120,80,20,${0.2 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4);
  }
  g.strokeStyle = "rgba(90,60,10,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
});
// brown leather: warm hide with sheen speckle
const leatherTex = () => ctex("leatherHD", 256, 256, (g, r) => {
  g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(150,105,60,${0.2 + r() * 0.3})` : `rgba(60,40,20,${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// dark wood floor planks
const floorTex = () => ctex("floorHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a3220"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = "rgba(20,12,6,0.6)"; g.fillRect(0, y, 512, 3);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(${90 + r() * 40 | 0},${62 + r() * 28 | 0},${36 + r() * 16 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 512, y + 3 + r() * 58, 2 + r() * 12, 1 + r() * 2);
    }
  }
});
// painted ceiling: warm cream with gold rosettes + double frame
const ceilTex = () => ctex("ceilHD", 512, 512, (g, r) => {
  g.fillStyle = "#e8d9b0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${180 + r() * 40 | 0},${150 + r() * 30 | 0},${90 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(180,140,40,0.7)"; g.lineWidth = 5;
  g.strokeRect(20, 20, 472, 472);
  g.strokeRect(60, 60, 392, 392);
});
const clothTex = (base: string, stripe: string) => ctex(`cloth_${base}`, 128, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.fillStyle = stripe;
  for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 10, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`;
    g.fillRect(r() * 128, r() * 128, 2, 2);
  }
});
// a drifting leaf sprite (autumn leaf)
const leafSpriteTex = () => ctex("leafSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(242,167,195,0.95)";
  g.beginPath(); g.ellipse(32, 32, 13, 22, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,243,250,0.9)";
  g.beginPath(); g.ellipse(32, 40, 7, 11, 0.4, 0, Math.PI * 2); g.fill();
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Leaf = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type SparkleStream = { m: T.Mesh; baseY: number; ph: number; h: number };
type PetalFill = { m: T.Mesh; baseH: number; baseY: number; shot: number };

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
  private sunDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private sways: Sway[] = [];
  private leaves: Leaf[] = [];
  private streams: SparkleStream[] = [];
  private fills: PetalFill[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private glowMats: T.MeshBasicMaterial[] = [];

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const cobbleM = lam2(rep(cobbleTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const tileM = lam2(rep(tileTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const plasterM = lam2(rep(plasterTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6a4c30", { rough: 1 });
    const whiteWallM = lam2(null, "#f2ede2", { rough: 0.9 });
    const glowGold = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffab5e", toneMapped: false });
    this.glowMats = [glowGold, glowWarm];
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    // the sun: a warm soft disc high up
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9e", transparent: true, depthWrite: false, opacity: 0.9, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(46, 46, 1);
      this.sunDisc.position.set(60, 95, -160);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    // lights — warm sun key, soft sky fill
    this.hemi = new T.HemisphereLight(0xdcecff, 0xb49a78, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff3e0, 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xffe0b0, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffc46a, 4, 30, 1.6);
    this.group.add(this.bounce);

    // JAGGED MULTI-PEAK HILLS (never a plain cone):
    // radial noise varies along the slope so the
    // silhouette breaks, ridge noise steps the
    // slope, the summit splits into a crown of
    // mini-peaks — the Kambira fix, kept.
    const craggyCone = (rad: number, h: number, seed: number) => {
      const geo = new T.ConeGeometry(rad, h, 30, 9);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const t = THREE.MathUtils.clamp(v.y / h + 0.5, 0, 1);
        const radNow = Math.hypot(v.x, v.z);
        if (radNow > 0.01) {
          const n =
            0.13 * Math.sin(3 * th + seed) * (1 - 0.3 * t) +
            0.105 * Math.sin(8 * th + seed * 2.7) * Math.sin(Math.PI * t) +
            0.06 * Math.sin(14 * th + seed * 4.3) * Math.sin(2 * Math.PI * t + 1.3) +
            0.05 * Math.sin(5 * th + seed * 1.9) * Math.sin(3 * Math.PI * t);
          const k = 1 + n;
          const ny = v.y + h * (0.045 * Math.sin(4 * th + seed * 0.8) * Math.sin(Math.PI * t) + 0.028 * Math.sin(9 * th + seed * 3.3) * Math.sin(2 * Math.PI * t));
          pos.setXYZ(i, v.x * k, ny, v.z * k);
        } else if (v.y > 0) {
          const a = uv.getX(i) * Math.PI * 2;
          const push = rad * (0.05 + 0.03 * Math.sin(3 * a + seed));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.02 * Math.sin(5 * a + seed * 2.0) - 0.006), Math.cos(a) * push);
        }
      }
      geo.computeVertexNormals();
      return geo;
    };
    // A mossy boulder
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0.2) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), stoneM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      const moss = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
      moss.scale.set(s, s * 0.4, s); moss.position.set(x, y + 0.35 * s, z);
      parent.add(moss);
      return m;
    };
    // BROADLEAF TREE: textured trunk + three
    // layered foliage blobs, slightly offset —
    // the crown sways in update()
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.24, 1.7, 8), trunkM);
      trunk.position.set(0, 0.85, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.6, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.75, 0, 1.25], [-0.8, 0.45, 0.2, 0.9], [0.85, 0.5, -0.15, 0.95], [0.1, 1.25, 0.1, 0.8]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 12, 10), leafM);
        b.position.set(bx, by, bz); b.scale.y = 0.82; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.04 });
      return g;
    };
    // MARKET STALL: four posts, a striped cloth
    // canopy, a counter with fruit piles
    const stall = (parent: THREE.Object3D, x: number, z: number, base: string, stripe: string, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (const [px, pz] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
        post.position.set(px, 1.15, pz); post.castShadow = true; g.add(post);
      }
      const canopy = new T.Mesh(new T.BoxGeometry(2.9, 0.1, 2.1), lam2(rep(clothTex(base, stripe), 2, 1), "#ffffff", { rough: 0.9 }));
      canopy.position.set(0, 2.42, 0); canopy.rotation.z = 0.06; canopy.castShadow = true; g.add(canopy);
      const counter = new T.Mesh(new T.BoxGeometry(2.4, 0.75, 1.3), woodM);
      counter.position.set(0, 0.38, 0); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
      const fruitCols = ["#ff8c2e", "#ffd23e", "#7ac74f", "#e0483e"];
      for (let i = 0; i < 4; i++) {
        const pile = new T.Group(); pile.position.set(-0.85 + i * 0.57, 0.78, 0); g.add(pile);
        const fm = lam2(null, fruitCols[i], { rough: 0.55 });
        for (let j = 0; j < 5; j++) {
          const fr = new T.Mesh(new T.SphereGeometry(0.11, 8, 7), fm);
          fr.position.set((j % 3 - 1) * 0.17, j > 2 ? 0.17 : 0.05, (j % 2 - 0.5) * 0.2);
          fr.castShadow = true; pile.add(fr);
        }
      }
      return g;
    };
    // CRATE with bottles / gourds
    const crate = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const box = new T.Mesh(new T.BoxGeometry(0.62, 0.4, 0.62), woodM);
      box.position.y = 0.2; box.castShadow = true; g.add(box);
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.SphereGeometry(0.13, 8, 7), lam2(null, i % 2 ? "#7ac74f" : "#ffd23e", { rough: 0.5 }));
        b.position.set(-0.16 + i * 0.16, 0.5, (i % 2) * 0.14 - 0.07); b.castShadow = true; g.add(b);
      }
      return g;
    };
    // JOGLO HOUSE — plaster + brick walls in
    // cream / terracotta / white, a TIERED JOGLO
    // ROOF (stacked pyramid slabs, never flat),
    // carved wooden door, shuttered windows, a
    // columned porch (teras), clay pots by the
    // door.
    const jogloHouse = (parent: THREE.Object3D, x: number, z: number, s = 1, wallCol = "#e8dcc4", shutterCol = "#5a3b2a") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.4, 2.2, 2.8), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      body.position.y = 1.1; body.castShadow = true; body.receiveShadow = true; g.add(body);
      // tiered joglo roof: three stacked slabs shrinking upward + a clay cap
      const roofTiers: [number, number, number][] = [[4.3, 2.35, 3.5], [3.1, 2.95, 2.5], [1.9, 3.45, 1.6]];
      for (const [rw, ry, rd] of roofTiers) {
        const slab = new T.Mesh(new T.BoxGeometry(rw, 0.16, rd), tileM);
        slab.position.set(0, ry, 0); slab.castShadow = true; g.add(slab);
      }
      const cap = new T.Mesh(new T.ConeGeometry(0.55, 0.6, 4), lam2(rep(plasterTex(), 1, 1), "#b5502a", { rough: 0.9 }));
      cap.position.set(0, 3.85, 0); cap.rotation.y = Math.PI / 4; cap.castShadow = true; g.add(cap);
      // porch: two wooden columns + a low step
      for (const px of [-1.2, 1.2]) {
        const col = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 2.3, 8), woodM);
        col.position.set(px, 1.15, 1.75); col.castShadow = true; g.add(col);
      }
      const step = new T.Mesh(new T.BoxGeometry(2.8, 0.12, 0.9), stoneM);
      step.position.set(0, 0.06, 1.75); step.receiveShadow = true; g.add(step);
      // carved wooden door with brass knob
      const door = new T.Mesh(new T.BoxGeometry(0.85, 1.6, 0.08), woodM);
      door.position.set(0, 0.8, 1.42); door.castShadow = true; g.add(door);
      const knob = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), lam2(null, "#e8c45a", { rough: 0.35 }));
      knob.position.set(0.28, 0.85, 1.48); g.add(knob);
      // shuttered windows, warm glass, flower boxes
      for (const wx of [-1.1, 1.1]) {
        const win = new T.Mesh(new T.BoxGeometry(0.65, 0.75, 0.06), glowWarm);
        win.position.set(wx, 1.45, 1.42); g.add(win);
        for (const sx of [-0.4, 0.4]) {
          const shut = new T.Mesh(new T.BoxGeometry(0.22, 0.78, 0.04), lam2(null, shutterCol, { rough: 0.9 }));
          shut.position.set(wx + sx, 1.45, 1.44); g.add(shut);
        }
        const box = new T.Mesh(new T.BoxGeometry(0.75, 0.16, 0.2), woodM);
        box.position.set(wx, 1.0, 1.5); box.castShadow = true; g.add(box);
        for (let i = 0; i < 3; i++) {
          const fl = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), lam2(null, ["#e0483e", "#ffd23e", "#e07b9a"][i % 3], { rough: 0.6 }));
          fl.position.set(wx - 0.24 + i * 0.24, 1.13, 1.52); g.add(fl);
        }
      }
      // clay pots by the door
      for (const [px, ps] of [[-0.95, 0.22], [1.15, 0.18]] as [number, number][]) {
        const pot = new T.Mesh(new T.SphereGeometry(ps, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
        pot.scale.y = 1.15; pot.position.set(px, ps * 1.1, 1.55); pot.castShadow = true; g.add(pot);
      }
      return g;
    };
    // THE PENDOPO — the keraton's open pavilion:
    // a raised stone floor, eight carved columns,
    // a big TIERED JOGLO ROOF, and a GAMELAN set
    // inside (gong rack with two gold gongs +
    // metallophone rows) — no walls at all.
    const pendopo = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const floor = new T.Mesh(new T.BoxGeometry(6.4, 0.35, 5.2), stoneM);
      floor.position.y = 0.17; floor.castShadow = true; floor.receiveShadow = true; g.add(floor);
      for (const [px, pz] of [[-2.8, -2.2], [2.8, -2.2], [-2.8, 2.2], [2.8, 2.2], [-2.8, 0], [2.8, 0], [0, -2.2], [0, 2.2]] as [number, number][]) {
        const col = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 3.0, 8), woodM);
        col.position.set(px, 1.85, pz); col.castShadow = true; g.add(col);
      }
      const roofTiers: [number, number, number][] = [[7.6, 3.5, 6.2], [5.4, 4.25, 4.4], [3.0, 4.95, 2.6]];
      for (const [rw, ry, rd] of roofTiers) {
        const slab = new T.Mesh(new T.BoxGeometry(rw, 0.2, rd), tileM);
        slab.position.set(0, ry, 0); slab.castShadow = true; g.add(slab);
      }
      const cap = new T.Mesh(new T.ConeGeometry(0.7, 0.8, 4), lam2(rep(plasterTex(), 1, 1), "#b5502a", { rough: 0.9 }));
      cap.position.set(0, 5.5, 0); cap.rotation.y = Math.PI / 4; cap.castShadow = true; g.add(cap);
      // gamelan: gong rack (two posts + beam + two gold gongs)
      const rack = new T.Group(); rack.position.set(0, 0.35, -1.2); g.add(rack);
      for (const px of [-1.1, 1.1]) {
        const post = new T.Mesh(new T.BoxGeometry(0.14, 1.7, 0.14), lam2(null, "#a52a3a", { rough: 0.8 }));
        post.position.set(px, 0.85, 0); post.castShadow = true; rack.add(post);
      }
      const beam = new T.Mesh(new T.BoxGeometry(2.5, 0.14, 0.14), lam2(null, "#a52a3a", { rough: 0.8 }));
      beam.position.set(0, 1.72, 0); rack.add(beam);
      for (const gx of [-0.55, 0.55]) {
        const gong = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.09, 16), lam2(null, "#e8c45a", { rough: 0.3 }));
        gong.rotation.x = Math.PI / 2; gong.position.set(gx, 1.05, 0); gong.castShadow = true; rack.add(gong);
        const boss = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), lam2(null, "#ffd166", { rough: 0.3 }));
        boss.position.set(gx, 1.05, 0.07); rack.add(boss);
      }
      // metallophone row: bronze keys over a red trough
      const trough = new T.Mesh(new T.BoxGeometry(1.9, 0.22, 0.5), lam2(null, "#a52a3a", { rough: 0.8 }));
      trough.position.set(0, 0.5, 0.9); trough.castShadow = true; g.add(trough);
      for (let i = 0; i < 7; i++) {
        const key = new T.Mesh(new T.BoxGeometry(0.2, 0.05, 0.42), lam2(null, "#c9982a", { rough: 0.35 }));
        key.position.set(-0.78 + i * 0.26, 0.64, 0.9); g.add(key);
      }
      return g;
    };
    // THE GOLDEN THRONE (singgasana) — the
    // anomaly itself: a stepped stone platform,
    // a RED CARPET runner, a towering GOLD chair
    // with a carved crest, two royal umbrellas
    // (payung kebesaran) and spear stands at the
    // sides, and a mound of FLOWER OFFERINGS at
    // its base that GROWS during shot 6 (the
    // twist) via the fills mechanism. Golden
    // sparkle columns shimmer around it — they
    // pulse in update(), alive, never still.
    const goldM = lam2(null, "#c9982a", { rough: 0.35 });
    const goldBrightM = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const petalMat = new T.MeshBasicMaterial({ color: "#e07b9a", toneMapped: false });
    const petalMatLight = new T.MeshBasicMaterial({ color: "#f7e8f0", toneMapped: false });
    const sparkleMat = new T.MeshBasicMaterial({ color: "#ffdf8a", transparent: true, opacity: 0.32, toneMapped: false });
    const royalThrone = (parent: THREE.Object3D, x: number, z: number, sc = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
      // stepped platform (3 stone steps)
      const stepSizes: [number, number][] = [[3.4, 0.18], [2.7, 0.36], [2.0, 0.54]];
      for (const [sw, sy] of stepSizes) {
        const stp = new T.Mesh(new T.BoxGeometry(sw, 0.18, sw * 0.8), stoneM);
        stp.position.set(0, sy - 0.09, 0.3); stp.castShadow = true; stp.receiveShadow = true; g.add(stp);
      }
      // red carpet runner down the front (+z)
      const carpet = new T.Mesh(new T.BoxGeometry(1.1, 0.04, 2.6), lam2(null, "#a52a3a", { rough: 0.95 }));
      carpet.position.set(0, 0.3, 1.15); carpet.rotation.x = 0.32; carpet.receiveShadow = true; g.add(carpet);
      // the throne chair: seat + towering carved back + crest
      const seat = new T.Mesh(new T.BoxGeometry(1.15, 0.22, 0.95), goldM);
      seat.position.set(0, 0.85, 0); seat.castShadow = true; g.add(seat);
      const cushion = new T.Mesh(new T.BoxGeometry(1.0, 0.12, 0.8), lam2(null, "#a52a3a", { rough: 0.9 }));
      cushion.position.set(0, 0.99, 0); g.add(cushion);
      const back = new T.Mesh(new T.BoxGeometry(1.3, 2.6, 0.18), goldM);
      back.position.set(0, 2.2, -0.42); back.castShadow = true; g.add(back);
      const backPanel = new T.Mesh(new T.BoxGeometry(1.0, 2.2, 0.06), lam2(null, "#a52a3a", { rough: 0.85 }));
      backPanel.position.set(0, 2.2, -0.31); g.add(backPanel);
      const crest = new T.Mesh(new T.ConeGeometry(0.42, 0.7, 6), goldBrightM);
      crest.position.set(0, 3.85, -0.42); g.add(crest);
      const crestBall = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), goldBrightM);
      crestBall.position.set(0, 4.3, -0.42); g.add(crestBall);
      for (const ax of [-0.68, 0.68]) {
        const arm = new T.Mesh(new T.BoxGeometry(0.14, 0.5, 0.8), goldM);
        arm.position.set(ax, 1.15, 0); arm.castShadow = true; g.add(arm);
        const finial = new T.Mesh(new T.SphereGeometry(0.1, 8, 7), goldBrightM);
        finial.position.set(ax, 1.45, 0.32); g.add(finial);
      }
      // royal umbrellas (payung) at both sides: pole + tiered gold canopy
      for (const ux of [-1.6, 1.6]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 3.1, 6), goldM);
        pole.position.set(ux, 1.55, -0.2); pole.castShadow = true; g.add(pole);
        const can1 = new T.Mesh(new T.ConeGeometry(0.62, 0.4, 10), goldBrightM);
        can1.position.set(ux, 3.2, -0.2); g.add(can1);
        const can2 = new T.Mesh(new T.ConeGeometry(0.4, 0.32, 10), goldM);
        can2.position.set(ux, 3.55, -0.2); g.add(can2);
      }
      // spear stands: crossed spears with gold tips
      for (const sx of [-2.3, 2.3]) {
        for (const tilt of [-0.16, 0.16]) {
          const spear = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.6, 6), woodDarkM);
          spear.position.set(sx, 1.3, -0.3); spear.rotation.z = tilt; g.add(spear);
          const tip = new T.Mesh(new T.ConeGeometry(0.07, 0.3, 6), goldBrightM);
          tip.position.set(sx + Math.sin(tilt) * -1.28, 2.62, -0.3); tip.rotation.z = tilt; g.add(tip);
        }
      }
      // the flower-offering mound at the base — grows in shot 6
      const mound = new T.Mesh(new T.SphereGeometry(0.85, 14, 10), petalMat);
      mound.scale.set(1, 0.28, 1); mound.position.set(0, 0.1, 0.95); mound.receiveShadow = true; g.add(mound);
      const moundTop = new T.Mesh(new T.SphereGeometry(0.55, 12, 8), petalMatLight);
      moundTop.scale.set(1, 0.3, 1); moundTop.position.set(0, 0.22, 0.95); g.add(moundTop);
      this.fills.push({ m: mound, baseH: 0.28, baseY: -0.14, shot: 6 });
      this.fills.push({ m: moundTop, baseH: 0.3, baseY: 0.055, shot: 6 });
      // three golden sparkle columns shimmering around the throne
      for (const [sx, sz, sr] of [[-0.55, 0.3, 0.05], [0.55, 0.3, 0.045], [0.0, -0.35, 0.055]] as [number, number, number][]) {
        const stream = new T.Mesh(new T.CylinderGeometry(sr, sr * 1.25, 2.6, 8), sparkleMat);
        stream.position.set(sx, 2.0, sz); g.add(stream);
        this.streams.push({ m: stream, baseY: 2.0, ph: r() * 6.28, h: 2.6 });
      }
      return g;
    };
    // OFFERING TRAY — a bronze tray on a small
    // stand, piled with flower petals + fruit,
    // waiting beside the throne.
    const offeringTray = (parent: THREE.Object3D, x: number, y: number, z: number, sc = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); parent.add(g);
      const standM = lam2(null, "#7a5a20", { rough: 0.5 });
      const leg = new T.Mesh(new T.CylinderGeometry(0.05, 0.09, 0.42, 8), standM);
      leg.position.y = 0.21; leg.castShadow = true; g.add(leg);
      const tray = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 0.09, 14), standM);
      tray.position.y = 0.46; tray.castShadow = true; g.add(tray);
      const pile = new T.Mesh(new T.SphereGeometry(0.3, 12, 9), petalMat);
      pile.scale.y = 0.55; pile.position.y = 0.56; g.add(pile);
      const pile2 = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), petalMatLight);
      pile2.scale.y = 0.6; pile2.position.set(0.1, 0.66, 0.05); g.add(pile2);
      for (let i = 0; i < 3; i++) {
        const fr = new T.Mesh(new T.SphereGeometry(0.09, 8, 7), lam2(null, ["#ffd23e", "#e0483e", "#7ac74f"][i], { rough: 0.55 }));
        fr.position.set(-0.18 + i * 0.18, 0.56, -0.14); fr.castShadow = true; g.add(fr);
      }
      return g;
    };
    // THE BALLOT BOX (set D) — a dusty wooden
    // voting box on legs: a slot on top, one
    // forgotten ballot paper sticking out, a
    // cobweb across the corner. In Jogja it has
    // NEVER chosen a governor.
    const ballotBox = (parent: THREE.Object3D, x: number, z: number, sc = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
      for (const [lx, lz] of [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.3], [0.42, 0.3]] as [number, number][]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.045, 0.05, 0.75, 6), woodDarkM);
        leg.position.set(lx, 0.37, lz); leg.castShadow = true; g.add(leg);
      }
      const box = new T.Mesh(new T.BoxGeometry(1.05, 0.72, 0.78), woodM);
      box.position.y = 1.1; box.castShadow = true; box.receiveShadow = true; g.add(box);
      const lid = new T.Mesh(new T.BoxGeometry(1.15, 0.09, 0.86), woodDarkM);
      lid.position.y = 1.5; lid.castShadow = true; g.add(lid);
      const slot = new T.Mesh(new T.BoxGeometry(0.5, 0.03, 0.09), lam2(null, "#14100c", { rough: 1 }));
      slot.position.y = 1.56; g.add(slot);
      // the one forgotten ballot paper, sticking out of the slot
      const paper = new T.Mesh(new T.BoxGeometry(0.34, 0.3, 0.015), lam2(null, "#e8e2d2", { rough: 1 }));
      paper.position.set(0.05, 1.68, 0); paper.rotation.z = 0.14; g.add(paper);
      // cobweb: thin white strands across the front-left corner
      const webM = lam2(null, "#d8d8d8", { rough: 1 });
      for (const [wy, wr] of [[1.32, 0.5], [1.2, 0.85], [1.42, 0.3]] as [number, number][]) {
        const strand = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.55, 4), webM);
        strand.position.set(-0.45, wy, 0.41); strand.rotation.z = wr; g.add(strand);
      }
      // a fallen dead leaf + dust pile at its feet
      const dust = new T.Mesh(new T.SphereGeometry(0.4, 10, 7), lam2(rep(plasterTex(), 1, 1), "#9a8a70", { rough: 1 }));
      dust.scale.set(1, 0.16, 1); dust.position.set(0.3, 0.03, 0.55); g.add(dust);
      return g;
    };
    // TUGU MONUMENT (set E) — the white tapered
    // obelisk of Yogyakarta with a gold flame tip.
    const tugu = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(1.5, 0.5, 1.5), stoneM);
      base.position.y = 0.25; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const pillar = new T.Mesh(new T.CylinderGeometry(0.16, 0.42, 3.6, 8), whiteWallM);
      pillar.position.y = 2.3; pillar.castShadow = true; g.add(pillar);
      const collar = new T.Mesh(new T.CylinderGeometry(0.3, 0.34, 0.3, 8), stoneM);
      collar.position.y = 0.95; g.add(collar);
      const flame = new T.Mesh(new T.SphereGeometry(0.17, 10, 8), new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false }));
      flame.scale.y = 1.5; flame.position.y = 4.35; g.add(flame);
      return g;
    };

    // GARDEN ROW — posts + wire + hedge blobs
    // with pink + yellow flower clusters, in a row along X
    const gardenRow = (parent: THREE.Object3D, x: number, z: number, n = 6, sc = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 1.6, 6), woodDarkM);
        post.position.set(i * 1.4, 0.8, 0); post.castShadow = true; g.add(post);
        const vine = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
        vine.scale.set(1.15, 0.75, 0.8); vine.position.set(i * 1.4, 1.25, 0); vine.castShadow = true; g.add(vine);
        const vine2 = new T.Mesh(new T.SphereGeometry(0.4, 9, 7), leafM);
        vine2.position.set(i * 1.4 + 0.45, 1.05, 0.15); g.add(vine2);
        const flowers = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, i % 2 ? "#e07b9a" : "#ffd23e", { rough: 0.6 }));
        flowers.position.set(i * 1.4 - 0.2, 0.95, 0.35); g.add(flowers);
      }
      const wire = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, n * 1.4, 5), woodDarkM);
      wire.rotation.z = Math.PI / 2; wire.position.set((n - 1) * 0.7, 1.45, 0); g.add(wire);
      return g;
    };
    // FESTIVAL BUNTING: a sagging rope strung
    // across the street with alternating red /
    // yellow triangular flags — it sways gently.
    const bunting = (parent: THREE.Object3D, x: number, z: number, span = 11, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const rope = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, span, 5), woodDarkM);
      rope.rotation.z = Math.PI / 2; rope.position.y = 4.4; g.add(rope);
      const flagCols = ["#e0483e", "#ffd23e", "#e0483e", "#ffd23e", "#e0483e", "#ffd23e", "#e0483e", "#ffd23e"];
      for (let i = 0; i < 8; i++) {
        const fx = -span / 2 + 1 + i * (span - 2) / 7;
        const flag = new T.Mesh(new T.ConeGeometry(0.16, 0.34, 3), lam2(null, flagCols[i], { rough: 0.9 }));
        flag.position.set(fx, 4.22, 0); flag.rotation.x = Math.PI; flag.rotation.z = 0; flag.castShadow = true;
        g.add(flag);
        this.sways.push({ g: flag, ph: r() * 6.28, amp: 0.06 });
      }
      return g;
    };
    // LANTERN POST with a warm lamp
    const lantern = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
      pole.position.y = 1.15; pole.castShadow = true; g.add(pole);
      const lamp = new T.Mesh(new T.BoxGeometry(0.3, 0.36, 0.3), new T.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.35 }));
      lamp.position.y = 2.42; g.add(lamp);
      const cap = new T.Mesh(new T.ConeGeometry(0.3, 0.26, 4), woodDarkM);
      cap.position.y = 2.72; cap.rotation.y = Math.PI / 4; g.add(cap);
      return g;
    };
    // STICK FENCE run
    const fence = (parent: THREE.Object3D, x: number, z: number, n = 6, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.0 + (i % 3) * 0.12, 5), woodDarkM);
        post.position.set(i * 0.85, 0.5, 0); post.rotation.z = (i % 2 ? 0.04 : -0.04); post.castShadow = true; g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, n * 0.85, 5), woodDarkM);
      rail.rotation.z = Math.PI / 2; rail.position.set((n - 1) * 0.425, 0.72, 0); g.add(rail);
      return g;
    };
    // drifting offering leaves through a set
    const leafTexS = leafSpriteTex();
    const leafCols = ["#ffd166", "#fff3b0", "#e8c45a", "#ffffff", "#f7c948"];
    const leaf = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number, col: string) => {
      const mat = new T.SpriteMaterial({ map: leafTexS, color: col, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.leaves.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };


    // ---- library builders (Joanina) ----
    const bookM = lam2(rep(bookTex(), 2, 2), "#ffffff", { rough: 0.85 });
    const goldCarveM = lam2(rep(goldTex(), 1, 1), "#ffffff", { rough: 0.6 });
    const goldGlowM = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const leatherM = lam2(rep(leatherTex(), 1, 1), "#ffffff", { rough: 0.75 });
    const floorM = lam2(rep(floorTex(), 4, 4), "#ffffff", { rough: 0.9 });
    const ceilM = lam2(rep(ceilTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const darkWoodM = lam2(rep(woodTex(), 1, 1), "#4a3220", { rough: 0.9 });
    const glowCandle = new T.MeshBasicMaterial({ color: "#ffe9b0", toneMapped: false });
    const glowMoon = new T.MeshBasicMaterial({ color: "#cfe0f2", toneMapped: false });
    // BOOKSHELF WALL: two-tier gilded shelf packed with books, gold cornice + finials
    const bookshelf = (parent: THREE.Object3D, x: number, z: number, w = 8, h = 6.4, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const carcass = new T.Mesh(new T.BoxGeometry(w, h, 0.7), goldCarveM);
      carcass.position.y = h / 2; carcass.castShadow = true; carcass.receiveShadow = true; g.add(carcass);
      const rowH = (h - 1.4) / 4;
      for (let row = 0; row < 4; row++) {
        const y = 0.7 + row * rowH;
        const books = new T.Mesh(new T.BoxGeometry(w - 0.5, rowH - 0.25, 0.18), bookM);
        books.position.set(0, y + (rowH - 0.25) / 2, 0.42); books.castShadow = true; g.add(books);
        const shelf = new T.Mesh(new T.BoxGeometry(w - 0.3, 0.12, 0.8), darkWoodM);
        shelf.position.set(0, y - 0.06, 0.35); shelf.castShadow = true; g.add(shelf);
      }
      const cornice = new T.Mesh(new T.BoxGeometry(w + 0.3, 0.22, 0.9), goldCarveM);
      cornice.position.set(0, h - 0.1, 0.1); cornice.castShadow = true; g.add(cornice);
      const crestBall = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), goldGlowM);
      crestBall.position.set(0, h + 0.25, 0.1); g.add(crestBall);
      for (const sx of [-w / 2 + 0.2, w / 2 - 0.2]) {
        const fin = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), goldGlowM);
        fin.position.set(sx, h + 0.05, 0.1); g.add(fin);
      }
      return g;
    };
    // READING TABLE: long wood table + open books + candles; leather=true drapes
    // the brown leather sheet over the whole table — the twist prop.
    const readingTable = (parent: THREE.Object3D, x: number, z: number, len = 4.5, leather = false, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const top = new T.Mesh(new T.BoxGeometry(len, 0.14, 1.5), darkWoodM);
      top.position.y = 0.82; top.castShadow = true; top.receiveShadow = true; g.add(top);
      for (const [lx, lz] of [[-len / 2 + 0.25, -0.6], [len / 2 - 0.25, -0.6], [-len / 2 + 0.25, 0.6], [len / 2 - 0.25, 0.6]] as [number, number][]) {
        const leg = new T.Mesh(new T.BoxGeometry(0.14, 0.82, 0.14), darkWoodM);
        leg.position.set(lx, 0.41, lz); leg.castShadow = true; g.add(leg);
      }
      for (let i = 0; i < 3; i++) {
        const bk = new T.Mesh(new T.BoxGeometry(0.55, 0.1, 0.4), bookM);
        bk.position.set(-len / 2 + 0.9 + i * 1.5, 0.95, (i % 2 ? 0.3 : -0.3)); bk.rotation.y = (i - 1) * 0.2; bk.castShadow = true; g.add(bk);
      }
      for (const cx2 of [-len / 2 + 0.5, len / 2 - 0.5]) {
        const stick = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.3, 6), goldCarveM);
        stick.position.set(cx2, 1.04, 0); g.add(stick);
        const flame = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), glowCandle);
        flame.scale.y = 1.6; flame.position.set(cx2, 1.24, 0); g.add(flame);
      }
      if (leather) {
        const sheet = new T.Mesh(new T.BoxGeometry(len + 0.3, 0.1, 1.8), leatherM);
        sheet.position.y = 0.94; sheet.castShadow = true; sheet.receiveShadow = true; g.add(sheet);
        const fold = new T.Mesh(new T.BoxGeometry(len + 0.3, 0.22, 0.12), leatherM);
        fold.position.set(0, 0.82, 0.92); g.add(fold);
      }
      return g;
    };
    // BOOK PILE: a small stack of books on the floor
    const bookPile = (parent: THREE.Object3D, x: number, z: number, n = 4) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < n; i++) {
        const bk = new T.Mesh(new T.BoxGeometry(0.7 - (i % 2) * 0.08, 0.12, 0.5), bookM);
        bk.position.set((i % 2 ? 0.05 : -0.04), 0.06 + i * 0.12, 0); bk.rotation.y = (i % 2 ? 0.12 : -0.1); bk.castShadow = true; g.add(bk);
      }
      return g;
    };
    // HALL SHELL: painted ceiling + gold beams + back/side walls, so interior
    // cameras (z <= 10) never see past the ceiling edge into sky.
    const hallShell = (parent: THREE.Object3D) => {
      const g = new T.Group(); parent.add(g);
      const ceil = new T.Mesh(new T.BoxGeometry(21, 0.3, 30), ceilM);
      ceil.position.set(0, 7.15, -2); ceil.receiveShadow = true; g.add(ceil);
      for (const bx of [-6, 0, 6]) {
        const beam = new T.Mesh(new T.BoxGeometry(0.3, 0.35, 30), goldCarveM);
        beam.position.set(bx, 6.9, -2); beam.castShadow = true; g.add(beam);
      }
      const back = new T.Mesh(new T.BoxGeometry(21, 7.3, 0.3), lam2(rep(plasterTex(), 2, 1), "#d8c49a", { rough: 0.95 }));
      back.position.set(0, 3.65, -16.2); back.receiveShadow = true; g.add(back);
      for (const sx of [-10.4, 10.4]) {
        const wall = new T.Mesh(new T.BoxGeometry(0.3, 7.3, 30), lam2(rep(plasterTex(), 2, 1), "#d8c49a", { rough: 0.95 }));
        wall.position.set(sx, 3.65, -2); wall.receiveShadow = true; g.add(wall);
      }
      return g;
    };
    // CHANDELIER: gold ring + six candle flames + a gold drop
    const chandelier = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const chain = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 7 - y, 6), goldCarveM);
      chain.position.y = (7 - y) / 2; g.add(chain);
      const ring = new T.Mesh(new T.TorusGeometry(0.7, 0.07, 8, 20), goldCarveM);
      ring.rotation.x = Math.PI / 2; ring.castShadow = true; g.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const cx2 = Math.cos(a) * 0.7, cz2 = Math.sin(a) * 0.7;
        const stick = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.28, 6), goldCarveM);
        stick.position.set(cx2, 0.16, cz2); g.add(stick);
        const flame = new T.Mesh(new T.SphereGeometry(0.055, 8, 6), glowCandle);
        flame.scale.y = 1.7; flame.position.set(cx2, 0.36, cz2); g.add(flame);
      }
      const drop = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), goldGlowM);
      drop.position.y = -0.35; g.add(drop);
      return g;
    };
    // PORTRAIT: gold frame + dark canvas + the king's pale face and robe
    const portrait = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const frame = new T.Mesh(new T.BoxGeometry(1.5, 2.0, 0.1), goldCarveM);
      frame.castShadow = true; g.add(frame);
      const canvas = new T.Mesh(new T.BoxGeometry(1.25, 1.75, 0.06), lam2(null, "#5a2a28", { rough: 0.9 }));
      canvas.position.z = 0.04; g.add(canvas);
      const face = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), lam2(null, "#eec39a", { rough: 0.9 }));
      face.scale.y = 1.25; face.position.set(0, 0.45, 0.09); g.add(face);
      const robe = new T.Mesh(new T.CylinderGeometry(0.32, 0.55, 0.9, 10), lam2(null, "#2a2a3a", { rough: 0.9 }));
      robe.position.set(0, -0.45, 0.09); g.add(robe);
      return g;
    };
    // TALL WINDOW: arched gold frame + pale glowing glass (moonlight at night)
    const tallWindow = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const win = new T.Mesh(new T.BoxGeometry(1.6, 4.2, 0.12), goldCarveM);
      win.position.y = 3.2; win.castShadow = true; g.add(win);
      const glass = new T.Mesh(new T.BoxGeometry(1.3, 3.9, 0.06), glowMoon);
      glass.position.set(0, 3.2, 0.05); g.add(glass);
      for (const gy of [2.2, 3.2, 4.2]) {
        const bar = new T.Mesh(new T.BoxGeometry(1.3, 0.07, 0.08), goldCarveM);
        bar.position.set(0, gy, 0.08); g.add(bar);
      }
      const barV = new T.Mesh(new T.BoxGeometry(0.07, 3.9, 0.08), goldCarveM);
      barV.position.set(0, 3.2, 0.08); g.add(barV);
      return g;
    };
    // COIMBRA TOWER: stone university tower + clock + belfry + spire (set E)
    const coimbraTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const stone = lam2(rep(stoneTex(), 2, 2), "#e8dcc4", { rough: 0.95 });
      const shaft = new T.Mesh(new T.BoxGeometry(2.2, 9, 2.2), stone);
      shaft.position.y = 4.5; shaft.castShadow = true; shaft.receiveShadow = true; g.add(shaft);
      const clock = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.1, 16), lam2(null, "#f7f5ef", { rough: 0.8 }));
      clock.rotation.x = Math.PI / 2; clock.position.set(0, 7.6, 1.12); g.add(clock);
      const hand = new T.Mesh(new T.BoxGeometry(0.06, 0.55, 0.04), lam2(null, "#20242c", { rough: 0.8 }));
      hand.position.set(0.1, 7.75, 1.18); hand.rotation.z = -0.6; g.add(hand);
      const belfry = new T.Mesh(new T.BoxGeometry(2.6, 1.6, 2.6), stone);
      belfry.position.y = 9.8; belfry.castShadow = true; g.add(belfry);
      for (const ax of [-0.8, 0.8]) {
        const arch = new T.Mesh(new T.BoxGeometry(0.5, 1.0, 0.1), lam2(null, "#2a2018", { rough: 1 }));
        arch.position.set(ax, 9.8, 1.32); g.add(arch);
      }
      const spire = new T.Mesh(new T.ConeGeometry(1.5, 2.2, 4), lam2(rep(tileTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      spire.position.y = 11.7; spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      return g;
    };
    // ROOF HOUSE: plaster house + pyramid tile roof (set E)
    const roofHouse = (parent: THREE.Object3D, x: number, z: number, s = 1, wallCol = "#e8dcc4") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.2, 2.0, 2.6), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      body.position.y = 1.0; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.6, 1.4, 4), tileM);
      roof.position.y = 2.7; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const win = new T.Mesh(new T.BoxGeometry(0.6, 0.7, 0.06), glowWarm);
      win.position.set(-0.8, 1.3, 1.32); g.add(win);
      const win2 = win.clone(); win2.position.x = 0.8; g.add(win2);
      const door = new T.Mesh(new T.BoxGeometry(0.8, 1.4, 0.08), woodM);
      door.position.set(0, 0.7, 1.32); g.add(door);
      return g;
    };
    // ---- the five sets ----
    const baseSet = (cx: number, groundM: THREE.Material, depth = 120, zc = -10) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, depth), groundM);
      slab.position.set(0, -0.25, zc); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), grassM);
      apron.position.set(0, -0.28, 30); apron.receiveShadow = true; g.add(apron);
      return g;
    };
    const forestM = lam2(rep(leafTex(), 5, 5), "#ffffff", { rough: 1 });
    const hillRing = (g: THREE.Object3D, seedBase: number) => {
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10 + seedBase), forestM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-34, -95, 13, 6.5); hill(36, -100, 14, 7);
      const mc = new T.Mesh(craggyCone(18, 8, r() * 10 + seedBase), grassM);
      mc.position.set(0, 8 / 2 - 0.4, -100); mc.castShadow = true; mc.receiveShadow = true; g.add(mc);
    };

    // SET A — the main reading hall: gilded shelves, long tables, chandelier
    {
      const g = baseSet(SET_CXS[0], floorM);
      hallShell(g);
      bookshelf(g, 0, -13.5, 16, 6.4);
      bookshelf(g, -8.6, -6, 9, 6.4, Math.PI / 2);
      bookshelf(g, 8.6, -6, 9, 6.4, -Math.PI / 2);
      readingTable(g, -4.8, -7, 4.5);
      readingTable(g, 4.8, -7, 4.5);
      readingTable(g, 0, -10.5, 5.5);
      chandelier(g, 0, 5.0, -5);
      chandelier(g, 0, 5.0, -11);
      portrait(g, -10.15, 3.6, -8, 1.2, Math.PI / 2);
      tallWindow(g, -10.2, -6, Math.PI / 2);
      tallWindow(g, 10.2, -6, -Math.PI / 2);
      bookPile(g, -6.5, -2.5, 5); bookPile(g, 6.5, -2.0, 4);
      bookPile(g, -3.0, -12.0, 4); bookPile(g, 3.2, -12.2, 5);
    }
    // SET B — the second hall: leather-covered tables, tall windows (NIGHT hunt here)
    {
      const g = baseSet(SET_CXS[3], floorM);
      hallShell(g);
      bookshelf(g, 0, -13.5, 16, 6.4);
      bookshelf(g, -8.6, -6, 9, 6.4, Math.PI / 2);
      bookshelf(g, 8.6, -6, 9, 6.4, -Math.PI / 2);
      readingTable(g, -4.8, -7, 4.5, true);
      readingTable(g, 4.8, -7, 4.5, true);
      readingTable(g, 0, -10.5, 5.5, true);
      chandelier(g, 0, 5.0, -5);
      portrait(g, 10.15, 3.6, -8, 1.1, -Math.PI / 2);
      tallWindow(g, -10.2, -3, Math.PI / 2);
      tallWindow(g, 10.2, -3, -Math.PI / 2);
      tallWindow(g, -10.2, -9, Math.PI / 2);
      tallWindow(g, 10.2, -9, -Math.PI / 2);
      bookPile(g, -6.5, -2.5, 5); bookPile(g, 6.5, -2.0, 4);
    }
    // SET C — the shelf close-up: one giant bookshelf wall + leather table
    {
      const g = baseSet(SET_CXS[5], floorM);
      hallShell(g);
      bookshelf(g, 0, -6.5, 14, 7.2);
      bookshelf(g, -8.6, -4, 7, 6.4, Math.PI / 2);
      bookshelf(g, 8.6, -4, 7, 6.4, -Math.PI / 2);
      readingTable(g, 0, -4.2, 4.0, true);
      chandelier(g, 0, 5.2, -3);
      tallWindow(g, -10.2, -4, Math.PI / 2);
      tallWindow(g, 10.2, -4, -Math.PI / 2);
      bookPile(g, -5.5, -2.0, 4); bookPile(g, 5.5, -2.2, 5);
    }
    // SET D — the leather-table close-up
    {
      const g = baseSet(SET_CXS[4], floorM);
      hallShell(g);
      bookshelf(g, 0, -10.5, 14, 6.4);
      bookshelf(g, -8.6, -5, 8, 6.4, Math.PI / 2);
      bookshelf(g, 8.6, -5, 8, 6.4, -Math.PI / 2);
      readingTable(g, 0, -5, 3.5, true);
      chandelier(g, 0, 5.2, -5);
      portrait(g, -10.15, 3.4, -7, 1.0, Math.PI / 2);
      bookPile(g, -4.5, -3.0, 4); bookPile(g, 4.5, -3.2, 4);
      tallWindow(g, -10.2, -5, Math.PI / 2);
      tallWindow(g, 10.2, -5, -Math.PI / 2);
    }
    // SET E — the Coimbra hill: university tower, rooftops, Mondego valley
    {
      const g = baseSet(90, grassM, 44, 3);
      coimbraTower(g, 0, -14, 1.2);
      roofHouse(g, -4.5, -8.5, 0.9, "#e8dcc4");
      roofHouse(g, 4.5, -8.5, 0.85, "#f7e8c9");
      roofHouse(g, -4.0, -13.5, 0.8, "#e8b48a");
      roofHouse(g, 4.0, -13.5, 0.8, "#e8dcc4");
      roofHouse(g, -8.5, -5.0, 0.75, "#dcebf7");
      roofHouse(g, 8.5, -5.5, 0.75, "#f2ede2");
      tree(g, -11, -4, 1.15); tree(g, 11.5, -5, 1.05); tree(g, -5, 6.5, 0.95); tree(g, 6, 7, 1.0);
      rock(g, -9.6, 1.5, 1.0); rock(g, 9.8, 2, 1.2);
      const peak = (x: number, z: number, rad: number, h: number, m: THREE.Material) => {
        const mm = new T.Mesh(craggyCone(rad, h, r() * 10), m);
        mm.position.set(x, h / 2 - 0.5, z); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
      };
      const stoneMixM = lam2(rep(stoneTex(), 3, 3), "#a89880", { rough: 1 });
      peak(-44, -68, 20, 12, grassM); peak(16, -72, 24, 14, grassM); peak(-52, -70, 19, 11, stoneMixM);
      peak(-20, -60, 13, 8, grassM); peak(30, -58, 12, 8, grassM);
    }
    // drifting gold dust motes through every set
    for (const cx of SET_CXS) for (let i = 0; i < 5; i++) leaf(this.group, 0, cx + rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.07, 0.16), leafCols[i % leafCols.length]);

    // ---- clouds: high layered day sky + low haze ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: op });
    for (let i = 0; i < 14; i++) {
      const sp = new T.Sprite(puffM(0.5));
      const bx = rr2(-60, 150), by = rr2(14, 26), bz = rr2(-70, -15), w = rr2(20, 42);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.45, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.5, 1.1), w });
    }
    for (let i = 0; i < 8; i++) {
      const sp = new T.Sprite(puffM(0.55));
      const bx = rr2(-40, 110), by = rr2(1.5, 4.5), bz = rr2(-55, -28), w = rr2(22, 34);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.4, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.25, 0.6), w });
    }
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
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set("#ffdf9e");
    discMat.opacity = 0.85;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(60, 95, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 4 * flick;
    this.bounce.color.set("#ffc46a");

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // drifting offering leaves: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.leaves) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // the offering streams shimmer + pulse as they fall;
    // the close-up mound GROWS during shot 6
    for (const st of this.streams) {
      const pulse = 1 + 0.05 * Math.sin(tt * 9 + st.ph);
      st.m.scale.set(pulse, 1 + 0.03 * Math.sin(tt * 7 + st.ph), pulse);
    }
    for (const wf of this.fills) {
      const fillU = wf.shot === 6 ? clamp01((tt * FPS - SHOTS[5].a) / Math.max(1, SHOTS[5].b - SHOTS[5].a)) : 1;
      const h = wf.baseH * (0.25 + 0.75 * fillU);
      wf.m.scale.y = h / wf.baseH;
      wf.m.position.y = wf.baseY + h / 2;
    }
    // the warm glow breathes gently
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.08 + 0.05 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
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
      // CHARACTER SCALE FIX (Bayi Bali v3, 5 Des):
      // Place.scale NEVER scaled the mesh — it only
      // picked a canvas tier. The mesh itself must
      // carry the scale (feet stay at p.y: the BODY
      // geometry origin is at the figure's feet).
      // This is what makes the KID (scale 0.62)
      // render child-high instead of adult-high.
      a.mesh.scale.setScalar(sc2);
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
