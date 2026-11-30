// The cast of the Mumi Papua frame as lit flat sprites
// in the 3D world — the SAMPLE style (mromidev/claude-
// animated-shorts): 2D bean-head characters drawn with
// the bridge toon.ts (bodyFront), walking and acting
// for real inside the 3D toon world. The series duo:
// hero (teal jacket, white cap) and friend (mustard
// jacket, black hair), both IN CONSTANT MOTION in
// every shot (format revision 29 Nov 2026) — marching
// up to a 250-year-old smoked mummy on its throne,
// trekking the Baliem valley with its keeper, watching
// the smoking fire from a respectful distance, bowing
// as the mummy is carried out for a ceremony, offering
// a flower to a grandmother whose finger was shortened
// by the old ikipalin rite, celebrating that the rite
// is gone, and bowing farewell. The MUMMY itself is a
// bespoke drawing (drawMummy): a blackened seated
// figure with feather headpiece, rope rings and a
// pig-tusk necklace, swaying gently, smoke curling off
// it. Locals wear earthy jackets with Dani skin tones;
// the grandmother's shortened finger is drawn healed
// and plain — NO gore, NO claim boards anywhere: the
// facts ride on the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, MUMMY_POS, KEEPER_POS, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, TREK_KEEPER, SMOKE_POS, TEND_POS, WATCH_HERO, WATCH_FRIEND, BEAR1_POS, BEAR2_POS, BOW_HERO, BOW_FRIEND, ELDER_POS, ELDER_HERO, ELDER_FRIEND, PARTY_ELDER, PARTY_LOCAL1, PARTY_LOCAL2, PARTY_HERO, PARTY_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "mpHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "mpFriend" };
// KEEPER: the mummy's descendant-guardian — earth-brown jacket, grey hair, Dani skin.
const KEEPER: Who = { i: 87, o: { jacket: "#5d4630", pants: "#3a3230", boots: "#2a2a2e", hat: "hair", hair: "#d9d9d2", skin: "#9a6538" }, okey: "mpKeeper" };
// LOCAL2: a Dani villager — rust-red jacket, black hair.
const LOCAL2: Who = { i: 92, o: { jacket: "#7a3b2e", pants: "#33383f", boots: "#2a2a2e", hat: "hair", hair: "#191920", skin: "#a9713f" }, okey: "mpLocal2" };
// GRANDMA: an elder whose finger was shortened by the old rite — plum jacket, grey hair.
const GRANDMA: Who = { i: 97, o: { jacket: "#8c4a56", pants: "#4a3436", boots: "#2a2a2e", hat: "hair", hair: "#cfd0c8", skin: "#9c6a3d" }, okey: "mpGrandma" };
const KID1: Who = { i: 105, o: { jacket: "#c23b2e", pants: "#2e4a7a", boots: "#f4f1ea", hat: "cap", cap: "#2e4a7a", build: "kid" }, okey: "mpKid1" };
const KID2: Who = { i: 111, o: { jacket: "#2e6da4", pants: "#3b3f52", boots: "#f4f1ea", hat: "cap", cap: "#c23b2e", build: "kid" }, okey: "mpKid2" };

// ---------------- bespoke drawings ----------------
/** THE MUMMY: a blackened seated figure, drawn in the
 *  600x1000 design space (base at y=975). Bowed head
 *  with closed eyes (peaceful, never scary), feather
 *  headpiece, rope age-rings at the neck, a white
 *  pig-tusk necklace, thin arms resting on crossed
 *  legs. sway (-1..1) leans head + shoulders a few
 *  units. Colours are smoked browns, never gore. */
