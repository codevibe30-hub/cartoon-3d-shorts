// Cast PENJARA SAN PEDRO sebagai sprite datar
// berarsir di dunia 3D — gaya SAMPLE: HERO, TEMAN,
// GUIDE agen properti sel, NARAPIDANA, ISTRI, ANAK,
// PEDAGANG pasar, TURIS. Swift terbang sine. SEMUA
// bergerak tiap shot, ekspresi berganti per beat,
// wajah terang. Bubble hanya DIALOG, bukan kartu
// klaim. Mesin pool sama scaffold.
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
const HERO: Who = { i: 11, o: { jacket: "#24365e", pants: "#1f2733", boots: "#241a12", hat: "hair", hair: "#17130f", skin: "#ffe2c2" }, okey: "pandanHero" };
const TEMAN: Who = { i: 16, o: { jacket: "#d99a26", pants: "#2e3440", boots: "#241a12", hat: "hair", hair: "#2a1c12", skin: "#f5c9a0" }, okey: "pandanTeman" };
const GUIDE: Who = { i: 88, o: { jacket: "#0f766e", pants: "#24313d", boots: "#1c1c20", hat: "hair", hair: "#17130f", skin: "#ffe2c2" }, okey: "pandanAgen" };
const WARGA: Who = { i: 41, o: { jacket: "#c65a1e", pants: "#2e3440", boots: "#241a12", hat: "hair", hair: "#241a12", skin: "#f5c9a0" }, okey: "pandanNapi" };
const WARGA2: Who = { i: 42, o: { jacket: "#3b5b9a", pants: "#24313d", boots: "#241a12", hat: "hair", hair: "#17130f", skin: "#ffe2c2" }, okey: "pandanNapi2" };
const IBU: Who = { i: 51, o: { jacket: "#b03a6e", pants: "#5b2a4a", boots: "#241a12", hat: "hair", hair: "#17130f", skin: "#ffe2c2" }, okey: "pandanIstri" };
const PENENUN: Who = { i: 56, o: { jacket: "#2a7a4a", pants: "#2e3440", boots: "#241a12", hat: "cap", cap: "#e8a33c", skin: "#f5c9a0" }, okey: "pandanPedagang" };
const ANAK: Who = { i: 71, o: { jacket: "#2a9a4a", pants: "#3b5b9a", boots: "#3a2c20", hat: "cap", cap: "#e2453c", skin: "#f5c9a0", build: "kid" }, okey: "pandanAnak" };
const TURIS: Who = { i: 77, o: { jacket: "#7a4a9a", pants: "#24313d", boots: "#241a12", hat: "cap", cap: "#ffd23e", skin: "#ffe2c2" }, okey: "pandanTuris" };
const NAPI3: Who = { i: 63, o: { jacket: "#6a7a2a", pants: "#2e3440", boots: "#241a12", hat: "hair", hair: "#2a1c12", skin: "#f5c9a0" }, okey: "pandanNapi3" };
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


