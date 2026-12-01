// Bastøy Island, Norway as one three.js scene
// for the Bastoy Prison short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Norwegian
// day, and a GIANT prison GATE standing WIDE
// OPEN in an open green field — NO wall, NO
// fence anywhere. Seven sets along X over one
// island clearing: A the open gate (0), B the
// cottage row panorama (-30), C the bar-less
// cottage door (+30), D the farm (+60), E the
// leisure dock + tennis court (+90), F the
// night of five lanterns (+120), G the
// farewell sunrise (+150). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space. The set is BRIGHT: a warm
// FRONT sun (day preset az 150 / el 34 — the
// Tarsius cure), a blue graded sky with BIG
// LOW drifting clouds, green hills, pines and
// the blue fjord beyond. NO square plane ever
// reads as a floating rectangle: the gate is
// posts + swung-open doors on a stone base,
// cottages are full buildings, the tennis
// court is a flat ground plane — never a bare
// vertical plane.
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
// night sky: deep navy, so shot 6 (five
// lanterns) reads as real night, not a blue day
const skyTexNight = () => ctex("sky_night", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#040a14");
  gr.addColorStop(0.55, "#0a1828");
  gr.addColorStop(0.78, "#12283f");
  gr.addColorStop(1, "#12283f");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});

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
// gravel path: sandy speckle (the island footpath the trio walks)
const pathTex = () => ctex("pathHD", 256, 256, (g, r) => {
  g.fillStyle = "#c9b896"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(${140 + r() * 50 | 0},${120 + r() * 45 | 0},${85 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${220 + r() * 30 | 0},${205 + r() * 30 | 0},${170 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4);
  }
});
// stone: warm grey flags with speckle (gate base, cottage base)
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
// wood: warm planks (gate posts, dock, cottages trim)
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
// the blue fjord: deep blue with lighter streaks
const seaTex = () => ctex("seaHD", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#3f8fd2"); gr.addColorStop(1, "#1f5f9e");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`;
    g.fillRect(r() * 256, r() * 256, 12 + r() * 40, 2 + r() * 3);
  }
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Group; by: number; ph: number; amp: number; rate: number };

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
  private skyNightTex!: T.Texture;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private leaves: Leaf[] = [];
  private sways: Sway[] = [];
  private bobs: Bob[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grassM = lam2(rep(grassTex(), 6, 6), "#86b364", { rough: 1 });
    const pathM = lam2(rep(pathTex(), 2, 8), "#c9b896", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 8), "#b0a89e", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6e6258", { rough: 1 });
    const seaM = lam2(rep(seaTex(), 4, 1), "#2f7fc2", { rough: 0.8 });
    const woodM = lam2(rep(woodTex(), 2, 2), "#a97d52", { rough: 1 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#7c5a38", { rough: 1 });
    const leafM = lam2(null, "#3f7d33", { rough: 1 });
    const pineM = lam2(null, "#2c5a2e", { rough: 1 });
    const pineLightM = lam2(null, "#3f7d33", { rough: 1 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6b4a2e", { rough: 1 });
    const roofM = lam2(null, "#3a3a40", { rough: 1 });
    const redCottageM = lam2(null, "#a83c2a", { rough: 1 });
    const whiteCottageM = lam2(null, "#f2ede2", { rough: 1 });
    const yellowCottageM = lam2(null, "#d9a441", { rough: 1 });
    const barnM = lam2(null, "#8a2f22", { rough: 1 });
    const metalM = lam2(null, "#9aa0a8", { rough: 0.6 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const warmWinM = new T.MeshLambertMaterial({ color: "#ffd98a", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const brownM = lam2(null, "#7a5230", { rough: 1 });
    const hayM = lam2(null, "#d9b64a", { rough: 1 });
    const courtM = lam2(null, "#3f7d5a", { rough: 1 });
    const netM = new T.MeshLambertMaterial({ color: "#f4f1ea", side: T.DoubleSide });
    const ferryHullM = lam2(null, "#274b6e", { rough: 0.8 });
    const ferryCabM = lam2(null, "#f2ede2", { rough: 0.9 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/night per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyNightTex = skyTexNight();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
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
    // a green hill: grass cone
    const hill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 8), grassM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      return g;
    };
    // a pine: trunk + two stacked dark-green cones
    const pine = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.22 * s, 1.2 * s, 7), trunkM);
      trunk.position.y = 0.6 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.15 * s, 2.4 * s, 8), pineM);
      c1.position.y = 2.2 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(0.8 * s, 1.8 * s, 8), pineLightM);
      c2.position.y = 3.4 * s; c2.castShadow = true; g.add(c2);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a Norwegian wooden cottage: coloured walls, dark pitched roof,
    // white window frames; lit=true swaps the windows to warm yellow
    // (shot 6 night: windows glow)
    const cottage = (parent: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, ry: number, wall: THREE.Material, lit = false, openDoor = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(wall, w, h, d, 0, h / 2, 0, g);
      box(stoneDarkM, w + 0.3, 0.5, d + 0.3, 0, 0.25, 0, g);
      const winM = lit ? warmWinM : darkM;
      box(winM, 0.7, 0.8, 0.1, -w / 4, h * 0.6, d / 2 + 0.02, g);
      box(winM, 0.7, 0.8, 0.1, w / 4, h * 0.6, d / 2 + 0.02, g);
      box(whiteM, 0.86, 0.96, 0.04, -w / 4, h * 0.6, d / 2 + 0.05, g);
      box(whiteM, 0.86, 0.96, 0.04, w / 4, h * 0.6, d / 2 + 0.05, g);
      // door: closed dark slab, or OPEN — a panel swung out on its hinge
      if (!openDoor) {
        box(woodDarkM, 0.9, 1.9, 0.12, 0, 0.95, d / 2 + 0.02, g);
      } else {
        const opening = new T.Mesh(new T.BoxGeometry(0.9, 1.9, 0.1), darkM);
        opening.position.set(0, 0.95, d / 2 - 0.02); g.add(opening);
        const panel = new T.Mesh(new T.BoxGeometry(0.85, 1.85, 0.08), woodDarkM);
        panel.position.set(0.85, 0.95, d / 2 + 0.45); panel.rotation.y = 1.85; panel.castShadow = true; g.add(panel);
      }
      const r1 = new T.Mesh(new T.BoxGeometry(w + 1.0, 0.22, d + 1.0), roofM);
      r1.position.set(0, h + 0.35, 0); r1.rotation.x = 0.12; r1.castShadow = true; g.add(r1);
      const r2 = new T.Mesh(new T.BoxGeometry(w * 0.68, 0.2, d * 0.68), roofM);
      r2.position.set(0, h + 0.9, 0); r2.rotation.x = 0.12; r2.castShadow = true; g.add(r2);
      const chimney = new T.Mesh(new T.BoxGeometry(0.4, 1.0, 0.4), stoneDarkM);
      chimney.position.set(w / 4, h + 1.1, -d / 5); chimney.castShadow = true; g.add(chimney);
      return g;
    };
    // THE OPEN GATE (hook): two wooden posts on stone
    // bases, doors swung WIDE OPEN — and NOTHING
    // else: no wall, no fence, open sky and open
    // field on both sides. That absence IS the fact.
    const openGate = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneM, 5.6, 0.35, 1.2, 0, 0.18, 0, g);
      for (const px of [-2.4, 2.4]) {
        const post = new T.Mesh(new T.BoxGeometry(0.55, 5.2, 0.55), woodDarkM);
        post.position.set(px, 2.6, 0); post.castShadow = true; g.add(post);
        const cap = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), woodM);
        cap.position.set(px, 5.35, 0); cap.castShadow = true; g.add(cap);
        box(stoneM, 1.0, 0.8, 1.0, px, 0.4, 0, g);
      }
      // doors swung open ~105 degrees, flat against the posts
      for (const s of [-1, 1]) {
        const door = new T.Mesh(new T.BoxGeometry(2.1, 4.4, 0.14), woodM);
        door.position.set(s * 3.35, 2.4, -0.85); door.rotation.y = s * 1.85; door.castShadow = true; g.add(door);
        const bar = new T.Mesh(new T.BoxGeometry(2.0, 0.18, 0.06), woodDarkM);
        bar.position.set(s * 3.35, 3.6, -0.78); bar.rotation.y = s * 1.85; g.add(bar);
      }
      return g;
    };
    // farm animals — sheep, cow, chicken (all bob gently in update)
    const sheep = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(0.55 * s, 12, 10), whiteM);
      body.scale.set(1, 0.85, 1.3); body.position.y = 0.55 * s; body.castShadow = true; g.add(body);
      const head = new T.Mesh(new T.SphereGeometry(0.2 * s, 8, 6), darkM);
      head.position.set(0, 0.72 * s, 0.62 * s); g.add(head);
      for (const [lx, lz] of [[-0.3, 0.4], [0.3, 0.4], [-0.3, -0.4], [0.3, -0.4]] as const) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.05 * s, 0.05 * s, 0.4 * s, 6), darkM);
        leg.position.set(lx * s, 0.2 * s, lz * s); g.add(leg);
      }
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.02, rate: 1.1 });
      return g;
    };
    const cow = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(1.5 * s, 0.85 * s, 0.7 * s), whiteM);
      body.position.y = 0.85 * s; body.castShadow = true; g.add(body);
      const patch = new T.Mesh(new T.BoxGeometry(0.7 * s, 0.5 * s, 0.72 * s), brownM);
      patch.position.set(-0.2 * s, 0.95 * s, 0); g.add(patch);
      const head = new T.Mesh(new T.BoxGeometry(0.45 * s, 0.5 * s, 0.5 * s), whiteM);
      head.position.set(0.95 * s, 0.95 * s, 0); head.castShadow = true; g.add(head);
      const muzzle = new T.Mesh(new T.BoxGeometry(0.2 * s, 0.25 * s, 0.4 * s), brownM);
      muzzle.position.set(1.2 * s, 0.8 * s, 0); g.add(muzzle);
      for (const [lx, lz] of [[-0.55, 0.25], [0.55, 0.25], [-0.55, -0.25], [0.55, -0.25]] as const) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.07 * s, 0.07 * s, 0.5 * s, 6), whiteM);
        leg.position.set(lx * s, 0.25 * s, lz * s); g.add(leg);
      }
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.015, rate: 0.9 });
      return g;
    };
    const chicken = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), whiteM);
      body.scale.set(1, 1.1, 1.25); body.position.y = 0.3; body.castShadow = true; g.add(body);
      const comb = new T.Mesh(new T.BoxGeometry(0.06, 0.12, 0.16), new T.MeshLambertMaterial({ color: "#d21f26", side: T.DoubleSide }));
      comb.position.set(0, 0.56, 0.14); g.add(comb);
      const beak = new T.Mesh(new T.ConeGeometry(0.05, 0.12, 6), hayM);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.48, 0.3); g.add(beak);
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.03, rate: 2.4 });
      return g;
    };
    // a hay bale: golden cylinder on its side
    const hayBale = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const bale = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 1.1, 12), hayM);
      bale.rotation.z = Math.PI / 2; bale.position.y = 0.7; bale.castShadow = true; g.add(bale);
      return g;
    };
    // a pitchfork leaning by the hero's raised hand
    // (shot 4): SHORT (1.6 m) and nearly upright, base just right
    // of the hero's body — the handle passes CLEAR of the face and
    // the prongs sit beside the head at hand height, so it reads as
    // held. (v1: 1.9 m fork leaning 0.28 over the hero — the handle
    // crossed his face and the prongs towered above his head.)
    const pitchfork = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = 0.10; parent.add(g);
      const handle = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 1.6, 6), woodM);
      handle.position.y = 0.8; handle.castShadow = true; g.add(handle);
      for (const tx of [-0.09, 0, 0.09]) {
        const tine = new T.Mesh(new T.CylinderGeometry(0.025, 0.01, 0.25, 5), metalM);
        tine.position.set(tx, 1.68, 0); g.add(tine);
      }
      return g;
    };
    // a wooden dock over a small fjord inlet + a
    // fishing rod leaning on its rail
    const dock = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const water = new T.Mesh(new T.PlaneGeometry(12, 9), seaM);
      water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, -3); water.receiveShadow = true; g.add(water);
      for (let i = 0; i < 6; i++) {
        box(woodM, 2.6, 0.12, 0.9, 0, 0.22, -0.5 - i * 0.95, g);
      }
      for (const px of [-1.2, 1.2]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 1.0, 6), woodDarkM);
        post.position.set(px, -0.2, -5.6); g.add(post);
      }
      const rod = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.2, 5), woodDarkM);
      rod.position.set(0.9, 1.1, -4.6); rod.rotation.z = 0.5; rod.castShadow = true; g.add(rod);
      return g;
    };
    // a tennis court: flat green ground plane with
    // white lines + a net on posts (the net is a
    // real net on posts, never a floating plane)
    const tennisCourt = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const court = new T.Mesh(new T.PlaneGeometry(7, 4.4), courtM);
      court.rotation.x = -Math.PI / 2; court.position.y = 0.03; court.receiveShadow = true; g.add(court);
      for (const [lx, lz, w, d] of [[0, -2.1, 7, 0.14], [0, 2.1, 7, 0.14], [-3.4, 0, 0.14, 4.4], [3.4, 0, 0.14, 4.4], [0, 0, 7, 0.1]] as const) {
        box(whiteM, w, 0.02, d, lx, 0.05, lz, g);
      }
      for (const px of [-1.1, 1.1]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.0, 6), metalM);
        post.position.set(px, 0.5, 0); g.add(post);
      }
      const net = new T.Mesh(new T.PlaneGeometry(2.2, 0.85), netM);
      net.position.set(0, 0.5, 0); net.castShadow = true; g.add(net);
      return g;
    };
    // a horse: brown body, neck, head, legs — bobs gently
    const horse = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(1.7, 0.75, 0.65), brownM);
      body.position.y = 1.05; body.castShadow = true; g.add(body);
      const neck = new T.Mesh(new T.BoxGeometry(0.35, 0.9, 0.3), brownM);
      neck.position.set(0.95, 1.55, 0); neck.rotation.z = -0.5; neck.castShadow = true; g.add(neck);
      const head = new T.Mesh(new T.BoxGeometry(0.55, 0.3, 0.28), brownM);
      head.position.set(1.25, 1.95, 0); head.castShadow = true; g.add(head);
      const mane = new T.Mesh(new T.BoxGeometry(0.9, 0.18, 0.12), darkM);
      mane.position.set(0.85, 1.75, 0); mane.rotation.z = -0.5; g.add(mane);
      const tail = new T.Mesh(new T.BoxGeometry(0.12, 0.8, 0.12), darkM);
      tail.position.set(-0.95, 0.9, 0); tail.rotation.z = 0.3; g.add(tail);
      for (const [lx, lz] of [[-0.65, 0.22], [0.65, 0.22], [-0.65, -0.22], [0.65, -0.22]] as const) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.75, 6), brownM);
        leg.position.set(lx, 0.38, lz); g.add(leg);
      }
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.02, rate: 1.0 });
      return g;
    };
    // a lantern on a short post: warm glowing
    // sphere (MeshBasicMaterial reads as light at
    // night) — one per guard in shot 6
    const lantern = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.5, 6), woodDarkM);
      post.position.y = 0.75; post.castShadow = true; g.add(post);
      const glow = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: "#ffd98a" }));
      glow.position.y = 1.62; g.add(glow);
      const cap = new T.Mesh(new T.ConeGeometry(0.3, 0.25, 8), darkM);
      cap.position.y = 1.85; g.add(cap);
      return g;
    };
    // the moon: a white disc high in the night sky (shot 6)
    const moon = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const m = new T.Mesh(new T.CircleGeometry(2.4, 24), new T.MeshBasicMaterial({ color: "#f4f1ea", fog: false }));
      m.position.set(x, y, z); parent.add(m);
      return m;
    };
    // a small ferry on the fjord: dark hull + white cabin
    const ferry = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(5.0, 1.1, 2.0), ferryHullM);
      hull.position.y = 0.55; hull.castShadow = true; g.add(hull);
      const bow = new T.Mesh(new T.ConeGeometry(1.0, 1.6, 4), ferryHullM);
      bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.position.set(3.2, 0.55, 0); g.add(bow);
      const cab = new T.Mesh(new T.BoxGeometry(2.8, 1.1, 1.6), ferryCabM);
      cab.position.set(-0.4, 1.6, 0); cab.castShadow = true; g.add(cab);
      for (let i = 0; i < 3; i++) box(darkM, 0.5, 0.5, 0.06, -1.4 + i * 0.9, 1.7, 0.82, g);
      const funnel = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 0.9, 8), new T.MeshLambertMaterial({ color: "#d21f26", side: T.DoubleSide }));
      funnel.position.set(1.6, 2.2, 0); g.add(funnel);
      return g;
    };
    // a red barn: farm outbuilding
    const barn = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(barnM, 5.0, 3.0, 4.0, 0, 1.5, 0, g);
      box(stoneDarkM, 5.3, 0.4, 4.3, 0, 0.2, 0, g);
      box(woodDarkM, 1.4, 2.2, 0.14, 0, 1.1, 2.02, g);
      const r1 = new T.Mesh(new T.BoxGeometry(6.0, 0.22, 5.0), roofM);
      r1.position.set(0, 3.4, 0); r1.rotation.x = 0.1; r1.castShadow = true; g.add(r1);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // grass ground + the gravel footpath + the blue fjord beyond
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), grassM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const path = new T.Mesh(new T.PlaneGeometry(5, 50), pathM);
      path.rotation.x = -Math.PI / 2; path.position.set(cx, 0.01, -16); path.receiveShadow = true; g.add(path);
      // the fjord: a wide blue band far behind the hills
      const sea = new T.Mesh(new T.PlaneGeometry(320, 60), seaM);
      sea.rotation.x = -Math.PI / 2; sea.position.set(cx, 0.15, -95); sea.receiveShadow = true; g.add(sea);
      // green hills behind EVERY set
      hill(g, cx - 14, -50, 12, 11);
      hill(g, cx + 12, -54, 14, 13);
      hill(g, cx + 26, -46, 9, 9);
      // pines flanking every set
      pine(g, cx - 6.2, -18, 1.2);
      pine(g, cx + 6.4, -22, 1.4);
      pine(g, cx - 8.0, -30, 1.0);

      if (si === 0) {
        // THE OPEN GATE (hook): the gate stands alone
        // in the open field — no wall, no fence,
        // open sky above; cottages + pines behind,
        // the ferry on the fjord
        openGate(g, cx, -12.5);
        cottage(g, cx - 8.2, -20, 5.2, 4.6, 2.6, 0.12, redCottageM);
        cottage(g, cx + 8.4, -22, 5.6, 4.8, 2.8, -0.1, whiteCottageM);
        pine(g, cx - 6.0, -16, 1.15);
        pine(g, cx + 6.2, -18, 1.0);
        ferry(g, cx + 12, -70);
      }
      if (si === 1) {
        // COTTAGE ROW: red, white and yellow
        // cottages along the fjord, pines between
        // them, the ferry on the water
        cottage(g, cx - 6.0, -13, 5.0, 4.4, 2.6, 0.1, redCottageM);
        cottage(g, cx - 0.5, -16, 5.4, 4.6, 2.8, -0.06, whiteCottageM);
        cottage(g, cx + 5.0, -13.5, 4.8, 4.2, 2.5, 0.14, yellowCottageM);
        cottage(g, cx + 9.5, -18, 4.6, 4.0, 2.4, -0.1, redCottageM);
        pine(g, cx - 3.2, -17, 1.3);
        pine(g, cx + 7.8, -18, 1.2);
        ferry(g, cx - 12, -70);
      }
      if (si === 2) {
        // THE DOOR WITHOUT BARS: one big cottage
        // up close, its door SWUNG OPEN — the
        // background stays quiet so the open door
        // wins; a second cottage + pines behind
        cottage(g, cx, -12, 5.6, 4.8, 2.9, 0, whiteCottageM, false, true);
        cottage(g, cx - 7.5, -18, 4.8, 4.2, 2.5, 0.15, redCottageM);
        pine(g, cx - 5.6, -16, 1.2);
        pine(g, cx + 5.8, -17, 1.1);
      }
      if (si === 3) {
        // THE FARM: sheep, a cow, chickens, hay
        // bales and the red barn — the pitchfork
        // leans right by the hero's raised hand
        // (cast hero spot: cx+0.02, z -7.0)
        sheep(g, cx - 4.0, -11, 1);
        sheep(g, cx - 3.0, -13, 0.9);
        sheep(g, cx + 3.9, -12, 1.05);
        cow(g, cx + 2.2, -14.5, 1);
        chicken(g, cx + 1.5, -9.5);
        chicken(g, cx + 2.1, -9.0);
        chicken(g, cx + 1.0, -10.0);
        hayBale(g, cx - 5.5, -14);
        hayBale(g, cx + 6.0, -15);
        pitchfork(g, cx + 0.55, -6.9);
        barn(g, cx + 8.0, -19, -0.15);
        cottage(g, cx - 8.0, -20, 4.8, 4.2, 2.5, 0.12, yellowCottageM);
        pine(g, cx - 6.0, -17, 1.1);
      }
      if (si === 4) {
        // LEISURE (golden): the dock on the fjord
        // inlet, the tennis court, the horse —
        // all three pastimes in one frame
        dock(g, cx + 3.8, -11);
        tennisCourt(g, cx - 3.8, -12.5);
        horse(g, cx + 0.5, -15.5, 0.4);
        cottage(g, cx - 8.0, -19, 4.8, 4.2, 2.5, 0.12, redCottageM);
        pine(g, cx - 6.2, -17, 1.2);
        pine(g, cx + 6.6, -18, 1.1);
      }
      if (si === 5) {
        // FIVE LANTERNS (night): cottages with
        // GLOWING windows, the moon, one lantern
        // beside each of the five guards (guard
        // spots x -2.2..2.2, z -9.2..-9.5 — the
        // lanterns sit 0.45 m to each guard's
        // right, so they read as held)
        cottage(g, cx - 5.0, -13, 5.0, 4.4, 2.6, 0.1, redCottageM, true);
        cottage(g, cx + 0.5, -16, 5.4, 4.6, 2.8, -0.06, whiteCottageM, true);
        cottage(g, cx + 5.5, -13.5, 4.8, 4.2, 2.5, 0.14, yellowCottageM, true);
        cottage(g, cx - 8.5, -20, 4.6, 4.0, 2.4, 0.1, redCottageM, true);
        for (const lx of [-1.75, -0.65, 0.45, 1.55, 2.65]) lantern(g, cx + lx, -9.0);
        moon(g, cx + 9, 24, -55);
        pine(g, cx - 6.2, -17, 1.2);
        pine(g, cx + 6.6, -18, 1.1);
      }
      if (si === 6) {
        // FAREWELL: the whole island at sunrise —
        // the cottage row, the barn, the fjord and
        // the ferry, palms replaced by pines
        cottage(g, cx - 6.0, -14, 5.0, 4.4, 2.6, 0.1, redCottageM);
        cottage(g, cx + 1.0, -17, 5.4, 4.6, 2.8, -0.06, whiteCottageM);
        cottage(g, cx + 7.0, -15, 4.8, 4.2, 2.5, 0.14, yellowCottageM);
        barn(g, cx - 8.5, -20, 0.15);
        ferry(g, cx + 10, -72);
        pine(g, cx + 7.8, -8.5, 1.1);
        pine(g, cx - 7.6, -8.0, 1.0);
        hill(g, cx - 22, -58, 16, 14);
        hill(g, cx + 20, -60, 18, 16);
      }
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

    // drifting clouds — TWELVE, BIG, LOW, UNMISSABLE (the previous-episode
    // lesson: 7 faint high clouds were almost invisible; these are
    // large, low and opaque so the graded sky reads clearly)
    const cloudT = cloudHD(12);
    for (let i = 0; i < 12; i++) {
      const sm = new T.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, opacity: 0.95 });
      const s = new T.Sprite(sm);
      const w = rr2(26, 44);
      s.scale.set(w, w * 0.42, 1);
      s.position.set(rr2(-140, 160), rr2(24, 38), rr2(-60, -30));
      this.group.add(s);
      this.clouds.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), w });
    }
    // drifting leaves (soft green-yellow dots)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#8fcc5f" : "#e8b64a", transparent: true, depthWrite: false, opacity: 0.75 });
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
    // night shot: swap in the dark sky dome
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantNight = s.light === "night";
    const wantTex = wantNight ? this.skyNightTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // a warm bounce rides the current set's trio (dimmer at night — lantern light)
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = (wantNight ? 2.5 : 8) * flick;
    this.bounce.color.set("#ffe0b0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift across the sky (dimmed to moonlit shapes at night)
    for (const cl of this.clouds) {
      cl.s.position.x = cl.bx + ((tt * cl.speed + cl.ph * 8) % 90) - 45;
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + cl.ph) * 0.7;
      (cl.s.material as T.SpriteMaterial).opacity = wantNight ? 0.28 : 0.95;
    }
    // leaves drift and fall (faint at night)
    for (const pt of this.leaves) {
      const cyc = (tt * pt.speed * 0.12 + pt.ph * 0.13) % 1;
      pt.s.position.set(
        pt.bx + Math.sin(tt * 0.4 + pt.ph) * 1.2 + cyc * 3,
        Math.max(0.1, pt.by + 8 - cyc * 9),
        pt.bz + Math.cos(tt * 0.3 + pt.ph) * 0.6,
      );
      (pt.s.material as T.SpriteMaterial).opacity = (wantNight ? 0.2 : 0.75) * Math.sin(Math.PI * Math.min(1, cyc * 1.1 + 0.05));
      const sc2 = pt.size * (1 + 0.15 * Math.sin(tt * 2 + pt.ph));
      pt.s.scale.set(sc2, sc2, 1);
    }
    // pines sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // farm animals bob gently (sheep, cow, chickens, horse)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.abs(Math.sin(tt * b.rate + b.ph)) * b.amp;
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
