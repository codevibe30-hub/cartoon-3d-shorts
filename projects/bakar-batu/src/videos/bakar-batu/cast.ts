// The cast of the Bakar Batu frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — marching up
// to a great fire of glowing river stones, trekking
// the green highland valley with a Papuan elder,
// watching him stack stones into the flames, laying
// those glowing stones into a leaf-lined earth pit,
// covering the food with leaves (no pot at all!),
// feasting with the whole village, and opening the
// pit in a burst of steam to eat golden roasted
// sweet potatoes. The ELDER is a Papuan highland
// elder — terracotta shirt, grey hair, deep brown
// skin. NO claim boards anywhere: the facts ride on
// the VO, the subtitles and the action. Pool
// machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, FIRE_POS, ELDER_POS, HERO_SPOT, FRIEND_SPOT, PIT_A, TREK_HERO, TREK_FRIEND, TREK_ELDER, FIRE2_POS, FIRE2_ELDER, WATCH_HERO, WATCH_FRIEND, PIT_POS, PIT_ELDER, PIT_HERO, PIT_FRIEND, FEAST_POS, FEAST_ELDER, FEAST_HERO, FEAST_FRIEND } from "./story";
import { rng } from "./paint";
import type { LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; pitch?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3; dir?: THREE.Vector3 };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

// ---------------- life: blinks ----------------
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, pitch = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed };
  const key = `F|${who.okey}|${fkey(f2)}|${q(pitch, 24)}`;
  return { key, x, y, z, scale, pitch, draw: (p) => bodyFront(p, who.o, f2), size: [w, h, k] };
};

