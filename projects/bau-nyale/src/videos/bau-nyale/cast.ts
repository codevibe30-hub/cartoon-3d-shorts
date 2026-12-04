// The cast of the BAU NYALE frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D
// bean-head characters drawn with toon.ts
// (bodyFront), acting for real inside the 3D
// world — here, wading into the dawn sea to
// scoop wriggling nyale worms, watching
// Princess Mandalika dive from the Seger
// cliff, tasting the catch, and arriving too
// late the morning after.
// EVERYONE moves in every shot: wading,
// scooping, pointing, diving, eating, running.
// Tone: pre-dawn gold, bright day at the end.
// NO claim boards anywhere: the facts ride on
// the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, SET_CXS, GROUND_Y, CLIFF, CLIFF_TOP_Y, DIVE_X, DIVE_Z } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "bnHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bnFriend" };
// PRINCESS MANDALIKA: pink dress, bonnet — the legend herself.
const PRINCESS: Who = { i: 77, o: { jacket: "#e86a9a", pants: "#b83a72", boots: "#7a2a4e", hat: "bonnet", skin: "#a06a42" }, okey: "bnPrincess" };

// ---------------- the Sasak crowd ----------------
// Festival folk in bright clothes — caps,
// hair, bonnets; they wade, scoop, watch, eat.
const CROWD: Who[] = [
  { i: 31, o: { jacket: "#e8722a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#8a5a3a" }, okey: "bnCrow0" },
  { i: 32, o: { jacket: "#c0353a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#8a5a3a" }, okey: "bnCrow1" },
  { i: 33, o: { jacket: "#1fa8b8", pants: "#2e3440", boots: "#1a1a1e", hat: "hair", hair: "#1a1a1e", skin: "#6a4025" }, okey: "bnCrow2" },
  { i: 34, o: { jacket: "#ffd23a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#a06a42" }, okey: "bnCrow3" },
  { i: 35, o: { jacket: "#a06ae8", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", skin: "#8a5a3a" }, okey: "bnCrow4" },
  { i: 36, o: { jacket: "#3ab86a", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#6a4025" }, okey: "bnCrow5" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / gesturing arms: the wave arm oscillates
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

  // a standing figure on the land: stamp bob +
  // waving arm + head tilt, blob at the feet
  const stand = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a standing figure WAIST-DEEP in the sea:
  // feet sunk below the water plane, scooping
  // arm working, a wider soft ring at the water
  const wade = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.15, waveHi = 0.8, waveRate = 2.6, sc = 1) => {
    const x = cx + ox, z = oz;
    const bobY = -0.42 + Math.sin(tt * 1.7 + who.i) * 0.045;
    out.places.push(person(cam, who, x, bobY, z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, 0.0, z, sc * 1.25);
  };
  // a walking figure: glides from (ox0,oz0) to
  // (ox1,oz1) as the shot progress runs p0..p1,
  // legs swinging with the distance covered
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1, sink = 0) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    out.places.push(person(cam, who, x, GROUND_Y - sink + (sink > 0 ? Math.sin(tt * 1.7 + who.i) * 0.04 : 0), z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };

  if (id === 1) {
    // HOOK: the sea already swarming — the hero
    // + friend WADE IN through the shallows
    // toward the worm beds, marching in the
    // water, grinning in disbelief.
    const p = 0.1 + 0.9 * u;
    walk(HERO, -1.9, -2.2, -1.3, -5.4, p, u < 0.35 ? "shock" : "grin", "march", 1, 0.3);
    walk(FRIEND, 1.7, -2.8, 1.25, -6.0, p, "grin", "march", 1, 0.3);
    // the crowd is ALREADY in the water all
    // around them, scooping from frame 0
    wade(CROWD[0], -4.6, -8.6, "grin", 0.1, 0.85, 2.8, 0.95);
    wade(CROWD[1], 4.4, -9.4, "grin", 0.1, 0.85, 2.4, 0.95);
    wade(CROWD[2], -7.6, -11.5, "neutral", 0.15, 0.8, 2.2, 0.9);
    wade(CROWD[3], 7.4, -12.5, "grin", 0.1, 0.85, 2.6, 0.9);
    wade(CROWD[4], -3.1, -13.5, "neutral", 0.15, 0.8, 2.0, 0.85);
    wade(CROWD[5], 3.3, -14.5, "grin", 0.1, 0.85, 2.5, 0.85);
  }

  if (id === 2) {
    // THE SCOOP: waist-deep, the hero LIFTS his
    // net hand high (wave pinned high, fast),
    // dripping worms; the friend scoops beside
    // him; two more villagers work behind.
    wade(HERO, -1.35, -6.9, u < 0.3 ? "shock" : "grin", 0.8, 0.99, 3.0);
    wade(FRIEND, 1.35, -7.7, "grin", 0.1, 0.9, 3.2);
    wade(CROWD[0], -4.9, -11.5, "grin", 0.1, 0.85, 2.7, 0.95);
    wade(CROWD[3], 5.1, -12.5, "neutral", 0.15, 0.8, 2.3, 0.95);
  }

  if (id === 3) {
    // THE LEGEND: the princess on the cliff top.
    // u < 0.42 she stands, arms spreading wide
    // in farewell; 0.42..0.7 she DIVES in an arc
    // off the rock toward the deep water; after
    // that she is gone — the worms spread below.
    const px = CLIFF[0], pz = CLIFF[1];
    if (u < 0.42) {
      const x = cx + px;
      out.places.push(person(cam, PRINCESS, x, CLIFF_TOP_Y + stamp(tt, PRINCESS.i), pz,
        { mode: "stand", expr: u < 0.2 ? "neutral" : "smile_closed", blink: lidAt(tt, PRINCESS.i), wave: signWave(tt, PRINCESS.i, 1.1, 0.55, 0.99), headTilt: signTilt(tt, PRINCESS.i) }, 1));
    } else if (u < 0.7) {
      const du = (u - 0.42) / 0.28;
      const x = cx + px + (DIVE_X - px) * du;
      const y = CLIFF_TOP_Y * (1 - du * du) + 0.1 * du * du;
      const z = pz + (DIVE_Z - pz) * du;
      out.places.push(person(cam, PRINCESS, x, y, z,
        { mode: "fall", expr: "neutral", blink: 0, wave: 0.95, headTilt: 0 }, 1, q(-1.15 * du, 24), "dive"));
    }
    // the princes + villagers on the beach
    // below: watching up, then gasping at the
    // splash, then marvelling at the worms
    const expr: Expr = u < 0.42 ? "neutral" : u < 0.72 ? "shock" : "grin";
    stand(CROWD[0], -1.6, 2.2, expr, 0.2, 0.6, 1.2);
    stand(CROWD[1], 0.4, 3.4, expr, 0.2, 0.6, 1.0);
    stand(CROWD[2], 2.2, 1.6, expr, 0.2, 0.6, 1.3, 0.95);
    stand(HERO, -3.4, 3.8, expr, 0.2, 0.65, 1.2);
    stand(FRIEND, 3.9, 3.0, expr, 0.2, 0.65, 1.1, 0.95);
  }

  if (id === 4) {
    // THE TASTING: at the stalls the hero dares
    // the raw bite — nervous with the bowl hand
    // low, then delighted, hand up; the friend
    // laughs; villagers eat around the mats.
    stand(HERO, -1.25, 1.6, u < 0.45 ? "nervous" : u < 0.65 ? "shock" : "grin", u < 0.45 ? 0.1 : 0.55, u < 0.45 ? 0.4 : 0.98, u < 0.45 ? 1.2 : 2.2);
    stand(FRIEND, 1.35, 0.9, "laugh", 0.35, 0.8, 1.8);
    stand(CROWD[1], -3.6, -0.6, "grin", 0.1, 0.45, 1.5, 0.95);
    stand(CROWD[4], 3.7, -0.9, "grin", 0.1, 0.45, 1.4, 0.95);
    stand(CROWD[5], 0.2, -2.6, "neutral", 0.1, 0.4, 1.3, 0.9);
  }

  if (id === 5) {
    // TOO LATE: the hero SPRINTS in with his
    // empty net, stops dead in the empty sea,
    // looking around — nothing. The friend on
    // the sand points at the high sun, shrugs,
    // then both crack up.
    if (u < 0.42) {
      const p = u / 0.42;
      walk(HERO, -0.7, 3.6, -0.9, -5.6, p, "grin", "march", 1, 0.22);
    } else {
      wade(HERO, -0.9, -5.6, u < 0.75 ? "shock" : "dazed", 0.1, 0.35, 1.0);
    }
    stand(FRIEND, 1.7, 1.2, u < 0.5 ? "laugh" : "grin", 0.75, 0.99, 1.6);
    // one lucky villager strolls off home with
    // a full bucket while the hero despairs
    const p = 0.15 + 0.8 * u;
    walk(CROWD[2], 3.4, -1.5, 9.5, -0.5, p, "grin", "stroll", 0.95);
  }

  return out;
};
