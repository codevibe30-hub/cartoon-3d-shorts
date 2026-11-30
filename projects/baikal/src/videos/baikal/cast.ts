// The cast of the Baikal frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — standing on
// glass-clear ice with glowing cracks under their
// feet, trekking the endless frozen lake, scooping
// crystal water from an ice hole, waving at a truck
// on the ice road, crouching at a nerpa seal's
// breathing hole, and lying on the glass watching
// transparent golomyanka fish glide beneath. The
// GUIDE is a local Siberian guide — red parka,
// brown winter cap, grey moustache. NO claim boards
// anywhere: the facts ride on the VO, the subtitles
// and the action. Pool machinery as the house
// style: one canvas per distinct drawing, yaw-only
// billboards shaded by cardShade(), soft contact
// blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, ICE_POS, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, HOLE_A, TREK_HERO, TREK_FRIEND, TREK_GUIDE, HOLE_POS, HOLE_GUIDE, SCOOP_HERO, SCOOP_FRIEND, ROAD_POS, ROAD_GUIDE, ROAD_HERO, ROAD_FRIEND, SEAL_HOLE, SEAL_GUIDE, SEAL_HERO, SEAL_FRIEND, FISH_POS, FISH_GUIDE, FISH_HERO, FISH_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "bkHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bkFriend" };
// GUIDE: a Siberian local guide — red parka, brown winter cap, grey moustache.
const GUIDE: Who = { i: 87, o: { jacket: "#a02c22", pants: "#33383f", boots: "#3a2a1c", hat: "cap", cap: "#6b4a30", moustache: "#cfc8ba" }, okey: "bkGuide" };

// ---------------- bespoke drawings ----------------
/** A glowing ice crack: jagged bright branches on
 *  transparency, drawn flat on the ice. glow 0..1
 *  breathes the halo. 480x480. */
export const drawCrack = (seed: number, glow: number) => (p: Pen) => {
  const cx = 240, cy = 240;
  const branches = 5 + (seed % 3);
  for (let b = 0; b < branches; b++) {
    const ang = (b / branches) * Math.PI * 2 + seed * 1.3;
    const pts: [number, number][] = [[cx, cy]];
    let x = cx, y = cy, a = ang;
    const segs = 4 + ((seed + b) % 3);
    for (let sgm = 0; sgm < segs; sgm++) {
      const len = 34 + hh(seed * 17 + b * 7 + sgm, 3) * 30;
      a += (hh(seed * 31 + b * 11 + sgm, 5) - 0.5) * 0.85;
      x += Math.cos(a) * len; y += Math.sin(a) * len;
      pts.push([x, y]);
      if (sgm === 2) { // one small offshoot
        const a2 = a + 0.8, x2 = x + Math.cos(a2) * 44, y2 = y + Math.sin(a2) * 44;
        p.stroke([[x, y], [x2, y2]], 5, `rgba(150,225,255,${(0.35 * glow).toFixed(3)})`);
        p.stroke([[x, y], [x2, y2]], 2, `rgba(240,252,255,${(0.6 * glow).toFixed(3)})`);
      }
    }
    p.stroke(pts, 15, `rgba(110,210,255,${(0.30 * glow).toFixed(3)})`);
    p.stroke(pts, 6, `rgba(180,238,255,${(0.75 * glow).toFixed(3)})`);
    p.stroke(pts, 2.5, `rgba(250,254,255,${(0.95 * glow).toFixed(3)})`);
  }
  p.ell(cx, cy, 16, 16, `rgba(200,242,255,${(0.5 * glow).toFixed(3)})`, 0);
};
/** The nerpa seal's head and shoulders rising from
 *  its breathing hole: speckled grey, big dark eyes,
 *  whiskered muzzle. 360x320 (bottom = waterline). */
