// The cast of the Waitomo frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), acting for real inside the 3D
// toon cave. The trio ride the tour boat in
// EVERY shot — the GUIDE at the bow pulling the
// boat along its overhead wire, the HERO
// mid-boat, the FRIEND at the stern — bobbing on
// the SHARED boat functions from story.ts so
// they can never drift off the hull world.ts
// draws, and EVERY character moves in every
// shot (format revision 29 Nov 2026). Bespoke
// sprites: the glowworm close-ups (silk hammock,
// segmented larva, blazing tail, trap threads),
// the doomed moth, droplet twinkles and the
// shot-7 flashlight flare. NO claim boards
// anywhere: the facts ride on the VO, the
// subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, L, clamp01, smooth, SET_CXS, CEIL_Y, DECK, boatBob, boatDrift, flashWin, A_BOAT, B_BOAT, C_BOAT, D_BOAT, E_BOAT, F_BOAT, G_BOAT, WORM_C1, WORM_C2, WORM_C3, WORM_E, MOTH_E0, TRAP_E, THREAD_D } from "./story";
import type { V3 } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "wtHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "wtFriend" };
// GUIDE: the cave guide — deep slate-blue jacket, dark cap.
const GUIDE: Who = { i: 87, o: { jacket: "#42557a", pants: "#2c3038", boots: "#1e2126", hat: "cap", cap: "#23252c" }, okey: "wtGuide" };

// ---------------- bespoke drawings (600x1000 design space) ----------------
/** A glowworm larva CLOSE-UP: a plump segmented
 *  body lying in its silk hammock, head at LEFT,
 *  the tail (RIGHT) blazing blue-green with the
 *  pulse ph (0..1); sticky trap threads with
 *  mucus beads drop out of the bottom of the
 *  card. Body centre ≈ canvas (300, 330). */
export const drawGlowworm = (ph: number) => (p: Pen) => {
  const g = p.g, pulse = 0.82 + 0.3 * Math.sin(ph * Math.PI * 2);
  for (let i = 0; i < 7; i++) {
    const x = 130 + i * 56 + Math.sin(ph * 6 + i) * 4;
    p.line([[x, 372], [x + (i - 3) * 7, 918]], "rgba(190,235,248,0.75)", 2.5, false);
    for (const t of [0.3, 0.55, 0.8, 0.97]) {
      p.dot(x + (i - 3) * 7 * t, 372 + (918 - 372) * t, 5.5, "rgba(215,248,255,0.9)");
    }
  }
  p.ell(300, 348, 218, 62, "rgba(203,219,224,0.92)", 5);
  p.ell(300, 330, 218, 54, "rgba(226,238,241,0.95)", 0);
  const segs = 9;
  for (let i = segs - 1; i >= 0; i--) {
    const t = i / (segs - 1);
    const x = 128 + t * 330, y = 322 + Math.sin(t * Math.PI) * 16 - t * 6;
    const r = 34 - Math.abs(t - 0.45) * 26;
    p.ell(x, y, r + 7, r, "#77653f", 5);
    p.ell(x - 4, y - 5, r - 4, r - 9, "#97835a", 0);
  }
  p.ell(112, 318, 30, 27, "#4a3a26", 5);
  p.dot(102, 312, 4.5, "#14100a"); p.dot(120, 310, 4, "#14100a");
  const gx = 486, gy = 300;
  for (const [r, a] of [[118, 0.15], [84, 0.3], [56, 0.55], [34, 0.85]] as [number, number][]) {
    g.fillStyle = `rgba(110,232,255,${(a * pulse).toFixed(3)})`;
    g.beginPath(); g.ellipse(gx, gy, r * pulse, r * pulse * 0.9, 0, 0, 7); g.fill();
  }
  p.dot(gx, gy, 15, "rgba(235,255,255,0.98)");
};

/** A small moth, wings flapping with ph (0..1).
 *  Centred on (300, 480). */
