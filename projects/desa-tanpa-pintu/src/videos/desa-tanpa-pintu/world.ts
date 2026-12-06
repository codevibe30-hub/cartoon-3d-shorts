// Desa Tanpa Pintu (Shani Shingnapur, India), as
// one three.js scene for the DESA TANPA PINTU short —
// the SAMPLE style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Indian village
// under a blue graded sky. THE ANOMALY is the
// DOORLESS ROW — houses with open doorways and
// NO doors, interiors visible, curtains fluttering,
// plus the open-air black stone of Lord Shani and
// the lockless UCO bank branch.
// Five sets along X: A the village street of
// doorless houses + shops (0), B the temple
// square with the open-air black stone idol (+30),
// C the bank street with the UCO lockless branch
// (-30), D the single-house doorway close-up
// (+60), E the village overview — houses, temple,
// fields, hills (+90).
// Every camera looks roughly -Z. Ground y = 0
// runs FAR past every camera, and every wide
// foreground is dressed (stalls, crates, trees,
// rocks, fences).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, STREET_A, TEMPLE_B, BANK_C, DOOR_D, VIEW_E } from "./story";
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
// earth yard: warm tan with grass flecks
// + pebble speckles — never flat
const yardTex = () => ctex("yardHD", 512, 512, (g, r) => {
  g.fillStyle = "#c9a06b"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 50 | 0},${130 + r() * 40 | 0},${80 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${120 + r() * 40 | 0},${150 + r() * 50 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(${90 + r() * 40 | 0},${110 + r() * 40 | 0},${60 + r() * 30 | 0},${0.3 + r() * 0.4})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${170 + r() * 40 | 0},${120 + r() * 40 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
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
// roof tiles: warm red-brown rows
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
// black stone: near-black with grey speckle + faint glint
const blackStoneTex = () => ctex("blackStoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#1c1a18"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 40 | 0},${66 + r() * 36 | 0},${60 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${30 + r() * 20 | 0},${28 + r() * 18 | 0},${26 + r() * 16 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(220,210,190,${0.12 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
  }
});
// woven mat / banner cloth: bright stripes
const clothTex = (base: string, stripe: string) => ctex(`cloth_${base}`, 128, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.fillStyle = stripe;
  for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 10, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`;
    g.fillRect(r() * 128, r() * 128, 2, 2);
  }
});
// a drifting petal/fluff sprite (white)
const seedTex = () => ctex("seedSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath(); g.ellipse(32, 32, 14, 24, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(230,240,255,0.9)";
  g.beginPath(); g.ellipse(32, 40, 8, 12, 0.4, 0, Math.PI * 2); g.fill();
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Petal = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };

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
  private petals: Petal[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private glowMats: T.MeshBasicMaterial[] = [];

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const yardM = lam2(rep(yardTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const tileM = lam2(rep(tileTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const plasterM = lam2(rep(plasterTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const blackStoneM = lam2(rep(blackStoneTex(), 1, 1), "#ffffff", { rough: 0.6 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6a4c30", { rough: 1 });
    const whiteWallM = lam2(null, "#f2ede2", { rough: 0.9 });
    const glowGold = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffab5e", toneMapped: false });
    this.glowMats = [glowGold, glowWarm];
    const lanternGlassM = new T.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.35 });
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
    // DOORLESS HOUSE — the anomaly itself: a
    // plaster Indian house with a parapet roof,
    // a tiled eave, a BARRED window — and an OPEN
    // DOORWAY with NO door slab: only a frame, a
    // dark warm interior visible inside, and a
    // curtain that flutters in the breeze. The
    // doorway is the whole point — it must read
    // EMPTY at a glance.
    const doorlessHouse = (parent: THREE.Object3D, x: number, z: number, s = 1, wallCol = "#e8dcc4", curtainCol = "#e0483e") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(3.2, 2.0, 2.6), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      base.position.y = 1.0; base.castShadow = true; base.receiveShadow = true; g.add(base);
      // parapet + tiled eave (flat roof, Indian style)
      const parapet = new T.Mesh(new T.BoxGeometry(3.4, 0.28, 2.8), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      parapet.position.y = 2.14; parapet.castShadow = true; g.add(parapet);
      const eave = new T.Mesh(new T.BoxGeometry(3.5, 0.12, 0.5), tileM);
      eave.position.set(0, 1.98, 1.35); eave.castShadow = true; g.add(eave);
      // the OPEN DOORWAY: dark interior box set
      // back into the wall, warm glow inside, NO
      // door slab anywhere — frame only
      const interior = new T.Mesh(new T.BoxGeometry(0.95, 1.55, 0.5), lam2(null, "#4a3220", { rough: 1 }));
      interior.position.set(0, 0.78, 1.05); g.add(interior);
      const glowIn = new T.Mesh(new T.BoxGeometry(0.9, 1.5, 0.06), glowWarm);
      glowIn.position.set(0, 0.78, 1.28); g.add(glowIn);
      const frameTop = new T.Mesh(new T.BoxGeometry(1.15, 0.1, 0.14), woodDarkM);
      frameTop.position.set(0, 1.6, 1.32); frameTop.castShadow = true; g.add(frameTop);
      for (const sx of [-0.53, 0.53]) {
        const jamb = new T.Mesh(new T.BoxGeometry(0.1, 1.62, 0.14), woodDarkM);
        jamb.position.set(sx, 0.81, 1.32); jamb.castShadow = true; g.add(jamb);
      }
      const step = new T.Mesh(new T.BoxGeometry(1.3, 0.12, 0.5), stoneM);
      step.position.set(0, 0.06, 1.5); step.receiveShadow = true; g.add(step);
      // the curtain: hangs from the frame top,
      // half-drawn to one side, swaying gently
      const curtainPivot = new T.Group();
      curtainPivot.position.set(-0.28, 1.56, 1.34);
      g.add(curtainPivot);
      const curtain = new T.Mesh(new T.BoxGeometry(0.42, 1.5, 0.03), lam2(rep(clothTex(curtainCol, "#f2ede2"), 1, 1), "#ffffff", { rough: 0.9 }));
      curtain.position.set(0, -0.75, 0); curtain.castShadow = true;
      curtainPivot.add(curtain);
      this.sways.push({ g: curtainPivot, ph: r() * 6.28, amp: 0.09 });
      // barred window with warm glass
      const win = new T.Mesh(new T.BoxGeometry(0.7, 0.7, 0.06), glowWarm);
      win.position.set(1.05, 1.2, 1.32); g.add(win);
      for (let i = 0; i < 3; i++) {
        const bar = new T.Mesh(new T.BoxGeometry(0.045, 0.72, 0.03), woodDarkM);
        bar.position.set(0.83 + i * 0.22, 1.2, 1.36); g.add(bar);
      }
      const win2 = new T.Mesh(new T.BoxGeometry(0.6, 0.6, 0.06), lam2(null, "#2a3440", { rough: 0.4 }));
      win2.position.set(-1.1, 1.2, 1.32); g.add(win2);
      // clay pots by the doorway
      for (const [px, ps] of [[-0.95, 0.22], [1.15, 0.18]] as [number, number][]) {
        const pot = new T.Mesh(new T.SphereGeometry(ps, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
        pot.scale.y = 1.15; pot.position.set(px, ps * 1.1, 1.45); pot.castShadow = true; g.add(pot);
      }
      return g;
    };
    // OPEN-FRONT SHOP: awning + counter + goods,
    // doorway open like the houses
    const shop = (parent: THREE.Object3D, x: number, z: number, base: string, stripe: string, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.0, 2.0, 2.2), lam2(rep(plasterTex(), 2, 1), "#f2e2c4", { rough: 0.95 }));
      body.position.y = 1.0; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const awning = new T.Mesh(new T.BoxGeometry(3.4, 0.09, 1.4), lam2(rep(clothTex(base, stripe), 2, 1), "#ffffff", { rough: 0.9 }));
      awning.position.set(0, 2.15, 1.3); awning.rotation.x = 0.22; awning.castShadow = true; g.add(awning);
      const opening = new T.Mesh(new T.BoxGeometry(1.7, 1.35, 0.06), lam2(null, "#4a3220", { rough: 1 }));
      opening.position.set(0, 0.85, 1.12); g.add(opening);
      const glowIn = new T.Mesh(new T.BoxGeometry(1.6, 1.25, 0.04), glowWarm);
      glowIn.position.set(0, 0.85, 1.14); g.add(glowIn);
      const counter = new T.Mesh(new T.BoxGeometry(2.2, 0.7, 0.7), woodM);
      counter.position.set(0, 0.35, 1.35); counter.castShadow = true; g.add(counter);
      const goodsCols = ["#ff8c2e", "#ffd23e", "#7ac74f", "#e0483e"];
      for (let i = 0; i < 5; i++) {
        const pile = new T.Mesh(new T.SphereGeometry(0.14, 8, 7), lam2(null, goodsCols[i % 4], { rough: 0.55 }));
        pile.position.set(-0.8 + i * 0.4, 0.78, 1.35); pile.castShadow = true; g.add(pile);
      }
      return g;
    };
    // THE TEMPLE: stepped stone platform, carved
    // pillars, a small dome — and the BLACK STONE
    // IDOL standing in the OPEN AIR (no roof over
    // it, exactly as the legend demands), ringed
    // with marigold garlands. The donation box
    // beside it is the ONE locked box in the village.
    const temple = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 3; i++) {
        const step = new T.Mesh(new T.BoxGeometry(7.6 - i * 1.2, 0.22, 6.4 - i * 1.0), stoneM);
        step.position.y = 0.11 + i * 0.22; step.castShadow = true; step.receiveShadow = true; g.add(step);
      }
      const floor = new T.Mesh(new T.BoxGeometry(5.2, 0.2, 4.4), stoneM);
      floor.position.y = 0.76; floor.receiveShadow = true; g.add(floor);
      for (const [px, pz] of [[-2.3, -1.7], [2.3, -1.7], [-2.3, 1.7], [2.3, 1.7]] as [number, number][]) {
        const pillar = new T.Mesh(new T.CylinderGeometry(0.22, 0.28, 2.6, 10), lam2(rep(stoneTex(), 1, 1), "#d8c8a8", { rough: 0.95 }));
        pillar.position.set(px, 2.06, pz); pillar.castShadow = true; g.add(pillar);
        const cap = new T.Mesh(new T.BoxGeometry(0.62, 0.18, 0.62), lam2(null, "#b5502a", { rough: 0.85 }));
        cap.position.set(px, 3.42, pz); cap.castShadow = true; g.add(cap);
      }
      const dome = new T.Mesh(new T.ConeGeometry(1.3, 1.6, 12), lam2(rep(tileTex(), 2, 1), "#c96a3a", { rough: 0.9 }));
      dome.position.set(0, 4.2, -1.7); dome.castShadow = true; g.add(dome);
      // THE BLACK STONE: a rough dark monolith,
      // slightly irregular, on its own low plinth
      const plinth = new T.Mesh(new T.CylinderGeometry(1.1, 1.3, 0.35, 12), stoneM);
      plinth.position.set(0, 1.03, 0); plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);
      const idolGeo = new T.DodecahedronGeometry(0.85, 1);
      const ipos = idolGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ipos.count; i++) {
        const vx = ipos.getX(i), vy = ipos.getY(i), vz = ipos.getZ(i);
        ipos.setXYZ(i, vx * (1 + 0.08 * Math.sin(vy * 5 + 1)), vy * 1.35, vz * (1 + 0.08 * Math.cos(vy * 4)));
      }
      idolGeo.computeVertexNormals();
      const idol = new T.Mesh(idolGeo, blackStoneM);
      idol.position.set(0, 2.05, 0); idol.castShadow = true; g.add(idol);
      // marigold garland ring around the plinth
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const m = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), lam2(null, i % 2 ? "#ff8c2e" : "#ffd23e", { rough: 0.6 }));
        m.position.set(Math.cos(a) * 1.35, 1.24, Math.sin(a) * 1.35); g.add(m);
      }
      // saffron flags on poles
      for (const fx of [-3.4, 3.4]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 3.4, 6), woodDarkM);
        pole.position.set(fx, 1.7, -2.6); pole.castShadow = true; g.add(pole);
        const flag = new T.Mesh(new T.BoxGeometry(0.7, 0.45, 0.03), lam2(rep(clothTex("#e07b2a", "#ffd23e"), 1, 1), "#ffffff", { rough: 0.9 }));
        flag.position.set(fx + 0.36, 3.1, -2.6); g.add(flag);
      }
      return g;
    };
    // THE DONATION BOX — the ONE locked box in
    // the village: a small iron box with a GOLD
    // PADLOCK on top, standing by the temple steps.
    const donationBox = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const box = new T.Mesh(new T.BoxGeometry(0.55, 0.6, 0.45), lam2(null, "#7a2a2a", { rough: 0.7 }));
      box.position.y = 0.3; box.castShadow = true; g.add(box);
      const slot = new T.Mesh(new T.BoxGeometry(0.3, 0.04, 0.1), lam2(null, "#1a1a1a", { rough: 0.5 }));
      slot.position.set(0, 0.62, 0); g.add(slot);
      const lock = new T.Mesh(new T.BoxGeometry(0.16, 0.18, 0.08), lam2(null, "#ffd23e", { rough: 0.35 }));
      lock.position.set(0, 0.62, 0.26); g.add(lock);
      const shackle = new T.Mesh(new T.TorusGeometry(0.07, 0.025, 6, 12, Math.PI), lam2(null, "#ffd23e", { rough: 0.35 }));
      shackle.position.set(0, 0.72, 0.26); g.add(shackle);
      return g;
    };
    // THE LOCKLESS BANK: a clean white building
    // with a BIG GLASS FRONT — no padlock, no
    // bars — a blue sign band, cash boxes visible
    // through the glass, steps up to the entrance.
    const bank = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      // OPEN-FRONT bank: floor + back wall + side
      // walls + roof, NO solid front — the glass
      // front is the only thing between the street
      // and the cash boxes inside, so the interior
      // reads through the glass instead of a white wall.
      const floorIn = new T.Mesh(new T.BoxGeometry(5.2, 0.1, 3.4), stoneM);
      floorIn.position.y = 0.05; floorIn.receiveShadow = true; g.add(floorIn);
      const backWall = new T.Mesh(new T.BoxGeometry(5.2, 2.6, 0.15), lam2(rep(plasterTex(), 2, 1), "#f7f5ef", { rough: 0.9 }));
      backWall.position.set(0, 1.3, -1.62); backWall.castShadow = true; backWall.receiveShadow = true; g.add(backWall);
      for (const sx of [-2.52, 2.52]) {
        const sideWall = new T.Mesh(new T.BoxGeometry(0.15, 2.6, 3.4), lam2(rep(plasterTex(), 2, 1), "#f7f5ef", { rough: 0.9 }));
        sideWall.position.set(sx, 1.3, 0); sideWall.castShadow = true; sideWall.receiveShadow = true; g.add(sideWall);
      }
      const roof = new T.Mesh(new T.BoxGeometry(5.2, 0.2, 3.4), lam2(rep(plasterTex(), 2, 1), "#f7f5ef", { rough: 0.9 }));
      roof.position.y = 2.7; roof.castShadow = true; g.add(roof);
      for (const fx of [-2.2, 2.2]) {
        const frontPanel = new T.Mesh(new T.BoxGeometry(0.8, 2.6, 0.12), lam2(rep(plasterTex(), 2, 1), "#f7f5ef", { rough: 0.9 }));
        frontPanel.position.set(fx, 1.3, 1.68); frontPanel.castShadow = true; g.add(frontPanel);
      }
      const parapet = new T.Mesh(new T.BoxGeometry(5.4, 0.3, 3.6), lam2(null, "#2a3a7a", { rough: 0.85 }));
      parapet.position.y = 2.75; parapet.castShadow = true; g.add(parapet);
      const band = new T.Mesh(new T.BoxGeometry(4.6, 0.42, 0.08), lam2(null, "#2a3a7a", { rough: 0.85 }));
      band.position.set(0, 2.2, 1.73); g.add(band);
      // warm glow panels on the back wall, so the
      // interior reads as a lit room, not a void
      for (const gx of [-1.4, 1.4]) {
        const glowPanel = new T.Mesh(new T.BoxGeometry(1.0, 1.2, 0.04), glowWarm);
        glowPanel.position.set(gx, 1.4, -1.5); g.add(glowPanel);
      }
      // the glass front: transparent, NO lock
      const glassMat = new T.MeshBasicMaterial({ color: "#9cc8e8", transparent: true, opacity: 0.38 });
      const glass = new T.Mesh(new T.BoxGeometry(3.6, 1.9, 0.06), glassMat);
      glass.position.set(0, 1.05, 1.72); g.add(glass);
      // mullion bars, thin — the glass is the door
      for (const mx of [-1.2, 0, 1.2]) {
        const bar = new T.Mesh(new T.BoxGeometry(0.06, 1.9, 0.04), lam2(null, "#2a3a7a", { rough: 0.8 }));
        bar.position.set(mx, 1.05, 1.76); g.add(bar);
      }
      // cash boxes visible THROUGH the glass:
      // one row ON the counter, one row behind it
      for (let i = 0; i < 3; i++) {
        const cb = new T.Mesh(new T.BoxGeometry(0.55, 0.4, 0.4), lam2(null, i % 2 ? "#3a3a42" : "#5a5a62", { rough: 0.7 }));
        cb.position.set(-0.9 + i * 0.9, 1.0, 1.2); cb.castShadow = true; g.add(cb);
      }
      for (let i = 0; i < 2; i++) {
        const cb = new T.Mesh(new T.BoxGeometry(0.55, 0.4, 0.4), lam2(null, i % 2 ? "#5a5a62" : "#3a3a42", { rough: 0.7 }));
        cb.position.set(-0.5 + i * 1.0, 0.3, 0.3); cb.castShadow = true; g.add(cb);
      }
      const counter = new T.Mesh(new T.BoxGeometry(3.2, 0.5, 0.5), woodM);
      counter.position.set(0, 0.55, 1.35); counter.castShadow = true; g.add(counter);
      for (const sx of [-1.5, 1.5]) {
        const step = new T.Mesh(new T.BoxGeometry(1.6, 0.14, 0.7), stoneM);
        step.position.set(sx, 0.07, 1.95); step.receiveShadow = true; g.add(step);
      }
      const win = new T.Mesh(new T.BoxGeometry(0.7, 0.7, 0.06), glowWarm);
      win.position.set(-2.2, 1.2, 1.76); g.add(win);
      const win2 = win.clone(); win2.position.set(2.2, 1.2, 1.76); g.add(win2);
      return g;
    };
    // LANTERN POST with a warm lamp
    const lantern = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
      pole.position.y = 1.15; pole.castShadow = true; g.add(pole);
      const lamp = new T.Mesh(new T.BoxGeometry(0.3, 0.36, 0.3), lanternGlassM);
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
    // drifting petals through a set
    const seedTexS = seedTex();
    const seed = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: seedTexS, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.petals.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---- the five sets ----
    const baseSet = (cx: number, groundM: THREE.Material, depth = 120, zc = -10) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, depth), groundM);
      slab.position.set(0, -0.25, zc); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), grassM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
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

    // SET A — the village street of doorless houses
    {
      const g = baseSet(SET_CXS[0], yardM);
      const path = new T.Mesh(new T.BoxGeometry(3.4, 0.09, 30), stoneM);
      path.position.set(0, 0.05, -3); path.receiveShadow = true; g.add(path);
      doorlessHouse(g, -4.4, -8.0, 1.05, "#e8dcc4", "#e0483e");
      doorlessHouse(g, 4.4, -8.5, 1.05, "#f7e8c9", "#2a7a5c");
      doorlessHouse(g, -4.6, -12.5, 1.0, "#dcebf7", "#e07b2a");
      doorlessHouse(g, 4.6, -13.0, 1.0, "#e8dcc4", "#a52a3a");
      doorlessHouse(g, 0, -17.0, 1.3, "#f7e8c9", "#a52a3a");
      doorlessHouse(g, -8.5, -18.0, 0.95, "#dcebf7", "#2a7a5c");
      doorlessHouse(g, 8.5, -18.5, 0.95, "#e8dcc4", "#e0483e");
      shop(g, -5.2, -2.5, "#e0483e", "#ffd23e", 0.3);
      shop(g, 5.2, -2.0, "#2a5a9a", "#f2ede2", -0.3);
      stall(g, -5.5, -9.5, "#e07b2a", "#f2ede2", 0.4);
      stall(g, 5.6, -10.0, "#2a7a5c", "#ffd23e", -0.4);
      crate(g, -3.4, -1.2); crate(g, 3.6, -0.6); crate(g, -4.4, -8.2);
      tree(g, -5.6, -3.5, 1.1); tree(g, 5.8, -2.8, 1.0); tree(g, -6.4, -17, 1.2); tree(g, 6.6, -17.5, 0.95);
      lantern(g, -2.2, -6.8); lantern(g, 2.4, -6.8);
      fence(g, -5.2, 2.5, 6, 0.15); fence(g, 4.6, 3.5, 5, -0.12);
      rock(g, -9.6, 5, 1.0); rock(g, 9.8, 6, 1.2);
      donationBox(g, 1.2, -4.6);
      hillRing(g, 3);
    }
    // SET B — the temple square
    {
      const g = baseSet(SET_CXS[3], yardM);
      const square = new T.Mesh(new T.CylinderGeometry(9.5, 9.5, 0.13, 26), stoneM);
      square.position.set(TEMPLE_B[0], 0.06, TEMPLE_B[1]); square.receiveShadow = true; g.add(square);
      temple(g, TEMPLE_B[0], TEMPLE_B[1], 1.0);
      donationBox(g, 4.6, -3.2);
      stall(g, -5.8, -4.5, "#e07b2a", "#ffd23e", 0.5);
      stall(g, 5.8, -5.0, "#a52a3a", "#f2ede2", -0.5);
      doorlessHouse(g, -5.2, -13.0, 1.0, "#f7e8c9", "#e0483e");
      doorlessHouse(g, 5.2, -13.5, 1.0, "#dcebf7", "#2a7a5c");
      tree(g, -7.6, -10.5, 1.15); tree(g, 7.8, -11, 1.05); tree(g, -10.5, -3, 0.95); tree(g, 10.6, -4, 1.0);
      lantern(g, -3.4, -0.5); lantern(g, 3.4, -0.5);
      crate(g, -5.6, -3.4); crate(g, 5.7, -3.2);
      rock(g, -9.8, 6.5, 1.1); rock(g, 9.6, 7, 0.9);
      hillRing(g, 7);
    }
    // SET C — the bank street
    {
      const g = baseSet(SET_CXS[5], yardM);
      const path = new T.Mesh(new T.BoxGeometry(3.4, 0.09, 26), stoneM);
      path.position.set(0, 0.05, -3); path.receiveShadow = true; g.add(path);
      bank(g, BANK_C[0], BANK_C[1], 1.0);
      doorlessHouse(g, -4.8, -9.0, 1.0, "#e8dcc4", "#e07b2a");
      doorlessHouse(g, 4.8, -9.5, 1.05, "#f7e8c9", "#a52a3a");
      shop(g, -5.2, -13.5, "#2a7a5c", "#ffd23e", 0.35);
      shop(g, 5.2, -14.0, "#e0483e", "#f2ede2", -0.35);
      tree(g, -6.2, -3.5, 1.1); tree(g, 6.4, -4.0, 1.0); tree(g, -10.5, -5, 0.95); tree(g, 10.6, -6, 1.05);
      lantern(g, -3.2, -1.2); lantern(g, 3.2, -1.2);
      crate(g, -4.6, -2.6); crate(g, 4.8, -3.0);
      fence(g, -6.8, 2.8, 5, 0.1); fence(g, 5.4, 3.4, 5, -0.08);
      rock(g, -9.6, 5, 1.0); rock(g, 9.8, 6, 1.2);
      hillRing(g, 11);
    }
    // SET D — the single-house doorway close-up
    {
      const g = baseSet(SET_CXS[4], yardM);
      doorlessHouse(g, DOOR_D[0], DOOR_D[1], 1.6, "#e8dcc4", "#e0483e");
      tree(g, -6.5, -8.5, 1.25); tree(g, 7.0, -9.0, 1.1);
      fence(g, -5.5, 1.5, 6, 0.15); fence(g, 4.8, 2.0, 5, -0.1);
      lantern(g, -3.0, -2.5); lantern(g, 3.0, -2.5);
      crate(g, -4.2, -3.0); crate(g, 4.4, -3.4);
      rock(g, -7.5, 3.5, 1.0); rock(g, 7.6, 4.0, 0.9);
      hillRing(g, 15);
    }
    // SET E — the village overview: house cluster,
    // temple mini, crop fields, hills ringing back
    {
      const g = baseSet(90, grassM, 44, 3);
      doorlessHouse(g, -4.5, -8.5, 0.9, "#e8dcc4", "#e0483e");
      doorlessHouse(g, 4.5, -8.5, 0.85, "#f7e8c9", "#2a7a5c");
      doorlessHouse(g, -4.0, -13.5, 0.8, "#dcebf7", "#e07b2a");
      doorlessHouse(g, 4.0, -13.5, 0.8, "#e8dcc4", "#a52a3a");
      temple(g, 0, -18, 0.62);
      // crop rows in front of the houses
      for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
        const mound = new T.Mesh(new T.SphereGeometry(0.55, 9, 7), lam2(rep(yardTex(), 1, 1), "#9a7a4c", { rough: 1 }));
        mound.scale.y = 0.5; mound.position.set(-8.5 + i * 1.6, 0.05, 2.5 + row * 1.6);
        mound.receiveShadow = true; g.add(mound);
        const sprout = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), leafM);
        sprout.scale.y = 0.6; sprout.position.set(-8.5 + i * 1.6, 0.32, 2.5 + row * 1.6); g.add(sprout);
      }
      tree(g, -11, -4, 1.15); tree(g, 11.5, -5, 1.05); tree(g, -5, 6.5, 0.95); tree(g, 6, 7, 1.0);
      rock(g, -9.6, 1.5, 1.0); rock(g, 9.8, 2, 1.2);
      fence(g, -7.5, -3.5, 6, 0.5); fence(g, 6.8, -4, 5, -0.4);
      const peak = (x: number, z: number, rad: number, h: number, m: THREE.Material) => {
        const mm = new T.Mesh(craggyCone(rad, h, r() * 10), m);
        mm.position.set(x, h / 2 - 0.5, z); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
      };
      const stoneMixM = lam2(rep(stoneTex(), 3, 3), "#a89880", { rough: 1 });
      peak(-26, -52, 20, 15, grassM); peak(4, -58, 24, 18, grassM); peak(-38, -58, 19, 13, stoneMixM);
      peak(-12, -44, 13, 9, grassM); peak(18, -42, 12, 8.5, grassM);
    }
    // drifting petals through every set
    for (const cx of SET_CXS) for (let i = 0; i < 5; i++) seed(this.group, 0, cx + rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.14, 0.3));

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
    // drifting petals: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.petals) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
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
