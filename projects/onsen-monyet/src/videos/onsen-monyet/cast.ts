// The cast of the ONSEN MONYET JEPANG frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront), plus
// snow monkeys drawn with monkeyFront below —
// acting for real inside the 3D world: soaking
// in the steaming onsen, the 1963 first dive,
// mother and baby at the rim, and the empty pool
// in warm season.
// EVERYONE moves in every shot: soaking, rubbing
// snow off, diving, pointing, walking, watching.
// Tone: winter day throughout (v2: golden
// dropped — it turned the snow beige).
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
import { FPS, SHOTS, clamp01, smooth, SET_CXS, GROUND_Y, POOL, ROCK, ROCK_TOP_Y, DIVE_X, DIVE_Z } from "./story";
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

// ---------------- the snow monkey ----------------
// Japanese macaque in the house bean-head style:
// big round fur head, pale face mask, round
// ears, snow cap on the crown, fur body, long
// arms, curled tail. Canvas 600x1000 like
// bodyFront (sole y=975, centre x=300).
const FUR = "#8a6a4a";
const FUR_DARK = "#6a4e34";
const FACE = "#eec0a4";
const FACE_DARK = "#d89a7e";
const SNOW = "#f4f8fc";

export type MonkeyOpts = {
  expr?: Expr; blink?: number; wave?: number; headTilt?: number; look?: number;
  light?: number; seed?: number; baby?: boolean; snowCap?: boolean;
  armUp?: number; // 0..1 how high the right arm rubs the head
  tail?: boolean;
  // headOnly: draw ONLY head + shoulders (canvas
  // y 0..~560), nothing below — the soaking look.
  // Sprites are NOT occluded by the water plane
  // (verified in bau-nyale f100: crowd legs show
  // through the sea), so a soaking monkey MUST
  // be drawn chin-deep, never sunk whole-body.
  headOnly?: boolean;
};
export const monkeyFront = (p: Pen, o: MonkeyOpts) => {
  const { expr = "neutral", blink = 0, wave = 0, headTilt = 0, look = 0, light = 0, seed = 1, baby = false, snowCap = true, armUp = 0, tail = true, headOnly = false } = o;
  const lx = look * 7;
  const fur = baby ? "#9a7a58" : FUR;
  const furD = baby ? "#7a5c40" : FUR_DARK;
  if (headOnly) {
    // shoulders emerging from the water: a fur
    // arc below the chin, bottom at canvas y~560
    p.ell(300, 545, 165, 75, fur, 12);
    p.ell(300, 520, 120, 55, FACE_DARK, 0);
    // ---- head (rotates slightly with headTilt) ----
    p.rot = headTilt ? [headTilt, 300, 300] : null;
    p.ell(148, 300, 46, 52, fur, 12);
    p.ell(452, 300, 46, 52, fur, 12);
    p.ell(148, 300, 24, 28, FACE, 0);
    p.ell(452, 300, 24, 28, FACE, 0);
    p.ell(300, 300, 168, 158, fur, 12);
    p.ell(300, 320, 118, 100, FACE, 8);
    if (snowCap) {
      p.ell(300, 168, 120, 58, SNOW, 6);
      p.ell(235, 195, 42, 26, SNOW, 0);
      p.ell(365, 190, 40, 24, SNOW, 0);
    }
    const closed = expr === "smile_closed" || expr === "grin" || expr === "laugh";
    const wide = expr === "shock";
    if (closed) {
      p.arc(252, 300, 22, 12, 200, 340, 9);
      p.arc(348, 300, 22, 12, 200, 340, 9);
    } else {
      const er = wide ? 15 : 12;
      p.dot(252 + lx, 300, er + blink * 6);
      p.dot(348 + lx, 300, er + blink * 6);
      p.dot(256 + lx, 296, 4, "#ffffff");
      p.dot(352 + lx, 296, 4, "#ffffff");
    }
    p.ell(300, 348, 14, 10, "#a06a5a", 0);
    if (expr === "grin" || expr === "laugh") {
      p.arc(300, 360, 34, 22, 15, 165, 9);
      p.ell(300, 392, 16, 10, "#5a1e28", 0);
    } else if (expr === "shock") {
      p.ell(300, 385, 16, 20, "#5a1e28", 6);
    } else {
      p.arc(300, 368, 26, 14, 20, 160, 8);
    }
    p.dot(215, 355, 10, "rgba(214,120,110,0.5)");
    p.dot(385, 355, 10, "rgba(214,120,110,0.5)");
    p.rot = null;
    void light; void seed; void wave;
    return;
  }
  // tail behind the body (curled, swaying with wave)
  if (tail) {
    p.rot = [headTilt * 0.4, 300, 700];
    p.stroke([[430, 900], [520, 820 + 30 * Math.sin(wave * 3 + seed)], [560, 680], [520, 560]], 16, furD);
    p.rot = null;
  }
  // body: fur torso, wide shoulders, belly lighter
  p.ell(300, 720, 165, 250, fur, 12);
  p.ell(300, 760, 115, 190, FACE_DARK, 0);
  // legs tucked (sitting/soaking) — two fur knees at the water line
  p.ell(215, 940, 62, 48, fur, 10);
  p.ell(385, 940, 62, 48, fur, 10);
  // left arm: resting down into the water
  p.stroke([[175, 620], [140, 780], [150, 920]], 30, fur);
  p.dot(150, 920, 26, furD);
  // right arm: raised to rub the snowy head when armUp > 0
  const up = armUp;
  const handX = 300 + 150 - up * 60, handY = 620 - up * 330;
  p.stroke([[425, 620], [470 - up * 40, 700 - up * 260], [handX, handY]], 30, fur);
  p.dot(handX, handY, 26, furD);
  // ---- head (rotates slightly with headTilt) ----
  p.rot = headTilt ? [headTilt, 300, 300] : null;
  // ears
  p.ell(148, 300, 46, 52, fur, 12);
  p.ell(452, 300, 46, 52, fur, 12);
  p.ell(148, 300, 24, 28, FACE, 0);
  p.ell(452, 300, 24, 28, FACE, 0);
  // big round fur head
  p.ell(300, 300, 168, 158, fur, 12);
  // pale face mask
  p.ell(300, 320, 118, 100, FACE, 8);
  // snow cap on the crown
  if (snowCap) {
    p.ell(300, 168, 120, 58, SNOW, 6);
    p.ell(235, 195, 42, 26, SNOW, 0);
    p.ell(365, 190, 40, 24, SNOW, 0);
  }
  // eyes
  const closed = expr === "smile_closed" || expr === "grin" || expr === "laugh";
  const wide = expr === "shock";
  if (closed) {
    p.arc(252, 300, 22, 12, 200, 340, 9);
    p.arc(348, 300, 22, 12, 200, 340, 9);
  } else {
    const er = wide ? 15 : 12;
    p.dot(252 + lx, 300, er + blink * 6);
    p.dot(348 + lx, 300, er + blink * 6);
    p.dot(256 + lx, 296, 4, "#ffffff");
    p.dot(352 + lx, 296, 4, "#ffffff");
  }
  // nose + mouth
  p.ell(300, 348, 14, 10, "#a06a5a", 0);
  if (expr === "grin" || expr === "laugh") {
    p.arc(300, 360, 34, 22, 15, 165, 9);
    p.ell(300, 392, 16, 10, "#5a1e28", 0);
  } else if (expr === "shock") {
    p.ell(300, 385, 16, 20, "#5a1e28", 6);
  } else {
    p.arc(300, 368, 26, 14, 20, 160, 8);
  }
  // cheek blush
  p.dot(215, 355, 10, "rgba(214,120,110,0.5)");
  p.dot(385, 355, 10, "rgba(214,120,110,0.5)");
  p.rot = null;
  void light; void seed;
};

