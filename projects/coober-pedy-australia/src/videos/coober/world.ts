// COOBER PEDY, AUSTRALIA sebagai satu scene three.js —
// gaya SAMPLE: low-poly bertekstur, SIANG CERAH langit
// biru bergradasi + awan berlapis bergerak. ANOMALI:
// bukit batu pasir MERAH bergerigi multi-lereng (BUKAN
// cone polos) dengan pintu dugout raksasa + pintu-pintu
// lereng + cerobong ventilasi, warga berlari masuk
// sejak frame 0 menghindari panas (cast.ts).
// Empat set sepanjang X: A bukit dugout (0), B interior
// rumah dugout (40), C gereja bawah tanah (-40),
// D lapangan golf pasir (80). Fakta lewat VO + subtitle
// + aksi; tanpa kartu klaim. Semua kamera menatap
// kira-kira -Z; kamera interior di dalam ruangan.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, SET_CXS, CONE_Z, CONE_H, CONE_R, CONE_TOP_R, SLOPE_PITCH, slopeZ, MAIN_DOOR, SLOPE_DOORS } from "./story";
import { ctex, rep, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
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
// Black volcanic gravel: dense multi-tone speckle +
// downhill streaks so the cone never reads flat.
const gravelTex = () => ctex("cpSandstone", 512, 512, (g, r) => {
  g.fillStyle = "#9c4a28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const v = r();
    g.fillStyle = v < 0.42 ? `rgba(${58 + r() * 42 | 0},${52 + r() * 36 | 0},${46 + r() * 30 | 0},${0.35 + r() * 0.4})`
      : v < 0.72 ? `rgba(${18 + r() * 22 | 0},${16 + r() * 18 | 0},${15 + r() * 16 | 0},${0.4 + r() * 0.4})`
      : v < 0.9 ? `rgba(${104 + r() * 44 | 0},${88 + r() * 34 | 0},${70 + r() * 26 | 0},${0.25 + r() * 0.35})`
      : `rgba(${140 + r() * 50 | 0},${84 + r() * 30 | 0},${52 + r() * 22 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 1.5 + r() * 5, 1 + r() * 3.5, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = r() * 512;
    g.fillStyle = r() < 0.5 ? "rgba(12,10,10,0.35)" : "rgba(150,132,112,0.22)";
    g.fillRect(x, r() * 300, 2 + r() * 5, 90 + r() * 260);
  }
});
// Dry savanna foot: tan earth + olive grass speckle.
const dryTex = () => ctex("cpRedSand", 512, 512, (g, r) => {
  g.fillStyle = "#c47a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = r();
    g.fillStyle = v < 0.45 ? `rgba(${150 + r() * 50 | 0},${132 + r() * 40 | 0},${74 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.8 ? `rgba(${96 + r() * 40 | 0},${116 + r() * 40 | 0},${52 + r() * 26 | 0},${0.22 + r() * 0.32})`
      : `rgba(${70 + r() * 30 | 0},${58 + r() * 24 | 0},${38 + r() * 18 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 8);
  }
});
const scrubTex = () => ctex("cpSpinifex", 256, 256, (g, r) => {
  g.fillStyle = "#6a7a3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 44 | 0},${116 + r() * 44 | 0},${44 + r() * 26 | 0},${0.3 + r() * 0.35})`
      : `rgba(${132 + r() * 50 | 0},${150 + r() * 40 | 0},${70 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 2 + r() * 6, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const barkTex = () => ctex("cpBark", 256, 512, (g, r) => {
  g.fillStyle = "#5d4630"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 13) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${21 + r() * 14 | 0},${13 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${138 + r() * 40 | 0},${106 + r() * 30 | 0},${68 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
});
const woodTex = () => ctex("cpWood", 256, 256, (g, r) => {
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
const rockTex = () => ctex("cpRock", 256, 256, (g, r) => {
  g.fillStyle = "#8a5a3c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${86 + r() * 40 | 0},${76 + r() * 34 | 0},${64 + r() * 28 | 0},${0.25 + r() * 0.35})`
      : `rgba(${22 + r() * 24 | 0},${20 + r() * 20 | 0},${18 + r() * 16 | 0},${0.3 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const dustSpriteTex = () => ctex("cpDustSprite", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(232,214,178,0.95)"); gr.addColorStop(1, "rgba(232,214,178,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Mote = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type Spark = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number };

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
  private opal!: T.Group;
  private opalMats: T.MeshBasicMaterial[] = [];
  private golfBall!: T.Group;
  private sparkles: Spark[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(20261211);
    const dryM = lam2(rep(dryTex(), 4, 4), "#ffffff");
    const scrubM = lam2(rep(scrubTex(), 1, 1), "#ffffff");
    const scrubDarkM = lam2(rep(scrubTex(), 1, 1), "#a8c488");
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff");
    const barkM = lam2(rep(barkTex(), 1, 2), "#ffffff");
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff");
    const darkM = lam2(null, "#2c2723");
    const steelM = lam2(null, "#46586a");
    const orangeM = lam2(null, "#f26d1d");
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
    type V3n = [number, number, number];
    const rock = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), rockM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.72, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const ledge = (parent: THREE.Object3D, x: number, y: number) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.85, 0), rockM);
      m.position.set(x, y - 0.32, slopeZ(x, y) + 0.28);
      m.scale.set(1.25, 0.5, 1.0);
      m.rotation.set(0.12, r() * 3, 0.05);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
    };
    // Dry-forest tree: gnarled trunk, sparse olive crown.
    const dryTree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.13, 0.3, 2.4, 8), barkM);
      trunk.position.set(0, 1.2, 0); trunk.rotation.z = 0.06; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + r();
        beam(g, [0, 2.1, 0], [Math.sin(a) * 1.25, 3.15 + r() * 0.4, Math.cos(a) * 1.25], 0.07, barkM);
      }
      const crown = new T.Group(); crown.position.set(0, 3.0, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.55, 0, 1.25], [-1.05, 0.3, 0.2, 0.9], [1.1, 0.35, -0.15, 0.95], [0.1, 1.1, 0.05, 0.8]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 11, 9), r() < 0.5 ? scrubM : scrubDarkM);
        b.position.set(bx, by, bz); b.scale.y = 0.66; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.03 });
      return g;
    };
    const bush = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + r();
        const b = new T.Mesh(new T.SphereGeometry(0.44, 9, 7), r() < 0.5 ? scrubM : scrubDarkM);
        b.position.set(Math.sin(a) * 0.42, 0.32, Math.cos(a) * 0.42);
        b.scale.set(1.15, 0.6, 1.15); b.castShadow = true; g.add(b);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.028 });
      return g;
    };
    const tuft = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 7; i++) {
        const blade = new T.Mesh(new T.ConeGeometry(0.05, 0.75, 4), lam2(null, i % 2 ? "#b8a95e" : "#7d9448"));
        blade.position.set((r() - 0.5) * 0.4, 0.36, (r() - 0.5) * 0.4);
        blade.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5);
        g.add(blade);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.06 });
      return g;
    };
    const cactus = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const cactusM = lam2(null, "#3e7d46");
      const trunk = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 2.2, 9), cactusM);
      trunk.position.y = 1.1; trunk.castShadow = true; g.add(trunk);
      for (const side of [-1, 1]) {
        beam(g, [side * 0.2, 1.25, 0], [side * 0.62, 1.3, 0], 0.13, cactusM);
        const arm = new T.Mesh(new T.CylinderGeometry(0.13, 0.14, 0.85, 8), cactusM);
        arm.position.set(side * 0.62, 1.7, 0); arm.castShadow = true; g.add(arm);
      }
      const flower = new T.Mesh(new T.SphereGeometry(0.12, 8, 7), lam2(null, "#e2453c"));
      flower.position.y = 2.28; g.add(flower);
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

    // ---- THE DUGOUT HILL: ring-built jagged sandstone cone ----
    // Angular + level noise breaks every silhouette edge;
    // vertex colours band red / orange / cream streaks;
    // sandstone texture repeats around and down the slope.
    const hill = (parent: THREE.Object3D, seed: number) => {
      const g = new T.Group(); g.position.set(0, 0, CONE_Z); parent.add(g);
      const SEG = 84, LEV = 16;
      const posArr: number[] = [], colArr: number[] = [], uvArr: number[] = [], idx: number[] = [];
      const cDark = new T.Color("#7a3a20"), cMid = new T.Color("#a85a30"), cRust = new T.Color("#d98a4a"), cPale = new T.Color("#e8c898");
      const tmpC = new T.Color();
      for (let j = 0; j <= LEV; j++) {
        const t = j / LEV;
        const yBase = t * CONE_H;
        const rBase = CONE_R - (CONE_R - CONE_TOP_R) * Math.pow(t, 0.94);
        for (let i = 0; i <= SEG; i++) {
          const th = (i / SEG) * Math.PI * 2;
          const n = 0.055 * Math.sin(3 * th + seed) * (1 - t * 0.5)
            + 0.045 * Math.sin(7 * th + seed * 2.3 + t * 4.0)
            + 0.03 * Math.sin(13 * th + seed * 4.1 - t * 7.0)
            + 0.018 * Math.sin(23 * th + seed * 6.7 + t * 11.0);
          const rr = rBase * (1 + n) * (j === 0 ? 1.04 : 1);
          const y = yBase + (j > 0 && j < LEV ? 0.16 * Math.sin(5 * th + seed * 1.7 + t * 9.0) * Math.sin(Math.PI * t) : 0)
            + (j === LEV ? 0.22 * Math.sin(4 * th + seed) + 0.12 * Math.sin(9 * th + seed * 3.0) : 0);
          posArr.push(Math.sin(th) * rr, y, Math.cos(th) * rr);
          const streak = 0.5 + 0.5 * Math.sin(9 * th + seed * 2.0 + Math.sin(t * 5.0) * 1.6);
          const band = 0.5 + 0.5 * Math.sin(t * 22.0 + Math.sin(th * 3.0 + seed) * 2.2);
          tmpC.copy(cDark).lerp(cMid, streak * 0.75 + band * 0.25);
          if (streak > 0.78) tmpC.lerp(cRust, (streak - 0.78) * 2.4);
          if (band > 0.86 && t > 0.25) tmpC.lerp(cPale, (band - 0.86) * 2.2);
          if (t > 0.9) tmpC.lerp(cRust, (t - 0.9) * 3.2);
          colArr.push(tmpC.r, tmpC.g, tmpC.b);
          uvArr.push((i / SEG) * 14, t * 7);
        }
      }
      for (let j = 0; j < LEV; j++) for (let i = 0; i < SEG; i++) {
        const a = j * (SEG + 1) + i, b = a + 1, c = a + SEG + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
      let geo: THREE.BufferGeometry = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(posArr, 3));
      geo.setAttribute("color", new T.Float32BufferAttribute(colArr, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uvArr, 2));
      geo.setIndex(idx);
      geo = geo.toNonIndexed();
      geo.computeVertexNormals();
      const coneM = twoTone(new T.MeshLambertMaterial({ map: gravelTex(), vertexColors: true, flatShading: true }));
      const cone = new T.Mesh(geo, coneM);
      cone.castShadow = true; cone.receiveShadow = true;
      g.add(cone);
      // flat mesa top + rim rocks
      const topDisc = new T.Mesh(new T.CircleGeometry(CONE_TOP_R + 0.5, 30), lam2(rep(gravelTex(), 3, 3), "#e0a878"));
      topDisc.rotation.x = -Math.PI / 2;
      topDisc.position.y = CONE_H + 0.06;
      topDisc.receiveShadow = true;
      g.add(topDisc);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + r() * 0.3;
        rock(g, Math.sin(a) * (CONE_TOP_R + 0.35 + r() * 0.4), CONE_H + 0.12, Math.cos(a) * (CONE_TOP_R + 0.35 + r() * 0.4), rr2(0.35, 0.7));
      }
      // ventilation shafts poking out of the slope + top:
      // the classic Coober Pedy skyline signature.
      const vent = (x: number, y: number, zOff: number) => {
        const vg = new T.Group();
        vg.position.set(x, y, slopeZ(x, y) - CONE_Z + zOff);
        const pipe = new T.Mesh(new T.CylinderGeometry(0.2, 0.24, 1.7, 10), steelM);
        pipe.position.y = 0.85; pipe.castShadow = true; vg.add(pipe);
        const cap = new T.Mesh(new T.ConeGeometry(0.42, 0.4, 10), orangeM);
        cap.position.y = 1.9; cap.castShadow = true; vg.add(cap);
        g.add(vg);
        this.sways.push({ g: cap, ph: r() * 6.28, amp: 0.04 });
      };
      vent(-2.2, 8.6, 0.15); vent(2.6, 8.9, 0.15); vent(0.2, 9.7, 0.1);
      vent(-5.2, 5.6, 0.2); vent(5.4, 6.1, 0.2);
      // arched dugout door: dark arch, timber frame,
      // half-open wooden leaf, glowing window, step.
      const archDoor = (x: number, y: number, z: number, w: number, h: number) => {
        const dg = new T.Group(); dg.position.set(x, y, z); g.add(dg);
        const dark = new T.Mesh(new T.BoxGeometry(w, h * 0.74, 0.22), lam2(null, "#241610"));
        dark.position.y = h * 0.37; dg.add(dark);
        const archTop = new T.Mesh(new T.CircleGeometry(w / 2, 22, 0, Math.PI), lam2(null, "#241610"));
        archTop.position.set(0, h * 0.74, 0.12); dg.add(archTop);
        const frame = new T.Mesh(new T.TorusGeometry(w / 2 + 0.05, 0.1, 8, 24, Math.PI), woodM);
        frame.position.set(0, h * 0.74, 0.16); frame.castShadow = true; dg.add(frame);
        for (const sx of [-1, 1]) {
          const post = new T.Mesh(new T.BoxGeometry(0.18, h * 0.78, 0.2), woodM);
          post.position.set(sx * (w / 2 + 0.05), h * 0.39, 0.14); post.castShadow = true; dg.add(post);
        }
        const leaf = new T.Mesh(new T.BoxGeometry(w * 0.46, h * 0.7, 0.08), woodM);
        leaf.position.set(-w * 0.42, h * 0.36, 0.42); leaf.rotation.y = -0.85; leaf.castShadow = true; dg.add(leaf);
        const winM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false });
        const win = new T.Mesh(new T.BoxGeometry(w * 0.3, h * 0.2, 0.06), winM);
        win.position.set(w * 0.24, h * 0.52, 0.14); dg.add(win);
        const lamp = new T.Mesh(new T.SphereGeometry(0.11, 9, 8), winM);
        lamp.position.set(w / 2 + 0.34, h * 0.72, 0.3); dg.add(lamp);
        const step = new T.Mesh(new T.BoxGeometry(w + 0.9, 0.22, 1.0), lam2(rep(rockTex(), 2, 1), "#c89878"));
        step.position.set(0, 0.08, 0.55); step.receiveShadow = true; step.castShadow = true; dg.add(step);
        return dg;
      };
      // THE main door at the foot (frame-0 anomaly) +
      // smaller slope doors on terraces.
      archDoor(MAIN_DOOR.x, MAIN_DOOR.y, MAIN_DOOR.z - CONE_Z, 2.7, 3.7);
      for (const d of SLOPE_DOORS) {
        const terrace = new T.Mesh(new T.BoxGeometry(3.4, 0.3, 1.9), lam2(rep(rockTex(), 2, 1), "#c89878"));
        terrace.position.set(d.x, d.y - 0.14, slopeZ(d.x, d.y) - CONE_Z + 0.55);
        terrace.castShadow = true; terrace.receiveShadow = true; g.add(terrace);
        archDoor(d.x, d.y, slopeZ(d.x, d.y) - CONE_Z + 0.12, 1.55, 2.15);
      }
      // gully streaks + scree patches on the front slope
      for (let i = 0; i < 16; i++) {
        const x = -8.5 + i * 1.13 + rr2(-0.3, 0.3);
        const yMid = rr2(3.2, 6.4);
        const len = rr2(4.5, 8.5);
        const strip = new T.Mesh(new T.BoxGeometry(rr2(0.28, 0.6), 0.07, len),
          lam2(null, i % 3 === 0 ? "#8a4a2a" : i % 3 === 1 ? "#6e3418" : "#e0aa72"));
        strip.position.set(x, yMid, slopeZ(x, yMid) - CONE_Z + 0.05);
        strip.rotation.x = SLOPE_PITCH;
        strip.rotation.y = rr2(-0.05, 0.05);
        strip.receiveShadow = true;
        g.add(strip);
      }
      for (let i = 0; i < 22; i++) {
        const x = rr2(-9, 9), y = rr2(0.7, 8.8);
        if (Math.abs(x) > 12.5 - y) continue;
        const patch = new T.Mesh(new T.CircleGeometry(rr2(0.6, 1.5), 11),
          lam2(null, i % 2 ? "#b86a3c" : "#8a4a28"));
        patch.position.set(x, y, slopeZ(x, y) - CONE_Z + 0.06);
        patch.rotation.x = -Math.PI / 2 + SLOPE_PITCH;
        patch.scale.y = 1.7;
        patch.receiveShadow = true;
        g.add(patch);
      }
      for (let i = 0; i < 46; i++) {
        const x = rr2(-10.5, 10.5), y = rr2(0.4, 9.4);
        if (Math.abs(x) > 12.5 - y * 1.02) continue;
        rock(g, x, y + 0.08, slopeZ(x, y) - CONE_Z + 0.12, rr2(0.22, 0.75));
      }
      // switchback terrace path up the left slope
      const pathM = lam2(null, "#e8c898");
      let prev: V3n = [-5.4, 0.55, slopeZ(-5.4, 0.55) - CONE_Z + 0.14];
      for (let i = 1; i <= 9; i++) {
        const p = i / 9;
        const y = 0.55 + p * 8.9;
        const x = -4.6 + p * 6.4 + Math.sin(p * 10.5) * 0.9;
        const cur: V3n = [x, y, slopeZ(x, y) - CONE_Z + 0.14];
        beam(g, prev, cur, 0.17, pathM);
        prev = cur;
      }
      return g;
    };

    // ---- animated props: giant opal + glowing golf ball ----
    {
      const g = new T.Group();
      const gemM = new T.MeshBasicMaterial({ color: "#7ae8ff", toneMapped: false });
      this.opalMats.push(gemM);
      const gem = new T.Mesh(new T.IcosahedronGeometry(0.62, 1), gemM);
      gem.scale.set(0.8, 1.0, 0.64); g.add(gem);
      const coreM = new T.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, transparent: true, opacity: 0.85 });
      this.opalMats.push(coreM);
      const core = new T.Mesh(new T.IcosahedronGeometry(0.34, 1), coreM);
      core.scale.set(0.8, 1.04, 0.64); core.position.z = 0.18; g.add(core);
      const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#9ae8ff", transparent: true, depthWrite: false, opacity: 0.55 });
      const halo = new T.Sprite(haloMat);
      halo.scale.set(2.6, 2.6, 1); halo.renderOrder = 3; g.add(halo);
      g.position.set(40, 1.62, -3.4);
      this.group.add(g);
      this.opal = g;
      for (let i = 0; i < 8; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), color: i % 3 === 0 ? "#ff9ae8" : i % 3 === 1 ? "#7ae8ff" : "#ffe98a", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        sp.scale.set(0.4, 0.4, 1); sp.renderOrder = 4;
        this.group.add(sp);
        this.sparkles.push({ s: sp, mat, bx: 40, by: 1.62, bz: -3.1, ph: i / 8 });
      }
    }
    {
      const g = new T.Group();
      const ballM = new T.MeshBasicMaterial({ color: "#e8ff8a", toneMapped: false });
      const ball = new T.Mesh(new T.SphereGeometry(0.17, 14, 12), ballM);
      g.add(ball);
      const glowMat = new T.SpriteMaterial({ map: puffTex(), color: "#d8ff7a", transparent: true, depthWrite: false, opacity: 0.7 });
      const glow = new T.Sprite(glowMat);
      glow.scale.set(0.95, 0.95, 1); glow.renderOrder = 3; g.add(glow);
      g.visible = false;
      this.group.add(g);
      this.golfBall = g;
    }

    // ---- sets ----
    const baseSet = (cx: number) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(52, 0.5, 120), dryM);
      slab.position.set(0, -0.25, -12); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(90, 0.5, 80), dryM);
      apron.position.set(0, -0.28, 32); apron.receiveShadow = true; g.add(apron);
      // pale sand apron spilling from the hill foot
      const spill = new T.Mesh(new T.CircleGeometry(13.5, 30), lam2(rep(gravelTex(), 5, 5), "#e8b888"));
      spill.rotation.x = -Math.PI / 2;
      spill.position.set(0, 0.03, CONE_Z + 3.5);
      spill.scale.y = 0.72;
      spill.receiveShadow = true;
      g.add(spill);
      return g;
    };
    const dressFoot = (g: THREE.Object3D, cx: number, variant: number) => {
      const treeSpots: [number, number, number][] = [[-9.5, -4, 1.5], [9.8, -5, 1.6], [-12, -9, 1.9], [12.5, -10, 2.0], [-7.5, 1.5, 1.15], [8, 2, 1.2]];
      for (const [x, z, s] of treeSpots) dryTree(g, x, z, s);
      for (const [x, z, s] of [[-5.6, 1.8, 1.4], [5.9, 2.1, 1.5], [-6.8, -2.5, 1.1], [7.2, -3, 1.15], [-4.2, -0.5, 0.95], [4.6, -0.8, 1.0]] as [number, number, number][]) bush(g, x, z, s);
      for (let i = 0; i < 16; i++) tuft(g, rr2(-11, 11), rr2(-3.5, 4.5), rr2(0.8, 1.5));
      cactus(g, -8.6, -1.2, 1.1); cactus(g, 9.2, 0.4, 0.9);
      for (let i = 0; i < 12; i++) rock(g, rr2(-11, 11), 0.18, rr2(-4, 3.5), rr2(0.35, 0.95));
      fence(g, -7.4, 2.6, 6, 0.22); fence(g, 3.4, 3.0, 6, -0.18);
      // distant jagged mesas + far hill silhouette
      const hillM = lam2(rep(scrubTex(), 4, 2), "#c47a4a");
      const mesa = (x: number, z: number, rad: number, h: number, mat: THREE.Material) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), mat);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      mesa(-38, -88, 15, 8, hillM); mesa(40, -95, 17, 9, hillM); mesa(-6, -118, 20, 10, hillM);
      mesa(24 + variant * 6, -78, 11, 12, lam2(rep(gravelTex(), 3, 2), "#a85a34"));
      // drifting dust motes over the foot of the hill
      const moteTex = dustSpriteTex();
      for (let i = 0; i < 7; i++) {
        const mat = new T.SpriteMaterial({ map: moteTex, color: "#ffe9b0", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        const bx = cx + rr2(-10, 10), by = rr2(0.8, 7.5), bz = rr2(-11, 4), size = rr2(0.1, 0.22);
        sp.position.set(bx, by, bz); sp.scale.set(size, size, 1); sp.renderOrder = 3;
        this.group.add(sp);
        this.motes.push({ s: sp, mat, bx, by, bz, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      }
    };
    // White opal spoil heaps: the iconic mounds of
    // dug-out rock around every mine shaft.
    const spoilHeaps = (g: THREE.Object3D, x: number, z: number) => {
      for (let i = 0; i < 4; i++) {
        const heap = new T.Mesh(craggyCone(rr2(0.9, 1.5), rr2(0.8, 1.3), r() * 10),
          lam2(rep(rockTex(), 2, 1), i % 2 ? "#f0e2cc" : "#e2cba8"));
        heap.position.set(x + (i % 2) * 1.9 - 0.9, 0.42, z + Math.floor(i / 2) * 1.7 - 0.8);
        heap.castShadow = true; heap.receiveShadow = true; g.add(heap);
      }
      const shaft = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.24, 14), darkM);
      shaft.position.set(x + 0.2, 0.1, z + 0.1); g.add(shaft);
      const winch = new T.Mesh(new T.BoxGeometry(0.7, 0.5, 0.5), steelM);
      winch.position.set(x + 1.15, 0.28, z - 0.5); winch.castShadow = true; g.add(winch);
    };
    // Interior dugout shell: sandstone back + side
    // walls, beamed ceiling, warm floor. Front open
    // toward the camera, which stays INSIDE (z <= 3).
    const roomShell = (g: THREE.Object3D, wallH: number, floorCol: string) => {
      const wallM = lam2(rep(gravelTex(), 5, 2), "#e8c4a0");
      const back = new T.Mesh(new T.BoxGeometry(17, wallH, 0.7), wallM);
      back.position.set(0, wallH / 2, -7.6); back.receiveShadow = true; g.add(back);
      for (const sx of [-1, 1]) {
        const side = new T.Mesh(new T.BoxGeometry(0.7, wallH, 13), wallM);
        side.position.set(sx * 8.2, wallH / 2, -1.6); side.receiveShadow = true; g.add(side);
      }
      const ceil = new T.Mesh(new T.BoxGeometry(17, 0.6, 13.5), lam2(rep(rockTex(), 5, 3), "#c89878"));
      ceil.position.set(0, wallH + 0.25, -1.6); g.add(ceil);
      for (let i = 0; i < 5; i++) {
        const beamM = new T.Mesh(new T.BoxGeometry(16.4, 0.24, 0.3), woodM);
        beamM.position.set(0, wallH - 0.12, -6.4 + i * 2.6); g.add(beamM);
      }
      const floor = new T.Mesh(new T.BoxGeometry(17, 0.3, 14), lam2(rep(woodTex(), 5, 4), floorCol));
      floor.position.set(0, -0.14, -1.4); floor.receiveShadow = true; g.add(floor);
      // rock arch niches + warm wall lamps on the back wall
      for (const nx of [-5.6, 5.6]) {
        const niche = new T.Mesh(new T.CircleGeometry(1.05, 20, 0, Math.PI), lam2(null, "#8a5a3c"));
        niche.position.set(nx, 2.5, -7.22); g.add(niche);
        const nicheBox = new T.Mesh(new T.BoxGeometry(2.1, 2.5, 0.1), lam2(null, "#8a5a3c"));
        nicheBox.position.set(nx, 1.25, -7.22); g.add(nicheBox);
      }
      const lampM = new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false });
      for (const lx of [-3.4, 0, 3.4]) {
        const lamp = new T.Mesh(new T.SphereGeometry(0.17, 10, 9), lampM);
        lamp.position.set(lx, wallH - 0.75, -6.9); g.add(lamp);
        const haloMat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9a", transparent: true, depthWrite: false, opacity: 0.5 });
        const halo = new T.Sprite(haloMat);
        halo.scale.set(1.5, 1.5, 1); halo.position.copy(lamp.position); halo.renderOrder = 3; g.add(halo);
      }
    };
    const box = (g: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, mat: THREE.Material) => {
      const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      return m;
    };

    const pickup = (g: THREE.Object3D, x: number, z: number, rotY: number) => {
      const t = new T.Group(); t.position.set(x, 0, z); t.rotation.y = rotY; g.add(t);
      const bodyM = lam2(null, "#2a7ca8");
      const bed = new T.Mesh(new T.BoxGeometry(1.7, 0.62, 3.4), bodyM);
      bed.position.y = 0.72; bed.castShadow = true; t.add(bed);
      const cab = new T.Mesh(new T.BoxGeometry(1.6, 0.78, 1.25), bodyM);
      cab.position.set(0, 1.38, 0.75); cab.castShadow = true; t.add(cab);
      const glass = new T.Mesh(new T.BoxGeometry(1.44, 0.5, 1.05), lam2(null, "#bfe6ff"));
      glass.position.set(0, 1.46, 0.78); t.add(glass);
      for (const [wx, wz] of [[-0.82, 1.15], [0.82, 1.15], [-0.82, -1.15], [0.82, -1.15]] as [number, number][]) {
        const wheel = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.26, 14), darkM);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.42, wz);
        wheel.castShadow = true;
        t.add(wheel);
      }
      for (let i = 0; i < 3; i++) {
        const plank = new T.Mesh(new T.BoxGeometry(0.75, 0.08, 1.55), woodM);
        plank.position.set(-0.4 + i * 0.4, 1.12, -0.95);
        plank.rotation.y = (i - 1) * 0.12;
        t.add(plank);
      }
      return t;
    };

    // SET A — dugout hill exterior (shots 1/2/3/4/10)
    {
      const g = baseSet(0);
      hill(g, 3.1);
      dressFoot(g, 0, 0);
      spoilHeaps(g, -6.4, -0.6);
      spoilHeaps(g, 6.6, -1.4);
      pickup(g, 9.0, 2.0, -0.5);
      // red desert track leading to the main door
      const track = new T.Mesh(new T.BoxGeometry(3.4, 0.06, 9), lam2(rep(gravelTex(), 2, 5), "#e8c898"));
      track.position.set(0, 0.04, 2.2); track.receiveShadow = true; g.add(track);
    }
    // SET B — dugout home interior (shots 5/6/7)
    {
      const g = new T.Group(); g.position.set(40, 0, 0); this.group.add(g);
      roomShell(g, 5.4, "#d8b088");
      // sofa with cushions (left-center)
      const sofaM = lam2(null, "#2a7ca8");
      box(g, -2.6, 0.45, -5.6, 3.4, 0.9, 1.3, sofaM);
      box(g, -2.6, 1.05, -6.15, 3.4, 1.1, 0.35, sofaM);
      for (const cx2 of [-3.6, -2.6, -1.6]) box(g, cx2, 0.98, -5.75, 0.85, 0.35, 0.7, lam2(null, "#ffd23e"));
      // kitchen counter + cabinets (right)
      box(g, 4.6, 0.55, -6.2, 4.2, 1.1, 1.1, lam2(null, "#e8e2d4"));
      box(g, 4.6, 1.16, -6.2, 4.4, 0.12, 1.25, woodM);
      box(g, 4.6, 3.1, -6.9, 4.2, 1.0, 0.5, woodM);
      for (let i = 0; i < 4; i++) {
        const jar = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.42, 9), lam2(null, ["#e2453c", "#ffd23e", "#2a9a4a", "#3a7ca8"][i]));
        jar.position.set(3.2 + i * 0.75, 1.45, -6.2); jar.castShadow = true; g.add(jar);
      }
      // glowing TV on the back wall
      box(g, 0.4, 2.9, -7.15, 2.5, 1.45, 0.12, darkM);
      const tvM = new T.MeshBasicMaterial({ color: "#7ac8ff", toneMapped: false });
      const tv = new T.Mesh(new T.BoxGeometry(2.3, 1.28, 0.05), tvM);
      tv.position.set(0.4, 2.9, -7.06); g.add(tv);
      // little underground pool (left)
      box(g, -5.4, 0.3, -3.4, 3.0, 0.6, 2.2, lam2(rep(rockTex(), 2, 1), "#c89878"));
      const poolM = new T.MeshBasicMaterial({ color: "#3ac8e8", toneMapped: false });
      const pool = new T.Mesh(new T.BoxGeometry(2.7, 0.12, 1.9), poolM);
      pool.position.set(-5.4, 0.62, -3.4); g.add(pool);
      // stone table under the giant opal (center)
      box(g, 0, 0.45, -3.4, 1.7, 0.9, 1.1, lam2(rep(rockTex(), 2, 1), "#a87a58"));
      box(g, 0, 0.95, -3.4, 2.0, 0.14, 1.35, woodM);
      // rug + floor cushions + bookshelf
      const rug = new T.Mesh(new T.CircleGeometry(2.3, 24), lam2(null, "#c0392b"));
      rug.rotation.x = -Math.PI / 2; rug.position.set(0.6, 0.03, -2.2); rug.receiveShadow = true; g.add(rug);
      box(g, 6.6, 1.3, -4.4, 0.5, 2.6, 2.2, woodM);
      for (let i = 0; i < 8; i++) box(g, 6.32, 0.55 + Math.floor(i / 4) * 0.85, -5.1 + (i % 4) * 0.45, 0.14, 0.62, 0.34,
        lam2(null, ["#e2453c", "#2a7ca8", "#ffd23e", "#2a9a4a"][i % 4]));
      // opal display shelf with small gems
      box(g, -6.7, 1.7, -6.6, 2.2, 0.12, 0.6, woodM);
      for (let i = 0; i < 5; i++) {
        const gemM2 = new T.MeshBasicMaterial({ color: ["#7ae8ff", "#ff9ae8", "#ffe98a", "#8affc8", "#c89aff"][i], toneMapped: false });
        const gem2 = new T.Mesh(new T.IcosahedronGeometry(0.17, 0), gemM2);
        gem2.position.set(-7.5 + i * 0.42, 1.95, -6.6); g.add(gem2);
      }
    }
    // SET C — underground church interior (shot 8)
    {
      const g = new T.Group(); g.position.set(-40, 0, 0); this.group.add(g);
      roomShell(g, 6.2, "#c8a078");
      // stained-glass windows glowing in the back wall
      const glassCols = ["#e2453c", "#ffd23e", "#3a7ca8", "#2a9a4a", "#7b5ac9"];
      for (let wI = 0; wI < 3; wI++) {
        const wx = -3.6 + wI * 3.6;
        for (let rI = 0; rI < 4; rI++) for (let cI = 0; cI < 2; cI++) {
          const paneM = new T.MeshBasicMaterial({ color: glassCols[(wI + rI + cI) % glassCols.length], toneMapped: false });
          const pane = new T.Mesh(new T.BoxGeometry(0.62, 0.78, 0.06), paneM);
          pane.position.set(wx - 0.34 + cI * 0.68, 2.2 + rI * 0.84, -7.2); g.add(pane);
        }
        const arch = new T.Mesh(new T.TorusGeometry(0.78, 0.09, 8, 20, Math.PI), woodM);
        arch.position.set(wx, 5.55, -7.18); g.add(arch);
      }
      // altar + cross + candles
      box(g, 0, 0.55, -6.3, 3.2, 1.1, 1.0, lam2(null, "#f4efe2"));
      box(g, 0, 1.16, -6.3, 3.5, 0.12, 1.2, lam2(null, "#c0392b"));
      box(g, 0, 2.5, -6.55, 0.18, 1.9, 0.14, woodM);
      box(g, 0, 2.85, -6.55, 1.0, 0.18, 0.14, woodM);
      const candleM = new T.MeshBasicMaterial({ color: "#ffe9a8", toneMapped: false });
      for (const cx3 of [-1.3, 1.3]) {
        const candle = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.55, 8), lam2(null, "#ffffff"));
        candle.position.set(cx3, 1.5, -6.3); g.add(candle);
        const flame = new T.Mesh(new T.SphereGeometry(0.09, 8, 8), candleM);
        flame.position.set(cx3, 1.88, -6.3); g.add(flame);
        this.sways.push({ g: flame, ph: r() * 6.28, amp: 0.12 });
      }
      // pews in two blocks with a center aisle
      for (const px of [-3.1, 3.1]) for (let row = 0; row < 3; row++) {
        const pz = -4.6 + row * 1.55;
        box(g, px, 0.5, pz, 3.6, 0.18, 0.85, woodM);
        box(g, px, 0.95, pz + 0.42, 3.6, 0.85, 0.16, woodM);
        box(g, px - 1.7, 0.35, pz, 0.16, 0.7, 0.85, woodM);
        box(g, px + 1.7, 0.35, pz, 0.16, 0.7, 0.85, woodM);
      }
      // rock pillars
      for (const px of [-6.4, 6.4]) for (const pz of [-5.6, -2.4]) {
        const pillar = new T.Mesh(new T.CylinderGeometry(0.42, 0.52, 6.2, 10), lam2(rep(rockTex(), 2, 3), "#d8b088"));
        pillar.position.set(px, 3.1, pz); pillar.castShadow = true; g.add(pillar);
      }
      const aisle = new T.Mesh(new T.BoxGeometry(1.9, 0.05, 8.5), lam2(null, "#8a2a3a"));
      aisle.position.set(0, 0.04, -3.2); aisle.receiveShadow = true; g.add(aisle);
    }
    // SET D — grassless sand golf course (shot 9)
    {
      const g = baseSet(80);
      dressFoot(g, 80, 3);
      // sand fairway strip, darker packed sand
      const fairway = new T.Mesh(new T.BoxGeometry(4.6, 0.07, 17), lam2(rep(gravelTex(), 3, 8), "#a86a42"));
      fairway.position.set(0.4, 0.05, -3.4); fairway.rotation.y = 0.16; fairway.receiveShadow = true; g.add(fairway);
      // carpet tee square the players carry around
      box(g, -1.7, 0.09, -2.2, 1.15, 0.1, 1.15, lam2(null, "#2a9a4a"));
      // hole + flag pole + waving red flag
      const hole = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.1, 16), darkM);
      hole.position.set(2.6, 0.08, -6.2); g.add(hole);
      const pole = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.5, 7), steelM);
      pole.position.set(2.6, 1.25, -6.2); pole.castShadow = true; g.add(pole);
      const flag = new T.Mesh(new T.BoxGeometry(0.95, 0.55, 0.05), lam2(null, "#e2453c"));
      flag.position.set(3.1, 2.25, -6.2); flag.castShadow = true; g.add(flag);
      this.sways.push({ g: flag, ph: 1.3, amp: 0.14 });
      // spare glowing balls + golf bag + spoil heaps
      const spareM = new T.MeshBasicMaterial({ color: "#e8ff8a", toneMapped: false });
      for (let i = 0; i < 3; i++) {
        const b2 = new T.Mesh(new T.SphereGeometry(0.15, 12, 10), spareM);
        b2.position.set(-2.6 + i * 0.42, 0.16, -1.3); g.add(b2);
      }
      const bag = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 1.15, 10), lam2(null, "#2a5a8a"));
      bag.position.set(-3.1, 0.58, -2.7); bag.rotation.z = 0.16; bag.castShadow = true; g.add(bag);
      for (let i = 0; i < 3; i++) beam(g, [-3.1, 1.05, -2.7], [-3.35 + i * 0.24, 1.95, -2.85], 0.03, steelM);
      spoilHeaps(g, -7.2, -4.6);
      spoilHeaps(g, 7.4, -3.2);
      pickup(g, 8.6, 1.6, 0.5);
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
      pt.mat.opacity = 0.8 * (1 - fall * 0.3);
    }
    // giant opal: slow spin, bob, colour-play cycle,
    // sparkles orbiting — visible in the home shots.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    const opalOn = id === 5 || id === 6 || id === 7;
    this.opal.visible = opalOn;
    if (opalOn) {
      this.opal.rotation.y = tt * 0.9;
      this.opal.position.y = 1.62 + Math.sin(tt * 2.2) * 0.07;
      const hue = (tt * 0.07) % 1;
      this.opalMats[0].color.setHSL(hue, 0.85, 0.68);
    }
    for (const sp of this.sparkles) {
      sp.s.visible = opalOn;
      if (!opalOn) continue;
      const ang = tt * 1.6 + sp.ph * Math.PI * 2;
      sp.s.position.set(sp.bx + Math.cos(ang) * 1.05, sp.by + Math.sin(tt * 2.4 + sp.ph * 9) * 0.55, sp.bz + Math.sin(ang) * 0.35);
      const tw = 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(tt * 5 + sp.ph * 12));
      sp.s.scale.set(tw, tw, 1);
      sp.mat.opacity = 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(tt * 4 + sp.ph * 10));
    }
    // glowing golf ball: tee -> flag with bounces,
    // only in the golf shot; loops so it never rests.
    this.golfBall.visible = id === 9;
    if (id === 9) {
      const p9 = (u * 1.6) % 1;
      const bx = 80 - 1.7 + (2.6 + 1.7) * p9;
      const bz = -2.2 + (-6.2 + 2.2) * p9;
      const by = 0.2 + Math.abs(Math.sin(p9 * Math.PI * 4)) * 0.55 * (1 - p9);
      this.golfBall.position.set(bx, by, bz);
      this.golfBall.rotation.z = -p9 * 14;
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
