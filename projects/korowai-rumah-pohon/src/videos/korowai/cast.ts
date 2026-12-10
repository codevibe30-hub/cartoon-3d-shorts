// The cast of the KOROWAI RUMAH POHON frame as lit flat
// sprites in the 3D world — the SAMPLE style: 2D bean-head
// characters drawn with toon.ts (bodyFront), acting for
// real inside the 3D jungle: the HERO (red jacket +
// yellow cap) who cannot believe people live 30 m up a
// tree; the TEMAN (orange jacket) mocking "gubuk di
// dahan?"; the ELDER (grey hair) and LOKAL locals who
// live in the tree house and wave from the platform;
// the ANAK (kid). PLUS parrots flying on sine paths,
// wings flapping via width pulsing, alive from frame 0.
// EVERYONE moves in every shot. NO claim boards: facts
// ride on VO + subtitles + action; bubbles are DIALOGUE.
// Pool machinery as the house style: one canvas per
// distinct drawing, yaw-only billboards shaded by
// cardShade(), soft contact blobs. Place.scale is
// carried on the MESH by world.ts update().
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, clamp01, easeOut, SET_CXS, GROUND_Y, ROW_Z, PLAT_A, PLAT_B_FAM, PLAT_B_TALL, PLAT_E } from "./story";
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
const HERO: Who = { i: 11, o: { jacket: "#c0392b", pants: "#2e3440", boots: "#3a2c20", hat: "cap", cap: "#ffd23e", skin: "#d9a06a" }, okey: "kwHero" };
const TEMAN: Who = { i: 16, o: { jacket: "#d06a1e", pants: "#3b5b9a", boots: "#3a2c20", hat: "cap", cap: "#2a5a8a", skin: "#d9a06a" }, okey: "kwTeman" };
const ELDER: Who = { i: 88, o: { jacket: "#7a5a30", pants: "#3b3f52", boots: "#3a2c20", hat: "hair", hair: "#e8e8e8", skin: "#8a5a34", moustache: "#e8e8e8" }, okey: "kwElder" };
const LOKAL: Who = { i: 91, o: { jacket: "#2a6a4a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#8a5a34" }, okey: "kwLokal1" };
const LOKAL2: Who = { i: 92, o: { jacket: "#b5502a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#6a4526" }, okey: "kwLokal2" };
const ANAK: Who = { i: 71, o: { jacket: "#c25a2a", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#e2453c", skin: "#a06a42", build: "kid" }, okey: "kwAnak" };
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
// THE PARROT: green body, red head patch, long tail,
// drawn on a 512x256 canvas — wings flap in stage()
// via width pulsing, sine flight paths, alive frame 0.
const drawBird = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#2a9a4a";
  g.strokeStyle = "#1a6a32";
  g.lineWidth = 6;
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(256, 130);
  g.quadraticCurveTo(200, 66, 126, 82);
  g.quadraticCurveTo(158, 120, 124, 142);
  g.quadraticCurveTo(168, 160, 210, 150);
  g.quadraticCurveTo(236, 156, 256, 148);
  g.closePath(); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(256, 130);
  g.quadraticCurveTo(312, 66, 386, 82);
  g.quadraticCurveTo(354, 120, 388, 142);
  g.quadraticCurveTo(344, 160, 302, 150);
  g.quadraticCurveTo(276, 156, 256, 148);
  g.closePath(); g.fill(); g.stroke();
  // long tail
  g.fillStyle = "#2a6a8a";
  g.beginPath();
  g.moveTo(244, 158); g.lineTo(256, 238); g.lineTo(268, 158);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#35b558";
  g.beginPath(); g.ellipse(256, 138, 28, 34, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e0483e";
  g.beginPath(); g.ellipse(256, 100, 20, 18, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#f2e8d8";
  g.beginPath(); g.moveTo(272, 94); g.lineTo(292, 102); g.lineTo(272, 110); g.closePath(); g.fill();
  g.fillStyle = "#20242c";
  g.beginPath(); g.ellipse(262, 96, 4, 5, 0, 0, Math.PI * 2); g.fill();
};
// MOSQUITO CLUSTER: a few dark dots with wing smears
// on a small canvas; stage() jitters several around
// the hero in shot 6 (the swamp dangers are props).
const drawMozzie = (p: Pen) => {
  const g = p.g;
  for (let i = 0; i < 7; i++) {
    const x = 30 + hh(i, 61) * 196, y = 30 + hh(i, 62) * 196;
    g.fillStyle = "rgba(32,36,44,0.9)";
    g.beginPath(); g.ellipse(x, y, 7, 5, 0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.beginPath(); g.ellipse(x - 9, y - 8, 11, 4, -0.6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x + 9, y - 8, 11, 4, 0.6, 0, Math.PI * 2); g.fill();
  }
};
// GOLDEN SPARKLES: tileable falling glints (sunlight
// through the canopy), scrolled in stage().
const drawSunMotes = (p: Pen) => {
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
        key: "bird", cw: 512, ch: 256, draw: drawBird,
        x: px, y: py, z: pz, w: 0.85 * flap, h: 0.42,
      });
    }
  };
  const motes = (z: number, wdt: number, keyP: string) => {
    const DUST_H = 3.4;
    const off = ((tt * 0.45) % 1) * DUST_H;
    for (const k of [0, 1]) {
      out.fx.push({
        key: `${keyP}${k}`, cw: 512, ch: 512, draw: drawSunMotes,
        x: cx, y: 1.7 + k * DUST_H - off, z, w: wdt, h: DUST_H, soft: true,
      });
    }
  };

  if (id === 1) {
    // HOOK: giant banyan + house BIG from frame 0,
    // hero small below-left pointing up (arm raised),
    // teman right, locals waving from the platform,
    // parrots circling the crown, canopy sparkles.
    birds(7, 0, 11.5, -8, 4.5);
    stand(HERO, -2.6, -3.0, cyc(tt, 11, ["shock", "grin"]), 0.7, 1.0, 1.1);
    bubble(-2.4, -3.0, "30 meter?!", 0.4, 0.85);
    stand(TEMAN, 2.4, -3.4, cyc(tt, 16, ["shock", "laugh"]), 0.6, 0.99, 1.7);
    standY(LOKAL, -1.8, PLAT_A, -7.0, cyc(tt, 91, ["grin", "laugh"]), 0.7, 1.0, 1.8);
    standY(LOKAL2, 1.9, PLAT_A, -7.0, cyc(tt, 92, ["laugh", "grin"]), 0.7, 1.0, 1.6);
    bounce(ANAK, 3.6, -1.6, cyc(tt, 71, ["grin", "laugh"]), 0.7);
    motes(ROW_Z + 3.4, 5.2, "kwmoteF");
  }

  if (id === 2) {
    // CONTEXT tracking: hero + teman walk the jungle
    // path, elder gestures at the ladder foot, anak
    // runs behind, local waves from platform.
    birds(3, 0, 10, -8, 4);
    walk(HERO, -2.6, -4.2, 1.9, -4.6, u, cyc(tt, 11, ["grin", "neutral"]), "march");
    walk(TEMAN, -3.6, -5.2, 0.9, -5.4, u, cyc(tt, 16, ["grin", "laugh"]), "march");
    stand(ELDER, 2.6, -4.6, cyc(tt, 88, ["grin", "neutral"]), 0.6, 0.95, 1.4);
    bubble(2.6, -4.6, "Rumah kami!", 0.45, 0.8);
    walk(ANAK, -4.6, -3.2, -2.2, -3.8, u, cyc(tt, 71, ["grin", "neutral"]), "march", 0.7);
    standY(LOKAL, -1.6, PLAT_A, -7.0, cyc(tt, 91, ["grin", "laugh"]), 0.7, 1.0, 1.7);
  }

  if (id === 3) {
    // MOCKERY arc at the ladder foot: TEMAN mocks
    // "Gubuk di dahan?!", ELDER laughs + points up
    // the ladder, HERO shrugs between them.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(TEMAN, -1.4, -4.2, flap, 0.35, 0.8, 1.8);
    bubble(-1.4, -4.2, "Gubuk di dahan?!", 0.12, 0.75, 1.9);
    stand(ELDER, 1.6, -4.4, cyc(tt, 88, ["laugh", "grin"]), 0.8, 1.0, 2.0);
    bubble(1.6, -4.4, "Naik dulu!", 0.5, 0.75, 1.4);
    stand(HERO, 0.1, -3.4, cyc(tt, 11, ["nervous", "grin"]), 0.3, 0.5, 1.5);
    walk(LOKAL2, -3.2, -6.2, 3.2, -6.2, u, "grin", "stroll");
    birds(2, 0, 10.5, -8, 3.5);
  }

  if (id === 4) {
    // ESCALATION crane up over the village: locals
    // carry sago through the garden, family on the
    // near platform, hero staring up amazed.
    birds(5, 0, 9, -9, 5, 1.2);
    walk(LOKAL, -5.0, -3.6, 3.4, -3.6, u, cyc(tt, 91, ["grin", "laugh"]), "march");
    walk(LOKAL2, -5.0, -2.6, 3.4, -2.6, u, cyc(tt, 92, ["grin", "laugh"]), "march", 0.97);
    stand(HERO, 1.0, -4.4, cyc(tt, 11, ["shock", "grin"]), 0.8, 1.0, 1.3);
    bubble(1.0, -4.4, "Baru 1970-an?!", 0.2, 0.8);
    standY(ELDER, -4.0, PLAT_B_FAM, -7.9, cyc(tt, 88, ["grin", "laugh"]), 0.7, 1.0, 1.7);
    bounceY(ANAK, -2.9, PLAT_B_FAM, -7.9, cyc(tt, 71, ["grin", "laugh"]), 0.7);
    stand(TEMAN, -1.6, -3.2, cyc(tt, 16, ["grin", "neutral"]), 0.3, 0.7, 1.3);
  }

  if (id === 5) {
    // WAIT whip up: puzzled hero face left, whip up
    // the trunk to the house; teman + elder react,
    // local waves from platform at the land.
    stand(HERO, -1.4, -4.2, cyc(tt, 11, ["shock", "nervous", "dazed"], 0.45), 0.3, 0.7, 1.5);
    bubble(-1.3, -4.2, "Kok bisa?!", 0.55, 0.65);
    stand(TEMAN, 0.2, -4.6, cyc(tt, 16, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    stand(ELDER, 1.7, -4.4, cyc(tt, 88, ["neutral", "grin"]), 0.8, 1.0, 1.2);
    standY(LOKAL, -1.7, PLAT_A, -7.0, cyc(tt, 91, ["grin", "laugh"]), 0.7, 1.0, 1.7);
    birds(2, 0, 11, -8, 3);
  }

  if (id === 6) {
    // TWIST push-in: hero nervous on the swamp log,
    // mosquito swarm around him, teman swatting,
    // a calm local halfway up the ladder above.
    birds(3, 0, 10, -8, 3);
    bounce(HERO, 0.7, -4.6, u < 0.5 ? cyc(tt, 11, ["shock", "dazed"]) : cyc(tt, 11, ["nervous", "grin"], 0.5), 1, 3.8);
    stand(TEMAN, -0.7, -4.9, cyc(tt, 16, ["shock", "nervous"]), 0.7, 1.0, 3.0);
    bubble(-0.7, -4.9, "Nyamuk semua!", 0.35, 0.7);
    standY(LOKAL, 1.45, 3.7, -5.37, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.95, 1.5);
    bubbleY(1.45, 3.7, -5.37, "Di atas aman!", 0.6, 0.7);
    for (let i = 0; i < 5; i++) {
      const ph = i * 1.7;
      out.fx.push({
        key: "mozzie", cw: 256, ch: 256, draw: drawMozzie,
        x: cx + 0.7 + Math.sin(tt * 2.6 + ph) * 0.9,
        y: 1.5 + Math.sin(tt * 3.4 + ph * 2) * 0.5,
        z: -4.4 + Math.cos(tt * 2.2 + ph) * 0.5,
        w: 0.55, h: 0.55,
      });
    }
  }

  if (id === 7) {
    // EXPLANATION orbit at platform height: locals
    // lash rattan + wave, elder points at the sago
    // walls, hero climbs the notched pole midway.
    birds(4, 0, 12, -8, 4);
    standY(LOKAL, -2.0, PLAT_A, -7.0, cyc(tt, 91, ["laugh", "grin"]), 0.8, 1.0, 1.4);
    bubbleY(-2.0, PLAT_A, -7.0, "Kulit sagu!", 0.35, 0.7);
    standY(LOKAL2, 2.1, PLAT_A, -7.0, cyc(tt, 92, ["laugh", "grin"]), 0.8, 1.0, 1.5);
    standY(ELDER, 0.2, PLAT_A, -7.1, cyc(tt, 88, ["grin", "laugh"]), 0.6, 0.95, 1.6);
    const p = 0.35 + 0.4 * u;
    const hx = 1.9 - 1.0 * p, hy = PLAT_A * p, hz = -4.2 - 2.6 * p;
    out.places.push(person(cam, HERO, cx + hx, hy, hz,
      { mode: "march", phase: tt * 2.2 + 11, expr: cyc(tt, 11, ["nervous", "grin"], 0.5), blink: lidAt(tt, 11), look: dart(tt, 11), headTilt: signTilt(tt, 11) }, 1));
    bubbleY(hx, hy, hz, "Tangganya ini?!", 0.5, 0.65);
  }

  if (id === 8) {
    // NUANSA tracking: hero walks explaining, elder
    // by the family-house ladder, anak bouncing,
    // tall prestige house behind with a tiny local.
    walk(HERO, -3.6, -4.4, 3.2, -4.4, u, cyc(tt, 11, ["grin", "laugh"]), "march");
    stand(ELDER, -2.2, -5.2, cyc(tt, 88, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    bubble(-2.2, -5.2, "8-12 meter!", 0.55, 0.75);
    bounce(ANAK, 0.4, -3.4, cyc(tt, 71, ["grin", "laugh"]), 0.7);
    stand(TEMAN, 4.2, -5.0, cyc(tt, 16, ["shock", "grin"]), 0.6, 0.99, 1.8);
    standY(LOKAL, 6.0, PLAT_B_TALL, -12.4, cyc(tt, 91, ["grin", "laugh"]), 0.7, 1.0, 1.7);
    walk(LOKAL2, -5.5, -6.4, 5.5, -6.4, u, "grin", "stroll");
    birds(3, 0, 10, -9, 4);
  }

  if (id === 9) {
    // RE-HOOK push-in, city: hero + anak under the
    // 4-storey building looking up, teman pointing
    // at the top floor.
    stand(HERO, -1.5, -4.6, cyc(tt, 11, ["shock", "grin"]), 0.8, 1.0, 1.2);
    bubble(-1.4, -4.6, "4 lantai!", 0.4, 0.7);
    bounce(ANAK, 0.2, -4.2, cyc(tt, 71, ["grin", "laugh"]), 0.7);
    stand(TEMAN, 1.7, -5.0, cyc(tt, 16, ["laugh", "grin"]), 0.8, 1.0, 1.6);
    bubble(1.7, -5.0, "Tanpa lift?!", 0.6, 0.65);
    walk(LOKAL, -4.5, -6.6, 4.5, -6.6, u, "grin", "stroll");
  }

  if (id === 10) {
    // CALLBACK crane down golden vista: hero
    // bouncing + waving below the giant house,
    // locals waving from the platform, parrots in
    // formation, everyone cheering.
    birds(7, 0, 12.5, -10, 4.5);
    bounce(HERO, 0, -2.4, cyc(tt, 11, ["laugh", "grin"]), 1, 3.0);
    bubble(0, -2.4, "Benteng pohon!", 0.45, 0.8);
    bounce(TEMAN, -2.3, -2.6, cyc(tt, 16, ["laugh", "grin"]), 1, 3.0);
    bounce(ANAK, 2.0, -2.0, cyc(tt, 71, ["grin", "laugh"]), 0.7, 3.0);
    standY(LOKAL, -1.9, PLAT_E, -12.7, cyc(tt, 91, ["laugh", "grin"]), 0.8, 1.0, 1.8);
    standY(LOKAL2, 1.9, PLAT_E, -12.7, cyc(tt, 92, ["laugh", "grin"]), 0.8, 1.0, 1.7);
    standY(ELDER, 0.1, PLAT_E, -12.8, cyc(tt, 88, ["grin", "laugh"]), 0.7, 1.0, 1.6);
    motes(-6, 6.0, "kwmoteE");
  }

  return out;
};
