// The cast of the Bekantan frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — trekking a
// mangrove boardwalk under the bekantan trees,
// pointing up at a male whose 10 cm nose sways over
// his mouth, laughing at the great leaf-fermenting
// belly, cheering the leap and the river swim, and
// kneeling on the jetty as the bekantan glides
// under water away from a crocodile's shadow. The
// GUIDE is a local Kalimantan river guide — green
// field jacket, brown cap. The BEKANTAN are bespoke
// canvas drawings: russet fur, cream pot belly, and
// the male's huge pendulous nose, swaying since
// frame 0. NO claim boards anywhere: the facts ride
// on the VO, the subtitles and the action. Pool
// machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, PERCH_A, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, TREK_HERO, TREK_FRIEND, TREK_GUIDE, PERCH_C, PERCH_C2, DSP_GUIDE, DSP_HERO, DSP_FRIEND, PERCH_D, FED_GUIDE, FED_HERO, FED_FRIEND, PERCH_E, SWIM_Z, SWM_GUIDE, SWM_HERO, SWM_FRIEND, DIVE_POS, DIV_GUIDE, DIV_HERO, DIV_FRIEND } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "bnHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bnFriend" };
// GUIDE: a Kalimantan river guide — green field jacket, brown cap.
const GUIDE: Who = { i: 87, o: { jacket: "#4a7c3a", pants: "#33383f", boots: "#3a2a1c", hat: "cap", cap: "#7a5c33" }, okey: "bnGuide" };

// ---------------- bespoke drawings ----------------
const FUR = "#9a5a30", FUR_D = "#7c4525", BELLY = "#e6d0a4", FACE = "#eec9a0", NOSE = "#d99e6b", NOSE_D = "#c08352";
/** A bekantan SITTING on its branch, front view:
 *  russet fur, a great cream pot belly, long arms,
 *  a tail curling away — and the nose: for the male
 *  (nose=1) a huge pendulous trunk hanging past the
 *  mouth, its tip swung by `sway` (-1..1); females
 *  (nose~0.3) wear a small upturned bump. `baby`
 *  adds a blue-faced infant clinging to the belly.
 *  520x560; feet grip the branch at y~478. */
