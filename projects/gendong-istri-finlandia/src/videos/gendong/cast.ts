// Cast KEJUARAAN GENDONG ISTRI Finlandia sebagai
// sprite datar berarsir di dunia 3D: HERO pelari,
// PASANGAN yang digendong JUNGKIR gaya Estonia,
// dua pasangan lomba lain, TEMAN komentator,
// WASIT, penonton bersorak. Swift terbang sine.
// SEMUA bergerak tiap shot, ekspresi berganti per
// beat, wajah terang. Bubble hanya DIALOG, bukan
// kartu klaim. Mesin pool sama scaffold seri.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, easeOut, SET_CXS, GROUND_Y, TRACK_Z, POOL_X, SCALE_SPOT, CROWD_Z } from "./story";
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
// metres per design unit: 1000 units = 2.16 m
export const SU = 0.00216;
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

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, fo: FrontOpts, scale = 1, pitch = 0, roll = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const light = light2D(cam, false), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed };
  const key = `F|${who.okey}|${fkey(f2)}|${q(pitch, 24)}`;
  return { key, x, y, z, scale, pitch, roll, draw: (p) => { bodyFront(p, who.o, f2); }, size: [w, h, k] };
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
const HERO: Who = { i: 11, o: { jacket: "#24365e", pants: "#1f2733", boots: "#241a12", hat: "hair", hair: "#17130f", skin: "#ffe2c2" }, okey: "gendongHero" };
const PASANGAN: Who = { i: 23, o: { jacket: "#d6336c", pants: "#5b2a4a", boots: "#3a1c2c", hat: "hair", hair: "#e8c46a", skin: "#ffe9d2", dress: "#e85d8a" }, okey: "gendongPasangan" };
const RIVAL1: Who = { i: 37, o: { jacket: "#1e7a4a", pants: "#24313d", boots: "#241a12", hat: "cap", cap: "#f2c14e", skin: "#f5c9a0" }, okey: "gendongRival1" };
const PASANGAN1: Who = { i: 43, o: { jacket: "#e86a17", pants: "#4a2a1c", boots: "#2c1c12", hat: "hair", hair: "#5a3418", skin: "#ffe2c2", dress: "#f28c3c" }, okey: "gendongPasangan1" };
const RIVAL2: Who = { i: 59, o: { jacket: "#b02a2a", pants: "#2e3440", boots: "#1c1c20", hat: "hair", hair: "#2a1c12", skin: "#ffe2c2", build: "stout" }, okey: "gendongRival2" };
const PASANGAN2: Who = { i: 67, o: { jacket: "#0f7a7a", pants: "#1c3a3a", boots: "#142626", hat: "hair", hair: "#17130f", skin: "#f5c9a0", dress: "#2aa198" }, okey: "gendongPasangan2" };
const TEMAN: Who = { i: 16, o: { jacket: "#d99a26", pants: "#2e3440", boots: "#241a12", hat: "hair", hair: "#2a1c12", skin: "#f5c9a0" }, okey: "gendongTeman" };
const WASIT: Who = { i: 88, o: { jacket: "#f4f1ea", pants: "#1c1c20", boots: "#1c1c20", hat: "cap", cap: "#1c1c20", skin: "#ffe2c2" }, okey: "gendongWasit" };
const CROWD_WHO: Who[] = [
  { i: 101, o: { jacket: "#3b5b9a", pants: "#24313d", boots: "#241a12", hat: "cap", cap: "#e2453c", skin: "#ffe2c2" }, okey: "gendongCrowd1" },
  { i: 103, o: { jacket: "#7a4a9a", pants: "#3b2a4a", boots: "#241a12", hat: "hair", hair: "#e8c46a", skin: "#ffe9d2" }, okey: "gendongCrowd2" },
  { i: 107, o: { jacket: "#2a9a4a", pants: "#1f3a2a", boots: "#1c1c20", hat: "hair", hair: "#17130f", skin: "#f5c9a0" }, okey: "gendongCrowd3" },
  { i: 109, o: { jacket: "#e2453c", pants: "#4a1c1c", boots: "#241a12", hat: "cap", cap: "#ffd23e", skin: "#ffe2c2" }, okey: "gendongCrowd4" },
  { i: 113, o: { jacket: "#f2c14e", pants: "#5a4a1c", boots: "#241a12", hat: "hair", hair: "#5a3418", skin: "#f5c9a0" }, okey: "gendongCrowd5" },
  { i: 127, o: { jacket: "#2a7ab8", pants: "#1c2e44", boots: "#1c1c20", hat: "hair", hair: "#e8e2d4", skin: "#ffe9d2" }, okey: "gendongCrowd6" },
  { i: 131, o: { jacket: "#d6336c", pants: "#4a1c30", boots: "#241a12", hat: "cap", cap: "#2a7ab8", skin: "#ffe2c2" }, okey: "gendongCrowd7" },
  { i: 137, o: { jacket: "#4a7a2a", pants: "#2e3a1c", boots: "#241a12", hat: "hair", hair: "#2a1c12", skin: "#f5c9a0" }, okey: "gendongCrowd8" },
];
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);
const dart = (tt: number, i: number) => [-1, 0, 1, 0][Math.abs(Math.floor(tt * 1.3 + i)) % 4];
const cyc = (tt: number, i: number, exprs: Expr[], period = 0.55): Expr =>
  exprs[Math.abs(Math.floor((tt + i * 0.17) / period)) % exprs.length];

