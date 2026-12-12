// KEJUARAAN DUNIA GENDONG ISTRI Sonkajärvi,
// Finlandia sebagai satu scene three.js low-poly
// bertekstur, SIANG CERAH langit biru bergradasi
// + awan berlapis bergerak. ANOMALI frame 0:
// hero lari di lintasan pasir menggendong
// pasangan jungkir gaya Estonia, pasangan lain
// menyusul, bendera Finlandia berkibar, penonton
// bersorak di belakang pagar + tribun.
// Arena: lintasan pasir sepanjang X dengan garis
// jalur, gerbang start + finish, 2 rintangan
// balok kayu kering, kolam air glossy beriak,
// timbangan + ransel pemberat, tumpukan peti
// kaleng hadiah tanpa logo, hutan pinus berlapis.
// Fakta lewat VO + subtitle + aksi, tanpa kartu
// klaim besar. Semua kamera menatap kira-kira -Z.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, SET_CXS, TRACK_Z, START_X, HURDLE1_X, POOL_X, HURDLE2_X, FINISH_X, SCALE_SPOT, PRIZE_SPOT, CROWD_Z } from "./story";
import { ctex, rep, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

const skyTexDay = () => ctex("gendongSky", 256, 512, (g) => {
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
// Sand track: warm packed sand with speckle + drag streaks.
const sandTex = () => ctex("gendongSand", 512, 512, (g, r) => {
  g.fillStyle = "#d9b878"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = r();
    g.fillStyle = v < 0.45 ? `rgba(${232 + r() * 20 | 0},${198 + r() * 26 | 0},${138 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.8 ? `rgba(${178 + r() * 30 | 0},${142 + r() * 26 | 0},${88 + r() * 22 | 0},${0.25 + r() * 0.35})`
      : `rgba(${120 + r() * 26 | 0},${92 + r() * 20 | 0},${54 + r() * 16 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 7, 1.5 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(246,226,178,${0.12 + r() * 0.18})`;
    g.lineWidth = 2 + r() * 5;
    g.beginPath();
    const y = r() * 512;
    g.moveTo(r() * 200, y); g.quadraticCurveTo(256, y + (r() - 0.5) * 70, 320 + r() * 192, y + (r() - 0.5) * 50);
    g.stroke();
  }
});
// Nordic grass: fresh green speckle.
const grassTex = () => ctex("gendongGrass", 512, 512, (g, r) => {
  g.fillStyle = "#5f9a3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${84 + r() * 44 | 0},${152 + r() * 48 | 0},${52 + r() * 30 | 0},${0.25 + r() * 0.35})`
      : v < 0.82 ? `rgba(${48 + r() * 32 | 0},${110 + r() * 38 | 0},${38 + r() * 22 | 0},${0.25 + r() * 0.35})`
      : `rgba(${168 + r() * 40 | 0},${196 + r() * 36 | 0},${92 + r() * 30 | 0},${0.16 + r() * 0.24})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 3 + r() * 9);
  }
});
// Pine needles: deep green layered strokes.
const pineTex = () => ctex("gendongPine", 256, 256, (g, r) => {
  g.fillStyle = "#2a5c34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${36 + r() * 30 | 0},${104 + r() * 44 | 0},${48 + r() * 26 | 0},${0.3 + r() * 0.4})`
      : v < 0.85 ? `rgba(${20 + r() * 22 | 0},${70 + r() * 32 | 0},${34 + r() * 20 | 0},${0.3 + r() * 0.4})`
      : `rgba(${140 + r() * 50 | 0},${196 + r() * 40 | 0},${110 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1.5 + r() * 3, 5 + r() * 12);
  }
});
const barkTex = () => ctex("gendongBark", 256, 512, (g, r) => {
  g.fillStyle = "#5d4630"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 13) {
    g.fillStyle = `rgba(${30 + r() * 20 | 0},${21 + r() * 14 | 0},${13 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${150 + r() * 40 | 0},${116 + r() * 30 | 0},${76 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
});
const woodTex = () => ctex("gendongWood", 256, 256, (g, r) => {
  g.fillStyle = "#9a6c3c"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 36) {
    g.fillStyle = `rgba(${52 + r() * 20 | 0},${34 + r() * 14 | 0},${16 + r() * 8 | 0},0.6)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${190 + r() * 46 | 0},${140 + r() * 34 | 0},${84 + r() * 22 | 0},${0.2 + r() * 0.28})`;
      g.fillRect(r() * 256, y + 3 + r() * 30, 3 + r() * 14, 1 + r() * 2);
    }
  }
});
// Finland flag: white field, blue Nordic cross.
const finFlagTex = () => ctex("gendongFinFlag", 256, 160, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 160);
  g.fillStyle = "#1d5fae";
  g.fillRect(72, 0, 44, 160);
  g.fillRect(0, 58, 256, 44);
  g.fillStyle = "rgba(120,170,230,0.28)"; g.fillRect(0, 0, 256, 22);
  g.strokeStyle = "rgba(40,60,90,0.5)"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 154);
});
// Gantry banner: blue-white festival stripes.
const bannerTex = () => ctex("gendongBanner", 512, 128, (g) => {
  const cols = ["#1d5fae", "#ffffff", "#2a7ab8", "#ffffff", "#f2c14e", "#ffffff"];
  for (let i = 0; i < 12; i++) {
    g.fillStyle = cols[i % cols.length];
    g.fillRect(i * (512 / 12), 0, 512 / 12, 128);
  }
  g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 0, 512, 26);
  g.strokeStyle = "rgba(30,50,80,0.55)"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 120);
});
// Pool water: glossy blue with ripple arcs + glints.
const waterTex = () => ctex("gendongWater", 512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 512, 512);
  gr.addColorStop(0, "#2a9ad8"); gr.addColorStop(0.55, "#1d7fc4"); gr.addColorStop(1, "#1668a8");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(210,242,255,${0.25 + r() * 0.45})`;
    g.lineWidth = 2 + r() * 4;
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 14 + r() * 46, 5 + r() * 13, (r() - 0.5) * 0.6, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 7, 1.2 + r() * 3, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// Prize crate side: planks + cross brace, no logo.
const crateTex = () => ctex("gendongCrate", 256, 256, (g, r) => {
  g.fillStyle = "#b98a52"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 52) {
    g.fillStyle = `rgba(${70 + r() * 24 | 0},${46 + r() * 16 | 0},${22 + r() * 10 | 0},0.65)`;
    g.fillRect(0, y, 256, 5);
    for (let i = 0; i < 44; i++) {
      g.fillStyle = `rgba(${216 + r() * 30 | 0},${170 + r() * 30 | 0},${108 + r() * 22 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + 6 + r() * 42, 3 + r() * 13, 1 + r() * 2);
    }
  }
  g.strokeStyle = "rgba(110,76,40,0.85)"; g.lineWidth = 20;
  g.beginPath(); g.moveTo(8, 8); g.lineTo(248, 248); g.stroke();
  g.beginPath(); g.moveTo(248, 8); g.lineTo(8, 248); g.stroke();
  g.strokeStyle = "rgba(70,46,22,0.9)"; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242);
});
const stoneTex = () => ctex("gendongStone", 256, 256, (g, r) => {
  g.fillStyle = "#8a929c"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 40 | 0},${158 + r() * 38 | 0},${168 + r() * 36 | 0},${0.25 + r() * 0.35})`
      : `rgba(${86 + r() * 28 | 0},${94 + r() * 26 | 0},${104 + r() * 24 | 0},${0.3 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// Small painted sign board with short text.
const signTex = (key: string, text: string) => ctex(key, 512, 192, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 192);
  g.fillStyle = "#1d5fae"; g.fillRect(0, 0, 512, 34); g.fillRect(0, 158, 512, 34);
  g.strokeStyle = "#1d5fae"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 182);
  g.fillStyle = "#16365e";
  g.font = "800 84px Nunito, Arial, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 100);
});
const puffTex = () => ctex("gendongPuff", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteSpriteTex = () => ctex("gendongMoteSprite", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,238,196,0.95)"); gr.addColorStop(1, "rgba(255,238,196,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Mote = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type Spark = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number };
type Ripple = { m: T.Mesh; mat: T.MeshBasicMaterial; ph: number };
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
  private sparkles: Spark[] = [];
  private ripples: Ripple[] = [];
  private waterMap!: THREE.Texture;
  private needle!: T.Group;
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(20261212);
    const grassM = lam2(rep(grassTex(), 16, 10), "#ffffff");
    const sandM = lam2(rep(sandTex(), 8, 2), "#ffffff");
    const pineM = lam2(rep(pineTex(), 2, 2), "#ffffff");
    const pineDarkM = lam2(rep(pineTex(), 2, 2), "#b8d8a8");
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff");
    const barkM = lam2(rep(barkTex(), 1, 2), "#ffffff");
    const stoneM = lam2(rep(stoneTex(), 1, 1), "#ffffff");
    const crateM = lam2(rep(crateTex(), 1, 1), "#ffffff");
    const darkM = lam2(null, "#2c343c");
    const whiteM = lam2(null, "#fdfaf2");
    const goldM = lam2(null, "#e8b23c");
    const blueM = lam2(null, "#1d5fae");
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
    this.hemi = new T.HemisphereLight(0xdcecff, 0x6a7a52, 0.55);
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
      const m = new T.Mesh(new T.CylinderGeometry(rad, rad * 1.15, len, 7), mat);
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
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), stoneM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.72, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    // Pine tree: straight trunk, layered needle
    // cones, glossy highlight blobs, gentle sway.
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.13, 0.3, 2.4, 8), barkM);
      trunk.position.set(0, 1.2, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.9, 0); g.add(crown);
      const tiers: [number, number, number][] = [[1.55, 1.9, 0.7], [1.25, 1.7, 1.75], [0.92, 1.5, 2.75], [0.58, 1.3, 3.65]];
      tiers.forEach(([rad, h, y], i) => {
        const cone = new T.Mesh(new T.ConeGeometry(rad, h, 11), i % 2 ? pineDarkM : pineM);
        cone.position.set(0, y, 0); cone.castShadow = true; crown.add(cone);
        const gloss = new T.Mesh(new T.SphereGeometry(rad * 0.34, 8, 7), lam2(null, "#a8dc8a"));
        gloss.position.set(-rad * 0.42, y + h * 0.18, rad * 0.5);
        gloss.scale.set(1, 0.5, 0.6); crown.add(gloss);
      });
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.026 });
      return g;
    };
    const bush = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + r();
        const b = new T.Mesh(new T.SphereGeometry(0.44, 9, 7), i % 2 ? pineDarkM : pineM);
        b.position.set(Math.sin(a) * 0.42, 0.32, Math.cos(a) * 0.42);
        b.scale.set(1.15, 0.6, 1.15); b.castShadow = true; g.add(b);
      }
      const flowerM = lam2(null, "#f2c14e");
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
        const blade = new T.Mesh(new T.ConeGeometry(0.05, 0.75, 4), lam2(null, i % 2 ? "#8aba4e" : "#4a8a38"));
        blade.position.set((r() - 0.5) * 0.4, 0.36, (r() - 0.5) * 0.4);
        blade.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5);
        g.add(blade);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.06 });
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

    // ---- ground: grass field + sand track ----
    const ground = new T.Mesh(new T.PlaneGeometry(240, 140), grassM);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -34);
    ground.receiveShadow = true;
    this.group.add(ground);
    const track = box(this.group, 0, 0.03, TRACK_Z, 24, 0.08, 3.9, sandM);
    track.castShadow = false;
    // Dashed lane lines along the track.
    for (const lz of [TRACK_Z + 0.95, TRACK_Z - 0.05, TRACK_Z - 1.05]) {
      for (let x = -11.4; x <= 11.4; x += 1.2) {
        const dash = box(this.group, x, 0.085, lz, 0.72, 0.02, 0.09, whiteM);
        dash.castShadow = false;
      }
    }
    // Start + finish white lines across the track.
    for (const lx of [START_X, FINISH_X]) {
      const line = box(this.group, lx, 0.09, TRACK_Z, 0.34, 0.02, 3.9, whiteM);
      line.castShadow = false;
    }
    // Grass verge tufts + bushes + rocks.
    for (let i = 0; i < 26; i++) tuft(this.group, rr2(-12, 12), rr2(-1.1, 1.6), rr2(0.7, 1.25));
    for (let i = 0; i < 14; i++) tuft(this.group, rr2(-12, 12), rr2(-6.3, -5.6), rr2(0.7, 1.2));
    bush(this.group, -9.6, -1.2, 1.15); bush(this.group, 9.8, -1.3, 1.25);
    bush(this.group, -10.4, -6.1, 1.3); bush(this.group, 10.6, -6.2, 1.2);
    rock(this.group, -8.8, 0.22, -0.9, 0.8); rock(this.group, 9.1, 0.2, -6.0, 0.7);
    rock(this.group, -5.4, 0.18, -6.1, 0.55); rock(this.group, 3.2, 0.16, -0.8, 0.5);

    // ---- start / finish gantries facing camera ----
    const gantry = (x: number, signKey: string, signText: string) => {
      const g = new T.Group(); g.position.set(x, 0, TRACK_Z - 1.85); this.group.add(g);
      for (const sx of [-2.05, 2.05]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, 4.7, 9), blueM);
        post.position.set(sx, 2.35, 0); post.castShadow = true; g.add(post);
        const ball = new T.Mesh(new T.SphereGeometry(0.19, 10, 9), goldM);
        ball.position.set(sx, 4.82, 0); g.add(ball);
        box(g, sx, 0.18, 0, 0.62, 0.36, 0.62, stoneM);
      }
      const banner = box(g, 0, 4.32, 0, 4.5, 0.78, 0.1, lam2(rep(bannerTex(), 1, 1), "#ffffff"));
      this.sways.push({ g: banner, ph: x, amp: 0.02 });
      const sign = box(g, 0, 3.62, 0.08, 1.9, 0.68, 0.07, lam2(signTex(signKey, signText), "#ffffff"));
      this.sways.push({ g: sign, ph: x + 1.4, amp: 0.03 });
      for (const sx of [-1.35, 1.35]) {
        const flag = box(g, sx, 4.95, 0, 0.85, 0.52, 0.04, lam2(finFlagTex(), "#ffffff"));
        this.sways.push({ g: flag, ph: x + sx, amp: 0.1 });
      }
      return g;
    };
    gantry(START_X, "gendongSignStart", "START");
    gantry(FINISH_X, "gendongSignFinish", "FINISH");
    // Distance + year signs at the track edge.
    const distSign = new T.Group(); distSign.position.set(-5.6, 0, -1.25); this.group.add(distSign);
    box(distSign, 0, 0.45, 0, 0.12, 0.9, 0.12, woodM);
    const distBoard = box(distSign, 0, 1.12, 0, 1.55, 0.58, 0.07, lam2(signTex("gendongSignDist", "253,5 m"), "#ffffff"));
    this.sways.push({ g: distBoard, ph: 2.2, amp: 0.025 });
    const yearSign = new T.Group(); yearSign.position.set(-1.9, 0, -6.15); this.group.add(yearSign);
    box(yearSign, 0, 0.45, 0, 0.12, 0.9, 0.12, woodM);
    const yearBoard = box(yearSign, 0, 1.12, 0, 1.35, 0.58, 0.07, lam2(signTex("gendongSignYear", "1992"), "#ffffff"));
    this.sways.push({ g: yearBoard, ph: 4.1, amp: 0.025 });

    // ---- dry hurdles: wooden log barriers ----
    const hurdle = (x: number) => {
      const g = new T.Group(); g.position.set(x, 0, TRACK_Z); this.group.add(g);
      for (const sz of [-1.72, 1.72]) {
        beam(g, [0, 0, sz - 0.42], [0, 1.06, sz], 0.09, barkM);
        beam(g, [0, 0, sz + 0.42], [0, 1.06, sz], 0.09, barkM);
        box(g, 0, 0.09, sz, 0.55, 0.18, 0.95, woodM);
      }
      const logTop = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 3.75, 11), woodM);
      logTop.rotation.x = Math.PI / 2; logTop.position.set(0, 0.98, 0);
      logTop.castShadow = true; g.add(logTop);
      const logMid = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 3.75, 10), barkM);
      logMid.rotation.x = Math.PI / 2; logMid.position.set(0, 0.55, 0);
      logMid.castShadow = true; g.add(logMid);
      for (const sz of [-1.2, -0.4, 0.4, 1.2]) {
        const band = box(g, 0, 0.98, sz, 0.4, 0.4, 0.22, sz % 0.8 === 0 ? whiteM : blueM);
        band.rotation.x = 0.0;
      }
      return g;
    };
    hurdle(HURDLE1_X);
    hurdle(HURDLE2_X);

    // ---- water pool: glossy, rippling, ±1 m deep ----
    {
      const g = new T.Group(); g.position.set(POOL_X, 0, TRACK_Z); this.group.add(g);
      box(g, 0, 0.1, 0, 3.7, 0.22, 3.5, lam2(null, "#14507e"));
      this.waterMap = rep(waterTex(), 1.6, 1.6);
      const water = new T.Mesh(new T.BoxGeometry(3.45, 0.1, 3.25),
        new T.MeshBasicMaterial({ map: this.waterMap, toneMapped: false }));
      water.position.set(0, 0.24, 0); g.add(water);
      // Wooden rim frame around the pool.
      box(g, 0, 0.3, 1.82, 3.95, 0.42, 0.3, woodM);
      box(g, 0, 0.3, -1.82, 3.95, 0.42, 0.3, woodM);
      box(g, -1.98, 0.3, 0, 0.3, 0.42, 3.35, woodM);
      box(g, 1.98, 0.3, 0, 0.3, 0.42, 3.35, woodM);
      for (const [px, pz] of [[-1.98, 1.82], [1.98, 1.82], [-1.98, -1.82], [1.98, -1.82]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.85, 8), barkM);
        post.position.set(px, 0.42, pz); post.castShadow = true; g.add(post);
        const cap = new T.Mesh(new T.SphereGeometry(0.15, 9, 8), blueM);
        cap.position.set(px, 0.9, pz); g.add(cap);
      }
      // Expanding ripple rings on the surface.
      for (let i = 0; i < 5; i++) {
        const mat = new T.MeshBasicMaterial({ color: "#dff4ff", transparent: true, opacity: 0.7, toneMapped: false });
        const ring = new T.Mesh(new T.TorusGeometry(0.5, 0.035, 7, 30), mat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(rr2(-1.2, 1.2), 0.32, rr2(-1.0, 1.0));
        g.add(ring);
        this.ripples.push({ m: ring, mat, ph: i / 5 });
      }
      // Sparkle glints above the water.
      for (let i = 0; i < 12; i++) {
        const mat = new T.SpriteMaterial({ map: moteSpriteTex(), color: "#cfeeff", transparent: true, depthWrite: false, opacity: 0.8 });
        const sp = new T.Sprite(mat);
        const bx = POOL_X + rr2(-1.6, 1.6), by = rr2(0.45, 1.15), bz = TRACK_Z + rr2(-1.3, 1.3);
        sp.position.set(bx, by, bz); sp.scale.set(0.32, 0.32, 1);
        this.group.add(sp);
        this.sparkles.push({ s: sp, mat, bx, by, bz, ph: r() });
      }
    }

    // ---- weigh scale: platform + dial + needle ----
    {
      const g = new T.Group(); g.position.set(SCALE_SPOT.x, 0, SCALE_SPOT.z); this.group.add(g);
      box(g, 0, 0.17, 0, 1.45, 0.34, 1.45, lam2(null, "#5a6675"));
      box(g, 0, 0.37, 0, 1.3, 0.07, 1.3, lam2(null, "#8a94a2"));
      for (const [px, pz] of [[-0.58, 0.58], [0.58, 0.58], [-0.58, -0.58], [0.58, -0.58]] as [number, number][]) {
        const foot = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.14, 8), darkM);
        foot.position.set(px, 0.05, pz); g.add(foot);
      }
      box(g, 0, 1.15, -0.82, 0.16, 2.3, 0.16, blueM);
      const dial = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, 0.14, 24), blueM);
      dial.rotation.x = Math.PI / 2; dial.position.set(0, 2.42, -0.82);
      dial.castShadow = true; g.add(dial);
      const face = new T.Mesh(new T.CylinderGeometry(0.44, 0.44, 0.06, 24), whiteM);
      face.rotation.x = Math.PI / 2; face.position.set(0, 2.42, -0.73); g.add(face);
      for (let i = 0; i < 9; i++) {
        const a = -2.2 + (i / 8) * 4.4;
        box(g, Math.sin(a) * 0.35, 2.42 + Math.cos(a) * 0.35, -0.69, 0.045, 0.11, 0.03, darkM);
      }
      this.needle = new T.Group();
      this.needle.position.set(0, 2.42, -0.67);
      const needleArm = box(this.needle, 0, 0.17, 0, 0.055, 0.4, 0.03, lam2(null, "#d62828"));
      needleArm.castShadow = false;
      const hub = new T.Mesh(new T.SphereGeometry(0.075, 9, 8), darkM);
      this.needle.add(hub);
      g.add(this.needle);
      const sign = box(g, 0, 1.62, -0.72, 0.95, 0.4, 0.06, lam2(signTex("gendongSignKg", "49 kg"), "#ffffff"));
      this.sways.push({ g: sign, ph: 1.1, amp: 0.02 });
    }

    // ---- prize crates: stacked drink crates ----
    {
      const g = new T.Group(); g.position.set(PRIZE_SPOT.x, 0, PRIZE_SPOT.z); this.group.add(g);
      const canCols = ["#2a7ab8", "#e2453c", "#f2c14e", "#2a9a4a", "#7a4a9a", "#e86a17"];
      const crate = (x: number, y: number, z: number, rotY: number, cans: boolean) => {
        const cg = new T.Group(); cg.position.set(x, y, z); cg.rotation.y = rotY; g.add(cg);
        box(cg, 0, 0.34, 0, 1.05, 0.68, 0.82, crateM);
        if (cans) {
          for (let i = 0; i < 8; i++) {
            const can = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.3, 10),
              lam2(null, canCols[(i + Math.floor(x * 3)) % canCols.length]));
            can.position.set(-0.38 + (i % 4) * 0.25, 0.8, -0.2 + Math.floor(i / 4) * 0.4);
            can.castShadow = true; cg.add(can);
            const lid = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.03, 10), lam2(null, "#dfe6ee"));
            lid.position.set(can.position.x, 0.96, can.position.z); cg.add(lid);
          }
        }
        return cg;
      };
      crate(-0.62, 0, 0, 0.06, false); crate(0.62, 0, 0.08, -0.05, false);
      crate(-0.6, 0.7, 0.05, -0.04, false); crate(0.64, 0.7, 0, 0.07, true);
      crate(0, 1.4, 0.02, 0.03, true);
      crate(-1.55, 0, 0.35, 0.3, true); crate(1.6, 0, 0.3, -0.28, true);
      const sign = box(g, 0, 2.62, 0.3, 1.5, 0.52, 0.07, lam2(signTex("gendongSignPrize", "HADIAH"), "#ffffff"));
      this.sways.push({ g: sign, ph: 3.3, amp: 0.03 });
      beam(g, [-0.6, 0, 0.3], [-0.6, 2.4, 0.3], 0.05, woodM);
      beam(g, [0.6, 0, 0.3], [0.6, 2.4, 0.3], 0.05, woodM);
    }

    // ---- crowd fence + grandstand ----
    {
      const g = new T.Group(); this.group.add(g);
      const fenceZ = CROWD_Z + 0.95;
      for (let x = -11; x <= 11; x += 1.1) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.05, 6), woodM);
        post.position.set(x, 0.52, fenceZ); post.castShadow = true; g.add(post);
      }
      for (const ry of [0.55, 0.95]) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 22.4, 6), barkM);
        rail.rotation.z = Math.PI / 2; rail.position.set(0, ry, fenceZ); g.add(rail);
      }
      // Grandstand steps with colorful seat rows.
      const seatCols = ["#e2453c", "#2a7ab8", "#f2c14e", "#2a9a4a", "#d6336c", "#ffffff"];
      for (let step = 0; step < 4; step++) {
        box(g, 0, 0.32 + step * 0.62, -10.1 - step * 0.95, 21, 0.64 + step * 0.62, 0.95,
          lam2(rep(woodTex(), 8, 1), step % 2 ? "#c8a878" : "#b98a52"));
        for (let i = 0; i < 30; i++) {
          const seat = box(g, -10 + i * 0.69, 0.78 + step * 0.62, -10.1 - step * 0.95, 0.52, 0.3, 0.5,
            lam2(null, seatCols[(i + step * 2) % seatCols.length]));
          seat.castShadow = false;
        }
      }
      for (const px of [-10.2, -5.1, 0, 5.1, 10.2]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 5.4, 8), blueM);
        post.position.set(px, 2.7, -13.2); post.castShadow = true; g.add(post);
      }
      const roof = box(g, 0, 5.55, -11.9, 21.6, 0.18, 3.6, lam2(rep(bannerTex(), 4, 1), "#ffffff"));
      roof.rotation.x = 0.1;
    }

    // ---- Finland flag poles + bunting ----
    const flagPole = (x: number, z: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); this.group.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, h, 8), lam2(null, "#dfe6ee"));
      pole.position.set(0, h / 2, 0); pole.castShadow = true; g.add(pole);
      const ball = new T.Mesh(new T.SphereGeometry(0.11, 9, 8), goldM);
      ball.position.set(0, h + 0.08, 0); g.add(ball);
      const flag = box(g, 0.82, h - 0.55, 0, 1.55, 0.95, 0.04, lam2(finFlagTex(), "#ffffff"));
      this.sways.push({ g: flag, ph: x * 1.3, amp: 0.11 });
      return g;
    };
    for (const fx of [-8.6, -4.3, 0, 4.3, 8.6]) flagPole(fx, -6.85, 5.1);
    flagPole(-10.8, -2.2, 4.4); flagPole(10.8, -2.2, 4.4);
    {
      const buntCols = ["#1d5fae", "#ffffff", "#f2c14e", "#e2453c", "#2a9a4a"];
      for (let span = 0; span < 4; span++) {
        const x0 = -8.6 + span * 4.3, x1 = x0 + 4.3;
        for (let i = 1; i < 9; i++) {
          const t = i / 9;
          const bx = x0 + (x1 - x0) * t;
          const by = 4.55 - Math.sin(t * Math.PI) * 0.55;
          const triGeo = new T.ConeGeometry(0.17, 0.42, 4);
          triGeo.rotateX(Math.PI);
          const tri = new T.Mesh(triGeo, lam2(null, buntCols[(i + span) % buntCols.length]));
          tri.position.set(bx, by - 0.2, -6.85);
          tri.scale.z = 0.3;
          this.group.add(tri);
          this.sways.push({ g: tri, ph: bx * 1.7, amp: 0.16 });
        }
        beam(this.group, [x0, 4.6, -6.85], [(x0 + x1) / 2, 4.02, -6.85], 0.018, darkM);
        beam(this.group, [(x0 + x1) / 2, 4.02, -6.85], [x1, 4.6, -6.85], 0.018, darkM);
      }
    }

    // ---- pine forest layers + distant hills ----
    for (let i = 0; i < 15; i++) pine(this.group, -16 + i * 2.3 + rr2(-0.5, 0.5), -15.5 + rr2(-0.8, 0.8), rr2(0.95, 1.35));
    for (let i = 0; i < 13; i++) pine(this.group, -19 + i * 3.1 + rr2(-0.7, 0.7), -21 + rr2(-1, 1), rr2(1.35, 1.8));
    for (let i = 0; i < 11; i++) pine(this.group, -24 + i * 4.6 + rr2(-1, 1), -28 + rr2(-1.4, 1.4), rr2(1.8, 2.4));
    pine(this.group, -12.6, -5.5, 1.25); pine(this.group, 12.8, -5.8, 1.35);
    pine(this.group, -13.4, -0.6, 1.05); pine(this.group, 13.6, -0.8, 1.15);
    const hillM = lam2(rep(pineTex(), 6, 3), "#7ab8a8");
    const hill1 = new T.Mesh(craggyCone(26, 13, 3.1), hillM);
    hill1.position.set(-34, 4.2, -62); this.group.add(hill1);
    const hill2 = new T.Mesh(craggyCone(32, 16, 7.7), lam2(rep(pineTex(), 6, 3), "#8ac4b4"));
    hill2.position.set(30, 5.0, -70); this.group.add(hill2);
    const hill3 = new T.Mesh(craggyCone(20, 10, 12.3), hillM);
    hill3.position.set(2, 3.2, -78); this.group.add(hill3);

    // ---- drifting pollen motes in the bright air ----
    for (let i = 0; i < 26; i++) {
      const mat = new T.SpriteMaterial({ map: moteSpriteTex(), color: "#fff2c4", transparent: true, depthWrite: false, opacity: 0.75 });
      const sp = new T.Sprite(mat);
      const bx = rr2(-11, 11), by = rr2(0.6, 4.6), bz = rr2(-7, -0.5);
      sp.position.set(bx, by, bz); sp.scale.set(0.14, 0.14, 1);
      this.group.add(sp);
      this.motes.push({ s: sp, mat, bx, by, bz, ph: r() * 6.28, size: rr2(0.1, 0.2), speed: rr2(0.5, 1.1) });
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
    // Pool water: texture drift + expanding ripples
    // + twinkling glints, alive in every shot.
    this.waterMap.offset.set((tt * 0.03) % 1, (tt * 0.017) % 1);
    for (const rp of this.ripples) {
      const p = (tt * 0.45 + rp.ph) % 1;
      const sc3 = 0.5 + p * 2.1;
      rp.m.scale.set(sc3, sc3, 1);
      rp.mat.opacity = 0.75 * (1 - p);
    }
    for (const sp of this.sparkles) {
      const tw = 0.22 + 0.2 * (0.5 + 0.5 * Math.sin(tt * 5 + sp.ph * 12));
      sp.s.scale.set(tw, tw, 1);
      sp.s.position.set(sp.bx + Math.sin(tt * 1.4 + sp.ph * 9) * 0.14, sp.by + Math.sin(tt * 2.2 + sp.ph * 7) * 0.08, sp.bz);
      sp.mat.opacity = 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(tt * 4 + sp.ph * 10));
    }
    // Weigh scale needle trembles around the mark.
    this.needle.rotation.z = -0.55 + 0.5 * (0.5 + 0.5 * Math.sin(tt * 2.6)) + 0.07 * Math.sin(tt * 13);
    for (const pt of this.motes) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.4, pt.by - fall * 3.2, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.75 * (1 - fall * 0.3);
      pt.s.scale.set(pt.size, pt.size, 1);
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
