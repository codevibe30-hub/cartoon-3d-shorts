// The cast of the Socotra frame as lit flat sprites
// in the 3D world — the SAMPLE style (mromidev/claude-
// animated-shorts): 2D bean-head characters drawn with
// the bridge toon.ts (bodyFront), walking and acting
// for real inside the 3D toon world. The series duo:
// hero (teal jacket, white cap) and friend (mustard
// jacket, black hair), both IN CONSTANT MOTION in
// every shot (format revision 29 Nov 2026) — marching
// up to a giant dragon's blood tree that bleeds red
// resin, trekking the limestone plateau with their
// Socotran guide, watching the guide score the bark
// until red sap drips, marvelling at the hardened
// ruby resin and the red-stained cloth, walking the
// alien garden of desert roses, standing at the cliff
// edge over the turquoise sea, and waving farewell.
// The GUIDE is a Socotran elder — white robe, grey
// hair, warm brown skin. NO gore, NO claim boards
// anywhere: the facts ride on the VO, the subtitles
// and the action. Pool machinery as the house style:
// one canvas per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, TREE_POS, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, TREK_GUIDE, SAP_POS, SAP_GUIDE, WATCH_HERO, WATCH_FRIEND, GARDEN_GUIDE, GARDEN_HERO, GARDEN_FRIEND, ROSE_POS, CLIFF_GUIDE, CLIFF_HERO, CLIFF_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "scHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "scFriend" };
// GUIDE: a Socotran elder — white robe, grey hair, warm brown skin.
const GUIDE: Who = { i: 87, o: { jacket: "#f2ede2", pants: "#8a7a5c", boots: "#5a4630", hat: "hair", hair: "#d9d9d2", skin: "#a9713f" }, okey: "scGuide" };

// ---------------- bespoke drawings ----------------
/** A hardened lump of dragon's blood resin: a glossy
 *  ruby-red nugget, faceted, catching the light. 300x300. */
export const drawResin = (p: Pen) => {
  p.poly([[150, 30], [230, 90], [245, 180], [200, 262], [100, 262], [55, 180], [70, 90]], "#8f0f0f", 8);
  p.poly([[150, 30], [230, 90], [200, 150], [150, 120]], "#c81e1e", 0);
  p.poly([[150, 120], [200, 150], [200, 262], [150, 240]], "#a31212", 0);
  p.poly([[150, 30], [70, 90], [100, 150], [150, 120]], "#e03838", 0);
  p.ell(130, 80, 22, 12, "rgba(255,255,255,0.55)", 0, 0, 360, -20);
  p.stroke([[100, 262], [200, 262]], 6, "#5c0a0a");
};
/** A wooden bowl of fresh red resin: dark wood bowl,
 *  glossy red pool inside, one drip running over the
 *  rim. 420x300. */
export const drawBowl = (p: Pen) => {
  p.poly([[60, 130], [360, 130], [330, 260], [90, 260]], "#7d5a38", 9);
  p.poly([[60, 130], [360, 130], [348, 165], [72, 165]], "#a8845c", 0);
  p.ell(210, 148, 132, 26, "#c81e1e", 6);
  p.ell(210, 146, 110, 18, "#e03838", 0);
  p.ell(180, 142, 26, 8, "rgba(255,255,255,0.5)", 0, 0, 360, -12);
  p.stroke([[300, 165], [312, 230]], 10, "#c81e1e");
  p.ell(314, 238, 12, 16, "#a31212", 0);
};
/** A white cloth with a fresh red resin stain: the
 *  dye demo — a spreading red blotch on white cotton.
 *  420x300. */