export const drawSeal = (p: Pen) => {
  p.ell(180, 330, 150, 120, "#77828e", 7);
  p.ell(180, 322, 118, 92, "#8d99a6", 0);
  for (let i = 0; i < 9; i++) p.ell(96 + hh(i, 21) * 168, 268 + hh(i, 22) * 52, 7, 5, "rgba(70,80,92,0.5)", 0);
  p.ell(180, 168, 104, 96, "#96a3b1", 7);
  p.ell(180, 176, 88, 80, "#a7b3c0", 0);
  p.ell(180, 216, 46, 34, "#d7dde3", 5);
  p.ell(180, 200, 15, 10, "#2c3138", 0);
  p.stroke([[180, 210], [180, 224]], 4, "#5a646e");
  p.stroke([[166, 230], [180, 238], [194, 230]], 4, "#5a646e");
  p.ell(126, 152, 17, 20, "#22262c", 0);
  p.ell(234, 152, 17, 20, "#22262c", 0);
  p.ell(131, 145, 6, 7, "#ffffff", 0);
  p.ell(239, 145, 6, 7, "#ffffff", 0);
  for (let i = 0; i < 4; i++) { p.stroke([[140, 214 + i * 6], [96, 206 + i * 9]], 2.5, "#e8edf2"); p.stroke([[220, 214 + i * 6], [264, 206 + i * 9]], 2.5, "#e8edf2"); }
  p.ell(140, 116, 30, 12, "rgba(255,255,255,0.35)", 0, 0, 360, -16);
};
/** A golomyanka: a translucent little fish — pale
 *  ghost body, visible spine, no scales. 300x160. */
export const drawFish = (seed: number) => (p: Pen) => {
  const a = 0.5 + 0.2 * hh(seed, 7);
  p.poly([[52, 80], [96, 52], [196, 46], [238, 62], [282, 34], [272, 80], [282, 126], [238, 98], [196, 114], [96, 108]], `rgba(205,232,244,${(a * 0.55).toFixed(3)})`, 0);
  p.poly([[238, 62], [282, 34], [272, 80], [282, 126], [238, 98]], `rgba(190,222,238,${(a * 0.4).toFixed(3)})`, 0);
  p.stroke([[70, 80], [130, 78], [196, 80], [238, 80]], 4, `rgba(240,250,255,${a.toFixed(3)})`);
  for (let i = 0; i < 5; i++) p.stroke([[104 + i * 26, 66], [104 + i * 26, 94]], 3, `rgba(240,250,255,${(a * 0.6).toFixed(3)})`);
  p.ell(84, 74, 10, 11, `rgba(40,60,80,${(a * 0.85).toFixed(3)})`, 0);
  p.ell(150, 108, 26, 10, `rgba(205,232,244,${(a * 0.45).toFixed(3)})`, 0, 0, 360, 24);
};
/** An ice-road truck, side view: white cargo box,
 *  red cab, four dark wheels. 660x380. */
export const drawTruck = (p: Pen) => {
  p.poly([[36, 84], [392, 84], [392, 268], [36, 268]], "#eef2f5", 8);
  p.poly([[36, 84], [392, 84], [392, 130], [36, 130]], "#bcd2e2", 0);
  p.stroke([[36, 226], [392, 226]], 7, "#7d99ad");
  p.poly([[408, 148], [486, 148], [540, 208], [548, 268], [408, 268]], "#b3372a", 8);
  p.poly([[424, 162], [478, 162], [516, 204], [424, 204]], "#bfe2f2", 5);
  p.poly([[408, 226], [548, 226], [548, 268], [408, 268]], "#93291e", 0);
  p.stroke([[548, 218], [560, 218]], 10, "#ffd94d");
  p.stroke([[60, 268], [560, 268]], 12, "#4a5058");
  for (const wx of [110, 168, 452, 510]) {
    p.ell(wx, 282, 37, 37, "#26292e", 5);
    p.ell(wx, 282, 16, 16, "#9aa4ae", 0);
  }
  p.stroke([[392, 110], [408, 110]], 8, "#4a5058");
  p.ell(70, 110, 22, 10, "rgba(255,255,255,0.5)", 0, 0, 360, -10);
};
/** A metal water bucket with a glass-clear fill.
 *  240x260. */
