// The cast of the BAYI BALI frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront),
// acting for real inside the 3D world: the Balinese
// family carrying their newborn — who must never
// touch the ground — through the family yard,
// the garden path, and the Nyambutin ceremony.
// EVERYONE moves in every shot: walking,
// pointing, waving, reacting. Tone: warm, joyful,
// reverent — the joke lands on the FRIEND's
// misunderstanding, never on the family or the
// priest. NO claim boards anywhere: the facts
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
// IBU: the mother — pink kebaya, hair in a bun,
// she carries the baby through the whole film
// and lowers its feet to the earth at Nyambutin.
const IBU: Who = { i: 71, o: { jacket: "#d96a8a", pants: "#7a2e4a", boots: "#5a3b2a", hat: "hair", hair: "#1a1512", skin: "#e8b88a" }, okey: "bbIbu" };
// BAPAK: the father — white shirt + udeng headcloth,
// he shrugs at the joke and waves the baby on.
const BAPAK: Who = { i: 79, o: { jacket: "#f2ede2", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", skin: "#d9a06a" }, okey: "bbBapak" };
// PEDANDA: the priest — all white, white udeng,
// he sprinkles the holy water at Nyambutin.
const PEDANDA: Who = { i: 83, o: { jacket: "#f7f5ef", pants: "#f7f5ef", boots: "#8a7a5a", hat: "cap", cap: "#ffffff", skin: "#c98f5e" }, okey: "bbPedanda" };
// NENEK: the grandmother — purple kebaya, she
// takes her turn carrying the baby.
const NENEK: Who = { i: 89, o: { jacket: "#7a4a9e", pants: "#3c4652", boots: "#3a2a1c", hat: "hair", hair: "#e8e4d8", skin: "#d9a06a" }, okey: "bbNenek" };
// RELATIVE: a family cousin — green shirt, waving
// from the frangipani trees.
const RELATIVE: Who = { i: 97, o: { jacket: "#2a7a5c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#191512", skin: "#eec39a" }, okey: "bbRelative" };
// BAYI: the newborn — tiny, swaddled in white,
// never touching the ground until the ceremony.
const BAYI: Who = { i: 103, o: { jacket: "#f7f5ef", pants: "#f7f5ef", boots: "#f7f5ef", hat: "hair", hair: "#1a1a1a", skin: "#f2c9a0" }, okey: "bbBayi" };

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

  // ---- the baby, held: carried at chest height
  // by a holder standing at (hx, hz) — NO ground
  // blob (the baby is in arms, not on the earth).
  // y lowers toward 0.15 only when the ceremony
  // puts tiny feet on the ground (shot 6).
  const held = (hx: number, hz: number, expr: Expr, y = 0.95, sc = 0.38) => {
    // FIX v4 (5 Des, frame v3f0040): y 0.70 + x +0.55 put
    // the baby at the holder's KNEE height, half a metre
    // to the side — it read as "standing on the ground
    // next to them". Now: feet at chest height (0.95,
    // head just below the holder's chin) + a small
    // side offset (+0.30) so the baby overlaps the
    // holder's torso, clearly held in arms.
    out.places.push(person(cam, BAYI, cx + hx + 0.30, y + stamp(tt, BAYI.i) * 0.4, hz + 0.35,
      { mode: "stand", expr, blink: lidAt(tt, BAYI.i), look: dart(tt, BAYI.i), wave: signWave(tt, BAYI.i, 1.6, 0.2, 0.5), headTilt: signTilt(tt, BAYI.i) }, sc));
  };
  // the baby on the ground (only AFTER turun tanah):
  // sitting on the mat, with its own contact blob.
  const grounded = (ox: number, oz: number, expr: Expr) => {
    out.places.push(person(cam, BAYI, cx + ox, GROUND_Y + 0.1, oz,
      { mode: "stand", expr, blink: lidAt(tt, BAYI.i), look: dart(tt, BAYI.i), wave: signWave(tt, BAYI.i, 1.4, 0.2, 0.5), headTilt: signTilt(tt, BAYI.i) }, 0.38));
    blob(out, cx + ox, GROUND_Y, oz, 0.38);
  };

  if (id === 1) {
    // HOOK (CLOSE-UP→WIDE, set A): the BABY HELD
    // HIGH fills the frame, the mother lifting it
    // above the ground, the family reaching to
    // carry it in turn, frangipani falling.
    stand(IBU, -0.3, -3.0, cyc(tt, 71, ["grin", "neutral"]), 0.6, 0.99, 1.7);
    held(-0.05, -2.65, cyc(tt, 103, ["neutral", "grin"], 0.6));
    stand(HERO, -1.7, -3.0, cyc(tt, 41, ["shock", "grin"]), 0.6, 0.99, 1.7);
    stand(FRIEND, 1.8, -3.5, cyc(tt, 63, ["shock", "neutral", "grin"]), 0.3, 0.7, 1.4, 0.95);
    stand(BAPAK, 0.9, -6.4, cyc(tt, 79, ["neutral", "grin"], 0.6), 0.75, 0.99, 1.2, 0.98);
    stand(NENEK, -2.6, -5.5, cyc(tt, 89, ["grin", "neutral"]), 0.55, 0.95, 1.5, 0.92);
  }

  if (id === 2) {
    // CONTEXT (TRACKING, set C): the family walks
    // the garden path toward the candi bentar gate
    // — the mother carrying the baby, the father
    // leading, hero + friend following, the
    // grandmother waving from the frangipani.
    walk(BAPAK, 0.8, 3.0, 0.2, -7.0, u, "neutral", "march", 0.98);
    walk(IBU, -1.3, 4.6, -1.9, -5.4, u, cyc(tt, 71, ["grin", "neutral"]), "march");
    // the baby rides in the mother's arms along the path
    {
      const bx = lerp(-1.3, -1.9, u), bz = lerp(4.6, -5.4, u);
      held(bx, bz, cyc(tt, 103, ["neutral", "grin"], 0.6));
    }
    walk(HERO, 1.7, 5.6, 1.1, -4.4, u, cyc(tt, 41, ["grin", "laugh"]), "march", 0.95);
    walk(FRIEND, -3.0, 5.2, -3.6, -4.8, u, cyc(tt, 63, ["grin", "neutral"]), "march", 0.95);
    stand(NENEK, -4.6, -6.0, cyc(tt, 89, ["grin", "neutral"]), 0.55, 0.95, 1.6, 0.92);
    walk(RELATIVE, -6.0, -1.8, 5.0, -3.4, clamp01(u * 1.25), "grin", "march", 0.95);
  }

  if (id === 3) {
    // MOCKERY (ARC, set A): the friend delivers
    // the quoted joke — his mouth FLAPS (laugh/
    // grin alternating every 3 frames); the hero
    // cracks up… then the mother laughs, lifting
    // the baby higher, and the father shrugs.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(FRIEND, 1.5, -2.9, flap, 0.6, 0.99, 2.2, 0.95);
    stand(HERO, -1.6, -3.1, u < 0.5 ? cyc(tt, 41, ["laugh", "grin"]) : cyc(tt, 41, ["nervous", "relief"], 0.5), 0.35, 0.8, 1.6);
    stand(IBU, -0.3, -3.4, u < 0.5 ? cyc(tt, 71, ["laugh", "grin"]) : cyc(tt, 71, ["grin", "relief"], 0.5), 0.6, 0.99, 1.7);
    held(-0.05, -3.05, cyc(tt, 103, ["grin", "neutral"], 0.5));
    stand(BAPAK, 0.9, -6.4, u < 0.5 ? cyc(tt, 79, ["neutral", "stern"], 0.6) : cyc(tt, 79, ["grin", "relief"], 0.5), 0.75, 0.99, 1.4, 0.98);
  }

  if (id === 4) {
    // THE HANDOVER (CRANE, set A): the baby passes
    // from mother to grandmother to father as the
    // camera cranes down — never touching the
    // ground; hero + friend watch, awed.
    stand(IBU, -2.2, -4.5, cyc(tt, 71, ["grin", "neutral"]), 0.5, 0.9, 1.3, 0.98);
    stand(NENEK, 0, -5.0, cyc(tt, 89, ["grin", "neutral"]), 0.5, 0.9, 1.3, 0.98);
    stand(BAPAK, 2.2, -4.5, cyc(tt, 79, ["grin", "neutral"]), 0.5, 0.9, 1.3, 0.98);
    // the baby travels hand to hand across u
    {
      const bx = u < 0.5 ? lerp(-1.95, 0.25, u * 2) : lerp(0.25, 2.45, (u - 0.5) * 2);
      const bz = u < 0.5 ? lerp(-4.15, -4.65, u * 2) : lerp(-4.65, -4.15, (u - 0.5) * 2);
      held(bx, bz, cyc(tt, 103, ["neutral", "grin"], 0.6));
    }
    stand(HERO, 1.15, -2.7, cyc(tt, 41, ["shock", "neutral"]), 0.3, 0.65, 1.4);
    stand(FRIEND, -2.1, -2.3, cyc(tt, 63, ["shock", "nervous"]), 0.3, 0.65, 1.3, 0.95);
    stand(RELATIVE, 3.4, -3.4, cyc(tt, 97, ["grin", "neutral"]), 0.25, 0.6, 1.1, 0.9);
  }

  if (id === 5) {
    // "WAIT…?" (WHIP-PAN, set D): the hero's
    // puzzled face big at the mat's flank as the
    // question lands, the friend mirroring him —
    // then the camera whips to the mother counting
    // on her fingers, the baby still in her arms
    // (FUJI LESSON: the whip must land on a
    // character + the mat, never a bare wall).
    stand(HERO, -1.85, -5.2, cyc(tt, 41, ["shock", "nervous", "neutral"], 0.45), 0.3, 0.7, 1.5, 1.3);
    stand(FRIEND, 1.7, -4.9, cyc(tt, 63, ["nervous", "shock"], 0.5), 0.3, 0.7, 1.4, 1.15);
    stand(IBU, 0.9, -6.2, cyc(tt, 71, ["neutral", "stern"], 0.6), 0.75, 0.99, 1.2, 0.98);
    held(1.15, -5.85, cyc(tt, 103, ["neutral", "grin"], 0.6));
  }

  if (id === 6) {
    // THE TWIST (CRANE DOWN, set B): the priest
    // sprinkles holy water on the baby's tiny feet
    // and the mother lowers them to the earth for
    // the first time — the baby descends from her
    // arms (u 0.3..0.9) to the woven mat; the
    // family holds its breath around the table.
    stand(PEDANDA, 1.2, -6.4, cyc(tt, 83, ["neutral", "relief"], 0.6), 0.75, 0.99, 1.3, 0.98);
    stand(IBU, -1.2, -4.8, cyc(tt, 71, ["relief", "grin"], 0.5), 0.5, 0.9, 1.3, 0.98);
    {
      const drop = smooth(clamp01((u - 0.3) / 0.6));
      // FIX v4: was (-1.8,-4.2) — 1.8 m left of the
      // camera axis, OUT OF FRAME at fov 44 (v3f0950:
      // only a sliver at the left edge). Now (-0.5,-4.2):
      // open ground in front of the table, on-axis,
      // feet visible reaching the earth.
      held(-0.5, -4.2, cyc(tt, 103, ["neutral", "shock"], 0.5), 0.95 - 0.80 * drop);
    }
    stand(BAPAK, -2.8, -5.0, cyc(tt, 79, ["relief", "grin"]), 0.3, 0.7, 1.2, 0.95);
    stand(NENEK, 2.4, -4.6, cyc(tt, 89, ["relief", "grin"]), 0.3, 0.7, 1.2, 0.95);
    stand(HERO, -3.6, -3.8, cyc(tt, 41, ["shock", "relief"]), 0.3, 0.65, 1.4);
    stand(FRIEND, 3.4, -3.6, cyc(tt, 63, ["shock", "grin"]), 0.3, 0.65, 1.3, 0.95);
  }

  if (id === 7) {
    // EXPLANATION (ORBIT, set A): "kayak tamu
    // kehormatan yang akhirnya resmi diundang
    // masuk." The family stands in a loose
    // semicircle; the baby now rests ON a mat on
    // the ground, the priest explaining, everyone
    // moved.
    stand(PEDANDA, 0, -6.4, cyc(tt, 83, ["relief", "neutral"], 0.6), 0.5, 0.9, 1.3, 0.98);
    grounded(0, -4.3, cyc(tt, 103, ["grin", "neutral"], 0.6));
    stand(IBU, -2.7, -4.7, cyc(tt, 71, ["relief", "grin"]), 0.25, 0.6, 1.2, 0.92);
    stand(BAPAK, 2.8, -4.5, cyc(tt, 79, ["neutral", "relief"]), 0.25, 0.6, 1.1, 0.97);
    stand(NENEK, -1.3, -3.5, cyc(tt, 89, ["grin", "neutral"]), 0.3, 0.7, 1.8, 0.92);
    stand(HERO, -4.1, -3.1, cyc(tt, 41, ["relief", "grin"]), 0.3, 0.7, 1.3, 0.95);
    stand(FRIEND, 4.3, -3.3, cyc(tt, 63, ["grin", "relief"]), 0.3, 0.7, 1.2, 0.92);
  }

  if (id === 8) {
    // THE CHOICE (TRACKING, set B): the baby is
    // placed among the offerings on the table and
    // reaches for one small object — the family
    // leaning in, the priest watching.
    // FIX v2: was grounded(0,-5.5) — directly behind the
    // table, invisible from the tracking camera (f1308).
    // Now on the near side of the table, reaching for the
    // objects, the table + fruits behind it.
    grounded(0.2, -4.4, cyc(tt, 103, ["neutral", "grin"], 0.5));
    stand(IBU, -2.0, -4.0, cyc(tt, 71, ["nervous", "grin"]), 0.3, 0.7, 1.3, 0.98);
    stand(BAPAK, 2.2, -4.2, cyc(tt, 79, ["nervous", "relief"]), 0.3, 0.7, 1.2, 0.95);
    stand(PEDANDA, 0.6, -7.0, cyc(tt, 83, ["neutral", "grin"], 0.6), 0.5, 0.9, 1.2, 0.9);
    stand(NENEK, -3.2, -5.5, cyc(tt, 89, ["grin", "neutral"]), 0.4, 0.8, 1.3, 0.9);
    stand(HERO, 3.6, -3.4, cyc(tt, 41, ["shock", "grin"]), 0.3, 0.65, 1.4);
    stand(FRIEND, -3.2, -3.6, cyc(tt, 63, ["grin", "shock"]), 0.3, 0.65, 1.3, 0.95);
  }

  if (id === 9) {
    // THE CAGE (PUSH, set B): the chicken cage
    // door opens and the baby is lifted out — the
    // parents relieved, the priest smiling, petals
    // drifting over the ceremony yard.
    stand(IBU, -3.5, -3.2, cyc(tt, 71, ["relief", "grin"], 0.5), 0.5, 0.9, 1.3, 0.98);
    held(-3.25, -2.85, cyc(tt, 103, ["grin", "neutral"], 0.5), 0.95);
    stand(BAPAK, -2.2, -5.0, cyc(tt, 79, ["relief", "grin"]), 0.3, 0.7, 1.2, 0.95);
    stand(PEDANDA, -4.8, -6.0, cyc(tt, 83, ["relief", "grin"], 0.6), 0.5, 0.9, 1.2, 0.9);
    stand(NENEK, -1.6, -6.2, cyc(tt, 89, ["relief", "neutral"]), 0.25, 0.6, 1.1, 0.9);
    stand(HERO, 1.5, -4.0, cyc(tt, 41, ["relief", "grin"]), 0.25, 0.6, 1.2, 0.95);
    stand(FRIEND, 2.6, -5.2, cyc(tt, 63, ["grin", "relief"]), 0.25, 0.6, 1.1, 0.92);
  }

  if (id === 10) {
    // CALLBACK (CRANE DOWN + PULL-BACK, set E):
    // hero + friend walk off with the family
    // carrying the baby home; at the pura the
    // priest and two relatives wave them off,
    // small in the wide vista — the village stands on.
    walk(IBU, -1.5, 2.0, -2.2, -6.0, u, cyc(tt, 71, ["relief", "grin"]), "stroll");
    {
      const bx = lerp(-1.5, -2.2, u), bz = lerp(2.0, -6.0, u);
      held(bx, bz, cyc(tt, 103, ["grin", "neutral"], 0.6));
    }
    walk(HERO, 1.3, 3.0, 0.6, -5.0, u, cyc(tt, 41, ["relief", "grin"]), "stroll");
    walk(FRIEND, -3.0, 3.4, -3.6, -5.4, u, cyc(tt, 63, ["grin", "laugh"]), "stroll", 0.95);
    stand(PEDANDA, 0.4, -10.6, "relief", 0.5, 0.9, 1.2, 0.8);
    stand(NENEK, -1.1, -10.9, "grin", 0.5, 0.9, 1.3, 0.75);
    stand(RELATIVE, 1.8, -10.8, "neutral", 0.4, 0.8, 1.1, 0.79);
  }

  return out;
};