export const drawMummy = (sway: number) => (p: Pen) => {
  const sx = sway * 9;
  const DARK = "#241811", MID = "#2e2015", LIT = "#453222", FACE = "#38291b";
  // crossed legs base
  p.poly([[150, 975], [450, 975], [428, 862], [172, 862]], DARK, 9);
  p.ell(212, 884, 56, 38, MID, 8);
  p.ell(388, 884, 56, 38, MID, 8);
  // torso, leaning gently forward
  p.poly([[218, 862], [208, 640], [228, 486], [258, 436], [342, 436], [372, 486], [392, 640], [382, 862]], MID, 9);
  // smoke streaks down the torso
  for (const dx of [-58, -20, 22, 60]) p.stroke([[300 + dx + sx * 0.4, 470], [300 + dx * 1.15 + sx * 0.2, 830]], 6, LIT);
  // arms resting down to the lap
  p.line([[246, 506], [212, 700], [268, 842]], DARK, 34);
  p.line([[354, 506], [388, 700], [332, 842]], DARK, 34);
  p.ell(272, 852, 20, 14, "#1d130c", 6);
  p.ell(328, 852, 20, 14, "#1d130c", 6);
  // pig-tusk necklace: a white arc + two tusk tips
  p.arc(300 + sx, 560, 62, 44, 15, 165, 11, "#efe6d0");
  p.poly([[243 + sx, 566], [256 + sx, 566], [249 + sx, 538]], "#efe6d0", 4);
  p.poly([[344 + sx, 566], [357 + sx, 566], [350 + sx, 538]], "#efe6d0", 4);
  // rope age-rings around the neck
  for (let i = 0; i < 3; i++) p.arc(300 + sx, 428 + i * 13, 40 - i * 3, 15, 10, 170, 6, "#b99a67");
  // bowed head, face in peaceful shadow
  p.ell(300 + sx, 348, 80, 90, FACE, 9);
  p.arc(300 + sx, 348, 80, 90, 200, 300, 7, "#5a4630"); // lit crescent
  p.arc(268 + sx, 352, 13, 7, 200, 340, 5, "#14100c"); // closed eye L
  p.arc(332 + sx, 352, 13, 7, 200, 340, 5, "#14100c"); // closed eye R
  p.stroke([[300 + sx, 360], [296 + sx, 380]], 5, "#14100c"); // nose shadow
  p.arc(300 + sx, 396, 15, 7, 20, 160, 4, "#14100c"); // faint mouth
  // feather headpiece: five plumes fanning up
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.30, fx = 300 + sx + Math.sin(a) * 52, fy = 262 - Math.cos(a) * 34;
    p.stroke([[300 + sx + i * 12, 272], [fx, fy]], 6, "#8a6b42");
    p.ell(fx, fy, 10, 16, i % 2 ? "#d8cfc0" : "#a8845c", 4, 0, 360, a * 40);
  }
};
const mummyPlace = (cam: CamInfo, x: number, y: number, z: number, sway: number, scale = 1): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const sw = q(sway, 16);
  return { key: `MUMMY|${sw}`, x, y, z, scale, draw: drawMummy(sw), size: [w, h, k] };
};
/** the grandmother's raised hand: a warm brown open
 *  hand, the index finger healed SHORT (an old, plain
 *  fact — rounded, no wound, no gore). 420x420. */
export const drawHand = (p: Pen) => {
  const SK = "#9c6a3d", SKD = "#7d5430";
  // palm
  p.poly([[130, 400], [128, 240], [150, 190], [290, 190], [312, 240], [310, 400]], SK, 9);
  // fingers: index (second from left) is short
  const fin: [number, number, number][] = [[168, 196, 88], [218, 192, 52], [262, 192, 96], [302, 200, 78]];
  for (const [fx, fy, len] of fin) {
    p.line([[fx, fy + 20], [fx, fy - len]], SK, 34);
    p.ell(fx, fy - len, 17, 15, SK, 6);
  }
  // thumb
  p.line([[140, 320], [96, 268]], SK, 30);
  p.ell(94, 264, 15, 14, SK, 6);
  // palm shading + life lines
  p.arc(220, 320, 52, 30, 200, 320, 5, SKD);
  p.arc(215, 355, 40, 20, 200, 320, 5, SKD);
};
/** the carried litter for shot 4: two long bamboo
 *  poles + a plank bed, front view. 920x120. */
