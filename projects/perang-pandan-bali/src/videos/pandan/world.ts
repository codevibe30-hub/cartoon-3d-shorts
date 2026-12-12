// PENJARA SAN PEDRO sebagai satu scene three.js —
// low-poly bertekstur, SIANG CERAH langit biru
// bergradasi + awan berlapis bergerak. ANOMALI
// frame 0: gerbang penjara TERBUKA, pasar ramai +
// keluarga berjalan di dalam, blok sel balkon di
// belakang, hero kaget di samping. Dua set
// sepanjang X: A halaman penjara (0), B interior
// sel kontras mewah vs sempit (40). Fakta lewat
// VO + subtitle + aksi; tanpa kartu klaim. Kamera
// interior di dalam ruangan, menatap kira-kira -Z.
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
const thatchTex = () => ctex("pandanThatch", 512, 512, (g, r) => {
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
// Anyaman partisi sel: pola kotak berarsir.
const bedekTex = () => ctex("pandanBedek", 512, 512, (g, r) => {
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
const clayTex = () => ctex("pandanClay", 512, 512, (g, r) => {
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
const groundTex = () => ctex("pandanGround", 512, 512, (g, r) => {
  g.fillStyle = "#6f9a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${84 + r() * 44 | 0},${140 + r() * 48 | 0},${52 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.82 ? `rgba(${52 + r() * 34 | 0},${104 + r() * 40 | 0},${40 + r() * 24 | 0},${0.25 + r() * 0.35})`
      : `rgba(${150 + r() * 44 | 0},${120 + r() * 34 | 0},${70 + r() * 26 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 3 + r() * 9);
  }
});
const leafTex = () => ctex("pandanLeaf", 256, 256, (g, r) => {
  g.fillStyle = "#3e7d34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${52 + r() * 40 | 0},${124 + r() * 48 | 0},${44 + r() * 28 | 0},${0.3 + r() * 0.35})`
      : `rgba(${110 + r() * 50 | 0},${168 + r() * 44 | 0},${66 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const barkTex = () => ctex("pandanBark", 256, 512, (g, r) => {
  g.fillStyle = "#5d4630"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 13) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${21 + r() * 14 | 0},${13 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${138 + r() * 40 | 0},${106 + r() * 30 | 0},${68 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
});
const woodTex = () => ctex("pandanWood", 256, 256, (g, r) => {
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
const rockTex = () => ctex("pandanRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a68"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${130 + r() * 44 | 0},${116 + r() * 38 | 0},${96 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : `rgba(${64 + r() * 30 | 0},${56 + r() * 26 | 0},${46 + r() * 20 | 0},${0.3 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// Sasak woven cloth: bold stripes + diamond motifs.
const clothTex = () => ctex("pandanCloth", 256, 256, (g, r) => {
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
const plasterTex = () => ctex("pandanPlaster", 512, 512, (g, r) => {
  g.fillStyle = "#e8d9bd"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(190,150,105,${0.12 + r() * 0.2})` : `rgba(255,255,255,${0.15 + r() * 0.22})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2 + r() * 6);
  }
  g.strokeStyle = "rgba(150,110,70,0.55)"; g.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  for (let x = 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
});
// Paving halaman penjara abu hangat.
const cobbleTex = () => ctex("pandanCobble", 512, 512, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 512, 512);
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
const galleryTex = () => ctex("pandanGallery", 512, 512, (g, r) => {
  g.fillStyle = "#eef4f8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(220,208,188,${0.1 + r() * 0.16})` : `rgba(255,255,252,${0.14 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 10, 2 + r() * 5);
  }
});
const marbleTex = () => ctex("pandanMarble", 512, 512, (g, r) => {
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
// Bendera Bolivia: merah-kuning-hijau (flag + aksen).
const polengTex = () => ctex("pandanPoleng", 256, 256, (g) => {
  const n = 6, c = 256 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = (i + j) % 2 ? "#232323" : "#f4efe2";
    g.fillRect(i * c, j * c, c, c);
  }
  g.fillStyle = "rgba(255,255,255,0.20)"; g.fillRect(0, 0, 256, 26);
  g.strokeStyle = "rgba(90,70,40,0.5)"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteSpriteTex = () => ctex("pandanMoteSprite", 64, 64, (g) => {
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
  private flying: { m: T.Mesh; ph: number; x0: number; z0: number; x1: number; z1: number; h: number }[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(20261212);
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
    // Kunci sel chunky: ring + batang + gigi emas.
    const keyMesh = (sc = 1, mat: THREE.Material = goldM) => {
      void mat;
      const g = new T.Group();
      const body = new T.Mesh(new T.SphereGeometry(0.72 * sc, 20, 16), lam2(null, "#d62828"));
      body.scale.y = 0.88; body.castShadow = true; g.add(body);
      const shine2 = new T.Mesh(new T.SphereGeometry(0.2 * sc, 10, 9),
        new T.MeshBasicMaterial({ color: "#ffb3a0", toneMapped: false }));
      shine2.position.set(-0.3 * sc, 0.34 * sc, 0.55 * sc); shine2.scale.set(1, 0.6, 0.4); g.add(shine2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new T.Mesh(new T.ConeGeometry(0.16 * sc, 0.55 * sc, 5), lam2(null, "#2a7a4a"));
        leaf.position.set(Math.sin(a) * 0.3 * sc, 0.66 * sc, Math.cos(a) * 0.3 * sc);
        leaf.rotation.set(Math.cos(a) * 1.05, 0, -Math.sin(a) * 1.05);
        leaf.scale.z = 0.4; g.add(leaf);
      }
      const stem = new T.Mesh(new T.CylinderGeometry(0.06 * sc, 0.09 * sc, 0.4 * sc, 7), lam2(null, "#5b3a22"));
      stem.position.y = 0.82 * sc; stem.rotation.z = 0.25; g.add(stem);
      return g;
    };
    // Objek penjara chunky + terbaca: papan iklan sel,
    // koper uang, bak air panas, peti buah, peti barang,
    // jam gereja, kamera turis, kunci sel.
    const exhibit = (kind: string, sc = 1) => {
      const g = new T.Group(); g.scale.setScalar(sc);
      if (kind === "letter") {
        // papan iklan sel kecil: papan kayu + gambar
        // rumah mini + garis iklan (bukan papan klaim)
        box(g, 0, 0.95, 0, 1.35, 1.6, 0.08, lam2(rep(woodTex(), 1, 1), "#a87a48"));
        box(g, 0, 0.98, 0.06, 1.15, 1.4, 0.04, whiteM);
        box(g, 0, 1.32, 0.1, 0.62, 0.5, 0.03, lam2(null, "#f2c14e"));
        const roof = box(g, 0, 1.66, 0.1, 0.8, 0.16, 0.03, redM); roof.rotation.z = 0.0;
        box(g, 0, 1.22, 0.12, 0.24, 0.32, 0.03, lam2(null, "#5b3a22"));
        for (let i = 0; i < 3; i++) box(g, 0, 0.88 - i * 0.22, 0.1, 0.85 - i * 0.14, 0.08, 0.03, lam2(null, "#7d8ea0"));
        const stamp = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.05, 18), redM);
        stamp.rotation.x = Math.PI / 2; stamp.position.set(0.44, 0.52, 0.1); g.add(stamp);
        for (const sx of [-0.5, 0.5]) box(g, sx, 0.12, 0, 0.1, 0.35, 0.1, darkM);
      } else if (kind === "briefcase") {
        box(g, 0, 0.62, 0, 1.35, 0.95, 0.34, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
        box(g, 0, 0.62, 0.19, 1.35, 0.1, 0.03, goldM);
        for (const sx of [-0.42, 0.42]) box(g, sx, 0.62, 0.2, 0.18, 0.22, 0.04, goldM);
        const handle = new T.Mesh(new T.TorusGeometry(0.34, 0.06, 8, 20, Math.PI), darkM);
        handle.position.y = 1.1; g.add(handle);
        const tag = box(g, 0.55, 0.95, 0.22, 0.34, 0.22, 0.03, lam2(null, "#ffd23e")); tag.rotation.z = -0.3;
      } else if (kind === "hottub") {
        // bak air panas sel mewah: bak kayu + air
        // biru glossy + gelembung + keran emas
        const tub = new T.Mesh(new T.CylinderGeometry(0.85, 0.72, 0.78, 18), lam2(rep(woodTex(), 2, 1), "#8a5f36"));
        tub.position.y = 0.42; tub.castShadow = true; g.add(tub);
        const rim2 = new T.Mesh(new T.TorusGeometry(0.85, 0.09, 9, 24), lam2(null, "#c9974f"));
        rim2.rotation.x = Math.PI / 2; rim2.position.y = 0.82; g.add(rim2);
        const water = new T.Mesh(new T.CylinderGeometry(0.76, 0.76, 0.08, 18),
          new T.MeshBasicMaterial({ color: "#e5383b", toneMapped: false }));
        water.position.y = 0.8; g.add(water);
        for (let i = 0; i < 9; i++) {
          const bub = new T.Mesh(new T.SphereGeometry(0.09 + (i % 3) * 0.035, 9, 8), whiteM);
          bub.position.set(Math.sin(i * 2.4) * 0.5, 0.88 + (i % 2) * 0.07, Math.cos(i * 2.4) * 0.5);
          g.add(bub);
        }
        const tap = new T.Mesh(new T.TorusGeometry(0.24, 0.055, 8, 16, Math.PI), goldM);
        tap.position.set(0, 1.05, -0.78); g.add(tap);
        box(g, 0, 0.82, -0.95, 0.14, 0.5, 0.14, goldM);
      } else if (kind === "laptop") {
        // peti buah pasar warna-warni
        box(g, 0, 0.34, 0, 1.35, 0.62, 0.95, lam2(rep(woodTex(), 1, 1), "#b98a52"));
        for (const sy of [0.14, 0.36, 0.58]) box(g, 0, sy, 0.49, 1.38, 0.09, 0.04, lam2(null, "#8a6a42"));
        const fruitCols = ["#d62828", "#e2453c", "#c1121f", "#f04e36", "#e5383b"];
        for (let i = 0; i < 12; i++) {
          const fr = new T.Mesh(new T.SphereGeometry(0.17, 10, 9), lam2(null, fruitCols[i % fruitCols.length]));
          fr.position.set(-0.48 + (i % 4) * 0.32, 0.72 + Math.floor(i / 8) * 0.24, -0.24 + Math.floor((i % 8) / 4) * 0.44);
          fr.castShadow = true; g.add(fr);
        }
      } else if (kind === "crate") {
        box(g, 0, 0.55, 0, 1.25, 1.1, 0.95, lam2(rep(woodTex(), 1, 1), "#c9a06a"));
        box(g, 0, 1.12, 0, 1.28, 0.08, 0.24, lam2(null, "#8a6a42"));
        box(g, 0, 0.55, 0.49, 0.24, 1.12, 0.03, lam2(null, "#8a6a42"));
        box(g, -0.3, 0.72, 0.5, 0.52, 0.36, 0.03, whiteM);
        for (let i = 0; i < 2; i++) box(g, -0.3, 0.8 - i * 0.16, 0.52, 0.38, 0.05, 0.02, lam2(null, "#7d8ea0"));
        box(g, 0.38, 0.34, 0.5, 0.42, 0.18, 0.03, redM);
      } else if (kind === "clock") {
        const rim = new T.Mesh(new T.CylinderGeometry(0.68, 0.68, 0.16, 24), lam2(null, "#0f766e"));
        rim.rotation.x = Math.PI / 2; rim.position.y = 0.95; rim.castShadow = true; g.add(rim);
        const face = new T.Mesh(new T.CylinderGeometry(0.57, 0.57, 0.05, 24), whiteM);
        face.rotation.x = Math.PI / 2; face.position.set(0, 0.95, 0.09); g.add(face);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * Math.PI * 2;
          box(g, Math.sin(a) * 0.46, 0.95 + Math.cos(a) * 0.46, 0.13, 0.05, 0.1, 0.02, darkM);
        }
        const h1 = box(g, 0.1, 1.08, 0.14, 0.07, 0.42, 0.02, darkM); h1.rotation.z = -0.7;
        const h2 = box(g, -0.14, 1.02, 0.14, 0.05, 0.52, 0.02, redM); h2.rotation.z = 1.15;
        box(g, 0, 0.14, 0, 0.8, 0.14, 0.4, darkM);
      } else if (kind === "phone") {
        const ph = box(g, 0, 0.85, 0, 0.68, 1.35, 0.1, darkM); ph.rotation.z = -0.08;
        const scr = box(g, 0, 0.88, 0.06, 0.56, 1.16, 0.03, new T.MeshBasicMaterial({ color: "#dff4ff", toneMapped: false }));
        scr.rotation.z = -0.08;
        const b1 = box(g, -0.1, 1.18, 0.1, 0.36, 0.2, 0.02, lam2(null, "#0f766e")); b1.rotation.z = -0.08;
        const b2 = box(g, 0.1, 0.88, 0.1, 0.36, 0.2, 0.02, whiteM); b2.rotation.z = -0.08;
        const b3 = box(g, -0.1, 0.58, 0.1, 0.3, 0.18, 0.02, lam2(null, "#ffd23e")); b3.rotation.z = -0.08;
      } else {
        const kk = keyMesh(0.95); kk.position.y = 1.0; kk.rotation.z = -0.18; g.add(kk);
        box(g, 0, 0.35, -0.08, 1.2, 0.55, 0.08, lam2(rep(woodTex(), 1, 1), "#a87a48"));
        for (const sx of [-0.45, 0, 0.45]) {
          const hook = new T.Mesh(new T.TorusGeometry(0.09, 0.03, 7, 14), goldM);
          hook.position.set(sx, 0.42, 0.02); g.add(hook);
        }
      }
      return g;
    };
    // Lapak pasar: meja kayu + payung warna-warni +
    // peti barang + objek di atas meja.
    const marketStall = (parent: THREE.Object3D, x: number, z: number, kind: string, s = 1, rotY = 0, umb = "#d62828") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 0.92, 0, 1.9, 0.12, 1.25, lam2(rep(woodTex(), 1, 1), "#d8b98a"));
      for (const sx of [-0.82, 0.82]) box(g, sx, 0.44, 0, 0.14, 0.88, 1.1, lam2(null, "#7a5a38"));
      box(g, 0, 0.45, -0.5, 1.7, 0.8, 0.08, lam2(rep(clothTex(), 1, 1), "#ffffff"));
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 2.5, 8), barkM);
      pole.position.set(0.55, 1.9, -0.3); pole.castShadow = true; g.add(pole);
      const canopy = new T.Mesh(new T.ConeGeometry(1.65, 0.62, 10), lam2(rep(clothTex(), 3, 1), umb));
      canopy.position.set(0.55, 3.05, -0.3); canopy.castShadow = true; g.add(canopy);
      const tip = new T.Mesh(new T.SphereGeometry(0.11, 9, 8), goldM);
      tip.position.set(0.55, 3.42, -0.3); g.add(tip);
      this.sways.push({ g: canopy, ph: r() * 6.28, amp: 0.045 });
      const ex = exhibit(kind, 0.92);
      ex.position.set(-0.18, 0.98, 0); g.add(ex);
      this.sways.push({ g: ex, ph: r() * 6.28, amp: 0.035 });
      const part = box(g, 0, 1.85, -0.62, 1.95, 1.75, 0.06, glassM);
      part.castShadow = false; part.visible = false;
      const mug = new T.Mesh(new T.CylinderGeometry(0.13, 0.11, 0.26, 12), redM);
      mug.position.set(0.68, 1.11, 0.32); g.add(mug);
      const paper = box(g, 0.55, 1.0, -0.18, 0.55, 0.03, 0.72, whiteM); paper.rotation.y = 0.35;
      return g;
    };
    // ---- Blok sel San Pedro balkon (anomali latar) ----
    const plasterM = lam2(rep(plasterTex(), 3, 2), "#ffffff");
    const roofM = lam2(rep(woodTex(), 2, 1), "#9a4a34");
    // Blok sel bertingkat balkon: dinding adobe
    // bertekstur, jendela berjeruji, balkon tiap
    // lantai dengan jemuran warna-warni, atap genteng.
    const prisonBlock = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 3.8, 0, 12, 7.6, 4.4, lam2(rep(plasterTex(), 4, 3), "#e6cf9f"));
      box(g, 0, 0.35, 2.35, 12.4, 0.7, 0.5, lam2(rep(rockTex(), 4, 1), "#a8906c"));
      const roof = box(g, 0, 7.85, 0, 12.6, 0.35, 5.2, roofM); roof.rotation.x = 0.06;
      for (let i = 0; i < 9; i++) box(g, -5.6 + i * 1.4, 8.05, 0.4, 0.5, 0.18, 4.6, lam2(null, i % 2 ? "#b85a3c" : "#9a4a34"));
      box(g, -3.6, 8.35, -0.6, 2.6, 0.7, 2.2, lam2(rep(plasterTex(), 2, 1), "#dcc49a"));
      const winM = new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false });
      const winM2 = new T.MeshBasicMaterial({ color: "#bfe6f5", toneMapped: false });
      const laundryCols = ["#d62828", "#f7d117", "#007934", "#3b5b9a", "#e8a33c", "#b03a6e"];
      for (let fl = 0; fl < 3; fl++) {
        const by = 1.15 + fl * 2.25;
        box(g, 0, by, 2.75, 11.6, 0.16, 1.1, lam2(rep(woodTex(), 4, 1), "#a87a48"));
        box(g, 0, by + 0.85, 3.24, 11.6, 0.09, 0.09, darkM);
        for (let i = 0; i < 24; i++) box(g, -5.6 + i * 0.49, by + 0.45, 3.24, 0.05, 0.85, 0.05, darkM);
        for (let i = 0; i < 6; i++) {
          const wx = -4.7 + i * 1.88, wy = by + 1.05;
          box(g, wx, wy, 2.24, 1.15, 1.35, 0.1, lam2(null, "#5b3a22"));
          box(g, wx, wy, 2.3, 0.95, 1.15, 0.08, (fl + i) % 3 === 0 ? winM : winM2);
          for (let b = 0; b < 4; b++) box(g, wx - 0.36 + b * 0.24, wy, 2.36, 0.05, 1.15, 0.04, darkM);
          const cloth = box(g, wx + 0.55, by + 0.62, 3.3, 0.62, 0.55, 0.04, lam2(null, laundryCols[(fl * 6 + i) % laundryCols.length]));
          this.sways.push({ g: cloth, ph: fl * 2 + i, amp: 0.08 });
        }
      }
      // pintu blok + kanopi + tangga
      box(g, 0, 1.0, 2.3, 2.2, 2.0, 0.16, lam2(null, "#3a2a1a"));
      for (let b = 0; b < 5; b++) box(g, -0.8 + b * 0.4, 1.0, 2.42, 0.07, 1.9, 0.05, darkM);
      box(g, 0, 2.2, 2.9, 3.4, 0.16, 1.3, lam2(rep(clothTex(), 2, 1), "#ffffff"));
      const signKey = keyMesh(1.0);
      signKey.position.set(0, 7.0, 2.55); signKey.visible = false; g.add(signKey);
      this.sways.push({ g: signKey, ph: 0.5, amp: 0.05 });
      for (const sx of [-1, 1]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 3.8, 7), lam2(null, "#8a94a2"));
        pole.position.set(sx * 5.2, 1.9, 3.2); pole.castShadow = true; g.add(pole);
        const flag = box(g, sx * 5.2 + sx * 0.58, 3.45, 3.2, 1.1, 0.7, 0.04, lam2(rep(polengTex(), 1, 1), "#ffffff"));
        this.sways.push({ g: flag, ph: sx, amp: 0.09 });
      }
      return g;
    };
    // Blok kampung: toko/restoran/hotel/RS/gereja.
    const villageBlock = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, col = "#e6cf9f", kind = "shop") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      box(g, 0, 2.7, 0, 5.2, 5.4, 4.0, lam2(rep(plasterTex(), 2, 3), col));
      const roof = box(g, 0, 5.6, 0, 5.6, 0.3, 4.5, roofM); roof.rotation.x = 0.05;
      const winM2 = new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false });
      for (let fl = 0; fl < 2; fl++) for (let i = 0; i < 3; i++) {
        const wx = -1.65 + i * 1.65, wy = 3.1 + fl * 1.55;
        box(g, wx, wy, 2.04, 1.05, 1.0, 0.09, lam2(null, "#5b3a22"));
        box(g, wx, wy, 2.1, 0.88, 0.84, 0.07, winM2);
        for (let b = 0; b < 3; b++) box(g, wx - 0.28 + b * 0.28, wy, 2.16, 0.045, 0.84, 0.04, darkM);
      }
      // etalase + pintu + awning bergaris
      box(g, -1.15, 1.05, 2.06, 2.0, 1.7, 0.1, lam2(null, "#5b3a22"));
      box(g, -1.15, 1.05, 2.12, 1.8, 1.5, 0.06, new T.MeshBasicMaterial({ color: "#cfeeff", toneMapped: false }));
      for (let i = 0; i < 4; i++) {
        const jar = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.42, 9),
          lam2(null, ["#e2453c", "#f7d117", "#7ac74f", "#3b5b9a"][i]));
        jar.position.set(-1.75 + i * 0.42, 0.72, 2.2); g.add(jar);
      }
      box(g, 1.45, 1.05, 2.06, 1.15, 2.1, 0.1, lam2(rep(woodTex(), 1, 1), "#7a4a2c"));
      const awn = box(g, 0, 2.28, 2.55, 4.6, 0.1, 1.15, lam2(rep(clothTex(), 3, 1), "#ffffff"));
      awn.rotation.x = -0.28;
      this.sways.push({ g: awn, ph: x, amp: 0.03 });
      box(g, 0, 2.62, 2.1, 3.4, 0.42, 0.08, lam2(null, kind === "church" ? "#f2ead8" : kind === "hospital" ? "#ffffff" : "#0f766e"));
      if (kind === "church") {
        box(g, 0, 6.6, 0, 1.5, 1.9, 1.5, lam2(rep(plasterTex(), 1, 2), "#f2ead8"));
        const spire = new T.Mesh(new T.ConeGeometry(1.05, 1.5, 4), roofM);
        spire.position.set(0, 8.3, 0); spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
        box(g, 0, 9.35, 0, 0.12, 0.85, 0.12, goldM);
        box(g, 0, 9.45, 0, 0.55, 0.12, 0.12, goldM);
        const bell = new T.Mesh(new T.CylinderGeometry(0.22, 0.34, 0.5, 11), goldM);
        bell.position.set(0, 6.7, 0.85); g.add(bell);
        this.sways.push({ g: bell, ph: 1.4, amp: 0.1 });
      } else if (kind === "hospital") {
        box(g, 0, 2.62, 2.18, 0.18, 0.62, 0.05, redM);
        box(g, 0, 2.62, 2.18, 0.62, 0.18, 0.05, redM);
      } else if (kind === "hotel") {
        box(g, 0, 4.35, 2.45, 4.4, 0.14, 0.95, lam2(rep(woodTex(), 3, 1), "#a87a48"));
        for (let i = 0; i < 10; i++) box(g, -2.0 + i * 0.45, 4.75, 2.88, 0.05, 0.7, 0.05, darkM);
        box(g, 0, 5.12, 2.88, 4.4, 0.08, 0.08, darkM);
      } else if (kind === "restaurant") {
        for (const tx of [-1.7, 0.2, 1.9]) {
          const top = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.08, 14), whiteM);
          top.position.set(tx, 0.78, 3.3); top.castShadow = true; g.add(top);
          const leg = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 0.78, 7), darkM);
          leg.position.set(tx, 0.39, 3.3); g.add(leg);
          const plate = new T.Mesh(new T.CylinderGeometry(0.22, 0.18, 0.06, 12), redM);
          plate.position.set(tx, 0.86, 3.3); g.add(plate);
        }
      }
      return g;
    };
    // Menara jaga penjara: kaki miring + kabin + atap + lampu sorot.
    const watchTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as [number, number][])
        beam(g, [sx * 1.5, 0, sz * 1.3], [sx * 0.85, 5.6, sz * 0.75], 0.13, lam2(rep(woodTex(), 1, 2), "#7a5a38"));
      for (let i = 0; i < 4; i++) {
        const y = 1.2 + i * 1.25, wdt = 2.7 - i * 0.32;
        box(g, 0, y, 1.15 - i * 0.13, wdt, 0.14, 0.14, lam2(null, "#5b3a22"));
        box(g, 0, y, -1.15 + i * 0.13, wdt, 0.14, 0.14, lam2(null, "#5b3a22"));
      }
      box(g, 0, 6.15, 0, 2.5, 1.15, 2.2, lam2(rep(plasterTex(), 2, 1), "#e6cf9f"));
      box(g, 0, 6.3, 1.13, 2.0, 0.55, 0.06, new T.MeshBasicMaterial({ color: "#cfeeff", toneMapped: false }));
      for (let b = 0; b < 5; b++) box(g, -0.8 + b * 0.4, 6.3, 1.18, 0.06, 0.55, 0.04, darkM);
      const roof = new T.Mesh(new T.ConeGeometry(2.0, 1.15, 4), roofM);
      roof.position.set(0, 7.3, 0); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const lamp = new T.Mesh(new T.SphereGeometry(0.2, 11, 10),
        new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false }));
      lamp.position.set(0, 5.55, 1.25); g.add(lamp);
      const flag = box(g, 0.62, 8.15, 0, 1.15, 0.72, 0.04, lam2(rep(polengTex(), 1, 1), "#ffffff"));
      this.sways.push({ g: flag, ph: x, amp: 0.09 });
      const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 1.6, 7), darkM);
      pole.position.set(0, 8.1, 0); g.add(pole);
      return g;
    };
    // ---- GERBANG PENJARA TERBUKA + kunci raksasa:
    // dua pintu berjeruji ayun, kunci melayang ----
    {
      const g = new T.Group();
      // dinding gerbang adobe + dua pilar batu
      for (const sx of [-1, 1]) {
        box(g, sx * 4.6, 2.1, 0, 5.4, 4.2, 0.9, lam2(rep(plasterTex(), 3, 2), "#dfc493"));
        box(g, sx * 4.6, 4.35, 0, 5.6, 0.32, 1.1, roofM);
        box(g, sx * 2.05, 2.5, 0, 0.85, 5.0, 1.15, lam2(rep(rockTex(), 1, 3), "#b09a76"));
        box(g, sx * 2.05, 5.15, 0, 1.1, 0.32, 1.35, lam2(null, "#8a6a42"));
        const lamp = new T.Mesh(new T.SphereGeometry(0.2, 11, 10),
          new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false }));
        lamp.position.set(sx * 2.05, 4.55, 0.75); g.add(lamp);
        for (let b = 0; b < 4; b++) {
          const spike = new T.Mesh(new T.ConeGeometry(0.09, 0.55, 6), darkM);
          spike.position.set(sx * (3.1 + b * 1.05), 4.75, 0); g.add(spike);
        }
      }
      const head = new T.Group(); head.position.set(0, 4.95, 0); g.add(head);
      box(head, 0, 0, 0, 5.0, 0.55, 1.0, lam2(rep(woodTex(), 3, 1), "#7a4a2c"));
      box(head, 0, 0.42, 0, 5.3, 0.28, 1.2, roofM);
      const archKey = keyMesh(0.85);
      archKey.position.set(0, 0, 0.62); head.add(archKey);
      // dua pintu berjeruji TERBUKA, pivot di pilar
      const doors: THREE.Group[] = [];
      for (const sd of [-1, 1]) {
        const door = new T.Group();
        door.position.set(sd * 1.65, 0, 0.15);
        for (let b = 0; b < 6; b++) box(door, sd * (0.22 + b * 0.3), 1.85, 0, 0.07, 3.7, 0.07, darkM);
        for (const ry of [0.35, 1.85, 3.35]) box(door, sd * 0.92, ry, 0, 1.95, 0.14, 0.1, lam2(null, "#39434e"));
        const knob = new T.Mesh(new T.SphereGeometry(0.13, 10, 9), goldM);
        knob.position.set(sd * 1.78, 1.85, 0.14); door.add(knob);
        door.rotation.y = sd * -0.95;
        g.add(door); doors.push(door);
      }
      this.buffaloEars.push(doors[0], doors[1]);
      const tail = new T.Group(); tail.position.set(0, 6.15, 0.4); g.add(tail);
      const bigKey = keyMesh(1.25);
      bigKey.rotation.z = -0.35;
      tail.add(bigKey);
      g.position.set(BUFFALO_SPOT.x, 0, BUFFALO_SPOT.z);
      g.rotation.y = 0;
      g.scale.setScalar(1);
      this.group.add(g);
      this.buffalo = g;
      this.buffaloHead = head;
      this.buffaloTail = tail;
    }
    // ---- spotlight bak air panas sel mewah (shot 6) ----
    {
      const g = new T.Group();
      const discM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false, transparent: true, opacity: 0.45 });
      const disc = new T.Mesh(new T.CircleGeometry(1.7, 26), discM);
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.05; g.add(disc);
      const rug = new T.Mesh(new T.CircleGeometry(1.45, 26), lam2(rep(clothTex(), 2, 2), "#ffffff"));
      rug.rotation.x = -Math.PI / 2; rug.position.y = 0.03; rug.receiveShadow = true; g.add(rug);
      const legEx = exhibit("hottub", 1.35);
      legEx.position.y = 0.08; g.add(legEx);
      const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffe9a8", transparent: true, depthWrite: false, opacity: 0.45 });
      const halo = new T.Sprite(haloMat);
      halo.scale.set(3.4, 3.4, 1); halo.position.y = 1.5; halo.renderOrder = 3; g.add(halo);
      g.position.set(37.1, 0.02, -4.4);
      this.group.add(g);
      this.shine = g;
      this.mopStone = legEx as unknown as T.Mesh;
      for (let i = 0; i < 8; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), color: i % 3 === 0 ? "#ffe98a" : i % 3 === 1 ? "#bfeeff" : "#ffb86a", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.4, 0.4, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.sparkles.push({ s: sp, mat, bx: 37.1, by: 1.5, bz: -4.2, ph: i / 8 });
      }
      // uap bak air panas melayang di interior
      for (let i = 0; i < 7; i++) {
        const mat = new T.SpriteMaterial({ map: moteSpriteTex(), color: "#dff4ff", transparent: true, depthWrite: false, opacity: 0.9 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.34, 0.34, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.mosquitoes.push({ s: sp, mat, bx: 37.1, by: 1.6, bz: -4.4, ph: i / 7 });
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
      // Andes La Paz jauh: gunung bergerigi bertekstur
      // + rumah adobe bertingkat di lereng
      for (const [mx, mz, mr, mh, sd] of [[-58, -105, 34, 30, 1.7], [8, -118, 42, 38, 4.1], [66, -102, 30, 26, 7.3]] as [number, number, number, number, number][]) {
        const mtn = new T.Mesh(craggyCone(mr, mh, sd), lam2(rep(rockTex(), 5, 3), "#9a8468"));
        mtn.position.set(mx, mh / 2 - 1.5, mz); mtn.castShadow = false; g.add(mtn);
        const snow = new T.Mesh(craggyCone(mr * 0.34, mh * 0.3, sd + 2), lam2(null, "#f4f8ff"));
        snow.position.set(mx, mh * 0.85 - 1.5, mz); snow.castShadow = false; g.add(snow);
      }
      const houseCols = ["#e6cf9f", "#dfb98a", "#d9a878", "#e8d9bd", "#cfa87a"];
      for (let i = 0; i < 18; i++) {
        const bx = -66 + i * 7.6 + (i % 3) * 1.4, bh = 6 + ((i * 37) % 9), bz = -72 - (i % 4) * 7;
        const house = box(g, bx, bh / 2 - 0.4, bz, 5.6, bh, 5.4, lam2(rep(plasterTex(), 2, 3), houseCols[i % houseCols.length]));
        house.castShadow = false;
        box(g, bx, bh - 0.15, bz, 6.0, 0.45, 5.8, lam2(null, "#9a4a34"));
        if (i % 4 === 1) box(g, bx + 1.2, bh + 1.1, bz, 0.16, 2.6, 0.16, lam2(null, "#39434e"));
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

    // SET A — halaman Penjara San Pedro (shots 1-5,7-10)
    {
      const g = baseSet(0);
      const plaza = new T.Mesh(new T.CircleGeometry(11, 32), lam2(rep(cobbleTex(), 6, 6), "#f2e4c8"));
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, -3.5); plaza.scale.y = 0.8;
      plaza.receiveShadow = true; g.add(plaza);
      const path = new T.Mesh(new T.BoxGeometry(2.8, 0.06, 13), lam2(rep(clayTex(), 2, 5), "#c8a878"));
      path.position.set(0, 0.05, -1.8); path.receiveShadow = true; g.add(path);
      // blok sel balkon utama + kampung blok sisi
      prisonBlock(g, 0, -12.5, 1.08, 0);
      villageBlock(g, -10.6, -9.5, 0.95, 0.34, "#e6cf9f", "shop");
      villageBlock(g, 10.8, -9.8, 0.95, -0.34, "#dfb98a", "restaurant");
      villageBlock(g, -9.8, -16.5, 1.0, 0.16, "#e8d9bd", "church");
      villageBlock(g, 10.0, -16.8, 1.0, -0.16, "#f0e6d2", "hospital");
      villageBlock(g, -3.4, -20.5, 1.05, 0.06, "#dfc493", "hotel");
      villageBlock(g, 5.2, -20.8, 1.05, -0.06, "#e6cf9f", "shop");
      watchTower(g, -13.5, -6.5, 0.95);
      watchTower(g, 13.8, -6.8, 0.95);
      // dinding penjara sisi menyambung gerbang
      for (const sx of [-1, 1]) {
        const wall = box(g, sx * 10.5, 2.0, -5.6, 7.5, 4.0, 0.8, lam2(rep(plasterTex(), 4, 2), "#dfc493"));
        wall.castShadow = true;
        box(g, sx * 10.5, 4.15, -5.6, 7.7, 0.3, 1.0, roofM);
      }
      // lapak pasar payung warna-warni di halaman
      marketStall(g, -4.7, -3.4, "laptop", 0.98, 0.28, "#d62828");
      marketStall(g, 4.9, -3.8, "crate", 0.98, -0.28, "#f7d117");
      marketStall(g, -6.9, -6.8, "briefcase", 0.9, 0.5, "#007934");
      marketStall(g, 7.1, -7.1, "clock", 0.9, -0.5, "#3b5b9a");
      marketStall(g, -3.2, -7.6, "letter", 0.92, 0.14, "#e8a33c");
      marketStall(g, 3.4, -7.9, "phone", 0.88, -0.14, "#b03a6e");
      // papan iklan sel kecil dekat agen (shot 4/5)
      const board = exhibit("letter", 1.05);
      board.position.set(0.95, 0.55, -3.55); board.rotation.y = -0.18; g.add(board);
      this.sways.push({ g: board, ph: 2.0, amp: 0.04 });
      // peti + karung pasar
      for (const [cx2, cz2, ry] of [[-5.9, -1.8, 0.4], [6.1, -2.0, -0.3], [-2.6, -5.0, 0.2]] as [number, number, number][]) {
        const crate = exhibit("crate", 0.8);
        crate.position.set(cx2, 0, cz2); crate.rotation.y = ry; g.add(crate);
      }
      // lamp posts + benches + planters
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
      // ARENA MEKARE-KARE: panggung tanah 5x5 di
      // tengah halaman + ikat pandan berduri +
      // tameng rotan + penjor melengkung + umbul-umbul.
      const arena = new T.Mesh(new T.BoxGeometry(5.4, 0.55, 5.4), lam2(rep(clayTex(), 3, 3), "#b98d5a"));
      arena.position.set(0, 0.28, -3.5); arena.receiveShadow = true; arena.castShadow = true; g.add(arena);
      const arenaTop = new T.Mesh(new T.BoxGeometry(5.0, 0.1, 5.0), lam2(rep(groundTex(), 3, 3), "#d9b77e"));
      arenaTop.position.set(0, 0.6, -3.5); arenaTop.receiveShadow = true; g.add(arenaTop);
      for (const [px, pz] of [[-2.7, -6.2], [2.7, -6.2], [-2.7, -0.8], [2.7, -0.8]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 1.5, 8), lam2(rep(woodTex(), 1, 2), "#7a5a38"));
        post.position.set(px, 0.75, pz); post.castShadow = true; g.add(post);
        const wrap = box(g, px, 1.25, pz, 0.3, 0.42, 0.3, lam2(rep(polengTex(), 1, 1), "#ffffff"));
        void wrap;
      }
      const leafM = lam2(rep(leafTex(), 1, 1), "#2e7d46");
      const leafM2 = lam2(null, "#43a35c");
      const pandanBundle = (x: number, y: number, z: number, sc: number, tilt: number) => {
        const b = new T.Group(); b.position.set(x, y, z); b.scale.setScalar(sc); b.rotation.z = tilt; g.add(b);
        for (let i = 0; i < 9; i++) {
          const ang = (i / 9) * Math.PI * 2;
          const lf = new T.Mesh(new T.ConeGeometry(0.13, 1.5, 5), i % 2 ? leafM : leafM2);
          lf.position.set(Math.sin(ang) * 0.22, 0.75, Math.cos(ang) * 0.22);
          lf.rotation.set(Math.cos(ang) * 0.38, 0, -Math.sin(ang) * 0.38);
          lf.castShadow = true; b.add(lf);
        }
        const tie = new T.Mesh(new T.CylinderGeometry(0.3, 0.34, 0.34, 10), lam2(rep(woodTex(), 2, 1), "#a87a48"));
        tie.position.y = 0.18; b.add(tie);
        this.sways.push({ g: b, ph: x * 1.7 + z, amp: 0.05 });
        return b;
      };
      for (const [hx, hz, hs] of [[-3.6, -1.4, 1.15], [3.7, -1.7, 1.2], [-4.6, -5.4, 1.0], [4.7, -5.6, 1.05], [-2.2, 1.6, 0.9], [2.5, 1.9, 0.95], [0.1, -7.6, 1.3]] as [number, number, number][]) {
        pandanBundle(hx, 0, hz, hs, (hx > 0 ? -1 : 1) * 0.14);
        pandanBundle(hx + 0.55, 0, hz + 0.3, hs * 0.72, (hx > 0 ? 1 : -1) * 0.2);
      }
      // tameng rotan bersandar di tepi arena
      for (const [sx, sz, ry] of [[-2.95, -2.2, 0.5], [2.95, -2.4, -0.5], [-2.95, -4.9, 0.9], [2.95, -4.7, -0.9]] as [number, number, number][]) {
        const sh = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.09, 18), lam2(rep(bedekTex(), 2, 2), "#c9a35f"));
        sh.position.set(sx, 0.72, sz); sh.rotation.set(1.25, ry, 0); sh.castShadow = true; g.add(sh);
        const rim = new T.Mesh(new T.TorusGeometry(0.62, 0.05, 8, 22), lam2(null, "#8a5f36"));
        rim.position.copy(sh.position); rim.rotation.copy(sh.rotation); rim.rotateX(Math.PI / 2); g.add(rim);
      }
      // penjor: tiang bambu melengkung + janur + umbul-umbul
      for (const sx of [-1, 1]) {
        const penjor = new T.Group(); penjor.position.set(sx * 6.4, 0, -0.6); g.add(penjor);
        let px2 = 0, py2 = 0;
        for (let i = 0; i < 9; i++) {
          const seg = new T.Mesh(new T.CylinderGeometry(0.07, 0.085, 1.05, 8), lam2(null, "#c9b458"));
          const bend = i < 5 ? 0 : (i - 4) * 0.16;
          px2 += -sx * bend * 0.55; py2 += 0.98 - bend * 0.35;
          seg.position.set(px2, py2 - 0.45, 0); seg.rotation.z = sx * bend; seg.castShadow = true; penjor.add(seg);
        }
        for (let i = 0; i < 7; i++) {
          const janur = new T.Mesh(new T.ConeGeometry(0.16, 1.1, 5), i % 2 ? leafM : lam2(null, "#e8d44d"));
          janur.position.set(px2 + Math.sin(i * 2.4) * 0.5, py2 - 0.35 - (i % 3) * 0.3, Math.cos(i * 2.4) * 0.3);
          janur.rotation.z = Math.sin(i * 2.4) * 0.9; penjor.add(janur);
        }
        const umbul = box(penjor, sx * 0.42, 3.4, 0, 0.34, 3.6, 0.04, lam2(rep(polengTex(), 1, 3), "#ffffff"));
        this.sways.push({ g: umbul, ph: sx * 2.2, amp: 0.07 });
        this.sways.push({ g: penjor, ph: sx, amp: 0.015 });
      }
    }
    // SET B — interior sel kontras (shot 6): kiri
    // mewah 3 lantai + bak air panas, kanan sempit
    {
      const g = new T.Group(); g.position.set(40, 0, 0); this.group.add(g);
      const wallH = 6.2;
      const galleryM = lam2(rep(galleryTex(), 5, 2), "#f2e2c4");
      const back = box(g, 0, wallH / 2, -7.6, 17, wallH, 0.7, galleryM);
      back.castShadow = false;
      for (const sx of [-1, 1]) {
        const side = box(g, sx * 8.2, wallH / 2, -1.6, 0.7, wallH, 13, galleryM);
        side.castShadow = false;
      }
      const ceil = box(g, 0, wallH + 0.25, -1.6, 17, 0.6, 13.5, lam2(rep(galleryTex(), 4, 3), "#e8d9bd"));
      ceil.castShadow = false;
      for (let i = 0; i < 5; i++) box(g, 0, wallH - 0.12, -6.4 + i * 2.6, 16.4, 0.24, 0.3, lam2(rep(woodTex(), 4, 1), "#8a5f36"));
      const floor = box(g, 0, -0.14, -1.4, 17, 0.3, 14, lam2(rep(marbleTex(), 5, 4), "#e8dcc4"));
      floor.castShadow = false;
      const runner = new T.Mesh(new T.BoxGeometry(2.2, 0.05, 11), lam2(rep(clothTex(), 1, 4), "#ffffff"));
      runner.position.set(0, 0.03, -2.2); runner.receiveShadow = true; g.add(runner);
      // jendela berjeruji dinding belakang
      for (const wx of [-5.4, -1.8, 1.8, 5.4]) {
        box(g, wx, 4.5, -7.2, 1.5, 1.7, 0.1, lam2(null, "#5b3a22"));
        box(g, wx, 4.5, -7.14, 1.3, 1.5, 0.06, new T.MeshBasicMaterial({ color: "#cfeeff", toneMapped: false }));
        for (let b = 0; b < 5; b++) box(g, wx - 0.52 + b * 0.26, 4.5, -7.08, 0.06, 1.5, 0.04, darkM);
      }
      // pembatas tengah rendah
      box(g, 0.35, 0.75, -4.6, 0.22, 1.5, 4.6, lam2(rep(bedekTex(), 1, 2), "#e8d8c0"));
      // KIRI MEWAH: 3 tingkat balkon mini + tangga
      for (let fl = 0; fl < 3; fl++) {
        const ly = 0.25 + fl * 1.85;
        box(g, -5.9, ly + 1.55, -5.6, 4.4, 0.16, 3.4, lam2(rep(woodTex(), 3, 1), "#a87a48"));
        box(g, -5.9, ly + 2.25, -3.95, 4.4, 0.09, 0.09, goldM);
        for (let i = 0; i < 9; i++) box(g, -7.9 + i * 0.5, ly + 1.92, -3.95, 0.05, 0.62, 0.05, goldM);
        const bed = box(g, -6.6, ly + 1.82, -6.0, 2.2, 0.35, 1.3, lam2(null, ["#b03a6e", "#3b5b9a", "#2a7a4a"][fl]));
        void bed;
        box(g, -7.5, ly + 2.05, -6.0, 0.55, 0.22, 0.9, whiteM);
      }
      for (let i = 0; i < 7; i++) box(g, -3.45, 0.3 + i * 0.52, -6.9 + i * 0.42, 0.95, 0.14, 0.5, lam2(rep(woodTex(), 1, 1), "#c9974f"));
      // sofa + TV + meja sel mewah
      box(g, -4.9, 0.55, -2.1, 2.6, 0.75, 1.05, lam2(null, "#7a2a4a"));
      box(g, -4.9, 1.15, -2.55, 2.6, 0.85, 0.28, lam2(null, "#8a3456"));
      for (const sx of [-6.05, -3.75]) box(g, sx, 0.85, -2.1, 0.35, 1.0, 1.05, lam2(null, "#8a3456"));
      box(g, -4.9, 1.55, -6.9, 2.3, 1.35, 0.12, darkM);
      box(g, -4.9, 1.55, -6.82, 2.05, 1.12, 0.05, new T.MeshBasicMaterial({ color: "#9fe0ff", toneMapped: false }));
      // KANAN SEMPIT: ranjang susun 3 tingkat x2 +
      // kasur tipis + meja kecil + jemuran
      for (const bx of [2.6, 5.3]) {
        for (let lv = 0; lv < 3; lv++) {
          const ly = 0.55 + lv * 1.25;
          box(g, bx, ly, -5.9, 2.3, 0.14, 1.25, lam2(rep(woodTex(), 2, 1), "#7a5a38"));
          box(g, bx, ly + 0.16, -5.9, 2.15, 0.2, 1.1, lam2(null, ["#8a94a2", "#a87a6a", "#7a8a6a"][lv]));
          box(g, bx - 0.85, ly + 0.32, -5.9, 0.45, 0.16, 0.8, whiteM);
          const blanket = box(g, bx + 0.45, ly + 0.3, -5.9, 1.15, 0.1, 1.05, lam2(rep(clothTex(), 1, 1), "#ffffff"));
          this.sways.push({ g: blanket, ph: bx + lv, amp: 0.03 });
        }
        for (const [px, pz] of [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]] as [number, number][])
          box(g, bx + px, 1.9, -5.9 + pz, 0.1, 3.8, 0.1, darkM);
      }
      box(g, 4.0, 0.45, -3.1, 1.5, 0.1, 0.9, lam2(rep(woodTex(), 1, 1), "#a87a48"));
      for (const sx of [3.4, 4.6]) box(g, sx, 0.22, -3.1, 0.12, 0.45, 0.8, darkM);
      const pot = new T.Mesh(new T.CylinderGeometry(0.3, 0.24, 0.36, 12), lam2(null, "#8a94a2"));
      pot.position.set(4.0, 0.7, -3.1); g.add(pot);
      for (let i = 0; i < 5; i++) {
        const cloth = box(g, 1.6 + i * 1.05, 4.55, -3.4, 0.72, 0.8, 0.04,
          lam2(null, ["#d62828", "#f7d117", "#007934", "#3b5b9a", "#e8a33c"][i]));
        this.sways.push({ g: cloth, ph: i * 1.3, amp: 0.08 });
      }
      box(g, 3.7, 5.0, -3.4, 5.6, 0.05, 0.05, darkM);
      // lampu gantung hangat
      const lampM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false });
      for (const lx of [-4.6, 0, 4.6]) {
        const lamp = new T.Mesh(new T.SphereGeometry(0.17, 10, 9), lampM);
        lamp.position.set(lx, wallH - 0.85, -4.6); g.add(lamp);
        const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9a", transparent: true, depthWrite: false, opacity: 0.45 });
        const halo = new T.Sprite(haloMat);
        halo.scale.set(1.5, 1.5, 1); halo.position.copy(lamp.position); halo.renderOrder = 3; g.add(halo);
        const cord = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.8, 6), darkM);
        cord.position.set(lx, wallH - 0.4, -4.6); g.add(cord);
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
    for (const fl of this.flying) {
      const p = (tt * 0.55 + fl.ph) % 1;
      fl.m.position.set(
        fl.x0 + (fl.x1 - fl.x0) * p,
        1.5 + Math.sin(p * Math.PI) * fl.h,
        fl.z0 + (fl.z1 - fl.z0) * p,
      );
      fl.m.rotation.z = tt * 6 + fl.ph * 9;
      fl.m.rotation.x = tt * 4.4 + fl.ph * 7;
    }
    for (const pt of this.motes) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.4, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.75 * (1 - fall * 0.3);
    }
    // gerbang penjara: pintu berjeruji ayun pelan,
    // kunci raksasa melayang berputar — frame 0 hidup.
    const exterior = cx === 0;
    this.buffalo.visible = exterior;
    if (exterior) {
      this.buffalo.position.y = 0;
      this.buffalo.rotation.y = 0;
      this.buffaloHead.rotation.z = 0.015 * Math.sin(tt * 1.1 + 0.6);
      this.buffaloHead.rotation.y = 0;
      this.buffaloHead.position.y = 4.95;
      this.buffaloEars.forEach((door, i) => {
        const sd = i === 0 ? -1 : 1;
        door.rotation.y = sd * (-0.95 + 0.16 * Math.sin(tt * 0.9 + i * 2.1));
      });
      this.buffaloTail.position.x = 0.35 * Math.sin(tt * 1.3);
      this.buffaloTail.position.y = 6.15 + 0.18 * Math.sin(tt * 2.2 + 1);
      this.buffaloTail.rotation.z = 0.22 * Math.sin(tt * 1.8);
      this.buffaloTail.rotation.y = 0.5 * Math.sin(tt * 0.9);
    }
    // spotlight bak air panas + sparkles: interior.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    void u;
    const shineOn = id === 6;
    this.shine.visible = shineOn;
    if (shineOn) {
      this.mopStone.rotation.y = tt * 0.8;
      this.mopStone.rotation.y = 0.5 * Math.sin(tt * 1.6);
      this.mopStone.position.y = 0.08 + 0.03 * Math.sin(tt * 2.2);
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
    // uap melayang di interior sel
    for (const mz of this.mosquitoes) {
      mz.s.visible = id === 6;
      if (id !== 6) continue;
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
