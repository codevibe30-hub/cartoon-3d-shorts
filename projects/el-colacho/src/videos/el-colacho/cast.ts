// The cast of the EL COLACHO frame as lit
// flat sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront),
// acting for real inside the 3D world: the
// COLACHO — a man in a yellow-red devil suit
// with a yellow mask and red horns — leaping
// over mattresses with BABIES on them in the
// street of Castrillo de Murcia, Spain; the
// PRIEST blessing the babies, parents crouching
// by the mattresses, villagers cheering, a kid
// bouncing with excitement. EVERYONE moves in
// every shot: running, leaping, waving,
// reacting. NO claim boards anywhere: the facts
// ride on the VO, the subtitles and the action
// — the bubbles are DIALOGUE, drawn small above
// the speakers.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
// CHARACTER SCALE (Bayi Bali lesson): Place.scale
// is carried on the MESH by world.ts update()
// (a.mesh.scale.setScalar(sc)) — the KID at
// scale 0.62 renders child-high, NOT adult-high.
// THE DEVIL MASK: bodyFront draws hatBehind ->
// head -> hatOn -> face; the mask is an overlay
// AFTER bodyFront in the draw callback (horns
// first so the cap covers their bases, mask
// over the face so the eyes/mouth it draws are
// hidden — the masked face is FIXED, the emotion
// rides on the body language).
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, easeOut, SET_CXS, GROUND_Y, ROW_Z } from "./story";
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

