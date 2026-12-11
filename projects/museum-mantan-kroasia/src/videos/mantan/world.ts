// MUSEUM MANTAN KROASIA sebagai satu scene three.js —
// gaya SAMPLE: low-poly bertekstur, SIANG CERAH langit
// biru bergradasi + awan berlapis bergerak. ANOMALI:
// istana museum Zagreb + patung hati patah raksasa +
// etalase kapak/gaun/kaki palsu bergerak sejak frame 0.
// Dua set sepanjang X: A plaza eksterior (0),
// B interior galeri museum (40). Fakta lewat VO +
// subtitle + aksi; tanpa kartu klaim. Semua kamera
// menatap kira-kira -Z; kamera interior di ruangan.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, SET_CXS, BUFFALO_SPOT } from "./story";
import { ctex, rep, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

const skyTexDay = () => ctex("sky_day", 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#1f74d6");
  gr.addColorStop(0.4, "#4ea3ec");
  gr.addColorStop(0.75, "#9fd2f8");
  gr.addColorStop(1, "#e2f3ff");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(198, 108, 4, 198, 108, 118);
  sg.addColorStop(0, "rgba(255,244,180,0.95)"); sg.addColorStop(0.35, "rgba(255,240,190,0.4)"); sg.addColorStop(1, "rgba(255,240,190,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
// Thatch: layered straw strokes, gold to dark brown.
const thatchTex = () => ctex("mantanThatch", 512, 512, (g, r) => {
  g.fillStyle = "#8a6a34"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = r();
    g.fillStyle = v < 0.4 ? `rgba(${196 + r() * 44 | 0},${156 + r() * 36 | 0},${78 + r() * 26 | 0},${0.35 + r() * 0.4})`
      : v < 0.75 ? `rgba(${120 + r() * 40 | 0},${88 + r() * 30 | 0},${40 + r() * 20 | 0},${0.35 + r() * 0.4})`
      : `rgba(${62 + r() * 28 | 0},${44 + r() * 20 | 0},${22 + r() * 14 | 0},${0.35 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 1.5 + r() * 2.5, 14 + r() * 34);
  }
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = "rgba(52,36,16,0.5)"; g.fillRect(0, y, 512, 5);
    g.fillStyle = "rgba(230,196,120,0.35)"; g.fillRect(0, y + 5, 512, 4);
  }
});
// Bedek woven bamboo: checker weave with shading.
const bedekTex = () => ctex("mantanBedek", 512, 512, (g, r) => {
  g.fillStyle = "#b08a54"; g.fillRect(0, 0, 512, 512);
  const cell = 42;
  for (let y = 0; y < 512 / cell; y++) for (let x = 0; x < 512 / cell; x++) {
    const over = (x + y) % 2 === 0;
    g.fillStyle = over ? `rgba(${196 + r() * 30 | 0},${154 + r() * 26 | 0},${92 + r() * 22 | 0},0.95)`
      : `rgba(${138 + r() * 26 | 0},${102 + r() * 22 | 0},${58 + r() * 18 | 0},0.95)`;
    g.fillRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);
    g.fillStyle = "rgba(70,48,24,0.55)";
    if (over) g.fillRect(x * cell + 2, y * cell + cell - 7, cell - 4, 4);
    else g.fillRect(x * cell + cell - 7, y * cell + 2, 4, cell - 4);
    g.fillStyle = "rgba(255,236,190,0.3)";
    if (over) g.fillRect(x * cell + 2, y * cell + 2, cell - 4, 4);
    else g.fillRect(x * cell + 2, y * cell + 2, 4, cell - 4);
  }
});
// Packed clay floor: warm brown, polished streaks.
const clayTex = () => ctex("mantanClay", 512, 512, (g, r) => {
  g.fillStyle = "#7a5636"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const v = r();
    g.fillStyle = v < 0.45 ? `rgba(${150 + r() * 44 | 0},${110 + r() * 34 | 0},${66 + r() * 26 | 0},${0.22 + r() * 0.32})`
      : v < 0.8 ? `rgba(${92 + r() * 34 | 0},${64 + r() * 26 | 0},${38 + r() * 18 | 0},${0.25 + r() * 0.35})`
      : `rgba(${196 + r() * 40 | 0},${158 + r() * 34 | 0},${104 + r() * 26 | 0},${0.18 + r() * 0.26})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 8, 1.5 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = `rgba(232,204,160,${0.1 + r() * 0.16})`;
    g.lineWidth = 2 + r() * 5;
    g.beginPath();
    const y = r() * 512;
    g.moveTo(r() * 200, y); g.quadraticCurveTo(256, y + (r() - 0.5) * 90, 320 + r() * 192, y + (r() - 0.5) * 60);
    g.stroke();
  }
});
// Green village ground: grass + earth speckle.
const groundTex = () => ctex("mantanGround", 512, 512, (g, r) => {
  g.fillStyle = "#6f9a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${84 + r() * 44 | 0},${140 + r() * 48 | 0},${52 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.82 ? `rgba(${52 + r() * 34 | 0},${104 + r() * 40 | 0},${40 + r() * 24 | 0},${0.25 + r() * 0.35})`
      : `rgba(${150 + r() * 44 | 0},${120 + r() * 34 | 0},${70 + r() * 26 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 3 + r() * 9);
  }
});
const leafTex = () => ctex("mantanLeaf", 256, 256, (g, r) => {
  g.fillStyle = "#3e7d34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${52 + r() * 40 | 0},${124 + r() * 48 | 0},${44 + r() * 28 | 0},${0.3 + r() * 0.35})`
      : `rgba(${110 + r() * 50 | 0},${168 + r() * 44 | 0},${66 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const barkTex = () => ctex("mantanBark", 256, 512, (g, r) => {
  g.fillStyle = "#5d4630"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 13) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${21 + r() * 14 | 0},${13 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${138 + r() * 40 | 0},${106 + r() * 30 | 0},${68 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
});
const woodTex = () => ctex("mantanWood", 256, 256, (g, r) => {
  g.fillStyle = "#8a5f36"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 36) {
    g.fillStyle = `rgba(${44 + r() * 20 | 0},${28 + r() * 14 | 0},${14 + r() * 8 | 0},0.6)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${170 + r() * 50 | 0},${120 + r() * 36 | 0},${70 + r() * 24 | 0},${0.2 + r() * 0.28})`;
      g.fillRect(r() * 256, y + 3 + r() * 30, 3 + r() * 14, 1 + r() * 2);
    }
  }
});
const rockTex = () => ctex("mantanRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a68"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${130 + r() * 44 | 0},${116 + r() * 38 | 0},${96 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : `rgba(${64 + r() * 30 | 0},${56 + r() * 26 | 0},${46 + r() * 20 | 0},${0.3 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// Sasak woven cloth: bold stripes + diamond motifs.
const clothTex = () => ctex("mantanCloth", 256, 256, (g, r) => {
  const cols = ["#c0392b", "#e8a33c", "#2a5a8a", "#7b2a4a", "#2a7a4a"];
  for (let y = 0, i = 0; y < 256; y += 32, i++) {
    g.fillStyle = cols[i % cols.length]; g.fillRect(0, y, 256, 32);
    g.fillStyle = "rgba(255,240,210,0.85)";
    for (let x = 16; x < 256; x += 42) {
      g.beginPath();
      g.moveTo(x, y + 6); g.lineTo(x + 11, y + 16); g.lineTo(x, y + 26); g.lineTo(x - 11, y + 16);
      g.closePath(); g.fill();
    }
    void r;
  }
});
// Baroque plaster facade: warm cream + panel lines.
const plasterTex = () => ctex("mantanPlaster", 512, 512, (g, r) => {
  g.fillStyle = "#f2dfba"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(214,182,130,${0.12 + r() * 0.2})` : `rgba(255,246,220,${0.15 + r() * 0.22})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2 + r() * 6);
  }
  g.strokeStyle = "rgba(160,124,78,0.5)"; g.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
});
// Zagreb cobblestone plaza.
const cobbleTex = () => ctex("mantanCobble", 512, 512, (g, r) => {
  g.fillStyle = "#8d8578"; g.fillRect(0, 0, 512, 512);
  const cell = 58;
  for (let y = 0; y < 512 / cell + 1; y++) for (let x = 0; x < 512 / cell + 1; x++) {
    const cx2 = x * cell + (y % 2 ? cell / 2 : 0), cy2 = y * cell;
    const v = r();
    g.fillStyle = v < 0.4 ? "#a89c88" : v < 0.75 ? "#968a76" : "#b8ab94";
    g.beginPath(); g.ellipse(cx2, cy2, cell * 0.44, cell * 0.4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,250,235,0.35)";
    g.beginPath(); g.ellipse(cx2 - 8, cy2 - 9, cell * 0.26, cell * 0.18, -0.4, 0, Math.PI * 2); g.fill();
  }
});
// White gallery wall + pale marble floor.
const galleryTex = () => ctex("mantanGallery", 512, 512, (g, r) => {
  g.fillStyle = "#f6f1e8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(220,208,188,${0.1 + r() * 0.16})` : `rgba(255,255,252,${0.14 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 10, 2 + r() * 5);
  }
});
const marbleTex = () => ctex("mantanMarble", 512, 512, (g, r) => {
  g.fillStyle = "#e9e2d4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(150,138,118,${0.16 + r() * 0.24})`;
    g.lineWidth = 1 + r() * 3;
    g.beginPath();
    let x = r() * 512, y = r() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (r() - 0.3) * 130; y += (r() - 0.5) * 90; g.lineTo(x, y); }
    g.stroke();
  }
  g.strokeStyle = "rgba(120,108,90,0.55)"; g.lineWidth = 5;
  for (let v = 0; v <= 512; v += 128) {
    g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke();
    g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke();
  }
});
// Red-white checker (Kroasia) for flags + roof accent.
const checkerTex = () => ctex("mantanChecker", 256, 256, (g) => {
  const cell = 32;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    g.fillStyle = (x + y) % 2 === 0 ? "#d62828" : "#fdfdf8";
    g.fillRect(x * cell, y * cell, cell, cell);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteSpriteTex = () => ctex("mantanMoteSprite", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,238,196,0.95)"); gr.addColorStop(1, "rgba(255,238,196,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Mote = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type Spark = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number };
type V3n = [number, number, number];

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xb8d8f2, 55, 520);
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
  private motes: Mote[] = [];
  private shine!: T.Group;
  private sparkles: Spark[] = [];
  private buffalo!: T.Group;
  private buffaloHead!: T.Group;
  private buffaloTail!: T.Group;
  private buffaloEars: T.Object3D[] = [];
  private mopStone!: T.Mesh;
  private mosquitoes: Spark[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(20261211);
    const groundM = lam2(rep(cobbleTex(), 7, 7), "#ffffff");
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff");
    const leafDarkM = lam2(rep(leafTex(), 1, 1), "#a8d488");
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff");
    const barkM = lam2(rep(barkTex(), 1, 2), "#ffffff");
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff");
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#ffffff");
    const thatchDarkM = lam2(rep(thatchTex(), 2, 2), "#c8a878");
    const bedekM = lam2(rep(bedekTex(), 3, 2), "#ffffff");
    const bedekWallM = lam2(rep(bedekTex(), 7, 3), "#e8d8c0");
    const clayM = lam2(rep(clayTex(), 3, 3), "#ffffff");
    const clothM = lam2(rep(clothTex(), 1, 1), "#ffffff");
    const darkM = lam2(null, "#2c2118");
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#fff2b0", transparent: true, depthWrite: false, opacity: 0.95, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(46, 46, 1);
      this.sunDisc.position.set(64, 124, -170);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    this.hemi = new T.HemisphereLight(0xdcecff, 0x8a7a52, 0.55);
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

    // ---- helpers ----
    const beam = (parent: THREE.Object3D, a: V3n, b: V3n, rad: number, mat: THREE.Material) => {
      const dir = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const len = dir.length();
      const m = new T.Mesh(new T.CylinderGeometry(rad, rad * 1.15, len, 6), mat);
      m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const box = (g: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      return m;
    };
    const rock = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), rockM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.72, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    // Tropical tree: trunk, branches, layered crown.
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.32, 2.6, 8), barkM);
      trunk.position.set(0, 1.3, 0); trunk.rotation.z = 0.05; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + r();
        beam(g, [0, 2.3, 0], [Math.sin(a) * 1.35, 3.4 + r() * 0.4, Math.cos(a) * 1.35], 0.07, barkM);
      }
      const crown = new T.Group(); crown.position.set(0, 3.2, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.6, 0, 1.35], [-1.15, 0.3, 0.2, 0.95], [1.2, 0.35, -0.15, 1.0], [0.1, 1.2, 0.05, 0.85], [-0.5, 0.9, -0.6, 0.75]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 11, 9), r() < 0.5 ? leafM : leafDarkM);
        b.position.set(bx, by, bz); b.scale.y = 0.68; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.03 });
      return g;
    };
    // Palm: curved trunk + frond fan.
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      let px = 0, py = 0;
      for (let i = 0; i < 5; i++) {
        const segM = new T.Mesh(new T.CylinderGeometry(0.13 - i * 0.012, 0.15 - i * 0.012, 1.05, 7), barkM);
        px += i * 0.09; py += 0.98;
        segM.position.set(px, py - 0.5, 0); segM.rotation.z = -0.1 - i * 0.03; segM.castShadow = true; g.add(segM);
      }
      const crown = new T.Group(); crown.position.set(px + 0.25, py + 0.15, 0); g.add(crown);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const frond = new T.Mesh(new T.ConeGeometry(0.22, 2.5, 5), i % 2 ? leafM : leafDarkM);
        frond.position.set(Math.sin(a) * 1.05, 0.32, Math.cos(a) * 1.05);
        frond.rotation.set(Math.cos(a) * 1.15, 0, -Math.sin(a) * 1.15);
        frond.scale.set(1, 1, 0.35);
        frond.castShadow = true; crown.add(frond);
      }
      for (let i = 0; i < 4; i++) {
        const nut = new T.Mesh(new T.SphereGeometry(0.17, 8, 7), lam2(null, "#7a9a3a"));
        nut.position.set((r() - 0.5) * 0.5, -0.22, (r() - 0.5) * 0.5); crown.add(nut);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.045 });
      return g;
    };
    const bush = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + r();
        const b = new T.Mesh(new T.SphereGeometry(0.44, 9, 7), r() < 0.5 ? leafM : leafDarkM);
        b.position.set(Math.sin(a) * 0.42, 0.32, Math.cos(a) * 0.42);
        b.scale.set(1.15, 0.6, 1.15); b.castShadow = true; g.add(b);
      }
      const flowerM = lam2(null, "#e2457a");
      for (let i = 0; i < 6; i++) {
        const fl = new T.Mesh(new T.SphereGeometry(0.09, 7, 6), flowerM);
        fl.position.set((r() - 0.5) * 1.3, 0.55 + r() * 0.25, (r() - 0.5) * 1.3); g.add(fl);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.028 });
      return g;
    };
    const tuft = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 7; i++) {
        const blade = new T.Mesh(new T.ConeGeometry(0.05, 0.75, 4), lam2(null, i % 2 ? "#8aba4e" : "#5a8a38"));
        blade.position.set((r() - 0.5) * 0.4, 0.36, (r() - 0.5) * 0.4);
        blade.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5);
        g.add(blade);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.06 });
      return g;
    };
    const fence = (parent: THREE.Object3D, x: number, z: number, n = 6, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.0 + (i % 3) * 0.12, 5), barkM);
        post.position.set(i * 0.85, 0.5, 0); post.rotation.z = (i % 2 ? 0.04 : -0.04); post.castShadow = true; g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, n * 0.85, 5), barkM);
      rail.rotation.z = Math.PI / 2; rail.position.set((n - 1) * 0.425, 0.72, 0); g.add(rail);
      return g;
    };
    // Jagged distant hill (never a plain cone).
    const craggyCone = (rad: number, h: number, seed: number) => {
      const geo = new T.ConeGeometry(rad, h, 30, 9);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const t = clamp01(v.y / h + 0.5);
        if (Math.hypot(v.x, v.z) > 0.01) {
          const n = 0.14 * Math.sin(3 * th + seed) * (1 - 0.3 * t)
            + 0.11 * Math.sin(8 * th + seed * 2.7) * Math.sin(Math.PI * t)
            + 0.06 * Math.sin(14 * th + seed * 4.3) * Math.sin(2 * Math.PI * t + 1.3);
          pos.setXYZ(i, v.x * (1 + n), v.y + h * 0.04 * Math.sin(5 * th + seed) * Math.sin(Math.PI * t), v.z * (1 + n));
        }
      }
      geo.computeVertexNormals();
      return geo;
    };

    // ---- exhibits: the absurd collection ----
    const glassM = new T.MeshLambertMaterial({ color: "#bfe6f5", transparent: true, opacity: 0.28 });
    const goldM = lam2(null, "#e8b23c");
    const redM = lam2(null, "#d62828");
    const whiteM = lam2(null, "#fdfaf2");
    const heartShape = (sc = 1) => {
      const sh = new T.Shape();
      sh.moveTo(0, -0.85 * sc);
      sh.bezierCurveTo(-1.15 * sc, -0.05 * sc, -0.95 * sc, 0.85 * sc, -0.42 * sc, 0.85 * sc);
      sh.bezierCurveTo(-0.12 * sc, 0.85 * sc, 0, 0.62 * sc, 0, 0.42 * sc);
      sh.bezierCurveTo(0, 0.62 * sc, 0.12 * sc, 0.85 * sc, 0.42 * sc, 0.85 * sc);
      sh.bezierCurveTo(0.95 * sc, 0.85 * sc, 1.15 * sc, -0.05 * sc, 0, -0.85 * sc);
      return sh;
    };
    const heartMesh = (sc: number, mat: THREE.Material, depth = 0.34) => {
      const geo = new T.ExtrudeGeometry(heartShape(sc), { depth, bevelEnabled: true, bevelThickness: 0.06 * sc, bevelSize: 0.05 * sc, bevelSegments: 2 });
      geo.translate(0, 0, -depth / 2);
      const m = new T.Mesh(geo, mat);
      m.castShadow = true;
      return m;
    };
    // One donated object, modelled chunky + readable.
    const exhibit = (kind: string, sc = 1) => {
      const g = new T.Group(); g.scale.setScalar(sc);
      if (kind === "axe") {
        const handle = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.7, 8), woodM);
        handle.rotation.z = 0.5; handle.position.y = 0.75; handle.castShadow = true; g.add(handle);
        const blade = box(g, 0.42, 1.42, 0, 0.62, 0.52, 0.1, lam2(null, "#9aa4ae"));
        blade.rotation.z = 0.5;
        const edge = box(g, 0.72, 1.58, 0, 0.14, 0.56, 0.11, lam2(null, "#d8e2ea"));
        edge.rotation.z = 0.5;
      } else if (kind === "dress") {
        const skirt = new T.Mesh(new T.ConeGeometry(0.62, 1.25, 14), whiteM);
        skirt.position.y = 0.62; skirt.castShadow = true; g.add(skirt);
        const bodice = new T.Mesh(new T.CylinderGeometry(0.24, 0.34, 0.62, 12), whiteM);
        bodice.position.y = 1.5; bodice.castShadow = true; g.add(bodice);
        const sash = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 8, 18), redM);
        sash.rotation.x = Math.PI / 2; sash.position.y = 1.24; g.add(sash);
        const veil = new T.Mesh(new T.ConeGeometry(0.4, 0.95, 12, 1, true),
          new T.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, side: T.DoubleSide }));
        veil.position.y = 1.95; g.add(veil);
      } else if (kind === "leg") {
        const thigh = new T.Mesh(new T.CylinderGeometry(0.2, 0.16, 0.85, 10), lam2(null, "#c8a888"));
        thigh.position.y = 1.35; thigh.castShadow = true; g.add(thigh);
        const knee = new T.Mesh(new T.SphereGeometry(0.21, 10, 9), goldM);
        knee.position.y = 0.92; g.add(knee);
        const shin = new T.Mesh(new T.CylinderGeometry(0.09, 0.07, 0.8, 8), lam2(null, "#8a94a2"));
        shin.position.y = 0.5; shin.castShadow = true; g.add(shin);
        const foot = box(g, 0.14, 0.08, 0, 0.55, 0.14, 0.24, lam2(null, "#5a4632"));
        foot.rotation.y = 0.1;
      } else if (kind === "toaster") {
        const bodyT = box(g, 0, 0.42, 0, 1.05, 0.72, 0.66, lam2(null, "#c8d2da"));
        bodyT.castShadow = true;
        box(g, 0, 0.8, 0, 0.78, 0.07, 0.16, darkM);
        const toast = box(g, -0.12, 1.05, 0, 0.52, 0.55, 0.12, lam2(null, "#e8b96a"));
        toast.rotation.z = 0.12;
        const heartT = heartMesh(0.3, redM, 0.08);
        heartT.position.set(0.05, 0.45, 0.36); g.add(heartT);
      } else if (kind === "gnome") {
        const bodyG = new T.Mesh(new T.ConeGeometry(0.42, 0.95, 12), lam2(null, "#2a5a8a"));
        bodyG.position.y = 0.48; bodyG.castShadow = true; g.add(bodyG);
        const beard = new T.Mesh(new T.ConeGeometry(0.3, 0.7, 10), whiteM);
        beard.position.set(0, 0.95, 0.14); beard.rotation.x = Math.PI; g.add(beard);
        const hat = new T.Mesh(new T.ConeGeometry(0.34, 0.95, 12), redM);
        hat.position.y = 1.62; hat.rotation.z = 0.1; hat.castShadow = true; g.add(hat);
        const nose = new T.Mesh(new T.SphereGeometry(0.13, 9, 8), lam2(null, "#f0b890"));
        nose.position.set(0, 1.18, 0.3); g.add(nose);
      } else if (kind === "ring") {
        const band = new T.Mesh(new T.TorusGeometry(0.55, 0.13, 10, 26), goldM);
        band.position.y = 0.72; band.castShadow = true; g.add(band);
        const gem = new T.Mesh(new T.OctahedronGeometry(0.3, 0), lam2(null, "#7ad4f2"));
        gem.position.y = 1.42; gem.castShadow = true; g.add(gem);
      } else if (kind === "phone") {
        const ph = box(g, 0, 0.85, 0, 0.62, 1.25, 0.1, darkM);
        ph.rotation.z = -0.08;
        const scr = box(g, 0, 0.88, 0.06, 0.5, 1.05, 0.03, lam2(null, "#9ad8f2"));
        scr.rotation.z = -0.08;
        const heartP = heartMesh(0.34, redM, 0.05);
        heartP.position.set(0, 0.95, 0.1); heartP.rotation.z = 0.15; g.add(heartP);
      } else {
        const heartB = heartMesh(0.8, redM, 0.3);
        heartB.position.y = 0.9; g.add(heartB);
      }
      return g;
    };
    // Glass vitrine on a white pedestal + story card.
    const vitrine = (parent: THREE.Object3D, x: number, z: number, kind: string, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 0.45, 0, 1.5, 0.9, 1.5, whiteM);
      box(g, 0, 0.94, 0, 1.62, 0.1, 1.62, goldM);
      const ex = exhibit(kind, 0.92);
      ex.position.y = 1.0; g.add(ex);
      this.sways.push({ g: ex, ph: r() * 6.28, amp: 0.035 });
      const glass = box(g, 0, 1.95, 0, 1.56, 2.0, 1.56, glassM);
      glass.castShadow = false;
      box(g, 0, 2.98, 0, 1.66, 0.09, 1.66, goldM);
      const card = box(g, 0.52, 0.62, 0.78, 0.62, 0.44, 0.04, whiteM);
      card.rotation.x = -0.28;
      for (let i = 0; i < 3; i++) box(g, 0.52, 0.72 - i * 0.12, 0.81, 0.46 - i * 0.08, 0.035, 0.02, lam2(null, "#8a94a2"));
      return g;
    };
    // ---- Kulmer Palace museum facade (frame-0 anomaly) ----
    const plasterM = lam2(rep(plasterTex(), 3, 2), "#ffffff");
    const roofM = lam2(rep(woodTex(), 2, 1), "#b85a44");
    const palace = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 2.6, 0, 11, 5.2, 4.6, plasterM);
      box(g, 0, 0.35, 2.45, 11.4, 0.7, 0.5, lam2(rep(rockTex(), 4, 1), "#c8b898"));
      box(g, 0, 5.32, 0, 11.5, 0.34, 5.1, whiteM);
      for (const side of [-1, 1]) {
        const slope = box(g, 0, 6.35, side * 1.35, 11.6, 0.2, 3.6, roofM);
        slope.rotation.x = side * 0.62;
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 11.7, 8), lam2(null, "#8a4434"));
      ridge.rotation.z = Math.PI / 2; ridge.position.set(0, 7.32, 0); ridge.castShadow = true; g.add(ridge);
      // arched windows, two floors, white frames + glow
      const winM = new T.MeshBasicMaterial({ color: "#ffe2a0", toneMapped: false });
      for (let fl = 0; fl < 2; fl++) for (let i = 0; i < 5; i++) {
        const wx = -4.4 + i * 2.2, wy = 1.9 + fl * 2.3;
        if (fl === 0 && i === 2) continue;
        box(g, wx, wy, 2.34, 1.0, 1.6, 0.1, whiteM);
        box(g, wx, wy, 2.4, 0.8, 1.4, 0.08, winM);
        const arch = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.1, 14, 1, false, 0, Math.PI), whiteM);
        arch.rotation.set(Math.PI / 2, 0, 0); arch.position.set(wx, wy + 0.8, 2.34); g.add(arch);
        box(g, wx, wy, 2.45, 0.08, 1.4, 0.05, whiteM);
      }
      // grand arched door + steps + broken-heart sign
      box(g, 0, 1.55, 2.36, 1.9, 3.1, 0.14, whiteM);
      box(g, 0, 1.45, 2.44, 1.55, 2.9, 0.1, lam2(null, "#5a3a28"));
      const doorArch = new T.Mesh(new T.CylinderGeometry(0.95, 0.95, 0.14, 16, 1, false, 0, Math.PI), whiteM);
      doorArch.rotation.set(Math.PI / 2, 0, 0); doorArch.position.set(0, 3.1, 2.36); g.add(doorArch);
      for (let i = 0; i < 3; i++) box(g, 0, 0.12 + i * 0.14, 3.3 - i * 0.34, 3.0 - i * 0.3, 0.24, 0.6, lam2(rep(rockTex(), 2, 1), "#d8c8a8"));
      const signHeart = heartMesh(0.85, redM, 0.22);
      signHeart.position.set(0, 4.55, 2.55); g.add(signHeart);
      this.sways.push({ g: signHeart, ph: 0.5, amp: 0.05 });
      const crack = box(g, 0.05, 4.6, 2.72, 0.09, 1.15, 0.05, whiteM);
      crack.rotation.z = 0.16;
      // checker flags flanking the door
      for (const sx of [-1, 1]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 3.6, 7), lam2(null, "#8a94a2"));
        pole.position.set(sx * 2.1, 1.8, 2.9); pole.castShadow = true; g.add(pole);
        const flag = box(g, sx * 2.1 + sx * 0.55, 3.25, 2.9, 1.05, 0.68, 0.04, lam2(rep(checkerTex(), 1, 1), "#ffffff"));
        this.sways.push({ g: flag, ph: sx, amp: 0.09 });
      }
      return g;
    };
    // Zagreb old-town house, pastel + tiled roof.
    const house = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, col = "#f2c894") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 2.2, 0, 5.4, 4.4, 4.2, lam2(rep(plasterTex(), 2, 2), col));
      box(g, 0, 4.5, 0, 5.7, 0.26, 4.5, whiteM);
      for (const side of [-1, 1]) {
        const slope = box(g, 0, 5.35, side * 1.15, 5.8, 0.18, 3.0, roofM);
        slope.rotation.x = side * 0.66;
      }
      const winM2 = new T.MeshBasicMaterial({ color: "#ffe2a0", toneMapped: false });
      for (let fl = 0; fl < 2; fl++) for (let i = 0; i < 3; i++) {
        const wx = -1.7 + i * 1.7, wy = 1.5 + fl * 1.9;
        if (fl === 0 && i === 1) continue;
        box(g, wx, wy, 2.14, 0.85, 1.25, 0.09, whiteM);
        box(g, wx, wy, 2.2, 0.66, 1.05, 0.07, winM2);
        const fb = box(g, wx, wy - 0.72, 2.3, 0.95, 0.22, 0.3, lam2(null, "#7a4a34"));
        void fb;
        for (let k = 0; k < 3; k++) {
          const fl2 = new T.Mesh(new T.SphereGeometry(0.11, 7, 6), lam2(null, k % 2 ? "#e2457a" : "#ffd23e"));
          fl2.position.set(wx - 0.3 + k * 0.3, wy - 0.55, 2.32); g.add(fl2);
        }
      }
      box(g, 0, 1.05, 2.14, 1.1, 2.1, 0.1, lam2(null, "#5a3a28"));
      return g;
    };
    // St Mark style checker roof tower in the back.
    const checkerTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(g, 0, 2.4, 0, 4.6, 4.8, 4.2, lam2(rep(plasterTex(), 2, 2), "#f6e8cc"));
      for (const side of [-1, 1]) {
        const slope = box(g, 0, 5.9, side * 1.2, 5.2, 0.2, 3.4, lam2(rep(checkerTex(), 3, 2), "#ffffff"));
        slope.rotation.x = side * 0.72;
      }
      const tower = box(g, 2.9, 4.2, 0, 1.7, 8.4, 1.7, lam2(rep(plasterTex(), 1, 3), "#efe0c0"));
      void tower;
      const spire = new T.Mesh(new T.ConeGeometry(1.35, 3.2, 4), lam2(null, "#3a6a7a"));
      spire.position.set(2.9, 10.0, 0); spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      const clock = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.1, 18), whiteM);
      clock.rotation.x = Math.PI / 2; clock.position.set(2.9, 7.2, 0.9); g.add(clock);
      return g;
    };

    // ---- THE BROKEN HEART: giant plaza sculpture,
    // two halves cracked apart, always moving ----
    {
      const g = new T.Group();
      const pedestal = new T.Mesh(new T.CylinderGeometry(1.05, 1.3, 0.85, 14), lam2(rep(marbleTex(), 2, 1), "#ffffff"));
      pedestal.position.y = 0.42; pedestal.castShadow = true; pedestal.receiveShadow = true; g.add(pedestal);
      const trim = new T.Mesh(new T.TorusGeometry(1.12, 0.09, 8, 26), goldM);
      trim.rotation.x = Math.PI / 2; trim.position.y = 0.88; g.add(trim);
      const head = new T.Group(); head.position.set(0, 2.05, 0); g.add(head);
      const halfL = heartMesh(1.35, redM, 0.55);
      halfL.position.x = -0.16; halfL.rotation.z = 0.13; head.add(halfL);
      const halfR = heartMesh(1.35, lam2(null, "#b81f2e"), 0.55);
      halfR.position.x = 0.34; halfR.position.y = -0.14; halfR.rotation.z = -0.2; head.add(halfR);
      this.buffaloEars.push(halfL, halfR);
      const crackGlow = box(head, 0.1, 0.1, 0.3, 0.12, 1.9, 0.06,
        new T.MeshBasicMaterial({ color: "#ffe98a", toneMapped: false }));
      crackGlow.rotation.z = 0.1;
      const tail = new T.Group(); tail.position.set(0, 3.35, 0); g.add(tail);
      const mini = heartMesh(0.42, lam2(null, "#ff7a9a"), 0.18);
      tail.add(mini);
      g.position.set(BUFFALO_SPOT.x, 0, BUFFALO_SPOT.z);
      g.rotation.y = -0.25;
      g.scale.setScalar(0.95);
      this.group.add(g);
      this.buffalo = g;
      this.buffaloHead = head;
      this.buffaloTail = tail;
    }

    // ---- spotlight pedestal: prosthetic leg (shot 6) ----
    {
      const g = new T.Group();
      const discM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false, transparent: true, opacity: 0.5 });
      const disc = new T.Mesh(new T.CircleGeometry(1.25, 26), discM);
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.06; g.add(disc);
      const ped = box(g, 0, 0.4, 0, 1.5, 0.8, 1.5, whiteM);
      void ped;
      box(g, 0, 0.84, 0, 1.62, 0.1, 1.62, goldM);
      const legEx = exhibit("leg", 1.05);
      legEx.position.y = 0.9; g.add(legEx);
      const glass = box(g, 0, 1.9, 0, 1.56, 2.05, 1.56, glassM);
      glass.castShadow = false;
      box(g, 0, 2.96, 0, 1.66, 0.09, 1.66, goldM);
      const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffe9a8", transparent: true, depthWrite: false, opacity: 0.5 });
      const halo = new T.Sprite(haloMat);
      halo.scale.set(3.2, 3.2, 1); halo.position.y = 1.7; halo.renderOrder = 3; g.add(halo);
      g.position.set(40, 0.02, -3.4);
      this.group.add(g);
      this.shine = g;
      this.mopStone = legEx as unknown as T.Mesh;
      for (let i = 0; i < 8; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), color: i % 3 === 0 ? "#ffe98a" : i % 3 === 1 ? "#ff9ab8" : "#ffb86a", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.4, 0.4, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.sparkles.push({ s: sp, mat, bx: 40, by: 1.8, bz: -3.1, ph: i / 8 });
      }
      // floating mini hearts drifting in the gallery
      for (let i = 0; i < 7; i++) {
        const mat = new T.SpriteMaterial({ map: moteSpriteTex(), color: "#ff5a7a", transparent: true, depthWrite: false, opacity: 0.9 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.3, 0.3, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.mosquitoes.push({ s: sp, mat, bx: 40, by: 2.2, bz: -3.6, ph: i / 7 });
      }
    }

    // ---- sets ----
    const baseSet = (cx: number) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(56, 0.5, 120), groundM);
      slab.position.set(0, -0.25, -12); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(90, 0.5, 80), groundM);
      apron.position.set(0, -0.28, 32); apron.receiveShadow = true; g.add(apron);
      return g;
    };
    const dressVillage = (g: THREE.Object3D, cx: number) => {
      const treeSpots: [number, number, number][] = [[-10.5, -5, 1.5], [10.8, -6, 1.6], [-13, -11, 1.9], [13.5, -12, 2.0], [-8.5, 2.5, 1.15], [9, 3, 1.2]];
      for (const [x, z, s] of treeSpots) tree(g, x, z, s);
      palm(g, -7.8, -2.5, 1.25); palm(g, 8.4, -1.5, 1.1); palm(g, -12.5, -7, 1.5); palm(g, 12.8, -8, 1.4);
      for (const [x, z, s] of [[-5.6, 2.8, 1.4], [6.2, 3.1, 1.5], [-7.2, -3.5, 1.1], [7.6, -4, 1.15], [-4.6, 0.5, 0.95], [5.2, 0.2, 1.0]] as [number, number, number][]) bush(g, x, z, s);
      for (let i = 0; i < 18; i++) tuft(g, rr2(-12, 12), rr2(-4.5, 5.5), rr2(0.8, 1.5));
      for (let i = 0; i < 10; i++) rock(g, rr2(-12, 12), 0.18, rr2(-5, 4.5), rr2(0.3, 0.8));
      fence(g, -8.2, 3.6, 6, 0.22); fence(g, 3.8, 4.0, 6, -0.18);
      // distant jagged green hills
      const hillM = lam2(rep(leafTex(), 4, 2), "#7ab85e");
      const hillM2 = lam2(rep(leafTex(), 4, 2), "#5a9a4e");
      const mesa = (x: number, z: number, rad: number, h: number, mat: THREE.Material) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), mat);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      mesa(-48, -112, 19, 11, hillM); mesa(50, -118, 21, 12, hillM2); mesa(-6, -138, 25, 14, hillM);
      mesa(32, -102, 13, 9, hillM2); mesa(-34, -98, 12, 8, hillM2);
      const moteTex = moteSpriteTex();
      for (let i = 0; i < 7; i++) {
        const mat = new T.SpriteMaterial({ map: moteTex, color: "#fff2c8", transparent: true, depthWrite: false, opacity: 0.75 });
        const sp = new T.Sprite(mat);
        const bx = cx + rr2(-10, 10), by = rr2(0.8, 6.5), bz = rr2(-10, 4), size = rr2(0.1, 0.2);
        sp.position.set(bx, by, bz); sp.scale.set(size, size, 1); sp.renderOrder = 3;
        this.group.add(sp);
        this.motes.push({ s: sp, mat, bx, by, bz, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      }
    };

    // SET A — plaza museum eksterior (shots 1/2/3/4/9/10)
    {
      const g = baseSet(0);
      const plaza = new T.Mesh(new T.CircleGeometry(10.5, 32), lam2(rep(cobbleTex(), 6, 6), "#f2e4c8"));
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, -3.5); plaza.scale.y = 0.78;
      plaza.receiveShadow = true; g.add(plaza);
      const carpet = new T.Mesh(new T.BoxGeometry(2.6, 0.06, 12), redM);
      carpet.position.set(0, 0.05, -1.5); carpet.receiveShadow = true; g.add(carpet);
      // THE palace (frame-0 anomaly) + old-town houses
      palace(g, 0, -9.5, 1.12, 0);
      house(g, -9.2, -8.5, 0.95, 0.3, "#f2c894");
      house(g, 9.4, -9.0, 0.95, -0.3, "#f6d8a8");
      house(g, -8.6, -15.5, 1.0, 0.14, "#eec9a0");
      house(g, 8.8, -16.0, 1.0, -0.14, "#f8e2b8");
      house(g, -2.0, -19.5, 1.05, 0.05, "#f2d4ac");
      checkerTower(g, -15.5, -15, 0.95);
      checkerTower(g, 15.8, -16, 0.9);
      // outdoor vitrine row: the absurd collection
      vitrine(g, -4.6, -3.4, "axe", 0.95, 0.25);
      vitrine(g, 4.8, -3.8, "dress", 0.95, -0.25);
      vitrine(g, -6.8, -6.2, "toaster", 0.85, 0.45);
      vitrine(g, 7.0, -6.6, "gnome", 0.85, -0.45);
      vitrine(g, -3.1, -6.4, "ring", 0.8, 0.12);
      vitrine(g, 3.3, -6.8, "phone", 0.8, -0.12);
      // lamp posts + benches + flower planters
      for (const [lx, lz] of [[-5.8, 1.6], [5.8, 1.6], [-8.6, -2.5], [8.6, -2.5]] as [number, number][]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.09, 3.4, 8), lam2(null, "#2e3a44"));
        pole.position.set(lx, 1.7, lz); pole.castShadow = true; g.add(pole);
        const bulb = new T.Mesh(new T.SphereGeometry(0.24, 11, 10),
          new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false }));
        bulb.position.set(lx, 3.55, lz); g.add(bulb);
        const cap = new T.Mesh(new T.ConeGeometry(0.38, 0.34, 9), lam2(null, "#2e3a44"));
        cap.position.set(lx, 3.85, lz); g.add(cap);
      }
      for (const [bx, bz, ry] of [[-4.2, 2.6, 0.3], [4.4, 2.8, -0.3]] as [number, number, number][]) {
        const bench = new T.Group(); bench.position.set(bx, 0, bz); bench.rotation.y = ry; g.add(bench);
        box(bench, 0, 0.52, 0, 2.2, 0.12, 0.62, woodM);
        box(bench, 0, 0.95, -0.3, 2.2, 0.5, 0.1, woodM);
        for (const sx of [-0.95, 0.95]) box(bench, sx, 0.26, 0, 0.14, 0.52, 0.56, lam2(null, "#2e3a44"));
      }
      dressVillage(g, 0);
    }
    // SET B — interior galeri museum (shots 5/6/7/8)
    {
      const g = new T.Group(); g.position.set(40, 0, 0); this.group.add(g);
      const wallH = 5.4;
      const galleryM = lam2(rep(galleryTex(), 5, 2), "#ffffff");
      const back = box(g, 0, wallH / 2, -7.6, 17, wallH, 0.7, galleryM);
      back.castShadow = false;
      for (const sx of [-1, 1]) {
        const side = box(g, sx * 8.2, wallH / 2, -1.6, 0.7, wallH, 13, galleryM);
        side.castShadow = false;
      }
      const ceil = box(g, 0, wallH + 0.25, -1.6, 17, 0.6, 13.5, lam2(rep(galleryTex(), 4, 3), "#f2e8d8"));
      ceil.castShadow = false;
      for (let i = 0; i < 5; i++) box(g, 0, wallH - 0.12, -6.4 + i * 2.6, 16.4, 0.24, 0.3, whiteM);
      // marble floor + red carpet runner
      const floor = box(g, 0, -0.14, -1.4, 17, 0.3, 14, lam2(rep(marbleTex(), 5, 4), "#ffffff"));
      floor.castShadow = false;
      const runner = new T.Mesh(new T.BoxGeometry(2.4, 0.05, 11), redM);
      runner.position.set(0, 0.03, -2.2); runner.receiveShadow = true; g.add(runner);
      const gloss = new T.Mesh(new T.CircleGeometry(3.4, 28),
        new T.MeshBasicMaterial({ color: "#ffdf9a", toneMapped: false, transparent: true, opacity: 0.18 }));
      gloss.rotation.x = -Math.PI / 2; gloss.position.set(0, 0.04, -3.2); g.add(gloss);
      // vitrine rows along the walls
      vitrine(g, -5.2, -6.3, "axe", 0.9, 0.1);
      vitrine(g, -2.7, -6.5, "dress", 0.9, 0.05);
      vitrine(g, 2.9, -6.5, "toaster", 0.9, -0.05);
      vitrine(g, 5.4, -6.3, "gnome", 0.9, -0.1);
      vitrine(g, -6.9, -3.4, "ring", 0.85, 0.5);
      vitrine(g, 6.9, -3.4, "phone", 0.85, -0.5);
      vitrine(g, -6.9, -0.6, "heart", 0.85, 0.6);
      vitrine(g, 6.9, -0.6, "dress", 0.85, -0.6);
      // framed story cards on back wall + big heart art
      for (let i = 0; i < 4; i++) {
        const fx = -5.4 + i * 3.6;
        box(g, fx, 3.9, -7.18, 1.7, 1.25, 0.08, goldM);
        box(g, fx, 3.9, -7.12, 1.45, 1.0, 0.06, whiteM);
        for (let k = 0; k < 3; k++) box(g, fx, 4.12 - k * 0.24, -7.08, 1.1 - k * 0.18, 0.07, 0.03, lam2(null, "#9aa4ae"));
      }
      const wallHeart = heartMesh(0.95, redM, 0.18);
      wallHeart.position.set(0, 4.35, -7.05); g.add(wallHeart);
      this.sways.push({ g: wallHeart, ph: 1.2, amp: 0.04 });
      const wallCrack = box(g, 0.06, 4.4, -6.92, 0.08, 1.3, 0.04, whiteM);
      wallCrack.rotation.z = 0.14;
      // donation box of belongings (origin story, shot 7)
      const crate = new T.Group(); crate.position.set(-3.6, 0, -2.2); crate.rotation.y = 0.35; g.add(crate);
      box(crate, 0, 0.42, 0, 1.7, 0.84, 1.25, lam2(rep(woodTex(), 1, 1), "#c8a878"));
      box(crate, 0, 0.88, 0, 1.78, 0.1, 1.33, lam2(null, "#a8825a"));
      const crateHeart = heartMesh(0.5, lam2(null, "#ff7a9a"), 0.16);
      crateHeart.position.set(-0.3, 1.25, 0.1); crateHeart.rotation.z = 0.3; crate.add(crateHeart);
      const crateRing = new T.Mesh(new T.TorusGeometry(0.34, 0.09, 9, 22), goldM);
      crateRing.position.set(0.45, 1.18, -0.1); crateRing.rotation.x = 0.5; crate.add(crateRing);
      // trophy pedestal (award, shot 8/9 visual anchor)
      const trophy = new T.Group(); trophy.position.set(3.8, 0, -2.0); g.add(trophy);
      box(trophy, 0, 0.5, 0, 1.15, 1.0, 1.15, whiteM);
      const cup = new T.Mesh(new T.CylinderGeometry(0.42, 0.2, 0.72, 14), goldM);
      cup.position.y = 1.72; cup.castShadow = true; trophy.add(cup);
      const stem = new T.Mesh(new T.CylinderGeometry(0.09, 0.13, 0.42, 9), goldM);
      stem.position.y = 1.2; trophy.add(stem);
      for (const sx of [-1, 1]) {
        const handle = new T.Mesh(new T.TorusGeometry(0.3, 0.06, 8, 18, Math.PI), goldM);
        handle.position.set(sx * 0.44, 1.78, 0); handle.rotation.z = sx * Math.PI / 2; trophy.add(handle);
      }
      const trophyHeart = heartMesh(0.34, redM, 0.1);
      trophyHeart.position.set(0, 2.32, 0); trophy.add(trophyHeart);
      this.sways.push({ g: trophyHeart, ph: 2.2, amp: 0.07 });
      // ceiling spotlights + warm lamps
      const lampM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false });
      for (const lx of [-4.6, 0, 4.6]) {
        const lamp = new T.Mesh(new T.SphereGeometry(0.17, 10, 9), lampM);
        lamp.position.set(lx, wallH - 0.75, -5.4); g.add(lamp);
        const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9a", transparent: true, depthWrite: false, opacity: 0.5 });
        const halo = new T.Sprite(haloMat);
        halo.scale.set(1.5, 1.5, 1); halo.position.copy(lamp.position); halo.renderOrder = 3; g.add(halo);
        const cone = new T.Mesh(new T.ConeGeometry(1.15, 3.6, 16, 1, true),
          new T.MeshBasicMaterial({ color: "#ffe9a8", transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide }));
        cone.position.set(lx, wallH - 2.5, -5.4); g.add(cone);
      }
      // benches for visitors
      for (const [bx, bz] of [[-2.6, 0.6], [2.6, 0.6]] as [number, number][]) {
        box(g, bx, 0.5, bz, 2.3, 0.14, 0.7, whiteM);
        for (const sx of [-0.95, 0.95]) box(g, bx + sx, 0.24, bz, 0.16, 0.48, 0.6, goldM);
      }
    }

    // ---- layered clouds (3 depths, all drifting) ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), color: "#ffffff", transparent: true, depthWrite: false, opacity: op });
    const cloudLayer = (n: number, op: number, y0: number, y1: number, z0: number, z1: number, w0: number, w1: number, sp0: number, sp1: number) => {
      for (let i = 0; i < n; i++) {
        const sp = new T.Sprite(puffM(op));
        const bx = rr2(-90, 170), by = rr2(y0, y1), bz = rr2(z0, z1), w = rr2(w0, w1);
        sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.42, 1); sp.renderOrder = 2;
        this.group.add(sp);
        this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(sp0, sp1), w });
      }
    };
    cloudLayer(12, 0.5, 24, 38, -95, -55, 26, 48, 0.7, 1.3);
    cloudLayer(10, 0.42, 15, 24, -70, -34, 20, 36, 0.45, 0.9);
    cloudLayer(7, 0.34, 8, 13, -52, -28, 16, 28, 0.3, 0.6);
  }

  private shotSun(id: number, s: (typeof SHOTS)[number], Lp: LightPreset) {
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
    discMat.color.set("#fff2b0");
    discMat.opacity = 0.95;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(64, 124, -170));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 4.5, -6);
    this.bounce.intensity = 4 * flick;
    this.bounce.color.set("#ffc46a");

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 44);
      cl.s.position.set(cl.bx + drift - 22 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.42, 1);
    }
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.5 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.15 + sw.ph + 1);
    }
    for (const pt of this.motes) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.4, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.75 * (1 - fall * 0.3);
    }
    // broken heart sculpture: halves pulse apart,
    // mini heart orbits — alive from frame 0.
    const exterior = cx === 0;
    this.buffalo.visible = exterior;
    if (exterior) {
      this.buffalo.position.y = 0.04 * Math.sin(tt * 1.8);
      this.buffalo.rotation.y = -0.25 + 0.14 * Math.sin(tt * 0.45);
      this.buffaloHead.rotation.z = 0.05 * Math.sin(tt * 1.1 + 0.6);
      this.buffaloHead.rotation.y = 0.22 * Math.sin(tt * 0.7);
      this.buffaloHead.position.y = 2.05 + 0.09 * Math.sin(tt * 2.0 + 1);
      const pulse = 0.06 * Math.sin(tt * 2.6);
      this.buffaloEars.forEach((half, i) => {
        half.position.x = i === 0 ? -0.16 - pulse : 0.34 + pulse;
      });
      this.buffaloTail.position.x = 0.85 * Math.sin(tt * 1.7);
      this.buffaloTail.position.y = 3.35 + 0.22 * Math.sin(tt * 2.6 + 1);
      this.buffaloTail.rotation.z = 0.3 * Math.sin(tt * 2.2);
    }
    // leg pedestal spotlight + sparkles: interior.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    void u;
    const shineOn = id === 5 || id === 6 || id === 7 || id === 8;
    this.shine.visible = shineOn;
    if (shineOn) {
      this.mopStone.rotation.y = tt * 0.8;
      this.mopStone.rotation.y = 0.5 * Math.sin(tt * 1.6);
      this.mopStone.position.y = 0.9 + 0.05 * Math.sin(tt * 2.2);
    }
    for (const sp of this.sparkles) {
      sp.s.visible = shineOn;
      if (!shineOn) continue;
      const ang = tt * 1.6 + sp.ph * Math.PI * 2;
      sp.s.position.set(sp.bx + Math.cos(ang) * 1.15, sp.by + Math.sin(tt * 2.4 + sp.ph * 9) * 0.4, sp.bz + Math.sin(ang) * 0.4);
      const tw = 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(tt * 5 + sp.ph * 12));
      sp.s.scale.set(tw, tw, 1);
      sp.mat.opacity = 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(tt * 4 + sp.ph * 10));
    }
    // floating hearts drifting through the gallery
    for (const mz of this.mosquitoes) {
      mz.s.visible = id >= 5 && id <= 8;
      if (!(id >= 5 && id <= 8)) continue;
      const p7 = (tt * 0.22 + mz.ph) % 1;
      const ang = tt * 3.2 + mz.ph * Math.PI * 2;
      mz.s.position.set(
        mz.bx + Math.cos(ang) * (0.5 + p7 * 2.6),
        mz.by + p7 * 2.2 + Math.sin(tt * 6 + mz.ph * 20) * 0.12,
        mz.bz + Math.sin(ang) * 0.5 - p7 * 1.6,
      );
      mz.mat.opacity = 0.9 * (1 - p7 * 0.55);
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
