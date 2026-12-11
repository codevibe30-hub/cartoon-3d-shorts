// Cast DESA SADE sebagai sprite datar berarsir di
// dunia 3D — gaya SAMPLE: karakter kepala-bulat toon.ts
// (bodyFront) beraksi nyata: HERO (jaket merah, topi
// kuning), TEMAN, GUIDE pemandu Sasak, IBU mengepel
// lantai, PENENUN, WARGA, ANAK. Swift terbang sine,
// sayap mengepak. SEMUA bergerak tiap shot, ekspresi
// berganti per beat, wajah terang. Bubble hanya
// DIALOG, bukan kartu klaim. Mesin pool sama scaffold.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, easeOut, SET_CXS, GROUND_Y, MOP_SPOT } from "./story";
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
const HERO: Who = { i: 11, o: { jacket: "#c0392b", pants: "#2e3440", boots: "#3a2c20", hat: "cap", cap: "#ffd23e", skin: "#ffe2c2" }, okey: "sadeHero" };
const TEMAN: Who = { i: 16, o: { jacket: "#1d7a8c", pants: "#3b5b9a", boots: "#3a2c20", hat: "cap", cap: "#2a5a8a", skin: "#f5c9a0" }, okey: "sadeTeman" };
const GUIDE: Who = { i: 88, o: { jacket: "#2a6a4a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#c99067" }, okey: "sadeGuide" };
const WARGA: Who = { i: 41, o: { jacket: "#f26d1d", pants: "#5a4632", boots: "#2a2a2e", hat: "cap", cap: "#e8c832", skin: "#c99067" }, okey: "sadeWarga" };
const WARGA2: Who = { i: 42, o: { jacket: "#7b5ac9", pants: "#3b5b9a", boots: "#3a2c20", hat: "hair", hair: "#241a12", skin: "#a06a42" }, okey: "sadeWarga2" };
const IBU: Who = { i: 51, o: { jacket: "#c0392b", pants: "#7b2a4a", boots: "#3a2c20", hat: "hair", hair: "#1a1410", skin: "#c99067" }, okey: "sadeIbu" };
const PENENUN: Who = { i: 56, o: { jacket: "#2a5a8a", pants: "#7b2a4a", boots: "#3a2c20", hat: "hair", hair: "#241a12", skin: "#a06a42" }, okey: "sadePenenun" };
const ANAK: Who = { i: 71, o: { jacket: "#2a9a4a", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#e2453c", skin: "#f5c9a0", build: "kid" }, okey: "sadeAnak" };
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
// RED DUST PUFF: tan-red billows kicked up by feet
// running on desert sand; phase buckets fade it.
const drawDust = (phase: number) => (p: Pen) => {
  const g = p.g;
  const a = 0.85 * (1 - phase * 0.22);
  for (let i = 0; i < 16; i++) {
    const x = 60 + hh(i, 71) * 392, y = 90 + hh(i, 72) * 150;
    const rad = 26 + hh(i, 73) * 52 + phase * 16;
    const gr = g.createRadialGradient(x, y, 2, x, y, rad);
    const tone = i % 3 === 0 ? "120,104,88" : i % 3 === 1 ? "168,150,128" : "88,78,70";
    gr.addColorStop(0, `rgba(${tone},${a})`);
    gr.addColorStop(1, `rgba(${tone},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.72, 0, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 42; i++) {
    const x = 30 + hh(i, 74) * 452, y = 40 + hh(i, 75) * 220;
    g.fillStyle = i % 4 === 0 ? `rgba(214,196,168,${a})` : `rgba(34,30,28,${a})`;
    g.beginPath(); g.ellipse(x, y, 3 + hh(i, 76) * 7, 2 + hh(i, 77) * 5, hh(i, 78) * 3, 0, Math.PI * 2); g.fill();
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
  const walkY = (who: Who, ox0: number, oy: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    out.places.push(person(cam, who, x, oy, z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc));
    blob(out, x, oy, z, sc);
  };
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1) =>
    walkY(who, ox0, GROUND_Y, oz0, ox1, oz1, p, expr, mode, sc);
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
  // Red dust puffs behind running feet on the sand.
  const dustAt = (ox: number, oy: number, oz: number, sc = 1) => {
    for (let i = 0; i < 3; i++) {
      const ph = (tt * 1.9 + i / 3) % 1;
      const bucket = Math.min(3, Math.floor(ph * 4));
      const w = (1.0 + ph * 2.0) * sc;
      out.fx.push({
        key: `dust${bucket}`, cw: 512, ch: 288, draw: drawDust(bucket),
        x: cx + ox + Math.sin(ph * 5 + i * 2.1) * 0.35 * sc,
        y: oy + 0.3 + ph * 1.0 * sc,
        z: oz - 0.4 - ph * 0.9,
        w, h: w * 0.56, soft: true, rot: ph * 0.5 - 0.25,
      });
    }
  };
  // IBU mengepel lantai teras: badan membungkuk
  // ritmis maju-mundur, tidak pernah diam.
  const mop = (ox: number, oy: number, oz: number, sc = 1) => {
    const x = cx + ox + 0.35 * Math.sin(tt * 1.9);
    const pitch = 0.34 + 0.13 * Math.sin(tt * 1.9 + 0.5);
    out.places.push(person(cam, IBU, x, oy, oz,
      { mode: "stand", expr: cyc(tt, 51, ["grin", "laugh", "neutral"], 0.6), blink: lidAt(tt, 51), look: dart(tt, 51), wave: signWave(tt, 51, 2.6, 0.55, 1.0), headTilt: signTilt(tt, 51) }, sc, pitch));
    blob(out, x, oy, oz, sc);
  };
  // Warga berjalan menyusuri jalan kampung / ruangan.
  const laneFolks = (n: number, speed = 0.14) => {
    const folks = [WARGA, WARGA2, PENENUN, ANAK, WARGA2, WARGA];
    for (let i = 0; i < n; i++) {
      const p = (u * speed * 4 + i / n) % 1;
      const who = folks[i % folks.length];
      const sc = who === ANAK ? 0.72 : 0.96;
      const ox = lerp(i % 2 ? 3.2 : -3.2, i % 2 ? -2.6 : 2.8, p);
      const oz = -0.6 - (i % 3) * 0.9;
      walk(who, ox, oz, ox, oz, 1, cyc(tt, who.i + i, ["grin", "laugh", "shock"], 0.55), "stroll", sc);
    }
  };

  if (id === 1) {
    // HOOK: bale utama raksasa frame 0, ibu mengepel
    // teras + kerbau (world) bergerak, hero kaget kiri.
    birds(5, 0, 12.4, -12, 4.5);
    mop(MOP_SPOT.x, 0.51, MOP_SPOT.z, 1.18);
    bounce(HERO, -2.9, -0.4, cyc(tt, 11, ["shock", "pained", "grin"], 0.45), 1.08, 3.8);
    bounce(TEMAN, 2.6, 0.6, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.4);
    laneFolks(3, 0.12);
    motes(-2.5, 6.5, "sademote1");
  }

  if (id === 2) {
    // KONTEKS tracking jalan kampung: hero + teman
    // jalan, pemandu menunjuk barisan bale, ibu pel.
    birds(3, 0, 12, -12, 4);
    mop(MOP_SPOT.x, 0.51, MOP_SPOT.z, 0.98);
    walk(HERO, -3.2, -0.6, 2.4, -1.0, u, cyc(tt, 11, ["grin", "shock"], 0.55), "march");
    walk(TEMAN, -4.1, -1.6, 1.5, -1.9, u, cyc(tt, 16, ["grin", "laugh"], 0.55), "march");
    stand(GUIDE, 3.2, -1.8, cyc(tt, 88, ["grin", "laugh"], 0.6), 0.75, 1.0, 1.7);
    bubble(1.8, -1.8, "Desa Sade!", 0.35, 0.85, 1.9);
    bounce(ANAK, -1.4, 0.4, cyc(tt, 71, ["grin", "laugh"], 0.5), 0.72);
  }

  if (id === 3) {
    // MOCKERY arc depan bale: TEMAN ngeledek mouth
    // flap, GUIDE tertawa menunjuk lantai, ibu pel.
    const flap: Expr = u < 0.55 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(TEMAN, -1.6, -0.9, flap, 0.3, 0.75, 1.9);
    bubble(0.15, -0.9, "Rumahnya jorok?!", 0.1, 0.8, 1.9);
    stand(GUIDE, 1.7, -1.2, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 2.0);
    bubble(0.15, -1.2, "Lantai lu tuh!", 0.55, 0.75, 1.8);
    stand(HERO, 0.1, -0.2, cyc(tt, 11, ["nervous", "grin", "shock"], 0.5), 0.3, 0.55, 1.6);
    mop(MOP_SPOT.x + 0.8, 0.51, MOP_SPOT.z - 0.4, 0.95);
    bounce(ANAK, 3.0, -0.2, cyc(tt, 71, ["laugh", "grin"], 0.5), 0.72);
    birds(2, 0, 12.2, -12, 3.5);
  }

  if (id === 4) {
    // ESKALASI crane up kampung: barisan atap jerami
    // + lumbung, warga melambai, ibu tetap mengepel.
    birds(6, 0, 13.4, -13, 5, 1.2);
    laneFolks(5, 0.13);
    mop(MOP_SPOT.x, 0.51, MOP_SPOT.z, 0.95);
    bounce(HERO, -2.6, -0.3, cyc(tt, 11, ["shock", "grin"], 0.5), 1, 3.2);
    stand(GUIDE, 2.8, -0.7, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.75, 1.0, 1.7);
    bounce(TEMAN, 1.2, 0.6, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.4);
  }

  if (id === 5) {
    // WAIT close-up interior bale: hero bingung besar,
    // teman santai di tikar, pemandu + anak bergerak.
    stand(HERO, -1.3, -3.4, cyc(tt, 11, ["shock", "nervous", "dazed"], 0.42), 0.3, 0.7, 1.7, 1.12);
    bubble(0.1, -3.4, "Nggak bau?!", 0.3, 0.8, 1.9);
    bounce(TEMAN, 1.5, -4.4, cyc(tt, 16, ["laugh", "grin"], 0.5), 1, 3.0);
    stand(GUIDE, 2.9, -3.2, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 1.9);
    bounce(ANAK, -3.0, -4.6, cyc(tt, 71, ["grin", "laugh"], 0.45), 0.72, 3.6);
    motes(-3.5, 5.5, "sademote5");
  }

  if (id === 6) {
    // TWIST extreme close-up lantai mengkilap + batu
    // gosok (world) memenuhi frame, trio mengintip.
    stand(HERO, -1.12, -3.3, cyc(tt, 11, ["shock", "grin", "laugh"], 0.45), 0.55, 1.0, 2.2, 1.15);
    bounce(TEMAN, 1.12, -3.5, cyc(tt, 16, ["shock", "laugh"], 0.5), 1.05, 3.4);
    stand(GUIDE, 2.15, -4.6, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.8);
  }

  if (id === 7) {
    // FUNGSI orbit interior: tikar, tungku, tenun,
    // nyamuk kabur (world), trio santai hangat.
    bounce(HERO, -1.2, -3.8, cyc(tt, 11, ["grin", "laugh", "shock"], 0.5), 1.08, 3.2);
    bubble(-0.35, -3.8, "Nyamuk kabur!", 0.3, 0.75, 1.9);
    bounce(TEMAN, 1.3, -4.2, cyc(tt, 16, ["laugh", "grin"], 0.55), 1, 3.0);
    stand(GUIDE, 3.0, -3.4, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.8);
    bounce(ANAK, -3.1, -4.8, cyc(tt, 71, ["grin", "laugh"], 0.45), 0.72, 3.8);
    walk(WARGA2, -3.4, -2.6, 3.4, -2.9, u, cyc(tt, 42, ["grin", "neutral"], 0.6), "stroll", 0.95);
  }

  if (id === 8) {
    // PINTU RENDAH tracking interior: hero nunduk
    // jalan ke pintu rendah, pemandu menunjuk.
    walk(HERO, -2.8, -2.2, 2.2, -2.6, u, cyc(tt, 11, ["shock", "grin"], 0.55), "stroll", 1.05);
    walk(TEMAN, -3.6, -3.4, 1.4, -3.7, u, cyc(tt, 16, ["grin", "laugh"], 0.55), "stroll");
    stand(GUIDE, 3.1, -3.0, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.8);
    bubble(1.35, -3.0, "Wajib nunduk!", 0.35, 0.75, 1.9);
    bounce(ANAK, -1.6, -4.8, cyc(tt, 71, ["grin", "laugh"], 0.5), 0.72);
    walk(WARGA, 3.4, -5.2, -3.2, -5.5, u, cyc(tt, 41, ["neutral", "grin"], 0.65), "stroll", 0.95);
    motes(-4.0, 6.0, "sademote8");
  }

  if (id === 9) {
    // RE-HOOK push-in eksterior: penenun + ibu pel di
    // teras bale tertua, hero kagum, warga lewat.
    bounce(HERO, -1.3, -2.4, cyc(tt, 11, ["shock", "laugh", "grin"], 0.45), 1.1, 3.6);
    bounce(TEMAN, 0.6, -3.2, cyc(tt, 16, ["laugh", "shock"], 0.5), 1, 3.4);
    stand(PENENUN, 2.7, -2.8, cyc(tt, 56, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.9);
    bubble(1.15, -2.8, "15 generasi!", 0.3, 0.75, 1.8);
    mop(MOP_SPOT.x - 0.9, 0.51, MOP_SPOT.z - 0.3, 0.92);
    bounce(ANAK, -3.2, -3.4, cyc(tt, 71, ["grin", "laugh"], 0.45), 0.72, 3.8);
    birds(4, 0, 11.5, -12, 4.5, 1.2);
    motes(-3.0, 6.5, "sademote9");
  }

  if (id === 10) {
    // CALLBACK crane down + pull-back: hero melambai
    // di teras, kerumunan sorak, kampung utuh.
    birds(7, 0, 13, -13, 5, 1.1);
    laneFolks(4, 0.11);
    walk(HERO, 0, -1.6, 0.6, 1.8, u, cyc(tt, 11, ["laugh", "grin"], 0.5), "march", 1.1);
    bubble(0.2, 0.6, "Nyamuk kabur duluan!", 0.4, 0.8, 2.3);
    mop(MOP_SPOT.x + 1.0, 0.51, MOP_SPOT.z, 0.95);
    bounce(TEMAN, -3.1, -0.6, cyc(tt, 16, ["laugh", "grin"], 0.5), 1, 3.4);
    bounce(ANAK, 3.3, -0.4, cyc(tt, 71, ["laugh", "grin"], 0.45), 0.72, 3.6);
    stand(GUIDE, 4.3, -1.4, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.9);
    motes(-2.5, 7.0, "sademote10");
  }

  return out;
};
