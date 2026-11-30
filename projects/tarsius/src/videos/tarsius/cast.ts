// The cast of the Tarsius frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — gaping up
// at the giant tarsius, walking the dusk path
// behind the ranger's lantern, watching the fixed
// giant eyes, recoiling when the head swivels 180
// degrees, and tracking the five-metre leap. The
// GUIDE is a forest ranger — green shirt, straw
// cap — who leads the walk. The TARSIUS itself is
// a bespoke drawing: enormous round eyes (bigger
// than its brain), huge rotating ears, long
// padded fingers and toes, a long thin tail.
// NO claim boards anywhere: the facts ride on the
// VO, the subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards shaded
// by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, TAR_A, GUIDE_POS, HERO_SPOT, FRIEND_SPOT, PB_GUIDE, PB_HERO, PB_FRIEND, PB_TAR, TAR_C, CC_GUIDE, CC_HERO, CC_FRIEND, TAR_D, TD_GUIDE, TD_HERO, TD_FRIEND, TAR_E, BEETLE_E, EE_GUIDE, EE_HERO, EE_FRIEND, LEAP_FROM, LEAP_TO, MOTH_F, LF_GUIDE, LF_HERO, LF_FRIEND } from "./story";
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
let LNAME: LightName = "golden";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "tsHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "tsFriend" };
// GUIDE: a forest ranger — green field shirt, straw cap, carries the lantern.
const GUIDE: Who = { i: 87, o: { jacket: "#3f7a4e", pants: "#5a5142", boots: "#3a2a1c", hat: "cap", cap: "#c9b458" }, okey: "tsGuide" };

// ---------------- bespoke drawings ----------------
const FUR = "#8a6a4e", FUR_D = "#74563c", FUR_B = "#6b4e33", BELLY = "#cdb69c", FACE = "#dec7a6", INNER_EAR = "#d9a08a";

/** THE TARSIUS, clinging upright in the 600x1000
 *  design space (base at y≈965): a long thin tail
 *  curling behind, long hind feet with toe pads,
 *  a small round furry body, arms raised gripping
 *  the trunk, and a huge round head — two ENORMOUS
 *  eyes (each wider than the brain behind them),
 *  two great ears that rotate (earL/earR, radians
 *  of extra tip), a tiny nose and mouth.
 *  head: 2 = face front, 1 = mid-turn profile
 *  squeeze, 0 = back of the head (the body can
 *  independently be front or back: backBody). */
