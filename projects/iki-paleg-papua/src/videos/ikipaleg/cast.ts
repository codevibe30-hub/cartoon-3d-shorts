// The cast of the IKI PALEG frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with toon.ts (bodyFront),
// acting for real inside the 3D world: the HERO
// (visitor in a red jacket + yellow cap) who
// cannot believe the Dani cut their own finger
// when family dies; the IBU (Dani mother, earth
// dress) who does the rite most often; the
// TETUA (grey-haired elder, white moustache)
// who raises his bandaged hand; the WARGA
// (Dani villagers in earth tones); the PEMUDA
// (young man, gold sash) and the ANAK (kid).
// PLUS the real locals: the VALLEY BIRDS — dark
// billboard sprites flying on sine paths, wings
// flapping via width pulsing, present from frame 0.
// EVERYONE moves in every shot: walking,
// waving, reacting. NO claim boards anywhere:
// the facts ride on the VO, the subtitles and
// the action — the bubbles are DIALOGUE, drawn
// small above the speakers.
// VISUAL SAFETY: no cutting action is ever
// staged, no blood/gore — the stone cutter +
// cord appear only as OBJECTS; the bandaged
// hand and the elders' short fingers are shown
// with respect. The narrator is tengil at the
// SITUATION, never mocking the Dani people.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
// CHARACTER SCALE (Bayi Bali lesson): Place.scale
// is carried on the MESH by world.ts update()
// (a.mesh.scale.setScalar(sc)) — Place.scale
// NEVER scaled the mesh before the Bayi Bali fix.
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
// HERO: red jacket, YELLOW cap — the visitor who
// cannot believe the Dani cut their own finger
// when a family member dies.
const HERO: Who = { i: 11, o: { jacket: "#c0392b", pants: "#2e3440", boots: "#3a2c20", hat: "cap", cap: "#ffd23e", skin: "#d9a06a" }, okey: "ipHero" };
// IBU: a Dani mother — earth-red dress, dark hair
// — the one who does the rite most often; she
// raises the stone cutter + cord in the twist.
const IBU: Who = { i: 13, o: { jacket: "#7a3a5a", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#2a201a", skin: "#c98a5a", dress: "#c25a7a" }, okey: "ipIbu" };
// WARGA: a Dani villager — earth-brown jacket,
// dark skin, black hair.
const WARGA: Who = { i: 91, o: { jacket: "#6a4a2a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#8a5a34" }, okey: "ipWarga1" };
// WARGA2: second villager — darker skin, so two
// villagers can share a shot.
const WARGA2: Who = { i: 92, o: { jacket: "#7a5a30", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#6a4526" }, okey: "ipWarga2" };
// PEMUDA: a young Dani man — ochre jacket + a GOLD
// sash, arms raised, laughing with the village.
const PEMUDA: Who = { i: 95, o: { jacket: "#8a6a3a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#1a1410", skin: "#a06a42", sash: "#ffd166" }, okey: "ipPemuda" };
// TETUA: the grey-haired elder — white hair +
// white moustache, earth-grey jacket — who raises
// his bandaged hand in the hook.
const TETUA: Who = { i: 87, o: { jacket: "#5a5248", pants: "#3b3f52", boots: "#3a2c20", hat: "hair", hair: "#e8e8e8", skin: "#b98a5e", moustache: "#e8e8e8" }, okey: "ipTetua" };
// ANAK: a Dani kid — orange jacket, red cap,
// child build (rendered at 0.7 scale).
const ANAK: Who = { i: 71, o: { jacket: "#c25a2a", pants: "#3b5b9a", boots: "#5a3b2a", hat: "cap", cap: "#e2453c", skin: "#a06a42", build: "kid" }, okey: "ipAnak" };
// TETUA2: second elder, grey jacket, white hair —
// the old villager who has seen it all.
const TETUA2: Who = { i: 75, o: { jacket: "#6a6a72", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#e8e8e8", skin: "#b98a5e" }, okey: "ipTetua2" };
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
// line — the hero's gasp, the participant's
// joke, the kid's "Lagi!".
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
// THE VALLEY BIRD (the real local): a dark bird
// silhouette with rounded wings, drawn on a
// 512×256 canvas — the wings flap in stage()
// via the width pulsing of each bird's FxPlace,
// and the birds fly on sine paths, so the valley
// is alive from frame 0.
const drawBird = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#2a2e33";
  g.strokeStyle = "#1a1d21";
  g.lineWidth = 6;
  g.lineJoin = "round";
  // left wing: broad rounded sweep
  g.beginPath();
  g.moveTo(256, 130);
  g.quadraticCurveTo(200, 70, 130, 84);
  g.quadraticCurveTo(160, 120, 128, 140);
  g.quadraticCurveTo(170, 158, 210, 150);
  g.quadraticCurveTo(236, 156, 256, 148);
  g.closePath(); g.fill(); g.stroke();
  // right wing, mirrored
  g.beginPath();
  g.moveTo(256, 130);
  g.quadraticCurveTo(312, 70, 382, 84);
  g.quadraticCurveTo(352, 120, 384, 140);
  g.quadraticCurveTo(342, 158, 302, 150);
  g.quadraticCurveTo(276, 156, 256, 148);
  g.closePath(); g.fill(); g.stroke();
  // body + head + beak
  g.fillStyle = "#23262b";
  g.beginPath(); g.ellipse(256, 140, 28, 32, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(256, 98, 19, 17, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#e8a33d";
  g.beginPath(); g.moveTo(272, 94); g.lineTo(288, 100); g.lineTo(272, 106); g.closePath(); g.fill();
  // one pale eye
  g.fillStyle = "#ffd166";
  g.beginPath(); g.ellipse(262, 94, 4, 5, 0, 0, Math.PI * 2); g.fill();
};
// SUN MOTES (shot 1 hook): a vertically
// TILEABLE canvas of falling golden sparkles —
// gold + white glints on transparency, sunlight
// in the valley air. stage() stacks two sheets
// per depth layer and scrolls them downward;
// because the pattern tiles, the sparkle falls
// forever with no pop. (The honai alone are
// still props — the motes + birds are what
// make frame 0 MOVE around the anomaly.)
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
  // held low — a tourist crouching for a photo,
  // or the photographer setting his lens.
  const crouch = (who: Who, ox: number, oz: number, expr: Expr, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y - 0.08 + stamp(tt, who.i) * 0.5, z,
      { mode: "stand", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), wave: signWave(tt, who.i, 1.2, 0.15, 0.5), headTilt: signTilt(tt, who.i) }, sc * 0.88));
    blob(out, x, GROUND_Y, z, sc * 0.88);
  };
  // a seated figure: lower + smaller, legs
  // folded — a villager resting on a log.
  const sit = (who: Who, ox: number, oz: number, expr: Expr, sc = 1) => {
    const x = cx + ox, z = oz;
    out.places.push(person(cam, who, x, GROUND_Y - 0.15, z,
      { mode: "sit", expr, blink: lidAt(tt, who.i), look: dart(tt, who.i), headTilt: signTilt(tt, who.i) }, sc));
    blob(out, x, GROUND_Y, z, sc);
  };
  // a figure bouncing in place with excitement —
  // the kid, or the hero waving at the end.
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
  // the BIRD FLOCK: n birds flying on sine
  // paths around (cxOff, yBase, zBase) — wings
  // flap via width pulsing, bodies bob; the flock
  // is alive from frame 0 in every shot that calls
  // it, and it is the valley's own life.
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

  if (id === 1) {
    // HOOK (CLOSE-UP→WIDE pull-back, set A): the
    // ELDER'S BANDAGED HAND already raised high
    // at frame 0, birds circling, sun motes
    // falling, the hero staring up, the mother
    // pointing at the hand.
    birds(7, 0, 6.5, -6, 3.0);
    // TETUA at ox 1.1 (right-of-centre): face clears the centred subtitle words
    // ("Tau".."Papua," span x 290-790) yet stays inside the 16° half-FOV at
    // frame 0 — ox 2.2 put him OUT of frame entirely (v2 lesson, 20:52 WIB).
    // wave 0.7-1.0 = arm RAISED high with the bandaged hand.
    stand(TETUA, 1.1, -3.2, cyc(tt, 87, ["shock", "grin"]), 0.7, 1.0, 1.1);
    // HERO staring up at the bandaged hand, left-of-centre:
    // ox -0.6 sits ~12.6 deg off-axis at frame 0 (inside the 16 deg
    // portrait half-FOV, clear of the centred subtitle words at x 290-790)
    // and drifts to centre as the camera pulls back.
    stand(HERO, -0.6, -3.2, cyc(tt, 11, ["shock", "grin"]), 0.3, 0.8, 1.6);
    const DUST_H = 3.4;
    const dustLayer = (z: number, speed: number, wdt: number, keyP: string) => {
      const off = ((tt * speed) % 1) * DUST_H;
      for (const k of [0, 1]) {
        out.fx.push({
          key: `${keyP}${k}`, cw: 512, ch: 512, draw: drawSunMotes,
          x: cx, y: 1.7 + k * DUST_H - off, z, w: wdt, h: DUST_H, soft: true,
        });
      }
    };
    dustLayer(ROW_Z + 1.9, 0.5, 4.4, "ipmoteF");
    dustLayer(ROW_Z - 0.25, 0.38, 5.6, "ipmoteB");
    // The "Jari dipotong?!" bubble pops at u=0.45,
    // after the pull-back starts — popping it
    // early clips it off-frame left (el-colacho
    // v3 lesson).
    bubble(1.1, -3.2, "Jari dipotong?!", 0.45, 0.9);
    stand(IBU, -1.7, -3.8, cyc(tt, 13, ["grin", "neutral"]), 0.6, 0.99, 1.8);
    stand(WARGA, -3.4, -3.6, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.99, 1.8);
    stand(WARGA2, 2.6, -2.6, cyc(tt, 92, ["shock", "grin"]), 0.6, 0.99, 1.7);
    stand(ANAK, 4.6, 1.2, cyc(tt, 71, ["grin", "laugh"]), 0.6, 0.99, 1.6, 0.7);
  }

  if (id === 2) {
    // CONTEXT (TRACKING, set A): the camera
    // travels down the village with the hero + the
    // mother; villagers gather by the honai, a kid
    // runs behind, birds drift above.
    birds(3, 0, 7, -6, 4);
    walk(HERO, -2.0, 2.0, -2.8, -5.0, u, cyc(tt, 11, ["grin", "neutral"]), "march");
    walk(IBU, -3.2, 2.5, -3.6, -4.0, u, cyc(tt, 13, ["grin", "laugh"]), "march", 0.97);
    sit(WARGA, -4.0, -5.0, cyc(tt, 91, ["grin", "neutral"]));
    bubble(-4.0, -5.0, "Lagi kumpul!", 0.35);
    sit(WARGA2, -3.4, -3.0, cyc(tt, 92, ["grin", "laugh"]));
    bubble(-3.4, -3.0, "Honai kami!", 0.45, 0.8);
    walk(ANAK, -5.5, 1.5, -4.5, -2.5, u, cyc(tt, 71, ["grin", "neutral"]), "march", 0.7);
  }

  if (id === 3) {
    // MOCKERY (ARC, set A): the WARGA
    // delivers the quoted joke — smug on his face
    // while his body cracks up; the hero shrugs
    // beside him; the mother + the elder
    // exchange a baffled "??" behind.
    const flap: Expr = u < 0.5 ? (Math.floor(f / 3) % 2 === 0 ? "laugh" : "grin") : "grin";
    stand(WARGA, 1.5, -2.9, flap, 0.6, 0.99, 2.2, 0.95);
    bubble(1.2, -2.9, "Nangis aja kali!", 0.1, 0.9, 2.4); // wide 2.4 + anchor 1.2 keeps the "!" inside (right edge 2.4 vs visible ~2.46)
    stand(HERO, -1.35, -3.1, cyc(tt, 11, ["laugh", "grin"]), 0.35, 0.8, 1.6);
    crouch(IBU, -1.9, -4.0, cyc(tt, 13, ["dazed", "neutral"]));
    bubble(-1.9, -4.0, "??", 0.4, 0.8);
    crouch(TETUA, 1.9, -4.0, cyc(tt, 87, ["dazed", "shock"]));
    bubble(1.9, -4.0, "??", 0.5, 0.8);
    walk(TETUA2, -5.5, -6.5, 5.5, -6.5, u, "grin", "stroll");
    birds(2, 0, 6.5, -6, 3.5);
  }

  if (id === 4) {
    // ESCALATION (CRANE UP, set B — DAY): the
    // gathering ground — layered honai, villagers
    // marching with sweet potatoes to the fire
    // pit, the mother pointing at her hand; the
    // hero staring up at the honai, amazed.
    birds(4, 0, 6, -6, 4.5, 1.2);
    walk(WARGA, -4.5, -5.5, 3.0, -5.5, u, cyc(tt, 91, ["grin", "laugh"]), "march");
    walk(WARGA2, -4.5, -6.5, 3.0, -6.5, u, cyc(tt, 92, ["grin", "laugh"]), "march", 0.97);
    stand(HERO, 0.8, -4.0, cyc(tt, 11, ["shock", "grin"]), 0.8, 1.0, 1.3);
    bubble(0.8, -4.0, "Honai segede ini?!", 0.15, 0.8);
    stand(IBU, -2.5, -4.5, cyc(tt, 13, ["nervous", "grin"]), 0.6, 0.99, 1.7);
    sit(PEMUDA, 2.8, -4.5, cyc(tt, 95, ["grin", "laugh"]));
  }

  if (id === 5) {
    // "WAIT…?" (WHIP-PAN + PUSH, set C): the
    // whip starts on the puzzled hero's face
    // (left) then lands on the TOOL CORNER
    // close-up — the woven mat with the sharp
    // stone + cord as OBJECTS, the elder pointing
    // at them. (FUJI LESSON: the whip lands on
    // the tools + a character — never a bare wall).
    stand(HERO, -3.4, -4.0, cyc(tt, 11, ["shock", "nervous", "dazed"], 0.45), 0.3, 0.7, 1.5);
    crouch(WARGA, -1.6, -4.6, cyc(tt, 91, ["nervous", "shock"]));
    stand(TETUA, -0.8, -6.0, cyc(tt, 87, ["neutral", "grin"]), 0.8, 1.0, 1.2);
    walk(ANAK, -1.2, -11.0, -1.2, -7.5, u, cyc(tt, 71, ["grin", "neutral"]), "march", 0.7);
    stand(IBU, -2.3, -3.2, cyc(tt, 13, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    bubble(-0.8, -6.0, "Batu tajam!", 0.55, 0.7);
    birds(2, 0, 5.5, -5, 2.5);
  }

  if (id === 6) {
    // THE TWIST (PUSH-IN, set C): the IBU
    // raises the stone cutter + cord high —
    // the mother filling the frame, the fire pit
    // + honai wall glowing behind; the hero +
    // elder dazed, then laughing. The cast stands
    // CLOSE IN (±1.7/±2.4) so the push-in keeps
    // everyone beside the mother (wine-fountain
    // v2 lesson). NO bubble here — a bubble at
    // the frame edge gets clipped by the push-in
    // (wine-fountain v3). NO cutting action, NO
    // blood — the stone + cord are objects only.
    birds(4, 0, 5, -4.5, 2.5);
    bounce(IBU, 0.3, -4.8, u < 0.5 ? cyc(tt, 13, ["shock", "dazed"]) : cyc(tt, 13, ["laugh", "grin"], 0.5), 1, 3.6);
    stand(HERO, -0.6, -3.2, u < 0.5 ? cyc(tt, 11, ["shock", "dazed"]) : cyc(tt, 11, ["laugh", "grin"], 0.5));
    crouch(TETUA, 1.7, -3.0, u < 0.5 ? cyc(tt, 87, ["shock", "dazed"]) : cyc(tt, 87, ["laugh", "grin"], 0.5));
    stand(WARGA, -1.6, -6.5, cyc(tt, 91, ["laugh", "grin"]), 0.6, 0.99, 1.9);
    stand(WARGA2, 1.8, -6.5, cyc(tt, 92, ["laugh", "grin"]), 0.6, 0.99, 1.8);
  }

  if (id === 7) {
    // EXPLANATION (ORBIT, set A): the IBU
    // walks the village explaining the
    // tree-branch analogy; the villager holds up
    // "Ranting patah!"; the hero bouncing "Satu
    // pergi!".
    birds(3, 0, 6, -6, 3.5);
    stand(WARGA, -1.5, -2.0, cyc(tt, 91, ["neutral", "relief"]), 0.8, 1.0, 1.2);
    bubble(-1.5, -2.0, "Ranting patah!", 0.45, 0.7);
    crouch(WARGA2, -2.0, -3.5, cyc(tt, 92, ["relief", "grin"]));
    stand(TETUA2, 1.5, -2.5, cyc(tt, 75, ["relief", "grin"]), 0.3, 0.7, 1.3);
    walk(IBU, -5.5, -1.5, 5.5, -1.5, u, cyc(tt, 13, ["neutral", "grin"]), "stroll", 0.95);
    bounce(HERO, 1.0, -1.5, cyc(tt, 11, ["grin", "laugh"]));
    bubble(1.0, -1.5, "Satu pergi!", 0.35, 0.6);
  }

  if (id === 8) {
    // THE HONEST NUANCE (TRACKING, set B): the
    // camera tracks along the honai row to the
    // villager pointing at the fire pit —
    // the mother nodding, the young man with a
    // woven mat; ends on them, never on a
    // bare wall.
    // (Paris v2 lesson: the group clusters by the
    // thing he points at; bubbles pop when the
    // track arrives, at 0.55/0.65, not 0.05.)
    stand(WARGA, 0.5, -3.5, cyc(tt, 91, ["nervous", "shock"]), 0.3, 0.7, 1.3);
    bubble(0.5, -3.5, "Api unggun!", 0.55, 0.5, 2.4);
    stand(HERO, 4.5, -3.4, cyc(tt, 11, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    stand(WARGA2, -1.5, -4.0, cyc(tt, 92, ["shock", "nervous"]), 0.6, 0.99, 1.8);
    bubble(-1.5, -4.0, "Dibakar!", 0.65, 0.6);
    stand(IBU, 3.8, -2.8, cyc(tt, 13, ["grin", "neutral"]), 0.5, 0.9, 1.5);
    sit(PEMUDA, 4.3, -2.2, cyc(tt, 95, ["grin", "laugh"]));
    birds(3, 0, 6.5, -5, 3.5);
  }

  if (id === 9) {
    // VISTA RE-HOOK (FAST PUSH-IN, set E): the
    // whole Baliem valley in one golden-hour
    // vista — the jagged peaks, the river, the
    // honai far below — the hero + mother
    // strolling, the villager waving, the kid
    // running: the marks are still visible today.
    birds(2, 0, 7, -6, 3.0);
    walk(HERO, -1.5, -6.0, -1.0, -2.0, u, cyc(tt, 11, ["grin", "neutral"]), "stroll");
    walk(IBU, 1.5, -6.0, 1.0, -2.0, u, cyc(tt, 13, ["grin", "laugh"]), "stroll", 0.97);
    stand(WARGA, 0, -8.0, cyc(tt, 91, ["grin", "neutral"]), 0.6, 0.99, 1.6);
    bubble(0, -8.0, "Bekasnya ada!", 0.08);
    walk(ANAK, -3.0, -4.5, -1.5, -3.0, u, "grin", "stroll", 0.7);
    walk(TETUA2, 3.0, 1.0, 1.2, -1.0, u, "grin", "march");
  }

  if (id === 10) {
    // CALLBACK (CRANE DOWN + PULL-BACK, set A):
    // the whole golden village laughing together —
    // the young man bouncing and waving by the
    // honai, the mother cheering, the elder
    // saluting with his bandaged hand, the kid
    // bouncing between them, birds circling.
    birds(6, 0, 6.5, -5, 3.5);
    // (Paris v2 lesson: hero front-centre, in
    // front of the honai — never AT the honai
    // centre, or only his arm shows.)
    bounce(PEMUDA, 0, -1.8, cyc(tt, 95, ["laugh", "grin"]), 1, 3.0);
    bounce(HERO, -2.2, -2.2, cyc(tt, 11, ["laugh", "grin"]), 1, 3.0);
    stand(IBU, 2.0, -3.5, cyc(tt, 13, ["laugh", "grin"]), 0.6, 0.99, 1.8, 0.95);
    stand(WARGA, -2.5, -4.0, cyc(tt, 91, ["grin", "laugh"]), 0.6, 0.99, 1.6);
    stand(TETUA2, -1.5, -2.8, cyc(tt, 75, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    stand(TETUA, 1.5, -2.8, cyc(tt, 87, ["grin", "laugh"]), 0.6, 0.99, 1.7);
    bounce(ANAK, 1.8, -1.6, cyc(tt, 71, ["grin", "laugh"]), 0.7, 3.0);
    stand(WARGA2, -3.4, -4.8, cyc(tt, 92, ["grin", "laugh"]), 0.6, 0.99, 1.5);
  }

  return out;
};
