// The cast of the Goa Jomblang frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — gaping at
// the giant sinkhole, trekking its rim, watching
// the hero hang WHOLE on the single rope, landing
// in the trapped ancient forest, craning up at the
// sky mouth, and standing in the cahaya surga beam.
// The GUIDE is a Jomblang caving guide — orange
// suit, yellow safety helmet. Guest cast: two
// WINCH CREW cranking the manual lowering drum,
// and a PHOTOGRAPHER with a tripod hunting the
// light beam. NO claim boards anywhere: the facts
// ride on the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards shaded
// by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, TREK_GUIDE, RIG_GUIDE, RIG_FRIEND, WINCH_POS, FLR_GUIDE, FLR_HERO, FLR_FRIEND, UP_GUIDE, UP_HERO, UP_FRIEND, BM_GUIDE, BM_HERO, BM_FRIEND, PHOTO_POS } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "gjHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "gjFriend" };
// GUIDE: a Jomblang caving guide — orange suit, yellow safety helmet.
const GUIDE: Who = { i: 87, o: { jacket: "#d9622b", pants: "#33383f", boots: "#3a2a1c", hat: "cap", cap: "#f7c948" }, okey: "gjGuide" };
// WINCH CREW: the lowering team at the manual drum.
const CREW1: Who = { i: 95, o: { jacket: "#2e4a6b", pants: "#33383f", boots: "#2a1c10", hat: "cap", cap: "#37414f", skin: "#c98d64" }, okey: "gjCrew1" };
const CREW2: Who = { i: 149, o: { jacket: "#6b6f75", pants: "#2e3440", boots: "#2a1c10", hat: "cap", cap: "#8a2f2a", skin: "#8a5a3a" }, okey: "gjCrew2" };
// PHOTO: the guest photographer — khaki vest, dark cap.
const PHOTO: Who = { i: 111, o: { jacket: "#b8a888", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#2e3440", skin: "#c98d64" }, okey: "gjPhoto" };
// Background visitors at the far rim.
const TOUR1: Who = { i: 137, o: { jacket: "#d94f6a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#4a2c14", skin: "#c98d64" }, okey: "gjTour1" };
const TOUR3: Who = { i: 121, o: { jacket: "#3f8fb5", pants: "#33383f", boots: "#2a2a2e", hat: "cap", cap: "#e8e2d2", skin: "#8a5a3a" }, okey: "gjTour3" };

// ---------------- bespoke drawings ----------------
/** The photographer's tripod + camera: three legs
 *  splayed, a boxy camera with a lens cylinder on
 *  top. 220x260. */
export const drawTripod = (p: Pen) => {
  // legs
  p.line([[110, 96], [58, 246]], "#2e3440", 11);
  p.line([[110, 96], [110, 250]], "#2e3440", 11);
  p.line([[110, 96], [164, 246]], "#2e3440", 11);
  p.line([[84, 168], [138, 168]], "#454c58", 7);
  // head + camera body
  p.poly([[92, 66], [128, 66], [128, 98], [92, 98]], "#454c58", 4);
  p.poly([[66, 30], [154, 30], [154, 72], [66, 72]], "#22262e", 5);
  p.poly([[72, 36], [96, 36], [96, 48], [72, 48]], "#8a939e", 0);
  // the lens, pointing away (-Z, drawn as rings)
  p.ell(132, 51, 13, 13, "#101318", 3);
  p.ell(132, 51, 7, 7, "#7fb8d8", 0);
  p.dot(129, 47, 2.5, "#ffffff");
  // a red record dot
  p.dot(146, 38, 3.5, "#d23c2a");
};
/** Water drips falling from the cave roof: thin
 *  streaks + droplets, cyc 0..1. 120x260, soft. */
export const drawDrips = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 4; i++) {
    const u = (cyc + i * 0.27) % 1;
    const x = 22 + (i * 29) % 84;
    const y = 8 + u * 210;
    const a = (0.75 * (u < 0.85 ? 1 : (1 - u) / 0.15)).toFixed(3);
    p.line([[x, y - 16], [x, y]], `rgba(214,238,250,${a})`, 3.5);
    p.ell(x, y + 5, 4.5, 6.5, `rgba(226,244,252,${a})`, 0);
  }
};
/** Dust sparkles dancing inside the light beam:
 *  tiny star motes, phase 0..1. 240x240, soft. */
