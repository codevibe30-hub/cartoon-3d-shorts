// The cast of the KEJU MENGGELINDING INGGRIS
// frame as lit flat sprites in the 3D world —
// the SAMPLE style (mromidev/claude-animated-
// shorts): 2D bean-head characters drawn with
// toon.ts (bodyFront), acting for real inside
// the 3D world — here, hurling themselves down
// the 1-in-2 grass slope of Cooper's Hill after
// a runaway cheese wheel. EVERYONE moves in
// every shot: racers run, somersault and bounce
// down the hill (mesh-level roll, so the tumble
// is smooth), spectators cheer at the track
// sides, the winner hoists the cheese overhead.
// Tone is bright day — blue sky, lush green
// hill, warm front key.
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
import { FPS, SHOTS, clamp01, smooth, easeIn, SET_CXS, hillY, CROWD_A, CROWD_B, CROWD_C, CROWD_D, CROWD_E } from "./story";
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
// MASTER: the cheese master — green jacket, tan cap.
// He releases the wheel at the crest in shot 2
// and cheers the winner home in shot 5.
const MASTER: Who = { i: 95, o: { jacket: "#5a7a4a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#d9c9a0", skin: "#8a5a3a" }, okey: "bbMaster" };
// CATCHER: a volunteer catcher at the finish —
// khaki vest, brown cap. Rugby-club volunteers
// really do catch the racers at the bottom.
const CATCHER: Who = { i: 87, o: { jacket: "#8a7a5a", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#6a5a3a", sash: "#2c4a3a" }, okey: "bbCatcher" };

// ---------------- the crowd (outfit index in story.ts) ----------------
// English summer spectators + fellow racers —
// bright jackets, caps, cameras in spirit.
const CROWD: Who[] = [
  { i: 31, o: { jacket: "#e8722a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbCrow0" },
  { i: 32, o: { jacket: "#c0353a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#8a5a3a" }, okey: "bbCrow1" },
  { i: 33, o: { jacket: "#1fa8b8", pants: "#2e3440", boots: "#1a1a1e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbCrow2" },
  { i: 34, o: { jacket: "#ffd23a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "bbCrow3" },
  { i: 35, o: { jacket: "#a06ae8", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#eec39a" }, okey: "bbCrow4" },
  { i: 36, o: { jacket: "#ff8a3c", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbCrow5" },
  { i: 37, o: { jacket: "#1f8a96", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "bbCrow6" },
  { i: 38, o: { jacket: "#c0353a", pants: "#3a3230", boots: "#5a3b2a", hat: "cap", cap: "#ffd23a", skin: "#8a5a3a" }, okey: "bbCrow7" },
  { i: 39, o: { jacket: "#3ab86a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#eec39a" }, okey: "bbCrow8" },
  { i: 40, o: { jacket: "#3a6ab4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbCrow9" },
  { i: 41, o: { jacket: "#f2ede2", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ff8a3c", skin: "#eec39a" }, okey: "bbCrow10" },
  { i: 42, o: { jacket: "#2c8ab8", pants: "#2a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", sash: "#ffd23a", skin: "#d9a67c" }, okey: "bbCrow11" },
  { i: 43, o: { jacket: "#ffb347", pants: "#3a2a30", boots: "#3a2a2e", hat: "cap", cap: "#f5a623", skin: "#f5c9a0" }, okey: "bbCrow12" },
  { i: 44, o: { jacket: "#3d6fb4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbCrow13" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / cheering arms: the wave arm oscillates
 *  so every standing figure keeps moving. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);

// ---------------- the winner's cheese (2D fx) ----------------
// The REAL Double Gloucester hoisted overhead in
// shot 5: a golden wheel with a red ribbon arc,
// drawn once on a 256 canvas and billboarded.
const drawCheeseWheel = (p: Pen) => {
  const g = p.g;
  p.rot = null;
  g.save();
  g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2);
  g.fillStyle = "#eda62e"; g.fill();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(128, 128, 82, 0, Math.PI * 2);
  g.fillStyle = "#f8cd6a"; g.fill();
  g.fillStyle = "#d9932c";
  const holes: [number, number, number][] = [[95, 100, 15], [160, 90, 11], [140, 160, 17], [90, 165, 9], [180, 140, 8]];
  for (const [hx, hy, hr] of holes) {
    g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.7, 0.4, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "#c0353a"; g.lineWidth = 15;
  g.beginPath(); g.arc(128, 128, 95, Math.PI * 0.12, Math.PI * 0.5); g.stroke();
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

  // spectators cheering at the track sides —
  // spots are KidSpots: [ox, oz, sc, vi, tag?] —
  // destructure FIVE elements, never four.
  const crowd = (spots: KidSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi, tag] of spots) {
      const who = CROWD[vi];
      const gy = hillY(oz);
      out.places.push(person(cam, who, cx + ox, gy + stamp(tt, who.i) * 0.4, oz,
        { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04, tag));
      blob(out, cx + ox, gy, oz, sc);
    }
  };
  // a racer RUNNING downhill: march mode, hard
  // forward pitch, arms flailing; z eases in
  // (gravity accelerates the descent).
  const runDown = (who: Who, ox: number, zFrom: number, zTo: number, u0: number, u1: number,
    expr: Expr, pitch = 0.32, sc = 1) => {
    const u2 = clamp01((u - u0) / Math.max(0.01, u1 - u0));
    const e = 0.45 * u2 + 0.55 * easeIn(u2);
    const z = lerp(zFrom, zTo, e);
    const y = hillY(z) + Math.abs(Math.sin(tt * 10 + who.i)) * 0.05;
    out.places.push(person(cam, who, cx + ox, y, z,
      { mode: "march", phase: (zFrom - z) * 1.15 + who.i, expr, blink: lidAt(tt, who.i), wave: q(0.88 + 0.1 * Math.sin(tt * 7 + who.i), 30), headTilt: q(0.06 * Math.sin(tt * 1.3 + who.i), 30) }, sc, pitch));
    blob(out, cx + ox, hillY(z), z, sc);
    return z;
  };
  // a racer TUMBLING downhill: fall pose, the
  // whole sprite somersaulting via mesh roll —
  // the y compensation keeps the body centre at
  // a constant height over the slope (the sprite
  // pivots near its feet, ~1.03 m below centre).
  const tumbleDown = (who: Who, ox: number, zFrom: number, zTo: number, u0: number, u1: number,
    turns: number, expr: Expr, sc = 0.92) => {
    const u2 = clamp01((u - u0) / Math.max(0.01, u1 - u0));
    const e = 0.45 * u2 + 0.55 * easeIn(u2);
    const z = lerp(zFrom, zTo, e);
    const roll = e * Math.PI * 2 * turns + who.i;
    const y = hillY(z) + 1.03 * (1 - Math.cos(roll)) + 0.03;
    const pl = person(cam, who, cx + ox, y, z,
      { mode: "fall", expr, blink: lidAt(tt, who.i), wave: q(0.9 + 0.08 * Math.sin(tt * 6 + who.i), 30), headTilt: 0 }, sc, 0);
    pl.roll = roll;
    out.places.push(pl);
    blob(out, cx + ox, hillY(z), z, sc);
    return z;
  };
  // a standing figure on the local ground
  const stand = (who: Who, ox: number, oz: number, fo: FrontOpts, sc = 1) => {
    const gy = hillY(oz);
    out.places.push(person(cam, who, cx + ox, gy + stamp(tt, who.i) * 0.45, oz, fo, sc, 0.04));
    blob(out, cx + ox, gy, oz, sc);
  };

  if (id === 1) {
    // HOOK: the cheese is already bouncing down
    // (world.ts), the racers ALREADY tumbling
    // after it from frame 0 — hero + friend
    // running wild, two racers somersaulting,
    // spectators roaring at the foot.
    runDown(HERO, -1.5, -17, -6.5, 0, 1, u < 0.45 ? "shock" : "grin", 0.3);
    runDown(FRIEND, 1.15, -19, -8, 0, 1, u < 0.5 ? "shock" : "nervous", 0.34);
    tumbleDown(CROWD[1], -2.3, -21, -10, 0, 1, 2.5, "laugh");
    tumbleDown(CROWD[4], 2.35, -16, -5, 0, 1, 2, "shock");
    crowd(CROWD_A, 2.6);
  }

  if (id === 2) {
    // THE RELEASE: the master at the crest lets
    // the wheel go (world.ts, u~0.08); the pack
    // holds a breath, then hurls itself down.
    stand(MASTER, -1.9, -32.5,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 95), wave: u < 0.14 ? q(0.97, 30) : signWave(tt, 95, 2.6), headTilt: signTilt(tt, 95) });
    const hold = (who: Who, ox: number, oz: number, zTo: number, tumble: number, expr: Expr) => {
      if (u < 0.16) {
        const gy = hillY(oz);
        out.places.push(person(cam, who, cx + ox, gy, oz,
          { mode: "march", phase: tt * 1.6 + who.i, expr: "stern", blink: lidAt(tt, who.i), wave: q(0.25 + 0.05 * Math.sin(tt * 2 + who.i), 30), headTilt: 0 }, 1, 0.06));
        blob(out, cx + ox, gy, oz);
      } else if (tumble > 0) tumbleDown(who, ox, oz, zTo, 0.16, 1, tumble, expr);
      else runDown(who, ox, oz, zTo, 0.16, 1, expr, 0.32);
    };
    hold(HERO, -0.7, -31.5, -27.5, 0, u < 0.3 ? "stern" : "shock");
    hold(FRIEND, 0.5, -31.8, -28, 0, u < 0.3 ? "stern" : "nervous");
    hold(CROWD[3], -1.7, -31.2, -26.5, 2, "laugh");
    hold(CROWD[6], 1.6, -31.4, -29, 0, "grin");
    hold(CROWD[9], 2.5, -31.0, -27, 1.5, "shock");
    crowd(CROWD_B, 2.2);
  }

  if (id === 3) {
    // THE CHASE (re-hook): mid-slope chaos — the
    // hero sprinting pitched forward, the friend
    // bouncing in a fall pose, one racer
    // somersaulting, one sprinting — the cheese
    // (world.ts) bouncing away far ahead.
    runDown(HERO, -1.7, -24, -11, 0, 1, "shock", 0.38);
    {
      const u2 = u, e = 0.3 * u2 + 0.7 * easeIn(u2);
      const z = lerp(-22, -10, e);
      const y = hillY(z) + 0.5 + Math.abs(Math.sin(tt * 5.2 + 63)) * 0.5;
      out.places.push(person(cam, FRIEND, cx + 1.2, y, z,
        { mode: "fall", expr: "nervous", blink: lidAt(tt, 63), wave: q(0.92 + 0.06 * Math.sin(tt * 8), 30), headTilt: q(0.1 * Math.sin(tt * 1.6), 30) }, 1, 0.15));
      blob(out, cx + 1.2, hillY(z), z);
    }
    tumbleDown(CROWD[0], -2.5, -26, -12, 0, 1, 3, "laugh");
    runDown(CROWD[12], 2.4, -21, -8, 0, 1, "laugh", 0.4);
    crowd(CROWD_C, 2.6);
  }

  if (id === 4) {
    // THE FOAM TWIST: the finish field — the
    // hero tumbles in over the line and CATCHES
    // the pale foam wheel (world.ts) as it
    // settles; the friend rolls in and ends up
    // sitting on the grass laughing; catchers
    // wait with arms wide.
    if (u < 0.62) runDown(HERO, -0.7, -15, -3.6, 0, 0.62, "shock", 0.3);
    else stand(HERO, -0.7, -3.6,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: q(0.96 + 0.03 * Math.sin(tt * 2.4), 30), headTilt: q(-0.06 + 0.03 * Math.sin(tt * 1.2), 30) });
    if (u < 0.55) tumbleDown(FRIEND, 1.6, -16, -5.2, 0, 0.55, 2, "nervous");
    else {
      out.places.push(person(cam, FRIEND, cx + 1.6, 0, -5.2,
        { mode: "sit", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.2), headTilt: q(0.08 * Math.sin(tt * 0.9 + 2), 30) }, 1, 0.02));
      blob(out, cx + 1.6, 0, -5.2);
    }
    if (u < 0.7) runDown(CROWD[5], -1.9, -14, -4.2, 0, 0.7, "laugh", 0.34);
    else stand(CROWD[5], -1.9, -4.2,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 36), wave: signWave(tt, 36, 2.4), headTilt: signTilt(tt, 36) });
    stand(CATCHER, -2.5, -2.2,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.85 + 0.1 * Math.sin(tt * 3 + 1), 30), headTilt: signTilt(tt, 87) });
    stand(CROWD[9], 2.5, -2.2,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 40), wave: q(0.85 + 0.1 * Math.sin(tt * 3), 30), headTilt: signTilt(tt, 40) });
    crowd(CROWD_D, 2.6);
  }

  if (id === 5) {
    // THE PUNCHLINE: the winner hoists the REAL
    // cheese overhead at the finish line; the
    // friend waves weakly, exhausted; a fellow
    // racer sits on the grass laughing; the
    // master cheers; the crowd roars.
    stand(HERO, -0.2, -1.6,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: q(0.97 + 0.02 * Math.sin(tt * 2.2), 30), headTilt: q(-0.05 + 0.03 * Math.sin(tt * 1.1), 30) });
    out.fx.push({
      key: "fx|cheese-wheel", cw: 256, ch: 256, draw: drawCheeseWheel,
      x: cx - 0.2, y: 2.66 + stamp(tt, 41), z: -1.5, w: 1.45, h: 1.45, rot: q(0.05 * Math.sin(tt * 2.0), 60),
    });
    stand(FRIEND, 1.3, -1.8,
      { mode: "stand", expr: u < 0.5 ? "nervous" : "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 1.2, 0.2, 0.5), headTilt: q(0.16 + 0.03 * Math.sin(tt * 0.9), 30) });
    out.places.push(person(cam, CROWD[3], cx - 2.1, 0, -2.6,
      { mode: "sit", expr: "laugh", blink: lidAt(tt, 34), wave: signWave(tt, 34, 2.0), headTilt: signTilt(tt, 34) }, 1, 0.02));
    blob(out, cx - 2.1, 0, -2.6);
    stand(MASTER, 2.4, -2.2,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.6), headTilt: signTilt(tt, 95) });
    crowd(CROWD_E, 2.4);
  }

  return out;
};