export const drawCloth = (p: Pen) => {
  p.poly([[40, 40], [380, 40], [360, 260], [60, 260]], "#f7f5ef", 8);
  p.poly([[40, 40], [380, 40], [372, 70], [48, 70]], "#ffffff", 0);
  for (let i = 0; i < 5; i++) p.stroke([[60 + i * 66, 250], [56 + i * 66, 268]], 5, "#d9d9d2");
  p.ell(210, 150, 92, 70, "#c81e1e", 0);
  p.ell(210, 150, 66, 48, "#e03838", 0);
  p.ell(190, 132, 24, 14, "rgba(255,255,255,0.4)", 0, 0, 360, -15);
  p.ell(268, 190, 20, 12, "#a31212", 0);
};
/** One falling drop of red resin; t in 0..1 falls,
 *  stretches, fades. 120x300. */
export const drawDrip = (t: number) => (p: Pen) => {
  const yy = 40 + t * 210, stretch = 1 + t * 0.9;
  const a = Math.max(0, 0.95 * (1 - t * 0.55));
  p.ell(60, yy, 16, 22 * stretch, `rgba(200,30,30,${a.toFixed(3)})`, 0);
  p.ell(56, yy - 8 * stretch, 7, 10 * stretch, `rgba(255,90,90,${(a * 0.8).toFixed(3)})`, 0);
};
const drip = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.5 + seed * 0.37) % 1;
  const w = 0.16 * big;
  out.fx.push({ key: `drip|${q(cyc, 20)}`, cw: 120, ch: 300, draw: drawDrip(q(cyc, 20)), x, y: y + cyc * 0.7, z, w, h: w * 2.5, soft: true });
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
  const ph = (tt * 1.9) % 1; // marching phase

  if (id === 1) {
    // HOOK: the giant tree bleeds — red sap already
    // dripping from the cut since frame 0; the guide
    // scores the bark beside it; the duo march in,
    // stop, and gape up at the dripping trunk.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.42 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "nervous", blink: lidAt(tt, 41), wave: u >= 0.45 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "grin", blink: lidAt(tt, 63) }));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
    // ROUND-2: v1's drips sat at z=TREE_POS+0.6, INSIDE
    // the trunk (front face at -14.95) — invisible. Now
    // 0.25 m in front of the face, bigger, higher.
    drip(out, TREE_POS[0] - 0.5, 2.9, TREE_POS[2] + 1.25, tt, 1, 1.5);
    drip(out, TREE_POS[0] + 0.35, 2.6, TREE_POS[2] + 1.25, tt, 2, 1.5);
    drip(out, TREE_POS[0] + 0.9, 3.1, TREE_POS[2] + 1.25, tt, 3, 1.2);
    out.fx.push({ key: "bowl", cw: 420, ch: 300, draw: drawBowl, x: 0.9, y: 0.28, z: -14.0, w: 0.85, h: 0.61 });
  }

  if (id === 2) {
    // THE PLATEAU TREK: the guide leads the duo along
    // the rocky path through the dragon's blood forest
    // toward the big tree.
    const hx = TREK_HERO[0] - 1.1 + 2.2 * u, fx2 = TREK_FRIEND[0] - 1.1 + 2.2 * u, kx = TREK_GUIDE[0] - 1.1 + 2.2 * u;
    out.places.push(person(cam, GUIDE, kx, stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63) }));
    blob(out, kx, 0, TREK_GUIDE[2]); blob(out, hx, 0, TREK_HERO[2]); blob(out, fx2, 0, TREK_FRIEND[2]);
  }

  if (id === 3) {
    // THE BLEEDING: close on the trunk — the guide
    // scores the bark, red resin oozes and drips; the
    // duo watch from close by, the friend catches a
    // drop on his finger and stares at it.
    const flowing = u > 0.3;
    out.places.push(person(cam, GUIDE, SAP_GUIDE[0], stamp(tt, 3) * 0.5, SAP_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.44 * Math.sin(tt * 3.8), 30) }));
    out.places.push(person(cam, HERO, WATCH_HERO[0], stamp(tt, 1) * 0.5, WATCH_HERO[2],
      { mode: "stand", expr: !flowing ? "nervous" : u > 0.8 ? "grin" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, WATCH_FRIEND[0], stamp(tt, 2) * 0.5, WATCH_FRIEND[2],
      { mode: "stand", expr: !flowing ? "nervous" : u > 0.8 ? "laugh" : "shock", blink: lidAt(tt, 63), wave: u > 0.55 ? q(0.5 + 0.2 * Math.sin(tt * 2.6), 30) : undefined }));
    blob(out, SAP_GUIDE[0], 0, SAP_GUIDE[2]); blob(out, WATCH_HERO[0], 0, WATCH_HERO[2]); blob(out, WATCH_FRIEND[0], 0, WATCH_FRIEND[2]);
    if (flowing) {
      // ROUND-2: drips in front of the trunk face
      // (SAP front at -12.25), bigger than v1.
      drip(out, SAP_POS[0] - 0.5, 2.6, SAP_POS[2] + 1.0, tt, 3, 1.4);
      drip(out, SAP_POS[0] + 0.3, 2.2, SAP_POS[2] + 1.0, tt, 4, 1.4);
      drip(out, SAP_POS[0] + 0.8, 2.9, SAP_POS[2] + 1.0, tt, 5, 1.15);
    }
    out.fx.push({ key: "bowl", cw: 420, ch: 300, draw: drawBowl, x: SAP_POS[0] + 0.7, y: 0.28, z: SAP_POS[2] + 1.4, w: 0.85, h: 0.61 });
  }

  if (id === 4) {
    // THE RESIN: the guide holds up the hardened
    // ruby lump, stains a white cloth red; the duo
    // lean in and marvel at the bowl of resin.
    out.places.push(person(cam, GUIDE, SAP_GUIDE[0], stamp(tt, 3) * 0.5, SAP_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.25 * Math.sin(tt * 2.4), 30) }));
    out.places.push(person(cam, HERO, WATCH_HERO[0], stamp(tt, 1) * 0.5, WATCH_HERO[2],
      { mode: "stand", expr: u > 0.7 ? "laugh" : "grin", blink: lidAt(tt, 41), headTilt: 0.05 * Math.sin(tt * 1.6) }));
    out.places.push(person(cam, FRIEND, WATCH_FRIEND[0], stamp(tt, 2) * 0.5, WATCH_FRIEND[2],
      { mode: "stand", expr: u > 0.7 ? "laugh" : "smile", blink: lidAt(tt, 63) }));
    blob(out, SAP_GUIDE[0], 0, SAP_GUIDE[2]); blob(out, WATCH_HERO[0], 0, WATCH_HERO[2]); blob(out, WATCH_FRIEND[0], 0, WATCH_FRIEND[2]);
    out.fx.push({ key: "resin", cw: 300, ch: 300, draw: drawResin, x: SAP_GUIDE[0] + 0.44, y: 1.24 + 0.03 * Math.sin(tt * 1.8), z: SAP_GUIDE[2] + 0.42, w: 0.5, h: 0.5, rot: -0.1 });
    out.fx.push({ key: "cloth", cw: 420, ch: 300, draw: drawCloth, x: WATCH_HERO[0] - 0.2, y: 1.0, z: WATCH_HERO[2] + 0.4, w: 0.85, h: 0.61, rot: 0.08 });
    out.fx.push({ key: "bowl", cw: 420, ch: 300, draw: drawBowl, x: SAP_POS[0] + 0.7, y: 0.28, z: SAP_POS[2] + 1.4, w: 0.85, h: 0.61 });
  }

  if (id === 5) {
    // THE ALIEN GARDEN: the trio walk past desert
    // roses, cucumber trees and mini umbrella trees;
    // the guide counts the endemics on his fingers.
    const hx = GARDEN_HERO[0] - 1.1 + 2.2 * u, fx2 = GARDEN_FRIEND[0] - 1.1 + 2.2 * u, kx = GARDEN_GUIDE[0] - 1.1 + 2.2 * u;
    out.places.push(person(cam, GUIDE, kx, stamp(tt, 3), GARDEN_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: u > 0.5 ? q(0.6 + 0.2 * Math.sin(tt * 2.8), 30) : undefined }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1), GARDEN_HERO[2], { mode: "march", phase: ph, expr: u < 0.4 ? "neutral" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2), GARDEN_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: u < 0.4 ? "smile" : "grin", blink: lidAt(tt, 63) }));
    blob(out, kx, 0, GARDEN_GUIDE[2]); blob(out, hx, 0, GARDEN_HERO[2]); blob(out, fx2, 0, GARDEN_FRIEND[2]);
  }

  if (id === 6) {
    // THE ISOLATION: cliff edge over the turquoise
    // sea — the trio stand at the edge, wind in their
    // clothes, gulls riding the wind; the guide points
    // at the empty horizon, no other land in sight.
    out.places.push(person(cam, GUIDE, CLIFF_GUIDE[0], stamp(tt, 3) * 0.5, CLIFF_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.3 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, CLIFF_HERO[0], stamp(tt, 1) * 0.5, CLIFF_HERO[2],
      { mode: "stand", expr: u > 0.6 ? "relief" : "neutral", blink: lidAt(tt, 41), headTilt: 0.04 * Math.sin(tt * 1.4) }));
    out.places.push(person(cam, FRIEND, CLIFF_FRIEND[0], stamp(tt, 2) * 0.5, CLIFF_FRIEND[2],
      { mode: "stand", expr: u > 0.6 ? "grin" : "neutral", blink: lidAt(tt, 63) }));
    blob(out, CLIFF_GUIDE[0], 0, CLIFF_GUIDE[2]); blob(out, CLIFF_HERO[0], 0, CLIFF_HERO[2]); blob(out, CLIFF_FRIEND[0], 0, CLIFF_FRIEND[2]);
  }

  if (id === 7) {
    // FAREWELL + PUNCHLINE: the guide waves by the
    // giant tree, a desert rose blooms at its base;
    // the duo bow to the tree, then back away waving
    // as the camera pulls out to the shot-1 framing.
    const bow = u < 0.38;
    const back = smooth(clamp01((u - 0.38) / 0.5));
    const hx = 0.7 + (HERO_SPOT[0] - 0.7) * back, hz = -10.7 + (HERO_SPOT[2] + 10.7) * back;
    // Same fix as Mumi Papua round 4: friend in shot 7
    // ends at x=+0.3, NOT FRIEND_SPOT[0]=-0.8 — at -0.8
    // the friend drifts ~17 deg off-axis mid pull-back,
    // outside the portrait half-FOV ~14.3 deg, and
    // vanishes at f~1000. At +0.3 the max off-axis is
    // ~9.5 deg, so the duo stay whole. Shot 1 is not
    // touched: FRIEND_SPOT global stays -0.8.
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.8 + (FRIEND_END_X7 - 1.8) * back, fz = -11.2 + (FRIEND_SPOT[2] + 11.2) * back;
    out.places.push(person(cam, GUIDE, -2.2, stamp(tt, 3) * 0.5, -14.2,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, bow ? 0 : stamp(tt, 1) * 0.6, hz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2) % 1, expr: bow ? "smile_closed" : u > 0.75 ? "laugh" : "smile", blink: lidAt(tt, 41), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, bow ? 0.45 : 0));
    out.places.push(person(cam, FRIEND, fx2, bow ? 0 : stamp(tt, 2) * 0.6, fz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: bow ? "smile_closed" : u > 0.75 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, bow ? 0.45 : 0));
    blob(out, -2.2, 0, -14.2);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
    // ROUND-2: drips in front of the trunk face, as shot 1.
    drip(out, TREE_POS[0] - 0.5, 2.9, TREE_POS[2] + 1.25, tt, 6, 1.5);
    drip(out, TREE_POS[0] + 0.45, 2.6, TREE_POS[2] + 1.25, tt, 7, 1.5);
  }

  return out;
};
