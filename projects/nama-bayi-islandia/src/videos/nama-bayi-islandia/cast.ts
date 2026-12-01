// The cast of the Nama Bayi Islandia frame as lit flat
// sprites in the 3D world — the SAMPLE style
// (mromidev/claude-animated-shorts): 2D bean-head
// characters drawn with the bridge toon.ts
// (bodyFront), acting for real inside the 3D
// Iceland world. The trio walk the hall courtyard /
// street in EVERY shot — the ELDER leading,
// the HERO mid-clearing, the FRIEND near the
// camera — and EVERYONE moves: waving,
// pointing at the giant baby, cheering at the
// courtroom, waving goodbye in the village. The
// COMMITTEE sits at the desk in shot 2, the
// CLERK stamps at the counter in shot 3, the
// JUDGE presides in shot 5, and the PARENTS +
// BABY appear in shots 3-7. The giant baby is
// a 3D prop in world.ts (never a sprite).
// NO claim boards anywhere: the facts ride on
// the VO, the subtitles and the action.
// Pool machinery as the house style: one canvas
// per distinct drawing, yaw-only billboards
// shaded by cardShade(), soft contact blobs.
import * as THREE from "three";
import {
  Pen, bodyFront, fxShadow, fxContact, INK,
  Outfit, Expr, FrontOpts,
} from "./toon";
import { FPS, SHOTS, L, clamp01, smooth, SET_CXS, GROUND_Y, A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA, F_PLAZA, G_PLAZA, COMMITTEE_SPOTS, MOTHER_SPOTS, FATHER_SPOTS, BABY_SPOTS, CLERK_SPOTS, JUDGE_SPOTS, FAMILY_A, REGISTRY_B, STREET_C, COURT_D, HOME_E, VILLAGE_F, WAVERS_G } from "./story";
import type { V3, VillagerSpot } from "./story";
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
// HERO: the narrator — teal jacket, white cap (series continuity).
const HERO: Who = { i: 41, o: { jacket: "#1f8a96", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef" }, okey: "bbHero" };
// FRIEND: mustard jacket, black hair — the travelling companion.
const FRIEND: Who = { i: 63, o: { jacket: "#d9a41c", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbFriend" };
// ELDER: the family elder guiding the trio — white shirt, gold sash, white cap.
const ELDER: Who = { i: 87, o: { jacket: "#f7f5ef", pants: "#3b3f52", boots: "#5a3b2a", hat: "cap", cap: "#f7f5ef", sash: "#c9a227" }, okey: "bbElder" };
// COMMITTEE: a member of the Mannanafnanefnd — dark suit, white collar sash.
const COMMITTEE: Who = { i: 95, o: { jacket: "#2a2a30", pants: "#2a2a30", boots: "#1a1a1e", hat: "hair", hair: "#e8e4da", skin: "#f5c9a0", sash: "#f7f5ef" }, okey: "bbCommittee" };
// MOTHER: the baby's mother — red jacket, brown hair.
const MOTHER: Who = { i: 71, o: { jacket: "#c0453a", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#8a5a2a", skin: "#f5c9a0" }, okey: "bbMother" };
// FATHER: the baby's father — blue jacket, dark hair.
const FATHER: Who = { i: 72, o: { jacket: "#3a6ab4", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbFather" };
// BABY: the baby — white onesie, pink pants, blonde tuft (drawn at scale 0.45).
const BABY: Who = { i: 51, o: { jacket: "#f7f5ef", pants: "#f2b8c8", boots: "#f7f5ef", hat: "hair", hair: "#e8c33a", skin: "#f5c9a0" }, okey: "bbBaby" };
// CLERK: the registry clerk — grey suit.
const CLERK: Who = { i: 55, o: { jacket: "#6a6a72", pants: "#3a3a42", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbClerk" };
// JUDGE: the Reykjavík district court judge — black robe, white collar sash.
const JUDGE: Who = { i: 56, o: { jacket: "#1a1a1e", pants: "#1a1a1e", boots: "#1a1a1e", hat: "cap", cap: "#1a1a1e", sash: "#f7f5ef", skin: "#f5c9a0" }, okey: "bbJudge" };

// ---------------- the drivers (outfit index in story.ts) ----------------
// Icelanders in colourful winter jackets.
const VILLAGERS: Who[] = [
  { i: 11, o: { jacket: "#c0453a", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#f5c9a0" }, okey: "bbVil0" },
  { i: 12, o: { jacket: "#3a6ab4", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbVil1" },
  { i: 13, o: { jacket: "#2c7a4a", pants: "#2e3440", boots: "#1a1a1e", hat: "hair", hair: "#22222a", skin: "#f5c9a0" }, okey: "bbVil2" },
  { i: 14, o: { jacket: "#e8c33a", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbVil3" },
  { i: 15, o: { jacket: "#7b5ac9", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#e8e4da", skin: "#eec39a" }, okey: "bbVil4" },
  { i: 16, o: { jacket: "#f08a2c", pants: "#3b3f52", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" }, okey: "bbVil5" },
  { i: 17, o: { jacket: "#f7f5ef", pants: "#2e3440", boots: "#2a2a2e", hat: "cap", cap: "#c0453a", sash: "#c9a227", skin: "#eec39a" }, okey: "bbVil6" },
  { i: 18, o: { jacket: "#8a6a4a", pants: "#3a3230", boots: "#5a3b2a", hat: "hair", hair: "#e8e4da", skin: "#c99067" }, okey: "bbVil7" },
  { i: 19, o: { jacket: "#e86e9a", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbVil8" },
  { i: 21, o: { jacket: "#1f8a96", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#22222a", skin: "#eec39a" }, okey: "bbVil9" },
  { i: 22, o: { jacket: "#f2ede2", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#eec39a" }, okey: "bbVil10" },
  { i: 23, o: { jacket: "#2c3e6e", pants: "#2a2a30", boots: "#2a2a2e", hat: "hair", hair: "#22222a", sash: "#e8c45a", skin: "#eec39a" }, okey: "bbVil11" },
  { i: 24, o: { jacket: "#d9a41c", pants: "#3a2a30", boots: "#2a2a2e", hat: "hair", hair: "#3a2a20", skin: "#f5c9a0" }, okey: "bbVil12" },
  { i: 25, o: { jacket: "#3d6fb4", pants: "#2e3440", boots: "#2a2a2e", hat: "hair", hair: "#e8e4da", skin: "#eec39a" }, okey: "bbVil13" },
];

/** a warm stamp: a gentle bob for standing figures */
const stamp = (tt: number, i: number) => Math.abs(Math.sin(tt * 6.4 + i)) * 0.035;
/** waving / pointing arms: the wave arm oscillates —
// 0.3 low, 0.95 high — at a per-character rate,
// so every villager keeps moving the whole shot. */
const signWave = (tt: number, i: number, rate = 2.0, lo = 0.3, hi = 0.95) =>
  q(lo + (hi - lo) * (0.5 + 0.5 * Math.sin(tt * rate + i * 1.7)), 30);
const signTilt = (tt: number, i: number) => q(0.07 * Math.sin(tt * 1.1 + i), 30);

// ---------------- the stage ----------------
export const stage = (id: number, tt: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  const f = tt * FPS, u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const B = [A_PLAZA, B_PLAZA, C_PLAZA, D_PLAZA, E_PLAZA, F_PLAZA, G_PLAZA][id - 1];
  const cx = SET_CXS[id - 1];
  const [kx, kz] = COMMITTEE_SPOTS[id - 1];
  const [mx, mz] = MOTHER_SPOTS[id - 1];
  const [fx2, fz2] = FATHER_SPOTS[id - 1];
  const [bx, by, bz] = BABY_SPOTS[id - 1];
  const [ckx, ckz] = CLERK_SPOTS[id - 1];
  const [jx, jz] = JUDGE_SPOTS[id - 1];
  // the trio on the hall courtyard / street: the
  // elder leading, hero mid, friend near —
  // all waving / pointing, all bobbing
  const trio = (g: FrontOpts, h: FrontOpts, fr: FrontOpts, pitch = 0.04) => {
    out.places.push(person(cam, ELDER, B.guide[0], GROUND_Y + stamp(tt, 3) * 0.4, B.guide[2], g, 1, pitch));
    out.places.push(person(cam, HERO, B.hero[0], GROUND_Y + stamp(tt, 1) * 0.5, B.hero[2], h, 1, pitch));
    out.places.push(person(cam, FRIEND, B.friend[0], GROUND_Y + stamp(tt, 2) * 0.5, B.friend[2], fr, 1, pitch));
    blob(out, B.guide[0], GROUND_Y, B.guide[2]);
    blob(out, B.hero[0], GROUND_Y, B.hero[2]);
    blob(out, B.friend[0], GROUND_Y, B.friend[2]);
  };
  // the three committee members behind the desk
  // (shot 2 only — in shot 1 the giant baby +
  // stamp occlude them, so they stay out)
  const committee = (fo: FrontOpts) => {
    for (const ox of [-1.3, 0, 1.3]) {
      out.places.push(person(cam, COMMITTEE, cx + kx + ox, GROUND_Y + stamp(tt, 95) * 0.4, kz, fo, 1, 0.04));
      blob(out, cx + kx + ox, GROUND_Y, kz, 1);
    }
  };
  // the parents + baby (shots 3-7): the baby
  // sits in the pram in shots 3-4 (y 0.5 from
  // BABY_SPOTS) and stands by the mother in
  // shots 5-7 (scale 0.45)
  const parents = (mo: FrontOpts, fa: FrontOpts, ba: FrontOpts) => {
    out.places.push(person(cam, MOTHER, cx + mx, GROUND_Y + stamp(tt, 71) * 0.4, mz, mo, 1, 0.04));
    out.places.push(person(cam, FATHER, cx + fx2, GROUND_Y + stamp(tt, 72) * 0.4, fz2, fa, 1, 0.04));
    out.places.push(person(cam, BABY, cx + bx, by + stamp(tt, 51) * 0.4, bz, ba, 0.45, 0.04));
    blob(out, cx + mx, GROUND_Y, mz, 1);
    blob(out, cx + fx2, GROUND_Y, fz2, 1);
    blob(out, cx + bx, GROUND_Y, bz, 0.45);
  };
  // the registry clerk behind the counter (shot 3)
  const clerk = (fo: FrontOpts) => {
    out.places.push(person(cam, CLERK, cx + ckx, GROUND_Y + stamp(tt, 55) * 0.4, ckz, fo, 1, 0.04));
    blob(out, cx + ckx, GROUND_Y, ckz, 1);
  };
  // the judge behind the bench (shot 5)
  const judge = (fo: FrontOpts) => {
    out.places.push(person(cam, JUDGE, cx + jx, GROUND_Y + stamp(tt, 56) * 0.4, jz, fo, 1, 0.04));
    blob(out, cx + jx, GROUND_Y, jz, 1);
  };
  // background Icelanders cheering / waving along the plaza
  const villagers = (spots: VillagerSpot[], rate = 2.0) => {
    for (const [ox, oz, sc, vi] of spots) {
      const who = VILLAGERS[vi];
      out.places.push(person(cam, who, cx + ox, GROUND_Y + stamp(tt, vi) * 0.4, oz,
        { mode: "stand", expr: "smile", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, rate + (vi % 3) * 0.4), headTilt: signTilt(tt, who.i) }, sc, 0.04));
      blob(out, cx + ox, GROUND_Y, oz, sc);
    }
  };

  if (id === 1) {
    // HOOK: the BABY IS the frame — the GIANT
    // baby on the giant birth certificate, the
    // giant red DITOLAK stamp slamming down
    // beside it; the hero points up at the baby
    // in shock, the elder waves, the friend
    // waves at the crowd. (The committee stays
    // out of shot 1: the giant baby + stamp
    // would occlude them behind the certificate.)
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.6, 0.5, 0.95), headTilt: q(0.06 * Math.sin(tt * 0.7), 30) },
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.2), 30), headTilt: q(-0.1 + 0.05 * Math.sin(tt * 1.1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "nervous", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.08 * Math.sin(tt * 0.9 + 2), 30) },
    );
    villagers(FAMILY_A, 2.0);
  }

  if (id === 2) {
    // THE COMMITTEE: the long desk — three
    // committee members in dark suits, the big
    // register book open, the middle member
    // raising the stamp; the trio watching.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: q(0.95 + 0.04 * Math.sin(tt * 1.6), 30) },
      { mode: "stand", expr: u < 0.4 ? "shock" : "grin", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 1.6), 30), headTilt: q(-0.11 + 0.04 * Math.sin(tt * 1.2), 30) },
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.0), headTilt: q(-0.09 + 0.05 * Math.sin(tt * 0.9 + 3), 30) },
    );
    committee(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 95), wave: q(0.9 + 0.05 * Math.sin(tt * 1.8), 30), headTilt: q(-0.06 + 0.04 * Math.sin(tt * 1.0), 30) },
    );
    villagers(REGISTRY_B, 1.5);
  }

  if (id === 3) {
    // THE REGISTRY (close-up): the counter —
    // the clerk raising the stamp, the coin
    // stack (the fee) on the counter, the
    // parents + baby in the pram beside.
    trio(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 87), wave: q(0.55 + 0.25 * Math.sin(tt * 3.0), 30), headTilt: q(0.05 * Math.sin(tt * 0.8 + 1), 30) },
      { mode: "stand", expr: u < 0.5 ? "shock" : "laugh", blink: lidAt(tt, 41), wave: q(0.35 + 0.06 * Math.sin(tt * 1.4), 30), headTilt: q(-0.08 + 0.04 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.2), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
    );
    clerk(
      { mode: "stand", expr: "grin", blink: lidAt(tt, 55), wave: q(0.9 + 0.05 * Math.sin(tt * 1.8), 30), headTilt: q(-0.1 + 0.04 * Math.sin(tt * 1.2), 30) },
    );
    parents(
      { mode: "stand", expr: "nervous", blink: lidAt(tt, 71), wave: q(0.3 + 0.05 * Math.sin(tt * 1.2), 30), headTilt: q(0.06 * Math.sin(tt * 0.8), 30) },
      { mode: "stand", expr: "smile", blink: lidAt(tt, 72), wave: signWave(tt, 72, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 51), wave: signWave(tt, 51, 2.4), headTilt: q(0.08 * Math.sin(tt * 1.1), 30) },
    );
    villagers(REGISTRY_B, 1.7);
  }

  if (id === 4) {
    // THE STREET: Reykjavík — the toppling
    // C/Q/W/Z letter blocks, colourful houses
    // + the church tower behind, the parents
    // pushing the pram past; the trio beside.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.2, 0.55, 0.9), headTilt: q(-0.05, 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: signWave(tt, 41, 1.8), headTilt: q(-0.07 + 0.05 * Math.sin(tt * 1.3), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.2), headTilt: q(0.07 * Math.sin(tt * 1.0 + 1), 30) },
    );
    parents(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 71), wave: signWave(tt, 71, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 72), wave: signWave(tt, 72, 2.2), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 51), wave: signWave(tt, 51, 2.6), headTilt: q(0.07 * Math.sin(tt * 1.2), 30) },
    );
    villagers(STREET_C, 1.8);
    // two neighbours marching past with shopping bags raised
    const gx = -4.5 + 9 * u;
    out.places.push(person(cam, VILLAGERS[0], cx + gx, GROUND_Y, -4.6,
      { mode: "march", phase: u * 5, expr: "laugh", blink: lidAt(tt, 11), wave: signWave(tt, 11, 3.0) }, 0.8, 0.04));
    out.places.push(person(cam, VILLAGERS[1], cx + gx - 1.2, GROUND_Y, -4.2,
      { mode: "march", phase: u * 5 + 0.5, expr: "grin", blink: lidAt(tt, 12), wave: signWave(tt, 12, 3.2) }, 0.8, 0.04));
    blob(out, cx + gx, GROUND_Y, -4.6, 0.8);
    blob(out, cx + gx - 1.2, GROUND_Y, -4.2, 0.8);
  }

  if (id === 5) {
    // THE COURTROOM (re-hook): the judge's
    // bench — the gavel, the mother with baby
    // Blær, the trio counting along.
    trio(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.7), headTilt: q(0.04 * Math.sin(tt * 0.6), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.95 + 0.04 * Math.sin(tt * 2.4), 30), headTilt: q(0.11 + 0.04 * Math.sin(tt * 1.3), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.8), headTilt: q(0.05 * Math.sin(tt * 1.1 + 2), 30) },
    );
    judge(
      { mode: "stand", expr: "stern", blink: lidAt(tt, 56), wave: q(0.9 + 0.05 * Math.sin(tt * 1.8), 30), headTilt: q(0.12 * Math.sin(tt * 0.9), 30) },
    );
    parents(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 71), wave: signWave(tt, 71, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 72), wave: signWave(tt, 72, 2.0), headTilt: q(0.06 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 51), wave: signWave(tt, 51, 2.4), headTilt: q(0.08 * Math.sin(tt * 1.1), 30) },
    );
    villagers(COURT_D, 1.6);
  }

  if (id === 6) {
    // HOME (golden evening): the family home
    // at sunset — the mother reading the name
    // book to the baby, the father beside her;
    // the trio wave goodbye to the evening.
    trio(
      { mode: "stand", expr: u < 0.5 ? "smile" : "laugh", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.5), headTilt: q(0.04 * Math.sin(tt * 0.6), 30) },
      { mode: "stand", expr: "shock", blink: lidAt(tt, 41), wave: signWave(tt, 41, 2.2), headTilt: q(0.05 * Math.sin(tt * 0.7 + 1), 30) },
      { mode: "stand", expr: "grin", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.0), headTilt: q(0.05 * Math.sin(tt * 0.8 + 2), 30) },
    );
    parents(
      { mode: "stand", expr: "smile", blink: lidAt(tt, 71), wave: q(0.55 + 0.25 * Math.sin(tt * 2.6), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 72), wave: signWave(tt, 72, 2.0), headTilt: q(0.06 * Math.sin(tt * 1.0), 30) },
      { mode: "stand", expr: "laugh", blink: lidAt(tt, 51), wave: signWave(tt, 51, 2.4), headTilt: q(0.08 * Math.sin(tt * 1.1), 30) },
    );
    villagers(HOME_E, 1.6);
    // two neighbours marching home across the street, waving
    const gx = -4.0 + 8 * u;
    out.places.push(person(cam, VILLAGERS[5], cx + gx, GROUND_Y, -4.6,
      { mode: "march", phase: u * 5, expr: "laugh", blink: lidAt(tt, 16), wave: signWave(tt, 16, 3.0) }, 0.8, 0.04));
    out.places.push(person(cam, VILLAGERS[9], cx + gx - 1.2, GROUND_Y, -4.2,
      { mode: "march", phase: u * 5 + 0.5, expr: "grin", blink: lidAt(tt, 21), wave: signWave(tt, 21, 3.2) }, 0.8, 0.04));
    blob(out, cx + gx, GROUND_Y, -4.6, 0.8);
    blob(out, cx + gx - 1.2, GROUND_Y, -4.2, 0.8);
  }

  if (id === 7) {
    // VILLAGE + PUNCHLINE LOOP: the wavers
    // cheer with arms high, the trio laugh and
    // wave goodbye as the camera pulls away
    // over the Iceland village at sunrise.
    const punch = f >= L[7];
    // the wavers, arms high
    for (const [ox, oz, sc, vi] of WAVERS_G) {
      const who = VILLAGERS[vi];
      const bob = Math.abs(Math.sin(tt * 5.2 + vi)) * 0.06;
      out.places.push(person(cam, who, cx + ox, GROUND_Y + bob, oz,
        { mode: "stand", expr: "grin", blink: lidAt(tt, who.i), wave: signWave(tt, who.i, 1.6, 0.6, 0.98), headTilt: q(0.09 * Math.sin(tt * 1.4 + vi), 30) }, sc, 0.04));
      blob(out, cx + ox, GROUND_Y, oz, sc);
    }
    if (!punch) {
      trio(
        { mode: "stand", expr: "smile", blink: lidAt(tt, 87), wave: signWave(tt, 87, 1.8), headTilt: q(0.05 * Math.sin(tt * 0.9), 30) },
        { mode: "stand", expr: "grin", blink: lidAt(tt, 41), wave: signWave(tt, 41, 2.2), headTilt: q(0.05 * Math.sin(tt * 1.2), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: signWave(tt, 63, 2.4), headTilt: q(0.06 * Math.sin(tt * 1.0 + 1), 30) },
      );
      parents(
        { mode: "stand", expr: "smile", blink: lidAt(tt, 71), wave: signWave(tt, 71, 2.0), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 72), wave: signWave(tt, 72, 2.2), headTilt: q(0.06 * Math.sin(tt * 1.0), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 51), wave: signWave(tt, 51, 2.4), headTilt: q(0.08 * Math.sin(tt * 1.1), 30) },
      );
    } else {
      const shake = Math.abs(Math.sin(tt * 7)) * 0.05;
      out.places.push(person(cam, ELDER, B.guide[0], GROUND_Y + shake * 0.7, B.guide[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 87), wave: q(0.7 + 0.15 * Math.sin(tt * 2.2), 30) }, 1, 0.04));
      out.places.push(person(cam, HERO, B.hero[0], GROUND_Y + shake, B.hero[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 41), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30) }, 1, 0.04));
      out.places.push(person(cam, FRIEND, B.friend[0], GROUND_Y + shake * 0.8, B.friend[2],
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 63), wave: q(0.85 + 0.1 * Math.sin(tt * 2.6), 30) }, 1, 0.04));
      blob(out, B.guide[0], GROUND_Y, B.guide[2]);
      blob(out, B.hero[0], GROUND_Y, B.hero[2]);
      blob(out, B.friend[0], GROUND_Y, B.friend[2]);
      parents(
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 71), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 72), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
        { mode: "stand", expr: "laugh", blink: lidAt(tt, 51), wave: q(0.9 + 0.06 * Math.sin(tt * 2.8), 30), headTilt: q(0.05 * Math.sin(tt * 1.0), 30) },
      );
    }
    villagers(VILLAGE_F, 1.6);
  }

  return out;
};
