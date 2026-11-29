// The cast of the Oymyakon frame as lit flat sprites in
// the 3D world — the SAMPLE style (mromidev/claude-
// animated-shorts): 2D bean-head characters drawn with
// the bridge toon.ts (bodyFront), walking and acting for
// real inside the 3D toon world. The series duo: hero
// (teal jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every shot
// (format revision 29 Nov 2026) — marching into the
// coldest village on Earth, shivering under a giant
// thermometer, trekking the snow road, warming their
// hands on a car that may never switch off, watching a
// pen freeze mid-stroke, fanning a grave-thawing
// bonfire, and biting frozen fish. Locals (fur-brown
// jackets) and two kids join in. Breath puffs, contact
// blobs, impact stars. NO claim boards anywhere: the
// facts ride on the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, fxBurst, fxStars, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, FROST_HERO, FROST_FRIEND, AUTO_HERO, AUTO_FRIEND, PEN_HERO, PEN_FRIEND, DIG_POS, FAN_POS, FIRE_HERO, FIRE_FRIEND, EAT_HERO, EAT_FRIEND, EAT_LOCAL } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "oyHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "oyFriend" };
// LOCALS: fur-brown and deep-red winter jackets, dark hair.
const LOCAL1: Who = { i: 87, o: { jacket: "#7a4a2b", pants: "#4a3a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a1a", skin: "#e8b98d" }, okey: "oyLocal1" };
const LOCAL2: Who = { i: 92, o: { jacket: "#8c3030", pants: "#33383f", boots: "#2a2a2e", hat: "hair", hair: "#191920", skin: "#f0c096" }, okey: "oyLocal2" };
const KID1: Who = { i: 105, o: { jacket: "#c23b2e", pants: "#2e4a7a", boots: "#f4f1ea", hat: "cap", cap: "#2e4a7a", build: "kid" }, okey: "oyKid1" };
const KID2: Who = { i: 111, o: { jacket: "#2e6da4", pants: "#3b3f52", boots: "#f4f1ea", hat: "cap", cap: "#c23b2e", build: "kid" }, okey: "oyKid2" };

// ---------------- small prop drawings ----------------
/** a sheet of paper with scribble lines; broken=true: the
 *  ink dies mid-stroke (shot 5). 300 x 380 canvas. */
