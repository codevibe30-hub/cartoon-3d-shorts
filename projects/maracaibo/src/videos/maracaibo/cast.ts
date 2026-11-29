// The cast of the Maracaibo frame as lit flat sprites in
// the 3D world: the series hero narrator (teal shirt,
// cream cap) and his friend (mustard shirt, black hair),
// both IN CONSTANT MOTION in every shot (format revision
// 29 Nov 2026: no character may stand idle in frame) —
// marching onto the dock, rocking in a small boat under
// the barrage, and riding an old sailing ship that steers
// by the lightning. Props — lake spray, static sparks in
// the friend's hair, the hero's little flashlight. NO
// claim boards anywhere (29 Nov 2026): the facts ride on
// the VO, the subtitles and the action. Same pool
// machinery as the house style: one canvas per distinct
// drawing, yaw-only billboards shaded by cardShade(),
// soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, fxNote, fxBurst, fxPuff, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, HERO_SPOT, FRIEND_SPOT, BOAT_POS, SHIP_POS, BOAT_DECK, SHIP_DECK } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#2e7f86", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f2ede2" }, okey: "marHero" };
// FRIEND: mustard shirt, black hair — the local guide who
// has seen this desert do impossible things before.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "marFriend" };
// THE DIVER: a silver heat-suit figure (shot 7) — the one
// person who ever went down into the pit and came back.

// ---------------- episode props (drawn, never pasted) ----------------
/** A burst of lake spray: droplets arcing off the rocking
 *  boat (shots 2-3). 256x256, soft fx. */
export const drawSplash = (p: Pen) => {
  const g = p.g;
  const rs = rng(47);
  for (let i = 0; i < 42; i++) {
    const a = -Math.PI * (0.15 + rs() * 0.7), d = 30 + rs() * 95;
    const x = 128 + Math.cos(a) * d, y = 218 + Math.sin(a) * d * 0.9;
    g.fillStyle = `rgba(190,220,255,${0.5 + rs() * 0.5})`;
    g.beginPath(); g.arc(x, y, 2 + rs() * 4.5, 0, 7); g.fill();
  }
  g.fillStyle = "rgba(220,240,255,0.85)";
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(70 + rs() * 116, 205 + rs() * 26, 3 + rs() * 3, 0, 7); g.fill(); }
};
/** Static crackle sparks for the friend's hair in the
 *  barrage (shot 3): tiny jagged bolts on a 200x200 card. */
export const drawSpark = (p: Pen) => {
  const g = p.g;
  const rs = rng(83);
  g.strokeStyle = "#ffe98a"; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 7; i++) {
    const x0 = 30 + rs() * 140, y0 = 30 + rs() * 90;
    g.lineWidth = 3 + rs() * 2.5;
    g.beginPath(); g.moveTo(x0, y0);
    g.lineTo(x0 + (rs() - 0.5) * 22, y0 + 16 + rs() * 14);
    g.lineTo(x0 + (rs() - 0.5) * 30, y0 + 34 + rs() * 18);
    g.stroke();
  }
};
/** The hero's little flashlight (shot 6): a dark tube with
 *  a bright lens, drawn on a 200x200 card. */
export const drawTorch = (p: Pen) => {
  const g = p.g;
  g.save(); g.translate(100, 100); g.rotate(-0.5);
  g.fillStyle = "#2c3247"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.roundRect(-58, -17, 104, 34, 12); g.fill(); g.stroke();
  g.fillStyle = "#ffd98a"; g.beginPath(); g.roundRect(38, -21, 24, 42, 8); g.fill(); g.stroke();
  g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(50, 0, 8, 0, 7); g.fill();
  g.restore();
};

