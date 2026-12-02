// Seoul, Korea, as one three.js scene
// for the Korea Hari Kasih Sayang short — the
// SAMPLE style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT day, and a
// GIANT wall calendar with a huge red "14"
// filling the frame — hearts drifting, a couple
// running toward the camera (she with a diary,
// he with a chocolate box). Seven sets along X
// over one Seoul street: A the giant calendar
// hook (0), B the winter cafe terrace (-30),
// C the noodle stall + candy close-up (+30),
// D the spring rose park (+60), E the cinema /
// photo set (+90), F the December hug street,
// golden evening (+120), G the wide Seoul
// street at sunset with N Seoul Tower (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the calendar, the
// screen, the tower and the banners are full
// 3D volumes — never a bare vertical plane.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, ShotDef, SET_CXS, GROUND_Y, CAFE_SPOT, NOODLE_SPOT, SELFIE_SPOT, HUG_SPOT_W } from "./story";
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

// grey stone paving: speckle + slab joints
const stoneTex = () => ctex("stoneHD", 512, 512, (g, r) => {
  g.fillStyle = "#9a9a92"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 50 | 0},${120 + r() * 45 | 0},${112 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${185 + r() * 20 | 0},${185 + r() * 25 | 0},${175 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // slab joints: soft dark grid lines
  g.strokeStyle = "rgba(70,70,66,0.35)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
  }
});
// green lawn: fine light speckle
const grassTex = () => ctex("grassHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a9a4a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${60 + r() * 60 | 0},${140 + r() * 60 | 0},${50 + r() * 40 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
});
// the giant calendar page: white page, red header
// "KALENDER CINTA", a HUGE red "14" in the
// middle, 12 tiny month hearts along the bottom
const calendarTex = () => ctex("calendar14", 1024, 768, (g) => {
  g.fillStyle = "#fdfcf8"; g.fillRect(0, 0, 1024, 768);
  g.strokeStyle = "#c81e1e"; g.lineWidth = 14; g.strokeRect(20, 20, 984, 728);
  g.fillStyle = "#c81e1e"; g.fillRect(20, 20, 984, 110);
  g.fillStyle = "#ffffff"; g.font = "bold 64px sans-serif"; g.textAlign = "center";
  g.fillText("KALENDER CINTA", 512, 100);
  g.fillStyle = "#c81e1e"; g.font = "bold 430px sans-serif";
  g.fillText("14", 512, 560);
  g.font = "bold 34px sans-serif"; g.fillStyle = "#2c3e50";
  const months = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
  months.forEach((m, i) => { g.fillText(m, 80 + i * 78, 700); });
});
// a movie screen: dark frame, a film frame with
// hearts and a big "14" — the cinema set's screen
const screenTex = () => ctex("screen14", 1024, 576, (g) => {
  g.fillStyle = "#1a1a24"; g.fillRect(0, 0, 1024, 576);
  g.fillStyle = "#fdf6ec"; g.fillRect(40, 40, 944, 496);
  g.fillStyle = "#c81e1e"; g.font = "bold 200px sans-serif"; g.textAlign = "center";
  g.fillText("♥ 14 ♥", 512, 320);
  g.fillStyle = "#2c3e50"; g.font = "bold 52px sans-serif";
  g.fillText("12 HARI CINTA", 512, 460);
});
// a picnic blanket: red-white checks
const blanketTex = () => ctex("blanket", 256, 256, (g) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? "#c81e1e" : "#fdfcf8";
    g.fillRect(x * 64, y * 64, 64, 64);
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
  private candy!: T.Group;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const stoneM = lam2(rep(stoneTex(), 6, 6), "#9a9a92", { rough: 1 });
    const stoneLightM = lam2(rep(stoneTex(), 4, 4), "#b8b8ae", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 3, 3), "#7a7a72", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 2, 2), "#5a9a4a", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM = lam2(null, "#3a7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#2c6a32", { rough: 1 });
    const blossomM = lam2(null, "#f2a8c0", { rough: 1 });
    const blossomM2 = lam2(null, "#e88aa8", { rough: 1 });
    const roseM = lam2(null, "#c81e1e", { rough: 1 });
    const roseM2 = lam2(null, "#e86e9a", { rough: 1 });
    const hillM = lam2(null, "#3a7a3a", { rough: 1 });
    const hillM2 = lam2(null, "#2c6a32", { rough: 1 });
    const redM = lam2(null, "#c81e1e", { rough: 0.8 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const goldM = lam2(null, "#c9a227", { rough: 0.5 });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const roofM = lam2(null, "#2c3e50", { rough: 0.9 });
    const snowM = lam2(null, "#f2f5f8", { rough: 1 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = lam2(null, "#7ab8e8", { rough: 0.4 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — warm FRONT sun (day preset az 150 / el 34)
    this.hemi = new T.HemisphereLight(0xdcecff, 0xb8b8ae, 0.55);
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
    // a gabled roof: extruded triangle, ridge along X after the Y-rotation.
    // w = span along X, h = rise, d = depth along Z.
    const roof = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material) => {
      const shape = new T.Shape();
      shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
      const geo = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
      geo.translate(0, 0, -d / 2);
      const rf = new T.Mesh(geo, m);
      rf.position.set(x, y, z); rf.castShadow = true; parent.add(rf);
      return rf;
    };
    // a green hill: a big smooth flattened dome.
    const hill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number, m = hillM) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const dome = new T.Mesh(new T.SphereGeometry(rad, 20, 12), m);
      dome.scale.set(1.5, h / rad, 1.0); dome.position.y = 0; dome.castShadow = true; dome.receiveShadow = true; g.add(dome);
      return g;
    };
    // a leafy tree: slim trunk + stacked green cones
    const leafTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.18 * s, 3.0 * s, 7), trunkM);
      trunk.position.y = 1.5 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(1.3 * s, 2.0 * s, 8), leafM);
      c1.position.y = 3.4 * s; c1.castShadow = true; g.add(c1);
      const c2 = new T.Mesh(new T.ConeGeometry(0.95 * s, 1.8 * s, 8), leafM2);
      c2.position.y = 4.6 * s; c2.castShadow = true; g.add(c2);
      const c3 = new T.Mesh(new T.ConeGeometry(0.6 * s, 1.4 * s, 8), leafM);
      c3.position.y = 5.6 * s; c3.castShadow = true; g.add(c3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a blossom tree: trunk + layered pink puffs
    const blossomTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * s, 0.2 * s, 3.2 * s, 7), trunkM);
      trunk.position.y = 1.6 * s; trunk.castShadow = true; g.add(trunk);
      const b1 = new T.Mesh(new T.SphereGeometry(1.5 * s, 10, 8), blossomM);
      b1.scale.set(1.2, 0.75, 1.2); b1.position.y = 3.8 * s; b1.castShadow = true; g.add(b1);
      const b2 = new T.Mesh(new T.SphereGeometry(1.1 * s, 10, 8), blossomM2);
      b2.scale.set(1.2, 0.75, 1.2); b2.position.set(0.4 * s, 4.7 * s, 0.2 * s); b2.castShadow = true; g.add(b2);
      const b3 = new T.Mesh(new T.SphereGeometry(0.8 * s, 10, 8), blossomM);
      b3.scale.set(1.2, 0.75, 1.2); b3.position.set(-0.3 * s, 5.3 * s, -0.2 * s); b3.castShadow = true; g.add(b3);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.01 });
      return g;
    };
    // a snow-dusted winter tree: dark green cones with white caps
    const snowTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.18 * s, 2.4 * s, 7), trunkM);
      trunk.position.y = 1.2 * s; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 3; i++) {
        const cone = new T.Mesh(new T.ConeGeometry((1.2 - i * 0.3) * s, 1.8 * s, 8), leafM2);
        cone.position.y = (2.8 + i * 1.3) * s; cone.castShadow = true; g.add(cone);
        const cap = new T.Mesh(new T.ConeGeometry((1.0 - i * 0.3) * s, 0.5 * s, 8), snowM);
        cap.position.y = (3.5 + i * 1.3) * s; g.add(cap);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.01 });
      return g;
    };
    // a modern street lamp: dark pole + warm glowing head
    const streetLamp = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 3.4, 8), darkM);
      pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
      const head = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), warmWinM);
      head.position.y = 3.5; g.add(head);
      box(darkM, 0.5, 0.12, 0.5, 0, 3.28, 0, g);
      return g;
    };

    // the GIANT wall calendar: a thick white
    // volume (10 x 7 x 0.5) with the calendar
    // page texture on its front face — the
    // huge red "14" of shot 1
    const calendarWall = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneDarkM, 10.6 * s, 0.5 * s, 1.2 * s, 0, 0.25 * s, 0, g);
      box(whiteM, 10 * s, 7 * s, 0.5 * s, 0, 3.75 * s, 0, g);
      const page = new T.Mesh(new T.PlaneGeometry(9.6 * s, 6.7 * s), new T.MeshLambertMaterial({ map: calendarTex(), side: T.DoubleSide }));
      page.position.set(0, 3.75 * s, 0.28 * s); g.add(page);
      box(redM, 10.4 * s, 0.35 * s, 0.9 * s, 0, 7.45 * s, 0, g);
      // two small heart balloons tied to the calendar base
      for (const bx of [-5.8, 5.8]) {
        const bal = new T.Group(); bal.position.set(bx * s, 2.2 * s, 0.8 * s); g.add(bal);
        const heart = new T.Mesh(new T.SphereGeometry(0.45 * s, 10, 8), roseM);
        heart.scale.set(1, 0.9, 0.7); heart.castShadow = true; bal.add(heart);
        const tip = new T.Mesh(new T.ConeGeometry(0.28 * s, 0.35 * s, 8), roseM);
        tip.rotation.x = Math.PI; tip.position.y = -0.45 * s; bal.add(tip);
        this.bobs.push({ g: bal, by: 2.2 * s, ph: bx, amp: 0.25, rate: 1.1 });
      }
      return g;
    };
    // the winter cafe terrace: striped awning on
    // two posts, two round tables with chairs,
    // string lights above, a snow-dusted tree
    const cafeTerrace = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-4.5, 4.5]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 3.2, 8), woodDarkM);
        post.position.set(px, 1.6, 0); post.castShadow = true; g.add(post);
      }
      const awn = box(redM, 10, 0.25, 4.5, 0, 3.3, -1, g);
      awn.rotation.x = 0.12;
      box(whiteM, 10, 0.26, 1.1, 0, 3.35, 0.6, g);
      // round tables + chairs — tables SIT on the ground, chairs tucked in.
      // The tables stand on the open plaza just in front of the terrace
      // (v1 parked them 6 m behind the couple, so the diary/chocolate
      // exchange never read as happening AT a table).
      for (const [tx, tz] of [[-2.2, 3.0], [2.6, 3.3]] as const) {
        const top = new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 0.12, 12), woodM);
        top.position.set(tx, 0.85, tz); top.castShadow = true; g.add(top);
        const leg = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 0.85, 8), woodDarkM);
        leg.position.set(tx, 0.42, tz); g.add(leg);
        for (const [cx2, cz2] of [[tx - 1.1, tz], [tx + 1.1, tz]] as const) {
          box(woodM, 0.5, 0.08, 0.5, cx2, 0.5, cz2, g);
          for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] as const) {
            const leg2 = new T.Mesh(new T.BoxGeometry(0.06, 0.5, 0.06), woodDarkM);
            leg2.position.set(cx2 + lx, 0.25, cz2 + lz); g.add(leg2);
          }
        }
        // a diary + a chocolate box ON the table
        box(paperM, 0.4, 0.06, 0.55, tx - 0.2, 0.94, tz, g);
        box(redM, 0.35, 0.18, 0.3, tx + 0.3, 1.0, tz + 0.1, g);
      }
      // string lights across the terrace
      stringLights(g, -5, 5, 3.1, -2.5);
      snowTree(g, -4.5, -3.0, 1.0);
      return g;
    };
    // string lights: two poles + glowing bulbs
    // sagging between them
    function stringLights(parent: THREE.Object3D, x0: number, x1: number, y: number, z: number) {
      const g = new T.Group(); g.position.set(0, 0, z); parent.add(g);
      for (const px of [x0, x1]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, y, 8), darkM);
        pole.position.set(px, y / 2, 0); pole.castShadow = true; g.add(pole);
      }
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const u = i / n, bx = x0 + (x1 - x0) * u;
        const by = y - Math.sin(u * Math.PI) * 0.7;
        const bulb = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), warmWinM);
        bulb.position.set(bx, by, 0); g.add(bulb);
      }
      return g;
    }
    // the noodle stall: counter, sloped roof,
    // hanging red lantern, a steaming bowl ON
    // the counter
    const noodleStall = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 4.5, 1.0, 1.6, 0, 0.5, 0, g);
      box(woodDarkM, 4.8, 0.15, 1.9, 0, 1.08, 0, g);
      for (const px of [-2.0, 2.0]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 2.6, 8), woodDarkM);
        post.position.set(px, 1.3, -0.6); post.castShadow = true; g.add(post);
      }
      const rf = box(roofM, 5.2, 0.25, 2.6, 0, 2.7, -0.3, g);
      rf.rotation.x = 0.1;
      // the steaming bowl of jajangmyeon ON the counter
      const bowl = new T.Mesh(new T.CylinderGeometry(0.32, 0.2, 0.22, 12), whiteM);
      bowl.position.set(0.3, 1.26, 0.2); bowl.castShadow = true; g.add(bowl);
      const noodles = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.05, 12), darkM);
      noodles.position.set(0.3, 1.38, 0.2); g.add(noodles);
      // a red paper lantern hanging from the roof
      const lant = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), redM);
      lant.scale.set(1, 1.15, 1); lant.position.set(-1.6, 2.2, 0.4); lant.castShadow = true; g.add(lant);
      const cap2 = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.1, 8), goldM);
      cap2.position.set(-1.6, 2.7, 0.4); g.add(cap2);
      this.bobs.push({ g: lant, by: 2.2, ph: 1.3, amp: 0.06, rate: 1.4 });
      return g;
    };
    // a rose bush: green base + red/pink rose puffs
    const roseBush = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const base = new T.Mesh(new T.SphereGeometry(0.9 * s, 10, 8), leafM);
      base.scale.set(1.3, 0.8, 1.1); base.position.y = 0.55 * s; base.castShadow = true; g.add(base);
      for (let i = 0; i < 6; i++) {
        const rose = new T.Mesh(new T.SphereGeometry(0.22 * s, 8, 6), i % 2 ? roseM : roseM2);
        rose.position.set((r() - 0.5) * 1.8 * s, (0.9 + r() * 0.5) * s, (r() - 0.5) * 1.2 * s);
        rose.castShadow = true; g.add(rose);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.008 });
      return g;
    };
    // the cinema screen: a thick dark volume
    // with the film-frame texture on its front
    const cinemaScreen = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(stoneDarkM, 8.6, 0.5, 1.0, 0, 0.25, 0, g);
      box(darkM, 8.0, 4.6, 0.4, 0, 2.8, 0, g);
      const scr = new T.Mesh(new T.PlaneGeometry(7.6, 4.2), new T.MeshLambertMaterial({ map: screenTex(), side: T.DoubleSide }));
      scr.position.set(0, 2.8, 0.22); g.add(scr);
      roof(g, 0, 5.2, 0, 9.0, 0.8, 1.6, roofM);
      return g;
    };
    // a camera on a tripod, angled at the selfie couple
    const tripodCam = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const leg = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.5, 6), darkM);
        leg.position.set(Math.cos(a) * 0.3, 0.7, Math.sin(a) * 0.3);
        leg.rotation.z = Math.cos(a) * 0.35; leg.rotation.x = -Math.sin(a) * 0.35;
        g.add(leg);
      }
      const cam = box(darkM, 0.5, 0.35, 0.4, 0, 1.55, 0, g);
      cam.rotation.y = 0.5;
      const lens = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.15, 10), glassM);
      lens.rotation.x = Math.PI / 2; lens.position.set(0.1, 1.55, -0.25); g.add(lens);
      return g;
    };
    // a small round table with two wine glasses
    const wineTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const top = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 0.08, 12), woodM);
      top.position.y = 0.8; top.castShadow = true; g.add(top);
      const leg = new T.Mesh(new T.CylinderGeometry(0.06, 0.1, 0.8, 8), woodDarkM);
      leg.position.y = 0.4; g.add(leg);
      for (const gx of [-0.2, 0.2]) {
        const glass = new T.Mesh(new T.CylinderGeometry(0.07, 0.05, 0.18, 8), glassM);
        glass.position.set(gx, 0.95, 0); g.add(glass);
        const wine = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.08, 8), redM);
        wine.position.set(gx, 0.92, 0); g.add(wine);
      }
      return g;
    };
    // a park bench: seat + back + legs, sitting ON the ground
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.12, 0.6, 0, 0.5, 0, g);
      box(woodM, 2.2, 0.5, 0.1, 0, 0.85, -0.28, g);
      for (const px of [-0.9, 0.9]) box(woodDarkM, 0.12, 0.5, 0.55, px, 0.25, 0, g);
      return g;
    };
    // a Seoul building: a tall box with warm
    // lit windows — never a bare plane
    const building = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(stoneDarkM, w, h, d, 0, h / 2, 0, g);
      body.castShadow = true;
      for (let row = 0; row < Math.floor(h / 3); row++) {
        for (let col = 0; col < Math.floor(w / 2); col++) {
          if (r() < 0.45) box(warmWinM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 2 + row * 3, d / 2 + 0.02, g);
        }
      }
      box(roofM, w + 0.4, 0.3, d + 0.4, 0, h + 0.15, 0, g);
      return g;
    };
    // N Seoul Tower: a tall tapered cylinder +
    // observation deck + antenna, warm windows
    const nSeoulTower = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const shaft = new T.Mesh(new T.CylinderGeometry(1.2 * s, 2.0 * s, 14 * s, 10), stoneDarkM);
      shaft.position.y = 7 * s; shaft.castShadow = true; g.add(shaft);
      const deck = new T.Mesh(new T.CylinderGeometry(2.6 * s, 2.2 * s, 2.4 * s, 10), redM);
      deck.position.y = 15 * s; deck.castShadow = true; g.add(deck);
      box(warmWinM, 4.6 * s, 0.9 * s, 0.1 * s, 0, 15 * s, 2.6 * s, g);
      const ant = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.12 * s, 4 * s, 6), darkM);
      ant.position.y = 18.5 * s; g.add(ant);
      const tip = new T.Mesh(new T.SphereGeometry(0.25 * s, 8, 6), warmWinM);
      tip.position.y = 20.5 * s; g.add(tip);
      return g;
    };
    // a month banner: a pole + a coloured
    // panel with the month number — a 3D
    // volume, never a bare plane
    const monthBanner = (parent: THREE.Object3D, x: number, z: number, col: number, label: string) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 3.6, 8), darkM);
      pole.position.y = 1.8; pole.castShadow = true; g.add(pole);
      const panel = box(lam2(null, col, { rough: 1 }), 0.9, 1.4, 0.12, 0, 2.9, 0, g);
      panel.castShadow = true;
      const num = new T.Mesh(new T.PlaneGeometry(0.7, 1.1), new T.MeshLambertMaterial({ map: ctex(`ban_${label}`, 128, 192, (gg) => {
        gg.fillStyle = "#ffffff"; gg.font = "bold 110px sans-serif"; gg.textAlign = "center";
        gg.fillText(label, 64, 140);
      }), side: T.DoubleSide }));
      num.position.set(0, 2.9, 0.08); g.add(num);
      return g;
    };

    // the candy box: a small red box with a
    // white ribbon, riding the hero's raised
    // hand in shot 3, hidden in other shots
    this.candy = new T.Group();
    const candyBox = new T.Mesh(new T.BoxGeometry(0.34, 0.24, 0.2), redM);
    candyBox.castShadow = true; this.candy.add(candyBox);
    const rib1 = new T.Mesh(new T.BoxGeometry(0.36, 0.05, 0.21), whiteM);
    rib1.position.y = 0.02; this.candy.add(rib1);
    const rib2 = new T.Mesh(new T.BoxGeometry(0.05, 0.26, 0.21), whiteM);
    this.candy.add(rib2);
    const bow = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), whiteM);
    bow.position.set(0, 0.15, 0); this.candy.add(bow);
    this.candy.visible = false;
    this.group.add(this.candy);

    // sets
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // stone-paved ground under every set
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), stoneM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // distant green hills behind every set
      hill(g, -16, -55, 8, 13, hillM);
      hill(g, 14, -60, 10, 15, hillM2);
      hill(g, 2, -70, 12, 18, hillM);
      // leafy + blossom trees OUTSIDE the camera corridor
      leafTree(g, -13.5, -24, 1.1);
      blossomTree(g, 13.5, -26, 1.15);
      streetLamp(g, -7.5, -13, 1);
      streetLamp(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE GIANT CALENDAR: the calendar
        // wall fills the frame, heart balloons
        // bobbing at its base, blossom trees
        // arching over it
        calendarWall(g, 0, -21, 1.15);
        blossomTree(g, -11.5, -19, 1.2);
        blossomTree(g, 11.5, -19, 1.1);
        leafTree(g, -13, -30, 1.0);
        leafTree(g, 13, -30, 1.05);
        streetLamp(g, -6.5, -19.5, 1.1);
        streetLamp(g, 6.5, -19.5, 1.1);
      }
      if (si === 1) {
        // B — THE WINTER CAFE: the terrace with
        // tables, string lights, a snow tree,
        // buildings with warm windows behind
        cafeTerrace(g, 0, -14);
        building(g, -11, -24, 7, 12, 6);
        building(g, 11, -26, 8, 15, 6);
        snowTree(g, -11, -20, 1.0);
        leafTree(g, 12, -22, 1.0);
      }
      if (si === 2) {
        // C — THE NOODLE STALL: the stall with
        // its steaming bowl + red lantern, the
        // hero's candy close-up in front of it
        noodleStall(g, NOODLE_SPOT[0], -11.5);
        building(g, -10, -24, 7, 11, 6);
        blossomTree(g, -12, -22, 1.0);
        leafTree(g, 12, -22, 1.0);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE SPRING PARK: a lawn patch,
        // rose bushes, a picnic blanket, a
        // bench, blossom trees
        const lawn = new T.Mesh(new T.PlaneGeometry(16, 12), grassM);
        lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0.04, -12); lawn.receiveShadow = true; g.add(lawn);
        roseBush(g, -4.5, -11, 1.1);
        roseBush(g, 4.5, -11.5, 1.0);
        roseBush(g, -6.5, -8, 0.9);
        roseBush(g, 6.5, -8.5, 0.9);
        // the picnic blanket sits CLEAR of the trio plaza (v1 put it
        // under the elder + hero, who stood ON it for the whole shot)
        const blanket = new T.Mesh(new T.BoxGeometry(2.4, 0.06, 1.8), new T.MeshLambertMaterial({ map: blanketTex() }));
        blanket.position.set(0, 0.08, -11.5); blanket.receiveShadow = true; g.add(blanket);
        bench(g, 5, -6.5);
        blossomTree(g, -12, -20, 1.0);
        blossomTree(g, 12, -24, 1.1);
        leafTree(g, -11, -24, 1.0);
      }
      if (si === 4) {
        // E — THE CINEMA: the big screen, the
        // tripod camera, the wine table, trees
        // framing the set
        cinemaScreen(g, 0, -16);
        // the tripod stands right of the couple, facing them (v1 put it
        // at the far left edge, out of frame for the whole shot)
        tripodCam(g, 2.6, -7.8);
        wineTable(g, 1.2, -9.0);
        blossomTree(g, -11, -20, 1.0);
        leafTree(g, 11, -20, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE HUG STREET (golden evening):
        // string lights across the street (poles INSIDE the narrow
        // portrait corridor — v1's poles at ±6 were out of frame and
        // the bulbs read as floating dots), snow trees, a bench,
        // warm buildings pushed OUT so their dark sides leave the
        // frame (v1's left building filled a quarter of the frame)
        stringLights(g, -3.2, 1.2, 2.9, -9.0);
        snowTree(g, -3.5, -12.5, 1.1);
        snowTree(g, 3.0, -12.5, 1.0);
        bench(g, 2.8, -7.5);
        building(g, -15, -30, 7, 12, 6);
        building(g, 15, -30, 8, 14, 6);
        streetLamp(g, -2.5, -11, 1);
        streetLamp(g, 1.5, -11, 1);
      }
      if (si === 6) {
        // G — THE WIDE STREET AT SUNSET: N
        // Seoul Tower behind, 12 month banners
        // along the street, buildings + trees
        nSeoulTower(g, 4, -26, 1.1);
        building(g, -11, -22, 7, 13, 6);
        building(g, 12, -24, 8, 16, 6);
        const cols = [0xc81e1e, 0xd4a017, 0x2c6a8a, 0x3a7a3a, 0xd97b29, 0x8a5aa8];
        const months = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
        for (let i = 0; i < 12; i++) {
          const side = i % 2 ? 1 : -1;
          const bx = side * (5.2 + (i % 3) * 0.4);
          const bz = -7 - Math.floor(i / 2) * 1.6;
          monthBanner(g, bx, bz, cols[i % 6], months[i]);
        }
        blossomTree(g, -12, -22, 1.15);
        leafTree(g, 13, -24, 1.1);
        streetLamp(g, -8, -12, 1.1);
        streetLamp(g, 2, -11, 1);
      }
    });

    // drifting clouds — TWO PARKED ABOVE EVERY SET (the twice-learned
    // lesson: 12 random high clouds kept missing the narrow portrait
    // corridor, leaving the day sky empty in 5 of 7 shots). Parked low
    // (y 22-26, z -57..-61, just above the hills) with a drift phase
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
    // hearts drifting across the world (the "petals" of this Seoul story)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: "#f27d9d", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }
    // steam: puffs above the noodle bowl in set C (x=30+2.2) only —
    // the cafe table carries a diary + chocolate, not a hot drink
    for (const [bx, bz] of [[32.5, -11.3]] as const) {
      for (let i = 0; i < 3; i++) {
        const sm = new T.SpriteMaterial({ map: petT, color: "#e8e8e8", transparent: true, depthWrite: false, opacity: 0.5 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.9, 1.4);
        s.scale.set(sz, sz * 0.7, 1);
        const px = bx + (r() - 0.5) * 0.5, py = 1.4 + i * 0.5, pz = bz + (r() - 0.5) * 0.5;
        s.position.set(px, py, pz);
        this.group.add(s);
        this.smokes.push({ s, bx: px, by: py, bz: pz, ph: r() * 6.28, speed: rr2(0.2, 0.4), size: sz });
      }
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
    // hearts drift and fall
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
    // steam rises and drifts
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
    // the candy box rides the hero's raised hand in shot 3, hidden elsewhere
    if (id === 3) {
      this.candy.visible = true;
      this.candy.position.set(cx + 0.38, 1.82 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.candy.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.candy.visible = false;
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