export const drawMoth = (ph: number) => (p: Pen) => {
  const flap = Math.sin(ph * Math.PI * 2) * 0.5;
  const wy = 470 - Math.abs(flap) * 55;
  p.ell(228, wy, 88, 40 - Math.abs(flap) * 12, "#c9b892", 5, 0, 360, -0.42 - flap * 0.45);
  p.ell(372, wy, 88, 40 - Math.abs(flap) * 12, "#c9b892", 5, 0, 360, 0.42 + flap * 0.45);
  p.ell(232, wy + 44, 62, 28, "#b3a17c", 5, 0, 360, -0.24);
  p.ell(368, wy + 44, 62, 28, "#b3a17c", 5, 0, 360, 0.24);
  p.dot(215, wy - 6, 9, "rgba(90,74,50,0.5)"); p.dot(388, wy - 4, 8, "rgba(90,74,50,0.5)");
  p.ell(300, 492, 21, 58, "#5d4b34", 5);
  p.dot(300, 428, 17, "#4a3a26");
  p.arc(288, 412, 26, 20, 180, 300, 4, "#4a3a26");
  p.arc(312, 412, 26, 20, 240, 360, 4, "#4a3a26");
  p.dot(293, 452, 4, "#14100a"); p.dot(307, 452, 4, "#14100a");
};

/** A droplet twinkle where a mucus bead catches
 *  the light (ph = brightness 0..1). 240x240,
 *  soft. */
export const drawTwinkle = (ph: number) => (p: Pen) => {
  const a = 0.25 + 0.75 * Math.max(0, Math.min(1, ph));
  const g = p.g;
  g.fillStyle = `rgba(150,235,255,${(0.16 * a).toFixed(3)})`;
  g.beginPath(); g.ellipse(120, 120, 46, 46, 0, 0, 7); g.fill();
  p.ell(120, 120, 7, 38 * a + 6, `rgba(190,248,255,${(0.85 * a).toFixed(3)})`, 0);
  p.ell(120, 120, 38 * a + 6, 7, `rgba(190,248,255,${(0.85 * a).toFixed(3)})`, 0);
  p.dot(120, 120, 5.5, `rgba(245,255,255,${a.toFixed(3)})`);
};

/** The flashlight flare: a warm cone opening
 *  UPWARD from the torch + a hot core (ph =
 *  envelope 0..1). 300x300, soft. */
export const drawFlashGlow = (ph: number) => (p: Pen) => {
  const g = p.g, a = Math.max(0, Math.min(1, ph));
  p.poly([[138, 268], [162, 268], [238, 26], [62, 26]], `rgba(255,240,196,${(0.13 * a).toFixed(3)})`, 0);
  p.poly([[143, 268], [157, 268], [196, 40], [104, 40]], `rgba(255,246,214,${(0.16 * a).toFixed(3)})`, 0);
  for (const [r, al] of [[58, 0.14], [38, 0.26], [22, 0.45]] as [number, number][]) {
    g.fillStyle = `rgba(255,238,190,${(al * a).toFixed(3)})`;
    g.beginPath(); g.ellipse(150, 232, r, r, 0, 0, 7); g.fill();
  }
  p.dot(150, 232, 9, `rgba(255,252,240,${(0.95 * a).toFixed(3)})`);
};

/** Expanding ripple rings on the water: three
 *  concentric ellipses growing with ph (0..1),
 *  drawn flat on the surface. 240x240, soft. */
export const drawRipple = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (ph + i / 3) % 1;
    const rx = 14 + u * 96, ry = rx * 0.42;
    const a = (0.8 * (1 - u)).toFixed(3);
    p.arc(120, 120, rx, ry, 0, 360, 4.5, `rgba(235,250,255,${a})`);
  }
};

/** A burst of droplets where the boat's bow
 *  kisses the water: white arcs and dots, phase
 *  0..1. 200x180, soft. */
