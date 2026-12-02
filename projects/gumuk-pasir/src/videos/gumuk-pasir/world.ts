// Gumuk Pasir Parangkusumo, as one three.js scene
// for the Gumuk Pasir short — the SAMPLE style
// (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT tropical day,
// and a GIANT crescent sand dune filling the
// frame — sand blowing off its crest, two
// sandboarders sliding down its face. Seven
// sets along X over one dune field: A the giant
// crescent dune hook (0), B the dune field
// (-30), C the volcanic-sand close-up with
// Merapi smoking behind (+30), D the Opak River
// (+60), E the giant crescent dune to climb
// (+90), F the sandboarding slope, golden
// evening (+120), G the dune field at sunset
// with the sea + beach huts (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered golden dunes, casuarina +
// palm trees, the blue sea behind. NO square
// plane ever reads as a floating rectangle:
// the dunes are full 3D mounds, the volcano a
// full cone, the huts full 3D prisms — never a
// bare vertical plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GROUND_Y, slidePos } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// sky dome texture: a SATURATED blue
// (the pale preset colours wash out to white
// on camera — the Bengkala pale-sky defect — so
// the stops are forced deep blue here)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#1e63c8"), 0.8), hor = untone(Lp.hor).lerp(new THREE.Color("#8ab8e8"), 0.7);
  const mid = untone(Lp.sky).lerp(new THREE.Color("#4a90d9"), 0.65);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${mid.getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};
