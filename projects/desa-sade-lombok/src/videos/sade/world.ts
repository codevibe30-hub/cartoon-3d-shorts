// DESA SADE, LOMBOK sebagai satu scene three.js —
// gaya SAMPLE: low-poly bertekstur, SIANG CERAH langit
// biru bergradasi + awan berlapis bergerak. ANOMALI:
// bale tani raksasa atap jerami + ibu mengepel lantai
// teras pakai ember + kerbau besar bergerak sejak
// frame 0 (cast.ts mengepel, world.ts kerbau).
// Dua set sepanjang X: A kampung eksterior (0),
// B interior bale (40). Fakta lewat VO + subtitle +
// aksi; tanpa kartu klaim. Semua kamera menatap
// kira-kira -Z; kamera interior di dalam ruangan.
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
const thatchTex = () => ctex("sadeThatch", 512, 512, (g, r) => {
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
const bedekTex = () => ctex("sadeBedek", 512, 512, (g, r) => {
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
const clayTex = () => ctex("sadeClay", 512, 512, (g, r) => {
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
const groundTex = () => ctex("sadeGround", 512, 512, (g, r) => {
  g.fillStyle = "#6f9a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${84 + r() * 44 | 0},${140 + r() * 48 | 0},${52 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.82 ? `rgba(${52 + r() * 34 | 0},${104 + r() * 40 | 0},${40 + r() * 24 | 0},${0.25 + r() * 0.35})`
      : `rgba(${150 + r() * 44 | 0},${120 + r() * 34 | 0},${70 + r() * 26 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 3 + r() * 9);
  }
});
const leafTex = () => ctex("sadeLeaf", 256, 256, (g, r) => {
  g.fillStyle = "#3e7d34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${52 + r() * 40 | 0},${124 + r() * 48 | 0},${44 + r() * 28 | 0},${0.3 + r() * 0.35})`
      : `rgba(${110 + r() * 50 | 0},${168 + r() * 44 | 0},${66 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const barkTex = () => ctex("sadeBark", 256, 512, (g, r) => {
  g.fillStyle = "#5d4630"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 13) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${21 + r() * 14 | 0},${13 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${138 + r() * 40 | 0},${106 + r() * 30 | 0},${68 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
});
const woodTex = () => ctex("sadeWood", 256, 256, (g, r) => {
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
const rockTex = () => ctex("sadeRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a68"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${130 + r() * 44 | 0},${116 + r() * 38 | 0},${96 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : `rgba(${64 + r() * 30 | 0},${56 + r() * 26 | 0},${46 + r() * 20 | 0},${0.3 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// Sasak woven cloth: bold stripes + diamond motifs.
const clothTex = () => ctex("sadeCloth", 256, 256, (g, r) => {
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
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteSpriteTex = () => ctex("sadeMoteSprite", 64, 64, (g) => {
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
    const groundM = lam2(rep(groundTex(), 5, 5), "#ffffff");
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

    // ---- BALE TANI: platform, bedek walls, steep
    // mountain thatch roof, ONE low narrow door, no
    // windows, three steps, polished clay terrace. ----
    const bale = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, main = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      // raised clay platform + terrace (the mopped floor)
      box(g, 0, 0.22, 0.4, 5.6, 0.44, 5.4, clayM);
      box(g, 0, 0.47, 2.55, 5.6, 0.08, 1.5, clayM);
      // bedek walls
      box(g, 0, 1.35, -1.9, 4.4, 1.85, 0.22, bedekM);
      box(g, -2.1, 1.35, 0, 0.22, 1.85, 3.9, bedekM);
      box(g, 2.1, 1.35, 0, 0.22, 1.85, 3.9, bedekM);
      box(g, -1.55, 1.35, 1.9, 1.35, 1.85, 0.22, bedekM);
      box(g, 1.55, 1.35, 1.9, 1.35, 1.85, 0.22, bedekM);
      box(g, 0, 2.05, 1.9, 1.8, 0.45, 0.22, bedekM);
      // corner posts
      for (const [px, pz] of [[-2.2, -1.95], [2.2, -1.95], [-2.2, 1.95], [2.2, 1.95]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 2.3, 7), barkM);
        post.position.set(px, 1.35, pz); post.castShadow = true; g.add(post);
      }
      // the ONE low narrow door: dark opening + leaf ajar
      box(g, 0, 1.12, 1.92, 0.95, 1.42, 0.1, darkM);
      const leaf = box(g, -0.62, 1.12, 2.25, 0.85, 1.38, 0.07, woodM);
      leaf.rotation.y = -0.7;
      box(g, 0, 1.92, 2.0, 1.25, 0.16, 0.16, woodM);
      // three steps up to the terrace
      for (let i = 0; i < 3; i++) box(g, 0, 0.1 + i * 0.13, 3.55 - i * 0.32, 1.5, 0.2, 0.55, rockM);
      // steep mountain thatch roof: two big slopes +
      // gable triangles + ridge cap + eave fringe
      const roofH = 3.1, roofW = 5.9, roofD = 5.6;
      for (const side of [-1, 1]) {
        const slope = box(g, 0, 2.25 + roofH / 2 - 0.35, side * roofD / 4, roofW, 0.22, Math.hypot(roofD / 2, roofH) + 0.5,
          side < 0 ? thatchM : thatchDarkM);
        slope.rotation.x = side * Math.atan2(roofH, roofD / 2);
      }
      for (const side of [-1, 1]) {
        const tri = new T.Shape();
        tri.moveTo(-roofD / 2 + 0.25, 0); tri.lineTo(roofD / 2 - 0.25, 0); tri.lineTo(0, roofH - 0.15); tri.closePath();
        const gable = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 0.16, bevelEnabled: false }), bedekM);
        gable.rotation.y = Math.PI / 2;
        gable.position.set(side * 2.12, 2.25, 0);
        gable.castShadow = true; gable.receiveShadow = true;
        g.add(gable);
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, roofW + 0.3, 8), thatchDarkM);
      ridge.rotation.z = Math.PI / 2;
      ridge.position.set(0, 2.25 + roofH - 0.28, 0);
      ridge.castShadow = true; g.add(ridge);
      for (let i = 0; i < 14; i++) {
        const fringe = new T.Mesh(new T.ConeGeometry(0.09, 0.55, 4), thatchDarkM);
        fringe.position.set(-2.75 + i * 0.42, 2.05, roofD / 2 + 0.18);
        fringe.rotation.x = Math.PI;
        g.add(fringe);
      }
      if (main) {
        // woven cloth draped on terrace rail + baskets
        const drape = box(g, -2.35, 1.05, 2.5, 0.08, 1.15, 1.5, clothM);
        drape.rotation.z = 0.04;
        this.sways.push({ g: drape, ph: 0.7, amp: 0.03 });
        for (const [bx, bz] of [[2.45, 2.6], [2.1, 3.15], [-2.5, 3.2]] as [number, number][]) {
          const basket = new T.Mesh(new T.CylinderGeometry(0.34, 0.26, 0.5, 10), lam2(rep(bedekTex(), 2, 1), "#d8b078"));
          basket.position.set(bx, 0.72, bz); basket.castShadow = true; g.add(basket);
          const fill = new T.Mesh(new T.SphereGeometry(0.3, 9, 7), lam2(null, "#e8c832"));
          fill.position.set(bx, 0.98, bz); fill.scale.y = 0.55; g.add(fill);
        }
        // bucket + polishing stone on the terrace
        const bucket = new T.Mesh(new T.CylinderGeometry(0.34, 0.27, 0.52, 12), lam2(null, "#2a7ca8"));
        bucket.position.set(1.15, 0.75, 2.95); bucket.castShadow = true; g.add(bucket);
        const waterTop = new T.Mesh(new T.CircleGeometry(0.3, 14), new T.MeshBasicMaterial({ color: "#9ad8f2", toneMapped: false }));
        waterTop.rotation.x = -Math.PI / 2; waterTop.position.set(1.15, 1.0, 2.95); g.add(waterTop);
        const stoneBall = new T.Mesh(new T.DodecahedronGeometry(0.24, 0), rockM);
        stoneBall.position.set(-1.1, 0.62, 3.0); stoneBall.scale.y = 0.7; stoneBall.castShadow = true; g.add(stoneBall);
      }
      return g;
    };
    // ---- LUMBUNG rice barn: posts, body, curved roof ----
    const lumbung = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      for (const [px, pz] of [[-1.0, -0.8], [1.0, -0.8], [-1.0, 0.8], [1.0, 0.8]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.15, 1.7, 7), barkM);
        post.position.set(px, 0.85, pz); post.castShadow = true; g.add(post);
        const disc = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.12, 10), woodM);
        disc.position.set(px, 1.55, pz); g.add(disc);
      }
      box(g, 0, 2.35, 0, 2.7, 1.35, 2.2, bedekM);
      box(g, 0, 2.35, 1.12, 0.8, 1.0, 0.08, darkM);
      for (const side of [-1, 1]) {
        const slope = box(g, 0, 3.75, side * 0.95, 3.6, 0.2, 2.6, thatchM);
        slope.rotation.x = side * 0.78;
        const tip = box(g, 0, 4.62, side * 0.28, 3.6, 0.18, 1.15, thatchDarkM);
        tip.rotation.x = -side * 0.5;
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 3.8, 8), thatchDarkM);
      ridge.rotation.z = Math.PI / 2; ridge.position.set(0, 4.78, 0); ridge.castShadow = true; g.add(ridge);
      const ladder = new T.Group(); ladder.position.set(0.7, 0, 1.55); ladder.rotation.x = -0.32; g.add(ladder);
      for (const sx of [-0.26, 0.26]) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 2.9, 6), barkM);
        rail.position.set(sx, 1.45, 0); ladder.add(rail);
      }
      for (let i = 0; i < 6; i++) {
        const rung = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.56, 6), barkM);
        rung.rotation.z = Math.PI / 2; rung.position.set(0, 0.35 + i * 0.46, 0); ladder.add(rung);
      }
      return g;
    };

    // ---- THE BUFFALO: big, friendly, always moving ----
    {
      const g = new T.Group();
      const hideM = lam2(null, "#4a4038");
      const hideLightM = lam2(null, "#6a5a4c");
      const hornM = lam2(null, "#e8dcc4");
      const body = new T.Mesh(new T.SphereGeometry(1.05, 16, 13), hideM);
      body.position.set(0, 1.45, 0); body.scale.set(1.35, 0.92, 0.82);
      body.castShadow = true; g.add(body);
      const hump = new T.Mesh(new T.SphereGeometry(0.62, 12, 10), hideM);
      hump.position.set(0.72, 1.98, 0); hump.scale.set(1.0, 0.75, 0.8); hump.castShadow = true; g.add(hump);
      const belly = new T.Mesh(new T.SphereGeometry(0.92, 14, 11), hideLightM);
      belly.position.set(-0.1, 1.22, 0); belly.scale.set(1.3, 0.8, 0.76); g.add(belly);
      for (const [lx, lz] of [[0.82, 0.42], [0.82, -0.42], [-0.88, 0.42], [-0.88, -0.42]] as [number, number][]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.17, 0.14, 1.15, 9), hideM);
        leg.position.set(lx, 0.58, lz); leg.castShadow = true; g.add(leg);
        const hoof = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.18, 9), darkM);
        hoof.position.set(lx, 0.09, lz); g.add(hoof);
      }
      const head = new T.Group(); head.position.set(1.42, 1.72, 0); g.add(head);
      const skull = new T.Mesh(new T.SphereGeometry(0.52, 14, 12), hideM);
      skull.scale.set(1.05, 0.95, 0.85); skull.castShadow = true; head.add(skull);
      const muzzle = new T.Mesh(new T.SphereGeometry(0.36, 12, 10), hideLightM);
      muzzle.position.set(0.42, -0.22, 0); muzzle.scale.set(1.0, 0.78, 0.9); head.add(muzzle);
      for (const sz of [-1, 1]) {
        const nostril = new T.Mesh(new T.SphereGeometry(0.075, 8, 7), darkM);
        nostril.position.set(0.74, -0.18, sz * 0.16); head.add(nostril);
        const eye = new T.Mesh(new T.SphereGeometry(0.085, 9, 8), new T.MeshBasicMaterial({ color: "#1a120c", toneMapped: false }));
        eye.position.set(0.34, 0.14, sz * 0.4); head.add(eye);
        const glint = new T.Mesh(new T.SphereGeometry(0.03, 7, 6), new T.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }));
        glint.position.set(0.4, 0.2, sz * 0.45); head.add(glint);
        // sweeping crescent horn
        const hornCurve = new T.CatmullRomCurve3([
          new T.Vector3(-0.05, 0.34, sz * 0.34),
          new T.Vector3(-0.22, 0.42, sz * 0.78),
          new T.Vector3(-0.12, 0.72, sz * 1.02),
          new T.Vector3(0.18, 0.95, sz * 0.98),
        ]);
        const horn = new T.Mesh(new T.TubeGeometry(hornCurve, 14, 0.085, 7), hornM);
        horn.castShadow = true; head.add(horn);
        const ear = new T.Mesh(new T.SphereGeometry(0.2, 9, 7), hideLightM);
        ear.position.set(-0.28, 0.05, sz * 0.52); ear.scale.set(0.7, 0.45, 1.15);
        ear.rotation.x = sz * 0.5; head.add(ear);
        this.buffaloEars.push(ear);
      }
      const tuftTop = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), darkM);
      tuftTop.position.set(0.05, 0.48, 0); tuftTop.scale.set(1.0, 0.55, 0.9); head.add(tuftTop);
      const bell = new T.Mesh(new T.CylinderGeometry(0.13, 0.17, 0.24, 9), lam2(null, "#e8a33c"));
      bell.position.set(0.15, -0.72, 0); head.add(bell);
      const rope = new T.Mesh(new T.TorusGeometry(0.42, 0.045, 7, 18), lam2(null, "#c0392b"));
      rope.position.set(0.02, -0.42, 0); rope.rotation.x = Math.PI / 2 - 0.35; head.add(rope);
      const tail = new T.Group(); tail.position.set(-1.38, 1.78, 0); g.add(tail);
      const tailSeg = new T.Mesh(new T.CylinderGeometry(0.055, 0.04, 1.25, 7), hideM);
      tailSeg.position.set(-0.12, -0.6, 0); tailSeg.rotation.z = 0.18; tail.add(tailSeg);
      const tailTuft = new T.Mesh(new T.ConeGeometry(0.14, 0.5, 8), darkM);
      tailTuft.position.set(-0.24, -1.35, 0); tailTuft.rotation.x = Math.PI; tail.add(tailTuft);
      g.position.set(BUFFALO_SPOT.x, 0, BUFFALO_SPOT.z);
      g.rotation.y = -0.85;
      g.scale.setScalar(0.92);
      this.group.add(g);
      this.buffalo = g;
      this.buffaloHead = head;
      this.buffaloTail = tail;
    }

    // ---- polished-floor shine + stone (shot 6) ----
    {
      const g = new T.Group();
      const discM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false, transparent: true, opacity: 0.5 });
      const disc = new T.Mesh(new T.CircleGeometry(1.25, 26), discM);
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.06; g.add(disc);
      const stoneBall = new T.Mesh(new T.DodecahedronGeometry(0.42, 0), rockM);
      stoneBall.position.set(0, 0.34, 0); stoneBall.scale.y = 0.72; stoneBall.castShadow = true; g.add(stoneBall);
      const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffe9a8", transparent: true, depthWrite: false, opacity: 0.5 });
      const halo = new T.Sprite(haloMat);
      halo.scale.set(2.8, 2.8, 1); halo.position.y = 0.5; halo.renderOrder = 3; g.add(halo);
      g.position.set(40, 0.02, -3.4);
      this.group.add(g);
      this.shine = g;
      this.mopStone = stoneBall;
      for (let i = 0; i < 8; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), color: i % 3 === 0 ? "#ffe98a" : i % 3 === 1 ? "#ffffff" : "#ffb86a", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.4, 0.4, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.sparkles.push({ s: sp, mat, bx: 40, by: 0.55, bz: -3.1, ph: i / 8 });
      }
      // mosquitoes fleeing the polished floor (shot 7)
      for (let i = 0; i < 7; i++) {
        const mat = new T.SpriteMaterial({ map: moteSpriteTex(), color: "#5a4a3a", transparent: true, depthWrite: false, opacity: 0.9 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.16, 0.16, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.mosquitoes.push({ s: sp, mat, bx: 40, by: 1.6, bz: -3.6, ph: i / 7 });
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

    // SET A — kampung eksterior (shots 1/2/3/4/9/10)
    {
      const g = baseSet(0);
      // packed-earth village lane
      const lane = new T.Mesh(new T.BoxGeometry(4.2, 0.07, 26), lam2(rep(clayTex(), 2, 8), "#d8b088"));
      lane.position.set(0, 0.04, -3); lane.receiveShadow = true; g.add(lane);
      const yard = new T.Mesh(new T.CircleGeometry(8.5, 28), lam2(rep(clayTex(), 5, 5), "#e0c098"));
      yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.03, -3.5); yard.scale.y = 0.75;
      yard.receiveShadow = true; g.add(yard);
      // THE main bale (frame-0 anomaly) + rows of bale
      bale(g, 0, -6.5, 1.18, 0, true);
      bale(g, -7.6, -7.5, 0.95, 0.28);
      bale(g, 7.8, -8.0, 0.95, -0.3);
      bale(g, -6.8, -13.5, 1.0, 0.12);
      bale(g, 6.6, -14.0, 1.0, -0.14);
      bale(g, -1.5, -17.5, 1.05, 0.05);
      bale(g, -13.5, -12, 0.9, 0.5);
      bale(g, 13.8, -12.5, 0.9, -0.5);
      lumbung(g, -5.4, -3.2, 0.92, 0.35);
      lumbung(g, 6.0, -4.6, 0.85, -0.4);
      lumbung(g, -11.5, -16, 1.0, 0.2);
      lumbung(g, 11.8, -17, 1.0, -0.2);
      // berugak pavilion right foreground
      const pav = new T.Group(); pav.position.set(-6.4, 0, 1.8); pav.rotation.y = 0.4; g.add(pav);
      box(pav, 0, 0.55, 0, 3.2, 0.22, 2.6, woodM);
      for (const [px, pz] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 2.2, 7), barkM);
        post.position.set(px, 1.6, pz); post.castShadow = true; pav.add(post);
      }
      for (const side of [-1, 1]) {
        const slope = box(pav, 0, 3.35, side * 0.85, 4.1, 0.18, 2.3, thatchM);
        slope.rotation.x = side * 0.72;
      }
      const clothRoll = box(pav, -0.7, 0.85, 0.3, 1.7, 0.35, 0.9, clothM);
      clothRoll.rotation.y = 0.25;
      dressVillage(g, 0);
    }
    // SET B — interior bale (shots 5/6/7/8)
    {
      const g = new T.Group(); g.position.set(40, 0, 0); this.group.add(g);
      const wallH = 5.2;
      // bedek back + side walls, thatch ceiling
      const back = box(g, 0, wallH / 2, -7.6, 17, wallH, 0.7, bedekWallM);
      back.castShadow = false;
      for (const sx of [-1, 1]) {
        const side = box(g, sx * 8.2, wallH / 2, -1.6, 0.7, wallH, 13, bedekWallM);
        side.castShadow = false;
      }
      const ceil = box(g, 0, wallH + 0.25, -1.6, 17, 0.6, 13.5, thatchDarkM);
      ceil.castShadow = false;
      for (let i = 0; i < 5; i++) box(g, 0, wallH - 0.12, -6.4 + i * 2.6, 16.4, 0.24, 0.3, woodM);
      // THE polished clay floor, warm and glossy
      const floor = box(g, 0, -0.14, -1.4, 17, 0.3, 14, clayM);
      floor.castShadow = false;
      const gloss = new T.Mesh(new T.CircleGeometry(3.4, 28),
        new T.MeshBasicMaterial({ color: "#ffdf9a", toneMapped: false, transparent: true, opacity: 0.22 }));
      gloss.rotation.x = -Math.PI / 2; gloss.position.set(0, 0.03, -3.2); g.add(gloss);
      // low narrow door in the back wall (shot 8)
      box(g, 2.6, 0.95, -7.2, 1.05, 1.9, 0.14, darkM);
      box(g, 2.6, 1.98, -7.15, 1.35, 0.18, 0.18, woodM);
      const doorLeaf = box(g, 1.85, 0.95, -6.85, 0.95, 1.85, 0.08, woodM);
      doorLeaf.rotation.y = -0.75;
      for (let i = 0; i < 3; i++) box(g, 2.6, 0.08 + i * 0.02, -6.7 + i * 0.05, 1.4 - i * 0.18, 0.14, 0.5, rockM);
      // woven mats + cushions on the floor
      const mat1 = box(g, -2.4, 0.05, -4.6, 3.6, 0.09, 2.2, clothM);
      mat1.rotation.y = 0.08;
      const mat2 = box(g, 3.4, 0.05, -3.2, 2.8, 0.09, 1.9, lam2(rep(clothTex(), 1, 1), "#a8d8ff"));
      mat2.rotation.y = -0.12;
      for (const [cx2, cz2, col] of [[-3.4, -4.8, "#ffd23e"], [-1.6, -4.4, "#e2453c"], [3.2, -3.4, "#2a9a4a"]] as [number, number, string][]) {
        const cushion = box(g, cx2, 0.28, cz2, 0.85, 0.34, 0.7, lam2(null, col));
        cushion.rotation.y = rr2(-0.3, 0.3);
      }
      // backstrap weaving loom (left) with cloth
      const loom = new T.Group(); loom.position.set(-5.6, 0, -5.4); loom.rotation.y = 0.35; g.add(loom);
      for (const sx of [-1.05, 1.05]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.9, 7), barkM);
        post.position.set(sx, 0.95, 0); post.castShadow = true; loom.add(post);
      }
      const topBar = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 7), barkM);
      topBar.rotation.z = Math.PI / 2; topBar.position.set(0, 1.82, 0); loom.add(topBar);
      const clothHang = box(loom, 0, 1.05, 0.05, 1.9, 1.45, 0.06, clothM);
      this.sways.push({ g: clothHang, ph: 1.9, amp: 0.025 });
      for (let i = 0; i < 5; i++) {
        const yarn = new T.Mesh(new T.SphereGeometry(0.16, 9, 8),
          lam2(null, ["#c0392b", "#e8a33c", "#2a5a8a", "#7b2a4a", "#2a7a4a"][i]));
        yarn.position.set(-0.85 + i * 0.42, 0.18, 0.55); yarn.castShadow = true; loom.add(yarn);
      }
      // hearth / kitchen corner (right): stones, pot, fire glow
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        rock(g, 5.6 + Math.sin(a) * 0.62, 0.18, -5.8 + Math.cos(a) * 0.62, 0.42);
      }
      const pot = new T.Mesh(new T.SphereGeometry(0.42, 12, 10), darkM);
      pot.position.set(5.6, 0.62, -5.8); pot.scale.y = 0.82; pot.castShadow = true; g.add(pot);
      const fireM = new T.MeshBasicMaterial({ color: "#ff9a3c", toneMapped: false });
      const flame = new T.Mesh(new T.ConeGeometry(0.3, 0.75, 9), fireM);
      flame.position.set(5.6, 0.42, -5.8); g.add(flame);
      this.sways.push({ g: flame, ph: 2.6, amp: 0.13 });
      const fireHaloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffb86a", transparent: true, depthWrite: false, opacity: 0.55 });
      const fireHalo = new T.Sprite(fireHaloMat);
      fireHalo.scale.set(1.9, 1.9, 1); fireHalo.position.set(5.6, 0.75, -5.8); fireHalo.renderOrder = 3; g.add(fireHalo);
      // storage jars + baskets + hanging cloth
      for (let i = 0; i < 4; i++) {
        const jar = new T.Mesh(new T.CylinderGeometry(0.3, 0.38, 0.85, 10),
          lam2(null, ["#b85a34", "#8a5a3c", "#c47a44", "#9a6a42"][i]));
        jar.position.set(-6.9 + i * 0.85, 0.44, -6.7); jar.castShadow = true; g.add(jar);
      }
      const hangCloth = box(g, -3.4, 3.1, -7.1, 2.0, 1.7, 0.07, clothM);
      this.sways.push({ g: hangCloth, ph: 0.4, amp: 0.02 });
      const hangCloth2 = box(g, 6.2, 3.2, -7.1, 1.6, 1.5, 0.07, lam2(rep(clothTex(), 1, 1), "#ffe9a8"));
      this.sways.push({ g: hangCloth2, ph: 1.4, amp: 0.02 });
      // warm wall lamps
      const lampM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false });
      for (const lx of [-4.6, 0, 4.6]) {
        const lamp = new T.Mesh(new T.SphereGeometry(0.17, 10, 9), lampM);
        lamp.position.set(lx, wallH - 0.75, -6.9); g.add(lamp);
        const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9a", transparent: true, depthWrite: false, opacity: 0.5 });
        const halo = new T.Sprite(haloMat);
        halo.scale.set(1.5, 1.5, 1); halo.position.copy(lamp.position); halo.renderOrder = 3; g.add(halo);
      }
      // bucket + broom by the door
      const bucket = new T.Mesh(new T.CylinderGeometry(0.32, 0.25, 0.5, 12), lam2(null, "#2a7ca8"));
      bucket.position.set(4.3, 0.26, -6.5); bucket.castShadow = true; g.add(bucket);
      beam(g, [4.75, 0.05, -6.3], [5.15, 1.65, -6.75], 0.04, barkM);
      const broomHead = new T.Mesh(new T.ConeGeometry(0.22, 0.6, 8), thatchDarkM);
      broomHead.position.set(4.72, 0.3, -6.28); broomHead.rotation.x = Math.PI; g.add(broomHead);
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
    // buffalo: head bob + ear flicks + tail swish,
    // gentle body sway — alive from frame 0.
    const exterior = cx === 0;
    this.buffalo.visible = exterior;
    if (exterior) {
      this.buffalo.position.y = 0.03 * Math.sin(tt * 1.8);
      this.buffalo.rotation.y = -0.85 + 0.08 * Math.sin(tt * 0.45);
      this.buffaloHead.rotation.z = 0.09 * Math.sin(tt * 1.1 + 0.6);
      this.buffaloHead.rotation.y = 0.16 * Math.sin(tt * 0.7);
      this.buffaloHead.position.y = 1.72 + 0.06 * Math.sin(tt * 2.0 + 1);
      this.buffaloTail.rotation.x = 0.55 * Math.sin(tt * 2.6);
      this.buffaloTail.rotation.z = 0.18 * Math.sin(tt * 1.7 + 2);
      this.buffaloEars.forEach((ear, i) => {
        ear.rotation.z = 0.22 * Math.sin(tt * 3.1 + i * 2.4);
      });
    }
    // polished floor shine + sparkles: interior shots.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    void u;
    const shineOn = id === 5 || id === 6 || id === 7 || id === 8;
    this.shine.visible = shineOn;
    if (shineOn) {
      this.mopStone.rotation.y = tt * 0.8;
      this.mopStone.position.x = 0.55 * Math.sin(tt * 1.6);
      this.mopStone.position.z = 0.4 * Math.cos(tt * 1.6);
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
    // mosquitoes spiralling away from the floor (shot 7)
    for (const mz of this.mosquitoes) {
      mz.s.visible = id === 7;
      if (id !== 7) continue;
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
