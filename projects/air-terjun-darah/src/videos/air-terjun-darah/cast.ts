// The cast of the Air Terjun Darah frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — gaping at
// the giant red falls, trekking the ice valley,
// staring into the trapped ancient lake, watching
// the brine get sampled at the crack, and jumping
// back as the rust blooms on white snow. The
// GUIDE is an Antarctic researcher — red parka,
// dark cap — who explains, scoops the sample and
// pours the proof. Guest cast: a PHOTOGRAPHER
// with a tripod, and waddling PENGUINS crossing
// the snow. NO claim boards anywhere: the facts
// ride on the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards shaded
// by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, PHOTO_POS, TREK_HERO, TREK_FRIEND, TREK_GUIDE, CR_GUIDE, CR_HERO, CR_FRIEND, LK_GUIDE, LK_HERO, LK_FRIEND, RS_GUIDE, RS_HERO, RS_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "adHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "adFriend" };
// GUIDE: an Antarctic researcher — red expedition parka, dark cap.
const GUIDE: Who = { i: 87, o: { jacket: "#c22f2f", pants: "#33383f", boots: "#3a2a1c", hat: "cap", cap: "#37414f" }, okey: "adGuide" };
// PHOTO: the guest photographer — khaki vest, dark cap.
const PHOTO: Who = { i: 111, o: { jacket: "#b8a888", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#2e3440", skin: "#c98d64" }, okey: "adPhoto" };

// ---------------- bespoke drawings ----------------
/** The photographer's tripod + camera: three legs
 *  splayed, a boxy camera with a lens cylinder on
 *  top. 220x260. */
export const drawTripod = (p: Pen) => {
  p.line([[110, 96], [58, 246]], "#2e3440", 11);
  p.line([[110, 96], [110, 250]], "#2e3440", 11);
  p.line([[110, 96], [164, 246]], "#2e3440", 11);
  p.line([[84, 168], [138, 168]], "#454c58", 7);
  p.poly([[92, 66], [128, 66], [128, 98], [92, 98]], "#454c58", 4);
  p.poly([[66, 30], [154, 30], [154, 72], [66, 72]], "#22262e", 5);
  p.poly([[72, 36], [96, 36], [96, 48], [72, 48]], "#8a939e", 0);
  p.ell(132, 51, 13, 13, "#101318", 3);
  p.ell(132, 51, 7, 7, "#7fb8d8", 0);
  p.dot(129, 47, 2.5, "#ffffff");
  p.dot(146, 38, 3.5, "#d23c2a");
};
/** A waddling penguin in the 600x1000 design
 *  space (feet at y≈965): black body, white belly,
 *  orange beak + feet, flippers swinging with the
 *  waddle phase ph 0..1. */
export const drawPenguin = (ph: number) => (p: Pen) => {
  const sw = Math.sin(ph * Math.PI * 2);
  const liftL = Math.max(0, sw) * 16, liftR = Math.max(0, -sw) * 16;
  // feet
  p.ell(258, 962 - liftL, 34, 11, "#e8862a", 3);
  p.ell(342, 962 - liftR, 34, 11, "#e8862a", 3);
  // flippers (swing opposite)
  p.ell(178, 700 + sw * 14, 26, 92, "#22242c", 4);
  p.ell(422, 700 - sw * 14, 26, 92, "#22242c", 4);
  // body + belly
  p.ell(300, 690, 128, 252, "#22242c", 6);
  p.ell(300, 730, 84, 196, "#f7f5ef", 0);
  // head: white face patch, eyes, beak
  p.ell(300, 452, 62, 48, "#f7f5ef", 0);
  p.dot(276, 446, 7, "#14161c");
  p.dot(324, 446, 7, "#14161c");
  p.poly([[300, 486], [282, 464], [318, 464]], "#e8862a", 2);
};
/** The sample jar: a glass bottle of red brine
 *  with a steel cap. 160x220. */
export const drawJar = (p: Pen) => {
  p.poly([[52, 58], [108, 58], [108, 196], [52, 196]], "rgba(190,225,245,0.55)", 5);
  p.poly([[56, 96], [104, 96], [104, 192], [56, 192]], "#a52812", 0);
  p.poly([[56, 96], [104, 96], [104, 112], [56, 112]], "#c8451f", 0);
  p.poly([[48, 34], [112, 34], [112, 58], [48, 58]], "#8a939e", 4);
  p.line([[62, 70], [62, 180]], "rgba(255,255,255,0.65)", 5, false);
};
/** The pour: a tilted jar at top, a red stream
 *  falling and splashing at the bottom. 200x300. */
export const drawPour = (p: Pen) => {
  // the stream: a tapered red ribbon + streaks
  p.poly([[88, 66], [104, 66], [112, 252], [80, 252]], "rgba(165,36,18,0.92)", 0);
  p.line([[92, 80], [88, 240]], "rgba(255,170,120,0.5)", 4, false);
  p.line([[102, 80], [106, 240]], "rgba(70,10,4,0.4)", 4, false);
  // splash crown at the base
  for (let i = 0; i < 7; i++) {
    const x = 62 + i * 13, y = 252 - ((i * 37) % 22);
    p.dot(x, y, 4.5, "rgba(190,50,22,0.9)");
  }
  p.ell(96, 262, 44, 9, "rgba(165,36,18,0.85)", 0);
  // the tilted jar, mouth down-left at the top
  p.poly([[66, 8], [118, 26], [104, 74], [54, 56]], "rgba(190,225,245,0.6)", 5);
  p.poly([[62, 22], [104, 36], [98, 62], [58, 48]], "#a52812", 0);
  p.poly([[58, 2], [124, 22], [118, 36], [54, 16]], "#8a939e", 4);
};
/** Warm spray sparkles bursting at the falls
 *  base: tiny star motes, phase 0..1. 240x240, soft. */
export const drawSparkleWarm = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 3 === 0 ? "255,246,205" : "255,176,140";
    p.ell(x, y, r, r, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.1, y], [x + r * 2.1, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 2.1], [x, y + r * 2.1]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
/** Golden microbe sparkles swirling in the dark
 *  brine: tiny star motes, phase 0..1. 240x240, soft. */
export const drawSparkle = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 4 === 0 ? "255,246,205" : "178,255,158";
    p.ell(x, y, r, r, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.1, y], [x + r * 2.1, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 2.1], [x, y + r * 2.1]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
const sparkleWarm = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.35 + seed * 0.23) % 1, 20);
  const w = 2.6 * big;
  out.fx.push({ key: `sparkW|${ph}`, cw: 240, ch: 240, draw: drawSparkleWarm(ph), x, y, z, w, h: w, soft: true });
};
const sparkle = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.35 + seed * 0.23) % 1, 20);
  const w = 2.6 * big;
  out.fx.push({ key: `spark|${ph}`, cw: 240, ch: 240, draw: drawSparkle(ph), x, y, z, w, h: w, soft: true });
};
/** a penguin place: waddle roll + foot phase from tt */
const penguin = (cam: CamInfo, x: number, y: number, z: number, tt: number, seed: number, scale = 0.62): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.7, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.55 + seed * 0.37) % 1, 24);
  const roll = q(Math.sin(tt * 3.4 + seed * 2.0) * 0.07, 40);
  return { key: `P|${ph}`, x, y, z, scale, roll, draw: drawPenguin(ph), size: [w, h, k] };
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
    // HOOK: the giant red falls fills the frame
    // behind — bursting from the crack, spray
    // flying at its base; the trio stand small on
    // the snow at its side: the researcher
    // explains, the hero points up in shock, the
    // friend gapes; two penguins stroll across
    // the mid-ground.
    sparkleWarm(out, 0, 1.4, -12.0, tt, 2, 1.25);
    sparkleWarm(out, 2.0, 0.7, -11.2, tt + 0.5, 6, 0.8);
    out.places.push(penguin(cam, -4.6 + 1.8 * u, 0, -10.5, tt, 3));
    out.places.push(penguin(cam, 4.8 - 1.6 * u, 0, -11.0, tt, 8));
    blob(out, -4.6 + 1.8 * u, 0, -10.5, 0.62); blob(out, 4.8 - 1.6 * u, 0, -11.0, 0.62);
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], GUIDE_POS[1] + stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.72 + 0.14 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], stamp(tt, 1) * 0.6, HERO_SPOT[2],
      { mode: "stand", phase: ph, expr: u < 0.42 ? "nervous" : u < 0.72 ? "shock" : "grin", blink: lidAt(tt, 41), wave: u >= 0.4 ? q(0.88 + 0.08 * Math.sin(tt * 2.2), 30) : undefined }, 1, u >= 0.42 ? 0.16 : 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], stamp(tt, 2) * 0.6, FRIEND_SPOT[2],
      { mode: "stand", phase: (ph + 0.5) % 1, expr: u < 0.42 ? "nervous" : u < 0.72 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: u >= 0.55 ? q(0.55 + 0.2 * Math.sin(tt * 2.4 + 1), 30) : undefined }, 1, u >= 0.42 ? 0.16 : 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, HERO_SPOT[2]); blob(out, FRIEND_SPOT[0], 0, FRIEND_SPOT[2]);
  }

  if (id === 2) {
    // THE VALLEY: the trio treks the snowfield
    // toward the far glacier tongue with its red
    // streak; the researcher strides ahead
    // pointing, the duo hurry after through the
    // blowing snow; two penguins watch them pass.
    const gx = TREK_GUIDE[0] + 1.3 * u, hx = TREK_HERO[0] + 1.3 * u, fx2 = TREK_FRIEND[0] + 1.3 * u;
    out.places.push(penguin(cam, -25.2, 0, -6.4, tt, 5, 0.7));
    out.places.push(penguin(cam, -23.9, 0, -7.2, tt, 9, 0.62));
    blob(out, -25.2, 0, -6.4, 0.7); blob(out, -23.9, 0, -7.2, 0.62);
    out.places.push(person(cam, GUIDE, gx, TREK_GUIDE[1] + stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.28 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, hx, TREK_HERO[1] + stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: u < 0.5 ? "neutral" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, TREK_FRIEND[1] + stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, gx, TREK_GUIDE[1], TREK_GUIDE[2]); blob(out, hx, TREK_HERO[1], TREK_HERO[2]); blob(out, fx2, TREK_FRIEND[1], TREK_FRIEND[2]);
  }

  if (id === 3) {
    // THE TRAPPED LAKE: inside the blue ice cave —
    // the trio stand at the shore of the dark red
    // brine lake sealed under the ice; the
    // researcher points across the ancient water;
    // faint glows drift in it (the microbes, seen
    // close in shot 5).
    sparkle(out, 60, 1.0, -10.8, tt, 2, 1.1);
    sparkle(out, 58.2, 0.6, -9.6, tt + 0.5, 6, 0.7);
    out.places.push(person(cam, GUIDE, LK_GUIDE[0], stamp(tt, 3) * 0.5, LK_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.62 + 0.28 * Math.sin(tt * 2.0), 30) }));
    out.places.push(person(cam, HERO, LK_HERO[0], stamp(tt, 1) * 0.5, LK_HERO[2],
      { mode: "stand", expr: u < 0.45 ? "shock" : "grin", blink: lidAt(tt, 41), headTilt: q(0.24 * Math.sin(tt * 1.2), 30), wave: q(0.55 + 0.25 * Math.sin(tt * 2.2), 30) }, 1, 0.08));
    out.places.push(person(cam, FRIEND, LK_FRIEND[0], stamp(tt, 2) * 0.5, LK_FRIEND[2],
      { mode: "stand", expr: u < 0.45 ? "shock" : "laugh", blink: lidAt(tt, 63), headTilt: q(-0.24 * Math.sin(tt * 1.4), 30) }, 1, 0.08));
    blob(out, LK_GUIDE[0], 0, LK_GUIDE[2]); blob(out, LK_HERO[0], 0, LK_HERO[2]); blob(out, LK_FRIEND[0], 0, LK_FRIEND[2]);
  }

  if (id === 4) {
    // THE CRACK: close on the glacier face — the
    // researcher kneels by the seeping crack,
    // scoops brine into the sample jar and lifts
    // it to the light; the hero leans right in;
    // the friend hovers with a notebook wave.
    sparkleWarm(out, 30, 0.8, -11.6, tt, 3, 0.8);
    out.fx.push({ key: "jar", cw: 160, ch: 220, draw: drawJar, x: CR_GUIDE[0] - 0.55, y: 0.55 + 0.1 * Math.sin(tt * 3.0), z: CR_GUIDE[2] + 0.7, w: 0.42, h: 0.58 });
    out.places.push(person(cam, GUIDE, CR_GUIDE[0], stamp(tt, 3) * 0.5, CR_GUIDE[2],
      { mode: "stand", expr: u < 0.4 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.38 + 0.16 * Math.sin(tt * 3.0), 30) }));
    out.places.push(person(cam, HERO, CR_HERO[0], stamp(tt, 1) * 0.5, CR_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.5 + 0.2 * Math.sin(tt * 2.2), 30) }, 1, 0.18));
    out.places.push(person(cam, FRIEND, CR_FRIEND[0], stamp(tt, 2) * 0.5, CR_FRIEND[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 63), wave: q(0.3 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, 0.1));
    blob(out, CR_GUIDE[0], 0, CR_GUIDE[2]); blob(out, CR_HERO[0], 0, CR_HERO[2]); blob(out, CR_FRIEND[0], 0, CR_FRIEND[2]);
  }

  if (id === 5) {
    // THE MICROBES: the cave again, closer over
    // the lake — golden-green motes swirl alive
    // in the dark red water all around the shore;
    // the trio crane in, pointing at the living
    // sparkles.
    sparkle(out, 60, 1.2, -10.4, tt, 4, 1.35);
    sparkle(out, 58.6, 0.7, -9.2, tt + 0.4, 7, 0.85);
    sparkle(out, 61.8, 0.9, -11.4, tt + 0.7, 9, 0.9);
    out.places.push(person(cam, GUIDE, LK_GUIDE[0], stamp(tt, 3) * 0.5, LK_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.7 + 0.2 * Math.sin(tt * 2.0), 30) }, 1, 0.1));
    out.places.push(person(cam, HERO, LK_HERO[0], stamp(tt, 1) * 0.5, LK_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.6 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, 0.12));
    out.places.push(person(cam, FRIEND, LK_FRIEND[0], stamp(tt, 2) * 0.5, LK_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.6 + 1), 30) }, 1, 0.12));
    blob(out, LK_GUIDE[0], 0, LK_GUIDE[2]); blob(out, LK_HERO[0], 0, LK_HERO[2]); blob(out, LK_FRIEND[0], 0, LK_FRIEND[2]);
  }

  if (id === 6) {
    // THE RUST: on the white snowfield the
    // researcher pours the jar onto pure white
    // snow — the red stain blooms across it in
    // the world; the duo jump back as it spreads,
    // then crack up: it is only rust.
    const back = smooth(clamp01((u - 0.28) / 0.3));
    const hx = RS_HERO[0] + 0.5 * back, fx2 = RS_FRIEND[0] + 0.35 * back;
    if (u >= 0.16 && u <= 0.8) {
      out.fx.push({ key: "pour", cw: 200, ch: 300, draw: drawPour, x: RS_GUIDE[0] + 0.62, y: 1.0, z: RS_GUIDE[2] - 0.7, w: 0.85, h: 1.28 });
    } else {
      out.fx.push({ key: "jar", cw: 160, ch: 220, draw: drawJar, x: RS_GUIDE[0] + 0.6, y: 0.55 + 0.08 * Math.sin(tt * 2.4), z: RS_GUIDE[2] + 0.6, w: 0.42, h: 0.58 });
    }
    out.places.push(person(cam, GUIDE, RS_GUIDE[0], stamp(tt, 3) * 0.5, RS_GUIDE[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "grin", blink: lidAt(tt, 87), wave: q(0.86 + 0.06 * Math.sin(tt * 1.8), 30) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1) * 0.6, RS_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "nervous" : u < 0.62 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }, 1, 0.06));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2) * 0.6, RS_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "nervous" : u < 0.62 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6 + 1), 30) }, 1, 0.06));
    blob(out, RS_GUIDE[0], 0, RS_GUIDE[2]); blob(out, hx, 0, RS_HERO[2]); blob(out, fx2, 0, RS_FRIEND[2]);
  }

  if (id === 7) {
    // PUNCHLINE + LOOP: the full falls wide — the
    // photographer fires away on the tripod, the
    // duo laugh and wave out in front of the red
    // cascade, a penguin crosses the snow; the
    // camera pulls back — loop to shot 1.
    sparkleWarm(out, 0, 1.3, -12.0, tt, 5, 1.1);
    out.places.push(penguin(cam, -6.5 + 11 * u, 0, -7.6, tt, 4));
    blob(out, -6.5 + 11 * u, 0, -7.6, 0.62);
    out.fx.push({ key: "tripod", cw: 220, ch: 260, draw: drawTripod, x: PHOTO_POS[0] - 0.45, y: 0.02, z: PHOTO_POS[2] + 0.85, w: 0.95, h: 1.12 });
    out.places.push(person(cam, PHOTO, PHOTO_POS[0], stamp(tt, 6) * 0.4, PHOTO_POS[2],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 111), wave: q(0.3 + 0.1 * Math.sin(tt * 1.8), 30) }, 0.98, 0.1));
    blob(out, PHOTO_POS[0], 0, PHOTO_POS[2], 0.98);
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.32 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], stamp(tt, 1) * 0.6, HERO_SPOT[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.55 + 0.4 * Math.sin(tt * 4.2), 30) }, 1, 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], stamp(tt, 2) * 0.6, FRIEND_SPOT[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.4 * Math.sin(tt * 4.2 + 1), 30) }, 1, 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]); blob(out, HERO_SPOT[0], 0, HERO_SPOT[2]); blob(out, FRIEND_SPOT[0], 0, FRIEND_SPOT[2]);
  }

  return out;
};