export const drawBekantan = (sway: number, o: { nose: number; belly: number; baby?: boolean }) => (p: Pen) => {
  const cx = 260;
  // tail curling off to the right along the branch
  p.line([[cx + 88, 430], [cx + 168, 462], [cx + 208, 512], [cx + 178, 540]], FUR_D, 17);
  // back + shoulders
  p.ell(cx, 252, 102, 92, FUR, 8);
  p.ell(cx - 40, 208, 58, 40, "#a86436", 0);
  // long arms hanging down the sides
  p.line([[cx - 88, 268], [cx - 116, 356], [cx - 104, 448]], FUR, 25);
  p.line([[cx + 88, 268], [cx + 116, 356], [cx + 104, 448]], FUR, 25);
  p.ell(cx - 104, 456, 17, 13, FACE, 5);
  p.ell(cx + 104, 456, 17, 13, FACE, 5);
  // legs folded, feet gripping the branch line
  p.line([[cx - 62, 402], [cx - 112, 442], [cx - 88, 478]], FUR_D, 27);
  p.line([[cx + 62, 402], [cx + 112, 442], [cx + 88, 478]], FUR_D, 27);
  p.ell(cx - 80, 482, 24, 11, FACE, 5);
  p.ell(cx + 80, 482, 24, 11, FACE, 5);
  // THE POT BELLY
  p.ell(cx, 356, 100 * o.belly, 108 * o.belly, BELLY, 8);
  p.ell(cx - 30, 316, 40 * o.belly, 30 * o.belly, "#efdfba", 0);
  // head
  p.ell(cx, 148, 74, 70, FUR, 8);
  p.ell(cx - 70, 150, 15, 19, FUR_D, 5);
  p.ell(cx + 70, 150, 15, 19, FUR_D, 5);
  p.ell(cx, 162, 50, 54, FACE, 0);
  // eyes + brows
  p.ell(cx - 27, 148, 8, 10, "#241a12", 0);
  p.ell(cx + 27, 148, 8, 10, "#241a12", 0);
  p.ell(cx - 24, 144, 3, 3.5, "#ffffff", 0);
  p.ell(cx + 30, 144, 3, 3.5, "#ffffff", 0);
  p.stroke([[cx - 40, 128], [cx - 16, 124]], 6, FUR_D);
  p.stroke([[cx + 16, 124], [cx + 40, 128]], 6, FUR_D);
  // THE NOSE
  if (o.nose > 0.6) {
    const tipX = cx + sway * 30, tipY = 168 + 118 * o.nose;
    const midX = cx + sway * 13;
    // a thick tapering trunk: stacked ellipses down the swing path
    p.ell(cx, 168, 27, 24, NOSE, 6);
    p.ell(midX, (168 + tipY) / 2, 25, 34 * o.nose, NOSE, 6);
    p.ell(tipX, tipY, 24, 30, NOSE, 6);
    p.ell(tipX - 6, tipY - 8, 9, 12, "#eab887", 0);
    // nostrils ride at the base, mouth hidden behind the trunk
    p.ell(cx - 13, 158, 6.5, 5, NOSE_D, 0);
    p.ell(cx + 13, 158, 6.5, 5, NOSE_D, 0);
  } else {
    // the female's small upturned nose
    p.ell(cx, 172, 17, 13, NOSE, 5);
    p.ell(cx - 6, 166, 4, 3.5, NOSE_D, 0);
    p.ell(cx + 6, 166, 4, 3.5, NOSE_D, 0);
    p.stroke([[cx - 13, 196], [cx, 201], [cx + 13, 196]], 4.5, "#8a5a34");
  }
  if (o.baby) {
    // the blue-faced infant clinging to the belly
    p.ell(cx + 6, 402, 47, 56, "#cbb490", 6);
    p.ell(cx + 6, 330, 35, 33, "#a86436", 6);
    p.ell(cx + 6, 336, 26, 26, "#8b93cc", 0);
    p.ell(cx - 4, 330, 4.5, 5.5, "#241a12", 0);
    p.ell(cx + 16, 330, 4.5, 5.5, "#241a12", 0);
    p.ell(cx + 6, 344, 8, 6, "#d99e6b", 0);
    p.line([[cx - 30, 372], [cx - 44, 420]], "#a86436", 12);
    p.line([[cx + 42, 372], [cx + 54, 420]], "#a86436", 12);
  }
};
/** The swimmer, side view: head and shoulders above
 *  the surface, the great nose dipping forward over
 *  the water, one arm paddling, the body a pale
 *  shadow under the wavy surface line. 460x220. */
export const drawBekantanSwim = (p: Pen) => {
  // submerged body shadow
  p.ell(215, 168, 150, 42, "rgba(122,74,40,0.45)", 0);
  p.line([[110, 160], [52, 188]], "rgba(122,74,40,0.45)", 20, false);
  // shoulders + back above the line
  p.ell(238, 104, 92, 44, FUR, 7);
  // paddling arm
  p.line([[196, 116], [150, 148], [176, 168]], FUR_D, 20);
  // head in profile, facing right
  p.ell(322, 82, 47, 43, FUR, 7);
  p.ell(338, 90, 34, 33, FACE, 0);
  p.ell(330, 76, 6, 7.5, "#241a12", 0);
  p.ell(300, 84, 10, 12, FUR_D, 4);
  // the nose hangs forward over the water
  p.ell(366, 96, 15, 26, NOSE, 5);
  p.ell(372, 116, 13, 15, NOSE, 5);
  p.ell(361, 84, 4.5, 3.5, NOSE_D, 0);
  // surface wavelets across the card
  for (let i = 0; i < 5; i++) p.stroke([[18 + i * 88, 138], [48 + i * 88, 130], [78 + i * 88, 138]], 5, "rgba(235,250,255,0.8)");
  for (let i = 0; i < 4; i++) p.ell(120 + i * 60, 118 + (i % 2) * 8, 6, 8, "rgba(240,252,255,0.85)", 0);
};
/** The diver, side view under water: body stretched
 *  in a glide, arms swept back, webbed feet trailing,
 *  tail streaming, bubbles rising off the fur; a
 *  green watery wash lies over the whole card.
 *  560x260. cyc animates the bubble column. */
