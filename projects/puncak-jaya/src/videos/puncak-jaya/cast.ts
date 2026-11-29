// The cast of the Puncak Jaya frame as lit flat sprites
// in the 3D world: the series hero narrator (teal shirt,
// cream cap) and his friend (mustard shirt, black hair),
// both IN CONSTANT MOTION in every shot (format revision
// 29 Nov 2026: no character may stand idle in frame) —
// marching up from the hot jungle to a snowy equatorial
// summit, planting a flag, straddling the hot/cold ridge,
// measuring a dying glacier. Props — a small red-white
// flag, a measuring pole, snow puffs. NO claim boards
// anywhere (29 Nov 2026): the facts ride on the VO, the
// subtitles and the action. Same pool machinery as the
// house style: one canvas per distinct drawing, yaw-only
// billboards shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, fxNote, fxBurst, fxPuff, fxSplash, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, HERO_SPOT, FRIEND_SPOT, TRAIL_HERO, TRAIL_FRIEND, CREST_HERO, CREST_FRIEND, VIEW_HERO, VIEW_FRIEND, GLAC_HERO, GLAC_FRIEND, CREV_HERO, CREV_FRIEND, SUM_HERO, SUM_FRIEND } from "./story";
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
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: true, side: THREE.DoubleSide });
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
// HERO: the narrator — teal shirt, cream cap (series continuity).
const HERO: Who = { i: 41, o: { jacket: "#2e7f86", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f2ede2" }, okey: "pjHero" };
// FRIEND: mustard shirt, black hair — the local guide who
// knows this mountain and its vanishing snow.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "pjFriend" };

// ---------------- episode props (drawn, never pasted) ----------------
/** A small red-and-white flag on a wooden pole (shot 2):
 *  a climber's marker planted in the rock — a PROP, never
 *  a text board. 200x256 card. */
export const drawFlag = (p: Pen) => {
  const g = p.g;
  g.strokeStyle = INK; g.lineWidth = 13; g.lineCap = "round";
  g.beginPath(); g.moveTo(58, 250); g.lineTo(58, 14); g.stroke();
  g.strokeStyle = "#7a5230"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(58, 250); g.lineTo(58, 14); g.stroke();
  g.fillStyle = "#d8402e"; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(62, 20); g.lineTo(168, 44); g.lineTo(62, 72); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f6f2e8";
  g.beginPath(); g.moveTo(62, 72); g.lineTo(168, 44); g.lineTo(164, 92); g.lineTo(62, 118); g.closePath(); g.fill(); g.stroke();
};
/** The friend's long measuring pole (shot 6): a striped
 *  survey pole — bands, NO numbers or text. 128x512. */
export const drawPole = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#e8e2d2"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.roundRect(50, 8, 28, 496, 10); g.fill(); g.stroke();
  g.fillStyle = "#d8402e";
  for (let i = 0; i < 4; i++) { g.fillRect(52, 30 + i * 118, 24, 52); }
  g.strokeStyle = INK; g.lineWidth = 4;
  for (let i = 0; i < 4; i++) { g.strokeRect(52, 30 + i * 118, 24, 52); }
};
/** A burst of powder snow (shots 5+7): soft white puffs
 *  and sparkle motes on a 256x256 card. */
export const drawSnowPuff = (p: Pen) => {
  const g = p.g;
  const rs = rng(61);
  for (let i = 0; i < 26; i++) {
    const x = 40 + rs() * 176, y = 60 + rs() * 150, r = 9 + rs() * 26;
    g.fillStyle = `rgba(255,255,255,${0.25 + rs() * 0.45})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.95)";
  for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(30 + rs() * 196, 40 + rs() * 180, 1.6 + rs() * 2.4, 0, 7); g.fill(); }
};

const heroAt = (out: Stage, cam: CamInfo, tt: number, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5, blobY?: number) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2, wave: 0, blink: lidAt(tt, 0), ...fo };
  out.places.push(person(cam, HERO, x, y, z, d, scale));
  if (blobY !== undefined) blob(out, x, blobY, z, scale * 0.92, 1);
};
const friendAt = (out: Stage, cam: CamInfo, tt: number, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5, blobY?: number) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2 + 0.4, wave: 0, blink: lidAt(tt, 1), ...fo };
  out.places.push(person(cam, FRIEND, x, y, z, d, scale));
  if (blobY !== undefined) blob(out, x, blobY, z, scale * 0.92, 1);
};
const puffAt = (out: Stage, tt: number, x: number, y: number, z: number, w = 1.1) => {
  out.fx.push({ key: `pjPuff|${q(tt * 6, 1)}`, cw: 256, ch: 256, draw: drawSnowPuff, x, y, z, w, h: w, soft: true });
};

export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const s = SHOTS[id - 1];
  LNAME = s.light;
  const out: Stage = { places: [], fx: [] };
  const shot = id;
  const t0 = s.a / FPS, t1 = s.b / FPS;
  const u = clamp01((tt - t0) / Math.max(0.01, t1 - t0));
  const [hx, hy, hz] = HERO_SPOT;
  const [fx2, fy, fz] = FRIEND_SPOT;

  const burst = (x: number, y: number, z: number, w = 2.0) => {
    out.fx.push({ key: `burst|${q(tt * 8, 1)}`, cw: 400, ch: 400, draw: (p) => fxBurst(p, 0.55, "#ffd23e", 10, 34, 180), x, y, z, w, h: w, soft: true });
  };

  if (shot === 1) {
    // HOOK: the snowy pyramid fills the sky (world), and
    // hero + friend MARCH in along the jungle trail,
    // sweating — then spot the snow and point up in shock.
    const walk = smooth(Math.min(1, u * 1.2));
    const hot = u < 0.34;
    heroAt(out, cam, tt, hx + 0.4 - walk * 0.4, hy, hz + 0.85 - walk * 0.85, { expr: hot ? "nervous" : "shock", mode: "march", phase: tt * 2.2, wave: hot ? 0.25 : 0.85 }, 1.5, 0.02);
    friendAt(out, cam, tt, fx2 - 0.35 + walk * 0.35, fy, fz + 0.7 - walk * 0.7, { expr: hot ? "nervous" : "shock", mode: "march", phase: tt * 2.2 + 0.5, wave: hot ? 0.3 : 0.6 }, 1.5, 0.02);
  }
  if (shot === 2) {
    // THE HIGHEST IN INDONESIA: the rocky trail. Both
    // CLIMB (march, drifting up-trail); at mid-shot the
    // friend plants his little flag in a boulder and the
    // hero gives a big thumbs-up wave.
    const [tx1, ty1, tz1] = TRAIL_HERO, [tx2, ty2, tz2] = TRAIL_FRIEND;
    const drift = u * 0.9;
    heroAt(out, cam, tt, tx1, ty1, tz1 - drift, { expr: "grin", mode: "march", phase: tt * 2.0, wave: 0.45 + 0.2 * Math.sin(tt * 2.0) }, 1.5, 0.02);
    if (u < 0.5) {
      friendAt(out, cam, tt, tx2, ty2, tz2 - drift, { expr: "grin", mode: "march", phase: tt * 2.0 + 0.5, wave: 0.4 }, 1.5, 0.02);
    } else {
      friendAt(out, cam, tt, tx2, ty2, tz2 - 0.45, { expr: "laugh", mode: "stroll", phase: tt * 1.6 + 0.5, wave: 0.8 }, 1.5, 0.02);
      out.fx.push({ key: "pjFlag", cw: 200, ch: 256, draw: drawFlag, x: tx2 + 0.95, y: ty2 + 0.95, z: tz2 - 0.55, w: 0.85, h: 1.09 });
      if (u > 0.52 && u < 0.66) burst(tx2 + 0.95, ty2 + 2.2, tz2 - 0.6, 0.8);
    }
  }
  if (shot === 3) {
    // THE EQUATOR RIDGE: green heat on the left, snow on
    // the right. The pair walk the crest line — fanning
    // themselves and sweating on the hot side, then
    // shivering with chattering heads on the cold side.
    const [cx1, cy1, cz1] = CREST_HERO, [cx2, cy2, cz2] = CREST_FRIEND;
    const drift = Math.sin(u * Math.PI) * 0.55;
    if (u < 0.5) {
      heroAt(out, cam, tt, cx1 - drift * 0.4, cy1, cz1, { expr: "nervous", mode: "march", phase: tt * 1.9, wave: 0.5 + 0.4 * Math.sin(tt * 7.0) }, 1.5, 0.02);
      friendAt(out, cam, tt, cx2 - drift * 0.4, cy2, cz2, { expr: "nervous", mode: "march", phase: tt * 1.9 + 0.5, wave: 0.5 + 0.4 * Math.sin(tt * 7.0 + 1) }, 1.5, 0.02);
    } else {
      heroAt(out, cam, tt, cx1 + drift * 0.4, cy1, cz1, { expr: "dazed", mode: "march", phase: tt * 1.7, wave: 0.35, headTilt: 0.09 * Math.sin(tt * 11) }, 1.5, 0.02);
      friendAt(out, cam, tt, cx2 + drift * 0.4, cy2, cz2, { expr: "dazed", mode: "march", phase: tt * 1.7 + 0.5, wave: 0.3, headTilt: -0.09 * Math.sin(tt * 10 + 1) }, 1.5, 0.02);
    }
  }
  if (shot === 4) {
    // RARE ON EARTH: a sea of green to the horizon and ONE
    // white peak. The hero sweeps the horizon with a high
    // searching arm; the friend counts other snowy peaks
    // on his fingers, finds none, and points at the one.
    const [vx1, vy1, vz1] = VIEW_HERO, [vx2, vy2, vz2] = VIEW_FRIEND;
    heroAt(out, cam, tt, vx1, vy1, vz1, { expr: "shock", mode: "stroll", phase: tt * 1.5, wave: 0.9, headTilt: 0.06 * Math.sin(tt * 1.3) }, 1.5, 0.02);
    if (u < 0.55) {
      friendAt(out, cam, tt, vx2, vy2, vz2, { expr: "grin", mode: "stroll", phase: tt * 2.6 + 0.4, wave: 0.45 + 0.3 * Math.sin(tt * 2.6) }, 1.5, 0.02);
    } else {
      friendAt(out, cam, tt, vx2, vy2, vz2, { expr: "dazed", mode: "stroll", phase: tt * 1.5 + 0.4, wave: 0.75 }, 1.5, 0.02);
      if (u > 0.6 && u < 0.72) burst(vx2 + 0.6, vy2 + 3.7, vz2 - 0.6, 0.85);
    }
  }
  if (shot === 5) {
    // RE-HOOK — 99% GONE: a last scrap of glacier between
    // bare rocks, meltwater running off it. The pair pick
    // their way along the ice edge; mid-shot a block
    // CALVES off (world animates it) — both leap back.
    const [gx1, gy1, gz1] = GLAC_HERO, [gx2, gy2, gz2] = GLAC_FRIEND;
    const drift = u * 0.7;
    const calve = u > 0.48 && u < 0.68;
    heroAt(out, cam, tt, gx1 + drift, gy1, gz1, { expr: calve ? "shock" : u > 0.68 ? "nervous" : "smile", mode: "march", phase: tt * 1.8, wave: calve ? 1.0 : 0.4 }, 1.5, 0.08);
    friendAt(out, cam, tt, gx2 + drift, gy2, gz2, { expr: calve ? "shock" : u > 0.68 ? "nervous" : "grin", mode: "march", phase: tt * 1.8 + 0.5, wave: calve ? 1.0 : 0.45 }, 1.5, 0.08);
    if (calve) {
      puffAt(out, tt, gx1 + 1.6, gy1 + 0.5, gz1 - 1.2, 1.5);
      out.fx.push({ key: `pjSplash|${q(tt * 7, 1)}`, cw: 256, ch: 256, draw: (p) => fxSplash(p, 0.5), x: gx1 + 1.7, y: gy1 + 0.25, z: gz1 - 0.7, w: 1.2, h: 1.2, soft: true });
    }
  }
  if (shot === 6) {
    // 32 m -> 4 m: the crevasse. The hero braces at the
    // edge holding the rope (world geometry), shifting his
    // weight; down in the blue slot the friend holds the
    // measuring pole — and hits bottom almost at once.
    const [ex1, ey1, ez1] = CREV_HERO, [ex2, ey2, ez2] = CREV_FRIEND;
    heroAt(out, cam, tt, ex1, ey1, ez1, { expr: u < 0.6 ? "nervous" : "grin", mode: "stroll", phase: tt * 1.3, wave: 0.55 + 0.15 * Math.sin(tt * 1.8), headTilt: 0.08 }, 1.5, 0.08);
    friendAt(out, cam, tt, ex2, ey2, ez2, { expr: u < 0.55 ? "shock" : "dazed", mode: "stroll", phase: tt * 1.5 + 0.4, wave: 0.8, headTilt: -0.1 }, 1.5);
    out.fx.push({ key: "pjPole", cw: 128, ch: 512, draw: drawPole, x: ex2 + 0.85, y: ey2 + 1.55, z: ez2 + 0.15, w: 0.34, h: 1.36 });
    if (u > 0.55 && u < 0.68) burst(ex2 + 0.3, ey2 + 3.3, ez2, 0.75);
  }
  if (shot === 7) {
    // TWIST + PUNCHLINE LOOP (lines 7+8): on the summit
    // terrace the pair find the LAST patch of snow — a
    // quick snowball romp, laughing — then the fierce
    // equatorial sun shrinks the patch around them (world
    // animates it); they look at each other, shrug, and
    // wave the story goodbye at the camera.
    const [sx1, sy1, sz1] = SUM_HERO, [sx2, sy2, sz2] = SUM_FRIEND;
    if (u < 0.45) {
      heroAt(out, cam, tt, sx1, sy1, sz1, { expr: "laugh", mode: "march", phase: tt * 2.4, wave: 0.7 + 0.25 * Math.sin(tt * 3.4) }, 1.5, 6.02);
      friendAt(out, cam, tt, sx2, sy2, sz2, { expr: "laugh", mode: "march", phase: tt * 2.4 + 0.5, wave: 0.7 + 0.25 * Math.sin(tt * 3.4 + 1.2) }, 1.5, 6.02);
      if ((tt * 2) % 1 < 0.32) puffAt(out, tt, (sx1 + sx2) / 2 + 0.3, sy1 + 2.2, sz1 - 0.4, 0.95);
    } else if (u < 0.72) {
      heroAt(out, cam, tt, sx1, sy1, sz1, { expr: "dazed", mode: "stroll", phase: tt * 1.2, wave: 0.3, headTilt: 0.07 * Math.sin(tt * 1.6) }, 1.5, 6.02);
      friendAt(out, cam, tt, sx2, sy2, sz2, { expr: "nervous", mode: "stroll", phase: tt * 1.2 + 0.4, wave: 0.35, headTilt: -0.07 * Math.sin(tt * 1.5) }, 1.5, 6.02);
    } else {
      heroAt(out, cam, tt, sx1, sy1, sz1, { expr: "laugh", mode: "stroll", phase: tt * 1.3, wave: 0.65 + 0.3 * Math.sin(tt * 2.8) }, 1.5, 6.02);
      friendAt(out, cam, tt, sx2, sy2, sz2, { expr: "laugh", mode: "stroll", phase: tt * 1.3 + 0.4, wave: 0.9 }, 1.5, 6.02);
    }
  }
  return out;
};
