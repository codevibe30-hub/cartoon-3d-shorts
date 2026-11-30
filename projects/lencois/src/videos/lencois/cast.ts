// The cast of the Lençóis frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), walking and acting for real inside
// the 3D toon world. The series duo: hero (teal
// jacket, white cap) and friend (mustard jacket,
// black hair), both IN CONSTANT MOTION in every
// shot (format revision 29 Nov 2026) — gaping at
// a lagoon in the middle of a desert, walking the
// white ridge, sheltering from the rain that
// cannot soak in, laughing at leaping fish and a
// paddling turtle, and peering at a wolf fish
// asleep in the cracked mud. The GUIDE is a local
// park guide — blue field shirt, straw sun cap.
// The FISH, the TURTLE and the mud-sleeping WOLF
// FISH are bespoke drawings. NO claim boards
// anywhere: the facts ride on the VO, the
// subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards shaded
// by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, LAG_A, LEAP_A0, LEAP_A1, A_GUIDE, A_HERO, A_FRIEND, LAG_B1, LAG_B2, RB_GUIDE, RB_HERO, RB_FRIEND, POOL_C, RC_GUIDE, RC_HERO, RC_FRIEND, LAG_D, FIN_D, LD_GUIDE, LD_HERO, LD_FRIEND, LAG_E, LEAP_E0, LEAP_E1, LEAP_E2, LEAP_E3, TURTLE_E, EE_GUIDE, EE_HERO, EE_FRIEND, MUD_F, MF_GUIDE, MF_HERO, MF_FRIEND, STAIN_G, VG_GUIDE, VG_HERO, VG_FRIEND } from "./story";
import type { V3 } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "lcHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "lcFriend" };
// GUIDE: a local park guide — blue field shirt, straw sun cap.
const GUIDE: Who = { i: 87, o: { jacket: "#2e7ab8", pants: "#6b5b3e", boots: "#3a2a1c", hat: "cap", cap: "#e8cf8f" }, okey: "lcGuide" };

// ---------------- bespoke drawings (600x1000 design space) ----------------
const FISH_B = "#8f9a6a", FISH_D = "#6d7a4e", FISH_BELLY = "#d8cf9e", FISH_FIN = "#c96f2e";

/** A leaping lagoon fish (a trahira / wolf fish),
 *  side view, head at +x: olive-silver body, big
 *  tail fin wiggling with ph (0..1), orange fins,
 *  a bold eye. Centred on (300, 500). */
export const drawFish = (ph: number) => (p: Pen) => {
  const wig = Math.sin(ph * Math.PI * 2) * 14;
  // tail fin (behind the body, wiggling)
  p.poly([[92, 500 + wig * 0.4], [36, 428 + wig], [44, 500 + wig], [36, 572 + wig]], FISH_FIN, 5);
  // body: a long torpedo
  p.ell(300, 500, 218, 74, FISH_B, 6);
  p.ell(306, 522, 196, 46, FISH_BELLY, 0);
  p.ell(268, 472, 150, 30, "#a7b183", 0);
  // dorsal + pectoral fins
  p.poly([[238, 440], [300, 396], [348, 438]], FISH_FIN, 4);
  p.poly([[408, 540], [448, 592], [470, 538]], FISH_FIN, 4);
  // gill curve + scale arcs
  p.arc(428, 500, 26, 56, -70, 70, 4, FISH_D);
  for (const gx of [180, 250, 320]) p.arc(gx, 500, 20, 44, -60, 60, 3, "rgba(90,102,62,0.55)");
  // the eye + mouth
  p.dot(472, 484, 17, "#ffffff");
  p.dot(474, 484, 10.5, "#1c1a12");
  p.dot(470, 479, 3.6, "#ffffff");
  p.arc(492, 522, 20, 10, 20, 130, 4);
};

/** A turtle swimming straight at camera at the
 *  surface: a broad patterned shell dome, a head
 *  poking forward-down, front flippers paddling
 *  with ph (0..1). Centred on (300, 500); the
 *  lower third sits below the waterline. */
