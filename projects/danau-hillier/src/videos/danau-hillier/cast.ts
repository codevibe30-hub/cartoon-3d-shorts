// The cast of the Danau Hillier frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — gaping at
// the giant pink lake, walking the strip between
// pink lake and blue ocean, watching the bottle
// test prove the pink is permanent, pointing at
// the pigment microbes, and splashing in the
// shallows when the salty water proves safe. The
// GUIDE is a park ranger — green shirt, straw
// cap — who scoops the sample and lifts the salt.
// Guest cast: a PHOTOGRAPHER with a tripod, and
// hopping KANGAROOS crossing the shore. NO claim
// boards anywhere: the facts ride on the VO, the
// subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards shaded
// by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, PHOTO_POS, STP_GUIDE, STP_HERO, STP_FRIEND, BT_GUIDE, BT_HERO, BT_FRIEND, MB_GUIDE, MB_HERO, MB_FRIEND, SL_GUIDE, SL_HERO, SL_FRIEND, SWIM_GUIDE, SWIM_HERO, SWIM_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "hlHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "hlFriend" };
// GUIDE: a park ranger — green field shirt, straw cap.
const GUIDE: Who = { i: 87, o: { jacket: "#3f7a4e", pants: "#5a5142", boots: "#3a2a1c", hat: "cap", cap: "#c9b458" }, okey: "hlGuide" };
// PHOTO: the guest photographer — khaki vest, dark cap.
const PHOTO: Who = { i: 111, o: { jacket: "#b8a888", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#2e3440", skin: "#c98d64" }, okey: "hlPhoto" };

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
/** A hopping kangaroo in the 600x1000 design
 *  space (feet at y≈965): tawny body leaning
 *  forward, long ears, a sweeping tail, big hind
 *  feet tucking with the hop phase ph 0..1. */
export const drawKangaroo = (ph: number) => (p: Pen) => {
  const sw = Math.sin(ph * Math.PI * 2);
  const liftN = Math.max(0, sw) * 30, liftF = Math.max(0, -sw) * 30;
  const BODY = "#bb9259", DARK = "#9a7443", BELLY = "#e8d3a8";
  // tail sweeping back to the ground
  p.line([[262, 780], [170, 880], [92, 946]], BODY, 36);
  // far leg + foot
  p.ell(296, 852 - liftF * 0.4, 32, 74, DARK, 4, 0, 360, 0.15);
  p.ell(322, 950 - liftF, 62, 13, DARK, 3);
  // body leaning forward + pale belly
  p.ell(330, 668, 104, 164, BODY, 6, 0, 360, -0.32);
  p.ell(366, 706, 60, 112, BELLY, 0, 0, 360, -0.32);
  p.arc(352, 742, 44, 52, 300, 130, 5, DARK);
  // little forearm
  p.ell(398, 690, 19, 52, BODY, 4, 0, 360, 0.5);
  // ears
  p.poly([[380, 384], [368, 288], [394, 278], [404, 372]], BODY, 4);
  p.poly([[386, 362], [382, 306], [394, 300], [398, 356]], "#d9a08a", 0);
  p.poly([[420, 376], [426, 280], [450, 292], [438, 370]], BODY, 4);
  p.poly([[428, 354], [432, 300], [444, 306], [436, 350]], "#d9a08a", 0);
  // head + snout + eye
  p.ell(410, 420, 57, 50, BODY, 5, 0, 360, 0.2);
  p.ell(456, 448, 31, 22, BELLY, 3, 0, 360, 0.2);
  p.dot(478, 440, 6.5, "#14161c");
  p.dot(420, 408, 7.5, "#14161c");
  p.dot(423, 405, 2.5, "#ffffff");
  // near thigh + big foot
  p.ell(332, 828 - liftN * 0.4, 42, 92, BODY, 5, 0, 360, 0.15);
  p.ell(368, 952 - liftN, 80, 14, BODY, 4);
};
/** The sample bottle: a glass jar of PINK lake
 *  water with a steel cap — still pink in the
 *  bottle. 160x220. */
export const drawJarPink = (p: Pen) => {
  p.poly([[52, 58], [108, 58], [108, 196], [52, 196]], "rgba(190,225,245,0.55)", 5);
  p.poly([[56, 96], [104, 96], [104, 192], [56, 192]], "#ef6fae", 0);
  p.poly([[56, 96], [104, 96], [104, 112], [56, 112]], "#f78fb8", 0);
  p.poly([[48, 34], [112, 34], [112, 58], [48, 58]], "#8a939e", 4);
  p.line([[62, 70], [62, 180]], "rgba(255,255,255,0.65)", 5, false);
};
/** A chunk of salt crust: a white crystal cluster
 *  with sparkle facets. 200x200. */
export const drawSalt = (p: Pen) => {
  p.poly([[30, 150], [52, 84], [96, 52], [142, 66], [170, 118], [158, 152]], "#f7f4ea", 6);
  p.poly([[52, 84], [96, 52], [100, 118], [66, 138]], "#ffffff", 3);
  p.poly([[100, 118], [96, 52], [142, 66], [150, 128]], "#eae6d6", 3);
  p.poly([[66, 138], [100, 118], [150, 128], [132, 152], [84, 154]], "#e2ddca", 3);
  p.dot(84, 84, 4, "#ffffff"); p.dot(128, 96, 3.4, "#ffffff"); p.dot(104, 140, 3, "#ffffff");
  p.line([[74, 66], [74, 84]], "#ffffff", 3.4, false);
  p.line([[65, 75], [83, 75]], "#ffffff", 3.4, false);
  p.line([[140, 82], [140, 98]], "#ffffff", 3, false);
  p.line([[132, 90], [148, 90]], "#ffffff", 3, false);
};
/** A carrot: the pigment family's most famous
 *  member, held up for comparison. 120x220. */
export const drawCarrot = (p: Pen) => {
  p.line([[60, 62], [48, 22]], "#4d8f3f", 9, false);
  p.line([[60, 62], [62, 14]], "#5da34c", 9, false);
  p.line([[60, 62], [76, 24]], "#4d8f3f", 9, false);
  p.poly([[38, 58], [84, 58], [66, 196], [56, 196]], "#ef7d1a", 5);
  p.line([[46, 96], [66, 96]], "#c85f0e", 5, false);
  p.line([[50, 132], [68, 132]], "#c85f0e", 5, false);
  p.line([[54, 164], [66, 164]], "#c85f0e", 4, false);
};
/** A splash burst: droplet arcs flying up and a
 *  foam crown at the base, phase 0..1. 240x240,
 *  soft. */
export const drawSplash = (ph: number) => (p: Pen) => {
  const a = (0.35 + 0.55 * Math.sin(Math.PI * Math.min(1, ph * 1.2))).toFixed(3);
  for (let i = 0; i < 9; i++) {
    const t = i / 8, ang = -Math.PI * (0.18 + 0.64 * t);
    const reach = (0.45 + 0.55 * Math.sin(Math.PI * ph)) * (58 + (i % 3) * 22);
    const x = 120 + Math.cos(ang) * reach, y = 196 + Math.sin(ang) * reach * 1.25 - ph * 18;
    p.ell(x, y, 6.5, 8.5, `rgba(255,214,234,${a})`, 0);
    p.dot(x - 1.5, y - 2, 2, `rgba(255,255,255,${a})`);
  }
  p.ell(120, 208, 66, 13, `rgba(255,190,220,${a})`, 0);
  p.ell(120, 203, 40, 9, `rgba(255,255,255,${a})`, 0);
};
/** Pink sparkles shimmering on the lake: tiny
 *  star motes, phase 0..1. 240x240, soft. */
export const drawSparklePink = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 3 === 0 ? "255,246,205" : "255,178,214";
    p.ell(x, y, r, r, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.1, y], [x + r * 2.1, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 2.1], [x, y + r * 2.1]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
/** Golden-pink pigment sparkles swirling in the
 *  shallows: the microbes made visible, phase
 *  0..1. 240x240, soft. */
export const drawSparkleGold = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 4 === 0 ? "255,246,205" : i % 2 === 0 ? "255,178,120" : "255,150,190";
    p.ell(x, y, r, r, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.1, y], [x + r * 2.1, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 2.1], [x, y + r * 2.1]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
const sparklePink = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.35 + seed * 0.23) % 1, 20);
  const w = 2.6 * big;
  out.fx.push({ key: `sparkP|${ph}`, cw: 240, ch: 240, draw: drawSparklePink(ph), x, y, z, w, h: w, soft: true });
};
const sparkleGold = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.35 + seed * 0.23) % 1, 20);
  const w = 2.6 * big;
  out.fx.push({ key: `sparkG|${ph}`, cw: 240, ch: 240, draw: drawSparkleGold(ph), x, y, z, w, h: w, soft: true });
};
const splash = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.8 + seed * 0.29) % 1, 24);
  const w = 1.7 * big;
  out.fx.push({ key: `splash|${ph}`, cw: 240, ch: 240, draw: drawSplash(ph), x, y, z, w, h: w, soft: true });
};
/** a kangaroo place: hop bounce + leg phase from tt */
const kangaroo = (cam: CamInfo, x: number, y: number, z: number, tt: number, seed: number, scale = 0.95): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 0.9, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.5 + seed * 0.37) % 1, 24);
  const bounce = Math.abs(Math.sin(tt * 3.1 + seed * 2.0)) * 0.3;
  const pitch = q(Math.sin(tt * 3.1 + seed * 2.0) * 0.05, 40);
  return { key: `K|${ph}`, x, y: y + bounce, z, scale, pitch, draw: drawKangaroo(ph), size: [w, h, k] };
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
    // HOOK: the giant PINK lake fills the frame
    // behind — rippling back to the tree line, the
    // blue ocean strip at the horizon; the trio
    // stand small on the sand at its shore: the
    // ranger explains, the hero points up in
    // shock, the friend gapes; a kangaroo hops
    // across the mid-ground.
    sparklePink(out, 0, 1.3, -12.0, tt, 2, 1.25);
    sparklePink(out, 2.2, 0.7, -10.8, tt + 0.5, 6, 0.8);
    out.places.push(kangaroo(cam, -6.8 + 4.2 * u, 0, -9.5, tt, 3));
    blob(out, -6.8 + 4.2 * u, 0, -9.5, 0.95);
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
    // THE STRIP: the trio walks the narrow sand
    // strip — pink lake on the left, blue ocean
    // surf on the right; the ranger strides ahead
    // pointing to each side in turn; two wallabies
    // watch them pass from the scrub.
    const gx = STP_GUIDE[0] + 1.3 * u, hx = STP_HERO[0] + 1.3 * u, fx2 = STP_FRIEND[0] + 1.3 * u;
    out.places.push(kangaroo(cam, -25.2, 0, -6.4, tt, 5, 0.55));
    out.places.push(kangaroo(cam, -23.9, 0, -7.2, tt, 9, 0.48));
    blob(out, -25.2, 0, -6.4, 0.55); blob(out, -23.9, 0, -7.2, 0.48);
    out.places.push(person(cam, GUIDE, gx, STP_GUIDE[1] + stamp(tt, 3), STP_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.28 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, hx, STP_HERO[1] + stamp(tt, 1), STP_HERO[2], { mode: "march", phase: ph, expr: u < 0.5 ? "neutral" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, STP_FRIEND[1] + stamp(tt, 2), STP_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, gx, STP_GUIDE[1], STP_GUIDE[2]); blob(out, hx, STP_HERO[1], STP_HERO[2]); blob(out, fx2, STP_FRIEND[1], STP_FRIEND[2]);
  }

  if (id === 3) {
    // THE BOTTLE TEST: close at the shore — the
    // ranger scoops pink lake water into the glass
    // bottle and lifts it to the light: STILL
    // pink; the hero leans right in; the friend
    // hovers, amazed.
    sparklePink(out, 30, 0.9, -11.6, tt, 3, 0.8);
    out.fx.push({ key: "jarpink", cw: 160, ch: 220, draw: drawJarPink, x: BT_GUIDE[0] - 0.55, y: 0.55 + 0.1 * Math.sin(tt * 3.0), z: BT_GUIDE[2] + 0.7, w: 0.42, h: 0.58 });
    out.places.push(person(cam, GUIDE, BT_GUIDE[0], stamp(tt, 3) * 0.5, BT_GUIDE[2],
      { mode: "stand", expr: u < 0.4 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.38 + 0.16 * Math.sin(tt * 3.0), 30) }));
    out.places.push(person(cam, HERO, BT_HERO[0], stamp(tt, 1) * 0.5, BT_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.5 + 0.2 * Math.sin(tt * 2.2), 30) }, 1, 0.18));
    out.places.push(person(cam, FRIEND, BT_FRIEND[0], stamp(tt, 2) * 0.5, BT_FRIEND[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 63), wave: q(0.3 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, 0.1));
    blob(out, BT_GUIDE[0], 0, BT_GUIDE[2]); blob(out, BT_HERO[0], 0, BT_HERO[2]); blob(out, BT_FRIEND[0], 0, BT_FRIEND[2]);
  }

  if (id === 4) {
    // THE MICROBES: over the pink shallows —
    // golden-pink motes swirl alive in the water
    // all around the shore; the trio crane in,
    // pointing at the living sparkles; the friend
    // holds up a carrot: same pigment family!
    sparkleGold(out, 60, 1.2, -9.6, tt, 4, 1.35);
    sparkleGold(out, 58.4, 0.7, -8.6, tt + 0.4, 7, 0.85);
    sparkleGold(out, 61.9, 0.9, -10.6, tt + 0.7, 9, 0.9);
    out.fx.push({ key: "carrot", cw: 120, ch: 220, draw: drawCarrot, x: MB_FRIEND[0] - 0.58, y: 0.52 + 0.07 * Math.sin(tt * 2.6), z: MB_FRIEND[2] + 0.6, w: 0.3, h: 0.55 });
    out.places.push(person(cam, GUIDE, MB_GUIDE[0], stamp(tt, 3) * 0.5, MB_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.7 + 0.2 * Math.sin(tt * 2.0), 30) }, 1, 0.1));
    out.places.push(person(cam, HERO, MB_HERO[0], stamp(tt, 1) * 0.5, MB_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.6 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, 0.12));
    out.places.push(person(cam, FRIEND, MB_FRIEND[0], stamp(tt, 2) * 0.5, MB_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.6 + 1), 30) }, 1, 0.12));
    blob(out, MB_GUIDE[0], 0, MB_GUIDE[2]); blob(out, MB_HERO[0], 0, MB_HERO[2]); blob(out, MB_FRIEND[0], 0, MB_FRIEND[2]);
  }

  if (id === 5) {
    // THE SALT: on the white crust pans the
    // ranger lifts a chunk of salt crust high;
    // behind, the pink lake lies utterly empty —
    // no fish, no boats; the duo reel, then grin.
    sparklePink(out, 90, 0.5, -8.2, tt, 3, 0.7);
    out.fx.push({ key: "salt", cw: 200, ch: 200, draw: drawSalt, x: SL_GUIDE[0] + 0.62, y: 1.02 + 0.06 * Math.sin(tt * 2.2), z: SL_GUIDE[2] + 0.55, w: 0.58, h: 0.58 });
    out.places.push(person(cam, GUIDE, SL_GUIDE[0], stamp(tt, 3) * 0.5, SL_GUIDE[2],
      { mode: "stand", expr: u < 0.4 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.86 + 0.08 * Math.sin(tt * 1.9), 30) }));
    out.places.push(person(cam, HERO, SL_HERO[0], stamp(tt, 1) * 0.5, SL_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.5 + 0.2 * Math.sin(tt * 2.3), 30) }, 1, 0.08));
    out.places.push(person(cam, FRIEND, SL_FRIEND[0], stamp(tt, 2) * 0.5, SL_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 63), headTilt: q(-0.24 * Math.sin(tt * 1.4), 30) }, 1, 0.08));
    blob(out, SL_GUIDE[0], 0, SL_GUIDE[2]); blob(out, SL_HERO[0], 0, SL_HERO[2]); blob(out, SL_FRIEND[0], 0, SL_FRIEND[2]);
  }

  if (id === 6) {
    // THE SWIM TEST: at the set-A shallows the
    // friend splashes pink water at the hero; the
    // hero hops back, dips a toe, then bursts out
    // laughing — water this salty is still safe;
    // the ranger gives the big thumbs-up wave.
    const back = smooth(clamp01((u - 0.28) / 0.3));
    const hx = SWIM_HERO[0] + 0.5 * back;
    splash(out, SWIM_FRIEND[0] - 0.1, 0.32, SWIM_FRIEND[2] + 1.15, tt, 3, 1);
    splash(out, hx + 0.15, 0.28, SWIM_HERO[2] + 1.1, tt + 0.45, 8, 0.85);
    out.places.push(person(cam, GUIDE, SWIM_GUIDE[0], stamp(tt, 3) * 0.5, SWIM_GUIDE[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "grin", blink: lidAt(tt, 87), wave: q(0.88 + 0.06 * Math.sin(tt * 1.8), 30) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1) * 0.6, SWIM_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "nervous" : u < 0.62 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }, 1, 0.06));
    out.places.push(person(cam, FRIEND, SWIM_FRIEND[0], stamp(tt, 2) * 0.6, SWIM_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "grin" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.4 * Math.sin(tt * 5.0), 30) }, 1, 0.06));
    blob(out, SWIM_GUIDE[0], 0, SWIM_GUIDE[2]); blob(out, hx, 0, SWIM_HERO[2]); blob(out, SWIM_FRIEND[0], 0, SWIM_FRIEND[2]);
  }

  if (id === 7) {
    // PUNCHLINE + LOOP: the full lake wide — the
    // photographer fires away on the tripod, the
    // duo laugh and wave out in front of the pink
    // water, a kangaroo hops across the sand; the
    // camera pulls back — loop to shot 1.
    sparklePink(out, 0, 1.2, -12.0, tt, 5, 1.1);
    out.places.push(kangaroo(cam, -6.5 + 10 * u, 0, -7.6, tt, 4));
    blob(out, -6.5 + 10 * u, 0, -7.6, 0.95);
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