// ---------------- speech bubbles ----------------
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
// SWIFT: dark silhouette bird, wings flap via width
// pulsing in stage(), sine flight paths, alive frame 0.
const drawBird = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#2b3444";
  g.strokeStyle = "#171d29";
  g.lineWidth = 6;
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(256, 140);
  g.quadraticCurveTo(190, 60, 92, 66);
  g.quadraticCurveTo(150, 118, 110, 138);
  g.quadraticCurveTo(176, 152, 224, 150);
  g.quadraticCurveTo(244, 156, 256, 150);
  g.closePath(); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(256, 140);
  g.quadraticCurveTo(322, 60, 420, 66);
  g.quadraticCurveTo(362, 118, 402, 138);
  g.quadraticCurveTo(336, 152, 288, 150);
  g.quadraticCurveTo(268, 156, 256, 150);
  g.closePath(); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(240, 156); g.lineTo(256, 224); g.lineTo(272, 156);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#39465c";
  g.beginPath(); g.ellipse(256, 142, 27, 33, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f4f1ea";
  g.beginPath(); g.ellipse(256, 158, 16, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#2b3444";
  g.beginPath(); g.ellipse(256, 104, 19, 17, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e8a33c";
  g.beginPath(); g.moveTo(272, 100); g.lineTo(292, 106); g.lineTo(272, 112); g.closePath(); g.fill();
  g.fillStyle = "#ffffff";
  g.beginPath(); g.ellipse(262, 100, 4, 5, 0, 0, Math.PI * 2); g.fill();
};
// SAND DUST PUFF: pale billows kicked up by running
// feet on the sand track, phase buckets fade it.
const drawDust = (phase: number) => (p: Pen) => {
  const g = p.g;
  const a = 0.8 * (1 - phase * 0.22);
  for (let i = 0; i < 16; i++) {
    const x = 60 + hh(i, 71) * 392, y = 90 + hh(i, 72) * 150;
    const rad = 26 + hh(i, 73) * 52 + phase * 16;
    const gr = g.createRadialGradient(x, y, 2, x, y, rad);
    const tone = i % 3 === 0 ? "196,168,120" : i % 3 === 1 ? "222,198,152" : "160,134,96";
    gr.addColorStop(0, `rgba(${tone},${a})`);
    gr.addColorStop(1, `rgba(${tone},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.72, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 36; i++) {
    const x = 30 + hh(i, 74) * 452, y = 40 + hh(i, 75) * 220;
    g.fillStyle = i % 4 === 0 ? `rgba(240,222,182,${a})` : `rgba(120,96,64,${a})`;
    g.beginPath(); g.ellipse(x, y, 3 + hh(i, 76) * 7, 2 + hh(i, 77) * 5, hh(i, 78) * 3, 0, Math.PI * 2); g.fill();
  }
};
// WATER SPLASH: blue droplets + foam arcs bursting
// up from the pool, phase buckets grow it.
const drawSplash = (phase: number) => (p: Pen) => {
  const g = p.g;
  const grow = 0.55 + phase * 0.22;
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const ang = -Math.PI * (0.12 + 0.76 * hh(i, 81));
    const len = (120 + hh(i, 82) * 190) * grow;
    const x0 = 256 + (hh(i, 83) - 0.5) * 150, y0 = 430;
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    g.strokeStyle = i % 3 === 0 ? "rgba(190,232,255,0.95)" : i % 3 === 1 ? "rgba(90,180,240,0.9)" : "rgba(255,255,255,0.95)";
    g.lineWidth = 7 + hh(i, 84) * 9;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 46 * grow, x1, y1 + 40);
    g.stroke();
    g.fillStyle = "rgba(220,244,255,0.95)";
    g.beginPath(); g.ellipse(x1, y1 + 44, 8 + hh(i, 85) * 10, 11 + hh(i, 86) * 13, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 14; i++) {
    const x = 70 + hh(i, 87) * 372, y = 418 + hh(i, 88) * 46;
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath(); g.ellipse(x, y, 22 + hh(i, 89) * 34, 10 + hh(i, 90) * 12, 0, 0, Math.PI * 2); g.fill();
  }
};
// TROPHY: chunky gold cup with handles + star,
// lifted overhead at the finish.
const drawTrophy = (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round";
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.ellipse(256 + sd * 128, 196, 58, 74, sd * 0.25, 0, Math.PI * 2);
    g.lineWidth = 30; g.strokeStyle = "#c98f1e"; g.stroke();
    g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  }
  g.beginPath();
  g.moveTo(128, 84); g.lineTo(384, 84);
  g.quadraticCurveTo(380, 282, 292, 330);
  g.lineTo(220, 330);
  g.quadraticCurveTo(132, 282, 128, 84);
  g.closePath();
  g.fillStyle = "#f2c14e"; g.fill();
  g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(196, 168, 34, 86, 0.22, 0, Math.PI * 2);
  g.fillStyle = "rgba(255,246,200,0.75)"; g.fill();
  g.fillStyle = "#fff3c4"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? 58 : 25;
    const x = 256 + Math.cos(a) * rad, y = 196 + Math.sin(a) * rad;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#c98f1e"; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.rect(226, 330, 60, 62); g.fill(); g.stroke();
  g.fillStyle = "#8a5f1e";
  g.beginPath(); g.rect(168, 392, 176, 52); g.fill(); g.stroke();
  g.fillStyle = "#ffd76a";
  g.beginPath(); g.rect(150, 444, 212, 30); g.fill(); g.stroke();
};
// WEIGHT BACKPACK: chunky pack with iron plates,
// strapped on when the partner is under 49 kg.
const drawBackpack = (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round";
  g.fillStyle = "#3b5b9a"; g.strokeStyle = INK; g.lineWidth = 11;
  g.beginPath();
  g.moveTo(128, 150);
  g.quadraticCurveTo(128, 62, 256, 62);
  g.quadraticCurveTo(384, 62, 384, 150);
  g.lineTo(384, 420);
  g.quadraticCurveTo(384, 468, 336, 468);
  g.lineTo(176, 468);
  g.quadraticCurveTo(128, 468, 128, 420);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#2a4472";
  g.beginPath(); g.rect(128, 150, 256, 64); g.fill(); g.stroke();
  for (const sx of [176, 312]) {
    g.fillStyle = "#5a6675";
    g.beginPath(); g.rect(sx, 252, 56, 132); g.fill(); g.stroke();
    g.fillStyle = "#39424e";
    g.beginPath(); g.ellipse(sx + 28, 318, 15, 15, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "#f2c14e";
  g.beginPath(); g.rect(222, 196, 68, 44); g.fill(); g.stroke();
  g.strokeStyle = "#8a94a2"; g.lineWidth = 16;
  for (const sd of [-1, 1]) {
    g.beginPath();
    g.moveTo(256 + sd * 118, 120);
    g.quadraticCurveTo(256 + sd * 176, 250, 256 + sd * 118, 400);
    g.stroke();
  }
  g.beginPath(); g.ellipse(196, 120, 30, 52, 0.3, 0, Math.PI * 2);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fill();
};
// PRIZE CRATE: wooden crate packed with drink cans,
// no brand marks, lifted by the referee.
const drawCrate = (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round";
  const canCols = ["#2a7ab8", "#e2453c", "#f2c14e", "#2a9a4a", "#7a4a9a", "#e86a17"];
  for (let i = 0; i < 6; i++) {
    const x = 92 + i * 58;
    g.fillStyle = canCols[i]; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.rect(x, 96, 48, 118); g.fill(); g.stroke();
    g.fillStyle = "#dfe6ee";
    g.beginPath(); g.ellipse(x + 24, 96, 24, 9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.beginPath(); g.rect(x + 7, 112, 9, 88); g.fill();
  }
  g.fillStyle = "#b98a52"; g.strokeStyle = INK; g.lineWidth = 11;
  g.beginPath(); g.rect(56, 206, 400, 238); g.fill(); g.stroke();
  g.fillStyle = "#8a6a42";
  for (const yy of [206, 300, 394]) { g.beginPath(); g.rect(56, yy, 400, 26); g.fill(); }
  for (const xx of [56, 238, 430]) { g.beginPath(); g.rect(xx, 206, 26, 238); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.rect(56, 206, 400, 238); g.stroke();
  g.beginPath(); g.ellipse(150, 262, 54, 20, -0.35, 0, Math.PI * 2);
  g.fillStyle = "rgba(255,244,200,0.4)"; g.fill();
};
// FINLAND FLAG small: white field, blue cross.
const drawFlag = (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round";
  g.strokeStyle = "#5a4630"; g.lineWidth = 15; g.lineCap = "round";
  g.beginPath(); g.moveTo(84, 492); g.lineTo(84, 44); g.stroke();
  g.fillStyle = "#f2c14e"; g.strokeStyle = INK; g.lineWidth = 7;
  g.beginPath(); g.ellipse(84, 40, 17, 17, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(92, 58);
  g.quadraticCurveTo(250, 30, 452, 66);
  g.quadraticCurveTo(452, 168, 452, 268);
  g.quadraticCurveTo(250, 236, 92, 268);
  g.closePath();
  g.fillStyle = "#ffffff"; g.fill();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.save();
  g.clip();
  g.fillStyle = "#1d5fae";
  g.beginPath(); g.rect(196, 20, 62, 280); g.fill();
  g.beginPath(); g.rect(84, 132, 380, 62); g.fill();
  g.fillStyle = "rgba(120,170,230,0.35)";
  g.beginPath(); g.rect(92, 58, 360, 34); g.fill();
  g.restore();
  g.beginPath();
  g.moveTo(92, 58);
  g.quadraticCurveTo(250, 30, 452, 66);
  g.quadraticCurveTo(452, 168, 452, 268);
  g.quadraticCurveTo(250, 236, 92, 268);
  g.closePath();
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
};
// CONFETTI: bright paper bits, phase buckets shift
// the pattern so stage() can rain it down.
const drawConfetti = (phase: number) => (p: Pen) => {
  const g = p.g;
  const cols = ["#e2453c", "#f2c14e", "#2a7ab8", "#2a9a4a", "#d6336c", "#ffffff"];
  for (let i = 0; i < 90; i++) {
    const x = hh(i + phase * 37, 91) * 512;
    const y = hh(i + phase * 41, 92) * 512;
    g.save();
    g.translate(x, y);
    g.rotate(hh(i, 93) * Math.PI);
    g.fillStyle = cols[i % cols.length];
    if (i % 4 === 0) { g.beginPath(); g.ellipse(0, 0, 9, 9, 0, 0, Math.PI * 2); g.fill(); }
    else g.fillRect(-14, -5, 28, 10);
    g.restore();
  }
};
// DRY DUST MOTES drifting in the bright air.
const drawMotes = (p: Pen) => {
  const g = p.g;
  const cols = ["#ffe9b0", "#fff6d8", "#f2d492", "#ffffff"];
  for (let i = 0; i < 220; i++) {
    const x = hh(i, 41) * 512;
    const y = hh(i, 42) * 512;
    const len = 3 + hh(i, 43) * 6;
    const wdt = 1.4 + hh(i, 44) * 1.8;
    g.fillStyle = cols[i % cols.length];
    g.globalAlpha = 0.35 + hh(i, 45) * 0.45;
    for (const dy of [-512, 0, 512]) {
      g.beginPath();
      g.ellipse(x, y + dy, wdt, len, 0, 0, Math.PI * 2);
      g.fill();
    }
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

  const standY = (who: Who, ox: number, oy: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, oy + stamp(tt, who.i), z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, waveRate, waveLo, waveHi), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, oy, z, sc);
  };
  const stand = (who: Who, ox: number, oz: number, expr: Expr, waveLo = 0.3, waveHi = 0.95, waveRate = 2.0, sc = 1) =>
    standY(who, ox, GROUND_Y, oz, expr, waveLo, waveHi, waveRate, sc);
  const bounceY = (who: Who, ox: number, oy: number, oz: number, expr: Expr, sc = 1, rate = 3.2) => {
    const x = cx + ox, z = oz;
    const jy = 0.22 * Math.abs(Math.sin(tt * rate + who.i));
    out.places.push(person(cam, who, x, oy + jy, z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 2.4, 0.7, 1.0), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, oy, z, sc);
  };
  const bounce = (who: Who, ox: number, oz: number, expr: Expr, sc = 1, rate = 3.2) =>
    bounceY(who, ox, GROUND_Y, oz, expr, sc, rate);
  const bubbleY = (ox: number, oy: number, oz: number, text: string, at = 0, sc = 1, wide = 0) => {
    const pop = easeOut(clamp01((u - at) / 0.12));
    if (pop <= 0.01) return;
    const wBase = wide > 0 ? wide : Math.min(3.1, 0.95 + text.length * 0.115);
    const w = wBase * (0.35 + 0.65 * pop) * sc;
    const h = w * (288 / 1024);
    const x = cx + ox, y = oy + 2.16 * sc + 0.62 + h / 2 + Math.sin(tt * 2.1 + ox) * 0.03;
    out.fx.push({
      key: `bub|${text}`, cw: 1024, ch: 288, draw: drawBubble(text),
      x, y, z: oz, w, h, rot: 0.045 * Math.sin(tt * 1.7 + ox * 2.3),
    });
  };
  const bubble = (ox: number, oz: number, text: string, at = 0, sc = 1, wide = 0) =>
    bubbleY(ox, GROUND_Y, oz, text, at, sc, wide);
  const birds = (n: number, cxOff: number, yBase: number, zBase: number, spread: number, speed = 1) => {
    for (let i = 0; i < n; i++) {
      const ph = i * 2.399;
      const px = cx + cxOff + Math.sin(tt * 0.9 * speed + ph) * spread;
      const py = yBase + Math.sin(tt * 1.7 * speed + ph * 1.3) * 0.45;
      const pz = zBase + Math.cos(tt * 0.7 * speed + ph) * 1.2;
      const flap = 1 + 0.22 * Math.sin(tt * 11 + ph * 3);
      out.fx.push({
        key: "swift", cw: 512, ch: 256, draw: drawBird,
        x: px, y: py, z: pz, w: 0.85 * flap, h: 0.42,
      });
    }
  };
  const motes = (z: number, wdt: number, keyP: string) => {
    const DUST_H = 3.4;
    const off = ((tt * 0.45) % 1) * DUST_H;
    for (const k of [0, 1]) {
      out.fx.push({
        key: `${keyP}${k}`, cw: 512, ch: 512, draw: drawMotes,
        x: cx, y: 1.7 + k * DUST_H - off, z, w: wdt, h: DUST_H, soft: true,
      });
    }
  };
  // Sand dust puffs behind running feet on the track.
  const dustAt = (ox: number, oy: number, oz: number, sc = 1) => {
    for (let i = 0; i < 3; i++) {
      const ph = (tt * 1.9 + i / 3) % 1;
      const bucket = Math.min(3, Math.floor(ph * 4));
      const w = (1.0 + ph * 2.0) * sc;
      out.fx.push({
        key: `dust${bucket}`, cw: 512, ch: 288, draw: drawDust(bucket),
        x: cx + ox - 0.5 - ph * 1.1,
        y: oy + 0.3 + ph * 0.9 * sc,
        z: oz - 0.2,
        w, h: w * 0.56, soft: true, rot: ph * 0.5 - 0.25,
      });
    }
  };
  // Pool splash bursting around the carrier feet.
  const splashAt = (ox: number, oy: number, oz: number, sc = 1) => {
    for (let i = 0; i < 3; i++) {
      const ph = (tt * 2.3 + i / 3) % 1;
      const bucket = Math.min(3, Math.floor(ph * 4));
      const w = (1.7 + ph * 1.5) * sc;
      out.fx.push({
        key: `splash${bucket}`, cw: 512, ch: 512, draw: drawSplash(bucket),
        x: cx + ox + Math.sin(ph * 6 + i * 2.4) * 0.3,
        y: oy + 0.75 + ph * 0.55,
        z: oz + 0.25,
        w, h: w, soft: true, rot: ph * 0.4 - 0.2,
      });
    }
  };
  // Cheering crowd behind the fence, two rows,
  // everyone bouncing and waving, never still.
  const crowd = (n: number, xCenter: number, spread = 4.6) => {
    for (let i = 0; i < n; i++) {
      const who = CROWD_WHO[i % CROWD_WHO.length];
      const row = i % 2;
      const ox = xCenter - spread / 2 + (spread * i) / Math.max(1, n - 1) + Math.sin(tt * 2.2 + i * 1.9) * 0.07;
      bounceY(who, ox, row * 0.55, CROWD_Z - row * 0.85,
        cyc(tt, who.i, ["laugh", "grin", "shock"], 0.5), 0.92, 3.1 + (i % 3) * 0.35);
    }
  };
  // THE CORE ANOMALY: carrier sprinting with the
  // partner UPSIDE DOWN Estonian style. Partner
  // sprite is rolled PI so the feet ride over the
  // carrier shoulders and the head hangs at the
  // carrier back, peeking out beside the torso.
  // Both bob and sway with the stride, expressions
  // cycle per beat, dust kicks up behind.
  const pairAt = (carrier: Who, partner: Who, ox: number, oy: number, oz: number,
    exprC: Expr, exprP: Expr, sc = 1, phaseRate = 2.3) => {
    const x = cx + ox;
    const bobY = 0.09 * Math.abs(Math.sin(tt * phaseRate * Math.PI + carrier.i));
    const lean = 0.07 * Math.sin(tt * phaseRate * Math.PI + carrier.i);
    out.places.push(person(cam, carrier, x, oy + bobY, oz,
      { mode: "march", phase: tt * phaseRate + carrier.i, expr: exprC, blink: lidAt(tt, carrier.i), look: dart(tt, carrier.i), lift: 95, headTilt: q(0.06 * Math.sin(tt * 2.4 + carrier.i), 30) }, sc, 0.1, lean));
    const sway = 0.09 * Math.sin(tt * phaseRate * Math.PI + partner.i);
    out.places.push(person(cam, partner, x + 0.4 * sc, oy + bobY + 3.38 * sc, oz - 0.3,
      { mode: "fall", expr: exprP, blink: lidAt(tt, partner.i), look: dart(tt, partner.i), headTilt: q(0.12 * Math.sin(tt * 2.9 + partner.i), 30) }, sc * 0.96, 0, Math.PI + sway));
    blob(out, x, Math.max(GROUND_Y, oy - 0.02), oz, sc * 1.25);
  };
  // Pair running left to right across the track,
  // optional jump arc over a hurdle window and
  // optional dip through the pool window.
  const runPair = (carrier: Who, partner: Who, ox0: number, ox1: number, oz: number,
    exprC: Expr, exprP: Expr, sc = 1, jump: [number, number, number] | null = null,
    dip: [number, number, number] | null = null) => {
    const ox = lerp(ox0, ox1, u);
    let oy = GROUND_Y;
    if (jump) {
      const jp = clamp01((u - jump[0]) / (jump[1] - jump[0]));
      if (u > jump[0] && u < jump[1]) oy += jump[2] * Math.sin(jp * Math.PI);
    }
    if (dip) {
      const dp = clamp01((u - dip[0]) / (dip[1] - dip[0]));
      if (u > dip[0] && u < dip[1]) oy -= dip[2] * Math.sin(dp * Math.PI);
    }
    pairAt(carrier, partner, ox, oy, oz, exprC, exprP, sc);
    if (oy <= 0.05) dustAt(ox, Math.max(0, oy), oz, sc);
    return ox;
  };
  // Confetti raining over a spot, phase buckets.
  const confettiAt = (ox: number, oz: number, wdt = 5.2) => {
    for (let k = 0; k < 3; k++) {
      const fall = (tt * 0.55 + k / 3) % 1;
      const bucket = Math.min(2, Math.floor(fall * 3));
      out.fx.push({
        key: `confetti${bucket}`, cw: 512, ch: 512, draw: drawConfetti(bucket),
        x: cx + ox + Math.sin(tt * 1.3 + k * 2.2) * 0.4,
        y: 4.6 - fall * 3.6, z: oz,
        w: wdt, h: wdt * 0.8, soft: true, rot: fall * 0.7 - 0.35,
      });
    }
  };

  if (id === 1) {
    // HOOK frame 0: hero SUDAH lari besar gendong
    // pasangan jungkir, dua pasangan lain menyusul,
    // penonton bersorak, bendera berkibar di world.
    birds(5, 0, 12.4, -13, 4.5);
    runPair(HERO, PASANGAN, -2.7, 1.9, TRACK_Z + 0.3,
      cyc(tt, 11, ["pained", "grin", "shock"], 0.45),
      cyc(tt, 23, ["laugh", "shock", "grin"], 0.45), 1.14);
    runPair(RIVAL1, PASANGAN1, -3.7, 0.5, TRACK_Z - 0.75,
      cyc(tt, 37, ["grin", "pained"], 0.5),
      cyc(tt, 43, ["shock", "laugh"], 0.5), 1.0);
    runPair(RIVAL2, PASANGAN2, -1.6, 2.7, TRACK_Z - 1.55,
      cyc(tt, 59, ["pained", "grin"], 0.55),
      cyc(tt, 67, ["grin", "dazed"], 0.55), 0.94);
    crowd(7, 0, 6.4);
    motes(-2.4, 6.5, "gendongmote1");
  }

  if (id === 2) {
    // KONTEKS crane up arena utuh: tiga pasangan
    // lari, teman + wasit di tepi lintasan, wasit
    // teriak jarak lombanya.
    birds(4, 0, 12.8, -14, 5);
    runPair(HERO, PASANGAN, -2.5, 2.3, TRACK_Z + 0.3,
      cyc(tt, 11, ["grin", "pained"], 0.5),
      cyc(tt, 23, ["laugh", "grin"], 0.5), 1.08);
    runPair(RIVAL1, PASANGAN1, -3.4, 1.2, TRACK_Z - 0.8,
      cyc(tt, 37, ["pained", "grin"], 0.55),
      cyc(tt, 43, ["laugh", "shock"], 0.55), 0.98);
    runPair(RIVAL2, PASANGAN2, -0.9, 3.1, TRACK_Z - 1.6,
      cyc(tt, 59, ["grin", "pained"], 0.6),
      cyc(tt, 67, ["dazed", "grin"], 0.6), 0.92);
    bounce(TEMAN, -3.0, -1.5, cyc(tt, 16, ["shock", "laugh"], 0.5), 1.02, 3.5);
    stand(WASIT, 3.0, -1.7, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.75, 1.0, 1.9);
    bubble(1.9, -1.7, "253,5 meter!", 0.45, 0.85, 2.2);
    crowd(9, 0, 7.6);
  }

  if (id === 3) {
    // MOCKERY arc trio: teman ngeledek, hero
    // jogging di tempat tetap gendong jungkir,
    // wasit meluruskan aturannya, rival lewat.
    const flap: Expr = u < 0.55 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(TEMAN, -1.75, -2.5, flap, 0.3, 0.75, 1.9, 1.04);
    bubble(-0.9, -2.5, "Istri kok digendong?!", 0.1, 0.8, 2.3);
    pairAt(HERO, PASANGAN, 0.15 + Math.sin(tt * 2.3) * 0.12, 0, TRACK_Z + 0.25,
      cyc(tt, 11, ["nervous", "grin", "pained"], 0.45),
      cyc(tt, 23, ["laugh", "grin", "shock"], 0.45), 1.1);
    stand(WASIT, 1.85, -2.7, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 2.0, 1.02);
    bubble(0.95, -2.7, "Bukan harus istri!", 0.58, 0.78, 2.2);
    runPair(RIVAL1, PASANGAN1, -3.6, 3.6, TRACK_Z - 1.5,
      cyc(tt, 37, ["grin", "pained"], 0.5),
      cyc(tt, 43, ["shock", "laugh"], 0.5), 0.92);
    crowd(7, 0, 6.8);
    birds(2, 0, 12.2, -13, 3.5);
  }

  if (id === 4) {
    // ESKALASI lompat rintangan balok pertama:
    // hero + pasangan terangkat melewati balok,
    // rival menyusul lompat, teman kaget di tepi.
    birds(4, -2, 12.6, -13, 4.5, 1.1);
    runPair(HERO, PASANGAN, -4.8, -2.4, TRACK_Z + 0.3,
      cyc(tt, 11, ["pained", "shock", "grin"], 0.42),
      cyc(tt, 23, ["shock", "laugh"], 0.42), 1.12, [0.36, 0.64, 1.05]);
    runPair(RIVAL2, PASANGAN2, -6.2, -3.0, TRACK_Z - 1.1,
      cyc(tt, 59, ["grin", "pained"], 0.5),
      cyc(tt, 67, ["dazed", "shock"], 0.5), 0.95, [0.55, 0.82, 0.9]);
    bounce(TEMAN, -1.5, -1.6, cyc(tt, 16, ["shock", "laugh"], 0.45), 1.02, 3.7);
    bubble(-3.3, TRACK_Z + 0.3, "Pegang yang erat!", 0.3, 0.78, 2.2);
    crowd(7, -2.6, 6.4);
    motes(-2.6, 5.5, "gendongmote4");
  }

  if (id === 5) {
    // WAIT close-up timbangan: pasangan berdiri di
    // platform timbangan, hero menunjuk jarum,
    // wasit pasang ransel pemberat, teman melongo.
    bounceY(PASANGAN, SCALE_SPOT.x, 0.34, SCALE_SPOT.z,
      cyc(tt, 23, ["nervous", "grin", "shock"], 0.45), 1.06, 2.6);
    stand(HERO, SCALE_SPOT.x - 1.0, SCALE_SPOT.z + 0.45,
      cyc(tt, 11, ["shock", "grin"], 0.5), 0.7, 1.0, 2.1, 1.08);
    stand(WASIT, SCALE_SPOT.x + 1.0, SCALE_SPOT.z + 0.35,
      cyc(tt, 88, ["grin", "laugh"], 0.5), 0.8, 1.0, 2.0, 1.04);
    bubble(SCALE_SPOT.x, SCALE_SPOT.z + 0.4, "Kurang 49? Ransel!", 0.35, 0.8, 2.3);
    const packPop = easeOut(clamp01((u - 0.45) / 0.18));
    if (packPop > 0.02) {
      const pw = 1.05 * (0.3 + 0.7 * packPop);
      out.fx.push({
        key: "weightPack", cw: 512, ch: 512, draw: drawBackpack,
        x: cx + SCALE_SPOT.x + 0.52, y: 1.62 + Math.sin(tt * 5.2) * 0.05, z: SCALE_SPOT.z + 0.42,
        w: pw, h: pw, rot: 0.14 * Math.sin(tt * 3.4),
      });
    }
    bounce(TEMAN, SCALE_SPOT.x - 1.85, SCALE_SPOT.z + 1.15,
      cyc(tt, 16, ["shock", "laugh"], 0.45), 0.98, 3.4);
    crowd(5, SCALE_SPOT.x, 5.2);
    motes(-3.4, 5.0, "gendongmote5");
  }

  if (id === 6) {
    // GAYA ESTONIA extreme close-up: pasangan
    // jungkir BESAR, kaki di bahu hero, kepala di
    // punggung, hero jogging menahan beban, rival
    // lewat di belakang.
    pairAt(HERO, PASANGAN, Math.sin(tt * 1.8) * 0.22, 0, TRACK_Z + 0.3,
      cyc(tt, 11, ["pained", "shock", "grin"], 0.4),
      cyc(tt, 23, ["laugh", "shock", "dazed"], 0.4), 1.2);
    bubble(0, TRACK_Z + 0.3, "Kaki di bahu!", 0.25, 0.85, 2.1);
    runPair(RIVAL1, PASANGAN1, -3.8, 3.8, TRACK_Z - 1.6,
      cyc(tt, 37, ["grin", "pained"], 0.5),
      cyc(tt, 43, ["laugh", "shock"], 0.5), 0.9);
    crowd(7, 0, 6.8);
    birds(3, 0, 12.4, -13, 4);
  }

  if (id === 7) {
    // KOLAM orbit: hero nyebur kolam sedalam ±1 m,
    // badan tenggelam sepinggang, cipratan besar,
    // rival ikut nyebur di jalur belakang.
    birds(5, POOL_X, 12.8, -14, 5, 1.1);
    const heroX = runPair(HERO, PASANGAN, -1.5, 2.7, TRACK_Z + 0.3,
      cyc(tt, 11, ["shock", "pained", "laugh"], 0.42),
      cyc(tt, 23, ["shock", "laugh", "dazed"], 0.42), 1.12, null, [0.3, 0.72, 0.42]);
    if (u > 0.26 && u < 0.78) splashAt(heroX, 0, TRACK_Z + 0.3, 1.25);
    const rivalX = runPair(RIVAL1, PASANGAN1, -2.6, 1.6, TRACK_Z - 1.05,
      cyc(tt, 37, ["pained", "shock"], 0.5),
      cyc(tt, 43, ["shock", "laugh"], 0.5), 0.98, null, [0.42, 0.85, 0.4]);
    if (u > 0.38 && u < 0.9) splashAt(rivalX, 0, TRACK_Z - 1.05, 1.0);
    bounce(TEMAN, POOL_X - 2.9, -1.5, cyc(tt, 16, ["laugh", "shock"], 0.45), 1.02, 3.8);
    stand(WASIT, POOL_X + 3.0, -1.7, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 2.1);
    bubble(POOL_X, TRACK_Z + 0.3, "Kolamnya 1 meter!", 0.4, 0.8, 2.3);
    crowd(9, POOL_X, 7.6);
  }

  if (id === 8) {
    // RINTANGAN KEDUA sprint tracking: lompat
    // balok kedua, gas menuju finish, rival
    // mengejar, teman menyemangati dari tepi.
    birds(4, 2.5, 12.6, -13, 4.5, 1.15);
    runPair(HERO, PASANGAN, 0.9, 4.3, TRACK_Z + 0.3,
      cyc(tt, 11, ["pained", "grin", "shock"], 0.42),
      cyc(tt, 23, ["laugh", "shock"], 0.42), 1.12, [0.38, 0.66, 1.05]);
    runPair(RIVAL2, PASANGAN2, -0.1, 3.5, TRACK_Z - 1.1,
      cyc(tt, 59, ["grin", "pained"], 0.5),
      cyc(tt, 67, ["dazed", "laugh"], 0.5), 0.95, [0.52, 0.8, 0.9]);
    bounce(TEMAN, 4.9, -1.6, cyc(tt, 16, ["laugh", "grin"], 0.45), 1.02, 3.9);
    bubble(2.9, TRACK_Z + 0.3, "Satu rintangan lagi!", 0.2, 0.78, 2.3);
    crowd(7, 2.8, 6.6);
    motes(-2.6, 5.5, "gendongmote8");
  }

  if (id === 9) {
    // HADIAH arc tumpukan peti: hero + pasangan
    // berdiri di depan peti hadiah, wasit angkat
    // satu peti kaleng, teman kaget beratnya.
    bounce(HERO, 4.55, -4.3, cyc(tt, 11, ["grin", "laugh", "shock"], 0.45), 1.1, 3.4);
    bounce(PASANGAN, 5.35, -4.45, cyc(tt, 23, ["laugh", "grin"], 0.45), 1.04, 3.7);
    stand(WASIT, 6.45, -4.7, cyc(tt, 88, ["grin", "laugh"], 0.5), 0.85, 1.0, 2.2, 1.04);
    out.fx.push({
      key: "prizeCrate", cw: 512, ch: 512, draw: drawCrate,
      x: cx + 6.45, y: 3.05 + 0.14 * Math.abs(Math.sin(tt * 3.1)), z: -4.55,
      w: 1.35, h: 1.35, rot: 0.07 * Math.sin(tt * 2.6),
    });
    bounce(TEMAN, 3.65, -3.85, cyc(tt, 16, ["shock", "laugh"], 0.45), 1.02, 3.6);
    bubble(4.9, -4.3, "Seberat pasangan?!", 0.3, 0.82, 2.3);
    crowd(7, 5.2, 6.6);
    birds(3, 5, 12.4, -13, 4);
  }

  if (id === 10) {
    // CALLBACK finish: hero angkat trofi, pasangan
    // lompat kegirangan di samping, wasit kibar
    // bendera Finlandia, confetti hujan, rival
    // finis di belakang, penonton meledak sorak.
    birds(7, 5.5, 13, -14, 5, 1.1);
    bounce(HERO, 5.95, TRACK_Z - 0.1, cyc(tt, 11, ["laugh", "grin", "shock"], 0.42), 1.14, 3.6);
    out.fx.push({
      key: "trophy", cw: 512, ch: 512, draw: drawTrophy,
      x: cx + 6.62, y: 3.15 + 0.16 * Math.abs(Math.sin(tt * 3.6 + 11)), z: TRACK_Z + 0.15,
      w: 1.25, h: 1.25, rot: 0.12 * Math.sin(tt * 2.8),
    });
    bounce(PASANGAN, 6.95, TRACK_Z - 0.35, cyc(tt, 23, ["laugh", "grin"], 0.42), 1.06, 4.0);
    bounce(TEMAN, 5.05, TRACK_Z + 0.35, cyc(tt, 16, ["laugh", "shock"], 0.45), 1.04, 3.8);
    stand(WASIT, 7.8, TRACK_Z - 0.7, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.85, 1.0, 2.3, 1.04);
    out.fx.push({
      key: "finFlag", cw: 512, ch: 512, draw: drawFlag,
      x: cx + 8.35, y: 2.5 + 0.1 * Math.sin(tt * 3.2), z: TRACK_Z - 0.55,
      w: 1.5, h: 1.5, rot: 0.16 * Math.sin(tt * 3.4),
    });
    runPair(RIVAL1, PASANGAN1, 2.6, 4.6, TRACK_Z - 1.5,
      cyc(tt, 37, ["pained", "grin"], 0.5),
      cyc(tt, 43, ["laugh", "dazed"], 0.5), 0.94);
    bubble(6.1, TRACK_Z, "Juara gendong istri!", 0.35, 0.85, 2.4);
    confettiAt(6.2, TRACK_Z - 0.4, 5.6);
    crowd(9, 5.8, 7.8);
    motes(-2.8, 6.5, "gendongmote10");
  }

  return out;
};
