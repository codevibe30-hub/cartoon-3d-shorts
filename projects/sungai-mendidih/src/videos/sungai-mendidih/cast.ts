// The cast of the Sungai Mendidih frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — marching in
// to the boiling river, trekking its bank, recoiling
// from the bubbling reach, baffled at the flat
// volcano-less horizon, tracing the earth's cracks,
// and watching a scientist measure the impossible
// water. The GUIDE is a local Amazon guide — olive
// jacket, dark cap. Guest cast: RUZO the scientist
// (khaki field shirt) with a long thermometer probe,
// and an Asháninka ELDER scattering petals on the
// far bank. The FROG and the BUTTERFLY are bespoke
// canvas drawings. NO claim boards anywhere: the
// facts ride on the VO, the subtitles and the
// action. Pool machinery as the house style: one
// canvas per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, TREK_GUIDE, DSP_GUIDE, DSP_HERO, DSP_FRIEND, VIEW_GUIDE, VIEW_HERO, VIEW_FRIEND, VENT_POS, VENT_GUIDE, VENT_HERO, VENT_FRIEND, LAB_GUIDE, LAB_HERO, LAB_FRIEND, RUZO_POS, ELDER_POS } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "sgHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "sgFriend" };
// GUIDE: a local Amazon guide — olive jacket, dark green cap.
const GUIDE: Who = { i: 87, o: { jacket: "#5a7038", pants: "#33383f", boots: "#3a2a1c", hat: "cap", cap: "#2e4a2a" }, okey: "sgGuide" };
// RUZO: the guest scientist — khaki field shirt, jungle hat colour cap.
const RUZO: Who = { i: 95, o: { jacket: "#ddd3ae", pants: "#6b5a43", boots: "#3a2a1c", hat: "cap", cap: "#8a7a52", skin: "#d9a878" }, okey: "sgRuzo" };
// ELDER: an Asháninka elder — terracotta tunic, grey hair.
const ELDER: Who = { i: 149, o: { jacket: "#a83c2a", pants: "#4a3220", boots: "#2a1c10", hat: "hair", hair: "#e8e8e8", skin: "#8a5a3a" }, okey: "sgElder" };
// Background travellers.
const TOUR1: Who = { i: 111, o: { jacket: "#d94f6a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#4a2c14", skin: "#c98d64" }, okey: "sgTour1" };
const TOUR3: Who = { i: 137, o: { jacket: "#3f8fb5", pants: "#33383f", boots: "#2a2a2e", hat: "cap", cap: "#e8e2d2", skin: "#8a5a3a" }, okey: "sgTour3" };

// ---------------- bespoke drawings ----------------
/** A bright green rainforest frog in profile,
 *  sitting pose, facing right — big eye bump, pale
 *  belly, folded hind leg. 300x220. */
export const drawFrog = (p: Pen) => {
  // hind leg folded under the body
  p.ell(96, 168, 52, 26, "#4c9330", 6);
  p.ell(96, 176, 40, 14, "#3c7526", 0);
  // body
  p.ell(150, 138, 66, 46, "#57a639", 7);
  p.ell(158, 152, 44, 30, "#c4e39b", 0);
  // head merged at the front
  p.ell(202, 112, 38, 30, "#57a639", 7);
  p.ell(196, 126, 26, 16, "#c4e39b", 0);
  // the big eye bump
  p.ell(210, 84, 15, 15, "#57a639", 6);
  p.ell(210, 84, 10, 10, "#f4f0dc", 0);
  p.ell(212, 84, 5.5, 6.5, "#241a12", 0);
  p.dot(214, 81, 2, "#ffffff");
  // mouth line + cheek smile
  p.arc(214, 118, 16, 10, 20, 150, 4);
  // front leg down to the rock
  p.line([[168, 168], [176, 196]], "#4c9330", 13);
  p.line([[176, 196], [192, 198]], "#4c9330", 10);
  // toe dots
  p.dot(120, 190, 4, "#3c7526"); p.dot(140, 194, 4, "#3c7526");
};
/** A butterfly veering over the water: two wing
 *  pairs flapping around a slim body; flap 0..1
 *  raises the wings. 200x160. */