export const drawTarsius = (o: { head: 0 | 1 | 2; backBody: boolean; earL: number; earR: number; blink: boolean }) => (p: Pen) => {
  const fur = o.backBody ? FUR_B : FUR, furD = o.backBody ? "#5d422a" : FUR_D;
  // tail: long, thin, curling down behind the feet
  p.line([[322, 780], [398, 872], [440, 950], [458, 902]], furD, 15);
  p.dot(458, 902, 9, furD);
  // hind legs + the famous long feet with toe pads
  p.line([[252, 742], [224, 892]], fur, 19);
  p.line([[348, 742], [376, 892]], fur, 19);
  p.ell(212, 936, 66, 16, fur, 4, 0, 360, -0.06);
  p.ell(388, 936, 66, 16, fur, 4, 0, 360, 0.06);
  for (let i = 0; i < 4; i++) {
    p.dot(168 + i * 27, 924, 10.5, FACE);
    p.dot(344 + i * 27, 924, 10.5, FACE);
  }
  // body: small round pot of fur
  p.ell(300, 636, 110, 158, fur, 6);
  if (!o.backBody) {
    p.ell(300, 664, 76, 114, BELLY, 0);
    p.arc(238, 560, 30, 60, 80, 190, 3, furD);
    p.arc(362, 560, 30, 60, -10, 100, 3, furD);
  } else {
    p.arc(300, 520, 12, 130, -30, 210, 3.5, furD);
    p.arc(262, 640, 26, 70, 70, 200, 3, furD);
    p.arc(338, 640, 26, 70, -20, 110, 3, furD);
  }
  // arms raised, gripping the trunk above:
  // long thin fingers fanned, round pads at tips
  p.line([[238, 522], [200, 306]], fur, 16);
  p.line([[362, 522], [400, 306]], fur, 16);
  for (const sx of [-1, 1]) {
    const hx = 300 + sx * 100, hy = 296;
    for (let i = -1; i <= 1; i++) {
      const fx = hx + i * 21, fy = hy - 34 - Math.abs(i) * -6;
      p.line([[hx, hy], [fx, fy + 12]], fur, 7);
      p.dot(fx, fy, 10, FACE);
    }
    p.dot(hx, hy + 2, 11, FACE);
  }
  // ---- the head ----
  const cy = 296;
  if (o.head === 0) {
    // back of the head: plain fur dome, ear backs,
    // a faint centre parting — NO face at all
    p.ell(163, 258, 52, 82, furD, 5, 0, 360, -0.34 + o.earL);
    p.ell(437, 258, 52, 82, furD, 5, 0, 360, 0.34 + o.earR);
    p.ell(300, cy, 124, 118, fur, 6);
    p.arc(300, cy - 30, 8, 74, -40, 220, 3.5, furD);
    p.arc(258, cy + 26, 30, 44, 60, 210, 3, furD);
    p.arc(342, cy + 26, 30, 44, -30, 120, 3, furD);
    return;
  }
  // ears: great rounded shells, pink inside,
  // rotating on their base by earL / earR
  p.ell(163, 258, 54, 84, fur, 5, 0, 360, -0.34 + o.earL);
  p.ell(163, 262, 33, 58, INNER_EAR, 0, 0, 360, -0.34 + o.earL);
  p.ell(437, 258, 54, 84, fur, 5, 0, 360, 0.34 + o.earR);
  p.ell(437, 262, 33, 58, INNER_EAR, 0, 0, 360, 0.34 + o.earR);
  if (o.head === 1) {
    // mid-turn: the head squeezed in profile —
    // one giant eye swinging into view
    p.ell(300, cy, 74, 116, fur, 6);
    p.ell(292, cy + 24, 52, 80, FACE, 0);
    p.ell(282, cy, 47, 52, "#3a2415", 5);
    p.ell(282, cy, 38, 42, "#7a4a1e", 0);
    p.dot(282, cy, 19, "#120a06");
    p.dot(268, cy - 16, 8, "#ffffff");
    p.ell(322, cy + 66, 8, 6, "#8a4a3a", 0);
    return;
  }
  // face front: the full stare
  p.ell(300, cy, 124, 118, fur, 6);
  p.ell(300, cy + 26, 94, 86, FACE, 0);
  // THE EYES: each ~114 units wide on a 248-wide
  // head — together wider than the brain case
  for (const sx of [-1, 1]) {
    const ex = 300 + sx * 58;
    if (o.blink) {
      p.arc(ex, cy + 4, 44, 30, 15, 165, 6, INK);
      continue;
    }
    p.ell(ex, cy, 57, 59, "#3a2415", 5);
    p.ell(ex, cy, 46, 48, "#7a4a1e", 0);
    p.ell(ex, cy + 2, 34, 36, "#9c6224", 0);
    p.dot(ex, cy + 2, 21, "#120a06");
    p.dot(ex - 15, cy - 17, 10, "#ffffff");
    p.dot(ex + 13, cy + 15, 5, "#ffffff");
    p.arc(ex, cy - 66, 40, 14, 200, 330, 4, furD);
  }
  // tiny nose + mouth under the stare
  p.ell(300, cy + 72, 11, 8, "#8a4a3a", 0);
  p.dot(296, cy + 71, 2.2, "#5d2c20"); p.dot(304, cy + 71, 2.2, "#5d2c20");
  p.arc(300, cy + 84, 17, 11, 25, 155, 3.5);
};

