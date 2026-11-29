// The cast of the Krakatau frame as lit flat sprites in
// the 3D world: the series hero narrator (teal shirt,
// cream cap) and his friend (mustard shirt, black hair),
// both IN CONSTANT MOTION in every shot (format revision
// 29 Nov 2026: no character may stand idle in frame).
// Props — the shockwave/sound RING, lava bombs, the wooden
// boat, the 30-metre tsunami wall, the cartoon Earth the
// sound circles 3.5 times, and baby Anak Krakatau rising
// from the sea. NO claim boards anywhere (29 Nov 2026):
// the facts ride on the VO, the subtitles and the action.
// Same pool machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, fxNote, fxBurst, INK,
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
const HERO: Who = { i: 41, o: { jacket: "#2e7f86", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f2ede2" }, okey: "kraHero" };
// FRIEND: mustard shirt, black hair — the local who knows
// this strait and its moods.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "kraFriend" };

// ---------------- episode props (drawn, never pasted) ----------------
/** The sound/shockwave RING: a bright soft-edged torus of
 *  compressed air, glossy highlight on its upper arc.
 *  512x512, transparent but for the ring itself. */
export const drawRing = (p: Pen) => {
  const g = p.g;
  const grad = g.createRadialGradient(256, 256, 150, 256, 256, 250);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.62, "rgba(220,242,255,0.18)");
  grad.addColorStop(0.78, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.88, "rgba(190,225,250,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 10;
  g.beginPath(); g.arc(256, 256, 208, 0, 7); g.stroke();
  g.strokeStyle = "rgba(140,190,230,0.6)"; g.lineWidth = 22;
  g.beginPath(); g.arc(256, 256, 224, 0, 7); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 5;
  g.beginPath(); g.arc(256, 256, 208, Math.PI * 1.15, Math.PI * 1.55); g.stroke();
};
/** Lava bombs arcing out of the crater: glowing orange-red
 *  rocks with bright cores and smoky trails. 1024x640. */
export const drawBombs = (p: Pen) => {
  const g = p.g;
  const bombs: [number, number, number][] = [[210, 300, 26], [360, 170, 34], [512, 110, 40], [668, 160, 30], [806, 290, 24], [440, 260, 20], [596, 280, 18]];
  for (const [bx, by, br] of bombs) {
    // smoky trail curving back down toward the crater
    g.strokeStyle = "rgba(90,84,80,0.4)"; g.lineWidth = br * 0.5; g.lineCap = "round";
    g.beginPath(); g.moveTo(bx, by);
    g.quadraticCurveTo(bx + (bx < 512 ? -30 : 30), by + 90, bx + (bx < 512 ? -14 : 14), by + 190); g.stroke();
    const grad = g.createRadialGradient(bx - br * 0.3, by - br * 0.3, 2, bx, by, br);
    grad.addColorStop(0, "#ffe98a"); grad.addColorStop(0.45, "#ff8a2e"); grad.addColorStop(1, "#c93a1c");
    g.fillStyle = grad;
    g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
    g.strokeStyle = "#5e1c0c"; g.lineWidth = 4;
    g.beginPath(); g.arc(bx, by, br, 0, 7); g.stroke();
    g.fillStyle = "rgba(94,28,12,0.55)";
    g.beginPath(); g.arc(bx + br * 0.34, by + br * 0.2, br * 0.2, 0, 7); g.fill();
  }
};
/** The wooden fishing boat, front three-quarter view:
 *  planked hull, warm rim, a bench and coiled rope inside.
 *  1024x640. The heroes stand in it (it bobs under them). */
export const drawBoat = (p: Pen) => {
  const g = p.g;
  // hull: one big curved plank body
  const grad = g.createLinearGradient(0, 180, 0, 560);
  grad.addColorStop(0, "#a9805a"); grad.addColorStop(0.5, "#8a6238"); grad.addColorStop(1, "#6e4a26");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(70, 250);
  g.quadraticCurveTo(512, 330, 954, 250);
  g.quadraticCurveTo(900, 470, 700, 540);
  g.quadraticCurveTo(512, 580, 324, 540);
  g.quadraticCurveTo(124, 470, 70, 250);
  g.closePath(); g.fill();
  g.strokeStyle = "#3a2410"; g.lineWidth = 10;
  g.beginPath();
  g.moveTo(70, 250);
  g.quadraticCurveTo(512, 330, 954, 250);
  g.quadraticCurveTo(900, 470, 700, 540);
  g.quadraticCurveTo(512, 580, 324, 540);
  g.quadraticCurveTo(124, 470, 70, 250);
  g.closePath(); g.stroke();
  // plank seams
  g.strokeStyle = "rgba(46,28,10,0.55)"; g.lineWidth = 5;
  for (const yy of [330, 410, 480]) {
    g.beginPath(); g.moveTo(96, yy - 40);
    g.quadraticCurveTo(512, yy + 44, 928, yy - 40); g.stroke();
  }
  // glossy rim catching the sun
  g.strokeStyle = "#d9a860"; g.lineWidth = 17; g.lineCap = "round";
  g.beginPath(); g.moveTo(70, 250); g.quadraticCurveTo(512, 330, 954, 250); g.stroke();
  g.strokeStyle = "rgba(255,240,200,0.75)"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(90, 244); g.quadraticCurveTo(512, 320, 934, 244); g.stroke();
  // inner bench + coiled rope + a paddle
  g.fillStyle = "#7a5230";
  g.fillRect(300, 268, 424, 26);
  g.strokeStyle = "#3a2410"; g.lineWidth = 5; g.strokeRect(300, 268, 424, 26);
  g.strokeStyle = "#c9a86a"; g.lineWidth = 9;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(800, 300 + i * 4, 34 - i * 6, 0, 7); g.stroke(); }
  g.strokeStyle = "#5e4028"; g.lineWidth = 13; g.lineCap = "round";
  g.beginPath(); g.moveTo(170, 210); g.lineTo(300, 330); g.stroke();
  g.fillStyle = "#8a6238";
  g.beginPath(); g.ellipse(152, 186, 26, 44, 0.6, 0, 7); g.fill();
  g.strokeStyle = "#3a2410"; g.lineWidth = 5;
  g.beginPath(); g.ellipse(152, 186, 26, 44, 0.6, 0, 7); g.stroke();
  // foam lapping the waterline
  g.fillStyle = "rgba(240,252,255,0.85)";
  for (const [fx3, fy3, fr] of [[180, 520, 26], [330, 556, 32], [512, 568, 36], [694, 556, 32], [844, 520, 26]] as const) {
    g.beginPath(); g.ellipse(fx3, fy3, fr, fr * 0.36, 0, 0, 7); g.fill();
  }
};
/** The 30-metre tsunami wall: a towering teal face with a
 *  curling white crest, spray bursting off the lip, foam
 *  streaks racing down its front. 1024x1024. */
export const drawWaveWall = (p: Pen) => {
  const g = p.g;
  const grad = g.createLinearGradient(0, 120, 0, 1024);
  grad.addColorStop(0, "#2e9ec4"); grad.addColorStop(0.35, "#17719c"); grad.addColorStop(1, "#0d4a70");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 340);
  g.quadraticCurveTo(300, 190, 620, 210);
  g.quadraticCurveTo(880, 226, 1024, 300);
  g.lineTo(1024, 1024); g.lineTo(0, 1024); g.closePath(); g.fill();
  // the curling lip, lighter and glassy
  const lip = g.createLinearGradient(0, 130, 0, 380);
  lip.addColorStop(0, "#bfeef8"); lip.addColorStop(0.5, "#5ec2dc"); lip.addColorStop(1, "rgba(46,158,196,0)");
  g.fillStyle = lip;
  g.beginPath();
  g.moveTo(0, 340);
  g.quadraticCurveTo(300, 190, 620, 210);
  g.quadraticCurveTo(880, 226, 1024, 300);
  g.quadraticCurveTo(860, 330, 620, 320);
  g.quadraticCurveTo(320, 300, 0, 420);
  g.closePath(); g.fill();
  // foam crest: a ragged band of white along the lip
  const rs = rng(41);
  g.fillStyle = "rgba(248,254,255,0.95)";
  for (let i = 0; i < 240; i++) {
    const u = rs();
    const x = u * 1024;
    const y = 268 - Math.sin(u * Math.PI) * 62 + (rs() - 0.5) * 46;
    g.beginPath(); g.arc(x, y, 5 + rs() * 15, 0, 7); g.fill();
  }
  // spray bursting upward off the crest
  for (let i = 0; i < 130; i++) {
    const u = rs();
    const x = u * 1024, y = 210 - Math.sin(u * Math.PI) * 60 - rs() * 120;
    g.fillStyle = `rgba(240,252,255,${0.35 + rs() * 0.5})`;
    g.beginPath(); g.arc(x, y, 2.5 + rs() * 6, 0, 7); g.fill();
  }
  // racing foam streaks down the face
  g.strokeStyle = "rgba(230,250,255,0.4)"; g.lineCap = "round";
  for (let i = 0; i < 42; i++) {
    const x = rs() * 1024, y = 420 + rs() * 480, len = 50 + rs() * 130;
    g.lineWidth = 3 + rs() * 6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + len / 2, x - 4, y + len); g.stroke();
  }
  // foam churn at the base
  g.fillStyle = "rgba(244,253,255,0.9)";
  for (let i = 0; i < 200; i++) {
    g.beginPath(); g.ellipse(rs() * 1024, 950 + rs() * 70, 8 + rs() * 22, 4 + rs() * 8, 0, 0, 7); g.fill();
  }
};
/** The cartoon Earth the sound circles: blue oceans, green
 *  continents, a white polar cap and a big glossy
 *  highlight. 1024x1024. */