export const drawTurtle = (ph: number) => (p: Pen) => {
  const pad = Math.sin(ph * Math.PI * 2) * 16;
  // rear flippers peeking at the sides
  p.ell(120, 560, 44, 20, "#5d7040", 4, 0, 360, 0.5);
  p.ell(480, 560, 44, 20, "#5d7040", 4, 0, 360, -0.5);
  // front flippers paddling
  p.ell(96, 486 - pad, 62, 22, "#6d8148", 5, 0, 360, -0.45 - pad * 0.008);
  p.ell(504, 486 + pad, 62, 22, "#6d8148", 5, 0, 360, 0.45 + pad * 0.008);
  // the shell: a broad dome with scute arcs
  p.ell(300, 486, 196, 108, "#77894e", 6);
  p.ell(300, 470, 150, 80, "#8a9c58", 0);
  for (const sx of [-1, 1]) {
    p.arc(300 + sx * 66, 486, 34, 58, -80, 80, 3.5, "#5d7040");
  }
  p.arc(300, 430, 60, 34, 0, 360, 3.5, "#5d7040");
  p.ell(300, 452, 44, 26, "#6d8148", 0);
  // the head, poking forward and down
  p.ell(300, 592, 40, 34, "#7d8f52", 5);
  p.dot(284, 584, 5.5, "#1c1a12"); p.dot(316, 584, 5.5, "#1c1a12");
  p.arc(300, 606, 12, 7, 25, 155, 3);
};

/** The wolf fish ASLEEP in the dry mud: a cracked
 *  mud mound across the bottom of the card, the
 *  fish half-buried diagonally in it — eye shut,
 *  tail fin sticking up, stirring faintly with
 *  ph (0..1). Base at y≈965. */
export const drawMudFish = (ph: number) => (p: Pen) => {
  const stir = Math.sin(ph * Math.PI * 2) * 7;
  // the tail fin, sticking up out of the mud
  p.poly([[408, 742], [452, 636 + stir], [470, 742], [492, 640 + stir], [496, 756]], FISH_FIN, 5);
  // the body, diagonal, half sunk
  p.ell(300, 806, 196, 62, FISH_B, 6, 0, 360, -0.16);
  p.ell(288, 824, 168, 38, "#7d8a5c", 0, 0, 360, -0.16);
  p.arc(196, 772, 22, 44, -70, 70, 4, FISH_D);
  // the head with its eye SHUT (fast asleep)
  p.ell(148, 762, 52, 40, FISH_B, 6, 0, 360, -0.16);
  p.arc(140, 756, 17, 10, 15, 165, 5, INK);
  p.arc(122, 790, 16, 8, 30, 140, 3.5);
  // the mud mound swallowing the lower body
  p.poly([[36, 975], [60, 862], [150, 830], [300, 852], [452, 836], [540, 868], [560, 975]], "#9a7a52", 6);
  p.ell(180, 880, 60, 16, "#8a6a44", 0);
  p.ell(420, 892, 52, 14, "#8a6a44", 0);
  // cracks in the drying mud
  for (const [cx, cy] of [[120, 918], [250, 940], [388, 922], [486, 946]] as const) {
    p.line([[cx - 22, cy], [cx - 4, cy + 8], [cx + 16, cy - 4]], "#6e5232", 3.5, false);
    p.line([[cx - 4, cy + 8], [cx + 2, cy + 22]], "#6e5232", 3, false);
  }
};

/** A dorsal fin cutting the surface: just the
 *  fin and a sliver of back above the waterline
 *  (canvas bottom, y≈975), ripple arcs below the
 *  line drawn on the card's lower edge. Drawn so
 *  the card can sit with its base at the surface:
 *  everything under the line is hidden by the
 *  lagoon disc. */
export const drawFin = (ph: number) => (p: Pen) => {
  const sway = Math.sin(ph * Math.PI * 2) * 6;
  p.poly([[238, 978], [286, 872 + sway], [330, 900], [368, 978]], FISH_D, 5);
  p.ell(300, 1006, 210, 42, FISH_B, 0);
};

/** A big sheltering leaf (rain shot): a broad
 *  green blade with a centre vein, held overhead.
 *  Centred on (300, 480). */
export const drawLeaf = (p: Pen) => {
  p.poly([[36, 560], [52, 380], [150, 240], [320, 168], [492, 208], [560, 340], [520, 520], [380, 620], [180, 616]], "#4d8038", 6);
  p.line([[66, 548], [520, 240]], "#3a6628", 6, false);
  p.line([[168, 452], [150, 330]], "#3a6628", 4, false);
  p.line([[272, 386], [268, 262]], "#3a6628", 4, false);
  p.line([[376, 322], [398, 216]], "#3a6628", 4, false);
  p.line([[200, 470], [292, 486]], "#5f9a48", 4, false);
  p.line([[330, 386], [414, 392]], "#5f9a48", 4, false);
};