// IKAT PANDAN BERDURI: daun hijau runcing menyebar
// dari ikatan rotan, duri kecil di tepi daun.
const drawPandan = (p: Pen) => {
  const g = p.g;
  g.lineJoin = "round";
  for (let i = 0; i < 11; i++) {
    const a = -1.15 + (i / 10) * 2.3;
    const tx = 256 + Math.sin(a) * 215, ty = 300 - Math.cos(a) * 265;
    g.beginPath();
    g.moveTo(226, 420);
    g.quadraticCurveTo(256 + Math.sin(a) * 130, 300 - Math.cos(a) * 150, tx, ty);
    g.quadraticCurveTo(256 + Math.sin(a + 0.16) * 130, 310 - Math.cos(a + 0.16) * 145, 286, 420);
    g.closePath();
    g.fillStyle = i % 2 ? "#2e7d46" : "#43a35c"; g.fill();
    g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.fillStyle = "#d9f2c0";
    for (let d = 1; d <= 4; d++) {
      const u = d / 5;
      g.beginPath();
      g.ellipse(256 + Math.sin(a) * 215 * u, 420 - (420 - ty) * u, 5, 9, a, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = "#a87a48"; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.rect(214, 402, 84, 66); g.fill(); g.stroke();
  g.strokeStyle = "#7a5a38"; g.lineWidth = 6;
  for (const yy of [420, 438, 456]) { g.beginPath(); g.moveTo(214, yy); g.lineTo(298, yy); g.stroke(); }
};
// TAMENG ROTAN: lingkaran anyaman cokelat berbingkai.
const drawShield = (p: Pen) => {
  const g = p.g;
  g.beginPath(); g.ellipse(256, 256, 205, 225, 0, 0, Math.PI * 2);
  g.fillStyle = "#c9a35f"; g.fill();
  g.lineWidth = 16; g.strokeStyle = "#8a5f36"; g.stroke();
  g.lineWidth = 7; g.strokeStyle = "rgba(122,90,56,0.75)";
  for (let i = -4; i <= 4; i++) {
    g.beginPath(); g.moveTo(256 + i * 46, 48); g.lineTo(256 + i * 46, 464); g.stroke();
    g.beginPath(); g.moveTo(64, 256 + i * 46); g.lineTo(448, 256 + i * 46); g.stroke();
  }
  g.beginPath(); g.ellipse(256, 256, 205, 225, 0, 0, Math.PI * 2);
  g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(190, 160, 62, 34, -0.6, 0, Math.PI * 2);
  g.fillStyle = "rgba(255,244,200,0.5)"; g.fill();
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
  // PEDAGANG menata lapak pasar: badan
  // membungkuk ritmis maju-mundur, tidak pernah diam.
  const mop = (ox: number, oy: number, oz: number, sc = 1) => {
    const x = cx + ox + 0.35 * Math.sin(tt * 1.9);
    const pitch = 0.34 + 0.13 * Math.sin(tt * 1.9 + 0.5);
    out.places.push(person(cam, PENENUN, x, oy, oz,
      { mode: "stand", expr: cyc(tt, 56, ["grin", "laugh", "neutral"], 0.6), blink: lidAt(tt, 56), look: dart(tt, 56), wave: signWave(tt, 56, 2.6, 0.55, 1.0), headTilt: signTilt(tt, 56) }, sc, pitch));
    blob(out, x, oy, oz, sc);
  };
  // Narapidana + keluarga berjalan menyusuri halaman.
  const laneFolks = (n: number, speed = 0.14) => {
    const folks = [WARGA, WARGA2, NAPI3, ANAK, WARGA2, WARGA];
    for (let i = 0; i < n; i++) {
      const p = (u * speed * 4 + i / n) % 1;
      const who = folks[i % folks.length];
      const sc = who === ANAK ? 0.72 : 0.96;
      const ox = lerp(i % 2 ? 3.2 : -3.2, i % 2 ? -2.6 : 2.8, p);
      const oz = -0.6 - (i % 3) * 0.9;
      walk(who, ox, oz, ox, oz, 1, cyc(tt, who.i + i, ["grin", "laugh", "shock"], 0.55), "stroll", sc);
    }
  };


  // DUEL MEKARE-KARE di atas arena: dua pemuda
  // memantul saling hadap, pandan berduri terayun
  // di tangan kanan, tameng rotan di kiri.
  const duel = (sc = 1) => {
    const sway = Math.sin(tt * 2.6) * 0.32;
    bounceY(WARGA, -0.78 + sway * 0.4, 0.65, -3.5, cyc(tt, 41, ["grin", "pained", "laugh"], 0.45), sc, 3.6);
    bounceY(WARGA2, 0.78 - sway * 0.4, 0.65, -3.5, cyc(tt, 42, ["laugh", "grin", "pained"], 0.45), sc, 3.9);
    const jy = 0.22 * Math.abs(Math.sin(tt * 3.6 + 41));
    out.fx.push({ key: "pandanBundle", cw: 512, ch: 512, draw: drawPandan,
      x: cx - 0.05 + sway * 0.4, y: 2.35 + jy, z: -3.35, w: 1.5 * sc, h: 1.5 * sc, rot: 0.55 + Math.sin(tt * 5.2) * 0.5 });
    out.fx.push({ key: "pandanBundle", cw: 512, ch: 512, draw: drawPandan,
      x: cx + 0.05 - sway * 0.4, y: 2.35 + jy, z: -3.35, w: 1.5 * sc, h: 1.5 * sc, rot: -0.55 - Math.sin(tt * 5.2 + 1.4) * 0.5 });
    out.fx.push({ key: "rattanShield", cw: 512, ch: 512, draw: drawShield,
      x: cx - 1.55 + sway * 0.4, y: 1.75 + jy, z: -3.3, w: 1.05 * sc, h: 1.15 * sc, rot: Math.sin(tt * 3.6) * 0.14 });
    out.fx.push({ key: "rattanShield", cw: 512, ch: 512, draw: drawShield,
      x: cx + 1.55 - sway * 0.4, y: 1.75 + jy, z: -3.3, w: 1.05 * sc, h: 1.15 * sc, rot: -Math.sin(tt * 3.9) * 0.14 });
  };

  if (id === 1) {
    duel(1.05);
    // HOOK: gerbang terbuka + pasar ramai + keluarga
    // jalan di dalam penjara frame 0, hero kaget.
    birds(5, 0, 12.4, -12, 4.5);
    mop(MOP_SPOT.x, 0, MOP_SPOT.z, 1.05);
    bounce(HERO, -2.8, -0.2, cyc(tt, 11, ["shock", "pained", "grin"], 0.45), 1.08, 3.8);
    bounce(TEMAN, 2.7, 0.4, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.4);
    walk(IBU, 1.0, -4.6, -1.4, 0.6, u, cyc(tt, 51, ["grin", "laugh"], 0.55), "stroll");
    walk(ANAK, 1.9, -4.9, -0.5, 0.2, u, cyc(tt, 71, ["grin", "laugh"], 0.5), "march", 0.72);
    stand(GUIDE, 3.5, -2.8, cyc(tt, 88, ["grin", "laugh"], 0.6), 0.75, 1.0, 1.8);
    laneFolks(3, 0.12);
    motes(-2.5, 6.5, "pandanmote1");
  }

  if (id === 2) {
    // KONTEKS tracking halaman penuh: hero + teman
    // jalan, agen menunjuk blok sel balkon.
    birds(3, 0, 12, -12, 4);
    mop(MOP_SPOT.x, 0, MOP_SPOT.z, 0.98);
    walk(HERO, -3.2, -0.6, 2.4, -1.0, u, cyc(tt, 11, ["grin", "shock"], 0.55), "march");
    walk(TEMAN, -4.1, -1.6, 1.5, -1.9, u, cyc(tt, 16, ["grin", "laugh"], 0.55), "march");
    stand(GUIDE, 3.2, -2.2, cyc(tt, 88, ["grin", "laugh"], 0.6), 0.75, 1.0, 1.7);
    bubble(0.85, -2.2, "Tenganan, Bali!", 0.35, 0.85, 2.2);
    walk(IBU, 3.4, -4.4, -2.8, -3.8, u, cyc(tt, 51, ["grin", "neutral"], 0.6), "stroll", 0.95);
    bounce(ANAK, -1.4, 0.4, cyc(tt, 71, ["grin", "laugh"], 0.5), 0.72);
    laneFolks(4, 0.13);
  }

  if (id === 3) {
    // MOCKERY arc depan lapak pasar: TEMAN ngeledek
    // mouth flap, agen tertawa menunjuk pasar.
    const flap: Expr = u < 0.55 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(TEMAN, -1.6, -0.9, flap, 0.3, 0.75, 1.9);
    bubble(0.15, -0.9, "Perang pakai daun?!", 0.1, 0.8, 2.1);
    stand(GUIDE, 1.7, -1.2, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 2.0);
    bubble(0.15, -1.2, "Durinya tajam beneran!", 0.55, 0.75, 2.1);
    stand(HERO, 0.1, -0.2, cyc(tt, 11, ["nervous", "grin", "shock"], 0.5), 0.3, 0.55, 1.6);
    mop(MOP_SPOT.x + 0.8, 0, MOP_SPOT.z - 0.4, 0.95);
    bounce(ANAK, 3.0, -0.2, cyc(tt, 71, ["laugh", "grin"], 0.5), 0.72);
    walk(IBU, -3.6, -3.6, 3.4, -4.0, u, cyc(tt, 51, ["grin", "laugh"], 0.6), "stroll", 0.92);
    birds(2, 0, 12.2, -12, 3.5);
  }

  if (id === 4) {
    duel(1.0);
    // ESKALASI agen properti menunjuk papan iklan
    // sel kecil, hero kaget harga, warga lalu-lalang.
    birds(4, 0, 13, -13, 5, 1.1);
    stand(GUIDE, 1.9, -2.4, cyc(tt, 88, ["grin", "laugh"], 0.5), 0.8, 1.0, 2.0, 1.05);
    bubble(0.7, -2.4, "Dada telanjang!", 0.3, 0.8, 2.0);
    bounce(HERO, -2.2, -0.8, cyc(tt, 11, ["shock", "grin"], 0.5), 1.05, 3.4);
    bounce(TEMAN, -0.6, -1.8, cyc(tt, 16, ["shock", "laugh"], 0.5), 1, 3.2);
    mop(MOP_SPOT.x, 0, MOP_SPOT.z, 0.95);
    laneFolks(4, 0.13);
    walk(ANAK, 3.6, -4.2, -3.0, -3.6, u, cyc(tt, 71, ["grin", "laugh"], 0.5), "march", 0.72);
  }

  if (id === 5) {
    duel(1.0);
    // WAIT close-up: hero bingung besar, agen ngakak
    // di samping papan iklan sel.
    stand(HERO, -1.25, -2.7, cyc(tt, 11, ["shock", "nervous", "dazed"], 0.42), 0.3, 0.7, 1.7, 1.12);
    bubble(0.1, -2.9, "Perang kok peluk?!", 0.3, 0.8, 1.9);
    stand(GUIDE, 1.35, -3.1, cyc(tt, 88, ["laugh", "grin"], 0.5), 0.8, 1.0, 1.9, 1.05);
    bounce(TEMAN, 2.8, -3.9, cyc(tt, 16, ["laugh", "grin"], 0.5), 1, 3.0);
    bounce(ANAK, -2.9, -3.7, cyc(tt, 71, ["grin", "laugh"], 0.45), 0.72, 3.6);
    mop(MOP_SPOT.x + 1.2, 0, MOP_SPOT.z - 0.8, 0.9);
    motes(-2.8, 5.5, "pandanmote5");
  }

  if (id === 6) {
    // KONTRAS interior: kiri sel mewah + bak air
    // panas, kanan lima orang berdesakan ranjang susun.
    stand(GUIDE, -3.3, -3.5, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.9);
    bubble(-0.7, -3.5, "Buat Dewa Indra!", 0.25, 0.75, 1.9);
    bounce(TEMAN, -1.9, -4.7, cyc(tt, 16, ["laugh", "shock"], 0.5), 1, 3.2);
    bounce(HERO, -0.5, -2.3, cyc(tt, 11, ["shock", "grin", "laugh"], 0.45), 1.08, 3.5);
    bounce(WARGA, 1.7, -4.3, cyc(tt, 41, ["nervous", "grin"], 0.5), 0.95, 3.0);
    bounce(WARGA2, 2.5, -4.8, cyc(tt, 42, ["grin", "nervous"], 0.55), 0.95, 3.3);
    bounce(NAPI3, 3.3, -4.3, cyc(tt, 63, ["shock", "grin"], 0.5), 0.95, 3.1);
    bounce(IBU, 2.1, -3.5, cyc(tt, 51, ["grin", "neutral"], 0.6), 0.92, 2.9);
    bounce(ANAK, 3.0, -3.4, cyc(tt, 71, ["grin", "laugh"], 0.45), 0.72, 3.7);
    motes(-3.6, 6.0, "pandanmote6");
  }

  if (id === 7) {
    duel(1.0);
    // KAMPUNG BLOK orbit halaman: toko, restoran,
    // hotel, RS, gereja; semua bergerak.
    birds(5, 0, 12.6, -12, 4.6, 1.1);
    walk(HERO, -3.0, -1.4, 2.5, -1.8, u, cyc(tt, 11, ["grin", "laugh", "shock"], 0.5), "march", 1.05);
    walk(TEMAN, -3.9, -2.5, 1.6, -2.9, u, cyc(tt, 16, ["grin", "laugh"], 0.55), "march");
    stand(GUIDE, 3.3, -2.6, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.8);
    bubble(0.75, -2.6, "Wajib semua cowok!", 0.35, 0.78, 2.1);
    mop(MOP_SPOT.x, 0, MOP_SPOT.z, 0.98);
    walk(IBU, 3.6, -4.6, -3.2, -4.0, u, cyc(tt, 51, ["grin", "laugh"], 0.6), "stroll", 0.95);
    bounce(ANAK, -2.7, -0.2, cyc(tt, 71, ["laugh", "grin"], 0.45), 0.72, 3.6);
    laneFolks(4, 0.12);
  }

  if (id === 8) {
    // KELUARGA tracking: istri + anak berangkat pagi
    // keluar gerbang, hero + teman bereaksi.
    walk(IBU, -3.3, -2.2, 2.9, 0.4, u, cyc(tt, 51, ["grin", "laugh"], 0.55), "march", 1.02);
    walk(ANAK, -2.5, -2.9, 3.6, -0.2, u, cyc(tt, 71, ["grin", "laugh"], 0.45), "march", 0.74);
    bubble(0.4, -1.6, "Obatnya kunyit!", 0.35, 0.78, 2.2);
    bounce(HERO, -2.7, -0.4, cyc(tt, 11, ["shock", "grin"], 0.5), 1.05, 3.4);
    bounce(TEMAN, 2.9, -3.4, cyc(tt, 16, ["laugh", "shock"], 0.5), 1, 3.2);
    stand(GUIDE, -3.6, -3.8, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.75, 1.0, 1.8);
    mop(MOP_SPOT.x + 0.6, 0, MOP_SPOT.z - 0.6, 0.92);
    birds(3, 0, 12.2, -12, 4);
    motes(-2.8, 6.0, "pandanmote8");
  }

  if (id === 9) {
    // TUR push-in: narapidana memandu turis keliling
    // halaman, lalu kabar tur resmi dilarang.
    walk(WARGA, -3.1, -2.7, 2.7, -3.1, u, cyc(tt, 41, ["grin", "laugh"], 0.5), "march", 1.02);
    walk(TURIS, -4.0, -3.6, 1.8, -4.0, u, cyc(tt, 77, ["shock", "grin"], 0.5), "stroll");
    walk(TEMAN, -2.2, -4.3, 3.5, -4.5, u, cyc(tt, 16, ["laugh", "grin"], 0.55), "stroll", 0.95);
    bubble(0.55, -3.2, "Dendam dilarang pulang!", 0.12, 0.78, 2.1);
    bubble(0.9, -3.4, "Pelukan dulu!", 0.62, 0.78, 2.1);
    bounce(HERO, -2.8, -0.6, cyc(tt, 11, ["shock", "laugh", "grin"], 0.45), 1.08, 3.6);
    bounce(ANAK, 3.2, -1.2, cyc(tt, 71, ["laugh", "grin"], 0.45), 0.72, 3.8);
    mop(MOP_SPOT.x, 0, MOP_SPOT.z, 0.95);
    birds(4, 0, 11.8, -12, 4.5, 1.2);
    motes(-3.0, 6.5, "pandanmote9");
  }

  if (id === 10) {
    duel(1.0);
    // CALLBACK crane down + pull-back: hero jalan
    // keluar gerbang pegang kunci sel, keluarga ikut.
    birds(7, 0, 13, -13, 5, 1.1);
    laneFolks(3, 0.11);
    walk(HERO, 0, -2.0, 0.5, 1.7, u, cyc(tt, 11, ["laugh", "grin", "shock"], 0.5), "march", 1.1);
    bubble(0.2, 0.2, "Senjatanya daun!", 0.4, 0.8, 2.0);
    walk(IBU, -1.8, -3.8, -1.2, 0.9, u, cyc(tt, 51, ["grin", "laugh"], 0.55), "stroll");
    walk(ANAK, 1.9, -4.0, 1.7, 0.6, u, cyc(tt, 71, ["laugh", "grin"], 0.45), "march", 0.72);
    mop(MOP_SPOT.x + 0.8, 0, MOP_SPOT.z, 0.95);
    bounce(TEMAN, -3.2, -0.6, cyc(tt, 16, ["laugh", "grin"], 0.5), 1, 3.4);
    stand(GUIDE, 3.7, -2.2, cyc(tt, 88, ["grin", "laugh"], 0.55), 0.8, 1.0, 1.9);
    motes(-2.5, 7.0, "pandanmote10");
  }

  return out;
};
