// The cast of the MINANGKABAU frame as lit
// flat sprites in the 3D world — the SAMPLE
// style (mromidev/claude-animated-shorts): 2D
// bean-head characters drawn with toon.ts
// (bodyFront), acting for real inside the 3D
// world — here, the women of Minangkabau
// holding the keys to the house and the land
// while the young men walk away to seek their
// fortune. EVERYONE moves in every shot: the
// women walk in line, point, cheer and lift
// the golden key; the young men march away,
// wave and board the bus.
// Tone is bright day — blue sky, green rice
// fields, warm front key.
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
import { FPS, SHOTS, clamp01, smooth, easeIn, SET_CXS, groundY, CROWD_A, CROWD_B, CROWD_C, CROWD_D, CROWD_E } from "./story";
import type { KidSpot } from "./story";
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
// BUNDO: Bundo Kanduang — the mother who holds
// the golden key. Gold headcloth (bonnet),
// maroon-red dress, stout build.
const BUNDO: Who = { i: 71, o: { jacket: "#8a1f2a", pants: "#3a2a30", boots: "#5a3b2a", hat: "bonnet", dress: "#c22a3a", build: "stout", skin: "#eec39a" }, okey: "bbBundo" };
// IBU: the mother in green, pointing at the
// fields and the house.
const IBU: Who = { i: 72, o: { jacket: "#1f6a3a", pants: "#2e3440", boots: "#5a3b2a", hat: "bonnet", dress: "#2a8a4a", skin: "#f5c9a0" }, okey: "bbIbu" };
// NENEK: the grandmother — purple dress, stout,
// the head of the lineage line.
const NENEK: Who = { i: 73, o: { jacket: "#5a3a7a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", dress: "#7a4a9a", build: "stout", skin: "#eec39a" }, okey: "bbNenek" };
// CUCU: the granddaughter — small, pink dress,
// the youngest of the line.
const CUCU: Who = { i: 74, o: { jacket: "#a02a5a", pants: "#3a2a30", boots: "#5a3b2a", hat: "bonnet", dress: "#e85a8a", build: "kid", skin: "#f5c9a0" }, okey: "bbCucu" };
// MERTUA: the mother-in-law at the door —
// blue-purple dress, holding the house key.
const MERTUA: Who = { i: 75, o: { jacket: "#3a3a7a", pants: "#2e3440", boots: "#2a2a2e", hat: "bonnet", dress: "#5a4a8a", build: "stout", skin: "#eec39a" }, okey: "bbMertua" };

