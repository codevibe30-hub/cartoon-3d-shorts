// KUDA LUMPING MAKAN BELING sebagai satu scene
// three.js — low-poly bertekstur, SIANG CERAH langit
// biru bergradasi + awan berlapis bergerak. ANOMALI
// frame 0: kuda anyaman bambu BESAR bergerak +
// pecahan beling berkilau melayang di lapangan desa
// Jawa, pendopo joglo + gamelan, penari kesurupan +
// hero kaget di samping (tanpa gore/darah).
// Dua set sepanjang X: A lapangan desa (0),
// B interior pendopo terang (40). Fakta lewat VO +
// subtitle + aksi; tanpa kartu klaim. Kamera interior
// di dalam pendopo, menatap kira-kira -Z.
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
const thatchTex = () => ctex("kudaThatch", 512, 512, (g, r) => {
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
// Anyaman partisi kantor: pola kotak berarsir.
const bedekTex = () => ctex("kudaBedek", 512, 512, (g, r) => {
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
const clayTex = () => ctex("kudaClay", 512, 512, (g, r) => {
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
const groundTex = () => ctex("kudaGround", 512, 512, (g, r) => {
  g.fillStyle = "#6f9a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${84 + r() * 44 | 0},${140 + r() * 48 | 0},${52 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.82 ? `rgba(${52 + r() * 34 | 0},${104 + r() * 40 | 0},${40 + r() * 24 | 0},${0.25 + r() * 0.35})`
      : `rgba(${150 + r() * 44 | 0},${120 + r() * 34 | 0},${70 + r() * 26 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 3 + r() * 9);
  }
});
const leafTex = () => ctex("kudaLeaf", 256, 256, (g, r) => {
  g.fillStyle = "#3e7d34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${52 + r() * 40 | 0},${124 + r() * 48 | 0},${44 + r() * 28 | 0},${0.3 + r() * 0.35})`
      : `rgba(${110 + r() * 50 | 0},${168 + r() * 44 | 0},${66 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const barkTex = () => ctex("kudaBark", 256, 512, (g, r) => {
  g.fillStyle = "#5d4630"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 13) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${21 + r() * 14 | 0},${13 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${138 + r() * 40 | 0},${106 + r() * 30 | 0},${68 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
});
const woodTex = () => ctex("kudaWood", 256, 256, (g, r) => {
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
const rockTex = () => ctex("kudaRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a68"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${130 + r() * 44 | 0},${116 + r() * 38 | 0},${96 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : `rgba(${64 + r() * 30 | 0},${56 + r() * 26 | 0},${46 + r() * 20 | 0},${0.3 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// Sasak woven cloth: bold stripes + diamond motifs.
const clothTex = () => ctex("kudaCloth", 256, 256, (g, r) => {
  const cols = ["#0f766e", "#e8a33c", "#1d4e79", "#d62828", "#2a7a4a"];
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
const plasterTex = () => ctex("kudaPlaster", 512, 512, (g, r) => {
  g.fillStyle = "#dcebf4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(140,175,205,${0.12 + r() * 0.2})` : `rgba(255,255,255,${0.15 + r() * 0.22})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2 + r() * 6);
  }
  g.strokeStyle = "rgba(90,130,165,0.55)"; g.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
});
// Tanah lapangan desa dipadatkan abu-cokelat.
const cobbleTex = () => ctex("kudaCobble", 512, 512, (g, r) => {
  g.fillStyle = "#6f7d8c"; g.fillRect(0, 0, 512, 512);
  const cell = 58;
  for (let y = 0; y < 512 / cell + 1; y++) for (let x = 0; x < 512 / cell + 1; x++) {
    const cx2 = x * cell + (y % 2 ? cell / 2 : 0), cy2 = y * cell;
    const v = r();
    g.fillStyle = v < 0.4 ? "#93a3b2" : v < 0.75 ? "#7e8fa0" : "#a7b6c4";
    g.beginPath(); g.ellipse(cx2, cy2, cell * 0.44, cell * 0.4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,250,235,0.35)";
    g.beginPath(); g.ellipse(cx2 - 8, cy2 - 9, cell * 0.26, cell * 0.18, -0.4, 0, Math.PI * 2); g.fill();
  }
});
// White gallery wall + pale marble floor.
const galleryTex = () => ctex("kudaGallery", 512, 512, (g, r) => {
  g.fillStyle = "#eef4f8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(220,208,188,${0.1 + r() * 0.16})` : `rgba(255,255,252,${0.14 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 10, 2 + r() * 5);
  }
});
const marbleTex = () => ctex("kudaMarble", 512, 512, (g, r) => {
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
// Bendera merah-putih: merah di atas, putih di bawah.
const merahPutihTex = () => ctex("kudaMerahPutih", 256, 256, (g) => {
  g.fillStyle = "#d62828"; g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#fdfdf8"; g.fillRect(0, 128, 256, 128);
  g.strokeStyle = "rgba(120,100,80,0.5)"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
  g.fillStyle = "rgba(255,255,255,0.28)"; g.fillRect(0, 0, 256, 26);
  g.fillStyle = "rgba(90,60,40,0.16)"; g.fillRect(0, 226, 256, 30);
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteSpriteTex = () => ctex("kudaMoteSprite", 64, 64, (g) => {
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
  private kudaGede!: T.Group;
  private kudaHead!: T.Group;
  private belingOrbit!: T.Group;
  private kudaParts: T.Object3D[] = [];
  private belingBowl!: T.Mesh;
  private mosquitoes: Spark[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(20261211);
    const groundM = lam2(rep(groundTex(), 9, 9), "#ffffff");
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
    // Panel anyaman bambu: bedek berbingkai kayu +
    // cakram emas + rumbai merah (hiasan pendopo).
    const anyamanMesh = (sc = 1, mat: THREE.Material = whiteM) => {
      const g = new T.Group();
      box(g, 0, 0, 0, 1.7 * sc, 1.1 * sc, 0.1 * sc, lam2(rep(bedekTex(), 2, 1), "#ffffff"));
      box(g, 0, 0.58 * sc, 0.03 * sc, 1.8 * sc, 0.1 * sc, 0.12 * sc, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
      box(g, 0, -0.58 * sc, 0.03 * sc, 1.8 * sc, 0.1 * sc, 0.12 * sc, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
      const disc = new T.Mesh(new T.CylinderGeometry(0.24 * sc, 0.24 * sc, 0.06 * sc, 18), goldM);
      disc.rotation.x = Math.PI / 2; disc.position.set(0, 0.08 * sc, 0.09 * sc); g.add(disc);
      for (let i = 0; i < 5; i++) {
        const tassel = box(g, (-0.64 + i * 0.32) * sc, -0.78 * sc, 0.05 * sc, 0.09 * sc, 0.34 * sc, 0.04 * sc, i % 2 ? redM : goldM);
        tassel.rotation.z = (i - 2) * 0.08;
      }
      void mat;
      return g;
    };
    // Kuda kepang datar anyaman bambu (profil): badan,
    // leher, kepala, surai merah, pelana kain, ekor.
    const horseMesh = (sc = 1) => {
      const g = new T.Group(); g.scale.setScalar(sc);
      const shape = new T.Shape();
      shape.moveTo(-1.15, 0.95);
      shape.quadraticCurveTo(-1.3, 1.55, -0.75, 1.72);
      shape.quadraticCurveTo(0.1, 1.88, 0.62, 1.78);
      shape.quadraticCurveTo(0.95, 2.25, 1.18, 2.62);
      shape.lineTo(1.72, 2.5);
      shape.quadraticCurveTo(1.95, 2.34, 1.82, 2.14);
      shape.lineTo(1.3, 2.08);
      shape.quadraticCurveTo(1.05, 1.6, 0.92, 1.18);
      shape.quadraticCurveTo(0.4, 0.92, -0.35, 0.92);
      shape.quadraticCurveTo(-0.95, 0.9, -1.15, 0.95);
      const geo = new T.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 });
      const body = new T.Mesh(geo, lam2(rep(bedekTex(), 0.55, 0.55), "#f0d8ae"));
      body.castShadow = true; body.receiveShadow = true; g.add(body);
      const edge = new T.LineSegments(new T.EdgesGeometry(geo, 24), new T.LineBasicMaterial({ color: "#4a2f18" }));
      g.add(edge);
      for (let i = 0; i < 6; i++) {
        const mane = box(g, 0.78 + i * 0.085, 1.95 + i * 0.13, 0.07, 0.13, 0.42, 0.1, i % 2 ? redM : goldM);
        mane.rotation.z = -0.5;
      }
      const eye = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.05, 12), whiteM);
      eye.rotation.x = Math.PI / 2; eye.position.set(1.38, 2.38, 0.2); g.add(eye);
      const pupil = new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 0.06, 10), darkM);
      pupil.rotation.x = Math.PI / 2; pupil.position.set(1.4, 2.38, 0.21); g.add(pupil);
      const ear = new T.Mesh(new T.ConeGeometry(0.11, 0.34, 6), lam2(rep(bedekTex(), 1, 1), "#e8c898"));
      ear.position.set(1.12, 2.78, 0.07); ear.rotation.z = -0.25; g.add(ear);
      box(g, -0.05, 1.62, 0.1, 0.85, 0.5, 0.12, clothM);
      box(g, -0.05, 1.9, 0.12, 0.95, 0.1, 0.13, goldM);
      for (const [lx, lz] of [[-0.78, 0.02], [0.62, 0.02]] as [number, number][]) {
        const leg = box(g, lx, 0.45, lz, 0.17, 0.95, 0.13, lam2(rep(bedekTex(), 1, 1), "#e0c090"));
        leg.rotation.z = lx < 0 ? 0.14 : -0.14;
        box(g, lx + (lx < 0 ? -0.07 : 0.07), 0.03, lz, 0.24, 0.09, 0.16, darkM);
      }
      for (let i = 0; i < 4; i++) {
        const tailStrand = box(g, -1.28 - i * 0.05, 1.28 - i * 0.06, 0.07, 0.1, 0.85, 0.08, i % 2 ? redM : darkM);
        tailStrand.rotation.z = 0.32 + i * 0.07;
      }
      return g;
    };
    // Pecahan beling berkilau (aman: kristal cyan
    // transparan, tanpa gore) untuk mangkok + orbit.
    const shard = (sc = 1) => {
      const m = new T.Mesh(new T.TetrahedronGeometry(0.16 * sc, 0),
        new T.MeshBasicMaterial({ color: "#c8f2ff", transparent: true, opacity: 0.88, toneMapped: false }));
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      return m;
    };
    // Objek gamelan + atraksi chunky terbaca: kuda
    // mini, kendang, mangkok beling, saron, kelapa,
    // gong, pecut, bara api.
    const exhibit = (kind: string, sc = 1) => {
      const g = new T.Group(); g.scale.setScalar(sc);
      if (kind === "kudaMini") {
        const h = horseMesh(0.62); h.position.y = 0.12; g.add(h);
      } else if (kind === "kendang") {
        const drum = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 1.15, 14), lam2(rep(woodTex(), 2, 1), "#a86a34"));
        drum.rotation.z = Math.PI / 2; drum.position.y = 0.55; drum.castShadow = true; g.add(drum);
        for (const sx of [-0.58, 0.58]) {
          const skin = new T.Mesh(new T.CylinderGeometry(sx < 0 ? 0.42 : 0.34, sx < 0 ? 0.42 : 0.34, 0.05, 14), lam2(null, "#f2e2c2"));
          skin.rotation.z = Math.PI / 2; skin.position.set(sx, 0.55, 0); g.add(skin);
        }
        for (let i = 0; i < 6; i++) {
          const rope = new T.Mesh(new T.TorusGeometry(0.4 - i * 0.012, 0.028, 6, 18), lam2(null, "#e8d8ae"));
          rope.rotation.y = Math.PI / 2; rope.position.set(-0.45 + i * 0.18, 0.55, 0); g.add(rope);
        }
        box(g, 0, 0.1, 0, 1.0, 0.18, 0.6, darkM);
      } else if (kind === "beling") {
        const bowl = new T.Mesh(new T.CylinderGeometry(0.72, 0.4, 0.42, 18, 1, true), lam2(rep(woodTex(), 2, 1), "#8a5f36"));
        bowl.position.y = 0.62; bowl.castShadow = true; g.add(bowl);
        const rim = new T.Mesh(new T.TorusGeometry(0.72, 0.06, 8, 24), goldM);
        rim.rotation.x = Math.PI / 2; rim.position.y = 0.83; g.add(rim);
        const base = new T.Mesh(new T.CylinderGeometry(0.42, 0.5, 0.42, 14), lam2(rep(bedekTex(), 2, 1), "#c8a878"));
        base.position.y = 0.21; g.add(base);
        for (let i = 0; i < 14; i++) {
          const sh = shard(0.9 + r() * 0.9);
          const a = r() * Math.PI * 2, rad = r() * 0.45;
          sh.position.set(Math.cos(a) * rad, 0.86 + r() * 0.22, Math.sin(a) * rad);
          g.add(sh);
        }
        const big = shard(2.1); big.position.set(0.1, 1.28, 0.1); g.add(big);
      } else if (kind === "saron") {
        box(g, 0, 0.32, 0, 1.5, 0.34, 0.72, lam2(rep(woodTex(), 2, 1), "#7a4a2c"));
        box(g, 0, 0.52, 0.38, 1.54, 0.12, 0.06, goldM);
        for (let i = 0; i < 7; i++) {
          const bar = box(g, -0.6 + i * 0.2, 0.56 + Math.sin(i * 1.1) * 0.015, 0, 0.16, 0.07, 0.58, lam2(null, i % 2 ? "#e8c86a" : "#c8a83c"));
          bar.rotation.x = 0.03 * Math.sin(i * 2.1);
          const knob = new T.Mesh(new T.SphereGeometry(0.045, 8, 7), darkM);
          knob.position.set(-0.6 + i * 0.2, 0.62, 0); g.add(knob);
        }
        const mallet = beam(g, [0.55, 0.62, 0.3], [0.95, 1.0, 0.42], 0.035, darkM); void mallet;
        const mHead = new T.Mesh(new T.SphereGeometry(0.11, 9, 8), redM);
        mHead.position.set(0.52, 0.6, 0.29); g.add(mHead);
      } else if (kind === "kelapa") {
        for (const [kx, ky, kz, ks] of [[-0.34, 0.42, 0.1, 0.44], [0.36, 0.4, -0.05, 0.4], [0.02, 0.95, 0.05, 0.38]] as [number, number, number, number][]) {
          const nut = new T.Mesh(new T.SphereGeometry(ks, 13, 11), lam2(rep(barkTex(), 2, 2), "#9a7a4a"));
          nut.position.set(kx, ky, kz); nut.scale.y = 1.12; nut.castShadow = true; g.add(nut);
          for (let i = 0; i < 3; i++) {
            const dot = new T.Mesh(new T.SphereGeometry(0.05, 7, 6), darkM);
            dot.position.set(kx + (i - 1) * 0.13, ky + ks * 0.82, kz + ks * 0.72); g.add(dot);
          }
        }
        const husk = box(g, 0.62, 0.16, 0.34, 0.5, 0.12, 0.34, lam2(rep(thatchTex(), 1, 1), "#c8a878"));
        husk.rotation.set(0.2, 0.5, 0.3);
      } else if (kind === "gong") {
        for (const sx of [-0.72, 0.72]) box(g, sx, 0.85, 0, 0.14, 1.7, 0.14, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
        box(g, 0, 1.74, 0, 1.65, 0.16, 0.16, redM);
        box(g, 0, 0.08, 0, 1.65, 0.14, 0.3, darkM);
        const disc = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.09, 26), goldM);
        disc.rotation.x = Math.PI / 2; disc.position.y = 1.0; disc.castShadow = true; g.add(disc);
        const boss = new T.Mesh(new T.SphereGeometry(0.2, 12, 10), lam2(null, "#b8862c"));
        boss.position.set(0, 1.0, 0.1); boss.scale.z = 0.55; g.add(boss);
        const ring = new T.Mesh(new T.TorusGeometry(0.48, 0.035, 7, 26), lam2(null, "#8a6420"));
        ring.position.set(0, 1.0, 0.06); g.add(ring);
      } else if (kind === "pecut") {
        const handle = beam(g, [-0.55, 0.25, 0], [-0.15, 0.85, 0.05], 0.055, lam2(rep(woodTex(), 1, 1), "#6a4226")); void handle;
        const coil = new T.Mesh(new T.TorusGeometry(0.42, 0.05, 7, 24, Math.PI * 1.55), darkM);
        coil.position.set(0.28, 0.95, 0.05); coil.rotation.z = 0.7; g.add(coil);
        const coil2 = new T.Mesh(new T.TorusGeometry(0.28, 0.04, 7, 22, Math.PI * 1.4), lam2(null, "#4a3420"));
        coil2.position.set(0.42, 0.72, 0.1); coil2.rotation.z = 2.2; g.add(coil2);
        const tip = new T.Mesh(new T.ConeGeometry(0.09, 0.34, 7), redM);
        tip.position.set(0.78, 1.22, 0.08); tip.rotation.z = -1.1; g.add(tip);
        box(g, -0.62, 0.18, 0, 0.34, 0.16, 0.3, goldM);
      } else {
        const bowl = new T.Mesh(new T.CylinderGeometry(0.66, 0.36, 0.4, 16, 1, true), lam2(null, "#3a2c20"));
        bowl.position.y = 0.55; bowl.castShadow = true; g.add(bowl);
        const rim = new T.Mesh(new T.TorusGeometry(0.66, 0.055, 8, 22), lam2(null, "#6a4a30"));
        rim.rotation.x = Math.PI / 2; rim.position.y = 0.75; g.add(rim);
        for (let i = 0; i < 9; i++) {
          const coal = new T.Mesh(new T.DodecahedronGeometry(0.13 + r() * 0.08, 0),
            new T.MeshBasicMaterial({ color: i % 3 === 0 ? "#ffb03a" : i % 3 === 1 ? "#ff6a2a" : "#8a3a20", toneMapped: false }));
          const a = r() * Math.PI * 2, rad = r() * 0.38;
          coal.position.set(Math.cos(a) * rad, 0.78 + r() * 0.14, Math.sin(a) * rad);
          g.add(coal);
        }
        for (let i = 0; i < 4; i++) {
          const flame = new T.Mesh(new T.ConeGeometry(0.13, 0.52, 7),
            new T.MeshBasicMaterial({ color: i % 2 ? "#ffd23e" : "#ff8a3a", transparent: true, opacity: 0.85, toneMapped: false }));
          flame.position.set((r() - 0.5) * 0.55, 1.12, (r() - 0.5) * 0.4);
          flame.rotation.z = (r() - 0.5) * 0.35; g.add(flame);
        }
        box(g, 0, 0.16, 0, 0.95, 0.3, 0.95, lam2(rep(bedekTex(), 2, 1), "#c8a878"));
      }
      return g;
    };
    // Meja gamelan rendah + tiang bambu + kain latar
    // warna-warni + objek atraksi di atasnya.
    const gamelanStation = (parent: THREE.Object3D, x: number, z: number, kind: string, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 0.52, 0, 2.0, 0.14, 1.3, lam2(rep(woodTex(), 2, 1), "#9a6a3c"));
      for (const sx of [-0.88, 0.88]) for (const sz of [-0.52, 0.52])
        box(g, sx, 0.24, sz, 0.14, 0.48, 0.14, lam2(rep(barkTex(), 1, 1), "#6a4a30"));
      box(g, 0, 0.62, 0.68, 2.02, 0.1, 0.06, clothM);
      const ex = exhibit(kind, 0.92);
      ex.position.set(-0.15, 0.59, 0); g.add(ex);
      this.sways.push({ g: ex, ph: r() * 6.28, amp: 0.035 });
      for (const sx of [-1.02, 1.02]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 2.9, 7), lam2(rep(barkTex(), 1, 2), "#a8825a"));
        pole.position.set(sx, 1.45, -0.66); pole.castShadow = true; g.add(pole);
      }
      const cloth = box(g, 0, 2.35, -0.66, 2.1, 0.95, 0.05, clothM);
      cloth.castShadow = false;
      box(g, 0, 2.86, -0.66, 2.16, 0.09, 0.09, goldM);
      for (let i = 0; i < 6; i++) {
        const tassel = box(g, -0.85 + i * 0.34, 1.78, -0.63, 0.08, 0.26, 0.04, i % 2 ? redM : goldM);
        tassel.rotation.z = (i % 2 ? 0.1 : -0.1);
      }
      const mug = new T.Mesh(new T.CylinderGeometry(0.13, 0.11, 0.26, 12), redM);
      mug.position.set(0.72, 0.72, 0.36); g.add(mug);
      const tray = box(g, 0.58, 0.62, -0.2, 0.6, 0.05, 0.44, lam2(rep(bedekTex(), 1, 1), "#d8b98a")); tray.rotation.y = 0.3;
      return g;
    };
    // ---- Pendopo joglo desa (anomali latar) ----
    const plasterM = lam2(rep(plasterTex(), 3, 2), "#ffffff");
    const roofM = lam2(rep(thatchTex(), 3, 2), "#8a5a34");
    const pendopo = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 0.32, 0.4, 11.4, 0.64, 6.4, lam2(rep(clayTex(), 4, 2), "#c8a878"));
      box(g, 0, 2.5, -2.35, 10.6, 4.4, 0.4, lam2(rep(bedekTex(), 6, 3), "#e8d0a8"));
      for (const sx of [-5.15, 5.15]) box(g, sx, 2.5, -0.4, 0.4, 4.4, 4.2, lam2(rep(bedekTex(), 3, 3), "#dfc298"));
      for (const px of [-4.8, -2.4, 0, 2.4, 4.8]) {
        const pillar = new T.Mesh(new T.CylinderGeometry(0.17, 0.2, 4.6, 9), lam2(rep(woodTex(), 1, 2), "#6a4226"));
        pillar.position.set(px, 2.65, 2.35); pillar.castShadow = true; g.add(pillar);
        box(g, px, 0.78, 2.35, 0.52, 0.3, 0.52, lam2(rep(rockTex(), 1, 1), "#9a8a76"));
        box(g, px, 4.72, 2.35, 0.55, 0.28, 0.55, goldM);
      }
      box(g, 0, 4.95, 2.35, 11.2, 0.34, 0.4, lam2(rep(woodTex(), 3, 1), "#7a4a2c"));
      const roofLow = new T.Mesh(new T.ConeGeometry(8.6, 2.5, 4), roofM);
      roofLow.position.set(0, 6.35, -0.2); roofLow.rotation.y = Math.PI / 4; roofLow.scale.set(1, 1, 0.62);
      roofLow.castShadow = true; g.add(roofLow);
      box(g, 0, 7.62, -0.2, 5.6, 0.5, 3.2, lam2(rep(bedekTex(), 4, 1), "#e8d0a8"));
      const roofTop = new T.Mesh(new T.ConeGeometry(4.6, 2.3, 4), lam2(rep(thatchTex(), 2, 2), "#a86a3a"));
      roofTop.position.set(0, 8.95, -0.2); roofTop.rotation.y = Math.PI / 4; roofTop.scale.set(1, 1, 0.66);
      roofTop.castShadow = true; g.add(roofTop);
      const finial = new T.Mesh(new T.SphereGeometry(0.3, 11, 10), goldM);
      finial.position.set(0, 10.25, -0.2); g.add(finial);
      for (let i = 0; i < 5; i++) {
        const wx = -4.2 + i * 2.1;
        box(g, wx, 3.1, -2.1, 1.25, 1.7, 0.12, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
        box(g, wx, 3.1, -2.02, 1.02, 1.46, 0.08, new T.MeshBasicMaterial({ color: i % 2 ? "#ffe9a8" : "#cfeeff", toneMapped: false }));
        box(g, wx, 3.1, -1.96, 0.07, 1.46, 0.04, whiteM);
        box(g, wx, 2.12, -1.95, 1.3, 0.24, 0.3, clothM);
      }
      box(g, 0, 1.55, -2.08, 1.7, 2.5, 0.14, lam2(rep(woodTex(), 1, 2), "#5d3a20"));
      box(g, -0.42, 1.55, -1.98, 0.08, 2.3, 0.06, goldM);
      box(g, 0.42, 1.55, -1.98, 0.08, 2.3, 0.06, goldM);
      for (let i = 0; i < 3; i++) box(g, 0, 0.14 + i * 0.17, 4.1 - i * 0.42, 4.2 - i * 0.4, 0.28, 0.66, lam2(rep(rockTex(), 2, 1), "#b8a488"));
      const sign = anyamanMesh(1.25);
      sign.position.set(0, 5.55, 2.62); g.add(sign);
      this.sways.push({ g: sign, ph: 0.5, amp: 0.05 });
      for (const sx of [-1, 1]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 4.4, 7), lam2(rep(barkTex(), 1, 2), "#8a6a48"));
        pole.position.set(sx * 3.4, 2.2, 3.6); pole.castShadow = true; g.add(pole);
        const flag = box(g, sx * 3.4 + sx * 0.62, 3.95, 3.6, 1.2, 0.78, 0.04, lam2(rep(merahPutihTex(), 1, 1), "#ffffff"));
        this.sways.push({ g: flag, ph: sx, amp: 0.09 });
      }
      void plasterM;
      return g;
    };
    // Rumah desa Jawa: dinding bedek, atap genteng
    // miring, jendela kayu, kotak bunga.
    const rumahDesa = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, col = "#e8d0a8") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 1.85, 0, 5.4, 3.7, 4.2, lam2(rep(bedekTex(), 4, 3), col));
      box(g, 0, 0.3, 2.2, 5.7, 0.6, 0.5, lam2(rep(clayTex(), 3, 1), "#b8925e"));
      for (const sd of [-1, 1]) {
        const slab = box(g, 0, 4.55, sd * 1.28, 6.3, 0.22, 3.1, lam2(rep(thatchTex(), 3, 1), sd < 0 ? "#9a5a34" : "#a86a3a"));
        slab.rotation.x = sd * -0.52;
      }
      box(g, 0, 5.32, 0, 6.35, 0.24, 0.5, lam2(rep(woodTex(), 3, 1), "#6a4226"));
      for (const sx of [-2.45, 2.45]) {
        const pillar = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 3.4, 8), lam2(rep(woodTex(), 1, 2), "#6a4226"));
        pillar.position.set(sx, 1.95, 2.45); pillar.castShadow = true; g.add(pillar);
      }
      box(g, 0, 3.72, 2.45, 5.5, 0.24, 0.3, lam2(rep(woodTex(), 3, 1), "#7a4a2c"));
      for (const wx of [-1.75, 1.75]) {
        box(g, wx, 2.15, 2.14, 1.2, 1.35, 0.1, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
        box(g, wx, 2.15, 2.2, 0.98, 1.12, 0.07, new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false }));
        box(g, wx, 1.38, 2.3, 1.3, 0.26, 0.34, clothM);
        for (let i = 0; i < 4; i++) {
          const fl = new T.Mesh(new T.SphereGeometry(0.1, 7, 6), lam2(null, i % 2 ? "#e2457a" : "#ffd23e"));
          fl.position.set(wx - 0.45 + i * 0.3, 1.6, 2.38); g.add(fl);
        }
      }
      box(g, 0, 1.45, 2.14, 1.25, 2.5, 0.12, lam2(rep(woodTex(), 1, 2), "#5d3a20"));
      const knob = new T.Mesh(new T.SphereGeometry(0.08, 8, 7), goldM);
      knob.position.set(0.42, 1.45, 2.26); g.add(knob);
      return g;
    };
    // Bukit hijau bergerigi di latar (bukan kerucut
    // polos): craggyCone berlapis + pohon jauh.
    const bukitHijau = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const hillM = lam2(rep(leafTex(), 3, 2), "#7ab85e");
      const hillM2 = lam2(rep(leafTex(), 3, 2), "#5a9a48");
      const main = new T.Mesh(craggyCone(7.5, 11, 3.1), hillM);
      main.position.y = 5.2; main.castShadow = true; g.add(main);
      const side = new T.Mesh(craggyCone(5.2, 7.5, 5.7), hillM2);
      side.position.set(5.6, 3.5, 1.6); g.add(side);
      const side2 = new T.Mesh(craggyCone(4.2, 6, 8.3), hillM);
      side2.position.set(-5.2, 2.8, 2.2); g.add(side2);
      for (let i = 0; i < 7; i++) tree(g, -4.5 + i * 1.6, 4.6 + (i % 3) * 0.9, 0.85 + (i % 3) * 0.22);
      return g;
    };
    // ---- KUDA ANYAMAN BESAR + BELING MELAYANG:
    // anomali frame 0, selalu bergerak sejak awal ----
    {
      const g = new T.Group();
      const tikar = box(g, 0, 0.07, 0.3, 3.6, 0.12, 2.2, clothM); void tikar;
      const head = new T.Group(); head.position.set(0, 0.55, 0); g.add(head);
      const horse = horseMesh(1.18);
      horse.position.set(-0.35, 0.35, 0);
      head.add(horse);
      this.kudaParts.push(horse, head);
      const bowlEx = exhibit("beling", 0.95);
      bowlEx.position.set(1.55, 0.1, 0.75); g.add(bowlEx);
      const orbit = new T.Group(); orbit.position.set(1.35, 3.15, 0.55); g.add(orbit);
      for (let i = 0; i < 9; i++) {
        const sh = shard(1.1 + (i % 3) * 0.55);
        const a = (i / 9) * Math.PI * 2;
        sh.position.set(Math.cos(a) * 0.85, Math.sin(a * 2) * 0.3, Math.sin(a) * 0.4);
        orbit.add(sh);
      }
      const bigShard = shard(2.6); bigShard.position.set(0, 0.15, 0.15); orbit.add(bigShard);
      g.position.set(BUFFALO_SPOT.x, 0, BUFFALO_SPOT.z);
      g.rotation.y = -0.25;
      g.scale.setScalar(0.95);
      this.group.add(g);
      this.kudaGede = g;
      this.kudaHead = head;
      this.belingOrbit = orbit;
    }
    // ---- spotlight mangkok beling (shot 6 ECU) ----
    {
      const g = new T.Group();
      const discM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false, transparent: true, opacity: 0.5 });
      const disc = new T.Mesh(new T.CircleGeometry(1.25, 26), discM);
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.06; g.add(disc);
      const ped = box(g, 0, 0.4, 0, 1.5, 0.8, 1.5, lam2(rep(bedekTex(), 2, 1), "#e8d0a8"));
      void ped;
      box(g, 0, 0.84, 0, 1.62, 0.1, 1.62, goldM);
      const legEx = exhibit("beling", 1.3);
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
      this.belingBowl = legEx as unknown as T.Mesh;
      for (let i = 0; i < 8; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), color: i % 3 === 0 ? "#ffe98a" : i % 3 === 1 ? "#ff9ab8" : "#ffb86a", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.4, 0.4, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.sparkles.push({ s: sp, mat, bx: 40, by: 1.8, bz: -3.1, ph: i / 8 });
      }
      // kilau beling beterbangan di pendopo
      for (let i = 0; i < 7; i++) {
        const mat = new T.SpriteMaterial({ map: moteSpriteTex(), color: "#ffd98a", transparent: true, depthWrite: false, opacity: 0.9 });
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
    const dressStreet = (g: THREE.Object3D, cx: number) => {
      const treeSpots: [number, number, number][] = [[-10.5, -5, 1.5], [10.8, -6, 1.6], [-13, -11, 1.9], [13.5, -12, 2.0], [-8.5, 2.5, 1.15], [9, 3, 1.2]];
      for (const [x, z, s] of treeSpots) tree(g, x, z, s);
      for (const [x, z, s] of [[-5.6, 2.8, 1.4], [6.2, 3.1, 1.5], [-7.2, -3.5, 1.1], [7.6, -4, 1.15], [-4.6, 0.5, 0.95], [5.2, 0.2, 1.0]] as [number, number, number][]) bush(g, x, z, s);
      for (let i = 0; i < 10; i++) tuft(g, (i % 2 ? 1 : -1) * rr2(7.5, 12), rr2(-4.5, 5.5), rr2(0.8, 1.3));
      // perbukitan hijau jauh berlapis + pohon siluet
      for (let i = 0; i < 9; i++) {
        const bx = -72 + i * 17 + (i % 3) * 3, bh = 15 + ((i * 37) % 13), bz = -92 - (i % 4) * 10;
        const hill = new T.Mesh(craggyCone(13 + (i % 3) * 3, bh, i * 1.7 + 2), lam2(rep(leafTex(), 3, 2), i % 2 ? "#6aa854" : "#82bc66"));
        hill.position.set(bx, bh / 2 - 0.6, bz);
        hill.castShadow = false;
        g.add(hill);
      }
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

    // SET A — lapangan desa Jawa eksterior (shots 1/2/3/4/9/10)
    {
      const g = baseSet(0);
      const plaza = new T.Mesh(new T.CircleGeometry(10.5, 32), lam2(rep(clayTex(), 6, 6), "#e8c898"));
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, -3.5); plaza.scale.y = 0.78;
      plaza.receiveShadow = true; g.add(plaza);
      const carpet = new T.Mesh(new T.BoxGeometry(2.6, 0.06, 12), clothM);
      carpet.position.set(0, 0.05, -1.5); carpet.receiveShadow = true; g.add(carpet);
      // pendopo joglo + rumah desa + bukit hijau
      pendopo(g, 0, -9.5, 1.12, 0);
      rumahDesa(g, -9.2, -8.5, 0.95, 0.3, "#e8d0a8");
      rumahDesa(g, 9.4, -9.0, 0.95, -0.3, "#f0dcb8");
      rumahDesa(g, -8.6, -15.5, 1.05, 0.14, "#dfc298");
      rumahDesa(g, 8.8, -16.0, 1.05, -0.14, "#ecd8b0");
      rumahDesa(g, -2.0, -19.5, 1.15, 0.05, "#e4cc9e");
      bukitHijau(g, -16.5, -17, 0.95);
      bukitHijau(g, 16.8, -18, 1.05);
      // barisan gamelan di lapangan: kuda mini, kendang...
      gamelanStation(g, -4.6, -3.4, "kudaMini", 0.95, 0.25);
      gamelanStation(g, 4.8, -3.8, "kendang", 0.95, -0.25);
      gamelanStation(g, -6.8, -6.2, "saron", 0.85, 0.45);
      gamelanStation(g, 7.0, -6.6, "kelapa", 0.85, -0.45);
      gamelanStation(g, -3.1, -6.4, "gong", 0.8, 0.12);
      gamelanStation(g, 3.3, -6.8, "pecut", 0.8, -0.12);
      // umbul-umbul hajatan warna-warni di tepi lapangan
      for (const [ux, uz, uc] of [[-6.2, 1.2, "#d62828"], [6.2, 1.2, "#0f766e"], [-7.8, -1.8, "#e8a33c"], [7.8, -1.8, "#7a4a9a"]] as [number, number, string][]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 4.6, 7), lam2(rep(barkTex(), 1, 2), "#8a6a48"));
        pole.position.set(ux, 2.3, uz); pole.castShadow = true; g.add(pole);
        const banner = box(g, ux + 0.34, 3.7, uz, 0.62, 1.9, 0.04, lam2(rep(clothTex(), 1, 2), uc));
        banner.rotation.z = 0.06;
        this.sways.push({ g: banner, ph: ux, amp: 0.08 });
      }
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
      dressStreet(g, 0);
    }
    // SET B — interior pendopo terang (shots 5/6/7/8)
    {
      const g = new T.Group(); g.position.set(40, 0, 0); this.group.add(g);
      const wallH = 5.4;
      const galleryM = lam2(rep(bedekTex(), 7, 3), "#f0dcb8");
      const back = box(g, 0, wallH / 2, -7.6, 17, wallH, 0.7, galleryM);
      back.castShadow = false;
      for (const sx of [-1, 1]) {
        const side = box(g, sx * 8.2, wallH / 2, -1.6, 0.7, wallH, 13, galleryM);
        side.castShadow = false;
      }
      const ceil = box(g, 0, wallH + 0.25, -1.6, 17, 0.6, 13.5, lam2(rep(thatchTex(), 4, 3), "#c8a878"));
      ceil.castShadow = false;
      for (let i = 0; i < 5; i++) box(g, 0, wallH - 0.12, -6.4 + i * 2.6, 16.4, 0.24, 0.3, lam2(rep(woodTex(), 3, 1), "#7a4a2c"));
      // lantai tanah dipoles + tikar anyaman
      const floor = box(g, 0, -0.14, -1.4, 17, 0.3, 14, lam2(rep(clayTex(), 5, 4), "#e0bc88"));
      floor.castShadow = false;
      const runner = new T.Mesh(new T.BoxGeometry(2.4, 0.05, 11), clothM);
      runner.position.set(0, 0.03, -2.2); runner.receiveShadow = true; g.add(runner);
      const gloss = new T.Mesh(new T.CircleGeometry(3.4, 28),
        new T.MeshBasicMaterial({ color: "#ffdf9a", toneMapped: false, transparent: true, opacity: 0.18 }));
      gloss.rotation.x = -Math.PI / 2; gloss.position.set(0, 0.04, -3.2); g.add(gloss);
      // barisan gamelan sepanjang dinding pendopo
      gamelanStation(g, -5.2, -6.3, "kudaMini", 0.9, 0.1);
      gamelanStation(g, -2.7, -6.5, "kendang", 0.9, 0.05);
      gamelanStation(g, 2.9, -6.5, "saron", 0.9, -0.05);
      gamelanStation(g, 5.4, -6.3, "kelapa", 0.9, -0.1);
      gamelanStation(g, -6.9, -3.4, "gong", 0.85, 0.5);
      gamelanStation(g, 6.9, -3.4, "pecut", 0.85, -0.5);
      gamelanStation(g, -6.9, -0.6, "bara", 0.85, 0.6);
      gamelanStation(g, 6.9, -0.6, "kendang", 0.85, -0.6);
      // panel anyaman dinding + hiasan anyaman besar
      for (let i = 0; i < 4; i++) {
        const fx = -5.4 + i * 3.6;
        box(g, fx, 3.9, -7.18, 1.7, 1.25, 0.08, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
        box(g, fx, 3.9, -7.12, 1.45, 1.0, 0.06, lam2(rep(bedekTex(), 2, 1), "#f0d8ae"));
        for (let k = 0; k < 3; k++) box(g, fx, 4.12 - k * 0.24, -7.08, 1.1 - k * 0.18, 0.09, 0.03, k % 2 ? redM : goldM);
      }
      const wallEnv = anyamanMesh(1.0);
      wallEnv.position.set(0, 4.35, -7.05); g.add(wallEnv);
      this.sways.push({ g: wallEnv, ph: 1.2, amp: 0.04 });
      // keranjang kelapa + kuda mini (shot 7)
      const crate = new T.Group(); crate.position.set(-3.6, 0, -2.2); crate.rotation.y = 0.35; g.add(crate);
      box(crate, 0, 0.42, 0, 1.7, 0.84, 1.25, lam2(rep(woodTex(), 1, 1), "#c8a878"));
      box(crate, 0, 0.88, 0, 1.78, 0.1, 1.33, lam2(null, "#a8825a"));
      const crateEnv = anyamanMesh(0.55);
      crateEnv.position.set(-0.3, 1.25, 0.1); crateEnv.rotation.z = 0.3; crate.add(crateEnv);
      const crateClock = exhibit("kelapa", 0.42);
      crateClock.position.set(0.45, 0.95, -0.1); crateClock.rotation.x = 0.2; crate.add(crateClock);
      // gong ageng di dudukan (shot 8/9 visual anchor)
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
      const tagDisc = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.1, 22), redM);
      tagDisc.rotation.x = Math.PI / 2; tagDisc.position.set(0, 2.38, 0); trophy.add(tagDisc);
      const tagInner = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.12, 18), lam2(null, "#ffd23e"));
      tagInner.rotation.x = Math.PI / 2; tagInner.position.set(0, 2.38, 0); trophy.add(tagInner);
      this.sways.push({ g: tagDisc, ph: 2.2, amp: 0.07 });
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
      // bangku penonton pendopo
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
    // kuda anyaman besar bergoyang + beling mengorbit
    // berkilau — hidup sejak frame 0.
    const exterior = cx === 0;
    this.kudaGede.visible = exterior;
    if (exterior) {
      this.kudaGede.position.y = 0.04 * Math.sin(tt * 1.8);
      this.kudaGede.rotation.y = -0.25 + 0.14 * Math.sin(tt * 0.45);
      this.kudaHead.rotation.z = 0.05 * Math.sin(tt * 1.1 + 0.6);
      this.kudaHead.rotation.y = 0.22 * Math.sin(tt * 0.7);
      this.kudaHead.position.y = 0.55 + 0.09 * Math.sin(tt * 2.0 + 1);
      const pulse = 0.05 * Math.sin(tt * 2.6);
      this.kudaParts[0].position.x = -0.35 + pulse;
      this.kudaParts[0].rotation.z = 0.045 * Math.sin(tt * 3.1);
      this.belingOrbit.position.x = 1.35 + 0.3 * Math.sin(tt * 1.7);
      this.belingOrbit.position.y = 3.15 + 0.22 * Math.sin(tt * 2.6 + 1);
      this.belingOrbit.rotation.y = tt * 1.9;
      this.belingOrbit.rotation.z = 0.3 * Math.sin(tt * 2.2);
    }
    // spotlight mangkok beling + sparkles: pendopo.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    void u;
    const shineOn = id === 5 || id === 6 || id === 7 || id === 8;
    this.shine.visible = shineOn;
    if (shineOn) {
      this.belingBowl.rotation.y = 0.5 * Math.sin(tt * 1.6);
      this.belingBowl.rotation.y = 0.5 * Math.sin(tt * 1.6);
      this.belingBowl.position.y = 0.9 + 0.05 * Math.sin(tt * 2.2);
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
    // kilau beling melayang di pendopo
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
