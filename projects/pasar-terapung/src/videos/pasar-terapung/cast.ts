// The cast of the PASAR TERAPUNG frame as
// lit flat sprites in the 3D world — the
// SAMPLE style (mromidev/claude-animated-
// shorts): 2D bean-head characters drawn with
// toon.ts (bodyFront), acting for real inside
// the 3D world — here, riding wooden jukung
// boats on the Martapura River at dawn: the
// hero paddling to market, traders in tanggui
// hats selling fruit boat to boat, the whole
// floating market bobbing on the water.
// EVERYONE moves in every shot: riders paddle,
// wave, haggle and laugh; boats glide and bob.
// Tone: golden dawn light, then bright day.
// NO claim boards anywhere: the facts ride on
// the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, easeIn, SET_CXS, hillY, boatPh, boatBob, DECK_Y, BOATS_A, BOATS_B, BOATS_C, BOATS_D, BOATS_E } from "./story";
import type { BoatSpot } from "./story";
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
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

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
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, pitch = 0, tag?: string): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed };
  const key = `F|${who.okey}|${fkey(f2)}|${q(pitch, 24)}${tag ? `|tag:${tag}` : ""}`;
  return { key, x, y, z, scale, pitch, draw: (p) => { bodyFront(p, who.o, f2); }, size: [w, h, k] };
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
// TRADER: the market woman — pink kebaya, tanggui
// hat (bonnet), the face of the floating market.
// She haggles from her fruit-laden jukung.
const TRADER: Who = { i: 95, o: { jacket: "#c25a7a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbTrader" };

// ---------------- the crowd (outfit index in story.ts) ----------------
// Lok Baintan traders in bright kebayas —
// bonnets (tanggui) and caps against the dawn,
// fruit baskets in every other boat.
const CROWD: Who[] = [
  { i: 31, o: { jacket: "#e8722a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "bonnet", skin: "#f5c9a0" }, okey: "bbCrow0" },
  { i: 32, o: { jacket: "#c0353a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#8a5a3a" }, okey: "bbCrow1" },
  { i: 33, o: { jacket: "#1fa8b8", pants: "#2e3440", boots: "#1a1a1e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbCrow2" },
  { i: 34, o: { jacket: "#ffd23a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbCrow3" },
  { i: 35, o: { jacket: "#a06ae8", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbCrow4" },
  { i: 36, o: { jacket: "#ff8a3c", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbCrow5" },
  { i: 37, o: { jacket: "#1f8a96", pants: "#2e3440", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbCrow6" },
  { i: 38, o: { jacket: "#c0353a", pants: "#3a3230", boots: "#5a3b2a", hat: "bonnet", skin: "#8a5a3a" }, okey: "bbCrow7" },
  { i: 39, o: { jacket: "#3ab86a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbCrow8" },
  { i: 40, o: { jacket: "#3a6ab4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbCrow9" },
  { i: 41, o: { jacket: "#f2ede2", pants: "#2e3440", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbCrow10" },
  { i: 42, o: { jacket: "#2c8ab8", pants: "#2a2a30", boots: "#2a2a2e", hat: "bonnet", sash: "#ffd23a", skin: "#d9a67c" }, okey: "bbCrow11" },
  { i: 43, o: { jacket: "#ffb347", pants: "#3a2a30", boots: "#3a2a2e", hat: "cap", cap: "#f5a623", skin: "#f5c9a0" }, okey: "bbCrow12" },
  { i: 44, o: { jacket: "#3d6fb4", pants: "#2e3440", boots: "#2a2a2e", hat: "bonnet", skin: "#eec39a" }, okey: "bbCrow13" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / cheering arms: the wave arm oscillates
 *  so every standing figure keeps moving. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const cx = SET_CXS[id - 1];

  // riders seated in their boats — spots are
  // BoatSpots: [ox, oz, sc, vi, tag?] —
  // destructure FIVE elements, never four.
  // Riders sit at deck height + the SAME bob
  // world.ts gives the hull (boatPh/boatBob of
  // the LOCAL spot coords), so rider and boat
  // rise and fall together. NO contact blobs:
  // the hull grounds the rider, not the water.
  const boatCrowd = (spots: BoatSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi, tag] of spots) {
      const who = CROWD[vi];
      const ph = boatPh(ox, oz);
      out.places.push(person(cam, who, cx + ox, DECK_Y + boatBob(tt, ph), oz,
        { mode: "sit", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04, tag));
    }
  };
  // a rider SEATED in a boat: sit mode, arms
  // forward as if holding a paddle, bobbing
  // with the hull, waving/haggling the whole shot.
  const sit = (who: Who, ox: number, oz: number, fo: FrontOpts, sc = 1) => {
    const ph = boatPh(ox, oz);
    out.places.push(person(cam, who, cx + ox, DECK_Y + boatBob(tt, ph), oz, fo, sc, 0.04));
  };
  // a boat SAILING: the rider glides from
  // zFrom to zTo across the shot window,
  // seated and paddling all the way.
  const sail = (who: Who, ox: number, zFrom: number, zTo: number, u0: number, u1: number,
    expr: Expr, sc = 1) => {
    const u2 = clamp01((u - u0) / Math.max(0.01, u1 - u0));
    const e = 0.3 * u2 + 0.7 * easeIn(u2);
    const z = lerp(zFrom, zTo, e);
    const ph = boatPh(ox, z);
    out.places.push(person(cam, who, cx + ox, DECK_Y + boatBob(tt, ph), z,
      { mode: "sit", phase: (zFrom - z) * 1.15 + who.i, expr, blink: lidAt(tt, who.i), wave: q(0.6 + 0.25 * Math.sin(tt * 2.4 + who.i), 30), headTilt: q(0.05 * Math.sin(tt * 1.3 + who.i), 30) }, sc, 0.04));
    return z;
  };

  if (id === 1) {
    // HOOK: the flotilla already packed (world.ts)
    // in the dawn mist — the hero + friend
    // ALREADY paddling through it from frame 0,
    // traders haggling from every boat.
    sail(HERO, -3.2, -7.5, -10.5, 0, 1, u < 0.45 ? "shock" : "grin");
    sail(FRIEND, 3.4, -6.5, -9.5, 0, 1, u < 0.5 ? "shock" : "nervous");
    boatCrowd(BOATS_A, 2.6);
  }

  if (id === 2) {
    // THE WIDE RIVER: stilt houses + palms on
    // the banks, boats streaming to market — the
    // hero + friend paddle after the crowd,
    // traders waving their wares.
    sail(HERO, -7, -6.5, -9.5, 0, 1, u < 0.3 ? "stern" : "grin");
    sail(FRIEND, -2, -10, -13, 0, 1, u < 0.3 ? "stern" : "nervous");
    boatCrowd(BOATS_B, 2.2);
  }

  if (id === 3) {
    // THE TRADE (re-hook): the hero's jukung
    // pulls up beside the trader's fruit boat —
    // she haggles, he grins, the friend watches
    // from his own boat, both hulls bobbing.
    sit(HERO, -2.2, -7,
      { mode: "sit", expr: "grin", blink: lidAt(tt, 41), wave: q(0.7 + 0.2 * Math.sin(tt * 2.4), 30), headTilt: q(0.05 * Math.sin(tt * 1.1), 30) });
    sit(TRADER, 2.4, -9,
      { mode: "sit", expr: "laugh", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.6), headTilt: signTilt(tt, 95) });
    sit(FRIEND, -6, -11,
      { mode: "sit", expr: "nervous", blink: lidAt(tt, 63), wave: signWave(tt, 63, 1.2, 0.2, 0.5), headTilt: q(0.16 + 0.03 * Math.sin(tt * 0.9), 30) });
    boatCrowd(BOATS_C, 2.6);
  }

  if (id === 4) {
    // THE BOAT JAM: boats wedged together, the
    // hero stuck in the middle — everyone
    // paddling, laughing, jostling for a gap.
    sit(HERO, 1.5, -7.5,
      { mode: "sit", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.75 + 0.2 * Math.sin(tt * 2.6), 30), headTilt: q(-0.04 + 0.03 * Math.sin(tt * 1.2), 30) });
    sit(FRIEND, -2, -8,
      { mode: "sit", expr: "shock", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.0), headTilt: signTilt(tt, 63) });
    boatCrowd(BOATS_D, 2.4);
  }

  if (id === 5) {
    // THE EMPTY RIVER: the punchline — 9 AM,
    // the market gone, the hero paddling home
    // alone with a basket of fruit, the friend
    // yawning beside him in the same jukung.
    sit(HERO, -0.25, -9,
      { mode: "sit", expr: "grin", blink: lidAt(tt, 41), wave: q(0.6 + 0.2 * Math.sin(tt * 2.2), 30), headTilt: q(-0.05 + 0.03 * Math.sin(tt * 1.1), 30) });
    sit(FRIEND, 0.25, -9,
      { mode: "sit", expr: u < 0.5 ? "nervous" : "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 1.0, 0.2, 0.45), headTilt: q(0.16 + 0.03 * Math.sin(tt * 0.9), 30) });
  }

  return out;
};
