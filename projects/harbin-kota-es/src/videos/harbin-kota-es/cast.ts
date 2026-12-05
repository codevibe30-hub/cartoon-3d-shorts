// The cast of the HARBIN KOTA ES frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront),
// acting for real inside the 3D world: standing
// before the glowing ice palace in Harbin,
// walking the snow path, watching the carvers
// saw ice out of the frozen Songhua River.
// EVERYONE moves in every shot: walking,
// pointing, waving, reacting. Tone: cold but
// awed — the joke lands on the FRIEND's
// misunderstanding, never on the carvers or the
// guide. NO claim boards anywhere: the facts
// ride on the VO, the subtitles and the action. Pool machinery as the house style: one
// canvas per distinct drawing, yaw-only
// billboards shaded by cardShade(), soft contact
// blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, SET_CXS, GROUND_Y } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "kbHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "kbFriend" };
// GUIDE: the Harbin guide — red jacket, white
// fur-trimmed cap, she leads the group through
// the ice city and shrugs at the joke.
const GUIDE: Who = { i: 71, o: { jacket: "#c0392b", pants: "#262a33", boots: "#3a2a1c", hat: "cap", cap: "#f7f5ef", skin: "#d69a68" }, okey: "hbGuide" };
// CARVER: the ice harvester — orange work jacket,
// dark cap, he saws the river ice into blocks.
const CARVER: Who = { i: 79, o: { jacket: "#d96c1e", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#2a2a2e", skin: "#e0a870" }, okey: "hbCarver" };
const CARVER_B: Who = { i: 83, o: { jacket: "#2e5fa3", pants: "#2e3440", boots: "#241c14", hat: "cap", cap: "#e8e4d8", skin: "#cf9464" }, okey: "hbCarverB" };
// VISITORS: festival guests — teal + purple jackets,
// photographing the palace and sliding down.
const VISITOR_A: Who = { i: 89, o: { jacket: "#2a7a5c", pants: "#3c4652", boots: "#3a2a1c", hat: "cap", cap: "#d8c890", skin: "#c98f5e" }, okey: "hbVisitorA" };
const VISITOR_B: Who = { i: 97, o: { jacket: "#7a4a9e", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#191512", skin: "#eec39a" }, okey: "hbVisitorB" };

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / gesturing arms: the wave arm oscillates
 *  so every standing figure keeps moving. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);
/** eye darts: the gaze steps left / centre /
 *  right / centre about every 0.77 s — eyes are
 *  never locked (Ricks cadence, 4 Des 2026). */
const dart = (tt: number, i: number) => [-1, 0, 1, 0][Math.abs(Math.floor(tt * 1.3 + i)) % 4];
/** expression cycling: the face changes every
 *  ~0.4–0.7 s, following the sentence (4 Des
 *  2026 rule: no flat single expression). */
const cyc = (tt: number, i: number, exprs: Expr[], period = 0.55): Expr =>
  exprs[Math.abs(Math.floor((tt + i * 0.17) / period)) % exprs.length];

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const cx = SET_CXS[id - 1];

  // a standing figure: stamp bob + gesturing arm
  // + head tilt, blob at the feet
  const stand = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1, pitch = 0) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc, pitch));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a walking figure: glides from (ox0,oz0) to
  // (ox1,oz1) as the shot progress runs p0..p1,
  // legs swinging with the distance covered
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1, pitch = 0) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    out.places.push(person(cam, who, x, GROUND_Y, z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc, pitch));
    blob(out, x, GROUND_Y, z, sc);
  };

  if (id === 1) {
    // HOOK (CLOSE-UP→WIDE, set A): the GLOWING
    // ICE PALACE fills the frame, snow falling;
    // hero points UP at the tallest tower, friend
    // stares, the guide gestures at the gate.
    stand(HERO, -1.7, -3.0, cyc(tt, 41, ["shock", "grin"]), 0.6, 0.99, 1.7);
    stand(FRIEND, 1.8, -3.5, cyc(tt, 63, ["shock", "neutral", "grin"]), 0.3, 0.7, 1.4, 0.95);
    stand(GUIDE, 0.9, -6.4, cyc(tt, 71, ["neutral", "grin"], 0.6), 0.75, 0.99, 1.2, 0.98);
  }

  if (id === 2) {
    // CONTEXT (TRACKING, set C): the guide leads
    // hero + friend along the snow path toward
    // the ice city gate, lanterns glowing on both
    // sides; a visitor waves from the pines;
    // another crosses the path.
    walk(GUIDE, 0.8, 3.0, 0.2, -7.0, u, "neutral", "march", 0.98);
    walk(HERO, -1.3, 4.6, -1.9, -5.4, u, cyc(tt, 41, ["grin", "neutral"]), "march");
    walk(FRIEND, 1.7, 5.6, 1.1, -4.4, u, cyc(tt, 63, ["grin", "laugh"]), "march", 0.95);
    stand(VISITOR_A, -4.6, -6.0, cyc(tt, 89, ["grin", "neutral"]), 0.55, 0.95, 1.6, 0.92);
    walk(VISITOR_B, -6.0, -1.8, 5.0, -3.4, clamp01(u * 1.25), "grin", "march", 0.95);
  }

  if (id === 3) {
    // MOCKERY (ARC, set A): the friend delivers
    // the quoted joke — his mouth FLAPS (laugh/
    // grin alternating every 3 frames); the hero
    // cracks up… then the guide shrugs and points
    // at the glowing palace, and the laughter
    // dies into awe.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(FRIEND, 1.5, -2.9, flap, 0.6, 0.99, 2.2, 0.95);
    stand(HERO, -1.6, -3.1, u < 0.5 ? cyc(tt, 41, ["laugh", "grin"]) : cyc(tt, 41, ["nervous", "relief"], 0.5), 0.35, 0.8, 1.6);
    stand(GUIDE, 0.9, -6.4, u < 0.5 ? cyc(tt, 71, ["neutral", "stern"], 0.6) : cyc(tt, 71, ["grin", "relief"], 0.5), 0.75, 0.99, 1.4, 0.98);
  }

  if (id === 4) {
    // THE HARVEST (CRANE, set B): at the river
    // the carvers saw the ice block while the
    // camera cranes down; hero + friend crane
    // their necks, awed; two carvers lean in.
    stand(CARVER, -0.9, -3.2, cyc(tt, 79, ["neutral", "stern"], 0.6), 0.75, 0.99, 1.2, 0.98);
    stand(HERO, 1.15, -2.7, cyc(tt, 41, ["shock", "neutral"]), 0.3, 0.65, 1.4);
    stand(FRIEND, -2.1, -2.3, cyc(tt, 63, ["shock", "nervous"]), 0.3, 0.65, 1.3, 0.95);
    stand(CARVER_B, 2.8, -4.2, cyc(tt, 83, ["neutral", "grin"]), 0.25, 0.6, 1.1, 0.9);
    stand(VISITOR_A, -3.2, -4.0, cyc(tt, 89, ["grin", "neutral"]), 0.25, 0.6, 1.2, 0.9);
  }

  if (id === 5) {
    // THE TRUCK (PUSH-IN, set B): the truck
    // crosses the frozen river (world-animated
    // drive over u 0..0.95); hero + friend watch
    // from the bank, a carver waves at the truck.
    stand(HERO, -3.5, -5.2, cyc(tt, 41, ["nervous", "neutral"]), 0.2, 0.5, 1.2, 0.95);
    stand(FRIEND, 3.7, -5.4, cyc(tt, 63, ["neutral", "nervous"]), 0.2, 0.5, 1.1, 0.92);
    stand(CARVER, 0.5, -5.5, cyc(tt, 79, ["grin", "shock"], 0.6), 0.55, 0.95, 1.6, 0.95);
    stand(CARVER_B, -1.5, -6.0, cyc(tt, 83, ["grin", "shock"]), 0.55, 0.95, 1.6, 0.95);
    stand(VISITOR_B, 2.0, -6.4, cyc(tt, 97, ["grin", "neutral"]), 0.3, 0.6, 1.3, 0.95);
  }

  if (id === 6) {
    // "WAIT…?" (WHIP-PAN, set D): the hero's
    // puzzled face big at the slide's flank as
    // the question lands, the friend mirroring
    // him on the right — then the camera whips
    // to the slide where a visitor rides the sled
    // down (FUJI LESSON: the whip must land on
    // a character + the slide, never a bare snow
    // wall — the guide beside the slide keeps
    // both in frame).
    stand(HERO, -1.85, -5.2, cyc(tt, 41, ["shock", "nervous", "neutral"], 0.45), 0.3, 0.7, 1.5, 1.3);
    stand(FRIEND, 1.7, -4.9, cyc(tt, 63, ["nervous", "shock"], 0.5), 0.3, 0.7, 1.4, 1.15);
    // ox 0.9 (right of the slide) so the slide
    // never covers his face.
    stand(GUIDE, 0.9, -6.2, cyc(tt, 71, ["neutral", "stern"], 0.6), 0.75, 0.99, 1.2, 0.98);
  }

  if (id === 7) {
    // EXPLANATION (ORBIT, set A): "kayak istana
    // pasir di pantai." The whole group stands in
    // a loose semicircle before the palace as the
    // camera orbits; the guide explains, the
    // carver nods, hero + friend moved.
    stand(GUIDE, 0, -4.3, cyc(tt, 71, ["relief", "neutral"], 0.6), 0.5, 0.9, 1.3, 0.98);
    stand(CARVER, -2.7, -4.7, cyc(tt, 79, ["relief", "grin"]), 0.25, 0.6, 1.2, 0.92);
    stand(VISITOR_A, 2.8, -4.5, cyc(tt, 89, ["neutral", "relief"]), 0.25, 0.6, 1.1, 0.97);
    stand(CARVER_B, -1.3, -3.5, cyc(tt, 83, ["grin", "neutral"]), 0.3, 0.7, 1.8, 0.92);
    stand(HERO, -4.1, -3.1, cyc(tt, 41, ["relief", "grin"]), 0.3, 0.7, 1.3, 0.95);
    stand(FRIEND, 4.3, -3.3, cyc(tt, 63, ["grin", "relief"]), 0.3, 0.7, 1.2, 0.92);
  }

  if (id === 8) {
    // SUN ISLAND (TRACKING, set E): hero + friend
    // walk beneath the giant snow sculpture,
    // necks craned up; the guide points at its
    // glowing eyes, a visitor photographs it.
    walk(HERO, -2.5, 2.0, -1.5, -6.0, u, cyc(tt, 41, ["shock", "grin"]), "stroll");
    walk(FRIEND, 2.3, 3.0, 1.3, -5.0, u, cyc(tt, 63, ["grin", "shock"]), "stroll", 0.95);
    stand(GUIDE, 0.4, -8.6, cyc(tt, 71, ["neutral", "grin"], 0.6), 0.5, 0.9, 1.2, 0.9);
    stand(VISITOR_B, -3.0, -7.5, cyc(tt, 97, ["grin", "neutral"]), 0.4, 0.8, 1.3, 0.9);
  }

  if (id === 9) {
    // THE COLD (PUSH, set A): hero + friend rub
    // their hands in the cold, breath steaming;
    // the guide nods slowly beside them, visitors
    // photographing the glowing palace.
    stand(HERO, -1.6, -5.6, cyc(tt, 41, ["relief", "neutral"]), 0.25, 0.6, 1.2);
    stand(FRIEND, 1.9, -5.9, cyc(tt, 63, ["grin", "relief"]), 0.25, 0.6, 1.1, 0.95);
    out.places.push(person(cam, GUIDE, cx + 3.2, GROUND_Y + stamp(tt, GUIDE.i), -6.4,
      { mode: "stand", expr: cyc(tt, 71, ["neutral", "relief"], 0.7), blink: lidAt(tt, GUIDE.i), look: dart(tt, GUIDE.i), wave: signWave(tt, GUIDE.i, 0.8, 0.1, 0.35), headTilt: q(0.13 * Math.sin(tt * 0.85 + GUIDE.i), 30) }, 0.98));
    blob(out, cx + 3.2, GROUND_Y, -6.4, 0.98);
    stand(VISITOR_A, -3.4, -6.2, cyc(tt, 89, ["grin", "shock"]), 0.3, 0.7, 1.3, 0.9);
  }

  if (id === 10) {
    // CALLBACK (CRANE DOWN + PULL-BACK, set E):
    // hero + friend walk off along the snow,
    // glancing back; at the palace the guide and
    // two visitors wave them off, small in the
    // wide vista — the ice city stands on.
    walk(HERO, -1.5, 2.0, -2.2, -6.0, u, cyc(tt, 41, ["relief", "grin"]), "stroll");
    walk(FRIEND, 1.3, 3.0, 0.6, -5.0, u, cyc(tt, 63, ["grin", "laugh"]), "stroll", 0.95);
    stand(GUIDE, 0.4, -10.6, "relief", 0.5, 0.9, 1.2, 0.8);
    stand(VISITOR_A, -1.1, -10.9, "grin", 0.5, 0.9, 1.3, 0.75);
    stand(VISITOR_B, 1.8, -10.8, "neutral", 0.4, 0.8, 1.1, 0.79);
  }

  return out;
};
