// Lake Nyos, Cameroon, as one three.js scene
// for the DANAU NYOS short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, GOLDEN light for the disaster,
// bright DAY for the degassing pipe today.
// THE ANOMALY is the lake itself: a calm green
// crater lake that burps out a thick white CO2
// cloud — heavier than air — which rolls down
// into the valley village. Five sets along X:
// A the hook lake shore (0), B the eruption
// close over the lake (-30), C the valley
// village at dusk (+30), D the same village the
// morning after (+60), E the degassing pipe on
// the lake today (+90). Every camera looks
// roughly -Z. Land is y = 0; the lake water
// sits at y = -0.06 (UNLIT MeshBasicMaterial —
// the Pasar Terapung lesson: a twoTone water
// under golden light crushes blue to green).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeOut, ShotDef, SET_CXS, VENT } from "./story";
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

// dawn sky: peach-gold at the horizon, warm
// rose mid, soft mauve up top — never flat
const skyTexDawn = () => ctex("sky_dawn", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#6a4f8c");
  gr.addColorStop(0.4, "#d98a7a");
  gr.addColorStop(0.7, "#f7b96a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// bright day sky for shot 5
const skyTexDay = () => ctex("sky_day", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.45, "#5e9bd9");
  gr.addColorStop(0.75, "#9cc3e8");
  gr.addColorStop(1, "#cfe4f7");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// lake water: deep green-teal with pale glints
// and slow ripple streaks — never flat
const lakeTex = () => ctex("lakeHD", 512, 512, (g, r) => {
  g.fillStyle = "#256f74"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(${60 + r() * 60 | 0},${150 + r() * 60 | 0},${150 + r() * 50 | 0},${0.1 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 3 + r() * 18, 1 + r() * 2);
  }
  for (let i = 0; i < 80; i++) {
    g.fillStyle = `rgba(${225 + r() * 30 | 0},${235 + r() * 20 | 0},${245},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 10 + r() * 30, 1 + r() * 2);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${12 + r() * 22 | 0},${60 + r() * 30 | 0},${70 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 4 + r() * 8, 0, 0, Math.PI * 2); g.fill();
  }
});
// highland grass: layered greens with tufts —
// shore strips, village ground, the hills
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#6f9448"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${80 + r() * 50 | 0},${140 + r() * 50 | 0},${55 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${140 + r() * 50 | 0},${165 + r() * 40 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 2 + r() * 6);
  }
  for (let i = 0; i < 50; i++) {
    g.fillStyle = `rgba(${95 + r() * 40 | 0},${80 + r() * 30 | 0},${50 + r() * 25 | 0},${0.18 + r() * 0.22})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 3 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dirt street: packed red-brown earth with
// stones and wheel ruts
const dirtTex = () => ctex("dirtHD", 256, 512, (g, r) => {
  g.fillStyle = "#9a6a44"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(${120 + r() * 60 | 0},${85 + r() * 40 | 0},${50 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 512, 1 + r() * 4, 1 + r() * 4);
  }
  for (const rx of [58, 188]) {
    g.fillStyle = "rgba(90,58,32,0.5)"; g.fillRect(rx, 0, 12, 512);
    g.fillStyle = "rgba(190,150,105,0.35)"; g.fillRect(rx + 12, 0, 5, 512);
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
// leafy canopy: layered green blobs
const leafTex = () => ctex("leafHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e7a3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 40 | 0},${130 + r() * 60 | 0},${50 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${80 + r() * 60 | 0},${180 + r() * 50 | 0},${70 + r() * 35 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 9, 0, Math.PI * 2); g.fill();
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
// The gas system: soft white sprites. kinds:
// erupt  — shot 1: the cloud bursts at the vent
//          and rolls toward the shore (+z)
// plume  — the boiling column over the vent
// creep  — shot 3: the cloud creeps down the
//          village street, hugging the ground
// wisp   — shot 4: thin leftover mist
// fountain — shot 5: the degassing jet spray
type Gas = { s: T.Sprite; mat: T.SpriteMaterial; kind: string; setI: number; bx: number; by: number; bz: number; ph: number; size: number; delay: number };
type Foam = { m: T.Mesh; mat: T.MeshBasicMaterial; setI: number; big: boolean };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xe59d78, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private skyDawnTex!: T.Texture;
  private skyDayTex!: T.Texture;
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
  private foams: Foam[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(1986);
    this.waterTex = lakeTex();
    this.waterTex.wrapS = this.waterTex.wrapT = T.RepeatWrapping;
    // the lake is UNLIT (MeshBasicMaterial):
    // the golden twoTone preset crushes blue,
    // so a lit lake can never read teal-green
    // at golden hour. Basic keeps the texture
    // true; fog still hazes the distance peach.
    const waterM = new T.MeshBasicMaterial({ map: rep(this.waterTex, 5, 9) });
    const grassM = lam2(rep(grassTex(), 5, 5), "#ffffff", { rough: 1 });
    const hillM = lam2(rep(grassTex(), 6, 3), "#ffffff", { rough: 1 });
    const dirtM = lam2(rep(dirtTex(), 1, 6), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const woodDarkM = lam2(null, "#5a3a20", { rough: 0.9 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const trunkM = lam2(null, "#6a4a2a", { rough: 1 });
    const wallM = lam2(null, "#e8dcc4", { rough: 0.95 });
    const wall2M = lam2(rep(woodTex(), 2, 1), "#d8c8a8", { rough: 0.95 });
    const roofM = lam2(null, "#b4552d", { rough: 0.95 });
    const roof2M = lam2(null, "#7a4a8a", { rough: 0.95 });
    const rockM = lam2(null, "#8a8578", { rough: 1 });
    const steelM = lam2(null, "#c8ccd2", { rough: 0.45 });
    const steelDarkM = lam2(null, "#5a6068", { rough: 0.6 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture picked per shot light)
    this.skyDawnTex = skyTexDawn();
    this.skyDayTex = skyTexDay();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDawnTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // the low sun: a warm disc on the horizon
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#ffcf9e", transparent: true, depthWrite: false, opacity: 0.85, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(34, 34, 1);
      this.sunDisc.position.set(40, 18, -140);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }

    // lights — warm FRONT key for the golden shots, bright day after
    this.hemi = new T.HemisphereLight(0xffd9b0, 0x5a6a72, 0.6);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xffd9b0, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xffb060, 0.7);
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
    // FOAM: a white boiling patch on the water at the vent
    const foam = (parent: THREE.Object3D, setI: number, x: number, z: number, big: boolean) => {
      const mat = new T.MeshBasicMaterial({ color: "#e9f5f2", transparent: true, opacity: 0.6, depthWrite: false });
      const m = new T.Mesh(new T.CircleGeometry(1, 26), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.03, z);
      m.renderOrder = 2;
      parent.add(m);
      this.foams.push({ m, mat, setI, big });
      return m;
    };
    // HILL: a big grass cone — the crater rim
    // and the valley slopes
    const hill = (parent: THREE.Object3D, x: number, z: number, rad: number, h: number) => {
      const m = new T.Mesh(new T.ConeGeometry(rad, h, 9), hillM);
      m.position.set(x, h / 2 - 1.5, z);
      m.rotation.y = r() * 3;
      parent.add(m);
      return m;
    };
    // TREE: trunk + layered canopy spheres; the
    // canopy sways a breath in the breeze
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.13, 0.2, 2.4, 7), trunkM);
      trunk.position.set(0, 1.2, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 2.6, 0); g.add(crown);
      for (const [ox, oy, oz, cr] of [[0, 0.7, 0, 1.5], [-0.9, 0.2, 0.2, 1.0], [0.9, 0.3, -0.2, 1.05], [0.1, 0.1, 0.8, 0.9]] as const) {
        const c = new T.Mesh(new T.SphereGeometry(cr, 10, 8), leafM);
        c.position.set(ox, oy, oz); c.castShadow = true; crown.add(c);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.03 });
      return g;
    };
    // VILLAGE HOUSE: plaster or plank walls, a
    // pyramid roof, a door and one window
    // (warm-lit at dusk in set C, dark in set D)
    const house = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, lit = false, alt = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(3.1, 2.1, 2.7), alt ? wall2M : wallM);
      body.position.set(0, 1.05, 0); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.5, 1.5, 4), alt ? roof2M : roofM);
      roof.rotation.y = Math.PI / 4; roof.scale.set(1.3, 1, 1.15);
      roof.position.set(0, 2.85, 0); roof.castShadow = true; g.add(roof);
      const door = new T.Mesh(new T.BoxGeometry(0.75, 1.4, 0.06), woodDarkM);
      door.position.set(-0.6, 0.7, 1.36); g.add(door);
      if (lit) {
        const winF = new T.Mesh(new T.BoxGeometry(0.95, 0.95, 0.06), woodDarkM);
        winF.position.set(0.75, 1.25, 1.36); g.add(winF);
        const win = new T.Mesh(new T.PlaneGeometry(0.8, 0.8), basic("#ffd27a"));
        win.position.set(0.75, 1.25, 1.4); g.add(win);
      } else {
        const win = new T.Mesh(new T.BoxGeometry(0.85, 0.85, 0.06), woodDarkM);
        win.position.set(0.75, 1.25, 1.36); g.add(win);
      }
      return g;
    };
    // ROCKS on the shore
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), rockM);
      m.position.set(x, 0.2, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // ---------- LAKE SET builder (A, B, E) ----------
    const lakeSet = (si: number, withPipe: boolean) => {
      const cx = SET_CXS[si];
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // open water (z -6 .. -46)
      const water = new T.Mesh(new T.PlaneGeometry(30, 42), waterM);
      water.rotation.x = -Math.PI / 2; water.position.set(0, -0.06 + si * 0.001, -26);
      water.receiveShadow = true; g.add(water);
      // the shore strip the cast stands on (z -7 .. +9)
      const shore = new T.Mesh(new T.BoxGeometry(30, 0.5, 16), grassM);
      shore.position.set(0, -0.25, 1); shore.receiveShadow = true; g.add(shore);
      // far shore + crater rim hills
      const far = new T.Mesh(new T.BoxGeometry(30, 0.5, 12), grassM);
      far.position.set(0, -0.25, -50); far.receiveShadow = true; g.add(far);
      hill(g, -13, -56, 17, 15); hill(g, 2, -60, 21, 19); hill(g, 15, -55, 15, 12);
      hill(g, -19, -26, 12, 10); hill(g, 19.5, -24, 11, 9); hill(g, -18, -6, 9, 7); hill(g, 18.5, -4, 9, 6.5);
      // shore dressing: trees + rocks
      tree(g, -11.5, -3, 1.25); tree(g, 12, -4.5, 1.4); tree(g, -13, 3, 1.0); tree(g, 13.5, 2, 1.1);
      rock(g, -6.5, -4.5, 1.2); rock(g, 7.5, -5, 0.9); rock(g, -9, -1, 0.7); rock(g, 10.5, 0.5, 1.0);
      // the boiling foam at the vent + the gas column
      foam(g, si, VENT[0], VENT[1], si === 1);
      if (si !== 4) {
        for (let i = 0; i < (si === 1 ? 9 : si === 0 ? 4 : 6); i++) {
          gas(g, "plume", si, VENT[0] + rr2(-1.2, 1.2), 0.4, VENT[1] + rr2(-1.2, 1.2), rr2(3, 4.6));
        }
      }
      if (si === 0) {
        // HOOK: the cloud bursts at the vent and
        // ROLLS toward the shore — staggered puffs
        // with a head start so frame 0 already
        // shows the cloud huge and moving.
        for (let i = 0; i < 9; i++) {
          gas(g, "erupt", si, rr2(-3.5, 3.5), 1.0, VENT[1], rr2(5, 8), i * 0.055);
        }
      }
      if (withPipe) {
        // THE DEGASSING RIG: a raft + a tall pipe
        // at the vent, fountaining water skyward
        const raft = new T.Mesh(new T.CylinderGeometry(1.9, 1.9, 0.5, 14), steelDarkM);
        raft.position.set(VENT[0], 0.05, VENT[1]); raft.castShadow = true; g.add(raft);
        const pipe = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 3.6, 10), steelM);
        pipe.position.set(VENT[0], 2.0, VENT[1]); pipe.castShadow = true; g.add(pipe);
        const nozzle = new T.Mesh(new T.ConeGeometry(0.5, 0.7, 10), steelDarkM);
        nozzle.position.set(VENT[0], 4.1, VENT[1]); g.add(nozzle);
        // a second, smaller pipe further out
        const pipe2 = new T.Mesh(new T.CylinderGeometry(0.2, 0.24, 2.2, 8), steelM);
        pipe2.position.set(4.2, 1.1, -19); pipe2.castShadow = true; g.add(pipe2);
        const raft2 = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.4, 12), steelDarkM);
        raft2.position.set(4.2, 0.0, -19); g.add(raft2);
        // the fountain spray: puffs cycling up
        // and raining back down
        for (let i = 0; i < 9; i++) {
          gas(g, "fountain", si, VENT[0], 4.4, VENT[1], rr2(1.8, 2.8), 0, "#eaf6ff");
        }
        for (let i = 0; i < 5; i++) {
          gas(g, "fountain2", si, 4.2, 2.4, -19, rr2(1.2, 2.0), 0, "#eaf6ff");
        }
        // spray foam ring at the main pipe base
        foam(g, si, VENT[0], VENT[1], false);
      }
      return g;
    };

    // ---------- VILLAGE SET builder (C, D) ----------
    const villageSet = (si: number, lit: boolean) => {
      const cx = SET_CXS[si];
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground + the dirt street running away
      const ground = new T.Mesh(new T.PlaneGeometry(30, 84), grassM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -22);
      ground.receiveShadow = true; g.add(ground);
      const street = new T.Mesh(new T.PlaneGeometry(5.2, 84), dirtM);
      street.rotation.x = -Math.PI / 2; street.position.set(0, 0.012, -22);
      street.receiveShadow = true; g.add(street);
      // houses on both sides of the street
      const rows: [number, number, number][] = [
        [-5.6, -5, 0.12], [5.8, -8, -0.1], [-6.0, -13, 0.06], [5.5, -17, -0.14],
        [-5.7, -21, 0.1], [6.1, -25, -0.06], [-6.2, -29, 0.14], [5.7, -33, -0.1],
      ];
      rows.forEach(([hx, hz, ry], i) => {
        house(g, hx, hz, rr2(0.92, 1.12), ry + (hx < 0 ? 0.25 : -0.25), lit, i % 3 === 1);
      });
      // trees between the houses + hills behind
      tree(g, -9.5, -10, 1.3); tree(g, 9.8, -14, 1.15); tree(g, -10, -24, 1.45);
      tree(g, 10.2, -28, 1.25); tree(g, -8.8, -34, 1.1); tree(g, 9.2, -4, 1.0);
      hill(g, -12, -52, 18, 14); hill(g, 6, -58, 22, 18); hill(g, 16, -50, 14, 11);
      if (lit) {
        // DUSK: the gas creeps in from the far
        // end of the street (the lake side)
        for (let i = 0; i < 10; i++) {
          gas(g, "creep", si, rr2(-3.4, 3.4), 0.9, -30, rr2(8, 12), i * 0.05);
        }
      } else {
        // MORNING AFTER: thin leftover wisps
        for (let i = 0; i < 4; i++) {
          gas(g, "wisp", si, rr2(-4, 4), 0.7, rr2(-24, -6), rr2(7, 11), 0, "#ffe9d2");
        }
      }
      return g;
    };

    lakeSet(0, false);
    lakeSet(1, false);
    villageSet(2, true);
    villageSet(3, false);
    lakeSet(4, true);

    // drifting clouds — warm dawn puffs for the
    // golden shots, bright day clouds after
    const CLOUD_DAWN = { lit: "#ffe0b8", mid: "#f0a878", shade: "#c07888" };
    const cloudDawnT = cloudHD(41, CLOUD_DAWN);
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    for (let i = 0; i < 9; i++) {
      const dawn = i % 3 !== 2;
      const sm = new T.SpriteMaterial({ map: dawn ? cloudDawnT : cloudDayT, transparent: true, depthWrite: false, opacity: dawn ? 0.7 : 0.5, color: "#ffffff" });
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
    // sky texture follows the shot light: dawn
    // gold for shots 1-4, bright day after
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantTex = s.light === "golden" ? this.skyDawnTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // the sun disc rides the camera; it fades
    // out once the day shot starts
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set(Lp.sunDisc);
    discMat.opacity = s.light === "golden" ? 0.85 : 0.12;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(40, 18, -140));
    // a soft warm bounce rides the current set
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 3 * flick;
    this.bounce.color.set(id <= 4 ? "#ffd9a8" : "#ffe0a8");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // the lake itself drifts: texture offset
    this.waterTex.offset.x = (tt * 0.008) % 1;
    this.waterTex.offset.y = (tt * 0.004) % 1;
    // clouds drift across the sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    // tree crowns sway in the breeze
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // ---- THE GAS: per-set progress drives the
    // eruption / creep; cycles drive plume + jet
    const uSet = (setI: number) => {
      const sh = SHOTS[setI];
      return clamp01((f - sh.a) / Math.max(1, sh.b - sh.a));
    };
    for (const g of this.gases) {
      const u = uSet(g.setI);
      if (g.kind === "plume") {
        const cyc = (tt * 0.5 + g.ph * 0.37) % 1;
        g.s.position.set(g.bx + Math.sin(tt * 0.7 + g.ph) * 0.4, 0.3 + cyc * 5.2, g.bz);
        const sc2 = g.size * (0.55 + cyc * 1.7);
        g.s.scale.set(sc2, sc2 * 0.6, 1);
        g.mat.opacity = (g.setI === 1 ? 0.5 : 0.4) * (1 - cyc * 0.55);
      } else if (g.kind === "erupt") {
        // head start +0.22: at frame 0 the front
        // is already rolling toward the shore
        const p = clamp01(u * 1.05 + 0.34 - g.delay);
        const e = easeOut(p);
        g.s.position.set(g.bx + Math.sin(tt * 0.6 + g.ph) * 0.8, 0.9 + e * 1.1 - e * e * 0.4, g.bz + e * 17.5);
        const sc2 = g.size * (0.5 + e * 1.15);
        g.s.scale.set(sc2, sc2 * 0.55, 1);
        g.mat.opacity = 0.4 * Math.sin(Math.PI * Math.min(1, p * 1.12));
      } else if (g.kind === "creep") {
        const p = clamp01(u * 1.05 + 0.12 - g.delay);
        const e = easeOut(p);
        g.s.position.set(g.bx + Math.sin(tt * 0.4 + g.ph) * 0.7, 0.85 + Math.sin(tt * 0.8 + g.ph) * 0.15, g.bz + e * 33);
        const sc2 = g.size * (0.6 + e * 1.1);
        g.s.scale.set(sc2, sc2 * 0.42, 1);
        g.mat.opacity = 0.4 * Math.sin(Math.PI * Math.min(1, p * 1.1));
      } else if (g.kind === "wisp") {
        g.s.position.set(g.bx + Math.sin(tt * 0.1 + g.ph) * 2.0, g.by + Math.sin(tt * 0.16 + g.ph) * 0.12, g.bz);
        g.s.scale.set(g.size, g.size * 0.4, 1);
        g.mat.opacity = 0.13 + 0.03 * Math.sin(tt * 0.4 + g.ph);
      } else if (g.kind === "fountain" || g.kind === "fountain2") {
        const top = g.kind === "fountain" ? 7.2 : 4.2;
        const cyc = (tt * 0.85 + g.ph * 0.61) % 1;
        const arc = 1 - (2 * cyc - 1) * (2 * cyc - 1);
        g.s.position.set(g.bx + Math.sin(g.ph * 9) * cyc * 1.7, g.by + top * arc, g.bz + Math.cos(g.ph * 7) * cyc * 1.7);
        const sc2 = g.size * (0.5 + cyc * 1.3);
        g.s.scale.set(sc2, sc2 * 0.7, 1);
        g.mat.opacity = 0.5 * (1 - cyc * 0.45);
      }
    }
    // the boiling foam patches pulse + grow
    for (const fm of this.foams) {
      const u = uSet(fm.setI);
      const base = fm.big ? 1.7 + u * 4.2 : fm.setI === 4 ? 2.2 : 1.4 + u * 1.6;
      const sc2 = base * (1 + 0.07 * Math.sin(tt * 6 + fm.setI * 2));
      fm.m.scale.set(sc2, sc2, 1);
      fm.mat.opacity = fm.setI === 4 ? 0.36 : 0.34 + 0.1 * Math.sin(tt * 5 + fm.setI);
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
