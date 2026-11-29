// Puncak Jaya, Papua as one three.js scene for the
// Fafnir-ID frame: a giant rocky pyramid wearing a cap of
// PERMANENT SNOW almost exactly on the equator — bright
// tropical day, layered green jungle ridges below, one
// white summit above a sea of green. Seven stage sets are
// spread across the mountainside (jungle trail, rocky
// trail, equator crest, viewpoint, glacier remnant,
// crevasse, summit terrace); every set keeps BOTH heroes
// in frame and moving (format revision 29 Nov 2026).
// NO claim boards anywhere. Everything that should move
// does: clouds drift, jungle canopies sway, snow streams
// off the summit ridge, meltwater runs, an ice block
// calves, the last snow patch shrinks in the sun.
// Lighting is PARAMETER-DRIVEN (lights.ts) and identical
// in kind to the house pipeline: sky dome + fog + sun
// with shadow-mapped shade from lights.ts, plus a
// two-tone lambert (shade.ts) — flat colour bands, NO
// PBR sheen; gloss comes from painted highlight decals
// and the post chain, never from specular.
import * as T from "three";
import { ctex, rep, rng, cloudHD, grassHD, stoneHD, CLOUD_DAY } from "./paint";
import { LIGHTS, LOOK, type LightPreset, type LightName } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, clamp01, smooth, type ShotDef,
  PEAK_POS, GLACIER_C, CALVE_POS, CREV_C, TERRACE_C, SUMMIT_Y,
} from "./story";

export const loadKit = () => Promise.resolve({});

const V3 = (a: [number, number, number]) => new T.Vector3(a[0], a[1], a[2]);
const D2R = Math.PI / 180;