const heroAt = (out: Stage, cam: CamInfo, tt: number, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2, wave: 0, blink: lidAt(tt, 0), ...fo };
  out.places.push(person(cam, HERO, x, y, z, d, scale));
  if (y <= 0.01) blob(out, x, 0.05, z, scale * 0.92, 1);
};
const friendAt = (out: Stage, cam: CamInfo, tt: number, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2 + 0.4, wave: 0, blink: lidAt(tt, 1), ...fo };
  out.places.push(person(cam, FRIEND, x, y, z, d, scale));
  if (y <= 0.01) blob(out, x, 0.05, z, scale * 0.92, 1);
};
const splashAt = (out: Stage, tt: number, x: number, y: number, z: number, w = 1.1) => {
  out.fx.push({ key: `marSplash|${q(tt * 6, 1)}`, cw: 256, ch: 256, draw: drawSplash, x, y, z, w, h: w, soft: true });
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

  const note = (x: number, y: number, z: number, kind: number, w = 0.5) => {
    out.fx.push({ key: `note|${kind}`, cw: 200, ch: 200, draw: (p) => fxNote(p, kind, "#1c2a1e"), x, y, z, w, h: w, soft: true });
  };
  const burst = (x: number, y: number, z: number, w = 2.0) => {
    out.fx.push({ key: `burst|${q(tt * 8, 1)}`, cw: 400, ch: 400, draw: (p) => fxBurst(p, 0.55, "#ffd23e", 10, 34, 180), x, y, z, w, h: w, soft: true });
  };

  if (shot === 1) {
    // HOOK: the storm is ALREADY striking (world bolts), and
    // hero + friend MARCH onto the dock toward the lake,
    // pointing up at the tower in shock.
    const walk = smooth(Math.min(1, u * 1.15));
    heroAt(out, cam, tt, hx + 0.35 - walk * 0.35, hy, hz + 0.7 - walk * 0.7, { expr: "shock", mode: "march", phase: tt * 2.2, wave: 0.85 });
    friendAt(out, cam, tt, fx2 - 0.3 + walk * 0.3, fy, fz + 0.6 - walk * 0.6, { expr: "shock", mode: "march", phase: tt * 2.2 + 0.5, wave: 0.6 });
  }
  if (shot === 2) {
    // THE SAME SPOT: out in a small bobbing boat by the
    // palafito village — hero rows/points at the one strike
    // point, friend steadies himself and points too. Spray
    // slaps the hull. (Boat base: BOAT_POS[2], deck 0.62;
    // bob matches world.ts.)
    const bp = BOAT_POS[2];
    const bob = Math.sin(tt * 1.25) * 0.07;
    heroAt(out, cam, tt, bp[0] - 0.45, BOAT_DECK + bob, bp[2] + 0.6, { expr: "grin", mode: "stroll", phase: tt * 1.6, wave: 0.7 + 0.2 * Math.sin(tt * 2.4) });
    friendAt(out, cam, tt, bp[0] + 0.65, BOAT_DECK + bob, bp[2] - 0.6, { expr: "smile", mode: "stroll", phase: tt * 1.6 + 0.4, wave: 0.5, headTilt: 0.08 * Math.sin(tt * 1.3) });
    splashAt(out, tt, bp[0] - 1.15, 0.55, bp[2] + 0.4, 0.9);
    if (u > 0.45) splashAt(out, tt + 0.33, bp[0] + 1.1, 0.5, bp[2] - 0.8, 0.75);
  }
  if (shot === 3) {
    // 280 AN HOUR: the barrage. Both clamp hands up by their
    // ears, the boat rocks hard, spray flies — and static
    // crackles around the friend's hair.
    const bp = BOAT_POS[3];
    const bob = Math.sin(tt * 1.7) * 0.171;
    heroAt(out, cam, tt, bp[0] - 0.45, BOAT_DECK + bob, bp[2] + 0.7, { expr: "shock", mode: "stroll", phase: tt * 2.8, wave: 1.0, headTilt: 0.12 * Math.sin(tt * 2.2) });
    friendAt(out, cam, tt, bp[0] + 0.6, BOAT_DECK + bob, bp[2] - 0.5, { expr: "nervous", mode: "stroll", phase: tt * 2.8 + 0.4, wave: 0.95, headTilt: -0.1 * Math.sin(tt * 2.0) });
    out.fx.push({ key: `marSpark|${q(tt * 7, 1)}`, cw: 200, ch: 200, draw: drawSpark, x: bp[0] + 0.6, y: BOAT_DECK + bob + 3.35, z: bp[2] - 0.5, w: 0.85, h: 0.85, soft: true });
    splashAt(out, tt, bp[0] - 1.2, 0.6, bp[2] + 0.5, 1.15);
    splashAt(out, tt + 0.21, bp[0] + 1.15, 0.55, bp[2] - 0.6, 1.0);
    splashAt(out, tt + 0.47, bp[0], 0.5, bp[2] + 1.6, 0.85);
  }
  if (shot === 4) {
    // RE-HOOK — 1.2 MILLION + THE RECORD: a curtain of bolts
    // behind the dock. The hero counts on his fingers,
    // faster and faster, runs out, despairs; the friend
    // cracks up and offers his toes.
    heroAt(out, cam, tt, hx + 0.2, hy, hz, { expr: u < 0.6 ? "grin" : "dazed", mode: "stroll", phase: tt * (1.6 + u * 1.6), wave: 0.45 + 0.4 * Math.sin(tt * (2.2 + u * 2)), headTilt: 0.07 * Math.sin(tt * 1.7) });
    friendAt(out, cam, tt, fx2 - 0.15, fy, fz, { expr: u < 0.35 ? "smile" : "laugh", mode: u < 0.35 ? "stroll" : "march", phase: tt * (u < 0.35 ? 1.4 : 2.0) + 0.4, wave: 0.55 + 0.35 * Math.sin(tt * 3.0 + 1) });
    if (u > 0.62) burst(hx + 0.4, hy + 3.6, hz - 0.5, 0.8);
  }
  if (shot === 5) {
    // 400 KM: night sea, an old sailing ship steering by the
    // glow. Hero at the bow pointing ahead, spyglass arm up;
    // friend at the stern waving the ship on. (Ship base:
    // SHIP_POS[5], deck 1.31; bob matches world.ts.)
    const sp = SHIP_POS[5];
    const bob = Math.sin(tt * 1.2) * 0.08;
    heroAt(out, cam, tt, sp[0] - 0.5, SHIP_DECK + bob, sp[2] + 0.9, { expr: "shock", mode: "stroll", phase: tt * 1.3, wave: 0.9 });
    friendAt(out, cam, tt, sp[0] + 0.85, SHIP_DECK + bob, sp[2] - 0.9, { expr: "smile", mode: "stroll", phase: tt * 1.3 + 0.4, wave: 0.5 + 0.3 * Math.sin(tt * 2.2) });
  }
  if (shot === 6) {
    // THE LIGHTHOUSE OF MARACAIBO: the ship closes on the
    // shore. The real lighthouse stands DARK — the hero
    // shines his little flashlight at it, shrugs, then
    // points at the storm doing the job behind them. The
    // friend laughs and keeps steering.
    const sp = SHIP_POS[6];
    const bob = Math.sin(tt * 1.05) * 0.08;
    heroAt(out, cam, tt, sp[0] - 0.55, SHIP_DECK + bob, sp[2] + 0.9, { expr: "grin", mode: "stroll", phase: tt * 1.4, wave: 0.65 + 0.25 * Math.sin(tt * 2.6) });
    friendAt(out, cam, tt, sp[0] + 0.85, SHIP_DECK + bob, sp[2] - 0.9, { expr: "laugh", mode: "stroll", phase: tt * 1.4 + 0.4, wave: 0.8 });
    if (u > 0.18 && u < 0.8) {
      out.fx.push({ key: "marTorch", cw: 200, ch: 200, draw: drawTorch, x: sp[0] + 0.35, y: SHIP_DECK + bob + 1.75, z: sp[2] + 0.75, w: 0.55, h: 0.55, rot: 0.2 * Math.sin(tt * 2.6) });
    }
    if (u > 0.25 && u < 0.45) burst(4.9, 9.4, -13, 0.7);
  }
  if (shot === 7) {
    // TWIST + PUNCHLINE LOOP (lines 7+8): one GIANT bolt
    // lands close (world) — both heroes duck and clamp their
    // ears, braced for the thunder... which never comes.
    // They peek, pat their ears, look at each other, burst
    // out laughing and wave at the camera as the silent
    // storm keeps flashing far across the lake.
    const phase = u < 0.3 ? 0 : u < 0.58 ? 1 : 2;
    if (phase === 0) {
      heroAt(out, cam, tt, hx, hy, hz, { expr: "shock", mode: "stroll", phase: tt * 3.0, wave: 1.0, headTilt: 0.18 });
      friendAt(out, cam, tt, fx2, fy, fz, { expr: "shock", mode: "stroll", phase: tt * 3.0 + 0.4, wave: 1.0, headTilt: -0.16 });
    } else if (phase === 1) {
      heroAt(out, cam, tt, hx, hy, hz, { expr: "nervous", mode: "stroll", phase: tt * 1.1, wave: 0.3 + 0.15 * Math.sin(tt * 2.0), headTilt: 0.12 * Math.sin(tt * 1.4) });
      friendAt(out, cam, tt, fx2, fy, fz, { expr: "nervous", mode: "stroll", phase: tt * 1.1 + 0.4, wave: 0.3, headTilt: -0.12 * Math.sin(tt * 1.2) });
    } else {
      heroAt(out, cam, tt, hx, hy, hz, { expr: "laugh", mode: "stroll", phase: tt * 1.2, wave: 0.6 + 0.3 * Math.sin(tt * 2.8) });
      friendAt(out, cam, tt, fx2, fy, fz, { expr: "laugh", mode: "stroll", phase: tt * 1.2 + 0.4, wave: 0.85 });
      note(fx2 - 0.9, fy + 3.6, fz - 0.6, Math.floor(tt * 2) % 3, 0.42);
      note(hx + 0.9, hy + 3.75, hz - 0.8, (Math.floor(tt * 2) + 1) % 3, 0.38);
    }
  }
  return out;
};
