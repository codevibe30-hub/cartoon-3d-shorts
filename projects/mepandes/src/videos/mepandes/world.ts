// Mepandes, Bali, as one three.js scene
// for the Mepandes short — the SAMPLE style
// (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Bali day,
// and a GIANT white fang on the ceremony bale
// — a sangging filing it with a big kikir.
// Seven sets along X over one village: A the
// ceremony bale + GIANT fang (0), B the family
// compound with the filing bed (-30), C the
// filing close-up (+30), D the offerings garden
// (+60), E the Sad Ripu plaza with the six-tooth
// row (+90), F the family temple, golden
// evening (+120), G the village at sunrise with
// rice terraces (+150). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered hills, Balinese houses with
// thatch roofs, palm + frangipani trees, and
// paved courtyards. NO square plane ever reads
// as a floating rectangle: the bale is a full
// 3D pavilion, the pura a full shrine with a
// tiered meru roof, the offerings a real tower
// — never a bare vertical plane.
// The ritual is staged with RESPECT: the
// sangging, the teenager and the family are
// presented as a sacred ceremony, never a joke.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GROUND_Y, FILE_SPOTS } from "./story";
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

// courtyard stone: warm grey speckle (the Bali courtyard ground)
const paveTex = () => ctex("paveHD", 512, 512, (g, r) => {
  g.fillStyle = "#b8b4a8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 50 | 0},${115 + r() * 50 | 0},${105 + r() * 40 | 0},${0.15 + r() * 0.3})` : `rgba(${200 + r() * 40 | 0},${195 + r() * 40 | 0},${185 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 2 + r() * 6);
  }
  for (let i = 0; i < 8; i++) {
    g.fillStyle = `rgba(90,88,80,${0.25 + r() * 0.2})`;
    g.fillRect(0, r() * 512, 512, 2);
  }
});
// grass: green lawn with speckle
const grassTex = () => ctex("grassHD", 256, 256, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${40 + r() * 60 | 0},${120 + r() * 60 | 0},${40 + r() * 40 | 0},${0.12 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
// house wall: warm cream plaster
const wallTex = () => ctex("wallHD", 256, 256, (g, r) => {
  g.fillStyle = "#f0e8d8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 800; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${185 + r() * 35 | 0},${160 + r() * 30 | 0},${0.08 + r() * 0.14})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 3);
  }
});
// brick: red-brown Balinese brick rows
const brickTex = () => ctex("brickHD", 256, 256, (g, r) => {
  g.fillStyle = "#9a4a3a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) { g.fillStyle = "rgba(60,30,20,0.55)"; g.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${140 + r() * 50 | 0},${70 + r() * 40 | 0},${50 + r() * 30 | 0},${0.1 + r() * 0.18})`;
    g.fillRect(r() * 256, r() * 256, 8 + r() * 16, 3);
  }
});
// thatch: golden-brown straw rows
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#c9a25a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) { g.fillStyle = "rgba(90,60,20,0.5)"; g.fillRect(0, y, 256, 2); }
  for (let i = 0; i < 600; i++) {
    g.fillStyle = `rgba(${180 + r() * 50 | 0},${140 + r() * 40 | 0},${70 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 6 + r() * 10);
  }
});
// poleng: black-white checkered sacred cloth
const polengTex = () => ctex("polengHD", 128, 128, (g) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? "#1a1a1e" : "#f7f5ef";
    g.fillRect(x * 32, y * 32, 32, 32);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };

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
  private drivers: Driver[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const paveM = lam2(rep(paveTex(), 6, 6), "#b8b4a8", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 4, 4), "#4a8a3a", { rough: 1 });
    const wallM = lam2(rep(wallTex(), 1, 1), "#f0e8d8", { rough: 1 });
    const wallPinkM = lam2(rep(wallTex(), 1, 1), "#e8c8c0", { rough: 1 });
    const brickM = lam2(rep(brickTex(), 2, 2), "#9a4a3a", { rough: 1 });
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#c9a25a", { rough: 1 });
    const polengM = lam2(rep(polengTex(), 4, 1), "#ffffff", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM1 = lam2(null, "#2c7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#3a9a4a", { rough: 1 });
    const leafM3 = lam2(null, "#4ab85a", { rough: 1 });
    const palmM = lam2(null, "#2c7a3a", { rough: 1 });
    const frangM1 = lam2(null, "#f7f5ef", { rough: 1 });
    const frangM2 = lam2(null, "#f2b8c8", { rough: 1 });
    const hillM = lam2(null, "#3a7a5a", { rough: 1 });
    const hillFarM = lam2(null, "#5a8ab0", { rough: 1 });
    const terraceM = lam2(null, "#4a9a4a", { rough: 1 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const redM = lam2(null, "#c0353a", { rough: 0.8 });
    const greenM = lam2(null, "#3a8a4a", { rough: 0.8 });
    const fangM = lam2(null, "#fdfbf5", { rough: 0.35 });
    const skinM = lam2(null, "#f5c9a0", { rough: 0.8 });
    const columnM = lam2(null, "#8a6a42", { rough: 1 });
    const woodM = lam2(null, "#8a6a42", { rough: 1 });
    const stoneM = lam2(null, "#8a8a82", { rough: 1 });
    const poleM = stoneM;
    const steelM = lam2(null, "#b8bcc4", { rough: 0.4 });
    const fruitM1 = lam2(null, "#e8a13a", { rough: 0.7 });
    const fruitM2 = lam2(null, "#c0353a", { rough: 0.7 });
    const fruitM3 = lam2(null, "#7ac74a", { rough: 0.7 });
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
    // a distant hill: layered green cone with a lighter cap
    const hill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 8), hillM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(rad * 0.45, h * 0.4, 8), leafM2);
      cap.position.y = h * 0.8; cap.castShadow = true; g.add(cap);
      return g;
    };
    // Mount Agung far behind the village set: a big blue cone
    const agung = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(24, 30, 8), hillFarM);
      cone.position.y = 15; g.add(cone);
      return g;
    };
    // a palm tree: tall trunk + radiating fronds (never a flat circle)
    const palmTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.22 * s, 5.5 * s, 7), trunkM);
      trunk.position.y = 2.75 * s; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 7; i++) {
        const frond = new T.Mesh(new T.BoxGeometry(0.28 * s, 0.06 * s, 2.6 * s), i % 2 ? palmM : leafM2);
        const a = (i / 7) * Math.PI * 2;
        frond.position.set(Math.cos(a) * 1.1 * s, 5.6 * s, Math.sin(a) * 1.1 * s);
        frond.rotation.y = -a; frond.rotation.x = 0.35; frond.castShadow = true; g.add(frond);
      }
      const nuts = new T.Mesh(new T.SphereGeometry(0.28 * s, 8, 6), fruitM1);
      nuts.position.y = 5.3 * s; nuts.castShadow = true; g.add(nuts);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a frangipani tree: trunk + white/pink flower clusters
    const frangipaniTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.26 * s, 1.8 * s, 7), trunkM);
      trunk.position.y = 0.9 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.6 * s, 2.2 * s, 8), frangM1);
      c1.position.y = 2.6 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(1.25 * s, 1.9 * s, 8), frangM2);
      c2.position.y = 3.8 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.85 * s, 1.5 * s, 8), frangM1);
      c3.position.y = 4.9 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // a Balinese house: brick base + plaster body + thatched gable roof
    const baliHouse = (parent: THREE.Object3D, x: number, z: number, w = 6, s = 1, wall = wallM) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(brickM, w, 0.9, 4.2, 0, 0.45, 0, g);
      box(wall, w, 2.2, 4.0, 0, 2.0, 0, g);
      const roofShape = new T.Shape();
      roofShape.moveTo(-3.4, 0); roofShape.lineTo(3.4, 0); roofShape.lineTo(0, 2.0); roofShape.closePath();
      const roofGeo = new T.ExtrudeGeometry(roofShape, { depth: w + 0.8, bevelEnabled: false });
      roofGeo.translate(0, 0, -(w + 0.8) / 2);
      const rf = new T.Mesh(roofGeo, thatchM);
      rf.rotation.y = Math.PI / 2;
      rf.position.set(0, 3.1, 0); rf.castShadow = true; g.add(rf);
      // door + windows on the front face
      box(darkM, 0.9, 1.7, 0.1, -w / 2 + 1.2, 1.75, 2.02, g);
      for (const wx of [-w / 2 + 3.0, w / 2 - 1.2]) {
        box(darkM, 1.1, 0.9, 0.08, wx, 2.5, 2.02, g);
        box(whiteM, 1.2, 0.08, 0.06, wx, 2.98, 2.04, g);
      }
      return g;
    };
    // THE BALE (shots 1-3): an open ceremony pavilion —
    // four wooden columns + a raised stone platform
    // + a thatched pyramid roof. A full 3D building,
    // never a flat backdrop.
    const bale = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 7.0, 0.4, 5.0, 0, 0.2, 0, g);
      box(polengM, 7.0, 0.12, 5.0, 0, 0.45, 0, g);
      for (const [sx, sz] of [[-3.1, -2.1], [3.1, -2.1], [-3.1, 2.1], [3.1, 2.1]] as const) {
        const col = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 3.6, 8), columnM);
        col.position.set(sx, 2.2, sz); col.castShadow = true; g.add(col);
      }
      const roof = new T.Mesh(new T.ConeGeometry(5.4, 2.6, 4), thatchM);
      roof.position.y = 5.2; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const finial = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), goldM);
      finial.position.y = 6.6; g.add(finial);
      return g;
    };
    // THE GIANT FANG (shot 1): a HUGE white fang on
    // the bale platform — stacked tapering cones,
    // slightly curved, glossy white with a gold
    // base ring. It IS the frame.
    const giantFang = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.CylinderGeometry(0.95, 1.1, 0.25, 14), goldM);
      base.position.y = 0.12; base.castShadow = true; g.add(base);
      const lower = new T.Mesh(new T.CylinderGeometry(0.62, 0.95, 1.6, 12), fangM);
      lower.position.y = 1.0; lower.rotation.z = -0.1; lower.castShadow = true; g.add(lower);
      const mid = new T.Mesh(new T.CylinderGeometry(0.32, 0.62, 1.4, 12), fangM);
      mid.position.set(0.16, 2.35, 0); mid.rotation.z = -0.22; mid.castShadow = true; g.add(mid);
      const tip = new T.Mesh(new T.ConeGeometry(0.32, 1.1, 12), fangM);
      tip.position.set(0.48, 3.5, 0); tip.rotation.z = -0.35; tip.castShadow = true; g.add(tip);
      return g;
    };
    // THE FILING BED (shots 2-3): a low decorated bed —
    // wooden frame + white-gold cloth + pillows, on
    // the bale platform. The teenager SITS on it
    // (cast mode "sit", sprite base at bed top).
    const filingBed = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.25, 1.0, 0, 0.35, 0, g);
      box(whiteM, 2.1, 0.12, 0.95, 0, 0.52, 0, g);
      box(goldM, 2.15, 0.06, 0.06, 0, 0.5, 0.5, g);
      const pil1 = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), whiteM);
      pil1.scale.set(1.4, 0.6, 1); pil1.position.set(-0.7, 0.65, 0); pil1.castShadow = true; g.add(pil1);
      const pil2 = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), frangM2);
      pil2.scale.set(1.4, 0.6, 1); pil2.position.set(0.7, 0.65, 0); pil2.castShadow = true; g.add(pil2);
      for (const lx of [-1.0, 1.0]) box(poleM, 0.08, 0.35, 0.08, lx, 0.17, 0, g);
      return g;
    };
    // THE KIKIR (shots 1-3): the sangging's file —
    // a steel blade + wooden handle, held at the
    // sangging's raised hand (story FILE_SPOTS).
    // In shot 1 it SAWS back and forth (driver).
    const kikir = (parent: THREE.Object3D, x: number, z: number, saw = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const blade = new T.Mesh(new T.BoxGeometry(0.09, 0.95, 0.03), steelM);
      blade.position.y = 1.85; blade.rotation.z = 0.25; blade.castShadow = true; g.add(blade);
      const handle = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 0.35, 8), woodM);
      handle.position.set(0.12, 1.35, 0); handle.rotation.z = 0.25; handle.castShadow = true; g.add(handle);
      if (saw) this.drivers.push({ g, bx: x, mode: "sine", span: 0.3, speed: 2.4, ph: 0 });
      return g;
    };
    // THE BANTEN TOWER (shot 4): a tiered offering —
    // stacked trays with fruit spheres + frangipani
    // flowers on top, on the sesajen table.
    const bantenTower = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const t1 = new T.Mesh(new T.CylinderGeometry(0.65, 0.65, 0.14, 12), goldM);
      t1.position.y = 1.1; t1.castShadow = true; g.add(t1);
      const t2 = new T.Mesh(new T.CylinderGeometry(0.48, 0.48, 0.12, 12), goldM);
      t2.position.y = 1.35; t2.castShadow = true; g.add(t2);
      const t3 = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.12, 12), goldM);
      t3.position.y = 1.58; t3.castShadow = true; g.add(t3);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fr = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), i % 3 === 0 ? fruitM1 : i % 3 === 1 ? fruitM2 : fruitM3);
        fr.position.set(Math.cos(a) * 0.42, 1.24, Math.sin(a) * 0.42); fr.castShadow = true; g.add(fr);
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const fl = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), i % 2 ? frangM1 : frangM2);
        fl.position.set(Math.cos(a) * 0.26, 1.7, Math.sin(a) * 0.26); fl.castShadow = true; g.add(fl);
      }
      return g;
    };
    // THE SESAJEN TABLE (shot 4): a long table with
    // a white cloth, plates, flower vases and
    // incense sticks with smoke wisps.
    const sesajenTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(whiteM, 6.5, 0.12, 1.4, 0, 0.95, 0, g);
      box(whiteM, 6.5, 0.9, 1.3, 0, 0.45, 0, g);
      box(polengM, 6.5, 0.06, 1.42, 0, 1.02, 0, g);
      for (let i = 0; i < 5; i++) {
        const plate = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.04, 12), whiteM);
        plate.position.set(-2.6 + i * 1.3, 1.06, 0.45); g.add(plate);
      }
      for (const vx of [-2.2, 2.2]) {
        const vase = new T.Mesh(new T.CylinderGeometry(0.12, 0.15, 0.4, 8), redM);
        vase.position.set(vx, 1.25, 0); vase.castShadow = true; g.add(vase);
        const bloom = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), frangM1);
        bloom.position.set(vx, 1.55, 0); bloom.castShadow = true; g.add(bloom);
      }
      // incense sticks + smoke wisps (thin white cylinders, translucent)
      for (const ix of [-1.4, 1.4]) {
        const stick = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.5, 6), darkM);
        stick.position.set(ix, 1.3, -0.3); g.add(stick);
        const tip = new T.Mesh(new T.SphereGeometry(0.035, 6, 4), new T.MeshBasicMaterial({ color: "#ff9a3a" }));
        tip.position.set(ix, 1.56, -0.3); g.add(tip);
        const wisp = new T.Mesh(new T.CylinderGeometry(0.03, 0.09, 0.9, 6), new T.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 }));
        wisp.position.set(ix, 2.0, -0.3); g.add(wisp);
      }
      return g;
    };
    // THE TOOTH ROW (shot 5): SIX small white teeth
    // in a row on a poleng cloth — the visual for
    // the Sad Ripu, the six enemies within.
    const toothRow = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(polengM, 3.4, 0.1, 1.0, 0, 0.55, 0, g);
      box(woodM, 3.4, 0.5, 0.9, 0, 0.25, 0, g);
      for (let i = 0; i < 6; i++) {
        const tooth = new T.Mesh(new T.ConeGeometry(0.16, 0.5, 8), fangM);
        tooth.position.set(-1.25 + i * 0.5, 0.85, 0); tooth.rotation.x = Math.PI; tooth.castShadow = true; g.add(tooth);
        this.bobs.push({ g: tooth, by: 0.85, ph: i * 1.1, amp: 0.03, rate: 1.4 });
      }
      return g;
    };
    // THE PURA (shot 6): the family temple — a stone
    // base + a split gate (candi bentar, two halves)
    // + a three-tier meru roof. A full 3D shrine,
    // never a flat backdrop.
    const pura = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 10, 0.5, 4.0, 0, 0.25, 0, g);
      // split gate: two mirrored halves with a gap in the middle
      for (const sx of [-1.6, 1.6]) {
        const half = new T.Mesh(new T.BoxGeometry(1.6, 3.4, 1.2), brickM);
        half.position.set(sx, 2.2, 0); half.castShadow = true; g.add(half);
        const cap = new T.Mesh(new T.ConeGeometry(1.0, 1.0, 4), stoneM);
        cap.position.set(sx, 4.4, 0); cap.rotation.y = Math.PI / 4; cap.castShadow = true; g.add(cap);
      }
      // meru: three shrinking thatched tiers on a stone plinth
      box(stoneM, 3.0, 0.8, 2.4, 0, 0.9, -1.2, g);
      for (let i = 0; i < 3; i++) {
        const w = 3.2 - i * 0.8;
        const tier = new T.Mesh(new T.ConeGeometry(w * 0.75, 1.0, 4), thatchM);
        tier.position.set(0, 2.0 + i * 0.95, -1.2); tier.rotation.y = Math.PI / 4; tier.castShadow = true; g.add(tier);
      }
      const finial = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), goldM);
      finial.position.set(0, 5.0, -1.2); g.add(finial);
      return g;
    };
    // RICE TERRACES (shot 7): layered green steps
    // behind the village — stacked boxes with
    // decreasing depth, bright green.
    const riceTerraces = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 5; i++) {
        box(i % 2 ? terraceM : leafM2, 26 - i * 3, 0.9, 2.2, 0, 0.45 + i * 0.9, -i * 2.4, g);
      }
      return g;
    };
    // a janur stand (shots 1-3): a pedestal + a green
    // coconut-leaf fan decoration
    const janurStand = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const ped = new T.Mesh(new T.CylinderGeometry(0.14, 0.2, 0.9, 8), columnM);
      ped.position.y = 0.45; ped.castShadow = true; g.add(ped);
      const fan = new T.Mesh(new T.ConeGeometry(0.55, 1.1, 6), leafM2);
      fan.position.y = 1.3; fan.castShadow = true; g.add(fan);
      return g;
    };
    // a park bench (shot 7): seat + back + legs
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 1.8, 0.12, 0.5, 0, 0.45, 0, g);
      box(woodM, 1.8, 0.6, 0.1, 0, 0.8, -0.25, g);
      for (const lx of [-0.8, 0.8]) box(stoneM, 0.08, 0.45, 0.08, lx, 0.22, 0, g);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // paved courtyard + the grass band behind the actors
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), paveM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const lawn = new T.Mesh(new T.PlaneGeometry(30, 7), grassM);
      lawn.rotation.x = -Math.PI / 2; lawn.position.set(cx, 0.01, -14); lawn.receiveShadow = true; g.add(lawn);
      // hills + trees behind EVERY set
      hill(g, cx - 16, -52, 16, 12);
      hill(g, cx + 14, -56, 19, 14);
      hill(g, cx + 28, -48, 12, 10);
      palmTree(g, cx - 11, -30, 1.4);
      palmTree(g, cx + 12, -32, 1.6);
      frangipaniTree(g, cx - 13, -24, 1.3);
      frangipaniTree(g, cx + 13, -26, 1.2);

      if (si === 0) {
        // THE CEREMONY BALE (hook): the bale
        // behind, the GIANT fang (scale 2.2 — it
        // IS the frame) on its platform, the
        // kikir sawing at the sangging's hand
        // (FILE_SPOTS[0] = sangging +0.44 x),
        // janur stands flanking the bale
        bale(g, cx, -20);
        box(whiteM, 4.0, 0.3, 2.0, cx, 0.15, -12, g);
        giantFang(g, cx, -12, 2.2, 0.3);
        const [fx, fz] = FILE_SPOTS[0];
        kikir(g, cx + fx, fz, true);
        janurStand(g, cx - 2.6, -11.5); janurStand(g, cx + 2.6, -11.5);
        palmTree(g, cx - 9.5, -20, 1.5);
        palmTree(g, cx + 10, -22, 1.4);
      }
      if (si === 1) {
        // THE FAMILY COMPOUND: the bale + the
        // filing bed with the teenager (cast:
        // cx-0.5, z -10), the kikir in the
        // sangging's raised hand (FILE_SPOTS[1])
        bale(g, cx, -20);
        filingBed(g, cx - 0.5, -10);
        const [fx, fz] = FILE_SPOTS[1];
        kikir(g, cx + fx, fz, false);
        janurStand(g, cx - 2.6, -10.5); janurStand(g, cx + 2.6, -10.5);
        baliHouse(g, cx - 7.5, -20, 6, 1.0, wallPinkM);
        palmTree(g, cx + 10, -22, 1.4);
      }
      if (si === 2) {
        // THE FILING (close-up): the bed up close
        // — the teenager sitting on it, the kikir
        // between the sangging and the teenager
        // (FILE_SPOTS[2]), the bale behind
        bale(g, cx, -24);
        filingBed(g, cx - 0.5, -10);
        const [fx, fz] = FILE_SPOTS[2];
        kikir(g, cx + fx, fz, false);
        janurStand(g, cx - 2.6, -10.5); janurStand(g, cx + 2.6, -10.5);
        palmTree(g, cx - 9.5, -20, 1.5);
        palmTree(g, cx + 10, -22, 1.4);
      }
      if (si === 3) {
        // THE OFFERINGS: the long sesajen table
        // with the tiered banten tower, houses +
        // frangipani behind
        sesajenTable(g, cx, -11);
        bantenTower(g, cx, -11);
        baliHouse(g, cx - 7.5, -20, 6, 1.0, wallPinkM);
        baliHouse(g, cx + 7.0, -22, 6, 1.0, wallM);
        frangipaniTree(g, cx - 9.5, -19, 1.3);
        frangipaniTree(g, cx + 9.0, -20, 1.2);
      }
      if (si === 4) {
        // SAD RIPU: the six-tooth row on its
        // poleng cloth, the bale behind, the
        // sangging pointing at each tooth
        bale(g, cx, -20);
        toothRow(g, cx, -10);
        baliHouse(g, cx - 8.5, -24, 6, 1.0, wallPinkM);
        baliHouse(g, cx + 8.0, -26, 6, 1.0, wallM);
        palmTree(g, cx - 10, -26, 1.4);
        frangipaniTree(g, cx + 11, -27, 1.3);
      }
      if (si === 5) {
        // THE FAMILY TEMPLE (golden evening):
        // the pura with its split gate + meru,
        // incense on a small table, flower pots
        pura(g, cx, -14);
        box(woodM, 5.0, 0.2, 2.0, cx, 0.1, -11.5, g);
        box(woodM, 0.9, 0.9, 0.9, cx - 1.8, 0.55, -10.5, g);
        for (let i = 0; i < 3; i++) {
          const fr = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), i % 2 ? fruitM1 : fruitM2);
          fr.position.set(cx - 2.0 + i * 0.22, 1.12, -10.5); fr.castShadow = true; g.add(fr);
        }
        const bloom0 = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), frangM2);
        bloom0.position.set(cx - 1.8, 1.25, -10.5); bloom0.castShadow = true; g.add(bloom0);
        const pot1 = new T.Mesh(new T.CylinderGeometry(0.25, 0.2, 0.4, 8), redM);
        pot1.position.set(cx - 3.4, 0.2, -11.0); pot1.castShadow = true; g.add(pot1);
        const bloom1 = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), frangM1);
        bloom1.position.set(cx - 3.4, 0.65, -11.0); bloom1.castShadow = true; g.add(bloom1);
        palmTree(g, cx - 9.0, -20, 1.4);
        frangipaniTree(g, cx + 9.5, -21, 1.3);
      }
      if (si === 6) {
        // THE VILLAGE (sunrise): rice terraces
        // behind, the bench, snowy houses replaced
        // by Bali houses, Mount Agung far behind
        riceTerraces(g, cx, -38);
        bench(g, cx + 1.3, -8.2);
        baliHouse(g, cx - 7.5, -20, 6, 1.0, wallPinkM);
        baliHouse(g, cx + 7.0, -22, 6, 1.0, wallM);
        pura(g, cx + 12, -26);
        palmTree(g, cx - 9.5, -18, 1.5);
        palmTree(g, cx + 9.5, -19, 1.4);
        palmTree(g, cx - 12, -26, 1.6);
        agung(g, cx + 34, -95);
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
    // drifting frangipani petals (white/pink dots, tropical air)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#f2b8c8" : "#ffffff", transparent: true, depthWrite: false, opacity: 0.75 });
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
    // frangipani petals drift and fall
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
    // trees + frangipani sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // the six Sad Ripu teeth gently bob (never frozen props)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    // the kikir saws back and forth on the giant fang (shot 1)
    for (const d of this.drivers) {
      if (d.mode === "sine") d.g.position.x = d.bx + Math.sin(tt * d.speed + d.ph) * d.span;
      else d.g.position.x = d.bx + (((tt * d.speed + d.ph) % d.span) - d.span / 2);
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
