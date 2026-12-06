// Wine Fountain (Fontana del Vino, Caldari di
// Ortona, Italia), as one three.js scene for the
// WINE FOUNTAIN short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT Italian village under a
// blue graded sky. THE ANOMALY is the WINE —
// red wine pouring FREE from brass taps under a
// GIANT WINE BARREL into a stone basin, pilgrims
// lining up with glasses on the Cammino di San
// Tommaso, plus the stone church of Ortona and
// festival bunting overhead.
// Five sets along X: A the Italian street with
// the wine fountain + balconies (0), B the
// pilgrim path through the vineyard hills (+30),
// C the fountain close-up — tap + glass (-30),
// D the single glass close-up (+60), E the
// village overview — stone houses, church,
// vineyards (+90).
// Every camera looks roughly -Z. Ground y = 0
// runs FAR past every camera, and every wide
// foreground is dressed (stalls, crates, trees,
// rocks, fences).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, STREET_A, PLAZA_B, JUMP_C, MATTRESS_D, VIEW_E, ROW_X0, ROW_X1, ROW_Z } from "./story";
import { ctex, rep, rng } from "./paint";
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

// day sky: bright blue graded, lighter at the
// horizon, warm sun glow low — never flat
const skyTexDay = () => ctex("sky_day", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.4, "#5e93d9");
  gr.addColorStop(0.75, "#9cbfea");
  gr.addColorStop(1, "#cfe0f2");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(200, 420, 4, 200, 420, 90);
  sg.addColorStop(0, "rgba(255,236,180,0.9)"); sg.addColorStop(0.4, "rgba(255,220,150,0.35)"); sg.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
