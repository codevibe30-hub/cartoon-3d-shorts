// The Bengkala village (Buleleng, Bali) as one
// three.js scene for the Bengkala short — the
// SAMPLE style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Bali day, and
// a village street full of signing hands. Seven
// village sets along X over one packed-earth
// street: A the hook street (0), B the terraces
// panorama (-30), C the family compound (+30),
// D the signing close-up (+60), E the market
// (+90), F the temple courtyard (+120), G the
// dance farewell (+150). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space. The set is BRIGHT: a warm
// FRONT sun (day preset re-aimed az 150 / el
// 34 — the Tarsius cure), a blue graded sky
// with drifting clouds, layered green terraces
// and textured trees. NO square plane ever
// reads as a floating rectangle: roofs are
// sloped prisms, gates are stepped, awnings
// are slanted boxes.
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

// sky dome texture: the preset's sky colour
// melting into its horizon (bright Bali day)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#2f6fd0"), 0.55), hor = untone(Lp.hor);
  const mid = untone(Lp.sky).lerp(new THREE.Color("#7fb2e8"), 0.3);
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
// packed-earth street: warm tan with pebble speckle
const earthTex = () => ctex("earthHD", 512, 512, (g, r) => {
  g.fillStyle = "#b99a68"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(${120 + r() * 60 | 0},${90 + r() * 50 | 0},${50 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${210 + r() * 30 | 0},${180 + r() * 30 | 0},${130 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 4);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(90,70,45,${0.08 + r() * 0.12})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 4 + r() * 10, 0, 0, 7); g.fill();
  }
});
// thatch: golden-brown streaks
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#a87f3e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${110 + r() * 80 | 0},${80 + r() * 60 | 0},${30 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 8 + r() * 26);
  }
  for (let y = 0; y < 256; y += 42) { g.fillStyle = "rgba(70,50,20,0.4)"; g.fillRect(0, y, 256, 3); }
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
// temple stone: grey-red carved blocks
const stoneTex = () => ctex("stoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a72"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 42) {
    for (let x = 0; x < 256; x += 64) {
      g.fillStyle = `rgba(${90 + r() * 50 | 0},${75 + r() * 40 | 0},${65 + r() * 35 | 0},0.35)`;
      g.fillRect(x + 2, y + 2, 60, 38);
    }
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(40,30,25,${0.06 + r() * 0.14})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
// rice paddy water: green-blue mirror with ripple streaks
const paddyTex = () => ctex("paddyHD", 512, 512, (g, r) => {
  g.fillStyle = "#3f7d5a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${60 + r() * 60 | 0},${140 + r() * 60 | 0},${90 + r() * 50 | 0},0.22)`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 3 + r() * 8, 0, 0, 7); g.fill();
  }
  g.lineWidth = 1.6;
  for (let i = 0; i < 120; i++) {
    g.strokeStyle = `rgba(200,235,215,${0.05 + r() * 0.1})`;
    const y = r() * 512, x = r() * 512, l = 20 + r() * 70;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 6, x + l, y); g.stroke();
  }
});
// wood: warm planks (stalls, gamelan, pavilion)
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
  private paddyTex!: T.Texture;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grassM = lam2(rep(grassTex(), 6, 6), "#86b364", { rough: 1 });
    const earthM = lam2(rep(earthTex(), 2, 8), "#c2a173", { rough: 1 });
    const thatchM = lam2(rep(thatchTex(), 3, 2), "#c49a58", { rough: 1 });
    const wallM = lam2(rep(wallTex(), 2, 2), "#efe0bd", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#9a8a80", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6e5f58", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 2), "#a97d52", { rough: 1 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#7c5a38", { rough: 1 });
    const leafM = lam2(null, "#3f7d33", { rough: 1 });
    const leafLightM = lam2(null, "#5da244", { rough: 1 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6b4a2e", { rough: 1 });
    const paddyT = rep(paddyTex(), 2, 4);
    this.paddyTex = paddyT;
    const paddyM = lam2(paddyT, "#7fb894", { rough: 1 });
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
    // a thatch roof: two slanted slabs meeting at
    // the ridge + a ridge beam — never a flat plane
    const roof = (parent: THREE.Object3D, w: number, d: number, y: number, over = 0.5) => {
      const slope = Math.atan2(1.1, w / 2 + over);
      const len = Math.hypot(w / 2 + over, 1.1) + 0.3;
      const l = new T.Mesh(new T.BoxGeometry(len, 0.14, d + over * 2), thatchM);
      l.position.set(-(w / 4 + over / 2), y + 0.55, 0); l.rotation.z = slope; l.castShadow = true; parent.add(l);
      const rr = new T.Mesh(new T.BoxGeometry(len, 0.14, d + over * 2), thatchM);
      rr.position.set(w / 4 + over / 2, y + 0.55, 0); rr.rotation.z = -slope; rr.castShadow = true; parent.add(rr);
      box(woodDarkM, w + 0.3, 0.16, d + 0.4, 0, y + 1.12, 0, parent);
    };
    // a Balinese house: plastered walls + thatch
    // roof + dark door, placed on the ground
    const house = (parent: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, ry: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(wallM, w, h, d, 0, h / 2, 0, g);
      box(stoneDarkM, w + 0.3, 0.5, d + 0.3, 0, 0.25, 0, g);
      box(stoneDarkM, 0.9, 1.9, 0.12, 0, 0.95, d / 2 + 0.02, g);
      box(wallM, 0.7, 0.7, 0.1, -w / 4, h * 0.62, d / 2 + 0.02, g);
      box(wallM, 0.7, 0.7, 0.1, w / 4, h * 0.62, d / 2 + 0.02, g);
      roof(g, w, d, h);
      return g;
    };
    // a palm: ringed trunk + drooping fronds
    const palm = (parent: THREE.Object3D, x: number, z: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, h, 7), trunkM);
      trunk.position.y = h / 2; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 7; i++) {
        const fr = new T.Mesh(new T.BoxGeometry(0.5, 0.06, 2.2), i % 2 ? leafM : leafLightM);
        const a = (i / 7) * Math.PI * 2;
        fr.position.set(Math.cos(a) * 0.9, h + 0.15, Math.sin(a) * 0.9);
        fr.rotation.y = -a; fr.rotation.x = 0.5; fr.castShadow = true; g.add(fr);
      }
      const nuts = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), lam2(null, "#7a5a28"));
      nuts.position.set(0.2, h - 0.15, 0.1); g.add(nuts);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // a frangipani: short trunk + round canopy +
    // white flower dots
    const frangipani = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.2 * s, 1.6 * s, 7), trunkM);
      trunk.position.y = 0.8 * s; trunk.castShadow = true; g.add(trunk);
      for (const [ox, oy, oz, cr] of [[0, 2.1, 0, 1.1], [0.8, 1.8, 0.3, 0.8], [-0.8, 1.9, -0.2, 0.85], [0.2, 1.7, -0.7, 0.75]] as [number, number, number, number][]) {
        const c = new T.Mesh(new T.SphereGeometry(cr * s, 9, 7), leafLightM);
        c.position.set(ox * s, oy * s, oz * s); c.scale.y = 0.62; c.castShadow = true; g.add(c);
      }
      for (let i = 0; i < 6; i++) {
        const f = new T.Mesh(new T.SphereGeometry(0.09 * s, 6, 5), new T.MeshBasicMaterial({ color: "#fff6e8" }));
        f.position.set(rr2(-1, 1) * s, rr2(1.9, 2.7) * s, rr2(-0.8, 0.8) * s); g.add(f);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // a candi bentar split gate: two stepped
    // pillars with a gap on the street axis
    const candiBentar = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const side of [-1, 1]) {
        const px = side * 1.9 * s;
        box(stoneM, 1.5 * s, 1.2 * s, 1.2 * s, px, 0.6 * s, 0, g);
        box(stoneM, 1.2 * s, 1.4 * s, 1.0 * s, px, 1.9 * s, 0, g);
        box(stoneDarkM, 0.9 * s, 1.2 * s, 0.8 * s, px, 3.1 * s, 0, g);
        box(stoneM, 1.1 * s, 0.5 * s, 1.0 * s, px, 3.9 * s, 0, g);
        box(stoneDarkM, 0.7 * s, 0.7 * s, 0.7 * s, px, 4.4 * s, 0, g);
      }
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // grass ground + the packed-earth street
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), grassM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const street = new T.Mesh(new T.PlaneGeometry(5.4, 50), earthM);
      street.rotation.x = -Math.PI / 2; street.position.set(cx, 0.01, -16); street.receiveShadow = true; g.add(street);
      // low stone edging along the street
      box(stoneM, 0.35, 0.3, 50, cx - 2.85, 0.15, -16, g);
      box(stoneM, 0.35, 0.3, 50, cx + 2.85, 0.15, -16, g);

      if (si === 0) {
        // HOOK STREET: candi bentar behind the
        // trio, houses both sides, frangipani
        candiBentar(g, cx, -14.5, 1.15);
        house(g, cx - 7.6, -8, 5.2, 4.6, 2.6, 0.12);
        house(g, cx + 7.8, -10, 5.6, 4.8, 2.8, -0.1);
        house(g, cx - 8.2, -20, 4.8, 4.4, 2.5, 0.3);
        house(g, cx + 8.4, -22, 5.0, 4.4, 2.6, -0.28);
        frangipani(g, cx - 5.6, -13.5, 1.15);
        frangipani(g, cx + 5.8, -17.5, 1.0);
        palm(g, cx - 9.5, -4, 5.2);
        palm(g, cx + 9.8, -2.5, 4.6);
        box(stoneM, 6, 1.0, 0.4, cx - 6.4, 0.5, -5.2, g);
        box(stoneM, 6, 1.0, 0.4, cx + 6.4, 0.5, -5.2, g);
      }
      if (si === 1) {
        // TERRACES: stepped paddies falling away
        // on both sides + a hut + palms
        for (const side of [-1, 1]) {
          for (let step = 0; step < 5; step++) {
            const w = 4.2, x = cx + side * (4.6 + step * 4.4);
            box(grassM, w, 0.9 - step * 0.12, 46, x, 0.45 - step * 0.14, -16, g);
            const wt = new T.Mesh(new T.PlaneGeometry(w - 0.5, 44), paddyM);
            wt.rotation.x = -Math.PI / 2; wt.position.set(x, 0.92 - step * 0.12, -16); wt.receiveShadow = true; g.add(wt);
          }
        }
        house(g, cx - 8.6, -18, 4.6, 4.2, 2.4, 0.5);
        palm(g, cx - 10.5, -6, 5.6);
        palm(g, cx + 10.8, -12, 5.0);
        frangipani(g, cx + 6.2, -20, 1.1);
      }
      if (si === 2) {
        // FAMILY COMPOUND: house + open bale
        // pavilion + garden wall + frangipani
        house(g, cx - 7.4, -12, 6.0, 5.0, 2.8, 0.08);
        const pav = new T.Group(); pav.position.set(cx + 6.6, 0, -12); g.add(pav);
        for (const [px, pz] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]] as [number, number][]) {
          box(woodM, 0.22, 2.2, 0.22, px, 1.1, pz, pav);
        }
        box(woodDarkM, 3.6, 0.3, 3.2, 0, 0.5, 0, pav);
        roof(pav, 3.8, 3.4, 2.2, 0.4);
        box(stoneM, 12, 1.1, 0.4, cx, 0.55, -18.5, g);
        frangipani(g, cx - 5.4, -16.5, 1.2);
        frangipani(g, cx + 5.6, -6.5, 0.95);
        palm(g, cx + 9.6, -18, 5.0);
      }
      if (si === 3) {
        // SIGNING CLOSE-UP: garden wall + big
        // frangipani + offering baskets — the
        // background stays quiet so the hands win
        box(stoneM, 14, 1.2, 0.5, cx, 0.6, -13.5, g);
        box(stoneM, 1.0, 2.2, 0.5, cx - 6.5, 1.1, -13.5, g);
        box(stoneM, 1.0, 2.2, 0.5, cx + 6.5, 1.1, -13.5, g);
        frangipani(g, cx - 4.6, -12.6, 1.5);
        frangipani(g, cx + 4.8, -12.8, 1.3);
        for (const [bx, bz] of [[-2.2, -11.5], [2.4, -11.8]] as [number, number][]) {
          box(woodM, 0.9, 0.5, 0.9, cx + bx, 0.25, bz, g);
          const off = new T.Mesh(new T.SphereGeometry(0.32, 8, 6), lam2(null, "#e8b64a"));
          off.position.set(cx + bx, 0.62, bz); g.add(off);
          const off2 = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), lam2(null, "#c94f5e"));
          off2.position.set(cx + bx + 0.25, 0.6, bz + 0.1); g.add(off2);
        }
        palm(g, cx - 9.8, -8, 4.8);
      }
      if (si === 4) {
        // MARKET: four stalls with slanted striped
        // awnings + fruit baskets + umbrellas
        const stall = (sx: number, sz: number, awn: string) => {
          const sg = new T.Group(); sg.position.set(sx, 0, sz); g.add(sg);
          box(woodM, 2.6, 0.12, 1.4, 0, 0.95, 0, sg);
          for (const [px, pz] of [[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]] as [number, number][]) {
            box(woodDarkM, 0.12, 0.95, 0.12, px, 0.48, pz, sg);
          }
          const aw = new T.Mesh(new T.BoxGeometry(3.0, 0.08, 1.9), new T.MeshLambertMaterial({ color: awn }));
          aw.position.set(0, 2.15, 0.1); aw.rotation.x = -0.28; aw.castShadow = true; sg.add(aw);
          for (let i = 0; i < 5; i++) {
            const f = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, ["#e8b64a", "#c94f5e", "#5da244", "#e07a2c", "#7a4a9a"][i % 5]));
            f.position.set(-0.9 + i * 0.45, 1.12, (i % 2 ? 0.3 : -0.3)); sg.add(f);
          }
          return sg;
        };
        stall(cx - 4.6, -11.5, "#d94f3d");
        stall(cx + 4.8, -12.0, "#2c7a4a");
        stall(cx - 5.0, -5.5, "#e8b64a");
        stall(cx + 5.2, -5.0, "#3d6fb4");
        house(g, cx - 8.4, -20, 5.0, 4.4, 2.5, 0.2);
        frangipani(g, cx + 6.4, -18, 1.05);
        palm(g, cx - 10.2, -14, 5.2);
      }
      if (si === 5) {
        // TEMPLE COURTYARD: padmasana shrine +
        // small gate + banyan + offerings
        const shr = new T.Group(); shr.position.set(cx, 0, -14.5); g.add(shr);
        box(stoneM, 3.2, 0.7, 2.4, 0, 0.35, 0, shr);
        box(stoneM, 2.4, 0.8, 1.8, 0, 1.1, 0, shr);
        box(stoneDarkM, 1.6, 1.0, 1.2, 0, 2.0, 0, shr);
        box(stoneM, 1.0, 0.7, 0.8, 0, 2.85, 0, shr);
        box(stoneDarkM, 0.5, 0.8, 0.5, 0, 3.5, 0, shr);
        candiBentar(g, cx + 7.2, -16, 0.8);
        const ban = new T.Group(); ban.position.set(cx - 7.6, 0, -12); g.add(ban);
        const bt = new T.Mesh(new T.CylinderGeometry(0.3, 0.5, 3.2, 8), trunkM);
        bt.position.y = 1.6; bt.castShadow = true; ban.add(bt);
        for (const [ox, oy, oz, cr] of [[0, 3.8, 0, 2.0], [1.6, 3.2, 0.5, 1.4], [-1.6, 3.3, -0.4, 1.5]] as [number, number, number, number][]) {
          const c = new T.Mesh(new T.SphereGeometry(cr, 9, 7), leafM);
          c.position.set(ox, oy, oz); c.scale.y = 0.6; c.castShadow = true; ban.add(c);
        }
        this.sways.push({ g: ban, ph: r() * 6.28, amp: 0.012 });
        for (const [bx, bz] of [[-2.6, -11], [2.8, -11.4], [-1.8, -6.5]] as [number, number][]) {
          box(woodM, 0.8, 0.45, 0.8, cx + bx, 0.22, bz, g);
          const off = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), lam2(null, "#e8b64a"));
          off.position.set(cx + bx, 0.55, bz); g.add(off);
        }
        frangipani(g, cx + 5.8, -8.5, 1.0);
      }
      if (si === 6) {
        // DANCE COURTYARD: open space, gamelan
        // row, penjor poles, decorations
        const gam = new T.Group(); gam.position.set(cx - 5.2, 0, -12.5); g.add(gam);
        for (let i = 0; i < 4; i++) {
          box(woodM, 0.9, 0.5, 0.5, i * 1.1, 0.55, 0, gam);
          for (let j = 0; j < 5; j++) {
            const bar = new T.Mesh(new T.BoxGeometry(0.14, 0.05, 0.4), lam2(null, "#c9a13a"));
            bar.position.set(i * 1.1 - 0.32 + j * 0.16, 0.85, 0); gam.add(bar);
          }
        }
        const gong = new T.Group(); gong.position.set(cx + 5.4, 0, -12.5); g.add(gong);
        for (const [px, pz] of [[-0.8, 0], [0.8, 0]] as [number, number][]) box(woodDarkM, 0.14, 2.2, 0.14, px, 1.1, pz, gong);
        const gd = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.12, 16), lam2(null, "#b08a2e"));
        gd.rotation.x = Math.PI / 2; gd.position.set(0, 1.5, 0); gong.add(gd);
        for (const side of [-1, 1]) {
          const pen = new T.Group(); pen.position.set(cx + side * 6.8, 0, -8); g.add(pen);
          const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 6.5, 6), lam2(null, "#c9b458"));
          pole.position.y = 3.25; pole.rotation.z = side * -0.18; pole.castShadow = true; pen.add(pole);
          for (let i = 0; i < 4; i++) {
            const orn = new T.Mesh(new T.SphereGeometry(0.16, 7, 6), lam2(null, ["#c94f5e", "#e8b64a", "#5da244", "#e07a2c"][i % 4]));
            orn.position.set(side * -0.35 - i * 0.12, 5.6 - i * 0.5, 0); pen.add(orn);
          }
          this.sways.push({ g: pen, ph: r() * 6.28, amp: 0.01 });
        }
        candiBentar(g, cx, -16.5, 0.9);
        house(g, cx - 9.0, -18, 5.0, 4.4, 2.5, 0.25);
        frangipani(g, cx + 7.8, -6.5, 1.1);
        palm(g, cx - 9.6, -6, 5.0);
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
    // falling frangipani petals (soft white-pink dots)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#fff2f6" : "#ffe9c9", transparent: true, depthWrite: false, opacity: 0.75 });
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
    // frangipani petals fall and drift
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
    // palms, frangipani, banyan and penjor sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // the paddy water shimmers (texture scroll)
    this.paddyTex.offset.y = (tt * 0.01) % 1;
    this.paddyTex.offset.x = Math.sin(tt * 0.15) * 0.01;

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