export const drawGlobe = (p: Pen) => {
  const g = p.g;
  const grad = g.createRadialGradient(380, 340, 60, 512, 512, 500);
  grad.addColorStop(0, "#5ec2ea"); grad.addColorStop(0.6, "#2b84c4"); grad.addColorStop(1, "#17609c");
  g.fillStyle = grad;
  g.beginPath(); g.arc(512, 512, 486, 0, 7); g.fill();
  g.strokeStyle = "#0d3a5e"; g.lineWidth = 12;
  g.beginPath(); g.arc(512, 512, 486, 0, 7); g.stroke();
  // continents: friendly green landmasses — a main blob
  // plus a smaller companion blob so none reads as an egg
  const lands: [number, number, number, number][] = [
    [330, 330, 96, 62], [430, 470, 70, 88], [640, 300, 82, 56], [730, 470, 102, 70],
    [560, 640, 88, 58], [300, 620, 62, 44], [800, 660, 66, 46], [470, 210, 58, 38],
  ];
  for (const [lx, ly, lw, lh] of lands) {
    g.fillStyle = "#3f9e4d";
    g.beginPath(); g.ellipse(lx, ly, lw, lh, lx * 0.01, 0, 7); g.fill();
    g.beginPath(); g.ellipse(lx + lw * 0.62, ly + lh * 0.34, lw * 0.52, lh * 0.5, lx * 0.01, 0, 7); g.fill();
    g.strokeStyle = "#256b32"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(lx, ly, lw, lh, lx * 0.01, 0, 7); g.stroke();
    g.fillStyle = "#63bb6e";
    g.beginPath(); g.ellipse(lx - lw * 0.24, ly - lh * 0.24, lw * 0.5, lh * 0.46, 0, 0, 7); g.fill();
  }
  // polar cap
  g.fillStyle = "#f4fbff";
  g.beginPath(); g.ellipse(512, 66, 150, 44, 0, 0, Math.PI); g.fill();
  g.beginPath(); g.ellipse(512, 958, 130, 40, 0, Math.PI, 0); g.fill();
  // glossy sweep
  const sheen = g.createRadialGradient(340, 300, 10, 340, 300, 330);
  sheen.addColorStop(0, "rgba(255,255,255,0.5)"); sheen.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = sheen; g.fillRect(0, 0, 1024, 1024);
};
/** Anak Krakatau: the child cone rising from the sea — a
 *  small dark volcano with a glowing crack, its own little
 *  smoke puff and a foam ring at the waterline. 1024x640. */
