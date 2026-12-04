// Seger Beach, Lombok, as one three.js scene
// for the BAU NYALE short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, PRE-DAWN GOLD for the hunt and
// the legend, bright DAY for the empty beach
// after. THE ANOMALY is the sea itself: once a
// year, for a few hours before dawn, the
// shallows fill with nyale — colourful palolo
// sea worms (Palola viridis) rising to spawn —
// and thousands of Sasak people wade in with
// nets and buckets to catch them. Legend says
// the worms are Princess Mandalika, who threw
// herself from the Seger cliff into the sea so
// rival princes would not go to war over her.
// Five sets along X: A the hook beach (0),
// B the scooping close over the water (-30),
// C the Seger cliff of the legend (+30), D the
// tasting beach (+60), E the same beach in
// bright morning, empty (+90). Every camera
// looks roughly -Z. Land is y = 0; the sea
// water sits at y = -0.06 (UNLIT
// MeshBasicMaterial — the Pasar Terapung
// lesson: a twoTone water under golden light
// crushes blue to green).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeOut, ShotDef, SET_CXS, CLIFF, CLIFF_TOP_Y, DIVE_Z } from "./story";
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
  gr.addColorStop(0, "#3a3f6e");
  gr.addColorStop(0.4, "#8a5a8c");
  gr.addColorStop(0.7, "#e88a6a");
  gr.addColorStop(1, "#ffc98a");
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
const lakeTex = () => ctex("seaHD", 512, 512, (g, r) => {
  g.fillStyle = "#1d6a86"; g.fillRect(0, 0, 512, 512);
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
// pale gold beach sand with shell speckles
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#e6c98f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${170 + r() * 35 | 0},${115 + r() * 30 | 0},${0.25 + r() * 0.3})` : `rgba(${165 + r() * 35 | 0},${130 + r() * 30 | 0},${85 + r() * 25 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${245 + r() * 10 | 0},${240 + r() * 12 | 0},${225},${0.3 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 4, 1 + r() * 2, r() * 3, 0, Math.PI * 2); g.fill();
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

const WORM_COLS = ["#d23b2e", "#37b24d", "#e86a9a", "#8a5a2b", "#e8b23a"];
const WORM_GEO = (() => { const g = new THREE.CapsuleGeometry(0.07, 0.55, 3, 6); g.rotateZ(Math.PI / 2); return g; })();

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
// The puff system: soft white sprites. kinds:
// spray  — net-dip spray around the scoopers
// splash — shot 3: the burst where the
//          princess hits the water
// wisp   — shot 5: thin morning mist
type Gas = { s: T.Sprite; mat: T.SpriteMaterial; kind: string; setI: number; bx: number; by: number; bz: number; ph: number; size: number; delay: number };
type Worm = { m: T.Mesh; setI: number; bx: number; bz: number; ph: number; size: number; ring: boolean };
type Net = { g: T.Group; setI: number; ph: number };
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
  private worms: Worm[] = [];
  private nets: Net[] = [];
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(2026);
    this.waterTex = lakeTex();
    this.waterTex.wrapS = this.waterTex.wrapT = T.RepeatWrapping;
    // the lake is UNLIT (MeshBasicMaterial):
    // the golden twoTone preset crushes blue,
    // so a lit lake can never read teal-green
    // at golden hour. Basic keeps the texture
    // true; fog still hazes the distance peach.
    const waterM = new T.MeshBasicMaterial({ map: rep(this.waterTex, 5, 9) });
    const grassM = lam2(rep(grassTex(), 5, 5), "#ffffff", { rough: 1 });
    const sandM = lam2(rep(sandTex(), 5, 5), "#ffffff", { rough: 1 });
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

    // NYALE WORM: one squirming palolo worm on
    // the water surface (animated in update);
    // ring worms store an OFFSET from the dive
    // entry point and spread as the ring grows
    const worm = (parent: THREE.Object3D, setI: number, ox: number, oz: number, ring = false) => {
      const mat = new T.MeshBasicMaterial({ color: WORM_COLS[Math.floor(r() * WORM_COLS.length)] });
      const m = new T.Mesh(WORM_GEO, mat);
      if (ring) m.position.set(CLIFF[0] + ox * 0.3, 0.03, DIVE_Z + oz * 0.3);
      else m.position.set(ox, 0.03, oz);
      m.rotation.y = r() * 3.14;
      m.renderOrder = 2;
      parent.add(m);
      this.worms.push({ m, setI, bx: ox, bz: oz, ph: r() * 6.28, size: rr2(0.85, 1.35), ring });
      return m;
    };
    const wormBed = (parent: THREE.Object3D, setI: number, cxL: number, czL: number, n: number, spread = 2.6) => {
      for (let i = 0; i < n; i++) worm(parent, setI, cxL + rr2(-spread, spread), czL + rr2(-spread * 0.6, spread * 0.6));
    };
    // NET prop: pole + ring + hanging mesh bag,
    // dipped and lifted in update()
    const net = (parent: THREE.Object3D, setI: number, x: number, z: number) => {
      const g2 = new T.Group(); g2.position.set(x, 0.12, z); parent.add(g2);
      const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.7, 6), woodDarkM);
      pole.rotation.z = 0.9; pole.position.set(-0.55, 0.55, 0); pole.castShadow = true; g2.add(pole);
      const ring = new T.Mesh(new T.TorusGeometry(0.55, 0.045, 6, 18), steelDarkM);
      ring.rotation.x = Math.PI / 2 - 0.5; ring.position.set(0.25, 0.15, 0); g2.add(ring);
      const bag = new T.Mesh(new T.ConeGeometry(0.52, 0.85, 10, 1, true), new T.MeshBasicMaterial({ color: "#f5f2e8", wireframe: true, transparent: true, opacity: 0.55 }));
      bag.rotation.x = Math.PI; bag.position.set(0.25, -0.25, 0); g2.add(bag);
      this.nets.push({ g: g2, setI, ph: r() * 6.28 });
      return g2;
    };
    // BUCKET prop (catch buckets on the sand)
    const bucket = (parent: THREE.Object3D, x: number, z: number, col: string, tipped = false) => {
      const m = new T.Mesh(new T.CylinderGeometry(0.34, 0.26, 0.55, 12), lam2(null, col, { rough: 0.7 }));
      if (tipped) m.rotation.z = Math.PI / 2;
      m.position.set(x, 0.28, z); m.castShadow = true; parent.add(m);
      return m;
    };

    // ---------- BEACH SET builder (A..E) ----------
    const beachSet = (si: number) => {
      const cx = SET_CXS[si];
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // open water (z -6 .. -46)
      const water = new T.Mesh(new T.PlaneGeometry(30, 42), waterM);
      water.rotation.x = -Math.PI / 2; water.position.set(0, -0.06 + si * 0.001, -26);
      water.receiveShadow = true; g.add(water);
      // the sand strip the cast stands on (z -7 .. +9)
      const shore = new T.Mesh(new T.BoxGeometry(30, 0.5, 16), sandM);
      shore.position.set(0, -0.25, 1); shore.receiveShadow = true; g.add(shore);
      // grassy backshore behind the sand
      const back = new T.Mesh(new T.BoxGeometry(30, 0.5, 10), grassM);
      back.position.set(0, -0.22, 12); back.receiveShadow = true; g.add(back);
      // coastal hills across the bay + behind
      hill(g, -16, -32, 12, 9); hill(g, 17, -30, 11, 8); hill(g, -15, 8, 10, 7); hill(g, 16, 10, 10, 6.5);
      // shore dressing: trees + rocks
      tree(g, -11.5, 4.5, 1.25); tree(g, 12, 3.5, 1.4); tree(g, -13, 9, 1.0); tree(g, 13.5, 10, 1.1);
      rock(g, -6.5, -3.5, 1.0); rock(g, 7.5, -4, 0.8); rock(g, 10.5, 1.5, 0.9);

      if (si === 0 || si === 1) {
        // THE HUNT: worm beds carpet the shallows
        // + foam where the swarm churns the water
        // + spray puffs around the scoopers' nets
        if (si === 0) {
          wormBed(g, si, -2, -11, 16); wormBed(g, si, 3.5, -15, 14); wormBed(g, si, -6.5, -17, 10);
          foam(g, si, -2, -11, false); foam(g, si, 3.5, -15, false);
          for (let i = 0; i < 5; i++) gas(g, "spray", si, rr2(-3.4, 3.4), 0.2, rr2(-9.5, -6.5), rr2(1.2, 2.0));
        } else {
          wormBed(g, si, -0.5, -9.5, 22, 3.4); wormBed(g, si, -4.5, -14.5, 12); wormBed(g, si, 4, -13, 10);
          foam(g, si, -0.5, -9.5, false); foam(g, si, -4.5, -14.5, false);
          for (let i = 0; i < 5; i++) gas(g, "spray", si, rr2(-3.4, 3.4), 0.2, rr2(-10, -7), rr2(1.2, 2.0));
          // the hero's + friend's nets, dipping
          net(g, si, -0.4, -7.6); net(g, si, 2.3, -8.4);
          // catch buckets waiting on the sand edge
          bucket(g, -2.6, -4.3, "#d23b2e"); bucket(g, 0.4, -4.0, "#ffd23a"); bucket(g, 3.1, -4.4, "#1fa8b8");
        }
      }
      if (si === 2) {
        // THE LEGEND: the Seger cliff — a tall
        // rock stack at the water's edge; the
        // princess stands on top (cast.ts) and
        // dives to DIVE_Z
        const cliff = new T.Mesh(new T.CylinderGeometry(2.3, 3.4, CLIFF_TOP_Y + 0.4, 9), rockM);
        cliff.position.set(CLIFF[0], (CLIFF_TOP_Y + 0.4) / 2 - 0.4, CLIFF[1]);
        cliff.castShadow = true; cliff.receiveShadow = true; g.add(cliff);
        const cap = new T.Mesh(new T.DodecahedronGeometry(1.1, 0), rockM);
        cap.position.set(CLIFF[0] + 1.6, CLIFF_TOP_Y - 0.5, CLIFF[1] + 0.6);
        cap.scale.set(1, 0.7, 1); cap.castShadow = true; g.add(cap);
        const rock2 = new T.Mesh(new T.CylinderGeometry(1.2, 1.9, 2.4, 8), rockM);
        rock2.position.set(CLIFF[0] + 4.2, 0.8, CLIFF[1] - 1.5);
        rock2.castShadow = true; g.add(rock2);
        rock(g, CLIFF[0] - 3.4, CLIFF[1] + 2.5, 1.1);
        // the splash burst where she lands + the
        // foam ring + the ring of nyale spreading
        // from the entry point (driven in update)
        for (let i = 0; i < 7; i++) gas(g, "splash", si, CLIFF[0], 0.4, DIVE_Z, rr2(2.2, 3.6));
        foam(g, si, CLIFF[0], DIVE_Z, true);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2, rad = rr2(1.6, 3.2);
          worm(g, si, Math.cos(a) * rad, Math.sin(a) * rad, true);
        }
      }
      if (si === 3) {
        // THE TASTING: two food stalls + woven
        // mats with bowls of the catch
        const stall = (sx: number, sz: number, roofMat: THREE.Material) => {
          const body = new T.Mesh(new T.BoxGeometry(2.8, 0.8, 1.3), woodM);
          body.position.set(sx, 0.4, sz); body.castShadow = true; body.receiveShadow = true; g.add(body);
          for (const px of [-1.25, 1.25]) {
            const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.6, 6), woodDarkM);
            pole.position.set(sx + px, 1.3, sz); g.add(pole);
          }
          const canopy = new T.Mesh(new T.ConeGeometry(2.3, 1.0, 4), roofMat);
          canopy.rotation.y = Math.PI / 4; canopy.scale.set(1.25, 1, 0.8);
          canopy.position.set(sx, 2.95, sz); canopy.castShadow = true; g.add(canopy);
          for (let bi = 0; bi < 3; bi++) {
            const bowl = new T.Mesh(new T.CylinderGeometry(0.22, 0.15, 0.16, 10), bi % 2 ? steelM : roof2M);
            bowl.position.set(sx - 0.8 + bi * 0.8, 0.88, sz); g.add(bowl);
          }
        };
        stall(-3.6, -3.4, roofM); stall(3.8, -4.0, roof2M);
        for (const [mx, mz, mc] of [[-1.2, 0.4, "#c0353a"], [1.5, -0.2, "#1fa8b8"], [0.1, -3.2, "#d9a41c"]] as const) {
          const mat2 = new T.Mesh(new T.BoxGeometry(2.2, 0.07, 1.5), lam2(null, mc, { rough: 1 }));
          mat2.position.set(mx, 0.04, mz); mat2.receiveShadow = true; g.add(mat2);
          const bowl = new T.Mesh(new T.CylinderGeometry(0.24, 0.16, 0.17, 10), steelM);
          bowl.position.set(mx + 0.4, 0.16, mz); g.add(bowl);
        }
      }
      if (si === 4) {
        // TOO LATE: the same beach, empty — one
        // tipped-over bucket, thin morning wisps
        bucket(g, 2.2, -2.5, "#d23b2e", true);
        for (let i = 0; i < 3; i++) gas(g, "wisp", si, rr2(-5, 5), 0.7, rr2(-20, -8), rr2(7, 11), 0, "#ffe9d2");
      }
      return g;
    };

    beachSet(0);
    beachSet(1);
    beachSet(2);
    beachSet(3);
    beachSet(4);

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
    // ---- THE PUFFS: cycles drive the net
    // spray; shot-3 progress drives the splash
    const uSet = (setI: number) => {
      const sh = SHOTS[setI];
      return clamp01((f - sh.a) / Math.max(1, sh.b - sh.a));
    };
    for (const g of this.gases) {
      const u = uSet(g.setI);
      if (g.kind === "spray") {
        // net-dip spray around the scoopers:
        // little white puffs cycling low
        const cyc = (tt * 0.9 + g.ph * 0.53) % 1;
        g.s.position.set(g.bx + Math.sin(tt * 0.9 + g.ph) * 0.3, 0.15 + cyc * 0.9, g.bz);
        const sc2 = g.size * (0.5 + cyc * 1.1);
        g.s.scale.set(sc2, sc2 * 0.6, 1);
        g.mat.opacity = 0.34 * (1 - cyc * 0.6);
      } else if (g.kind === "splash") {
        // the princess hits the water at u~0.68
        // of shot 3: a burst blooms + fades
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
    // the foam patches pulse over the worm
    // beds; set C's foam is the splash ring —
    // it only blooms after the princess lands
    for (const fm of this.foams) {
      const u = uSet(fm.setI);
      const base = fm.setI === 2 ? (u < 0.68 ? 0.05 : 1.2 + (u - 0.68) * 9) : 1.3 + 0.5 * Math.sin(tt * 2 + fm.setI * 2);
      const sc2 = base * (1 + 0.07 * Math.sin(tt * 6 + fm.setI * 2));
      fm.m.scale.set(sc2, sc2, 1);
      fm.mat.opacity = fm.setI === 2 ? 0.42 : 0.3 + 0.08 * Math.sin(tt * 5 + fm.setI);
    }

    // ---- THE NYALE: every worm squirms ----
    for (const w of this.worms) {
      const sq = Math.sin(tt * 8 + w.ph);
      if (w.ring) {
        const e = easeOut(clamp01((uSet(2) - 0.68) / 0.22));
        w.m.position.set(CLIFF[0] + w.bx * (0.3 + e), 0.03, DIVE_Z + w.bz * (0.3 + e));
        const sc3 = w.size * Math.max(0.001, e);
        w.m.scale.set(sc3, sc3, sc3);
      } else {
        w.m.position.y = 0.03 + 0.02 * Math.sin(tt * 5 + w.ph);
        w.m.scale.set(w.size * (1 + 0.22 * sq), w.size, w.size * (1 - 0.15 * sq));
      }
      w.m.rotation.y = w.ph + 0.45 * Math.sin(tt * 6 + w.ph);
    }
    // the nets dip and lift over the worm beds
    for (const n of this.nets) {
      n.g.rotation.x = -0.3 + 0.32 * Math.sin(tt * 1.6 + n.ph);
      n.g.position.y = 0.12 + 0.09 * Math.sin(tt * 2.3 + n.ph);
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
