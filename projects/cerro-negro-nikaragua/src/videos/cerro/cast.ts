// Cast CERRO NEGRO sebagai sprite datar berarsir di
// dunia 3D — gaya SAMPLE: karakter kepala-bulat toon.ts
// (bodyFront) beraksi nyata di lereng kerikil hitam:
// HERO (jaket merah, topi kuning; versi HERO_RIDE
// jumpsuit oranye + topi kuning yang sama), TEMAN,
// GUIDE pemandu lokal, RIDER/RIDER2 jumpsuit oranye
// berkacamata di papan kayu, DARRYN untuk gag sejarah,
// ANAK. Swift terbang sine, sayap mengepak. SEMUA
// bergerak tiap shot, ekspresi berganti per beat,
// wajah terang. Bubble hanya DIALOG, bukan papan klaim.
// Mesin pool/billboard/cardShade sama seperti scaffold.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, easeOut, SET_CXS, GROUND_Y, slopeZ, riderAt, gagAt, RiderSpot } from "./story";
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
const HERO: Who = { i: 11, o: { jacket: "#c0392b", pants: "#2e3440", boots: "#3a2c20", hat: "cap", cap: "#ffd23e", skin: "#ffe2c2" }, okey: "cnHero" };
const HERO_RIDE: Who = { i: 11, o: { jacket: "#f26d1d", pants: "#e85d0c", boots: "#2a2a2e", hat: "cap", cap: "#ffd23e", skin: "#ffe2c2", buttons: "#20242c" }, okey: "cnHeroRide" };
const TEMAN: Who = { i: 16, o: { jacket: "#1d7a8c", pants: "#3b5b9a", boots: "#3a2c20", hat: "cap", cap: "#2a5a8a", skin: "#f5c9a0" }, okey: "cnTeman" };
const TEMAN_RIDE: Who = { i: 16, o: { jacket: "#f26d1d", pants: "#e85d0c", boots: "#2a2a2e", hat: "cap", cap: "#2a5a8a", skin: "#f5c9a0", buttons: "#20242c" }, okey: "cnTemanRide" };
const GUIDE: Who = { i: 88, o: { jacket: "#2a6a4a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#c99067" }, okey: "cnGuide" };
const RIDER: Who = { i: 41, o: { jacket: "#f26d1d", pants: "#e85d0c", boots: "#2a2a2e", hat: "hair", hair: "#241a12", skin: "#c99067", buttons: "#20242c" }, okey: "cnRider" };
const RIDER2: Who = { i: 42, o: { jacket: "#ff8a2a", pants: "#f26d1d", boots: "#2a2a2e", hat: "cap", cap: "#c0392b", skin: "#a06a42", buttons: "#20242c" }, okey: "cnRider2" };
const DARRYN: Who = { i: 51, o: { jacket: "#e8c832", pants: "#3b5b9a", boots: "#3a2c20", hat: "hair", hair: "#5a3b1e", skin: "#ffe2c2" }, okey: "cnDarryn" };
const ANAK: Who = { i: 71, o: { jacket: "#7b5ac9", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#e2453c", skin: "#f5c9a0", build: "kid" }, okey: "cnAnak" };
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
// GRAVEL DUST PUFF: tan-grey billows + black pebbles
// kicked up behind a board; phase buckets fade it.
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
// GOGGLES: strap + two dark lenses with sky glint,
// drawn over the rider face (head centre of the card).
const drawGoggles = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#20242c";
  g.fillRect(18, 52, 476, 34);
  for (const cxg of [158, 354]) {
    g.beginPath();
    g.ellipse(cxg, 96, 96, 72, 0, 0, Math.PI * 2);
    g.fillStyle = "#20242c"; g.fill();
    g.beginPath();
    g.ellipse(cxg, 96, 80, 57, 0, 0, Math.PI * 2);
    const gr = g.createLinearGradient(cxg - 70, 40, cxg + 70, 150);
    gr.addColorStop(0, "#bfe6ff"); gr.addColorStop(0.45, "#3a7ca8"); gr.addColorStop(1, "#173a52");
    g.fillStyle = gr; g.fill();
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 13; g.lineCap = "round";
    g.beginPath(); g.moveTo(cxg - 46, 128); g.lineTo(cxg + 6, 62); g.stroke();
  }
  g.fillStyle = "#20242c";
  g.fillRect(238, 76, 36, 26);
};
// SPEED LINES card for the fast re-hook race.
const drawSpeed = (p: Pen) => {
  const g = p.g;
  g.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    const y = 24 + hh(i, 81) * 208, x = hh(i, 82) * 200, len = 150 + hh(i, 83) * 260;
    g.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.9)" : "rgba(190,220,248,0.75)";
    g.lineWidth = 5 + hh(i, 84) * 7;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke();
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
  const walk = (who: Who, ox0: number, oz0: number, ox1: number, oz1: number, p: number, expr: Expr, mode: "march" | "stroll" = "march", sc = 1) => {
    const x = cx + lerp(ox0, ox1, p), z = lerp(oz0, oz1, p);
    const dist = Math.hypot(ox1 - ox0, oz1 - oz0) * p;
    out.places.push(person(cam, who, x, GROUND_Y, z,
      { mode, phase: dist * 1.15 + who.i, expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(0.05 * Math.sin(tt * 1.2 + who.i), 30) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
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
  // A seated board rider on the slope + goggles + the
  // gravel dust plume kicked up behind the board. The
  // 3D board itself is animated in world.ts from the
  // same riderAt() spot, so rider and board stay glued.
  const rider = (who: Who, sp: RiderSpot, expr: Expr, sc = 1, goggles = true, dustK = 1) => {
    const x = cx + sp.x, y = sp.y + 0.14, z = sp.z + 0.3;
    const wob = 0.05 * Math.sin(tt * 7 + who.i);
    out.places.push(person(cam, who, x, y + Math.abs(Math.sin(tt * 9 + who.i)) * 0.045, z,
      { mode: "sit", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: q(wob, 30), wave: signWave(tt, who.i, 3.0, 0.55, 1.0) }, sc, -0.14));
    if (goggles) {
      out.fx.push({
        key: "goggles", cw: 512, ch: 192, draw: drawGoggles,
        x, y: y + 1.86 * sc, z: z + 0.16, w: 0.82 * sc, h: 0.31 * sc,
        rot: wob * 0.7,
      });
    }
    for (let i = 0; i < 3; i++) {
      const ph = (tt * 1.9 + i / 3 + who.i * 0.13) % 1;
      const bucket = Math.min(3, Math.floor(ph * 4));
      const w = (1.1 + ph * 2.2) * sc * dustK;
      out.fx.push({
        key: `dust${bucket}`, cw: 512, ch: 288, draw: drawDust(bucket),
        x: x + Math.sin(ph * 5 + i * 2.1) * 0.35 * sc,
        y: y + 0.35 + ph * 1.15 * sc,
        z: z - 0.55 - ph * 1.1,
        w, h: w * 0.56, soft: true, rot: ph * 0.5 - 0.25,
      });
    }
  };
  // Queue of hikers marching UP the slope switchbacks,
  // boards carried as orange jumpsuits + caps. Everyone
  // moves; the line wraps so it never empties.
  const queue = (n: number, speed = 0.05, yTop = 9.2) => {
    const folks = [GUIDE, ANAK, TEMAN, RIDER2, GUIDE, ANAK];
    for (let i = 0; i < n; i++) {
      const p = (u * speed * 6 + i / n) % 1;
      const y = 0.9 + p * (yTop - 0.9);
      const x = -4.6 + p * 6.4 + Math.sin(p * 10.5) * 0.9;
      const who = folks[i % folks.length];
      const sc = who === ANAK ? 0.72 : 0.96;
      out.places.push(person(cam, who, cx + x, y, slopeZ(x, y) + 0.22,
        { mode: "march", phase: tt * 1.5 + i * 0.37, expr: cyc(tt, who.i + i, ["grin", "neutral", "laugh"], 0.7), blink: lidAt(tt, who.i + i), look: dart(tt, who.i + i), headTilt: signTilt(tt, who.i + i) }, sc));
    }
  };

  if (id === 1) {
    // HOOK: rider already flying down the black slope
    // at frame 0, dust plume behind, second rider above,
    // hero reacting on the left ledge, teman cheering.
    birds(5, 0, 12.4, -12, 4.5);
    rider(RIDER, riderAt(1, u, 0), cyc(tt, 41, ["shock", "laugh"], 0.5), 1.12, true, 1.25);
    rider(RIDER2, riderAt(1, u, 1), cyc(tt, 42, ["grin", "laugh"], 0.55), 1.0, true, 1.0);
    bounceY(HERO, -3.2, 6.6, slopeZ(-3.2, 6.6) + 0.35, cyc(tt, 11, ["shock", "grin"], 0.45), 1, 3.6);
    bubbleY(-3.1, 6.6, slopeZ(-3.2, 6.6) + 0.35, "80 km/jam?!", 0.3, 0.8);
    bounceY(TEMAN, 4.1, 3.1, slopeZ(4.1, 3.1) + 0.35, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.4);
    motes(-3.5, 6.0, "cnmote1");
  }

  if (id === 2) {
    // CONTEXT tracking at the foot: hero + teman walk,
    // guide gestures at the cone, hiker queue climbs,
    // a rider slides far above, anak bounces.
    birds(3, 0, 12, -12, 4);
    queue(5, 0.045);
    rider(RIDER, riderAt(3, u, 0), cyc(tt, 41, ["grin", "laugh"], 0.6), 0.95, true, 0.9);
    walk(HERO, -3.2, -1.4, 2.4, -1.8, u, cyc(tt, 11, ["grin", "shock"], 0.55), "march");
    walk(TEMAN, -4.1, -2.3, 1.5, -2.6, u, cyc(tt, 16, ["grin", "laugh"], 0.55), "march");
    stand(GUIDE, 3.1, -2.2, cyc(tt, 88, ["grin", "laugh"], 0.6), 0.75, 1.0, 1.7);
    bubble(3.1, -2.2, "728 meter!", 0.4, 0.8);
    bounce(ANAK, -1.2, -0.6, cyc(tt, 71, ["grin", "laugh"], 0.5), 0.72);
  }

  if (id === 3) {
    // MOCKERY arc at the foot: TEMAN mocks with mouth
    // flap, GUIDE laughs and points up, HERO shrugs,
    // rider + queue keep moving behind them.
    const flap: Expr = u < 0.55 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(TEMAN, -1.5, -3.6, flap, 0.3, 0.75, 1.9);
    bubble(-0.6, -3.6, "Bukit pasir item?!", 0.1, 0.78, 1.9);
    stand(GUIDE, 1.6, -3.9, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 2.0);
    bubble(0.6, -3.9, "Meletus 23 kali!", 0.55, 0.72, 1.6);
    stand(HERO, 0.1, -2.9, cyc(tt, 11, ["nervous", "grin", "shock"], 0.5), 0.3, 0.55, 1.6);
    rider(RIDER, riderAt(3, u, 0), cyc(tt, 41, ["grin", "laugh"], 0.55), 0.95, true, 1.0);
    queue(3, 0.04, 8.6);
    bounce(ANAK, 2.9, -2.4, cyc(tt, 71, ["laugh", "grin"], 0.5), 0.72);
    birds(2, 0, 12.2, -12, 3.5);
  }

  if (id === 4) {
    // ESCALATION crane to the crater rim (set B): queue
    // climbs, hero + guide at the rim, rider launches.
    birds(6, 0, 13.4, -13, 5, 1.2);
    queue(6, 0.055, 9.6);
    rider(RIDER, riderAt(5, u, 0), cyc(tt, 41, ["shock", "laugh"], 0.5), 1.0, true, 1.1);
    bounceY(HERO, -2.7, 9.15, slopeZ(-2.7, 9.15) + 0.3, cyc(tt, 11, ["shock", "grin"], 0.5), 1, 3.2);
    bubbleY(-2.7, 9.15, slopeZ(-2.7, 9.15) + 0.3, "Masih aktif?!", 0.35, 0.8);
    standY(GUIDE, -3.8, 8.3, slopeZ(-3.8, 8.3) + 0.3, cyc(tt, 88, ["grin", "neutral"], 0.6), 0.7, 1.0, 1.6);
    bounceY(TEMAN, 3.6, 6.4, slopeZ(3.6, 6.4) + 0.3, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.4);
  }

  if (id === 5) {
    // WAIT whip: puzzled hero near the summit, guide
    // grinning beside him, then the rider launches off
    // the crater rim and the camera chases.
    const p = clamp01((u - 0.22) / 0.78);
    standY(HERO, -2.3, 9.55, slopeZ(-2.3, 9.55) + 0.25, cyc(tt, 11, ["shock", "nervous", "dazed"], 0.42), 0.3, 0.7, 1.7);
    bubbleY(-2.2, 9.55, slopeZ(-2.3, 9.55) + 0.25, "Naik buat turun?!", 0.3, 0.72, 1.8);
    standY(GUIDE, -3.6, 8.75, slopeZ(-3.6, 8.75) + 0.3, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 1.9);
    rider(RIDER, riderAt(5, p, 0), cyc(tt, 41, ["shock", "laugh"], 0.45), 1.08, true, 1.2);
    rider(RIDER2, riderAt(5, p, 1), cyc(tt, 42, ["grin", "shock"], 0.5), 0.98, true, 1.0);
    birds(3, 0, 13, -13, 3.5);
  }

  if (id === 6) {
    // TWIST extreme close-up: board + heel brake +
    // gravel spray fill the frame; hero on the second
    // board upper-left, teman cheering from the side.
    const r6 = riderAt(6, u, 0);
    rider(RIDER, r6, cyc(tt, 41, ["shock", "laugh", "pained"], 0.45), 1.18, true, 1.5);
    const hx = r6.x - 2.5, hy = r6.y + 1.25;
    rider(HERO_RIDE, { x: hx, y: hy, z: slopeZ(hx, hy) }, cyc(tt, 11, ["shock", "nervous", "laugh"], 0.45), 1.05, true, 1.2);
    bubbleY(r6.x, r6.y + 0.4, r6.z + 0.3, "Rem tumit!", 0.45, 0.7);
    bounceY(TEMAN, 3.9, 4.6, slopeZ(3.9, 4.6) + 0.35, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.6);
  }

  if (id === 7) {
    // EXPLANATION orbit: hero + rider slow side by side,
    // orange jumpsuits, goggles, wooden boards, heel
    // dust; guide explains from the slope edge.
    rider(HERO_RIDE, riderAt(7, u, 0), cyc(tt, 11, ["grin", "shock", "laugh"], 0.5), 1.1, true, 0.85);
    rider(RIDER, riderAt(7, u, 1), cyc(tt, 41, ["laugh", "grin"], 0.55), 1.05, true, 0.85);
    standY(GUIDE, -3.4, 4.5, slopeZ(-3.4, 4.5) + 0.35, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.8);
    bubbleY(-3.2, 4.5, slopeZ(-3.4, 4.5) + 0.35, "Jumpsuit oranye!", 0.3, 0.75, 1.9);
    bounce(ANAK, 3.4, -1.2, cyc(tt, 71, ["grin", "laugh"], 0.5), 0.72);
    birds(3, 0, 12.4, -12, 4);
  }

  if (id === 8) {
    // ORIGIN gag (set C): fridge door vs picnic table
    // sliding side by side, hero laughing in front,
    // guide + anak reacting at the foot.
    rider(DARRYN, gagAt(u, 0), cyc(tt, 51, ["shock", "laugh"], 0.45), 1.05, false, 1.2);
    rider(TEMAN, gagAt(u, 1), cyc(tt, 16, ["laugh", "shock"], 0.45), 1.05, false, 1.2);
    walk(HERO, -2.9, -0.7, 1.9, -1.1, u, cyc(tt, 11, ["laugh", "shock"], 0.5), "march");
    bubble(1.1, -0.9, "Pintu kulkas?!", 0.35, 0.72);
    stand(GUIDE, 3.3, -1.9, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 2.0);
    bounce(ANAK, -3.6, -1.6, cyc(tt, 71, ["laugh", "grin"], 0.45), 0.72);
    birds(2, 0, 12, -12, 3.5);
  }

  if (id === 9) {
    // RE-HOOK race: hero + rider fast, teman tumbles
    // into a gravel meatball, speed lines streaking.
    const r9 = riderAt(9, u, 0);
    rider(HERO_RIDE, r9, cyc(tt, 11, ["shock", "laugh"], 0.42), 1.12, true, 1.45);
    rider(RIDER, riderAt(9, u, 1), cyc(tt, 41, ["laugh", "shock"], 0.45), 1.05, true, 1.3);
    const tx = r9.x + 2.7, ty = Math.max(1.1, r9.y + 0.5 - u * 1.2);
    const tz = slopeZ(tx, ty) + 0.35;
    out.places.push(person(cam, TEMAN_RIDE, cx + tx, ty + Math.abs(Math.sin(u * 9)) * 0.5, tz,
      { mode: "fall", expr: cyc(tt, 16, ["dazed", "shock", "pained"], 0.4), blink: lidAt(tt, 16), look: dart(tt, 16), headTilt: signTilt(tt, 16) }, 1.02, 0, u * Math.PI * 3));
    for (let i = 0; i < 3; i++) {
      const ph = (tt * 2.2 + i / 3) % 1;
      const bucket = Math.min(3, Math.floor(ph * 4));
      const w = 1.3 + ph * 2.0;
      out.fx.push({
        key: `dust${bucket}`, cw: 512, ch: 288, draw: drawDust(bucket),
        x: cx + tx + Math.sin(ph * 6 + i) * 0.4, y: ty + 0.4 + ph * 1.0, z: tz - 0.4,
        w, h: w * 0.56, soft: true, rot: ph - 0.5,
      });
    }
    bubbleY(tx - 1.4, ty + 0.6, tz, "Bakso kerikil!", 0.5, 0.7);
    for (const [ox, oy, sc] of [[-2.6, 1.6, 3.4], [2.9, 2.4, 2.8]] as [number, number, number][]) {
      out.fx.push({
        key: "speed", cw: 512, ch: 256, draw: drawSpeed,
        x: cx + r9.x + ox, y: r9.y + oy, z: r9.z + 0.8, w: sc, h: sc * 0.5, soft: true,
        rot: 0.04 * Math.sin(tt * 9 + ox),
      });
    }
    birds(4, 0, 12.6, -12, 4.5, 1.3);
  }

  if (id === 10) {
    // CALLBACK crane down: hero + rider slide to the
    // foot, crowd cheering, queue still climbing,
    // crater smoking behind them.
    birds(7, 0, 13, -13, 5, 1.1);
    queue(4, 0.04, 9.0);
    rider(HERO_RIDE, riderAt(10, u, 0), cyc(tt, 11, ["laugh", "grin"], 0.5), 1.1, true, 1.15);
    rider(RIDER, riderAt(10, u, 1), cyc(tt, 41, ["laugh", "grin"], 0.55), 1.05, true, 1.05);
    const h10 = riderAt(10, u, 0);
    bubbleY(h10.x, h10.y + 0.3, h10.z + 0.3, "Papan kayu doang!", 0.4, 0.82, 2.1);
    bounce(TEMAN, -3.3, -1.5, cyc(tt, 16, ["laugh", "grin"], 0.5), 1, 3.4);
    bounce(ANAK, 3.5, -1.1, cyc(tt, 71, ["laugh", "grin"], 0.45), 0.72, 3.6);
    stand(GUIDE, 4.4, -2.4, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.9);
    motes(-3.5, 6.5, "cnmote10");
  }

  return out;
};