export const drawBekantanDive = (cyc: number) => (p: Pen) => {
  // tail streaming behind (left)
  p.line([[120, 128], [64, 112], [26, 128]], FUR_D, 14, false);
  // body stretched horizontal
  p.ell(238, 130, 128, 47, FUR, 7);
  p.ell(238, 148, 108, 32, BELLY, 0);
  // legs trailing with webbed feet
  p.line([[128, 142], [76, 158], [44, 150]], FUR_D, 18, false);
  p.poly([[44, 150], [16, 138], [20, 162], [46, 164]], FACE, 4);
  // arm swept along the body
  p.line([[300, 148], [238, 168], [196, 160]], FUR_D, 17, false);
  // head + nose pointing the way (right)
  p.ell(392, 118, 48, 44, FUR, 7);
  p.ell(408, 126, 35, 34, FACE, 0);
  p.ell(402, 110, 6, 7.5, "#241a12", 0);
  p.ell(446, 128, 14, 25, NOSE, 5);
  p.ell(452, 146, 12, 14, NOSE, 5);
  // bubbles rising off the back
  for (let i = 0; i < 7; i++) {
    const bx = 190 + i * 34, by = 74 - ((cyc * 3 + i * 0.37) % 1) * 44, br = 4 + (i % 3) * 2.5;
    p.ell(bx, by, br, br, "rgba(235,250,255,0.75)", 0);
  }
  // the watery wash
  p.poly([[0, 0], [560, 0], [560, 260], [0, 260]], "rgba(64,125,105,0.20)", 0);
};
/** A crocodile's shadow sliding under the surface:
 *  a long dark low shape, ridged back, blunt snout.
 *  640x150, soft alpha — a threat, not a portrait. */
export const drawCroc = (p: Pen) => {
  const C = "rgba(18,38,32,0.55)";
  p.poly([[30, 92], [150, 66], [330, 58], [520, 66], [612, 84], [614, 100], [520, 104], [330, 108], [150, 106], [34, 104]], C, 0);
  for (let i = 0; i < 7; i++) p.poly([[170 + i * 52, 62], [186 + i * 52, 44], [202 + i * 52, 62]], C, 0);
  p.ell(566, 70, 10, 7, C, 0);
  p.ell(596, 72, 9, 6, C, 0);
  p.poly([[30, 92], [4, 80], [10, 100], [34, 104]], C, 0);
};
/** A bunch of mangrove leaves, held and munched.
 *  200x180. */
export const drawLeaves = (p: Pen) => {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, x = 100 + Math.cos(a) * 42, y = 92 + Math.sin(a) * 36;
    p.ell(x, y, 30, 15, i % 2 ? "#4d8a3d" : "#5da24a", 4, 0, 360, a * 40);
  }
  p.ell(100, 92, 26, 20, "#67b356", 4);
};
/** A burst of river droplets; cyc in 0..1. 240x240, soft. */
export const drawSplash = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI - Math.PI * 0.06;
    const d = (26 + (i % 4) * 17) * (0.4 + cyc);
    const x = 120 + Math.cos(a + Math.PI) * d * -1, y = 208 - Math.sin(a) * d * 1.5 + cyc * cyc * 60;
    const r = Math.max(2, 9 * (1 - cyc * 0.7));
    p.ell(x, y, r, r * 1.25, `rgba(228,246,238,${(0.85 * (1 - cyc * 0.6)).toFixed(3)})`, 0);
  }
  p.ell(120, 214, 74 + cyc * 30, 13, `rgba(228,246,238,${(0.5 * (1 - cyc)).toFixed(3)})`, 0);
};
/** Expanding ripple rings on the river; cyc 0..1.
 *  300x300, flat, soft. */