// ---------------- day sky dome ----------------
// The LOOK stops sampled by elevation (sampled into a
// canvas), a bright sun disc + halo painted high, long
// soft cloud wisps, fine grain. The dome follows the
// camera so the gradient stays glued to elevation.
const skyTexDay = (P: LightPreset, name: LightName) => {
  const S = LOOK[name].sky;
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 1024;
  const g = cv.getContext("2d")!;
  const colAt = (el: number) => {
    for (let i = 1; i < S.e.length; i++) if (el <= S.e[i]) {
      const u = smooth((el - S.e[i - 1]) / (S.e[i] - S.e[i - 1]));
      const a = new T.Color(untone(S.c[i - 1])), b = new T.Color(untone(S.c[i]));
      return `#${a.lerp(b, u).getHexString()}`;
    }
    return "#" + untone(S.c[S.c.length - 1]).getHexString();
  };
  for (let y = 0; y < 1024; y++) {
    const el = (y / 1023) * 95 - 8;
    g.fillStyle = colAt(el); g.fillRect(0, 1023 - y, 1024, 1);
  }
  const azR = P.az * D2R;
  const sx = ((azR / (2 * Math.PI)) % 1) * 1024, sy = 1024 - ((P.el + 8) / 95) * 1024;
  const halo = g.createRadialGradient(sx, sy, 4, sx, sy, 190);
  halo.addColorStop(0, "rgba(255,250,230,0.95)"); halo.addColorStop(0.25, "rgba(255,244,205,0.5)"); halo.addColorStop(1, "rgba(255,244,205,0)");
  g.fillStyle = halo; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#fffdf4"; g.beginPath(); g.arc(sx, sy, 17, 0, 7); g.fill();
  const r = rng(41);
  g.globalAlpha = 0.10; g.fillStyle = "#ffffff";
  for (let i = 0; i < 46; i++) { const y = 60 + r() * 420; g.beginPath(); g.ellipse(r() * 1024, y, 90 + r() * 190, 5 + r() * 9, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const img = g.getImageData(0, 0, 1024, 1024), d = img.data, rr = rng(7);
  for (let i = 0; i < d.length; i += 4) { const n = (rr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
  return t;
};

// ---------------- local painted textures ----------------
/** Exposed mountain rock: warm grey strata bands, cracks,
 *  speckle — layered, never a flat fill. */
const rockTex = rep(ctex("rock", 512, 512, (g) => { const W = 512, H = 512;
  g.fillStyle = "#8d8578"; g.fillRect(0, 0, W, H);
  const r = rng(23);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${90 + r() * 60 | 0},${84 + r() * 52 | 0},${70 + r() * 44 | 0},${0.16 + r() * 0.2})`;
    const y = r() * H; g.fillRect(0, y, W, 6 + r() * 30);
  }
  g.strokeStyle = "rgba(52,48,44,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 60; y += r() * 44; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${40 + r() * 190 | 0},${38 + r() * 170 | 0},${34 + r() * 140 | 0},${0.05 + r() * 0.13})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
  g.fillStyle = "rgba(255,250,238,0.10)";
  for (let i = 0; i < 12; i++) { g.fillRect(r() * W, r() * H * 0.4, 20 + r() * 60, 3 + r() * 5); }
}), 3, 3);
/** Permanent snow: warm white with blue shadow drifts and
 *  sun sparkle — layered, glossy in the light. */
const snowTex = rep(ctex("snow", 512, 512, (g) => { const W = 512, H = 512;
  g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, W, H);
  const r = rng(31);
  for (let i = 0; i < 34; i++) {
    g.fillStyle = `rgba(168,198,238,${0.10 + r() * 0.16})`;
    g.beginPath(); g.ellipse(r() * W, r() * H, 30 + r() * 90, 8 + r() * 20, r() * 0.6 - 0.3, 0, 7); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 300; i++) { g.fillRect(r() * W, r() * H, 2, 2); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(190,214,246,${0.05 + r() * 0.1})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
}), 2, 2);
/** Glacier ice: pale cyan-white, crevasse crack lines,
 *  melt sheen streaks. */
const iceTex = rep(ctex("ice", 512, 512, (g) => { const W = 512, H = 512;
  g.fillStyle = "#dceef8"; g.fillRect(0, 0, W, H);
  const r = rng(53);
  for (let i = 0; i < 22; i++) {
    g.fillStyle = `rgba(140,190,228,${0.10 + r() * 0.18})`;
    g.beginPath(); g.ellipse(r() * W, r() * H, 26 + r() * 80, 10 + r() * 26, r() * 0.8 - 0.4, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(70,130,180,0.5)"; g.lineWidth = 2.4;
  for (let i = 0; i < 16; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 26; i++) { g.fillRect(r() * W, r() * H, 14 + r() * 44, 2 + r() * 3); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.12})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
}), 2, 2);
/** A jungle dirt trail: packed red-brown earth, stones,
 *  leaf flecks. */
const dirtTex = rep(ctex("dirt", 512, 512, (g) => { const W = 512, H = 512;
  g.fillStyle = "#9a6b44"; g.fillRect(0, 0, W, H);
  const r = rng(67);
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(${90 + r() * 120 | 0},${60 + r() * 84 | 0},${34 + r() * 50 | 0},${0.08 + r() * 0.16})`; g.fillRect(r() * W, r() * H, 1 + r() * 4, 1 + r() * 3); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(140,138,128,${0.3 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "rgba(96,138,60,0.35)";
  for (let i = 0; i < 130; i++) { g.fillRect(r() * W, r() * H, 2 + r() * 5, 1 + r() * 2); }
}), 3, 3);
/** Meltwater stream surface: bright glacial blue with
 *  white run lines — scrolled in update(). */
const streamTex = rep(ctex("stream", 256, 256, (g) => { const W = 256, H = 256;
  g.fillStyle = "#57b6d9"; g.fillRect(0, 0, W, H);
  const r = rng(71);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { g.beginPath(); const x = r() * W; g.moveTo(x, r() * H); g.lineTo(x + (r() - 0.5) * 14, r() * H + 40); g.stroke(); }
  g.fillStyle = "rgba(190,232,248,0.4)";
  for (let i = 0; i < 200; i++) { g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
}), 1, 3);
/** A tiny distant bird: two ink arcs. */
const birdTex = ctex("bird", 128, 64, (g) => {
  g.strokeStyle = "rgba(30,38,52,0.9)"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.arc(34, 40, 24, -2.6, -0.7); g.stroke();
  g.beginPath(); g.arc(94, 40, 24, -2.45, -0.55); g.stroke();
});

const lam2 = (
  map: T.Texture | null, color: string,
  o: { rx?: number; ry?: number; rough?: number; metal?: number; flat?: boolean; fs?: boolean } = {},
) => twoTone(new T.MeshLambertMaterial({
  ...(map ? { map: rep(map, o.rx ?? 1, o.ry ?? 1) } : {}),
  color,
}));

// glossy painted highlight decal: a soft white sheen card
const sheenTex = ctex("sheen", 256, 256, (g) => { const W = 256, H = 256;
  const gr = g.createRadialGradient(W * 0.5, H * 0.42, 6, W * 0.5, H * 0.5, W * 0.55);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
});

export class World {
  group = new T.Group();
  root = this.group;
  private pool = new Pool();
  private sky!: T.Mesh;
  private sun!: T.DirectionalLight;
  private hemi!: T.HemisphereLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private clouds: { s: T.Sprite; v: number; bx: number; by: number; bz: number }[] = [];
  private swayers: T.Group[] = [];
  private plumes: { s: T.Sprite; ph: number }[] = [];
  private birds: { s: T.Sprite; v: number; ph: number }[] = [];
  private calve!: T.Mesh;
  private snowPatch!: T.Mesh;
  private streamMat!: T.MeshLambertMaterial;
  private fog = new T.Fog(0xb8d0ec, 40, 480);
  private sunCache = new Map<number, T.Vector3>();
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }

  constructor(_kit: unknown) {
    const P = LIGHTS.day;
    const r = rng(97);

    // sky dome (follows the camera)
    this.sky = new T.Mesh(
      new T.SphereGeometry(600, 32, 16),
      new T.MeshBasicMaterial({ map: skyTexDay(P, "day"), side: T.BackSide, fog: false, depthWrite: false }),
    );
    this.sky.renderOrder = -10; this.sky.frustumCulled = false;
    this.group.add(this.sky);

    // lights (values driven per-frame from lights.ts)
    this.hemi = new T.HemisphereLight(new T.Color(P.sky), new T.Color(P.ground), P.hemiI);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(new T.Color(P.sunCol), P.sunI);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 300;
    this.sun.shadow.bias = P.bias; this.sun.shadow.normalBias = P.normalBias;
    this.group.add(this.sun, this.sun.target);
    this.rim = new T.DirectionalLight(0xcfe2ff, 0.5);
    this.group.add(this.rim, this.rim.target);
    this.bounce = new T.PointLight(0xfff2dd, 12, 30, 1.6);
    this.group.add(this.bounce);

    // drifting layered clouds (day palette)
    for (let i = 0; i < 9; i++) {
      const m = new T.SpriteMaterial({ map: cloudHD(300 + i * 17, CLOUD_DAY), transparent: true, opacity: 0.92, depthWrite: false, fog: false });
      const s = new T.Sprite(m);
      const sc2 = 34 + r() * 30;
      s.scale.set(sc2, sc2 * 0.34, 1);
      s.position.set(-170 + r() * 340, 26 + r() * 30, -150 - r() * 130);
      s.renderOrder = -9;
      this.group.add(s);
      this.clouds.push({ s, v: 0.25 + r() * 0.5, bx: s.position.x, by: s.position.y, bz: s.position.z });
    }

    // distant birds crossing the bright sky
    for (let i = 0; i < 3; i++) {
      const m = new T.SpriteMaterial({ map: birdTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
      const s = new T.Sprite(m);
      s.scale.set(3.2, 1.6, 1);
      s.position.set(-60 + i * 34, 20 + i * 2.5, -95 - i * 12);
      this.group.add(s);
      this.birds.push({ s, v: 1.1 + i * 0.35, ph: i * 1.7 });
    }

    this.buildMountain(r);
    this.buildJungle(r);
    this.buildSets(r);
  }

  // ---------------- the great pyramid + neighbours ----------------
  private buildMountain(r: () => number) {
    const [px, , pz] = PEAK_POS;
    const peak = new T.Group(); peak.position.set(px, 0, pz);
    const rock = lam2(rockTex, "#a89a86", { rx: 3, ry: 2, rough: 0.95 });
    const snow = lam2(snowTex, "#ffffff", { rx: 2, ry: 2, rough: 0.6 });
    const body = new T.Mesh(new T.ConeGeometry(30, 36, 7), rock);
    body.position.y = 18; body.rotation.y = 0.22; body.castShadow = true; body.receiveShadow = true;
    peak.add(body);
    const cap = new T.Mesh(new T.ConeGeometry(13.9, 16.5, 7), snow);
    cap.position.y = 28.2; cap.rotation.y = 0.22; cap.castShadow = true;
    peak.add(cap);
    // glacier tongue spilling down the front slope
    const tongue = new T.Mesh(new T.SphereGeometry(1, 20, 14), lam2(iceTex, "#eef7ff", { rx: 2, ry: 1, rough: 0.45 }));
    tongue.scale.set(9.5, 2.1, 14); tongue.position.set(1.5, 12.6, 17.5); tongue.rotation.x = -0.62;
    peak.add(tongue);
    // snow patches clinging to the slopes
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + r() * 0.5, h = 15 + r() * 9;
      const rad = 30 * (1 - h / 36) * 0.99;
      const p = new T.Mesh(new T.SphereGeometry(1, 12, 8), snow);
      p.scale.set(3.4 + r() * 3.4, 0.8 + r() * 0.6, 2.6 + r() * 2.4);
      p.position.set(Math.sin(a) * rad, h, Math.cos(a) * rad);
      p.lookAt(0, h + 6, 0);
      peak.add(p);
    }
    // glossy sheen card on the sunlit snow cap
    const sheen = new T.Mesh(new T.PlaneGeometry(15, 9),
      new T.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
    sheen.position.set(3.5, 29.5, 9.5); sheen.rotation.set(-0.5, 0.25, 0);
    peak.add(sheen);
    this.group.add(peak);
    // snow streaming off the summit ridge (animated)
    for (let i = 0; i < 3; i++) {
      const m = new T.SpriteMaterial({ map: cloudHD(700 + i * 31, CLOUD_DAY), transparent: true, opacity: 0.5, depthWrite: false, fog: false });
      const s = new T.Sprite(m);
      s.scale.set(11 + i * 3, 3.2 + i * 0.7, 1);
      s.position.set(px + 2 + i * 2.4, 35.4 - i * 0.8, pz + 3 - i * 1.5);
      this.group.add(s);
      this.plumes.push({ s, ph: i * 2.1 });
    }
    // neighbouring peaks with small snow caps
    const neighbours: [number, number, number, number][] = [[-42, -84, 23, 25], [38, -88, 27, 28], [-14, -102, 34, 30], [20, -104, 30, 26]];
    for (const [nx, nz, nr, nh] of neighbours) {
      const g = new T.Group(); g.position.set(nx, 0, nz);
      const b = new T.Mesh(new T.ConeGeometry(nr, nh, 7), lam2(rockTex, "#9a8d7a", { rx: 3, ry: 2, rough: 0.95 }));
      b.position.y = nh / 2; b.rotation.y = r() * 1.2; b.castShadow = true;
      g.add(b);
      const cp = new T.Mesh(new T.ConeGeometry(nr * 0.34, nh * 0.36, 7), snow);
      cp.position.y = nh * 0.82; cp.rotation.y = b.rotation.y;
      g.add(cp);
      this.group.add(g);
    }
    // far ridge silhouettes
    for (const [rx, rz, rw] of [[-70, -70, 60], [74, -64, 66], [0, -118, 130]] as const) {
      const m = new T.Mesh(new T.SphereGeometry(1, 18, 12), lam2(rockTex, "#8b9a86", { rough: 1 }));
      m.scale.set(rw, 13 + r() * 6, 18); m.position.set(rx, -2, rz);
      this.group.add(m);
    }
    // the shoulder ridge behind the summit terrace (shot 7 backdrop)
    const shoulder = new T.Mesh(new T.SphereGeometry(1, 20, 14), lam2(rockTex, "#a2947e", { rx: 4, ry: 2, rough: 0.95 }));
    shoulder.scale.set(30, 10.5, 13); shoulder.position.set(0, 1.5, -52);
    this.group.add(shoulder);
    const shoulderSnow = new T.Mesh(new T.SphereGeometry(1, 16, 10), snow);
    shoulderSnow.scale.set(16, 3.4, 8); shoulderSnow.position.set(-3, 9.6, -51);
    this.group.add(shoulderSnow);
  }

  // ---------------- jungle valley ----------------
  private makeTree(r: () => number, s = 1): T.Group {
    const g = new T.Group();
    const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.22 * s, 1.7 * s, 7), lam2(null, "#6e4f30", { rough: 1 }));
    trunk.position.y = 0.85 * s; trunk.castShadow = true;
    g.add(trunk);
    const greens = ["#3f7a34", "#4c8a3c", "#5da047"];
    for (let i = 0; i < 3; i++) {
      const c = new T.Mesh(new T.SphereGeometry((1.15 - i * 0.22) * s, 12, 9), lam2(grassHD(), greens[i], { rx: 2, ry: 2, rough: 1 }));
      c.scale.y = 0.78;
      c.position.set((r() - 0.5) * 0.7 * s, (1.9 + i * 0.55) * s, (r() - 0.5) * 0.7 * s);
      c.castShadow = true;
      g.add(c);
    }
    return g;
  }
  private buildJungle(r: () => number) {
    // valley floor
    const floor = new T.Mesh(new T.CircleGeometry(170, 40), lam2(grassHD(), "#69a34e", { rx: 30, ry: 30, rough: 1 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.08, -25); floor.receiveShadow = true;
    this.group.add(floor);
    // the canopy sea: layered green blobs, densest in the
    // viewpoint's panorama (shot 4) and around the trail
    const greens = ["#41763a", "#4f8a42", "#5f9c4c", "#386b31"];
    for (let i = 0; i < 52; i++) {
      const inPanorama = i < 26;
      const x = inPanorama ? -58 + r() * 62 : -52 + r() * 108;
      const z = inPanorama ? -6 - r() * 30 : 6 - r() * 44;
      if (!inPanorama && Math.abs(x) < 8 && z > -2 && z < 12) continue; // keep set A clear
      if (Math.abs(x + 24) < 7 && Math.abs(z - 15) < 7) continue; // keep set D clear
      if (Math.abs(x + 25) < 7 && z > -8 && z < 5) continue; // keep shot-2 sightline clear
      if (Math.abs(x - 26) < 7 && z > -5 && z < 7) continue; // keep shot-3 sightline clear
      if (Math.abs(x - 25) < 7 && z > -22 && z < -11) continue; // keep shot-5 sightline clear
      if (Math.abs(x + 22) < 7 && z > -26 && z < -14) continue; // keep shot-6 sightline clear
      const s = 2.6 + r() * 3.6;
      const cy = 0.4 + r() * 1.1;
      if (Math.abs(x + 22) < 9 && z > -27 && z < -13) continue; // widened shot-6 guard (after draws: seeded stream identical, only edge blobs drop)
      const c = new T.Mesh(new T.SphereGeometry(1, 12, 9), lam2(grassHD(), greens[i % 4], { rx: 2, ry: 2, rough: 1 }));
      c.scale.set(s, s * 0.52, s * 0.8);
      c.position.set(x, cy, z);
      c.castShadow = true; c.receiveShadow = true;
      const wrap = new T.Group(); wrap.position.copy(c.position); c.position.set(0, 0, 0); wrap.add(c);
      this.group.add(wrap); this.swayers.push(wrap);
    }
    // hero trees near the trail + viewpoint (layered crowns, swaying)
    const treeSpots: [number, number, number][] = [
      [-4.6, 7.5, 1.15], [5.4, 1.8, 1.3], [-5.8, 0.5, 0.95], [4.8, 10.5, 1.05], [-3.4, 12.8, 1.2],
      [-28.5, 11.5, 1.1], [-20.2, 19.5, 1.25], [-29.8, 19.8, 0.9], [8.5, -6, 1.1], [-9.5, -4, 1.0],
    ];
    for (const [tx, tz, ts] of treeSpots) {
      const t = this.makeTree(r, ts); t.position.set(tx, 0, tz); t.rotation.y = r() * 3;
      this.group.add(t); this.swayers.push(t);
    }
  }

  // ---------------- the seven stage sets ----------------
  private buildSets(r: () => number) {
    const stone = lam2(stoneHD(), "#a79c8c", { rx: 3, ry: 3, rough: 0.95 });
    const rock = lam2(rockTex, "#a89a86", { rx: 2, ry: 2, rough: 0.95 });
    const snow = lam2(snowTex, "#ffffff", { rx: 2, ry: 2, rough: 0.6 });
    const ice = lam2(iceTex, "#eef7ff", { rx: 2, ry: 2, rough: 0.45 });
    const scatterRocks = (cx: number, cz: number, rad: number, n: number, y = 0) => {
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(new T.DodecahedronGeometry(0.3 + r() * 0.65), rock);
        m.position.set(cx + (r() - 0.5) * 2 * rad, y + 0.12 + r() * 0.2, cz + (r() - 0.5) * 2 * rad);
        m.rotation.set(r() * 3, r() * 3, r() * 3);
        m.castShadow = true; m.receiveShadow = true;
        this.group.add(m);
      }
    };

    // SET A — jungle trail clearing (shot 1): dirt patch + path
    const clearing = new T.Mesh(new T.CircleGeometry(6.8, 26), lam2(dirtTex, "#b98a5c", { rx: 3, ry: 3, rough: 1 }));
    clearing.rotation.x = -Math.PI / 2; clearing.position.set(0.6, 0.012, 4.6); clearing.receiveShadow = true;
    this.group.add(clearing);
    const path = new T.Mesh(new T.BoxGeometry(2.4, 0.04, 11), lam2(dirtTex, "#c49a68", { rx: 1, ry: 4, rough: 1 }));
    path.position.set(0.7, 0.01, 9.5); path.receiveShadow = true;
    this.group.add(path);
    scatterRocks(-3.4, 6.4, 1.6, 4); scatterRocks(4.4, 8.6, 1.4, 3);

    // SET B — rocky trail (shot 2): stone platform + boulders
    const trail = new T.Mesh(new T.BoxGeometry(11.5, 1, 10.5), stone);
    trail.position.set(-26, -0.5, -6); trail.receiveShadow = true; trail.castShadow = true;
    this.group.add(trail);
    scatterRocks(-28.6, -8.6, 2.2, 6); scatterRocks(-23.2, -3.2, 1.8, 5);
    const flagRock = new T.Mesh(new T.SphereGeometry(1, 12, 9), rock);
    flagRock.scale.set(0.85, 0.42, 0.78); flagRock.position.set(-24.45, 0.02, -6.55);
    flagRock.castShadow = true; flagRock.receiveShadow = true;
    this.group.add(flagRock);

    // SET C — equator crest (shot 3): grass left, snow right
    const crest = new T.Mesh(new T.BoxGeometry(20, 1, 10), stone);
    crest.position.set(26.1, -0.5, -3.5); crest.receiveShadow = true;
    this.group.add(crest);
    const crestGrass = new T.Mesh(new T.BoxGeometry(9.7, 0.07, 9.7), lam2(grassHD(), "#6fae52", { rx: 4, ry: 4, rough: 1 }));
    crestGrass.position.set(21.25, 0.03, -3.5); crestGrass.receiveShadow = true;
    this.group.add(crestGrass);
    const crestSnow = new T.Mesh(new T.BoxGeometry(9.7, 0.07, 9.7), snow);
    crestSnow.position.set(30.95, 0.03, -3.5); crestSnow.receiveShadow = true;
    this.group.add(crestSnow);
    const slopeG = new T.Mesh(new T.BoxGeometry(16, 1.2, 12), lam2(grassHD(), "#5c9a48", { rx: 5, ry: 4, rough: 1 }));
    slopeG.position.set(15.5, -1.6, -13); slopeG.rotation.z = 0.16;
    this.group.add(slopeG);
    const slopeS = new T.Mesh(new T.BoxGeometry(16, 1.2, 12), snow);
    slopeS.position.set(37, -1.6, -13); slopeS.rotation.z = -0.16;
    this.group.add(slopeS);
    const pine1 = this.makeTree(r, 0.9); pine1.position.set(20.2, 0, -7.6); this.group.add(pine1); this.swayers.push(pine1);
    const pine2 = this.makeTree(r, 0.75); pine2.position.set(22.6, 0, -0.6); this.group.add(pine2); this.swayers.push(pine2);
    scatterRocks(31.8, -6.8, 1.6, 4);

    // SET D — viewpoint outcrop (shot 4)
    const outcrop = new T.Mesh(new T.CylinderGeometry(4.7, 5.4, 1.1, 18), stone);
    outcrop.position.set(-24, -0.55, 15.5); outcrop.receiveShadow = true; outcrop.castShadow = true;
    this.group.add(outcrop);
    scatterRocks(-27.2, 13.2, 1.2, 3); scatterRocks(-21.2, 18.2, 1.1, 3);

    // SET E — glacier remnant (shot 5): rock apron, ice
    // slab, meltwater stream, the calving block
    const [gx, , gz] = GLACIER_C;
    const apron = new T.Mesh(new T.BoxGeometry(17, 0.8, 14), rock);
    apron.position.set(gx, -0.4, gz); apron.receiveShadow = true;
    this.group.add(apron);
    const slab = new T.Mesh(new T.BoxGeometry(11, 0.56, 8.5), ice);
    slab.position.set(gx, -0.22, gz); slab.receiveShadow = true; slab.castShadow = true;
    this.group.add(slab);
    this.streamMat = lam2(streamTex, "#7cc4e4", { rx: 1, ry: 3, rough: 0.35 }) as T.MeshLambertMaterial;
    const stream = new T.Mesh(new T.PlaneGeometry(2.4, 8.6), this.streamMat);
    stream.rotation.x = -Math.PI / 2; stream.rotation.z = 0.1;
    stream.position.set(23.1, 0.025, -15.4);
    this.group.add(stream);
    this.calve = new T.Mesh(new T.BoxGeometry(1.7, 1.5, 1.5), ice);
    this.calve.position.set(CALVE_POS[0], 0.81, CALVE_POS[2]);
    this.calve.castShadow = true;
    this.group.add(this.calve);
    scatterRocks(19.6, -25.8, 1.8, 5); scatterRocks(28.8, -20.4, 1.7, 4);

    // SET F — crevasse (shot 6): two ice boxes with a
    // slot between them (gap z -25.3..-23.7), blue walls,
    // a standing ledge inside, and the hero's rope
    const [cx, , cz] = CREV_C;
    const iceNear = new T.Mesh(new T.BoxGeometry(13, 0.5, 4.5), ice);
    iceNear.position.set(cx, -0.19, -21.45); iceNear.receiveShadow = true; iceNear.castShadow = true;
    this.group.add(iceNear);
    const iceFar = new T.Mesh(new T.BoxGeometry(13, 0.5, 3.9), ice);
    iceFar.position.set(cx, -0.19, -27.25); iceFar.receiveShadow = true; iceFar.castShadow = true;
    this.group.add(iceFar);
    const wallMat = lam2(iceTex, "#a9cdec", { rx: 2, ry: 1, rough: 0.5 });
    for (const wz of [-23.79, -25.21]) {
      const w = new T.Mesh(new T.BoxGeometry(13, 1.95, 0.18), wallMat);
      w.position.set(cx, -0.92, wz);
      this.group.add(w);
    }
    const slotFloor = new T.Mesh(new T.BoxGeometry(13, 0.1, 1.6), wallMat);
    slotFloor.position.set(cx, -1.88, -24.5);
    this.group.add(slotFloor);
    const ledge = new T.Mesh(new T.BoxGeometry(2.6, 0.12, 1.5), ice);
    ledge.position.set(cx, -1.51, -24.5);
    this.group.add(ledge);
    const ropeFrom = new T.Vector3(-22.9, 2.72, -22.9), ropeTo = new T.Vector3(-22.3, 0.3, -24.5);
    const ropeDir = ropeTo.clone().sub(ropeFrom), ropeLen = ropeDir.length();
    const rope = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, ropeLen, 6), lam2(null, "#c8a06a", { rough: 1 }));
    rope.position.copy(ropeFrom).addScaledVector(ropeDir, 0.5);
    rope.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), ropeDir.normalize());
    this.group.add(rope);
    const coil = new T.Mesh(new T.TorusGeometry(0.32, 0.07, 8, 18), lam2(null, "#c8a06a", { rough: 1 }));
    coil.rotation.x = Math.PI / 2; coil.position.set(-23.6, 0.1, -22.3);
    this.group.add(coil);

    // SET G — summit terrace (shot 7): rock platform, a
    // rim of boulders, and the LAST patch of snow
    const [tx, , tz] = TERRACE_C;
    const terrace = new T.Mesh(new T.CylinderGeometry(5.6, 6.4, 1.2, 20), stone);
    terrace.position.set(tx, SUMMIT_Y - 0.6, tz - 0.2); terrace.receiveShadow = true; terrace.castShadow = true;
    this.group.add(terrace);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4;
      const m = new T.Mesh(new T.DodecahedronGeometry(0.5 + r() * 0.5), rock);
      m.position.set(tx + Math.sin(a) * 5.1, SUMMIT_Y + 0.15, tz - 0.2 + Math.cos(a) * 5.1);
      m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = true;
      this.group.add(m);
    }
    this.snowPatch = new T.Mesh(new T.CircleGeometry(2.6, 24), snow);
    this.snowPatch.rotation.x = -Math.PI / 2;
    this.snowPatch.position.set(tx, SUMMIT_Y + 0.04, tz);
    this.snowPatch.receiveShadow = true;
    this.group.add(this.snowPatch);
    const mound = new T.Mesh(new T.SphereGeometry(1, 12, 8), snow);
    mound.scale.set(1.6, 0.5, 1.3); mound.position.set(tx - 2.2, SUMMIT_Y + 0.1, tz + 1.6);
    this.group.add(mound);
  }

  private shotSun(id: number, s: ShotDef, Lp: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = T.MathUtils.degToRad(Lp.az), el = T.MathUtils.degToRad(Lp.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new T.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    v.y = Math.max(v.y, 0.34);
    v.normalize();
    this.sunCache.set(id, v);
    return v;
  }

  update(id: number, f: number, cam: T.PerspectiveCamera, scene: T.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tt = s.tau(t), Lp = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = new T.Vector3(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = T.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = Lp.bias; this.sun.shadow.normalBias = Lp.normalBias * (Rr / 12);
    this.rim.position.set(focus.x - 55, focus.y + 34, focus.z - 75);
    this.rim.target.position.copy(focus);
    this.rim.intensity = 0.35;
    TONE.uLitCol.value.set(...Lp.lit); TONE.uShadeCol.value.set(...Lp.shade); TONE.uShadeLift.value.set(...Lp.lift);
    TONE.uLambert.value = Lp.lambert; TONE.uSideK.value = Lp.sideK; TONE.uTerm.value = Lp.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...Lp.charTint); CHAR.uCharShade.value = Lp.charShade; CHAR.uGrad.value = Lp.charGrad;
    CHAR.uBodyGrad.value = Lp.bodyGrad; CHAR.uSideTint.value.set(...Lp.sideTint);
    untone(Lp.fog, this.fog.color);
    this.fog.near = Lp.fogNear * 1.6; this.fog.far = Lp.fogFar * 1.6;
    scene.fog = this.fog; scene.background = null;
    this.sky.visible = true;
    this.sky.position.copy(cam.position);
    // ---- STANDAR GERAK: everything that should move, moves ----
    for (let i = 0; i < this.clouds.length; i++) {
      const cl = this.clouds[i];
      cl.s.position.x = cl.bx + ((tt * cl.v * 2.2) % 30);
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + i * 1.7) * 0.6;
    }
    this.swayers.forEach((g2, i) => {
      g2.rotation.z = Math.sin(tt * 0.85 + i * 1.31) * 0.016;
      g2.rotation.x = Math.cos(tt * 0.62 + i * 0.77) * 0.009;
    });
    for (const pl of this.plumes) {
      pl.s.position.x = PEAK_POS[0] + 4.5 + Math.sin(tt * 0.6 + pl.ph) * 1.8 + Math.sin(tt * 1.7 + pl.ph) * 0.5;
      (pl.s.material as T.SpriteMaterial).opacity = 0.38 + 0.18 * (0.5 + 0.5 * Math.sin(tt * 1.3 + pl.ph * 2));
    }
    for (const b of this.birds) {
      b.s.position.x = -75 + ((tt * b.v * 2.6 + b.ph * 37) % 160);
      b.s.position.y += Math.sin(tt * 2.2 + b.ph) * 0.004;
    }
    if (this.streamMat.map) this.streamMat.map.offset.y = -(tt * 0.45) % 1;
    // the calving block (shot 5): holds, then cracks off
    // and drops as the heroes leap back (cast mirrors it)
    {
      const s5 = SHOTS[4];
      const u5 = clamp01((tt - s5.a / FPS) / Math.max(0.01, (s5.b - s5.a) / FPS));
      const p = f < s5.a ? 0 : clamp01((u5 - 0.48) / 0.18);
      this.calve.position.y = 0.81 - p * p * 1.5;
      this.calve.position.z = CALVE_POS[2] + p * 0.95;
      this.calve.rotation.z = -p * 0.85;
      this.calve.rotation.x = p * 0.3;
    }
    // the last snow patch (shot 7) shrinks in the sun
    {
      const s7 = SHOTS[6];
      const u7 = clamp01((tt - s7.a / FPS) / Math.max(0.01, (s7.b - s7.a) / FPS));
      const k = f < s7.a ? 1 : 1 - 0.52 * smooth(clamp01((u7 - 0.45) / 0.5));
      this.snowPatch.scale.set(k, k, 1);
    }
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4);
    // ---------------- cast + effects ----------------
    const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const dir = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1);
    const st2 = stage(id, t, { pos: cam.position, right, dir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st2.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(p.pitch ?? 0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = true;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st2.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
