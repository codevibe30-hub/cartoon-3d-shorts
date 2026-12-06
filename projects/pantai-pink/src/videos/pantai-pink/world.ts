// Pantai Pink (Pulau Komodo, NTT), as one
// three.js scene for the PANTAI PINK short —
// the SAMPLE style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT pink-sand beach
// under a blue graded sky. THE ANOMALY is the
// PINK SAND itself — a whole beach crescent of
// blush-pink grains with red coral fragments,
// turquoise sea washing over it, dry craggy
// Komodo hills behind, a wooden phinisi boat
// offshore.
// Five sets along X: A the pink beach shoreline
// with the sea + waves (0), B the sand close-up
// — a big pink sand mound with red fragments
// (30), C the snorkel shallows with coral reef
// (-30), D the hill viewpoint over three bays
// (60), E the whole bay overview — beach
// crescent, boat, dry hills (90).
// Every camera looks roughly -Z. Ground y = 0
// runs FAR past every camera, and every wide
// foreground is dressed (palms, umbrellas,
// towels, crates, rocks, coral, boats).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, SHORE_A, MOUND_B, REEF_C, VIEW_D, BAY_E, SHORE_X0, SHORE_X1, SHORE_Z } from "./story";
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

// pink sand: blush-pink base + white grains + red foraminifera speckles
const pinkSandTex = () => ctex("pinkSandHD", 512, 512, (g, r) => {
  g.fillStyle = "#e8a7ae"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3200; i++) {
    const v = r();
    if (v < 0.14) g.fillStyle = `rgba(${200 + r() * 40 | 0},${40 + r() * 30 | 0},${60 + r() * 30 | 0},${0.5 + r() * 0.4})`;
    else if (v < 0.55) g.fillStyle = `rgba(${240 + r() * 15 | 0},${190 + r() * 30 | 0},${190 + r() * 25 | 0},${0.3 + r() * 0.35})`;
    else g.fillStyle = `rgba(${255},${235 + r() * 20 | 0},${230 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 3);
  }
});
// wet pink sand: deeper, darker pink where the waves wash
const wetSandTex = () => ctex("wetSandHD", 256, 256, (g, r) => {
  g.fillStyle = "#c97a8e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = r();
    if (v < 0.2) g.fillStyle = `rgba(${170 + r() * 30 | 0},${30 + r() * 25 | 0},${50 + r() * 25 | 0},${0.5 + r() * 0.3})`;
    else g.fillStyle = `rgba(${220 + r() * 25 | 0},${150 + r() * 25 | 0},${155 + r() * 20 | 0},${0.3 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3);
  }
});
// turquoise sea: layered blues + white wave streaks
const seaTex = () => ctex("seaHD", 512, 512, (g, r) => {
  g.fillStyle = "#1a9ab0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(${125 + r() * 80 | 0},${220 + r() * 30 | 0},${230 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.lineWidth = 2 + r() * 5;
    const y = r() * 512;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 8);
    g.stroke();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 1 + r() * 3);
  }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${10 + r() * 30 | 0},${70 + r() * 40 | 0},${120 + r() * 40 | 0},${0.1 + r() * 0.15})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 10, 1 + r() * 4);
  }
});
// coral: pink-red branching bits on a pale base
const coralTex = () => ctex("coralHD", 256, 256, (g, r) => {
  g.fillStyle = "#e88a8a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.4 ? `rgba(${200 + r() * 40 | 0},${50 + r() * 30 | 0},${60 + r() * 30 | 0},${0.3 + r() * 0.35})` : `rgba(${240 + r() * 15 | 0},${150 + r() * 30 | 0},${140 + r() * 25 | 0},${0.25 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dry Komodo savanna: golden straw grass
const dryGrassTex = () => ctex("dryGrassHD", 512, 512, (g, r) => {
  g.fillStyle = "#b89a4e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${170 + r() * 40 | 0},${80 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${140 + r() * 30 | 0},${110 + r() * 30 | 0},${50 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// palm thatch: layered straw
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#c8a55e"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 14) {
    g.fillStyle = `rgba(${90 + r() * 30 | 0},${70 + r() * 25 | 0},${30 + r() * 15 | 0},0.5)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${210 + r() * 40 | 0},${175 + r() * 35 | 0},${100 + r() * 30 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + 3 + r() * 10, 2 + r() * 8, 1 + r() * 2);
    }
  }
});
// woven cloth: bright stripes
const clothTex = (base: string, stripe: string) => ctex(`cloth_${base}`, 128, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.fillStyle = stripe;
  for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 10, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`;
    g.fillRect(r() * 128, r() * 128, 2, 2);
  }
});
// a drifting foam sparkle (sea foam / salt spray)
const foamTex = () => ctex("foamSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath(); g.arc(32, 32, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(190,235,245,0.9)";
  g.beginPath(); g.arc(32, 36, 9, 0, Math.PI * 2); g.fill();
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Foam = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type Wave = { m: T.Mesh; baseZ: number; amp: number; ph: number; speed: number };
type Fish = { m: T.Group; bx: number; by: number; bz: number; ph: number; amp: number; speed: number };
type Komodo = { g: T.Group; bx: number; bz: number; ph: number; amp: number };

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
  private foams: Foam[] = [];
  private waves: Wave[] = [];
  private fishes: Fish[] = [];
  private komodos: Komodo[] = [];
  private seaMaps: THREE.Texture[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private glowMats: T.MeshBasicMaterial[] = [];

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const cobbleM = lam2(rep(cobbleTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const pinkSandM = lam2(rep(pinkSandTex(), 6, 6), "#ffffff", { rough: 1 });
    const wetSandM = lam2(rep(wetSandTex(), 4, 4), "#ffffff", { rough: 1 });
    const dryGrassM = lam2(rep(dryGrassTex(), 4, 4), "#ffffff", { rough: 1 });
    const coralM = lam2(rep(coralTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const thatchM = lam2(rep(thatchTex(), 2, 1), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const tileM = lam2(rep(tileTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const plasterM = lam2(rep(plasterTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6a4c30", { rough: 1 });
    const whiteWallM = lam2(null, "#f2ede2", { rough: 0.9 });
    // SEA: a turquoise plane with scrolling streaks.
    // Opacity reads ±4-5x stronger through the
    // composer (Kopi lesson) — 0.18 nominal here.
    const seaMat = (rx = 8, ry = 8) => {
      const tex = rep(seaTex(), rx, ry);
      this.seaMaps.push(tex);
      const m = lam2(tex, "#ffffff", { rough: 0.6 });
      m.transparent = true; m.opacity = 0.18;
      return m;
    };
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
    // SPANISH HOUSE — plaster walls in warm    // BEACH HUT — wooden posts, woven walls, a
    // PITCHED thatch roof (never flat), a small
    // window + door, shells + a clay pot by the door.
    const beachHut = (parent: THREE.Object3D, x: number, z: number, s = 1, wallCol = "#e8dcc4") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.0, 2.0, 2.4), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      body.position.y = 1.0; body.castShadow = true; body.receiveShadow = true; g.add(body);
      for (const sz of [-1, 1]) {
        const slab = new T.Mesh(new T.BoxGeometry(3.4, 0.12, 1.6), thatchM);
        slab.position.set(0, 2.5, sz * 0.66); slab.rotation.x = sz * 0.5; slab.castShadow = true; g.add(slab);
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 3.4, 6), woodM);
      ridge.rotation.z = Math.PI / 2; ridge.position.set(0, 2.95, 0); g.add(ridge);
      const door = new T.Mesh(new T.BoxGeometry(0.8, 1.5, 0.08), woodM);
      door.position.set(0, 0.75, 1.22); door.castShadow = true; g.add(door);
      const win = new T.Mesh(new T.BoxGeometry(0.65, 0.65, 0.06), glowWarm);
      win.position.set(-0.95, 1.3, 1.22); g.add(win);
      for (const px of [-0.85, 0.85]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.0, 6), woodDarkM);
        post.position.set(px, 1.0, 1.35); post.castShadow = true; g.add(post);
      }
      const shell = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#e07b9a", { rough: 0.6 }));
      shell.scale.y = 0.6; shell.position.set(1.15, 0.12, 1.5); g.add(shell);
      return g;
    };
    // PALM TREE: curved textured trunk + six
    // layered fronds — the crown sways in update()
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12, 0.22, 3.4, 8), trunkM);
      trunk.position.set(0, 1.7, 0); trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0.28, 3.4, 0); g.add(crown);
      for (let i = 0; i < 6; i++) {
        const frond = new T.Mesh(new T.BoxGeometry(2.2, 0.05, 0.55), leafM);
        const a = (i / 6) * Math.PI * 2;
        frond.position.set(Math.cos(a) * 1.0, -0.15 - (i % 2) * 0.12, Math.sin(a) * 1.0);
        frond.rotation.y = -a; frond.rotation.z = 0.35; frond.castShadow = true; crown.add(frond);
      }
      const nuts = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#7a4a20", { rough: 0.8 }));
      nuts.position.set(0, -0.25, 0); crown.add(nuts);
      const nuts2 = nuts.clone(); nuts2.position.set(0.2, -0.2, 0.15); crown.add(nuts2);
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.05 });
      return g;
    };
    // BEACH UMBRELLA: pole + striped cone canopy
    const umbrella = (parent: THREE.Object3D, x: number, z: number, base = "#e07b9a", stripe = "#f2ede2") => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.2, 6), woodDarkM);
      pole.position.y = 1.1; pole.castShadow = true; g.add(pole);
      const canopy = new T.Mesh(new T.ConeGeometry(1.5, 0.7, 10), lam2(rep(clothTex(base, stripe), 2, 1), "#ffffff", { rough: 0.9 }));
      canopy.position.y = 2.35; canopy.castShadow = true; g.add(canopy);
      return g;
    };
    // BEACH TOWEL: a striped cloth lying on the sand
    const towel = (parent: THREE.Object3D, x: number, z: number, base = "#3a9ad9", stripe = "#f2ede2", rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const cloth = new T.Mesh(new T.BoxGeometry(1.6, 0.05, 0.9), lam2(rep(clothTex(base, stripe), 1, 1), "#ffffff", { rough: 0.95 }));
      cloth.position.y = 0.04; cloth.receiveShadow = true; g.add(cloth);
      return g;
    };
    // THE CHURCH — stone nave, a bell tower with    // WOODEN BOAT (phinisi-style): a long hull
    // with a raised bow, a mast + cream sail, a
    // small cabin — it bobs gently in update()
    // via the waves list (registered as a Wave
    // with amp 0 — the bob comes from the sea).
    const boat = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rotY; parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(4.2, 0.7, 1.1), woodM);
      hull.position.y = 0.35; hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
      const bow = new T.Mesh(new T.ConeGeometry(0.55, 1.2, 4), woodM);
      bow.rotation.z = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(2.6, 0.5, 0); bow.castShadow = true; g.add(bow);
      const stern = new T.Mesh(new T.BoxGeometry(0.5, 0.9, 1.0), woodM);
      stern.position.set(-2.2, 0.6, 0); stern.castShadow = true; g.add(stern);
      const mast = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 3.2, 6), woodDarkM);
      mast.position.set(0.3, 2.0, 0); mast.castShadow = true; g.add(mast);
      const sail = new T.Mesh(new T.ConeGeometry(1.0, 2.2, 3), lam2(null, "#f7f0dc", { rough: 0.9 }));
      sail.scale.set(1, 1, 0.12); sail.position.set(0.3, 2.2, 0); sail.castShadow = true; g.add(sail);
      const cabin = new T.Mesh(new T.BoxGeometry(1.2, 0.6, 0.9), lam2(rep(plasterTex(), 1, 1), "#e8dcc4", { rough: 0.95 }));
      cabin.position.set(-0.9, 0.95, 0); cabin.castShadow = true; g.add(cabin);
      return g;
    };
    // KOMODO SILHOUETTE — a dark lizard ambling
    // far on the ridge: long body + tail, four
    // legs, low head. NEVER close to camera —
    // a distant living detail only.
    const komodo = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const dark = lam2(null, "#4a4038", { rough: 1 });
      const body = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), dark);
      body.scale.set(2.0, 0.55, 0.7); body.position.set(0, 0.42, 0); body.castShadow = true; g.add(body);
      const tail = new T.Mesh(new T.ConeGeometry(0.22, 1.8, 6), dark);
      tail.rotation.z = Math.PI / 2; tail.position.set(-1.7, 0.32, 0); g.add(tail);
      const head = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), dark);
      head.scale.set(1.5, 0.6, 0.7); head.position.set(1.25, 0.45, 0); g.add(head);
      const snout = new T.Mesh(new T.BoxGeometry(0.4, 0.16, 0.3), dark);
      snout.position.set(1.75, 0.4, 0); g.add(snout);
      for (const [lx, lz] of [[0.7, 0.35], [0.7, -0.35], [-0.7, 0.35], [-0.7, -0.35]] as [number, number][]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.4, 5), dark);
        leg.position.set(lx, 0.2, lz); g.add(leg);
      }
      this.komodos.push({ g, bx: x, bz: z, ph: r() * 6.28, amp: 1.2 });
      return g;
    };
    // MATTRESS + BABY — the ritual's heart: a    // SAND MOUND — the study subject: a big
    // flattened dome of PINK sand with red
    // foraminifera fragments scattered on top,
    // a wooden scoop + a bucket beside it. The
    // grains are visible up close — never a flat
    // pink blob.
    const sandMound = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const mound = new T.Mesh(new T.SphereGeometry(1.6, 20, 14), lam2(rep(pinkSandTex(), 3, 3), "#ffffff", { rough: 1 }));
      mound.scale.set(1.4, 0.42, 1.1); mound.position.y = 0.05; mound.castShadow = true; mound.receiveShadow = true; g.add(mound);
      const wet = new T.Mesh(new T.SphereGeometry(1.62, 20, 14), lam2(rep(wetSandTex(), 2, 2), "#ffffff", { rough: 1 }));
      wet.scale.set(1.42, 0.43, 1.12); wet.position.y = 0.04; wet.visible = false; g.add(wet);
      for (let i = 0; i < 14; i++) {
        const frag = new T.Mesh(new T.DodecahedronGeometry(0.09 + r() * 0.08, 0), lam2(null, i % 3 === 0 ? "#c22a2a" : i % 3 === 1 ? "#e07b9a" : "#ffd23e", { rough: 0.9 }));
        const a2 = r() * Math.PI * 2, rr = 0.4 + r() * 1.6;
        frag.position.set(Math.cos(a2) * rr, 0.55 + r() * 0.15, Math.sin(a2) * rr * 0.8);
        frag.rotation.set(r() * 3, r() * 3, r() * 3); frag.castShadow = true; g.add(frag);
      }
      const bucket = new T.Mesh(new T.CylinderGeometry(0.28, 0.22, 0.4, 10), lam2(null, "#3a9ad9", { rough: 0.7 }));
      bucket.position.set(2.4, 0.2, 0.6); bucket.castShadow = true; g.add(bucket);
      const scoop = new T.Mesh(new T.BoxGeometry(0.5, 0.05, 0.18), woodM);
      scoop.position.set(-2.3, 0.1, 0.5); scoop.rotation.y = 0.5; g.add(scoop);
      return g;
    };
    // CORAL CLUSTER — branching red/pink coral
    // + a brain coral dome, on the reef or at
    // the waterline. Textured, never one cone.
    const coralCluster = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const cols = ["#e0483e", "#e07b9a", "#ff8c5a", "#c22a6a"];
      for (let i = 0; i < 7; i++) {
        const branch = new T.Mesh(new T.CylinderGeometry(0.06, 0.12, 0.7 + r() * 0.7, 6), lam2(null, cols[i % cols.length], { rough: 0.9 }));
        branch.position.set((r() - 0.5) * 1.2, 0.45, (r() - 0.5) * 1.0);
        branch.rotation.set((r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.9);
        branch.castShadow = true; g.add(branch);
      }
      const brain = new T.Mesh(new T.SphereGeometry(0.55, 12, 10), coralM);
      brain.scale.y = 0.6; brain.position.set(0.8, 0.15, 0.4); brain.castShadow = true; g.add(brain);
      const brain2 = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), lam2(rep(coralTex(), 1, 1), "#ff8c5a", { rough: 0.9 }));
      brain2.scale.y = 0.55; brain2.position.set(-0.8, 0.12, -0.3); brain2.castShadow = true; g.add(brain2);
      return g;
    };
    // FISH — a small bright reef fish that darts
    // through the shallows (animated in update).
    const fish = (parent: THREE.Object3D, x: number, y: number, z: number, col = "#ffd23e") => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, col, { rough: 0.6 }));
      body.scale.set(1.6, 0.7, 0.5); g.add(body);
      const tail = new T.Mesh(new T.ConeGeometry(0.12, 0.25, 4), lam2(null, col, { rough: 0.6 }));
      tail.rotation.z = Math.PI / 2; tail.position.set(-0.3, 0, 0); g.add(tail);
      this.fishes.push({ m: g, bx: x, by: y, bz: z, ph: r() * 6.28, amp: 1.4, speed: rr2(0.5, 0.9) });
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
    // drifting foam sparkles through a set
    const foamTexS = foamTex();
    const foamCols = ["#ffffff", "#bfe8f2", "#ffffff", "#dff4fa", "#ffffff"];
    const foam = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number, col: string) => {
      const mat = new T.SpriteMaterial({ map: foamTexS, color: col, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.foams.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };
    // WAVE: a foam strip that washes up the sand
    // and retreats — the shoreline breathing.
    // Opacity nominal 0.06 (reads ~0.3 via composer).
    const wave = (parent: THREE.Object3D, x: number, z: number, w = 12, amp = 1.6, speed = 0.55) => {
      const m = new T.Mesh(new T.BoxGeometry(w, 0.04, 0.9),
        new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.06, depthWrite: false }));
      m.position.set(x, 0.09, z); m.receiveShadow = false; parent.add(m);
      this.waves.push({ m, baseZ: z, amp, ph: r() * 6.28, speed });
      return m;
    };

    // ---- the five sets ----
    const baseSet = (cx: number, groundM: THREE.Material, depth = 120, zc = -10) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, depth), groundM);
      slab.position.set(0, -0.25, zc); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), groundM);
      apron.position.set(0, -0.28, 30); apron.receiveShadow = true; g.add(apron);
      return g;
    };
    // the sea sheet for a beach set: turquoise
    // plane from the shoreline out to the horizon
    const seaSheet = (g: THREE.Object3D, z0: number, z1: number, w = 46) => {
      const sea = new T.Mesh(new T.BoxGeometry(w, 0.06, z0 - z1), seaMat(10, 6));
      sea.position.set(0, 0.05, (z0 + z1) / 2); sea.receiveShadow = true; g.add(sea);
      return sea;
    };
    // wet-sand band where the waves wash
    const wetBand = (g: THREE.Object3D, z: number, w = 46) => {
      const band = new T.Mesh(new T.BoxGeometry(w, 0.05, 3.2), wetSandM);
      band.position.set(0, 0.02, z); band.receiveShadow = true; g.add(band);
      return band;
    };
    const hillRing = (g: THREE.Object3D, seedBase: number) => {
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10 + seedBase), dryGrassM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-34, -95, 13, 6.5); hill(36, -100, 14, 7);
      const mc = new T.Mesh(craggyCone(18, 8, r() * 10 + seedBase), dryGrassM);
      mc.position.set(0, 8 / 2 - 0.4, -100); mc.castShadow = true; mc.receiveShadow = true; g.add(mc);
    };
    const stoneMixM = lam2(rep(stoneTex(), 3, 3), "#a89880", { rough: 1 });
    const peak = (g: THREE.Object3D, x: number, z: number, rad: number, h: number, m: THREE.Material) => {
      const mm = new T.Mesh(craggyCone(rad, h, r() * 10), m);
      mm.position.set(x, h / 2 - 0.5, z); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
    };

    // SET A — the pink beach shoreline
    {
      const g = baseSet(SET_CXS[0], pinkSandM);
      seaSheet(g, -6, -70);
      wetBand(g, -6.5);
      wave(g, 0, -6.2, 14, 1.6, 0.55);
      wave(g, -6, -8.5, 12, 1.2, 0.7);
      beachHut(g, -7.5, -14, 1.0, "#e8dcc4");
      beachHut(g, 8.0, -15, 0.95, "#f7e8c9");
      palm(g, -5.8, -4.5, 1.15); palm(g, 6.2, -3.8, 1.0); palm(g, -9.5, -12, 1.2); palm(g, 9.8, -13, 0.95);
      umbrella(g, -3.8, -2.5, "#e07b9a", "#f2ede2");
      umbrella(g, 4.2, -1.8, "#3a9ad9", "#ffd23e");
      towel(g, -3.8, -1.2, "#3a9ad9", "#f2ede2", 0.3);
      towel(g, 4.2, -0.6, "#e0483e", "#ffd23e", -0.25);
      stall(g, -6.5, -9.5, "#e07b2a", "#f2ede2", 0.4);
      crate(g, -3.4, -1.2); crate(g, 3.6, -0.6);
      rock(g, -9.6, 5, 1.0); rock(g, 9.8, 6, 1.2);
      coralCluster(g, -7.5, -7.5, 0.9); coralCluster(g, 7.8, -8.0, 1.0);
      boat(g, -12, -18, 1.0, 0.3);
      boat(g, 13, -22, 0.85, -0.4);
      lantern(g, -2.2, -6.8); lantern(g, 2.4, -6.8);
      fence(g, -5.2, 2.5, 6, 0.15); fence(g, 4.6, 3.5, 5, -0.12);
      bunting(g, 0, -2, 11, 0);
      bunting(g, 0, -9, 11, 0);
      komodo(g, 10, -20, 1.0);
      hillRing(g, 3);
    }
    // SET B — the sand close-up: the study mound
    {
      const g = baseSet(SET_CXS[4], pinkSandM);
      sandMound(g, MOUND_B[0], MOUND_B[1], 1.35);
      palm(g, -6.5, -8.5, 1.25); palm(g, 7.0, -9.0, 1.1);
      fence(g, -5.5, 1.5, 6, 0.15); fence(g, 4.8, 2.0, 5, -0.1);
      lantern(g, -3.0, -2.5); lantern(g, 3.0, -2.5);
      crate(g, -4.2, -3.0); crate(g, 4.4, -3.4);
      rock(g, -7.5, 3.5, 1.0); rock(g, 7.6, 4.0, 0.9);
      coralCluster(g, -5.5, -7.0, 0.9); coralCluster(g, 5.8, -7.5, 0.8);
      bunting(g, 0, -2, 11, 0);
      hillRing(g, 15);
    }
    // SET C — the snorkel shallows
    {
      const g = baseSet(SET_CXS[6], pinkSandM);
      const shallow = new T.Mesh(new T.BoxGeometry(46, 0.06, 24), seaMat(10, 6));
      shallow.position.set(0, 0.3, -18); shallow.receiveShadow = true; g.add(shallow);
      seaSheet(g, -30, -70);
      coralCluster(g, -2.0, -8.0, 1.2);
      coralCluster(g, 2.5, -9.5, 1.0);
      coralCluster(g, -5.5, -11.0, 0.9);
      coralCluster(g, 5.0, -7.0, 0.8);
      fish(g, -3, 0.6, -8, "#ffd23e");
      fish(g, 2, 0.8, -10, "#e07b9a");
      fish(g, 0.5, 0.5, -7, "#7ac7e8");
      fish(g, -5, 0.7, -12, "#ff8c2e");
      rock(g, -8.5, -6, 1.0); rock(g, 8.8, -7, 1.1);
      palm(g, -9.5, -4, 1.1); palm(g, 9.8, -5, 1.0);
      boat(g, 12, -20, 0.9, -0.3);
      wave(g, 0, -6.2, 14, 1.4, 0.6);
      hillRing(g, 11);
    }
    // SET D — the hill viewpoint over three bays
    {
      const g = baseSet(60, dryGrassM, 44, 3);
      const bay = (x: number, z: number, mat: THREE.Material, w = 10) => {
        const b = new T.Mesh(new T.BoxGeometry(w, 0.08, 5), mat);
        b.position.set(x, 0.05, z); b.receiveShadow = true; g.add(b);
      };
      bay(-8, -14, pinkSandM, 11);
      bay(2, -15, lam2(null, "#f2ede2", { rough: 1 }), 10);
      bay(11, -14, lam2(null, "#9a9a92", { rough: 1 }), 9);
      seaSheet(g, -17, -50);
      wave(g, -8, -16.5, 10, 1.0, 0.6);
      palm(g, -11, -4, 1.15); palm(g, 11.5, -5, 1.05);
      tree(g, -5, 6.5, 0.95); tree(g, 6, 7, 1.0);
      rock(g, -9.6, 1.5, 1.0); rock(g, 9.8, 2, 1.2);
      fence(g, -7.5, -3.5, 6, 0.5); fence(g, 6.8, -4, 5, -0.4);
      peak(g, -44, -68, 20, 12, dryGrassM); peak(g, 16, -72, 24, 14, dryGrassM); peak(g, -52, -70, 19, 11, stoneMixM);
      peak(g, -20, -60, 13, 8, dryGrassM); peak(g, 30, -58, 12, 8, dryGrassM);
    }
    // SET E — the whole bay overview
    {
      const g = baseSet(90, pinkSandM, 44, 3);
      seaSheet(g, -8, -60);
      wetBand(g, -8.5);
      wave(g, 0, -8.2, 16, 1.6, 0.55);
      beachHut(g, -4.5, -8.5, 0.9, "#e8dcc4");
      beachHut(g, 4.5, -8.5, 0.85, "#f7e8c9");
      palm(g, -11, -4, 1.15); palm(g, 11.5, -5, 1.05);
      tree(g, -5, 6.5, 0.95); tree(g, 6, 7, 1.0);
      boat(g, -14, -20, 1.0, 0.25);
      boat(g, 15, -24, 0.85, -0.35);
      rock(g, -9.6, 1.5, 1.0); rock(g, 9.8, 2, 1.2);
      fence(g, -7.5, -3.5, 6, 0.5); fence(g, 6.8, -4, 5, -0.4);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
        const mound = new T.Mesh(new T.SphereGeometry(0.55, 9, 7), lam2(rep(pinkSandTex(), 1, 1), "#e8a7ae", { rough: 1 }));
        mound.scale.y = 0.5; mound.position.set(-8.5 + i * 1.6, 0.05, 2.5 + row * 1.6);
        mound.receiveShadow = true; g.add(mound);
      }
      peak(g, -44, -68, 20, 12, dryGrassM); peak(g, 16, -72, 24, 14, dryGrassM); peak(g, -52, -70, 19, 11, stoneMixM);
      peak(g, -20, -60, 13, 8, dryGrassM); peak(g, 30, -58, 12, 8, dryGrassM);
    }
    // drifting foam sparkles through every set
    for (const cx of SET_CXS) for (let i = 0; i < 5; i++) foam(this.group, 0, cx + rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.14, 0.3), foamCols[i % foamCols.length]);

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
    // drifting foam sparkles: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.foams) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // waves wash up the sand and retreat
    for (const w of this.waves) {
      w.m.position.z = w.baseZ + Math.sin(tt * w.speed * 2.2 + w.ph) * w.amp;
      const mat = w.m.material as T.MeshBasicMaterial;
      mat.opacity = 0.04 + 0.03 * (0.5 + 0.5 * Math.sin(tt * w.speed * 2.2 + w.ph));
    }
    // the sea scrolls slowly toward the shore
    for (const m of this.seaMaps) {
      m.offset.y = (tt * 0.008) % 1;
    }
    // fish dart through the shallows
    for (const fsh of this.fishes) {
      fsh.m.position.set(fsh.bx + Math.sin(tt * fsh.speed + fsh.ph) * fsh.amp, fsh.by + Math.sin(tt * 1.3 + fsh.ph) * 0.15, fsh.bz + Math.cos(tt * fsh.speed * 0.7 + fsh.ph) * 0.6);
      fsh.m.rotation.y = Math.sin(tt * fsh.speed + fsh.ph) * 0.6;
    }
    // the komodo ambles along its ridge
    for (const k of this.komodos) {
      k.g.position.x = k.bx + Math.sin(tt * 0.12 + k.ph) * k.amp;
      k.g.position.z = k.bz + Math.cos(tt * 0.09 + k.ph) * 0.4;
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