export const drawButterfly = (flap: number) => (p: Pen) => {
  const lift = flap * 34;
  const wc = "#f2a03c", wc2 = "#e2574c";
  // far wings
  p.ell(64, 66 - lift * 0.7, 34, 20 - flap * 6, wc2, 4, 0, 360, -0.5 + flap * 0.5);
  p.ell(136, 66 - lift * 0.7, 34, 20 - flap * 6, wc2, 4, 0, 360, 0.5 - flap * 0.5);
  // near wings, big and bright
  p.ell(58, 84 - lift, 42, 26 - flap * 8, wc, 5, 0, 360, -0.4 + flap * 0.6);
  p.ell(142, 84 - lift, 42, 26 - flap * 8, wc, 5, 0, 360, 0.4 - flap * 0.6);
  p.dot(58, 84 - lift, 7, "#7a2c3a"); p.dot(142, 84 - lift, 7, "#7a2c3a");
  // body + head + antennae
  p.line([[100, 58], [100, 118]], "#33231a", 11);
  p.ell(100, 50, 10, 11, "#33231a", 0);
  p.stroke([[96, 44], [82, 26]], 3.5);
  p.stroke([[104, 44], [118, 26]], 3.5);
};
/** Ruzo's thermometer probe: a long steel rod with
 *  a red sensor tip and a little display box at the
 *  top. 60x260 (drawn vertical; the stage tilts it
 *  toward the water). */
export const drawProbe = (p: Pen) => {
  p.line([[30, 44], [30, 226]], "#d8dde2", 9);
  p.line([[30, 196], [30, 232]], "#d23c2a", 11);
  p.poly([[14, 6], [46, 6], [46, 46], [14, 46]], "#2e3440", 4);
  p.poly([[19, 12], [41, 12], [41, 32], [19, 32]], "#bfe8ef", 0);
  p.dot(30, 22, 3.5, "#d23c2a");
};
/** Flower petals drifting down from the elder's
 *  hand toward the sacred water; cyc 0..1. 240x240,
 *  soft. */
export const drawPetals = (cyc: number) => (p: Pen) => {
  const cols = ["#f2b8c6", "#f6e3ec", "#e88bb0", "#f9d976"];
  for (let i = 0; i < 14; i++) {
    const u = (cyc + i * 0.173) % 1;
    const x = 30 + ((i * 53) % 180) + Math.sin(u * 5 + i) * 10;
    const y = 20 + u * 190;
    const a = (0.55 * (1 - u * 0.5)).toFixed(3);
    void cols;
    p.ell(x, y, 9, 5.5, `rgba(242,184,198,${a})`, 0, 0, 360, i * 0.7 + u * 2);
  }
};
/** The cooked egg of the punchline: a cracked
 *  white egg, steam-ready, yolk peeking from the
 *  crack, one shell half beside it. 200x160. */
export const drawEgg = (p: Pen) => {
  // shell half on the ground
  p.ell(146, 128, 26, 14, "#f4efe2", 5, 180, 360);
  p.ell(146, 126, 20, 9, "#e8dfc8", 0, 180, 360);
  // the egg body, plump and glossy
  p.ell(88, 92, 44, 54, "#faf6ec", 6);
  p.ell(72, 62, 13, 20, "rgba(255,255,255,0.85)", 0, 0, 360, -0.4);
  // the crack zigzag across the top
  p.stroke([[58, 66], [72, 54], [84, 68], [96, 54], [108, 66], [118, 58]], 4.5);
  // yolk peeking through the crack
  p.ell(88, 58, 15, 8, "#f2a81c", 3, 180, 360);
};
/** A burst of boiling-water droplets; cyc in 0..1. 240x240, soft. */
export const drawSplash = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI - Math.PI * 0.06;
    const d = (26 + (i % 4) * 17) * (0.4 + cyc);
    const x = 120 + Math.cos(a + Math.PI) * d * -1, y = 208 - Math.sin(a) * d * 1.5 + cyc * cyc * 60;
    const r = Math.max(2, 9 * (1 - cyc * 0.7));
    p.ell(x, y, r, r * 1.25, `rgba(228,246,252,${(0.85 * (1 - cyc * 0.6)).toFixed(3)})`, 0);
  }
  p.ell(120, 214, 74 + cyc * 30, 13, `rgba(228,246,252,${(0.5 * (1 - cyc)).toFixed(3)})`, 0);
};
/** Expanding ripple rings on the hot water; cyc 0..1.
 *  300x300, flat, soft. */
