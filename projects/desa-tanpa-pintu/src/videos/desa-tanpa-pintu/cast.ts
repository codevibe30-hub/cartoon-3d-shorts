// The cast of the DESA TANPA PINTU frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront),
// acting for real inside the 3D world: hero +
// friend touring Shani Shingnapur, India — the
// village where houses have NO doors and NO locks
// for 300 years: villagers waving from open
// doorways, pilgrims at the open-air black stone,
// the teller of the lockless bank, a would-be
// thief who thinks twice, the elder who explains.
// EVERYONE moves in every shot: walking,
// pointing, waving, reacting. NO claim boards
// anywhere: the facts ride on the VO, the
// subtitles and the action — the bubbles are
// DIALOGUE, drawn small above the speakers.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
// CHARACTER SCALE (Bayi Bali lesson): Place.scale
// is carried on the MESH by world.ts update()
// (a.mesh.scale.setScalar(sc)) — the KID at
// scale 0.62 renders child-high, NOT adult-high.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, easeOut, SET_CXS, GROUND_Y } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "dtHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "dtFriend" };
// WARGA1: saffron kurta, white cap — "Masuk aja!"
const WARGA1: Who = { i: 71, o: { jacket: "#e07b2a", pants: "#f2ede2", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", skin: "#c98f56" }, okey: "dtWarga1" };
// WARGA2: teal sari, dark hair — "Nggak ada pintu!"
const WARGA2: Who = { i: 73, o: { jacket: "#1f8a7a", pants: "#a52a3a", boots: "#2a2a2e", hat: "hair", hair: "#191512", skin: "#d9a06a" }, okey: "dtWarga2" };
// WARGA3: maroon kurta — the shrugging neighbour.
const WARGA3: Who = { i: 75, o: { jacket: "#a52a3a", pants: "#f2ede2", boots: "#5a3b2a", hat: "cap", cap: "#e8dcc4", skin: "#c98f56" }, okey: "dtWarga3" };
// WARGA4: green kurta, dark hair.
const WARGA4: Who = { i: 77, o: { jacket: "#2a7a3a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#14100c", skin: "#d9a06a" }, okey: "dtWarga4" };
// TETUA: cream kurta, grey hair — the elder who explains Shani's protection.
const TETUA: Who = { i: 91, o: { jacket: "#e8dcc4", pants: "#f2ede2", boots: "#5a3b2a", hat: "hair", hair: "#cfcfcf", skin: "#d9a06a" }, okey: "dtTetua" };
// TELLER: navy bank uniform — waves from the lockless bank.
const TELLER: Who = { i: 79, o: { jacket: "#2a3a7a", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#2a3a7a", skin: "#eec39a" }, okey: "dtTeller" };
// PENCURI: dark grey, black cap — the would-be thief who thinks twice.
const PENCURI: Who = { i: 83, o: { jacket: "#3a3a42", pants: "#22222a", boots: "#1a1a1a", hat: "cap", cap: "#1a1a1a", skin: "#c98f56" }, okey: "dtPencuri" };
// PEZIARAH: white pilgrim, orange sash.
const PEZIARAH: Who = { i: 87, o: { jacket: "#f7f5ef", pants: "#e07b2a", boots: "#5a3b2a", hat: "cap", cap: "#e07b2a", skin: "#d9a06a" }, okey: "dtPeziarah" };
// PEZIARAH2: cream pilgrim, maroon sash.
const PEZIARAH2: Who = { i: 97, o: { jacket: "#f2ede2", pants: "#a52a3a", boots: "#5a3b2a", hat: "hair", hair: "#22222a", skin: "#c98f56" }, okey: "dtPeziarah2" };
// KID: sky-blue jacket — scale 0.62 (mesh-scale fix).
const KID: Who = { i: 93, o: { jacket: "#3a9ad9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "dtKid" };
const KID_SCALE = 0.62;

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

// ---------------- speech bubbles ----------------
// DIALOGUE bubbles (NOT claim boards): a white
// rounded bubble with an ink outline and a tail,
// drawn on a 1024×288 canvas, floating above the
// speaker's head. The text is the speaker's own
// line — the villager's invitation, the joke's
// "??", the elder's "300 tahun!".
const drawBubble = (text: string) => (p: Pen) => {
  const g = p.g;
  const W = 1024, H = 288, x0 = 26, y0 = 18, x1 = W - 26, y1 = H - 78, r = 64;
  g.beginPath();
  g.moveTo(x0 + r, y0);
  g.lineTo(x1 - r, y0); g.arcTo(x1, y0, x1, y0 + r, r);
  g.lineTo(x1, y1 - r); g.arcTo(x1, y1, x1 - r, y1, r);
  g.lineTo(560, y1);
  g.lineTo(492, H - 14);
  g.lineTo(424, y1);
  g.lineTo(x0 + r, y1); g.arcTo(x0, y1, x0, y1 - r, r);
  g.lineTo(x0, y0 + r); g.arcTo(x0, y0, x0 + r, y0, r);
  g.closePath();
  g.fillStyle = "#ffffff"; g.fill();
  g.lineWidth = 13; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  const fs = Math.min(104, Math.floor(920 / Math.max(1, text.length) / 0.5));
  g.font = `700 ${fs}px Nunito, Arial, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#20242c";
  g.fillText(text, W / 2, (y0 + y1) / 2 + 4);
};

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
  // a speech bubble above a speaker at (ox, oz):
  // pops in at shot-progress `at` (0..1), then
  // wobbles gently; width scales with the text.
  const bubble = (ox: number, oz: number, text: string, at = 0, sc = 1, wide = 0) => {
    const pop = easeOut(clamp01((u - at) / 0.12));
    if (pop <= 0.01) return;
    const wBase = wide > 0 ? wide : Math.min(3.1, 0.95 + text.length * 0.115);
    const w = wBase * (0.35 + 0.65 * pop) * sc;
    const h = w * (288 / 1024);
    const x = cx + ox, y = GROUND_Y + 2.16 * sc + 0.62 + h / 2 + Math.sin(tt * 2.1 + ox) * 0.03;
    out.fx.push({
      key: `bub|${text}`, cw: 1024, ch: 288, draw: drawBubble(text),
      x, y, z: oz, w, h, rot: 0.045 * Math.sin(tt * 1.7 + ox * 2.3),
    });
  };

  if (id === 1) {
    // HOOK (CLOSE-UP→WIDE, set A): the DOORLESS
    // ROW — villagers wave from OPEN DOORWAYS,
    // no doors anywhere; hero + friend point in
    // shock at the sides. Everyone moving.
    stand(WARGA1, -0.95, -3.4, cyc(tt, 71, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    bubble(-0.95, -3.4, "Masuk aja!", 0.0);
    stand(WARGA2, 0.95, -3.4, cyc(tt, 73, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bubble(0.95, -3.4, "Nggak ada pintu!", 0.07);
    stand(WARGA3, -2.9, -4.5, cyc(tt, 75, ["shock", "grin"]), 0.4, 0.85, 1.5);
    stand(WARGA4, 2.9, -4.5, cyc(tt, 77, ["grin", "dazed"]), 0.4, 0.85, 1.4);
    stand(HERO, -1.8, -1.7, cyc(tt, 41, ["shock", "grin"]), 0.6, 0.99, 1.7);
    stand(FRIEND, 1.8, -1.7, cyc(tt, 63, ["shock", "laugh"]), 0.6, 0.99, 1.9);
  }

  if (id === 2) {
    // CONTEXT (TRACKING, set A): hero + friend
    // walk the village street of doorless houses;
    // locals wave greeting bubbles from their
    // open doorways as the pair passes.
    walk(HERO, -1.3, 4.6, -1.9, -5.4, u, cyc(tt, 41, ["grin", "neutral"]), "march");
    walk(FRIEND, -3.4, 5.2, -3.9, -5.0, u, cyc(tt, 63, ["grin", "laugh"]), "march", 0.95);
    stand(WARGA1, -3.6, -3.2, cyc(tt, 71, ["grin", "neutral"]), 0.6, 0.99, 1.8);
    bubble(-3.6, -3.2, "Namaste!", 0.05);
    stand(WARGA2, 0.4, -7.6, cyc(tt, 73, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bubble(0.4, -7.6, "Masuk, masuk!", 0.3);
    stand(WARGA3, -3.8, -7.2, cyc(tt, 75, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    bubble(-3.8, -7.2, "Silakan!", 0.55);
    walk(TETUA, -4.6, 5.0, -4.2, -5.2, u, "neutral", "stroll", 0.97);
    walk(KID, -4.2, 6.0, -3.4, -4.0, u, "grin", "march", KID_SCALE);
  }

  if (id === 3) {
    // MOCKERY (ARC, set A): the friend delivers
    // the quoted joke — his mouth FLAPS (laugh/
    // grin alternating every 3 frames); the hero
    // shrugs; two villagers exchange a baffled
    // "??" behind them.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(FRIEND, 1.5, -2.9, flap, 0.6, 0.99, 2.2, 0.95);
    stand(HERO, -1.35, -3.1, u < 0.5 ? cyc(tt, 41, ["laugh", "grin"]) : cyc(tt, 41, ["nervous", "relief"], 0.5), 0.35, 0.8, 1.6);
    stand(WARGA1, -3.3, -4.4, cyc(tt, 71, ["dazed", "neutral"]), 0.3, 0.7, 1.3);
    bubble(-3.3, -4.4, "??", 0.4);
    stand(WARGA2, 3.3, -4.4, cyc(tt, 73, ["dazed", "shock"]), 0.3, 0.7, 1.2);
    bubble(3.3, -4.4, "??", 0.5);
    walk(WARGA3, -5.5, -6.5, 5.5, -6.5, u, "neutral", "stroll", 0.95);
  }

  if (id === 4) {
    // ESCALATION (CRANE UP, set B): the temple
    // square — hero + friend arrive on the path
    // while pilgrims circle the open-air black
    // stone; the elder raises a hand: three
    // hundred years of protection.
    walk(HERO, -0.8, 3.4, -1.2, -2.4, u, cyc(tt, 41, ["shock", "neutral"]), "march");
    walk(FRIEND, 1.2, 4.2, 0.8, -1.8, u, cyc(tt, 63, ["shock", "dazed"]), "march", 0.95);
    stand(PEZIARAH, -3.2, -4.6, cyc(tt, 87, ["grin", "neutral"]), 0.6, 0.99, 1.8);
    bubble(-3.2, -4.6, "Shani…", 0.1);
    stand(PEZIARAH2, 3.1, -5.2, cyc(tt, 97, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bubble(3.1, -5.2, "300 tahun!", 0.3);
    stand(TETUA, 0.2, -6.4, cyc(tt, 91, ["neutral", "grin"]), 0.5, 0.9, 1.3, 0.97);
    bubble(0.2, -6.4, "Dijaga Shani!", 0.5);
    stand(PEZIARAH, -5.4, -8.6, "grin", 0.5, 0.9, 1.4, 0.9);
    bubble(-5.4, -8.6, "Shani…", 0.65, 0.9);
    stand(PEZIARAH2, 5.6, -9.2, "grin", 0.5, 0.9, 1.4, 0.9);
    bubble(5.6, -9.2, "300 tahun!", 0.78, 0.9);
  }

  if (id === 5) {
    // "WAIT…?" (WHIP-PAN, set D): the hero's
    // puzzled face big at the left as the
    // question lands — then the camera whips to
    // the EMPTY DOORWAY, where the would-be thief
    // peeks in, then hesitates and backs off.
    // (FUJI LESSON: the whip lands on the doorway
    // + the thief, never a bare wall).
    stand(HERO, -1.85, -5.2, cyc(tt, 41, ["shock", "nervous", "dazed"], 0.45), 0.3, 0.7, 1.5, 1.3);
    stand(PENCURI, 0.4, -4.6, cyc(tt, 83, ["nervous", "dazed", "shock"], 0.5), 0.3, 0.7, 1.4);
    bubble(0.4, -4.6, "Ehh…", 0.25);
    stand(WARGA1, 1.6, -5.0, cyc(tt, 71, ["grin", "neutral"]), 0.5, 0.9, 1.6);
    bubble(1.6, -5.0, "Masuk aja!", 0.45);
    stand(FRIEND, 2.9, -5.4, cyc(tt, 63, ["nervous", "shock"], 0.5), 0.3, 0.7, 1.4, 0.95);
  }

  if (id === 6) {
    // THE TWIST (PUSH-IN, set C): the lockless
    // bank in full — the teller waves from the
    // glass front with NO padlock, cash boxes
    // visible inside; hero + friend dazed, then
    // cracking up; the kid bouncing between them.
    stand(TELLER, 0, -3.2, cyc(tt, 79, ["grin", "laugh"]), 0.6, 0.99, 1.8);
    bubble(0, -3.2, "Silakan masuk!", 0.03);
    stand(HERO, -2.7, -2.2, u < 0.5 ? cyc(tt, 41, ["shock", "dazed"]) : cyc(tt, 41, ["laugh", "grin"], 0.5), 0.5, 0.9, 1.5, 0.95);
    stand(FRIEND, 2.7, -2.2, u < 0.55 ? cyc(tt, 63, ["shock", "dazed"]) : cyc(tt, 63, ["laugh", "grin"], 0.5), 0.5, 0.9, 1.5, 0.95);
    stand(WARGA2, -4.2, -3.8, cyc(tt, 73, ["grin", "neutral"]), 0.5, 0.9, 1.4, 0.92);
    stand(WARGA3, 4.2, -3.8, cyc(tt, 75, ["grin", "neutral"]), 0.5, 0.9, 1.4, 0.92);
    stand(KID, 0, -1.4, cyc(tt, 93, ["grin", "laugh"]), 0.6, 0.99, 2.4, KID_SCALE);
  }

  if (id === 7) {
    // EXPLANATION (ORBIT, set B): hero + friend
    // + the elder at the temple — the elder
    // explains the never-sleeping guard while
    // pilgrims circle the black stone.
    stand(HERO, -0.9, -3.2, cyc(tt, 41, ["relief", "grin"]), 0.3, 0.7, 1.3, 0.95);
    stand(FRIEND, 1.3, -3.5, cyc(tt, 63, ["grin", "neutral"]), 0.3, 0.7, 1.2, 0.92);
    stand(TETUA, 0.1, -5.4, cyc(tt, 91, ["neutral", "relief"]), 0.5, 0.9, 1.2, 0.98);
    bubble(0.1, -5.4, "Shani menjaga!", 0.2);
    walk(KID, -4.5, 1.5, 4.0, -1.0, u, "grin", "march", KID_SCALE);
    walk(PEZIARAH, -5.0, -7.0, 5.0, -7.0, u, "grin", "stroll", 0.9);
  }

  if (id === 8) {
    // THE HONEST NUANCE (TRACKING, set A): the
    // temple donation box — the ONE locked box in
    // the village — hero + friend inspect it
    // while the villagers shrug: the houses stay
    // doorless anyway.
    stand(HERO, -2.0, -3.3, cyc(tt, 41, ["grin", "relief"]), 0.5, 0.9, 1.5);
    stand(FRIEND, 2.0, -3.3, cyc(tt, 63, ["grin", "laugh"]), 0.5, 0.9, 1.5);
    stand(WARGA1, -2.9, -5.6, cyc(tt, 71, ["grin", "neutral"]), 0.5, 0.9, 1.4);
    bubble(-2.9, -5.6, "Yang ini dikunci!", 0.02);
    stand(WARGA2, 2.9, -5.6, cyc(tt, 73, ["grin", "neutral"]), 0.5, 0.9, 1.4);
    stand(TETUA, 0, -5.0, cyc(tt, 91, ["neutral", "relief"]), 0.5, 0.9, 1.3, 0.98);
    walk(WARGA3, -5.5, -6.5, 5.5, -6.5, u, "neutral", "stroll", 0.95);
  }

  if (id === 9) {
    // VILLAGE RE-HOOK (FAST PUSH-IN, set E): the
    // whole village in one vista — doorless
    // houses, temple, fields — the hero counting
    // on his fingers, amazed: three hundred years.
    stand(HERO, -1.2, -3.4, cyc(tt, 41, ["shock", "grin"]), 0.35, 0.75, 1.6);
    stand(FRIEND, 1.5, -3.7, cyc(tt, 63, ["shock", "dazed"]), 0.3, 0.7, 1.4, 0.95);
    stand(WARGA1, -3.1, -4.6, cyc(tt, 71, ["grin", "neutral"]), 0.6, 0.99, 1.7);
    bubble(-3.1, -4.6, "300 tahun!", 0.08);
    stand(WARGA2, 0.3, -5.4, cyc(tt, 97, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    bubble(0.3, -5.4, "Nggak ada pintu!", 0.3);
    stand(TETUA, 3.2, -4.8, cyc(tt, 91, ["grin", "neutral"]), 0.5, 0.9, 1.3, 0.97);
    bubble(3.2, -4.8, "Dijaga Shani!", 0.52);
    stand(WARGA4, -5.2, -7.6, "grin", 0.5, 0.9, 1.3, 0.9);
    bubble(-5.2, -7.6, "Masuk aja!", 0.68, 0.9);
    stand(KID, 5.0, -3.0, cyc(tt, 93, ["grin", "laugh"]), 0.6, 0.99, 2.2, KID_SCALE);
  }

  if (id === 10) {
    // CALLBACK (CRANE DOWN + PULL-BACK, set A):
    // the whole street laughing together — hero +
    // friend stroll off waving, the villagers
    // waving from their open doorways one last time.
    walk(HERO, -1.5, 2.0, -2.2, -6.0, u, cyc(tt, 41, ["relief", "grin"]), "stroll");
    walk(FRIEND, -3.0, 3.4, -3.6, -5.4, u, cyc(tt, 63, ["grin", "laugh"]), "stroll", 0.95);
    stand(WARGA1, 1.8, -4.4, cyc(tt, 71, ["grin", "laugh"]), 0.5, 0.9, 1.3);
    bubble(1.8, -4.4, "Masuk aja!", 0.1);
    stand(WARGA2, 3.3, -5.2, cyc(tt, 73, ["grin", "laugh"]), 0.5, 0.9, 1.3, 0.95);
    bubble(3.3, -5.2, "Nggak ada pintu!", 0.3);
    stand(WARGA3, -4.1, -6.4, cyc(tt, 75, ["grin", "neutral"]), 0.5, 0.9, 1.2, 0.9);
    bubble(-4.1, -6.4, "Silakan!", 0.5, 0.9);
    stand(WARGA4, 4.6, -3.4, cyc(tt, 79, ["grin", "neutral"]), 0.5, 0.9, 1.2, 0.9);
    bubble(4.6, -3.4, "Namaste!", 0.65, 0.9);
    stand(KID, 0.6, -2.2, cyc(tt, 93, ["grin", "laugh"]), 0.6, 0.99, 2.2, KID_SCALE);
  }

  return out;
};