export const drawSparkle = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    p.ell(x, y, r, r, `rgba(255,246,205,${a})`, 0);
    p.line([[x - r * 2.1, y], [x + r * 2.1, y]], `rgba(255,246,205,${(Number(a) * 0.6).toFixed(3)})`, 1.6);
    p.line([[x, y - r * 2.1], [x, y + r * 2.1]], `rgba(255,246,205,${(Number(a) * 0.6).toFixed(3)})`, 1.6);
  }
};
/** Expanding rings where the drips land; cyc 0..1.
 *  300x300, flat, soft. */
export const drawPuddle = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (cyc + i / 3) % 1;
    p.ell(150, 150, 18 + u * 118, (18 + u * 118) * 0.36, `rgba(225,242,250,${(0.5 * (1 - u)).toFixed(3)})`, 5);
  }
};
const drips = (out: Stage, x: number, y: number, z: number, tt: number, seed: number) => {
  const cyc = (tt * 0.5 + seed * 0.37) % 1;
  out.fx.push({ key: `drips|${q(cyc, 16)}`, cw: 120, ch: 260, draw: drawDrips(q(cyc, 16)), x, y, z, w: 0.85, h: 1.85, soft: true });
};
const puddle = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.5 + seed * 0.31) % 1;
  const w = 1.6 * big;
  out.fx.push({ key: `puddle|${q(cyc, 16)}`, cw: 300, ch: 300, draw: drawPuddle(q(cyc, 16)), x, y: 0.04, z, w, h: w * 0.4, flat: true, soft: true });
};
const sparkle = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.35 + seed * 0.23) % 1, 20);
  const w = 2.6 * big;
  out.fx.push({ key: `spark|${ph}`, cw: 240, ch: 240, draw: drawSparkle(ph), x, y, z, w, h: w, soft: true });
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
    // HOOK: the giant hole fills the frame behind —
    // the beam already falling to the glowing
    // forest floor; the duo march in at the near
    // rim, stop, and point down into the light; the
    // guide explains; two visitors stroll the FAR
    // rim across the hole.
    const arr = smooth(clamp01(u / 0.42));
    const hz = -8.2 + (HERO_SPOT[2] + 8.2) * arr, fz = -8.8 + (FRIEND_SPOT[2] + 8.8) * arr;
    const moving = u < 0.42;
    out.places.push(person(cam, TOUR1, -8.6 + 2.4 * u, 0, -27.6, { mode: "stroll", phase: ph, expr: "smile", blink: lidAt(tt, 137) }, 0.85));
    out.places.push(person(cam, TOUR3, 9.2 - 2.2 * u, 0, -27.9, { mode: "stroll", phase: (ph + 0.5) % 1, expr: "neutral", blink: lidAt(tt, 121) }, 0.85));
    blob(out, -8.6 + 2.4 * u, 0, -27.6, 0.85); blob(out, 9.2 - 2.2 * u, 0, -27.9, 0.85);
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], GUIDE_POS[1] + stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.72 + 0.14 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.42 ? "nervous" : u < 0.72 ? "shock" : "grin", blink: lidAt(tt, 41), wave: u >= 0.5 ? q(0.7 + 0.16 * Math.sin(tt * 2.2), 30) : undefined }, 1, u >= 0.42 ? 0.16 : 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.42 ? "nervous" : u < 0.72 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: u >= 0.55 ? q(0.55 + 0.2 * Math.sin(tt * 2.4 + 1), 30) : undefined }, 1, u >= 0.42 ? 0.16 : 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
  }

  if (id === 2) {
    // THE DOLINE: the trio treks the rim path
    // toward the giant hole as it opens up in the
    // green karst; the guide strides ahead pointing
    // at the rim, the duo hurry after, amazed.
    const gx = TREK_GUIDE[0] + 1.3 * u, hx = TREK_HERO[0] + 1.3 * u, fx2 = TREK_FRIEND[0] + 1.3 * u;
    out.places.push(person(cam, GUIDE, gx, TREK_GUIDE[1] + stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.28 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, hx, TREK_HERO[1] + stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: u < 0.5 ? "neutral" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, TREK_FRIEND[1] + stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, gx, TREK_GUIDE[1], TREK_GUIDE[2]); blob(out, hx, TREK_HERO[1], TREK_HERO[2]); blob(out, fx2, TREK_FRIEND[1], TREK_FRIEND[2]);
  }

  if (id === 3) {
    // THE ROPE: the winch crew CRANK the manual
    // drum (arms circling), the guide leans over
    // the edge supervising, the friend waves
    // encouragement — and the HERO hangs WHOLE on
    // the single rope over the black shaft, swaying
    // gently as he sinks past the rock wall.
    const sink = smooth(clamp01((u - 0.08) / 0.8));
    const hy = -0.5 - 4.4 * sink;
    const hx = 30.5 + Math.sin(tt * 0.9) * 0.13 * (0.3 + sink);
    out.places.push(person(cam, CREW1, WINCH_POS[0] - 0.75, stamp(tt, 4) * 0.5, WINCH_POS[2] + 0.35,
      { mode: "stand", expr: "stern", blink: lidAt(tt, 95), wave: q(0.5 + 0.42 * Math.sin(tt * 5.2), 30) }));
    out.places.push(person(cam, CREW2, WINCH_POS[0] + 0.8, stamp(tt, 5) * 0.5, WINCH_POS[2] - 0.3,
      { mode: "stand", expr: "stern", blink: lidAt(tt, 149), wave: q(0.5 + 0.42 * Math.sin(tt * 5.2 + Math.PI), 30) }));
    blob(out, WINCH_POS[0] - 0.75, 0, WINCH_POS[2] + 0.35); blob(out, WINCH_POS[0] + 0.8, 0, WINCH_POS[2] - 0.3);
    out.places.push(person(cam, GUIDE, RIG_GUIDE[0], stamp(tt, 3) * 0.5, RIG_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.66 + 0.12 * Math.sin(tt * 1.8), 30) }, 1, 0.2));
    out.places.push(person(cam, FRIEND, RIG_FRIEND[0], stamp(tt, 2) * 0.5, RIG_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "nervous" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.38 * Math.sin(tt * 3.6), 30) }, 1, 0.14));
    blob(out, RIG_GUIDE[0], 0, RIG_GUIDE[2]); blob(out, RIG_FRIEND[0], 0, RIG_FRIEND[2]);
    out.places.push(person(cam, HERO, hx, hy, -5.7,
      { mode: "stand", expr: u < 0.45 ? "nervous" : u < 0.75 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.88 + 0.05 * Math.sin(tt * 1.4), 30) }, 1, 0));
  }

  if (id === 4) {
    // THE ANCIENT FOREST: down on the cave floor —
    // the hero has just landed (a little bounce),
    // the trio look around the trapped purba forest
    // in wonder; drips fall from the dark roof into
    // a puddle; the guide points out the old trees.
    const bounce = Math.abs(Math.sin(clamp01(u / 0.22) * Math.PI)) * 0.16 * (u < 0.22 ? 1 : 0);
    drips(out, 58.2, 2.6, -9.5, tt, 2);
    drips(out, 63.8, 2.9, -11, tt + 0.4, 5);
    puddle(out, 61.8, -8.2, tt, 3, 1.0);
    out.places.push(person(cam, GUIDE, FLR_GUIDE[0], stamp(tt, 3) * 0.5, FLR_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.3 * Math.sin(tt * 2.0), 30) }));
    out.places.push(person(cam, HERO, FLR_HERO[0], bounce + stamp(tt, 1) * 0.5, FLR_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), headTilt: q(0.26 * Math.sin(tt * 1.2), 30), wave: q(0.55 + 0.25 * Math.sin(tt * 2.2), 30) }, 1, -0.06));
    out.places.push(person(cam, FRIEND, FLR_FRIEND[0], stamp(tt, 2) * 0.5, FLR_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "laugh", blink: lidAt(tt, 63), headTilt: q(-0.26 * Math.sin(tt * 1.4), 30) }, 1, -0.06));
    blob(out, FLR_GUIDE[0], 0, FLR_GUIDE[2]); blob(out, FLR_HERO[0], 0, FLR_HERO[2]); blob(out, FLR_FRIEND[0], 0, FLR_FRIEND[2]);
  }

  if (id === 5) {
    // NOON APPROACHES: the trio crane their necks
    // up the shaft at the bright sky mouth; the
    // guide points straight up, counting down; the
    // duo shade their eyes, buzzing with wait.
    out.places.push(person(cam, GUIDE, UP_GUIDE[0], stamp(tt, 3) * 0.5, UP_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.92 + 0.05 * Math.sin(tt * 1.6), 30) }, 1, -0.24));
    out.places.push(person(cam, HERO, UP_HERO[0], stamp(tt, 1) * 0.5, UP_HERO[2],
      { mode: "stand", expr: u < 0.55 ? "nervous" : "shock", blink: lidAt(tt, 41), wave: q(0.85 + 0.08 * Math.sin(tt * 2.0), 30) }, 1, -0.24));
    out.places.push(person(cam, FRIEND, UP_FRIEND[0], stamp(tt, 2) * 0.5, UP_FRIEND[2],
      { mode: "stand", expr: u < 0.55 ? "nervous" : "grin", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.8), 30) }, 1, -0.24));
    blob(out, UP_GUIDE[0], 0, UP_GUIDE[2]); blob(out, UP_HERO[0], 0, UP_HERO[2]); blob(out, UP_FRIEND[0], 0, UP_FRIEND[2]);
  }

  if (id === 6) {
    // CAHAYA SURGA: the beam crashes onto the
    // forest floor — dust sparkles swirl in the
    // column; the hero steps to its edge and raises
    // a hand INTO the light; the photographer fires
    // away on the tripod; everyone is lit and awed.
    const step = smooth(clamp01(u / 0.38));
    const hx = BM_HERO[0] - 0.7 + 0.7 * step;
    sparkle(out, 120, 3.6, -11.6, tt, 2, 1.15);
    sparkle(out, 119.2, 1.7, -10.6, tt + 0.5, 6, 0.85);
    out.fx.push({ key: "tripod", cw: 220, ch: 260, draw: drawTripod, x: PHOTO_POS[0] - 0.45, y: 0.02, z: PHOTO_POS[2] + 0.85, w: 0.95, h: 1.12 });
    out.places.push(person(cam, PHOTO, PHOTO_POS[0], stamp(tt, 6) * 0.4, PHOTO_POS[2],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 111), wave: q(0.3 + 0.1 * Math.sin(tt * 1.8), 30) }, 0.98, 0.16));
    blob(out, PHOTO_POS[0], 0, PHOTO_POS[2], 0.98);
    out.places.push(person(cam, GUIDE, BM_GUIDE[0], stamp(tt, 3) * 0.5, BM_GUIDE[2],
      { mode: "stand", expr: u < 0.3 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.7 + 0.18 * Math.sin(tt * 2.0), 30) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1) * 0.5, BM_HERO[2],
      { mode: "stand", expr: u < 0.35 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.94 + 0.04 * Math.sin(tt * 1.6), 30) }, 1, -0.05));
    out.places.push(person(cam, FRIEND, BM_FRIEND[0], stamp(tt, 2) * 0.5, BM_FRIEND[2],
      { mode: "stand", expr: u < 0.35 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.3 * Math.sin(tt * 2.6 + 1), 30) }, 1, -0.05));
    blob(out, BM_GUIDE[0], 0, BM_GUIDE[2]); blob(out, hx, 0, BM_HERO[2]); blob(out, BM_FRIEND[0], 0, BM_FRIEND[2]);
  }

  if (id === 7) {
    // PUNCHLINE + LOOP: the beam thins (world) as
    // its minutes pass; the photographer lowers the
    // camera delighted and gives a thumbs-up; the
    // duo crack up in the last of the light and
    // wave out as the camera pulls back — loop.
    const pack = smooth(clamp01((u - 0.35) / 0.4));
    const px = PHOTO_POS[0] - 0.9 * pack;
    sparkle(out, 120, 3.2, -11.6, tt, 4, 0.8);
    if (u < 0.4) out.fx.push({ key: "tripod", cw: 220, ch: 260, draw: drawTripod, x: PHOTO_POS[0] - 0.45, y: 0.02, z: PHOTO_POS[2] + 0.85, w: 0.95, h: 1.12 });
    out.places.push(person(cam, PHOTO, px, stamp(tt, 6) * 0.5, PHOTO_POS[2],
      { mode: u < 0.35 ? "stand" : "march", phase: (ph + 0.3) % 1, expr: "laugh", blink: lidAt(tt, 111), wave: q(0.6 + 0.3 * Math.sin(tt * 3.0), 30) }, 0.98, 0));
    blob(out, px, 0, PHOTO_POS[2], 0.98);
    out.places.push(person(cam, GUIDE, BM_GUIDE[0], stamp(tt, 3) * 0.5, BM_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.32 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, BM_HERO[0], stamp(tt, 1) * 0.6, BM_HERO[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.55 + 0.4 * Math.sin(tt * 4.2), 30) }, 1, -0.05));
    out.places.push(person(cam, FRIEND, BM_FRIEND[0], stamp(tt, 2) * 0.6, BM_FRIEND[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.4 * Math.sin(tt * 4.2 + 1), 30) }, 1, -0.05));
    blob(out, BM_GUIDE[0], 0, BM_GUIDE[2]); blob(out, BM_HERO[0], 0, BM_HERO[2]); blob(out, BM_FRIEND[0], 0, BM_FRIEND[2]);
  }

  return out;
};