export const drawSplash = (ph: number) => (p: Pen) => {
  const a = (0.9 * (1 - ph)).toFixed(3);
  const lift = ph * 34;
  for (let i = 0; i < 9; i++) {
    const x = 34 + ((i * 53) % 132), y = 128 - lift - ((i * 37) % 52) * (0.4 + ph);
    p.dot(x, y, 3.4 - ph * 1.4, `rgba(240,252,255,${a})`);
  }
  p.arc(100, 138, 44 + ph * 40, 14 + ph * 8, 180, 360, 4, `rgba(240,252,255,${a})`);
  p.arc(100, 142, 24 + ph * 22, 9 + ph * 5, 180, 360, 3.5, `rgba(210,240,255,${a})`);
};

/** Glow reflections glittering on the river:
 *  tiny cyan-white star motes, phase 0..1.
 *  240x240, soft, laid flat on the water. */
export const drawSparkleWater = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 3 === 0 ? "235,252,255" : "150,225,255";
    p.ell(x, y, r, r * 0.5, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.4, y], [x + r * 2.4, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 1.2], [x, y + r * 1.2]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
const sparkleWater = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.4 + seed * 0.23) % 1, 20);
  const w = 2.8 * big;
  out.fx.push({ key: `sparkW|${ph}`, cw: 240, ch: 240, draw: drawSparkleWater(ph), x, y, z, w, h: w * 0.55, flat: true, soft: true });
};
const ripple = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1, speed = 0.5) => {
  const ph = q((tt * speed + seed * 0.31) % 1, 24);
  const w = 1.5 * big;
  out.fx.push({ key: `rip|${ph}`, cw: 240, ch: 240, draw: drawRipple(ph), x, y: 0.085, z, w, h: w * 0.55, flat: true, soft: true });
};
const splash = (out: Stage, x: number, z: number, k: number, big = 1) => {
  const ph = q(clamp01(k), 16);
  out.fx.push({ key: `spl|${ph}`, cw: 200, ch: 180, draw: drawSplash(ph), x, y: 0.16, z, w: 0.85 * big, h: 0.76 * big, soft: true });
};

/** a glowworm place: the close-up drawing hung
 *  in the ceiling colony, its phase quantized
 *  into the pool key; place y puts the drawing's
 *  body centre (canvas y=330) at bodyY */
const glowwormPlace = (cam: CamInfo, spot: V3, tt: number, scale: number, seed: number): Place => {
  const [x, bodyY, z] = spot;
  const d = cam.pos.distanceTo(tmp.set(x, bodyY, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.55 + seed) % 1, 20);
  return { key: `Worm|${ph}|${seed}`, x, y: bodyY - (975 - 330) * SU * scale, z, scale, draw: drawGlowworm(ph), size: [w, h, k] };
};
/** a moth place: place y puts the drawing's
 *  centre (canvas y=480) at cy */