/** THE TARSIUS MID-LEAP, in the 600x1000 design
 *  space: body stretched horizontal, hind legs
 *  kicked back, tail streaming, arms reaching
 *  forward-down to snatch, head up with the giant
 *  eyes locked on the target. */
export const drawTarsiusLeap = (p: Pen) => {
  // streaming tail
  p.line([[168, 520], [96, 486], [38, 500]], FUR_D, 14);
  // kicked-back hind legs + long feet
  p.line([[216, 556], [104, 636]], FUR, 18);
  p.line([[238, 580], [140, 676]], FUR, 18);
  p.ell(84, 652, 56, 14, FUR, 4, 0, 360, 0.5);
  p.ell(122, 692, 56, 14, FUR, 4, 0, 360, 0.35);
  // stretched body
  p.ell(300, 512, 152, 96, FUR, 6, 0, 360, -0.13);
  p.ell(316, 528, 104, 62, BELLY, 0, 0, 360, -0.13);
  // reaching arms, fingers spread to snatch
  p.line([[408, 548], [508, 622]], FUR, 15);
  p.line([[388, 574], [470, 664]], FUR, 15);
  for (let i = -1; i <= 1; i++) {
    p.line([[512, 626], [540 + i * 14, 652 - Math.abs(i) * 4]], FUR, 6);
    p.dot(542 + i * 14, 654 - Math.abs(i) * 4, 8.5, FACE);
  }
  p.dot(512, 628, 10, FACE);
  // ears swept back by the rush of air
  p.ell(392, 356, 50, 76, FUR, 5, 0, 360, -0.95);
  p.ell(396, 360, 30, 52, INNER_EAR, 0, 0, 360, -0.95);
  p.ell(520, 366, 48, 72, FUR, 5, 0, 360, 1.05);
  // head up, eyes locked forward-down
  p.ell(458, 428, 112, 104, FUR, 6);
  p.ell(458, 448, 84, 74, FACE, 0);
  for (const [ex, ey] of [[412, 424], [498, 418]] as const) {
    p.ell(ex, ey, 51, 52, "#3a2415", 5);
    p.ell(ex, ey, 41, 42, "#7a4a1e", 0);
    p.dot(ex + 4, ey + 6, 19, "#120a06");
    p.dot(ex - 12, ey - 14, 9, "#ffffff");
  }
  p.ell(460, 492, 10, 7, "#8a4a3a", 0);
  p.dot(460, 516, 7, "#5a1e28"); // small open mouth of effort
};

/** The ranger's storm lantern: a warm glowing
 *  glass box in a dark frame with a handle.
 *  120x180. */
export const drawLantern = (p: Pen) => {
  p.arc(60, 26, 26, 20, 180, 360, 7, "#2e3440");
  p.poly([[34, 26], [86, 26], [92, 44], [28, 44]], "#2e3440", 4);
  p.poly([[36, 48], [84, 48], [84, 138], [36, 138]], "rgba(255,214,130,0.92)", 4);
  p.ell(60, 100, 13, 22, "#fff3c4", 0);
  p.ell(60, 106, 7, 13, "#ffb84d", 0);
  p.line([[40, 54], [40, 130]], "rgba(255,255,255,0.55)", 4, false);
  p.poly([[28, 138], [92, 138], [86, 156], [34, 156]], "#2e3440", 4);
};

/** A big jungle leaf with a beetle on it: the
 *  beetle's legs wiggle with ph (0..1 quantized).
 *  260x200. */
