// The cast of the Korea Hari Kasih Sayang frame
// as lit flat sprites in the 3D world — the
// SAMPLE style (mromidev/claude-animated-shorts):
// 2D bean-head characters drawn with the bridge
// toon.ts (bodyFront), acting for real inside
// the 3D Seoul world. The trio walk the Seoul
// sets in EVERY shot — the ELDER leading, the
// HERO mid-clearing, the FRIEND near the
// camera — and EVERYONE moves: waving, pointing
// at the giant calendar, cheering the couple,
// hugging, waving goodbye at sunset. The
// COUPLE (she in pink, he in blue) run in with
// a diary and a chocolate box in shot 1, swap
// gifts at the cafe in shot 2, stroll the rose
// park in shot 4, take a selfie in shot 5 and
// HUG under the string lights in shot 6. The
// SINGLE guy in black eats jajangmyeon alone
// at the noodle stall in shot 3.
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
import { FPS, SHOTS, L, clamp01, smooth, SET_CXS, GROUND_Y, A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA, F_PLAZA, G_PLAZA, COUPLE_SPOTS, CAL_A, CAFE_B, NOODLE_C, PARK_D, CINEMA_E, HUG_F, STREET_G, CAFE_SPOT, NOODLE_SPOT, SELFIE_SPOT, HUG_SPOT_W, HUG_SPOT_M, runPosW, runPosM } from "./story";
import type { V3, VillagerSpot } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "bbHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbFriend" };
// ELDER: the family elder guiding the trio — white shirt, gold sash, white cap.
const ELDER: Who = { i: 87, o: { jacket: "#f7f5ef", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", sash: "#c9a227" }, okey: "bbElder" };
// COUPLE_W: the girlfriend — bright pink jacket, black hair.
// She runs in with the diary in shot 1 and hugs him in shot 6.
const COUPLE_W: Who = { i: 96, o: { jacket: "#e86e9a", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#f5c9a0" }, okey: "bbCoupleW" };
// COUPLE_M: the boyfriend — blue jacket, black hair.
// He runs in with the chocolate box in shot 1 and hugs her in shot 6.
const COUPLE_M: Who = { i: 97, o: { jacket: "#3a6ab4", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#1a1a20", skin: "#eec39a" }, okey: "bbCoupleM" };
// SINGLE: the Black Day guy — all black, eating jajangmyeon alone
// at the noodle stall in shot 3.
const SINGLE: Who = { i: 98, o: { jacket: "#2a2a2e", pants: "#1a1a1e", boots: "#1a1a1e", hat: "hair", hair: "#1a1a20", skin: "#d9a67c" }, okey: "bbSingle" };

// ---------------- the drivers (outfit index in story.ts) ----------------
// Modern Seoul street visitors — bright puffer jackets and hoodies.
const VILLAGERS: Who[] = [
  { i: 11, o: { jacket: "#c0453a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#f5c9a0" }, okey: "bbVil0" },
  { i: 12, o: { jacket: "#3a6ab4", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbVil1" },
  { i: 13, o: { jacket: "#2c7a4a", pants: "#2e3440", boots: "#1a1a1e", hat: "hair", hair: "#22222a", skin: "#f5c9a0" }, okey: "bbVil2" },
  { i: 14, o: { jacket: "#e8c33a", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbVil3" },
  { i: 15, o: { jacket: "#7b5ac9", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#e8e4da", skin: "#eec39a" }, okey: "bbVil4" },
  { i: 16, o: { jacket: "#f08a2c", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" }, okey: "bbVil5" },
  { i: 17, o: { jacket: "#f7f5ef", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#c0453a", sash: "#c9a227", skin: "#eec39a" }, okey: "bbVil6" },
  { i: 18, o: { jacket: "#2c3e6e", pants: "#3a3230", boots: "#5a3b2a", hat: "hair", hair: "#1a1a20", skin: "#d9a67c" }, okey: "bbVil7" },
  { i: 19, o: { jacket: "#e86e9a", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbVil8" },
  { i: 21, o: { jacket: "#1f8a96", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbVil9" },
  { i: 22, o: { jacket: "#f2ede2", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbVil10" },
  { i: 23, o: { jacket: "#2c3e6e", pants: "#2a2a30", boots: "#2a2a2e", hat: "hair", hair: "#1a1a20", sash: "#e8c45a", skin: "#d9a67c" }, okey: "bbVil11" },
  { i: 24, o: { jacket: "#d9a41c", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" }, okey: "bbVil12" },
  { i: 25, o: { jacket: "#3d6fb4", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#e8e4da", skin: "#eec39a" }, okey: "bbVil13" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / pointing arms: the wave arm oscillates —
// 0.3 low, 0.95 high — at a per-character rate,
// so every villager keeps moving the whole shot. */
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
  const B = [A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA, F_PLAZA, G_PLAZA][id - 1];
  const cx = SET_CXS[id - 1];
  const [gx, gz] = COUPLE_SPOTS[id - 1];
  // the trio in Seoul: the elder leading,
  // hero mid, friend near — all waving /
  // pointing, all bobbing
  const trio = (g: FrontOpts, h: FrontOpts, fr: FrontOpts, pitch = 0.04) => {
    out.places.push(person(cam, ELDER, B.elder[0], GROUND_Y + stamp(tt, 3) * 0.4, B.elder[2], g, 1, pitch));
    out.places.push(person(cam, HERO, B.hero[0], GROUND_Y + stamp(tt, 1) * 0.5, B.hero[2], h, 1, pitch));
    out.places.push(person(cam, FRIEND, B.friend[0], GROUND_Y + stamp(tt, 2) * 0.5, B.friend[2], fr, 1, pitch));
    blob(out, B.elder[0], GROUND_Y, B.elder[2]);
    blob(out, B.hero[0], GROUND_Y, B.hero[2]);
    blob(out, B.friend[0], GROUND_Y, B.friend[2]);
  };
  // the couple (shots 1, 2, 4, 5, 6, 7) — her
  // and him at the per-shot couple spot. In
  // shot 7 he stands LEFT of her (gx-0.9) so
  // neither is occluded by the elder at -1.25
  // (v1 had him at gx+0.9, directly behind
  // the elder, invisible for the whole shot).
  const couple = (wfo: FrontOpts, mfo: FrontOpts) => {
    out.places.push(person(cam, COUPLE_W, cx + gx, GROUND_Y + stamp(tt, 96) * 0.4, gz, wfo, 1, 0.04));
    blob(out, cx + gx, GROUND_Y, gz, 1);
    out.places.push(person(cam, COUPLE_M, cx + gx - 0.9, GROUND_Y + stamp(tt, 97) * 0.4, gz + 0.2, mfo, 1, 0.04));
    blob(out, cx + gx - 0.9, GROUND_Y, gz + 0.2, 1);
  };
  // background visitors cheering / waving along the Seoul sets
  const villagers = (spots: VillagerSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi] of spots) {
      const who = VILLAGERS[vi];
      out.places.push(person(cam, who, cx + ox, GROUND_Y + stamp(tt, vi) * 0.4, oz,
        { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04));
      blob(out, cx + ox, GROUND_Y, oz, sc);
    }
  };

  if (id === 1) {
    // HOOK: the CALENDAR IS the frame — the
    // GIANT wall calendar with a huge red "14"
    // behind, hearts drifting, a couple RUNNING
    // toward the camera (she with a diary, he
    // with a chocolate box) while the trio
    // ALREADY stand at the plaza, the hero
    // pointing up at the calendar in shock.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.6, 0.5, 0.95), headTilt: q(0.06 * Math.sin(tt * 0.7), 30) },
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.1 + 0.05 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.08 * Math.sin(tt * 0.9 + 2), 30) },
    );
    // she runs in from the left with the diary, he from the right with the chocolate box
    const [rxw, ryw, rzw] = runPosW(u);
    out.places.push(person(cam, COUPLE_W, cx + rxw, ryw, rzw,
      { mode: "march", phase: u * 9, expr: "laugh", blink: lidAt(tt, 96), wave: signWave(tt, 96, 3.0) }, 1, 0.04));
    blob(out, cx + rxw, ryw, rzw, 1);
    const [rxm, rym, rzm] = runPosM(u);
    out.places.push(person(cam, COUPLE_M, cx + rxm, rym, rzm,
      { mode: "march", phase: u * 9 + 0.5, expr: "laugh", blink: lidAt(tt, 97), wave: signWave(tt, 97, 3.0) }, 1, 0.04));
    blob(out, cx + rxm, rym, rzm, 1);
    villagers(CAL_A, 2.0);
  }

  if (id === 2) {
    // THE WINTER CAFE: the couple at a terrace
    // table exchanging a diary, then a chocolate
    // box — the trio walking to the table,
    // string lights and a snow-dusted tree.
    trio(
      { mode: "march", phase: u * 4, expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.25 * Math.sin(tt * 3.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "march", phase: u * 4 + 0.3, expr: "grin", blink: lidAt(tt, 41), wave: q(0.35 + 0.06 * Math.sin(tt * 1.4), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "march", phase: u * 4 + 0.6, expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.2), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    // the couple at the cafe table (table + chairs are 3D props in world.ts) —
    // she offers the diary, he holds the chocolate box up
    out.places.push(person(cam, COUPLE_W, cx + CAFE_SPOT[0], GROUND_Y + stamp(tt, 96) * 0.4, CAFE_SPOT[1],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 96), wave: q(0.7 + 0.25 * Math.sin(tt * 2.4), 30), headTilt: q(0.1 * Math.sin(tt * 1.1), 30) }, 1, 0.04));
    blob(out, cx + CAFE_SPOT[0], GROUND_Y, CAFE_SPOT[1], 1);
    out.places.push(person(cam, COUPLE_M, cx + CAFE_SPOT[0] + 0.9, GROUND_Y + stamp(tt, 97) * 0.4, CAFE_SPOT[1] + 0.2,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 97), wave: q(0.85 + 0.1 * Math.sin(tt * 2.0), 30), headTilt: q(-0.08 * Math.sin(tt * 1.0), 30) }, 1, 0.04));
    blob(out, cx + CAFE_SPOT[0] + 0.9, GROUND_Y, CAFE_SPOT[1] + 0.2, 1);
    villagers(CAFE_B, 1.5);
  }

  if (id === 3) {
    // THE CANDY (close-up): the hero holding a
    // candy box up in his raised hand, the
    // noodle stall behind with a single guy in
    // black eating jajangmyeon, steam rising;
    // the friend pointing at the candy box.
    trio(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.55 + 0.25 * Math.sin(tt * 3.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 1.4), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.95 + 0.04 * Math.sin(tt * 1.6), 30), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    // the single guy at his noodle stall (stall + steaming bowl are 3D props in world.ts)
    out.places.push(person(cam, SINGLE, cx + NOODLE_SPOT[0], GROUND_Y + stamp(tt, 98) * 0.3, NOODLE_SPOT[1],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 98), wave: q(0.5 + 0.15 * Math.sin(tt * 2.0), 30), headTilt: q(0.12 * Math.sin(tt * 0.9), 30) }, 1, 0.04));
    blob(out, cx + NOODLE_SPOT[0], GROUND_Y, NOODLE_SPOT[1], 1);
    villagers(NOODLE_C, 1.7);
  }

  if (id === 4) {
    // THE SPRING PARK: rose bushes, a couple
    // strolling with roses, a picnic blanket on
    // the grass; the trio walking through the
    // park.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.95 + 0.04 * Math.sin(tt * 1.6), 30), headTilt: q(-0.05, 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: signWave(tt, 41, 1.8), headTilt: q(-0.07 + 0.05 * Math.sin(tt * 1.3), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.2), headTilt: q(0.07 * Math.sin(tt * 1.0 + 1), 30) },
    );
    // the couple strolling in with roses — the
    // path stays INSIDE the portrait corridor
    // (v1 ran to +4.5 and the woman walked out
    // of frame right at the end of the shot)
    const gx2 = -4.0 + 7 * u;
    out.places.push(person(cam, COUPLE_W, cx + gx2, GROUND_Y, -4.6,
      { mode: "march", phase: u * 5, expr: "laugh", blink: lidAt(tt, 96), wave: signWave(tt, 96, 3.0) }, 0.8, 0.04));
    out.places.push(person(cam, COUPLE_M, cx + gx2 - 1.2, GROUND_Y, -4.2,
      { mode: "march", phase: u * 5 + 0.5, expr: "grin", blink: lidAt(tt, 97), wave: signWave(tt, 97, 3.2) }, 0.8, 0.04));
    blob(out, cx + gx2, GROUND_Y, -4.6, 0.8);
    blob(out, cx + gx2 - 1.2, GROUND_Y, -4.2, 0.8);
    villagers(PARK_D, 1.8);
  }

  if (id === 5) {
    // THE CINEMA (re-hook): the big movie
    // screen, a couple taking a selfie with a
    // camera on a tripod, wine glasses on a
    // small table; the hero at the screen
    // pointing at it.
    trio(
      { mode: "march", phase: u * 2.5, expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.7), headTilt: q(0.04 * Math.sin(tt * 0.6), 30) },
      { mode: "march", phase: u * 2.5 + 0.3, expr: "laugh", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.4), 30), headTilt: q(0.11 + 0.04 * Math.sin(tt * 1.3), 30) },
      { mode: "march", phase: u * 2.5 + 0.6, expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.8), headTilt: q(0.05 * Math.sin(tt * 1.1 + 2), 30) },
    );
    // the couple at the selfie tripod (tripod + wine table are 3D props in world.ts) —
    // she at the selfie spot, he LEFT of her so neither is occluded by the elder
    // (v1 had him at +0.9, directly behind the elder, invisible)
    out.places.push(person(cam, COUPLE_W, cx + SELFIE_SPOT[0], GROUND_Y + stamp(tt, 96) * 0.4, SELFIE_SPOT[1],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 96), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(0.1 * Math.sin(tt * 1.0), 30) }, 1, 0.04));
    blob(out, cx + SELFIE_SPOT[0], GROUND_Y, SELFIE_SPOT[1], 1);
    out.places.push(person(cam, COUPLE_M, cx + SELFIE_SPOT[0] - 0.9, GROUND_Y + stamp(tt, 97) * 0.4, SELFIE_SPOT[1] + 0.2,
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 97), wave: q(0.6 + 0.2 * Math.sin(tt * 1.8), 30), headTilt: q(-0.08 * Math.sin(tt * 1.2), 30) }, 1, 0.04));
    blob(out, cx + SELFIE_SPOT[0] - 0.9, GROUND_Y, SELFIE_SPOT[1] + 0.2, 1);
    villagers(CINEMA_E, 1.6);
  }

  if (id === 6) {
    // THE HUG STREET (golden evening): a couple
    // HUGGING under the string lights, snow-
    // dusted trees, the trio waving.
    trio(
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 87), wave: signWave(tt, 87, 2.4), headTilt: q(0.05 * Math.sin(tt * 0.9), 30) },
      { mode: "stand", expr: u < 0.5 ? "grin" : "laugh", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.6), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
    );
    // the hugging couple under the string lights — heads tilted toward each other
    out.places.push(person(cam, COUPLE_W, cx + HUG_SPOT_W[0], GROUND_Y + stamp(tt, 96) * 0.4, HUG_SPOT_W[1],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 96), wave: q(0.55 + 0.15 * Math.sin(tt * 2.0), 30), headTilt: q(0.12 * Math.sin(tt * 1.0), 30) }, 1, 0.04));
    blob(out, cx + HUG_SPOT_W[0], GROUND_Y, HUG_SPOT_W[1], 1);
    out.places.push(person(cam, COUPLE_M, cx + HUG_SPOT_M[0], GROUND_Y + stamp(tt, 97) * 0.4, HUG_SPOT_M[1],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 97), wave: q(0.55 + 0.15 * Math.sin(tt * 2.2), 30), headTilt: q(-0.12 * Math.sin(tt * 1.0), 30) }, 1, 0.04));
    blob(out, cx + HUG_SPOT_M[0], GROUND_Y, HUG_SPOT_M[1], 1);
    villagers(HUG_F, 1.6);
  }

  if (id === 7) {
    // THE WIDE STREET + PUNCHLINE LOOP: the
    // wavers cheer with arms high, the trio
    // laugh and wave goodbye as the camera pulls
    // back and up over the Seoul street at
    // sunset.
    const punch = f >= L[7];
    // the wavers, arms high
    for (const [ox, oz, sc, vi] of CAL_A) {
      const who = VILLAGERS[vi];
      const bob = Math.abs(Math.sin(tt * 5.2 + vi)) * 0.06;
      out.places.push(person(cam, who, cx + ox, GROUND_Y + bob, oz,
        { mode: "stand", expr: "grin", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, 1.6, 0.6, 0.98), headTilt: q(0.09 * Math.sin(tt * 1.4 + vi), 30) }, sc, 0.04));
      blob(out, cx + ox, GROUND_Y, oz, sc);
    }
    if (!punch) {
      trio(
        { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.8), headTilt: q(0.05 * Math.sin(tt * 0.9), 30) },
        { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: signWave(tt, 41, 2.2), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
      );
      couple(
        { mode: "stand", expr: "smile", blink: lidAt(tt, 96), wave: signWave(tt, 96, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
        { mode: "stand", expr: "grin", blink: lidAt(tt, 97), wave: signWave(tt, 97, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      );
    } else {
      const shake = Math.abs(Math.sin(tt * 7)) * 0.05;
      out.places.push(person(cam, ELDER, B.elder[0], GROUND_Y + shake * 0.7, B.elder[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 87), wave: q(0.7 + 0.15 * Math.sin(tt * 2.2), 30) }, 1, 0.04));
      out.places.push(person(cam, HERO, B.hero[0], GROUND_Y + shake, B.hero[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30) }, 1, 0.04));
      out.places.push(person(cam, FRIEND, B.friend[0], GROUND_Y + shake * 0.8, B.friend[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.85 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, 0.04));
      blob(out, B.elder[0], GROUND_Y, B.elder[2]);
      blob(out, B.hero[0], GROUND_Y, B.hero[2]);
      blob(out, B.friend[0], GROUND_Y, B.friend[2]);
      couple(
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 96), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 97), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      );
    }
  }

  return out;
};