// ---------------- the crowd (outfit index in story.ts) ----------------
// Minangkabau villagers — women in bright
// dresses with gold headcloths, young men in
// bright jackets with caps.
const CROWD: Who[] = [
  { i: 31, o: { jacket: "#a02a5a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", dress: "#e85a8a", skin: "#f5c9a0" }, okey: "bbCrow0" },
  { i: 32, o: { jacket: "#1f6a3a", pants: "#2e3440", boots: "#2a2a2e", hat: "bonnet", dress: "#2a8a4a", skin: "#8a5a3a" }, okey: "bbCrow1" },
  { i: 33, o: { jacket: "#c25a1a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", dress: "#e8722a", skin: "#f5c9a0" }, okey: "bbCrow2" },
  { i: 34, o: { jacket: "#2a5a8a", pants: "#2e3440", boots: "#2a2a2e", hat: "bonnet", dress: "#3a8ac2", skin: "#eec39a" }, okey: "bbCrow3" },
  { i: 35, o: { jacket: "#7a4a9a", pants: "#3a2a30", boots: "#2a2a2e", hat: "bonnet", dress: "#a06ae8", skin: "#eec39a" }, okey: "bbCrow4" },
  { i: 36, o: { jacket: "#c0353a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbCrow5" },
  { i: 37, o: { jacket: "#1f8a96", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "bbCrow6" },
  { i: 38, o: { jacket: "#3ab86a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#8a5a3a" }, okey: "bbCrow7" },
  { i: 39, o: { jacket: "#3a6ab4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbCrow8" },
  { i: 40, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbCrow9" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / cheering arms: the wave arm oscillates
 *  so every standing figure keeps moving. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);

// ---------------- the golden key (2D fx) ----------------
// The GIANT GOLDEN KEY — the anomaly of the
// episode: a big gold bow, a long shaft and
// two teeth, drawn once on a 256 canvas and
// billboarded above the hand that lifts it.
// A small version rides in the women's hands
// in shot 2 and in the mother-in-law's hand
// in shot 4.
const drawGoldKey = (p: Pen) => {
  const g = p.g;
  p.rot = null;
  g.save();
  g.lineWidth = 9; g.strokeStyle = INK;
  g.beginPath(); g.arc(128, 84, 52, 0, Math.PI * 2);
  g.fillStyle = "#f2c14e"; g.fill(); g.stroke();
  g.beginPath(); g.arc(128, 84, 30, 0, Math.PI * 2);
  g.fillStyle = "#f7f5ef"; g.fill(); g.stroke();
  g.beginPath(); g.arc(128, 84, 52, Math.PI * 1.05, Math.PI * 1.55);
  g.strokeStyle = "#fff3c0"; g.lineWidth = 7; g.stroke();
  g.fillStyle = "#f2c14e";
  g.fillRect(116, 132, 24, 96);
  g.strokeStyle = INK; g.lineWidth = 9;
  g.strokeRect(116, 132, 24, 96);
  g.fillStyle = "#e8a92a";
  g.fillRect(140, 196, 34, 14);
  g.fillRect(140, 216, 26, 14);
  g.strokeStyle = INK; g.lineWidth = 7;
  g.strokeRect(140, 196, 34, 14);
  g.strokeRect(140, 216, 26, 14);
  g.fillStyle = "#d9932c";
  g.beginPath(); g.arc(150, 100, 6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(112, 62, 5, 0, Math.PI * 2); g.fill();
  g.restore();
};
// a four-point sparkle that twinkles around
// the golden key
const drawSparkle = (p: Pen) => {
  const g = p.g;
  p.rot = null;
  g.save();
  g.fillStyle = "#fff8d0";
  g.beginPath();
  g.moveTo(32, 0); g.lineTo(40, 24); g.lineTo(64, 32); g.lineTo(40, 40); g.lineTo(32, 64); g.lineTo(24, 40); g.lineTo(0, 32); g.lineTo(24, 24);
  g.closePath(); g.fill();
  g.lineWidth = 3; g.strokeStyle = "#e8a92a"; g.stroke();
  g.restore();
};

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const cx = SET_CXS[id - 1];

  // villagers cheering at the sides —
  // spots are KidSpots: [ox, oz, sc, vi, tag?] —
  // destructure FIVE elements, never four.
  const crowd = (spots: KidSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi, tag] of spots) {
      const who = CROWD[vi];
      const gy = groundY(oz);
      out.places.push(person(cam, who, cx + ox, gy + stamp(tt, who.i) * 0.4, oz,
        { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04, tag));
      blob(out, cx + ox, gy, oz, sc);
    }
  };
  // a young man WALKING AWAY to seek his
  // fortune: march mode, backpack on, from one
  // spot to another across the shot.
  const walkAway = (who: Who, xFrom: number, xTo: number, zFrom: number, zTo: number, u0: number, u1: number,
    expr: Expr, sc = 1) => {
    const u2 = clamp01((u - u0) / Math.max(0.01, u1 - u0));
    const x = lerp(xFrom, xTo, u2), z = lerp(zFrom, zTo, u2);
    const dist = Math.hypot(xTo - xFrom, zTo - zFrom);
    out.places.push(person(cam, who, cx + x, groundY(z) + Math.abs(Math.sin(tt * 9 + who.i)) * 0.03, z,
      { mode: "march", phase: dist * u2 * 0.55 + who.i, expr, blink: lidAt(tt, who.i), wave: q(0.25 + 0.08 * Math.sin(tt * 2 + who.i), 30), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc, 0.06));
    blob(out, cx + x, groundY(z), z, sc);
  };
  // a woman WALKING in line, carrying a small
  // golden key at her side — the key fx rides
  // at her hand and bobs with her steps.
  const walkWithKey = (who: Who, xFrom: number, xTo: number, z: number, u0: number, u1: number,
    expr: Expr, sc = 1) => {
    const u2 = clamp01((u - u0) / Math.max(0.01, u1 - u0));
    const x = lerp(xFrom, xTo, u2);
    const dist = Math.abs(xTo - xFrom);
    out.places.push(person(cam, who, cx + x, groundY(z) + Math.abs(Math.sin(tt * 9 + who.i)) * 0.03, z,
      { mode: "march", phase: dist * u2 * 0.55 + who.i, expr, blink: lidAt(tt, who.i), wave: q(0.55 + 0.05 * Math.sin(tt * 2 + who.i), 30), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc, 0.06));
    blob(out, cx + x, groundY(z), z, sc);
    out.fx.push({
      key: "fx|key-small", cw: 256, ch: 256, draw: drawGoldKey,
      x: cx + x + 0.62 * sc, y: 1.35 * sc + 0.04 * Math.sin(tt * 4 + who.i), z: z + 0.15, w: 0.55 * sc, h: 0.55 * sc, rot: q(0.12 * Math.sin(tt * 1.8 + who.i), 60),
    });
  };
  // a standing figure on the local ground
  const stand = (who: Who, ox: number, oz: number, fo: FrontOpts, sc = 1) => {
    const gy = groundY(oz);
    out.places.push(person(cam, who, cx + ox, gy + stamp(tt, who.i) * 0.45, oz, fo, sc, 0.04));
    blob(out, cx + ox, gy, oz, sc);
  };
  // Bundo's GIANT GOLDEN KEY, held IN her raised
  // hand: the key centre rides 0.28*w above the
  // hand, so the shaft runs through her grip and
  // the bow clears her crown — it never floats
  // free. Hand height from the toon drawing
  // (stout build, wave ~0.97): 1.45 m at scale 1,
  // plus her stamp bob, which the key tracks
  // exactly. Key x is the hand's screen x at the
  // key's depth (z -2.9), parallax-corrected:
  // shot 1 kx -0.86, shot 5 kx +0.05. Verified
  // by projection — shot 1 f30: hand px (217,1277),
  // bow top (217,1099), teeth (218,1318), face
  // right edge px 203 (shaft clears it); shot 5
  // f750: hand px (351,1197), bow top (350,1027),
  // teeth (351,1236), face right edge px 327.
  // Sparkles orbit just outside the key, scaled
  // with w so a giant key gets a giant halo.
  const bundoKey = (kx: number, z: number, w: number, tt2: number, seed: number, scale: number) => {
    const ky = 1.45 * scale + stamp(tt2, 71) * 0.45 + 0.28 * w;
    out.fx.push({
      key: "fx|key-gold", cw: 256, ch: 256, draw: drawGoldKey,
      x: cx + kx, y: ky, z, w, h: w, rot: q(0.06 * Math.sin(tt2 * 1.6 + seed), 60),
    });
    for (let k = 0; k < 3; k++) {
      const a = tt2 * 0.9 + seed + k * 2.1, r = (0.47 + 0.13 * Math.sin(tt2 * 1.3 + k)) * w;
      const sw = (0.115 + 0.05 * Math.sin(tt2 * 3 + k * 1.7)) * w;
      out.fx.push({
        key: "fx|sparkle", cw: 64, ch: 64, draw: drawSparkle,
        x: cx + kx + Math.cos(a) * r, y: ky + 0.18 * w + Math.sin(a) * 0.29 * w, z: z + 0.1, w: sw, h: sw,
      });
    }
  };

  if (id === 1) {
    // HOOK: Bundo Kanduang lifts the GIANT
    // GOLDEN KEY in front of the giant Rumah
    // Gadang while the young men are ALREADY
    // walking away with their backpacks.
    stand(BUNDO, -1.5, -3,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 71), wave: q(0.97 + 0.02 * Math.sin(tt * 2.2), 30), headTilt: q(-0.05 + 0.03 * Math.sin(tt * 1.1), 30) }, 1.15);
    // GIANT key IN her raised hand (w 3.3: drawn
    // 219 px tall at f30, matching shot 5's 209 px
    // at f750 — big from frame 0).
    bundoKey(-0.86, -2.9, 3.3, tt, 71, 1.15);
    walkAway(HERO, -7, 5, -1.5, -4, 0, 1, u < 0.5 ? "grin" : "smile");
    walkAway(FRIEND, -8.5, 3.5, -2, -5, 0, 1, "smile");
    walkAway(CROWD[5], -6, 7, -1, -3.5, 0, 1, "grin");
    walkAway(CROWD[9], -9, 2, -2.5, -5.5, 0, 1, "smile");
    crowd(CROWD_A, 2.4);
  }

  if (id === 2) {
    // THE LINEAGE: grandmother, mother and
    // granddaughter walk in a line carrying
    // their keys, while the young men wave
    // goodbye and walk away into the distance.
    walkWithKey(NENEK, -8, 4, -3, 0, 1, "smile", 1.05);
    walkWithKey(IBU, -9.5, 2.5, -3.8, 0, 1, "grin", 1);
    walkWithKey(CUCU, -11, 1, -4.6, 0, 1, "laugh", 0.8);
    {
      // the young men: one last wave, then they
      // walk away down the path into the distance
      const u2 = clamp01(u / 0.85);
      const x = lerp(-2, 7, u2), z = lerp(-2, -20, u2);
      out.places.push(person(cam, HERO, cx + x, groundY(z), z,
        { mode: "march", phase: 9 * u2 + 41, expr: "smile", blink: lidAt(tt, 41), wave: u < 0.25 ? signWave(tt, 41, 2.2, 0.6, 0.95) : q(0.25 + 0.06 * Math.sin(tt * 2), 30), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) }, 1, 0.06));
      blob(out, cx + x, groundY(z), z);
    }
    {
      const u2 = clamp01((u - 0.1) / 0.85);
      const x = lerp(-3.5, 5.5, u2), z = lerp(-2.5, -21, u2);
      out.places.push(person(cam, FRIEND, cx + x, groundY(z), z,
        { mode: "march", phase: 9 * u2 + 63, expr: "grin", blink: lidAt(tt, 63), wave: u < 0.3 ? signWave(tt, 63, 2.2, 0.6, 0.95) : q(0.25 + 0.06 * Math.sin(tt * 2 + 1), 30), headTilt: q(0.05 * Math.sin(tt * 1.2 + 1), 30) }, 1, 0.06));
      blob(out, cx + x, groundY(z), z);
    }
    crowd(CROWD_B, 2.2);
  }

  if (id === 3) {
    // THE FIELDS (re-hook): the mother points
    // at the green rice fields and the house
    // while the young men hurry to the bus and
    // board it to leave (world.ts drives the bus).
    // she stands LEFT of the bus lane (x -3, not
    // -1): the stopped bus (world x 34.7..39.3)
    // would hide her behind its roof from the
    // shot-3 camera if she stood at x -1 — the
    // sightline to her chest passes left of the
    // bus only from x -3 (ray-test verified).
    stand(IBU, -3, -3,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 72), wave: q(0.95 + 0.03 * Math.sin(tt * 2.0), 30), headTilt: q(-0.08 + 0.03 * Math.sin(tt * 1.1), 30) }, 1.1);
    // the young men hurry to the BUS DOOR (the bus
    // stops at local x +3, left edge +0.7) and
    // vanish as they board — their old endpoints
    // (-0.5 / -1.8 / 1.2) stopped metres short of it.
    if (u < 0.62) walkAway(HERO, -8, 1.6, -1.5, -0.6, 0, 0.62, "grin");
    if (u < 0.66) walkAway(FRIEND, -9.5, 1.2, -2.2, -0.9, 0, 0.66, "smile");
    if (u < 0.6) walkAway(CROWD[6], -7, 2.0, -1, -0.4, 0, 0.6, "grin");
    crowd(CROWD_C, 2.4);
  }

  if (id === 4) {
    // THE TWIST: the married young man arrives
    // at his wife's house — the mother-in-law
    // waits at the door holding the house key,
    // he knocks, then steps inside.
    stand(MERTUA, 1.5, -7.4,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 75), wave: q(0.9 + 0.03 * Math.sin(tt * 2.0), 30), headTilt: q(-0.04 + 0.03 * Math.sin(tt * 1.1), 30) }, 1.05);
    out.fx.push({
      key: "fx|key-small", cw: 256, ch: 256, draw: drawGoldKey,
      x: cx + 2.1, y: 1.55 + 0.04 * Math.sin(tt * 3 + 75), z: -7.2, w: 0.6, h: 0.6, rot: q(0.1 * Math.sin(tt * 1.6 + 75), 60),
    });
    if (u < 0.55) {
      // walking up the path to the door
      walkAway(HERO, -6, 0.9, -2, -7, 0, 0.55, "nervous");
    } else if (u < 0.78) {
      // knocking at the door
      stand(HERO, 0.9, -7,
        { mode: "stand", expr: "nervous", blink: lidAt(tt, 41), wave: q(0.55 + 0.2 * Math.sin(tt * 9), 30), headTilt: q(0.1 * Math.sin(tt * 1.4), 30) });
    } else {
      // stepping inside — the front wall hides him
      const u2 = clamp01((u - 0.78) / 0.22);
      const z = lerp(-7, -9.6, u2);
      out.places.push(person(cam, HERO, cx + 0.9, groundY(z), z,
        { mode: "march", phase: 2 * u2 + 41, expr: "relief", blink: lidAt(tt, 41), wave: q(0.3, 30), headTilt: 0 }, 1, 0.06));
      blob(out, cx + 0.9, groundY(z), z);
    }
    stand(FRIEND, -3.5, -3,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 63), wave: signWave(tt, 63, 1.6, 0.3, 0.7), headTilt: signTilt(tt, 63) });
    crowd(CROWD_D, 2.4);
  }

  if (id === 5) {
    // THE PUNCHLINE: Bundo lifts the golden key
    // high in front of the Rumah Gadang, the
    // women cheer, and the young men wave from
    // far away as the camera pulls back and up.
    stand(BUNDO, -0.5, -3,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 71), wave: q(0.97 + 0.02 * Math.sin(tt * 2.2), 30), headTilt: q(-0.06 + 0.03 * Math.sin(tt * 1.1), 30) }, 1.2);
    // the key rides IN her raised hand again,
    // shaft through her grip, bow above her crown.
    bundoKey(0.05, -2.9, 1.9, tt, 71, 1.2);
    stand(IBU, -3.5, -4,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 72), wave: signWave(tt, 72, 2.8), headTilt: signTilt(tt, 72) });
    stand(NENEK, 2.8, -4,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 73), wave: signWave(tt, 73, 2.6), headTilt: signTilt(tt, 73) });
    stand(CUCU, -2, -2,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 74), wave: signWave(tt, 74, 3.0), headTilt: signTilt(tt, 74) }, 0.85);
    {
      // the young men far away, waving goodbye
      const wv = (who: Who, ox: number, oz: number, rate: number) => {
        out.places.push(person(cam, who, cx + ox, groundY(oz) + stamp(tt, who.i) * 0.4, oz,
          { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate, 0.6, 0.95), headTilt: signTilt(tt, who.i) }, 0.95, 0.04));
        blob(out, cx + ox, groundY(oz), oz, 0.95);
      };
      wv(HERO, -5.5, -16, 2.2);
      wv(FRIEND, 5.5, -17, 2.4);
      wv(CROWD[6], -7.5, -18, 2.0);
      wv(CROWD[9], 7.5, -18, 2.2);
    }
    crowd(CROWD_E, 2.6);
  }

  return out;
};
