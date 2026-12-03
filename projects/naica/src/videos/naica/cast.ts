// The cast of the NAICA frame
// as lit flat sprites in the 3D world — the
// SAMPLE style (mromidev/claude-animated-shorts):
// 2D bean-head characters drawn with the bridge
// toon.ts (bodyFront), acting for real inside
// the 3D Naica cave. The trio walk the cave
// sets in EVERY shot — the ELDER leading, the
// HERO mid-clearing, the FRIEND near the
// camera — and EVERYONE moves: pointing at
// the giant crystal, watching the drill break
// through in 2000, walking the crystal forest,
// gasping in the 58-degree sauna, collapsing
// at the 10-minute limit, meeting the scientist
// in her ice suit and waving goodbye as the
// cave floods again. The MINER drills in shot
// 2, rushes to help in shot 5 and waves in the
// closing; the SCIENTIST rushes in shot 5,
// works at the crystal face in shot 6 and waves
// in the closing.
// Tone is dark-cave readable — glowing
// crystals, warm lamp light, never preachy.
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
import { FPS, SHOTS, L, clamp01, smooth, SET_CXS, GROUND_Y, A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA, F_PLAZA, G_PLAZA, MINER_SPOTS, SCIENTIST_SPOTS, FRIEND_SPOTS, HOOK_A, DRILL_B, FOREST_C, HEAT_D, LIMIT_E, SUIT_F, FLOOD_G } from "./story";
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
let LNAME: LightName = "night";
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
// ELDER: the mine guide — white shirt, gold sash, white cap.
const ELDER: Who = { i: 87, o: { jacket: "#f7f5ef", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", sash: "#c9a227" }, okey: "bbElder" };
// MINER: the Naica miner — safety-orange jacket,
// grey-blue overalls, orange hard hat with a lamp.
// He drills the rock wall in shot 2, rushes to
// help the collapsing hero in shot 5 and waves
// in the closing.
const MINER: Who = { i: 95, o: { jacket: "#e8722a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#d9a67c" }, okey: "bbMiner" };
// SCIENTIST: the crystal researcher — silver-white
// cooling suit, pale trousers, white helmet.
// She rushes to help in shot 5, works at the
// crystal face in her ice suit in shot 6 and
// waves in the closing.
const SCIENTIST: Who = { i: 96, o: { jacket: "#d8dce2", pants: "#c8ccd4", boots: "#8a8a92", hat: "cap", cap: "#e8ecf2", skin: "#eec39a" }, okey: "bbScientist" };

// ---------------- the miners (outfit index in story.ts) ----------------
// Naica miners — hard hats in yellow/orange/white, overalls in
// grey/blue/brown, reflective sashes on some. Helmet lamps catch
// the cave light.
const MINERS: Who[] = [
  { i: 31, o: { jacket: "#e8722a", pants: "#3a3f4a", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbMin0" },
  { i: 32, o: { jacket: "#ff6a5a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#eec39a" }, okey: "bbMin1" },
  { i: 33, o: { jacket: "#1fa8b8", pants: "#2e3440", boots: "#1a1a1e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbMin2" },
  { i: 34, o: { jacket: "#ffd23a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "bbMin3" },
  { i: 35, o: { jacket: "#a06ae8", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#eec39a" }, okey: "bbMin4" },
  { i: 36, o: { jacket: "#ff8a3c", pants: "#3b3f52", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#f5c9a0" }, okey: "bbMin5" },
  { i: 37, o: { jacket: "#1f8a96", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "bbMin6" },
  { i: 38, o: { jacket: "#ff8a9e", pants: "#3a3230", boots: "#5a3b2a", hat: "cap", cap: "#ffd23a", skin: "#d9a67c" }, okey: "bbMin7" },
  { i: 39, o: { jacket: "#3ab86a", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#eec39a" }, okey: "bbMin8" },
  { i: 40, o: { jacket: "#3a6ab4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbMin9" },
  { i: 41, o: { jacket: "#f2ede2", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ff8a3c", skin: "#eec39a" }, okey: "bbMin10" },
  { i: 42, o: { jacket: "#2c8ab8", pants: "#2a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f7f5ef", sash: "#ffd23a", skin: "#d9a67c" }, okey: "bbMin11" },
  { i: 43, o: { jacket: "#ffb347", pants: "#3a2a30", boots: "#2a2a2e", hat: "cap", cap: "#f5a623", skin: "#f5c9a0" }, okey: "bbMin12" },
  { i: 44, o: { jacket: "#3d6fb4", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#ffd23a", skin: "#eec39a" }, okey: "bbMin13" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / pointing arms: the wave arm oscillates —
// 0.3 low, 0.95 high — at a per-character rate,
// so every miner keeps moving the whole shot. */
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
  const [fx, fz] = FRIEND_SPOTS[id - 1];
  const friendX = cx + fx;
  const [mx, mz] = MINER_SPOTS[id - 1];
  const [sx, sz] = SCIENTIST_SPOTS[id - 1];
  // the trio in Naica: the elder leading,
  // hero mid, friend near — all waving /
  // pointing, all bobbing
  const trio = (g: FrontOpts, h: FrontOpts, fr: FrontOpts, pitch = 0.04) => {
    out.places.push(person(cam, ELDER, B.elder[0], GROUND_Y + stamp(tt, 3) * 0.4, B.elder[2], g, 1, pitch));
    out.places.push(person(cam, HERO, B.hero[0], GROUND_Y + stamp(tt, 1) * 0.5, B.hero[2], h, 1, pitch));
    out.places.push(person(cam, FRIEND, friendX, GROUND_Y + stamp(tt, 2) * 0.5, fz, fr, 1, pitch));
    blob(out, B.elder[0], GROUND_Y, B.elder[2]);
    blob(out, B.hero[0], GROUND_Y, B.hero[2]);
    blob(out, friendX, GROUND_Y, fz);
  };
  // The miner — at the per-shot miner spot
  const miner = (fo: FrontOpts, modePitch = 0.04) => {
    out.places.push(person(cam, MINER, cx + mx, GROUND_Y + stamp(tt, 95) * 0.4, mz, fo, 1, modePitch));
    blob(out, cx + mx, GROUND_Y, mz, 1);
  };
  // The scientist — at the per-shot scientist spot
  const scientist = (fo: FrontOpts, modePitch = 0.04) => {
    out.places.push(person(cam, SCIENTIST, cx + sx, GROUND_Y + stamp(tt, 96) * 0.4, sz, fo, 1, modePitch));
    blob(out, cx + sx, GROUND_Y, sz, 1);
  };
  // background miners cheering / waving along
  // the cave sets, helmet lamps catching the light.
  // spots are KidSpots: [ox, oz, sc, vi, tag?] — destructure FIVE
  // elements, never four (the Bengkala lesson: a short destructure
  // feeds the scale into `vi` and crashes on MINERS[0.8]).
  const crowd = (spots: KidSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi, tag] of spots) {
      const who = MINERS[vi];
      out.places.push(person(cam, who, cx + ox, GROUND_Y + stamp(tt, who.i) * 0.4, oz,
        { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04, tag));
      blob(out, cx + ox, GROUND_Y, oz, sc);
    }
  };

  if (id === 1) {
    // HOOK: the GIANT CRYSTAL BEAM IS the
    // frame — a HUGE glowing milky beam rising
    // floor to ceiling, the trio ALREADY stand
    // at the plaza, the hero pointing at the
    // crystal in shock; miners with helmet
    // lamps walking past, cheering.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.6, 0.5, 0.95), headTilt: q(0.06 * Math.sin(tt * 0.7), 30) },
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.1 + 0.05 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.08 * Math.sin(tt * 0.9 + 2), 30) },
    );
    crowd(HOOK_A, 2.4);
  }

  if (id === 2) {
    // THE DISCOVERY: miners drilling the rock
    // wall 300 metres down, crystal light
    // bursting from the crack, the trio walking
    // along the tunnel, watching.
    trio(
      { mode: "march", phase: u * 4, expr: "smile", blink: lidAt(tt, 87), wave: q(0.55 + 0.25 * Math.sin(tt * 3.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "march", phase: u * 4 + 0.3, expr: "grin", blink: lidAt(tt, 41), wave: q(0.35 + 0.06 * Math.sin(tt * 1.4), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "march", phase: u * 4 + 0.6, expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.2), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    // the miner drills: his arm vibrates on the
    // drill handles as the rig bores the wall
    miner(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 95), wave: q(0.8 + 0.12 * Math.sin(tt * 9), 30), headTilt: q(0.08 * Math.sin(tt * 1.0), 30) },
    );
    crowd(DRILL_B, 1.5);
  }

  if (id === 3) {
    // THE CRYSTAL FOREST: beams jutting in
    // every direction, the hero pointing at the
    // brightest beams, the friend waving at the
    // glints; the trio standing among the crystals.
    trio(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.55 + 0.25 * Math.sin(tt * 3.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 1.4), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), wave: q(0.95 + 0.04 * Math.sin(tt * 1.6), 30), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    crowd(FOREST_C, 1.7);
  }

  if (id === 4) {
    // THE SAUNA: steam rising, the hero wiping
    // sweat and gasping, the friend fanning
    // himself, heat shimmer in the lamplight.
    trio(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.4 + 0.2 * Math.sin(tt * 2.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 41), wave: q(0.9 + 0.05 * Math.sin(tt * 2.6), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), wave: q(0.55 + 0.3 * Math.sin(tt * 4.5), 30), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    crowd(HEAT_D, 1.2);
  }

  if (id === 5) {
    // THE 10-MINUTE LIMIT (re-hook): the hero
    // slumped and gasping, doubled over, the
    // friend pulling him back, the miner and the
    // scientist rushing to help.
    out.places.push(person(cam, ELDER, B.elder[0], GROUND_Y + stamp(tt, 3) * 0.4, B.elder[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.7), headTilt: q(0.04 * Math.sin(tt * 0.6), 30) }, 1, 0.04));
    // the hero, doubled over, arm on his knee, no bob — exhausted
    out.places.push(person(cam, HERO, B.hero[0], GROUND_Y, B.hero[2],
      { mode: "stand", expr: "shock", blink: lidAt(tt, 41), wave: q(0.25 + 0.03 * Math.sin(tt * 1.2), 30), headTilt: q(0.14 + 0.03 * Math.sin(tt * 0.9), 30) }, 1, 0.22));
    out.places.push(person(cam, FRIEND, friendX, GROUND_Y + stamp(tt, 2) * 0.5, fz,
      { mode: "stand", expr: "shock", blink: lidAt(tt, 63), wave: q(0.9 + 0.05 * Math.sin(tt * 3.0), 30), headTilt: q(0.05 * Math.sin(tt * 1.1 + 2), 30) }, 1, 0.04));
    blob(out, B.elder[0], GROUND_Y, B.elder[2]);
    blob(out, B.hero[0], GROUND_Y, B.hero[2]);
    blob(out, friendX, GROUND_Y, fz);
    miner(
      { mode: "march", phase: u * 6, expr: "stern", blink: lidAt(tt, 95), wave: q(0.5 + 0.1 * Math.sin(tt * 3.2), 30), headTilt: q(0.08 * Math.sin(tt * 1.0), 30) },
    );
    scientist(
      { mode: "march", phase: u * 6 + 0.5, expr: "stern", blink: lidAt(tt, 96), wave: q(0.5 + 0.1 * Math.sin(tt * 3.0), 30), headTilt: q(0.06 * Math.sin(tt * 1.0), 30) },
    );
    crowd(LIMIT_E, 1.6);
  }

  if (id === 6) {
    // THE COOLING SUIT: the scientist in her
    // silver ice suit working at the crystal
    // face, ice dripping, cold steam; the miner
    // watching from the side; the hero nodding.
    trio(
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 87), wave: signWave(tt, 87, 2.4), headTilt: q(0.05 * Math.sin(tt * 0.9), 30) },
      { mode: "stand", expr: u < 0.5 ? "grin" : "laugh", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.6), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
    );
    scientist(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 96), wave: q(0.75 + 0.1 * Math.sin(tt * 2.5), 30), headTilt: q(-0.06 + 0.04 * Math.sin(tt * 1.0), 30) },
    );
    miner(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
    );
    crowd(SUIT_F, 1.6);
  }

  if (id === 7) {
    // THE FLOOD + PUNCHLINE LOOP: water rising
    // over the crystals, the warm tunnel mouth
    // behind, the hero waving goodbye — the trio
    // and the miners laughing and waving as the
    // camera pulls back and up over the chamber.
    const punch = f >= L[7];
    // flood crowd + limit crowd, arms high
    crowd(FLOOD_G, 1.6);
    crowd(LIMIT_E, 1.6);
    if (!punch) {
      trio(
        { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.8), headTilt: q(0.05 * Math.sin(tt * 0.9), 30) },
        { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: signWave(tt, 41, 2.2), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
      );
      miner(
        { mode: "stand", expr: "smile", blink: lidAt(tt, 95), wave: signWave(tt, 95, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      );
      scientist(
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 96), wave: signWave(tt, 96, 2.4), headTilt: q(0.06 * Math.sin(tt * 1.0), 30) },
      );
    } else {
      const shake = Math.abs(Math.sin(tt * 7)) * 0.05;
      out.places.push(person(cam, ELDER, B.elder[0], GROUND_Y + shake * 0.7, B.elder[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 87), wave: q(0.7 + 0.15 * Math.sin(tt * 2.2), 30) }, 1, 0.04));
      out.places.push(person(cam, HERO, B.hero[0], GROUND_Y + shake, B.hero[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30) }, 1, 0.04));
      out.places.push(person(cam, FRIEND, friendX, GROUND_Y + shake * 0.8, fz,
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.85 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, 0.04));
      blob(out, B.elder[0], GROUND_Y, B.elder[2]);
      blob(out, B.hero[0], GROUND_Y, B.hero[2]);
      blob(out, friendX, GROUND_Y, fz);
      miner(
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 95), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      );
      scientist(
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 96), wave: q(0.9 + 0.06 * Math.sin(tt * 2.6), 30), headTilt: q(0.06 * Math.sin(tt * 1.0), 30) },
      );
    }
  }

  return out;
};