type MonkeyWho = { i: number; okey: string; baby?: boolean };
const monkey = (cam: CamInfo, who: MonkeyWho, x: number, y: number, z: number, mo: MonkeyOpts, scale = 1, pitch = 0, tag?: string): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(who.i);
  const m2: MonkeyOpts = { ...mo, light, seed, baby: who.baby };
  const key = `M|${who.okey}|${fkey(m2)}|${q(pitch, 24)}${tag ? `|tag:${tag}` : ""}`;
  return { key, x, y, z, scale, pitch, draw: (p) => { monkeyFront(p, m2); }, size: [w, h, k] };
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "omHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "omFriend" };

// ---------------- the monkeys ----------------
const MONKEYS: MonkeyWho[] = [
  { i: 11, okey: "omMk0" },
  { i: 12, okey: "omMk1" },
  { i: 13, okey: "omMk2" },
  { i: 14, okey: "omMk3" },
  { i: 15, okey: "omMk4" },
  { i: 16, okey: "omMk5" },
];
const BABY: MonkeyWho = { i: 21, okey: "omBaby", baby: true };
const YOUNG: MonkeyWho = { i: 22, okey: "omYoung" };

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

  // a standing figure on the snow: stamp bob +
  // waving arm + head tilt, blob at the feet
  const stand = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a walking figure: glides from (ox0,oz0) to
  // (ox1,oz1) as the shot progress runs p0..p1,
  // legs swinging with the distance covered
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1, sink = 0) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    out.places.push(person(cam, who, x, GROUND_Y - sink + (sink > 0 ? Math.sin(tt * 1.7 + who.i) * 0.04 : 0), z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a monkey SOAKING in the pool — drawn
  // headOnly (head + shoulders, canvas y
  // 0..~560) with the shoulder bottom at the
  // water line, so it reads chin-deep. The
  // water plane does NOT occlude sprites, so
  // a whole-body monkey would show its legs
  // standing on the water (v1 defect).
  const soak = (who: MonkeyWho, ox: number, oz: number, expr: Expr, armUp = 0, sc = 1) => {
    const x = cx + ox, z = oz;
    // shoulder bottom (canvas y~560) at water
    // level y=-0.06: bobY = -0.06 - 0.896 = -0.95
    const bobY = -0.95 + Math.sin(tt * 1.3 + who.i) * 0.04;
    const rub = armUp > 0 ? 0.5 + 0.5 * Math.sin(tt * 2.2 + who.i) : 0;
    out.places.push(monkey(cam, who, x, bobY, z,
      { expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 1.4, 0.2, 0.6), headTilt: signTilt(tt, who.i), armUp: armUp * rub, snowCap: true, headOnly: true }, sc));
  };
  // a monkey standing on the snow bank
  const monkeyStand = (who: MonkeyWho, ox: number, oz: number, expr: Expr, armUp = 0, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(monkey(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 1.6, 0.2, 0.7), headTilt: signTilt(tt, who.i), armUp, snowCap: true }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a monkey WALKING on the snow: glides from
  // (ox0,oz0) to (ox1,oz1) with the shot progress
  // p, bobbing as it goes
  const mwalk = (who: MonkeyWho, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, sc = 1) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    out.places.push(monkey(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 2.2, 0.3, 0.8), headTilt: signTilt(tt, who.i), snowCap: true }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };

  if (id === 1) {
    // HOOK (WIDE, set A): the pool ALREADY full
    // of soaking monkeys from frame 0 — heads
    // capped with snow, steam rising; hero +
    // friend stand in the side thirds, pointing.
    soak(MONKEYS[0], -3.5, -8.2, cyc(tt, 11, ["smile_closed", "grin", "neutral"]), 0, 1);
    soak(MONKEYS[1], 0.2, -11.5, cyc(tt, 12, ["grin", "smile_closed"]), 0, 1);
    soak(MONKEYS[2], 2.8, -8.8, cyc(tt, 13, ["smile_closed", "neutral", "grin"]), 0, 0.95);
    soak(MONKEYS[3], -0.8, -13.0, cyc(tt, 14, ["neutral", "grin"]), 0, 0.9);
    soak(MONKEYS[4], 4.5, -11.0, cyc(tt, 15, ["grin", "smile_closed"]), 0, 0.9);
    soak(MONKEYS[5], -5.0, -11.5, cyc(tt, 16, ["neutral", "smile_closed"]), 0, 0.85);
    stand(HERO, -1.5, -3.2, cyc(tt, 41, ["shock", "grin"]), 0.55, 0.95, 1.6);
    stand(FRIEND, 1.5, -3.6, cyc(tt, 63, ["grin", "laugh"]), 0.55, 0.95, 1.5, 0.95);
  }

  if (id === 2) {
    // CONTEXT (MEDIUM, set B): the troop comes
    // DOWN from the frozen far bank to the pool
    // rim while the first monkeys already soak;
    // hero + friend watch from the side thirds.
    mwalk(MONKEYS[0], -4.5, -19, -3.4, -4.3, clamp01(u * 1.15), "neutral", 0.95);
    mwalk(MONKEYS[1], 0.5, -20, 0.9, -4.4, clamp01(u * 1.15 - 0.12), "neutral", 0.95);
    mwalk(MONKEYS[3], 4.8, -19, 3.8, -4.3, clamp01(u * 1.15 - 0.24), "grin", 0.9);
    mwalk(MONKEYS[5], -8.6, -6.0, -5.2, -4.4, clamp01(u * 1.1), "neutral", 0.9);
    soak(MONKEYS[2], -1.8, -9.5, cyc(tt, 13, ["smile_closed", "grin"]), 0, 1);
    soak(MONKEYS[4], 2.2, -10.5, cyc(tt, 15, ["grin", "neutral"]), 0, 0.9);
    stand(HERO, -2.4, -3.0, cyc(tt, 41, ["shock", "grin"]), 0.4, 0.85, 1.5);
    stand(FRIEND, 2.6, -3.4, cyc(tt, 63, ["grin", "laugh"]), 0.4, 0.85, 1.4, 0.95);
  }

  if (id === 3) {
    // MOCKERY (MEDIUM, set A): the friend
    // delivers the quoted joke — his mouth FLAPS
    // (laugh/grin alternating every 3 frames)
    // while he says it; the hero cracks up;
    // monkeys soak in the middle distance.
    const flap: Expr = u < 0.55 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    soak(MONKEYS[0], -1.2, -9.6, cyc(tt, 11, ["smile_closed", "grin"]), 0, 0.9);
    soak(MONKEYS[1], 1.1, -11.2, cyc(tt, 12, ["grin", "smile_closed"]), 0, 0.85);
    soak(MONKEYS[2], -3.4, -11.8, cyc(tt, 13, ["neutral", "grin"]), 0, 0.8);
    stand(FRIEND, 1.7, -2.8, flap, 0.6, 0.99, 2.2, 0.95);
    stand(HERO, -1.7, -3.0, u < 0.55 ? cyc(tt, 41, ["grin", "shock"]) : "laugh", 0.4, 0.85, 1.6);
  }

  if (id === 4) {
    // 1963 (MEDIUM into CLOSE, set C): the young
    // monkey on the dive rock. u < 0.45 it peeks
    // from behind the rock; 0.45..0.75 it DIVES
    // in an arc into the inn pool; after that the
    // splash + foam ring take over. The troop at
    // the rim watches, gasps, then grins.
    const px = ROCK[0], pz = ROCK[1];
    if (u < 0.45) {
      const x = cx + px;
      out.places.push(monkey(cam, YOUNG, x, ROCK_TOP_Y + stamp(tt, YOUNG.i), pz,
        { expr: u < 0.22 ? "neutral" : "shock", blink: lidAt(tt, YOUNG.i), look: dart(tt, YOUNG.i), wave: signWave(tt, YOUNG.i, 1.1, 0.15, 0.5), headTilt: signTilt(tt, YOUNG.i), snowCap: true }, 1));
    } else if (u < 0.75) {
      const du = (u - 0.45) / 0.3;
      const x = cx + px + (DIVE_X - px) * du;
      const y = ROCK_TOP_Y * (1 - du * du) - 0.55 * du * du;
      const z = pz + (DIVE_Z - pz) * du;
      out.places.push(monkey(cam, YOUNG, x, y, z,
        { expr: "shock", blink: 0, look: 0, wave: 0.9, headTilt: 0, snowCap: true }, 1, q(-1.15 * du, 24), "dive"));
    }
    const expr: Expr = u < 0.45 ? "neutral" : u < 0.78 ? "shock" : "grin";
    monkeyStand(MONKEYS[0], -2.2, -3.4, expr, 0, 0.95);
    monkeyStand(MONKEYS[1], 0.6, -2.8, expr, 0, 0.95);
    soak(MONKEYS[2], -1.6, -9.0, u < 0.78 ? expr : "grin", 0, 0.9);
    soak(MONKEYS[3], 1.8, -10.5, u < 0.78 ? expr : "grin", 0, 0.9);
    stand(HERO, -2.7, -1.6, expr, 0.2, 0.6, 1.2, 0.9);
    stand(FRIEND, 2.7, -1.9, expr, 0.2, 0.6, 1.1, 0.85);
  }

  if (id === 5) {
    // ESCALATION (WIDE, set C): one by one the
    // troop follows the young one in — standers
    // at the rim become soakers as u passes
    // their thresholds; a latecomer hurries
    // along the far bank.
    soak(YOUNG, 0, -10, cyc(tt, 22, ["grin", "laugh"]), 0, 1);
    if (u < 0.45) monkeyStand(MONKEYS[0], -2.4, -3.6, "shock", 0, 0.95);
    else soak(MONKEYS[0], -2.0, -9.0, "grin", 0, 0.95);
    if (u < 0.62) monkeyStand(MONKEYS[1], 0.8, -3.0, "shock", 0, 0.95);
    else soak(MONKEYS[1], 1.9, -10.6, "grin", 0, 0.9);
    if (u < 0.78) monkeyStand(MONKEYS[2], 3.1, -3.8, "neutral", 0, 0.9);
    else soak(MONKEYS[2], 3.4, -8.8, "smile_closed", 0, 0.9);
    mwalk(MONKEYS[3], 6.2, -7.5, 4.6, -4.4, clamp01(u * 1.1), "neutral", 0.9);
    stand(HERO, -3.4, -1.8, cyc(tt, 41, ["shock", "grin"]), 0.3, 0.7, 1.3, 0.9);
    stand(FRIEND, 3.9, -1.5, cyc(tt, 63, ["grin", "laugh"]), 0.3, 0.7, 1.2, 0.85);
  }

  if (id === 6) {
    // "WAIT…?" (EXTREME CLOSE-UP, set B): one
    // soaking monkey's face fills the LEFT of
    // the frame, cycling shock → nervous →
    // puzzled while the question is asked; a
    // second head bobs at the frame edge.
    soak(MONKEYS[1], -3.0, -8.4, cyc(tt, 12, ["shock", "nervous", "neutral", "grin"], 0.5), 0, 1.6);
    soak(MONKEYS[3], 2.6, -10.6, cyc(tt, 14, ["neutral", "grin"]), 0, 0.75);
  }

  if (id === 7) {
    // TWIST (WIDE, set D): the pool built just
    // for the monkeys in 1967 — the troop moves
    // in one by one; hero + friend watch,
    // relieved, from the side thirds.
    // FIX ROUND: MONKEYS[0] shifted sideways
    // (-2.6,-9.4 -> -4.8,-8.8): it sat directly
    // behind the hero and its head merged with
    // the hero's head (frame ~1100 rejection).
    soak(MONKEYS[0], -4.8, -8.8, cyc(tt, 11, ["grin", "smile_closed"]), 0, 1);
    soak(MONKEYS[2], 0.6, -11.4, cyc(tt, 13, ["smile_closed", "neutral"]), 0, 0.95);
    if (u < 0.4) monkeyStand(MONKEYS[1], 2.9, -3.6, "neutral", 0, 0.95);
    else soak(MONKEYS[1], 2.7, -9.2, "grin", 0, 0.95);
    if (u < 0.62) mwalk(MONKEYS[4], -6.4, -5.6, -4.4, -4.4, clamp01(u * 1.4), "neutral", 0.9);
    else soak(MONKEYS[4], -4.3, -10.8, "grin", 0, 0.9);
    stand(HERO, -1.6, -2.8, cyc(tt, 41, ["relief", "grin"]), 0.3, 0.7, 1.3);
    stand(FRIEND, 1.7, -3.2, cyc(tt, 63, ["grin", "relief"]), 0.3, 0.7, 1.2, 0.95);
  }

  if (id === 8) {
    // EXPLANATION (EXTREME CLOSE-UP, set B):
    // macro over the milky water — a monkey's
    // head at the frame edge rubs its snowy
    // crown while the source-heat fact lands;
    // steam and foam carry the motion.
    soak(MONKEYS[2], -0.7, -9.8, cyc(tt, 13, ["smile_closed", "grin"]), 0.9, 1.25);
    soak(MONKEYS[5], -4.6, -12.6, cyc(tt, 16, ["neutral", "smile_closed"]), 0, 0.8);
  }

  if (id === 9) {
    // RESEARCH (CLOSE-UP, set D): the mother
    // soaks at the rim, the baby's head peeking
    // from the water beside her (both headOnly);
    // hero + friend watch from a respectful
    // distance in the lower side thirds.
    soak(MONKEYS[0], -1.2, -8.6, cyc(tt, 11, ["smile_closed", "grin"]), 0, 1.05);
    const mx = cx - 1.2, mz = -8.6;
    out.places.push(monkey(cam, BABY, mx + 0.62, -0.46 + Math.sin(tt * 1.3 + BABY.i) * 0.03, mz + 0.35,
      { expr: cyc(tt, 21, ["neutral", "grin"]), blink: lidAt(tt, BABY.i), look: dart(tt, BABY.i), wave: signWave(tt, BABY.i, 1.8, 0.3, 0.7), headTilt: signTilt(tt, BABY.i), armUp: 0, snowCap: true, tail: false, headOnly: true }, 0.45));
    soak(MONKEYS[1], 1.6, -10.0, cyc(tt, 12, ["grin", "smile_closed"]), 0, 0.95);
    soak(MONKEYS[2], 3.2, -8.8, cyc(tt, 13, ["neutral", "grin"]), 0, 0.9);
    stand(HERO, -1.0, 1.8, cyc(tt, 41, ["grin", "relief"]), 0.1, 0.5, 1.2);
    stand(FRIEND, 1.0, 2.2, cyc(tt, 63, ["grin", "laugh"]), 0.1, 0.5, 1.1, 0.95);
  }

  if (id === 10) {
    // CALLBACK (WIDE, set E): warm season — the
    // pool EMPTY and still, not a monkey in
    // sight. The hero looks around, baffled;
    // the friend points at the clear sky and
    // shrugs, until the first snow returns.
    stand(HERO, -1.2, -2.6, u < 0.5 ? cyc(tt, 41, ["shock", "nervous"]) : "dazed", 0.1, 0.4, 1.0);
    stand(FRIEND, 1.8, -1.4, u < 0.5 ? "laugh" : cyc(tt, 63, ["grin", "smile"]), 0.75, 0.99, 1.6, 0.95);
  }

  return out;
};