export const drawCarry = (p: Pen) => {
  p.poly([[330, 8], [590, 8], [590, 34], [330, 34]], "#8a6b42", 5); // plank bed
  p.poly([[330, 12], [590, 12], [590, 18], [330, 18]], "#b99a67", 0);
  p.stroke([[8, 52], [912, 52]], 13, "#c9b458"); // pole 1
  p.stroke([[8, 88], [912, 88]], 13, "#bfae4e"); // pole 2
  for (const x of [120, 300, 620, 800]) p.stroke([[x, 40], [x, 100]], 7, "#8a6b42"); // lashings
};
/** a small bunch of flowers the friend offers. 300x380. */
export const drawFlower = (p: Pen) => {
  p.stroke([[150, 372], [138, 250]], 8, "#3f7a3a");
  p.stroke([[150, 372], [168, 252]], 8, "#3f7a3a");
  p.stroke([[150, 372], [152, 240]], 8, "#4c8a44");
  p.ell(120, 300, 20, 10, "#4c8a44", 4, 0, 360, -30);
  p.ell(182, 306, 20, 10, "#4c8a44", 4, 0, 360, 30);
  const bloom = (cx: number, cy: number, col: string) => {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.ell(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 13, 13, col, 4); }
    p.ell(cx, cy, 10, 10, "#f6c945", 4);
  };
  bloom(132, 226, "#e86a8a"); bloom(172, 224, "#f2f0e6"); bloom(152, 200, "#e8a13a");
};
/** a curl of smoke; t in 0..1 rises, swells, fades. 300x420. */
export const drawWisp = (t: number, tone: string) => (p: Pen) => {
  const r = rng(11);
  for (let i = 0; i < 6; i++) {
    const yy = 380 - i * 52 - t * 60, xx = 150 + Math.sin(i * 1.7 + t * 5) * (16 + i * 7);
    const rad = (24 + r() * 22) * (0.6 + t * 0.9 + i * 0.06);
    const a = Math.max(0, 0.42 * (1 - t) * (0.5 + 0.5 * Math.sin((i / 6) * Math.PI)));
    p.ell(xx, yy, rad, rad * 0.72, `rgba(${tone},${a.toFixed(3)})`, 0);
  }
};
const wisp = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, tone = "214,208,198", big = 1) => {
  const cyc = (tt * 0.32 + seed * 0.41) % 1;
  const w = (0.5 + cyc * 0.55) * big;
  out.fx.push({ key: `wisp|${tone}|${q(cyc, 20)}`, cw: 300, ch: 420, draw: drawWisp(q(cyc, 20), tone), x: x + 0.1 * Math.sin(tt + seed), y: y + cyc * 0.5, z, w, h: w * 1.4, soft: true });
};
/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
const swayOf = (tt: number) => Math.sin(tt * 0.8) * 0.6;

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const ph = (tt * 1.9) % 1; // marching phase

  if (id === 1) {
    // HOOK: the mummy sways on its throne, smoke
    // curling; the keeper fans the air beside it; the
    // duo march in, stop, and gape up at it.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    out.places.push(mummyPlace(cam, MUMMY_POS[0], 0.55, MUMMY_POS[2], swayOf(tt), 1.06));
    out.places.push(person(cam, KEEPER, KEEPER_POS[0], stamp(tt, 3) * 0.5, KEEPER_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.42 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "nervous", blink: lidAt(tt, 41), wave: u >= 0.45 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "nervous" : u < 0.68 ? "shock" : "grin", blink: lidAt(tt, 63) }));
    blob(out, MUMMY_POS[0], 0, MUMMY_POS[2], 1.5); blob(out, KEEPER_POS[0], 0, KEEPER_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
    wisp(out, MUMMY_POS[0] - 0.4, 1.7, MUMMY_POS[2] + 0.5, tt, 1);
    wisp(out, MUMMY_POS[0] + 0.45, 1.9, MUMMY_POS[2] + 0.5, tt, 2);
  }

  if (id === 2) {
    // THE VALLEY TREK: the keeper leads the duo along
    // the village path toward the mummy's honai.
    const hx = TREK_HERO[0] - 1.1 + 2.2 * u, fx2 = TREK_FRIEND[0] - 1.1 + 2.2 * u, kx = TREK_KEEPER[0] - 1.1 + 2.2 * u;
    out.places.push(person(cam, KEEPER, kx, stamp(tt, 3), TREK_KEEPER[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63) }));
    blob(out, kx, 0, TREK_KEEPER[2]); blob(out, hx, 0, TREK_HERO[2]); blob(out, fx2, 0, TREK_FRIEND[2]);
  }

  if (id === 3) {
    // THE SMOKING: the seated figure hangs over the
    // fire, veiled in thick smoke; a villager fans the
    // flames and feeds wood; the duo watch, cough on a
    // smoke drift, then marvel.
    const cough = (u > 0.34 && u < 0.48) || (u > 0.64 && u < 0.78);
    out.places.push(mummyPlace(cam, SMOKE_POS[0], 1.5, SMOKE_POS[2], swayOf(tt + 2), 0.92));
    out.places.push(person(cam, LOCAL2, TEND_POS[0], stamp(tt, 3) * 0.5, TEND_POS[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 92), wave: q(0.5 + 0.44 * Math.sin(tt * 3.8), 30) }));
    out.places.push(person(cam, HERO, WATCH_HERO[0], stamp(tt, 1) * 0.5, WATCH_HERO[2],
      { mode: "stand", expr: cough ? "pained" : u > 0.8 ? "relief" : "nervous", blink: lidAt(tt, 41), tilt: cough ? 3 * Math.sin(tt * 24) : 0 }));
    out.places.push(person(cam, FRIEND, WATCH_FRIEND[0], stamp(tt, 2) * 0.5, WATCH_FRIEND[2],
      { mode: "stand", expr: cough ? "pained" : u > 0.8 ? "grin" : "nervous", blink: lidAt(tt, 63), tilt: cough ? 3 * Math.sin(tt * 24 + 1) : 0 }));
    blob(out, TEND_POS[0], 0, TEND_POS[2]); blob(out, WATCH_HERO[0], 0, WATCH_HERO[2]); blob(out, WATCH_FRIEND[0], 0, WATCH_FRIEND[2]);
    wisp(out, SMOKE_POS[0] - 0.5, 2.2, SMOKE_POS[2] + 0.9, tt, 3, "120,112,102", 1.9);
    wisp(out, SMOKE_POS[0] + 0.3, 2.5, SMOKE_POS[2] + 0.9, tt, 4, "120,112,102", 2.2);
    wisp(out, SMOKE_POS[0] + 0.8, 2.0, SMOKE_POS[2] + 0.9, tt, 5, "150,142,132", 1.6);
  }

  if (id === 4) {
    // THE CEREMONY: two bearers carry the throne
    // across the ground, arms up on the poles; the
    // mummy rides high; villagers bow and wave; the
    // duo bow deep in the foreground — the friend bows
    // far too long and nearly tips over.
    const px = -56.5 + 8.0 * u;
    const bobC = Math.abs(Math.sin(tt * 3.8)) * 0.05;
    out.places.push(person(cam, KEEPER, px - 1.5, stamp(tt, 3) * 0.7, BEAR1_POS[2],
      { mode: "march", phase: (tt * 1.15) % 1, expr: "stern", blink: lidAt(tt, 87), wave: 0.92 }));
    out.places.push(person(cam, LOCAL2, px + 1.5, stamp(tt, 4) * 0.7, BEAR2_POS[2],
      { mode: "march", phase: (tt * 1.15 + 0.5) % 1, expr: "smile", blink: lidAt(tt, 92), wave: 0.92 }));
    out.places.push(mummyPlace(cam, px, 0.98 + bobC, BEAR1_POS[2], swayOf(tt + 1), 1.0));
    out.fx.push({ key: "carryLitter", cw: 920, ch: 120, draw: drawCarry, x: px, y: 0.9 + bobC, z: BEAR1_POS[2] - 0.15, w: 4.7, h: 0.61 });
    out.places.push(person(cam, LOCAL2, -55.2, stamp(tt, 5) * 0.4, -16.0,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 92) }, 1, 0.22 + 0.07 * Math.sin(tt * 1.6)));
    out.places.push(person(cam, GRANDMA, -48.2, stamp(tt, 6) * 0.4, -16.6,
      { mode: "stand", expr: "smile_closed", blink: lidAt(tt, 97), wave: q(0.4 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, 0.18));
    out.places.push(person(cam, KID1, -46.9, Math.abs(Math.sin(tt * 7)) * 0.05, -15.2,
      { mode: "stand", expr: "grin", blink: lidAt(tt, 105), wave: q(0.6 + 0.35 * Math.sin(tt * 5), 30) }, 0.72));
    const fPitch = u < 0.6 ? 0.42 : u < 0.8 ? 0.42 + 0.26 * smooth((u - 0.6) / 0.2) : 0.42;
    out.places.push(person(cam, HERO, BOW_HERO[0], 0, BOW_HERO[2],
      { mode: "stand", expr: u > 0.8 ? "laugh" : "smile_closed", blink: lidAt(tt, 41) }, 1, 0.42));
    out.places.push(person(cam, FRIEND, BOW_FRIEND[0], 0, BOW_FRIEND[2],
      { mode: "stand", expr: u > 0.62 && u < 0.82 ? "dazed" : u >= 0.82 ? "laugh" : "smile_closed", blink: lidAt(tt, 63) }, 1, fPitch));
    blob(out, px, 0, BEAR1_POS[2], 1.5); blob(out, -55.2, 0, -16.0); blob(out, -48.2, 0, -16.6); blob(out, -46.9, 0, -15.2, 0.72);
    blob(out, BOW_HERO[0], 0, BOW_HERO[2]); blob(out, BOW_FRIEND[0], 0, BOW_FRIEND[2]);
  }

  if (id === 5) {
    // IKIPALIN REVEAL: the grandmother sits and, from
    // u=0.15, raises her hand — one finger healed
    // short. The duo go shocked, then sad; the friend
    // offers her a bunch of flowers and she smiles.
    out.places.push(person(cam, GRANDMA, ELDER_POS[0], 0, ELDER_POS[2],
      { mode: "sit", expr: u < 0.5 ? "smile" : "smile_closed", blink: lidAt(tt, 97), wave: u >= 0.15 ? q(0.62 + 0.1 * Math.sin(tt * 1.8), 30) : undefined }));
    out.places.push(person(cam, HERO, ELDER_HERO[0], stamp(tt, 1) * 0.5, ELDER_HERO[2],
      { mode: "stand", expr: u < 0.15 ? "smile" : u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 41), headTilt: 0.05 * Math.sin(tt * 1.6) }));
    out.places.push(person(cam, FRIEND, ELDER_FRIEND[0], stamp(tt, 2) * 0.5, ELDER_FRIEND[2],
      { mode: "stand", expr: u < 0.15 ? "grin" : u < 0.55 ? "shock" : "smile", blink: lidAt(tt, 63) }));
    blob(out, ELDER_POS[0], 0, ELDER_POS[2]); blob(out, ELDER_HERO[0], 0, ELDER_HERO[2]); blob(out, ELDER_FRIEND[0], 0, ELDER_FRIEND[2]);
    if (u >= 0.15) out.fx.push({ key: "handElder", cw: 420, ch: 420, draw: drawHand, x: ELDER_POS[0] + 0.44, y: 1.24 + 0.03 * Math.sin(tt * 1.8), z: ELDER_POS[2] + 0.42, w: 0.56, h: 0.56, rot: -0.1 });
    if (u >= 0.55) out.fx.push({ key: "flower", cw: 300, ch: 380, draw: drawFlower, x: ELDER_FRIEND[0] - 0.48, y: 1.02, z: ELDER_FRIEND[2] + 0.36, w: 0.42, h: 0.53, rot: 0.1 });
  }

  if (id === 6) {
    // THE CELEBRATION: the rite is long gone — the
    // grandmother laughs and waves, kids loop the yard
    // at a run, locals dance in place, the duo cheer.
    out.places.push(person(cam, GRANDMA, PARTY_ELDER[0], stamp(tt, 6) * 0.6, PARTY_ELDER[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 97), wave: q(0.55 + 0.4 * Math.sin(tt * 4.4), 30) }));
    out.places.push(person(cam, KEEPER, PARTY_LOCAL1[0], stamp(tt, 3), PARTY_LOCAL1[2],
      { mode: "march", phase: (tt * 2.6) % 1, expr: "grin", blink: lidAt(tt, 87), wave: q(0.5 + 0.4 * Math.sin(tt * 4.4 + 1), 30) }));
    out.places.push(person(cam, LOCAL2, PARTY_LOCAL2[0], stamp(tt, 4), PARTY_LOCAL2[2],
      { mode: "march", phase: (tt * 2.6 + 0.5) % 1, expr: "laugh", blink: lidAt(tt, 92), wave: q(0.5 + 0.4 * Math.sin(tt * 4.4 + 2), 30) }));
    out.places.push(person(cam, HERO, PARTY_HERO[0], stamp(tt, 1) * 0.6, PARTY_HERO[2],
      { mode: "stand", expr: "relief", blink: lidAt(tt, 41), wave: q(0.55 + 0.4 * Math.sin(tt * 4.4 + 0.5), 30) }));
    out.places.push(person(cam, FRIEND, PARTY_FRIEND[0], stamp(tt, 2) * 0.6, PARTY_FRIEND[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.4 * Math.sin(tt * 4.4 + 1.5), 30) }));
    const k1x = 45.2 + 9.4 * ((tt * 0.5) % 1), k2x = 54.6 - 9.4 * ((tt * 0.5 + 0.45) % 1);
    out.places.push(person(cam, KID1, k1x, Math.abs(Math.sin(tt * 9)) * 0.05, -14.6, { mode: "march", phase: (tt * 2.6) % 1, expr: "grin", blink: lidAt(tt, 105) }, 0.72));
    out.places.push(person(cam, KID2, k2x, Math.abs(Math.sin(tt * 9 + 1)) * 0.05, -15.5, { mode: "march", phase: (tt * 2.6 + 0.5) % 1, expr: "laugh", blink: lidAt(tt, 111) }, 0.72));
    blob(out, PARTY_ELDER[0], 0, PARTY_ELDER[2]); blob(out, PARTY_LOCAL1[0], 0, PARTY_LOCAL1[2]); blob(out, PARTY_LOCAL2[0], 0, PARTY_LOCAL2[2]);
    blob(out, PARTY_HERO[0], 0, PARTY_HERO[2]); blob(out, PARTY_FRIEND[0], 0, PARTY_FRIEND[2]);
    blob(out, k1x, 0, -14.6, 0.72); blob(out, k2x, 0, -15.5, 0.72);
  }

  if (id === 7) {
    // FAREWELL + PUNCHLINE: the keeper settles the
    // throne back before the honai; the duo bow to the
    // mummy, then back away waving as the camera pulls
    // out to the shot-1 framing — loop.
    const bow = u < 0.38;
    const back = smooth(clamp01((u - 0.38) / 0.5));
    const hx = 0.7 + (HERO_SPOT[0] - 0.7) * back, hz = -10.7 + (HERO_SPOT[2] + 10.7) * back;
    // FIX ronde 4: friend shot 7 berakhir di x=+0.3, BUKAN FRIEND_SPOT[0]=-0.8.
    // Di v3, friend melintas ke kiri hingga ~17 derajat off-axis di f~1000,
    // di luar half-FOV portrait ~14,3 derajat, jadi hilang di tengah pull-back.
    // Dengan ujung +0,3, sudut off-axis friend maks ~9,5 derajat sepanjang
    // pull-back (tepi kiri ~12 derajat), jadi duo utuh di f~1000. Shot 1
    // tidak disentuh: FRIEND_SPOT global tetap -0,8.
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.8 + (FRIEND_END_X7 - 1.8) * back, fz = -11.2 + (FRIEND_SPOT[2] + 11.2) * back;
    out.places.push(mummyPlace(cam, MUMMY_POS[0], 0.55, MUMMY_POS[2], swayOf(tt), 1.06));
    out.places.push(person(cam, KEEPER, -2.2, stamp(tt, 3) * 0.5, -14.2,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, bow ? 0 : stamp(tt, 1) * 0.6, hz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2) % 1, expr: bow ? "smile_closed" : u > 0.75 ? "laugh" : "smile", blink: lidAt(tt, 41), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, bow ? 0.45 : 0));
    out.places.push(person(cam, FRIEND, fx2, bow ? 0 : stamp(tt, 2) * 0.6, fz,
      { mode: bow ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: bow ? "smile_closed" : u > 0.75 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: u >= 0.7 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, bow ? 0.45 : 0));
    blob(out, MUMMY_POS[0], 0, MUMMY_POS[2], 1.5); blob(out, -2.2, 0, -14.2);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
    wisp(out, MUMMY_POS[0] - 0.4, 1.7, MUMMY_POS[2] + 0.5, tt, 6);
    wisp(out, MUMMY_POS[0] + 0.45, 1.9, MUMMY_POS[2] + 0.5, tt, 7);
  }

  return out;
};
