// Jigokudani valley, Nagano, as one three.js scene
// for the ONSEN MONYET JEPANG short — the SAMPLE
// style (mromidev/claude-animated-shorts): textured
// low-poly 3D, WINTER DAY for the snowy present,
// warm GOLDEN hour for the 1963 flashback at the
// wooden Korakukan inn. THE ANOMALY is the pool
// itself: a steaming onsen already full of
// snow-capped macaques soaking like humans at a
// spa — the only place on Earth wild monkeys do
// this. Five sets along X: A the hook pool (0),
// B the close pool edge (-30), C the Korakukan
// inn of 1963 (+30), D the mother-and-baby pool
// edge (+60), E the same pool in warm season,
// empty (+90). Every camera looks roughly -Z.
// Snow ground is y = 0; the onsen water sits at
// y = -0.06 (UNLIT MeshBasicMaterial — the Pasar
// Terapung lesson: a twoTone water under golden
// light crushes blue to green; the milky sulfur
// water must stay true).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeOut, ShotDef, SET_CXS, POOL, ROCK, ROCK_TOP_Y, DIVE_X, DIVE_Z } from "./story";
import { ctex, rep, rng, cloudHD, CLOUD_DAY } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};
const basic = (color: THREE.ColorRepresentation, o: { transparent?: boolean; opacity?: number } = {}) =>
  new T.MeshBasicMaterial({ color, transparent: o.transparent ?? false, opacity: o.opacity ?? 1 });

