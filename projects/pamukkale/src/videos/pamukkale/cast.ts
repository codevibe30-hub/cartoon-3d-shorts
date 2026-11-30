// The cast of the Pamukkale frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — marching in
// under the great white mountain, trekking the
// terrace boardwalk, touching the layered calcium
// wall, wading the warm pools, walking the ruined
// street of Hierapolis, and pointing down at the
// drowned columns of Cleopatra's Pool. The GUIDE is
// a local Denizli guide — terracotta jacket, beige
// cap. Background tourists and bathers keep every
// frame alive. The SWIMMERS are bespoke canvas
// drawings gliding over the sunken columns. NO claim
// boards anywhere: the facts ride on the VO, the
// subtitles and the action. Pool machinery as the
// house style: one canvas per distinct drawing,
// yaw-only billboards shaded by cardShade(), soft
// contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, TREK_GUIDE, WALL_POS, DSP_GUIDE, DSP_HERO, DSP_FRIEND, WADE_GUIDE, WADE_HERO, WADE_FRIEND, RUIN_GUIDE, RUIN_HERO, RUIN_FRIEND, POOL_Z, POOL_GUIDE, POOL_HERO, POOL_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "pmHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "pmFriend" };
// GUIDE: a local Denizli guide — terracotta jacket, beige cap.
const GUIDE: Who = { i: 87, o: { jacket: "#c65a33", pants: "#33383f", boots: "#3a2a1c", hat: "cap", cap: "#d9c9a3" }, okey: "pmGuide" };
// Background tourists / bathers.
const TOUR1: Who = { i: 111, o: { jacket: "#d94f6a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#4a2c14", skin: "#c98d64" }, okey: "pmTour1" };
const TOUR2: Who = { i: 123, o: { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#3a2a1c", hat: "cap", cap: "#e8e2d2" }, okey: "pmTour2" };
const TOUR3: Who = { i: 137, o: { jacket: "#58a05a", pants: "#33383f", boots: "#2a2a2e", hat: "hair", hair: "#191922", skin: "#8a5a3a" }, okey: "pmTour3" };

// ---------------- bespoke drawings ----------------
/** A swimmer in Cleopatra's Pool, side view: head
 *  and shoulders above the surface, one arm
 *  paddling over the clear water, the body a pale
 *  shadow gliding under the wavy surface line.
 *  `hair` tints the swim cap / hair. 460x220. */
export const drawSwimmer = (hair: string) => (p: Pen) => {
  // submerged body shadow
  p.ell(215, 168, 150, 42, "rgba(24,90,110,0.40)", 0);
  p.line([[110, 160], [52, 188]], "rgba(24,90,110,0.40)", 20, false);
  // shoulders + back above the line
  p.ell(238, 104, 92, 44, "#e8b48c", 7);
  // paddling arm reaching forward
  p.line([[196, 116], [150, 148], [176, 168]], "#dfa678", 20);
  // head in profile, facing right
  p.ell(322, 82, 47, 43, "#eec39a", 7);
  p.ell(306, 62, 34, 20, hair, 0);
  p.ell(330, 76, 6, 7.5, "#241a12", 0);
  p.ell(352, 92, 12, 9, "#e8b48c", 5);
  // surface wavelets across the card
  for (let i = 0; i < 5; i++) p.stroke([[18 + i * 88, 138], [48 + i * 88, 130], [78 + i * 88, 138]], 5, "rgba(235,250,255,0.8)");
  for (let i = 0; i < 4; i++) p.ell(120 + i * 60, 118 + (i % 2) * 8, 6, 8, "rgba(240,252,255,0.85)", 0);
};
/** A burst of spring-water droplets; cyc in 0..1. 240x240, soft. */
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
/** Expanding ripple rings on a pool; cyc 0..1.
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
const ripple = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1, y = 0.14) => {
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
    // HOOK: the great white mountain itself fills
    // the frame behind — tier on tier of snow-white
    // travertine, turquoise pools, water streaming
    // down since frame 0; the duo march in below,
    // stop, and gape UP at it; the guide points up;
    // two tourists stroll the terrace path behind.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    out.places.push(person(cam, TOUR1, -7.2 + 1.6 * u, 0, -10.5, { mode: "stroll", phase: ph, expr: "smile", blink: lidAt(tt, 111) }, 0.92));
    out.places.push(person(cam, TOUR2, 7.8 - 1.4 * u, 0, -11.5, { mode: "stroll", phase: (ph + 0.5) % 1, expr: "neutral", blink: lidAt(tt, 123) }, 0.92));
    blob(out, -7.2 + 1.6 * u, 0, -10.5, 0.92); blob(out, 7.8 - 1.4 * u, 0, -11.5, 0.92);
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
    // THE COTTON CASTLE PANORAMA: the trio treks
    // the boardwalk along the terrace rim while
    // bathers sit in the warm far pools, kicking
    // ripples; steam curls off the water behind.
    const hx = TREK_HERO[0] - 0.8 + 1.6 * u, fx2 = TREK_FRIEND[0] - 0.8 + 1.6 * u, kx = TREK_GUIDE[0] - 0.8 + 1.6 * u;
    out.places.push(person(cam, TOUR1, -31.5, 0.45, -13.0, { mode: "sit", expr: "smile", blink: lidAt(tt, 111), wave: q(0.4 + 0.25 * Math.sin(tt * 2.0), 30) }, 0.85));
    out.places.push(person(cam, TOUR3, -21.0, 0.45, -13.2, { mode: "sit", expr: "grin", blink: lidAt(tt, 137) }, 0.85));
    ripple(out, -31.5, -12.9, tt, 4, 0.8, 0.58);
    ripple(out, -21.0, -13.2, tt + 0.6, 6, 0.8, 0.58);
    out.places.push(person(cam, GUIDE, kx, TREK_GUIDE[1] + stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, TREK_HERO[1] + stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, TREK_FRIEND[1] + stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, kx, TREK_GUIDE[1], TREK_GUIDE[2]); blob(out, hx, TREK_HERO[1], TREK_HERO[2]); blob(out, fx2, TREK_FRIEND[1], TREK_FRIEND[2]);
  }

  if (id === 3) {
    // NOT SNOW — CALCIUM: the layered white wall of
    // the terrace rim drips and streams behind the
    // trio; the hero reaches up and TOUCHES the
    // travertine, the friend scratches his head,
    // the guide nods along, explaining.
    splash(out, WALL_POS[0] - 0.8, 0.35, WALL_POS[2] + 0.9, tt, 2, 0.55);
    splash(out, WALL_POS[0] + 1.1, 0.3, WALL_POS[2] + 0.9, tt + 0.5, 5, 0.45);
    out.places.push(person(cam, GUIDE, DSP_GUIDE[0], stamp(tt, 3) * 0.5, DSP_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.3 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, DSP_HERO[0], stamp(tt, 1) * 0.5, DSP_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.72 + 0.18 * Math.sin(tt * 1.8), 30) }, 1, -0.14));
    out.places.push(person(cam, FRIEND, DSP_FRIEND[0], stamp(tt, 2) * 0.5, DSP_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.4 * Math.sin(tt * 3.1 + 1), 30) }, 1, -0.14));
    blob(out, DSP_GUIDE[0], 0, DSP_GUIDE[2]); blob(out, DSP_HERO[0], 0, DSP_HERO[2]); blob(out, DSP_FRIEND[0], 0, DSP_FRIEND[2]);
  }

  if (id === 4) {
    // THE 35° POOL: the trio wade slowly through
    // the shallow terrace pool, ripples spreading
    // from their legs, steam curling; the friend
    // splashes the hero, both crack up.
    const hx = WADE_HERO[0] - 0.55 + 1.1 * u, fx2 = WADE_FRIEND[0] - 0.55 + 1.1 * u, kx = WADE_GUIDE[0] - 0.55 + 1.1 * u;
    ripple(out, hx, WADE_HERO[2] + 0.35, tt, 3, 1.0);
    ripple(out, fx2, WADE_FRIEND[2] + 0.35, tt + 0.4, 5, 1.0);
    ripple(out, kx, WADE_GUIDE[2] + 0.35, tt + 0.8, 7, 0.9);
    if (u > 0.45) splash(out, hx + 0.5, 0.55, WADE_HERO[2] + 0.5, tt, 2, 0.8);
    out.places.push(person(cam, GUIDE, kx, WADE_GUIDE[1] + stamp(tt, 3) * 0.4, WADE_GUIDE[2],
      { mode: "stroll", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, WADE_HERO[1] + stamp(tt, 1) * 0.4, WADE_HERO[2],
      { mode: "stroll", phase: ph, expr: u < 0.35 ? "nervous" : u > 0.7 ? "laugh" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.25 * Math.sin(tt * 2.4), 30) }));
    out.places.push(person(cam, FRIEND, fx2, WADE_FRIEND[1] + stamp(tt, 2) * 0.4, WADE_FRIEND[2],
      { mode: "stroll", phase: (ph + 0.5) % 1, expr: u < 0.35 ? "nervous" : u > 0.7 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.4 + 1), 30) }));
    blob(out, kx, WADE_GUIDE[1], WADE_GUIDE[2], 1, 0.5); blob(out, hx, WADE_HERO[1], WADE_HERO[2], 1, 0.5); blob(out, fx2, WADE_FRIEND[1], WADE_FRIEND[2], 1, 0.5);
  }

  if (id === 5) {
    // HIERAPOLIS: the trio marches the ancient
    // street between standing and fallen columns;
    // a tourist photographs the theatre hill; the
    // guide points up at the tallest column.
    const hx = RUIN_HERO[0] - 1.1 + 2.2 * u, fx2 = RUIN_FRIEND[0] - 1.1 + 2.2 * u, kx = RUIN_GUIDE[0] - 1.1 + 2.2 * u;
    out.places.push(person(cam, TOUR2, 84.5, 0, -10.5, { mode: "stand", expr: "neutral", blink: lidAt(tt, 123), wave: q(0.62 + 0.12 * Math.sin(tt * 1.6), 30) }, 0.95));
    blob(out, 84.5, 0, -10.5, 0.95);
    out.places.push(person(cam, GUIDE, kx, RUIN_GUIDE[1] + stamp(tt, 3), RUIN_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.35 * Math.sin(tt * 3.0), 30) }));
    out.places.push(person(cam, HERO, hx, RUIN_HERO[1] + stamp(tt, 1), RUIN_HERO[2], { mode: "march", phase: ph, expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, RUIN_FRIEND[1] + stamp(tt, 2), RUIN_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: u < 0.4 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6 + 1), 30) }));
    blob(out, kx, RUIN_GUIDE[1], RUIN_GUIDE[2]); blob(out, hx, RUIN_HERO[1], RUIN_HERO[2]); blob(out, fx2, RUIN_FRIEND[1], RUIN_FRIEND[2]);
  }

  if (id === 6) {
    // RE-HOOK: CLEOPATRA'S POOL — two swimmers
    // glide across the clear turquoise water over
    // the drowned marble columns, ripples trailing,
    // bubbles rising; the trio kneel at the pool
    // edge, pointing down into the water.
    const sx1 = POOL_GUIDE[0] - 3.2 + 6.4 * u;
    const sx2 = POOL_GUIDE[0] + 3.4 - 6.0 * u;
    out.fx.push({ key: "swimA", cw: 460, ch: 220, draw: drawSwimmer("#7a2c3a"), x: sx1, y: 0.34 + 0.03 * Math.sin(tt * 2.6), z: POOL_Z, w: 3.1, h: 1.48 });
    out.fx.push({ key: "swimB", cw: 460, ch: 220, draw: drawSwimmer("#22222a"), x: sx2, y: 0.3 + 0.03 * Math.sin(tt * 2.2 + 1), z: POOL_Z - 1.6, w: 2.7, h: 1.3 });
    ripple(out, sx1 - 0.9, POOL_Z + 0.4, tt, 3, 1.0);
    ripple(out, sx1 - 1.9, POOL_Z + 0.5, tt + 0.7, 5, 0.8);
    ripple(out, sx2 + 0.9, POOL_Z - 1.2, tt + 0.3, 8, 0.9);
    out.places.push(person(cam, GUIDE, POOL_GUIDE[0], stamp(tt, 3) * 0.4, POOL_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.25 * Math.sin(tt * 2.0), 30) }, 1, 0.3));
    out.places.push(person(cam, HERO, POOL_HERO[0], 0, POOL_HERO[2],
      { mode: "stand", expr: u < 0.45 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.25 * Math.sin(tt * 2.8 + 1), 30) }, 1, 0.34));
    out.places.push(person(cam, FRIEND, POOL_FRIEND[0], 0, POOL_FRIEND[2],
      { mode: "stand", expr: u < 0.45 ? "shock" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.8 + 2), 30) }, 1, 0.34));
    blob(out, POOL_GUIDE[0], 0, POOL_GUIDE[2]); blob(out, POOL_HERO[0], 0, POOL_HERO[2]); blob(out, POOL_FRIEND[0], 0, POOL_FRIEND[2]);
  }

  if (id === 7) {
    // TWIST + PUNCHLINE: the Cleopatra legend —
    // back at the foot of the white mountain the
    // duo splash warm spring water on their faces,
    // laughing ("awet muda!"), the guide cracks up
    // too; the camera pulls out to the shot-1
    // framing — loop.
    const back = smooth(clamp01((u - 0.3) / 0.5));
    const hx = -0.7 + (HERO_SPOT[0] + 0.7) * back, hz = -6.4 + (HERO_SPOT[2] + 6.4) * back;
    // the friend ends at x=+0.3, NOT FRIEND_SPOT[0]
    // — mid pull-back the friend must stay inside
    // the portrait half-FOV (~14.3 deg); at +0.3 the
    // max off-axis is ~9.5 deg, so the duo stay whole
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.6 + (FRIEND_END_X7 - 1.6) * back, fz = -6.9 + (FRIEND_SPOT[2] + 6.9) * back;
    out.places.push(person(cam, TOUR1, -7.2 + 1.2 * u, 0, -10.5, { mode: "stroll", phase: ph, expr: "smile", blink: lidAt(tt, 111) }, 0.92));
    blob(out, -7.2 + 1.2 * u, 0, -10.5, 0.92);
    if (u > 0.3 && u < 0.8) {
      splash(out, hx, 1.3, hz + 0.35, tt, 2, 0.75);
      splash(out, fx2, 1.3, fz + 0.35, tt + 0.45, 6, 0.75);
    }
    out.places.push(person(cam, GUIDE, -1.7, stamp(tt, 3) * 0.5, -4.8,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1) * 0.6, hz,
      { mode: u < 0.3 ? "stand" : "march", phase: (tt * 1.2) % 1, expr: u < 0.3 ? "grin" : "laugh", blink: lidAt(tt, 41), wave: u >= 0.55 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, u < 0.3 ? -0.16 : 0));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2) * 0.6, fz,
      { mode: u < 0.3 ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: u < 0.3 ? "grin" : "laugh", blink: lidAt(tt, 63), wave: u >= 0.55 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, u < 0.3 ? -0.16 : 0));
    blob(out, -1.7, 0, -4.8);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
  }

  return out;
};
