// The cast of the Danakil frame as lit flat sprites in
// the 3D world: the series hero narrator (teal shirt,
// cream cap) and his friend (mustard shirt, black hair),
// both IN CONSTANT MOTION in every shot (format
// revision 29 Nov 2026: no character may stand idle in
// frame) — marching into the hottest inhabited place on
// Earth, fanning themselves at a golden camp, tiptoeing
// a neon acid-pool maze, recoiling from a can that
// dissolves in pH-below-zero brine, coughing past toxic
// fumaroles, and failing to lift a single Afar salt
// block. Two Afar miners (white robes) join shot 7.
// Props — a dipping stick, salt blocks, a loaded camel.
// NO claim boards anywhere (29 Nov 2026): the facts
// ride on the VO, the subtitles and the action. Same
// pool machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, fxNote, fxBurst, fxPuff, fxSplash, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, HERO_SPOT, FRIEND_SPOT, TRAIL_HERO, TRAIL_FRIEND, CAMP_HERO, CAMP_FRIEND, POOL_HERO, POOL_FRIEND, ACID_HERO, ACID_FRIEND, ACID_POOL_C, CAN_POS, FUM_HERO, FUM_FRIEND, MINE_HERO, MINE_FRIEND, MINER1_POS, MINER2_POS, CAMEL_Z } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#2e7f86", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f2ede2" }, okey: "dkHero" };
// FRIEND: mustard shirt, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "dkFriend" };
// THE AFAR MINERS (shot 7): white robes and headcloths,
// utterly unbothered by the heat that flattens our pair.
const MINER1: Who = { i: 77, o: { jacket: "#f0ead8", pants: "#e2d8c2", boots: "#6b4a2e", hat: "cap", cap: "#f7f2df", skin: "#9c6b40" }, okey: "dkMiner1" };
const MINER2: Who = { i: 83, o: { jacket: "#e8dfc8", pants: "#d9cbaa", boots: "#5a3b2a", hat: "cap", cap: "#efe6cf", skin: "#8a5a34" }, okey: "dkMiner2" };

// ---------------- episode props (drawn, never pasted) ----------------
/** A cut salt block: a white slab with sparkle and a
 *  chipped corner — the miners' currency. 256x160. */
export const drawSaltBlock = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#f7f2e2"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.roundRect(18, 34, 220, 96, 10); g.fill(); g.stroke();
  g.fillStyle = "rgba(214,204,178,0.8)";
  g.beginPath(); g.roundRect(18, 104, 220, 26, 10); g.fill();
  g.fillStyle = "#ffffff";
  const rs = rng(17);
  for (let i = 0; i < 26; i++) { g.fillRect(30 + rs() * 196, 44 + rs() * 76, 2.4, 2.4); }
  g.strokeStyle = "rgba(146,132,108,0.7)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(52, 40); g.lineTo(84, 74); g.lineTo(66, 124); g.stroke();
};
/** The friend's long dipping stick (shot 5): plain wood
 *  with a hooked end — NO text. 128x512. */
export const drawStick = (p: Pen) => {
  const g = p.g;
  g.strokeStyle = INK; g.lineWidth = 15; g.lineCap = "round";
  g.beginPath(); g.moveTo(64, 12); g.lineTo(64, 452); g.quadraticCurveTo(64, 494, 100, 496); g.stroke();
  g.strokeStyle = "#8a613c"; g.lineWidth = 9;
  g.beginPath(); g.moveTo(64, 12); g.lineTo(64, 452); g.quadraticCurveTo(64, 494, 100, 496); g.stroke();
  g.strokeStyle = "rgba(90,58,32,0.6)"; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const y = 70 + i * 82; g.beginPath(); g.moveTo(58, y); g.lineTo(70, y + 14); g.stroke(); }
};
/** A camel in profile, loaded with salt slabs (shot 7):
 *  drawn once, walked across the back of the frame by
 *  the stage. 512x320. */
