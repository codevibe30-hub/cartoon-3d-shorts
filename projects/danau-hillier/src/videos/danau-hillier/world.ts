// Lake Hillier as one three.js scene for the
// Hillier short — the SAMPLE style
// (mromidev/claude-animated-shorts): a GIANT
// bubblegum-PINK salt lake in bright Australian
// sun, its rippling surface running back to a
// green paperbark woodland, with a strip of BLUE
// ocean right beside it; a narrow sand strip
// between the two waters, a shore where the pink
// is bottle-tested, pink shallows alive with
// pigment microbes, and white salt-crust pans at
// the lake edge. Five stage sets along X: A the
// lake shore hook (also the swim + closing set),
// B the strip, C the bottle test, D the microbe
// shallows, E the salt pans. Every camera looks
// roughly -Z and the cast sprites act inside the
// 3D space. ALL water lies FLAT (y <= 0.1): no
// plane ever pokes above its set's silhouette.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, LAKE_A, MICRO_D, SALT_E } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// bright-day sky dome texture (house pattern)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky), hor = untone(Lp.hor);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${hor.clone().lerp(top, 0.45).getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};

// pale warm sand: soft drifts, shell flecks
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#ecd9ae"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = ["#e2c892", "#f6e8c2", "#dcc48e", "#efe0b4"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 84, 16 + r() * 48, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(255,252,240,${0.3 + r() * 0.5})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(168,138,92,${0.12 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// PINK water: bubblegum base, lighter + deeper
// streaks running horizontally, sparkle flecks —
// the texture SCROLLS in update() so the surface
// ripples and drifts
const pinkTex = (key: string, base: string, cols: string[]) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = cols[(r() * cols.length) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 40 + r() * 110, 6 + r() * 16, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 46; i++) { // ripple streaks
    g.fillStyle = `rgba(255,235,246,${0.10 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 30 + r() * 90, 2 + r() * 3);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.35})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
});
// BLUE ocean water: deep blue base, foam-flecked
// streaks — scrolls against the pink
const oceanTex = () => ctex("oceanHD", 512, 512, (g, r) => {
  g.fillStyle = "#2e7cc4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = ["#2a6fb4", "#3a8ad2", "#2565a5", "#4a97d9"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 40 + r() * 110, 6 + r() * 16, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 60; i++) { // foam streaks
    g.fillStyle = `rgba(240,250,255,${0.12 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 24 + r() * 80, 2 + r() * 3);
  }
  for (let i = 0; i < 380; i++) {
    g.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
});
// eucalyptus/paperbark canopy: layered greens
const leafTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#4d7d3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 130; i++) {
    g.fillStyle = ["#5d8f45", "#3f6d30", "#6fa352", "#548541", "#7fae60"][(r() * 5) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 44, 10 + r() * 30, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(230,245,200,${0.08 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
});
// paperbark trunk: cream with peeling strips
const barkTex = () => ctex("barkHD", 256, 512, (g, r) => {
  g.fillStyle = "#e6dcc4"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#d9cbae", "#f2ead6", "#cdbb96"][(r() * 3) | 0];
    g.fillRect(r() * 200, r() * 512, 8 + r() * 30, 30 + r() * 90);
  }
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(150,128,92,${0.25 + r() * 0.3})`;
    g.lineWidth = 1.5 + r() * 2;
    const x = r() * 256;
    g.beginPath(); g.moveTo(x, r() * 200); g.lineTo(x + (r() - 0.5) * 20, 200 + r() * 300); g.stroke();
  }
});
// salt crust: white, grey crack web, glitter
const saltTex = () => ctex("saltHD", 512, 512, (g, r) => {
  g.fillStyle = "#f4f1e6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#eae6d6", "#faf8f0", "#e2ddca"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 70, 14 + r() * 44, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 34; i++) { // crack web
    g.strokeStyle = `rgba(140,132,112,${0.3 + r() * 0.3})`;
    g.lineWidth = 1.5 + r() * 2;
    g.beginPath();
    let x = r() * 512, y = r() * 512;
    g.moveTo(x, y);
    for (let s = 0; s < 4; s++) { x += (r() - 0.5) * 110; y += (r() - 0.5) * 110; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 600; i++) {
    g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteTex = () => ctex("moteDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,240,248,0.7)"); gr.addColorStop(1, "rgba(255,240,248,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Bird = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xdfe8ee, 40, 520);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: { s: T.Sprite; vx: number }[] = [];
  private puffs: Puff[] = [];
  private birds: Bird[] = [];
  private waterMaps: { map: T.Texture; sx: number; sy: number }[] = [];
  private lakeMats: T.Material[] = [];   // pink overlay shimmer
  private foamMats: T.Material[] = [];   // ocean foam flicker
  private trees: { g: T.Group; ph: number }[] = [];
  private microbes!: T.Points;           // set D pigment motes
  private motePts!: T.Points;
  private motePos!: Float32Array;
  private moteSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const sand = lam2(rep(sandTex(), 42, 42), "#ffffff", { rough: 1 });
    const pinkBase = pinkTex("pinkA", "#ef6fae", ["#e85f9f", "#f784bc", "#e2549a", "#f48fb8"]);
    const pinkLite = pinkTex("pinkB", "#f78fb8", ["#f79ec2", "#f68ab0", "#f9a8c8", "#f384b2"]);
    const oceanBase = oceanTex();
    const leafM = lam2(rep(leafTex("leafA"), 2, 2), "#ffffff", { rough: 1 });
    const leafM2 = lam2(rep(leafTex("leafB"), 2, 2), "#eef4e2", { rough: 1 });
    const barkM = lam2(rep(barkTex(), 1, 2), "#ffffff", { rough: 1 });
    const saltM = lam2(rep(saltTex(), 8, 4), "#ffffff", { rough: 1 });
    const saltFlatM = lam2(null, "#f7f4ea", { rough: 1 });
    const woodM = lam2(null, "#8a6a48", { rough: 1 });
    const darkM = lam2(null, "#2c343c", { rough: 1 });

    // sky dome (follows the camera in update)
    const lp0 = LIGHTS.day;
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(lp0, "day"), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights
    this.hemi = new T.HemisphereLight(0xcfe4ff, 0x8fa3c0, 0.85);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff2d8, 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xbfd9ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xeaf4ff, 0.3, 30, 1.6);
    this.group.add(this.bounce);

    // the sand: one huge warm disc under everything
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), sand);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);

    // ---------- water builders ----------
    // A flat water sheet: base plane + a lighter
    // overlay plane scrolling the other way. Both
    // lie at y <= 0.1 — flat on the ground plane,
    // never poking above any silhouette.
    const makeWater = (cx: number, cz: number, w: number, d: number, kind: "pink" | "ocean", yBase = 0.05) => {
      const base = kind === "pink" ? pinkBase : oceanBase;
      const m1 = base.clone(); m1.repeat.set(Math.max(2, w / 14), Math.max(2, d / 14)); m1.needsUpdate = true;
      const p1 = new T.Mesh(new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({ map: m1, transparent: true, opacity: 0.96, depthWrite: false, fog: false }));
      p1.rotation.x = -Math.PI / 2;
      p1.position.set(cx, yBase, cz);
      this.group.add(p1);
      this.waterMaps.push({ map: m1, sx: kind === "pink" ? 0.011 : -0.017, sy: 0.004 });
      const lite = kind === "pink" ? pinkLite : oceanBase;
      const m2 = lite.clone(); m2.repeat.set(Math.max(2, w / 10), Math.max(2, d / 10)); m2.needsUpdate = true;
      const p2 = new T.Mesh(new T.PlaneGeometry(w * 0.94, d * 0.9),
        new T.MeshBasicMaterial({ map: m2, transparent: true, opacity: kind === "pink" ? 0.5 : 0.35, depthWrite: false, fog: false }));
      p2.rotation.x = -Math.PI / 2;
      p2.position.set(cx, yBase + 0.03, cz);
      this.group.add(p2);
      this.waterMaps.push({ map: m2, sx: kind === "pink" ? -0.007 : 0.009, sy: -0.003 });
      if (kind === "pink") this.lakeMats.push(p2.material as T.Material);
      return p1;
    };
    // a foam lace along an ocean front edge
    const makeFoam = (cx: number, cz: number, w: number) => {
      const fm = new T.MeshBasicMaterial({ map: puffTex(), transparent: true, opacity: 0.5, depthWrite: false, fog: false, color: new T.Color("#ffffff") });
      const f = new T.Mesh(new T.PlaneGeometry(w, 1.5), fm);
      f.rotation.x = -Math.PI / 2;
      f.position.set(cx, 0.09, cz);
      this.group.add(f);
      this.foamMats.push(fm);
    };
    // a paperbark tree: pale trunk + layered
    // canopy blobs; the whole tree sways gently
    const makeTree = (x: number, z: number, s: number) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.22 * s, 0.34 * s, 3.4 * s, 7), barkM);
      trunk.position.set(0, 1.7 * s, 0);
      trunk.castShadow = true;
      g.add(trunk);
      const blobs = 3 + Math.floor(r() * 2);
      for (let i = 0; i < blobs; i++) {
        const b = new T.Mesh(new T.SphereGeometry((1.5 + r() * 0.9) * s, 10, 8), i % 2 ? leafM : leafM2);
        b.position.set((r() - 0.5) * 2.2 * s, (3.6 + r() * 1.3) * s, (r() - 0.5) * 2.2 * s);
        b.scale.y = 0.72;
        b.castShadow = true;
        g.add(b);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      this.trees.push({ g, ph: r() * 6.28 });
      return g;
    };
    const treeRow = (cx: number, cz: number, x0: number, x1: number, step: number, s = 1) => {
      for (let x = x0; x <= x1; x += step) {
        if (Math.abs(x - cx) < 5.5) continue; // keep the camera corridor open
        makeTree(x + (r() - 0.5) * 1.6, cz + (r() - 0.5) * 2.4, s * (0.85 + r() * 0.5));
      }
    };
    const bush = (x: number, z: number, s: number) => {
      const b = new T.Mesh(new T.SphereGeometry(1.1 * s, 9, 7), r() < 0.5 ? leafM : leafM2);
      b.position.set(x, 0.55 * s, z);
      b.scale.y = 0.62;
      b.castShadow = true;
      this.group.add(b);
    };

    // ---------- set A: the lake shore ----------
    makeWater(LAKE_A[0], LAKE_A[2] - 2, 76, 30, "pink");            // the great pink lake, z -36..-6
    makeWater(0, -58, 170, 16, "ocean");                             // the blue ocean band at the horizon
    makeFoam(0, -49.6, 150);
    treeRow(0, -41, -36, 36, 5.5, 1.15);                             // the woodland across the lake
    makeTree(-11, -12, 1.0); makeTree(12.5, -13, 1.1);               // side clusters, clear of the corridor
    makeTree(-15, -7.5, 0.85); makeTree(16, -8, 0.9);
    bush(-7.5, -5.2, 0.9); bush(8.6, -5.6, 1.0); bush(-12, -4.4, 0.7); bush(13.5, -4.8, 0.8);
    // the white salt rim along the lake's front edge
    const rimA = new T.Mesh(new T.PlaneGeometry(76, 1.7), saltFlatM);
    rimA.rotation.x = -Math.PI / 2; rimA.position.set(0, 0.045, -5.3);
    this.group.add(rimA);
    // the swim shallows: a pink pool at the cast's feet
    const shM = pinkLite.clone(); shM.repeat.set(2, 2); shM.needsUpdate = true;
    const shallow = new T.Mesh(new T.CircleGeometry(3.4, 22),
      new T.MeshBasicMaterial({ map: shM, transparent: true, opacity: 0.88, depthWrite: false, fog: false }));
    shallow.rotation.x = -Math.PI / 2;
    shallow.scale.set(1.25, 0.8, 1);
    shallow.position.set(0, 0.07, -1.1);
    this.group.add(shallow);
    this.waterMaps.push({ map: shM, sx: 0.02, sy: 0.008 });
    // a driftwood log on the sand
    const log = new T.Mesh(new T.CylinderGeometry(0.32, 0.38, 4.6, 8), woodM);
    log.rotation.z = Math.PI / 2; log.rotation.y = 0.4;
    log.position.set(-8.8, 0.3, -3.4);
    log.castShadow = true;
    this.group.add(log);

    // ---------- set B: the strip ----------
    makeWater(-50, -20, 28, 24, "pink", 0.06);                       // pink lake, screen left
    makeWater(-19, -20, 18, 20, "ocean", 0.06);                      // blue ocean, screen right
    makeFoam(-19, -9.8, 17);
    makeTree(-30, -27, 1.05); makeTree(-33.5, -29, 0.9); makeTree(-26.5, -29.5, 0.95); // the woodland wedge between the waters
    treeRow(-30, -36, -52, -8, 6, 1.1);
    bush(-36, -6.5, 0.8); bush(-24, -6.8, 0.85); bush(-41, -9, 0.7);

    // ---------- set C: the bottle test ----------
    // (the set-A lake surface already reaches x=38 behind this shore)
    treeRow(30, -41, 6, 54, 5.5, 1.15);
    makeTree(19, -11, 1.0); makeTree(42, -12, 1.05);
    bush(23.5, -5.4, 0.9); bush(37.5, -5.2, 0.8);
    const rimC = new T.Mesh(new T.PlaneGeometry(30, 1.7), saltFlatM);
    rimC.rotation.x = -Math.PI / 2; rimC.position.set(30, 0.045, -5.3);
    this.group.add(rimC);
    // a field crate + spare bottles by the shore
    const crate = new T.Mesh(new T.BoxGeometry(1.2, 0.75, 0.85), woodM);
    crate.position.set(33.6, 0.38, -4.6);
    crate.castShadow = true;
    this.group.add(crate);
    const crate2 = new T.Mesh(new T.BoxGeometry(0.9, 0.55, 0.7), woodM);
    crate2.position.set(33.4, 1.02, -4.6);
    crate2.rotation.y = 0.4;
    this.group.add(crate2);

    // ---------- set D: the microbe shallows ----------
    makeWater(60, -26, 44, 14, "pink");                              // the lake band behind
    treeRow(60, -36, 40, 80, 6, 1.05);
    makeTree(49, -14, 0.95); makeTree(71, -15, 1.0);
    bush(52.5, -5.6, 0.85); bush(68, -5.4, 0.9);
    // THE SHALLOWS: a pink pool in the mid-ground,
    // alive with swirling pigment motes
    const poolM = pinkBase.clone(); poolM.repeat.set(3, 3); poolM.needsUpdate = true;
    const pool = new T.Mesh(new T.CircleGeometry(8.6, 28),
      new T.MeshBasicMaterial({ map: poolM, transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.scale.set(1.15, 0.78, 1);
    pool.position.set(MICRO_D[0], 0.06, MICRO_D[2] - 1.5);
    this.group.add(pool);
    this.waterMaps.push({ map: poolM, sx: 0.014, sy: 0.006 });
    // broken shore shells + pebbles around the pool
    for (let i = 0; i < 8; i++) {
      const a = i * 2.2 + 0.6;
      const b = new T.Mesh(new T.DodecahedronGeometry(0.4 + (i % 3) * 0.18, 0), saltFlatM);
      b.position.set(MICRO_D[0] + Math.cos(a) * 9.4, 0.18, MICRO_D[2] - 1.5 + Math.sin(a) * 6.6);
      b.scale.y = 0.5;
      b.castShadow = true;
      this.group.add(b);
    }
    // the microbes: a cloud of glowing motes
    // swirling slowly in the shallows (rotated in
    // update around the pool centre)
    {
      const N = 320;
      const pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 7.4;
        pos[i * 3] = Math.cos(a) * rr * 1.15;
        pos[i * 3 + 1] = 0.22 + r() * 1.0;
        pos[i * 3 + 2] = Math.sin(a) * rr * 0.72;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      const mat = new T.PointsMaterial({ map: moteTex(), color: 0xffa25e, size: 0.17, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
      this.microbes = new T.Points(geo, mat);
      this.microbes.position.set(MICRO_D[0], 0, MICRO_D[2] - 1.5);
      this.microbes.frustumCulled = false;
      this.group.add(this.microbes);
    }

    // ---------- set E: the salt pans ----------
    makeWater(90, -26, 44, 14, "pink", 0.055);                       // the empty pink lake behind
    treeRow(90, -37, 70, 110, 6.5, 1.0);
    makeTree(79, -13, 0.9); makeTree(101, -14, 0.95);
    // THE PANS: a cracked white salt field
    const pan = new T.Mesh(new T.PlaneGeometry(34, 16), saltM);
    pan.rotation.x = -Math.PI / 2;
    pan.position.set(SALT_E[0], 0.045, SALT_E[2]);
    pan.receiveShadow = true;
    this.group.add(pan);
    // crust chunks scattered on the pans
    for (let i = 0; i < 9; i++) {
      const cx = SALT_E[0] - 13 + (i % 3) * 12 + r() * 3, cz = SALT_E[2] - 4 + Math.floor(i / 3) * 4.5 + r() * 2;
      if (Math.abs(cx - SALT_E[0]) < 5 && cz > SALT_E[2] - 3) continue;
      const b = new T.Mesh(new T.DodecahedronGeometry(0.5 + (i % 3) * 0.22, 0), saltFlatM);
      b.position.set(cx, 0.22, cz);
      b.scale.y = 0.45;
      b.castShadow = true;
      this.group.add(b);
    }
    bush(81, -5.2, 0.75); bush(99.5, -5.6, 0.8);

    // ---------- scattered dressing: sand drifts + rocks ----------
    // hand-placed clear of every actor corridor
    // (actor zones sit |x-cx| < 4.5, z -1..-7 of
    // each set centre)
    const drift = (x: number, z: number, s: number) => {
      const d = new T.Mesh(new T.SphereGeometry(1.6, 14, 10), sand);
      d.scale.set(s, s * 0.3, s * 0.7);
      d.position.set(x, 0, z);
      d.receiveShadow = true;
      this.group.add(d);
    };
    const rock = (x: number, z: number, s: number) => {
      const b = new T.Mesh(new T.DodecahedronGeometry(s, 0), lam2(null, "#9a8a72", { rough: 1 }));
      b.position.set(x, s * 0.4, z);
      b.rotation.set(x * 1.3, z * 2.1, x * 0.7);
      b.scale.y = 0.75;
      b.castShadow = true;
      this.group.add(b);
    };
    for (const cx of [0, -30, 30, 60, 90]) {
      drift(cx - 8.5, -6, 1.6); drift(cx + 9, -9, 2.0); drift(cx - 11, -13, 2.4);
      drift(cx + 12, -4, 1.3); drift(cx + 6.5, -13.5, 1.5); drift(cx - 6.8, -11, 1.2);
      rock(cx - 9.5, -12, 0.8); rock(cx + 10.5, -7, 0.65); rock(cx + 13, -13, 1.0); rock(cx - 13.5, -5, 0.7);
    }

    // SPRAY: sea spray at the strip's ocean edge +
    // splash breath at the swim shallows
    this.addPuff(-19 - 2.2, 0.8, -10.2, 4.8, 1.3, "#ffffff", 11, 0.07);
    this.addPuff(-19 + 2.8, 0.6, -10.6, 3.8, 1.0, "#eaf6ff", 47, 0.08);
    this.addPuff(0.9, 0.5, -1.2, 3.0, 0.8, "#ffd7ea", 23, 0.09);

    // white gulls crossing the bright sky
    const birdMat = new T.MeshBasicMaterial({ color: "#f4f7f9", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -20 + (i - 1) * 22, cy: 15 + i * 1.6, cz: -38 - i * 4, r: 4 + i, ph: i * 1.7, sp: 0.55 + i * 0.13 });
    }

    // drifting clouds (sprites, house pattern)
    for (let i = 0; i < 9; i++) {
      const sm = new T.SpriteMaterial({ map: cloudHD(100 + i * 7), transparent: true, depthWrite: false, opacity: 0.92, fog: false });
      const sp = new T.Sprite(sm);
      const sc = 46 + r() * 55;
      sp.scale.set(sc, sc * 0.42, 1);
      sp.position.set(-190 + r() * 380, 42 + r() * 30, -120 - r() * 90);
      sp.renderOrder = -9;
      this.group.add(sp);
      this.clouds.push({ s: sp, vx: 0.35 + r() * 0.5 });
    }

    // drifting sparkle dust (points in a local box
    // around the camera — sunlit motes everywhere)
    {
      const N = 380;
      this.motePos = new Float32Array(N * 3);
      this.moteSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.motePos[i * 3] = (r() - 0.5) * 56;
        this.motePos[i * 3 + 1] = r() * 24;
        this.motePos[i * 3 + 2] = (r() - 0.5) * 56;
        this.moteSpd[i] = 0.25 + r() * 0.4;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.motePos, 3));
      const mat = new T.PointsMaterial({ map: moteTex(), size: 0.22, transparent: true, opacity: 0.6, depthWrite: false, sizeAttenuation: true });
      this.motePts = new T.Points(geo, mat);
      this.motePts.frustumCulled = false;
      this.group.add(this.motePts);
    }

    // cast sprite pools
    for (let i = 0; i < 20; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 48; i++) this.fxs.push(new Fx(this.group));
    this.group.traverse((o) => { o.layers.enable(NOINK); });
  }

  private addPuff(bx: number, by: number, bz: number, base: number, rise: number, tint: string, ph: number, speed: number) {
    const sm = new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, color: new T.Color(tint), opacity: 0 });
    const s = new T.Sprite(sm);
    s.position.set(bx, by, bz);
    this.group.add(s);
    this.puffs.push({ s, bx, by, bz, ph, base, rise, tint, speed });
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
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4);
    this.bounce.intensity = 12;
    this.bounce.color.set("#f2f7e2");

    // ---- the waters move: scroll every sheet ----
    for (const wm of this.waterMaps) {
      wm.map.offset.x = (tt * wm.sx) % 1;
      wm.map.offset.y = (tt * wm.sy) % 1;
    }
    const flick = 0.93 + 0.07 * Math.sin(tt * 2.3) * Math.sin(tt * 0.7 + 2);
    this.lakeMats.forEach((m) => { (m as T.MeshBasicMaterial).opacity = 0.42 + 0.14 * flick; });
    this.foamMats.forEach((m, i) => { (m as T.MeshBasicMaterial).opacity = 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(tt * 1.7 + i * 2.1)); });
    // ---- the microbes swirl in their shallows ----
    this.microbes.rotation.y = tt * 0.09;
    (this.microbes.material as T.PointsMaterial).opacity = id === 4 ? 0.7 + 0.3 * Math.sin(tt * 1.8) : 0.8;

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const tr of this.trees) {
      tr.g.rotation.z = 0.02 * Math.sin(tt * 0.8 + tr.ph);
      tr.g.rotation.x = 0.012 * Math.sin(tt * 0.63 + tr.ph * 1.7);
    }
    for (const cl of this.clouds) {
      cl.s.position.x += cl.vx * 0.016;
      if (cl.s.position.x > 230) cl.s.position.x = -230;
    }
    for (const pf of this.puffs) {
      const cyc = (tt * pf.speed + pf.ph * 0.013) % 1;
      pf.s.position.set(pf.bx + Math.sin(tt * 0.7 + pf.ph) * 0.22 * cyc + cyc * 0.7, pf.by + cyc * pf.rise, pf.bz + cyc * 0.4);
      const grow = pf.base * (0.35 + cyc * 1.15);
      pf.s.scale.set(grow, grow * 0.82, 1);
      (pf.s.material as T.SpriteMaterial).opacity = 0.42 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
    }
    this.motePts.position.set(cam.position.x, cam.position.y - 2, cam.position.z - 6);
    {
      const pos = this.motePos, dt = 1 / FPS;
      for (let i = 0; i < this.moteSpd.length; i++) {
        pos[i * 3 + 1] -= this.moteSpd[i] * dt * 0.5;
        pos[i * 3] += (0.012 + Math.sin(tt * 1.1 + i) * 0.006); // breeze push
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 24;
        if (pos[i * 3] > 28) pos[i * 3] = -28;
      }
      (this.motePts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
    }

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
      const e2 = this.fxGet(fi++);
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
