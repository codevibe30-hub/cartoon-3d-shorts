// The German Autobahn as one three.js scene
// for the Autobahn fuel-fine short — the SAMPLE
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

// the €70 fine ticket face: white, red border, big red €70
const ticketTex = () => ctex("ticket70", 512, 640, (g) => {
  g.fillStyle = "#fdfdf8"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#c0353a"; g.lineWidth = 22; g.strokeRect(16, 16, 480, 608);
  g.fillStyle = "#c0353a"; g.font = "900 150px sans-serif"; g.textAlign = "center";
  g.fillText("€70", 256, 300);
  g.fillStyle = "#22222a"; g.font = "700 64px sans-serif";
  g.fillText("STRAFE", 256, 420);
  g.font = "400 40px sans-serif"; g.fillStyle = "#555550";
  g.fillText("Autobahn · StVO §18", 256, 500);
});
// the fuel gauge face: white dial, red E zone, ticks, E + F letters
const gaugeTex = () => ctex("gaugeFace", 512, 512, (g) => {
  g.fillStyle = "#fdfdf8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = "#22222a"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.stroke();
  // red E zone (lower left, where the needle points)
  g.strokeStyle = "#c0353a"; g.lineWidth = 34;
  g.beginPath(); g.arc(256, 256, 210, Math.PI * 0.72, Math.PI * 0.98); g.stroke();
  // ticks
  g.strokeStyle = "#22222a"; g.lineWidth = 12;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (0.75 + (i / 8) * 1.5);
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190);
    g.lineTo(256 + Math.cos(a) * 220, 256 + Math.sin(a) * 220);
    g.stroke();
  }
  g.fillStyle = "#c0353a"; g.font = "900 92px sans-serif"; g.textAlign = "center";
  g.fillText("E", 78, 300);
  g.fillStyle = "#22222a"; g.fillText("F", 436, 300);
});
// the speedometer face: white dial, red top zone, ticks
const speedoTex = () => ctex("speedoFace", 512, 512, (g) => {
  g.fillStyle = "#fdfdf8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = "#22222a"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.stroke();
  g.strokeStyle = "#c0353a"; g.lineWidth = 30;
  g.beginPath(); g.arc(256, 256, 210, -Math.PI * 0.42, -Math.PI * 0.08); g.stroke();
  g.strokeStyle = "#22222a"; g.lineWidth = 12;
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (0.75 + (i / 12) * 1.5);
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 185, 256 + Math.sin(a) * 185);
    g.lineTo(256 + Math.cos(a) * 220, 256 + Math.sin(a) * 220);
    g.stroke();
  }
  g.fillStyle = "#22222a"; g.font = "900 84px sans-serif"; g.textAlign = "center";
  g.fillText("200", 256, 420);
});
// the no-limit sign face: white disc, five black diagonal stripes
const noLimitTex = () => ctex("noLimitFace", 512, 512, (g) => {
  g.fillStyle = "#f4f4f0"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.save();
  g.beginPath(); g.arc(256, 256, 250, 0, 7); g.clip();
  g.fillStyle = "#1c1c22";
  for (let i = -2; i <= 2; i++) {
    g.save();
    g.translate(256 + i * 78, 256); g.rotate(Math.PI / 4);
    g.fillRect(-26, -360, 52, 720);
    g.restore();
  }
  g.restore();
  g.strokeStyle = "#1c1c22"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 244, 0, 7); g.stroke();
});
// the no-stopping sign face: blue disc, red ring, red cross
const noStopTex = () => ctex("noStopFace", 512, 512, (g) => {
  g.fillStyle = "#1e4fd8"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = "#d21f26"; g.lineWidth = 46; g.beginPath(); g.arc(256, 256, 224, 0, 7); g.stroke();
  g.strokeStyle = "#d21f26"; g.lineWidth = 52; g.lineCap = "round";
  g.beginPath(); g.moveTo(110, 110); g.lineTo(402, 402); g.stroke();
  g.beginPath(); g.moveTo(402, 110); g.lineTo(110, 402); g.stroke();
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
    // a guardrail: metal posts + two horizontal bars along the road edge
    const guardrail = (parent: THREE.Object3D, x: number, z0: number, z1: number) => {
      const g = new T.Group(); parent.add(g);
      for (let z = z0; z <= z1; z += 4) {
        box(metalM, 0.14, 0.9, 0.14, x, 0.45, z, g);
      }
      box(metalM, 0.08, 0.14, z1 - z0, x, 0.85, (z0 + z1) / 2, g);
      box(metalM, 0.08, 0.14, z1 - z0, x, 0.55, (z0 + z1) / 2, g);
      return g;
    };
    // a toon car: body + cabin + windows + wheels. Front faces +Z.
    // hoodOpen lifts the front hood panel; hazards registers two
    // blinking amber lights (update() toggles them).
    const car = (parent: THREE.Object3D, x: number, z: number, s: number, color: string, hoodOpen = false, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const bodyM = lam2(null, color);
      const body = new T.Mesh(new T.BoxGeometry(1.7 * s, 0.62 * s, 3.4 * s), bodyM);
      body.position.y = 0.55 * s; body.castShadow = true; g.add(body);
      const cabin = new T.Mesh(new T.BoxGeometry(1.45 * s, 0.55 * s, 1.7 * s), bodyM);
      cabin.position.set(0, 1.1 * s, -0.25 * s); cabin.castShadow = true; g.add(cabin);
      const winF = new T.Mesh(new T.BoxGeometry(1.3 * s, 0.4 * s, 0.06), glassM);
      winF.position.set(0, 1.12 * s, 0.62 * s); g.add(winF);
      const winB = new T.Mesh(new T.BoxGeometry(1.3 * s, 0.4 * s, 0.06), glassM);
      winB.position.set(0, 1.12 * s, -1.12 * s); g.add(winB);
      const winL = new T.Mesh(new T.BoxGeometry(0.06, 0.4 * s, 1.5 * s), glassM);
      winL.position.set(-0.74 * s, 1.12 * s, -0.25 * s); g.add(winL);
      const winR = new T.Mesh(new T.BoxGeometry(0.06, 0.4 * s, 1.5 * s), glassM);
      winR.position.set(0.74 * s, 1.12 * s, -0.25 * s); g.add(winR);
      for (const [wx, wz] of [[-0.8, 1.15], [0.8, 1.15], [-0.8, -1.15], [0.8, -1.15]] as [number, number][]) {
        const wh = new T.Mesh(new T.CylinderGeometry(0.34 * s, 0.34 * s, 0.22 * s, 12), darkM);
        wh.rotation.z = Math.PI / 2; wh.position.set(wx * s, 0.34 * s, wz * s); wh.castShadow = true; g.add(wh);
      }
      const lightL = new T.Mesh(new T.BoxGeometry(0.3 * s, 0.16 * s, 0.06), new T.MeshBasicMaterial({ color: "#fff8d0" }));
      lightL.position.set(-0.55 * s, 0.62 * s, 1.72 * s); g.add(lightL);
      const lightR = new T.Mesh(new T.BoxGeometry(0.3 * s, 0.16 * s, 0.06), new T.MeshBasicMaterial({ color: "#fff8d0" }));
      lightR.position.set(0.55 * s, 0.62 * s, 1.72 * s); g.add(lightR);
      if (hoodOpen) {
        const hood = new T.Mesh(new T.BoxGeometry(1.5 * s, 0.08 * s, 1.0 * s), bodyM);
        hood.position.set(0, 1.15 * s, 1.35 * s); hood.rotation.x = -0.85; hood.castShadow = true; g.add(hood);
        const engine = new T.Mesh(new T.BoxGeometry(1.1 * s, 0.3 * s, 0.8 * s), darkM);
        engine.position.set(0, 0.95 * s, 1.25 * s); g.add(engine);
      }
      const hzM = new T.MeshBasicMaterial({ color: "#ff9d00" });
      for (const hx of [-0.72, 0.72]) {
        const hz = new T.Mesh(new T.SphereGeometry(0.11 * s, 8, 6), hzM);
        hz.position.set(hx * s, 0.92 * s, 1.7 * s); g.add(hz);
        this.hazards.push({ m: hz, ph: r() * 6.28 });
      }
      return g;
    };
    // a passing streak car: a simple car + a translucent motion
    // streak trailing behind it; update() drives it down the
    // highway (away from the camera) and loops it.
    const streakCar = (parent: THREE.Object3D, x: number, color: string, speed: number, ph: number) => {
      const g = new T.Group(); parent.add(g);
      car(g, 0, 0, 1.15, color, false, 0);
      const streak = new T.Mesh(new T.BoxGeometry(1.6, 0.5, 4.5), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.18 }));
      streak.position.set(0, 0.7, 3.2); g.add(streak);
      this.passers.push({ g, bx: x, bz: -6, ph, speed });
      return g;
    };
    // a wind turbine: tall pole + 3 blades on a hub; update() spins it
    const turbine = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.28 * s, 7 * s, 8), whiteM);
      pole.position.y = 3.5 * s; pole.castShadow = true; g.add(pole);
      const hub = new T.Group(); hub.position.set(0, 7 * s, 0.3 * s); g.add(hub);
      const nose = new T.Mesh(new T.SphereGeometry(0.22 * s, 8, 6), whiteM);
      hub.add(nose);
      for (let i = 0; i < 3; i++) {
        const blade = new T.Mesh(new T.BoxGeometry(0.22 * s, 2.4 * s, 0.06), whiteM);
        const a = (i / 3) * Math.PI * 2;
        blade.position.set(Math.cos(a) * 1.2 * s, Math.sin(a) * 1.2 * s, 0);
        blade.rotation.z = a - Math.PI / 2;
        blade.castShadow = true;
        hub.add(blade);
      }
      this.turbines.push({ g: hub, ph: r() * 6.28 });
      return g;
    };
    // a giant dial on a stand: face texture + needle + hub.
    // faceTex is a canvas texture (gauge / speedometer).
    const dial = (parent: THREE.Object3D, x: number, y: number, z: number, radius: number, faceTex: THREE.Texture, needleAngle: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const stand = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, y - radius + 0.15, 8), woodDarkM);
      stand.position.set(0, -(y + radius - 0.15) / 2, -0.4); stand.castShadow = true; g.add(stand);
      const rim = new T.Mesh(new T.TorusGeometry(radius + 0.08, 0.1, 8, 32), darkM);
      g.add(rim);
      const face = new T.Mesh(new T.CircleGeometry(radius, 40), new T.MeshLambertMaterial({ map: faceTex }));
      face.position.z = 0.02; g.add(face);
      const needle = new T.Mesh(new T.BoxGeometry(0.09, radius * 0.85, 0.03), redM);
      needle.position.set(Math.cos(needleAngle) * radius * 0.42, Math.sin(needleAngle) * radius * 0.42, 0.06);
      needle.rotation.z = needleAngle - Math.PI / 2;
      g.add(needle);
      const hub = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.08, 12), darkM);
      hub.rotation.x = Math.PI / 2; hub.position.z = 0.07; g.add(hub);
      return g;
    };
    // a round road sign on a pole: face texture on a disc
    const roundSign = (parent: THREE.Object3D, x: number, y: number, z: number, radius: number, faceTex: THREE.Texture) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, y, 8), metalM);
      pole.position.set(0, -y / 2, -0.3); pole.castShadow = true; g.add(pole);
      const rim = new T.Mesh(new T.TorusGeometry(radius + 0.06, 0.07, 8, 32), metalM);
      g.add(rim);
      const face = new T.Mesh(new T.CircleGeometry(radius, 40), new T.MeshLambertMaterial({ map: faceTex }));
      face.position.z = 0.02; g.add(face);
      return g;
    };
    // the €70 fine ticket: a big board on two legs
    const ticket = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodDarkM, 0.16, 2.6, 0.16, -0.9, 1.3, -0.2, g);
      box(woodDarkM, 0.16, 2.6, 0.16, 0.9, 1.3, -0.2, g);
      const board = new T.Mesh(new T.BoxGeometry(2.4, 3.0, 0.12), whiteM);
      board.position.set(0, 3.0, 0); board.rotation.x = -0.06; board.castShadow = true; g.add(board);
      const face = new T.Mesh(new T.PlaneGeometry(2.3, 2.9), new T.MeshLambertMaterial({ map: ticketTex() }));
      face.position.set(0, 3.0, 0.08); face.rotation.x = -0.06; g.add(face);
      return g;
    };
    // a yellow tow truck: cab + flatbed + crane arm + hook
    const towTruck = (parent: THREE.Object3D, x: number, z: number, ry: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const bed = new T.Mesh(new T.BoxGeometry(1.8, 0.35, 4.2), yellowM);
      bed.position.y = 0.6; bed.castShadow = true; g.add(bed);
      const cab = new T.Mesh(new T.BoxGeometry(1.7, 1.0, 1.4), yellowM);
      cab.position.set(0, 1.25, 1.5); cab.castShadow = true; g.add(cab);
      const win = new T.Mesh(new T.BoxGeometry(1.5, 0.5, 0.06), glassM);
      win.position.set(0, 1.35, 2.22); g.add(win);
      for (const [wx, wz] of [[-0.85, 1.7], [0.85, 1.7], [-0.85, -1.7], [0.85, -1.7]] as [number, number][]) {
        const wh = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.22, 12), darkM);
        wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.36, wz); wh.castShadow = true; g.add(wh);
      }
      const arm = new T.Mesh(new T.BoxGeometry(0.22, 0.22, 2.6), darkM);
      arm.position.set(0, 1.6, -1.6); arm.rotation.x = 0.7; arm.castShadow = true; g.add(arm);
      const cable = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.4, 6), darkM);
      cable.position.set(0, 0.9, -2.4); g.add(cable);
      const hook = new T.Mesh(new T.BoxGeometry(0.22, 0.3, 0.1), darkM);
      hook.position.set(0, 0.2, -2.4); g.add(hook);
      return g;
    };
    // a petrol station: canopy on poles + pump + price totem
    const gasStation = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const [px, pz] of [[-2.2, -1.6], [2.2, -1.6], [-2.2, 1.6], [2.2, 1.6]] as [number, number][]) {
        box(metalM, 0.22, 3.4, 0.22, px, 1.7, pz, g);
      }
      const canopy = new T.Mesh(new T.BoxGeometry(5.6, 0.3, 4.4), lam2(null, "#2c7a4a"));
      canopy.position.set(0, 3.5, 0); canopy.castShadow = true; g.add(canopy);
      const stripe = new T.Mesh(new T.BoxGeometry(5.6, 0.35, 0.1), redM);
      stripe.position.set(0, 3.2, 2.2); g.add(stripe);
      const pump = new T.Mesh(new T.BoxGeometry(0.7, 1.5, 0.5), redM);
      pump.position.set(-1.4, 0.75, 0.4); pump.castShadow = true; g.add(pump);
      const pumpTop = new T.Mesh(new T.BoxGeometry(0.5, 0.25, 0.4), darkM);
      pumpTop.position.set(-1.4, 1.6, 0.4); g.add(pumpTop);
      const hose = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.0, 6), darkM);
      hose.position.set(-1.0, 0.9, 0.4); hose.rotation.z = 0.3; g.add(hose);
      const totem = new T.Group(); totem.position.set(4.2, 0, -2); g.add(totem);
      box(metalM, 0.2, 4.2, 0.2, 0, 2.1, 0, totem);
      const sign = new T.Mesh(new T.BoxGeometry(1.2, 2.0, 0.12), lam2(null, "#2c7a4a"));
      sign.position.set(0, 4.6, 0); sign.castShadow = true; totem.add(sign);
      const signStripe = new T.Mesh(new T.BoxGeometry(1.2, 0.3, 0.13), yellowM);
      signStripe.position.set(0, 5.2, 0); totem.add(signStripe);
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // grass ground + the asphalt shoulder
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), grassM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const road = new T.Mesh(new T.PlaneGeometry(5.4, 50), asphaltM);
      road.rotation.x = -Math.PI / 2; road.position.set(cx, 0.01, -16); road.receiveShadow = true; g.add(road);
      // dashed centre line + solid edge lines (road paint, flat on the asphalt)
      for (let z = -38; z < 8; z += 3) {
        const dash = new T.Mesh(new T.PlaneGeometry(0.14, 1.4), whiteM);
        dash.rotation.x = -Math.PI / 2; dash.position.set(cx, 0.03, z); g.add(dash);
      }
      for (const ex of [-2.55, 2.55]) {
        const edge = new T.Mesh(new T.PlaneGeometry(0.1, 50), whiteM);
        edge.rotation.x = -Math.PI / 2; edge.position.set(cx + ex, 0.03, -16); g.add(edge);
      }
      // guardrails along both edges of the shoulder
      guardrail(g, cx - 3.2, -34, -2);
      guardrail(g, cx + 3.2, -34, -2);
      // green hills behind EVERY set
      hill(g, cx - 14, -50, 12, 11);
      hill(g, cx + 12, -54, 14, 13);
      hill(g, cx + 26, -46, 9, 9);
      // pines flanking every set
      pine(g, cx - 6.2, -18, 1.2);
      pine(g, cx + 6.4, -22, 1.4);
      pine(g, cx - 8.0, -30, 1.0);

      if (si === 0) {
        // STALLED CAR (hook): the RED CAR dead on
        // the shoulder, hood open, hazards
        // blinking — traffic streaking past on
        // both sides, houses and pines behind
        car(g, cx + 1.6, -9.5, 2.0, "#d21f26", true, -0.18);
        streakCar(g, cx - 4.4, "#2c6fd0", 0.55, 0.3);
        streakCar(g, cx + 4.4, "#e8e4da", 0.62, 2.1);
        streakCar(g, cx - 4.4, "#3d6fb4", 0.7, 4.0);
        house(g, cx - 7.6, -8, 5.2, 4.6, 2.6, 0.12);
        house(g, cx + 7.8, -10, 5.6, 4.8, 2.8, -0.1);
        pine(g, cx - 5.6, -13.5, 1.15);
        pine(g, cx + 5.8, -17.5, 1.0);
      }
      if (si === 1) {
        // HIGHWAY PANORAMA: the long road, a wind
        // turbine turning, green hills, a pine
        // forest edge, streaking traffic
        turbine(g, cx - 9, -28, 1.2);
        turbine(g, cx + 10, -32, 1.0);
        hill(g, cx - 8, -38, 10, 8);
        hill(g, cx + 9, -41, 12, 9);
        pine(g, cx - 6.5, -14, 1.5);
        pine(g, cx + 6.8, -16, 1.3);
        pine(g, cx - 7.5, -24, 1.1);
        pine(g, cx + 7.2, -26, 1.2);
        streakCar(g, cx - 4.4, "#c0353a", 0.6, 1.2);
        streakCar(g, cx + 4.4, "#2c7a4a", 0.66, 3.3);
        house(g, cx - 8.6, -18, 4.6, 4.2, 2.4, 0.5);
      }
      if (si === 2) {
        // SPEEDOMETER: the giant dial, needle
        // pinned high, the white no-limit sign
        // beside it — the background stays quiet
        // so the dial wins
        dial(g, cx - 0.6, 3.4, -12.5, 1.9, speedoTex(), -0.5);
        roundSign(g, cx + 2.7, 3.0, -12.5, 0.95, noLimitTex());
        streakCar(g, cx - 4.4, "#e8b64a", 0.72, 0.8);
        pine(g, cx - 5.4, -13.2, 1.3);
        pine(g, cx + 5.6, -13.4, 1.2);
      }
      if (si === 3) {
        // NO STOPPING: the giant blue sign —
        // red ring, red cross — on its pole,
        // flanked by guardrail posts and pines
        roundSign(g, cx, 3.6, -12.5, 1.7, noStopTex());
        const barrier = new T.Group(); barrier.position.set(cx, 0, -9.5); g.add(barrier);
        box(redM, 2.6, 0.22, 0.1, 0, 1.0, 0, barrier);
        box(whiteM, 2.6, 0.22, 0.1, 0, 0.72, 0, barrier);
        box(metalM, 0.14, 1.1, 0.14, -1.2, 0.55, 0, barrier);
        box(metalM, 0.14, 1.1, 0.14, 1.2, 0.55, 0, barrier);
        pine(g, cx - 5.2, -14.5, 1.1);
        pine(g, cx + 5.4, -14.0, 1.2);
      }
      if (si === 4) {
        // THE FUEL GAUGE: the giant dial, needle
        // on E, red warning light blinking above
        // it, a jerry can on the ground
        const gauge = dial(g, cx, 3.2, -12.5, 1.8, gaugeTex(), Math.PI * 0.85);
        const warn = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: "#ff2a20" }));
        warn.position.set(0, 2.05, 0.1); gauge.add(warn);
        this.hazards.push({ m: warn, ph: 1.3 });
        const jerry = new T.Group(); jerry.position.set(cx - 2.0, 0, -8.5); jerry.rotation.y = 0.4; g.add(jerry);
        box(redM, 0.55, 0.7, 0.3, 0, 0.35, 0, jerry);
        box(darkM, 0.3, 0.12, 0.12, 0, 0.75, 0, jerry);
        pine(g, cx - 5.0, -14.5, 1.1);
        pine(g, cx + 5.4, -13.5, 1.2);
      }
      if (si === 5) {
        // THE FINE: the giant €70 ticket and the
        // yellow tow truck hooking the red car
        ticket(g, cx - 1.8, -12.5);
        towTruck(g, cx + 1.4, -10.5, Math.PI + 0.25);
        car(g, cx + 2.6, -13.5, 1.3, "#d21f26", true, 0.3);
        pine(g, cx - 7.6, -8.5, 1.0);
        pine(g, cx + 7.8, -8.0, 1.0);
      }
      if (si === 6) {
        // PETROL STATION (farewell): canopy +
        // pump + price totem, the whole highway
        // behind, streaking traffic
        gasStation(g, cx, -13.5);
        streakCar(g, cx - 4.4, "#7b5ac9", 0.58, 2.6);
        streakCar(g, cx + 4.4, "#2c6fd0", 0.64, 5.1);
        hill(g, cx - 20, -54, 16, 14);
        hill(g, cx + 18, -58, 18, 16);
        house(g, cx - 9.0, -18, 5.0, 4.4, 2.5, 0.25);
        pine(g, cx + 7.8, -6.5, 1.1);
        pine(g, cx - 7.6, -6.0, 1.0);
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
    // traffic STREAKS past — the anomaly itself is
    // already moving from frame 0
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