export const drawBeetleLeaf = (ph: number) => (p: Pen) => {
  const wig = Math.sin(ph * Math.PI * 4) * 5;
  // the leaf: a broad pointed oval, veined
  p.poly([[18, 168], [30, 84], [96, 30], [186, 18], [244, 44], [238, 118], [168, 172], [84, 182]], "#4d8038", 6);
  p.line([[30, 160], [228, 52]], "#3a6628", 5, false);
  p.line([[84, 118], [76, 66]], "#3a6628", 3.5, false);
  p.line([[128, 94], [128, 44]], "#3a6628", 3.5, false);
  p.line([[172, 72], [182, 30]], "#3a6628", 3.5, false);
  // the beetle: glossy black-brown dome, head,
  // six legs, two antennae
  const bx = 150, by = 92;
  for (const s of [-1, 1]) {
    p.line([[bx - 16, by + 6], [bx - 34, by + 22 + (s > 0 ? wig : -wig)]], "#241a12", 5);
    p.line([[bx + 2, by + 12], [bx - 6 + s * 4, by + 32 - wig * s]], "#241a12", 5);
    p.line([[bx + 18, by + 4], [bx + 36, by + 18 + (s > 0 ? -wig : wig)]], "#241a12", 5);
  }
  p.ell(bx, by, 30, 24, "#33241a", 4, 0, 360, -0.5);
  p.ell(bx - 6, by - 4, 17, 12, "#57402a", 0, 0, 360, -0.5);
  p.ell(bx + 26, by - 16, 12, 10, "#241a12", 3, 0, 360, -0.5);
  p.line([[bx + 32, by - 22], [bx + 48, by - 36 + wig]], "#241a12", 3.5);
  p.line([[bx + 28, by - 26], [bx + 38, by - 44 - wig]], "#241a12", 3.5);
  p.dot(bx + 30, by - 18, 2.6, "#d8e8f0");
};

/** A moth on the wing: two pale wings flapping
 *  with ph (0..1), a small fuzzy body. 200x160. */
export const drawMoth = (ph: number) => (p: Pen) => {
  const flap = 0.25 + 0.55 * Math.abs(Math.sin(ph * Math.PI * 2));
  for (const s of [-1, 1]) {
    p.ell(100 + s * 34, 74 - flap * 22, 36, 20 - flap * 6, "#f2e6c8", 3.5, 0, 360, s * (-0.5 + flap * 0.55));
    p.ell(100 + s * 26, 96 - flap * 8, 26, 14, "#e3d0a4", 3, 0, 360, s * 0.3);
  }
  p.ell(100, 88, 11, 24, "#8a7350", 3);
  p.dot(100, 62, 6.5, "#6b5638");
  p.line([[96, 58], [84, 40]], "#6b5638", 3);
  p.line([[104, 58], [116, 40]], "#6b5638", 3);
};

/** Ultrasound rings shimmering through the air:
 *  three concentric arcs expanding with ph.
 *  240x240, soft. */
export const drawRings = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (ph + i / 3) % 1;
    const r = 22 + u * 88;
    const a = (0.75 * (1 - u)).toFixed(3);
    p.arc(120, 120, r, r, -55, 125, 5, `rgba(190,240,255,${a})`);
    p.arc(120, 120, r, r, 125, 235, 5, `rgba(190,240,255,${(Number(a) * 0.6).toFixed(3)})`);
  }
};

/** Golden-green firefly sparkles drifting around
 *  the tarsius: tiny star motes, phase 0..1.
 *  240x240, soft. */
export const drawSparkleFire = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 3 === 0 ? "255,246,205" : "214,244,150";
    p.ell(x, y, r, r, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.1, y], [x + r * 2.1, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 2.1], [x, y + r * 2.1]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
const sparkleFire = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.35 + seed * 0.23) % 1, 20);
  const w = 2.6 * big;
  out.fx.push({ key: `sparkF|${ph}`, cw: 240, ch: 240, draw: drawSparkleFire(ph), x, y, z, w, h: w, soft: true });
};
/** a tarsius place: clinging pose, head state and
 *  ear angles quantized into the pool key */
