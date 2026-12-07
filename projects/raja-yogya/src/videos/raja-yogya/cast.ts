// The cast of the RAJA YOGYA frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront),
// acting for real inside the 3D world: the
// SULTAN (maroon + gold cap) — the king who is
// automatically governor; his PATIH (green) who
// runs the court; the PUTRI (pink) who scatters
// the flower offerings; two WARGA (citizens) who
// BOW (sembah) before the throne; the neighbouring
// GOVERNOR (grey suit) who delivers the mockery
// joke; the 1945 STATESMAN reading his
// proclamation; a keraton SOLDIER (shako); a KID
// bouncing with excitement.
// EVERYONE moves in every shot: walking,
// waving, reacting. NO claim boards anywhere:
// the facts ride on the VO, the subtitles and
// the action — the bubbles are DIALOGUE, drawn
// small above the speakers.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
// CHARACTER SCALE (Bayi Bali lesson): Place.scale
// is carried on the MESH by world.ts update()
// (a.mesh.scale.setScalar(sc)) — the KID at
// scale 0.62 renders child-high, NOT adult-high.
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
// SULTAN: maroon jacket, GOLD cap — the king of
// Yogyakarta who is automatically its governor.
const SULTAN: Who = { i: 11, o: { jacket: "#8a2a2e", pants: "#2e3440", boots: "#3a2c20", hat: "cap", cap: "#e8c45a", skin: "#d9a06a" }, okey: "rySultan" };
// PATIH: green jacket, dark hair — the Sultan's
// chief minister, runs the court day to day.
const PATIH: Who = { i: 13, o: { jacket: "#2a6a4a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#1a1a20", skin: "#d9a06a" }, okey: "ryPatih" };
// PUTRI: pink kebaya jacket, dark hair — the
// princess who scatters the flower offerings.
const PUTRI: Who = { i: 91, o: { jacket: "#d94f70", pants: "#f2ede2", boots: "#5a3b2a", hat: "hair", hair: "#2a1408", skin: "#eec39a" }, okey: "ryPutri" };
// WARGA1: blue jacket, white cap — a citizen
// who bows (sembah) before the throne.
const WARGA1: Who = { i: 75, o: { jacket: "#2a5a7a", pants: "#f2ede2", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", skin: "#eec39a" }, okey: "ryWarga1" };
// WARGA2: terracotta jacket, dark hair —
// second citizen, bows and laughs along.
const WARGA2: Who = { i: 77, o: { jacket: "#c96a3a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#2a1a12", skin: "#d9a06a" }, okey: "ryWarga2" };
// GUBERNUR: grey suit jacket — the NEIGHBOURING
// governor who must campaign and can be voted
// out; delivers the mockery joke, gets laughed at.
const GUBERNUR: Who = { i: 79, o: { jacket: "#5a5f6a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#3a3a42", skin: "#eec39a" }, okey: "ryGub" };
// STATESMAN: the 1945 Sultan — brown coat, grey
// hair, walking the square reading his
// proclamation in the explanation shot.
const STATESMAN: Who = { i: 95, o: { jacket: "#7a5230", pants: "#2e3440", boots: "#3a2c20", hat: "hair", hair: "#cfcfcf", skin: "#d9a06a" }, okey: "ryStatesman" };
// KID: sky-blue jacket — scale 0.62 (mesh-scale fix).
const PRAJURIT: Who = { i: 97, o: { jacket: "#357650", pants: "#3d4440", boots: "#2a2a2e", hat: "shako_tall", buttons: "#e8c45a", skin: "#d9a06a" }, okey: "ryPrajurit" };
const KID: Who = { i: 93, o: { jacket: "#3a9ad9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "ryKid" };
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
// line — the hero's gasp, the sister's warning,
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
// a burst of flower petals the putri shakes
// over the court (shot 7): pink + white + gold
// petals on a soft transparent canvas.
const drawPetalBurst = (p: Pen) => {
  const g = p.g;
  const cols = ["#f2a7c3", "#ffffff", "#ffd23e", "#e07b9a", "#f2a7c3", "#ffffff", "#ffd23e", "#e07b9a", "#f2a7c3", "#ffffff", "#ffd23e", "#e07b9a", "#f7c8d8", "#fff3b0"];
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

// GOLD DUST SHEET (shot 1 hook): a vertically
// TILEABLE canvas of falling golden sparkles —
// gold + white glints on transparency. stage()
// stacks two sheets per depth layer and scrolls
// them downward; because the pattern tiles, the
// sparkle falls forever with no pop. (The throne
// alone is a still prop — the dust is what makes
// frame 0 MOVE around the anomaly.)
const drawGoldDust = (p: Pen) => {
  const g = p.g;
  const cols = ["#ffd166", "#fff3b0", "#e8c45a", "#ffffff", "#f7c948", "#ffe9a8"];
  for (let i = 0; i < 260; i++) {
    const x = hh(i, 41) * 512;
    const y = hh(i, 42) * 512;
    const len = 4 + hh(i, 43) * 7;
    const wdt = 1.5 + hh(i, 44) * 2.0;
    g.fillStyle = cols[i % cols.length];
    g.globalAlpha = 0.45 + hh(i, 45) * 0.5;
    for (const dy of [-512, 0, 512]) {
      g.beginPath();
      g.ellipse(x, y + dy, wdt, len, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;
};
// SASH BAND (shot 1): the royal sash the Sultan
// wears across his torso — deep red with gold
// diagonal bands and a gold medallion at the
// centre. Drawn on a 512×96 canvas, placed
// across the Sultan's chest so he reads as a
// KING at frame 0, not a man standing around.
const drawSashBand = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#a52a3a";
  g.fillRect(0, 0, 512, 96);
  g.strokeStyle = "#e8c45a";
  g.lineWidth = 10;
  for (let x = -96; x < 560; x += 44) {
    g.beginPath(); g.moveTo(x, 100); g.lineTo(x + 52, -4); g.stroke();
  }
  g.strokeStyle = "#7a1a28"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(0, 6); g.lineTo(512, 6); g.stroke();
  g.beginPath(); g.moveTo(0, 90); g.lineTo(512, 90); g.stroke();
  g.fillStyle = "#ffd166";
  g.beginPath(); g.ellipse(256, 48, 34, 26, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#b8860b"; g.lineWidth = 6; g.stroke();
};
// THE CROWN (shots 1 + 6): a golden crown with
// five points and red jewels, drawn on a
// 512×288 canvas, floating exactly on the
// Sultan's head — the single clearest "this man
// is a KING" signal in the frame.
const drawCrown = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#e8c45a";
  g.strokeStyle = "#8a6a10"; g.lineWidth = 7; g.lineJoin = "round";
  g.beginPath();
  g.moveTo(96, 210);
  g.lineTo(76, 84); g.lineTo(168, 156);
  g.lineTo(256, 56); g.lineTo(344, 156);
  g.lineTo(436, 84); g.lineTo(416, 210);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffd166";
  g.fillRect(84, 210, 344, 34);
  g.strokeRect(84, 210, 344, 34);
  for (const [jx, jc] of [[160, "#c0272d"], [256, "#2a7a3a"], [352, "#c0272d"]] as [number, string][]) {
    g.fillStyle = jc;
    g.beginPath(); g.ellipse(jx, 186, 17, 13, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#8a6a10"; g.lineWidth = 4; g.stroke();
  }
  for (const tx of [76, 256, 436]) {
    g.fillStyle = "#fff3b0";
    g.beginPath(); g.ellipse(tx, tx === 256 ? 48 : 76, 13, 13, 0, 0, Math.PI * 2); g.fill();
  }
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
  const stand = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1, pitch = 0) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y + stamp(tt, who.i), z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc, pitch));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a walking figure: glides from (ox0,oz0) to
  // (ox1,oz1) as the shot progress runs p0..p1,
  // legs swinging with the distance covered
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1, pitch = 0) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    out.places.push(person(cam, who, x, GROUND_Y, z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc, pitch));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a crouching figure: lower + smaller, arms
  // held low — an abdi dalem BOWING (sembah)
  // before the throne, or a tired citizen.
  const crouch = (who: Who, ox: number, oz: number, expr: Expr, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y - 0.08 + stamp(tt, who.i) * 0.5, z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 1.2, 0.15, 0.5), headTilt: signTilt(tt, who.i) }, sc * 0.88));
    blob(out, x, GROUND_Y, z, sc * 0.88);
  };
  // a figure bouncing in place with excitement —
  // the kid, or the Sultan waving at the end.
  const bounce = (who: Who, ox: number, oz: number, expr: Expr, sc = 1, rate = 3.2) => {
    const x = cx + ox, z = oz;
    const jy = 0.22 * Math.abs(Math.sin(tt * rate + who.i));
    out.places.push(person(cam, who, x, GROUND_Y + jy, z,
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
  // the crown on the Sultan's head at (ox, oz)
  const crown = (ox: number, oz: number) => {
    out.fx.push({
      key: "rycrown", cw: 512, ch: 288, draw: drawCrown,
      x: cx + ox, y: GROUND_Y + 2.14 + stamp(tt, 11) + 0.04 * Math.sin(tt * 2.2), z: oz, w: 0.92, h: 0.52,
    });
  };

  if (id === 1) {
    // HOOK (CLOSE-UP→WIDE pull-back, set A): the
    // THRONE itself — the golden singgasana
    // towering behind the crowned Sultan at
    // frame 0, gold dust already falling around
    // him, the abdi dalem BOWING at both sides,
    // the patih + putri presenting offerings.
    stand(SULTAN, 0, ROW_Z + 1.35, cyc(tt, 11, ["grin", "stern"]), 0.25, 0.55, 1.1);
    crown(0, ROW_Z + 1.48);
    // the royal sash across the Sultan's torso
    out.fx.push({
      key: "rysashband", cw: 512, ch: 96, draw: drawSashBand,
      x: cx, y: 1.18, z: ROW_Z + 1.48, w: 1.04, h: 0.195,
    });
    // GOLD DUST — two depth layers of scrolling
    // tileable sparkle sheets around the throne,
    // falling from frame 0.
    const DUST_H = 3.4;
    const dustLayer = (z: number, speed: number, wdt: number, keyP: string) => {
      const off = ((tt * speed) % 1) * DUST_H;
      for (const k of [0, 1]) {
        out.fx.push({
          key: `${keyP}${k}`, cw: 512, ch: 512, draw: drawGoldDust,
          x: cx, y: 1.7 + k * DUST_H - off, z, w: wdt, h: DUST_H, soft: true,
        });
      }
    };
    dustLayer(ROW_Z + 1.9, 0.5, 4.4, "rydustF");
    dustLayer(ROW_Z - 0.25, 0.38, 5.6, "rydustB");
    // The "Gubernur?!" bubble pops at u=0.45,
    // after the pull-back starts — popping it
    // early clips it off-frame left (el-colacho
    // v3 lesson).
    bubble(0, ROW_Z + 1.35, "Gubernur?!", 0.45, 0.9);
    stand(PATIH, -1.5, ROW_Z + 0.8, cyc(tt, 13, ["grin", "neutral"]), 0.6, 0.99, 1.8);
    stand(PUTRI, 1.5, ROW_Z + 0.8, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.99, 1.8);
    // petal bursts pulsing at their hands — they
    // are SCATTERING flower offerings, visibly.
    const scatter = (sx: number, ph: number) => {
      const sc5 = 0.75 + 0.25 * Math.sin(tt * 3.2 + ph);
      out.fx.push({
        key: "petalburst", cw: 256, ch: 256, draw: drawPetalBurst,
        x: cx + sx, y: 2.0, z: ROW_Z + 0.95, w: 1.5 * sc5, h: 1.1 * sc5, soft: true,
      });
    };
    scatter(-1.3, 0);
    scatter(1.3, 2.1);
    // the abdi dalem BOWING (crouch = sembah)
    crouch(WARGA1, -2.6, -3.2, cyc(tt, 75, ["grin", "neutral"]));
    crouch(WARGA2, 2.6, -3.2, cyc(tt, 77, ["neutral", "grin"]));
    bounce(KID, 1.0, -2.8, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
  }

  if (id === 2) {
    // CONTEXT (TRACKING, set A): the camera
    // travels down the keraton courtyard with
    // the Sultan + patih; citizens wave from
    // the sides, bunting overhead.
    walk(SULTAN, -2.0, 4.0, -2.8, -5.0, u, cyc(tt, 11, ["grin", "neutral"]), "march");
    walk(PATIH, -4.0, 4.5, -4.5, -4.0, u, cyc(tt, 13, ["grin", "laugh"]), "march", 0.97);
    stand(WARGA1, -5.5, -5.5, cyc(tt, 75, ["grin", "neutral"]), 0.6, 0.99, 1.8);
    bubble(-5.5, -5.5, "Sugeng!", 0.05);
    stand(WARGA2, -5.0, -3.5, cyc(tt, 77, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bubble(-5.0, -3.5, "Rawuh!", 0.3);
    stand(PUTRI, -4.5, -2.5, cyc(tt, 91, ["grin", "neutral"]), 0.5, 0.9, 1.5);
    walk(KID, -4.0, 6.0, -3.2, -3.5, u, "grin", "march", KID_SCALE);
  }

  if (id === 3) {
    // MOCKERY (ARC, set A): the neighbouring
    // GOVERNOR delivers the quoted joke — envy
    // on his face while his body cracks up; the
    // Sultan shrugs beside him; the citizens
    // exchange a baffled "??" behind the throne.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(GUBERNUR, 1.5, -2.9, flap, 0.6, 0.99, 2.2, 0.95);
    bubble(1.5, -2.9, "Gak usah kampanye!", 0.1, 0.9, 3.1);
    stand(SULTAN, -1.35, -3.1, cyc(tt, 11, ["laugh", "grin"]), 0.35, 0.8, 1.6);
    crown(-1.35, -2.95);
    crouch(WARGA1, -1.9, -4.0, cyc(tt, 75, ["dazed", "neutral"]));
    bubble(-1.9, -4.0, "??", 0.4, 0.8);
    crouch(WARGA2, 1.9, -4.0, cyc(tt, 77, ["dazed", "shock"]));
    bubble(1.9, -4.0, "??", 0.5, 0.8);
    walk(PUTRI, -5.5, -6.5, 5.5, -6.5, u, "neutral", "stroll", 0.95);
  }

  if (id === 4) {
    // ESCALATION (CRANE UP, set B): the
    // alun-alun — kirab soldiers marching in
    // rows, the Sultan standing tall by the
    // pendopo steps counting the years, the
    // patih nervous beside him.
    walk(PRAJURIT, -3.5, -8.0, 5.0, -8.0, u, cyc(tt, 97, ["stern", "neutral"]), "march");
    walk(WARGA2, -4.5, -10.0, 3.0, -10.0, u, cyc(tt, 77, ["grin", "laugh"]), "march", 0.97);
    stand(SULTAN, 1.5, -7.0, cyc(tt, 11, ["neutral", "grin"]), 0.8, 1.0, 1.3);
    crown(1.5, -6.85);
    bubble(1.5, -7.0, "Dari 1998!", 0.15);
    stand(PATIH, -2.5, -7.5, cyc(tt, 13, ["nervous", "grin"]), 0.6, 0.99, 1.7);
    stand(PUTRI, -4.5, -9.0, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    bounce(KID, 3.5, -6.0, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
  }

  if (id === 5) {
    // "WAIT…?" (WHIP-PAN + PUSH, set D): the
    // whip starts on the puzzled citizen's face
    // (left) then lands on the BALLOT BOX
    // close-up — the dusty voting box, the
    // putri behind it, the governor shrugging:
    // nobody here votes for a governor. (FUJI
    // LESSON: the whip lands on the box + a
    // character — never a bare wall).
    stand(WARGA1, -3.8, -2.5, cyc(tt, 75, ["shock", "nervous", "dazed"], 0.45), 0.3, 0.7, 1.5);
    crouch(PATIH, -1.0, -4.2, cyc(tt, 13, ["nervous", "shock"]));
    stand(PUTRI, 0, -7.5, cyc(tt, 91, ["neutral", "grin"]), 0.8, 1.0, 1.2);
    walk(WARGA2, 0, -12.0, 0, -8.5, u, cyc(tt, 77, ["grin", "neutral"]), "march", 0.9);
    stand(GUBERNUR, 2.0, -3.0, cyc(tt, 79, ["grin", "neutral"]), 0.6, 0.99, 1.6);
  }

  if (id === 6) {
    // THE TWIST (PUSH-IN, set C): the GOLDEN
    // THRONE + CROWN — the gold filling the
    // frame; the patih bowing deep, the court
    // dazed, then laughing. The cast stands
    // CLOSE IN (±1.7/±2.4) so the push-in keeps
    // everyone beside the throne (wine-fountain
    // v2 lesson). NO bubble here — a bubble at
    // the frame edge gets clipped by the
    // push-in (wine-fountain v3).
    stand(SULTAN, -1.7, -3.0, u < 0.5 ? cyc(tt, 11, ["shock", "dazed"]) : cyc(tt, 11, ["laugh", "grin"], 0.5));
    crown(-1.7, -2.95);
    crouch(PATIH, 1.7, -3.0, u < 0.5 ? cyc(tt, 13, ["shock", "dazed"]) : cyc(tt, 13, ["laugh", "grin"], 0.5));
    stand(PUTRI, -2.4, -6.8, cyc(tt, 91, ["laugh", "grin"]), 0.6, 0.99, 1.9);
    stand(WARGA1, 2.4, -6.8, cyc(tt, 75, ["laugh", "grin"]), 0.6, 0.99, 1.8);
    bounce(KID, 1.3, -1.6, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE, 3.6);
  }

  if (id === 7) {
    // EXPLANATION (ORBIT, set B): the 1945
    // statesman walks the square reading his
    // proclamation while the putri scatters
    // petals over the court; the kid bouncing
    // "Seumur hidup!".
    stand(PUTRI, 0.5, -8.0, cyc(tt, 91, ["neutral", "relief"]), 0.8, 1.0, 1.2);
    bubble(0.5, -8.0, "1945!", 0.1);
    if (u > 0.3) {
      out.fx.push({
        key: "petalburst", cw: 256, ch: 256, draw: drawPetalBurst,
        x: cx, y: 2.6, z: -5, w: 3.2, h: 1.8, soft: true,
      });
    }
    crouch(WARGA1, -2.0, -3.5, cyc(tt, 75, ["relief", "grin"]));
    stand(PATIH, 2.0, -3.5, cyc(tt, 13, ["relief", "grin"]), 0.3, 0.7, 1.3);
    crouch(SULTAN, 1.2, -4.5, cyc(tt, 11, ["relief", "grin"]), 0.9);
    walk(STATESMAN, -5.5, -6.0, 5.5, -6.0, u, cyc(tt, 95, ["neutral", "grin"]), "stroll", 0.95);
    bounce(KID, 2.8, -2.0, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
    bubble(2.8, -2.0, "Seumur hidup!", 0.35, 0.8);
  }

  if (id === 8) {
    // THE HONEST NUANCE (TRACKING, set A): the
    // camera tracks along the courtyard to the
    // relaxed citizens — the putri shrugs, the
    // citizens laugh, one protester raises his
    // hands then laughs along anyway.
    stand(PUTRI, 0.5, -4.5, cyc(tt, 91, ["dazed", "neutral"]), 0.3, 0.7, 1.3);
    bubble(0.5, -4.5, "Santai aja!", 0.05, 0.5, 2.4);
    stand(WARGA1, -3.5, -5.5, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    stand(WARGA2, 6.3, -1.6, cyc(tt, 77, ["grin", "laugh"]), 0.6, 0.99, 1.8);
    bubble(6.3, -1.6, "Protes!", 0.3, 0.7);
    stand(SULTAN, 5.5, -1.5, cyc(tt, 11, ["grin", "neutral"]), 0.5, 0.9, 1.5);
    crown(5.5, -1.35);
    bounce(KID, 5.2, -1.2, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
  }

  if (id === 9) {
    // TOWN RE-HOOK (FAST PUSH-IN, set E): the
    // whole town in one vista — keraton, Tugu,
    // joglo roofs, Merapi — the Sultan +
    // patih strolling, the putri waving, the
    // kid running ahead: the ONLY province.
    walk(SULTAN, -1.5, -6.0, -1.0, -2.0, u, cyc(tt, 11, ["grin", "neutral"]), "stroll");
    walk(PATIH, 1.5, -6.0, 1.0, -2.0, u, cyc(tt, 13, ["grin", "laugh"]), "stroll", 0.97);
    stand(PUTRI, 0, -8.0, cyc(tt, 91, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    bubble(0, -8.0, "Satu-satunya!", 0.08);
    walk(WARGA1, -3.0, -4.5, -1.5, -3.0, u, "grin", "stroll", 0.95);
    walk(KID, 3.0, 1.0, 1.2, -1.0, u, "grin", "march", KID_SCALE);
  }

  if (id === 10) {
    // CALLBACK (CRANE DOWN + PULL-BACK, set A):
    // the whole courtyard laughing together —
    // the Sultan bouncing and waving goodbye by
    // the throne, the court cheering, the kid
    // bouncing between them, even the governor
    // laughing along.
    bounce(SULTAN, 0, -4.0, cyc(tt, 11, ["laugh", "grin"]), 1, 3.0);
    stand(PATIH, 2.0, -3.5, cyc(tt, 13, ["laugh", "grin"]), 0.6, 0.99, 1.8, 0.95);
    stand(PUTRI, -2.5, -4.0, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    stand(WARGA1, -1.5, -2.8, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    stand(WARGA2, 1.5, -2.8, cyc(tt, 77, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bounce(KID, 0.6, -2.2, cyc(tt, 93, ["grin", "laugh"]), KID_SCALE);
    stand(GUBERNUR, -4.0, -5.5, cyc(tt, 79, ["grin", "laugh"]), 0.6, 0.99, 1.5);
    stand(PRAJURIT, 4.0, -5.5, cyc(tt, 97, ["grin", "laugh"]), 0.6, 0.99, 1.5);
  }

  return out;
};
