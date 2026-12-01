// Benteng Keraton Buton as one three.js scene
// for the Benteng Buton short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT German day,
// and a highway shoulder dominated by a RED CAR
// stalled dead with its hood open. Seven sets
// along X over one asphalt shoulder: A the
// stalled car (0), B the highway panorama
// (-30), C the giant speedometer (+30), D the
// no-stopping sign (+60), E the fuel gauge
// (+90), F the fine + tow truck (+120), G the
// petrol station (+150). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space. The set is BRIGHT: a warm
// FRONT sun (day preset re-aimed az 150 / el
// 34 — the Tarsius cure), a blue graded sky
// with drifting clouds, green hills and pines.
// NO square plane ever reads as a floating
// rectangle: signs are discs on poles, the
// ticket is a board on legs, the gauge is a
// dial on a stand — never a bare vertical plane.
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
// asphalt: dark grey with speckle + patch hints
const asphaltTex = () => ctex("asphaltHD", 512, 512, (g, r) => {
  g.fillStyle = "#3c3c40"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(${40 + r() * 40 | 0},${40 + r() * 40 | 0},${45 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${90 + r() * 40 | 0},${90 + r() * 40 | 0},${95 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 4);
  }
  for (let i = 0; i < 14; i++) {
    g.fillStyle = `rgba(${55 + r() * 20 | 0},${55 + r() * 20 | 0},${60 + r() * 20 | 0},${0.12 + r() * 0.12})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 70, 20 + r() * 40, 0, 0, 7); g.fill();
  }
});
// stone: warm grey flags with speckle (station base, sign stands)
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
// plastered wall: warm cream with brick hint
const wallTex = () => ctex("wallHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8d9b8"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${180 + r() * 50 | 0},${150 + r() * 40 | 0},${100 + r() * 40 | 0},${0.08 + r() * 0.16})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 5);
  }
  for (let y = 0; y < 256; y += 32) { g.fillStyle = "rgba(150,110,70,0.16)"; g.fillRect(0, y, 256, 2); }
});
// wood: warm planks (sign stands, poles)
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

// limestone fortress wall: warm grey-beige blocks with mortar lines
const stoneWallTex = () => ctex("stoneWallHD", 256, 256, (g, r) => {
  g.fillStyle = "#cbbfa4"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 42) {
    const off = (y / 42) % 2 ? 32 : 0;
    for (let x = -64; x < 256; x += 64) {
      const sh = 178 + r() * 34;
      g.fillStyle = `rgb(${sh | 0},${(sh * 0.92) | 0},${(sh * 0.78) | 0})`;
      g.fillRect(x + off + 2, y + 2, 60, 38);
    }
    g.fillStyle = "rgba(90,75,55,0.5)"; g.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${120 + r() * 60 | 0},${100 + r() * 50 | 0},${70 + r() * 40 | 0},${0.06 + r() * 0.12})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4);
  }
});
// stone plaza: big flagstones, warm grey
const plazaTex = () => ctex("plazaHD", 256, 256, (g, r) => {
  g.fillStyle = "#b8ab90"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    const off = (y / 64) % 2 ? 42 : 0;
    for (let x = -84; x < 256; x += 84) {
      const sh = 168 + r() * 30;
      g.fillStyle = `rgb(${sh | 0},${(sh * 0.93) | 0},${(sh * 0.8) | 0})`;
      g.fillRect(x + off + 3, y + 3, 78, 58);
    }
    g.fillStyle = "rgba(80,66,48,0.45)"; g.fillRect(0, y, 256, 3);
  }
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(${110 + r() * 50 | 0},${95 + r() * 45 | 0},${70 + r() * 35 | 0},${0.05 + r() * 0.1})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 2 + r() * 4);
  }
});
// the blue Buton Strait: deep blue with lighter streaks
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
type Passer = { g: T.Group; bx: number; bz: number; ph: number; speed: number };
type Hazard = { m: T.Mesh; ph: number };
type Turbine = { g: T.Group; ph: number };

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
  private leaves: Leaf[] = [];
  private sways: Sway[] = [];
  private passers: Passer[] = [];
  private hazards: Hazard[] = [];
  private turbines: Turbine[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grassM = lam2(rep(grassTex(), 6, 6), "#86b364", { rough: 1 });
    const asphaltM = lam2(rep(asphaltTex(), 2, 8), "#55555c", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 8), "#b0a89e", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6e6258", { rough: 1 });
    const stoneWallM = lam2(rep(stoneWallTex(), 3, 1), "#cbbfa4", { rough: 1 });
    const plazaM = lam2(rep(plazaTex(), 3, 5), "#b8ab90", { rough: 1 });
    const seaM = lam2(rep(seaTex(), 4, 1), "#2f7fc2", { rough: 0.8 });
    const terracottaM = lam2(null, "#b0563a", { rough: 1 });
    const domeM = lam2(null, "#2e7d6b", { rough: 0.7 });
    const wallM = lam2(rep(wallTex(), 2, 2), "#efe0bd", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 2), "#a97d52", { rough: 1 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#7c5a38", { rough: 1 });
    const leafM = lam2(null, "#3f7d33", { rough: 1 });
    const pineM = lam2(null, "#2c5a2e", { rough: 1 });
    const pineLightM = lam2(null, "#3f7d33", { rough: 1 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6b4a2e", { rough: 1 });
    const metalM = lam2(null, "#9aa0a8", { rough: 0.6 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const redM = new T.MeshLambertMaterial({ color: "#d21f26", side: T.DoubleSide });
    const yellowM = new T.MeshLambertMaterial({ color: "#e8b64a", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const glassM = new T.MeshLambertMaterial({ color: "#9fc8e8", side: T.DoubleSide });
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
    // a green hill: grass cone (no snow cap — German countryside)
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
    // a roadside house: plastered walls + tiered roof (two shrinking slabs + finial)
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
    // the fortress WALL: a thick limestone wall with crenellations
    // on top and a darker base band — a SOLID, never a bare plane
    const fortWall = (parent: THREE.Object3D, x: number, z: number, len: number, h: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const wall = new T.Mesh(new T.BoxGeometry(len, h, 1.4), stoneWallM);
      wall.position.y = h / 2; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      const base = new T.Mesh(new T.BoxGeometry(len + 0.2, 0.9, 1.7), stoneDarkM);
      base.position.y = 0.45; base.castShadow = true; g.add(base);
      for (let bx = -len / 2 + 0.8; bx <= len / 2 - 0.8; bx += 1.6) {
        box(stoneWallM, 0.9, 0.7, 1.5, bx, h + 0.35, 0, g);
      }
      return g;
    };
    // a square bastion tower on the wall line, taller than the wall
    const tower = (parent: THREE.Object3D, x: number, z: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const t = new T.Mesh(new T.BoxGeometry(3.4, h, 3.4), stoneWallM);
      t.position.y = h / 2; t.castShadow = true; g.add(t);
      const cap = new T.Mesh(new T.BoxGeometry(3.9, 0.5, 3.9), stoneDarkM);
      cap.position.y = h + 0.25; cap.castShadow = true; g.add(cap);
      for (let bx = -1.5; bx <= 1.5; bx += 1.5) {
        box(stoneWallM, 0.8, 0.6, 0.4, bx, h + 0.8, 1.75, g);
      }
      return g;
    };
    // an arched gate (lawa): two piers + a lintel beam + a dark recessed opening
    const gate = (parent: THREE.Object3D, x: number, z: number, w = 4.4, h = 4.6) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneWallM, 1.1, h, 1.8, -w / 2 + 0.55, h / 2, 0, g);
      box(stoneWallM, 1.1, h, 1.8, w / 2 - 0.55, h / 2, 0, g);
      box(stoneWallM, w, 1.1, 1.8, 0, h + 0.55, 0, g);
      const opening = new T.Mesh(new T.BoxGeometry(w - 2.2, h - 0.4, 0.3), darkM);
      opening.position.set(0, (h - 0.4) / 2, -0.6); g.add(opening);
      const arch = new T.Mesh(new T.CylinderGeometry((w - 2.2) / 2, (w - 2.2) / 2, 0.3, 16, 1, false, 0, Math.PI), darkM);
      arch.rotation.x = Math.PI / 2; arch.rotation.z = 0; arch.position.set(0, h - 0.4, -0.6); g.add(arch);
      return g;
    };
    // a cannon on a stone bastion: barrel + carriage + wheels
    const cannon = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const platform = new T.Mesh(new T.BoxGeometry(3.2, 1.0, 3.2), stoneDarkM);
      platform.position.y = 0.5; platform.castShadow = true; g.add(platform);
      const barrel = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 2.4, 10), darkM);
      barrel.rotation.x = Math.PI / 2 - 0.12; barrel.position.set(0, 1.6, 0.3); barrel.castShadow = true; g.add(barrel);
      const muzzle = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.25, 10), darkM);
      muzzle.rotation.x = Math.PI / 2 - 0.12; muzzle.position.set(0, 1.86, 1.45); g.add(muzzle);
      const carriage = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 1.6), woodDarkM);
      carriage.position.set(0, 1.25, 0); carriage.castShadow = true; g.add(carriage);
      for (const wx of [-0.55, 0.55]) {
        const wh = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.14, 12), woodM);
        wh.rotation.z = Math.PI / 2; wh.position.set(wx, 1.05, 0.1); wh.castShadow = true; g.add(wh);
      }
      return g;
    };
    // the GIANT EGG: a huge white egg leaning on the wall, egg-white
    // drips running down the stones + a puddle at the base
    const giantEgg = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const egg = new T.Mesh(new T.SphereGeometry(1.5, 20, 16), whiteM);
      egg.scale.set(1, 1.35, 1); egg.position.set(0, 1.9, 0); egg.rotation.z = 0.18; egg.castShadow = true; g.add(egg);
      const crack = new T.Mesh(new T.TorusGeometry(0.9, 0.05, 6, 12, Math.PI * 1.2), darkM);
      crack.position.set(0.2, 2.6, 1.35); crack.rotation.set(0.4, 0.3, 1.2); g.add(crack);
      for (let i = 0; i < 4; i++) {
        const drip = new T.Mesh(new T.SphereGeometry(0.16 + i * 0.03, 8, 6), whiteM);
        drip.scale.set(1, 2.2, 0.6); drip.position.set(-0.5 + i * 0.35, 5.2 - i * 1.1, 0.75); g.add(drip);
      }
      const puddle = new T.Mesh(new T.CylinderGeometry(1.1, 1.3, 0.08, 16), whiteM);
      puddle.position.set(0.4, 0.05, 0.9); g.add(puddle);
      return g;
    };
    // a basket of eggs (held near the friend in shot 3)
    const eggBasket = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const basket = new T.Mesh(new T.CylinderGeometry(0.55, 0.4, 0.5, 10), woodM);
      basket.position.y = 0.25; basket.castShadow = true; g.add(basket);
      for (let i = 0; i < 5; i++) {
        const e = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), whiteM);
        e.scale.set(1, 1.3, 1); e.position.set(-0.25 + (i % 3) * 0.25, 0.6, i < 3 ? 0.1 : -0.2); g.add(e);
      }
      return g;
    };
    // a tropical palm: leaning trunk + radiating fronds, sways in update
    const palm = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = 0.06; parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.24 * s, 3.6 * s, 7), trunkM);
      trunk.position.y = 1.8 * s; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(0.5 * s, 0.06, 2.2 * s), leafM);
        frond.position.set(Math.cos(a) * 0.9 * s, 3.7 * s, Math.sin(a) * 0.9 * s);
        frond.rotation.y = -a; frond.rotation.x = 0.5; frond.castShadow = true; g.add(frond);
      }
      const nuts = new T.Mesh(new T.SphereGeometry(0.22 * s, 8, 6), woodM);
      nuts.position.set(0.2 * s, 3.5 * s, 0.2 * s); g.add(nuts);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // the mosque: white walls + green dome + minaret + a tall flagpole with a red-white flag
    const mosque = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(wallM, 5.0 * s, 2.6 * s, 4.0 * s, 0, 1.3 * s, 0, g);
      box(stoneDarkM, 5.3 * s, 0.4 * s, 4.3 * s, 0, 0.2 * s, 0, g);
      const dome = new T.Mesh(new T.SphereGeometry(1.5 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeM);
      dome.position.y = 2.6 * s; dome.castShadow = true; g.add(dome);
      const finial = new T.Mesh(new T.CylinderGeometry(0.06 * s, 0.06 * s, 0.7 * s, 6), yellowM);
      finial.position.y = 4.3 * s; g.add(finial);
      box(darkM, 1.0 * s, 2.0 * s, 0.14, 0, 1.0 * s, 2.02 * s, g);
      const minaret = new T.Mesh(new T.CylinderGeometry(0.35 * s, 0.45 * s, 5.2 * s, 8), wallM);
      minaret.position.set(2.9 * s, 2.6 * s, -1.2 * s); minaret.castShadow = true; g.add(minaret);
      const minTop = new T.Mesh(new T.ConeGeometry(0.6 * s, 0.9 * s, 8), domeM);
      minTop.position.set(2.9 * s, 5.6 * s, -1.2 * s); g.add(minTop);
      const pole = new T.Mesh(new T.CylinderGeometry(0.07 * s, 0.09 * s, 7.0 * s, 6), metalM);
      pole.position.set(3.2 * s, 3.5 * s, 1.6 * s); pole.castShadow = true; g.add(pole);
      const flag = new T.Mesh(new T.PlaneGeometry(1.3 * s, 0.8 * s), new T.MeshLambertMaterial({ color: "#d21f26", side: T.DoubleSide }));
      flag.position.set(3.9 * s, 6.5 * s, 1.6 * s); flag.castShadow = true; g.add(flag);
      const flagWhite = new T.Mesh(new T.PlaneGeometry(1.3 * s, 0.4 * s), whiteM);
      flagWhite.position.set(3.9 * s, 6.3 * s, 1.61 * s); g.add(flagWhite);
      return g;
    };
    // the sultan's palace: a bigger house with a double tiered terracotta roof
    const palace = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(wallM, 6.4, 3.0, 5.0, 0, 1.5, 0, g);
      box(stoneDarkM, 6.7, 0.5, 5.3, 0, 0.25, 0, g);
      box(darkM, 1.1, 2.1, 0.14, 0, 1.05, 2.52, g);
      box(wallM, 0.8, 0.8, 0.1, -2.0, 1.9, 2.52, g);
      box(wallM, 0.8, 0.8, 0.1, 2.0, 1.9, 2.52, g);
      const r1 = new T.Mesh(new T.BoxGeometry(7.6, 0.24, 6.2), terracottaM);
      r1.position.set(0, 3.5, 0); r1.rotation.x = 0.1; r1.castShadow = true; g.add(r1);
      const r2 = new T.Mesh(new T.BoxGeometry(5.2, 0.22, 4.4), terracottaM);
      r2.position.set(0, 4.3, 0); r2.rotation.x = 0.1; r2.castShadow = true; g.add(r2);
      box(woodDarkM, 0.2, 0.8, 0.2, 0, 4.8, 0, g);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // grass ground + the stone plaza + the blue strait beyond
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), grassM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const plaza = new T.Mesh(new T.PlaneGeometry(13, 50), plazaM);
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(cx, 0.01, -16); plaza.receiveShadow = true; g.add(plaza);
      // the Buton Strait: a wide blue band far behind the hills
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
        // THE GIANT WALL (hook): the limestone wall fills the frame,
        // bastion towers at both ends, houses + palms behind
        fortWall(g, cx, -12.5, 30, 8);
        tower(g, cx - 13.5, -12.5, 10);
        tower(g, cx + 13.5, -12.5, 10);
        house(g, cx - 8.2, -20, 5.2, 4.6, 2.6, 0.12);
        house(g, cx + 8.4, -22, 5.6, 4.8, 2.8, -0.1);
        palm(g, cx - 6.0, -16, 1.15);
        palm(g, cx + 6.2, -18, 1.0);
      }
      if (si === 1) {
        // WALL PANORAMA: the wall curving away along the hilltop,
        // gates in a row, hills + palms, the strait behind
        fortWall(g, cx, -13, 30, 7.5, 0.06);
        fortWall(g, cx - 16, -20, 16, 7, 0.5);
        gate(g, cx - 6.5, -12.8, 4.0, 4.2);
        gate(g, cx + 7.0, -12.8, 4.0, 4.2);
        tower(g, cx + 14, -13.5, 9.5);
        palm(g, cx - 6.5, -17, 1.4);
        palm(g, cx + 6.8, -19, 1.2);
        palm(g, cx - 8.0, -26, 1.1);
        house(g, cx - 9.0, -24, 4.6, 4.2, 2.4, 0.5);
      }
      if (si === 2) {
        // STONE + EGG: the giant limestone blocks up close, the GIANT
        // EGG cracking over the wall with egg-white drips, a basket
        // of eggs at the wall base — the background stays quiet so
        // the egg wins
        fortWall(g, cx, -12.5, 30, 8);
        giantEgg(g, cx - 0.6, -11.2);
        eggBasket(g, cx + 2.4, -9.0);
        tower(g, cx - 12.5, -12.5, 9.5);
        palm(g, cx - 5.6, -16, 1.2);
        palm(g, cx + 5.8, -17, 1.1);
      }
      if (si === 3) {
        // GATES + CANNONS: a row of arched gates along the wall and a
        // cannon on its bastion — gates close enough to read as a ROW
        // in the narrow portrait frame, the cannon clear of the trio
        // (round-1 lesson: the guard stood directly in front of it)
        fortWall(g, cx - 7, -12.5, 14, 7.5);
        fortWall(g, cx + 7, -12.5, 14, 7.5);
        gate(g, cx - 3.2, -12.5, 3.6, 4.6);
        gate(g, cx + 0.2, -12.5, 3.6, 4.6);
        gate(g, cx + 3.6, -12.5, 3.6, 4.6);
        cannon(g, cx - 2.8, -10.0, 0.15);
        tower(g, cx + 11.5, -12.5, 9.5);
        palm(g, cx - 6.0, -17, 1.1);
        palm(g, cx + 6.4, -17, 1.2);
      }
      if (si === 4) {
        // THE TOWN INSIDE (re-hook): houses with terracotta roofs
        // lining a village street — the wall is now a BACKDROP RING
        // at z=-24, the houses stand IN FRONT of it (round-1 lesson:
        // a wall at z=-13 hid the entire town behind it)
        fortWall(g, cx, -24, 30, 7);
        house(g, cx - 3.4, -11.5, 4.6, 4.2, 2.6, 0.15);
        house(g, cx + 3.6, -12.5, 4.8, 4.4, 2.7, -0.12);
        house(g, cx + 0.3, -18, 4.4, 4.0, 2.4, 0.0);
        palm(g, cx - 4.6, -11.5, 1.2);
        palm(g, cx + 4.8, -12, 1.1);
      }
      if (si === 5) {
        // MOSQUE + PALACE: the mosque with its tall flagpole and the
        // sultan's palace — both IN FRONT of the backdrop wall ring
        // (round-1 lesson: a wall at z=-13 hid them completely)
        fortWall(g, cx, -24, 30, 7);
        mosque(g, cx - 2.8, -13, 1.0);
        palace(g, cx + 4.6, -14.5);
        palm(g, cx - 5.0, -10.5, 1.1);
        palm(g, cx + 5.2, -11, 1.0);
      }
      if (si === 6) {
        // FAREWELL: the whole fortress on its hilltop — the wall ring,
        // the town inside, the strait behind, palms waving
        fortWall(g, cx, -13, 30, 7.5);
        tower(g, cx - 13.5, -13, 10);
        tower(g, cx + 13.5, -13, 10);
        gate(g, cx, -12.8, 4.4, 4.6);
        house(g, cx - 7.5, -20, 5.0, 4.4, 2.6, 0.2);
        house(g, cx + 7.8, -21, 5.2, 4.6, 2.7, -0.2);
        mosque(g, cx - 3.0, -19, 0.9);
        palm(g, cx + 7.8, -8.5, 1.1);
        palm(g, cx - 7.6, -8.0, 1.0);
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
    // leaves drift and fall
    for (const pt of this.leaves) {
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
    // pines sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // (no passing traffic in Buton — the wall, the egg and the
    // waving townsfolk are the motion from frame 0)
    for (const ps of this.passers) {
      const cyc = ((tt * ps.speed + ps.ph) % 1 + 1) % 1;
      ps.g.position.set(ps.bx, 0, -6 - cyc * 40);
    }
    // hazard lights + the gauge warning light blink
    for (const hz of this.hazards) {
      hz.m.visible = Math.sin(tt * 9 + hz.ph) > -0.2;
    }
    // wind turbines turn
    for (const tb of this.turbines) {
      tb.g.rotation.z = tt * 0.9 + tb.ph;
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