export const drawCamel = (p: Pen) => {
  const g = p.g;
  const body = "#c49a68", dark = "#a37c4c";
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = "round";
  // legs
  g.beginPath(); g.moveTo(150, 208); g.lineTo(142, 302); g.moveTo(196, 208); g.lineTo(202, 302); g.moveTo(330, 208); g.lineTo(324, 302); g.moveTo(376, 208); g.lineTo(384, 302); g.stroke();
  g.strokeStyle = dark; g.lineWidth = 11;
  g.beginPath(); g.moveTo(150, 208); g.lineTo(142, 302); g.moveTo(196, 208); g.lineTo(202, 302); g.moveTo(330, 208); g.lineTo(324, 302); g.moveTo(376, 208); g.lineTo(384, 302); g.stroke();
  // body with one hump
  g.fillStyle = body; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath();
  g.moveTo(118, 168);
  g.quadraticCurveTo(120, 108, 190, 104);
  g.quadraticCurveTo(232, 58, 272, 96);
  g.quadraticCurveTo(330, 92, 372, 118);
  g.quadraticCurveTo(414, 132, 410, 176);
  g.quadraticCurveTo(406, 214, 356, 218);
  g.lineTo(168, 218);
  g.quadraticCurveTo(116, 214, 118, 168);
  g.closePath(); g.fill(); g.stroke();
  // neck + head
  g.beginPath();
  g.moveTo(392, 130);
  g.quadraticCurveTo(428, 96, 434, 52);
  g.lineTo(468, 44);
  g.quadraticCurveTo(486, 42, 484, 58);
  g.quadraticCurveTo(482, 72, 462, 76);
  g.lineTo(446, 82);
  g.quadraticCurveTo(442, 122, 420, 152);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(458, 58, 4.4, 0, 7); g.fill();
  // tail
  g.strokeStyle = dark; g.lineWidth = 7;
  g.beginPath(); g.moveTo(120, 140); g.quadraticCurveTo(102, 180, 110, 226); g.stroke();
  // the salt load: two white slabs roped over the hump
  g.fillStyle = "#f7f2e2"; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.roundRect(196, 66, 96, 44, 7); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(216, 30, 76, 38, 7); g.fill(); g.stroke();
  g.strokeStyle = "#7a5230"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(212, 62); g.lineTo(206, 150); g.moveTo(282, 62); g.lineTo(290, 150); g.stroke();
};
/** A burst of steam / fizz (shots 1+5+6): soft white
 *  puffs and sparkle motes on a 256x256 card. */