// cobbled street: warm stone blocks + speckle
const cobbleTex = () => ctex("cobbleHD", 512, 512, (g, r) => {
  g.fillStyle = "#a89880"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 50 | 0},${150 + r() * 40 | 0},${115 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${110 + r() * 40 | 0},${95 + r() * 35 | 0},${70 + r() * 25 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 2 + r() * 6);
  }
  g.strokeStyle = "rgba(70,60,45,0.45)"; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke();
  }
});
// meadow grass: layered greens
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40 | 0},${140 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${30 + r() * 30 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// paving stone: grey blocks with speckle + joints
const stoneTex = () => ctex("stoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 36 | 0},${135 + r() * 36 | 0},${105 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${90 + r() * 24 | 0},${80 + r() * 24 | 0},${60 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(60,52,40,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
});
// broadleaf foliage: layered greens, round blobs
const leafTex = () => ctex("leafHD", 256, 256, (g, r) => {
  g.fillStyle = "#256b2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 30 | 0},${110 + r() * 45 | 0},${35 + r() * 25 | 0},${0.3 + r() * 0.35})` : `rgba(${90 + r() * 55 | 0},${165 + r() * 50 | 0},${65 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dark wood planks
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a4030"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = `rgba(${20 + r() * 16 | 0},${14 + r() * 12 | 0},${8 + r() * 6 | 0},0.55)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${80 + r() * 36 | 0},${56 + r() * 26 | 0},${34 + r() * 16 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 256, y + 3 + r() * 26, 2 + r() * 10, 1 + r() * 2);
    }
  }
});
// roof tiles: warm red-brown rows (Spanish terracotta)
const tileTex = () => ctex("tileHD", 256, 256, (g, r) => {
  g.fillStyle = "#9a4a30"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    g.fillStyle = `rgba(${40 + r() * 20 | 0},${18 + r() * 12 | 0},${10 + r() * 8 | 0},0.5)`;
    g.fillRect(0, y, 256, 4);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${170 + r() * 50 | 0},${85 + r() * 35 | 0},${50 + r() * 25 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + 4 + r() * 18, 3 + r() * 9, 2 + r() * 4);
    }
  }
});
// warm plaster: cream base, stains + speckle
const plasterTex = () => ctex("plasterHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${175 + r() * 35 | 0},${130 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${160 + r() * 30 | 0},${130 + r() * 30 | 0},${90 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${150 + r() * 30 | 0},${120 + r() * 25 | 0},${80 + r() * 20 | 0},${0.08 + r() * 0.1})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 22, 4 + r() * 12, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// woven cloth: bright stripes
const clothTex = (base: string, stripe: string) => ctex(`cloth_${base}`, 128, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.fillStyle = stripe;
  for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 10, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`;
    g.fillRect(r() * 128, r() * 128, 2, 2);
  }
});
// a drifting leaf sprite (grape leaf)
const leafSpriteTex = () => ctex("leafSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(90,160,70,0.95)";
  g.beginPath(); g.ellipse(32, 32, 13, 22, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(140,190,90,0.9)";
  g.beginPath(); g.ellipse(32, 40, 7, 11, 0.4, 0, Math.PI * 2); g.fill();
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
type WineStream = { m: T.Mesh; baseY: number; ph: number; h: number };
type WineFill = { m: T.Mesh; baseH: number; baseY: number; shot: number };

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
  private streams: WineStream[] = [];
  private fills: WineFill[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private glowMats: T.MeshBasicMaterial[] = [];

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const cobbleM = lam2(rep(cobbleTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const tileM = lam2(rep(tileTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const plasterM = lam2(rep(plasterTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6a4c30", { rough: 1 });
    const whiteWallM = lam2(null, "#f2ede2", { rough: 0.9 });
    const glowGold = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffab5e", toneMapped: false });
    this.glowMats = [glowGold, glowWarm];
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    // the sun: a warm soft disc high up
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9e", transparent: true, depthWrite: false, opacity: 0.9, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(46, 46, 1);
      this.sunDisc.position.set(60, 95, -160);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    // lights — warm sun key, soft sky fill
    this.hemi = new T.HemisphereLight(0xdcecff, 0xb49a78, 0.55);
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
          const push = rad * (0.05 + 0.03 * Math.sin(3 * a + seed));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.02 * Math.sin(5 * a + seed * 2.0) - 0.006), Math.cos(a) * push);
        }
      }
      geo.computeVertexNormals();
      return geo;
    };
    // A mossy boulder
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0.2) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), stoneM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      const moss = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
      moss.scale.set(s, s * 0.4, s); moss.position.set(x, y + 0.35 * s, z);
      parent.add(moss);
      return m;
    };
    // BROADLEAF TREE: textured trunk + three
    // layered foliage blobs, slightly offset —
    // the crown sways in update()
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.24, 1.7, 8), trunkM);
      trunk.position.set(0, 0.85, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.6, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.75, 0, 1.25], [-0.8, 0.45, 0.2, 0.9], [0.85, 0.5, -0.15, 0.95], [0.1, 1.25, 0.1, 0.8]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 12, 10), leafM);
        b.position.set(bx, by, bz); b.scale.y = 0.82; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.04 });
      return g;
    };
    // MARKET STALL: four posts, a striped cloth
    // canopy, a counter with fruit piles
    const stall = (parent: THREE.Object3D, x: number, z: number, base: string, stripe: string, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (const [px, pz] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
        post.position.set(px, 1.15, pz); post.castShadow = true; g.add(post);
      }
      const canopy = new T.Mesh(new T.BoxGeometry(2.9, 0.1, 2.1), lam2(rep(clothTex(base, stripe), 2, 1), "#ffffff", { rough: 0.9 }));
      canopy.position.set(0, 2.42, 0); canopy.rotation.z = 0.06; canopy.castShadow = true; g.add(canopy);
      const counter = new T.Mesh(new T.BoxGeometry(2.4, 0.75, 1.3), woodM);
      counter.position.set(0, 0.38, 0); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
      const fruitCols = ["#ff8c2e", "#ffd23e", "#7ac74f", "#e0483e"];
      for (let i = 0; i < 4; i++) {
        const pile = new T.Group(); pile.position.set(-0.85 + i * 0.57, 0.78, 0); g.add(pile);
        const fm = lam2(null, fruitCols[i], { rough: 0.55 });
        for (let j = 0; j < 5; j++) {
          const fr = new T.Mesh(new T.SphereGeometry(0.11, 8, 7), fm);
          fr.position.set((j % 3 - 1) * 0.17, j > 2 ? 0.17 : 0.05, (j % 2 - 0.5) * 0.2);
          fr.castShadow = true; pile.add(fr);
        }
      }
      return g;
    };
    // CRATE with bottles / gourds
    const crate = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const box = new T.Mesh(new T.BoxGeometry(0.62, 0.4, 0.62), woodM);
      box.position.y = 0.2; box.castShadow = true; g.add(box);
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.SphereGeometry(0.13, 8, 7), lam2(null, i % 2 ? "#7ac74f" : "#ffd23e", { rough: 0.5 }));
        b.position.set(-0.16 + i * 0.16, 0.5, (i % 2) * 0.14 - 0.07); b.castShadow = true; g.add(b);
      }
      return g;
    };
    // SPANISH HOUSE — plaster walls in warm
    // ochre/cream/terracotta, a PITCHED red-tile
    // roof (never flat), shuttered windows, a
    // wooden door, a small iron balcony with
    // flower boxes, clay pots by the door.
    const italianHouse = (parent: THREE.Object3D, x: number, z: number, s = 1, wallCol = "#e8dcc4", shutterCol = "#2a5a7a") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.4, 2.4, 2.8), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      body.position.y = 1.2; body.castShadow = true; body.receiveShadow = true; g.add(body);
      // pitched roof: two slabs + gable triangles
      for (const sz of [-1, 1]) {
        const slab = new T.Mesh(new T.BoxGeometry(3.7, 0.12, 1.75), tileM);
        slab.position.set(0, 2.95, sz * 0.72); slab.rotation.x = sz * 0.5; slab.castShadow = true; g.add(slab);
      }
      const gable = new T.Mesh(new T.CylinderGeometry(0.01, 1.7, 0.97, 4), lam2(rep(plasterTex(), 1, 1), wallCol, { rough: 0.95 }));
      gable.position.set(0, 2.885, -1.38); gable.rotation.y = Math.PI / 4; gable.scale.set(1, 1, 0.12); g.add(gable);
      const gable2 = gable.clone(); gable2.position.z = 1.38; g.add(gable2);
      // wooden door with iron handle
      const door = new T.Mesh(new T.BoxGeometry(0.85, 1.6, 0.08), woodM);
      door.position.set(0, 0.8, 1.42); door.castShadow = true; g.add(door);
      const knob = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), lam2(null, "#2a2a2e", { rough: 0.4 }));
      knob.position.set(0.28, 0.85, 1.48); g.add(knob);
      const step = new T.Mesh(new T.BoxGeometry(1.2, 0.12, 0.5), stoneM);
      step.position.set(0, 0.06, 1.6); step.receiveShadow = true; g.add(step);
      // shuttered windows, warm glass, flower boxes
      for (const wx of [-1.1, 1.1]) {
        const win = new T.Mesh(new T.BoxGeometry(0.65, 0.75, 0.06), glowWarm);
        win.position.set(wx, 1.5, 1.42); g.add(win);
        for (const sx of [-0.4, 0.4]) {
          const shut = new T.Mesh(new T.BoxGeometry(0.22, 0.78, 0.04), lam2(null, shutterCol, { rough: 0.9 }));
          shut.position.set(wx + sx, 1.5, 1.44); g.add(shut);
        }
        const box = new T.Mesh(new T.BoxGeometry(0.75, 0.16, 0.2), woodM);
        box.position.set(wx, 1.05, 1.5); box.castShadow = true; g.add(box);
        for (let i = 0; i < 3; i++) {
          const fl = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), lam2(null, ["#e0483e", "#ffd23e", "#e07b9a"][i % 3], { rough: 0.6 }));
          fl.position.set(wx - 0.24 + i * 0.24, 1.18, 1.52); g.add(fl);
        }
      }
      // iron balcony on the upper floor
      const balcony = new T.Mesh(new T.BoxGeometry(1.5, 0.06, 0.45), lam2(null, "#2a2a2e", { rough: 0.7 }));
      balcony.position.set(0, 2.0, 1.55); balcony.castShadow = true; g.add(balcony);
      for (let i = 0; i < 6; i++) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.5, 5), lam2(null, "#2a2a2e", { rough: 0.7 }));
        rail.position.set(-0.65 + i * 0.26, 2.28, 1.75); g.add(rail);
      }
      const railTop = new T.Mesh(new T.BoxGeometry(1.5, 0.04, 0.04), lam2(null, "#2a2a2e", { rough: 0.7 }));
      railTop.position.set(0, 2.53, 1.75); g.add(railTop);
      // clay pots by the door
      for (const [px, ps] of [[-0.95, 0.22], [1.15, 0.18]] as [number, number][]) {
        const pot = new T.Mesh(new T.SphereGeometry(ps, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
        pot.scale.y = 1.15; pot.position.set(px, ps * 1.1, 1.55); pot.castShadow = true; g.add(pot);
      }
      return g;
    };
    // THE CHURCH — stone nave, a bell tower with
    // an arched belfry + gold bell, an arched
    // wooden door, a rose window, a stone cross.
    const church = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const nave = new T.Mesh(new T.BoxGeometry(5.0, 3.2, 6.0), lam2(rep(stoneTex(), 2, 2), "#d8c8a8", { rough: 0.95 }));
      nave.position.y = 1.6; nave.castShadow = true; nave.receiveShadow = true; g.add(nave);
      for (const sz of [-1, 1]) {
        const slab = new T.Mesh(new T.BoxGeometry(5.3, 0.14, 3.6), tileM);
        slab.position.set(0, 3.9, sz * 1.5); slab.rotation.x = sz * 0.42; slab.castShadow = true; g.add(slab);
      }
      // bell tower
      const tower = new T.Mesh(new T.BoxGeometry(1.8, 5.2, 1.8), lam2(rep(stoneTex(), 1, 2), "#c8b898", { rough: 0.95 }));
      tower.position.set(2.2, 2.6, 2.2); tower.castShadow = true; tower.receiveShadow = true; g.add(tower);
      const belfry = new T.Mesh(new T.BoxGeometry(2.0, 0.9, 2.0), lam2(rep(stoneTex(), 1, 1), "#b8a888", { rough: 0.95 }));
      belfry.position.set(2.2, 5.6, 2.2); belfry.castShadow = true; g.add(belfry);
      const bell = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), lam2(null, "#e8c45a", { rough: 0.35 }));
      bell.scale.y = 1.25; bell.position.set(2.2, 5.5, 2.2); g.add(bell);
      const cap = new T.Mesh(new T.ConeGeometry(1.35, 1.1, 4), tileM);
      cap.position.set(2.2, 6.6, 2.2); cap.rotation.y = Math.PI / 4; cap.castShadow = true; g.add(cap);
      // stone cross on the tower
      const crossV = new T.Mesh(new T.BoxGeometry(0.09, 0.7, 0.09), lam2(null, "#2a2a2e", { rough: 0.7 }));
      crossV.position.set(2.2, 7.45, 2.2); g.add(crossV);
      const crossH = new T.Mesh(new T.BoxGeometry(0.45, 0.09, 0.09), lam2(null, "#2a2a2e", { rough: 0.7 }));
      crossH.position.set(2.2, 7.55, 2.2); g.add(crossH);
      // arched wooden door (front face +z)
      const door = new T.Mesh(new T.BoxGeometry(1.1, 1.9, 0.1), woodM);
      door.position.set(0, 0.95, 3.02); door.castShadow = true; g.add(door);
      const arch = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.1, 12, 1, false, 0, Math.PI), woodM);
      arch.rotation.x = Math.PI / 2; arch.rotation.z = 0; arch.position.set(0, 1.9, 3.02); g.add(arch);
      const doorStep = new T.Mesh(new T.BoxGeometry(1.8, 0.14, 0.8), stoneM);
      doorStep.position.set(0, 0.07, 3.35); doorStep.receiveShadow = true; g.add(doorStep);
      // rose window above the door
      const rose = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.06, 12), glowWarm);
      rose.rotation.x = Math.PI / 2; rose.position.set(0, 2.6, 3.02); g.add(rose);
      const roseRim = new T.Mesh(new T.TorusGeometry(0.42, 0.06, 6, 16), stoneM);
      roseRim.position.set(0, 2.6, 3.03); g.add(roseRim);
      return g;
    };
    // THE WINE FOUNTAIN — the anomaly itself: a
    // GIANT WOODEN WINE BARREL (textured staves +
    // iron bands) rising behind a carved STONE
    // BASIN, two BRASS TAPS pouring RED WINE
    // (unlit, deep crimson) into the basin, a red
    // push-BUTTON on the barrel front. The streams
    // pulse in update() — alive, never a still prop.
    const wineMat = new T.MeshBasicMaterial({ color: "#8a1020", toneMapped: false });
    const wineMatDark = new T.MeshBasicMaterial({ color: "#5e0a16", toneMapped: false });
    const brassM = lam2(null, "#c8a24a", { rough: 0.35 });
    const wineFountain = (parent: THREE.Object3D, x: number, z: number, sc = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
      // stone basin: wide low ring + red wine pool inside
      const basin = new T.Mesh(new T.CylinderGeometry(1.5, 1.65, 0.5, 18), lam2(rep(stoneTex(), 2, 1), "#c8b898", { rough: 0.95 }));
      basin.position.y = 0.25; basin.castShadow = true; basin.receiveShadow = true; g.add(basin);
      const pool = new T.Mesh(new T.CylinderGeometry(1.32, 1.32, 0.06, 18), wineMatDark);
      pool.position.y = 0.48; g.add(pool);
      // stone plinth under the barrel
      const plinth = new T.Mesh(new T.BoxGeometry(2.6, 0.3, 1.6), lam2(rep(stoneTex(), 1, 1), "#b8a888", { rough: 0.95 }));
      plinth.position.set(0, 0.15, -0.9); plinth.receiveShadow = true; g.add(plinth);
      // the giant barrel: textured staves, lying
      // on its side with the round front facing
      // the camera, iron bands around it
      const barrel = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 1.9, 18), lam2(rep(woodTex(), 2, 2), "#7a5230", { rough: 0.9 }));
      barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 1.35, -0.9); barrel.castShadow = true; g.add(barrel);
      const bulge = new T.Mesh(new T.CylinderGeometry(0.92, 0.92, 0.5, 18), lam2(rep(woodTex(), 2, 1), "#6a4526", { rough: 0.9 }));
      bulge.rotation.x = Math.PI / 2; bulge.position.set(0, 1.35, -0.9); bulge.castShadow = true; g.add(bulge);
      for (const bz of [-1.7, -1.0, 1.0, 1.7]) {
        const band = new T.Mesh(new T.TorusGeometry(0.87, 0.045, 6, 20), lam2(null, "#2a2a2e", { rough: 0.6 }));
        band.position.set(0, 1.35, -0.9 + bz * 0.5); g.add(band);
      }
      // two brass taps on the barrel's front face
      for (const tx of [-0.35, 0.35]) {
        const tap = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.22, 8), brassM);
        tap.rotation.x = Math.PI / 2; tap.position.set(tx, 1.08, 0.08); tap.castShadow = true; g.add(tap);
        const knob = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), brassM);
        knob.position.set(tx, 1.2, 0.08); g.add(knob);
        // the wine stream: thin red column falling
        // from the tap into the basin
        const stream = new T.Mesh(new T.CylinderGeometry(0.045, 0.06, 0.58, 8), wineMat);
        stream.position.set(tx, 0.78, 0.12); g.add(stream);
        this.streams.push({ m: stream, baseY: 0.78, ph: r() * 6.28, h: 0.58 });
        const splash = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.03, 10), wineMat);
        splash.position.set(tx, 0.5, 0.12); g.add(splash);
      }
      // the red push-button on the barrel front
      const button = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 0.06), lam2(null, "#c22a2a", { rough: 0.5 }));
      button.position.set(0, 1.75, 0.06); button.castShadow = true; g.add(button);
      return g;
    };
    // WINE GLASS — a stemmed glass with red wine
    // inside. Glass uses a LOW opacity (Kopi
    // lesson: the composer shows opacity ~4-5x
    // stronger than nominal). When shot === 6 the
    // liquid level is animated in update() (the
    // shot-6 fill); other glasses stay full.
    const wineGlass = (parent: THREE.Object3D, x: number, y: number, z: number, sc = 1, shot = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); parent.add(g);
      const glassM = new T.MeshBasicMaterial({ color: "#dfeaf2", transparent: true, opacity: 0.06, depthWrite: false });
      const bowl = new T.Mesh(new T.CylinderGeometry(0.16, 0.11, 0.3, 12, 1, true), glassM);
      bowl.position.y = 0.32; g.add(bowl);
      const stem = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.16, 6), glassM);
      stem.position.y = 0.09; g.add(stem);
      const foot = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.02, 12), glassM);
      foot.position.y = 0.01; g.add(foot);
      const liquid = new T.Mesh(new T.CylinderGeometry(0.14, 0.10, 0.24, 12), wineMat);
      liquid.position.y = 0.30; liquid.castShadow = false; g.add(liquid);
      if (shot === 6) this.fills.push({ m: liquid, baseH: 0.24, baseY: 0.18, shot: 6 });
      return g;
    };
    // VINEYARD ROW — posts + wire + vine blobs
    // with purple grape clusters, in a row along X
    const vineyardRow = (parent: THREE.Object3D, x: number, z: number, n = 6, sc = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 1.6, 6), woodDarkM);
        post.position.set(i * 1.4, 0.8, 0); post.castShadow = true; g.add(post);
        const vine = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
        vine.scale.set(1.15, 0.75, 0.8); vine.position.set(i * 1.4, 1.25, 0); vine.castShadow = true; g.add(vine);
        const vine2 = new T.Mesh(new T.SphereGeometry(0.4, 9, 7), leafM);
        vine2.position.set(i * 1.4 + 0.45, 1.05, 0.15); g.add(vine2);
        const grapes = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#5a2a6a", { rough: 0.6 }));
        grapes.position.set(i * 1.4 - 0.2, 0.95, 0.35); g.add(grapes);
      }
      const wire = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, n * 1.4, 5), woodDarkM);
      wire.rotation.z = Math.PI / 2; wire.position.set((n - 1) * 0.7, 1.45, 0); g.add(wire);
      return g;
    };
    // FESTIVAL BUNTING: a sagging rope strung
    // across the street with alternating red /
    // yellow triangular flags — it sways gently.
    const bunting = (parent: THREE.Object3D, x: number, z: number, span = 11, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const rope = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, span, 5), woodDarkM);
      rope.rotation.z = Math.PI / 2; rope.position.y = 4.4; g.add(rope);
      const flagCols = ["#e0483e", "#ffd23e", "#e0483e", "#ffd23e", "#e0483e", "#ffd23e", "#e0483e", "#ffd23e"];
      for (let i = 0; i < 8; i++) {
        const fx = -span / 2 + 1 + i * (span - 2) / 7;
        const flag = new T.Mesh(new T.ConeGeometry(0.16, 0.34, 3), lam2(null, flagCols[i], { rough: 0.9 }));
        flag.position.set(fx, 4.22, 0); flag.rotation.x = Math.PI; flag.rotation.z = 0; flag.castShadow = true;
        g.add(flag);
        this.sways.push({ g: flag, ph: r() * 6.28, amp: 0.06 });
      }
      return g;
    };
    // OPEN CANTINA (shot 8): a stone wine cellar
    // with the door rolled up, small barrels
    // inside where the keeper stores the wine.
    const cantina = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.0, 2.4, 2.4), lam2(rep(stoneTex(), 2, 1), "#b8a888", { rough: 0.95 }));
      body.position.y = 1.2; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const opening = new T.Mesh(new T.BoxGeometry(2.0, 1.7, 0.06), lam2(null, "#4a3220", { rough: 1 }));
      opening.position.set(0, 0.85, 1.22); g.add(opening);
      const glowIn = new T.Mesh(new T.BoxGeometry(1.9, 1.6, 0.04), glowWarm);
      glowIn.position.set(0, 0.85, 1.24); g.add(glowIn);
      const shutter = new T.Mesh(new T.BoxGeometry(2.1, 0.35, 0.06), lam2(null, "#7a7a82", { rough: 0.8 }));
      shutter.position.set(0, 1.85, 1.26); g.add(shutter);
      for (const px of [-0.5, 0.5]) {
        const bar = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.55, 12), lam2(rep(woodTex(), 1, 1), "#7a5230", { rough: 0.9 }));
        bar.rotation.z = Math.PI / 2; bar.position.set(px, 0.3, 1.5); bar.castShadow = true; g.add(bar);
      }
      return g;
    };
    // LANTERN POST with a warm lamp
    const lantern = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
      pole.position.y = 1.15; pole.castShadow = true; g.add(pole);
      const lamp = new T.Mesh(new T.BoxGeometry(0.3, 0.36, 0.3), new T.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.35 }));
      lamp.position.y = 2.42; g.add(lamp);
      const cap = new T.Mesh(new T.ConeGeometry(0.3, 0.26, 4), woodDarkM);
      cap.position.y = 2.72; cap.rotation.y = Math.PI / 4; g.add(cap);
      return g;
    };
    // STICK FENCE run
    const fence = (parent: THREE.Object3D, x: number, z: number, n = 6, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.0 + (i % 3) * 0.12, 5), woodDarkM);
        post.position.set(i * 0.85, 0.5, 0); post.rotation.z = (i % 2 ? 0.04 : -0.04); post.castShadow = true; g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, n * 0.85, 5), woodDarkM);
      rail.rotation.z = Math.PI / 2; rail.position.set((n - 1) * 0.425, 0.72, 0); g.add(rail);
      return g;
    };
    // drifting grape leaves through a set
    const leafTexS = leafSpriteTex();
    const leafCols = ["#e0483e", "#e07b9a", "#ffd23e", "#e0483e", "#e07b9a"];
    const leaf = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number, col: string) => {
      const mat = new T.SpriteMaterial({ map: leafTexS, color: col, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.leaves.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---- the five sets ----
    const baseSet = (cx: number, groundM: THREE.Material, depth = 120, zc = -10) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, depth), groundM);
      slab.position.set(0, -0.25, zc); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), grassM);
      apron.position.set(0, -0.28, 30); apron.receiveShadow = true; g.add(apron);
      return g;
    };
    const forestM = lam2(rep(leafTex(), 5, 5), "#ffffff", { rough: 1 });
    const hillRing = (g: THREE.Object3D, seedBase: number) => {
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10 + seedBase), forestM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-34, -95, 13, 6.5); hill(36, -100, 14, 7);
      const mc = new T.Mesh(craggyCone(18, 8, r() * 10 + seedBase), grassM);
      mc.position.set(0, 8 / 2 - 0.4, -100); mc.castShadow = true; mc.receiveShadow = true; g.add(mc);
    };

    // SET A — the Italian street with the wine fountain
    {
      const g = baseSet(SET_CXS[0], cobbleM);
      const path = new T.Mesh(new T.BoxGeometry(3.4, 0.09, 30), stoneM);
      path.position.set(0, 0.05, -3); path.receiveShadow = true; g.add(path);
      italianHouse(g, -4.6, -8.0, 1.05, "#e8dcc4", "#2a5a7a");
      italianHouse(g, 4.6, -8.5, 1.05, "#f7e8c9", "#a52a3a");
      italianHouse(g, -4.8, -12.5, 1.0, "#e8b48a", "#2a7a5c");
      italianHouse(g, 4.8, -13.0, 1.0, "#e8dcc4", "#2a5a7a");
      italianHouse(g, 0, -17.5, 1.3, "#f7e8c9", "#a52a3a");
      italianHouse(g, -8.5, -18.0, 0.95, "#dcebf7", "#2a7a5c");
      italianHouse(g, 8.5, -18.5, 0.95, "#e8dcc4", "#2a5a7a");
      stall(g, -5.5, -9.5, "#e07b2a", "#f2ede2", 0.4);
      stall(g, 5.6, -10.0, "#2a7a5c", "#ffd23e", -0.4);
      crate(g, -3.4, -1.2); crate(g, 3.6, -0.6); crate(g, -4.4, -8.2);
      tree(g, -5.6, -3.5, 1.1); tree(g, 5.8, -2.8, 1.0); tree(g, -6.4, -17, 1.2); tree(g, 6.6, -17.5, 0.95);
      lantern(g, -2.2, -6.8); lantern(g, 2.4, -6.8);
      fence(g, -5.2, 2.5, 6, 0.15); fence(g, 4.6, 3.5, 5, -0.12);
      rock(g, -9.6, 5, 1.0); rock(g, 9.8, 6, 1.2);
      // THE WINE FOUNTAIN — the giant barrel +
      // stone basin at the street's heart, glasses
      // waiting on the ground beside it
      wineFountain(g, 0, ROW_Z, 1);
      wineGlass(g, -2.1, 0, -3.6, 1);
      wineGlass(g, 2.1, 0, -3.6, 1);
      // festival bunting strung across the street
      bunting(g, 0, -2, 11, 0);
      bunting(g, 0, -9, 11, 0);
      cantina(g, 6.8, -3.0, 0.9);
      hillRing(g, 3);
    }
    // SET B — the pilgrim path through the vineyards
    {
      const g = baseSet(SET_CXS[3], cobbleM);
      const square = new T.Mesh(new T.CylinderGeometry(9.5, 9.5, 0.13, 26), stoneM);
      square.position.set(PLAZA_B[0], 0.06, PLAZA_B[1]); square.receiveShadow = true; g.add(square);
      church(g, PLAZA_B[0], -16, 1.0);
      // VINEYARD ROWS along the pilgrim path
      vineyardRow(g, -6.5, -10.5, 6, 1);
      vineyardRow(g, 3.5, -12.0, 6, 1);
      vineyardRow(g, -7.0, -16.0, 5, 0.9);
      vineyardRow(g, 4.0, -17.5, 5, 0.9);
      stall(g, -5.8, -4.5, "#e07b2a", "#ffd23e", 0.5);
      stall(g, 5.8, -5.0, "#a52a3a", "#f2ede2", -0.5);
      italianHouse(g, -5.2, -13.0, 1.0, "#f7e8c9", "#e0483e");
      italianHouse(g, 5.2, -13.5, 1.0, "#dcebf7", "#2a7a5c");
      tree(g, -7.6, -10.5, 1.15); tree(g, 7.8, -11, 1.05); tree(g, -10.5, -3, 0.95); tree(g, 10.6, -4, 1.0);
      lantern(g, -3.4, -0.5); lantern(g, 3.4, -0.5);
      crate(g, -5.6, -3.4); crate(g, 5.7, -3.2);
      rock(g, -9.8, 6.5, 1.1); rock(g, 9.6, 7, 0.9);
      bunting(g, 0, -2, 12, 0);
      hillRing(g, 7);
    }
    // SET C — the fountain close-up
    {
      const g = baseSet(SET_CXS[5], cobbleM);
      const path = new T.Mesh(new T.BoxGeometry(3.4, 0.09, 26), stoneM);
      path.position.set(0, 0.05, -3); path.receiveShadow = true; g.add(path);
      // THE FOUNTAIN, CLOSE — the giant barrel
      // fills the frame, the big glass under the
      // right tap FILLS during shot 6
      wineFountain(g, 0, ROW_Z, 1.4);
      wineGlass(g, 0.35, 0.7, ROW_Z + 0.15, 2.0, 6);
      italianHouse(g, -4.8, -9.0, 1.0, "#e8dcc4", "#2a5a7a");
      italianHouse(g, 4.8, -9.5, 1.05, "#f7e8c9", "#a52a3a");
      stall(g, -5.2, -13.5, "#2a7a5c", "#ffd23e", 0.35);
      stall(g, 5.2, -14.0, "#e0483e", "#f2ede2", -0.35);
      tree(g, -6.2, -3.5, 1.1); tree(g, 6.4, -4.0, 1.0); tree(g, -10.5, -5, 0.95); tree(g, 10.6, -6, 1.05);
      lantern(g, -3.2, -1.2); lantern(g, 3.2, -1.2);
      crate(g, -4.6, -2.6); crate(g, 4.8, -3.0);
      fence(g, -6.8, 2.8, 5, 0.1); fence(g, 5.4, 3.4, 5, -0.08);
      rock(g, -9.6, 5, 1.0); rock(g, 9.8, 6, 1.2);
      bunting(g, 0, -2, 11, 0);
      hillRing(g, 11);
    }
    // SET D — the single glass close-up
    {
      const g = baseSet(SET_CXS[4], cobbleM);
      // the fountain + a glass waiting on the
      // basin rim, under the right tap
      wineFountain(g, 0, ROW_Z, 1.1);
      wineGlass(g, 0.35, 0.55, ROW_Z + 0.15, 1.6, 0);
      italianHouse(g, -4.6, -9.0, 1.05, "#e8dcc4", "#2a5a7a");
      italianHouse(g, 4.8, -9.5, 1.0, "#f7e8c9", "#a52a3a");
      tree(g, -6.5, -8.5, 1.25); tree(g, 7.0, -9.0, 1.1);
      fence(g, -5.5, 1.5, 6, 0.15); fence(g, 4.8, 2.0, 5, -0.1);
      lantern(g, -3.0, -2.5); lantern(g, 3.0, -2.5);
      crate(g, -4.2, -3.0); crate(g, 4.4, -3.4);
      rock(g, -7.5, 3.5, 1.0); rock(g, 7.6, 4.0, 0.9);
      bunting(g, 0, -2, 11, 0);
      hillRing(g, 15);
    }
    // SET E — the village overview: house cluster,
    // church mini, crop fields, hills ringing back
    {
      const g = baseSet(90, grassM, 44, 3);
      italianHouse(g, -4.5, -8.5, 0.9, "#e8dcc4", "#2a5a7a");
      italianHouse(g, 4.5, -8.5, 0.85, "#f7e8c9", "#a52a3a");
      italianHouse(g, -4.0, -13.5, 0.8, "#e8b48a", "#2a7a5c");
      italianHouse(g, 4.0, -13.5, 0.8, "#e8dcc4", "#2a5a7a");
      church(g, 0, -18, 0.62);
      // vineyard rows in front of the houses
      vineyardRow(g, -8.5, 2.5, 6, 1);
      vineyardRow(g, -8.5, 5.5, 6, 1);
      vineyardRow(g, 2.0, 3.5, 5, 0.9);
      tree(g, -11, -4, 1.15); tree(g, 11.5, -5, 1.05); tree(g, -5, 6.5, 0.95); tree(g, 6, 7, 1.0);
      rock(g, -9.6, 1.5, 1.0); rock(g, 9.8, 2, 1.2);
      fence(g, -7.5, -3.5, 6, 0.5); fence(g, 6.8, -4, 5, -0.4);
      const peak = (x: number, z: number, rad: number, h: number, m: THREE.Material) => {
        const mm = new T.Mesh(craggyCone(rad, h, r() * 10), m);
        mm.position.set(x, h / 2 - 0.5, z); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
      };
      const stoneMixM = lam2(rep(stoneTex(), 3, 3), "#a89880", { rough: 1 });
      peak(-44, -68, 20, 12, grassM); peak(16, -72, 24, 14, grassM); peak(-52, -70, 19, 11, stoneMixM);
      peak(-20, -60, 13, 8, grassM); peak(30, -58, 12, 8, grassM);
    }
    // drifting grape leaves through every set
    for (const cx of SET_CXS) for (let i = 0; i < 5; i++) leaf(this.group, 0, cx + rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.14, 0.3), leafCols[i % leafCols.length]);

    // ---- clouds: high layered day sky + low haze ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: op });
    for (let i = 0; i < 14; i++) {
      const sp = new T.Sprite(puffM(0.5));
      const bx = rr2(-60, 150), by = rr2(14, 26), bz = rr2(-70, -15), w = rr2(20, 42);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.45, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.5, 1.1), w });
    }
    for (let i = 0; i < 8; i++) {
      const sp = new T.Sprite(puffM(0.55));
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
    discMat.color.set("#ffdf9e");
    discMat.opacity = 0.85;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(60, 95, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 4 * flick;
    this.bounce.color.set("#ffc46a");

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
    // drifting grape leaves: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.leaves) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // the wine streams shimmer + pulse as they pour;
    // the close-up glass FILLS during shot 6
    for (const st of this.streams) {
      const pulse = 1 + 0.05 * Math.sin(tt * 9 + st.ph);
      st.m.scale.set(pulse, 1 + 0.03 * Math.sin(tt * 7 + st.ph), pulse);
    }
    for (const wf of this.fills) {
      const fillU = wf.shot === 6 ? clamp01((tt * FPS - SHOTS[5].a) / Math.max(1, SHOTS[5].b - SHOTS[5].a)) : 1;
      const h = wf.baseH * (0.25 + 0.75 * fillU);
      wf.m.scale.y = h / wf.baseH;
      wf.m.position.y = wf.baseY + h / 2;
    }
    // the warm glow breathes gently
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.08 + 0.05 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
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
      // CHARACTER SCALE FIX (Bayi Bali v3, 5 Des):
      // Place.scale NEVER scaled the mesh — it only
      // picked a canvas tier. The mesh itself must
      // carry the scale (feet stay at p.y: the BODY
      // geometry origin is at the figure's feet).
      // This is what makes the KID (scale 0.62)
      // render child-high instead of adult-high.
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