/** Expanding ripple rings on the water: three
 *  concentric ellipses growing with ph (0..1),
 *  drawn flat on the surface. 240x240, soft. */
export const drawRipple = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 3; i++) {
    const u = (ph + i / 3) % 1;
    const rx = 14 + u * 96, ry = rx * 0.42;
    const a = (0.8 * (1 - u)).toFixed(3);
    p.arc(120, 120, rx, ry, 0, 360, 4.5, `rgba(235,250,255,${a})`);
  }
};

/** A burst of droplets where a fish breaks the
 *  surface: white arcs and dots, phase 0..1.
 *  200x180, soft. */
export const drawSplash = (ph: number) => (p: Pen) => {
  const a = (0.9 * (1 - ph)).toFixed(3);
  const lift = ph * 34;
  for (let i = 0; i < 9; i++) {
    const x = 34 + ((i * 53) % 132), y = 128 - lift - ((i * 37) % 52) * (0.4 + ph);
    p.dot(x, y, 3.4 - ph * 1.4, `rgba(240,252,255,${a})`);
  }
  p.arc(100, 138, 44 + ph * 40, 14 + ph * 8, 180, 360, 4, `rgba(240,252,255,${a})`);
  p.arc(100, 142, 24 + ph * 22, 9 + ph * 5, 180, 360, 3.5, `rgba(210,240,255,${a})`);
};

/** Sun sparkles dancing on the lagoon: tiny
 *  white-cyan star motes, phase 0..1. 240x240,
 *  soft, laid flat on the water. */
export const drawSparkleWater = (ph: number) => (p: Pen) => {
  for (let i = 0; i < 16; i++) {
    const x = 18 + ((i * 67) % 204), y = 18 + ((i * 89) % 204);
    const tw = 0.5 + 0.5 * Math.sin(ph * Math.PI * 2 + i * 1.7);
    const a = (0.25 + 0.65 * tw).toFixed(3), r = 2 + tw * 3.4;
    const col = i % 3 === 0 ? "255,255,255" : "190,240,255";
    p.ell(x, y, r, r * 0.5, `rgba(${col},${a})`, 0);
    p.line([[x - r * 2.4, y], [x + r * 2.4, y]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
    p.line([[x, y - r * 1.2], [x, y + r * 1.2]], `rgba(${col},${(Number(a) * 0.6).toFixed(3)})`, 1.6, false);
  }
};
const sparkleWater = (out: Stage, x: number, y: number, z: number, tt: number, seed: number, big = 1) => {
  const ph = q((tt * 0.4 + seed * 0.23) % 1, 20);
  const w = 2.8 * big;
  out.fx.push({ key: `sparkW|${ph}`, cw: 240, ch: 240, draw: drawSparkleWater(ph), x, y, z, w, h: w * 0.55, flat: true, soft: true });
};
const ripple = (out: Stage, x: number, z: number, tt: number, seed: number, big = 1, speed = 0.5) => {
  const ph = q((tt * speed + seed * 0.31) % 1, 24);
  const w = 1.5 * big;
  out.fx.push({ key: `rip|${ph}`, cw: 240, ch: 240, draw: drawRipple(ph), x, y: 0.085, z, w, h: w * 0.55, flat: true, soft: true });
};
const splash = (out: Stage, x: number, z: number, k: number, big = 1) => {
  const ph = q(clamp01(k), 16);
  out.fx.push({ key: `spl|${ph}`, cw: 200, ch: 180, draw: drawSplash(ph), x, y: 0.16, z, w: 0.85 * big, h: 0.76 * big, soft: true });
};

/** a fish place: the leaping-fish drawing, its
 *  phase and roll quantized into the pool key */
const fishPlace = (cam: CamInfo, x: number, y: number, z: number, tt: number, scale: number, roll: number, mirror: boolean): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.1 * scale, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.9) % 1, 24);
  return { key: `Fish|${ph}|${q(roll, 24)}|${mirror ? 1 : 0}`, x, y, z, scale, roll, mirror, draw: drawFish(ph), size: [w, h, k] };
};
const finPlace = (cam: CamInfo, x: number, z: number, tt: number, scale: number): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, 1, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.7) % 1, 20);
  return { key: `Fin|${ph}`, x, y: -0.10, z, scale, draw: drawFin(ph), size: [w, h, k] };
};
const turtlePlace = (cam: CamInfo, x: number, z: number, tt: number, scale: number): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, 0.6, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.8) % 1, 20);
  // the drawing's centre (canvas y=500) must ride AT the surface:
  // place y puts canvas y=500 at world y ≈ 0.30
  return { key: `Turtle|${ph}`, x, y: 0.30 - (975 - 500) * SU * scale, z, scale, draw: drawTurtle(ph), size: [w, h, k] };
};
const mudFishPlace = (cam: CamInfo, tt: number, scale: number): Place => {
  const [x, , z] = MUD_F;
  const d = cam.pos.distanceTo(tmp.set(x, 0.8, z)) / scale;
  const [w, h, k] = tier(d);
  const ph = q((tt * 0.45) % 1, 16);
  return { key: `MudFish|${ph}`, x, y: 0, z, scale, draw: drawMudFish(ph), size: [w, h, k] };
};
const leafPlace = (cam: CamInfo, x: number, y: number, z: number, roll: number): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1, z));
  const [w, h, k] = tier(d);
  return { key: `Leaf|${q(roll, 24)}`, x, y, z, scale: 1, roll, pitch: -0.12, draw: drawLeaf, size: [w, h, k] };
};