// ---------------- contact blobs ----------------
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], storm: [0.2, 0.21, 0.33], night: [0.13, 0.16, 0.3] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME !== "golden") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- our people ----------------
// HERO: the narrator — teal jacket, white cap (series continuity).
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "bbHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbFriend" };
// ELDER: a Papuan highland elder — terracotta shirt, grey hair, deep brown skin.
const ELDER: Who = { i: 87, o: { jacket: "#b5502e", pants: "#4a3626", boots: "#3a2a1c", hat: "hair", hair: "#e8e4da", skin: "#7c4f2a" }, okey: "bbElder" };
// VILLAGERS: the feast crowd — varied shirts and skin tones.
const VILLAGERS: Who[] = [
  { i: 101, o: { jacket: "#c0392b", pants: "#333a45", boots: "#2a2a2e", hat: "hair", hair: "#1c1c22", skin: "#8a5a33" }, okey: "bbV1" },
  { i: 113, o: { jacket: "#2e7d4f", pants: "#3a3f35", boots: "#3a2a1c", hat: "hair", hair: "#14141a", skin: "#6e4525" }, okey: "bbV2" },
  { i: 127, o: { jacket: "#7a4a9e", pants: "#33303e", boots: "#2a2a2e", hat: "hair", hair: "#20202a", skin: "#a9713f" }, okey: "bbV3" },
  { i: 131, o: { jacket: "#d96c2c", pants: "#454036", boots: "#3a2a1c", hat: "hair", hair: "#181820", skin: "#7c4f2a" }, okey: "bbV4" },
  { i: 139, o: { jacket: "#3868b0", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#23232c", skin: "#8a5a33" }, okey: "bbV5" },
  { i: 149, o: { jacket: "#8a7a1e", pants: "#3d3a2c", boots: "#33241a", hat: "hair", hair: "#101016", skin: "#5f3d20" }, okey: "bbV6" },
];

// ---------------- bespoke drawings ----------------
/** A roasted sweet potato (ubi bakar): golden-brown
 *  skin, a split end showing the soft orange flesh.
 *  300x300. */
export const drawUbi = (p: Pen) => {
  p.ell(150, 165, 108, 60, "#a8622a", 8, 0, 360, -14);
  p.ell(150, 158, 96, 48, "#c97b2e", 0, 0, 360, -14);
  p.ell(228, 128, 30, 22, "#e8a83e", 5, 0, 360, -14);
  p.ell(228, 128, 18, 12, "#f4c95e", 0, 0, 360, -14);
  p.ell(110, 138, 26, 10, "rgba(255,220,160,0.5)", 0, 0, 360, -14);
  p.stroke([[70, 190], [110, 200]], 5, "#7c4a1a");
  p.stroke([[150, 205], [185, 196]], 5, "#7c4a1a");
};
/** A leaf-wrapped food parcel: a green banana-leaf
 *  bundle with vein lines and a fibre tie. 360x280. */
export const drawParcel = (p: Pen) => {
  p.ell(180, 150, 140, 92, "#3f7d2e", 8);
  p.ell(180, 138, 118, 74, "#4c9140", 0);
  for (let i = -2; i <= 2; i++) p.stroke([[180 + i * 46, 78], [180 + i * 58, 222]], 5, "#2c5a1f");
  p.stroke([[52, 150], [308, 150]], 9, "#d9c98a");
  p.stroke([[180, 62], [180, 240]], 7, "#d9c98a");
  p.ell(150, 112, 30, 12, "rgba(220,255,190,0.35)", 0, 0, 360, -18);
};
/** One glowing hot stone: dark grey rock with bright
 *  orange cracks of heat. 240x200. */
export const drawHotStone = (p: Pen) => {
  p.poly([[40, 150], [55, 80], [110, 45], [175, 55], [205, 105], [190, 155], [110, 172]], "#5d6167", 7);
  p.poly([[55, 80], [110, 45], [150, 70], [110, 105], [70, 115]], "#74787e", 0);
  p.stroke([[70, 120], [115, 95], [160, 118]], 8, "#ff7a26");
  p.stroke([[115, 95], [128, 140]], 7, "#ffa03c");
  p.ell(118, 100, 26, 14, "rgba(255,140,50,0.45)", 0);
};
/** An empty cooking pot, dark iron — the gag prop of
 *  shot 5: flipped upside down, never used. 360x300. */
export const drawPot = (p: Pen) => {
  p.poly([[70, 110], [290, 110], [268, 235], [92, 235]], "#3a3f46", 9);
  p.poly([[70, 110], [290, 110], [282, 138], [78, 138]], "#565d66", 0);
  p.ell(180, 108, 112, 20, "#23262b", 6);
  p.stroke([[52, 118], [70, 112]], 12, "#23262b");
  p.stroke([[308, 118], [290, 112]], 12, "#23262b");
  p.ell(140, 180, 20, 30, "rgba(255,255,255,0.14)", 0);
};
/** The covered pit mound: a dome of big green leaves
 *  with hot stones peeking on top. 460x320. */
export const drawMound = (p: Pen) => {
  p.ell(230, 235, 215, 95, "#3a7029", 8);
  p.ell(230, 215, 185, 80, "#477f31", 0);
  for (let i = -3; i <= 3; i++) p.stroke([[230 + i * 52, 152], [230 + i * 66, 268]], 6, "#2c5a1f");
  for (let i = -2; i <= 2; i++) p.stroke([[70 + (i + 2) * 80, 268], [52 + (i + 2) * 84, 300]], 7, "#2c5a1f");
  p.ell(160, 148, 34, 20, "#5d6167", 5);
  p.ell(160, 146, 20, 10, "#ff7a26", 0);
  p.ell(268, 138, 30, 18, "#5d6167", 5);
  p.ell(268, 136, 17, 9, "#ffa03c", 0);
  p.ell(215, 128, 24, 14, "#74787e", 5);
};
/** A big fan leaf (banana leaf) for fanning the
 *  fire in shot 3. 300x360. */
export const drawFanLeaf = (p: Pen) => {
  p.poly([[150, 20], [235, 90], [250, 230], [185, 320], [150, 340], [115, 320], [50, 230], [65, 90]], "#3f7d2e", 8);
  p.poly([[150, 20], [235, 90], [228, 200], [150, 300]], "#4c9140", 0);
  p.stroke([[150, 30], [150, 330]], 7, "#2c5a1f");
  for (let i = 0; i < 4; i++) { p.stroke([[150, 90 + i * 55], [225, 110 + i * 52]], 4, "#2c5a1f"); p.stroke([[150, 90 + i * 55], [75, 110 + i * 52]], 4, "#2c5a1f"); }
};
/** A dancing flame; ph in 0..1 flickers its height
 *  and lean. 300x420. */
export const drawFlame = (ph: number, seed: number) => (p: Pen) => {
  const lean = Math.sin(ph * Math.PI * 2 + seed * 2.4) * 16;
  const tall = 1 + 0.13 * Math.sin(ph * Math.PI * 4 + seed * 1.7);
  const tipY = 400 - 330 * tall;
  p.poly([[150 + lean, tipY], [212, 190], [228, 300], [196, 392], [104, 392], [72, 300], [88, 190]], "#e8641c", 0);
  p.poly([[150 + lean * 0.6, tipY + 120 * tall], [188, 240], [198, 320], [178, 390], [122, 390], [102, 320], [112, 240]], "#f49c1e", 0);
  p.ell(150, 348, 34, 44, "#ffd94d", 0);
  p.ell(150, 366, 18, 24, "#fff3b0", 0);
};
/** Rising steam; cyc in 0..1 lifts and fades three
 *  soft puffs. 300x420. */
export const drawSteam = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (cyc + i / 3) % 1;
    const yy = 390 - u * 300, rr = 26 + u * 62;
    const a = 0.5 * Math.sin(Math.PI * u);
    p.ell(150 + Math.sin(u * 5 + i * 2.1) * 34, yy, rr, rr * 0.78, `rgba(245,248,250,${a.toFixed(3)})`, 0);
  }
};
/** One rising ember spark; cyc in 0..1. 120x300. */
export const drawSpark = (cyc: number) => (p: Pen) => {
  const yy = 280 - cyc * 240, a = Math.max(0, 0.95 * (1 - cyc * 0.8));
  p.ell(60 + Math.sin(cyc * 9) * 14, yy, 15, 15, `rgba(255,122,38,${(a * 0.4).toFixed(3)})`, 0);
  p.ell(60 + Math.sin(cyc * 9) * 14, yy, 6, 6, `rgba(255,190,80,${a.toFixed(3)})`, 0);
};
const flame = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = (tt * 2.3 + seed * 0.77) % 1;
  const w = 0.9 * big;
  out.fx.push({ key: `flame|${q(ph, 24)}|${seed}`, cw: 300, ch: 420, draw: drawFlame(q(ph, 24), seed), x, y: y + w * 0.62, z, w, h: w * 1.4, soft: true });
};
const steam = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.3 + seed * 0.41) % 1;
  const w = 0.95 * big;
  out.fx.push({ key: `steam|${q(cyc, 20)}`, cw: 300, ch: 420, draw: drawSteam(q(cyc, 20)), x, y: y + w * 0.66, z, w, h: w * 1.4, soft: true });
};
const spark = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.55 + seed * 0.63) % 1;
  const w = 0.16 * big;
  out.fx.push({ key: `spark|${q(cyc, 20)}`, cw: 120, ch: 300, draw: drawSpark(q(cyc, 20)), x, y: y + w * 1.1, z, w, h: w * 2.5, soft: true });
};
/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const ph = (tt * 1.9) % 1; // marching phase

  if (id === 1) {
    // HOOK: the great stone fire — flames dancing
    // over the glowing river stones since frame 0;
    // the elder tends the fire; the duo march in,
    // stop, and gape at the glowing stones.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    out.places.push(person(cam, ELDER, ELDER_POS[0], stamp(tt, 3) * 0.5, ELDER_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.42 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "nervous", blink: lidAt(tt, 41), wave: u >= 0.45 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "grin", blink: lidAt(tt, 63) }));
    blob(out, ELDER_POS[0], 0, ELDER_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
    flame(out, FIRE_POS[0] - 0.55, 0.55, FIRE_POS[2] + 0.9, tt, 1, 1.5);
    flame(out, FIRE_POS[0] + 0.15, 0.55, FIRE_POS[2] + 1.0, tt, 2, 1.9);
    flame(out, FIRE_POS[0] + 0.8, 0.55, FIRE_POS[2] + 0.9, tt, 3, 1.3);
    spark(out, FIRE_POS[0] - 0.3, 1.6, FIRE_POS[2] + 1.0, tt, 1, 1.4);
    spark(out, FIRE_POS[0] + 0.5, 1.8, FIRE_POS[2] + 1.0, tt, 2, 1.4);
    spark(out, FIRE_POS[0] + 0.1, 1.4, FIRE_POS[2] + 1.0, tt, 3, 1.2);
  }

  if (id === 2) {
    // THE VALLEY TREK: the elder leads the duo along
    // the dirt path through the gardens toward the
    // feast ground, honai huts behind them.
    const hx = TREK_HERO[0] - 1.1 + 2.2 * u, fx2 = TREK_FRIEND[0] - 1.1 + 2.2 * u, kx = TREK_ELDER[0] - 1.1 + 2.2 * u;
    out.places.push(person(cam, ELDER, kx, stamp(tt, 3), TREK_ELDER[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63) }));
    blob(out, kx, 0, TREK_ELDER[2]); blob(out, hx, 0, TREK_HERO[2]); blob(out, fx2, 0, TREK_FRIEND[2]);
  }

  if (id === 3) {
    // THE HEATING: close on the second fire — the
    // elder stacks river stones into the flames, the
    // stones glow orange; the friend fans the fire
    // with a big leaf until it roars; the hero points
    // at the glowing pile, amazed.
    out.places.push(person(cam, ELDER, FIRE2_ELDER[0], stamp(tt, 3) * 0.5, FIRE2_ELDER[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.44 * Math.sin(tt * 3.8), 30) }));
    out.places.push(person(cam, HERO, WATCH_HERO[0], stamp(tt, 1) * 0.5, WATCH_HERO[2],
      { mode: "stand", expr: u < 0.35 ? "nervous" : u > 0.8 ? "grin" : "shock", blink: lidAt(tt, 41), wave: u > 0.5 ? q(0.55 + 0.2 * Math.sin(tt * 2.4), 30) : undefined }));
    out.places.push(person(cam, FRIEND, WATCH_FRIEND[0], stamp(tt, 2) * 0.5, WATCH_FRIEND[2],
      { mode: "stand", expr: u < 0.35 ? "nervous" : u > 0.8 ? "laugh" : "shock", blink: lidAt(tt, 63), wave: q(0.5 + 0.45 * Math.sin(tt * 7.0), 30) }));
    blob(out, FIRE2_ELDER[0], 0, FIRE2_ELDER[2]); blob(out, WATCH_HERO[0], 0, WATCH_HERO[2]); blob(out, WATCH_FRIEND[0], 0, WATCH_FRIEND[2]);
    flame(out, FIRE2_POS[0] - 0.55, 0.55, FIRE2_POS[2] + 0.9, tt, 4, 1.5);
    flame(out, FIRE2_POS[0] + 0.15, 0.55, FIRE2_POS[2] + 1.0, tt, 5, 1.9);
    flame(out, FIRE2_POS[0] + 0.8, 0.55, FIRE2_POS[2] + 0.9, tt, 6, 1.3);
    spark(out, FIRE2_POS[0] + 0.2, 1.7, FIRE2_POS[2] + 1.0, tt, 4, 1.4);
    spark(out, FIRE2_POS[0] - 0.4, 1.5, FIRE2_POS[2] + 1.0, tt, 5, 1.2);
    out.fx.push({ key: "fanleaf", cw: 300, ch: 360, draw: drawFanLeaf, x: WATCH_FRIEND[0] - 0.48, y: 1.12 + 0.05 * Math.sin(tt * 7.0), z: WATCH_FRIEND[2] + 0.42, w: 0.62, h: 0.74, rot: 0.35 * Math.sin(tt * 7.0) });
  }

  if (id === 4) {
    // THE PIT: the leaf-lined earth pit — the elder
    // and hero lay glowing stones into the pit, the
    // friend covers them with leaf parcels of food;
    // thin steam starts to curl up.
    out.places.push(person(cam, ELDER, PIT_ELDER[0], stamp(tt, 3) * 0.5, PIT_ELDER[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.44 * Math.sin(tt * 3.6), 30) }));
    out.places.push(person(cam, HERO, PIT_HERO[0], stamp(tt, 1) * 0.5, PIT_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "nervous" : "grin", blink: lidAt(tt, 41), wave: q(0.5 + 0.4 * Math.sin(tt * 3.2 + 1), 30) }));
    out.places.push(person(cam, FRIEND, PIT_FRIEND[0], stamp(tt, 2) * 0.5, PIT_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "neutral" : "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.36 * Math.sin(tt * 2.8 + 2), 30) }));
    blob(out, PIT_ELDER[0], 0, PIT_ELDER[2]); blob(out, PIT_HERO[0], 0, PIT_HERO[2]); blob(out, PIT_FRIEND[0], 0, PIT_FRIEND[2]);
    if (u > 0.22) out.fx.push({ key: "hotstone", cw: 240, ch: 200, draw: drawHotStone, x: PIT_POS[0] - 0.55, y: 0.34, z: PIT_POS[2] + 1.0, w: 0.62, h: 0.52 });
    if (u > 0.42) out.fx.push({ key: "hotstone", cw: 240, ch: 200, draw: drawHotStone, x: PIT_POS[0] + 0.2, y: 0.36, z: PIT_POS[2] + 1.15, w: 0.66, h: 0.55 });
    if (u > 0.6) out.fx.push({ key: "hotstone", cw: 240, ch: 200, draw: drawHotStone, x: PIT_POS[0] + 0.85, y: 0.33, z: PIT_POS[2] + 0.95, w: 0.58, h: 0.48 });
    if (u > 0.52) out.fx.push({ key: "parcel", cw: 360, ch: 280, draw: drawParcel, x: PIT_POS[0] - 0.3, y: 0.62, z: PIT_POS[2] + 1.05, w: 0.8, h: 0.62 });
    if (u > 0.7) out.fx.push({ key: "parcel", cw: 360, ch: 280, draw: drawParcel, x: PIT_POS[0] + 0.55, y: 0.64, z: PIT_POS[2] + 1.2, w: 0.84, h: 0.65 });
    if (u > 0.45) { steam(out, PIT_POS[0] - 0.2, 0.5, PIT_POS[2] + 1.0, tt, 1, 0.8); steam(out, PIT_POS[0] + 0.5, 0.5, PIT_POS[2] + 1.1, tt, 2, 0.7); }
  }

  if (id === 5) {
    // NO POT AT ALL: the pit is now a leaf mound
    // with hot stones on top, steam curling out; the
    // trio pat it down, then the hero holds up an
    // empty pot, flips it upside down — not needed!
    // — and everyone laughs.
    out.places.push(person(cam, ELDER, PIT_ELDER[0], stamp(tt, 3) * 0.5, PIT_ELDER[2],
      { mode: "stand", expr: u > 0.6 ? "laugh" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.3 * Math.sin(tt * 2.4), 30) }));
    out.places.push(person(cam, HERO, PIT_HERO[0], stamp(tt, 1) * 0.5, PIT_HERO[2],
      { mode: "stand", expr: u > 0.6 ? "laugh" : "grin", blink: lidAt(tt, 41), headTilt: 0.05 * Math.sin(tt * 1.6) }));
    out.places.push(person(cam, FRIEND, PIT_FRIEND[0], stamp(tt, 2) * 0.5, PIT_FRIEND[2],
      { mode: "stand", expr: u > 0.6 ? "laugh" : "smile", blink: lidAt(tt, 63), wave: u > 0.5 ? q(0.55 + 0.25 * Math.sin(tt * 2.6), 30) : undefined }));
    blob(out, PIT_ELDER[0], 0, PIT_ELDER[2]); blob(out, PIT_HERO[0], 0, PIT_HERO[2]); blob(out, PIT_FRIEND[0], 0, PIT_FRIEND[2]);
    out.fx.push({ key: "mound", cw: 460, ch: 320, draw: drawMound, x: PIT_POS[0] + 0.1, y: 0.52, z: PIT_POS[2] + 1.05, w: 2.5, h: 1.74 });
    steam(out, PIT_POS[0] - 0.4, 0.9, PIT_POS[2] + 1.0, tt, 3, 1.0);
    steam(out, PIT_POS[0] + 0.6, 0.9, PIT_POS[2] + 1.1, tt, 4, 0.9);
    if (u > 0.4) out.fx.push({ key: "pot", cw: 360, ch: 300, draw: drawPot, x: PIT_HERO[0] + 0.5, y: 1.12 + 0.04 * Math.sin(tt * 3.0), z: PIT_HERO[2] + 0.4, w: 0.78, h: 0.65, rot: u > 0.55 ? 2.75 + 0.15 * Math.sin(tt * 3.0) : 0.12 });
  }

  if (id === 6) {
    // THE FEAST (re-hook): the whole village circles
    // the great leaf mat — everyone bobbing, waving,
    // carrying parcels; the elder raises his arms
    // and tells of the thousands of years; the duo
    // cheer along.
    out.places.push(person(cam, ELDER, FEAST_ELDER[0], stamp(tt, 3) * 0.5, FEAST_ELDER[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.38 * Math.sin(tt * 2.8), 30) }));
    out.places.push(person(cam, HERO, FEAST_HERO[0], stamp(tt, 1) * 0.5, FEAST_HERO[2],
      { mode: "stand", expr: u > 0.5 ? "laugh" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.35 * Math.sin(tt * 3.4 + 1), 30) }));
    out.places.push(person(cam, FRIEND, FEAST_FRIEND[0], stamp(tt, 2) * 0.5, FEAST_FRIEND[2],
      { mode: "stand", expr: u > 0.5 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.35 * Math.sin(tt * 3.4 + 2), 30) }));
    blob(out, FEAST_ELDER[0], 0, FEAST_ELDER[2]); blob(out, FEAST_HERO[0], 0, FEAST_HERO[2]); blob(out, FEAST_FRIEND[0], 0, FEAST_FRIEND[2]);
    const arc: [number, number][] = [[45.6, -14.6], [46.7, -15.9], [48.1, -16.6], [49.9, -16.6], [51.3, -15.9], [52.4, -14.6]];
    arc.forEach(([vx, vz], i) => {
      const v = VILLAGERS[i];
      out.places.push(person(cam, v, vx, stamp(tt, 11 + i * 7), vz,
        { mode: "stand", expr: i % 3 === 0 ? "laugh" : i % 3 === 1 ? "grin" : "smile", blink: lidAt(tt, v.i), wave: q(0.55 + 0.35 * Math.sin(tt * (2.6 + i * 0.3) + i * 1.3), 30) }));
      blob(out, vx, 0, vz);
    });
    out.fx.push({ key: "parcel", cw: 360, ch: 280, draw: drawParcel, x: FEAST_POS[0] - 1.2, y: 0.3, z: FEAST_POS[2] + 1.6, w: 0.85, h: 0.66 });
    out.fx.push({ key: "parcel", cw: 360, ch: 280, draw: drawParcel, x: FEAST_POS[0] + 1.3, y: 0.3, z: FEAST_POS[2] + 1.6, w: 0.85, h: 0.66 });
    out.fx.push({ key: "ubi", cw: 300, ch: 300, draw: drawUbi, x: FEAST_POS[0] + 0.05, y: 0.32, z: FEAST_POS[2] + 1.75, w: 0.7, h: 0.7 });
  }

  if (id === 7) {
    // THE OPENING + PUNCHLINE: back at the great
    // fire — the pit beside it is opened in a burst
    // of steam, golden ubi inside; the duo lean in,
    // grab one each, blow on it and bite in delight,
    // then back away waving as the camera pulls out
    // to the shot-1 framing.
    const bow = u < 0.38;
    const back = smooth(clamp01((u - 0.38) / 0.5));
    const hx = -0.6 + (HERO_SPOT[0] + 0.6) * back, hz = -9.9 + (HERO_SPOT[2] + 9.9) * back;
    // Same fix as Mumi Papua round 4 / Socotra shot
    // 7: the friend ends at x=+0.3, NOT
    // FRIEND_SPOT[0]=-0.5 — mid pull-back the friend
    // must stay inside the portrait half-FOV
    // (~14.3 deg); at +0.3 the max off-axis is
    // ~9.5 deg, so the duo stay whole.
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.5 + (FRIEND_END_X7 - 1.5) * back, fz = -10.3 + (FRIEND_SPOT[2] + 10.3) * back;
    out.places.push(person(cam, ELDER, -2.2, stamp(tt, 3) * 0.5, -14.2,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, bow ? 0 : stamp(tt, 1) * 0.6, hz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2) % 1, expr: bow ? "grin" : u > 0.75 ? "laugh" : "smile", blink: lidAt(tt, 41), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, bow ? 0.45 : 0));
    out.places.push(person(cam, FRIEND, fx2, bow ? 0 : stamp(tt, 2) * 0.6, fz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: bow ? "grin" : u > 0.75 ? "laugh" : "smile", blink: lidAt(tt, 63), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, bow ? 0.45 : 0));
    blob(out, -2.2, 0, -14.2);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
    // the opened pit steams hard while the duo lean in
    if (u < 0.62) { steam(out, PIT_A[0] - 0.3, 0.45, PIT_A[2] + 0.7, tt, 5, 1.5); steam(out, PIT_A[0] + 0.5, 0.45, PIT_A[2] + 0.8, tt, 6, 1.3); }
    else steam(out, PIT_A[0], 0.45, PIT_A[2] + 0.7, tt, 5, 0.9);
    // an ubi in each hand once they straighten up
    if (!bow) {
      out.fx.push({ key: "ubi", cw: 300, ch: 300, draw: drawUbi, x: hx + 0.42, y: 1.06 + stamp(tt, 1) * 0.6, z: hz + 0.38, w: 0.52, h: 0.52 });
      out.fx.push({ key: "ubi", cw: 300, ch: 300, draw: drawUbi, x: fx2 - 0.42, y: 1.06 + stamp(tt, 2) * 0.6, z: fz + 0.38, w: 0.52, h: 0.52 });
    }
    // the great fire is down to warm embers now
    flame(out, FIRE_POS[0] - 0.3, 0.5, FIRE_POS[2] + 0.95, tt, 7, 0.85);
    flame(out, FIRE_POS[0] + 0.45, 0.5, FIRE_POS[2] + 0.95, tt, 8, 0.7);
    spark(out, FIRE_POS[0] + 0.1, 1.2, FIRE_POS[2] + 1.0, tt, 6, 1.1);
  }

  return out;
};