export const drawRipple = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (cyc + i / 3) % 1;
    p.ell(150, 150, 20 + u * 120, (20 + u * 120) * 0.36, `rgba(235,250,255,${(0.55 * (1 - u)).toFixed(3)})`, 5);
  }
};
const splash = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.9 + seed * 0.37) % 1;
  const w = 0.8 * big;
  out.fx.push({ key: `splash|${q(cyc, 14)}`, cw: 240, ch: 240, draw: drawSplash(q(cyc, 14)), x, y, z, w, h: w, soft: true });
};
const ripple = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1, y = 0.05) => {
  const cyc = (tt * 0.45 + seed * 0.31) % 1;
  const w = 1.7 * big;
  out.fx.push({ key: `ripple|${q(cyc, 16)}`, cw: 300, ch: 300, draw: drawRipple(q(cyc, 16)), x, y, z, w, h: w * 0.4, flat: true, soft: true });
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
    // HOOK: the boiling river itself fills the
    // frame behind — steam billowing since frame
    // 0, boil patches churning; at the near bank a
    // FROG leaps back from the water in fright; the
    // duo march in below, stop, and gape at the
    // steam; the guide points at the river; two
    // travellers stroll the far bank.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    // the frog's fright: two hops away from the
    // water, on the RIGHT bank — clear of the guide
    // (on the left the guide's body hides it whole)
    const hop1 = clamp01(u / 0.16), hop2 = clamp01((u - 0.4) / 0.16);
    const fx1 = 3.4 + 0.9 * hop1 + 0.6 * hop2, fz1 = -8.6 + 1.6 * hop1 + 0.7 * hop2;
    const fy1 = Math.sin(hop1 * Math.PI) * 0.5 * (hop1 < 1 ? 1 : 0) + Math.sin(hop2 * Math.PI) * 0.45 * (hop2 > 0 && hop2 < 1 ? 1 : 0);
    out.fx.push({ key: "frog", cw: 300, ch: 220, draw: drawFrog, x: fx1, y: 0.32 + fy1, z: fz1, w: 0.95, h: 0.7, pitch: fy1 > 0.02 ? -0.3 : 0 } as FxPlace);
    blob(out, fx1, 0, fz1, 0.45);
    out.places.push(person(cam, TOUR1, -8.5 + 2.2 * u, 0, -18.6, { mode: "stroll", phase: ph, expr: "smile", blink: lidAt(tt, 111) }, 0.9));
    out.places.push(person(cam, TOUR3, 9.0 - 2.0 * u, 0, -18.8, { mode: "stroll", phase: (ph + 0.5) % 1, expr: "neutral", blink: lidAt(tt, 137) }, 0.9));
    blob(out, -8.5 + 2.2 * u, 0, -18.6, 0.9); blob(out, 9.0 - 2.0 * u, 0, -18.8, 0.9);
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], GUIDE_POS[1] + stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.42 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.45 ? "nervous" : u < 0.7 ? "shock" : "grin", blink: lidAt(tt, 41), wave: u >= 0.5 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }, 1, u >= 0.45 ? -0.16 : 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "nervous" : u < 0.7 ? "shock" : "laugh", blink: lidAt(tt, 63) }, 1, u >= 0.45 ? -0.16 : 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
  }

  if (id === 2) {
    // THE 6.4 KM RIVER: the trio treks the bank
    // path beside the steaming river as it winds
    // away into the green; two hikers cross the
    // far bank the other way; ripples lap the
    // bank below the path.
    const hx = TREK_HERO[0] - 0.8 + 1.6 * u, fx2 = TREK_FRIEND[0] - 0.8 + 1.6 * u, kx = TREK_GUIDE[0] - 0.8 + 1.6 * u;
    out.places.push(person(cam, TOUR1, -19.5 - 5.5 * u, 0, -18.6, { mode: "stroll", phase: (ph + 0.3) % 1, expr: "smile", blink: lidAt(tt, 111) }, 0.9));
    out.places.push(person(cam, TOUR3, -15.5 - 5.5 * u, 0, -18.9, { mode: "stroll", phase: (ph + 0.8) % 1, expr: "neutral", blink: lidAt(tt, 137) }, 0.9));
    blob(out, -19.5 - 5.5 * u, 0, -18.6, 0.9); blob(out, -15.5 - 5.5 * u, 0, -18.9, 0.9);
    ripple(out, hx + 0.4, -9.5, tt, 4, 0.9);
    ripple(out, kx - 0.6, -9.7, tt + 0.6, 6, 0.8);
    out.places.push(person(cam, GUIDE, kx, TREK_GUIDE[1] + stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.3 * Math.sin(tt * 2.4), 30) }));
    out.places.push(person(cam, HERO, hx, TREK_HERO[1] + stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, TREK_FRIEND[1] + stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, kx, TREK_GUIDE[1], TREK_GUIDE[2]); blob(out, hx, TREK_HERO[1], TREK_HERO[2]); blob(out, fx2, TREK_FRIEND[1], TREK_FRIEND[2]);
  }

  if (id === 3) {
    // COOKED ALIVE: the bubbling reach boils hard;
    // a frog hops back off its rock away from the
    // steam, a butterfly veers up and away; the
    // hero crouches pointing at the water, shocked,
    // the friend steps BACK, the guide shakes his
    // head — do not touch.
    const hop = clamp01((u - 0.12) / 0.2);
    const fx1 = 24.9 - 0.7 * hop, fz1 = -8.9 + 1.0 * hop, fy1 = Math.sin(hop * Math.PI) * 0.45 * (hop > 0 && hop < 1 ? 1 : 0);
    out.fx.push({ key: "frog", cw: 300, ch: 220, draw: drawFrog, x: fx1, y: 0.3 + fy1, z: fz1, w: 0.9, h: 0.66, pitch: fy1 > 0.02 ? -0.3 : 0 } as FxPlace);
    blob(out, fx1, 0, fz1, 0.42);
    const flap = q((tt * 9) % 1, 8);
    const bx = 27.6 + u * 1.6 + Math.sin(tt * 1.7) * 0.3, by = 1.5 + u * 0.9 + Math.sin(tt * 2.3) * 0.22;
    out.fx.push({ key: `bfly|${flap}`, cw: 200, ch: 160, draw: drawButterfly(flap), x: bx, y: by, z: -8.3, w: 0.62, h: 0.5 });
    splash(out, 26.4, 0.28, -9.4, tt, 2, 0.6);
    splash(out, 28.3, 0.24, -9.8, tt + 0.5, 5, 0.5);
    ripple(out, 25.6, -9.6, tt, 3, 0.9);
    out.places.push(person(cam, GUIDE, DSP_GUIDE[0], stamp(tt, 3) * 0.5, DSP_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.3 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, DSP_HERO[0], stamp(tt, 1) * 0.3, DSP_HERO[2],
      { mode: "stand", expr: "shock", blink: lidAt(tt, 41), wave: q(0.7 + 0.15 * Math.sin(tt * 1.8), 30) }, 1, 0.34));
    out.places.push(person(cam, FRIEND, DSP_FRIEND[0] + 0.55 * smooth(clamp01((u - 0.2) / 0.4)), stamp(tt, 2) * 0.5, DSP_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "nervous" : "shock", blink: lidAt(tt, 63) }, 1, 0.1));
    blob(out, DSP_GUIDE[0], 0, DSP_GUIDE[2]); blob(out, DSP_HERO[0], 0, DSP_HERO[2]); blob(out, DSP_FRIEND[0] + 0.55 * smooth(clamp01((u - 0.2) / 0.4)), 0, DSP_FRIEND[2]);
  }

  if (id === 4) {
    // THE TWIST: NO VOLCANO ANYWHERE — at the
    // lookout the guide sweeps an arm slowly
    // across the FLAT green horizon (not one
    // mountain), then points back down at the
    // steaming river; the duo swivel, baffled,
    // the friend scratching his head.
    ripple(out, 51.8, -9.6, tt, 5, 0.9);
    out.places.push(person(cam, GUIDE, VIEW_GUIDE[0], stamp(tt, 3) * 0.5, VIEW_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.45 * Math.sin(tt * 1.4), 30) }));
    out.places.push(person(cam, HERO, VIEW_HERO[0], stamp(tt, 1) * 0.5, VIEW_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 41), headTilt: q(0.3 * Math.sin(tt * 1.1), 30), wave: q(0.5 + 0.25 * Math.sin(tt * 2.0), 30) }, 1, -0.1));
    out.places.push(person(cam, FRIEND, VIEW_FRIEND[0], stamp(tt, 2) * 0.5, VIEW_FRIEND[2],
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), headTilt: q(-0.3 * Math.sin(tt * 1.3), 30), wave: q(0.82 + 0.1 * Math.sin(tt * 3.2), 30) }, 1, -0.06));
    blob(out, VIEW_GUIDE[0], 0, VIEW_GUIDE[2]); blob(out, VIEW_HERO[0], 0, VIEW_HERO[2]); blob(out, VIEW_FRIEND[0], 0, VIEW_FRIEND[2]);
  }

  if (id === 5) {
    // THE EARTH'S CRACKS: the dark vent in the
    // bank cliff jets spring water into the river
    // (world geometry), bubbles racing at the
    // inflow; the guide traces crack -> river with
    // his pointing arm, the hero nods in wonder,
    // the friend gives a big thumbs-up wave.
    splash(out, VENT_POS[0] - 0.4, 0.42, VENT_POS[2] + 1.6, tt, 2, 0.85);
    splash(out, VENT_POS[0] + 0.7, 0.36, VENT_POS[2] + 1.7, tt + 0.45, 6, 0.7);
    ripple(out, VENT_POS[0], VENT_POS[2] + 1.9, tt, 3, 1.1);
    ripple(out, VENT_POS[0] - 1.8, VENT_POS[2] + 2.1, tt + 0.5, 8, 0.8);
    out.places.push(person(cam, GUIDE, VENT_GUIDE[0], stamp(tt, 3) * 0.5, VENT_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.35 * Math.sin(tt * 1.9), 30) }));
    out.places.push(person(cam, HERO, VENT_HERO[0], stamp(tt, 1) * 0.5, VENT_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), headTilt: q(0.22 * Math.sin(tt * 2.6), 30) }, 1, -0.08));
    out.places.push(person(cam, FRIEND, VENT_FRIEND[0], stamp(tt, 2) * 0.5, VENT_FRIEND[2],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 63), wave: q(0.6 + 0.3 * Math.sin(tt * 2.8 + 1), 30) }, 1, -0.08));
    blob(out, VENT_GUIDE[0], 0, VENT_GUIDE[2]); blob(out, VENT_HERO[0], 0, VENT_HERO[2]); blob(out, VENT_FRIEND[0], 0, VENT_FRIEND[2]);
  }

  if (id === 6) {
    // RE-HOOK: RUZO + THE SACRED RIVER — the
    // scientist leans over his long thermometer
    // probe toward the water and stares at the
    // reading, disbelieving; across the river the
    // Asháninka elder scatters flower petals over
    // the bank in respect; the trio watch, hushed.
    const pcyc = (tt * 0.22) % 1;
    out.fx.push({ key: `petals|${q(pcyc, 18)}`, cw: 240, ch: 240, draw: drawPetals(q(pcyc, 18)), x: ELDER_POS[0] + 0.4, y: 1.15, z: ELDER_POS[2] + 1.2, w: 1.5, h: 1.5, soft: true });
    out.fx.push({ key: "probe", cw: 60, ch: 260, draw: drawProbe, x: RUZO_POS[0] - 0.3, y: 0.6, z: RUZO_POS[2] - 1.4, w: 0.16, h: 2.3, rot: 0.8 });
    ripple(out, RUZO_POS[0] - 0.5, -8.7, tt, 4, 0.85);
    out.places.push(person(cam, ELDER, ELDER_POS[0], stamp(tt, 5) * 0.4, ELDER_POS[2],
      { mode: "stand", expr: "smile_closed", blink: lidAt(tt, 149), wave: q(0.32 + 0.14 * Math.sin(tt * 1.6), 30) }, 0.95, 0.12));
    blob(out, ELDER_POS[0], 0, ELDER_POS[2], 0.95);
    out.places.push(person(cam, GUIDE, LAB_GUIDE[0], stamp(tt, 3) * 0.5, LAB_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.25 * Math.sin(tt * 2.0), 30) }));
    out.places.push(person(cam, HERO, LAB_HERO[0], stamp(tt, 1) * 0.5, LAB_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, 0.12));
    out.places.push(person(cam, FRIEND, LAB_FRIEND[0], stamp(tt, 2) * 0.5, LAB_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 63) }, 1, 0.12));
    out.places.push(person(cam, RUZO, RUZO_POS[0], stamp(tt, 4) * 0.4, RUZO_POS[2],
      { mode: "stand", expr: u < 0.55 ? "stern" : "shock", blink: lidAt(tt, 95), wave: q(0.68 + 0.1 * Math.sin(tt * 1.5), 30) }, 1, 0.3));
    blob(out, LAB_GUIDE[0], 0, LAB_GUIDE[2]); blob(out, LAB_HERO[0], 0, LAB_HERO[2]); blob(out, LAB_FRIEND[0], 0, LAB_FRIEND[2]); blob(out, RUZO_POS[0], 0, RUZO_POS[2]);
  }

  if (id === 7) {
    // PUNCHLINE + LOOP: back at the hero bend, an
    // egg sits cracked and steaming in the shallow
    // side puddle — cooked by the river bank! —
    // the duo crack up, the friend fans it, then
    // they march back out to the shot-1 spots as
    // the camera pulls out — loop.
    const back = smooth(clamp01((u - 0.3) / 0.5));
    const hx = -0.5 + (HERO_SPOT[0] + 0.5) * back, hz = -6.6 + (HERO_SPOT[2] + 6.6) * back;
    // the friend ends at x=+0.3, NOT FRIEND_SPOT[0]
    // — mid pull-back the friend must stay inside
    // the portrait half-FOV (~14.3 deg); at +0.3 the
    // max off-axis is ~9.5 deg, so the duo stay whole
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.5 + (FRIEND_END_X7 - 1.5) * back, fz = -6.9 + (FRIEND_SPOT[2] + 6.9) * back;
    out.fx.push({ key: "egg", cw: 200, ch: 160, draw: drawEgg, x: 0.2, y: 0.17, z: -7.4, w: 0.55, h: 0.44 });
    if (u > 0.04 && u < 0.75) splash(out, 0.2, 0.52, -7.3, tt, 3, 0.4);
    out.places.push(person(cam, TOUR1, -8.5 + 1.8 * u, 0, -18.6, { mode: "stroll", phase: ph, expr: "smile", blink: lidAt(tt, 111) }, 0.9));
    blob(out, -8.5 + 1.8 * u, 0, -18.6, 0.9);
    out.places.push(person(cam, GUIDE, -1.7, stamp(tt, 3) * 0.5, -4.8,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1) * 0.6, hz,
      { mode: u < 0.3 ? "stand" : "march", phase: (tt * 1.2) % 1, expr: u < 0.3 ? "grin" : "laugh", blink: lidAt(tt, 41), wave: u >= 0.55 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, u < 0.3 ? -0.16 : 0));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2) * 0.6, fz,
      { mode: u < 0.3 ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: u < 0.3 ? "grin" : "laugh", blink: lidAt(tt, 63), wave: u < 0.3 ? q(0.5 + 0.45 * Math.sin(tt * 6.5), 30) : u >= 0.55 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, u < 0.3 ? -0.16 : 0));
    blob(out, -1.7, 0, -4.8);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
  }

  return out;
};