// THE DEVIL MASK (600x1000 design space — head
// spans x 300±118, y 198–420, soles y=975):
// red horns first (the cap covers their bases),
// then the body, then the yellow mask over the
// face with two black eye holes + a mouth slit,
// and a red sash across the waist.
const personMasked = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, pitch = 0, tag?: string): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed };
  const key = `M|${who.okey}|${fkey(f2)}|${q(pitch, 24)}${tag ? `|tag:${tag}` : ""}`;
  return {
    key, x, y, z, scale, pitch,
    draw: (p) => {
      const g = p.g;
      g.lineJoin = "round";
      // horns first so the cap covers their bases
      g.fillStyle = "#c22a2a"; g.strokeStyle = INK; g.lineWidth = 10;
      g.beginPath(); g.moveTo(222, 212); g.lineTo(176, 116); g.lineTo(270, 196); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(378, 212); g.lineTo(424, 116); g.lineTo(330, 196); g.closePath(); g.fill(); g.stroke();
      bodyFront(p, who.o, f2);
      // mask over the finished face
      const mx = 182, my = 195, mw = 236, mh = 225, mr = 58;
      g.beginPath();
      g.moveTo(mx + mr, my);
      g.lineTo(mx + mw - mr, my); g.arcTo(mx + mw, my, mx + mw, my + mr, mr);
      g.lineTo(mx + mw, my + mh - mr); g.arcTo(mx + mw, my + mh, mx + mw - mr, my + mh, mr);
      g.lineTo(mx + mr, my + mh); g.arcTo(mx, my + mh, mx, my + mh - mr, mr);
      g.lineTo(mx, my + mr); g.arcTo(mx, my, mx + mr, my, mr);
      g.closePath();
      g.fillStyle = "#f5c518"; g.fill();
      g.lineWidth = 12; g.stroke();
      // eye holes
      g.fillStyle = "#14100c";
      g.beginPath(); g.ellipse(252, 302, 25, 15, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(348, 302, 25, 15, 0, 0, Math.PI * 2); g.fill();
      // mouth slit
      g.beginPath();
      g.moveTo(282, 378); g.lineTo(318, 378); g.arcTo(322, 378, 322, 382, 4); g.lineTo(322, 384); g.arcTo(322, 388, 318, 388, 4);
      g.lineTo(282, 388); g.arcTo(278, 388, 278, 384, 4); g.lineTo(278, 382); g.arcTo(278, 378, 282, 378, 4);
      g.closePath(); g.fill();
      // red sash across the waist
      g.fillStyle = "#c22a2a"; g.strokeStyle = INK; g.lineWidth = 8;
      g.beginPath();
      g.moveTo(202, 652); g.lineTo(398, 652); g.arcTo(408, 652, 408, 662, 10); g.lineTo(408, 676); g.arcTo(408, 686, 398, 686, 10);
      g.lineTo(202, 686); g.arcTo(192, 686, 192, 676, 10); g.lineTo(192, 662); g.arcTo(192, 652, 202, 652, 10);
      g.closePath(); g.fill(); g.stroke();
    },
    size: [w, h, k],
  };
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
// COLACHO: the devil himself — yellow jacket,
// red pants + sash, yellow cap, MASKED (the
// mask overlay is drawn by personMasked).
const COLACHO: Who = { i: 41, o: { jacket: "#f5c518", pants: "#c22a2a", boots: "#1a1a1a", hat: "cap", cap: "#f5c518", skin: "#eec39a" }, okey: "ecColacho" };
// COLACHO2: the second devil — red jacket,
// yellow pants, red cap, also masked.
const COLACHO2: Who = { i: 43, o: { jacket: "#c22a2a", pants: "#f5c518", boots: "#1a1a1a", hat: "cap", cap: "#c22a2a", skin: "#d9a06a" }, okey: "ecColacho2" };
// PRIEST: white cassock jacket, grey hair, red
// stole — blesses the babies, sprinkles petals.
const PRIEST: Who = { i: 91, o: { jacket: "#f7f5ef", pants: "#6a6a72", boots: "#2a2a2e", hat: "hair", hair: "#cfcfcf", skin: "#eec39a" }, okey: "ecPriest" };
// MOTHER: terracotta jacket, dark hair — crouches
// by her baby's mattress, hands to her cheeks.
const MOTHER: Who = { i: 71, o: { jacket: "#c96a3a", pants: "#f2ede2", boots: "#5a3b2a", hat: "hair", hair: "#2a1a12", skin: "#eec39a" }, okey: "ecMother" };
// FATHER: olive jacket, black hair — crouches
// on the other side of the row.
const FATHER: Who = { i: 73, o: { jacket: "#6a7a3a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#14100c", skin: "#d9a06a" }, okey: "ecFather" };
// VILLAGER1: blue jacket — cheers from the street.
const VILLAGER1: Who = { i: 75, o: { jacket: "#2a5a7a", pants: "#f2ede2", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "ecVill1" };
// VILLAGER2: mustard jacket, dark hair — cheers.
const VILLAGER2: Who = { i: 77, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#d9a06a" }, okey: "ecVill2" };
// KID: sky-blue jacket — scale 0.62 (mesh-scale fix).
const KID: Who = { i: 93, o: { jacket: "#3a9ad9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "ecKid" };
const KID_SCALE = 0.62;

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / gesturing arms: the wave arm oscillates
 *  so every standing figure keeps moving. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);
/** eye darts: the gaze steps left / centre /
 *  right / centre about every 0.77 s — eyes are
 *  never locked (Ricks cadence, 4 Des 2026). */
const dart = (tt: number, i: number) => [-1, 0, 1, 0][Math.abs(Math.floor(tt * 1.3 + i)) % 4];
/** expression cycling: the face changes every
 *  ~0.4–0.7 s, following the sentence (4 Des
 *  2026 rule: no flat single expression). */
const cyc = (tt: number, i: number, exprs: Expr[], period = 0.55): Expr =>
  exprs[Math.abs(Math.floor((tt + i * 0.17) / period)) % exprs.length];

// ---------------- speech bubbles ----------------
// DIALOGUE bubbles (NOT claim boards): a white
// rounded bubble with an ink outline and a tail,
// drawn on a 1024×288 canvas, floating above the
// speaker's head. The text is the speaker's own
// line — the parent's gasp, the priest's blessing,
// the kid's "Lagi!".
const drawBubble = (text: string) => (p: Pen) => {
  const g = p.g;
  const W = 1024, H = 288, x0 = 26, y0 = 18, x1 = W - 26, y1 = H - 78, r = 64;
  g.beginPath();
  g.moveTo(x0 + r, y0);
  g.lineTo(x1 - r, y0); g.arcTo(x1, y0, x1, y0 + r, r);
  g.lineTo(x1, y1 - r); g.arcTo(x1, y1, x1 - r, y1, r);
  g.lineTo(560, y1);
  g.lineTo(492, H - 14);
  g.lineTo(424, y1);
  g.lineTo(x0 + r, y1); g.arcTo(x0, y1, x0, y1 - r, r);
  g.lineTo(x0, y0 + r); g.arcTo(x0, y0, x0 + r, y0, r);
  g.closePath();
  g.fillStyle = "#ffffff"; g.fill();
  g.lineWidth = 13; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  const fs = Math.min(104, Math.floor(920 / Math.max(1, text.length) / 0.5));
  g.font = `700 ${fs}px Nunito, Arial, sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#20242c";
  g.fillText(text, W / 2, (y0 + y1) / 2 + 4);
};
// a burst of rose petals the priest sprinkles
// over the babies (shot 7): pink + red + gold
// petals on a soft transparent canvas.
const drawPetalBurst = (p: Pen) => {
  const g = p.g;
  const cols = ["#e0483e", "#e07b9a", "#ffd23e", "#e0483e", "#e07b9a", "#ffd23e", "#e0483e", "#e07b9a", "#ffd23e", "#e0483e", "#e07b9a", "#ffd23e", "#e0483e", "#e07b9a"];
  const pts: [number, number, number, number][] = [
    [40, 60, 16, 0.4], [90, 30, 13, -0.5], [140, 70, 17, 0.9], [190, 40, 14, -0.2], [230, 90, 15, 0.6],
    [60, 130, 14, -0.8], [110, 110, 18, 0.3], [160, 140, 13, -0.4], [210, 130, 16, 0.8], [45, 200, 15, 0.2],
    [100, 190, 13, -0.6], [150, 210, 17, 0.5], [200, 200, 14, -0.3], [235, 170, 12, 0.9],
  ];
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r, rot] = pts[i];
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = cols[i]; g.globalAlpha = 0.95;
    g.beginPath(); g.ellipse(0, 0, r * 0.55, r, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.globalAlpha = 1;
};

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const cx = SET_CXS[id - 1];

  // a standing figure: stamp bob + gesturing arm
  // + head tilt, blob at the feet
  const stand = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1, pitch = 0, masked = false) => {
    const x = cx + ox, z = oz;
    const mk = masked ? personMasked : person;
    out.places.push(mk(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc, pitch));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a walking figure: glides from (ox0,oz0) to
  // (ox1,oz1) as the shot progress runs p0..p1,
  // legs swinging with the distance covered
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1, pitch = 0, masked = false) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    const mk = masked ? personMasked : person;
    out.places.push(mk(cam, who, x, GROUND_Y, z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc, pitch));
    blob(out, x, GROUND_Y, z, sc);
  };
  // THE LEAP: a figure runs from (ox0) to (ox1)
  // along z=oz while arcing up between shot
  // progress u0..u1 — the Colacho's jump over the
  // mattresses. u0 may be NEGATIVE so the figure
  // is already AIRBORNE at frame 0 (shot 1).
  const leap = (who: Who, ox0: number, ox1: number, oz: number, u0: number, u1: number, h: number, expr: Expr, sc = 1) => {
    const ju = clamp01((u - u0) / Math.max(0.001, u1 - u0));
    const jy = h * Math.sin(Math.PI * ju);
    const x = cx + lerp(ox0, ox1, u);
    const dist = Math.hypot(ox1 - ox0, 0) * u;
    out.places.push(personMasked(cam, who, x, GROUND_Y + jy, oz,
      { mode: "march", phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: 0 }, sc, jy > 0.05 ? 0.12 : 0));
    blob(out, x, GROUND_Y, oz, sc);
  };
  // a crouching figure: lower + smaller, arms
  // held low — a parent by a mattress, a tired
  // Colacho kneeling after the jump.
  const crouch = (who: Who, ox: number, oz: number, expr: Expr, sc = 1, masked = false) => {
    const x = cx + ox, z = oz;
    const mk = masked ? personMasked : person;
    out.places.push(mk(cam, who, x, GROUND_Y - 0.08 + stamp(tt, who.i) * 0.5, z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 1.2, 0.15, 0.5), headTilt: signTilt(tt, who.i) }, sc * 0.88));
    blob(out, x, GROUND_Y, z, sc * 0.88);
  };
  // a figure bouncing in place with excitement —
  // the kid, or the Colacho waving after the leap.
  const bounce = (who: Who, ox: number, oz: number, expr: Expr, sc = 1, rate = 3.2, masked = false) => {
    const x = cx + ox, z = oz;
    const jy = 0.22 * Math.abs(Math.sin(tt * rate + who.i));
    const mk = masked ? personMasked : person;
    out.places.push(mk(cam, who, x, GROUND_Y + jy, z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 2.4, 0.7, 1.0), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a speech bubble above a speaker at (ox, oz):
  // pops in at shot-progress `at` (0..1), then
  // wobbles gently; width scales with the text.
  const bubble = (ox: number, oz: number, text: string, at = 0, sc = 1, wide = 0) => {
    const pop = easeOut(clamp01((u - at) / 0.12));
    if (pop <= 0.01) return;
    const wBase = wide > 0 ? wide : Math.min(3.1, 0.95 + text.length * 0.115);
    const w = wBase * (0.35 + 0.65 * pop) * sc;
    const h = w * (288 / 1024);
    const x = cx + ox, y = GROUND_Y + 2.16 * sc + 0.62 + h / 2 + Math.sin(tt * 2.1 + ox) * 0.03;
    out.fx.push({
      key: `bub|${text}`, cw: 1024, ch: 288, draw: drawBubble(text),
      x, y, z: oz, w, h, rot: 0.045 * Math.sin(tt * 1.7 + ox * 2.3),
    });
  };

  if (id === 1) {
    // HOOK (CLOSE-UP→WIDE pull-back, set A): the
    // LEAP itself — the yellow-red Colacho already
    // AIRBORNE over the row of mattresses with
    // babies at frame 0; parents crouch at the
    // sides gasping, villagers cheer, the kid
    // bounces with excitement.
    leap(COLACHO, -1.8, 3.5, ROW_Z, -0.15, 0.55, 1.05, "grin");
    crouch(MOTHER, -4.2, -3.4, cyc(tt, 71, ["shock", "nervous"]));
    bubble(-4.2, -3.4, "Aduh!", 0.05, 0.85);
    crouch(FATHER, 4.2, -3.4, cyc(tt, 73, ["shock", "grin"]));
    stand(VILLAGER1, -3.0, -6.8, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    stand(VILLAGER2, 3.0, -6.8, cyc(tt, 77, ["laugh", "grin"]), 0.6, 0.99, 1.8);
    bounce(KID, 5.2, -1.8, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
  }

  if (id === 2) {
    // CONTEXT (TRACKING, set A): the camera
    // travels down the Spanish street with the
    // Colacho + his partner warming up; locals
    // wave from balconies and doorways, bunting
    // overhead, the mattress row being laid out.
    walk(COLACHO, -1.5, 4.5, -2.5, -5.0, u, cyc(tt, 41, ["grin", "neutral"]), "march", 1, 0, true);
    walk(COLACHO2, -3.5, 5.0, -4.0, -4.5, u, cyc(tt, 43, ["grin", "laugh"]), "march", 0.97, 0, true);
    stand(VILLAGER1, -4.3, -5.9, cyc(tt, 75, ["grin", "neutral"]), 0.6, 0.99, 1.8);
    bubble(-4.3, -5.9, "¡Vamos!", 0.05);
    stand(VILLAGER2, 4.3, -6.2, cyc(tt, 77, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bubble(4.3, -6.2, "¡Colacho!", 0.3);
    stand(MOTHER, -4.5, -2.5, cyc(tt, 71, ["grin", "neutral"]), 0.5, 0.9, 1.5);
    walk(KID, -4.0, 6.0, -3.2, -3.5, u, "grin", "march", KID_SCALE);
  }

  if (id === 3) {
    // MOCKERY (ARC, set A): the partner delivers
    // the quoted joke — his masked face deadpan
    // while his body cracks up; the parents
    // exchange a baffled "??" behind the row.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(COLACHO2, 1.5, -2.9, flap, 0.6, 0.99, 2.2, 0.95, 0, true);
    bubble(1.5, -2.9, "Penitipan anak paling ekstrem!", 0.1, 0.9, 3.1);
    stand(COLACHO, -1.35, -3.1, cyc(tt, 41, ["laugh", "grin"]), 0.35, 0.8, 1.6, 1, 0, true);
    crouch(MOTHER, -1.9, -4.0, cyc(tt, 71, ["dazed", "neutral"]));
    bubble(-1.9, -4.0, "??", 0.4, 0.8);
    crouch(FATHER, 1.9, -4.0, cyc(tt, 73, ["dazed", "shock"]));
    bubble(1.9, -4.0, "??", 0.5, 0.8);
    walk(VILLAGER1, -5.5, -6.5, 5.5, -6.5, u, "neutral", "stroll", 0.95);
  }

  if (id === 4) {
    // ESCALATION (CRANE UP, set B): the church
    // plaza — the long mattress row, the church
    // behind, parents cradling babies, the
    // Colacho sprinting across the plaza toward
    // his run-up while the priest raises a hand.
    walk(COLACHO, -5.0, -2.5, 5.0, -2.5, u, cyc(tt, 41, ["grin", "neutral"]), "march", 1, 0, true);
    stand(PRIEST, 1.5, -7.0, cyc(tt, 91, ["neutral", "grin"]), 0.8, 1.0, 1.3);
    bubble(1.5, -7.0, "Diberkati!", 0.15);
    crouch(MOTHER, -2.5, -3.5, cyc(tt, 71, ["nervous", "grin"]));
    crouch(FATHER, 2.5, -3.5, cyc(tt, 73, ["grin", "neutral"]));
    stand(VILLAGER1, -4.5, -6.5, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    stand(VILLAGER2, 4.5, -6.5, cyc(tt, 77, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    bounce(KID, 5.0, -1.5, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
  }

  if (id === 5) {
    // "WAIT…?" (WHIP-PAN + PUSH, set D): the
    // whip starts on the kid's puzzled face (left)
    // then lands on the SINGLE MATTRESS close-up —
    // the baby on it, the Colacho at the far end
    // of the street taking his run-up. (FUJI
    // LESSON: the whip lands on the mattress +
    // the baby + the runner — never a bare wall).
    stand(KID, -2.1, -2.5, cyc(tt, 93, ["shock", "nervous", "dazed"], 0.45), 0.3, 0.7, 1.5, KID_SCALE);
    crouch(MOTHER, -1.8, -3.8, cyc(tt, 71, ["nervous", "shock"]));
    crouch(FATHER, 1.8, -3.8, cyc(tt, 73, ["nervous", "grin"]));
    stand(PRIEST, 0, -7.5, cyc(tt, 91, ["neutral", "grin"]), 0.8, 1.0, 1.2);
    walk(COLACHO, 0, -12.0, 0, -8.5, u, cyc(tt, 41, ["grin", "neutral"]), "march", 0.9, 0, true);
  }

  if (id === 6) {
    // THE TWIST (PUSH-IN, set C): the LEAP in
    // full — the Colacho airborne over the
    // babies, the crowd roaring, rose petals in
    // the air; parents dazed, then laughing.
    leap(COLACHO, -3.5, 4.0, ROW_Z, 0.35, 0.8, 1.0, "grin");
    crouch(MOTHER, -3.8, -3.2, u < 0.5 ? cyc(tt, 71, ["shock", "dazed"]) : cyc(tt, 71, ["laugh", "grin"], 0.5));
    crouch(FATHER, 3.8, -3.2, u < 0.5 ? cyc(tt, 73, ["shock", "dazed"]) : cyc(tt, 73, ["laugh", "grin"], 0.5));
    stand(VILLAGER1, -4.5, -7.0, cyc(tt, 75, ["laugh", "grin"]), 0.6, 0.99, 1.9);
    stand(VILLAGER2, 4.5, -7.0, cyc(tt, 77, ["laugh", "grin"]), 0.6, 0.99, 1.8);
    bounce(KID, 5.2, -1.5, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE, 3.6);
  }

  if (id === 7) {
    // EXPLANATION (ORBIT, set B): the priest
    // blesses the babies and sprinkles rose
    // petals over the row while the parents
    // stand relieved; the tired Colacho kneels
    // after his jump, the kid bouncing "Lagi!".
    stand(PRIEST, 0.5, -8.0, cyc(tt, 91, ["neutral", "relief"]), 0.8, 1.0, 1.2);
    bubble(0.5, -8.0, "Diberkati!", 0.1);
    if (u > 0.3) {
      out.fx.push({
        key: "petalburst", cw: 256, ch: 256, draw: drawPetalBurst,
        x: cx, y: 2.6, z: -5, w: 3.2, h: 1.8, soft: true,
      });
    }
    stand(MOTHER, -2.0, -3.5, cyc(tt, 71, ["relief", "grin"]), 0.3, 0.7, 1.3);
    stand(FATHER, 2.0, -3.5, cyc(tt, 73, ["relief", "grin"]), 0.3, 0.7, 1.2);
    crouch(COLACHO, 2.5, -3.0, cyc(tt, 41, ["relief", "grin"]), 0.9, true);
    bounce(KID, 4.5, -2.5, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
    bubble(4.5, -2.5, "Lagi!", 0.35, 0.8);
  }

  if (id === 8) {
    // THE HONEST NUANCE (TRACKING, set A): the
    // camera tracks along the street to the
    // church door — the priest shrugs, the
    // village celebrates anyway — then to the
    // garage doorway where a Colacho practices
    // his jump over pillows.
    stand(PRIEST, -1.0, -4.0, cyc(tt, 91, ["dazed", "neutral"]), 0.3, 0.7, 1.3);
    bubble(-1.0, -4.0, "Gereja sih nggak dukung…", 0.05, 0.9, 3.0);
    stand(VILLAGER1, -3.5, -5.5, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    leap(COLACHO2, 4.5, 8.0, -1.5, 0.55, 0.85, 0.5, "grin");
    stand(COLACHO, 4.5, -0.5, cyc(tt, 41, ["grin", "neutral"]), 0.5, 0.9, 1.5, 1, 0, true);
    bounce(KID, 3.5, -0.5, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
  }

  if (id === 9) {
    // VILLAGE RE-HOOK (FAST PUSH-IN, set E): the
    // whole village in one vista — stone houses,
    // church, hills — the two devils strolling
    // together, the priest waving, the kid
    // running ahead: four hundred years.
    walk(COLACHO, -2.0, -2.0, 2.0, -2.0, u, cyc(tt, 41, ["grin", "neutral"]), "stroll", 1, 0, true);
    walk(COLACHO2, 2.0, -2.0, 5.5, -2.0, u, cyc(tt, 43, ["grin", "laugh"]), "stroll", 0.97, 0, true);
    stand(PRIEST, 0, -6.0, cyc(tt, 91, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    bubble(0, -6.0, "400 tahun!", 0.08);
    stand(VILLAGER1, -3.5, -4.5, cyc(tt, 75, ["grin", "neutral"]), 0.6, 0.99, 1.7);
    walk(KID, 4.0, 1.0, 6.5, -1.0, u, "grin", "march", KID_SCALE);
    walk(VILLAGER2, -6.0, 2.0, 6.0, 2.0, u, "grin", "stroll", 0.95);
  }

  if (id === 10) {
    // CALLBACK (CRANE DOWN + PULL-BACK, set A):
    // the whole street laughing together — the
    // Colacho bouncing and waving goodbye, the
    // priest and parents cheering, the kid
    // bouncing between them.
    bounce(COLACHO, 0, -4.0, cyc(tt, 41, ["laugh", "grin"]), 1, 3.0, true);
    stand(COLACHO2, 2.0, -3.5, cyc(tt, 43, ["laugh", "grin"]), 0.6, 0.99, 1.8, 0.95, 0, true);
    stand(PRIEST, -2.5, -4.0, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    stand(MOTHER, -1.5, -2.8, cyc(tt, 71, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    stand(FATHER, 1.5, -2.8, cyc(tt, 73, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bounce(KID, 0.6, -2.2, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
    stand(VILLAGER1, -4.0, -5.5, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.5);
    stand(VILLAGER2, 4.0, -5.5, cyc(tt, 77, ["grin", "laugh"]), 0.6, 0.99, 1.5);
  }

  return out;
};
