// Bahasa Daerah (Indonesia's 700+ languages), as
// one three.js scene for the BAHASA DAERAH short —
// the SAMPLE style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT festival Indonesia
// under a blue graded sky. THE ANOMALY is the
// BUBBLE CHAOS — citizens of eight regions talking
// past each other in languages nobody else parses.
// Five sets along X: A the festival plaza with
// market stalls + the archipelago stone map (0),
// B the village street of mixed regional houses
// with the long unity table (+30), C the Papua
// highland valley of honai huts under jagged
// mountains (-30), D the dialogue square under
// the big banyan (+60), E the archipelago lookout
// — islands and mini villages over the sea (+90).
// Every camera looks roughly -Z. Ground y = 0
// runs FAR past every camera, and every wide
// foreground is dressed (stalls, crates, trees,
// rocks, fences).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, PLAZA_A, TABLE_B, HONAI_C, TREE_D, LOOK_E } from "./story";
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
// thatch: vertical straw strokes, honey-brown
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#a87f3e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${190 + r() * 45 | 0},${150 + r() * 40 | 0},${70 + r() * 30 | 0},${0.3 + r() * 0.35})` : `rgba(${120 + r() * 35 | 0},${90 + r() * 30 | 0},${40 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    const x = r() * 256;
    g.fillRect(x, r() * 200, 1 + r() * 2, 18 + r() * 40);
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
// sea: deep blue with wave flecks + white glints
const seaTex = () => ctex("seaHD", 512, 512, (g, r) => {
  g.fillStyle = "#2e6fb0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${90 + r() * 40 | 0},${160 + r() * 40 | 0},${220 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${40 + r() * 30 | 0},${100 + r() * 40 | 0},${170 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 14, 1 + r() * 3);
  }
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 10, 1 + r() * 2);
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
  private boat!: T.Group;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const yardM = lam2(rep(yardTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const seaM = lam2(rep(seaTex(), 6, 6), "#ffffff", { rough: 0.85 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const thatchM = lam2(rep(thatchTex(), 2, 1), "#ffffff", { rough: 1 });
    const tileM = lam2(rep(tileTex(), 2, 1), "#ffffff", { rough: 0.9 });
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
    // JOGLO (Javanese house): stepped pyramid
    // tile roof on posts, warm walls, a door glow
    const joglo = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(3.4, 1.5, 2.6), lam2(null, "#e8dcc4", { rough: 0.95 }));
      base.position.y = 0.75; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const roof1 = new T.Mesh(new T.ConeGeometry(3.0, 1.1, 4), tileM);
      roof1.position.y = 2.05; roof1.rotation.y = Math.PI / 4; roof1.scale.set(1.25, 1, 0.95); roof1.castShadow = true; g.add(roof1);
      const roof2 = new T.Mesh(new T.ConeGeometry(1.9, 0.95, 4), tileM);
      roof2.position.y = 2.95; roof2.rotation.y = Math.PI / 4; roof2.scale.set(1.25, 1, 0.95); roof2.castShadow = true; g.add(roof2);
      const door = new T.Mesh(new T.BoxGeometry(0.8, 1.25, 0.07), glowWarm);
      door.position.set(0, 0.63, 1.33); g.add(door);
      for (const wx of [-1.15, 1.15]) {
        const win = new T.Mesh(new T.BoxGeometry(0.55, 0.6, 0.06), lam2(null, "#2a3440", { rough: 0.4 }));
        win.position.set(wx, 0.95, 1.33); g.add(win);
      }
      return g;
    };
    // RUMAH GADANG (Minang house): long body +
    // a multi-peak roof — three upturned gables
    const gadang = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(4.6, 1.6, 2.4), lam2(rep(woodTex(), 2, 1), "#8a6a48", { rough: 0.95 }));
      base.position.y = 1.0; base.castShadow = true; base.receiveShadow = true; g.add(base);
      for (const px of [-2.0, -0.7, 0.7, 2.0]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.1, 0.5, 6), woodDarkM);
        post.position.set(px, 0.25, 0.9); g.add(post);
      }
      const roofMain = new T.Mesh(new T.BoxGeometry(5.4, 0.16, 3.0), thatchM);
      roofMain.position.y = 2.15; roofMain.rotation.z = 0.0; roofMain.castShadow = true; g.add(roofMain);
      for (const gx of [-1.9, 0, 1.9]) {
        const peak = new T.Mesh(new T.ConeGeometry(0.85, 1.5, 4), thatchM);
        peak.position.set(gx, 2.9, 0); peak.rotation.y = Math.PI / 4; peak.scale.set(1.5, 1, 1.1); peak.castShadow = true; g.add(peak);
      }
      const door = new T.Mesh(new T.BoxGeometry(0.75, 1.2, 0.07), glowWarm);
      door.position.set(0, 1.0, 1.23); g.add(door);
      return g;
    };
    // HONAI (Papua hut): round wooden wall +
    // a tall layered thatch dome
    const honai = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const wall = new T.Mesh(new T.CylinderGeometry(1.15, 1.25, 1.05, 12), lam2(rep(woodTex(), 3, 1), "#7a5c38", { rough: 1 }));
      wall.position.y = 0.52; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      const dome1 = new T.Mesh(new T.ConeGeometry(1.55, 1.15, 12), thatchM);
      dome1.position.y = 1.6; dome1.castShadow = true; g.add(dome1);
      const dome2 = new T.Mesh(new T.ConeGeometry(1.05, 0.95, 12), thatchM);
      dome2.position.y = 2.35; dome2.castShadow = true; g.add(dome2);
      const door = new T.Mesh(new T.BoxGeometry(0.5, 0.7, 0.07), woodDarkM);
      door.position.set(0, 0.35, 1.22); g.add(door);
      return g;
    };
    // PLAIN VILLAGE HOUSE: white walls + tile gable
    const house = (parent: THREE.Object3D, x: number, z: number, s = 1, wallCol = "#f2ede2") => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(3.0, 1.9, 2.4), lam2(null, wallCol, { rough: 0.95 }));
      base.position.y = 0.95; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const roofL = new T.Mesh(new T.BoxGeometry(1.95, 0.13, 2.8), tileM);
      roofL.position.set(-0.82, 2.45, 0); roofL.rotation.z = 0.52; roofL.castShadow = true; g.add(roofL);
      const roofR = new T.Mesh(new T.BoxGeometry(1.95, 0.13, 2.8), tileM);
      roofR.position.set(0.82, 2.45, 0); roofR.rotation.z = -0.52; roofR.castShadow = true; g.add(roofR);
      const door = new T.Mesh(new T.BoxGeometry(0.8, 1.4, 0.07), woodDarkM);
      door.position.set(-0.7, 0.7, 1.23); g.add(door);
      const win = new T.Mesh(new T.BoxGeometry(0.65, 0.65, 0.06), glowWarm);
      win.position.set(0.75, 1.15, 1.23); g.add(win);
      return g;
    };
    // THE LONG UNITY TABLE: one long plank table
    // + benches + plates and cups for everyone
    const unityTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const top = new T.Mesh(new T.BoxGeometry(7.6, 0.14, 1.15), woodM);
      top.position.y = 0.78; top.castShadow = true; top.receiveShadow = true; g.add(top);
      for (const lx of [-3.4, -1.15, 1.15, 3.4]) {
        const leg = new T.Mesh(new T.BoxGeometry(0.16, 0.78, 0.9), woodDarkM);
        leg.position.set(lx, 0.39, 0); leg.castShadow = true; g.add(leg);
      }
      for (const bz of [-1.05, 1.05]) {
        const bench = new T.Mesh(new T.BoxGeometry(7.2, 0.1, 0.34), woodM);
        bench.position.set(0, 0.45, bz); bench.castShadow = true; g.add(bench);
      }
      const plateCols = ["#ffd23e", "#7ac74f", "#ff8c2e", "#e0483e", "#5ea8d9", "#f2ede2"];
      for (let i = 0; i < 6; i++) {
        const px = -3.1 + i * 1.24;
        const plate = new T.Mesh(new T.CylinderGeometry(0.21, 0.17, 0.05, 10), lam2(null, plateCols[i], { rough: 0.5 }));
        plate.position.set(px, 0.88, i % 2 ? 0.24 : -0.24); g.add(plate);
        const cup = new T.Mesh(new T.CylinderGeometry(0.07, 0.055, 0.14, 8), lam2(null, "#f2ede2", { rough: 0.5 }));
        cup.position.set(px + 0.3, 0.92, i % 2 ? -0.22 : 0.22); g.add(cup);
      }
      return g;
    };
    // BANYAN: a fat multi-trunk tree with hanging
    // roots and a triple-layer crown
    const banyan = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (const [tx, tz, tr] of [[0, 0, 0.42], [-0.7, 0.3, 0.26], [0.75, 0.25, 0.28], [0.1, -0.6, 0.24]] as [number, number, number][]) {
        const trunk = new T.Mesh(new T.CylinderGeometry(tr * 0.75, tr, 3.1, 8), trunkM);
        trunk.position.set(tx, 1.55, tz); trunk.castShadow = true; g.add(trunk);
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const root = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 1.9, 5), trunkM);
        root.position.set(Math.cos(a) * 2.1, 0.95, Math.sin(a) * 2.1);
        root.rotation.z = Math.cos(a) * 0.18; root.rotation.x = -Math.sin(a) * 0.18; g.add(root);
      }
      const crown = new T.Group(); crown.position.set(0, 3.0, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.9, 0, 2.3], [-1.7, 0.4, 0.3, 1.6], [1.8, 0.5, -0.2, 1.7], [0.2, 1.7, 0.2, 1.5], [-0.9, 1.2, -0.6, 1.3], [1.0, 1.3, 0.7, 1.25]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 13, 11), leafM);
        b.position.set(bx, by, bz); b.scale.y = 0.8; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.022 });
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
    // THE ARCHIPELAGO STONE MAP: a wide flat blue
    // disc inlaid in the plaza with green island
    // shapes — a floor mosaic, NOT a sign board
    const stoneMap = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0.02, z); g.scale.setScalar(0.8); parent.add(g);
      const disc = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 0.06, 28), lam2(rep(seaTex(), 3, 3), "#ffffff", { rough: 0.8 }));
      disc.position.y = 0.03; disc.receiveShadow = true; g.add(disc);
      const rim = new T.Mesh(new T.TorusGeometry(4.6, 0.14, 8, 32), stoneM);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.05; g.add(rim);
      const islandCols = ["#3f7a34", "#4c8a3a", "#35702c"];
      const islands: [number, number, number, number][] = [
        [-3.2, 0.8, 1.15, 0.5], [-1.7, -0.4, 0.8, 0.42], [-0.5, 0.9, 0.55, 0.34],
        [0.7, -0.9, 0.95, 0.5], [1.9, 0.5, 0.6, 0.36], [3.1, -0.5, 0.85, 0.44], [2.6, 1.3, 0.4, 0.26],
      ];
      islands.forEach(([ix, iz, iw, id2], i) => {
        const isl = new T.Mesh(new T.CylinderGeometry(iw, iw * 1.06, 0.12, 12), lam2(null, islandCols[i % 3], { rough: 0.9 }));
        isl.position.set(ix, 0.1, iz); isl.scale.z = id2 / iw * 1.6; isl.receiveShadow = true; g.add(isl);
      });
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

    // SET A — the festival plaza
    {
      const g = baseSet(SET_CXS[0], yardM);
      const plaza = new T.Mesh(new T.CylinderGeometry(11, 11, 0.14, 26), stoneM);
      plaza.position.set(PLAZA_A[0], 0.07, PLAZA_A[1]); plaza.receiveShadow = true; g.add(plaza);
      stoneMap(g, 7.5, PLAZA_A[1] - 9);
      stall(g, -7.6, -6.5, "#e0483e", "#ffd23e", 0.35);
      stall(g, 7.6, -6.5, "#2a7a5c", "#f2ede2", -0.35);
      stall(g, -8.4, 1.5, "#2a5a9a", "#ffd23e", 0.9);
      stall(g, 8.4, 1.5, "#e07b2a", "#2a5a9a", -0.9);
      crate(g, -5.6, -3.4); crate(g, 5.7, -3.2); crate(g, -6.4, -9.5); crate(g, 6.5, -9.8);
      tree(g, -6.2, -12.5, 1.25); tree(g, 6.4, -13, 1.1); tree(g, -10.5, -3, 0.95); tree(g, 10.6, -4, 1.0);
      joglo(g, -9.5, -19, 1.15); house(g, 9.5, -19.5, 1.1, "#f7e8c9");
      lantern(g, -3.4, -0.5); lantern(g, 3.4, -0.5);
      stall(g, -8.5, 6.5, "#5ea8d9", "#ffd23e", 0.5);
      stall(g, 8.5, 7.0, "#e0483e", "#f2ede2", -0.5);
      crate(g, -5.5, 8.5); crate(g, 5.5, 8.8);
      tree(g, -11, 8, 1.0); tree(g, 11, 8.5, 1.05);
      rock(g, -9.8, 6.5, 1.1); rock(g, 9.6, 7, 0.9); rock(g, -4.5, 9, 0.7);
      hillRing(g, 3);
    }
    // SET B — the village street + the unity table
    {
      const g = baseSet(SET_CXS[1], yardM);
      const path = new T.Mesh(new T.BoxGeometry(3.0, 0.09, 30), stoneM);
      path.position.set(0, 0.05, -3); path.receiveShadow = true; g.add(path);
      joglo(g, -7.6, -9.5, 1.1);
      gadang(g, 8.2, -11, 1.05);
      house(g, -8.2, -17.5, 1.05, "#dcebf7");
      house(g, 8.0, -19, 1.0, "#f7e8c9");
      unityTable(g, TABLE_B[0], TABLE_B[1]);
      tree(g, -5.6, -3.5, 1.1); tree(g, 5.8, -2.8, 1.0); tree(g, -6.4, -14, 1.2); tree(g, 6.6, -15.5, 0.95);
      fence(g, -5.2, 2.5, 6, 0.15); fence(g, 4.6, 3.5, 5, -0.12);
      crate(g, -3.4, -1.2); crate(g, 3.6, -0.6); crate(g, -4.4, -8.2);
      lantern(g, -2.2, -6.8); lantern(g, 2.4, -6.8);
      rock(g, -9.6, 5, 1.0); rock(g, 9.8, 6, 1.2);
      hillRing(g, 7);
    }
    // SET C — the Papua highland valley
    {
      const g = baseSet(SET_CXS[3], grassM);
      honai(g, HONAI_C[0], HONAI_C[1], 1.15);
      honai(g, -5.6, -9.5, 1.0);
      honai(g, 5.8, -10.2, 1.05);
      honai(g, -9.6, -15, 1.2);
      honai(g, 9.8, -16, 1.15);
      honai(g, 0.5, -19, 1.25);
      // sweet-potato mounds in rows
      for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
        const mound = new T.Mesh(new T.SphereGeometry(0.55, 9, 7), lam2(rep(yardTex(), 1, 1), "#9a7a4c", { rough: 1 }));
        mound.scale.y = 0.5; mound.position.set(-7.5 + i * 1.5, 0.05, 3.5 + row * 1.6);
        mound.receiveShadow = true; g.add(mound);
        const sprout = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), leafM);
        sprout.scale.y = 0.6; sprout.position.set(-7.5 + i * 1.5, 0.32, 3.5 + row * 1.6); g.add(sprout);
      }
      fence(g, 3.4, 2.2, 7, -0.2); fence(g, -9.5, -3.5, 6, 1.35);
      tree(g, -8.6, -4.5, 1.15); tree(g, 8.8, -5.5, 1.05); tree(g, -4.2, 8.5, 0.9);
      rock(g, -6.8, 0.5, 1.2); rock(g, 7.2, 1.2, 1.0); rock(g, 3.8, -13, 1.4); rock(g, -3.6, -12, 1.1);
      // the valley walls: BIG jagged multi-peak
      // mountains ringing the back of the valley
      const peak = (x: number, z: number, rad: number, h: number, m: THREE.Material) => {
        const mm = new T.Mesh(craggyCone(rad, h, r() * 10), m);
        mm.position.set(x, h / 2 - 0.5, z); mm.castShadow = true; mm.receiveShadow = true; g.add(mm);
      };
      const stoneMixM = lam2(rep(stoneTex(), 3, 3), "#a89880", { rough: 1 });
      peak(-26, -52, 20, 15, grassM); peak(4, -58, 24, 18, grassM); peak(-38, -58, 19, 13, stoneMixM);
      peak(-12, -44, 13, 9, grassM); peak(18, -42, 12, 8.5, grassM);
    }
    // SET D — the dialogue square under the banyan
    {
      const g = baseSet(SET_CXS[4], yardM);
      const square = new T.Mesh(new T.CylinderGeometry(8.5, 8.5, 0.13, 24), stoneM);
      square.position.set(0, 0.06, -4.5); square.receiveShadow = true; g.add(square);
      banyan(g, TREE_D[0], TREE_D[1], 1.0);
      house(g, -8.6, -11, 1.05, "#f7e8c9");
      joglo(g, 8.8, -11.5, 1.0);
      // stone seating circle under the banyan
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        rock(g, -5.2 + Math.cos(a) * 3.4, -10.0 + Math.sin(a) * 2.6, 0.75);
      }
      lantern(g, -3.2, -1.2); lantern(g, 3.2, -1.2);
      crate(g, -4.6, -2.6); crate(g, 4.8, -3.0);
      tree(g, -10.4, -3.5, 1.0); tree(g, 10.6, -4.5, 1.1);
      fence(g, -6.8, 2.8, 5, 0.1); fence(g, 5.4, 3.4, 5, -0.08);
      hillRing(g, 11);
    }
    // SET E — the archipelago lookout
    {
      const g = baseSet(90, grassM, 44, 3);
      // the headland point the lookout stands on
      const point = new T.Mesh(new T.BoxGeometry(30, 0.6, 26), grassM);
      point.position.set(0, -0.28, 2); point.receiveShadow = true; g.add(point);
      // the sea: from the shore (z -18) to the horizon
      const sea = new T.Mesh(new T.PlaneGeometry(300, 210), seaM);
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.35, -124); sea.receiveShadow = true; g.add(sea);
      // islands with mini villages — each island
      // its own little world on the water
      const islet = (x: number, z: number, rad: number, h: number, village: boolean) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), grassM);
        m.position.set(x, h / 2 - 0.9, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
        if (village) {
          house(g, x - rad * 0.25, z, 0.55, "#f2ede2");
          honai(g, x + rad * 0.3, z + 0.4, 0.5);
          tree(g, x + rad * 0.05, z - rad * 0.3, 0.55);
        }
      };
      islet(-28, -42, 11, 6, true);
      islet(0, -48, 14, 7.5, true);
      islet(36, -40, 10, 5.5, true);
      islet(-14, -48, 7, 4, false);
      islet(28, -44, 6, 3.4, false);
      islet(-44, -60, 15, 8, true);
      islet(48, -64, 16, 8.5, false);
      // a small perahu boat bobbing off the point
      {
        const bg = new T.Group(); bg.position.set(-6.5, -0.3, -20); g.add(bg);
        const hull = new T.Mesh(new T.BoxGeometry(1.1, 0.5, 3.6), lam2(null, "#b5502a", { rough: 0.85 }));
        hull.position.y = 0.25; hull.castShadow = true; bg.add(hull);
        const bow = new T.Mesh(new T.ConeGeometry(0.55, 1.1, 4), lam2(null, "#b5502a", { rough: 0.85 }));
        bow.position.set(0, 0.25, -2.3); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, 0.5); bg.add(bow);
        const mast = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 2.2, 6), woodDarkM);
        mast.position.set(0, 1.4, 0); bg.add(mast);
        const sail = new T.Mesh(new T.BoxGeometry(0.04, 1.5, 1.1), lam2(rep(clothTex("#f2ede2", "#e0483e"), 1, 1), "#ffffff", { rough: 0.9 }));
        sail.position.set(0, 1.5, 0.45); bg.add(sail);
        this.boat = bg;
      }
      tree(g, -5.5, -6, 1.15); tree(g, 6.0, -7, 1.05); tree(g, -9.5, 1, 0.95);
      rock(g, -3.4, -1.5, 1.0); rock(g, 4.2, -2, 0.85); rock(g, 0.5, 5.5, 0.7);
      lantern(g, -1.8, -4.4); lantern(g, 2.2, -4.6);
      fence(g, -7.5, -3.5, 6, 0.5); fence(g, 6.8, -4, 5, -0.4);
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
    // ---- the perahu bobs gently on the swell ----
    if (this.boat) {
      this.boat.position.y = -0.3 + 0.05 * Math.sin(tt * 0.9);
      this.boat.rotation.z = 0.02 * Math.sin(tt * 0.7 + 1);
      this.boat.rotation.x = 0.012 * Math.sin(tt * 0.6);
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