export const drawAnakCone = (p: Pen) => {
  const g = p.g;
  // the cone
  const grad = g.createLinearGradient(0, 150, 0, 560);
  grad.addColorStop(0, "#7a6a58"); grad.addColorStop(1, "#4c4036");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(212, 560);
  g.quadraticCurveTo(400, 330, 512, 218);
  g.quadraticCurveTo(624, 330, 812, 560);
  g.closePath(); g.fill();
  g.strokeStyle = "#241a10"; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(212, 560);
  g.quadraticCurveTo(400, 330, 512, 218);
  g.quadraticCurveTo(624, 330, 812, 560);
  g.stroke();
  // rocky shading streaks
  g.strokeStyle = "rgba(30,22,14,0.4)"; g.lineWidth = 6; g.lineCap = "round";
  for (const [x0, y0, x1, y1] of [[430, 320, 380, 470], [520, 300, 540, 460], [590, 360, 640, 490], [350, 420, 300, 520]] as const) {
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  // the glowing crack down its face
  const crack = g.createLinearGradient(0, 220, 0, 520);
  crack.addColorStop(0, "#ffd23e"); crack.addColorStop(1, "#e2451c");
  g.strokeStyle = crack as unknown as string; g.lineWidth = 11; g.lineCap = "round";
  g.beginPath(); g.moveTo(512, 226);
  g.quadraticCurveTo(496, 330, 516, 420);
  g.quadraticCurveTo(528, 480, 512, 540); g.stroke();
  g.strokeStyle = "rgba(255,160,60,0.5)"; g.lineWidth = 22;
  g.beginPath(); g.moveTo(512, 226);
  g.quadraticCurveTo(496, 330, 516, 420);
  g.quadraticCurveTo(528, 480, 512, 540); g.stroke();
  // crater notch + glow
  g.fillStyle = "#2a1c12";
  g.beginPath(); g.ellipse(512, 220, 44, 15, 0, 0, 7); g.fill();
  const cg = g.createRadialGradient(512, 214, 2, 512, 214, 52);
  cg.addColorStop(0, "rgba(255,190,80,0.9)"); cg.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = cg; g.fillRect(440, 140, 144, 144);
  // its little smoke puff
  for (const [px, py, pr, a] of [[512, 128, 56, 0.5], [468, 148, 38, 0.42], [556, 146, 40, 0.42], [512, 92, 34, 0.36]] as const) {
    const pg = g.createRadialGradient(px, py, 2, px, py, pr);
    pg.addColorStop(0, `rgba(235,235,240,${a})`); pg.addColorStop(1, "rgba(235,235,240,0)");
    g.fillStyle = pg; g.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  // foam ring at the waterline
  g.fillStyle = "rgba(244,253,255,0.9)";
  for (let i = 0; i < 26; i++) {
    const x = 190 + i * 26 + (i % 2) * 8;
    g.beginPath(); g.ellipse(x, 566 + (i % 3) * 7, 17, 6, 0, 0, 7); g.fill();
  }
  // sea sparkles at its feet
  g.strokeStyle = "rgba(220,245,250,0.7)"; g.lineWidth = 4; g.lineCap = "round";
  for (const [sx, sy, len] of [[120, 590, 44], [300, 606, 56], [700, 600, 52], [880, 588, 42]] as const) {
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + len, sy); g.stroke();
  }
};
/** A flock of small birds bursting into flight. 512x256. */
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
const ringFx = (out: Stage, x: number, y: number, z: number, w: number, flat = false, rot = 0) => {
  out.fx.push({ key: "kraRing", cw: 512, ch: 512, draw: drawRing, x, y, z, w, h: w, flat, rot, soft: true });
};
const bombsFx = (out: Stage, x: number, y: number, z: number, w: number) => {
  out.fx.push({ key: "kraBombs", cw: 1024, ch: 640, draw: drawBombs, x, y, z, w, h: w * 0.625 });
};
const boatFx = (out: Stage, x: number, y: number, z: number, w: number, rot = 0) => {
  out.fx.push({ key: "kraBoat", cw: 1024, ch: 640, draw: drawBoat, x, y, z, w, h: w * 0.625, rot });
};
const waveFx = (out: Stage, x: number, y: number, z: number, w: number) => {
  out.fx.push({ key: "kraWave", cw: 1024, ch: 1024, draw: drawWaveWall, x, y, z, w, h: w });
};
const globeFx = (out: Stage, x: number, y: number, z: number, w: number) => {
  out.fx.push({ key: "kraGlobe", cw: 1024, ch: 1024, draw: drawGlobe, x, y, z, w, h: w });
};
const anakFx = (out: Stage, x: number, y: number, z: number, w: number) => {
  out.fx.push({ key: "kraAnak", cw: 1024, ch: 640, draw: drawAnakCone, x, y, z, w, h: w * 0.625 });
};
const birdsFx = (out: Stage, x: number, y: number, z: number, w: number, rot = 0) => {
  out.fx.push({ key: "kraBirds", cw: 512, ch: 256, draw: drawBirds, x, y, z, w, h: w * 0.5, soft: true, rot });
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

  if (shot === 1) {
    // HOOK: the island is ALREADY exploding (world plume +
    // crater glow), lava bombs arc out of the crater, and
    // the shockwave RING expands from the island straight
    // at the camera. Hero + friend SPRINT along the beach
    // toward the camera, glancing back in shock.
    const ringW = 5 + smooth(u) * 46;
    ringFx(out, 0, 9.5, -33, ringW);
    ringFx(out, 0, 9.5, -33, Math.max(4, ringW * 0.55));
    bombsFx(out, 0, 13.5 + Math.sin(tt * 2.2) * 0.3, -34, 13);
    burst(0, 14.5, -33, 7);
    const run = smooth(Math.min(1, u * 1.15));
    heroAt(out, cam, tt, hx + 1.1 - run * 1.0, 0, hz, { expr: "shock", mode: "march", phase: tt * 2.3, wave: 0.9 });
    friendAt(out, cam, tt, fx2 + 1.8 - run * 0.55, 0, fz, { expr: "shock", mode: "march", phase: tt * 2.3 + 0.5, wave: 0.85 });
  }
  if (shot === 2) {
    // THE CHASE: out on the bay in the fishing boat, which
    // bobs and pushes forward while ring after ring of
    // sound races past it toward the far horizon. Both
    // stand braced in the boat, shifting with every swell,
    // the hero pointing the way the sound is going.
    const bobY = Math.sin(tt * 1.7) * 0.09;
    const boatZ = -11.6 - u * 1.6;
    boatFx(out, 0, 0.62 + bobY, boatZ - 0.5, 4.8, Math.sin(tt * 1.7 + 0.6) * 0.03);
    heroAt(out, cam, tt, -0.78, 0.52 + bobY, boatZ, { expr: "shock", mode: "stroll", phase: tt * 1.5, wave: 0.75 }, 1.35);
    friendAt(out, cam, tt, 0.82, 0.52 + bobY, boatZ - 0.15, { expr: "nervous", mode: "stroll", phase: tt * 1.5 + 0.4, wave: 0.45 }, 1.35);
    for (let i = 0; i < 3; i++) {
      const ru = (u * 1.4 + i / 3) % 1;
      ringFx(out, 0, 3.2, -30 + ru * 24, 5 + ru * 13);
    }
  }
  if (shot === 3) {
    // THE FAR SHORE: the sound arrives at the village
    // coast — hero + friend clutch their ears as the ring
    // sweeps through, palms thrash (world) and the birds
    // burst out of the trees and scatter.
    ringFx(out, 0, 2.4, -9.5, 7 + (u % 0.5) * 26);
    birdsFx(out, -3.4 + u * -2.2, 3.4 + u * 3.4, -17, 3.4, -0.12);
    birdsFx(out, 3.8 + u * 2.6, 3.0 + u * 4.2, -18, 2.8, 0.1);
    heroAt(out, cam, tt, 1.1, 0, -2.2, { expr: "pained", mode: "stroll", phase: tt * 1.7, wave: 1.0, headTilt: 0.18 });
    friendAt(out, cam, tt, -0.5, 0, -3.4, { expr: "pained", mode: "stroll", phase: tt * 1.7 + 0.4, wave: 1.0, headTilt: -0.15 });
  }
  if (shot === 4) {
    // CLOSE: 160 km is still far too close — both are bent
    // double clutching their ears while pressure ripples
    // pulse out across the sand around their feet.
    const crouch = -0.05 - 0.045 * Math.abs(Math.sin(tt * 6.4));
    ringFx(out, hx, 0.16, hz, 1.2 + (tt % 0.9) * 2.6, true);
    ringFx(out, fx2, 0.16, fz, 1.2 + ((tt + 0.45) % 0.9) * 2.6, true);
    heroAt(out, cam, tt, 0.85, crouch, -2.0, { expr: "pained", mode: "stroll", phase: tt * 1.9, wave: 1.0, tilt: 0.1, headTilt: 0.22 }, 1.7);
    friendAt(out, cam, tt, -0.95, crouch - 0.02, -2.3, { expr: "pained", mode: "stroll", phase: tt * 1.9 + 0.4, wave: 1.0, tilt: -0.08, headTilt: -0.2 }, 1.7);
  }
  if (shot === 5) {
    // RE-HOOK: the sea comes back as a 30-METRE WALL
    // behind the village — and hero + friend sprint up the
    // beach toward the camera at full march, arms pumping,
    // growing as they near.
    const rise = smooth(Math.min(1, u * 1.3));
    waveFx(out, 0, 0.5 + rise * 2.2, -25, 37);
    ringFx(out, 0, 0.18, -17.5, 16 + Math.sin(tt * 2) * 1.5, true);
    const run = smooth(Math.min(1, u * 1.1));
    const sc = 1.5 + run * 0.28;
    heroAt(out, cam, tt, 1.9 - run * 0.7, 0, -5.6 + run * 3.2, { expr: "shock", mode: "march", phase: tt * 3.4, wave: 0.55 }, sc);
    friendAt(out, cam, tt, -0.7 - run * 0.4, 0, -6.0 + run * 3.3, { expr: "shock", mode: "march", phase: tt * 3.4 + 0.5, wave: 0.9 }, sc);
  }
  if (shot === 6) {
    // THE GLOBE: the Earth hangs over the bay and the
    // sound ring circles it — a spinning ring plus a pulse
    // travelling the orbit. Hero + friend track it from
    // the beach, pointing as it passes, again and again.
    globeFx(out, 0, 3.3, -11.5, 7.0);
    ringFx(out, 0, 3.3, -11.2, 8.6 + Math.sin(tt * 2.4) * 0.5, false, tt * 0.9);
    const oa = tt * 1.5;
    ringFx(out, Math.cos(oa) * 4.6, 3.3 + Math.sin(oa) * 1.7, -10.6, 1.5);
    heroAt(out, cam, tt, 2.3, 0, -3.2, { expr: "grin", mode: "stroll", phase: tt * 1.1, wave: 0.45 + 0.3 * Math.sin(tt * 2.0) }, 1.4);
    friendAt(out, cam, tt, -0.7, 0, -3.6, { expr: "nervous", mode: "march", phase: tt * 0.85, wave: 0.6 }, 1.4);
  }
  if (shot === 7) {
    // PUNCHLINE LOOP (golden): the old mountain is gone —
    // empty sea — and then its CHILD pushes up out of the
    // water, smoking gently, still growing. The heroes
    // watch it rise, delighted and a little wary.
    const grow = smooth(clamp01((u - 0.18) / 0.6));
    const aw = 2.2 + grow * 2.7;
    anakFx(out, -3.3, 0.32 + aw * 0.17, -13.5, aw);
    ringFx(out, -3.3, 0.2, -13.5, aw * (0.9 + 0.25 * Math.sin(tt * 1.8)), true);
    heroAt(out, cam, tt, hx, 0, hz, { expr: "laugh", mode: "stroll", phase: tt * 1.0, wave: 0.5 });
    friendAt(out, cam, tt, -0.2, 0, fz, { expr: "grin", mode: "stroll", phase: tt * 1.0 + 0.4, wave: 0.75 });
    note(-1.9, 3.3, -4.2, Math.floor(tt * 2) % 3, 0.42);
    note(2.0, 3.45, -4.4, (Math.floor(tt * 2) + 1) % 3, 0.38);
  }
  return out;
};