export const drawPuff = (p: Pen) => {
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
const minerAt = (out: Stage, cam: CamInfo, tt: number, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5, blobY?: number) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2 + 0.8, wave: 0, blink: lidAt(tt, 2), ...fo };
  out.places.push(person(cam, who, x, y, z, d, scale));
  if (blobY !== undefined) blob(out, x, blobY, z, scale * 0.92, 1);
};
const puffAt = (out: Stage, tt: number, x: number, y: number, z: number, w = 1.1) => {
  out.fx.push({ key: `dkPuff|${q(tt * 6, 1)}`, cw: 256, ch: 256, draw: drawPuff, x, y, z, w, h: w, soft: true });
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
    // HOOK: the boiling neon pool field fills the
    // mid-ground (world), and hero + friend MARCH in
    // along the salt path, fanning themselves — then
    // spot the boiling pools and point in shock.
    const walk = smooth(Math.min(1, u * 1.2));
    const hot = u < 0.34;
    heroAt(out, cam, tt, hx + 0.4 - walk * 0.4, hy, hz + 0.85 - walk * 0.85, { expr: hot ? "nervous" : "shock", mode: "march", phase: tt * 2.2, wave: hot ? 0.5 + 0.4 * Math.sin(tt * 7.0) : 0.9 }, 1.5, 0.02);
    friendAt(out, cam, tt, fx2 - 0.35 + walk * 0.35, fy, fz + 0.7 - walk * 0.7, { expr: hot ? "nervous" : "shock", mode: "march", phase: tt * 2.2 + 0.5, wave: hot ? 0.5 + 0.4 * Math.sin(tt * 7.0 + 1) : 0.7 }, 1.5, 0.02);
    if ((tt * 1.4) % 1 < 0.3) puffAt(out, tt, hx - 1.8, hy + 0.4, hz - 2.5, 1.3);
  }
  if (shot === 2) {
    // DALLOL, 120 m BELOW THE SEA: the coloured terrace
    // steps. Both TREK up-drift; the friend points up at
    // the cone, the hero wipes his brow and fans on.
    const [tx1, ty1, tz1] = TRAIL_HERO, [tx2, ty2, tz2] = TRAIL_FRIEND;
    const drift = u * 0.9;
    heroAt(out, cam, tt, tx1, ty1, tz1 - drift, { expr: "nervous", mode: "march", phase: tt * 2.0, wave: 0.5 + 0.4 * Math.sin(tt * 6.4) }, 1.5, 0.02);
    friendAt(out, cam, tt, tx2, ty2, tz2 - drift, { expr: u < 0.55 ? "grin" : "shock", mode: "march", phase: tt * 2.0 + 0.5, wave: u < 0.55 ? 0.45 : 0.85 }, 1.5, 0.02);
    if (u > 0.55 && u < 0.68) burst(tx2 + 0.6, ty2 + 3.6, tz2 - 1.2, 0.85);
  }
  if (shot === 3) {
    // 35°C ALL YEAR: the golden camp. The sun is down
    // and it changes NOTHING — the pair fan themselves
    // standing, then slump onto the mat, still fanning.
    const [cx1, cy1, cz1] = CAMP_HERO, [cx2, cy2, cz2] = CAMP_FRIEND;
    if (u < 0.48) {
      heroAt(out, cam, tt, cx1, cy1, cz1, { expr: "nervous", mode: "stroll", phase: tt * 1.6, wave: 0.55 + 0.4 * Math.sin(tt * 7.4) }, 1.5, 0.02);
      friendAt(out, cam, tt, cx2, cy2, cz2, { expr: "nervous", mode: "stroll", phase: tt * 1.6 + 0.4, wave: 0.55 + 0.4 * Math.sin(tt * 7.4 + 1) }, 1.5, 0.02);
    } else {
      heroAt(out, cam, tt, cx1, cy1, cz1, { expr: "dazed", mode: "sit", phase: tt * 1.1, wave: 0.5 + 0.4 * Math.sin(tt * 6.2), headTilt: 0.06 * Math.sin(tt * 1.4) }, 1.5, 0.02);
      friendAt(out, cam, tt, cx2, cy2, cz2, { expr: "dazed", mode: "sit", phase: tt * 1.1 + 0.4, wave: 0.5 + 0.4 * Math.sin(tt * 6.2 + 1), headTilt: -0.06 * Math.sin(tt * 1.3) }, 1.5, 0.02);
    }
  }
  if (shot === 4) {
    // THE NEON POOL MAZE: the pair tiptoe the crust
    // path between a dozen bubbling pools, pointing at
    // each new colour, half thrilled, half terrified.
    const [px1, py1, pz1] = POOL_HERO, [px2, py2, pz2] = POOL_FRIEND;
    const drift = u * 1.15;
    heroAt(out, cam, tt, px1, py1, pz1 - drift, { expr: u < 0.5 ? "smile" : "shock", mode: "march", phase: tt * 1.6, wave: 0.55 + 0.25 * Math.sin(tt * 2.2) }, 1.5, 0.02);
    friendAt(out, cam, tt, px2, py2, pz2 - drift, { expr: u < 0.5 ? "grin" : "nervous", mode: "march", phase: tt * 1.6 + 0.5, wave: 0.6 }, 1.5, 0.02);
    if ((tt * 1.1) % 1 < 0.26) puffAt(out, tt, px1 - 2.6, py1 + 0.35, pz1 - drift - 3.2, 1.15);
  }
  if (shot === 5) {
    // RE-HOOK — pH BELOW ZERO: one big boiling pool.
    // The friend dips a rusty can in on a long stick
    // (world animates the can fizzing away); at the
    // hiss both LEAP BACK, then peer in, disbelieving.
    const [ax1, ay1, az1] = ACID_HERO, [ax2, ay2, az2] = ACID_FRIEND;
    const leap = u > 0.38 && u < 0.7 ? Math.sin(Math.PI * clamp01((u - 0.38) / 0.32)) : 0;
    const back = leap * 0.55 + (u >= 0.7 ? 0.3 : 0);
    heroAt(out, cam, tt, ax1, ay1, az1 + back, { expr: u < 0.38 ? "nervous" : u < 0.7 ? "shock" : "dazed", mode: "march", phase: tt * 1.7, wave: u < 0.38 ? 0.4 : 1.0, headTilt: u >= 0.7 ? 0.08 : 0 }, 1.5, 0.02);
    friendAt(out, cam, tt, ax2, ay2, az2 + back, { expr: u < 0.38 ? "grin" : u < 0.7 ? "shock" : "dazed", mode: "march", phase: tt * 1.7 + 0.5, wave: u < 0.38 ? 0.5 : 1.0 }, 1.5, 0.02);
    if (u < 0.72) {
      out.fx.push({ key: "dkStick", cw: 128, ch: 512, draw: drawStick, x: ax2 + 0.55, y: ay2 + 1.35, z: az2 - 1.1, w: 0.3, h: 1.25, rot: -0.5 });
    }
    if (u > 0.38 && u < 0.68) {
      puffAt(out, tt, CAN_POS[0], CAN_POS[1] + 0.75, CAN_POS[2], 1.25);
      out.fx.push({ key: `dkSplash|${q(tt * 7, 1)}`, cw: 256, ch: 256, draw: (p) => fxSplash(p, 0.5), x: CAN_POS[0], y: CAN_POS[1] + 0.3, z: CAN_POS[2], w: 1.1, h: 1.1, soft: true });
    }
  }
  if (shot === 6) {
    // TOXIC FUMES: the fumarole field. Bent against the
    // drifting sulfur smoke, the pair cough and flap the
    // fumes away as they hurry past the chimneys.
    const [ux1, uy1, uz1] = FUM_HERO, [ux2, uy2, uz2] = FUM_FRIEND;
    const drift = u * 0.8;
    heroAt(out, cam, tt, ux1 + drift, uy1, uz1, { expr: "pained", mode: "march", phase: tt * 2.1, wave: 0.55 + 0.4 * Math.sin(tt * 6.6), headTilt: 0.1 }, 1.5, 0.02);
    friendAt(out, cam, tt, ux2 + drift, uy2, uz2, { expr: "pained", mode: "march", phase: tt * 2.1 + 0.5, wave: 0.55 + 0.4 * Math.sin(tt * 6.6 + 1), headTilt: -0.08 }, 1.5, 0.02);
    if ((tt * 0.9) % 1 < 0.24) {
      puffAt(out, tt, ux1 + 0.4, uy1 + 2.6, uz1 - 0.3, 0.7);
      puffAt(out, tt, ux2 + 0.4, uy2 + 2.6, uz2 - 0.3, 0.7);
    }
  }
  if (shot === 7) {
    // TWIST + PUNCHLINE LOOP (lines 7+8): the mining
    // flat. Two Afar miners chop salt and shoulder
    // blocks like the heat is nothing; a loaded camel
    // crosses behind. Our pair try ONE block together —
    // strain, topple — then give up laughing and wave
    // the story goodbye at the camera.
    const [mx1, my1, mz1] = MINE_HERO, [mx2, my2, mz2] = MINE_FRIEND;
    const [n1x, n1y, n1z] = MINER1_POS, [n2x, n2y, n2z] = MINER2_POS;
    // the camel caravan crosses the back of the flat
    const camelX = -13 + u * 27;
    out.fx.push({ key: "dkCamel", cw: 512, ch: 320, draw: drawCamel, x: camelX, y: 1.62 + 0.05 * Math.sin(tt * 5.2), z: CAMEL_Z, w: 3.6, h: 2.25 });
    out.fx.push({ key: "dkCamel", cw: 512, ch: 320, draw: drawCamel, x: camelX - 4.6, y: 1.62 + 0.05 * Math.sin(tt * 5.2 + 1.4), z: CAMEL_Z - 1.2, w: 3.6, h: 2.25 });
    // miner 1 chops salt blocks, tireless
    minerAt(out, cam, tt, MINER1, n1x, n1y, n1z, { expr: "grin", mode: "march", phase: tt * 2.6, wave: 0.5 + 0.3 * Math.sin(tt * 2.6) }, 1.5, 0.02);
    // miner 2 shoulders a block and strolls his rounds
    const carry = Math.sin(u * Math.PI * 2) * 0.8;
    minerAt(out, cam, tt, MINER2, n2x + carry, n2y, n2z, { expr: "smile", mode: "march", phase: tt * 1.9 + 0.8, wave: 0.3 }, 1.5, 0.02);
    out.fx.push({ key: "dkSaltBlock", cw: 256, ch: 160, draw: drawSaltBlock, x: n2x + carry + 0.15, y: n2y + 3.35, z: n2z + 0.1, w: 0.95, h: 0.59 });
    if (u < 0.42) {
      // the lift attempt: both strain at one block
      heroAt(out, cam, tt, mx1, my1, mz1, { expr: "pained", mode: "stroll", phase: tt * 2.8, wave: 0.35, headTilt: 0.09 * Math.sin(tt * 9) }, 1.5, 0.02);
      friendAt(out, cam, tt, mx2, my2, mz2, { expr: "pained", mode: "stroll", phase: tt * 2.8 + 0.4, wave: 0.35, headTilt: -0.09 * Math.sin(tt * 9 + 1) }, 1.5, 0.02);
      out.fx.push({ key: "dkSaltBlock", cw: 256, ch: 160, draw: drawSaltBlock, x: (mx1 + mx2) / 2, y: my1 + 0.55 + 0.1 * Math.sin(tt * 9), z: mz1 - 0.15, w: 0.95, h: 0.59 });
    } else if (u < 0.6) {
      // toppled by one block of salt
      heroAt(out, cam, tt, mx1, my1, mz1, { expr: "dazed", mode: "fall", phase: tt * 1.2, wave: 0.3 }, 1.5, 0.02);
      friendAt(out, cam, tt, mx2, my2, mz2, { expr: "dazed", mode: "fall", phase: tt * 1.2 + 0.4, wave: 0.3 }, 1.5, 0.02);
      out.fx.push({ key: "dkSaltBlock", cw: 256, ch: 160, draw: drawSaltBlock, x: (mx1 + mx2) / 2 + 0.4, y: my1 + 0.3, z: mz1 - 0.3, w: 0.95, h: 0.59, rot: 0.4 });
    } else {
      // the punchline: they laugh it off and wave
      heroAt(out, cam, tt, mx1, my1, mz1, { expr: "laugh", mode: "stroll", phase: tt * 1.3, wave: 0.65 + 0.3 * Math.sin(tt * 2.8) }, 1.5, 0.02);
      friendAt(out, cam, tt, mx2, my2, mz2, { expr: "laugh", mode: "stroll", phase: tt * 1.3 + 0.4, wave: 0.9 }, 1.5, 0.02);
      if (u > 0.66 && u < 0.78) burst(mx1 + 0.7, my1 + 3.6, mz1 - 0.5, 0.85);
    }
  }
  return out;
};