/** one leap cycle: airborne for `frac` of the
 *  period, the rest spent hidden under the water
 *  (the place drops below the lagoon disc). */
const leapAt = (tt: number, period: number, off: number, A: V3, B: V3, h: number, frac = 0.45) => {
  const cyc = ((((tt + off) % period) + period) % period) / period;
  if (cyc >= frac) return { x: (A[0] + B[0]) / 2, cy: -0.75, z: (A[2] + B[2]) / 2, roll: 0, air: false, u2: 1, cyc };
  const u2 = cyc / frac;
  return {
    x: A[0] + (B[0] - A[0]) * u2,
    cy: Math.sin(u2 * Math.PI) * h,
    z: A[2] + (B[2] - A[2]) * u2,
    roll: 0.62 * (1 - 2 * u2),
    air: true, u2, cyc,
  };
};
/** a leaping fish + its entry/exit splashes and
 *  ripples, all driven by the one cycle */
const leapFx = (out: Stage, cam: CamInfo, tt: number, period: number, off: number, A: V3, B: V3, h: number, scale: number, seed: number) => {
  const lp = leapAt(tt, period, off, A, B, h);
  const mirror = B[0] < A[0];
  // place y puts the fish drawing's centre (canvas y=500) at lp.cy
  out.places.push(fishPlace(cam, lp.x, lp.cy - (975 - 500) * SU * scale, lp.z, tt, scale, lp.roll, mirror));
  if (lp.air) {
    if (lp.u2 < 0.22) splash(out, A[0], A[2], lp.u2 / 0.22, scale);
    if (lp.u2 > 0.78) splash(out, B[0], B[2], (lp.u2 - 0.78) / 0.22, scale);
  }
  ripple(out, A[0], A[2], tt, seed, scale, 0.45);
  ripple(out, B[0], B[2], tt, seed + 3, scale, 0.45);
};
/** a fin circling on the surface of a lagoon */
const finSwim = (out: Stage, cam: CamInfo, tt: number, cx: number, cz: number, rx: number, rz: number, period: number, scale: number) => {
  const a = (tt / period) * Math.PI * 2;
  out.places.push(finPlace(cam, cx + Math.cos(a) * rx, cz + Math.sin(a) * rz, tt, scale));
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
    // HOOK: the giant lagoon fills the frame — a
    // BIG fish is ALREADY leaping out of it in a
    // long arc (splashes at both ends, ripples
    // spreading), a second fish's fin circles the
    // far surface, sun sparkles dance; the trio
    // stand small on the near rim: the hero
    // points straight at the fish in shock, the
    // guide explains, the friend gapes.
    leapFx(out, cam, tt, 2.6, 0.35, LEAP_A0, LEAP_A1, 1.55, 1.5, 1);
    finSwim(out, cam, tt, 2.6, -13.5, 1.6, 1.1, 9, 0.9);
    sparkleWater(out, -2.2, 0.09, -10.5, tt, 2, 1.1);
    sparkleWater(out, 3.1, 0.09, -14.5, tt + 0.5, 6, 0.9);
    ripple(out, 0.2, -12, tt, 9, 1.3, 0.4);
    out.places.push(person(cam, GUIDE, A_GUIDE[0], A_GUIDE[1] + stamp(tt, 3) * 0.5, A_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.72 + 0.14 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, A_HERO[0], stamp(tt, 1) * 0.6, A_HERO[2],
      { mode: "stand", phase: ph, expr: u < 0.45 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.92 + 0.06 * Math.sin(tt * 2.2), 30) }, 1, 0.06));
    out.places.push(person(cam, FRIEND, A_FRIEND[0], stamp(tt, 2) * 0.6, A_FRIEND[2],
      { mode: "stand", phase: (ph + 0.5) % 1, expr: u < 0.45 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: u >= 0.5 ? q(0.55 + 0.2 * Math.sin(tt * 2.4 + 1), 30) : undefined }, 1, 0.06));
    blob(out, A_GUIDE[0], 0, A_GUIDE[2]);
    blob(out, A_HERO[0], 0, A_HERO[2]); blob(out, A_FRIEND[0], 0, A_FRIEND[2]);
  }

  if (id === 2) {
    // THE RIDGE: the trio walks the white dune
    // ridge — the guide strides ahead (toward
    // -x), the duo march behind looking around at
    // the lagoons glittering in the hollows below
    // on both sides; a fin circles the left
    // lagoon, sparkles ride the right one.
    const gx = RB_GUIDE[0] - 1.0 * u, hx = RB_HERO[0] - 1.0 * u, fx2 = RB_FRIEND[0] - 1.0 * u;
    finSwim(out, cam, tt, LAG_B1[0], LAG_B1[2], 2.0, 1.2, 11, 0.8);
    sparkleWater(out, LAG_B2[0], 0.09, LAG_B2[2], tt, 4, 1.2);
    sparkleWater(out, LAG_B1[0] + 1, 0.09, LAG_B1[2] + 1, tt + 0.4, 8, 0.9);
    out.places.push(person(cam, GUIDE, gx, RB_GUIDE[1] + stamp(tt, 3), RB_GUIDE[2], { mode: "march", phase: (ph + 0.25) % 1, expr: "smile", blink: lidAt(tt, 87), wave: q(0.6 + 0.28 * Math.sin(tt * 2.2), 30) }));
    out.places.push(person(cam, HERO, hx, RB_HERO[1] + stamp(tt, 1), RB_HERO[2], { mode: "march", phase: ph, expr: u < 0.5 ? "neutral" : "shock", blink: lidAt(tt, 41) }));
    out.places.push(person(cam, FRIEND, fx2, RB_FRIEND[1] + stamp(tt, 2), RB_FRIEND[2], { mode: "march", phase: (ph + 0.5) % 1, expr: "smile", blink: lidAt(tt, 63), wave: q(0.5 + 0.3 * Math.sin(tt * 2.6), 30) }));
    blob(out, gx, RB_GUIDE[1], RB_GUIDE[2]); blob(out, hx, RB_HERO[1], RB_HERO[2]); blob(out, fx2, RB_FRIEND[1], RB_FRIEND[2]);
  }

  if (id === 3) {
    // THE RAIN: the downpour (world points) sheets
    // across the hollow — the pool spreads and
    // ripples under the rain instead of soaking
    // in; the guide scoops at its edge pointing
    // down at the water, the duo shelter under
    // big leaves held overhead, swaying.
    ripple(out, POOL_C[0], POOL_C[2], tt, 1, 1.5, 0.9);
    ripple(out, POOL_C[0] - 1.6, POOL_C[2] + 1.2, tt, 5, 1.0, 1.1);
    ripple(out, POOL_C[0] + 1.8, POOL_C[2] - 0.8, tt, 8, 1.1, 1.0);
    out.places.push(leafPlace(cam, RC_HERO[0] + 0.12, 1.18 + stamp(tt, 1), RC_HERO[2] - 0.1, 0.07 * Math.sin(tt * 1.8)));
    out.places.push(leafPlace(cam, RC_FRIEND[0] + 0.1, 1.18 + stamp(tt, 2), RC_FRIEND[2] - 0.1, -0.07 * Math.sin(tt * 1.8 + 1)));
    out.places.push(person(cam, GUIDE, RC_GUIDE[0], stamp(tt, 3) * 0.5, RC_GUIDE[2],
      { mode: "stand", expr: u < 0.4 ? "stern" : "smile", blink: lidAt(tt, 87), wave: q(0.86 + 0.08 * Math.sin(tt * 1.9), 30) }));
    out.places.push(person(cam, HERO, RC_HERO[0], stamp(tt, 1) * 0.5, RC_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), headTilt: q(0.14 * Math.sin(tt * 1.5), 30) }, 1, 0.05));
    out.places.push(person(cam, FRIEND, RC_FRIEND[0], stamp(tt, 2) * 0.5, RC_FRIEND[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 63), headTilt: q(-0.12 * Math.sin(tt * 1.6 + 1), 30) }, 1, 0.05));
    blob(out, RC_GUIDE[0], 0, RC_GUIDE[2]); blob(out, RC_HERO[0], 0, RC_HERO[2]); blob(out, RC_FRIEND[0], 0, RC_FRIEND[2]);
  }

  if (id === 4) {
    // THE LAGOON: the hollow is full — a crystal
    // lagoon rippling under the sun, a fish fin
    // circling its surface trailing ripples,
    // sparkles everywhere; the trio at the shore:
    // the hero dips a hand toward the water, the
    // friend laughs, the guide presents it all.
    finSwim(out, cam, tt, FIN_D[0], FIN_D[2], 2.3, 1.4, 10, 1.0);
    finSwim(out, cam, tt + 4, LAG_D[0] - 2.4, LAG_D[2] + 1, 1.4, 0.9, 13, 0.65);
    sparkleWater(out, LAG_D[0] - 2.6, 0.09, LAG_D[2] + 1.5, tt, 3, 1.1);
    sparkleWater(out, LAG_D[0] + 3.0, 0.09, LAG_D[2] - 1, tt + 0.5, 7, 1.0);
    sparkleWater(out, LAG_D[0], 0.09, LAG_D[2] + 3.4, tt + 0.25, 11, 0.8);
    ripple(out, FIN_D[0], FIN_D[2], tt, 2, 1.2, 0.5);
    out.places.push(person(cam, GUIDE, LD_GUIDE[0], LD_GUIDE[1] + stamp(tt, 3) * 0.5, LD_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.7 + 0.2 * Math.sin(tt * 2.0), 30) }));
    out.places.push(person(cam, HERO, LD_HERO[0], stamp(tt, 1) * 0.5, LD_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "smile" : "grin", blink: lidAt(tt, 41), wave: q(0.45 + 0.15 * Math.sin(tt * 2.2), 30) }, 1, 0.05));
    out.places.push(person(cam, FRIEND, LD_FRIEND[0], stamp(tt, 2) * 0.5, LD_FRIEND[2],
      { mode: "stand", expr: u < 0.5 ? "smile" : "laugh", blink: lidAt(tt, 63), wave: q(0.5 + 0.25 * Math.sin(tt * 2.5), 30) }, 1, 0.05));
    blob(out, LD_GUIDE[0], 0, LD_GUIDE[2]); blob(out, LD_HERO[0], 0, LD_HERO[2]); blob(out, LD_FRIEND[0], 0, LD_FRIEND[2]);
  }

  if (id === 5) {
    // THE FISH: two fish leap in arcs one after
    // the other across the lagoon while a TURTLE
    // paddles straight at camera at the surface,
    // drifting slowly across; the trio recoil,
    // point and burst out laughing.
    leapFx(out, cam, tt, 2.9, 0.2, LEAP_E0, LEAP_E1, 1.25, 1.15, 2);
    leapFx(out, cam, tt, 3.4, 1.8, LEAP_E2, LEAP_E3, 1.0, 0.95, 6);
    const tx = TURTLE_E[0] - 2.3 + 4.6 * u;
    out.places.push(turtlePlace(cam, tx, TURTLE_E[2], tt, 0.95));
    ripple(out, tx, TURTLE_E[2] + 0.4, tt, 4, 0.9, 0.6);
    sparkleWater(out, LAG_E[0] - 3, 0.09, LAG_E[2] - 1, tt, 5, 0.9);
    out.places.push(person(cam, GUIDE, EE_GUIDE[0], EE_GUIDE[1] + stamp(tt, 3) * 0.5, EE_GUIDE[2],
      { mode: "stand", expr: "grin", blink: lidAt(tt, 87), wave: q(0.8 + 0.12 * Math.sin(tt * 2.0), 30) }));
    out.places.push(person(cam, HERO, EE_HERO[0], stamp(tt, 1) * 0.6, EE_HERO[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.6 + 0.25 * Math.sin(tt * 2.4), 30) }, 1, 0.05));
    out.places.push(person(cam, FRIEND, EE_FRIEND[0], stamp(tt, 2) * 0.6, EE_FRIEND[2],
      { mode: "stand", expr: u < 0.4 ? "shock" : "laugh", blink: lidAt(tt, 63), wave: q(0.9 + 0.07 * Math.sin(tt * 2.6), 30) }, 1, 0.05));
    blob(out, EE_GUIDE[0], 0, EE_GUIDE[2]); blob(out, EE_HERO[0], 0, EE_HERO[2]); blob(out, EE_FRIEND[0], 0, EE_FRIEND[2]);
  }

  if (id === 6) {
    // THE MUD SLEEPER: the hollow is dry — in
    // the cracked mud a wolf fish sleeps half-
    // buried, its tail fin stirring faintly now
    // and then, one last puddle glinting in the
    // corner; the trio peer down from the rim,
    // the guide whisper-pointing.
    out.places.push(mudFishPlace(cam, tt, 1.35));
    sparkleWater(out, MUD_F[0] - 1.9, 0.07, MUD_F[2] - 2.2, tt, 3, 0.55);
    out.places.push(person(cam, GUIDE, MF_GUIDE[0], MF_GUIDE[1] + stamp(tt, 3) * 0.5, MF_GUIDE[2],
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.84 + 0.08 * Math.sin(tt * 1.8), 30) }, 1, 0.1));
    out.places.push(person(cam, HERO, MF_HERO[0], stamp(tt, 1) * 0.5, MF_HERO[2],
      { mode: "stand", expr: u < 0.5 ? "shock" : "grin", blink: lidAt(tt, 41), headTilt: q(0.16 * Math.sin(tt * 1.3), 30) }, 1, 0.1));
    out.places.push(person(cam, FRIEND, MF_FRIEND[0], stamp(tt, 2) * 0.5, MF_FRIEND[2],
      { mode: "stand", expr: "shock", blink: lidAt(tt, 63), wave: q(0.4 + 0.15 * Math.sin(tt * 2.2), 30) }, 1, 0.1));
    blob(out, MF_GUIDE[0], 0, MF_GUIDE[2]); blob(out, MF_HERO[0], 0, MF_HERO[2]); blob(out, MF_FRIEND[0], 0, MF_FRIEND[2]);
  }

  if (id === 7) {
    // THE VANISH + PUNCHLINE LOOP: the lagoon is
    // GONE — only the damp stain and the wind-
    // blown sand remain; the trio shrug at the
    // empty hollow (line 7), then burst out
    // laughing and wave straight out at us
    // (line 8) as the camera pulls back — loop.
    const punch = f >= 868;
    out.places.push(person(cam, GUIDE, VG_GUIDE[0], VG_GUIDE[1] + stamp(tt, 3) * 0.5, VG_GUIDE[2],
      { mode: "stand", expr: punch ? "smile" : "stern", blink: lidAt(tt, 87), wave: q(0.5 + 0.32 * Math.sin(tt * 2.6), 30) }));
    out.places.push(person(cam, HERO, VG_HERO[0], stamp(tt, 1) * 0.6, VG_HERO[2],
      { mode: "stand", expr: punch ? "laugh" : "nervous", blink: lidAt(tt, 41), wave: punch ? q(0.55 + 0.4 * Math.sin(tt * 4.2), 30) : q(0.3 + 0.1 * Math.sin(tt * 2.0), 30), headTilt: punch ? 0 : q(0.18 * Math.sin(tt * 1.6), 30) }, 1, 0));
    out.places.push(person(cam, FRIEND, VG_FRIEND[0], stamp(tt, 2) * 0.6, VG_FRIEND[2],
      { mode: "stand", expr: punch ? "laugh" : "nervous", blink: lidAt(tt, 63), wave: punch ? q(0.55 + 0.4 * Math.sin(tt * 4.2 + 1), 30) : q(0.3 + 0.1 * Math.sin(tt * 2.0 + 1), 30), headTilt: punch ? 0 : q(-0.18 * Math.sin(tt * 1.6 + 1), 30) }, 1, 0));
    blob(out, VG_GUIDE[0], 0, VG_GUIDE[2]); blob(out, VG_HERO[0], 0, VG_HERO[2]); blob(out, VG_FRIEND[0], 0, VG_FRIEND[2]);
  }

  return out;
};
