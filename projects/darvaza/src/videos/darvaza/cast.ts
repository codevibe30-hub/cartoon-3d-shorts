// The cast of the Darvaza frame as lit flat sprites in
// the 3D world: the series hero narrator (teal shirt,
// cream cap) and his friend (mustard shirt, black hair),
// both IN CONSTANT MOTION in every shot (format revision
// 29 Nov 2026: no character may stand idle in frame), plus
// a third figure in a silver heat suit for the descent.
// Props — flame jets, ground cracks, the giant match, the
// camp tent + chairs, the melting iron bar, marshmallow
// sticks, the descent tripod. NO claim boards anywhere
// (29 Nov 2026): the facts ride on the VO, the subtitles
// and the action. Same pool machinery as the house style:
// one canvas per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, fxNote, fxBurst, fxPuff, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, smooth, HERO_SPOT, FRIEND_SPOT } from "./story";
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
const HERO: Who = { i: 41, o: { jacket: "#2e7f86", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f2ede2" }, okey: "darHero" };
// FRIEND: mustard shirt, black hair — the local guide who
// has seen this desert do impossible things before.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "darFriend" };
// THE DIVER: a silver heat-suit figure (shot 7) — the one
// person who ever went down into the pit and came back.
const SUIT: Who = { i: 87, o: { jacket: "#d8dee6", pants: "#c2cad4", boots: "#8a939e", hat: "cap", cap: "#eef2f6", skin: "#f5c9a0" }, okey: "darSuit" };

// ---------------- episode props (drawn, never pasted) ----------------
/** A cluster of flame tongues for rim accents and the
 *  ignition burst: layered teardrops, white-hot hearts.
 *  1024x640. */
export const drawFlameJet = (p: Pen) => {
  const g = p.g;
  const tongues: [number, number, number, number][] = [
    [180, 620, 150, 380], [330, 630, 190, 470], [512, 640, 230, 540], [690, 630, 185, 450], [845, 620, 145, 360], [420, 635, 120, 300], [605, 635, 115, 285],
  ];
  for (const [cx, base, w, h] of tongues) {
    const grad = g.createLinearGradient(0, base, 0, base - h);
    grad.addColorStop(0, "#ff7a14"); grad.addColorStop(0.5, "#ffa02a"); grad.addColorStop(1, "rgba(255,90,16,0.12)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(cx - w / 2, base);
    g.bezierCurveTo(cx - w * 0.52, base - h * 0.45, cx - w * 0.16, base - h * 0.72, cx + w * 0.05, base - h);
    g.bezierCurveTo(cx + w * 0.2, base - h * 0.7, cx + w * 0.52, base - h * 0.44, cx + w / 2, base);
    g.closePath(); g.fill();
    const core = g.createLinearGradient(0, base, 0, base - h * 0.62);
    core.addColorStop(0, "rgba(255,246,200,0.98)"); core.addColorStop(1, "rgba(255,190,70,0)");
    g.fillStyle = core;
    g.beginPath();
    g.moveTo(cx - w * 0.22, base);
    g.bezierCurveTo(cx - w * 0.2, base - h * 0.3, cx - w * 0.05, base - h * 0.45, cx + w * 0.03, base - h * 0.62);
    g.bezierCurveTo(cx + w * 0.1, base - h * 0.42, cx + w * 0.22, base - h * 0.28, cx + w * 0.22, base);
    g.closePath(); g.fill();
  }
  // embers spitting off the tops
  const rs = rng(71);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(255,${150 + Math.floor(rs() * 80)},60,${0.5 + rs() * 0.5})`;
    g.beginPath(); g.arc(rs() * 1024, 60 + rs() * 300, 2.5 + rs() * 4.5, 0, 7); g.fill();
  }
};
/** Jagged ground cracks radiating from a centre — the
 *  desert floor giving way (shot 2). 1024x1024, flat. */
export const drawCracks = (p: Pen) => {
  const g = p.g;
  const rs = rng(23);
  g.strokeStyle = "#2e1c0e"; g.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rs() * 0.5;
    g.lineWidth = 13 - i * 0.7;
    g.beginPath(); g.moveTo(512, 512);
    let x = 512, y = 512, d = 0;
    for (let seg = 0; seg < 4; seg++) {
      d += 90 + rs() * 70;
      const nx = 512 + Math.cos(a + (rs() - 0.5) * 0.44) * d, ny = 512 + Math.sin(a + (rs() - 0.5) * 0.44) * d;
      g.quadraticCurveTo(x + (rs() - 0.5) * 36, y + (rs() - 0.5) * 36, nx, ny);
      x = nx; y = ny;
    }
    g.stroke();
    // a branch crack
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(512 + Math.cos(a) * 150, 512 + Math.sin(a) * 150);
    g.lineTo(512 + Math.cos(a + 0.6) * 260, 512 + Math.sin(a + 0.6) * 260); g.stroke();
  }
  // dark hollow heart where the floor is caving in
  const gr = g.createRadialGradient(512, 512, 8, 512, 512, 130);
  gr.addColorStop(0, "rgba(16,8,2,0.85)"); gr.addColorStop(1, "rgba(16,8,2,0)");
  g.fillStyle = gr; g.fillRect(382, 382, 260, 260);
};
/** The giant match, lit: a long wooden stick, red head
 *  wrapped in a teardrop flame. 256x512. */
export const drawMatch = (p: Pen) => {
  const g = p.g;
  g.save();
  g.translate(128, 256); g.rotate(0.5); g.translate(-128, -256);
  g.fillStyle = "#d9b06a";
  g.fillRect(112, 190, 32, 300);
  g.strokeStyle = "#7a5222"; g.lineWidth = 5; g.strokeRect(112, 190, 32, 300);
  g.fillStyle = "rgba(122,82,34,0.5)";
  g.fillRect(120, 200, 5, 280); g.fillRect(134, 200, 4, 280);
  // the head, charring red-black
  const hg = g.createLinearGradient(0, 120, 0, 200);
  hg.addColorStop(0, "#3a1408"); hg.addColorStop(0.55, "#a02c14"); hg.addColorStop(1, "#d94a1e");
  g.fillStyle = hg;
  g.beginPath(); g.ellipse(128, 168, 30, 44, 0, 0, 7); g.fill();
  g.restore();
  // its flame
  const fg = g.createLinearGradient(0, 150, 0, 10);
  fg.addColorStop(0, "rgba(255,150,40,0.95)"); fg.addColorStop(1, "rgba(255,90,16,0.1)");
  g.fillStyle = fg;
  g.beginPath();
  g.moveTo(96, 150);
  g.bezierCurveTo(84, 96, 104, 52, 128, 8);
  g.bezierCurveTo(152, 52, 172, 96, 160, 150);
  g.closePath(); g.fill();
  const cg = g.createLinearGradient(0, 148, 0, 60);
  cg.addColorStop(0, "rgba(255,246,200,0.98)"); cg.addColorStop(1, "rgba(255,190,70,0)");
  g.fillStyle = cg;
  g.beginPath();
  g.moveTo(110, 148);
  g.bezierCurveTo(106, 108, 118, 82, 128, 58);
  g.bezierCurveTo(138, 82, 150, 108, 146, 148);
  g.closePath(); g.fill();
};
/** The camp tent: a cheerful orange dome with a dark door,
 *  guy ropes and pegs. 1024x640. */
export const drawTent = (p: Pen) => {
  const g = p.g;
  // guy ropes + pegs
  g.strokeStyle = "#5e4630"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(210, 470); g.lineTo(70, 590); g.stroke();
  g.beginPath(); g.moveTo(814, 470); g.lineTo(954, 590); g.stroke();
  g.fillStyle = "#8a939e";
  g.beginPath(); g.ellipse(66, 596, 12, 6, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(958, 596, 12, 6, 0, 0, 7); g.fill();
  // dome
  const grad = g.createLinearGradient(0, 130, 0, 610);
  grad.addColorStop(0, "#ff9a3c"); grad.addColorStop(0.6, "#f07f22"); grad.addColorStop(1, "#d96a16");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(140, 610);
  g.bezierCurveTo(160, 330, 300, 150, 512, 140);
  g.bezierCurveTo(724, 150, 864, 330, 884, 610);
  g.closePath(); g.fill();
  g.strokeStyle = "#8a4410"; g.lineWidth = 9;
  g.beginPath();
  g.moveTo(140, 610);
  g.bezierCurveTo(160, 330, 300, 150, 512, 140);
  g.bezierCurveTo(724, 150, 864, 330, 884, 610);
  g.stroke();
  // glossy sweep + seam arcs
  g.strokeStyle = "rgba(255,230,190,0.55)"; g.lineWidth = 10;
  g.beginPath();
  g.moveTo(300, 300); g.bezierCurveTo(340, 220, 420, 176, 500, 168); g.stroke();
  g.strokeStyle = "rgba(138,68,16,0.5)"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(512, 142); g.quadraticCurveTo(500, 380, 512, 608); g.stroke();
  g.beginPath(); g.moveTo(300, 210); g.quadraticCurveTo(330, 400, 318, 608); g.stroke();
  g.beginPath(); g.moveTo(724, 210); g.quadraticCurveTo(694, 400, 706, 608); g.stroke();
  // the door: a dark rounded triangle, flap tied open
  g.fillStyle = "#4a2410";
  g.beginPath();
  g.moveTo(512, 300);
  g.bezierCurveTo(580, 380, 606, 490, 610, 610);
  g.lineTo(414, 610);
  g.bezierCurveTo(418, 490, 444, 380, 512, 300);
  g.closePath(); g.fill();
  g.fillStyle = "#c25e14";
  g.beginPath();
  g.moveTo(610, 610); g.bezierCurveTo(606, 490, 580, 380, 512, 300);
  g.bezierCurveTo(560, 420, 580, 520, 640, 610);
  g.closePath(); g.fill();
  g.strokeStyle = "#8a4410"; g.lineWidth = 6;
  g.beginPath();
  g.moveTo(610, 610); g.bezierCurveTo(606, 490, 580, 380, 512, 300); g.stroke();
  // ground skirt
  g.fillStyle = "#b85c12";
  g.fillRect(140, 596, 744, 16);
};
/** A folding camp chair, front view. 256x256. */
export const drawChair = (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "#4a5058"; g.lineWidth = 11; g.lineCap = "round";
  g.beginPath(); g.moveTo(52, 108); g.lineTo(92, 240); g.stroke();
  g.beginPath(); g.moveTo(204, 108); g.lineTo(164, 240); g.stroke();
  g.beginPath(); g.moveTo(66, 240); g.lineTo(110, 118); g.stroke();
  g.beginPath(); g.moveTo(190, 240); g.lineTo(146, 118); g.stroke();
  // fabric back + seat, teal to match the hero
  g.fillStyle = "#2e7f86";
  g.beginPath(); g.roundRect(44, 18, 168, 62, 14); g.fill();
  g.strokeStyle = "#173f44"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(44, 18, 168, 62, 14); g.stroke();
  g.fillStyle = "#35919b";
  g.beginPath(); g.roundRect(48, 100, 160, 34, 10); g.fill();
  g.strokeStyle = "#173f44";
  g.beginPath(); g.roundRect(48, 100, 160, 34, 10); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.fillRect(58, 26, 140, 12);
};
/** The iron bar on its rock, heating up: `glow` 0..1 in
 *  the key quantises the drawing — dull grey iron, then
 *  cherry red, then a dripping orange melt. 512x384. */
export const drawIronBar = (glow: number) => (p: Pen) => {
  const g = p.g;
  // the rock it lies on
  const rg = g.createLinearGradient(0, 220, 0, 384);
  rg.addColorStop(0, "#9a8464"); rg.addColorStop(1, "#6e563c");
  g.fillStyle = rg;
  g.beginPath();
  g.moveTo(56, 384); g.quadraticCurveTo(90, 250, 220, 232);
  g.quadraticCurveTo(360, 218, 452, 262); g.quadraticCurveTo(486, 320, 470, 384);
  g.closePath(); g.fill();
  g.strokeStyle = "#3e2c18"; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(56, 384); g.quadraticCurveTo(90, 250, 220, 232);
  g.quadraticCurveTo(360, 218, 452, 262); g.quadraticCurveTo(486, 320, 470, 384); g.stroke();
  g.fillStyle = "rgba(240,224,196,0.4)";
  g.beginPath(); g.ellipse(190, 262, 60, 14, -0.14, 0, 7); g.fill();
  // heat halo first (under the bar)
  if (glow > 0.05) {
    const hg = g.createRadialGradient(256, 190, 10, 256, 190, 210);
    hg.addColorStop(0, `rgba(255,140,40,${0.5 * glow})`); hg.addColorStop(1, "rgba(255,120,30,0)");
    g.fillStyle = hg; g.fillRect(0, 0, 512, 384);
  }
  // the bar: dark iron lerping to bright orange
  const lerp = (a: number, b: number) => Math.round(a + (b - a) * glow);
  const barCol = `rgb(${lerp(74, 255)},${lerp(78, 150)},${lerp(86, 30)})`;
  g.save();
  g.translate(256, 196); g.rotate(-0.07); g.translate(-256, -196);
  g.fillStyle = barCol;
  g.beginPath(); g.roundRect(66, 168, 380, 52, 12); g.fill();
  g.strokeStyle = glow > 0.4 ? "#7a2c08" : "#26282e"; g.lineWidth = 7;
  g.beginPath(); g.roundRect(66, 168, 380, 52, 12); g.stroke();
  g.fillStyle = `rgba(255,240,210,${0.18 + 0.5 * glow})`;
  g.fillRect(84, 178, 344, 13);
  // rivet heads
  g.fillStyle = glow > 0.4 ? "#8a3408" : "#33363e";
  for (const rx of [110, 256, 402]) { g.beginPath(); g.arc(rx, 194, 10, 0, 7); g.fill(); }
  g.restore();
  // the melt: a drip stretching off the low end + a
  // glowing puddle droplet on the rock
  if (glow > 0.68) {
    const stretch = (glow - 0.68) / 0.32;
    g.fillStyle = "#ff9a2a";
    g.beginPath();
    g.moveTo(428, 214);
    g.quadraticCurveTo(446, 214 + stretch * 40, 438, 226 + stretch * 62);
    g.quadraticCurveTo(430, 214 + stretch * 40, 428, 214);
    g.closePath(); g.fill();
    g.fillStyle = "#ffb050";
    g.beginPath(); g.ellipse(436, 236 + stretch * 62, 13, 6 + stretch * 3, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(255,170,70,0.85)";
    g.beginPath(); g.ellipse(436, 300, 22 + stretch * 12, 7, 0, 0, 7); g.fill();
  }
};
/** A marshmallow on a stick: state 0 fresh, 1 toasted
 *  golden, 2 charred black and briefly on fire. 256x256. */
export const drawMallow = (state: number) => (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "#7a5222"; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(30, 226); g.lineTo(150, 108); g.stroke();
  g.save();
  g.translate(168, 88); g.rotate(0.5);
  if (state === 0) {
    g.fillStyle = "#fdf6ec";
    g.beginPath(); g.roundRect(-42, -36, 84, 72, 18); g.fill();
    g.strokeStyle = "#cbb69a"; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-42, -36, 84, 72, 18); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath(); g.roundRect(-34, -30, 68, 16, 8); g.fill();
  } else if (state === 1) {
    const tg = g.createLinearGradient(0, -36, 0, 36);
    tg.addColorStop(0, "#e8a84c"); tg.addColorStop(1, "#b06a24");
    g.fillStyle = tg;
    g.beginPath(); g.roundRect(-42, -36, 84, 72, 18); g.fill();
    g.strokeStyle = "#7a4410"; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-42, -36, 84, 72, 18); g.stroke();
    g.fillStyle = "rgba(122,68,16,0.6)";
    g.beginPath(); g.ellipse(-14, 8, 13, 8, 0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(18, -12, 10, 6, -0.2, 0, 7); g.fill();
  } else {
    g.fillStyle = "#26201c";
    g.beginPath(); g.roundRect(-42, -36, 84, 72, 18); g.fill();
    g.strokeStyle = "#0c0a08"; g.lineWidth = 6;
    g.beginPath(); g.roundRect(-42, -36, 84, 72, 18); g.stroke();
    g.fillStyle = "rgba(120,110,100,0.5)";
    g.beginPath(); g.ellipse(-12, -8, 14, 8, 0.3, 0, 7); g.fill();
    // its little flame
    const fg = g.createLinearGradient(0, -40, 0, -110);
    fg.addColorStop(0, "rgba(255,150,40,0.95)"); fg.addColorStop(1, "rgba(255,90,16,0.08)");
    g.fillStyle = fg;
    g.beginPath();
    g.moveTo(-16, -38);
    g.bezierCurveTo(-20, -70, -6, -88, 2, -112);
    g.bezierCurveTo(10, -86, 22, -70, 16, -38);
    g.closePath(); g.fill();
  }
  g.restore();
};
/** The descent tripod: an A-frame over the pit with a
 *  long rope hanging from its apex. 512x1024. */
export const drawCrane = (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "#4a5058"; g.lineCap = "round";
  g.lineWidth = 17;
  g.beginPath(); g.moveTo(256, 60); g.lineTo(96, 990); g.stroke();
  g.beginPath(); g.moveTo(256, 60); g.lineTo(416, 990); g.stroke();
  g.lineWidth = 11;
  g.beginPath(); g.moveTo(168, 560); g.lineTo(344, 560); g.stroke();
  g.beginPath(); g.moveTo(196, 380); g.lineTo(316, 380); g.stroke();
  // apex pulley + drum
  g.fillStyle = "#8a939e";
  g.beginPath(); g.arc(256, 66, 30, 0, 7); g.fill();
  g.strokeStyle = "#2c3036"; g.lineWidth = 7;
  g.beginPath(); g.arc(256, 66, 30, 0, 7); g.stroke();
  g.fillStyle = "#c9552c";
  g.beginPath(); g.roundRect(300, 830, 74, 52, 10); g.fill();
  g.strokeStyle = "#5e2410"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(300, 830, 74, 52, 10); g.stroke();
  // the rope: from the apex straight down
  g.strokeStyle = "#d9c9a0"; g.lineWidth = 8;
  g.beginPath(); g.moveTo(256, 66); g.lineTo(256, 660); g.stroke();
  g.strokeStyle = "rgba(94,70,40,0.6)"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(260, 66); g.lineTo(260, 660); g.stroke();
  // harness hook at the rope's end
  g.strokeStyle = "#2c3036"; g.lineWidth = 9;
  g.beginPath(); g.arc(256, 684, 20, Math.PI * 0.15, Math.PI * 1.45); g.stroke();
};
/** Sweat drops for the heat shots. 128x128, soft. */
export const drawSweat = (p: Pen) => {
  const g = p.g;
  for (const [x, y, s] of [[36, 44, 15], [76, 26, 19], [104, 62, 13]] as const) {
    const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, 2, x, y, s);
    gr.addColorStop(0, "rgba(230,248,255,0.95)"); gr.addColorStop(1, "rgba(120,190,235,0.75)");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x, y - s * 1.25);
    g.bezierCurveTo(x + s * 0.85, y + s * 0.25, x + s * 0.6, y + s, x, y + s);
    g.bezierCurveTo(x - s * 0.6, y + s, x - s * 0.85, y + s * 0.25, x, y - s * 1.25);
    g.closePath(); g.fill();
  }
};
/** A flock of small desert birds bursting off. 512x256. */
export const drawBirds = (p: Pen) => {
  const g = p.g;
  g.strokeStyle = "#22303c"; g.lineWidth = 7; g.lineCap = "round";
  const birds: [number, number, number, number][] = [[90, 120, 34, 0.5], [190, 80, 28, 1.6], [290, 130, 38, 0.9], [390, 76, 26, 2.2], [450, 150, 30, 1.2]];
  for (const [bx, by, bs, ph] of birds) {
    const flap = Math.sin(ph * 3) * 0.35;
    g.beginPath();
    g.moveTo(bx - bs, by + bs * 0.3 * flap + 4);
    g.quadraticCurveTo(bx - bs * 0.4, by - bs * 0.42, bx, by);
    g.quadraticCurveTo(bx + bs * 0.4, by - bs * 0.42, bx + bs, by + bs * 0.3 * flap + 4);
    g.stroke();
  }
};

// ---------------- staging ----------------
const flameFx = (out: Stage, x: number, y: number, z: number, w: number, h: number) => {
  out.fx.push({ key: "darFlames", cw: 1024, ch: 640, draw: drawFlameJet, x, y, z, w, h });
};
const birdsFx = (out: Stage, x: number, y: number, z: number, w: number, rot = 0) => {
  out.fx.push({ key: "darBirds", cw: 512, ch: 256, draw: drawBirds, x, y, z, w, h: w * 0.5, soft: true, rot });
};

const heroAt = (out: Stage, cam: CamInfo, tt: number, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2, wave: 0, blink: lidAt(tt, 0), ...fo };
  out.places.push(person(cam, HERO, x, y, z, d, scale));
  if (y <= 0.01) blob(out, x, 0.05, z, scale * 0.92, 1);
};
const friendAt = (out: Stage, cam: CamInfo, tt: number, x: number, y: number, z: number, fo: FrontOpts, scale = 1.5) => {
  const d: FrontOpts = { expr: "neutral", mode: "stroll", phase: tt * 1.2 + 0.4, wave: 0, blink: lidAt(tt, 1), ...fo };
  out.places.push(person(cam, FRIEND, x, y, z, d, scale));
  if (y <= 0.01) blob(out, x, 0.05, z, scale * 0.92, 1);
};
const sweatAt = (out: Stage, tt: number, x: number, y: number, z: number) => {
  const drop = (tt * 0.8) % 1;
  out.fx.push({ key: "darSweat", cw: 128, ch: 128, draw: drawSweat, x, y: y - drop * 0.55, z, w: 0.34, h: 0.34, soft: true });
};

export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const s = SHOTS[id - 1];
  LNAME = s.light;
  const out: Stage = { places: [], fx: [] };
  const shot = id;
  const t0 = s.a / FPS, t1 = s.b / FPS;
  const u = clamp01((tt - t0) / Math.max(0.01, t1 - t0));
  const [hx, , hz] = HERO_SPOT;
  const [fx2, , fz] = FRIEND_SPOT;

  const note = (x: number, y: number, z: number, kind: number, w = 0.5) => {
    out.fx.push({ key: `note|${kind}`, cw: 200, ch: 200, draw: (p) => fxNote(p, kind, "#1c2a1e"), x, y, z, w, h: w, soft: true });
  };
  const burst = (x: number, y: number, z: number, w = 2.0) => {
    out.fx.push({ key: `burst|${q(tt * 8, 1)}`, cw: 400, ch: 400, draw: (p) => fxBurst(p, 0.55, "#ffd23e", 10, 34, 180), x, y, z, w, h: w, soft: true });
  };
  const puff = (x: number, y: number, z: number, w = 1.6) => {
    out.fx.push({ key: `puff|${q(tt * 5, 1)}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, 0.55), x, y, z, w, h: w, soft: true });
  };

  if (shot === 1) {
    // HOOK: the crater is ALREADY burning (world flames +
    // glow + embers), flame tongues lick over the front
    // rim, and hero + friend MARCH up the dirt track
    // toward it, pointing in shock. Birds scatter off a
    // shrub as they pass.
    const fl = 1 + Math.sin(tt * 10.3) * 0.1 + Math.sin(tt * 23.7) * 0.05;
    flameFx(out, -2.4, 1.9, -18.9, 7.4 * fl, 4.9 * fl);
    flameFx(out, 3.1, 1.75, -19.2, 6.0 * fl, 4.0 * fl);
    birdsFx(out, -4.6 + u * -2.4, 2.6 + u * 3.2, -13, 3.0, -0.1);
    const walk = smooth(Math.min(1, u * 1.12));
    heroAt(out, cam, tt, 1.7 - walk * 0.45, 0, -0.6 - walk * 2.8, { expr: "shock", mode: "march", phase: tt * 2.2, wave: 0.85 });
    friendAt(out, cam, tt, 0.05 - walk * 0.3, 0, -0.8 - walk * 2.3, { expr: "shock", mode: "march", phase: tt * 2.2 + 0.5, wave: 0.6 });
  }
  if (shot === 2) {
    // 1971: the rig works the desert — hero cranks at the
    // winch side, friend stands guard with a raised arm.
    // Cracks spread across the flat (from u .35), dust
    // puffs jump at the rig's feet, and at the end the
    // whole world starts to tilt (world sinks the rig).
    heroAt(out, cam, tt, -1.2, 0, -8.4, { expr: "stern", mode: "stroll", phase: tt * 1.8, wave: 0.7 + 0.2 * Math.sin(tt * 3.2) });
    friendAt(out, cam, tt, -3.15, 0, -9.3, { expr: "nervous", mode: "stroll", phase: tt * 1.5 + 0.4, wave: 0.5, headTilt: 0.1 });
    if (u > 0.33) {
      const cw = 2.5 + smooth((u - 0.33) / 0.5) * 8;
      out.fx.push({ key: "darCracks", cw: 1024, ch: 1024, draw: drawCracks, x: -1.2, y: 0.03, z: -11.8, w: cw, h: cw, flat: true, rot: 0.4 });
    }
    if (u > 0.55) {
      const cw2 = 1.5 + smooth((u - 0.55) / 0.4) * 5;
      out.fx.push({ key: "darCracks", cw: 1024, ch: 1024, draw: drawCracks, x: 2.4, y: 0.03, z: -9.6, w: cw2, h: cw2, flat: true, rot: 2.2 });
    }
    if (u > 0.6) { puff(-3.4, 0.7, -12.2, 1.5 + (u - 0.6) * 2); puff(-1.4, 0.5, -8.8, 1.1); }
    if (u > 0.82) { puff(-2.6, 1.0, -13.5, 2.4); }
  }
  if (shot === 3) {
    // THE COLLAPSE: the fresh crater vents raw gas (world
    // jets) and hero + friend SCRAMBLE BACK toward the
    // camera, hands clamped over mouths and noses, dust
    // bursting around their heels.
    const run = smooth(Math.min(1, u * 1.15));
    heroAt(out, cam, tt, 1.5 + run * 0.4, 0, -7.5 + run * 4.1, { expr: "pained", mode: "march", phase: tt * 3.0, wave: 1.0, headTilt: 0.16 });
    friendAt(out, cam, tt, -0.55 + run * 0.35, 0, -7.6 + run * 4.0, { expr: "pained", mode: "march", phase: tt * 3.0 + 0.5, wave: 1.0, headTilt: -0.14 });
    puff(0.4, 0.55, -9.5, 2.0 + Math.sin(tt * 5) * 0.3);
    puff(-2.2, 0.45, -11.5, 1.5);
    if (u > 0.4) puff(1.9, 0.4, -6.4, 1.2);
  }
  if (shot === 4) {
    // THE IGNITION: hero hurls the lit giant match in an
    // arc into the pit (u .12-.5) — then the crater ROARS
    // alight: burst + a wall of flame over the rim, and
    // both heroes LEAP back as the heat hits them.
    const leap = smooth(clamp01((u - 0.52) / 0.18));
    heroAt(out, cam, tt, 1.5, leap * 0.28 * (1 - leap * 0.6), -5.2 + leap * 1.5, { expr: u < 0.5 ? "stern" : "shock", mode: u < 0.5 ? "stroll" : "march", phase: tt * (u < 0.5 ? 1.4 : 3.2), wave: 0.9 });
    friendAt(out, cam, tt, -0.55, leap * 0.24 * (1 - leap * 0.6), -5.4 + leap * 1.5, { expr: u < 0.5 ? "nervous" : "shock", mode: u < 0.5 ? "stroll" : "march", phase: tt * (u < 0.5 ? 1.4 : 3.2) + 0.5, wave: 0.95 });
    if (u < 0.52) {
      const mu = clamp01((u - 0.1) / 0.42);
      const mx = 2.55 + (0.3 - 2.55) * mu;
      const mz = -5.5 + (-19.5 + 5.5) * mu;
      const my = 2.0 + Math.sin(mu * Math.PI) * 2.6 - mu * 1.1;
      out.fx.push({ key: "darMatch", cw: 256, ch: 512, draw: drawMatch, x: mx, y: my, z: mz, w: 0.62, h: 1.24, rot: -0.4 - mu * 1.6 });
    }
    if (u >= 0.5 && u < 0.95) {
      const bw = 4 + smooth((u - 0.5) / 0.25) * 11;
      flameFx(out, 0, 2.8, -19.8, bw, bw * 0.66);
      burst(0, 3.6, -19.8, 6.5);
    }
    if (u >= 0.55) {
      const fl = 1 + Math.sin(tt * 11.1) * 0.1;
      flameFx(out, -1.8, 1.9, -19.0, 8.2 * fl, 5.2 * fl);
      flameFx(out, 2.2, 1.75, -19.3, 6.6 * fl, 4.2 * fl);
    }
  }
  if (shot === 5) {
    // 50 YEARS ON: same fire, new ritual — the tent is up
    // by the rim and the heroes SIT in camp chairs toasting
    // marshmallows over the eternal flame, fanning
    // themselves, utterly unbothered. Chairs behind them,
    // sticks bobbing, the tent flag fluttering.
    out.fx.push({ key: "darTent", cw: 1024, ch: 640, draw: drawTent, x: -2.2, y: 1.32, z: -10.5, w: 4.8, h: 3.0 });
    out.fx.push({ key: "darChair", cw: 256, ch: 256, draw: drawChair, x: 1.0, y: 0.48, z: -7.0, w: 0.95, h: 0.95 });
    out.fx.push({ key: "darChair", cw: 256, ch: 256, draw: drawChair, x: -0.6, y: 0.48, z: -7.3, w: 0.95, h: 0.95 });
    const bobA = Math.sin(tt * 1.9) * 0.05, bobB = Math.sin(tt * 1.9 + 1.2) * 0.05;
    out.fx.push({ key: "darMallow|1", cw: 256, ch: 256, draw: drawMallow(1), x: 1.85, y: 1.02 + bobA, z: -7.5, w: 0.55, h: 0.55, rot: Math.sin(tt * 1.9) * 0.08 });
    out.fx.push({ key: "darMallow|0", cw: 256, ch: 256, draw: drawMallow(0), x: -1.45, y: 1.0 + bobB, z: -7.7, w: 0.55, h: 0.55, rot: Math.sin(tt * 1.9 + 1.2) * 0.08 });
    heroAt(out, cam, tt, 1.0, 0, -6.6, { expr: "grin", mode: "sit", phase: tt * 0.9, wave: 0.35 + 0.25 * Math.sin(tt * 2.6), headTilt: 0.06 * Math.sin(tt * 1.3) }, 1.45);
    friendAt(out, cam, tt, -0.6, 0, -7.2, { expr: "smile", mode: "sit", phase: tt * 0.9 + 0.4, wave: 0.55 + 0.3 * Math.sin(tt * 3.1 + 1), headTilt: -0.05 * Math.sin(tt * 1.1) }, 1.45);
    const fl = 1 + Math.sin(tt * 10.3) * 0.1;
    flameFx(out, -2.4, 1.9, -18.9, 7.4 * fl, 4.9 * fl);
    flameFx(out, 3.1, 1.75, -19.2, 6.0 * fl, 4.0 * fl);
  }
  if (shot === 6) {
    // 1,000 DEGREES: the iron bar on its rock GLOWS, then
    // DRIPS. The hero's marshmallow bursts into charred
    // flame; both fan themselves frantically, sweat
    // flying, edging back from the rim heat.
    const glow = clamp01(0.15 + u * 0.95);
    out.fx.push({ key: `darIron|${q(glow, 8)}`, cw: 512, ch: 384, draw: drawIronBar(glow), x: 0.55, y: 0.52, z: -6.3, w: 1.6, h: 1.2 });
    heroAt(out, cam, tt, 1.85, 0, -2.9, { expr: "pained", mode: "stroll", phase: tt * 2.6, wave: 0.95, headTilt: 0.12 }, 1.55);
    friendAt(out, cam, tt, 0.0, 0, -3.4, { expr: "nervous", mode: "stroll", phase: tt * 2.6 + 0.4, wave: 0.9, headTilt: -0.1 }, 1.55);
    sweatAt(out, tt, 2.5, 3.15, -2.9);
    sweatAt(out, tt + 0.4, 0.6, 3.1, -3.4);
    out.fx.push({ key: `darMallow|${u < 0.45 ? 1 : 2}`, cw: 256, ch: 256, draw: drawMallow(u < 0.45 ? 1 : 2), x: 2.2, y: 1.6 + Math.sin(tt * 2.2) * 0.05, z: -3.3, w: 0.6, h: 0.6, rot: 0.15 });
    if (u > 0.45) burst(2.2, 1.9, -3.3, 0.55);
  }
  if (shot === 7) {
    // PUNCHLINE LOOP (golden): the silver-suited diver
    // rides the rope DOWN into the pit — and lives. The
    // heroes wave him down (and the audience in) from the
    // rim while the crater glows behind them all.
    out.fx.push({ key: "darCrane", cw: 512, ch: 1024, draw: drawCrane, x: 2.3, y: 4.3, z: -16.2, w: 3.4, h: 6.8 });
    const drop = smooth(clamp01((u - 0.04) / 0.55));
    const suitY = 2.5 - drop * 2.1 + Math.sin(tt * 1.6) * 0.05;
    const suitPlace = person(cam, SUIT, 2.3, suitY, -17.0, { expr: "grin", mode: "stand", phase: tt * 0.7, wave: 0.55, blink: lidAt(tt, 2) }, 1.3);
    suitPlace.roll = Math.sin(tt * 1.3) * 0.05;
    out.places.push(suitPlace);
    heroAt(out, cam, tt, hx, 0, hz, { expr: "laugh", mode: "stroll", phase: tt * 1.0, wave: 0.55 });
    friendAt(out, cam, tt, -0.35, 0, -2.3, { expr: "grin", mode: "stroll", phase: tt * 1.0 + 0.4, wave: 0.8 });
    note(-1.9, 3.3, -4.2, Math.floor(tt * 2) % 3, 0.42);
    note(2.0, 3.45, -4.4, (Math.floor(tt * 2) + 1) % 3, 0.38);
    const fl = 1 + Math.sin(tt * 10.3) * 0.1;
    flameFx(out, -2.4, 1.9, -18.9, 7.4 * fl, 4.9 * fl);
  }
  return out;
};
