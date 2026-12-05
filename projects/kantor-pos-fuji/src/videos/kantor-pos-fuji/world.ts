// Kantor Pos Fuji, as one three.js scene for
// the KANTOR POS FUJI short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, bright summer midday throughout.
// THE ANOMALY is the tiny wooden post office hut
// on the crater rim: Japan's highest post office
// (3,776 m), open only ~42 days a year. Five
// sets along X: A the summit post office (0), B
// the switchback trail with the mail crawler
// (-30), C the 5th-station plaza (+30), D the
// counter close set (+60), E the wide Fuji vista
// (+90). Every camera looks roughly -Z. Ground
// y = 0 runs FAR past every camera (front apron
// + far slab — the Onsen world-edge lesson), and
// every wide foreground is dressed (red scree
// rocks, chain posts, bushes, signboards).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, HUT_A, HUT_D_Z, STAMP_D, CRAWLER_B } from "./story";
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
// volcanic scree: red-brown gravel, dark lava
// chunks + pale ash speckles — never flat
const screeTex = () => ctex("screeHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a5a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${110 + r() * 50 | 0},${66 + r() * 36 | 0},${48 + r() * 26 | 0},${0.25 + r() * 0.35})` : `rgba(${168 + r() * 50 | 0},${120 + r() * 40 | 0},${88 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(${52 + r() * 26 | 0},${38 + r() * 20 | 0},${30 + r() * 16 | 0},${0.3 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 6, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(${196 + r() * 36 | 0},${180 + r() * 30 | 0},${160 + r() * 26 | 0},${0.14 + r() * 0.22})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// Fuji cone skin: snow cap at the canvas top
// (= cone apex) with a jagged lower edge,
// red-brown scree below, dark lava streaks
// running downhill — the snow HUGS the slope
// because it IS the texture, never a floating cap
const fujiTex = () => ctex("fujiHD", 512, 512, (g, r) => {
  g.fillStyle = "#7d4f3c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${100 + r() * 44 | 0},${60 + r() * 30 | 0},${44 + r() * 22 | 0},${0.25 + r() * 0.3})` : `rgba(${150 + r() * 46 | 0},${104 + r() * 34 | 0},${76 + r() * 26 | 0},${0.2 + r() * 0.28})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 6);
  }
  // lava streaks running downhill (canvas +y)
  for (let i = 0; i < 90; i++) {
    let x = r() * 512, y = 90 + r() * 200;
    g.strokeStyle = `rgba(${40 + r() * 22 | 0},${28 + r() * 16 | 0},${22 + r() * 12 | 0},${0.14 + r() * 0.18})`;
    g.lineWidth = 2 + r() * 4;
    g.beginPath(); g.moveTo(x, y);
    const len = 60 + r() * 140;
    for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 18; y += len / 4; g.lineTo(x, y); }
    g.stroke();
  }
  // snow cap: jagged lower edge, blue shadow
  // speckles, a few scree flecks showing through
  const edge = (x: number) => 78 + 26 * Math.sin(x * 0.045 + 1.2) + 14 * Math.sin(x * 0.11 + 4.0) + 8 * Math.sin(x * 0.23);
  g.fillStyle = "#f4f7fb";
  g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0);
  for (let x = 512; x >= 0; x -= 8) g.lineTo(x, edge(x));
  g.closePath(); g.fill();
  for (let i = 0; i < 500; i++) {
    const x = r() * 512, y = r() * 90;
    g.fillStyle = `rgba(${190 + r() * 40 | 0},${205 + r() * 30 | 0},${228 + r() * 20 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.arc(x, y, 1 + r() * 4, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 120; i++) {
    const x = r() * 512, y = 60 + r() * 40;
    g.fillStyle = `rgba(${120 + r() * 30 | 0},${84 + r() * 24 | 0},${62 + r() * 18 | 0},${0.2 + r() * 0.25})`;
    g.fillRect(x, y, 2 + r() * 5, 1 + r() * 3);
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
// hut planks: weathered cedar boards, dark gaps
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
// metal roof: dark blue-grey with seam lines
const roofTex = () => ctex("roofHD", 256, 256, (g, r) => {
  g.fillStyle = "#3d4a58"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    g.fillStyle = "rgba(16,20,26,0.6)"; g.fillRect(x, 0, 3, 256);
    g.fillStyle = "rgba(120,140,160,0.25)"; g.fillRect(x + 3, 0, 2, 256);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(${90 + r() * 40 | 0},${104 + r() * 36 | 0},${120 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 3);
  }
});
// Japan Post sign: white board, red border, the
// 〒 postal mark drawn geometrically (no font
// dependency) + "POST" underneath
const postSignTex = () => ctex("postSign", 256, 256, (g) => {
  g.fillStyle = "#f7f4ec"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#c0392b"; g.lineWidth = 12; g.strokeRect(10, 10, 236, 236);
  // the 〒 mark: top bar, stem, crossbar
  g.strokeStyle = "#c0392b"; g.lineCap = "round";
  g.lineWidth = 22; g.beginPath(); g.moveTo(68, 62); g.lineTo(188, 62); g.stroke();
  g.lineWidth = 20; g.beginPath(); g.moveTo(128, 62); g.lineTo(128, 168); g.stroke();
  g.lineWidth = 20; g.beginPath(); g.moveTo(78, 118); g.lineTo(178, 118); g.stroke();
  g.fillStyle = "#c0392b";
  g.font = "bold 44px sans-serif"; g.textAlign = "center";
  g.fillText("POST", 128, 224);
});
// the pictorial postmark: red Fuji triangle with
// a snow cap + "3776m" — the stamp that only
// exists at the summit
const postmarkTex = () => ctex("postmark", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#b03a2a"; g.fillStyle = "#b03a2a"; g.lineWidth = 7; g.lineJoin = "round";
  g.beginPath(); g.moveTo(28, 178); g.lineTo(128, 58); g.lineTo(228, 178); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(108, 82); g.lineTo(128, 58); g.lineTo(148, 82); g.lineTo(138, 96); g.lineTo(118, 96); g.closePath(); g.fill();
  g.font = "bold 34px sans-serif"; g.textAlign = "center";
  g.fillText("3776m", 128, 226);
  g.font = "bold 22px sans-serif";
  g.fillText("MT. FUJI", 128, 40);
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
// alpine scrub: dark green low bushes
const scrubTex = () => ctex("scrubHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e5230"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${24 + r() * 30 | 0},${84 + r() * 44 | 0},${30 + r() * 22 | 0},${0.3 + r() * 0.35})` : `rgba(${84 + r() * 55 | 0},${156 + r() * 50 | 0},${58 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// a single wind-blown dust / snow fleck sprite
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
  // set A hut door (shot 9 closes it for the
  // season) + set D stamp press (shot 8) + the
  // set B mail crawler (shot 5)
  private hutDoor!: T.Group;
  private hutDoorBaseX = 0;
  private hutDoorBaseRotY = 0;
  private stampHead!: T.Group;
  private stampMark!: T.Mesh;
  private crawler!: T.Group;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const screeM = lam2(rep(screeTex(), 5, 5), "#ffffff", { rough: 1 });
    const dirtM = lam2(rep(dirtTex(), 2, 6), "#ffffff", { rough: 1 });
    const fujiM = lam2(rep(fujiTex(), 2, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const roofM = lam2(rep(roofTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff", { rough: 1 });
    const scrubM = lam2(rep(scrubTex(), 2, 2), "#ffffff", { rough: 1 });
    const woodDarkM = lam2(null, "#4a3826", { rough: 0.9 });
    const stoneM = lam2(rep(rockTex(), 2, 1), "#9a958a", { rough: 1 });
    const postRedM = lam2(null, "#c0392b", { rough: 0.7 });
    const crawlerYellowM = lam2(null, "#e8a13a", { rough: 0.8 });
    const trackM = lam2(rep(rockTex(), 1, 1), "#3a3a3e", { rough: 1 });
    const sackM = lam2(null, "#b59a6a", { rough: 1 });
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
    // THE FUJI CONE: craggy volcanic cone with the
    // snow-cap texture hugging its slopes, plus a
    // crater bowl at the top (dark disc sunk just
    // below the rim) — never a smooth cone.
    const fujiCone = (parent: THREE.Object3D, x: number, z: number, rad: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r() * 3; parent.add(g);
      const main = new T.Mesh(craggyCone(rad, h, r() * 10), fujiM);
      main.position.y = h / 2 - 1.5; main.castShadow = true; main.receiveShadow = true; g.add(main);
      const crater = new T.Mesh(new T.CircleGeometry(rad * 0.16, 20), basic("#2a1c14"));
      crater.rotation.x = -Math.PI / 2; crater.position.y = h - 1.6; g.add(crater);
      const rimRing = new T.Mesh(new T.TorusGeometry(rad * 0.17, rad * 0.045, 8, 24), rockM);
      rimRing.rotation.x = Math.PI / 2; rimRing.position.y = h - 1.55; rimRing.castShadow = true; g.add(rimRing);
      return g;
    };
    // THE POST OFFICE HUT: weathered cedar walls,
    // dark metal roof, the red 〒 sign above the
    // door, a warm counter window, the red mailbox
    // beside the door. Returns the group; the door
    // panel is returned via onDoor for shot 9.
    const postHut = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, onDoor?: (d: T.Group) => void) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(4.4, 2.6, 3.6), woodM);
      body.position.y = 1.3; body.castShadow = true; body.receiveShadow = true; g.add(body);
      for (const sz of [-1, 1]) {
        const slope = new T.Mesh(new T.BoxGeometry(5.4, 0.12, 2.5), roofM);
        slope.position.set(0, 3.35, sz * 1.05); slope.rotation.x = sz * 0.55;
        slope.castShadow = true; g.add(slope);
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 5.6, 8), woodDarkM);
      ridge.rotation.z = Math.PI / 2; ridge.position.y = 3.95; g.add(ridge);
      // the 〒 sign board above the door
      const sign = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshLambertMaterial({ map: postSignTex() }));
      sign.position.set(0, 2.85, 1.83); g.add(sign);
      // door (swings in shot 9) + counter window
      const door = new T.Group(); door.position.set(-0.85, 1.05, 1.82); g.add(door);
      const panel = new T.Mesh(new T.BoxGeometry(1.0, 2.0, 0.09), woodDarkM);
      panel.castShadow = true; door.add(panel);
      const knob = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), basic("#d8c890"));
      knob.position.set(0.36, 0, 0.07); door.add(knob);
      if (onDoor) onDoor(door);
      const win = new T.Mesh(new T.PlaneGeometry(1.1, 0.8), basic("#ffd98f"));
      win.position.set(1.05, 1.55, 1.83); g.add(win);
      const winFrame = new T.Mesh(new T.BoxGeometry(1.3, 1.0, 0.06), woodDarkM);
      winFrame.position.set(1.05, 1.55, 1.81); g.add(winFrame);
      // the red mailbox beside the door, slot on top
      const box = new T.Mesh(new T.BoxGeometry(0.62, 0.85, 0.5), postRedM);
      box.position.set(2.0, 0.55, 1.95); box.castShadow = true; g.add(box);
      const boxTop = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 0.5, 12, 1, false, 0, Math.PI), postRedM);
      boxTop.rotation.z = Math.PI / 2; boxTop.rotation.y = Math.PI / 2; boxTop.position.set(2.0, 0.98, 1.95); g.add(boxTop);
      const slot = new T.Mesh(new T.BoxGeometry(0.4, 0.05, 0.1), basic("#1c1410"));
      slot.position.set(2.0, 0.86, 2.18); g.add(slot);
      // mail sacks piled by the wall
      for (let i = 0; i < 3; i++) {
        const sack = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), sackM);
        sack.scale.set(1, 0.75, 0.9);
        sack.position.set(-2.35 + (i % 2) * 0.5, 0.26 + Math.floor(i / 2) * 0.45, 1.95 + (i % 2) * 0.15);
        sack.castShadow = true; g.add(sack);
      }
      return g;
    };
    // TORII: vermillion shrine gate
    const torii = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      for (const sx of [-1, 1]) {
        const pillar = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 3.4, 10), postRedM);
        pillar.position.set(sx * 1.5, 1.7, 0); pillar.castShadow = true; g.add(pillar);
      }
      const top = new T.Mesh(new T.BoxGeometry(4.4, 0.28, 0.34), postRedM);
      top.position.y = 3.5; top.castShadow = true; g.add(top);
      const second = new T.Mesh(new T.BoxGeometry(3.6, 0.2, 0.26), postRedM);
      second.position.y = 2.95; g.add(second);
      const strut = new T.Mesh(new T.BoxGeometry(0.18, 0.7, 0.2), postRedM);
      strut.position.y = 3.22; g.add(strut);
      return g;
    };
    // STELE: the "highest point in Japan" stone
    const stele = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(0.9, 2.6, 0.35), stoneM);
      slab.position.y = 1.3; slab.rotation.z = 0.02; slab.castShadow = true; slab.receiveShadow = true; g.add(slab);
      const cap = new T.Mesh(new T.BoxGeometry(1.0, 0.22, 0.42), stoneM);
      cap.position.y = 2.68; g.add(cap);
      const plinth = new T.Mesh(new T.BoxGeometry(1.3, 0.35, 0.8), stoneM);
      plinth.position.y = 0.18; g.add(plinth);
      return g;
    };
    // THE MAIL CRAWLER: tracked bulldozer hauling
    // the mail sacks down the mountain — chunky,
    // yellow, treaded tracks, sacks on the bed.
    const crawler = (parent: THREE.Object3D) => {
      const g = new T.Group(); parent.add(g);
      for (const sx of [-1, 1]) {
        const track = new T.Mesh(new T.BoxGeometry(0.55, 0.7, 2.6), trackM);
        track.position.set(sx * 0.85, 0.35, 0); track.castShadow = true; g.add(track);
      }
      const body = new T.Mesh(new T.BoxGeometry(1.9, 0.75, 2.4), crawlerYellowM);
      body.position.y = 1.05; body.castShadow = true; g.add(body);
      const cab = new T.Mesh(new T.BoxGeometry(1.1, 0.9, 1.1), crawlerYellowM);
      cab.position.set(-0.3, 1.85, -0.45); cab.castShadow = true; g.add(cab);
      const cabWin = new T.Mesh(new T.PlaneGeometry(0.8, 0.6), basic("#9fc4de"));
      cabWin.position.set(-0.3, 1.9, 0.12); g.add(cabWin);
      const stack = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.8, 8), basic("#2a2a2e"));
      stack.position.set(0.55, 1.8, -0.7); g.add(stack);
      for (let i = 0; i < 4; i++) {
        const sack = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), sackM);
        sack.scale.set(1, 0.7, 0.9);
        sack.position.set(-0.4 + (i % 2) * 0.75, 1.62 + Math.floor(i / 2) * 0.42, 0.75);
        sack.castShadow = true; g.add(sack);
      }
      return g;
    };
    // SIGNBOARD: trailhead board with the Fuji
    // mark + "5TH STATION" (Latin text only)
    const signboard = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      for (const sx of [-1, 1]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 2.2, 7), woodDarkM);
        post.position.set(sx * 0.85, 1.1, 0); post.castShadow = true; g.add(post);
      }
      const boardTex = ctex("stationSign", 256, 192, (gg) => {
        gg.fillStyle = "#f7f4ec"; gg.fillRect(0, 0, 256, 192);
        gg.strokeStyle = "#3a3230"; gg.lineWidth = 8; gg.strokeRect(6, 6, 244, 180);
        gg.fillStyle = "#b03a2a";
        gg.beginPath(); gg.moveTo(48, 130); gg.lineTo(128, 52); gg.lineTo(208, 130); gg.closePath(); gg.fill();
        gg.fillStyle = "#f4f7fb";
        gg.beginPath(); gg.moveTo(112, 70); gg.lineTo(128, 52); gg.lineTo(144, 70); gg.lineTo(136, 82); gg.lineTo(120, 82); gg.closePath(); gg.fill();
        gg.fillStyle = "#3a3230"; gg.font = "bold 26px sans-serif"; gg.textAlign = "center";
        gg.fillText("5TH STATION", 128, 168);
      });
      const board = new T.Mesh(new T.PlaneGeometry(2.0, 1.5), new T.MeshLambertMaterial({ map: boardTex }));
      board.position.y = 1.9; board.castShadow = true; g.add(board);
      return g;
    };
    // chain posts along the trail: short posts +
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
    const fujiSet = (cx: number, role: "summit" | "trail" | "station" | "counter" | "vista") => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground: a long scree slab + a front apron +
      // a far slab — nothing ends inside any camera
      const slab = new T.Mesh(new T.BoxGeometry(40, 0.5, 220), screeM);
      slab.position.set(0, -0.25, -60); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), screeM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      const far = new T.Mesh(new T.BoxGeometry(140, 0.5, 100), screeM);
      far.position.set(0, -0.25, -190); far.receiveShadow = true; g.add(far);
      const scrubBush = (x: number, z: number, s: number) => {
        const b = new T.Mesh(new T.SphereGeometry(0.9, 10, 8), scrubM);
        b.scale.set(s, s * 0.55, s); b.position.set(x, 0.35 * s, z);
        b.castShadow = true; b.receiveShadow = true; g.add(b);
      };
      const pine = (x: number, z: number, s = 1) => {
        const pg = new T.Group(); pg.position.set(x, 0, z); pg.scale.setScalar(s); g.add(pg);
        const trunk = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 1.4, 7), woodDarkM);
        trunk.position.y = 0.7; trunk.castShadow = true; pg.add(trunk);
        const canopy = new T.Group(); canopy.position.y = 1.2; pg.add(canopy);
        const c1 = new T.Mesh(new T.ConeGeometry(1.25, 1.9, 8), scrubM);
        c1.position.y = 0.9; c1.castShadow = true; canopy.add(c1);
        const c2 = new T.Mesh(new T.ConeGeometry(0.9, 1.5, 8), scrubM);
        c2.position.y = 1.9; c2.castShadow = true; canopy.add(c2);
        this.sways.push({ g: canopy, ph: r() * 6.28, amp: 0.02 });
        return pg;
      };
      const mound = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), scrubM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      if (role === "summit") {
        postHut(g, HUT_A[0], HUT_A[1], 1, 0, (d) => { this.hutDoor = d; this.hutDoorBaseX = d.position.x; this.hutDoorBaseRotY = d.rotation.y; });
        torii(g, -6.5, -15, 1, 0.2);
        stele(g, 5.5, -14, 1);
        chainRun(g, -3, -6, -8.5, 2.5, 5);
        rock(g, -8.5, 4.5, 1.4); rock(g, 8.2, 5.5, 1.1); rock(g, -4.2, 7.5, 0.8); rock(g, 5.5, 8, 0.9);
        rock(g, -10.5, -2, 1.0); rock(g, 10.8, -3, 1.2);
        scrubBush(-7.5, -8, 1.2); scrubBush(7.8, -9.5, 1.0); scrubBush(-3.5, 9, 0.9);
        fujiCone(g, -26, -58, 13, 7.5); fujiCone(g, 28, -62, 15, 8.5);
      } else if (role === "trail") {
        fujiCone(g, 0, -48, 30, 24);
        // switchback dirt path zigzagging down the slope
        const segs: [number, number, number, number][] = [[-7, -9, 7, -5], [7, -5, -7, -1], [-7, -1, 7, 3]];
        for (const [x0, z0, x1, z1] of segs) {
          const len = Math.hypot(x1 - x0, z1 - z0);
          const p = new T.Mesh(new T.BoxGeometry(len, 0.08, 2.6), dirtM);
          p.position.set((x0 + x1) / 2, 0.05, (z0 + z1) / 2);
          p.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
          p.receiveShadow = true; g.add(p);
        }
        chainRun(g, -7, -9.8, 7, -5.8, 6);
        chainRun(g, 7, -4.2, -7, -0.2, 6);
        this.crawler = crawler(g);
        this.crawler.position.set(CRAWLER_B[0][0], 0, CRAWLER_B[0][1]);
        this.crawler.rotation.y = Math.atan2(CRAWLER_B[1][0] - CRAWLER_B[0][0], CRAWLER_B[1][1] - CRAWLER_B[0][1]);
        signboard(g, -8.5, 4.5, 0.9, 0.4);
        rock(g, -9, -3, 1.3); rock(g, 9.5, 1, 1.0); rock(g, -5, 7, 0.8); rock(g, 6, 8, 1.1);
        scrubBush(-8, -6, 1.1); scrubBush(8.5, -7, 0.9); scrubBush(3, 9, 1.0);
      } else if (role === "station") {
        fujiCone(g, 0, -50, 34, 26);
        postHut(g, 0, -13, 1.4, 0);
        signboard(g, -5.5, -6, 1, 0.3);
        torii(g, 5.5, -11, 0.8, -0.2);
        chainRun(g, -8, 2, 8, 2, 8);
        rock(g, -9.5, 5, 1.2); rock(g, 9, 6, 1.0); rock(g, -4, 8.5, 0.8);
        scrubBush(-7, -7, 1.3); scrubBush(8, -8, 1.1); scrubBush(2, 9, 0.9);
      } else if (role === "counter") {
        postHut(g, 0, HUT_D_Z, 1.15, 0);
        // the counter table against the hut front,
        // postcards on top, the pictorial stamp
        const table = new T.Mesh(new T.BoxGeometry(1.8, 0.95, 0.8), woodM);
        table.position.set(0.4, 0.475, -5.3); table.castShadow = true; table.receiveShadow = true; g.add(table);
        const cardMat = new T.MeshLambertMaterial({ color: "#f5f0e4" });
        for (let i = 0; i < 3; i++) {
          const card = new T.Mesh(new T.BoxGeometry(0.55, 0.02, 0.38), cardMat);
          card.position.set(0.15 + i * 0.12, 0.97 + i * 0.021, -5.3 + (i % 2) * 0.08 - 0.04);
          card.rotation.y = (r() - 0.5) * 0.4; card.castShadow = true; g.add(card);
        }
        // the stamp head (presses in shot 8) + the
        // red mark that appears on the top card
        const sh = new T.Group(); sh.position.set(STAMP_D[0], 1.28, STAMP_D[2]); g.add(sh);
        const head = new T.Mesh(new T.CylinderGeometry(0.16, 0.19, 0.22, 12), woodDarkM);
        head.position.y = -0.05; head.castShadow = true; sh.add(head);
        const handle = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 0.3, 8), woodDarkM);
        handle.position.y = 0.18; sh.add(handle);
        this.stampHead = sh;
        const markMat = new T.MeshBasicMaterial({ map: postmarkTex(), transparent: true, opacity: 0 });
        const mark = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), markMat);
        mark.rotation.x = -Math.PI / 2; mark.position.set(STAMP_D[0], 1.0, STAMP_D[2]);
        g.add(mark); this.stampMark = mark;
        rock(g, -7.5, -2, 1.0); rock(g, 7.8, -1, 0.9);
        scrubBush(-6, 3, 0.9); scrubBush(6.5, 2.5, 0.8);
      } else {
        // vista: the whole mountain, foothills,
        // pines and a path leading to it
        fujiCone(g, 0, -45, 34, 26);
        mound(-18, -22, 8, 3); mound(20, -26, 10, 3.5); mound(-28, -32, 9, 3);
        const path = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 20), dirtM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        pine(-7, 3.5, 1.1); pine(7.5, 4.5, 1.0); pine(-11, -2, 0.9); pine(10.5, -3, 1.2); pine(3.5, 7, 0.8);
        rock(g, -5.5, 6, 1.0); rock(g, 5, 7.5, 0.8); rock(g, -9, 8, 1.2); rock(g, 9.5, 9, 0.9);
        scrubBush(-6, -6, 1.2); scrubBush(8, -7, 1.0); scrubBush(-2, 9, 0.9); scrubBush(4, -9, 1.1);
      }
      // wind-blown flecks through every set
      for (let i = 0; i < 8; i++) fleck(g, 0, rr2(-10, 10), rr2(1, 6), rr2(-12, 8), rr2(0.22, 0.45));
    };
    fujiSet(SET_CXS[0], "summit");
    fujiSet(SET_CXS[1], "station");
    fujiSet(SET_CXS[2], "summit");
    fujiSet(SET_CXS[3], "trail");
    fujiSet(SET_CXS[4], "counter");
    fujiSet(SET_CXS[5], "trail");
    fujiSet(SET_CXS[6], "summit");
    fujiSet(SET_CXS[7], "counter");
    fujiSet(SET_CXS[8], "summit");
    fujiSet(SET_CXS[9], "vista");

    // ---- clouds: high layered sky + the sea of
    // clouds lying below the crater rim ----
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
    // ---- shot 9: the summit hut door swings shut
    // for the season over u 0.45..0.8 (it starts
    // swung open); every other shot: door shut.
    {
      const u9 = id === 9 ? clamp01((f - s.a) / Math.max(1, s.b - s.a)) : 1;
      const open = id === 9 ? 1 - smooth(clamp01((u9 - 0.45) / 0.35)) : 0;
      this.hutDoor.rotation.y = this.hutDoorBaseRotY + open * 1.0;
      this.hutDoor.position.x = this.hutDoorBaseX - open * 0.5;
    }
    // ---- shot 8: the stamp presses down over
    // u 0.3..0.45, lifts by 0.75; the red Fuji
    // mark fades in on the card after the press.
    if (this.stampHead && this.stampMark) {
      const u8 = id === 8 ? clamp01((f - s.a) / Math.max(1, s.b - s.a)) : 0;
      const press = id === 8 ? smooth(clamp01((u8 - 0.3) / 0.15)) * (1 - smooth(clamp01((u8 - 0.6) / 0.15))) : 0;
      this.stampHead.position.y = 1.28 - press * 0.22;
      (this.stampMark.material as T.MeshBasicMaterial).opacity = id === 8 ? smooth(clamp01((u8 - 0.5) / 0.15)) : 0;
    }
    // ---- shot 5: the mail crawler rumbles down
    // the switchback from CRAWLER_B[0] to [1]
    if (this.crawler) {
      const u5 = id === 5 ? clamp01((f - s.a) / Math.max(1, s.b - s.a)) : 0;
      const m = id === 5 ? smooth(clamp01((u5 - 0.1) / 0.8)) : 0;
      const [ax, az] = CRAWLER_B[0], [bx, bz] = CRAWLER_B[1];
      this.crawler.position.set(ax + (bx - ax) * m, 0.02 * Math.sin(tt * 8) * (id === 5 ? 1 : 0), az + (bz - az) * m);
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
