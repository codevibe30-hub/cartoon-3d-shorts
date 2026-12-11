// LIZIBA, CHONGQING sebagai satu scene three.js —
// gaya SAMPLE: low-poly bertekstur, SIANG CERAH langit
// biru bergradasi + awan berlapis bergerak. ANOMALI:
// monorel hijau-putih meluncur MASUK gedung apartemen
// 19 lantai dan keluar sisi lain, sejak frame 0.
// Empat set: A gedung eksterior (0), B peron stasiun
// (40), C interior apartemen (-40), D platform foto
// (80). Kamera interior di dalam ruangan.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, SET_CXS, TRAIN_Y, TRAIN_Z, BUILDING } from "./story";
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
const gravelTex = () => ctex("lzConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#d8cfc0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const v = r();
    g.fillStyle = v < 0.42 ? `rgba(${196 + r() * 30 | 0},${188 + r() * 26 | 0},${170 + r() * 22 | 0},${0.3 + r() * 0.35})`
      : v < 0.72 ? `rgba(${150 + r() * 30 | 0},${142 + r() * 26 | 0},${126 + r() * 20 | 0},${0.25 + r() * 0.3})`
      : v < 0.9 ? `rgba(${226 + r() * 24 | 0},${218 + r() * 20 | 0},${198 + r() * 18 | 0},${0.25 + r() * 0.3})`
      : `rgba(${170 + r() * 30 | 0},${160 + r() * 24 | 0},${140 + r() * 20 | 0},${0.2 + r() * 0.25})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 1.5 + r() * 5, 1 + r() * 3.5, r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 90; i++) {
    const x = r() * 512;
    g.fillStyle = r() < 0.5 ? "rgba(120,112,98,0.28)" : "rgba(240,234,220,0.3)";
    g.fillRect(x, r() * 300, 2 + r() * 5, 90 + r() * 260);
  }
});
// Dry savanna foot: tan earth + olive grass speckle.
const dryTex = () => ctex("lzCityGround", 512, 512, (g, r) => {
  g.fillStyle = "#9aa88e"; g.fillRect(0, 0, 512, 512);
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
const rockTex = () => ctex("lzPlaster", 256, 256, (g, r) => {
  g.fillStyle = "#e6dcc8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${214 + r() * 28 | 0},${202 + r() * 24 | 0},${180 + r() * 20 | 0},${0.25 + r() * 0.3})`
      : `rgba(${188 + r() * 26 | 0},${176 + r() * 22 | 0},${154 + r() * 18 | 0},${0.22 + r() * 0.28})`;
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
  private train!: T.Group;
  private trainWheels: T.Mesh[] = [];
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

    // ---- THE APARTMENT TOWER + monorail beam ----
    // 19-storey block (compressed): shops below, dark
    // station band across floors 6-8, homes above.
    // Windows, balconies, AC units, laundry: lived-in.
    const tower = (parent: THREE.Object3D, seed: number) => {
      const g = new T.Group(); parent.add(g);
      const wallM = lam2(rep(rockTex(), 4, 6), "#e8d8c0");
      const body = new T.Mesh(new T.BoxGeometry(BUILDING.w, BUILDING.h, 5), wallM);
      body.position.set(0, BUILDING.h / 2, BUILDING.frontZ - 2.5);
      body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.BoxGeometry(BUILDING.w + 0.7, 0.45, 5.7), lam2(null, "#8a4a3a"));
      roof.position.set(0, BUILDING.h + 0.2, BUILDING.frontZ - 2.5); roof.castShadow = true; g.add(roof);
      for (let i = 0; i < 5; i++) {
        const tank = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.8, 10), steelM);
        tank.position.set(-4 + i * 2, BUILDING.h + 0.8, BUILDING.frontZ - 3.4); tank.castShadow = true; g.add(tank);
      }
      // station band: dark opening the train threads
      const band = new T.Mesh(new T.BoxGeometry(BUILDING.w + 0.15, 2.5, 0.3), lam2(null, "#1c222c"));
      band.position.set(0, TRAIN_Y + 0.35, BUILDING.frontZ + 0.02); g.add(band);
      const bandTrim = new T.Mesh(new T.BoxGeometry(BUILDING.w + 0.5, 0.28, 0.4), lam2(null, "#2a9a4a"));
      bandTrim.position.set(0, TRAIN_Y + 1.72, BUILDING.frontZ + 0.05); g.add(bandTrim);
      const bandTrim2 = bandTrim.clone(); bandTrim2.position.y = TRAIN_Y - 1.02; g.add(bandTrim2);
      // window grid above and below the band
      const winCols = ["#bfe6ff", "#ffd98a", "#9ad8f0", "#e8f4ff"];
      for (let floor = 0; floor < 13; floor++) {
        const wy = 1.15 + floor * 0.98;
        if (wy > TRAIN_Y - 1.5 && wy < TRAIN_Y + 2.1) continue;
        for (let col = 0; col < 7; col++) {
          const wx = -4.5 + col * 1.5;
          const lit = (floor * 7 + col + seed) % 5 === 0;
          const winM = lit ? new T.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false })
            : lam2(null, winCols[(floor + col) % winCols.length]);
          const win = new T.Mesh(new T.BoxGeometry(0.92, 0.66, 0.08), winM);
          win.position.set(wx, wy, BUILDING.frontZ + 0.06); g.add(win);
          const frame = new T.Mesh(new T.BoxGeometry(1.04, 0.08, 0.1), woodM);
          frame.position.set(wx, wy - 0.4, BUILDING.frontZ + 0.07); g.add(frame);
          if ((floor + col) % 4 === 0) {
            const ac = new T.Mesh(new T.BoxGeometry(0.55, 0.4, 0.32), lam2(null, "#d8dde2"));
            ac.position.set(wx + 0.45, wy - 0.62, BUILDING.frontZ + 0.22); ac.castShadow = true; g.add(ac);
          }
          if ((floor * 3 + col) % 6 === 0 && wy > TRAIN_Y + 2.4) {
            const cloth = new T.Mesh(new T.BoxGeometry(0.7, 0.55, 0.05),
              lam2(null, ["#e2453c", "#ffd23e", "#3a7ca8", "#ff9ae8"][(floor + col) % 4]));
            cloth.position.set(wx - 0.2, wy - 0.75, BUILDING.frontZ + 0.3);
            g.add(cloth);
            this.sways.push({ g: cloth, ph: r() * 6.28, amp: 0.09 });
          }
        }
      }
      // shopfronts at street level
      for (let i = 0; i < 4; i++) {
        const shop = new T.Mesh(new T.BoxGeometry(2.3, 1.5, 0.14),
          lam2(null, ["#e2453c", "#2a7ca8", "#ffd23e", "#2a9a4a"][i]));
        shop.position.set(-4.1 + i * 2.75, 0.85, BUILDING.frontZ + 0.1); g.add(shop);
        const awning = new T.Mesh(new T.BoxGeometry(2.5, 0.12, 0.9), lam2(null, "#f4efe2"));
        awning.position.set(-4.1 + i * 2.75, 1.72, BUILDING.frontZ + 0.5);
        awning.rotation.x = 0.35; awning.castShadow = true; g.add(awning);
      }
      // monorail beam on independent pillars, threading
      // the station band; 20 cm gap to the building.
      const beamM = lam2(rep(rockTex(), 8, 1), "#c8ccd2");
      const beamTrack = new T.Mesh(new T.BoxGeometry(64, 0.55, 0.85), beamM);
      beamTrack.position.set(0, TRAIN_Y - 0.85, TRAIN_Z); beamTrack.castShadow = true; g.add(beamTrack);
      const beamTrack2 = new T.Mesh(new T.BoxGeometry(64, 0.4, 0.7), beamM);
      beamTrack2.position.set(0, TRAIN_Y - 0.85, TRAIN_Z - 1.9); g.add(beamTrack2);
      for (let px = -28; px <= 28; px += 7) {
        if (Math.abs(px) < 6) continue;
        const pillar = new T.Mesh(new T.CylinderGeometry(0.42, 0.55, TRAIN_Y - 1.1, 10), beamM);
        pillar.position.set(px, (TRAIN_Y - 1.1) / 2, TRAIN_Z - 0.95);
        pillar.castShadow = true; g.add(pillar);
      }
      // neighbouring skyline blocks
      for (const [bx, bh, bc] of [[-11.5, 9, "#b8c8d8"], [11.8, 11, "#d8c8b0"], [-17, 13, "#a8b8c8"], [17.5, 8, "#c8d0c0"]] as [number, number, string][]) {
        const blk = new T.Mesh(new T.BoxGeometry(6.5, bh, 5), lam2(rep(rockTex(), 3, 5), bc));
        blk.position.set(bx, bh / 2, BUILDING.frontZ - 3.2);
        blk.castShadow = true; blk.receiveShadow = true; g.add(blk);
        for (let fy = 1.2; fy < bh - 0.6; fy += 1.05) for (let fx = -2.2; fx <= 2.2; fx += 1.45) {
          const w2 = new T.Mesh(new T.BoxGeometry(0.85, 0.6, 0.08), lam2(null, (fy * 10 + fx) % 3 < 1 ? "#ffd98a" : "#bfe6ff"));
          w2.position.set(bx + fx, fy, BUILDING.frontZ - 0.65); g.add(w2);
        }
      }
      return g;
    };

    // ---- animated monorail train (green-white) ----
    {
      const g = new T.Group();
      const bodyM = lam2(null, "#f4f8f2");
      const greenM = lam2(null, "#2a9a4a");
      for (let car = 0; car < 4; car++) {
        const cx2 = -5.4 + car * 3.6;
        const carBody = new T.Mesh(new T.BoxGeometry(3.35, 1.85, 1.7), bodyM);
        carBody.position.set(cx2, 0.35, 0); carBody.castShadow = true; g.add(carBody);
        const stripe = new T.Mesh(new T.BoxGeometry(3.37, 0.5, 1.72), greenM);
        stripe.position.set(cx2, -0.15, 0); g.add(stripe);
        const roofCar = new T.Mesh(new T.BoxGeometry(3.2, 0.28, 1.5), lam2(null, "#c8ccd2"));
        roofCar.position.set(cx2, 1.4, 0); g.add(roofCar);
        for (let wI = 0; wI < 4; wI++) {
          const win = new T.Mesh(new T.BoxGeometry(0.58, 0.62, 0.06), lam2(null, "#2a4a6a"));
          win.position.set(cx2 - 1.2 + wI * 0.8, 0.72, 0.87); g.add(win);
        }
        for (const wx of [-1.1, 1.1]) {
          const wheel = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.3, 12), darkM);
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(cx2 + wx, -0.85, 0);
          g.add(wheel);
          this.trainWheels.push(wheel);
        }
      }
      const nose = new T.Mesh(new T.BoxGeometry(0.7, 1.6, 1.6), greenM);
      nose.position.set(7.55, 0.3, 0); nose.castShadow = true; g.add(nose);
      const shield = new T.Mesh(new T.BoxGeometry(0.1, 0.8, 1.3), lam2(null, "#173a52"));
      shield.position.set(7.92, 0.65, 0); g.add(shield);
      const headM = new T.MeshBasicMaterial({ color: "#fff2b0", toneMapped: false });
      for (const hz of [-0.5, 0.5]) {
        const head = new T.Mesh(new T.SphereGeometry(0.13, 9, 8), headM);
        head.position.set(7.95, 0.05, hz); g.add(head);
      }
      g.position.set(0, TRAIN_Y, TRAIN_Z);
      this.group.add(g);
      this.train = g;
    }

    // ---- sets ----
    const baseSet = (cx: number) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(52, 0.5, 120), dryM);
      slab.position.set(0, -0.25, -12); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(90, 0.5, 80), dryM);
      apron.position.set(0, -0.28, 32); apron.receiveShadow = true; g.add(apron);
      // pale plaza apron in front of the tower
      const spill = new T.Mesh(new T.CircleGeometry(13.5, 30), lam2(rep(gravelTex(), 5, 5), "#d8d0c0"));
      spill.rotation.x = -Math.PI / 2;
      spill.position.set(0, 0.03, -6);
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
      const hillM = lam2(rep(scrubTex(), 4, 2), "#7a9a6a");
      const mesa = (x: number, z: number, rad: number, h: number, mat: THREE.Material) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), mat);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      mesa(-38, -88, 15, 8, hillM); mesa(40, -95, 17, 9, hillM); mesa(-6, -118, 20, 10, hillM);
      mesa(24 + variant * 6, -78, 11, 12, lam2(rep(gravelTex(), 3, 2), "#6a8a7a"));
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
    // Street planters + bollards along the pavement.
    const planters = (g: THREE.Object3D, x: number, z: number) => {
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
    // Interior room shell: textured back + side
    // walls, beamed ceiling, warm floor. Front open
    // toward the camera, which stays INSIDE (z <= 3).
    const roomShell = (g: THREE.Object3D, wallH: number, floorCol: string) => {
      const wallM = lam2(rep(gravelTex(), 5, 2), "#f4ead8");
      const back = new T.Mesh(new T.BoxGeometry(17, wallH, 0.7), wallM);
      back.position.set(0, wallH / 2, -7.6); back.receiveShadow = true; g.add(back);
      for (const sx of [-1, 1]) {
        const side = new T.Mesh(new T.BoxGeometry(0.7, wallH, 13), wallM);
        side.position.set(sx * 8.2, wallH / 2, -1.6); side.receiveShadow = true; g.add(side);
      }
      const ceil = new T.Mesh(new T.BoxGeometry(17, 0.6, 13.5), lam2(rep(rockTex(), 5, 3), "#e8dcc4"));
      ceil.position.set(0, wallH + 0.25, -1.6); g.add(ceil);
      for (let i = 0; i < 5; i++) {
        const beamM = new T.Mesh(new T.BoxGeometry(16.4, 0.24, 0.3), woodM);
        beamM.position.set(0, wallH - 0.12, -6.4 + i * 2.6); g.add(beamM);
      }
      const floor = new T.Mesh(new T.BoxGeometry(17, 0.3, 14), lam2(rep(woodTex(), 5, 4), floorCol));
      floor.position.set(0, -0.14, -1.4); floor.receiveShadow = true; g.add(floor);
      // rock arch niches + warm wall lamps on the back wall
      for (const nx of [-5.6, 5.6]) {
        const niche = new T.Mesh(new T.CircleGeometry(1.05, 20, 0, Math.PI), lam2(null, "#c8b898"));
        niche.position.set(nx, 2.5, -7.22); g.add(niche);
        const nicheBox = new T.Mesh(new T.BoxGeometry(2.1, 2.5, 0.1), lam2(null, "#c8b898"));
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

    // SET A — apartment tower exterior (shots 1/2/3/4/10)
    {
      const g = baseSet(0);
      tower(g, 3);
      dressFoot(g, 0, 0);
      planters(g, -7.2, -0.8);
      planters(g, 7.4, -1.6);
      pickup(g, 9.2, 2.2, -0.5);
      const road = new T.Mesh(new T.BoxGeometry(46, 0.07, 4.6), lam2(rep(gravelTex(), 10, 2), "#4a5058"));
      road.position.set(0, 0.04, 1.8); road.receiveShadow = true; g.add(road);
      for (let i = 0; i < 12; i++) {
        const dash = new T.Mesh(new T.BoxGeometry(1.6, 0.09, 0.24), lam2(null, "#ffffff"));
        dash.position.set(-20 + i * 3.6, 0.09, 1.8); g.add(dash);
      }
      const pavement = new T.Mesh(new T.BoxGeometry(46, 0.14, 3.4), lam2(rep(rockTex(), 10, 2), "#c8c0b0"));
      pavement.position.set(0, 0.06, -2.2); pavement.receiveShadow = true; g.add(pavement);
    }
    // SET B — station platform interior (shots 6/7/8)
    {
      const g = new T.Group(); g.position.set(40, 0, 0); this.group.add(g);
      roomShell(g, 5.6, "#b8bcc2");
      // platform edge + yellow safety line
      box(g, 0, 0.32, -4.9, 15, 0.64, 2.6, lam2(rep(rockTex(), 6, 1), "#9aa0a8"));
      box(g, 0, 0.67, -3.85, 15, 0.06, 0.4, lam2(null, "#ffd23e"));
      // stationary train side behind the platform
      const trainSide = new T.Group(); trainSide.position.set(0, 1.55, -6.6); g.add(trainSide);
      for (let car = 0; car < 4; car++) {
        const cx2 = -5.4 + car * 3.6;
        box(trainSide, cx2, 0.35, 0, 3.35, 1.85, 1.5, lam2(null, "#f4f8f2"));
        box(trainSide, cx2, -0.15, 0.02, 3.37, 0.5, 1.52, lam2(null, "#2a9a4a"));
        for (let wI = 0; wI < 4; wI++) box(trainSide, cx2 - 1.2 + wI * 0.8, 0.72, 0.78, 0.58, 0.62, 0.06, lam2(null, "#2a4a6a"));
        box(trainSide, cx2 + 1.45, 0.3, 0.78, 0.5, 1.5, 0.06, lam2(null, "#d8dde2"));
      }
      // independent track pillar + visible 20 cm gap
      const pillar = new T.Mesh(new T.CylinderGeometry(0.4, 0.5, 5.6, 12), lam2(rep(rockTex(), 2, 4), "#c8ccd2"));
      pillar.position.set(-3.4, 2.8, -5.9); pillar.castShadow = true; g.add(pillar);
      const pillar2 = pillar.clone(); pillar2.position.x = 3.4; g.add(pillar2);
      // hanging station sign + benches + vending machine
      box(g, 0, 4.35, -4.4, 4.6, 0.85, 0.16, lam2(null, "#2a9a4a"));
      box(g, 0, 4.35, -4.3, 4.2, 0.55, 0.06, lam2(null, "#ffffff"));
      for (const bx of [-4.6, 4.6]) {
        box(g, bx, 0.55, -2.9, 2.6, 0.16, 0.7, woodM);
        box(g, bx, 0.95, -3.22, 2.6, 0.7, 0.14, woodM);
      }
      box(g, 6.7, 1.05, -4.6, 1.0, 2.1, 0.8, lam2(null, "#e2453c"));
      box(g, 6.7, 1.35, -4.18, 0.7, 1.0, 0.06, lam2(null, "#bfe6ff"));
      // rubber tyre display: the quiet secret
      const tyre = new T.Mesh(new T.TorusGeometry(0.55, 0.22, 10, 22), darkM);
      tyre.position.set(-6.5, 0.85, -3.6); tyre.castShadow = true; g.add(tyre);
      const hub = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.24, 14), steelM);
      hub.rotation.x = Math.PI / 2; hub.position.copy(tyre.position); g.add(hub);
      this.sways.push({ g: tyre, ph: 0.7, amp: 0.05 });
    }
    // SET C — resident apartment interior (shot 5)
    {
      const g = new T.Group(); g.position.set(-40, 0, 0); this.group.add(g);
      roomShell(g, 5.4, "#d8b088");
      const sofaM = lam2(null, "#2a7ca8");
      box(g, -2.6, 0.45, -5.6, 3.4, 0.9, 1.3, sofaM);
      box(g, -2.6, 1.05, -6.15, 3.4, 1.1, 0.35, sofaM);
      for (const cx2 of [-3.6, -2.6, -1.6]) box(g, cx2, 0.98, -5.75, 0.85, 0.35, 0.7, lam2(null, "#ffd23e"));
      box(g, 4.6, 0.55, -6.2, 4.2, 1.1, 1.1, lam2(null, "#e8e2d4"));
      box(g, 4.6, 1.16, -6.2, 4.4, 0.12, 1.25, woodM);
      box(g, 4.6, 3.1, -6.9, 4.2, 1.0, 0.5, woodM);
      // big window: the train glides past outside
      box(g, 0.4, 3.1, -7.18, 3.4, 2.0, 0.1, lam2(null, "#8ad8f8"));
      box(g, 0.4, 3.1, -7.1, 3.5, 0.14, 0.08, woodM);
      box(g, 0.4, 2.12, -7.1, 3.5, 0.14, 0.08, woodM);
      const rug = new T.Mesh(new T.CircleGeometry(2.3, 24), lam2(null, "#2a9a7a"));
      rug.rotation.x = -Math.PI / 2; rug.position.set(0.6, 0.03, -2.2); rug.receiveShadow = true; g.add(rug);
      box(g, 0, 0.45, -3.4, 1.7, 0.9, 1.1, woodM);
      box(g, 6.6, 1.3, -4.4, 0.5, 2.6, 2.2, woodM);
      for (let i = 0; i < 8; i++) box(g, 6.32, 0.55 + Math.floor(i / 4) * 0.85, -5.1 + (i % 4) * 0.45, 0.14, 0.62, 0.34,
        lam2(null, ["#e2453c", "#2a7ca8", "#ffd23e", "#2a9a4a"][i % 4]));
      const plantPot = new T.Mesh(new T.CylinderGeometry(0.34, 0.26, 0.55, 10), lam2(null, "#c0392b"));
      plantPot.position.set(-5.6, 0.28, -3.2); plantPot.castShadow = true; g.add(plantPot);
      bush(g, -5.6, -3.2, 0.85);
    }
    // SET D — viewing platform across the road (shot 9)
    {
      const g = baseSet(80);
      tower(g, 7);
      dressFoot(g, 80, 3);
      const deck = new T.Mesh(new T.BoxGeometry(13, 0.35, 4.6), lam2(rep(woodTex(), 5, 2), "#c8a878"));
      deck.position.set(0, 0.18, 0.4); deck.receiveShadow = true; deck.castShadow = true; g.add(deck);
      for (let i = 0; i < 9; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.05, 6), steelM);
        post.position.set(-5.6 + i * 1.4, 0.85, -1.75); g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 11.6, 6), steelM);
      rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.38, -1.75); g.add(rail);
      const road = new T.Mesh(new T.BoxGeometry(46, 0.07, 4.2), lam2(rep(gravelTex(), 10, 2), "#4a5058"));
      road.position.set(0, 0.04, -3.6); road.receiveShadow = true; g.add(road);
      planters(g, -7.4, 1.4);
      planters(g, 7.6, 0.8);
      pickup(g, 9.4, 2.6, 0.5);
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
    // monorail loops through the tower in exterior
    // shots; frame 0 already has it entering the band.
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    void u;
    const trainOn = id === 1 || id === 2 || id === 3 || id === 4 || id === 9 || id === 10;
    this.train.visible = trainOn;
    if (trainOn) {
      const span = 44;
      const tx = cx - span / 2 + ((tt * 7.5 + 13) % span);
      this.train.position.set(tx, TRAIN_Y + Math.sin(tt * 9) * 0.02, TRAIN_Z);
      for (const w of this.trainWheels) w.rotation.z = -tt * 9;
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