const tarsius = (cam: CamInfo, x: number, y: number, z: number, tt: number, o: { head: 0 | 1 | 2; backBody?: boolean; earL?: number; earR?: number; scale?: number; roll?: number; pitch?: number }): Place => {
  const sc = o.scale ?? 1;
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.1 * sc, z)) / sc;
  const [w, h, k] = tier(d);
  const earL = q(o.earL ?? 0, 24), earR = q(o.earR ?? 0, 24);
  const blink = lidAt(tt, 7) > 0.5 && o.head === 2;
  const key = `T|${o.head}|${o.backBody ? 1 : 0}|${earL}|${earR}|${blink ? 1 : 0}`;
  return { key, x, y, z, scale: sc, roll: o.roll, pitch: o.pitch, draw: drawTarsius({ head: o.head, backBody: !!o.backBody, earL, earR, blink }), size: [w, h, k] };
};
const tarsiusLeap = (cam: CamInfo, x: number, y: number, z: number, scale = 1, pitch = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale;
  const [w, h, k] = tier(d);
  return { key: "T|leap", x, y, z, scale, pitch, draw: drawTarsiusLeap, size: [w, h, k] };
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
  const earWig = 0.10 * Math.sin(tt * 1.7); // the great ears never rest

  if (id === 1) {
    // HOOK: the GIANT tarsius fills the upper
    // frame — clinging to the near trunk, its
    // enormous eyes staring down camera, its head
    // already swivelling slowly (roll sway + ear
    // sweeps); the trio stand small below: the
    // ranger explains, the hero points straight
    // up in shock, the friend gapes.
    sparkleFire(out, 1.6, 4.6, -5.4, tt, 2, 1.2);
    sparkleFire(out, -0.6, 3.2, -5.8, tt + 0.5, 6, 0.8);
    out.places.push(tarsius(cam, TAR_A[0], TAR_A[1], TAR_A[2], tt,
      { head: 2, earL: earWig, earR: -earWig, scale: 2.0, roll: 0.055 * Math.sin(tt * 0.9) }));
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], GUIDE_POS[1] + stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: u < 0.5 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.72 + 0.14 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], stamp(tt, 1) * 0.6, HERO_SPOT[2],
      { mode: "stand", phase: ph, expr: u < 0.42 ? "nervous" : u < 0.72 ? "shock" : "grin", blink: lidAt(tt, 41), wave: u >= 0.35 ? q(0.9 + 0.07 * Math.sin(tt * 2.2), 30) : undefined }, 1, -0.08));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], stamp(tt, 2) * 0.6, FRIEND_SPOT[2],
      { mode: "stand", phase: (ph + 0.5) % 1, expr: u < 0.42 ? "nervous" : u < 0.72 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: u >= 0.55 ? q(0.55 + 0.2 * Math.sin(tt * 2.4 + 1), 30) : undefined }, 1, -0.08));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]);
    blob(out, HERO_SPOT[0], 0, HERO_SPOT[2]); blob(out, FRIEND_SPOT[0], 0, FRIEND_SPOT[2]);
  }

  if (id === 2) {
    // THE PATH: the trio walks the dusk forest
    // path — the ranger strides ahead swinging a
    // warm lantern, the duo march behind looking
    // around; a small wild tarsius watches them
    // pass from its branch, ears turning.
    const gx = PB_GUIDE[0] + 1.0 * u, hx = PB_HERO[0] + 1.0 * u, fx2 = PB_FRIEND[0] + 1.0 * u;
    out.places.push(tarsius(cam, PB_TAR[0], PB_TAR[1], PB_TAR[2], tt,
      { head: 2, earL: earWig, earR: earWig * 0.6, scale: 0.8, roll: 0.04 * Math.sin(tt * 0.8 + 1) }));
    out.fx.push({ key: "lantern", cw: 120, ch: 180, draw: drawLantern, x: gx + 0.52, y: 1.02 + 0.09 * Math.sin(tt * 3.8), z: PB_GUIDE[2] + 0.55, w: 0.34, h: 0.51 });
    out.places.push(person(cam, GUIDE, gx, PB_GUIDE[1] + stamp(tt, 3), PB_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.28 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, hx, PB_HERO[1] + stamp(tt, 1), PB_HERO[2], { mode: "march", phase: ph, expr: u < 0.5 ? "neutral" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, PB_FRIEND[1] + stamp(tt, 2), PB_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, gx, PB_GUIDE[1], PB_GUIDE[2]); blob(out, hx, PB_HERO[1], PB_HERO[2]); blob(out, fx2, PB_FRIEND[1], PB_FRIEND[2]);
  }

  if (id === 3) {
    // THE FIXED EYES: close on the tarsius on its
    // branch — the giant eyes NEVER move in their
    // sockets; only the whole head makes tiny
    // tilting adjustments; the trio crane up at
    // it from below, the ranger pointing.
    sparkleFire(out, 30.4, 4.4, -10.2, tt, 3, 0.9);
    out.places.push(tarsius(cam, TAR_C[0], TAR_C[1], TAR_C[2], tt,
      { head: 2, earL: earWig * 0.7, earR: -earWig * 0.7, scale: 1.6, roll: 0.07 * Math.sin(tt * 0.55) }));
    out.places.push(person(cam, GUIDE, CC_GUIDE[0], stamp(tt, 3) * 0.5, CC_GUIDE[2],
      { mode: "stand", expr: u < 0.4 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.86 + 0.08 * Math.sin(tt * 1.9), 30) }));
    out.places.push(person(cam, HERO, CC_HERO[0], stamp(tt, 1) * 0.5, CC_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.5 + 0.2 * Math.sin(tt * 2.2), 30) }, 1, -0.1));
    out.places.push(person(cam, FRIEND, CC_FRIEND[0], stamp(tt, 2) * 0.5, CC_FRIEND[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 63), wave: q(0.3 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, -0.1));
    blob(out, CC_GUIDE[0], 0, CC_GUIDE[2]); blob(out, CC_HERO[0], 0, CC_HERO[2]); blob(out, CC_FRIEND[0], 0, CC_FRIEND[2]);
  }

  if (id === 4) {
    // THE HEAD TURN: the tarsius clings with its
    // BACK to camera, utterly still — then, on
    // the line's beat, its head swivels a full
    // 180 degrees through profile to stare
    // straight back at us; the trio recoil, then
    // burst out laughing in disbelief.
    const tp = smooth(clamp01((u - 0.30) / 0.30));
    const head: 0 | 1 | 2 = tp < 0.35 ? 0 : tp < 0.72 ? 1 : 2;
    sparkleFire(out, 60.6, 4.2, -11, tt, 4, 0.9);
    out.places.push(tarsius(cam, TAR_D[0], TAR_D[1], TAR_D[2], tt,
      { head, backBody: true, earL: earWig * 0.6, earR: -earWig * 0.6, scale: 1.75, roll: 0.03 * Math.sin(tt * 0.7) }));
    out.places.push(person(cam, GUIDE, TD_GUIDE[0], stamp(tt, 3) * 0.5, TD_GUIDE[2],
      { mode: "stand", expr: u < 0.55 ? "stern" : "grin", blink: lidAt(tt, 87), wave: q(0.7 + 0.2 * Math.sin(tt * 2.0), 30) }, 1, -0.08));
    out.places.push(person(cam, HERO, TD_HERO[0], stamp(tt, 1) * 0.5, TD_HERO[2],
      { mode: "stand", expr: u < 0.3 ? "neutral" : u < 0.62 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.6 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, -0.08));
    out.places.push(person(cam, FRIEND, TD_FRIEND[0], stamp(tt, 2) * 0.5, TD_FRIEND[2],
      { mode: "stand", expr: u < 0.3 ? "smile" : u < 0.62 ? "shock" : "laugh", blink: lidAt(tt, 63), headTilt: q(-0.24 * Math.sin(tt * 1.4), 30) }, 1, -0.08));
    blob(out, TD_GUIDE[0], 0, TD_GUIDE[2]); blob(out, TD_HERO[0], 0, TD_HERO[2]); blob(out, TD_FRIEND[0], 0, TD_FRIEND[2]);
  }

  if (id === 5) {
    // THE EARS: the tarsius sits frozen on its
    // low branch — then its giant ears rotate,
    // one after the other, toward a beetle
    // rustling on a leaf; ultrasound rings shimmer
    // through the air between them; at the end
    // its whole head snaps toward the sound.
    const earR = u < 0.25 ? earWig : 0.38 + 0.06 * Math.sin(tt * 2.2); // right ear locked onto the beetle
    const earL = u < 0.45 ? earWig : 0.22 + 0.06 * Math.sin(tt * 2.0 + 1);
    const beetlePh = q((tt * 0.5) % 1, 16);
    out.fx.push({ key: `beetle|${beetlePh}`, cw: 260, ch: 200, draw: drawBeetleLeaf(beetlePh), x: BEETLE_E[0], y: BEETLE_E[1], z: BEETLE_E[2], w: 1.05, h: 0.81 });
    if (u > 0.15 && u < 0.88) {
      const ringPh = q((tt * 0.55) % 1, 20);
      out.fx.push({ key: `rings|${ringPh}`, cw: 240, ch: 240, draw: drawRings(ringPh), x: 90.55, y: 3.15, z: -9.9, w: 1.5, h: 1.5, soft: true });
    }
    out.places.push(tarsius(cam, TAR_E[0], TAR_E[1], TAR_E[2], tt,
      { head: 2, earL, earR, scale: 1.6, roll: u < 0.6 ? 0.03 * Math.sin(tt * 0.7) : -0.13 }));
    out.places.push(person(cam, GUIDE, EE_GUIDE[0], stamp(tt, 3) * 0.5, EE_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.7 + 0.2 * Math.sin(tt * 2.0), 30) }, 1, -0.08));
    out.places.push(person(cam, HERO, EE_HERO[0], stamp(tt, 1) * 0.5, EE_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.5 + 0.2 * Math.sin(tt * 2.3), 30) }, 1, -0.08));
    out.places.push(person(cam, FRIEND, EE_FRIEND[0], stamp(tt, 2) * 0.5, EE_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "nervous" : "laugh", blink: lidAt(tt, 63), wave: q(0.4 + 0.2 * Math.sin(tt * 2.6), 30) }, 1, -0.08));
    blob(out, EE_GUIDE[0], 0, EE_GUIDE[2]); blob(out, EE_HERO[0], 0, EE_HERO[2]); blob(out, EE_FRIEND[0], 0, EE_FRIEND[2]);
  }

  if (id === 6) {
    // THE LEAP: the tarsius crouches on the launch
    // trunk, launches at the line's beat, sails
    // five metres of dusk air in a long arc,
    // SNATCHES the moth out of the air mid-flight
    // and lands clinging to the far trunk; the
    // trio track it across, jaws dropped.
    const lp = clamp01((u - 0.25) / 0.45);
    const arc = Math.sin(lp * Math.PI) * 1.15;
    const lx = LEAP_FROM[0] + (LEAP_TO[0] - LEAP_FROM[0]) * lp;
    const ly = LEAP_FROM[1] + (LEAP_TO[1] - LEAP_FROM[1]) * lp + arc;
    if (u < 0.25) {
      out.places.push(tarsius(cam, LEAP_FROM[0], LEAP_FROM[1], LEAP_FROM[2], tt,
        { head: 2, earL: earWig, earR: -earWig, scale: 1.35, roll: 0.05 * Math.sin(tt * 1.1) }));
      const mothPh = q((tt * 0.8) % 1, 20);
      out.fx.push({ key: `moth|${mothPh}`, cw: 200, ch: 160, draw: drawMoth(mothPh), x: MOTH_F[0] + 0.3 * Math.sin(tt * 1.3), y: MOTH_F[1] + 0.25 * Math.sin(tt * 2.1), z: MOTH_F[2], w: 0.62, h: 0.5 });
    } else if (u < 0.70) {
      out.places.push(tarsiusLeap(cam, lx, ly - 0.9, LEAP_FROM[2], 1.3, -0.10 + 0.20 * lp));
      if (lp < 0.52) { // the moth, until the snatch
        const mothPh = q((tt * 0.8) % 1, 20);
        out.fx.push({ key: `moth|${mothPh}`, cw: 200, ch: 160, draw: drawMoth(mothPh), x: MOTH_F[0] + 0.3 * Math.sin(tt * 1.3), y: MOTH_F[1] + 0.25 * Math.sin(tt * 2.1), z: MOTH_F[2], w: 0.62, h: 0.5 });
      }
    } else {
      out.places.push(tarsius(cam, LEAP_TO[0], LEAP_TO[1], LEAP_TO[2], tt,
        { head: 2, earL: earWig, earR: -earWig, scale: 1.35, roll: 0.04 * Math.sin(tt * 0.9) }));
    }
    out.places.push(person(cam, GUIDE, LF_GUIDE[0], stamp(tt, 3) * 0.5, LF_GUIDE[2],
      { mode: "stand", expr: u < 0.6 ? "stern" : "grin", blink: lidAt(tt, 87), wave: q(0.86 + 0.08 * Math.sin(tt * 1.9), 30) }));
    out.places.push(person(cam, HERO, LF_HERO[0], stamp(tt, 1) * 0.6, LF_HERO[2],
      { mode: "stand", expr: u < 0.3 ? "neutral" : u < 0.7 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }, 1, -0.06));
    out.places.push(person(cam, FRIEND, LF_FRIEND[0], stamp(tt, 2) * 0.6, LF_FRIEND[2],
      { mode: "stand", expr: u < 0.3 ? "smile" : u < 0.7 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6 + 1), 30) }, 1, -0.06));
    blob(out, LF_GUIDE[0], 0, LF_GUIDE[2]); blob(out, LF_HERO[0], 0, LF_HERO[2]); blob(out, LF_FRIEND[0], 0, LF_FRIEND[2]);
  }

  if (id === 7) {
    // PUNCHLINE + LOOP: back at the hook trunk —
    // the giant tarsius stares down and slowly
    // swivels its head again, the ranger beams,
    // the duo laugh and wave straight out at us;
    // the camera pulls back — loop to shot 1.
    sparkleFire(out, 1.6, 4.6, -5.4, tt, 5, 1.1);
    out.places.push(tarsius(cam, TAR_A[0], TAR_A[1], TAR_A[2], tt,
      { head: 2, earL: earWig, earR: -earWig, scale: 2.0, roll: 0.09 * Math.sin(tt * 0.6) }));
    out.places.push(person(cam, GUIDE, GUIDE_POS[0], stamp(tt, 3) * 0.5, GUIDE_POS[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.5 + 0.32 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, HERO_SPOT[0], stamp(tt, 1) * 0.6, HERO_SPOT[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.55 + 0.4 * Math.sin(tt * 4.2), 30) }, 1, 0));
    out.places.push(person(cam, FRIEND, FRIEND_SPOT[0], stamp(tt, 2) * 0.6, FRIEND_SPOT[2],
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.55 + 0.4 * Math.sin(tt * 4.2 + 1), 30) }, 1, 0));
    blob(out, GUIDE_POS[0], 0, GUIDE_POS[2]); blob(out, HERO_SPOT[0], 0, HERO_SPOT[2]); blob(out, FRIEND_SPOT[0], 0, FRIEND_SPOT[2]);
  }

  return out;
};
