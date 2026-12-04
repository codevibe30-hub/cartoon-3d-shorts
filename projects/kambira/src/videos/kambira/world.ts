// Kambira, Tana Toraja, as one three.js scene for
// the KAMBIRA short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, bright midday throughout. THE
// ANOMALY is the great tarra tree itself: a giant
// living trunk studded with black ijuk-fibre
// doors — the passiliran baby graves. Five sets
// along X: A the great tarra clearing (0), B the
// trunk-base close set (-30), C the tongkonan
// village path (+30), D the ritual tree with the
// bamboo ladder (+60), E the wide valley (+90).
// Every camera looks roughly -Z. Ground y = 0
// runs FAR past every camera (front apron +
// far slab — the Onsen world-edge lesson), and
// every wide foreground is dressed (buttress
// roots, rocks, bamboo fence, bushes).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, TREE_A, TREE_D, DOOR_D } from "./story";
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
// grass: layered greens with dry speckles
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#639a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 50 | 0},${135 + r() * 50 | 0},${50 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${140 + r() * 55 | 0},${175 + r() * 45 | 0},${75 + r() * 35 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 2 + r() * 7);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${168 + r() * 40 | 0},${150 + r() * 30 | 0},${96 + r() * 30 | 0},${0.15 + r() * 0.2})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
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
// tarra bark: grey-brown, deep vertical fissures,
// moss patches low, pale lichen dots — never flat
const barkTex = () => ctex("tarraBark", 512, 512, (g, r) => {
  g.fillStyle = "#6e563c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) {
    const v = r();
    g.fillStyle = v < 0.55 ? `rgba(${52 + r() * 26 | 0},${38 + r() * 20 | 0},${24 + r() * 14 | 0},${0.35 + r() * 0.35})` : `rgba(${140 + r() * 40 | 0},${112 + r() * 32 | 0},${78 + r() * 24 | 0},${0.2 + r() * 0.3})`;
    const x = r() * 512;
    g.fillRect(x, r() * 200 - 60, 2 + r() * 6, 90 + r() * 260);
  }
  for (let i = 0; i < 60; i++) { // moss low on the trunk (canvas bottom)
    g.fillStyle = `rgba(${70 + r() * 40 | 0},${120 + r() * 45 | 0},${52 + r() * 26 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 512, 400 + r() * 112, 8 + r() * 30, 4 + r() * 12, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(${196 + r() * 40 | 0},${198 + r() * 36 | 0},${168 + r() * 30 | 0},${0.12 + r() * 0.22})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// canopy leaves: layered greens, sunlit speckles
const leafTex = () => ctex("leafHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e6b34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${24 + r() * 30 | 0},${84 + r() * 44 | 0},${30 + r() * 22 | 0},${0.3 + r() * 0.35})` : `rgba(${84 + r() * 55 | 0},${156 + r() * 50 | 0},${58 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// ijuk: near-black palm fibre, vertical strands
// with a few pale fibres catching light
const ijukTex = () => ctex("ijukHD", 256, 256, (g, r) => {
  g.fillStyle = "#241a10"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const v = r();
    g.fillStyle = v < 0.7 ? `rgba(${10 + r() * 16 | 0},${8 + r() * 12 | 0},${5 + r() * 8 | 0},${0.4 + r() * 0.4})` : `rgba(${96 + r() * 40 | 0},${74 + r() * 30 | 0},${48 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    const x = r() * 256;
    g.fillRect(x, r() * 60 - 20, 1 + r() * 2.4, 60 + r() * 220);
  }
  g.fillStyle = "rgba(0,0,0,0.35)";
  for (let y = 30; y < 256; y += 56) g.fillRect(0, y, 256, 3);
});
// tongkonan carved wall: dark wood with red /
// black / cream geometric carving bands
const carveTex = () => ctex("carveHD", 512, 512, (g, r) => {
  g.fillStyle = "#4c3420"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${30 + r() * 26 | 0},${20 + r() * 18 | 0},${10 + r() * 10 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 6 + r() * 26);
  }
  const band = (y: number, h: number, cols: string[]) => {
    g.fillStyle = "#2a1c10"; g.fillRect(0, y, 512, h);
    for (let x = 0; x < 512; x += 42) {
      g.fillStyle = cols[(x / 42) % cols.length];
      g.beginPath(); g.moveTo(x + 4, y + h - 5); g.lineTo(x + 21, y + 5); g.lineTo(x + 38, y + h - 5); g.closePath(); g.fill();
    }
  };
  band(60, 52, ["#b03a2a", "#e8dcc0", "#181008"]);
  band(236, 52, ["#e8dcc0", "#b03a2a", "#181008"]);
  band(404, 52, ["#b03a2a", "#181008", "#e8dcc0"]);
  g.fillStyle = "rgba(232,220,192,0.85)";
  for (let x = 21; x < 512; x += 42) { g.beginPath(); g.arc(x, 160, 7, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x, 336, 7, 0, Math.PI * 2); g.fill(); }
});
// boat-roof shingles: dark rows of fibre thatch
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#3d342a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) {
    for (let i = 0; i < 90; i++) {
      const v = r();
      g.fillStyle = v < 0.5 ? `rgba(${22 + r() * 20 | 0},${18 + r() * 16 | 0},${12 + r() * 10 | 0},${0.3 + r() * 0.35})` : `rgba(${96 + r() * 36 | 0},${84 + r() * 30 | 0},${62 + r() * 22 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + r() * 10, 1 + r() * 3, 8 + r() * 14);
    }
    g.fillStyle = "rgba(12,9,6,0.55)"; g.fillRect(0, y + 16, 256, 2.4);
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
// forested hill: deep green canopy in UNEVEN
// masses (big soft blobs over fine speckle),
// dark gully streaks running downhill, and
// exposed rock/earth patches breaking through
// toward the summit (canvas top = cone top) —
// a uniform green wash reads as a plastic cone
const hillTex = () => ctex("hillHD", 512, 512, (g, r) => {
  g.fillStyle = "#3d7040"; g.fillRect(0, 0, 512, 512);
  // large uneven canopy masses
  for (let i = 0; i < 420; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 26 | 0},${84 + r() * 34 | 0},${34 + r() * 20 | 0},${0.16 + r() * 0.22})` : `rgba(${92 + r() * 48 | 0},${146 + r() * 46 | 0},${66 + r() * 30 | 0},${0.14 + r() * 0.2})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 15, 0, Math.PI * 2); g.fill();
  }
  // fine canopy speckle
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${34 + r() * 30 | 0},${92 + r() * 40 | 0},${38 + r() * 24 | 0},${0.25 + r() * 0.3})` : `rgba(${96 + r() * 46 | 0},${150 + r() * 44 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.28})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 8, 0, Math.PI * 2); g.fill();
  }
  // gullies: dark streaks running downhill
  // (canvas +y = downhill)
  for (let i = 0; i < 110; i++) {
    let x = r() * 512, y = r() * 300;
    g.strokeStyle = `rgba(${24 + r() * 18 | 0},${52 + r() * 22 | 0},${24 + r() * 14 | 0},${0.12 + r() * 0.16})`;
    g.lineWidth = 1.5 + r() * 3.5;
    g.beginPath(); g.moveTo(x, y);
    const len = 50 + r() * 130;
    for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 16; y += len / 4; g.lineTo(x, y); }
    g.stroke();
  }
  // exposed rock + earth breaking through,
  // denser toward the summit (canvas top)
  for (let i = 0; i < 300; i++) {
    const y = Math.pow(r(), 1.6) * 512;
    const v = r();
    g.fillStyle = v < 0.55 ? `rgba(${100 + r() * 40 | 0},${96 + r() * 36 | 0},${84 + r() * 30 | 0},${0.16 + r() * 0.26})` : `rgba(${122 + r() * 30 | 0},${98 + r() * 26 | 0},${66 + r() * 20 | 0},${0.14 + r() * 0.22})`;
    g.fillRect(r() * 512, y, 2 + r() * 8, 2 + r() * 5);
  }
  for (let i = 0; i < 30; i++) {
    const y = Math.pow(r(), 1.5) * 380;
    g.fillStyle = `rgba(${110 + r() * 34 | 0},${100 + r() * 30 | 0},${80 + r() * 24 | 0},${0.10 + r() * 0.14})`;
    g.beginPath(); g.arc(r() * 512, y, 7 + r() * 15, 0, Math.PI * 2); g.fill();
  }
});
// bamboo: green culm with pale node rings
const bambooTex = () => ctex("bambooHD", 128, 256, (g, r) => {
  g.fillStyle = "#5d9247"; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${40 + r() * 30 | 0},${100 + r() * 36 | 0},${44 + r() * 22 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 128, r() * 256, 1 + r() * 3, 8 + r() * 30);
  }
  g.fillStyle = "#cfe0b0";
  for (let y = 20; y < 256; y += 58) g.fillRect(0, y, 128, 5);
  g.fillStyle = "rgba(30,50,20,0.4)";
  for (let y = 25; y < 256; y += 58) g.fillRect(0, y, 128, 2);
});
// a single falling leaf (sprite)
const leafSpriteTex = () => ctex("leafSprite", 64, 64, (g) => {
  g.translate(32, 32); g.rotate(0.7);
  const gr = g.createLinearGradient(-16, 0, 16, 0);
  gr.addColorStop(0, "#7fae4e"); gr.addColorStop(1, "#4d7d35");
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#3a6128"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-17, 0); g.lineTo(17, 0); g.stroke();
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
  private sunCache = new Map<number, T.Vector3>();
  // set D ritual door: fresh panel (shot 5,
  // animated shut) + weathered panel (shot 9)
  private doorFresh!: T.Group;
  private doorOld!: T.Group;
  private doorBaseX = 0;
  private doorBaseRotY = 0;
  // set B sap run: bead + streak, animated in shot 8
  private sapBead!: T.Mesh;
  private sapStreak!: T.Mesh;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const grassM = lam2(rep(grassTex(), 5, 5), "#ffffff", { rough: 1 });
    const dirtM = lam2(rep(dirtTex(), 2, 6), "#ffffff", { rough: 1 });
    const barkM = lam2(rep(barkTex(), 2, 2), "#ffffff", { rough: 1 });
    const leafM = lam2(rep(leafTex(), 2, 2), "#ffffff", { rough: 1 });
    const ijukM = lam2(rep(ijukTex(), 1, 1), "#ffffff", { rough: 1 });
    const ijukOldM = lam2(rep(ijukTex(), 1, 1), "#8a7a68", { rough: 1 });
    const carveM = lam2(rep(carveTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const thatchM = lam2(rep(thatchTex(), 3, 1), "#ffffff", { rough: 1 });
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff", { rough: 1 });
    const hillM = lam2(rep(hillTex(), 3, 1), "#ffffff", { rough: 1 });
    const bambooM = lam2(rep(bambooTex(), 1, 3), "#ffffff", { rough: 0.8 });
    const woodDarkM = lam2(null, "#4a3826", { rough: 0.9 });
    const stoneM = lam2(rep(rockTex(), 2, 1), "#9a958a", { rough: 1 });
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

    // JAGGED MULTI-PEAK MASSIF (never a plain
    // cone): the first version only scaled each
    // spoke radially by an angle-only factor, so
    // every spoke stayed STRAIGHT and the
    // silhouette stayed a perfect triangle (the
    // bug Baginda Raja flagged, 4 Des). Now the
    // radial noise VARIES along the slope (spokes
    // wave in/out -> jagged silhouette), vertical
    // ridge noise steps the slope, and the summit
    // is SPLIT: ConeGeometry's apex is one vertex
    // per segment at the same point — pushing them
    // apart per-angle (angle recovered from uv.x)
    // tears the top into a crown of mini-peaks.
    // Facets recomputed flat; satellite peaks of
    // different heights fused at the base, offset
    // toward the camera side so the group reads
    // multi-peak from the front.
    const craggyCone = (rad: number, h: number, seed: number) => {
      const geo = new T.ConeGeometry(rad, h, 30, 9);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const t = THREE.MathUtils.clamp(v.y / h + 0.5, 0, 1); // 0 base, 1 summit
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
          // summit vertex: its own angle lives in
          // uv.x (three builds the cone with
          // x = r*sin(a), z = r*cos(a))
          const a = uv.getX(i) * Math.PI * 2;
          const push = rad * (0.10 + 0.07 * Math.sin(3 * a + seed) + 0.045 * Math.sin(8 * a + seed * 2.7));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.05 * Math.sin(5 * a + seed * 2.0) - 0.012), Math.cos(a) * push);
        }
      }
      const faceted = geo.toNonIndexed();
      faceted.computeVertexNormals();
      return faceted;
    };
    const hill = (parent: THREE.Object3D, x: number, z: number, rad: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r() * 3; parent.add(g);
      const main = new T.Mesh(craggyCone(rad, h, r() * 10), hillM);
      main.position.y = h / 2 - 1.5; main.castShadow = true; main.receiveShadow = true; g.add(main);
      const sat1 = new T.Mesh(craggyCone(rad * 0.62, h * 0.62, r() * 10), hillM);
      sat1.position.set(rad * 0.60, h * 0.31 - 1.5, rad * 0.10); sat1.rotation.y = r() * 3;
      sat1.castShadow = true; sat1.receiveShadow = true; g.add(sat1);
      const sat2 = new T.Mesh(craggyCone(rad * 0.5, h * 0.46, r() * 10), hillM);
      sat2.position.set(-rad * 0.62, h * 0.23 - 1.5, rad * 0.06); sat2.rotation.y = r() * 3;
      sat2.castShadow = true; sat2.receiveShadow = true; g.add(sat2);
      return g;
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
    // IJUK DOOR panel: a fibre slab that HUGS the
    // trunk surface (tucked 4 cm INTO the bark —
    // no floating gap, the Onsen lesson), framed
    // by a thin bark lip.
    const door = (parent: THREE.Object3D, tx: number, tz: number, rBot: number, rTop: number, trunkH: number, dx: number, dy: number, w: number, h: number, mat: THREE.Material, old = false) => {
      const rr = rBot + (rTop - rBot) * (dy / trunkH);
      const th = Math.asin(THREE.MathUtils.clamp(dx / rr, -0.9, 0.9));
      const g = new T.Group();
      g.position.set(tx + rr * Math.sin(th), dy, tz + rr * Math.cos(th) - 0.04);
      g.rotation.y = th;
      parent.add(g);
      const panel = new T.Mesh(new T.BoxGeometry(w, h, 0.09), mat);
      panel.castShadow = true; panel.receiveShadow = true; g.add(panel);
      // bark lip frame: top + sides, proud of the panel
      const lipT = new T.Mesh(new T.BoxGeometry(w + 0.16, 0.13, 0.13), barkM);
      lipT.position.set(0, h / 2 + 0.03, 0.02); g.add(lipT);
      for (const sx of [-1, 1]) {
        const lipS = new T.Mesh(new T.BoxGeometry(0.13, h + 0.1, 0.13), barkM);
        lipS.position.set(sx * (w / 2 + 0.03), 0, 0.02); g.add(lipS);
      }
      if (old) { // years later: bark has grown OVER the top lip
        const over = new T.Mesh(new T.BoxGeometry(w + 0.3, 0.3, 0.2), barkM);
        over.position.set(0, h / 2 + 0.1, 0.03); over.rotation.z = 0.04; g.add(over);
        const over2 = new T.Mesh(new T.BoxGeometry(0.26, h * 0.5, 0.18), barkM);
        over2.position.set(-(w / 2 + 0.06), -h * 0.18, 0.03); g.add(over2);
      }
      return g;
    };
    // THE TARRA: giant trunk with vertex-noise
    // bark, flared buttress roots, branches and a
    // layered canopy that sways. Doors stud the
    // front. Returns the group.
    const tarra = (parent: THREE.Object3D, x: number, z: number, s = 1, doors: [number, number, number, number][] = [], big = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const H = big ? 19 : 16, RB = big ? 3.1 : 2.6, RT = big ? 2.2 : 1.6;
      const geo = new T.CylinderGeometry(RT, RB, H, 24, 6);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const radNow = Math.hypot(v.x, v.z);
        if (radNow > 0.01) {
          const n = 0.05 * Math.sin(6 * th + x) + 0.035 * Math.sin(11 * th + z) + 0.05 * Math.sin(3 * th + v.y * 0.7);
          pos.setX(i, v.x * (1 + n)); pos.setZ(i, v.z * (1 + n));
        }
      }
      geo.computeVertexNormals();
      const trunk = new T.Mesh(geo, barkM);
      trunk.position.y = H / 2; trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
      // buttress roots: leaning bark wedges radiating out
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.35;
        const root = new T.Mesh(new T.BoxGeometry(0.55, 3.1, 1.7), barkM);
        const rd = RB * 0.92;
        root.position.set(Math.sin(a) * rd, 1.15, Math.cos(a) * rd);
        root.rotation.y = a; root.rotation.x = 0.5;
        root.castShadow = true; root.receiveShadow = true; g.add(root);
      }
      // branches + canopy blobs (swaying)
      const canopy = new T.Group(); canopy.position.y = H - 0.5; g.add(canopy);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.7;
        const br = new T.Mesh(new T.CylinderGeometry(0.16, 0.3, 3.6, 7), barkM);
        br.position.set(Math.sin(a) * 1.7, 1.1, Math.cos(a) * 1.7);
        br.rotation.z = Math.sin(a) * 0.9; br.rotation.x = -Math.cos(a) * 0.9;
        br.castShadow = true; canopy.add(br);
      }
      const blobs: [number, number, number, number][] = [[0, 3.1, 0, 3.4], [2.9, 2.2, 0.8, 2.5], [-2.8, 2.4, -0.6, 2.6], [1.2, 2.0, -2.4, 2.3], [-1.6, 2.1, 2.5, 2.2], [0.4, 4.3, -0.8, 2.6]];
      for (const [bx, by, bz, br2] of blobs) {
        const b = new T.Mesh(new T.IcosahedronGeometry(br2, 1), leafM);
        b.position.set(bx, by, bz); b.scale.y = 0.72;
        b.castShadow = true; canopy.add(b);
      }
      this.sways.push({ g: canopy, ph: r() * 6.28, amp: 0.016 });
      for (const [dx, dy, w, h] of doors) door(g, 0, 0, RB, RT, H, dx, dy, w, h, ijukM);
      return g;
    };
    // TONGKONAN: stone base, carved walls, the
    // great boat roof with upswept ends, buffalo
    // horns on the front gable
    const tongkonan = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(4.6, 0.9, 3.4), stoneM);
      base.position.y = 0.45; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const body = new T.Mesh(new T.BoxGeometry(4.2, 1.9, 3.0), carveM);
      body.position.y = 1.85; body.castShadow = true; body.receiveShadow = true; g.add(body);
      // the boat roof: two long slopes + a ridge
      // beam whose ends sweep UP
      for (const sz of [-1, 1]) {
        const slope = new T.Mesh(new T.BoxGeometry(6.4, 0.14, 2.3), thatchM);
        slope.position.set(0, 3.6, sz * 0.95); slope.rotation.x = sz * 0.62;
        slope.castShadow = true; g.add(slope);
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 7.6, 8), woodDarkM);
      ridge.rotation.z = Math.PI / 2; ridge.position.y = 4.28; g.add(ridge);
      for (const sx of [-1, 1]) {
        const tip = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 1.5, 7), woodDarkM);
        tip.position.set(sx * 3.95, 4.62, 0); tip.rotation.z = sx * -0.7; g.add(tip);
      }
      // door + small window on the front; a pair
      // of tapered horn posts sweep up from the
      // gable post (the tongkonan buffalo horns)
      const dr = new T.Mesh(new T.BoxGeometry(0.8, 1.3, 0.07), woodDarkM);
      dr.position.set(-0.9, 1.55, 1.52); g.add(dr);
      const win = new T.Mesh(new T.PlaneGeometry(0.6, 0.6), basic("#ffd98f"));
      win.position.set(1.1, 2.1, 1.53); g.add(win);
      const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 2.6, 7), woodDarkM);
      post.position.set(0, 2.6, 1.62); g.add(post);
      for (const sx of [-1, 1]) {
        const horn = new T.Mesh(new T.CylinderGeometry(0.035, 0.075, 1.05, 7), woodDarkM);
        horn.position.set(sx * 0.3, 4.15, 1.62); horn.rotation.z = sx * -0.62; horn.rotation.x = -0.15;
        g.add(horn);
      }
      return g;
    };
    // BAMBOO cluster: culms of varied height +
    // leaf tufts, swaying
    const bamboo = (parent: THREE.Object3D, x: number, z: number, n = 5, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < n; i++) {
        const cx2 = rr2(-0.9, 0.9), cz2 = rr2(-0.9, 0.9), h = rr2(5, 8.5);
        const culm = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, h, 8), bambooM);
        culm.position.set(cx2, h / 2, cz2); culm.rotation.z = rr2(-0.04, 0.04);
        culm.castShadow = true; g.add(culm);
        const tuft = new T.Mesh(new T.IcosahedronGeometry(rr2(0.9, 1.4), 1), leafM);
        tuft.position.set(cx2, h + 0.3, cz2); tuft.scale.y = 0.6; tuft.castShadow = true; g.add(tuft);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // leafy shade tree (smaller than the tarra)
    const leafyTree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.22, 0.38, 3.4, 9), barkM);
      trunk.position.y = 1.7; trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.y = 3.4; g.add(crown);
      for (const [bx, by, bz, br2] of [[0, 0.9, 0, 1.9], [1.3, 0.4, 0.4, 1.4], [-1.2, 0.5, -0.3, 1.5]] as const) {
        const b = new T.Mesh(new T.IcosahedronGeometry(br2, 1), leafM);
        b.position.set(bx, by, bz); b.scale.y = 0.75; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.022 });
      return g;
    };
    // FALLING LEAF sprites drifting down through a set
    const leafTexS = leafSpriteTex();
    const leaf = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: leafTexS, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size * 0.6, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.leaves.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---------- GROVE SET builder (A..E) ----------
    // Sets keyed by LOCATION + ROLE: A tree,
    // B trunk, C village, D ritual, E valley.
    const groveSet = (cx: number, role: "tree" | "trunk" | "village" | "ritual" | "valley") => {
      const si = role === "trunk" ? 1 : role === "village" ? 2 : role === "ritual" ? 3 : role === "valley" ? 4 : 0;
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground: near bank + front apron (to
      // z +53) + far slab (to z -97) — the ground
      // runs FAR past every camera position, so
      // no world edge can ever enter a frame
      const bank = new T.Mesh(new T.BoxGeometry(34, 0.5, 14), grassM);
      bank.position.set(0, -0.25, 0); bank.receiveShadow = true; g.add(bank);
      const apronM = lam2(rep(grassTex(), 7, 20), "#ffffff", { rough: 1 });
      const apron = new T.Mesh(new T.BoxGeometry(40, 0.5, 47), apronM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      const far = new T.Mesh(new T.BoxGeometry(34, 0.5, 32), grassM);
      far.position.set(0, -0.25, -22); far.receiveShadow = true; g.add(far);
      const far2M = lam2(rep(grassTex(), 12, 22), "#ffffff", { rough: 1 });
      const far2 = new T.Mesh(new T.BoxGeometry(68, 0.5, 54), far2M);
      far2.position.set(0, -0.25, -70); far2.receiveShadow = true; g.add(far2);
      // the dirt path running to the tree / through the village
      const path = new T.Mesh(new T.BoxGeometry(2.6, 0.06, 30), dirtM);
      path.position.set(role === "village" ? 0 : -0.4, 0.03, -2); path.receiveShadow = true; g.add(path);
      // forested hills behind + flanking
      hill(g, -17, -34, 13, 10); hill(g, 18, -32, 12, 9);
      hill(g, -16, 6, 10, 7); hill(g, 17, 9, 11, 7.5);
      // FOREGROUND DRESSING near the centre line:
      // rocks + bushes inside the wide cameras'
      // visible band — no empty lower frame
      rock(g, -2.2, 5.4, 0.8); rock(g, 2.6, 6.4, 0.65); rock(g, -3.4, 7.8, 0.55);
      const bush = (x: number, z: number, s: number) => {
        const b = new T.Mesh(new T.IcosahedronGeometry(s, 1), leafM);
        b.position.set(x, s * 0.55, z); b.scale.y = 0.7; b.castShadow = true; b.receiveShadow = true; g.add(b);
      };
      bush(3.4, 4.6, 0.85); bush(-3.9, 3.9, 0.7); bush(1.8, 8.6, 0.95);
      // a low bamboo fence flanking the path
      for (const fx of [-2.1, 1.7]) {
        for (let fz = 2.5; fz <= 9.5; fz += 1.75) {
          const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.95, 7), bambooM);
          post.position.set(fx + (fx < 0 ? -0.4 : 0.6), 0.47, fz); post.castShadow = true; g.add(post);
        }
        const rail = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 7.4, 7), bambooM);
        rail.rotation.x = Math.PI / 2;
        rail.position.set(fx + (fx < 0 ? -0.4 : 0.6), 0.78, 6); g.add(rail);
      }
      leafyTree(g, -11, -6, 1.1); leafyTree(g, 12.5, -9, 1.3);
      bamboo(g, 10.5, -3, 5, 1); bamboo(g, -12, -12, 6, 1.1);

      if (role === "tree") {
        // THE GREAT TARRA: four ijuk doors up its
        // trunk + a tongkonan behind-left
        tarra(g, TREE_A[0], TREE_A[1], 1, [[-0.5, 1.35, 0.55, 0.8], [0.45, 2.25, 0.5, 0.75], [-0.2, 3.15, 0.55, 0.8], [0.3, 4.2, 0.45, 0.7]]);
        tongkonan(g, -11.5, -19, 1.05, 0.35);
        for (let i = 0; i < 10; i++) leaf(g, si, rr2(-6, 6), rr2(2, 10), rr2(-12, 2), rr2(0.22, 0.4));
      }
      if (role === "trunk") {
        // THE CLOSE TRUNK: a tarra so big its base
        // fills the frame; one large door at eye
        // level + a smaller one higher; the sap
        // run below the big door
        tarra(g, 0, -9, 1, [[0.35, 2.9, 0.5, 0.75]], true);
        this.doorFresh = door(g, 0, -9, 3.1, 2.2, 19, -0.4, 1.7, 0.62, 0.88, ijukM);
        this.doorOld = door(g, 0, -9, 3.1, 2.2, 19, -0.4, 1.7, 0.62, 0.88, ijukM); // unused in B; hidden below
        this.doorOld.visible = false;
        // the sap run: a pale streak + bead on the
        // bark under the door (animated in shot 8).
        // Local coords: set B group sits at x -30,
        // so world x -29.1 = local 0.9; the trunk
        // surface at that offset is z ≈ -6.1, so
        // the streak/bead sit half-embedded in it.
        const streak = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.85, 7), basic("#f2ead2"));
        streak.position.set(0.9, 1.05, -6.03);
        g.add(streak);
        this.sapStreak = streak;
        const bead = new T.Mesh(new T.SphereGeometry(0.075, 10, 8), basic("#f7efdb"));
        bead.position.set(0.9, 1.42, -5.99);
        g.add(bead);
        this.sapBead = bead;
      }
      if (role === "village") {
        // TONGKONAN VILLAGE: houses flanking the
        // path, a carved gate post, granary
        tongkonan(g, -8.5, -13, 1.1, 0.5);
        tongkonan(g, 9, -16, 1.2, -0.4);
        tongkonan(g, -10, -24, 0.95, 0.9);
        bamboo(g, 7.5, -5, 6, 1.15);
        for (let i = 0; i < 5; i++) leaf(g, si, rr2(-5, 5), rr2(2, 8), rr2(-10, 2), rr2(0.2, 0.34));
      }
      if (role === "ritual") {
        // THE RITUAL TREE: the tarra + bamboo
        // ladder leaning to the door spot; the
        // animated fresh door + the weathered one
        tarra(g, TREE_D[0], TREE_D[1], 1, [[-0.7, 1.5, 0.5, 0.75], [0.75, 4.3, 0.45, 0.7]]);
        // the dark hole behind the door (flush on
        // the trunk surface at the door spot)
        const hole = new T.Mesh(new T.CircleGeometry(0.34, 18), basic("#120c06"));
        hole.position.set(DOOR_D[0], DOOR_D[1], DOOR_D[2] + 0.02);
        hole.scale.set(0.85, 1.25, 1);
        g.add(hole);
        this.doorFresh = door(g, TREE_D[0], TREE_D[1], 2.6, 1.6, 16, DOOR_D[0], DOOR_D[1], 0.58, 0.85, ijukM);
        this.doorOld = door(g, TREE_D[0], TREE_D[1], 2.6, 1.6, 16, DOOR_D[0], DOOR_D[1], 0.58, 0.85, ijukOldM, true);
        this.doorOld.visible = false;
        this.doorBaseX = this.doorFresh.position.x;
        this.doorBaseRotY = this.doorFresh.rotation.y;
        // the bamboo ladder: two poles + rungs,
        // leaning from the ground up to the door
        const ladder = new T.Group(); ladder.position.set(DOOR_D[0] + 0.15, 0, DOOR_D[2] + 1.03); ladder.rotation.x = -0.48; g.add(ladder);
        for (const sx of [-0.32, 0.32]) {
          const pole = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 4.4, 8), bambooM);
          pole.position.set(sx, 2.2, 0); pole.castShadow = true; ladder.add(pole);
        }
        for (let ry = 0.5; ry <= 4.1; ry += 0.52) {
          const rung = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.72, 7), bambooM);
          rung.rotation.z = Math.PI / 2; rung.position.set(0, ry, 0.02); ladder.add(rung);
        }
        for (let i = 0; i < 8; i++) leaf(g, si, rr2(-5, 5), rr2(2, 9), rr2(-11, 1), rr2(0.22, 0.38));
      }
      if (role === "valley") {
        // THE WIDE VALLEY: the tarra small in a
        // layered landscape, a tongkonan far left
        tarra(g, 0, -15, 0.95, [[0.3, 2.0, 0.5, 0.75]]);
        tongkonan(g, -10.5, -18, 0.9, 0.4);
        hill(g, -20, -44, 16, 12); hill(g, 21, -42, 15, 11);
        for (let i = 0; i < 8; i++) leaf(g, si, rr2(-6, 6), rr2(2, 9), rr2(-12, 2), rr2(0.22, 0.38));
      }
      return g;
    };

    groveSet(0, "tree");
    groveSet(-30, "trunk");
    groveSet(30, "village");
    groveSet(60, "ritual");
    groveSet(90, "valley");

    // drifting clouds — layered white puffs
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    for (let i = 0; i < 9; i++) {
      const sm = new T.SpriteMaterial({ map: cloudDayT, transparent: true, depthWrite: false, opacity: 0.55, color: "#ffffff" });
      const s = new T.Sprite(sm);
      const w = rr2(20, 38);
      s.scale.set(w, w * 0.45, 1);
      s.position.set(rr2(-60, 220), rr2(16, 30), rr2(-52, -34));
      this.group.add(s);
      this.clouds.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.8, 1.6), w });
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
    // leaves flutter down through the grove sets
    for (const lf of this.leaves) {
      const fall = (tt * lf.speed * 0.16 + lf.ph * 0.37) % 1;
      lf.s.position.set(lf.bx + Math.sin(tt * 1.3 + lf.ph) * 0.9, lf.by - fall * 9, lf.bz);
      lf.mat.rotation = tt * 1.7 * lf.speed + lf.ph;
      lf.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // ---- set D door: shot 5 seals it shut over
    // u 0.45..0.8 (it starts swung open beside the
    // hole); shot 9 shows the WEATHERED door
    // instead; every other view: fresh door shut.
    {
      const u5 = id === 5 ? clamp01((f - s.a) / Math.max(1, s.b - s.a)) : 1;
      const open = id === 5 ? 1 - smooth(clamp01((u5 - 0.45) / 0.35)) : 0;
      this.doorFresh.visible = id !== 9;
      this.doorOld.visible = id === 9;
      if (this.doorFresh.visible) {
        // swing the panel open around its lip:
        // rotate out + shift sideways while open
        // (positions are LOCAL to set D's group —
        // the base transform was recorded at build)
        this.doorFresh.rotation.y = this.doorBaseRotY + open * 0.85;
        this.doorFresh.position.x = this.doorBaseX - open * 0.55;
      }
    }
    // ---- set B sap: in shot 8 the bead swells
    // and slides down the streak as u runs
    if (this.sapBead && this.sapStreak) {
      const u8 = id === 8 ? clamp01((f - s.a) / Math.max(1, s.b - s.a)) : 0;
      const slide = id === 8 ? smooth(clamp01((u8 - 0.25) / 0.7)) : 0;
      this.sapBead.position.y = 1.42 - slide * 0.55;
      const bs = 1 + 0.5 * Math.sin(Math.min(1, u8 * 1.2) * Math.PI);
      this.sapBead.scale.set(bs, bs * (1 + slide * 0.6), bs);
      this.sapStreak.scale.y = 0.6 + slide * 0.8;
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