// winter day sky: pale steel blue up top,
// soft pearl mid, faint warm blush at the
// horizon — never flat
const skyTexWinter = () => ctex("sky_winter", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a7fb8");
  gr.addColorStop(0.45, "#8fb0d4");
  gr.addColorStop(0.75, "#c3d6e8");
  gr.addColorStop(1, "#e8ddcb");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// golden hour sky for the 1963 flashback
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#3a3f6e");
  gr.addColorStop(0.4, "#8a5a8c");
  gr.addColorStop(0.7, "#e88a6a");
  gr.addColorStop(1, "#ffc98a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// onsen water: milky pale sulfur-teal with
// slow drifting streaks — never flat
const onsenTex = () => ctex("onsenHD", 512, 512, (g, r) => {
  g.fillStyle = "#bcd9cf"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${190 + r() * 50 | 0},${225 + r() * 30 | 0},${215 + r() * 30 | 0},${0.1 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 3 + r() * 18, 1 + r() * 2);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${240 + r() * 15 | 0},${250},${245},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 10 + r() * 30, 1 + r() * 2);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${140 + r() * 40 | 0},${180 + r() * 40 | 0},${170 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 4 + r() * 8, 0, 0, Math.PI * 2); g.fill();
  }
});
// snow: bright white with pale blue shadow
// speckles and sparkle dots — never flat
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#eef3f9"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 30 | 0},${215 + r() * 25 | 0},${235 + r() * 20 | 0},${0.2 + r() * 0.3})` : `rgba(${250},${252},${255},${0.25 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 3);
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(${255},${255},${255},${0.5 + r() * 0.4})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2, 0, Math.PI * 2); g.fill();
  }
});
// warm-season grass for set E (the pool in
// summer: no snow, green banks)
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#6f9448"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${80 + r() * 50 | 0},${140 + r() * 50 | 0},${55 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${140 + r() * 50 | 0},${165 + r() * 40 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 2 + r() * 6);
  }
});
// wood planks: warm brown with grain lines
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a5a32"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = "rgba(60,35,15,0.5)"; g.fillRect(0, y, 256, 3);
    g.fillStyle = `rgba(${170 + r() * 40 | 0},${120 + r() * 30 | 0},${70 + r() * 25 | 0},0.5)`;
    g.fillRect(0, y + 3, 256, 6);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(${60 + r() * 40 | 0},${40 + r() * 25 | 0},${20 + r() * 15 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 6 + r() * 20);
  }
});
// pine foliage: dark layered green
const pineTex = () => ctex("pineHD", 256, 256, (g, r) => {
  g.fillStyle = "#1e4a2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${20 + r() * 30 | 0},${90 + r() * 50 | 0},${40 + r() * 25 | 0},${0.25 + r() * 0.35})` : `rgba(${60 + r() * 50 | 0},${140 + r() * 40 | 0},${60 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 9, 0, Math.PI * 2); g.fill();
  }
});
// rock face: warm gray with darker cracks and
// pale lichen speckles — never a flat fill
const rockTex = () => ctex("rockHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a8578"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${100 + r() * 40 | 0},${96 + r() * 36 | 0},${84 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${60 + r() * 26 | 0},${58 + r() * 24 | 0},${50 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(52,50,44,0.4)"; g.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    g.beginPath();
    let x = r() * 256, y = r() * 256;
    g.moveTo(x, y);
    for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 46; y += r() * 30; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${196 + r() * 40 | 0},${198 + r() * 36 | 0},${170 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// mountain: exposed rock low, patchy snowline,
// clean snow cap high (canvas top = cone top)
const mountTex = () => ctex("mountHD", 512, 512, (g, r) => {
  g.fillStyle = "#7d7668"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${96 + r() * 44 | 0},${90 + r() * 40 | 0},${78 + r() * 32 | 0},${0.2 + r() * 0.3})` : `rgba(${56 + r() * 28 | 0},${54 + r() * 26 | 0},${48 + r() * 22 | 0},${0.18 + r() * 0.26})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 9, 2 + r() * 6);
  }
  // snow drifts creeping down from the top in
  // irregular tongues (canvas y 0 = summit)
  for (let i = 0; i < 46; i++) {
    const x = r() * 512, len = 60 + r() * 240, w = 14 + r() * 46;
    const gr = g.createLinearGradient(0, 0, 0, len);
    gr.addColorStop(0, "rgba(238,243,249,0.95)"); gr.addColorStop(1, "rgba(238,243,249,0)");
    g.fillStyle = gr;
    g.save(); g.translate(x, 0); g.fillRect(-w / 2, 0, w, len); g.restore();
  }
  const cap = g.createLinearGradient(0, 0, 0, 190);
  cap.addColorStop(0, "rgba(240,245,251,1)"); cap.addColorStop(1, "rgba(240,245,251,0)");
  g.fillStyle = cap; g.fillRect(0, 0, 512, 190);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${235 + r() * 20 | 0},${240 + r() * 15 | 0},${248},${0.1 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 190, 1 + r() * 4, 1 + r() * 3);
  }
});
// pine bark: vertical dark streaks on brown
const barkTex = () => ctex("barkHD", 128, 256, (g, r) => {
  g.fillStyle = "#4a3220"; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 130; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${26 + r() * 22 | 0},${18 + r() * 14 | 0},${10 + r() * 8 | 0},${0.3 + r() * 0.35})` : `rgba(${104 + r() * 36 | 0},${76 + r() * 26 | 0},${46 + r() * 18 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 128, r() * 256, 1 + r() * 3, 12 + r() * 44);
  }
});
// inn plaster: warm cream with faint noise and
// horizontal siding seams
const plasterTex = () => ctex("plasterHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${196 + r() * 30 | 0},${178 + r() * 26 | 0},${142 + r() * 22 | 0},${0.16 + r() * 0.24})` : `rgba(${246 + r() * 9 | 0},${238 + r() * 12 | 0},${216 + r() * 16 | 0},${0.2 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 3);
  }
  g.fillStyle = "rgba(120,96,64,0.28)";
  for (let y = 42; y < 256; y += 43) g.fillRect(0, y, 256, 2);
});
// roof tiles: rows of dark red-brown arcs
const tileTex = () => ctex("tileHD", 256, 256, (g, r) => {
  g.fillStyle = "#7a4a3a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) {
    for (let x = 0; x < 256; x += 26) {
      g.fillStyle = `rgba(${96 + r() * 34 | 0},${56 + r() * 22 | 0},${42 + r() * 16 | 0},0.55)`;
      g.beginPath(); g.arc(x + 13 + (y % 44 === 0 ? 0 : 13), y + 20, 13, Math.PI, 0); g.fill();
    }
    g.fillStyle = "rgba(46,26,20,0.5)"; g.fillRect(0, y + 20, 256, 2.4);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
// The puff system: soft white sprites. kinds:
// steam  — hot-spring steam rising off the pool
// splash — shot 3: the burst where the young
//          monkey hits the water
// wisp   — shot 5: thin warm-season haze
type Gas = { s: T.Sprite; mat: T.SpriteMaterial; kind: string; setI: number; bx: number; by: number; bz: number; ph: number; size: number; delay: number };
type Flake = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type Foam = { m: T.Mesh; mat: T.MeshBasicMaterial; setI: number; big: boolean };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xc3d6e8, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private skyWinterTex!: T.Texture;
  private skyGoldenTex!: T.Texture;
  private waterTex!: T.Texture;
  private sunDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private sways: Sway[] = [];
  private gases: Gas[] = [];
  private flakes: Flake[] = [];
  private foams: Foam[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(2026);
    this.waterTex = onsenTex();
    this.waterTex.wrapS = this.waterTex.wrapT = T.RepeatWrapping;
    // the pool is UNLIT (MeshBasicMaterial):
    // the golden twoTone preset crushes pale
    // water, so a lit pool can never read milky
    // sulfur-teal. Basic keeps the texture true;
    // fog still hazes the distance pale blue.
    const waterM = new T.MeshBasicMaterial({ map: rep(this.waterTex, 2, 2) });
    const snowM = lam2(rep(snowTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 5, 5), "#ffffff", { rough: 1 });
    const hillSnowM = lam2(rep(mountTex(), 3, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#9a7a58", { rough: 0.9 });
    const pineM = lam2(rep(pineTex(), 1, 1), "#ffffff", { rough: 1 });
    const trunkM = lam2(rep(barkTex(), 1, 2), "#ffffff", { rough: 1 });
    const wallM = lam2(rep(plasterTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const roofM = lam2(rep(tileTex(), 3, 1), "#ffffff", { rough: 0.95 });
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff", { rough: 1 });
    const rockSnowM = lam2(rep(snowTex(), 1, 1), "#ffffff", { rough: 1 });
    const steelM = lam2(null, "#c8ccd2", { rough: 0.45 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture picked per shot light)
    this.skyWinterTex = skyTexWinter();
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyWinterTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // the low winter sun: a pale disc on the horizon
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#fff2d0", transparent: true, depthWrite: false, opacity: 0.6, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(30, 30, 1);
      this.sunDisc.position.set(40, 18, -140);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }

    // lights — cool bright key for the winter day, warm gold for 1963
    this.hemi = new T.HemisphereLight(0xd6e4f2, 0x8a94a8, 0.65);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff2d8, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xcfe0f0, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    // soft warm bounce riding the actors
    this.bounce = new T.PointLight(0xffe0a8, 3, 30, 1.6);
    this.group.add(this.bounce);

    const puffT = puffTex();
    // GAS sprite factory (local coords inside the set group)
    const gas = (parent: THREE.Object3D, kind: string, setI: number, x: number, y: number, z: number, size: number, delay = 0, tint = "#ffffff") => {
      const mat = new T.SpriteMaterial({ map: puffT, color: tint, transparent: true, depthWrite: false, opacity: 0 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size * 0.55, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.gases.push({ s: sp, mat, kind, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, delay });
      return sp;
    };
    // SNOWFLAKE: a tiny white dot drifting down
    const flake = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: puffT, color: "#ffffff", transparent: true, depthWrite: false, opacity: 0.9 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.flakes.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.1) });
      return sp;
    };
    // FOAM: a white bubbling patch on the pool
    const foam = (parent: THREE.Object3D, setI: number, x: number, z: number, big: boolean) => {
      const mat = new T.MeshBasicMaterial({ map: puffT, color: "#eef7f2", transparent: true, opacity: 0.55, depthWrite: false });
      const m = new T.Mesh(new T.CircleGeometry(1, 26), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.03, z);
      m.renderOrder = 2;
      parent.add(m);
      this.foams.push({ m, mat, setI, big });
      return m;
    };
    // MOUNTAIN: a JAGGED MULTI-PEAK massif, not
    // a plain cone (Baginda Raja's correction,
    // 4 Des 2026: "gunung cuman kerucut aja"
    // reads as a bug). One craggy main peak —
    // cone vertices pushed in/out by layered
    // angular noise so the silhouette breaks
    // into ridges and shoulders, facets
    // recomputed flat — plus two satellite
    // peaks of different heights fused at the
    // base. The mountain texture bands exposed
    // rock low to snow high.
    const craggyCone = (rad: number, h: number, seed: number) => {
      const geo = new T.ConeGeometry(rad, h, 18, 5);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const t = THREE.MathUtils.clamp(v.y / h + 0.5, 0, 1); // 0 base, 1 summit
        const radNow = Math.hypot(v.x, v.z);
        if (radNow > 0.01) {
          const n = 0.16 * Math.sin(3 * th + seed) + 0.11 * Math.sin(7 * th + seed * 2.7) + 0.06 * Math.sin(13 * th + seed * 4.3);
          const k = 1 + n * (1 - t * 0.45);
          pos.setX(i, v.x * k); pos.setZ(i, v.z * k);
        }
        if (t > 0.02 && t < 0.98) pos.setY(i, v.y + 0.22 * Math.sin(5 * th + seed * 1.9) * Math.sin(t * Math.PI));
      }
      const faceted = geo.toNonIndexed();
      faceted.computeVertexNormals();
      return faceted;
    };
    const hill = (parent: THREE.Object3D, x: number, z: number, rad: number, h: number, mat: THREE.Material) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r() * 3; parent.add(g);
      const main = new T.Mesh(craggyCone(rad, h, r() * 10), mat);
      main.position.y = h / 2 - 1.5; main.castShadow = true; main.receiveShadow = true; g.add(main);
      const sat1 = new T.Mesh(craggyCone(rad * 0.62, h * 0.58, r() * 10), mat);
      sat1.position.set(rad * 0.52, h * 0.29 - 1.5, rad * 0.18); sat1.rotation.y = r() * 3;
      sat1.castShadow = true; sat1.receiveShadow = true; g.add(sat1);
      const sat2 = new T.Mesh(craggyCone(rad * 0.5, h * 0.42, r() * 10), mat);
      sat2.position.set(-rad * 0.55, h * 0.21 - 1.5, -rad * 0.22); sat2.rotation.y = r() * 3;
      sat2.castShadow = true; sat2.receiveShadow = true; g.add(sat2);
      return g;
    };
    // SNOW PINE: trunk + layered dark-green cones
    // with white snow caps (snow=false in the
    // warm season); the crown sways
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1, snow = true) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 1.6, 7), trunkM);
      trunk.position.set(0, 0.8, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.6, 0); g.add(crown);
      const tiers = [[0.55, 1.55], [1.35, 1.22], [2.05, 0.9], [2.65, 0.58]] as const;
      tiers.forEach(([cy, cr], ti) => {
        const c = new T.Mesh(new T.ConeGeometry(cr, 1.6, 10), pineM);
        // slight per-tier rotation + lean so the
        // crown reads grown, not stamped out
        c.position.set((r() - 0.5) * 0.09, cy, (r() - 0.5) * 0.09);
        c.rotation.y = r() * 3; c.rotation.z = (r() - 0.5) * 0.045;
        c.castShadow = true; crown.add(c);
        if (!snow) return;
        const cap = new T.Mesh(new T.ConeGeometry(cr * 0.82, 0.5, 10), rockSnowM);
        cap.position.set(c.position.x, cy + 0.75, c.position.z); cap.rotation.y = c.rotation.y; crown.add(cap);
        void ti;
      });
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // ROCKS on the snow bank (snow-capped;
    // snow=false in the warm season)
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, snow = true) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), rockM);
      m.position.set(x, 0.2, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      if (!snow) return m;
      const cap = new T.Mesh(new T.SphereGeometry(0.55, 8, 6), rockSnowM);
      cap.position.set(x, 0.2 + s * 0.45, z); cap.scale.set(s, s * 0.45, s);
      parent.add(cap);
      return m;
    };
    // KORAKUKAN INN (set C): wooden ryokan with
    // a snow roof, warm-lit paper windows, a
    // stone lantern by the pool
    const inn = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(5.2, 2.4, 3.4), wallM);
      body.position.set(0, 1.2, 0); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const beam = new T.Mesh(new T.BoxGeometry(5.4, 0.22, 3.6), woodDarkM);
      beam.position.set(0, 2.5, 0); g.add(beam);
      const roof = new T.Mesh(new T.ConeGeometry(3.6, 1.6, 4), roofM);
      roof.rotation.y = Math.PI / 4; roof.scale.set(1.45, 1, 1.05);
      roof.position.set(0, 3.4, 0); roof.castShadow = true; g.add(roof);
      // snow cap HUGGING the roof's upper slope
      // (mini-fix 4 Des 2026): the old plate
      // (r 3.31 x h 0.5 at y 4.02) floated above
      // the roof tiles with a visible air gap.
      // The cap is a cone on the same axis,
      // rotation and scale whose base rim
      // (y 3.3, r 1.98) tucks just INSIDE the
      // roof surface (r 2.03 at that height)
      // and which stands proud of the slope
      // everywhere above it; its apex (4.35)
      // covers the roof apex (4.2) — no gap,
      // edges follow the roof pitch.
      const snowRoof = new T.Mesh(new T.ConeGeometry(1.98, 1.05, 4), rockSnowM);
      snowRoof.rotation.y = Math.PI / 4; snowRoof.scale.set(1.45, 1, 1.05);
      snowRoof.position.set(0, 3.825, 0); g.add(snowRoof);
      // warm paper windows on the pool side
      for (const wx of [-1.7, 0, 1.7]) {
        const winF = new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.06), woodDarkM);
        winF.position.set(wx, 1.35, 1.72); g.add(winF);
        const win = new T.Mesh(new T.PlaneGeometry(0.85, 0.85), basic("#ffd27a"));
        win.position.set(wx, 1.35, 1.76); g.add(win);
      }
      // wooden deck toward the pool
      const deck = new T.Mesh(new T.BoxGeometry(4.4, 0.18, 2.2), woodM);
      deck.position.set(0, 0.09, 2.8); deck.receiveShadow = true; g.add(deck);
      // stone lantern
      const lan = new T.Group(); lan.position.set(3.4, 0, 2.6); g.add(lan);
      const base = new T.Mesh(new T.CylinderGeometry(0.32, 0.4, 0.5, 8), rockM);
      base.position.y = 0.25; lan.add(base);
      const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.7, 8), rockM);
      post.position.y = 0.85; lan.add(post);
      const lamp = new T.Mesh(new T.BoxGeometry(0.55, 0.45, 0.55), basic("#ffe9a8"));
      lamp.position.y = 1.4; lan.add(lamp);
      const cap = new T.Mesh(new T.ConeGeometry(0.5, 0.35, 4), rockM);
      cap.rotation.y = Math.PI / 4; cap.position.y = 1.75; lan.add(cap);
      return g;
    };

    // ---------- VALLEY SET builder (A..E) ----------
    // Sets are keyed by LOCATION + ROLE, not by
    // shot number (the 10-shot timeline revisits
    // sets): A(0) + B(-30) soak, C(+30) the 1963
    // inn, D(+60) mother + baby, E(+90) warm.
    // setI keeps the legacy indices the gas /
    // foam animation timing keys off (inn = 2).
    const valleySet = (cx: number, role: "soak" | "inn" | "mother" | "warm") => {
      const si = role === "inn" ? 2 : role === "mother" ? 3 : role === "warm" ? 4 : cx === -30 ? 1 : 0;
      const warm = role === "warm"; // warm season: no snow
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const groundM = warm ? grassM : snowM;
      // the onsen pool v2 (x -6.5..6.5, z -15.5..-4.5)
      // — v1's 8.4-wide pool read as a thin band
      const water = new T.Mesh(new T.PlaneGeometry(13, 11), waterM);
      water.rotation.x = -Math.PI / 2; water.position.set(POOL[0], -0.06 + si * 0.001, POOL[1]);
      water.receiveShadow = true; g.add(water);
      // stone rim ring around the pool
      const rimRing = new T.Mesh(new T.RingGeometry(6.3, 7.3, 32), rockM);
      rimRing.rotation.x = -Math.PI / 2; rimRing.position.set(POOL[0], 0.02, POOL[1]);
      rimRing.receiveShadow = true; g.add(rimRing);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        // no rocks on the camera side (60/90/120°)
        // — they hid the soaking monkeys in v1
        if (a > Math.PI / 4 && a < Math.PI * 0.75) continue;
        rock(g, POOL[0] + Math.cos(a) * 7.0, POOL[1] + Math.sin(a) * 7.0, rr2(0.55, 0.85), !warm);
      }
      // the snow bank / grass the cast stands on (z -5.5 .. +6.5)
      const bank = new T.Mesh(new T.BoxGeometry(30, 0.5, 12), groundM);
      bank.position.set(0, -0.25, 0.5); bank.receiveShadow = true; g.add(bank);
      // far bank beyond the pool (z -15 .. -46)
      const far = new T.Mesh(new T.BoxGeometry(30, 0.5, 30), groundM);
      far.position.set(0, -0.25, -30); far.receiveShadow = true; g.add(far);
      // FIX ROUND (4 Des 2026, gerbang visual
      // agent utama): the WIDE shots showed the
      // WORLD EDGE — the bank ended at z +6.5
      // with void filling the frame's lower
      // third (plus black edge lines), and the
      // far bank ended at z -45 leaving a hard
      // horizon line between the hills. The
      // ground now runs far past every camera:
      // a front apron to z +53 and a far slab
      // to z -97, texture density matched to
      // the bank's 6 m x 2.4 m tile.
      const apronM = warm ? lam2(rep(grassTex(), 6, 20), "#ffffff", { rough: 1 }) : lam2(rep(snowTex(), 6, 20), "#ffffff", { rough: 1 });
      const apron = new T.Mesh(new T.BoxGeometry(38, 0.5, 47), apronM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      const far2M = warm ? lam2(rep(grassTex(), 11, 22), "#ffffff", { rough: 1 }) : lam2(rep(snowTex(), 11, 22), "#ffffff", { rough: 1 });
      const far2 = new T.Mesh(new T.BoxGeometry(64, 0.5, 52), far2M);
      // MINI-FIX (4 Des 2026): the warm set's
      // far2 is COPLANAR (top y 0) with the
      // neighbouring snow sets' far2 slabs,
      // which overlap it in x — at the grazing
      // horizon angle of shot 10 the snow slab
      // won the depth fight in a coherent patch
      // and read as a white band across set E's
      // horizon. Raising the warm slab 6 cm
      // puts its grass surface decisively on
      // top in the overlap (at a ~1.3 deg
      // grazing angle that is metres of depth
      // separation); the 6 cm lip against the
      // far bank reads as a ground ridge.
      far2.position.set(0, -0.25 + (warm ? 0.06 : 0), -71); far2.receiveShadow = true; g.add(far2);
      // FOREGROUND DRESSING for the wide shots
      // (fix round): a low wooden fence with a
      // gate gap on the visitor path, a trail
      // of footprints running from the gate to
      // the pool rim, snow-capped rocks and
      // drifts flanking the path — the lower
      // frame must never be empty white again.
      // fenceZ is tuned per set so the fence
      // lands inside each wide camera's visible
      // ground band. Set B (cx -30) is skipped:
      // it only hosts medium / ECU shots whose
      // cameras sit inside this zone.
      if (cx !== -30) {
        const fenceZ = role === "inn" ? 9.2 : role === "mother" ? 5.6 : role === "warm" ? 5.8 : 8.6;
        const pathX = role === "inn" || role === "warm" ? 0.5 : -0.5;
        const postGeo = new T.BoxGeometry(0.18, 1.05, 0.18);
        const capGeo = new T.BoxGeometry(0.26, 0.09, 0.26);
        for (let px = -9.6; px <= 9.61; px += 2.4) {
          if (Math.abs(px - pathX) < 1.9) continue;
          const post = new T.Mesh(postGeo, woodDarkM);
          post.position.set(px, 0.52, fenceZ); post.castShadow = true; g.add(post);
          if (!warm) { const cap = new T.Mesh(capGeo, rockSnowM); cap.position.set(px, 1.09, fenceZ); g.add(cap); }
        }
        for (const segRun of [[-9.6, pathX - 1.9], [pathX + 1.9, 9.6]] as const) {
          const len = segRun[1] - segRun[0];
          if (len <= 0.4) continue;
          for (const ry of [0.52, 0.86]) {
            const rail = new T.Mesh(new T.BoxGeometry(len, 0.11, 0.07), woodM);
            rail.position.set((segRun[0] + segRun[1]) / 2, ry, fenceZ); rail.castShadow = true; g.add(rail);
          }
        }
        // footprints: gate -> pool rim (snow
        // sets only; the warm bank is grass)
        if (!warm) {
          const printM = lam2(null, "#d3dfec", { rough: 1 });
          const printGeo = new T.CircleGeometry(0.15, 10);
          let side = 1;
          for (let pz = fenceZ - 0.7; pz > -3.4; pz -= 0.58) {
            const pr = new T.Mesh(printGeo, printM);
            pr.rotation.x = -Math.PI / 2; pr.rotation.z = side * 0.16;
            pr.position.set(pathX + side * 0.27, 0.012, pz);
            pr.scale.set(0.75, 1.3, 1);
            g.add(pr);
            side = -side;
          }
        }
        // rocks + drifts flanking the path
        rock(g, pathX - 6.8, fenceZ - 0.6, 0.75, !warm);
        rock(g, pathX + 7.4, fenceZ + 0.5, 0.6, !warm);
        rock(g, pathX - 8.6, fenceZ + 1.8, 0.5, !warm);
        // NEAR CLUSTER (fix round, second pass):
        // the portrait hfov is only ~±15°, so
        // the fence posts land OUTSIDE the wide
        // frames — the foreground that actually
        // reads must sit near the centre line,
        // inside each wide camera's visible
        // ground band yet outside the neighbouring
        // medium shots' bands (per-set z ranges):
        // two rocks + a drift hump straddling
        // the footprint trail, plus a wooden
        // signpost on set A.
        const clusterZ: [number, number] = role === "inn" ? [8.3, 9.5] : role === "mother" ? [4.2, 5.9] : role === "warm" ? [4.6, 6.4] : [5.2, 7.2];
        rock(g, pathX - 1.5, clusterZ[0] + 0.4, 0.55, !warm);
        rock(g, pathX + 1.45, clusterZ[1] - 0.5, 0.7, !warm);
        const cdrift = new T.Mesh(new T.SphereGeometry(1.5, 10, 8), warm ? grassM : rockSnowM);
        cdrift.position.set(pathX + 0.1, 0.02, clusterZ[1] + 0.15); cdrift.scale.set(1.25, 0.38, 0.85);
        cdrift.receiveShadow = true; g.add(cdrift);
        if (role === "soak" && cx === 0) {
          const sign = new T.Group(); sign.position.set(pathX + 2.05, 0, 5.8); sign.rotation.y = -0.15; g.add(sign);
          const spost = new T.Mesh(new T.BoxGeometry(0.16, 1.7, 0.16), woodDarkM);
          spost.position.y = 0.85; spost.castShadow = true; sign.add(spost);
          const board = new T.Mesh(new T.BoxGeometry(1.1, 0.5, 0.07), woodM);
          board.position.y = 1.35; board.castShadow = true; sign.add(board);
          const scap = new T.Mesh(new T.BoxGeometry(1.16, 0.07, 0.12), rockSnowM);
          scap.position.y = 1.63; sign.add(scap);
        }
        if (!warm) {
          for (const [dx, dz, ds] of [[7.8, -1.6, 1.15], [-8.2, 1.2, 0.9]] as const) {
            const drift = new T.Mesh(new T.SphereGeometry(1.5, 10, 8), rockSnowM);
            drift.position.set(pathX + dx, 0.02, fenceZ + dz); drift.scale.set(ds, ds * 0.32, ds * 0.7);
            drift.receiveShadow = true; g.add(drift);
          }
        } else {
          pine(g, pathX - 8.4, fenceZ + 2.2, 0.8, false);
          pine(g, pathX + 8.8, fenceZ + 1.4, 0.95, false);
        }
      }
      // valley slopes across the gorge + behind
      hill(g, -16, -32, 12, 9, hillSnowM); hill(g, 17, -30, 11, 8, hillSnowM);
      hill(g, -15, 8, 10, 7, hillSnowM); hill(g, 16, 10, 10, 6.5, hillSnowM);
      // snow pines + rocks on the banks (no snow
      // caps in the warm season)
      pine(g, -11.5, 4.5, 1.25, !warm); pine(g, 12, 3.5, 1.4, !warm); pine(g, -13, 9, 1.0, !warm); pine(g, 13.5, 10, 1.1, !warm);
      pine(g, -9, -20, 1.2, !warm); pine(g, 10.5, -21, 1.3, !warm);
      rock(g, -6.5, -3.5, 1.0, !warm); rock(g, 7.5, -4, 0.8, !warm); rock(g, 10.5, 1.5, 0.9, !warm);

      if (role === "soak") {
        // THE SOAK: steam rising off the pool +
        // gentle bubbles + falling snowflakes
        for (let i = 0; i < 8; i++) gas(g, "steam", si, POOL[0] + rr2(-5, 5), 0.2, POOL[1] + rr2(-5, 5), rr2(1.6, 3.0));
        foam(g, si, POOL[0] - 1, POOL[1], false); foam(g, si, POOL[0] + 1.5, POOL[1] - 1, false);
        for (let i = 0; i < 26; i++) flake(g, si, rr2(-9, 9), rr2(1, 9), rr2(-16, 6), rr2(0.12, 0.3));
        // wooden deck planks at the near rim
        const deck = new T.Mesh(new T.BoxGeometry(3.6, 0.16, 1.6), woodM);
        deck.position.set(-1.5, 0.08, -4.6); deck.receiveShadow = true; g.add(deck);
      }
      if (role === "inn") {
        // 1963: the Korakukan inn behind the pool,
        // the dive rock at the pool's near edge,
        // steam + snowflakes in golden light
        inn(g, 0, -19.5, 1.15);
        const diveRock = new T.Mesh(new T.DodecahedronGeometry(1.0, 0), rockM);
        diveRock.position.set(ROCK[0], ROCK_TOP_Y - 0.6, ROCK[1]);
        diveRock.scale.set(1.2, 0.9, 1.1); diveRock.castShadow = true; diveRock.receiveShadow = true;
        g.add(diveRock);
        const cap = new T.Mesh(new T.SphereGeometry(0.8, 8, 6), rockSnowM);
        cap.position.set(ROCK[0], ROCK_TOP_Y + 0.1, ROCK[1]); cap.scale.set(1.2, 0.5, 1.1);
        g.add(cap);
        // the splash burst where the young monkey lands + the foam ring
        for (let i = 0; i < 7; i++) gas(g, "splash", si, DIVE_X, 0.4, DIVE_Z, rr2(2.2, 3.6));
        foam(g, si, DIVE_X, DIVE_Z, true);
        for (let i = 0; i < 6; i++) gas(g, "steam", si, POOL[0] + rr2(-5, 5), 0.2, POOL[1] + rr2(-5, 5), rr2(1.6, 2.6));
        for (let i = 0; i < 20; i++) flake(g, si, rr2(-9, 9), rr2(1, 9), rr2(-16, 6), rr2(0.12, 0.3));
      }
      if (role === "mother") {
        // MOTHER + BABY: steam + snowflakes, a
        // low snow drift the mother leans on
        for (let i = 0; i < 8; i++) gas(g, "steam", si, POOL[0] + rr2(-5, 5), 0.2, POOL[1] + rr2(-5, 5), rr2(1.6, 3.0));
        foam(g, si, POOL[0], POOL[1], false);
        for (let i = 0; i < 26; i++) flake(g, si, rr2(-9, 9), rr2(1, 9), rr2(-16, 6), rr2(0.12, 0.3));
        // a small snow drift at the pool's edge
        // (v1's 4.5 m mound ate the frame)
        const drift = new T.Mesh(new T.SphereGeometry(1.6, 10, 8), rockSnowM);
        drift.position.set(-4.2, 0.05, -3.0); drift.scale.set(0.9, 0.35, 0.7);
        drift.receiveShadow = true; g.add(drift);
      }
      if (role === "warm") {
        // WARM SEASON: the same pool, EMPTY — a
        // faint haze only, no steam, no snow,
        // green banks, one tipped bucket of
        // apples left behind by the keepers
        for (let i = 0; i < 3; i++) gas(g, "wisp", si, rr2(-5, 5), 0.7, rr2(-14, -8), rr2(7, 11), 0, "#ffe9d2");
        const bucket = new T.Mesh(new T.CylinderGeometry(0.34, 0.26, 0.55, 12), lam2(null, "#d23b2e", { rough: 0.7 }));
        bucket.rotation.z = Math.PI / 2;
        bucket.position.set(2.2, 0.28, -2.5); bucket.castShadow = true; g.add(bucket);
        for (let i = 0; i < 3; i++) {
          const apple = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#d23b2e", { rough: 0.6 }));
          apple.position.set(2.2 + rr2(-0.5, 0.5), 0.16, -2.5 + rr2(-0.4, 0.4));
          apple.castShadow = true; g.add(apple);
        }
      }
      return g;
    };

    valleySet(0, "soak");
    valleySet(-30, "soak");
    valleySet(30, "inn");
    valleySet(60, "mother");
    valleySet(90, "warm");

    // drifting clouds — pale winter puffs for
    // the day shots, warm gold for the flashback
    const CLOUD_WINTER = { lit: "#ffffff", mid: "#d6e2ef", shade: "#a8bdd4" };
    const cloudWinterT = cloudHD(11, CLOUD_WINTER);
    const cloudGoldenT = cloudHD(41, { lit: "#ffe0b8", mid: "#f0a878", shade: "#c07888" });
    for (let i = 0; i < 9; i++) {
      const sm = new T.SpriteMaterial({ map: cloudWinterT, transparent: true, depthWrite: false, opacity: 0.5, color: "#ffffff" });
      const s = new T.Sprite(sm);
      const w = rr2(20, 38);
      s.scale.set(w, w * 0.45, 1);
      s.position.set(rr2(-60, 220), rr2(14, 26), rr2(-48, -30));
      this.group.add(s);
      this.clouds.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.8, 1.6), w });
    }

    // cast sprite pools
    for (let i = 0; i < 20; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 48; i++) this.fxs.push(new Fx(this.group));
    this.group.traverse((o) => { o.layers.enable(NOINK); });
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
    // sky texture follows the shot light: golden
    // for the 1963 flashback, winter day after
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantTex = s.light === "golden" ? this.skyGoldenTex : this.skyWinterTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // the sun disc rides the camera; it fades
    // out once the warm-season shot starts
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set(Lp.sunDisc);
    discMat.opacity = s.light === "golden" ? 0.85 : id === 10 ? 0.5 : 0.55;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(40, 18, -140));
    // a soft warm bounce rides the current set
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 3 * flick;
    this.bounce.color.set(id === 4 ? "#ffd9a8" : "#e8f0f8");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // the pool water itself drifts: texture offset
    this.waterTex.offset.x = (tt * 0.008) % 1;
    this.waterTex.offset.y = (tt * 0.004) % 1;
    // clouds drift across the sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    // pine crowns sway in the breeze
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // ---- THE PUFFS + FLAKES ----
    const uSet = (setI: number) => {
      // set C (index 2) hosts the 1963 dive in
      // shot 4 (index 3) of the 10-shot timeline
      const sh = SHOTS[setI === 2 ? 3 : setI];
      return clamp01((f - sh.a) / Math.max(1, sh.b - sh.a));
    };
    for (const g of this.gases) {
      const u = uSet(g.setI);
      if (g.kind === "steam") {
        // hot-spring steam: white puffs rising
        // off the pool, growing + fading as they
        // climb — always moving, never static
        const cyc = (tt * 0.45 + g.ph * 0.53) % 1;
        g.s.position.set(g.bx + Math.sin(tt * 0.7 + g.ph) * 0.5, 0.2 + cyc * 2.4, g.bz);
        const sc2 = g.size * (0.6 + cyc * 1.4);
        g.s.scale.set(sc2, sc2 * 0.6, 1);
        g.mat.opacity = 0.45 * (1 - cyc * 0.65);
      } else if (g.kind === "splash") {
        // the young monkey hits the water at
        // u~0.66 of shot 3: a burst blooms + fades
        const p = clamp01((u - 0.66) / 0.26);
        g.s.position.set(g.bx + Math.sin(g.ph * 8) * p * 1.7, 0.3 + p * 1.4 * Math.abs(Math.sin(g.ph * 5)), g.bz + Math.cos(g.ph * 6) * p * 1.7);
        const sc2 = g.size * (0.4 + p * 1.9);
        g.s.scale.set(sc2, sc2 * 0.7, 1);
        g.mat.opacity = u <= 0.66 ? 0 : 0.6 * Math.sin(Math.PI * Math.min(1, p * 1.1));
      } else if (g.kind === "wisp") {
        g.s.position.set(g.bx + Math.sin(tt * 0.1 + g.ph) * 2.0, g.by + Math.sin(tt * 0.16 + g.ph) * 0.12, g.bz);
        g.s.scale.set(g.size, g.size * 0.4, 1);
        g.mat.opacity = 0.13 + 0.03 * Math.sin(tt * 0.4 + g.ph);
      }
    }
    // snowflakes fall in the winter shots
    // (winter shots); the warm-season shot (10) has none
    for (const fl of this.flakes) {
      if (id === 10) { fl.mat.opacity = 0; continue; }
      const fall = (tt * fl.speed * 0.55 + fl.ph * 0.37) % 1;
      fl.s.position.set(fl.bx + Math.sin(tt * 0.9 + fl.ph) * 0.6, 9 - fall * 9, fl.bz);
      fl.mat.opacity = 0.55 + 0.3 * Math.sin(tt * 2 + fl.ph);
    }
    // the foam patches pulse over the pool;
    // set C's foam is the splash ring — it
    // only blooms after the monkey lands
    for (const fm of this.foams) {
      const u = uSet(fm.setI);
      const base = fm.setI === 2 ? (u < 0.66 ? 0.05 : 1.2 + (u - 0.66) * 9) : 1.3 + 0.5 * Math.sin(tt * 2 + fm.setI * 2);
      const sc2 = base * (1 + 0.07 * Math.sin(tt * 6 + fm.setI * 2));
      fm.m.scale.set(sc2, sc2, 1);
      fm.mat.opacity = fm.setI === 2 ? 0.42 : 0.3 + 0.08 * Math.sin(tt * 5 + fm.setI);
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
