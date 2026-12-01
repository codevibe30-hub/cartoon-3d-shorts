// The Nepal Himalaya as one three.js scene
// for the Nepal flag short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT Himalayan day, and a
// mountain plaza dominated by a GIANT waving
// Nepal flag. Seven sets along X over one stone
// plaza: A the flag plaza (0), B the Himalaya
// panorama (-30), C the emblem garden (+30),
// D the constitution book (+60), E the geometry
// table (+90), F the flag row (+120), G the
// mountain farewell (+150). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space. The set is BRIGHT: a warm
// FRONT sun (day preset re-aimed az 150 / el
// 34 — the Tarsius cure), a blue graded sky
// with drifting clouds, layered snow mountains
// and rhododendron. NO square plane ever
// reads as a floating rectangle: roofs are
// tiered pagoda slabs, mountains are cones
// with snow caps, the flag is a shaped
// double-pennon — never a bare vertical plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GROUND_Y } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// sky dome texture: a SATURATED Himalayan blue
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

// grass: layered greens with blade speckle
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#4d8a3c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${40 + r() * 50 | 0},${110 + r() * 70 | 0},${30 + r() * 40 | 0},${0.15 + r() * 0.3})` : `rgba(${150 + r() * 60 | 0},${190 + r() * 40 | 0},${80 + r() * 50 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 2 + r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${30 + r() * 30 | 0},${80 + r() * 40 | 0},${25 + r() * 25 | 0},${0.12 + r() * 0.14})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 26, 0, 0, 7); g.fill();
  }
});
// stone plaza: warm grey flags with speckle
const stoneTex = () => ctex("stoneHD", 512, 512, (g, r) => {
  g.fillStyle = "#9a938a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(${110 + r() * 50 | 0},${100 + r() * 45 | 0},${90 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${190 + r() * 40 | 0},${180 + r() * 35 | 0},${165 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 4);
  }
  for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(60,55,50,0.25)"; g.fillRect(0, y, 512, 2); }
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(60,55,50,0.18)"; g.fillRect(x, 0, 2, 512); }
});
// mountain rock: cold grey-blue with snow speckle
const rockTex = () => ctex("rockHD", 256, 256, (g, r) => {
  g.fillStyle = "#7a8ba3"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${70 + r() * 60 | 0},${90 + r() * 60 | 0},${120 + r() * 60 | 0},${0.12 + r() * 0.22})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4);
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(235,242,250,${0.1 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
// plastered wall: warm cream with brick hint
const wallTex = () => ctex("wallHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8d9b8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${180 + r() * 50 | 0},${150 + r() * 40 | 0},${100 + r() * 40 | 0},${0.08 + r() * 0.16})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 5);
  }
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(150,110,70,0.16)"; g.fillRect(0, y, 256, 2); }
});
// wood: warm planks (stalls, poles, lectern)
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#7a5230"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 36) { g.fillStyle = "rgba(40,24,10,0.55)"; g.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${40 + r() * 70 | 0},${25 + r() * 45 | 0},${10 + r() * 20 | 0},${0.08 + r() * 0.16})`;
    g.fillRect(r() * 256, r() * 256, 4 + r() * 22, 1.4);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Petal = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type FlagWave = { g: T.Group; ph: number };