const mothPlace = (cam: CamInfo, x: number, cy: number, z: number, tt: number, scale: number, flapHz: number): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, cy, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * flapHz) % 1, 24);
  return { key: `Moth|${ph}`, x, y: cy - (975 - 480) * SU * scale, z, scale, draw: drawMoth(ph), size: [w, h, k] };
};
/** a droplet twinkle on a thread cluster */
const twinkle = (out: Stage, x: number, y: number, z: number, tt: number, i: number) => {
  const ph = q(0.5 + 0.5 * Math.sin(tt * 2.4 + i * 1.7), 20);
  out.fx.push({ key: `twk|${ph}`, cw: 240, ch: 240, draw: drawTwinkle(ph), x, y, z, w: 0.55, h: 0.55, soft: true });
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
  const bob = boatBob(tt), drift = boatDrift(tt);
  const B = [A_BOAT, B_BOAT, C_BOAT, D_BOAT, E_BOAT, F_BOAT, G_BOAT][id - 1];
  const cx = SET_CXS[id - 1];
  // the trio in the boat: guide bow, hero mid,
  // friend stern — all riding the shared bob
  const trio = (g: FrontOpts, h: FrontOpts, fr: FrontOpts, pitch = 0.04) => {
    out.places.push(person(cam, GUIDE, B.guide[0], DECK + bob + stamp(tt, 3) * 0.4, B.guide[2] + drift, g, 1, pitch));
    out.places.push(person(cam, HERO, B.hero[0], DECK + bob + stamp(tt, 1) * 0.5, B.hero[2] + drift, h, 1, pitch));
    out.places.push(person(cam, FRIEND, B.friend[0], DECK + bob + stamp(tt, 2) * 0.5, B.friend[2] + drift, fr, 1, pitch));
    blob(out, B.guide[0], DECK + bob, B.guide[2] + drift);
    blob(out, B.hero[0], DECK + bob, B.hero[2] + drift);
    blob(out, B.friend[0], DECK + bob, B.friend[2] + drift);
  };

  if (id === 1) {
    // HOOK: the ceiling fills the frame — the
    // boat ALREADY gliding in beneath the pulsing
    // galaxy and its hanging threads (world), a
    // splash kissing the bow, ripples spreading,
    // glow reflections glittering ahead; the hero
    // points straight up in shock, the guide
    // presents the ceiling, the friend gapes.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.12 * Math.sin(tt * 1.2), 30) },
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.1 + 0.05 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 63), headTilt: q(0.08 * Math.sin(tt * 0.9 + 2), 30) },
    );
    splash(out, cx - 0.4, -10.3 + drift, (tt * 0.8) % 1, 1.1);
    ripple(out, cx - 2.2, -9.8, tt, 1, 1.1); ripple(out, cx + 2.3, -4.6, tt, 5, 0.9, 0.4); ripple(out, cx + 0.4, -11.5, tt, 9, 1.3, 0.33);
    sparkleWater(out, cx - 2.0, 0.09, -13, tt, 2, 1.1);
    sparkleWater(out, cx + 2.6, 0.09, -18, tt + 0.5, 6, 0.95);
  }

  if (id === 2) {
    // THE GROTTO: the wide chamber — the galaxy
    // overhead AND its sparkle mirrored in the
    // black river below; the trio drift through
    // mid-frame turning their heads slowly up,
    // the guide sweeping one arm across it all.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.72 + 0.12 * Math.sin(tt * 0.9), 30), headTilt: q(0.06 * Math.sin(tt * 0.7), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.45 + 0.15 * Math.sin(tt * 1.6), 30), headTilt: q(-0.07 + 0.05 * Math.sin(tt * 1.3), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 63), wave: q(0.8 + 0.15 * Math.sin(tt * 3.1), 30), headTilt: q(0.07 * Math.sin(tt * 1.0 + 1), 30) },
    );
    ripple(out, cx - 2.1, -9.6, tt, 2, 1.0); ripple(out, cx + 2.2, -4.8, tt, 6, 0.85, 0.42);
    sparkleWater(out, cx - 3.4, 0.09, -13, tt, 3, 1.2);
    sparkleWater(out, cx + 3.2, 0.09, -19, tt + 0.4, 7, 1.1);
    sparkleWater(out, cx - 0.6, 0.09, -24, tt + 0.2, 11, 0.9);
    sparkleWater(out, cx + 1.8, 0.09, -10.5, tt + 0.7, 14, 0.8);
  }

  if (id === 3) {
    // THE WORM ITSELF: three big larvae readable
    // one by one in the ceiling colony — silk
    // hammocks, segmented bodies, tails blazing,
    // threads dropping toward the boat; the trio
    // point up from below, the hero in shock.
    out.places.push(glowwormPlace(cam, WORM_C1, tt, 1.7, 0.13));
    out.places.push(glowwormPlace(cam, WORM_C2, tt, 1.45, 0.47));
    out.places.push(glowwormPlace(cam, WORM_C3, tt, 1.55, 0.78));
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.52 + 0.1 * Math.sin(tt * 1.1), 30), headTilt: q(-0.05, 30) },
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.0), 30), headTilt: q(-0.11 + 0.04 * Math.sin(tt * 1.2), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 63), wave: q(0.9 + 0.06 * Math.sin(tt * 2.3), 30), headTilt: q(-0.09 + 0.05 * Math.sin(tt * 0.9 + 3), 30) },
    );
    sparkleWater(out, cx - 1.8, 0.09, -13, tt, 4, 0.9);
    ripple(out, cx + 2.2, -4.7, tt, 7, 0.85, 0.4);
  }

  if (id === 4) {
    // THE LINES: a forest of sticky threads at
    // close range (world), mucus beads twinkling
    // where they catch the light; the guide
    // holds the lantern side steady, the duo
    // hold their breath and stare.
    for (const [i, [ox, oz]] of [[0, THREAD_D[0]], [1, THREAD_D[2]], [2, THREAD_D[3]], [3, THREAD_D[4]], [4, THREAD_D[7]]] as [number, [number, number]][]) {
      twinkle(out, cx + ox, 5.3 - (i % 3) * 0.14, oz, tt, i);
    }
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.06 * Math.sin(tt * 0.9), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 41), wave: q(0.25 + 0.08 * Math.sin(tt * 1.6), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "shock", blink: lidAt(tt, 63), wave: q(0.35 + 0.1 * Math.sin(tt * 1.4), 30), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    ripple(out, cx + 2.2, -4.8, tt, 3, 0.8, 0.35);
    sparkleWater(out, cx - 2.4, 0.09, -14, tt, 5, 0.85);
  }

  if (id === 5) {
    // THE TRAP SPRINGS: the big larva hangs over
    // its hero thread cluster; a moth spirals in
    // toward the glow… STICKS fast, jiggles, and
    // is reeled up into the dark; the trio recoil
    // — the friend pointing with a shaking arm.
    out.places.push(glowwormPlace(cam, WORM_E, tt, 1.5, 0.31));
    const su2 = clamp01((u - 0.08) / 0.42);
    let mx = MOTH_E0[0] + (TRAP_E[0] - MOTH_E0[0]) * su2 + Math.sin(su2 * 9) * 0.3;
    let my = MOTH_E0[1] + (TRAP_E[1] - MOTH_E0[1]) * su2 + Math.sin(su2 * 12) * 0.25;
    let mz = MOTH_E0[2] + (TRAP_E[2] - MOTH_E0[2]) * su2, flapHz = 2.6;
    if (u >= 0.5 && u < 0.68) { mx = TRAP_E[0] + Math.sin(tt * 31) * 0.045; my = TRAP_E[1] + Math.sin(tt * 27) * 0.04; mz = TRAP_E[2]; flapHz = 5.2; }
    else if (u >= 0.68 && u < 0.86) { const r2 = (u - 0.68) / 0.18; mx = TRAP_E[0] - 0.2 * r2; my = TRAP_E[1] + 1.45 * r2; mz = TRAP_E[2] - 0.2 * r2; flapHz = 3.4; }
    else if (u >= 0.86) { my = -5; }
    out.places.push(mothPlace(cam, mx, my, mz, tt, 0.55, flapHz));
    trio(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.4 + 0.06 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "shock", blink: lidAt(tt, 41), wave: q(0.2 + 0.06 * Math.sin(tt * 1.8), 30), headTilt: q(0.11 + 0.04 * Math.sin(tt * 1.3), 30) },
      { mode: "stand", expr: "shock", blink: lidAt(tt, 63), wave: q(0.9 + 0.05 * Math.sin(tt * 2.6), 30), headTilt: q(0.05 * Math.sin(tt * 1.1 + 2), 30) },
    );
    ripple(out, cx - 2.2, -9.7, tt, 4, 1.0, 0.6);
    sparkleWater(out, cx + 2.2, 0.09, -13.5, tt, 6, 0.85);
  }

  if (id === 6) {
    // WAJIB DIAM: the guide's finger is at his
    // lips (arm held high and still), the friend
    // clamps both hands over his mouth (arm up,
    // frozen mid-gesture), the hero nods with
    // wide eyes; the boat whispers on under the
    // calm, huge, pulsing glow.
    trio(
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.42 + 0.03 * Math.sin(tt * 0.7), 30), headTilt: q(0.04 * Math.sin(tt * 0.6), 30) },
      { mode: "stand", expr: "shock", blink: lidAt(tt, 41), wave: q(0.3 + 0.05 * Math.sin(tt * 1.1), 30), headTilt: q(0.05 * Math.sin(tt * 0.7 + 1), 30) },
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), wave: q(0.55 + 0.04 * Math.sin(tt * 0.9), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 2), 30) },
    );
    ripple(out, cx - 2.1, -9.6, tt, 2, 0.9, 0.26);
    sparkleWater(out, cx - 2.6, 0.09, -14, tt, 3, 0.95);
    sparkleWater(out, cx + 2.8, 0.09, -20, tt + 0.4, 8, 0.85);
  }

  if (id === 7) {
    // THE DIMMING + PUNCHLINE LOOP: the friend
    // raises a torch — the flare blooms (fx) and
    // the whole ceiling dims as one (world) —
    // the guide lunges to smother it; then the
    // glow swells back and the trio laugh WITHOUT
    // a sound (shoulders shaking, hands at
    // mouths) as the boat slides away — loop.
    const fw = flashWin(f);
    const punch = f >= L[7];
    if (!punch && fw > 0.02) {
      const ph = q(fw, 20);
      out.fx.push({
        key: `flash|${ph}`, cw: 300, ch: 300, draw: drawFlashGlow(ph),
        x: B.friend[0] + 0.55, y: DECK + bob + 1.95, z: B.friend[2] + drift - 0.2, w: 1.5, h: 1.5, soft: true,
      });
    }
    if (!punch) {
      trio(
        { mode: "stand", expr: fw > 0.05 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(fw > 0.05 ? 0.95 : 0.5 + 0.08 * Math.sin(tt * 1.2), 30) },
        { mode: "stand", expr: "shock", blink: lidAt(tt, 41), wave: q(0.3 + 0.06 * Math.sin(tt * 1.5), 30), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) },
        { mode: "stand", expr: fw > 0.05 ? "shock" : "nervous", blink: lidAt(tt, 63), wave: q(fw > 0.05 ? 0.85 : 0.3 + 0.06 * Math.sin(tt * 1.3), 30), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
      );
    } else {
      const shake = Math.abs(Math.sin(tt * 7)) * 0.05;
      out.places.push(person(cam, GUIDE, B.guide[0], DECK + bob + shake * 0.7, B.guide[2] + drift,
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 87), wave: q(0.7 + 0.15 * Math.sin(tt * 2.2), 30) }, 1, 0.04));
      out.places.push(person(cam, HERO, B.hero[0], DECK + bob + shake, B.hero[2] + drift,
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30) }, 1, 0.04));
      out.places.push(person(cam, FRIEND, B.friend[0], DECK + bob + shake * 0.8, B.friend[2] + drift,
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.85 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, 0.04));
      blob(out, B.guide[0], DECK + bob, B.guide[2] + drift);
      blob(out, B.hero[0], DECK + bob, B.hero[2] + drift);
      blob(out, B.friend[0], DECK + bob, B.friend[2] + drift);
    }
    ripple(out, cx - 2.2, -9.7, tt, 5, 1.0, 0.4); ripple(out, cx + 2.3, -4.7, tt, 8, 0.85, 0.33);
    sparkleWater(out, cx - 2.2, 0.09, -13, tt, 6, 1.0);
    sparkleWater(out, cx + 2.6, 0.09, -19, tt + 0.3, 10, 0.9);
  }

  return out;
};