export const drawPaper = (broken: boolean) => (p: Pen) => {
  p.poly([[40, 30], [260, 30], [260, 350], [40, 350]], "#fbf7ea", 7);
  const rows = broken ? [90, 150, 210] : [90, 150, 210, 270];
  for (let rI = 0; rI < rows.length; rI++) {
    const y = rows[rI];
    if (broken && rI === rows.length - 1) {
      p.stroke([[70, y], [120, y - 6], [150, y + 4]], 7, "#3a4a6b");
      for (let dI = 0; dI < 4; dI++) p.ell(175 + dI * 18, y, 3.5, 3.5, "#3a4a6b", 0);
    } else {
      const pts: [number, number][] = [];
      for (let x = 70; x <= 230; x += 16) pts.push([x, y + 7 * Math.sin(x * 0.11 + rI * 2)]);
      p.stroke(pts, 7, "#3a4a6b");
    }
  }
};
/** a frozen fish on a board (shot 7). 420 x 220 canvas. */
export const drawFish = (p: Pen) => {
  p.poly([[30, 150], [390, 150], [390, 185], [30, 185]], "#8a6844", 7);
  p.ell(190, 105, 130, 42, "#b9cdd8", 8, 0, 360, -8);
  p.poly([[300, 105], [385, 62], [385, 148]], "#9fb8c6", 8);
  p.ell(95, 98, 9, 9, INK, 0);
  for (let i = 0; i < 5; i++) p.stroke([[150 + i * 34, 74], [142 + i * 34, 132]], 5, "#e8f2f8");
};
/** frosty breath cloud; t in 0..1 grows and fades. 300 x 300. */
export const drawBreath = (t: number) => (p: Pen) => {
  const r = rng(7);
  for (let i = 0; i < 6; i++) {
    const dx = (r() - 0.5) * 90 * t, dy = (r() - 0.5) * 50 * t - 18 * t;
    const rad = (26 + r() * 26) * (0.5 + t * 0.8);
    p.ell(150 + dx, 165 + dy, rad, rad * 0.78, `rgba(244,249,255,${(0.5 * (1 - t)).toFixed(3)})`, 0);
  }
};
const breath = (out: Stage, x: number, y: number, z: number, tt: number, seed: number) => {
  const cyc = (tt * 0.5 + seed * 0.37) % 1;
  if (cyc > 0.55) return;
  const u = cyc / 0.55;
  const w = 0.34 + u * 0.3;
  out.fx.push({ key: `breath|${q(u, 24)}`, cw: 300, ch: 300, draw: drawBreath(q(u, 24)), x: x + 0.12, y: y + 1.52, z: z + 0.3, w, h: w, soft: true });
};
/** cold shiver: a fast tiny x-jitter + a stamping bob */
const shiver = (tt: number, i: number) => 0.022 * Math.sin(tt * 43 + i * 2.1);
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
    // HOOK: march in from the left under the giant
    // thermometer, stop, point up in shock, shiver.
    const arr = smooth(clamp01(u / 0.45));
    const hx = HERO_SPOT[0], fx2 = FRIEND_SPOT[0];
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    const hExpr: Expr = u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "nervous";
    const fExpr: Expr = u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "grin";
    out.places.push(person(cam, HERO, hx + shiver(tt, 1), moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: hExpr, blink: lidAt(tt, 41), wave: u >= 0.45 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }));
    out.places.push(person(cam, FRIEND, fx2 + shiver(tt, 2), moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: fExpr, blink: lidAt(tt, 63) }));
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
    breath(out, hx, 0, hz, tt, 1); breath(out, fx2, 0, fz, tt, 2);
  }

  if (id === 2) {
    // THE VALLEY TREK: marching the snow road the whole
    // shot, drifting slowly across the frame.
    const hx = TREK_HERO[0] - 1.7 + 3.4 * u, fx2 = TREK_FRIEND[0] - 1.7 + 3.4 * u;
    out.places.push(person(cam, HERO, hx, stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63) }));
    blob(out, hx, 0, TREK_HERO[2]); blob(out, fx2, 0, TREK_FRIEND[2]);
    breath(out, hx, 0, TREK_HERO[2], tt, 3); breath(out, fx2, 0, TREK_FRIEND[2], tt, 4);
  }

  if (id === 3) {
    // EYELASHES FREEZE: close two-shot. Hero dazed with
    // frost, friend bursts out laughing and points.
    const laugh = u > 0.34 && u < 0.72;
    out.places.push(person(cam, HERO, FROST_HERO[0] + shiver(tt, 1) * 1.6, stamp(tt, 1) * 0.5, FROST_HERO[2],
      { mode: "stand", expr: u < 0.3 ? "nervous" : "dazed", blink: lidAt(tt, 41), headTilt: 0.06 * Math.sin(tt * 1.8) }));
    out.places.push(person(cam, FRIEND, FROST_FRIEND[0] + shiver(tt, 2), stamp(tt, 2) * 0.5, FROST_FRIEND[2],
      { mode: "stand", expr: laugh ? "laugh" : "grin", blink: lidAt(tt, 63), wave: laugh ? q(0.5 + 0.3 * Math.sin(tt * 5), 30) : undefined }));
    blob(out, FROST_HERO[0], 0, FROST_HERO[2]); blob(out, FROST_FRIEND[0], 0, FROST_FRIEND[2]);
    breath(out, FROST_HERO[0], 0, FROST_HERO[2], tt, 5); breath(out, FROST_FRIEND[0], 0, FROST_FRIEND[2], tt, 6);
  }

  if (id === 4) {
    // ENGINES NEVER OFF: warming hands at the running
    // car's hood; friend eyes the buried dead car.
    out.places.push(person(cam, HERO, AUTO_HERO[0] + shiver(tt, 1), stamp(tt, 1) * 0.5, AUTO_HERO[2],
      { mode: "stand", expr: "relief", blink: lidAt(tt, 41), wave: q(0.3 + 0.16 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, FRIEND, AUTO_FRIEND[0] + shiver(tt, 2), stamp(tt, 2) * 0.5, AUTO_FRIEND[2],
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), look: -1 }));
    blob(out, AUTO_HERO[0], 0, AUTO_HERO[2]); blob(out, AUTO_FRIEND[0], 0, AUTO_FRIEND[2]);
    breath(out, AUTO_HERO[0], 0, AUTO_HERO[2], tt, 7); breath(out, AUTO_FRIEND[0], 0, AUTO_FRIEND[2], tt, 8);
  }

  if (id === 5) {
    // FROZEN INK: hero scribbles, the line dies, he
    // shakes the pen; friend writes on smoothly; two
    // kids run past into the house yard.
    const scribble = u > 0.12 && u < 0.5, shake = u >= 0.5 && u < 0.68;
    out.places.push(person(cam, HERO, PEN_HERO[0] + shiver(tt, 1), stamp(tt, 1) * 0.5, PEN_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : u < 0.68 ? "nervous" : "dazed", blink: lidAt(tt, 41), tilt: shake ? 4 * Math.sin(tt * 26) : 0 }));
    out.places.push(person(cam, FRIEND, PEN_FRIEND[0] + shiver(tt, 2), stamp(tt, 2) * 0.5, PEN_FRIEND[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 63) }));
    blob(out, PEN_HERO[0], 0, PEN_HERO[2]); blob(out, PEN_FRIEND[0], 0, PEN_FRIEND[2]);
    const jx = scribble ? 0.03 * Math.sin(tt * 31) : 0, jy = scribble ? 0.02 * Math.sin(tt * 27) : 0;
    out.fx.push({ key: "paperBroken", cw: 300, ch: 380, draw: drawPaper(true), x: PEN_HERO[0] + 0.42 + jx, y: 1.06 + jy, z: PEN_HERO[2] + 0.34, w: 0.5, h: 0.63, rot: -0.08 });
    out.fx.push({ key: "paperOk", cw: 300, ch: 380, draw: drawPaper(false), x: PEN_FRIEND[0] - 0.42, y: 1.06, z: PEN_FRIEND[2] + 0.34, w: 0.5, h: 0.63, rot: 0.08 });
    const ku = clamp01((u - 0.08) / 0.85);
    const k1x = -57.4 + 10.8 * ku, k2x = -58.4 + 10.8 * ku;
    if (ku < 1) {
      out.places.push(person(cam, KID1, k1x, Math.abs(Math.sin(tt * 9)) * 0.05, -14.2, { mode: "march", phase: (tt * 2.6) % 1, expr: "grin", blink: lidAt(tt, 105) }, 0.72));
      out.places.push(person(cam, KID2, k2x, Math.abs(Math.sin(tt * 9 + 1)) * 0.05, -15.1, { mode: "march", phase: (tt * 2.6 + 0.5) % 1, expr: "laugh", blink: lidAt(tt, 111) }, 0.72));
      blob(out, k1x, 0, -14.2, 0.72); blob(out, k2x, 0, -15.1, 0.72);
    }
    breath(out, PEN_HERO[0], 0, PEN_HERO[2], tt, 9); breath(out, PEN_FRIEND[0], 0, PEN_FRIEND[2], tt, 10);
  }

  if (id === 6) {
    // GRAVES THAWED WITH FIRE: a local's pick bounces
    // off the frozen ground (burst on each strike),
    // another fans the bonfire; the duo help and cough.
    const strike = 0.5 + 0.5 * Math.sin(tt * 2.3);
    out.places.push(person(cam, LOCAL1, DIG_POS[0], 0, DIG_POS[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), prop: ["hammer", q(strike, 30)] }));
    out.places.push(person(cam, LOCAL2, FAN_POS[0], stamp(tt, 3) * 0.5, FAN_POS[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 92), wave: q(0.5 + 0.42 * Math.sin(tt * 3.1), 30) }));
    const cough = (u > 0.3 && u < 0.42) || (u > 0.62 && u < 0.74);
    out.places.push(person(cam, HERO, FIRE_HERO[0] + shiver(tt, 1), stamp(tt, 1) * 0.5, FIRE_HERO[2],
      { mode: "stand", expr: cough ? "pained" : "nervous", blink: lidAt(tt, 41), wave: q(0.5 + 0.42 * Math.sin(tt * 3.1 + 1), 30) }));
    out.places.push(person(cam, FRIEND, FIRE_FRIEND[0] + shiver(tt, 2), stamp(tt, 2) * 0.5, FIRE_FRIEND[2],
      { mode: "stand", expr: cough ? "pained" : "grin", blink: lidAt(tt, 63), wave: q(0.5 + 0.42 * Math.sin(tt * 3.1 + 2), 30) }));
    blob(out, DIG_POS[0], 0, DIG_POS[2]); blob(out, FAN_POS[0], 0, FAN_POS[2]);
    blob(out, FIRE_HERO[0], 0, FIRE_HERO[2]); blob(out, FIRE_FRIEND[0], 0, FIRE_FRIEND[2]);
    if (strike > 0.93) {
      const bu = (strike - 0.93) / 0.07;
      out.fx.push({ key: `burst|${q(bu, 20)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(bu, 20), "#dff2ff", 8, 30, 170), x: DIG_POS[0] + 0.55, y: 0.3, z: DIG_POS[2] + 0.4, w: 0.8, h: 0.8 });
    }
    breath(out, FIRE_HERO[0], 0, FIRE_HERO[2], tt, 11); breath(out, FIRE_FRIEND[0], 0, FIRE_FRIEND[2], tt, 12);
  }

  if (id === 7) {
    // STROGANINA: the local slices frozen fish; the
    // hero bites, hops with toothache under circling
    // stars; everyone laughs and waves at the camera.
    const bite = u > 0.46 && u < 0.62;
    const hop = bite ? Math.sin(Math.PI * clamp01((u - 0.46) / 0.16)) * 0.22 : 0;
    const cut = 0.5 + 0.5 * Math.sin(tt * 1.7);
    out.places.push(person(cam, LOCAL1, EAT_LOCAL[0], stamp(tt, 3) * 0.4, EAT_LOCAL[2],
      { mode: "stand", expr: u > 0.62 ? "laugh" : "smile", blink: lidAt(tt, 87), prop: ["hammer", q(cut, 30)] }));
    out.places.push(person(cam, HERO, EAT_HERO[0] + shiver(tt, 1), hop + stamp(tt, 1) * 0.4, EAT_HERO[2],
      { mode: "stand", expr: bite ? "shock" : u > 0.62 ? "laugh" : "smile", blink: lidAt(tt, 41), wave: u > 0.85 ? q(0.5 + 0.4 * Math.sin(tt * 4), 30) : undefined }));
    out.places.push(person(cam, FRIEND, EAT_FRIEND[0] + shiver(tt, 2), stamp(tt, 2) * 0.4, EAT_FRIEND[2],
      { mode: "stand", expr: u > 0.46 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: u > 0.85 ? q(0.5 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }));
    blob(out, EAT_LOCAL[0], 0, EAT_LOCAL[2]); blob(out, EAT_HERO[0], 0, EAT_HERO[2]); blob(out, EAT_FRIEND[0], 0, EAT_FRIEND[2]);
    out.fx.push({ key: "fish", cw: 420, ch: 220, draw: drawFish, x: EAT_LOCAL[0] + 0.15, y: 1.02, z: EAT_LOCAL[2] + 0.55, w: 0.85, h: 0.45 });
    if (bite) {
      const su2 = (tt * 0.9) % 1;
      out.fx.push({ key: `stars|${q(su2, 30)}`, cw: 420, ch: 210, draw: (p) => fxStars(p, q(su2, 30)), x: EAT_HERO[0], y: 2.15 + hop, z: EAT_HERO[2] + 0.2, w: 0.8, h: 0.4 });
    }
    breath(out, EAT_HERO[0], 0, EAT_HERO[2], tt, 13); breath(out, EAT_FRIEND[0], 0, EAT_FRIEND[2], tt, 14);
  }

  return out;
};