// the Nepal flag outline: two stacked triangles
// (double-pennon) — hoist along Y, fly along +X
const nepalFlagShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 5);
  s.lineTo(2.1, 3.9);
  s.lineTo(0.95, 3.35);
  s.lineTo(2.5, 2.0);
  s.lineTo(0, 0);
  return s;
};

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
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private petals: Petal[] = [];
  private sways: Sway[] = [];
  private flags: FlagWave[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grassM = lam2(rep(grassTex(), 6, 6), "#86b364", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 8), "#b0a89e", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6e6258", { rough: 1 });
    const wallM = lam2(rep(wallTex(), 2, 2), "#efe0bd", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 2), "#a97d52", { rough: 1 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#7c5a38", { rough: 1 });
    const leafM = lam2(null, "#3f7d33", { rough: 1 });
    const leafLightM = lam2(null, "#5da244", { rough: 1 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6b4a2e", { rough: 1 });
    const rockM = lam2(rep(rockTex(), 3, 3), "#8a9bb5", { rough: 1 });
    const snowM = lam2(null, "#f4f8ff", { rough: 1 });
    const crimsonM = new T.MeshLambertMaterial({ color: "#DC143C", side: T.DoubleSide });
    const blueM = new T.MeshLambertMaterial({ color: "#003893", side: T.DoubleSide });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const greyFlagM = new T.MeshLambertMaterial({ color: "#9aa0a8", side: T.DoubleSide });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    const lp0 = LIGHTS.day;
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(lp0, "day"), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — warm FRONT sun (day preset az 150 / el 34)
    this.hemi = new T.HemisphereLight(0xdcecff, 0xb49a78, 0.55);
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
    // a snow mountain: rock cone + white cap cone
    // (the cap sits nearly flush — a wide cap
    // reads as a flat white shelf over the rock)
    const mountain = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 7), rockM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(rad * 0.32, h * 0.28, 7), snowM);
      cap.position.y = h * 0.86; g.add(cap);
      return g;
    };
    // a Nepali house: plastered walls + tiered
    // pagoda roof (two shrinking slabs + finial)
    const house = (parent: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, ry: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(wallM, w, h, d, 0, h / 2, 0, g);
      box(stoneDarkM, w + 0.3, 0.5, d + 0.3, 0, 0.25, 0, g);
      box(stoneDarkM, 0.9, 1.9, 0.12, 0, 0.95, d / 2 + 0.02, g);
      box(wallM, 0.7, 0.7, 0.1, -w / 4, h * 0.62, d / 2 + 0.02, g);
      box(wallM, 0.7, 0.7, 0.1, w / 4, h * 0.62, d / 2 + 0.02, g);
      const r1 = new T.Mesh(new T.BoxGeometry(w + 1.2, 0.22, d + 1.2), woodDarkM);
      r1.position.set(0, h + 0.4, 0); r1.rotation.x = 0.12; r1.castShadow = true; g.add(r1);
      const r2 = new T.Mesh(new T.BoxGeometry(w * 0.7, 0.2, d * 0.7), woodM);
      r2.position.set(0, h + 1.0, 0); r2.rotation.x = 0.12; r2.castShadow = true; g.add(r2);
      box(woodDarkM, 0.18, 0.7, 0.18, 0, h + 1.5, 0, g);
      return g;
    };
    // a rhododendron bush: short trunk + pink/red
    // blossom spheres (the national flower)
    const rhodo = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.2 * s, 1.4 * s, 7), trunkM);
      trunk.position.y = 0.7 * s; trunk.castShadow = true; g.add(trunk);
      for (const [ox, oy, oz, cr, col] of [[0, 1.9, 0, 1.0, "#d94f6e"], [0.7, 1.6, 0.3, 0.75, "#e86e9a"], [-0.7, 1.7, -0.2, 0.8, "#c94f5e"], [0.2, 1.5, -0.6, 0.7, "#e86e9a"]] as [number, number, number, number, string][]) {
        const c = new T.Mesh(new T.SphereGeometry(cr * s, 9, 7), lam2(null, col));
        c.position.set(ox * s, oy * s, oz * s); c.scale.y = 0.7; c.castShadow = true; g.add(c);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // a prayer-flag string: a line between two
    // points with small coloured triangles hung
    // along it — they flutter in the wind
    const prayerString = (parent: THREE.Object3D, a: [number, number, number], b: [number, number, number]) => {
      const g = new T.Group(); parent.add(g);
      const va = new T.Vector3(...a), vb = new T.Vector3(...b);
      const len = va.distanceTo(vb);
      const line = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, len, 4), woodDarkM);
      line.position.copy(va).lerp(vb, 0.5);
      line.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      g.add(line);
      const cols = ["#2c6fd0", "#f2ede2", "#c0353a", "#2c7a4a", "#e8b64a"];
      const tri = new THREE.Shape();
      tri.moveTo(-0.16, 0); tri.lineTo(0.16, 0); tri.lineTo(0, -0.34); tri.lineTo(-0.16, 0);
      for (let i = 1; i < 9; i++) {
        const p = va.clone().lerp(vb, i / 9);
        const f = new T.Mesh(new THREE.ShapeGeometry(tri), new T.MeshLambertMaterial({ color: cols[i % 5], side: T.DoubleSide }));
        f.position.copy(p); f.position.y -= 0.02;
        f.rotation.z = (r() - 0.5) * 0.2;
        g.add(f);
      }
      return g;
    };
    // THE Nepal flag: blue border shape behind a
    // crimson double-pennon, white crescent moon
    // up top and a twelve-rayed white sun below.
    // Returns the waving group (pivot at the
    // pole-top hoist corner); register in flags
    // so update() waves it every frame.
    const nepalFlag = (parent: THREE.Object3D, x: number, y: number, z: number, s: number, poleH = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      if (poleH > 0) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, poleH, 8), woodDarkM);
        pole.position.set(0, -poleH / 2, 0); pole.castShadow = true; g.add(pole);
        const knob = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#c9a13a"));
        knob.position.set(0, 0.15, 0); g.add(knob);
      }
      const shape = nepalFlagShape();
      const border = new T.Mesh(new THREE.ShapeGeometry(shape), blueM);
      border.scale.set(1.09 * s, 1.05 * s, 1); border.position.set(-0.06 * s, -5.25 * s, -0.02); g.add(border);
      const field = new T.Mesh(new THREE.ShapeGeometry(shape), crimsonM);
      field.scale.set(s, s, s); field.position.set(0, -5 * s, 0); g.add(field);
      // crescent moon: white disc + crimson disc offset
      const moon = new T.Mesh(new T.CircleGeometry(0.42 * s, 20), whiteM);
      moon.position.set(0.78 * s, -0.95 * s, 0.03); g.add(moon);
      const moonCut = new T.Mesh(new T.CircleGeometry(0.36 * s, 20), crimsonM);
      moonCut.position.set(0.95 * s, -0.88 * s, 0.04); g.add(moonCut);
      // twelve-rayed sun
      const sunG = new T.Group(); sunG.position.set(1.0 * s, -3.55 * s, 0.03); g.add(sunG);
      const disc = new T.Mesh(new T.CircleGeometry(0.34 * s, 20), whiteM);
      sunG.add(disc);
      for (let i = 0; i < 12; i++) {
        const ray = new T.Mesh(new T.BoxGeometry(0.07 * s, 0.42 * s, 0.01), whiteM);
        const a = (i / 12) * Math.PI * 2;
        ray.position.set(Math.cos(a) * 0.52 * s, Math.sin(a) * 0.52 * s, 0);
        ray.rotation.z = a - Math.PI / 2;
        sunG.add(ray);
      }
      this.flags.push({ g, ph: r() * 6.28 });
      return g;
    };
    // a dull rectangular flag on a pole (the
    // boring comparison flags of shot 6)
    const rectFlag = (parent: THREE.Object3D, x: number, z: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, h, 6), woodDarkM);
      pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
      const f = new T.Mesh(new T.PlaneGeometry(1.3, 0.85), greyFlagM);
      f.position.set(0.68, h - 0.5, 0); f.rotation.z = -0.04; g.add(f);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // grass ground + the stone plaza
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), grassM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const plaza = new T.Mesh(new T.PlaneGeometry(5.4, 50), stoneM);
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(cx, 0.01, -16); plaza.receiveShadow = true; g.add(plaza);
      // low stone edging along the plaza
      box(stoneDarkM, 0.35, 0.3, 50, cx - 2.85, 0.15, -16, g);
      box(stoneDarkM, 0.35, 0.3, 50, cx + 2.85, 0.15, -16, g);
      // distant Himalaya behind EVERY set
      mountain(g, cx - 14, -50, 26, 11);
      mountain(g, cx + 12, -54, 30, 13);
      mountain(g, cx + 26, -46, 20, 9);

      if (si === 0) {
        // FLAG PLAZA (hook): the GIANT flag on a
        // tall pole centre-back, prayer strings,
        // houses both sides, rhododendron
        nepalFlag(g, cx - 0.2, 8.5, -13.5, 1.5, 8.5);
        prayerString(g, [cx - 5.5, 6.0, -11], [cx - 0.4, 7.8, -13.2]);
        prayerString(g, [cx + 5.5, 6.0, -11], [cx + 0.2, 7.8, -13.2]);
        house(g, cx - 7.6, -8, 5.2, 4.6, 2.6, 0.12);
        house(g, cx + 7.8, -10, 5.6, 4.8, 2.8, -0.1);
        house(g, cx - 8.2, -20, 4.8, 4.4, 2.5, 0.3);
        house(g, cx + 8.4, -22, 5.0, 4.4, 2.6, -0.28);
        rhodo(g, cx - 5.6, -13.5, 1.15);
        rhodo(g, cx + 5.8, -17.5, 1.0);
        box(stoneDarkM, 6, 0.4, 0.4, cx - 6.4, 0.2, -5.2, g);
        box(stoneDarkM, 6, 0.4, 0.4, cx + 6.4, 0.2, -5.2, g);
      }
      if (si === 1) {
        // HIMALAYA PANORAMA: stepped terraces
        // falling away both sides + a hut + peaks
        for (const side of [-1, 1]) {
          for (let step = 0; step < 5; step++) {
            const w = 4.2, x = cx + side * (4.6 + step * 4.4);
            box(grassM, w, 0.9 - step * 0.12, 46, x, 0.45 - step * 0.14, -16, g);
            const wt = new T.Mesh(new T.PlaneGeometry(w - 0.5, 44), stoneM);
            wt.rotation.x = -Math.PI / 2; wt.position.set(x, 0.92 - step * 0.12, -16); wt.receiveShadow = true; g.add(wt);
          }
        }
        mountain(g, cx - 8, -38, 18, 8);
        mountain(g, cx + 9, -41, 22, 9);
        house(g, cx - 8.6, -18, 4.6, 4.2, 2.4, 0.5);
        rhodo(g, cx + 6.2, -20, 1.1);
        prayerString(g, [cx - 6, 5.5, -10], [cx + 6, 5.5, -10]);
      }
      if (si === 2) {
        // EMBLEM GARDEN: the giant sun (12 rays)
        // and crescent moon on stands, garden
        // wall, rhododendron — the background
        // stays quiet so the emblems win
        const sunG = new T.Group(); sunG.position.set(cx - 2.2, 3.4, -12.5); g.add(sunG);
        const sDisc = new T.Mesh(new T.CircleGeometry(1.3, 24), whiteM);
        sunG.add(sDisc);
        for (let i = 0; i < 12; i++) {
          const ray = new T.Mesh(new T.BoxGeometry(0.22, 1.3, 0.06), whiteM);
          const a = (i / 12) * Math.PI * 2;
          ray.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0);
          ray.rotation.z = a - Math.PI / 2;
          sunG.add(ray);
        }
        const standS = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, 3.4, 8), woodDarkM);
        standS.position.set(cx - 2.2, 1.7, -13.5); standS.castShadow = true; g.add(standS);
        const moonShape = new THREE.Shape();
        moonShape.absarc(0, 0, 1.3, Math.PI * 0.12, Math.PI * 1.38, false);
        const moonHole = new THREE.Path();
        moonHole.absarc(0.55, 0.3, 1.12, Math.PI * 0.08, Math.PI * 1.42, false);
        moonShape.holes.push(moonHole);
        const moon = new T.Mesh(new THREE.ShapeGeometry(moonShape, 24), whiteM);
        moon.position.set(cx + 2.2, 3.6, -12.5); g.add(moon);
        const standM = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, 3.6, 8), woodDarkM);
        standM.position.set(cx + 2.2, 1.8, -13.5); standM.castShadow = true; g.add(standM);
        box(stoneDarkM, 14, 0.8, 0.5, cx, 0.4, -15.5, g);
        rhodo(g, cx - 5.2, -13.2, 1.3);
        rhodo(g, cx + 5.4, -13.4, 1.2);
      }
      if (si === 3) {
        // THE CONSTITUTION: a giant open book on
        // a stone lectern — the flag drawn on its
        // left page, pillars behind, candles
        const lect = new T.Group(); lect.position.set(cx, 0, -12); g.add(lect);
        box(stoneDarkM, 2.2, 1.0, 1.6, 0, 0.5, 0, lect);
        box(stoneM, 1.8, 0.4, 1.3, 0, 1.2, 0, lect);
        const pageL = new T.Group(); pageL.position.set(-0.85, 1.55, 0); pageL.rotation.set(0.42, 0, 0.1); lect.add(pageL);
        box(whiteM, 1.7, 0.08, 2.3, 0, 0, 0, pageL);
        const pageR = new T.Group(); pageR.position.set(0.85, 1.55, 0); pageR.rotation.set(0.42, 0, -0.1); lect.add(pageR);
        box(whiteM, 1.7, 0.08, 2.3, 0, 0, 0, pageR);
        // the flag drawn on the left page
        const flagShape = nepalFlagShape();
        const mini = new T.Mesh(new THREE.ShapeGeometry(flagShape), crimsonM);
        mini.scale.set(0.42, 0.42, 1); mini.position.set(-0.55, 0.06, 0.35); mini.rotation.x = -Math.PI / 2; pageL.add(mini);
        const miniB = new T.Mesh(new THREE.ShapeGeometry(flagShape), blueM);
        miniB.scale.set(0.45, 0.45, 1); miniB.position.set(-0.56, 0.05, 0.35); miniB.rotation.x = -Math.PI / 2; pageL.add(miniB);
        // construction lines on the right page
        for (let i = 0; i < 4; i++) {
          const ln = new T.Mesh(new T.BoxGeometry(1.3, 0.02, 0.06), lam2(null, "#3d6fb4"));
          ln.position.set(0, 0.06, -0.7 + i * 0.45); pageR.add(ln);
        }
        box(stoneDarkM, 1.0, 2.4, 0.5, cx - 6.5, 1.2, -13.5, g);
        box(stoneDarkM, 1.0, 2.4, 0.5, cx + 6.5, 1.2, -13.5, g);
        for (const [bx, bz] of [[-2.4, -9.5], [2.4, -9.8]] as [number, number][]) {
          const candle = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 0.7, 8), new T.MeshBasicMaterial({ color: "#ffd98a" }));
          candle.position.set(cx + bx, 0.35, bz); g.add(candle);
          box(woodDarkM, 0.5, 0.2, 0.5, cx + bx, 0.1, bz, g);
        }
        rhodo(g, cx - 5.0, -14.5, 1.1);
      }
      if (si === 4) {
        // THE GEOMETRY TABLE: a giant compass
        // draws an arc on a huge blue sheet, a
        // long ruler, glowing construction lines
        const tab = new T.Group(); tab.position.set(cx, 0, -11); tab.rotation.x = 0; g.add(tab);
        box(woodM, 6.4, 0.25, 4.2, 0, 1.0, 0, tab);
        for (const [px, pz] of [[-2.8, -1.7], [2.8, -1.7], [-2.8, 1.7], [2.8, 1.7]] as [number, number][]) {
          box(woodDarkM, 0.22, 1.0, 0.22, px, 0.5, pz, tab);
        }
        const paper = new T.Mesh(new T.BoxGeometry(5.6, 0.06, 3.4), new T.MeshLambertMaterial({ color: "#7fb2e8" }));
        paper.position.set(0, 1.16, 0); paper.receiveShadow = true; tab.add(paper);
        // the compass: two arms from a hinge
        const comp = new T.Group(); comp.position.set(-0.8, 1.35, 0.2); comp.rotation.y = 0.3; tab.add(comp);
        const armA = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 2.4), woodDarkM);
        armA.position.set(0, 0.5, 0.9); armA.rotation.x = 0.5; comp.add(armA);
        const armB = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 2.4), woodDarkM);
        armB.position.set(0, 0.5, -0.9); armB.rotation.x = -0.5; comp.add(armB);
        const hinge = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, "#c9a13a"));
        hinge.position.set(0, 1.0, 0); comp.add(hinge);
        const tip = new T.Mesh(new T.ConeGeometry(0.09, 0.4, 6), lam2(null, "#3a3230"));
        tip.position.set(0, 0.1, 1.75); tip.rotation.x = Math.PI; comp.add(tip);
        // the glowing arc the compass draws
        const arc = new T.Mesh(new T.TorusGeometry(1.7, 0.05, 6, 24, 1.1), new T.MeshBasicMaterial({ color: "#fff8d0" }));
        arc.position.set(-0.8, 1.22, 0.2); arc.rotation.x = -Math.PI / 2; arc.rotation.z = 0.4; tab.add(arc);
        // the long ruler
        const ruler = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 3.2), lam2(null, "#e8b64a"));
        ruler.position.set(2.2, 1.22, -0.4); ruler.rotation.y = 0.25; tab.add(ruler);
        for (let i = 0; i < 5; i++) {
          const ln = new T.Mesh(new T.BoxGeometry(2.6, 0.03, 0.05), new T.MeshBasicMaterial({ color: "#ffffff" }));
          ln.position.set(-0.4, 1.21, -1.2 + i * 0.55); ln.rotation.y = (i - 2) * 0.06; tab.add(ln);
        }
        house(g, cx - 8.4, -20, 5.0, 4.4, 2.5, 0.2);
        rhodo(g, cx + 6.4, -18, 1.05);
      }
      if (si === 5) {
        // THE FLAG ROW: dull grey rectangles on
        // both sides, the Nepal flag towering
        // taller in the middle
        nepalFlag(g, cx - 0.2, 8.5, -13.5, 1.5, 8.5);
        for (const [fx, fz] of [[-2.4, -11], [-3.4, -12.5], [-4.4, -10], [2.4, -11], [3.4, -12.5], [4.4, -10]] as [number, number][]) {
          rectFlag(g, cx + fx, fz, 5.2);
        }
        box(stoneDarkM, 12, 0.4, 0.4, cx, 0.2, -5.2, g);
        rhodo(g, cx - 7.6, -8.5, 1.0);
        rhodo(g, cx + 7.8, -8.0, 1.0);
      }
      if (si === 6) {
        // MOUNTAIN FAREWELL: the viewpoint —
        // the giant flag, prayer strings, the
        // whole range behind
        nepalFlag(g, cx - 0.2, 8.5, -13.5, 1.5, 8.5);
        prayerString(g, [cx - 6.5, 6.0, -10], [cx - 0.4, 7.8, -13.2]);
        prayerString(g, [cx + 6.5, 6.0, -10], [cx + 0.2, 7.8, -13.2]);
        mountain(g, cx - 20, -54, 34, 14);
        mountain(g, cx + 18, -58, 38, 16);
        house(g, cx - 9.0, -18, 5.0, 4.4, 2.5, 0.25);
        rhodo(g, cx + 7.8, -6.5, 1.1);
        rhodo(g, cx - 7.6, -6.0, 1.0);
        box(stoneDarkM, 10, 0.4, 0.4, cx, 0.2, -5.0, g);
      }
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

    // drifting clouds (big soft sprites, high up)
    const cloudT = cloudHD(7);
    for (let i = 0; i < 7; i++) {
      const sm = new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: 0.85 });
      const s = new T.Sprite(sm);
      const w = rr2(18, 34);
      s.scale.set(w, w * 0.42, 1);
      s.position.set(rr2(-140, 160), rr2(26, 42), rr2(-70, -20));
      this.group.add(s);
      this.clouds.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), w });
    }
    // falling rhododendron petals (soft pink dots)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#f2a0b5" : "#ffd9c9", transparent: true, depthWrite: false, opacity: 0.75 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.14, 0.3);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.petals.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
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
    // a warm bounce rides the current set's trio
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = 8 * flick;
    this.bounce.color.set("#ffe0b0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift across the sky
    for (const cl of this.clouds) {
      cl.s.position.x = cl.bx + ((tt * cl.speed + cl.ph * 8) % 90) - 45;
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + cl.ph) * 0.7;
    }
    // rhododendron petals fall and drift
    for (const pt of this.petals) {
      const cyc = (tt * pt.speed * 0.12 + pt.ph * 0.13) % 1;
      pt.s.position.set(
        pt.bx + Math.sin(tt * 0.4 + pt.ph) * 1.2 + cyc * 3,
        Math.max(0.1, pt.by + 8 - cyc * 9),
        pt.bz + Math.cos(tt * 0.3 + pt.ph) * 0.6,
      );
      (pt.s.material as T.SpriteMaterial).opacity = 0.75 * Math.sin(Math.PI * Math.min(1, cyc * 1.1 + 0.05));
      const sc2 = pt.size * (1 + 0.15 * Math.sin(tt * 2 + pt.ph));
      pt.s.scale.set(sc2, sc2, 1);
    }
    // rhododendron bushes and prayer strings sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // the Nepal flags wave hard — the anomaly
    // itself is already moving from frame 0
    for (const fl of this.flags) {
      fl.g.rotation.z = Math.sin(tt * 2.1 + fl.ph) * 0.05;
      fl.g.rotation.y = Math.sin(tt * 1.4 + fl.ph) * 0.09;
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
