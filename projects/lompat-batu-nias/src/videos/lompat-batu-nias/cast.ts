// The cast of the LOMPAT BATU NIAS frame
// as lit flat sprites in the 3D world — the
// SAMPLE style (mromidev/claude-animated-shorts):
// 2D bean-head characters drawn with the
// toon.ts (bodyFront), acting for real inside
// the 3D village of Bawomataluo. The hero IS
// the jumper — he flies over the 2 m stone
// tower in shots 1, 3 and 5 — and EVERYONE
// moves: cheering the jump, measuring the
// thin stone top, watching the war flashback,
// training the kids, celebrating the landing.
// Tone is bright day — blue sky, green hills,
// warm front key.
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
import { FPS, SHOTS, L, clamp01, smooth, SET_CXS, GROUND_Y, A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA, GUIDE_SPOTS, HIKER_SPOTS, FRIEND_SPOTS, HERO_SPOTS, ELDER_SPOTS, HOOK_A, MEASURE_B, WAR_C, TRAIN_D, CELEB_E, JUMPS, jumpAt, JUMP_Z } from "./story";
import type { V3, KidSpot } from "./story";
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

// ---------------- name tag (pinned badge on the chest) ----------------
// A white rounded badge with bold dark text, painted ON the sprite's
// chest after bodyFront — it scales with the character and never
// floats free of the body. Design space is 600 x 1000 units.
// (Unused in this episode — kept for the house API; no tags are passed.)
const drawTag = (p: Pen, text: string) => {
  const g = p.g;
  p.rot = null;
  g.save();
  g.font = "bold 54px sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  const w = Math.ceil(g.measureText(text).width) + 36;
  const x0 = 300 - w / 2, y0 = 520, h = 74, r = 14;
  g.beginPath();
  g.moveTo(x0 + r, y0);
  g.lineTo(x0 + w - r, y0); g.arcTo(x0 + w, y0, x0 + w, y0 + r, r);
  g.lineTo(x0 + w, y0 + h - r); g.arcTo(x0 + w, y0 + h, x0 + w - r, y0 + h, r);
  g.lineTo(x0 + r, y0 + h); g.arcTo(x0, y0 + h, x0, y0 + h - r, r);
  g.lineTo(x0, y0 + r); g.arcTo(x0, y0, x0 + r, y0, r);
  g.closePath();
  g.fillStyle = "#ffffff"; g.fill();
  g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#1a1a22";
  g.fillText(text, 300, y0 + h / 2 + 2);
  g.restore();
};

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, pitch = 0, tag?: string): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed };
  const key = `F|${who.okey}|${fkey(f2)}|${q(pitch, 24)}${tag ? `|tag:${tag}` : ""}`;
  return { key, x, y, z, scale, pitch, draw: (p) => { bodyFront(p, who.o, f2); if (tag) drawTag(p, tag); }, size: [w, h, k] };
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
// CHIEF: the village elder — deep-red jacket,
// gold sash, brown cap. He judges the jump in
// shot 1 and watches over every rite.
const HIKER: Who = { i: 87, o: { jacket: "#8a2f2a", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#6a5a3a", sash: "#d9a41c" }, okey: "bbChief" };
// WARRIOR: the fellow young warrior — dark
// jacket, red sash, tan cap. He cheers the
// jump and stands guard in the flashback.
const RANGER: Who = { i: 95, o: { jacket: "#4a4a55", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#d9c9a0", sash: "#c0353a", skin: "#8a5a3a" }, okey: "bbWarrior" };
// WARHERO: the hero in the war flashback —
// the same teal hero, but with a red war sash
// and a sword at his side (shot 3 only).
const WARHERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", sash: "#c0353a", sword: true }, okey: "bbWarHero" };

// ---------------- the crowd (outfit index in story.ts) ----------------
// Bawomataluo villagers — caps in yellow/orange/
// white, jackets in varied colours, cheering
// every jump. The village sun catches them.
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
  { i: 43, o: { jacket: "#ffb347", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#f5c9a0" }, okey: "bbCrow12" },
  { i: 44, o: { jacket: "#3d6fb4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbCrow13" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / pointing arms: the wave arm oscillates —
// 0.3 low, 0.95 high — at a per-character rate,
// so every crowd member keeps moving the whole shot. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const lf = Math.max(0, Math.round(f - s.a));
  const B = [A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA][id - 1];
  const cx = SET_CXS[id - 1];
  const [fx, fz] = FRIEND_SPOTS[id - 1];
  const friendX = cx + fx;
  const [mx, mz] = GUIDE_SPOTS[id - 1];
  const [sx, sz] = HIKER_SPOTS[id - 1];
  const [ex, ez] = ELDER_SPOTS[id - 1];
  const [hx, hz] = HERO_SPOTS[id - 1];
  // the standing trio: the chief leading,
  // hero mid, friend near — all waving /
  // cheering, all bobbing
  const trio = (g: FrontOpts, h: FrontOpts, fr: FrontOpts, pitch = 0.04) => {
    out.places.push(person(cam, HIKER, cx + ex, GROUND_Y + stamp(tt, 3) * 0.4, ez, g, 1, pitch));
    out.places.push(person(cam, HERO, cx + hx, GROUND_Y + stamp(tt, 1) * 0.5, hz, h, 1, pitch));
    out.places.push(person(cam, FRIEND, friendX, GROUND_Y + stamp(tt, 2) * 0.5, fz, fr, 1, pitch));
    blob(out, cx + ex, GROUND_Y, ez);
    blob(out, cx + hx, GROUND_Y, hz);
    blob(out, friendX, GROUND_Y, fz);
  };
  // The fellow warrior — at the per-shot warrior spot
  const ranger = (fo: FrontOpts, modePitch = 0.04) => {
    out.places.push(person(cam, RANGER, cx + mx, GROUND_Y + stamp(tt, 95) * 0.4, mz, fo, 1, modePitch));
    blob(out, cx + mx, GROUND_Y, mz, 1);
  };
  // The chief — at the per-shot chief spot
  const hiker = (fo: FrontOpts, modePitch = 0.04) => {
    out.places.push(person(cam, HIKER, cx + sx, GROUND_Y + stamp(tt, 96) * 0.4, sz, fo, 1, modePitch));
    blob(out, cx + sx, GROUND_Y, sz, 1);
  };
  // background crowd cheering / waving along
  // the plaza, village sun catching them.
  // spots are KidSpots: [ox, oz, sc, vi, tag?] — destructure FIVE
  // elements, never four (the Bengkala lesson: a short destructure
  // feeds the scale into `vi` and crashes on CROWD[0.8]).
  const crowd = (spots: KidSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi, tag] of spots) {
      const who = CROWD[vi];
      out.places.push(person(cam, who, cx + ox, GROUND_Y + stamp(tt, who.i) * 0.4, oz,
        { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04, tag));
      blob(out, cx + ox, GROUND_Y, oz, sc);
    }
  };
  // THE JUMPER: the hero (or his war self in
  // shot 3) driven along the jump arcs of
  // story.ts. Between arcs he runs back,
  // runs up, lands and celebrates — the
  // caller passes the ground windows.
  const jumper = (who: Who, ground: (lf: number) => { x: number; fo: FrontOpts; pitch: number }) => {
    const air = jumpAt(JUMPS[id] ?? [], lf);
    if (air) {
      const rising = air.u < 0.5;
      out.places.push(person(cam, who, cx + air.x, GROUND_Y + air.y, JUMP_Z,
        { mode: "stand", expr: rising ? "grin" : "shock", blink: lidAt(tt, who.i), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(rising ? -0.1 : 0.08, 30) },
        1, rising ? -0.14 : 0.16));
      // the contact blob stays on the ground
      // under him — his shadow over the stone
      blob(out, cx + air.x, GROUND_Y, JUMP_Z, 1);
    } else {
      const g = ground(lf);
      out.places.push(person(cam, who, cx + g.x, GROUND_Y + stamp(tt, 1) * 0.3, JUMP_Z, g.fo, 1, g.pitch));
      blob(out, cx + g.x, GROUND_Y, JUMP_Z, 1);
    }
  };
  // ground behaviour between the two arcs of
  // shots 1 and 5: land, jog back, run up
  const groundCycle = (lf: number): { x: number; fo: FrontOpts; pitch: number } => {
    const segs = JUMPS[id] ?? [];
    const a1 = segs[0], a2 = segs[1];
    if (a2 && lf > a1.t1 && lf < a2.t0 - 25) {
      // jog back to the run-up start
      const w = clamp01((lf - a1.t1 - 10) / Math.max(1, a2.t0 - 25 - a1.t1 - 10));
      return { x: a1.x1 + (a2.x0 - 1.9 - a1.x1) * w, fo: { mode: "march", phase: tt * 2.2, expr: "grin", blink: lidAt(tt, 41), wave: q(0.3 + 0.05 * Math.sin(tt * 1.4), 30), headTilt: q(-0.05, 30) }, pitch: 0.04 };
    }
    if (a2 && lf >= a2.t0 - 25 && lf < a2.t0) {
      // the run-up: fast march onto the takeoff
      const w = clamp01((lf - (a2.t0 - 25)) / 25);
      return { x: a2.x0 - 1.9 + 1.9 * w, fo: { mode: "march", phase: tt * 3.4, expr: "stern", blink: lidAt(tt, 41), wave: q(0.25, 30), headTilt: q(-0.04, 30) }, pitch: 0.06 };
    }
    // landed / waiting: celebrate, arms up
    return { x: a1 ? a1.x1 + 0.15 : 0, fo: { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: signWave(tt, 41, 2.6), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) }, pitch: 0.04 };
  };

  if (id === 1) {
    // HOOK: the JUMPER IS the frame — already
    // airborne over the 2 m stone tower at
    // frame 0, the chief + friend + the whole
    // village cheering him from the plaza.
    jumper(HERO, groundCycle);
    out.places.push(person(cam, HIKER, cx + ex, GROUND_Y + stamp(tt, 3) * 0.4, ez,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.6, 0.5, 0.95), headTilt: q(0.06 * Math.sin(tt * 0.7), 30) }, 1, 0.04));
    blob(out, cx + ex, GROUND_Y, ez);
    out.places.push(person(cam, FRIEND, friendX, GROUND_Y + stamp(tt, 2) * 0.5, fz,
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.08 * Math.sin(tt * 0.9 + 2), 30) }, 1, 0.04));
    blob(out, friendX, GROUND_Y, fz);
    ranger({ mode: "stand", expr: "grin", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.2), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) });
    crowd(HOOK_A, 2.4);
  }

  if (id === 2) {
    // THE STONE TOP (close-up): the hero at
    // the tower's left side, one hand spanning
    // the thin top slab, leaning in; the
    // friend at the right side staring at how
    // thin it is; the elder watching behind.
    out.places.push(person(cam, HERO, cx + hx, GROUND_Y, hz,
      { mode: "stand", expr: "stern", blink: lidAt(tt, 41), wave: q(0.55 + 0.3 * Math.sin(tt * 4.5), 30), headTilt: q(0.14 + 0.03 * Math.sin(tt * 1.0), 30) }, 1, 0.22));
    blob(out, cx + hx, GROUND_Y, hz);
    out.places.push(person(cam, FRIEND, friendX, GROUND_Y + stamp(tt, 2) * 0.5, fz,
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), wave: q(0.35 + 0.06 * Math.sin(tt * 1.4), 30), headTilt: q(0.1 + 0.04 * Math.sin(tt * 0.9), 30) }, 1, 0.04));
    blob(out, friendX, GROUND_Y, fz);
    out.places.push(person(cam, HIKER, cx + ex, GROUND_Y + stamp(tt, 3) * 0.4, ez,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.4 + 0.2 * Math.sin(tt * 2.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) }, 1, 0.04));
    blob(out, cx + ex, GROUND_Y, ez);
    crowd(MEASURE_B, 1.2);
  }

  if (id === 3) {
    // THE WAR FLASHBACK (re-hook): the young
    // warrior — the hero with sash + sword —
    // runs and LEAPS the fort wall topped
    // with sharpened bamboo; his fellow
    // warriors watch from the plaza.
    jumper(WARHERO, (l2) => {
      if (l2 < 70) return { x: -4.4, fo: { mode: "stand", expr: "stern", blink: lidAt(tt, 41), wave: q(0.3, 30), headTilt: q(-0.06, 30) }, pitch: 0.04 };
      if (l2 < 95) return { x: -4.4 + 1.8 * clamp01((l2 - 70) / 25), fo: { mode: "march", phase: tt * 3.4, expr: "stern", blink: lidAt(tt, 41), wave: q(0.25, 30), headTilt: q(-0.04, 30) }, pitch: 0.06 };
      return { x: 2.35, fo: { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: signWave(tt, 41, 2.4), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) }, pitch: 0.04 };
    });
    ranger({ mode: "stand", expr: "stern", blink: lidAt(tt, 95), wave: q(0.5 + 0.1 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) });
    hiker({ mode: "stand", expr: "stern", blink: lidAt(tt, 96), wave: q(0.45 + 0.2 * Math.sin(tt * 2.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) });
    crowd(WAR_C, 1.4);
  }

  if (id === 4) {
    // THE TRAINING LADDER: a kid bouncing
    // over the rope, a teen hopping the low
    // stone stack, the hero watching them
    // with the big tower looming behind.
    const kid = CROWD[6], teen = CROWD[9];
    const kb = Math.abs(Math.sin(tt * 5.2)) * 0.62;
    out.places.push(person(cam, kid, cx - 2.4, GROUND_Y + kb, -8.15,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, kid.i), wave: q(0.7 + 0.2 * Math.sin(tt * 5.2), 30), headTilt: q(0.06 * Math.sin(tt * 1.3), 30) }, 0.72, 0.04));
    blob(out, cx - 2.4, GROUND_Y, -8.15, 0.72);
    const tb = Math.max(0, Math.sin(tt * 2.3)) * 0.95;
    out.places.push(person(cam, teen, cx + 0.1, GROUND_Y + tb, -9.9,
      { mode: "stand", expr: "grin", blink: lidAt(tt, teen.i), wave: q(0.85 + 0.1 * Math.sin(tt * 2.3), 30), headTilt: q(-0.05 * Math.sin(tt * 1.1), 30) }, 0.88, tb > 0.25 ? -0.1 : 0.1));
    blob(out, cx + 0.1, GROUND_Y, -9.9, 0.88);
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.6, 0.5, 0.95), headTilt: q(0.06 * Math.sin(tt * 0.7), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.12 + 0.04 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.6), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
    );
    ranger({ mode: "stand", expr: "smile", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) });
    crowd(TRAIN_D, 1.6);
  }

  if (id === 5) {
    // THE CELEBRATION PUNCHLINE LOOP: the
    // hero jumping the tower again, the whole
    // village cheering + waving as the camera
    // pulls back over the plaza.
    jumper(HERO, groundCycle);
    crowd(CELEB_E, 1.8);
    // chief + friend only — the hero is the
    // jumper above, never placed twice
    out.places.push(person(cam, HIKER, cx + ex, GROUND_Y + stamp(tt, 3) * 0.4, ez,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.8), headTilt: q(0.05 * Math.sin(tt * 0.9), 30) }, 1, 0.04));
    blob(out, cx + ex, GROUND_Y, ez);
    out.places.push(person(cam, FRIEND, friendX, GROUND_Y + stamp(tt, 2) * 0.5, fz,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) }, 1, 0.04));
    blob(out, friendX, GROUND_Y, fz);
    ranger({ mode: "stand", expr: "smile", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) });
  }

  return out;
};
