// Kopi Terbalik Aceh, as one three.js scene for
// the KOPI TERBALIK ACEH short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, bright midday on the Meulaboh
// coast throughout. THE ANOMALY is the INVERTED
// GLASS on its saucer: hot robusta held inside
// by air pressure, a straw slipped under the rim,
// coffee creeping out onto the saucer. Five sets
// along X: A the beach warung (0), B the fishing
// beach with boats (-30), C the beach path (+30),
// D the table close set (+60), E the wide beach
// vista (+90). Every camera looks roughly -Z.
// Ground y = 0 runs FAR past every camera (front
// apron + far slab — the Onsen world-edge
// lesson), and every wide foreground is dressed
// (sand, shells, palms, boats, nets).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, WARUNG_A, TABLE_D_Z, GLASS_D, FLIP_B } from "./story";
import { ctex, rep, rng, cloudHD, CLOUD_DAY } from "./paint";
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

// midday sky: deep blue up top, pale at the
// horizon — graded, never flat
const skyTexDay = () => ctex("sky_day", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fd0");
  gr.addColorStop(0.45, "#6ea8e4");
  gr.addColorStop(0.78, "#bcd8f2");
  gr.addColorStop(1, "#eef0d8");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// beach sand: warm tan with speckles, shells,
// pebbles — never flat
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#d9b77c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${190 + r() * 50 | 0},${150 + r() * 40 | 0},${96 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${150 + r() * 40 | 0},${112 + r() * 30 | 0},${66 + r() * 24 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(${236 + r() * 18 | 0},${224 + r() * 20 | 0},${196 + r() * 22 | 0},${0.3 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 5, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${120 + r() * 30 | 0},${96 + r() * 24 | 0},${64 + r() * 18 | 0},${0.25 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// sea: blue-green with moving wave streaks +
// white foam flecks — the texture scrolls in
// update() so the water never sits still
const seaTex = () => {
  const t = ctex("seaHD", 512, 512, (g, r) => {
    g.fillStyle = "#2a7fae"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      const y = r() * 512;
      g.strokeStyle = `rgba(${120 + r() * 60 | 0},${190 + r() * 40 | 0},${220 + r() * 30 | 0},${0.12 + r() * 0.2})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath(); g.moveTo(r() * 100, y);
      g.bezierCurveTo(150 + r() * 100, y + (r() - 0.5) * 14, 300 + r() * 100, y + (r() - 0.5) * 14, 512, y + (r() - 0.5) * 10);
      g.stroke();
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(${200 + r() * 55 | 0},${230 + r() * 25 | 0},${240 + r() * 15 | 0},${0.15 + r() * 0.3})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 40; i++) {
      const y = r() * 512;
      g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.3})`;
      g.lineWidth = 2 + r() * 3;
      g.beginPath(); g.moveTo(r() * 200, y); g.lineTo(200 + r() * 200, y + (r() - 0.5) * 8); g.stroke();
    }
  });
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  return t;
};
// dirt path: packed earth with pebbles + edge wear
const dirtTex = () => ctex("dirtHD", 512, 512, (g, r) => {
  g.fillStyle = "#9a7a52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2000; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 40 | 0},${94 + r() * 30 | 0},${58 + r() * 22 | 0},${0.2 + r() * 0.3})` : `rgba(${178 + r() * 40 | 0},${148 + r() * 32 | 0},${102 + r() * 26 | 0},${0.18 + r() * 0.26})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 1 + r() * 4);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(${140 + r() * 50 | 0},${138 + r() * 44 | 0},${124 + r() * 36 | 0},${0.3 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1.5 + r() * 3.5, 0, Math.PI * 2); g.fill();
  }
});
// warung planks: weathered teak boards, dark gaps
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#6e4f30"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${20 + r() * 14 | 0},${10 + r() * 8 | 0},0.55)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${90 + r() * 40 | 0},${62 + r() * 28 | 0},${36 + r() * 18 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 256, y + 3 + r() * 26, 2 + r() * 10, 1 + r() * 2);
    }
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${140 + r() * 30 | 0},${104 + r() * 24 | 0},${64 + r() * 18 | 0},${0.15 + r() * 0.2})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 2.5, 0, Math.PI * 2); g.fill();
  }
});
// thatch roof: golden straw with ridge lines
const roofTex = () => ctex("roofHD", 256, 256, (g, r) => {
  g.fillStyle = "#b08d4f"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    g.fillStyle = `rgba(${70 + r() * 30 | 0},${52 + r() * 22 | 0},${26 + r() * 14 | 0},0.4)`;
    g.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${140 + r() * 50 | 0},${108 + r() * 36 | 0},${58 + r() * 24 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 3 + r() * 8);
  }
});
// palm fronds: layered greens, ribbed
const palmTex = () => ctex("palmHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e6b2f"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${20 + r() * 26 | 0},${90 + r() * 44 | 0},${28 + r() * 20 | 0},${0.3 + r() * 0.35})` : `rgba(${90 + r() * 55 | 0},${160 + r() * 50 | 0},${60 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(${16 + r() * 14 | 0},${60 + r() * 20 | 0},${20 + r() * 10 | 0},0.5)`;
    g.lineWidth = 1 + r() * 2;
    const x = r() * 256, y = r() * 256;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + 10 + r() * 30); g.stroke();
  }
});
// warung sign: cream board, dark red border,
// "KUPI KHOP" in bold letters — a shop sign,
// not a claim board
const warungSignTex = () => ctex("warungSign", 512, 256, (g) => {
  g.fillStyle = "#f7f0dd"; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#8a2a1e"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = "#8a2a1e";
  g.font = "bold 72px sans-serif"; g.textAlign = "center";
  g.fillText("KUPI KHOP", 256, 112);
  g.font = "bold 34px sans-serif";
  g.fillStyle = "#3a3230";
  g.fillText("MEULABOH • ACEH", 256, 176);
  g.fillStyle = "#8a2a1e";
  g.font = "bold 30px sans-serif";
  g.fillText("★ ★ ★", 256, 224);
});
// coffee: dark brown with lighter swirls
const coffeeTex = () => ctex("coffeeHD", 128, 128, (g, r) => {
  g.fillStyle = "#3a2415"; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(${90 + r() * 50 | 0},${58 + r() * 30 | 0},${30 + r() * 18 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 128, r() * 128, 2 + r() * 8, 0, Math.PI * 2); g.fill();
  }
});
// fishing net: knotted mesh on a dark ground
const netTex = () => ctex("netHD", 256, 256, (g) => {
  g.fillStyle = "#4a3a28"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(220,200,160,0.85)"; g.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
  }
  g.strokeStyle = "rgba(220,200,160,0.4)"; g.lineWidth = 1;
  for (let i = -256; i < 512; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
  }
});
// rock face (shared with the series look)
const rockTex = () => ctex("rockHD", 256, 256, (g, r) => {
  g.fillStyle = "#7d7668"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${100 + r() * 40 | 0},${96 + r() * 36 | 0},${84 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${58 + r() * 26 | 0},${56 + r() * 24 | 0},${48 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(${90 + r() * 36 | 0},${128 + r() * 40 | 0},${64 + r() * 26 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 3.5, 0, Math.PI * 2); g.fill();
  }
});
// beach scrub: dark green low bushes
const scrubTex = () => ctex("scrubHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e5230"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${24 + r() * 30 | 0},${84 + r() * 44 | 0},${30 + r() * 22 | 0},${0.3 + r() * 0.35})` : `rgba(${84 + r() * 55 | 0},${156 + r() * 50 | 0},${58 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// a single wind-blown dust / sea-spray fleck sprite
const fleckTex = () => ctex("fleckSprite", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.6, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Fleck = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };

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
  private flecks: Fleck[] = [];
  private sunCache = new Map<number, T.Vector3>();
  // the inverted-glass rigs: set A serving table
  // glass, set D table glass, the coffee pools
  // that fill on the saucers, the steam sprites,
  // the fisherman's flip cup (shot 5), the fresh
  // glass that lands in shot 9, the scrolling sea
  private glassA!: T.Group;
  private glassD!: T.Group;
  private poolA!: T.Mesh;
  private poolD!: T.Mesh;
  private steamA: T.Sprite[] = [];
  private steamD: T.Sprite[] = [];
  private flipCup!: T.Group;
  private freshGlass!: T.Group;
  private seaMat!: T.MeshLambertMaterial;
  private seaTexRef!: THREE.Texture;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const sandM = lam2(rep(sandTex(), 5, 5), "#ffffff", { rough: 1 });
    const dirtM = lam2(rep(dirtTex(), 2, 6), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const roofM = lam2(rep(roofTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const palmM = lam2(rep(palmTex(), 1, 1), "#ffffff", { rough: 1 });
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff", { rough: 1 });
    const scrubM = lam2(rep(scrubTex(), 2, 2), "#ffffff", { rough: 1 });
    const woodDarkM = lam2(null, "#4a3826", { rough: 0.9 });
    const stoneM = lam2(rep(rockTex(), 2, 1), "#9a958a", { rough: 1 });
    const coffeeM = lam2(rep(coffeeTex(), 1, 1), "#ffffff", { rough: 0.6 });
    // FIX v2 (5 Des): the coffee INSIDE the glass is
    // read through the wall, so it must be unlit
    // dark brown — the twoTone Lambert version was
    // sun-blasted pale and invisible through the
    // old glass (the saucer pool, already Basic,
    // always read correctly dark).
    // Coffee inside the glass: dark brown, unlit (Basic) so it reads THROUGH the pale glass
    // wall instead of being lit to white. FIX v2 (5 Des): toneMapped=false keeps the
    // #3a2415 texture exact; verified on f980 — coffee samples (58,26,5) dark brown.
    const coffeeBasicM = new T.MeshBasicMaterial({ map: coffeeTex(), toneMapped: false });
    const creamM = lam2(null, "#f5f0e4", { rough: 0.8 });
    // FIX v2 (5 Des): the glass wall was a sun-lit
    // Lambert at opacity 0.38 — under the midday
    // sun it blew out to solid white and hid the
    // coffee inside completely (every close-up in
    // v1). Unlit Basic at 0.14: the wall is barely
    // there, the dark coffee shows through, and
    // the ink pass still outlines the silhouette
    // (depthWrite stays on, layer 0).
    // the glass wall: nearly invisible — the glass reads through its ink outline + rim,
    // NOT through a pale fill. FIX v2 (5 Des): opacity 0.14 measured ~4-5x too strong in the
    // composer (interior washed to neutral grey 171,174,177); 0.02 keeps the dark coffee
    // (58,26,5) readable through the wall — verified by pixel sampling on f980.
    const glassM = new T.MeshBasicMaterial({ color: "#e8f4f6", transparent: true, opacity: 0.02 });
    const strawM = lam2(null, "#d94f3d", { rough: 0.6 });
    const boatWoodM = lam2(rep(woodTex(), 1, 1), "#a8763e", { rough: 0.95 });
    const netM = lam2(rep(netTex(), 2, 2), "#ffffff", { rough: 1 });
    const coinM = lam2(null, "#d9a41c", { rough: 0.4 });
    this.seaTexRef = seaTex();
    this.seaMat = new T.MeshLambertMaterial({ map: this.seaTexRef });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    // the midday sun: a bright soft disc high up
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#fff6da", transparent: true, depthWrite: false, opacity: 0.75, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(46, 46, 1);
      this.sunDisc.position.set(60, 95, -160);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    // lights — bright cool-warm midday key
    this.hemi = new T.HemisphereLight(0xd6e4f2, 0x8a94a8, 0.65);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff2d8, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xcfe0f0, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffe0a8, 3, 30, 1.6);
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
          const push = rad * (0.10 + 0.07 * Math.sin(3 * a + seed) + 0.045 * Math.sin(8 * a + seed * 2.7));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.05 * Math.sin(5 * a + seed * 2.0) - 0.012), Math.cos(a) * push);
        }
      }
      const faceted = geo.toNonIndexed();
      faceted.computeVertexNormals();
      return faceted;
    };
    // ROCK: mossy dodecahedron, squashed
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0.2) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), rockM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    // PALM: ringed trunk + layered drooping fronds
    // (never a ball on a stick) — fronds sway in update
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 3.4, 8), woodDarkM);
      trunk.position.set(0, 1.7, 0); trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 4; i++) {
        const ring = new T.Mesh(new T.TorusGeometry(0.19 - i * 0.01, 0.03, 6, 10), woodDarkM);
        ring.rotation.x = Math.PI / 2; ring.position.set(0.03 * i, 0.8 + i * 0.7, 0); g.add(ring);
      }
      const crown = new T.Group(); crown.position.set(0.28, 3.5, 0); g.add(crown);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new T.Mesh(new T.ConeGeometry(0.55, 2.4, 4), palmM);
        frond.scale.set(1, 1, 0.22);
        frond.position.set(Math.cos(a) * 0.9, -0.35, Math.sin(a) * 0.9);
        frond.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9 - 0.5);
        frond.rotation.y = -a;
        frond.castShadow = true; crown.add(frond);
      }
      const nuts = new T.Group(); nuts.position.set(0.28, 3.35, 0); g.add(nuts);
      for (let i = 0; i < 3; i++) {
        const nut = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#7a5a30", { rough: 0.9 }));
        nut.position.set((r() - 0.5) * 0.3, -0.1 - i * 0.05, (r() - 0.5) * 0.3);
        nuts.add(nut);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.05 });
      return g;
    };
    // THE WARUNG: open beach coffee stall — four
    // posts, thatch roof, plank back wall, counter
    // with shelves of cups + glasses, the KUPI
    // KHOP sign, stools out front
    const warung = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 3.0, 8), woodDarkM);
        post.position.set(sx * 2.2, 1.5, sz * 1.6); post.castShadow = true; g.add(post);
      }
      for (const sz of [-1, 1]) {
        const slope = new T.Mesh(new T.BoxGeometry(5.6, 0.14, 2.4), roofM);
        slope.position.set(0, 3.5, sz * 1.0); slope.rotation.x = sz * 0.5;
        slope.castShadow = true; g.add(slope);
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 5.8, 8), woodDarkM);
      ridge.rotation.z = Math.PI / 2; ridge.position.y = 4.0; g.add(ridge);
      const wall = new T.Mesh(new T.BoxGeometry(4.4, 2.4, 0.12), woodM);
      wall.position.set(0, 1.2, -1.62); wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      const counter = new T.Mesh(new T.BoxGeometry(4.4, 0.95, 0.9), woodM);
      counter.position.set(0, 0.475, 1.2); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
      const counterTop = new T.Mesh(new T.BoxGeometry(4.6, 0.08, 1.05), woodDarkM);
      counterTop.position.set(0, 0.99, 1.2); counterTop.castShadow = true; g.add(counterTop);
      // shelf with cups + glasses behind the counter
      const shelf = new T.Mesh(new T.BoxGeometry(3.6, 0.07, 0.4), woodDarkM);
      shelf.position.set(0, 1.9, -1.5); g.add(shelf);
      for (let i = 0; i < 6; i++) {
        const cup = new T.Mesh(new T.CylinderGeometry(0.11, 0.09, 0.22, 10), i % 2 ? creamM : lam2(null, "#c0392b", { rough: 0.7 }));
        cup.position.set(-1.5 + i * 0.6, 2.05, -1.5); cup.castShadow = true; g.add(cup);
      }
      // FIX v2 (5 Des): the sign used to sit at
      // (0, 3.0, 1.72) — INSIDE the front roof
      // slope's z-range, so the thatch band sliced
      // straight through "KUPI KHOP" (v1 f450 /
      // f1100 / f1500). It now hangs just in front
      // of the roof's front edge (max z 2.09), at
      // the fascia, clear of the thatch entirely —
      // shelf cups below it stay visible.
      const sign = new T.Mesh(new T.PlaneGeometry(2.6, 1.3), new T.MeshLambertMaterial({ map: warungSignTex() }));
      sign.position.set(0, 3.05, 2.12); g.add(sign);
      // stools out front
      for (const sx of [-1.4, -0.5, 0.5, 1.4]) {
        const stool = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.08, 10), woodM);
        stool.position.set(sx, 0.5, 2.6); stool.castShadow = true; g.add(stool);
        const leg = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.5, 7), woodDarkM);
        leg.position.set(sx, 0.25, 2.6); g.add(leg);
      }
      return g;
    };
    // THE INVERTED GLASS: a glass flipped onto a
    // saucer, coffee held inside by air pressure,
    // a red straw slipped under the rim. Returns
    // the group; the coffee pool disc + steam
    // sprites are returned via onPool/onSteam so
    // update() can fill the saucer as the barista
    // blows. The glass is the HERO PROP — big,
    // glossy, readable from frame 0.
    const invertedGlass = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1, onPool?: (m: T.Mesh) => void, onSteam?: (sp: T.Sprite) => void) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      // saucer
      const saucer = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 0.06, 20), creamM);
      saucer.position.y = 0.03; saucer.castShadow = true; saucer.receiveShadow = true; g.add(saucer);
      const saucerRim = new T.Mesh(new T.TorusGeometry(0.4, 0.025, 8, 24), creamM);
      saucerRim.rotation.x = Math.PI / 2; saucerRim.position.y = 0.06; g.add(saucerRim);
      // the glass itself: closed base UP, open rim
      // DOWN on the saucer — a tapered cylinder
      const glass = new T.Mesh(new T.CylinderGeometry(0.2, 0.24, 0.62, 18, 1, true), glassM);
      glass.position.y = 0.37; glass.castShadow = true; g.add(glass);
      const glassBase = new T.Mesh(new T.CircleGeometry(0.2, 18), glassM);
      glassBase.rotation.x = -Math.PI / 2; glassBase.position.y = 0.68; g.add(glassBase);
      const glassRim = new T.Mesh(new T.TorusGeometry(0.235, 0.018, 8, 20), glassM);
      glassRim.rotation.x = Math.PI / 2; glassRim.position.y = 0.07; g.add(glassRim);
      // coffee held inside: brown cylinder with a
      // small air gap at the bottom (near the rim).
      // FIX v2: Basic (unlit) so the coffee reads
      // dark brown THROUGH the pale glass wall.
      const coffee = new T.Mesh(new T.CylinderGeometry(0.185, 0.215, 0.5, 16), coffeeBasicM);
      coffee.position.y = 0.38; g.add(coffee);
      // the red straw, slipped under the rim.
      // FIX v2 (5 Des): the old straw leaned RIGHT
      // (rotation.z -0.7, top at x +0.59) straight
      // into the barista's face (ox 0.9) — a thick
      // red bar slashed across his face in f980 /
      // f1330. It now leans LEFT, shorter, top at
      // x -0.51, well clear of every face.
      const straw = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.7, 8), strawM);
      straw.position.set(-0.30, 0.26, 0.06); straw.rotation.z = 0.65; straw.castShadow = true; g.add(straw);
      // the coffee pool that creeps across the
      // saucer as the barista blows (starts empty)
      const poolMat = new T.MeshBasicMaterial({ map: coffeeTex(), transparent: true, opacity: 0 });
      const pool = new T.Mesh(new T.CircleGeometry(0.36, 20), poolMat);
      pool.rotation.x = -Math.PI / 2; pool.position.y = 0.065; g.add(pool);
      if (onPool) onPool(pool);
      // steam wisps above the glass base
      for (let i = 0; i < 3; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: 0.35 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.3, 0.3, 1);
        sp.position.set((r() - 0.5) * 0.2, 0.85 + i * 0.12, (r() - 0.5) * 0.2);
        sp.renderOrder = 3;
        g.add(sp);
        if (onSteam) onSteam(sp);
      }
      return g;
    };
    // A SERVING TABLE: round wooden table with an
    // inverted glass on top + coins beside it
    const servingTable = (parent: THREE.Object3D, x: number, z: number, withCoins: boolean, onGlass?: (gg: T.Group, pool: T.Mesh, steam: T.Sprite[]) => void) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const top = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.07, 18), woodM);
      top.position.y = 0.95; top.castShadow = true; top.receiveShadow = true; g.add(top);
      const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 0.95, 8), woodDarkM);
      leg.position.y = 0.475; g.add(leg);
      const foot = new T.Mesh(new T.CylinderGeometry(0.4, 0.45, 0.06, 12), woodDarkM);
      foot.position.y = 0.03; g.add(foot);
      const steam: T.Sprite[] = [];
      let pool!: T.Mesh;
      const gg = invertedGlass(g, 0, 0.99, 0, 1, (m) => { pool = m; }, (sp) => steam.push(sp));
      if (withCoins) {
        for (let i = 0; i < 3; i++) {
          const coin = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.02, 12), coinM);
          coin.position.set(0.55 + (i % 2) * 0.12, 1.0, 0.35 + Math.floor(i / 2) * 0.14);
          coin.castShadow = true; g.add(coin);
        }
      }
      if (onGlass) onGlass(gg, pool, steam);
      return g;
    };
    // FISHING BOAT: beached wooden boat, hull +
    // mast + furled sail + a draped net
    const boat = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(1.1, 0.55, 3.4), boatWoodM);
      hull.position.y = 0.55; hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
      const bow = new T.Mesh(new T.BoxGeometry(1.0, 0.45, 0.9), boatWoodM);
      bow.position.set(0, 0.62, 2.0); bow.rotation.x = -0.5; bow.castShadow = true; g.add(bow);
      const stern = new T.Mesh(new T.BoxGeometry(1.0, 0.5, 0.5), boatWoodM);
      stern.position.set(0, 0.6, -1.85); stern.rotation.x = 0.35; g.add(stern);
      const rimL = new T.Mesh(new T.BoxGeometry(0.08, 0.12, 3.4), woodDarkM);
      rimL.position.set(0.55, 0.86, 0); g.add(rimL);
      const rimR = rimL.clone(); rimR.position.x = -0.55; g.add(rimR);
      const mast = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 2.6, 8), woodDarkM);
      mast.position.set(0, 2.0, 0.2); mast.castShadow = true; g.add(mast);
      const sail = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 2.0, 8), lam2(null, "#e8e0cc", { rough: 0.9 }));
      sail.rotation.x = Math.PI / 2; sail.position.set(0, 1.7, 0.2); sail.castShadow = true; g.add(sail);
      const net = new T.Mesh(new T.SphereGeometry(0.8, 10, 8), netM);
      net.scale.set(1.2, 0.35, 1.0); net.position.set(0.9, 0.3, 1.2); net.castShadow = true; g.add(net);
      // props: crates + a coiled rope
      const crate = new T.Mesh(new T.BoxGeometry(0.5, 0.4, 0.5), woodM);
      crate.position.set(-0.9, 0.2, -1.2); crate.rotation.y = 0.4; crate.castShadow = true; g.add(crate);
      const rope = new T.Mesh(new T.TorusGeometry(0.28, 0.05, 8, 16), lam2(null, "#c9b183", { rough: 1 }));
      rope.rotation.x = Math.PI / 2; rope.position.set(0.9, 0.05, -1.0); g.add(rope);
      return g;
    };
    // chain posts along the path: short posts +
    // a sagging rope between them
    const chainRun = (parent: THREE.Object3D, x0: number, z0: number, x1: number, z1: number, n = 5) => {
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.8, 7), woodDarkM);
        post.position.set(x0 + (x1 - x0) * u, 0.4, z0 + (z1 - z0) * u); post.castShadow = true; parent.add(post);
        if (i < n) {
          const mx = x0 + (x1 - x0) * (u + 0.5 / n), mz = z0 + (z1 - z0) * (u + 0.5 / n);
          const len = Math.hypot((x1 - x0) / n, (z1 - z0) / n);
          const rope = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, len, 6), basic("#8a7a52"));
          rope.rotation.z = Math.PI / 2; rope.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
          rope.position.set(mx, 0.68, mz); parent.add(rope);
        }
      }
    };
    // wind-blown fleck sprites drifting through a set
    const fleckTexS = fleckTex();
    const fleck = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: fleckTexS, transparent: true, depthWrite: false, opacity: 0.9 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size * 0.6, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.flecks.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---- the five sets ----
    const beachSet = (cx: number, role: "warung" | "beach" | "path" | "table" | "vista") => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground: a long sand slab + a front apron +
      // a far slab — nothing ends inside any camera
      const slab = new T.Mesh(new T.BoxGeometry(40, 0.5, 220), sandM);
      slab.position.set(0, -0.25, -60); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), sandM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      const far = new T.Mesh(new T.BoxGeometry(140, 0.5, 100), sandM);
      far.position.set(0, -0.25, -190); far.receiveShadow = true; g.add(far);
      // the SEA: a wide textured plane behind every
      // set (z -45..-200), scrolling in update()
      const sea = new T.Mesh(new T.PlaneGeometry(160, 160), this.seaMat);
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, -120); sea.receiveShadow = true; g.add(sea);
      const scrubBush = (x: number, z: number, s: number) => {
        const b = new T.Mesh(new T.SphereGeometry(0.9, 10, 8), scrubM);
        b.scale.set(s, s * 0.55, s); b.position.set(x, 0.35 * s, z);
        b.castShadow = true; b.receiveShadow = true; g.add(b);
      };
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), scrubM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      if (role === "warung") {
        warung(g, WARUNG_A[0], WARUNG_A[1], 1, 0);
        // the serving table in front of the warung
        // — the HOOK glass lives here
        servingTable(g, 0.4, -5.6, false, (gg, pool, steam) => { this.glassA = gg; this.poolA = pool; this.steamA = steam; });
        // the FRESH glass for shot 9: a second
        // inverted glass that drops onto the table
        // in shot 9 (update() animates its fall)
        const fg = invertedGlass(g, -0.15, 1.6, -5.6, 0.9);
        fg.visible = false;
        this.freshGlass = fg;
        // a second table with glasses for the customers
        const t2 = new T.Group(); t2.position.set(-3.2, 0, -4.5); g.add(t2);
        const top2 = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.07, 16), woodM);
        top2.position.y = 0.9; top2.castShadow = true; t2.add(top2);
        const leg2 = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 0.9, 8), woodDarkM);
        leg2.position.y = 0.45; t2.add(leg2);
        invertedGlass(t2, 0.2, 0.94, 0, 0.85);
        invertedGlass(t2, -0.25, 0.94, 0.15, 0.85);
        palm(g, -7.5, -8, 1.2); palm(g, 7.8, -9.5, 1.0); palm(g, -4.5, 9, 0.9);
        chainRun(g, -3, -6, -8.5, 2.5, 5);
        rock(g, -8.5, 4.5, 1.4); rock(g, 8.2, 5.5, 1.1); rock(g, -4.2, 7.5, 0.8);
        scrubBush(-7.5, -8, 1.2); scrubBush(7.8, -9.5, 1.0); scrubBush(-3.5, 9, 0.9);
        hill(-26, -58, 13, 7.5); hill(28, -62, 15, 8.5);
      } else if (role === "beach") {
        boat(g, -4, -8, 1.15, 0.35);
        boat(g, 5.5, -10, 0.95, -0.5);
        boat(g, 0.5, -14, 0.8, 0.1);
        // the fisherman's flip rig: a low stump
        // table with a cup + saucer; the cup
        // ROTATES 180° in shot 5 (update())
        const stump = new T.Mesh(new T.CylinderGeometry(0.55, 0.65, 0.5, 12), woodM);
        stump.position.set(FLIP_B[0], 0.25, FLIP_B[1]); stump.castShadow = true; stump.receiveShadow = true; g.add(stump);
        const saucer = new T.Mesh(new T.CylinderGeometry(0.3, 0.24, 0.05, 16), creamM);
        saucer.position.set(FLIP_B[0], 0.53, FLIP_B[1]); g.add(saucer);
        const cup = new T.Group(); cup.position.set(FLIP_B[0], 0.67, FLIP_B[1]); g.add(cup);
        const cupBody = new T.Mesh(new T.CylinderGeometry(0.16, 0.13, 0.22, 12), lam2(null, "#c0392b", { rough: 0.7 }));
        cupBody.position.y = 0; cupBody.castShadow = true; cup.add(cupBody);
        const cupCoffee = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.02, 12), coffeeM);
        cupCoffee.position.y = 0.10; cup.add(cupCoffee);
        this.flipCup = cup;
        // the fresh glass for shot 9 sits on the
        // warung table in set A — built there
        const path = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 20), dirtM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        palm(g, -8, -6, 1.1); palm(g, 8.5, -7, 0.9); palm(g, 3, 9, 1.0);
        rock(g, -9, -3, 1.3); rock(g, 9.5, 1, 1.0); rock(g, -5, 7, 0.8); rock(g, 6, 8, 1.1);
        scrubBush(-8, -6, 1.1); scrubBush(8.5, -7, 0.9); scrubBush(3, 9, 1.0);
      } else if (role === "path") {
        warung(g, 0, -13, 1.4, 0);
        palm(g, -5.5, -6, 1.1); palm(g, 5.5, -11, 0.9); palm(g, -9, 2, 1.0); palm(g, 8, 3, 1.15);
        boat(g, 7.5, -8, 0.8, -0.4);
        chainRun(g, -8, 2, 8, 2, 8);
        const path = new T.Mesh(new T.BoxGeometry(2.6, 0.08, 22), dirtM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        rock(g, -9.5, 5, 1.2); rock(g, 9, 6, 1.0); rock(g, -4, 8.5, 0.8);
        scrubBush(-7, -7, 1.3); scrubBush(8, -8, 1.1); scrubBush(2, 9, 0.9);
        hill(0, -50, 34, 12);
      } else if (role === "table") {
        warung(g, 0, TABLE_D_Z, 1.15, 0);
        // the table close set: a low wooden table
        // against the warung front, the inverted
        // glass + saucer + straw on top
        const table = new T.Mesh(new T.BoxGeometry(1.8, 0.95, 0.8), woodM);
        table.position.set(0.4, 0.475, -5.3); table.castShadow = true; table.receiveShadow = true; g.add(table);
        const steam: T.Sprite[] = [];
        let pool!: T.Mesh;
        const gg = invertedGlass(g, GLASS_D[0], 0.99, GLASS_D[2], 1, (m) => { pool = m; }, (sp) => steam.push(sp));
        this.glassD = gg; this.poolD = pool; this.steamD = steam;
        rock(g, -7.5, -2, 1.0); rock(g, 7.8, -1, 0.9);
        scrubBush(-6, 3, 0.9); scrubBush(6.5, 2.5, 0.8);
        palm(g, -6.5, -8, 0.9); palm(g, 6.8, -7, 0.85);
      } else {
        // vista: the whole beach, the warung small
        // in the distance, boats on the sand and
        // on the water, palms and a path leading in
        // FIX v2 (5 Des): the old centre hill
        // (0, -45, r34, h12) sat ON the sea's near
        // edge and hid the water completely in
        // f1700/f1799, its spiky crown black
        // against the sky. Two lower hills flank
        // the sides now — the centre stays open
        // so the sea stands on the horizon.
        hill(-30, -48, 16, 7); hill(32, -50, 17, 7.5);
        hill(-18, -22, 8, 3); hill(20, -26, 10, 3.5); hill(-28, -32, 9, 3);
        warung(g, 0, -13, 1.1, 0);
        boat(g, -6, -6, 1.0, 0.3); boat(g, 6.5, -8, 0.9, -0.4);
        const path = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 20), dirtM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        palm(g, -7, 3.5, 1.1); palm(g, 7.5, 4.5, 1.0); palm(g, -11, -2, 0.9); palm(g, 10.5, -3, 1.2); palm(g, 3.5, 7, 0.8);
        rock(g, -5.5, 6, 1.0); rock(g, 5, 7.5, 0.8); rock(g, -9, 8, 1.2); rock(g, 9.5, 9, 0.9);
        scrubBush(-6, -6, 1.2); scrubBush(8, -7, 1.0); scrubBush(-2, 9, 0.9); scrubBush(4, -9, 1.1);
      }
      // wind-blown flecks through every set
      for (let i = 0; i < 8; i++) fleck(g, 0, rr2(-10, 10), rr2(1, 6), rr2(-12, 8), rr2(0.22, 0.45));
    };
    // ROLE MAPPING — the role for index i MUST be
    // the role of shot i+1 (1A 2C 3A 4D 5B 6D 7A
    // 8D 9A 10E). Fuji copied a swapped order here
    // (trail/counter/trail at 3/4/5) — its shot 5
    // camera then looked at a counter set while
    // the VO talked about the crawler. Do NOT
    // re-swap these.
    beachSet(SET_CXS[0], "warung");
    beachSet(SET_CXS[1], "path");
    beachSet(SET_CXS[2], "warung");
    beachSet(SET_CXS[3], "table");
    beachSet(SET_CXS[4], "beach");
    beachSet(SET_CXS[5], "table");
    beachSet(SET_CXS[6], "warung");
    beachSet(SET_CXS[7], "table");
    beachSet(SET_CXS[8], "warung");
    beachSet(SET_CXS[9], "vista");

    // ---- clouds: high layered sky + low sea haze ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: op });
    for (let i = 0; i < 14; i++) {
      const sp = new T.Sprite(puffM(0.85));
      const bx = rr2(-60, 150), by = rr2(14, 26), bz = rr2(-70, -15), w = rr2(20, 42);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.45, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.5, 1.1), w });
    }
    for (let i = 0; i < 8; i++) {
      const sp = new T.Sprite(puffM(0.9));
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
    discMat.color.set(Lp.sunDisc === "#000000" ? "#fff6da" : Lp.sunDisc);
    discMat.opacity = 0.7;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(60, 95, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 3 * flick;
    this.bounce.color.set("#e8f0e0");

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
    // wind-blown flecks drift down and across
    for (const fl of this.flecks) {
      const fall = (tt * fl.speed * 0.08 + fl.ph * 0.37) % 1;
      fl.s.position.set(fl.bx + Math.sin(tt * 1.1 + fl.ph) * 0.8 + fall * 2.5, fl.by - fall * 3, fl.bz);
      fl.mat.rotation = tt * 1.2 * fl.speed + fl.ph;
      fl.mat.opacity = 0.9 * (1 - fall * 0.3);
    }
    // the sea never sits still: scroll the wave
    // texture slowly along the shore
    this.seaTexRef.offset.x = (tt * 0.008) % 1;
    this.seaTexRef.offset.y = (tt * 0.003) % 1;
    // steam rises off the hot coffee, fading as it climbs
    const steamCycle = (list: T.Sprite[]) => {
      for (let i = 0; i < list.length; i++) {
        const sp = list[i], cyc = (tt * 0.22 + i * 0.33) % 1;
        sp.position.y = 0.85 + i * 0.12 + cyc * 0.45;
        sp.position.x = Math.sin(tt * 0.8 + i * 2.1) * 0.06;
        (sp.material as T.SpriteMaterial).opacity = 0.35 * (1 - cyc);
        const sc3 = 0.3 + cyc * 0.25;
        sp.scale.set(sc3, sc3, 1);
      }
    };
    steamCycle(this.steamA);
    steamCycle(this.steamD);
    // ---- the coffee pools fill as the barista
    // blows: shot 1 starts the warung saucer
    // (0 → 0.5), shot 3 finishes it (0.5 → 1);
    // the table saucer fills in shot 4 (0 → 0.6)
    // and shot 8 (0.6 → 1). Every other shot the
    // pools hold their level.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    const setPool = (pool: T.Mesh, v: number) => {
      (pool.material as T.MeshBasicMaterial).opacity = v;
      const k = 0.4 + 0.6 * v;
      pool.scale.set(k, k, 1);
    };
    if (this.poolA) {
      const vA = id === 1 ? 0.5 * smooth(clamp01((u - 0.3) / 0.6))
        : id === 3 ? 0.5 + 0.5 * smooth(clamp01(u / 0.8))
        : id === 7 || id === 9 ? 1
        : 0;
      setPool(this.poolA, vA);
    }
    if (this.poolD) {
      const vD = id === 4 ? 0.6 * smooth(clamp01((u - 0.2) / 0.7))
        : id === 6 ? 0.6
        : id === 8 ? 0.6 + 0.4 * smooth(clamp01(u / 0.8))
        : 0;
      setPool(this.poolD, vD);
    }
    // ---- shot 5: the fisherman flips his cup —
    // the cup rotates 180° over u 0.3..0.6, then
    // stays flipped; every other shot: upright.
    if (this.flipCup) {
      const flip = id === 5 ? smooth(clamp01((u - 0.3) / 0.3)) : 0;
      this.flipCup.rotation.x = -Math.PI * flip;
    }
    // ---- shot 9: the fresh glass drops onto the
    // serving table over u 0.1..0.45, then stays;
    // hidden in every other shot.
    if (this.freshGlass) {
      const show = id === 9;
      this.freshGlass.visible = show;
      if (show) {
        const drop = smooth(clamp01((u - 0.1) / 0.35));
        this.freshGlass.position.y = 1.6 - 0.61 * drop;
      }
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