export const drawRipple = (cyc: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (cyc + i / 3) % 1;
    p.ell(150, 150, 20 + u * 120, (20 + u * 120) * 0.36, `rgba(235,250,255,${(0.55 * (1 - u)).toFixed(3)})`, 5);
  }
};
const splash = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.9 + seed * 0.37) % 1;
  const w = 0.8 * big;
  out.fx.push({ key: `splash|${q(cyc, 14)}`, cw: 240, ch: 240, draw: drawSplash(q(cyc, 14)), x, y: 0.55, z, w, h: w, soft: true });
};
const ripple = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1) => {
  const cyc = (tt * 0.45 + seed * 0.31) % 1;
  const w = 1.7 * big;
  out.fx.push({ key: `ripple|${q(cyc, 16)}`, cw: 300, ch: 300, draw: drawRipple(q(cyc, 16)), x, y: 0.06, z, w, h: w * 0.4, flat: true, soft: true });
};
/** a sitting bekantan on its perch: yBase is the
 *  branch height; the card's feet line (478/560)
 *  sits on it. swayPhase offsets the nose swing. */
const bek = (out: Stage, x: number, yBase: number, z: number, tt: number, o: { nose: number; belly: number; baby?: boolean; scale?: number; swayPh?: number; swayAmp?: number }) => {
  const sc = o.scale ?? 1;
  const h = 2.3 * sc, w = h * (520 / 560);
  const sway = q(Math.sin(tt * 1.7 + (o.swayPh ?? 0)) * (o.swayAmp ?? 0.85), 20);
  out.fx.push({
    key: `bek|${o.nose}|${o.belly}|${o.baby ? 1 : 0}|${sway}`, cw: 520, ch: 560,
    draw: drawBekantan(sway, o), x, y: yBase + h * 0.355, z, w, h,
  });
  blob(out, x, yBase - 0.02, z + 0.3, sc * 0.9, 0.7);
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
    // HOOK: the bekantan himself fills the upper
    // frame on his branch, the giant nose swaying
    // since frame 0; the duo march in below, stop,
    // and gape UP at him; the guide points up.
    const arr = smooth(clamp01(u / 0.45));
    const hz = -5.2 + (HERO_SPOT[2] + 5.2) * arr, fz = -5.8 + (FRIEND_SPOT[2] + 5.8) * arr;
    const moving = u < 0.45;
    bek(out, PERCH_A[0], PERCH_A[1], PERCH_A[2], tt, { nose: 1, belly: 1.05, scale: 1.3, swayPh: 0.4 });
    bek(out, -8.6, 2.6, -13.5, tt, { nose: 0.3, belly: 0.9, scale: 0.8, swayPh: 2.2 });
    bek(out, 9.8, 3.0, -14.5, tt, { nose: 1, belly: 1, scale: 0.85, swayPh: 4.0 });
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], GUIDE_POS[1] + stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.42 * Math.sin(tt * 3.4), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], moving ? stamp(tt, 1) : stamp(tt, 1) * 0.6, hz,
      { mode: moving ? "march" : "stand", phase: ph, expr: u < 0.45 ? "nervous" : u < 0.7 ? "shock" : "grin", blink: lidAt(tt, 41), wave: u >= 0.5 ? q(0.55 + 0.2 * Math.sin(tt * 2.2), 30) : undefined }, 1, u >= 0.45 ? -0.16 : 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], moving ? stamp(tt, 2) : stamp(tt, 2) * 0.6, fz,
      { mode: moving ? "march" : "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "nervous" : u < 0.7 ? "shock" : "laugh", blink: lidAt(tt, 63) }, 1, u >= 0.45 ? -0.16 : 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, hz); blob(out, FRIEND_SPOT[0], 0, fz);
  }

  if (id === 2) {
    // THE TROOP PANORAMA: the trio treks the
    // boardwalk while bekantan sit in the far-bank
    // trees — one male swaying, females watching —
    // tails curling, leaves drifting down.
    const hx = TREK_HERO[0] - 1.1 + 2.2 * u, fx2 = TREK_FRIEND[0] - 1.1 + 2.2 * u, kx = TREK_GUIDE[0] - 1.1 + 2.2 * u;
    bek(out, -32.5, 3.3, -13.0, tt, { nose: 1, belly: 1, scale: 0.95, swayPh: 1.1 });
    bek(out, -26.0, 3.9, -14.0, tt, { nose: 0.3, belly: 0.9, baby: true, scale: 0.85, swayPh: 3.0 });
    bek(out, -19.5, 3.1, -13.0, tt, { nose: 1, belly: 1.1, scale: 0.9, swayPh: 5.2 });
    out.places.push(person(cam, GUIDE, kx, TREK_GUIDE[1] + stamp(tt, 3), TREK_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87) }));
    out.places.push(person(cam, HERO, hx, TREK_HERO[1] + stamp(tt, 1), TREK_HERO[2], { mode: "march", phase: ph, expr: "neutral", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, TREK_FRIEND[1] + stamp(tt, 2), TREK_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, kx, TREK_GUIDE[1], TREK_GUIDE[2]); blob(out, hx, TREK_HERO[1], TREK_HERO[2]); blob(out, fx2, TREK_FRIEND[1], TREK_FRIEND[2]);
  }

  if (id === 3) {
    // THE DISPLAY: the male sways his great nose on
    // the high branch; two females edge along the
    // lower branch toward him; the trio below point
    // up — the friend measures his own nose.
    const edge = smooth(clamp01((u - 0.15) / 0.6));
    bek(out, PERCH_C[0], PERCH_C[1], PERCH_C[2], tt, { nose: 1, belly: 1.05, scale: 1.15, swayPh: 0.8, swayAmp: 1 });
    bek(out, PERCH_C2[0] + 1.3 - 1.1 * edge, PERCH_C2[1], PERCH_C2[2], tt, { nose: 0.3, belly: 0.9, scale: 0.8, swayPh: 2.6 });
    bek(out, PERCH_C2[0] - 1.5 + 0.7 * edge, PERCH_C2[1] - 0.15, PERCH_C2[2] - 0.4, tt, { nose: 0.3, belly: 0.85, scale: 0.75, swayPh: 4.4 });
    out.places.push(person(cam, GUIDE, DSP_GUIDE[0], stamp(tt, 3) * 0.5, DSP_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.44 * Math.sin(tt * 3.8), 30) }));
    out.places.push(person(cam, HERO, DSP_HERO[0], stamp(tt, 1) * 0.5, DSP_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.35 * Math.sin(tt * 3.1), 30) }, 1, -0.14));
    out.places.push(person(cam, FRIEND, DSP_FRIEND[0], stamp(tt, 2) * 0.5, DSP_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.4 * Math.sin(tt * 3.1 + 1), 30) }, 1, -0.14));
    blob(out, DSP_GUIDE[0], 0, DSP_GUIDE[2]); blob(out, DSP_HERO[0], 0, DSP_HERO[2]); blob(out, DSP_FRIEND[0], 0, DSP_FRIEND[2]);
  }

  if (id === 4) {
    // THE BELLY: low over the bank the bekantan
    // stuffs leaf after leaf into his mouth, his
    // fermentation belly round and proud; the duo
    // pat their own bellies, the guide nods wisely.
    const munch = 0.5 + 0.5 * Math.sin(tt * 5.2);
    bek(out, PERCH_D[0], PERCH_D[1], PERCH_D[2], tt, { nose: 1, belly: 1.4, scale: 1.05, swayPh: 1.9, swayAmp: 0.5 });
    out.fx.push({ key: "leaves", cw: 200, ch: 180, draw: drawLeaves, x: PERCH_D[0] - 0.55, y: PERCH_D[1] + 1.05 + munch * 0.22, z: PERCH_D[2] + 0.55, w: 0.55, h: 0.5 });
    out.places.push(person(cam, GUIDE, FED_GUIDE[0], stamp(tt, 3) * 0.5, FED_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.3 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, FED_HERO[0], stamp(tt, 1) * 0.5, FED_HERO[2],
      { mode: "stand", expr: u < 0.35 ? "nervous" : u > 0.7 ? "laugh" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, -0.1));
    out.places.push(person(cam, FRIEND, FED_FRIEND[0], stamp(tt, 2) * 0.5, FED_FRIEND[2],
      { mode: "stand", expr: u < 0.35 ? "nervous" : u > 0.7 ? "laugh" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.4 + 1), 30) }, 1, -0.1));
    blob(out, FED_GUIDE[0], 0, FED_GUIDE[2]); blob(out, FED_HERO[0], 0, FED_HERO[2]); blob(out, FED_FRIEND[0], 0, FED_FRIEND[2]);
  }

  if (id === 5) {
    // THE SWIM: the bekantan crouches on his branch
    // over the water, LEAPS in an arc, splashes down
    // and swims the river — head and great nose
    // above the surface, ripples trailing; the trio
    // at the bank cheer him across.
    if (u < 0.30) {
      bek(out, PERCH_E[0], PERCH_E[1], PERCH_E[2], tt, { nose: 1, belly: 1, scale: 1.0, swayPh: 2.8, swayAmp: 0.4 });
    } else if (u < 0.46) {
      const lu = clamp01((u - 0.30) / 0.16);
      const lx = PERCH_E[0] + 1.3 * lu, ly = PERCH_E[1] + 0.85 - lu * lu * (PERCH_E[1] + 0.6);
      const cyc = q(lu, 12);
      out.fx.push({ key: `dive|${cyc}`, cw: 560, ch: 260, draw: drawBekantanDive(0), x: lx, y: ly + 1.0, z: PERCH_E[2] - 0.6, w: 2.2, h: 1.02, rot: -0.45 * Math.sin(lu * Math.PI) });
    } else {
      const sx = 75.6 + 6.4 * clamp01((u - 0.46) / 0.54);
      out.fx.push({ key: "swim", cw: 460, ch: 220, draw: drawBekantanSwim, x: sx, y: 0.28 + 0.03 * Math.sin(tt * 2.6), z: SWIM_Z, w: 2.0, h: 0.96 });
      ripple(out, sx - 0.9, SWIM_Z + 0.4, tt, 3, 1.0);
      ripple(out, sx - 1.9, SWIM_Z + 0.5, tt + 0.7, 5, 0.8);
      if (u < 0.56) splash(out, 76.2, SWIM_Z + 0.7, tt, 2, 1.2);
    }
    out.places.push(person(cam, GUIDE, SWM_GUIDE[0], stamp(tt, 3) * 0.5, SWM_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.35 * Math.sin(tt * 3.0), 30) }));
    out.places.push(person(cam, HERO, SWM_HERO[0], stamp(tt, 1) * 0.5, SWM_HERO[2],
      { mode: "stand", expr: u < 0.3 ? "nervous" : u < 0.46 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.55 + 0.4 * Math.sin(tt * 3.6 + 1), 30) }));
    out.places.push(person(cam, FRIEND, SWM_FRIEND[0], stamp(tt, 2) * 0.5, SWM_FRIEND[2],
      { mode: "stand", expr: u < 0.3 ? "nervous" : u < 0.46 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.4 * Math.sin(tt * 3.6 + 2), 30) }));
    blob(out, SWM_GUIDE[0], 0, SWM_GUIDE[2]); blob(out, SWM_HERO[0], 0, SWM_HERO[2]); blob(out, SWM_FRIEND[0], 0, SWM_FRIEND[2]);
  }

  if (id === 6) {
    // RE-HOOK: THE DIVE — under the surface the
    // bekantan glides the river trailing bubbles;
    // far behind him a crocodile's shadow slides
    // along and turns away; the trio kneel on the
    // jetty, staring down into the green water.
    const gx = DIVE_POS[0] - 2.6 + 5.2 * u;
    const cyc = q((tt * 0.5) % 1, 16);
    out.fx.push({ key: `dive|${cyc}`, cw: 560, ch: 260, draw: drawBekantanDive(cyc), x: gx, y: 0.42 + 0.05 * Math.sin(tt * 1.8), z: DIVE_POS[2], w: 2.6, h: 1.21, rot: 0.05 * Math.sin(tt * 1.8) });
    out.fx.push({ key: "croc", cw: 640, ch: 150, draw: drawCroc, x: DIVE_POS[0] - 7 + 13 * u, y: 0.16, z: DIVE_POS[2] - 6.5, w: 5.6, h: 1.31, soft: true });
    ripple(out, gx - 0.6, DIVE_POS[2] + 1.2, tt, 7, 1.2);
    ripple(out, gx + 1.2, DIVE_POS[2] + 1.5, tt + 0.5, 8, 0.9);
    out.places.push(person(cam, GUIDE, DIV_GUIDE[0], DIV_GUIDE[1] + stamp(tt, 3) * 0.4, DIV_GUIDE[2],
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.25 * Math.sin(tt * 2.0), 30) }, 1, 0.3));
    out.places.push(person(cam, HERO, DIV_HERO[0], DIV_HERO[1], DIV_HERO[2],
      { mode: "stand", expr: u < 0.45 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.55 + 0.25 * Math.sin(tt * 2.8 + 1), 30) }, 1, 0.34));
    out.places.push(person(cam, FRIEND, DIV_FRIEND[0], DIV_FRIEND[1], DIV_FRIEND[2],
      { mode: "stand", expr: u < 0.45 ? "shock" : "grin", blink: lidAt(tt, 63), wave: q(0.55 + 0.25 * Math.sin(tt * 2.8 + 2), 30) }, 1, 0.34));
    blob(out, DIV_GUIDE[0], DIV_GUIDE[1], DIV_GUIDE[2]); blob(out, DIV_HERO[0], DIV_HERO[1], DIV_HERO[2]); blob(out, DIV_FRIEND[0], DIV_FRIEND[1], DIV_FRIEND[2]);
  }

  if (id === 7) {
    // TWIST + PUNCHLINE: the blue-faced baby — the
    // mother holds her blue-faced infant on the big
    // branch while the great male sways his nose on
    // a side branch; below, the duo march back to
    // their spots and wave as the camera pulls out
    // to the shot-1 framing — loop.
    const back = smooth(clamp01((u - 0.3) / 0.5));
    const hx = -0.7 + (HERO_SPOT[0] + 0.7) * back, hz = -6.4 + (HERO_SPOT[2] + 6.4) * back;
    // the friend ends at x=+0.3, NOT FRIEND_SPOT[0]
    // — mid pull-back the friend must stay inside
    // the portrait half-FOV (~14.3 deg); at +0.3 the
    // max off-axis is ~9.5 deg, so the duo stay whole
    const FRIEND_END_X7 = 0.3;
    const fx2 = 1.6 + (FRIEND_END_X7 - 1.6) * back, fz = -6.9 + (FRIEND_SPOT[2] + 6.9) * back;
    bek(out, PERCH_A[0] - 0.5, PERCH_A[1], PERCH_A[2], tt, { nose: 0.3, belly: 0.95, baby: true, scale: 1.15, swayPh: 1.4, swayAmp: 0.4 });
    bek(out, PERCH_A[0] + 3.6, PERCH_A[1] + 0.5, PERCH_A[2] - 0.6, tt, { nose: 1, belly: 1.05, scale: 1.2, swayPh: 0.4 });
    out.places.push(person(cam, GUIDE, -2.2, stamp(tt, 3) * 0.5, -3.6,
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.45 + 0.3 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, hx, stamp(tt, 1) * 0.6, hz,
      { mode: u < 0.3 ? "stand" : "march", phase: (tt * 1.2) % 1, expr: u < 0.3 ? "grin" : u > 0.7 ? "laugh" : "smile", blink: lidAt(tt, 41), wave: u >= 0.65 ? q(0.55 + 0.4 * Math.sin(tt * 4), 30) : undefined }, 1, u < 0.3 ? -0.16 : 0));
    out.places.push(person(cam, FRIEND, fx2, stamp(tt, 2) * 0.6, fz,
      { mode: u < 0.3 ? "stand" : "march", phase: (tt * 1.2 + 0.5) % 1, expr: u < 0.3 ? "grin" : u > 0.7 ? "laugh" : "smile", blink: lidAt(tt, 63), wave: u >= 0.65 ? q(0.55 + 0.4 * Math.sin(tt * 4 + 1), 30) : undefined }, 1, u < 0.3 ? -0.16 : 0));
    blob(out, -2.2, 0, -3.6);
    blob(out, hx, 0, hz); blob(out, fx2, 0, fz);
  }

  return out;
};
