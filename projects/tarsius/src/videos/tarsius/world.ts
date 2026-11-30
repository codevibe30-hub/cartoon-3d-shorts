// The Sulawesi dusk forest as one three.js scene
// for the Tarsius short — the SAMPLE style
// (mromidev/claude-animated-shorts): a BRIGHT
// dusk rainforest — peach-gold sky, a big pale
// moon rising, giant layered-canopy trees,
// lianas, ferns, drifting fireflies and low mist.
// Six stage sets along X: A the hook trunk
// clearing (also the closing set), B the forest
// path, C the close branch, D the head-turn
// trunk, E the ear hunt, F the leap gap. Every
// camera looks roughly -Z and the cast sprites
// act inside the 3D space. ALL ground cards lie
// FLAT (y <= 0.1): no plane ever pokes above its
// set's silhouette.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, TRUNK_A } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// dusk sky dome texture: dusky rose top melting
// into a peach-gold horizon (the golden preset)
const skyTexDusk = (Lp: LightPreset, key: string) => {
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

// forest floor: mossy olive with leaf-litter
// flecks, fallen-leaf patches and bright spores
const floorTex = () => ctex("floorHD", 512, 512, (g, r) => {
  g.fillStyle = "#5c6e3c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 52; i++) {
    g.fillStyle = ["#4c5e30", "#6b7d44", "#55663a", "#71824c"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 90, 18 + r() * 52, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 240; i++) { // fallen leaves
    g.fillStyle = ["#8a6a42", "#a3804e", "#77572f", "#97a04e"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(240,250,210,${0.10 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
});
// tropical canopy: layered saturated greens
const leafTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#3d6b2f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    g.fillStyle = ["#4d8038", "#2f5724", "#5f9a48", "#457739", "#6fae57"][(r() * 5) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 46, 10 + r() * 32, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 320; i++) {
    g.fillStyle = `rgba(235,250,200,${0.08 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
});
// rough dark bark with moss streaks
const barkTex = () => ctex("barkHD", 256, 512, (g, r) => {
  g.fillStyle = "#6b4e33"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 44; i++) {
    g.fillStyle = ["#59402a", "#7d5f3d", "#4e3823"][(r() * 3) | 0];
    g.fillRect(r() * 200, r() * 512, 8 + r() * 26, 40 + r() * 110);
  }
  for (let i = 0; i < 20; i++) { // moss
    g.fillStyle = `rgba(90,130,60,${0.25 + r() * 0.35})`;
    g.beginPath(); g.ellipse(r() * 256, 330 + r() * 182, 8 + r() * 22, 14 + r() * 30, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(40,26,14,${0.25 + r() * 0.3})`;
    g.lineWidth = 1.5 + r() * 2;
    const x = r() * 256;
    g.beginPath(); g.moveTo(x, r() * 200); g.lineTo(x + (r() - 0.5) * 20, 200 + r() * 300); g.stroke();
  }
});
// the dirt path: warm packed earth with prints
const pathTex = () => ctex("pathHD", 512, 512, (g, r) => {
  g.fillStyle = "#9a7c50"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = ["#8a6c42", "#ab8c5c", "#7d6038", "#b59a68"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 24 + r() * 80, 14 + r() * 44, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 380; i++) {
    g.fillStyle = `rgba(255,244,214,${0.12 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(70,50,26,${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteTex = () => ctex("moteDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,250,220,0.7)"); gr.addColorStop(1, "rgba(255,250,220,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const moonTex = () => ctex("moonDisc", 256, 256, (g, r) => {
  const gr = g.createRadialGradient(128, 128, 40, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,252,238,1)"); gr.addColorStop(0.82, "rgba(255,246,220,0.95)"); gr.addColorStop(0.92, "rgba(255,240,205,0.35)"); gr.addColorStop(1, "rgba(255,240,205,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 12; i++) { // faint craters
    g.fillStyle = `rgba(214,198,160,${0.10 + r() * 0.12})`;
    g.beginPath(); g.ellipse(70 + r() * 110, 70 + r() * 110, 6 + r() * 16, 5 + r() * 12, r() * 3, 0, 7); g.fill();
  }
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Bird = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xe8a878, 40, 520);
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
  private trees: { g: T.Group; ph: number }[] = [];
  private lianas: { g: T.Group; ph: number }[] = [];
  private flyPts!: T.Points;
  private flyPos!: Float32Array;
  private flySpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(777);
    const floor = lam2(rep(floorTex(), 42, 42), "#ffffff", { rough: 1 });
    const leafM = lam2(rep(leafTex("leafA"), 2, 2), "#ffffff", { rough: 1 });
    const leafM2 = lam2(rep(leafTex("leafB"), 2, 2), "#eef4e2", { rough: 1 });
    const barkM = lam2(rep(barkTex(), 1, 2), "#ffffff", { rough: 1 });
    const pathM = lam2(rep(pathTex(), 3, 10), "#ffffff", { rough: 1 });
    const darkM = lam2(null, "#2c343c", { rough: 1 });

    // sky dome (follows the camera in update)
    const lp0 = LIGHTS.golden;
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDusk(lp0, "golden"), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights
    this.hemi = new T.HemisphereLight(0xffd9b0, 0x8fa3c0, 0.85);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xffc890, 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xffd9a8, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffe4bb, 0.3, 30, 1.6);
    this.group.add(this.bounce);

    // the forest floor: one huge mossy disc
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), floor);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);

    // the rising moon + its glow (far -Z, rides
    // above the canopy in every shot)
    const moon = new T.Sprite(new T.SpriteMaterial({ map: moonTex(), transparent: true, depthWrite: false, fog: false, opacity: 0.95 }));
    moon.scale.set(52, 52, 1);
    moon.position.set(26, 58, -190);
    moon.renderOrder = -9;
    this.group.add(moon);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, fog: false, color: new T.Color("#ffedbe"), opacity: 0.5 }));
    glow.scale.set(120, 120, 1);
    glow.position.set(26, 58, -195);
    glow.renderOrder = -10;
    this.group.add(glow);

    // ---------- tree builders ----------
    // a rainforest giant: thick trunk, buttress
    // roots, layered canopy blobs; sways gently
    const makeTree = (x: number, z: number, s: number, canopyY = 11) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.55 * s, 0.95 * s, canopyY * s, 8), barkM);
      trunk.position.set(0, (canopyY * s) / 2, 0);
      trunk.castShadow = true;
      g.add(trunk);
      for (let i = 0; i < 4; i++) { // buttress roots
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const root = new T.Mesh(new T.ConeGeometry(0.5 * s, 2.6 * s, 6), barkM);
        root.position.set(Math.cos(a) * 0.95 * s, 0.9 * s, Math.sin(a) * 0.95 * s);
        root.rotation.z = Math.cos(a) * 0.5;
        root.rotation.x = -Math.sin(a) * 0.5;
        root.castShadow = true;
        g.add(root);
      }
      const blobs = 4 + Math.floor(r() * 2);
      for (let i = 0; i < blobs; i++) {
        const b = new T.Mesh(new T.SphereGeometry((2.6 + r() * 1.6) * s, 10, 8), i % 2 ? leafM : leafM2);
        b.position.set((r() - 0.5) * 4.6 * s, (canopyY + r() * 1.8) * s, (r() - 0.5) * 4.6 * s);
        b.scale.y = 0.66;
        b.castShadow = true;
        g.add(b);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      this.trees.push({ g, ph: r() * 6.28 });
      return g;
    };
    // a plain clinging trunk (the tarsius stage
    // poles): tall bare bole + a small crown
    const makePole = (x: number, z: number, rad: number, h = 15) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(rad * 0.8, rad, h, 9), barkM);
      trunk.position.set(0, h / 2, 0);
      trunk.castShadow = true;
      g.add(trunk);
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.SphereGeometry(2.2 + r() * 1.2, 9, 7), i % 2 ? leafM : leafM2);
        b.position.set((r() - 0.5) * 3.4, h + 0.6 + r() * 1.2, (r() - 0.5) * 3.4);
        b.scale.y = 0.66;
        b.castShadow = true;
        g.add(b);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      this.trees.push({ g, ph: r() * 6.28 });
      return g;
    };
    // a horizontal branch at height y spanning
    // x0..x1 at depth z
    const makeBranch = (cx: number, z: number, x0: number, x1: number, y: number, rad = 0.22) => {
      const len = x1 - x0;
      const b = new T.Mesh(new T.CylinderGeometry(rad * 0.8, rad, len, 7), barkM);
      b.rotation.z = Math.PI / 2;
      b.position.set(cx + (x0 + x1) / 2, y, z);
      b.castShadow = true;
      this.group.add(b);
      // leaf tufts along it
      for (let i = 0; i < 3; i++) {
        const t = new T.Mesh(new T.SphereGeometry(0.9 + r() * 0.5, 8, 6), i % 2 ? leafM : leafM2);
        t.position.set(cx + x0 + (i + 0.5) * (len / 3), y + 0.55, z - 0.3);
        t.scale.y = 0.6;
        this.group.add(t);
      }
      return b;
    };
    // a hanging liana: thin vine + leaf cluster,
    // swaying from its anchor
    const makeLiana = (x: number, y: number, z: number, len: number) => {
      const g = new T.Group();
      const vine = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, len, 5), lam2(null, "#5d7040", { rough: 1 }));
      vine.position.set(0, -len / 2, 0);
      g.add(vine);
      const tuft = new T.Mesh(new T.SphereGeometry(0.85, 8, 6), leafM2);
      tuft.position.set(0.2, -len, 0);
      tuft.scale.y = 0.7;
      g.add(tuft);
      g.position.set(x, y, z);
      this.group.add(g);
      this.lianas.push({ g, ph: r() * 6.28 });
      return g;
    };
    const treeRow = (cx: number, cz: number, x0: number, x1: number, step: number, s = 1) => {
      for (let x = x0; x <= x1; x += step) {
        if (Math.abs(x - cx) < 6.5) continue; // keep the camera corridor open
        makeTree(x + (r() - 0.5) * 2.0, cz + (r() - 0.5) * 3.0, s * (0.9 + r() * 0.5));
      }
    };
    const bush = (x: number, z: number, s: number) => {
      const b = new T.Mesh(new T.SphereGeometry(1.15 * s, 9, 7), r() < 0.5 ? leafM : leafM2);
      b.position.set(x, 0.55 * s, z);
      b.scale.y = 0.62;
      b.castShadow = true;
      this.group.add(b);
    };
    const fern = (x: number, z: number, s: number) => {
      const g = new T.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fr = new T.Mesh(new T.ConeGeometry(0.16 * s, 1.7 * s, 5), lam2(null, i % 2 ? "#4d8038" : "#5f9a48", { rough: 1 }));
        fr.position.set(Math.cos(a) * 0.5 * s, 0.62 * s, Math.sin(a) * 0.5 * s);
        fr.rotation.z = Math.cos(a) * 0.85;
        fr.rotation.x = -Math.sin(a) * 0.85;
        g.add(fr);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      return g;
    };

    // ---------- set A: the hook trunk clearing ----------
    makePole(TRUNK_A[0], TRUNK_A[2], 0.85, 16);                    // THE near trunk the giant tarsius clings to
    treeRow(0, -26, -38, 38, 6.5, 1.25);                           // the giant forest wall behind
    makeTree(-13, -13, 1.05); makeTree(14.5, -14, 1.1);            // side giants, clear of the corridor
    makeTree(-17, -8, 0.9); makeTree(18, -8.5, 0.95);
    makeLiana(-6.5, 12.5, -15, 6.5); makeLiana(8.5, 13, -16, 7.5); makeLiana(-11, 12, -20, 5.5);
    bush(-7.5, -5.4, 0.9); bush(9.2, -5.8, 1.0); bush(-12.5, -4.6, 0.7); bush(14, -5, 0.8);
    fern(-4.6, -6.4, 1.0); fern(5.8, -6.8, 1.1); fern(-9.5, -3.4, 0.8); fern(11.5, -3.2, 0.85);
    // a fallen log on the clearing floor
    const log = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, 4.8, 8), barkM);
    log.rotation.z = Math.PI / 2; log.rotation.y = 0.4;
    log.position.set(-8.6, 0.32, -3.6);
    log.castShadow = true;
    this.group.add(log);

    // ---------- set B: the forest path ----------
    const path = new T.Mesh(new T.PlaneGeometry(7.5, 34), pathM);
    path.rotation.x = -Math.PI / 2;
    path.position.set(-30, 0.045, -13);
    path.receiveShadow = true;
    this.group.add(path);
    makeTree(-37.5, -9, 1.0); makeTree(-23, -10, 1.05);            // path-side giants, clear of the walk corridor
    makeTree(-38.5, -18, 1.15); makeTree(-22, -19, 1.1);
    treeRow(-30, -27, -52, -8, 6.5, 1.2);
    makeBranch(-30, -13.4, -4.6, 1.8, 4.6, 0.26);                  // the watching tarsius's branch (spans x -34.6..-28.2 rel.)
    makeLiana(-35, 12, -16, 6); makeLiana(-24.5, 12.5, -15, 7);
    bush(-36.5, -6.4, 0.85); bush(-23.8, -6.6, 0.9); bush(-40, -13, 0.75);
    fern(-34.8, -5.6, 0.95); fern(-25.4, -5.9, 1.0); fern(-36.8, -12.5, 0.8);

    // ---------- set C: the close branch ----------
    makeTree(30, -13.5, 1.15);
    makeBranch(30, -11.3, -3.4, 3.4, 3.02, 0.24);                  // the tarsius's branch (feet at y≈3.0)
    treeRow(30, -27, 8, 52, 6.5, 1.2);
    makeTree(19.5, -12, 1.0); makeTree(41.5, -12.5, 1.05);
    makeLiana(24, 12.5, -16, 6.5); makeLiana(37, 12, -17, 5.5);
    bush(23.5, -5.6, 0.9); bush(37.5, -5.4, 0.85);
    fern(26.5, -6.6, 1.0); fern(34.5, -6.9, 0.95);

    // ---------- set D: the head-turn trunk ----------
    makePole(60, -12.4, 0.8, 15);                                  // the turning tarsius's trunk
    treeRow(60, -27, 38, 82, 6.5, 1.2);
    makeTree(49.5, -13, 1.0); makeTree(71, -14, 1.05);
    makeLiana(54, 12, -16, 7); makeLiana(67.5, 12.5, -15, 6);
    bush(52.5, -5.6, 0.85); bush(68, -5.4, 0.9);
    fern(56, -6.6, 1.0); fern(65, -6.8, 0.9);

    // ---------- set E: the ear hunt ----------
    makeTree(88.4, -12.6, 1.1);
    makeBranch(90, -11.0, -1.6, 3.6, 2.02, 0.2);                   // the low branch (tarsius feet at y≈2.0)
    // the beetle's twig reaching toward the tarsius
    const twig = new T.Mesh(new T.CylinderGeometry(0.05, 0.09, 3.4, 6), barkM);
    twig.position.set(91.1, 1.95, -9.9);
    twig.rotation.z = 1.15; twig.rotation.x = 0.5;
    this.group.add(twig);
    treeRow(90, -27, 68, 112, 6.5, 1.2);
    makeTree(79.5, -13, 0.95); makeTree(101, -14, 1.0);
    makeLiana(84, 12, -16, 6); makeLiana(96.5, 12.5, -17, 7);
    bush(81.5, -5.4, 0.8); bush(99, -5.6, 0.85);
    fern(86, -6.6, 1.0); fern(94.5, -6.7, 0.95);

    // ---------- set F: the leap gap ----------
    makePole(116.3, -11.6, 0.72, 14);                              // the launch trunk
    makePole(124.7, -11.6, 0.72, 14);                              // the landing trunk
    treeRow(120, -27, 98, 142, 6.5, 1.2);
    makeTree(108, -14, 1.0); makeTree(133, -13.5, 1.05);
    makeLiana(113, 12, -17, 6.5); makeLiana(128, 12.5, -16, 5.5);
    bush(111, -5.6, 0.85); bush(130, -5.4, 0.9);
    fern(115.5, -6.6, 1.0); fern(125.5, -6.8, 0.95); fern(120, -7.6, 0.8);

    // ---------- scattered dressing: moss mounds + rocks ----------
    // hand-placed clear of every actor corridor
    // (actor zones sit |x-cx| < 4.5, z -1..-7 of
    // each set centre)
    const drift = (x: number, z: number, s: number) => {
      const d = new T.Mesh(new T.SphereGeometry(1.6, 14, 10), floor);
      d.scale.set(s, s * 0.3, s * 0.7);
      d.position.set(x, 0, z);
      d.receiveShadow = true;
      this.group.add(d);
    };
    const rock = (x: number, z: number, s: number) => {
      const b = new T.Mesh(new T.DodecahedronGeometry(s, 0), lam2(null, "#7a7264", { rough: 1 }));
      b.position.set(x, s * 0.4, z);
      b.rotation.set(x * 1.3, z * 2.1, x * 0.7);
      b.scale.y = 0.75;
      b.castShadow = true;
      this.group.add(b);
    };
    for (const cx of [0, -30, 30, 60, 90, 120]) {
      drift(cx - 8.5, -6.5, 1.6); drift(cx + 9, -9.5, 2.0); drift(cx - 11, -13.5, 2.4);
      drift(cx + 12, -4.2, 1.3); drift(cx + 6.5, -14, 1.5); drift(cx - 6.8, -11.5, 1.2);
      rock(cx - 9.5, -12.5, 0.8); rock(cx + 10.5, -7.2, 0.65); rock(cx + 13, -13.5, 1.0); rock(cx - 13.5, -5.2, 0.7);
    }

    // MIST: low dusk mist breathing at the floor
    // of the hook clearing + the path + the gap
    this.addPuff(-2, 0.7, -8.5, 5.2, 0.9, "#ffe9c9", 11, 0.05);
    this.addPuff(3.5, 0.6, -9.5, 4.2, 0.8, "#ffe2c0", 47, 0.06);
    this.addPuff(-30, 0.7, -9, 4.8, 0.9, "#ffe9c9", 23, 0.05);
    this.addPuff(120, 0.7, -9, 4.8, 0.9, "#ffe9c9", 31, 0.05);

    // bats crossing the dusk sky
    const batMat = new T.MeshBasicMaterial({ color: "#33262e", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.4, 1.0, 4), batMat);
      bm.scale.set(1.15, 1, 0.22); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -20 + (i - 1) * 24, cy: 17 + i * 1.8, cz: -40 - i * 5, r: 4.5 + i, ph: i * 1.7, sp: 0.6 + i * 0.14 });
    }

    // drifting dusk clouds (sprites, house pattern)
    for (let i = 0; i < 9; i++) {
      const sm = new T.SpriteMaterial({ map: cloudHD(100 + i * 7), transparent: true, depthWrite: false, opacity: 0.85, fog: false, color: new T.Color("#f9cfa4") });
      const sp = new T.Sprite(sm);
      const sc = 46 + r() * 55;
      sp.scale.set(sc, sc * 0.42, 1);
      sp.position.set(-190 + r() * 380, 42 + r() * 30, -120 - r() * 90);
      sp.renderOrder = -9;
      this.group.add(sp);
      this.clouds.push({ s: sp, vx: 0.35 + r() * 0.5 });
    }

    // FIREFLIES: a drifting, blinking cloud of
    // points in a local box around the camera
    {
      const N = 340;
      this.flyPos = new Float32Array(N * 3);
      this.flySpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.flyPos[i * 3] = (r() - 0.5) * 56;
        this.flyPos[i * 3 + 1] = 0.3 + r() * 15;
        this.flyPos[i * 3 + 2] = (r() - 0.5) * 56;
        this.flySpd[i] = 0.25 + r() * 0.5;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.flyPos, 3));
      const mat = new T.PointsMaterial({ map: moteTex(), color: 0xe4f78e, size: 0.34, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true });
      this.flyPts = new T.Points(geo, mat);
      this.flyPts.frustumCulled = false;
      this.group.add(this.flyPts);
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
    this.bounce.color.set("#ffe9c4");

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const tr of this.trees) {
      tr.g.rotation.z = 0.016 * Math.sin(tt * 0.8 + tr.ph);
      tr.g.rotation.x = 0.010 * Math.sin(tt * 0.63 + tr.ph * 1.7);
    }
    for (const li of this.lianas) {
      li.g.rotation.x = 0.07 * Math.sin(tt * 0.9 + li.ph);
      li.g.rotation.z = 0.05 * Math.sin(tt * 0.7 + li.ph * 1.3);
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
      (pf.s.material as T.SpriteMaterial).opacity = 0.30 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
      bd.s.rotation.z = 0.5 * Math.sin(tt * 9 + bd.ph); // wing-flap shudder
    }
    this.flyPts.position.set(cam.position.x, 0, cam.position.z - 6);
    (this.flyPts.material as T.PointsMaterial).opacity = 0.55 + 0.3 * Math.sin(tt * 2.2);
    {
      const pos = this.flyPos, dt = 1 / FPS;
      for (let i = 0; i < this.flySpd.length; i++) {
        pos[i * 3 + 1] += Math.sin(tt * 0.9 + i * 1.7) * dt * 0.35;
        pos[i * 3] += (0.02 + Math.sin(tt * 0.7 + i) * 0.012);
        if (pos[i * 3 + 1] < 0.2) pos[i * 3 + 1] = 0.2;
        if (pos[i * 3 + 1] > 16) pos[i * 3 + 1] = 16;
        if (pos[i * 3] > 28) pos[i * 3] = -28;
      }
      (this.flyPts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
