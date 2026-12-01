// Rumah Betang, Kalimantan, as one three.js scene
// for the Rumah Betang short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT tropical
// day, and a GIANT wooden LONGHOUSE filling
// the frame — a Dayak betang up to 150 m
// long, home to a whole village under one
// roof. Seven sets along X over one jungle
// clearing: A the giant betang (0), B the
// village panorama (-30), C the bilik
// close-up (+30), D the ruang los (+60), E
// the Uluk Palin giant (+90), F the golden
// veranda (+120), G the wide farewell
// (+150). Every camera looks roughly -Z and
// the cast sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered jungle, a river, and the
// grass clearing. NO square plane ever reads
// as a floating rectangle: the betang is a
// full longhouse building, houses are full
// buildings, banners hang on real strings —
// never a bare vertical plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GROUND_Y } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// sky dome texture: a SATURATED blue
// (the pale preset colours wash out to white
// on camera — the Bengkala pale-sky defect — so
// the stops are forced deep blue here)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#1e63c8"), 0.8), hor = untone(Lp.hor).lerp(new THREE.Color("#8ab8e8"), 0.7);
  const mid = untone(Lp.sky).lerp(new THREE.Color("#4a90d9"), 0.65);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${mid.getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};
// golden sky: warm sunset/sunrise, so shots 6-7 read as real
// golden hour, not a blue day
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a4a72");
  gr.addColorStop(0.55, "#c98a7a");
  gr.addColorStop(0.78, "#ffd08a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});

// jungle floor: green grass with speckle
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${40 + r() * 50 | 0},${110 + r() * 60 | 0},${40 + r() * 40 | 0},${0.15 + r() * 0.3})` : `rgba(${120 + r() * 60 | 0},${180 + r() * 50 | 0},${70 + r() * 40 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 2 + r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${30 + r() * 30 | 0},${80 + r() * 40 | 0},${30 + r() * 25 | 0},${0.12 + r() * 0.14})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 26, 0, 0, 7); g.fill();
  }
});
// dirt path: sandy speckle (the village footpath the trio walks)
const pathTex = () => ctex("pathHD", 256, 256, (g, r) => {
  g.fillStyle = "#c9a876"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(${140 + r() * 50 | 0},${110 + r() * 45 | 0},${70 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${220 + r() * 30 | 0},${195 + r() * 30 | 0},${150 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4);
  }
});
// ulin wood: dark ironwood planks (betang walls, stilts, stairs)
const ulinTex = () => ctex("ulinHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a3a22"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(20,12,6,0.55)"; g.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${60 + r() * 60 | 0},${38 + r() * 40 | 0},${18 + r() * 22 | 0},${0.08 + r() * 0.16})`;
    g.fillRect(r() * 256, r() * 256, 4 + r() * 22, 1.4);
  }
});
// thatch: dry palm-leaf roof, golden-brown streaks
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#a8844a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(${120 + r() * 60 | 0},${90 + r() * 45 | 0},${40 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 8 + r() * 20);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// the river: deep blue-green with lighter streaks
const riverTex = () => ctex("riverHD", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#3f9a8a"); gr.addColorStop(1, "#1f6a7a");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`;
    g.fillRect(r() * 256, r() * 256, 12 + r() * 40, 2 + r() * 3);
  }
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Group; by: number; ph: number; amp: number; rate: number };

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
  private skyDayTex!: T.Texture;
  private skyGoldenTex!: T.Texture;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private leaves: Leaf[] = [];
  private sways: Sway[] = [];
  private bobs: Bob[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grassM = lam2(rep(grassTex(), 6, 6), "#4a8a3a", { rough: 1 });
    const pathM = lam2(rep(pathTex(), 2, 8), "#c9a876", { rough: 1 });
    const ulinM = lam2(rep(ulinTex(), 2, 2), "#6a4526", { rough: 1 });
    const ulinDarkM = lam2(rep(ulinTex(), 1, 1), "#4a2e18", { rough: 1 });
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#b08a4e", { rough: 1 });
    const riverM = lam2(rep(riverTex(), 4, 1), "#2f8a7a", { rough: 0.8 });
    const trunkM = lam2(rep(ulinTex(), 1, 2), "#5a3a22", { rough: 1 });
    const leafM1 = lam2(null, "#2c7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#3a9a4a", { rough: 1 });
    const leafM3 = lam2(null, "#4ab85a", { rough: 1 });
    const hillM = lam2(null, "#3a7a34", { rough: 1 });
    const rockM = lam2(null, "#6a5a48", { rough: 1 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const brownM = lam2(null, "#7a5230", { rough: 1 });
    const basketM = lam2(null, "#c9a45a", { rough: 1 });
    const gongM = lam2(null, "#c9a43a", { rough: 0.5 });
    const boatM = lam2(null, "#7a4a22", { rough: 0.8 });
    const boatDarkM = lam2(null, "#4a2e14", { rough: 0.8 });
    const redM = lam2(null, "#a02820", { rough: 0.8 });
    const bannerCols = ["#a02820", "#22222a", "#f4f1ea", "#e8b64a", "#2c7a4a"];
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — warm FRONT sun (day preset az 150 / el 34)
    this.hemi = new T.HemisphereLight(0xdcecff, 0x8aa86a, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff3e0, 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0x9fd4ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffe0b0, 8, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };
    // a jungle hill: layered green cone with a lighter cap
    const jungleHill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 8), hillM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(rad * 0.45, h * 0.4, 8), leafM2);
      cap.position.y = h * 0.8; cap.castShadow = true; g.add(cap);
      return g;
    };
    // a jungle tree: trunk + three layered leaf cones (never a flat circle)
    const jungleTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.24 * s, 1.8 * s, 7), trunkM);
      trunk.position.y = 0.9 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.5 * s, 2.6 * s, 8), leafM1);
      c1.position.y = 2.6 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(1.15 * s, 2.2 * s, 8), leafM2);
      c2.position.y = 3.9 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.8 * s, 8), leafM3);
      c3.position.y = 5.0 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // THE BETANG (hook): a Dayak longhouse — a long ulin-wood body on
    // tall stilts, a steep thatch roof, a row of bilik doors along the
    // front, a long veranda, and a 7-step stair (odd, per Dayak belief).
    // len = number of bilik doors. scale 1 = a normal betang; shot 1
    // uses scale ~1.6 so it fills the frame. That long house IS the fact.
    const betangHouse = (parent: THREE.Object3D, x: number, z: number, len = 6, s = 1, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
      const L = len * 1.35; // body length
      const FLOOR = 1.9; // stilt height (3-5 m in real life, scaled)
      // stilts: a row of ulin posts
      for (let i = 0; i <= len + 1; i++) {
        const px = -L / 2 + (L * i) / (len + 1);
        for (const pz of [-1.3, 1.3]) {
          const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, FLOOR, 6), ulinDarkM);
          post.position.set(px, FLOOR / 2, pz); post.castShadow = true; g.add(post);
        }
      }
      // floor slab + long veranda in front
      box(ulinM, L + 0.4, 0.22, 3.4, 0, FLOOR + 0.11, 0, g);
      box(ulinM, L + 0.4, 0.14, 1.1, 0, FLOOR + 0.07, 2.1, g);
      // body: long wooden hall
      box(ulinM, L, 2.3, 3.2, 0, FLOOR + 1.37, 0, g);
      // steep thatch roof: triangular prism (extruded triangle, axis along X)
      const roofShape = new T.Shape();
      roofShape.moveTo(-2.3, 0); roofShape.lineTo(2.3, 0); roofShape.lineTo(0, 1.9); roofShape.closePath();
      const roofGeo = new T.ExtrudeGeometry(roofShape, { depth: L + 0.8, bevelEnabled: false });
      roofGeo.translate(0, 0, -(L + 0.8) / 2);
      const roof = new T.Mesh(roofGeo, thatchM);
      roof.rotation.y = Math.PI / 2;
      roof.position.set(0, FLOOR + 2.52, 0); roof.castShadow = true; g.add(roof);
      // gable ornaments: small carved triangles at both ends
      for (const ex of [-L / 2 - 0.1, L / 2 + 0.1]) {
        const tri = new T.Mesh(new T.ConeGeometry(0.5, 1.1, 4), redM);
        tri.position.set(ex, FLOOR + 4.0, 0); tri.rotation.y = Math.PI / 4; tri.castShadow = true; g.add(tri);
      }
      // bilik doors + windows along the front face
      for (let i = 0; i < len; i++) {
        const dx = -L / 2 + (L * (i + 0.5)) / len;
        box(ulinDarkM, 0.72, 1.5, 0.1, dx, FLOOR + 0.97, 1.62, g);
        box(whiteM, 0.86, 0.1, 0.06, dx, FLOOR + 1.78, 1.64, g);
        if (i < len - 1) box(darkM, 0.4, 0.45, 0.06, dx + (L / len) / 2, FLOOR + 1.5, 1.63, g);
      }
      // the 7-step stair (odd number, Dayak belief) at the left end
      for (let i = 0; i < 7; i++) {
        box(ulinDarkM, 1.1, 0.27, 0.45, -L / 2 - 0.2, 0.135 + i * 0.27, 2.9 + i * 0.28, g);
      }
      return g;
    };
    // Dayak banners: a string between two poles with five coloured cloths
    const banners = (parent: THREE.Object3D, x: number, y: number, z: number, len: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
      for (const px of [-len / 2, len / 2]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 3.2, 6), ulinDarkM);
        pole.position.set(px, -1.55, 0); pole.castShadow = true; g.add(pole);
      }
      const line = new T.Mesh(new T.BoxGeometry(len, 0.03, 0.03), darkM);
      line.position.y = 0; g.add(line);
      for (let i = 0; i < 5; i++) {
        const fx = -len / 2 + (len * (i + 0.5)) / 5;
        const flag = new T.Mesh(new T.PlaneGeometry(0.55, 0.7), new T.MeshLambertMaterial({ color: bannerCols[i], side: T.DoubleSide }));
        flag.position.set(fx, -0.37, 0); flag.castShadow = true; g.add(flag);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // the mandau (shot 5): the Dayak sword in the hero's raised hand —
    // blade + handle, tilted, at hand height just right of the hero's
    // body — the blade sits INTO the raised hand, never crossing the face
    const mandau = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = -0.35; parent.add(g);
      const blade = new T.Mesh(new T.BoxGeometry(0.09, 0.75, 0.03), new T.MeshLambertMaterial({ color: "#c8ccd2", side: T.DoubleSide }));
      blade.position.y = 2.05; blade.castShadow = true; g.add(blade);
      const handle = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.32, 6), ulinDarkM);
      handle.position.y = 1.62; handle.castShadow = true; g.add(handle);
      return g;
    };
    // the gong (shot 4): a brass gong hanging on a wooden frame in the
    // ruang los, with a woven basket beside it
    const gongSet = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-0.7, 0.7]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 1.9, 6), ulinDarkM);
        pole.position.set(px, 0.95, 0); pole.castShadow = true; g.add(pole);
      }
      const bar = new T.Mesh(new T.BoxGeometry(1.6, 0.1, 0.1), ulinDarkM);
      bar.position.y = 1.85; g.add(bar);
      const gong = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.1, 16), gongM);
      gong.rotation.x = Math.PI / 2; gong.position.y = 1.25; gong.castShadow = true; g.add(gong);
      const basket = new T.Mesh(new T.CylinderGeometry(0.35, 0.28, 0.5, 10), basketM);
      basket.position.set(1.3, 0.25, 0.3); basket.castShadow = true; g.add(basket);
      return g;
    };
    // the long communal table (shot 4): low table + rice baskets
    const longTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(ulinM, 2.4, 0.12, 1.0, 0, 0.55, 0, g);
      for (const [lx, lz] of [[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.55, 0.1), ulinDarkM);
        leg.position.set(lx, 0.28, lz); g.add(leg);
      }
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.CylinderGeometry(0.22, 0.18, 0.3, 8), basketM);
        b.position.set(-0.7 + i * 0.7, 0.76, 0); b.castShadow = true; g.add(b);
      }
      return g;
    };
    // the longboat (shots 2 + 6): a Dayak river boat with a small canopy
    const longboat = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(3.4, 0.5, 0.9), boatM);
      hull.position.y = 0.35; hull.castShadow = true; g.add(hull);
      for (const s of [-1, 1]) {
        const tip = new T.Mesh(new T.ConeGeometry(0.45, 0.9, 4), boatDarkM);
        tip.rotation.z = s * Math.PI / 2; tip.position.set(s * 2.1, 0.35, 0); tip.castShadow = true; g.add(tip);
      }
      const canopy = new T.Mesh(new T.BoxGeometry(1.4, 0.08, 1.0), thatchM);
      canopy.position.set(-0.3, 1.0, 0); canopy.castShadow = true; g.add(canopy);
      for (const px of [-0.9, 0.3]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.5, 6), ulinDarkM);
        pole.position.set(px, 0.75, 0.4); g.add(pole);
        const pole2 = pole.clone(); pole2.position.z = -0.4; g.add(pole2);
      }
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.02, rate: 1.2 });
      return g;
    };
    // a stone cairn: stacked flat stones (trail marker)
    const cairn = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 4; i++) {
        const s = new T.Mesh(new T.BoxGeometry(0.7 - i * 0.12, 0.22, 0.6 - i * 0.1), rockM);
        s.position.y = 0.11 + i * 0.22; s.rotation.y = i * 0.4; s.castShadow = true; g.add(s);
      }
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // jungle clearing + the dirt footpath + the river beyond
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), grassM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const path = new T.Mesh(new T.PlaneGeometry(5, 50), pathM);
      path.rotation.x = -Math.PI / 2; path.position.set(cx, 0.01, -16); path.receiveShadow = true; g.add(path);
      // the river: a wide blue-green band far behind the jungle
      const river = new T.Mesh(new T.PlaneGeometry(320, 60), riverM);
      river.rotation.x = -Math.PI / 2; river.position.set(cx, 0.15, -95); river.receiveShadow = true; g.add(river);
      // jungle hills + trees behind EVERY set
      jungleHill(g, cx - 16, -52, 16, 12);
      jungleHill(g, cx + 14, -56, 19, 14);
      jungleHill(g, cx + 28, -48, 12, 10);
      jungleTree(g, cx - 11, -30, 1.4);
      jungleTree(g, cx + 12, -32, 1.6);
      // banners strung across every set
      banners(g, cx - 4.5, 3.1, -16, 7, 0.08);
      banners(g, cx + 4.8, 3.1, -18, 6, -0.06);

      if (si === 0) {
        // THE LONGHOUSE (hook): the betang GIANT
        // in the frame (scale 1.6), jungle
        // behind, banners fluttering, trees at
        // the sides
        betangHouse(g, cx, -12.5, 10, 1.6);
        jungleTree(g, cx - 9.5, -20, 1.5);
        jungleTree(g, cx + 10, -22, 1.4);
        cairn(g, cx + 6.2, -10);
      }
      if (si === 1) {
        // VILLAGE PANORAMA: a row of betang
        // along the river, jungle behind, a
        // longboat on the river
        betangHouse(g, cx - 6.0, -14, 5, 1.0);
        betangHouse(g, cx + 5.5, -17, 6, 1.0);
        betangHouse(g, cx + 12, -20, 4, 0.9);
        const riverNear = new T.Mesh(new T.PlaneGeometry(30, 8), riverM);
        riverNear.rotation.x = -Math.PI / 2; riverNear.position.set(cx, 0.05, -24); riverNear.receiveShadow = true; g.add(riverNear);
        longboat(g, cx - 2, -24, 0.15);
        jungleTree(g, cx - 10, -26, 1.5);
        jungleTree(g, cx + 11, -27, 1.3);
      }
      if (si === 2) {
        // THE BILIK ROW: the betang up close, its
        // row of doors — the background stays
        // quiet so the doors win; trees behind
        betangHouse(g, cx, -12, 8, 1.0);
        jungleTree(g, cx - 8.5, -18, 1.3);
        jungleTree(g, cx + 8.0, -19, 1.2);
        cairn(g, cx - 6.0, -10);
      }
      if (si === 3) {
        // THE RUANG LOS: the gong + long table in
        // front of the betang — the gong hangs
        // on its frame (kepala adat spot:
        // cx-1.25, z -8.15)
        betangHouse(g, cx, -14, 7, 0.95);
        gongSet(g, cx - 1.25, -10.5);
        longTable(g, cx + 1.6, -10.2);
        jungleTree(g, cx - 8.0, -20, 1.3);
        jungleTree(g, cx + 7.5, -19, 1.2);
      }
      if (si === 4) {
        // ULUK PALIN: the giant Kapuas Hulu
        // betang with an endless row of doors —
        // the mandau in the hero's raised hand
        // (hero spot: cx+0.02, z -7.0). ROUND 2:
        // v1 put the mandau at cx+0.55 and it
        // floated ~0.65 right of the hand — the
        // raised hand sits at hero.x+0.44 and the
        // -0.35 tilt pushes the handle +0.56 in
        // x, so the group x must be cx-0.10 for
        // the handle to land IN the hand.
        betangHouse(g, cx, -14, 14, 1.35);
        mandau(g, cx - 0.10, -6.9);
        jungleTree(g, cx - 11, -22, 1.5);
        jungleTree(g, cx + 11, -21, 1.4);
        cairn(g, cx - 6.4, -10);
      }
      if (si === 5) {
        // GOLDEN VERANDA: villagers along the
        // whole veranda, a longboat coming home
        // on the river, the betang behind
        betangHouse(g, cx, -14, 8, 1.0);
        const riverNear = new T.Mesh(new T.PlaneGeometry(30, 8), riverM);
        riverNear.rotation.x = -Math.PI / 2; riverNear.position.set(cx, 0.05, -24); riverNear.receiveShadow = true; g.add(riverNear);
        longboat(g, cx + 3, -24, -0.2);
        jungleTree(g, cx - 8.5, -20, 1.4);
        jungleTree(g, cx + 8.0, -21, 1.3);
      }
      if (si === 6) {
        // FAREWELL: the whole village at sunrise
        // — the betang, the river, the jungle
        betangHouse(g, cx - 5.0, -14, 7, 1.0);
        betangHouse(g, cx + 6.0, -17, 5, 0.9);
        jungleTree(g, cx + 9.5, -9, 1.3);
        jungleTree(g, cx - 9.0, -8.5, 1.2);
        jungleHill(g, cx - 24, -60, 22, 15);
        jungleHill(g, cx + 22, -62, 24, 17);
      }
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

    // drifting clouds — TWO PARKED ABOVE EVERY SET (the twice-learned
    // lesson: 12 random high clouds kept missing the narrow portrait
    // corridor, leaving the day sky empty in 5 of 7 shots). Parked low
    // (y 22-26, z -57..-61, just above the hills) with a drift phase
    // that zeroes the random x-offset, so every shot's camera sees its
    // own clouds in the upper frame; plus 4 high ambient clouds for the
    // wide farewell pull-back.
    const cloudT = cloudHD(12);
    const mkCloud = (bx: number, by: number, bz: number, w: number, speed: number) => {
      const sm = new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: 0.95 });
      const s = new T.Sprite(sm);
      s.scale.set(w, w * 0.42, 1);
      s.position.set(bx, by, bz);
      this.group.add(s);
      this.clouds.push({ s, bx, by, bz, ph: 5.625, speed, w });
    };
    for (let s = 0; s < 7; s++) {
      const cx = SET_CXS[s];
      mkCloud(cx - 6 + (s % 2) * 3, 22 + (s % 3) * 1.5, -57, 28 + ((s * 7) % 6), 0.12);
      mkCloud(cx + 7 - (s % 2) * 3, 24 + (s % 3) * 1.5, -61, 26 + ((s * 11) % 6), 0.12);
    }
    for (let i = 0; i < 4; i++) mkCloud(-120 + i * 80, 29 + (i % 3) * 3, -68, 32 + (i % 3) * 6, 0.2);
    // drifting pollen motes (pale gold dots, jungle air)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#d8cbb0" : "#f0e0a0", transparent: true, depthWrite: false, opacity: 0.75 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.14, 0.3);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }

    // cast sprite pools
    for (let i = 0; i < 20; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 48; i++) this.fxs.push(new Fx(this.group));
    this.group.traverse((o) => { o.layers.enable(NOINK); });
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
    // golden shots: swap in the warm sunset sky dome
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantGolden = s.light === "golden";
    const wantTex = wantGolden ? this.skyGoldenTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // a warm bounce rides the current set's trio
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = 8 * flick;
    this.bounce.color.set("#ffe0b0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift across the sky (warmer at golden hour)
    for (const cl of this.clouds) {
      cl.s.position.x = cl.bx + ((tt * cl.speed + cl.ph * 8) % 90) - 45;
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + cl.ph) * 0.7;
      (cl.s.material as T.SpriteMaterial).opacity = 0.95;
    }
    // pollen motes drift and fall
    for (const pt of this.leaves) {
      const cyc = (tt * pt.speed * 0.12 + pt.ph * 0.13) % 1;
      pt.s.position.set(
        pt.bx + Math.sin(tt * 0.4 + pt.ph) * 1.2 + cyc * 3,
        Math.max(0.1, pt.by + 8 - cyc * 9),
        pt.bz + Math.cos(tt * 0.3 + pt.ph) * 0.6,
      );
      (pt.s.material as T.SpriteMaterial).opacity = 0.75 * Math.sin(Math.PI * Math.min(1, cyc * 1.1 + 0.05));
      const sc2 = pt.size * (1 + 0.15 * Math.sin(tt * 2 + pt.ph));
      pt.s.scale.set(sc2, sc2, 1);
    }
    // jungle trees + banners sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // longboats bob gently
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.abs(Math.sin(tt * b.rate + b.ph)) * b.amp;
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
      a.mesh.rotation.set(p.pitch ?? 0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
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