export const drawBucket = (p: Pen) => {
  p.stroke([[44, 66], [76, 18], [164, 18], [196, 66]], 8, "#7d868f");
  p.poly([[40, 64], [200, 64], [184, 228], [56, 228]], "#9aa4ae", 7);
  p.poly([[40, 64], [200, 64], [192, 118], [48, 118]], "#aeb8c2", 0);
  p.ell(120, 66, 78, 15, "#cfeef8", 5);
  p.ell(98, 64, 26, 6, "rgba(255,255,255,0.75)", 0);
  p.stroke([[52, 150], [188, 150]], 5, "#7d868f");
  p.ell(84, 178, 12, 30, "rgba(255,255,255,0.28)", 0);
};
/** A small wooden sled. 460x200. */
export const drawSled = (p: Pen) => {
  p.stroke([[26, 168], [434, 168]], 11, "#6b4a30");
  p.stroke([[26, 168], [10, 138]], 11, "#6b4a30");
  p.stroke([[70, 168], [70, 128]], 9, "#6b4a30");
  p.stroke([[390, 168], [390, 128]], 9, "#6b4a30");
  for (let i = 0; i < 4; i++) p.poly([[58 + i * 88, 104], [134 + i * 88, 104], [130 + i * 88, 128], [62 + i * 88, 128]], "#a8845c", 5);
  p.poly([[120, 58], [300, 58], [316, 104], [104, 104]], "#b3372a", 6);
  p.ell(210, 80, 60, 14, "rgba(255,255,255,0.25)", 0);
};
/** A burst of water droplets; cyc in 0..1. 240x240, soft. */
export const drawSplash = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI - Math.PI * 0.06;
    const d = (26 + (i % 4) * 17) * (0.4 + cyc);
    const x = 120 + Math.cos(a + Math.PI) * d * -1, y = 208 - Math.sin(a) * d * 1.5 + cyc * cyc * 60;
    const r = Math.max(2, 9 * (1 - cyc * 0.7));
    p.ell(x, y, r, r * 1.25, `rgba(225,246,255,${(0.85 * (1 - cyc * 0.6)).toFixed(3)})`, 0);
  }
  p.ell(120, 214, 74 + cyc * 30, 13, `rgba(225,246,255,${(0.5 * (1 - cyc)).toFixed(3)})`, 0);
};
/** A soft pool of torchlight on the ice. 300x300, soft. */
export const drawGlowPool = (p: Pen) => {
  p.ell(150, 150, 148, 148, "rgba(255,236,170,0.10)", 0);
  p.ell(150, 150, 104, 104, "rgba(255,240,190,0.14)", 0);
  p.ell(150, 150, 58, 58, "rgba(255,248,215,0.20)", 0);
};
/** Rising vapour (breath / exhaust); cyc in 0..1. 300x420, soft. */
export const drawSteam = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (cyc + i / 3) % 1;
    const yy = 390 - u * 300, rr = 26 + u * 62;
    const a = 0.5 * Math.sin(Math.PI * u);
    p.ell(150 + Math.sin(u * 5 + i * 2.1) * 34, yy, rr, rr * 0.78, `rgba(245,248,250,${a.toFixed(3)})`, 0);
  }
};
const crack = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1) => {
  const glow = q(0.72 + 0.28 * Math.sin(tt * 1.7 + seed * 2.3), 12);
  const w = 1.5 * big;
  out.fx.push({ key: `crack|${seed}|${glow}`, cw: 480, ch: 480, draw: drawCrack(seed, glow), x, y: 0.05, z, w, h: w, flat: true, rot: seed * 0.9, soft: true });
};
const fish = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1) => {
  const w = 0.85 * big;
  out.fx.push({ key: `fish|${seed}`, cw: 300, ch: 160, draw: drawFish(seed), x, y: 0.06, z, w, h: w * 0.53, flat: true, rot: Math.sin(tt * 0.23 + seed * 1.9) * 0.7, soft: true });
};
const splash = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.9 + seed * 0.37) % 1;
  const w = 0.8 * big;
  out.fx.push({ key: `splash|${q(cyc, 14)}`, cw: 240, ch: 240, draw: drawSplash(q(cyc, 14)), x, y: 0.55, z, w, h: w, soft: true });
};
const steam = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.3 + seed * 0.41) % 1;
  const w = 0.95 * big;
  out.fx.push({ key: `steam|${q(cyc, 20)}`, cw: 300, ch: 420, draw: drawSteam(q(cyc, 20)), x, y: y + w * 0.66, z, w, h: w * 1.4, soft: true });
};
/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** the nerpa's surfacing curve: up, dive, up again */
const sealLift = (u: number) => {
  const up1 = smooth(clamp01((u - 0.06) / 0.14)) * (1 - smooth(clamp01((u - 0.44) / 0.12)));
  const up2 = smooth(clamp01((u - 0.60) / 0.14)) * (1 - smooth(clamp01((u - 0.94) / 0.06)));
  return Math.max(up1, up2);
};

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const ph = (tt * 1.9) % 1; // marching phase

  if (id === 1) {
    // HOOK: the glass ice — glowing cracks spread
    // under the duo's feet since frame 0, ghost fish
    // glide in the dark water below the glass; the
    // guide points at the cracks; the duo march in,
    // stop, and gape down at their own feet.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.42 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "nervous", blink: lidAt(tt, 41), wave: u >= 0.45 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }, 1, u >= 0.45 ? 0.22 : 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "grin", blink: lidAt(tt, 63) }, 1, u >= 0.45 ? 0.22 : 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
    crack(out, ICE_POS[0] - 0.4, ICE_POS[2] + 0.6, tt, 1, 3.1);
    crack(out, 1.9, -6.2, tt, 2, 2.1);
    crack(out, -2.4, -4.8, tt, 3, 1.7);
    crack(out, HERO_SPOT[0], -2.4, tt, 4, 1.4);
    fish(out, ICE_POS[0] - 2.2 + Math.sin(tt * 0.21) * 1.4, ICE_POS[2] - 0.6 + Math.cos(tt * 0.16) * 0.8, tt, 1, 1.1);
    fish(out, ICE_POS[0] + 2.6 + Math.sin(tt * 0.17 + 2) * 1.2, ICE_POS[2] + 1.8, tt, 2, 0.9);
    fish(out, ICE_POS[0] + 0.4, ICE_POS[2] + 3.4 + Math.sin(tt * 0.19 + 4) * 0.7, tt, 3, 1.0);
  }

  if (id === 2) {
    // THE SCALE TREK: the guide leads the duo across
    // the endless ice, the hero dragging a small sled
    // behind him; breath steams in the cold air.
    const hx = TREK_HERO[0] - 1.1 + 2.2 * u, fx2 = TREK_FRIEND[0] - 1.1 + 2.2 * u, kx = TREK_GUIDE[0] - 1.1 + 2.2 * u;
    out.places.push(person(cam, GUIDE, kx, stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63) }));
    blob(out, kx, 0, TREK_GUIDE[2]); blob(out, hx, 0, TREK_HERO[2]); blob(out, fx2, 0, TREK_FRIEND[2]);
    out.fx.push({ key: "sled", cw: 460, ch: 200, draw: drawSled, x: hx - 0.4, y: 0.34, z: TREK_HERO[2] + 1.5, w: 1.6, h: 0.7 });
    steam(out, hx + 0.2, 1.55, TREK_HERO[2] + 0.35, tt, 8, 0.32);
    steam(out, fx2 + 0.2, 1.55, TREK_FRIEND[2] + 0.35, tt, 9, 0.32);
  }

  if (id === 3) {
    // THE WATER HOLE: the guide hauls a bucket of
    // crystal water out of the round ice hole; the
    // hero ends up holding a small flopping fish;
    // the friend points at the glass-clear bucket.
    const scoop = smooth(clamp01((u - 0.15) / 0.35));
    out.places.push(person(cam, GUIDE, HOLE_GUIDE[0], stamp(tt, 3) * 0.5, HOLE_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.44 * Math.sin(tt * 3.8), 30) }));
    out.places.push(person(cam, HERO, SCOOP_HERO[0], stamp(tt, 1) * 0.5, SCOOP_HERO[2],
      { mode: "stand", expr: u < 0.35 ? "nervous" : u > 0.8 ? "grin" : "shock", blink: lidAt(tt, 41), wave: u > 0.55 ? q(0.55 + 0.2 * Math.sin(tt * 2.4), 30) : undefined }));
    out.places.push(person(cam, FRIEND, SCOOP_FRIEND[0], stamp(tt, 2) * 0.5, SCOOP_FRIEND[2],
      { mode: "stand", expr: u < 0.35 ? "nervous" : u > 0.8 ? "laugh" : "shock", blink: lidAt(tt, 63), wave: q(0.5 + 0.4 * Math.sin(tt * 3.1 + 1), 30) }));
    blob(out, HOLE_GUIDE[0], 0, HOLE_GUIDE[2]); blob(out, SCOOP_HERO[0], 0, SCOOP_HERO[2]); blob(out, SCOOP_FRIEND[0], 0, SCOOP_FRIEND[2]);
    out.fx.push({ key: "bucket", cw: 240, ch: 260, draw: drawBucket, x: HOLE_POS[0] - 1.1, y: 0.3 + scoop * 0.72 + 0.03 * Math.sin(tt * 2.2), z: HOLE_POS[2] + 1.2, w: 0.62, h: 0.67 });
    if (u > 0.4 && u < 0.66) splash(out, HOLE_POS[0] - 0.4, HOLE_POS[2] + 0.8, tt, 2, 0.9);
    if (u > 0.52) out.fx.push({ key: "fish|9", cw: 300, ch: 160, draw: drawFish(9), x: SCOOP_HERO[0] + 0.48, y: 1.04 + stamp(tt, 1) * 0.5, z: SCOOP_HERO[2] + 0.42, w: 0.6, h: 0.32, rot: 0.3 * Math.sin(tt * 9.0) });
    crack(out, HOLE_POS[0] + 2.4, HOLE_POS[2] + 2.2, tt, 5, 1.5);
  }

  if (id === 4) {
    // THE ICE ROAD: the trio stands at the roadside
    // (z ~ -8, well clear of the road at z=-16) and
    // waves as a truck rolls slowly past BEHIND
    // them; cold exhaust steams from its stack.
    const back = smooth(clamp01((u - 0.12) / 0.25));
    const gz = ROAD_GUIDE[2] - 1.1 * (1 - back), hz = ROAD_HERO[2] - 1.1 * (1 - back), fz = ROAD_FRIEND[2] - 1.1 * (1 - back);
    const tx = -64.5 + 25 * u;
    out.places.push(person(cam, GUIDE, ROAD_GUIDE[0], stamp(tt, 3) * 0.5, gz,
      { mode: "stand", expr: u < 0.3 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.35 * Math.sin(tt * 3.0), 30) }));
    out.places.push(person(cam, HERO, ROAD_HERO[0], stamp(tt, 1) * 0.5, hz,
      { mode: "stand", expr: u < 0.3 ? "nervous" : u > 0.75 ? "laugh" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.38 * Math.sin(tt * 3.6 + 1), 30) }));
    out.places.push(person(cam, FRIEND, ROAD_FRIEND[0], stamp(tt, 2) * 0.5, fz,
      { mode: "stand", expr: u < 0.3 ? "nervous" : u > 0.75 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.38 * Math.sin(tt * 3.6 + 2), 30) }));
    blob(out, ROAD_GUIDE[0], 0, gz); blob(out, ROAD_HERO[0], 0, hz); blob(out, ROAD_FRIEND[0], 0, fz);
    out.fx.push({ key: "truck", cw: 660, ch: 380, draw: drawTruck, x: tx, y: 1.06 + 0.02 * Math.sin(tt * 7.0), z: ROAD_POS[2], w: 3.7, h: 2.13 });
    steam(out, tx - 2.1, 1.9, ROAD_POS[2] + 0.3, tt, 5, 0.55);
  }

  if (id === 5) {
    // THE NERPA: the duo crouch at the breathing
    // hole as the seal pops up, splashes, dives and
    // pops up again; the guide watches behind them.
    const lift = sealLift(u);
    out.places.push(person(cam, GUIDE, SEAL_GUIDE[0], stamp(tt, 3) * 0.5, SEAL_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.3 * Math.sin(tt * 2.4), 30) }));
    out.places.push(person(cam, HERO, SEAL_HERO[0], stamp(tt, 1) * 0.5, SEAL_HERO[2],
      { mode: "stand", expr: lift > 0.4 ? "laugh" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.3 * Math.sin(tt * 3.2 + 1), 30) }, 1, 0.34));
    out.places.push(person(cam, FRIEND, SEAL_FRIEND[0], stamp(tt, 2) * 0.5, SEAL_FRIEND[2],
      { mode: "stand", expr: lift > 0.4 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.3 * Math.sin(tt * 3.2 + 2), 30) }, 1, 0.34));
    blob(out, SEAL_GUIDE[0], 0, SEAL_GUIDE[2]); blob(out, SEAL_HERO[0], 0, SEAL_HERO[2]); blob(out, SEAL_FRIEND[0], 0, SEAL_FRIEND[2]);
    if (lift > 0.03) out.fx.push({ key: "seal", cw: 360, ch: 320, draw: drawSeal, x: SEAL_HOLE[0], y: -0.62 + lift * 1.02, z: SEAL_HOLE[2] + 0.15, w: 1.15, h: 1.02 });
    if ((u > 0.14 && u < 0.32) || (u > 0.68 && u < 0.86)) splash(out, SEAL_HOLE[0], SEAL_HOLE[2] + 0.5, tt, 3, 1.1);
    crack(out, SEAL_HOLE[0] - 2.6, SEAL_HOLE[2] + 2.4, tt, 6, 1.6);
  }

  if (id === 6) {
    // RE-HOOK: THE GLASS FISH — the duo SIT on the
    // clearest ice staring down; translucent
    // golomyanka glide beneath the glass inside the
    // guide's pool of torchlight; the guide kneels
    // behind them, torch in hand.
    out.places.push(person(cam, GUIDE, FISH_GUIDE[0], stamp(tt, 3) * 0.4, FISH_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.25 * Math.sin(tt * 2.0), 30) }, 1, 0.3));
    out.places.push(person(cam, HERO, FISH_HERO[0], 0, FISH_HERO[2],
      { mode: "sit", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), headTilt: 0.06 * Math.sin(tt * 1.7) }, 1, 0.18));
    out.places.push(person(cam, FRIEND, FISH_FRIEND[0], 0, FISH_FRIEND[2],
      { mode: "sit", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.8 + 2), 30) }, 1, 0.18));
    blob(out, FISH_GUIDE[0], 0, FISH_GUIDE[2]); blob(out, FISH_HERO[0], 0, FISH_HERO[2]); blob(out, FISH_FRIEND[0], 0, FISH_FRIEND[2]);
    out.fx.push({ key: "glowpool", cw: 300, ch: 300, draw: drawGlowPool, x: FISH_POS[0], y: 0.045, z: FISH_POS[2] + 0.4, w: 4.6 + 0.3 * Math.sin(tt * 2.0), h: 4.6 + 0.3 * Math.sin(tt * 2.0), flat: true, soft: true });
    fish(out, FISH_POS[0] - 1.6 + Math.sin(tt * 0.26) * 1.1, FISH_POS[2] + 0.2 + Math.cos(tt * 0.2) * 0.7, tt, 4, 1.25);
    fish(out, FISH_POS[0] + 1.4 + Math.sin(tt * 0.22 + 2) * 1.3, FISH_POS[2] + 1.4, tt, 5, 1.05);
    fish(out, FISH_POS[0] + 0.2 + Math.sin(tt * 0.3 + 4) * 0.9, FISH_POS[2] - 1.2 + Math.cos(tt * 0.24 + 1) * 0.6, tt, 6, 1.15);
    fish(out, FISH_POS[0] - 0.6, FISH_POS[2] + 2.6 + Math.sin(tt * 0.18 + 3) * 0.8, tt, 7, 0.9);
    crack(out, FISH_POS[0] + 3.1, FISH_POS[2] + 2.8, tt, 7, 1.8);
    crack(out, FISH_POS[0] - 3.4, FISH_POS[2] - 0.6, tt, 8, 1.5);
  }

  if (id === 7) {
    // THE ICE HIGHWAY + PUNCHLINE: the duo lean over
    // the side hole as the nerpa pops up to say
    // hello, then skate backwards to their spots,
    // waving, while a truck crosses the far ice road
    // and the camera pulls out to the shot-1 framing.
    const bow = u < 0.38;
    const back = smooth(clamp01((u - 0.38) / 0.5));
    const hx = -0.6 + (HERO_SPOT[0] + 0.6) * back, hz = -9.9 + (HERO_SPOT[2] + 9.9) * back;
    // Same fix as Mumi Papua round 4 / Socotra shot
    // 7: the friend ends at x=+0.3, NOT
    // FRIEND_SPOT[0]=-0.5 — mid pull-back the friend
    // must stay inside the portrait half-FOV
    // (~14.3 deg); at +0.3 the max off-axis is
    // ~9.5 deg, so the duo stay whole.
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.5 + (FRIEND_END_X7 - 1.5) * back, fz = -10.3 + (FRIEND_SPOT[2] + 10.3) * back;
    const lift = sealLift(clamp01(u / 0.62));
    out.places.push(person(cam, GUIDE, -2.2, stamp(tt, 3) * 0.5, -14.2,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, bow ? 0 : stamp(tt, 1) * 0.6, hz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2) % 1, expr: bow ? "grin" : u > 0.75 ? "laugh" : "smile", blink: lidAt(tt, 41), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, bow ? 0.45 : 0));
    out.places.push(person(cam, FRIEND, fx2, bow ? 0 : stamp(tt, 2) * 0.6, fz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: bow ? "grin" : u > 0.75 ? "laugh" : "smile", blink: lidAt(tt, 63), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, bow ? 0.45 : 0));
    blob(out, -2.2, 0, -14.2);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
    if (lift > 0.03) out.fx.push({ key: "seal", cw: 360, ch: 320, draw: drawSeal, x: HOLE_A[0], y: -0.62 + lift * 1.02, z: HOLE_A[2] + 0.15, w: 1.05, h: 0.93 });
    if (u > 0.08 && u < 0.26) splash(out, HOLE_A[0], HOLE_A[2] + 0.5, tt, 4, 1.0);
    // a truck crosses the far ice road the whole shot
    out.fx.push({ key: "truck", cw: 660, ch: 380, draw: drawTruck, x: -20 + 40 * u, y: 0.78, z: -34, w: 2.5, h: 1.44 });
    crack(out, ICE_POS[0] - 0.4, ICE_POS[2] + 0.6, tt, 1, 3.1);
    crack(out, 1.9, -6.2, tt, 2, 2.1);
    fish(out, ICE_POS[0] - 2.2 + Math.sin(tt * 0.21) * 1.4, ICE_POS[2] - 0.6 + Math.cos(tt * 0.16) * 0.8, tt, 1, 1.1);
    fish(out, ICE_POS[0] + 2.6 + Math.sin(tt * 0.17 + 2) * 1.2, ICE_POS[2] + 1.8, tt, 2, 0.9);
  }

  return out;
};