// golden sky: warm sunset/sunrise, so shots 6-7 read as real
// golden hour, not a blue day
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a4a72");
  gr.addColorStop(0.55, "#c98a7a");
  gr.addColorStop(0.78, "#ffd08a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});

// golden dune sand: warm sand speckle + wind-ripple lines
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#d9b06a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 50 | 0},${130 + r() * 45 | 0},${70 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${235 + r() * 20 | 0},${205 + r() * 25 | 0},${150 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // wind ripples: soft horizontal bands
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(120,90,50,${0.05 + r() * 0.08})`;
    g.fillRect(0, r() * 512, 512, 2 + r() * 4);
  }
});
// dark volcanic sand: Merapi ash, near-black brown speckle
const volcTex = () => ctex("volcHD", 256, 256, (g, r) => {
  g.fillStyle = "#4a3524"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(${90 + r() * 60 | 0},${65 + r() * 45 | 0},${40 + r() * 30 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Smoke = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xb8d0ec, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private skyDayTex!: T.Texture;
  private skyGoldenTex!: T.Texture;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private leaves: Leaf[] = [];
  private smokes: Smoke[] = [];
  private sways: Sway[] = [];
  private bobs: Bob[] = [];
  private drivers: Driver[] = [];
  private board!: T.Group;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const sandM = lam2(rep(sandTex(), 6, 6), "#d9b06a", { rough: 1 });
    const sandLightM = lam2(rep(sandTex(), 4, 4), "#e8c88a", { rough: 1 });
    const sandDarkM = lam2(rep(sandTex(), 3, 3), "#b98a4a", { rough: 1 });
    const volcM = lam2(rep(volcTex(), 2, 2), "#4a3524", { rough: 1 });
    const rockM = lam2(null, "#6a5a48", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const casuarinaM = lam2(null, "#1e4a2c", { rough: 1 });
    const leafM2 = lam2(null, "#3a9a4a", { rough: 1 });
    const frondM = lam2(null, "#2c7a3a", { rough: 1 });
    const seaM = lam2(null, "#2c6a9a", { rough: 0.6 });
    const riverM = lam2(null, "#3a7ab0", { rough: 0.6 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const redM = lam2(null, "#c81e1e", { rough: 0.8 });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const stoneM = lam2(null, "#8a8a82", { rough: 1 });
    const thatchM = lam2(null, "#c9a55a", { rough: 1 });
    const hutWallM = lam2(null, "#a8825a", { rough: 1 });
    const steelM = lam2(null, "#b8bcc4", { rough: 0.4 });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — warm FRONT sun (day preset az 150 / el 34)
    this.hemi = new T.HemisphereLight(0xdcecff, 0xd9b06a, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff3e0, 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0x9fd4ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffe0b0, 8, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };
    // a sand dune mound: a big smooth flattened dome with a lighter crest cap.
    // H = height, R = radius; the mound's foot sits at y=0.
    const dune = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number, m = sandM) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const dome = new T.Mesh(new T.SphereGeometry(rad, 20, 12), m);
      dome.scale.set(1.5, h / rad, 1.0); dome.position.y = 0; dome.castShadow = true; dome.receiveShadow = true; g.add(dome);
      const cap = new T.Mesh(new T.SphereGeometry(rad * 0.45, 16, 10), sandLightM);
      cap.scale.set(1.4, (h * 0.5) / (rad * 0.45), 0.9); cap.position.set(rad * 0.1, h * 0.55, 0); cap.castShadow = true; g.add(cap);
      return g;
    };
    // a CRESCENT (barchan) dune: three mounds in an arc — tall centre,
    // lower horns sweeping forward toward the camera.
    // (R1 lesson: dark horns read as a black triangle intruding at the
    // frame edge — the horns are golden sand like the rest now.)
    const crescentDune = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      dune(g, 0, -1.5, h, rad);
      dune(g, -rad * 1.15, 1.5, h * 0.55, rad * 0.7, sandM);
      dune(g, rad * 1.15, 1.5, h * 0.55, rad * 0.7, sandM);
      return g;
    };
    // a casuarina tree (cemara udang): slim trunk + stacked dark-green cones
    const casuarinaTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.1 * s, 0.16 * s, 3.4 * s, 7), trunkM);
      trunk.position.y = 1.7 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.1 * s, 2.2 * s, 8), casuarinaM);
      c1.position.y = 3.6 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.9 * s, 8), casuarinaM);
      c2.position.y = 4.9 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.5 * s, 1.5 * s, 8), leafM2);
      c3.position.y = 6.0 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a palm tree: leaning trunk + six drooping fronds
    const palmTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.2 * s, 4.2 * s, 7), trunkM);
      trunk.position.set(0.3 * s, 2.1 * s, 0); trunk.rotation.z = -0.14; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(2.6 * s, 0.08 * s, 0.5 * s), frondM);
        frond.position.set(0.6 * s + Math.cos(a) * 1.1 * s, 4.3 * s, Math.sin(a) * 1.1 * s);
        frond.rotation.y = -a; frond.rotation.z = -0.35; frond.castShadow = true; g.add(frond);
      }
      const nuts = new T.Mesh(new T.SphereGeometry(0.22 * s, 8, 6), woodM);
      nuts.position.set(0.6 * s, 4.0 * s, 0); g.add(nuts);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.01 });
      return g;
    };
    // MOUNT MERAPI far behind: a distant brown cone with a smoking
    // crater — SMALL and LIGHT, a volcano on the horizon, never a
    // black pyramid filling the frame. (R1 lesson: radius 26 / height
    // 34 at z=-95 read as a giant black pyramid with a white UFO disc
    // on top in shots 3 AND 4. The crater cylinder is gone; the smoke
    // is a loose cluster of soft overlapping puffs.)
    const merapi = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const merapiM = lam2(null, "#8a7a68", { rough: 1 });
      const cone = new T.Mesh(new T.ConeGeometry(11, 15, 10), merapiM);
      cone.position.y = 7.5; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(4.5, 4, 10), volcM);
      cap.position.y = 13; g.add(cap);
      const smokeT = cloudHD(4);
      for (let i = 0; i < 5; i++) {
        const sm = new T.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false, opacity: 0.5 });
        const s = new T.Sprite(sm);
        const sz = 6 + i * 1.4;
        s.scale.set(sz, sz * 0.55, 1);
        s.position.set(x + (i - 2) * 2.2, 16 + i * 1.6, z);
        this.group.add(s);
        this.smokes.push({ s, bx: x + (i - 2) * 2.2, by: 16 + i * 1.6, bz: z, ph: i * 1.3, speed: 0.25 + i * 0.05, size: sz });
      }
      return g;
    };
    // THE SEA: a wide blue band beyond the dunes
    const seaStrip = (parent: THREE.Object3D, x: number, z: number) => {
      const sea = new T.Mesh(new T.PlaneGeometry(60, 16), seaM);
      sea.rotation.x = -Math.PI / 2; sea.position.set(x, 0.06, z); parent.add(sea);
      return sea;
    };
    // THE OPAK RIVER: a blue band with sand banks on both sides
    const riverStrip = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const water = new T.Mesh(new T.PlaneGeometry(34, 5), riverM);
      water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, 0); g.add(water);
      dune(g, -14, 4.2, 1.2, 4, sandDarkM);
      dune(g, 14, -4.2, 1.2, 4, sandDarkM);
      return g;
    };
    // A BEACH HUT (warung): stilts + walls + a thatched prism roof + warm window
    const beachHut = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (const [lx, lz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]] as const) box(woodDarkM, 0.18, 0.9, 0.18, lx, 0.45, lz, g);
      box(hutWallM, 3.8, 2.0, 2.8, 0, 1.9, 0, g);
      const roofShape = new T.Shape();
      roofShape.moveTo(-2.6, 0); roofShape.lineTo(2.6, 0); roofShape.lineTo(0, 1.6); roofShape.closePath();
      const roofGeo = new T.ExtrudeGeometry(roofShape, { depth: 3.6, bevelEnabled: false });
      roofGeo.translate(0, 0, -1.8);
      const rf = new T.Mesh(roofGeo, thatchM);
      rf.rotation.y = Math.PI / 2;
      rf.position.set(0, 2.9, 0); rf.castShadow = true; g.add(rf);
      box(darkM, 0.8, 1.5, 0.1, -0.8, 1.65, 1.42, g);
      box(warmWinM, 1.0, 0.8, 0.08, 0.9, 2.2, 1.42, g);
      return g;
    };
    // THE MEASURING STICK (shot 5): a long pole with red/white bands,
    // planted at the guide's spot — the guide measures the dune with it.
    const measureStick = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 3.6, 8), woodM);
      pole.position.y = 1.8; pole.rotation.z = 0.08; pole.castShadow = true; g.add(pole);
      for (let i = 0; i < 4; i++) {
        const band = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.4, 8), i % 2 === 0 ? redM : whiteM);
        band.position.set(0.14 - i * 0.035, 0.6 + i * 0.8, 0); band.rotation.z = 0.08; g.add(band);
      }
      return g;
    };
    // THE SANDBOARD (shot 6): a flat board with bindings — driven along
    // slidePos(u) in update(), in lockstep with the hero sprite.
    // Long axis along Z (the slide direction), nose upturned at the
    // downhill (+Z) end; update() pitches it to the local slope.
    const sandboard = () => {
      const g = new T.Group();
      const board = new T.Mesh(new T.BoxGeometry(0.42, 0.07, 1.15), woodM);
      board.castShadow = true; g.add(board);
      const nose = new T.Mesh(new T.BoxGeometry(0.42, 0.06, 0.25), redM);
      nose.position.set(0, 0.02, 0.65); nose.rotation.x = -0.35; g.add(nose);
      for (const bz of [-0.25, 0.25]) {
        const bind = new T.Mesh(new T.BoxGeometry(0.3, 0.1, 0.16), darkM);
        bind.position.set(0, 0.08, bz); g.add(bind);
      }
      this.group.add(g);
      return g;
    };
    this.board = sandboard();
    this.board.visible = false;

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // sand ground + the dune field behind the actors
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), sandM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      // dunes + trees behind EVERY set — the trees stay OUTSIDE the
      // narrow portrait corridor (R1 lesson: palms at |x| 11-13 let
      // fronds poke into the frame edge as dark crosses)
      dune(g, cx - 16, -52, 7, 12);
      dune(g, cx + 14, -56, 9, 14);
      dune(g, cx + 28, -48, 6, 10);
      casuarinaTree(g, cx - 14, -30, 1.4);
      palmTree(g, cx + 15, -32, 1.5);
      casuarinaTree(g, cx - 15, -24, 1.3);
      palmTree(g, cx + 15, -26, 1.2);

      if (si === 0) {
        // THE GIANT CRESCENT DUNE (hook): the
        // dune fills the frame behind the trio,
        // sand blowing off its crest, the sea
        // behind at the edges.
        // (R1 lesson: the dune sat at z=-15 with
        // its front edge at z=-7.5 — the elder
        // and the villagers STOOD INSIDE it and
        // vanished, and the face filled the frame
        // as a flat yellow wall. The dune now
        // sits at z=-21, front edge -13.5: the
        // whole plaza is clear sand in front of
        // it, and the crest + sky read above it.)
        crescentDune(g, cx, -21, 7.5, 9);
        dune(g, cx - 14, -30, 5, 8, sandDarkM);
        dune(g, cx + 14, -30, 5, 8, sandDarkM);
        seaStrip(g, cx, -52);
        casuarinaTree(g, cx - 12, -20, 1.5);
        palmTree(g, cx + 13, -22, 1.4);
      }
      if (si === 1) {
        // THE DUNE FIELD: rows of crescent
        // dunes, the guide leading the trio
        // across a crest
        crescentDune(g, cx - 4, -18, 5, 7);
        crescentDune(g, cx + 6, -26, 6, 8);
        dune(g, cx - 12, -32, 4, 7, sandDarkM);
        casuarinaTree(g, cx - 12, -20, 1.5);
        palmTree(g, cx + 13, -22, 1.4);
      }
      if (si === 2) {
        // THE VOLCANIC SAND (close-up): a dark
        // volcanic-sand mound in front of the
        // hero, Merapi smoking far behind.
        // (R1 lesson: the mound sat at z=-11 with
        // its foot at z=-6 — the hero was buried
        // to the neck in it and the elder +
        // villagers vanished inside it. The mound
        // is now smaller and at z=-14.5, front
        // edge -10.3: everyone stands on clear
        // sand in front of it.)
        dune(g, cx, -14.5, 1.5, 4.2, volcM);
        dune(g, cx - 5.5, -16, 3.5, 6, sandDarkM);
        merapi(g, cx + 2, -125);
        casuarinaTree(g, cx - 12, -20, 1.5);
        palmTree(g, cx + 13, -22, 1.4);
      }
      if (si === 3) {
        // THE RIVER: the Opak carrying sand to
        // the sea, dunes rising on both banks.
        // A low sandbar island sits mid-river so
        // the water reads as a river, not a flat
        // blue stripe (R1 lesson).
        riverStrip(g, cx, -14);
        dune(g, cx, -14.5, 0.8, 2.5, sandLightM);
        dune(g, cx - 10, -26, 4.5, 7);
        dune(g, cx + 10, -26, 4.5, 7);
        casuarinaTree(g, cx - 12, -20, 1.5);
        palmTree(g, cx + 13, -22, 1.4);
      }
      if (si === 4) {
        // THE CRESCENT (re-hook): the giant
        // moon-crescent dune to climb, the
        // guide's measuring stick planted at
        // its foot. (R1 lesson: same burial as
        // shot 1 — the dune is pushed back to
        // z=-21 so the trio, the guide and the
        // stick all stand on clear sand.)
        crescentDune(g, cx, -21, 8, 9.5);
        dune(g, cx - 14, -32, 5, 8, sandDarkM);
        measureStick(g, cx - 2.6, -8.6);
        casuarinaTree(g, cx - 13, -26, 1.4);
        palmTree(g, cx + 14, -27, 1.3);
      }
      if (si === 5) {
        // THE SANDBOARDING SLOPE (golden): the
        // big crescent dune whose FACE the hero
        // slides down — slidePos(u) in story.ts
        // rides the dome surface, so the hero +
        // board are always ON the face, never
        // buried in it. (R1 lesson: the old slide
        // dune sat at z=-13 with its foot at
        // z=-3 — the whole slide path ran INSIDE
        // the mountain and the frame was an empty
        // orange wall for the full shot.)
        crescentDune(g, cx, -21, 7.5, 9);
        dune(g, cx - 12, -30, 4, 7, sandDarkM);
        dune(g, cx + 12, -30, 4, 7, sandDarkM);
        casuarinaTree(g, cx - 12, -20, 1.4);
        palmTree(g, cx + 13, -21, 1.3);
      }
      if (si === 6) {
        // THE DUNE FIELD AT SUNSET: dunes, the
        // sea, beach huts, palms — the farewell
        // pull-back
        crescentDune(g, cx - 5, -20, 6, 8);
        dune(g, cx + 9, -28, 5, 8, sandDarkM);
        beachHut(g, cx - 8.5, -22, 1.0);
        beachHut(g, cx + 8.0, -24, 0.9);
        seaStrip(g, cx, -52);
        dune(g, cx + 34, -95, 8, 16);
        dune(g, cx - 30, -98, 8, 16);
        casuarinaTree(g, cx - 9.5, -18, 1.5);
        palmTree(g, cx + 9.5, -19, 1.4);
        palmTree(g, cx - 12, -26, 1.6);
      }
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

    // drifting clouds — TWO PARKED ABOVE EVERY SET (the twice-learned
    // lesson: 12 random high clouds kept missing the narrow portrait
    // corridor, leaving the day sky empty in 5 of 7 shots). Parked low
    // (y 22-26, z -57..-61, just above the dunes) with a drift phase
    // that zeroes the random x-offset, so every shot's camera sees its
    // own clouds in the upper frame; plus 4 high ambient clouds for the
    // wide farewell pull-back.
    const cloudT = cloudHD(12);
    const mkCloud = (bx: number, by: number, bz: number, w: number, speed: number) => {
      const sm = new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: 0.95 });
      const s = new T.Sprite(sm);
      s.scale.set(w, w * 0.42, 1);
      s.position.set(bx, by, bz);
      this.group.add(s);
      this.clouds.push({ s, bx, by, bz, ph: 5.625, speed, w });
    };
    for (let s = 0; s < 7; s++) {
      const cx = SET_CXS[s];
      mkCloud(cx - 6 + (s % 2) * 3, 22 + (s % 3) * 1.5, -57, 28 + ((s * 7) % 6), 0.12);
      mkCloud(cx + 7 - (s % 2) * 3, 24 + (s % 3) * 1.5, -61, 26 + ((s * 11) % 6), 0.12);
    }
    for (let i = 0; i < 4; i++) mkCloud(-120 + i * 80, 29 + (i % 3) * 3, -68, 32 + (i % 3) * 6, 0.2);
    // drifting sand dust (golden motes, hot coastal air)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: "#f2d8a0", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.14, 0.3);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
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
    // golden shots: swap in the warm sunset sky dome
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantGolden = s.light === "golden";
    const wantTex = wantGolden ? this.skyGoldenTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // a warm bounce rides the current set's trio
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = 8 * flick;
    this.bounce.color.set("#ffe0b0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift across the sky (warmer at golden hour)
    for (const cl of this.clouds) {
      cl.s.position.x = cl.bx + ((tt * cl.speed + cl.ph * 8) % 90) - 45;
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + cl.ph) * 0.7;
      (cl.s.material as T.SpriteMaterial).opacity = 0.95;
    }
    // sand dust drifts and falls
    for (const pt of this.leaves) {
      const cyc = (tt * pt.speed * 0.12 + pt.ph * 0.13) % 1;
      pt.s.position.set(
        pt.bx + Math.sin(tt * 0.4 + pt.ph) * 1.2 + cyc * 3,
        Math.max(0.1, pt.by + 8 - cyc * 9),
        pt.bz + Math.cos(tt * 0.3 + pt.ph) * 0.6,
      );
      (pt.s.material as T.SpriteMaterial).opacity = 0.6 * Math.sin(Math.PI * Math.min(1, cyc * 1.1 + 0.05));
      const sc2 = pt.size * (1 + 0.15 * Math.sin(tt * 2 + pt.ph));
      pt.s.scale.set(sc2, sc2, 1);
    }
    // Merapi's smoke rises and drifts
    for (const sm of this.smokes) {
      const cyc = (tt * sm.speed * 0.1 + sm.ph * 0.13) % 1;
      sm.s.position.set(
        sm.bx + cyc * 6,
        sm.by + cyc * 4,
        sm.bz,
      );
      (sm.s.material as T.SpriteMaterial).opacity = 0.8 * (1 - cyc * 0.6);
      const sc3 = sm.size * (1 + cyc * 0.8);
      sm.s.scale.set(sc3, sc3 * 0.5, 1);
    }
    // trees sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // props bob (never frozen props)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    for (const d of this.drivers) {
      if (d.mode === "sine") d.g.position.x = d.bx + Math.sin(tt * d.speed + d.ph) * d.span;
      else d.g.position.x = d.bx + (((tt * d.speed + d.ph) % d.span) - d.span / 2);
    }
    // the sandboard rides slidePos(u) in shot 6, hidden elsewhere —
    // pitched to the local slope of the dune face (centred difference
    // so it stays tilted while the hero stands at the bottom of the
    // slide, instead of flattening out at u=1)
    if (id === 6) {
      const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      const [bx, by, bz] = slidePos(u);
      const [px, py, pz] = slidePos(Math.max(0, u - 0.01));
      const [nx, ny, nz] = slidePos(Math.min(1, u + 0.01));
      const tilt = Math.atan2(py - ny, Math.hypot(nx - px, nz - pz));
      this.board.visible = true;
      this.board.position.set(cx + bx, by + 0.06, bz);
      this.board.rotation.set(tilt, 0.12, 0);
    } else {
      this.board.visible = false;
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
