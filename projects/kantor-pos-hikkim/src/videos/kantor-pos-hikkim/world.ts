// Hikkim, Spiti Valley, India as one three.js scene
// for the Hikkim Post Office short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT Himalayan
// day, and a GIANT red LETTERBOX post office
// filling the frame — a tiny building shaped
// like a mailbox, at 4,440 m. Seven sets along
// X over one high valley clearing: A the red
// letterbox post office (0), B the village
// panorama (-30), C the letterbox close-up
// (+30), D the postmaster's desk (+60), E the
// villagers' queue (+90), F the golden jeep
// departure (+120), G the wide farewell
// (+150). Every camera looks roughly -Z and
// the cast sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, snow peaks, prayer flags and the
// barren tan valley floor. NO square plane
// ever reads as a floating rectangle: the post
// office is a full letterbox building, houses
// are full buildings, prayer flags hang on
// real strings — never a bare vertical plane.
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

// barren valley floor: tan cold-desert ground with speckle
const desertTex = () => ctex("desertHD", 512, 512, (g, r) => {
  g.fillStyle = "#b89a6a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 60 | 0},${95 + r() * 50 | 0},${60 + r() * 40 | 0},${0.15 + r() * 0.3})` : `rgba(${200 + r() * 40 | 0},${175 + r() * 40 | 0},${130 + r() * 40 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 2 + r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${90 + r() * 40 | 0},${70 + r() * 35 | 0},${45 + r() * 25 | 0},${0.12 + r() * 0.14})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 26, 0, 0, 7); g.fill();
  }
});
// gravel path: sandy speckle (the valley footpath the trio walks)
const pathTex = () => ctex("pathHD", 256, 256, (g, r) => {
  g.fillStyle = "#c9b896"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(${140 + r() * 50 | 0},${120 + r() * 45 | 0},${85 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${220 + r() * 30 | 0},${205 + r() * 30 | 0},${170 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 4);
  }
});
// stone: warm grey flags with speckle (post office base, house base)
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
// wood: warm planks (desk, bench, door trim)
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
// the Spiti river: deep blue with lighter streaks, far behind the valley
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
  private sways: Sway[] = [];
  private bobs: Bob[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const desertM = lam2(rep(desertTex(), 6, 6), "#b89a6a", { rough: 1 });
    const pathM = lam2(rep(pathTex(), 2, 8), "#c9b896", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 8), "#b0a89e", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6e6258", { rough: 1 });
    const riverM = lam2(rep(seaTex(), 4, 1), "#2f7fc2", { rough: 0.8 });
    const woodM = lam2(rep(woodTex(), 2, 2), "#a97d52", { rough: 1 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#7c5a38", { rough: 1 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6b4a2e", { rough: 1 });
    const poplarM = lam2(null, "#4a7d33", { rough: 1 });
    const rockM = lam2(null, "#6a5a48", { rough: 1 });
    const snowM = lam2(null, "#f4f6f8", { rough: 1 });
    const roofM = lam2(null, "#3a3a40", { rough: 1 });
    const whiteWashM = lam2(null, "#efe8d8", { rough: 1 });
    const mudM = lam2(null, "#c9b896", { rough: 1 });
    const redLetterM = lam2(null, "#c0272d", { rough: 0.7 });
    const redDarkM = lam2(null, "#8a1a20", { rough: 0.8 });
    const metalM = lam2(null, "#9aa0a8", { rough: 0.6 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const brownM = lam2(null, "#7a5230", { rough: 1 });
    const sackM = lam2(null, "#8a6a3a", { rough: 1 });
    const jeepM = lam2(null, "#5a6a3a", { rough: 0.8 });
    const jeepDarkM = lam2(null, "#3a4426", { rough: 0.8 });
    const yakM = lam2(null, "#3a2a20", { rough: 1 });
    const flagCols = ["#2b6cb0", "#f4f1ea", "#c0272d", "#2c7a4a", "#e8b64a"];
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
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
    // a snow peak: brown rock cone with a white cap
    const snowPeak = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 8), rockM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(rad * 0.36, h * 0.36, 8), snowM);
      cap.position.y = h * 0.82; cap.castShadow = true; g.add(cap);
      return g;
    };
    // a barren ridge: low brown hill
    const ridge = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(rad, h, 8), rockM);
      cone.position.y = h / 2; cone.castShadow = true; g.add(cone);
      return g;
    };
    // a slim poplar: thin trunk + narrow green cone (rare in Spiti — 1-2 per set max)
    const poplar = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.1 * s, 0.16 * s, 1.4 * s, 7), trunkM);
      trunk.position.y = 0.7 * s; trunk.castShadow = true; g.add(trunk);
      const c1 = new T.Mesh(new T.ConeGeometry(0.7 * s, 3.0 * s, 8), poplarM);
      c1.position.y = 2.6 * s; c1.castShadow = true; g.add(c1);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a whitewashed Spiti mud house: white walls, flat roof with parapet,
    // small windows, wooden door; prayer flags on the roof ridge
    const mudHouse = (parent: THREE.Object3D, x: number, z: number, w: number, d: number, h: number, ry: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(whiteWashM, w, h, d, 0, h / 2, 0, g);
      box(stoneDarkM, w + 0.3, 0.5, d + 0.3, 0, 0.25, 0, g);
      box(woodDarkM, w + 0.5, 0.18, d + 0.5, 0, h + 0.09, 0, g);
      box(mudM, w + 0.7, 0.35, 0.4, 0, h + 0.3, -d / 2 + 0.1, g);
      box(darkM, 0.6, 0.7, 0.1, -w / 4, h * 0.6, d / 2 + 0.02, g);
      box(darkM, 0.6, 0.7, 0.1, w / 4, h * 0.6, d / 2 + 0.02, g);
      box(whiteM, 0.76, 0.86, 0.04, -w / 4, h * 0.6, d / 2 + 0.05, g);
      box(whiteM, 0.76, 0.86, 0.04, w / 4, h * 0.6, d / 2 + 0.05, g);
      box(woodDarkM, 0.9, 1.9, 0.12, 0, 0.95, d / 2 + 0.02, g);
      const chimney = new T.Mesh(new T.BoxGeometry(0.4, 1.0, 0.4), stoneDarkM);
      chimney.position.set(w / 4, h + 1.1, -d / 5); chimney.castShadow = true; g.add(chimney);
      return g;
    };
    // THE RED LETTERBOX POST OFFICE (hook): a building shaped like a
    // giant red mailbox — red box body, rounded top, a BLACK slot slit
    // across the front, white trim, a white sign board above the door.
    // scale 1 = the real tiny building; shot 1 uses scale ~2 so it
    // fills the frame. That red box IS the fact.
    const letterboxOffice = (parent: THREE.Object3D, x: number, z: number, s = 1, openDoor = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      box(stoneM, 5.2, 0.35, 3.6, 0, 0.18, 0, g);
      box(redLetterM, 4.2, 3.2, 3.0, 0, 1.6, 0, g);
      const topGeo = new T.CylinderGeometry(1.5, 1.5, 3.0, 16, 1, false, 0, Math.PI);
      topGeo.rotateZ(Math.PI / 2);
      topGeo.rotateY(Math.PI / 2);
      const top = new T.Mesh(topGeo, redLetterM);
      top.position.set(0, 3.2, 0); top.castShadow = true; g.add(top);
      box(redDarkM, 4.3, 0.25, 3.1, 0, 3.25, 0, g);
      // the mail slot: a wide black slit across the front
      box(darkM, 2.2, 0.35, 0.12, 0, 2.35, 1.52, g);
      box(whiteM, 2.4, 0.55, 0.06, 0, 2.35, 1.56, g);
      box(darkM, 2.2, 0.35, 0.04, 0, 2.35, 1.6, g);
      // white sign board above the door
      box(whiteM, 1.8, 0.55, 0.08, 0, 1.35, 1.54, g);
      // door: closed dark slab, or OPEN — a panel swung out on its hinge
      if (!openDoor) {
        box(woodDarkM, 0.95, 1.9, 0.12, 0, 0.95, 1.52, g);
      } else {
        const opening = new T.Mesh(new T.BoxGeometry(0.95, 1.9, 0.1), darkM);
        opening.position.set(0, 0.95, 1.48); g.add(opening);
        const panel = new T.Mesh(new T.BoxGeometry(0.9, 1.85, 0.08), woodDarkM);
        panel.position.set(0.9, 0.95, 2.0); panel.rotation.y = 1.85; panel.castShadow = true; g.add(panel);
      }
      return g;
    };
    // prayer flags: a string between two poles with five coloured flags
    // (blue, white, red, green, yellow) — they flutter in update
    const prayerFlags = (parent: THREE.Object3D, x: number, y: number, z: number, len: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
      for (const px of [-len / 2, len / 2]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 3.2, 6), woodDarkM);
        pole.position.set(px, -1.55, 0); pole.castShadow = true; g.add(pole);
      }
      const line = new T.Mesh(new T.BoxGeometry(len, 0.03, 0.03), darkM);
      line.position.y = 0; g.add(line);
      for (let i = 0; i < 5; i++) {
        const fx = -len / 2 + (len * (i + 0.5)) / 5;
        const flag = new T.Mesh(new T.PlaneGeometry(0.55, 0.7), new T.MeshLambertMaterial({ color: flagCols[i], side: T.DoubleSide }));
        flag.position.set(fx, -0.37, 0); flag.castShadow = true; g.add(flag);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // a postcard in the hero's raised hand (shot 5): a white card,
    // tilted, at hand height just right of the hero's body — the card
    // sits INTO the raised hand, never crossing the face
    const postcard = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = 0.12; parent.add(g);
      const card = new T.Mesh(new T.PlaneGeometry(0.42, 0.3), whiteM);
      card.position.y = 1.82; card.rotation.y = 0.15; card.castShadow = true; g.add(card);
      const stripe = new T.Mesh(new T.PlaneGeometry(0.42, 0.06), new T.MeshLambertMaterial({ color: "#c0272d", side: T.DoubleSide }));
      stripe.position.set(0, 1.7, 0.01); stripe.rotation.y = 0.15; g.add(stripe);
      return g;
    };
    // the special stamp (shot 4): a small dark stamp block on a handle,
    // standing ON the stamping desk (y0 = desk-top height) — it used to
    // float in the air beside Rinchen's hand and read as a stray dark
    // blob; on the desk it is a legible prop
    const stampProp = (parent: THREE.Object3D, x: number, z: number, y0 = 1.01) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = 0.08; parent.add(g);
      const block = new T.Mesh(new T.BoxGeometry(0.2, 0.14, 0.2), darkM);
      block.position.y = y0 + 0.07; block.castShadow = true; g.add(block);
      const handle = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.3, 6), woodM);
      handle.position.y = y0 + 0.29; handle.castShadow = true; g.add(handle);
      return g;
    };
    // the stamping desk (shot 4): wooden table + letter piles + mail sacks
    const desk = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.12, 1.0, 0, 0.95, 0, g);
      for (const [lx, lz] of [[-1.0, -0.4], [1.0, -0.4], [-1.0, 0.4], [1.0, 0.4]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.95, 0.1), woodDarkM);
        leg.position.set(lx, 0.48, lz); g.add(leg);
      }
      // letter piles on the desk
      for (let i = 0; i < 3; i++) box(whiteM, 0.5, 0.12 + i * 0.05, 0.35, -0.6 + i * 0.55, 1.08 + i * 0.03, -0.15 + i * 0.1, g);
      // mail sacks beside the desk
      for (const [sx, sz] of [[-1.6, 0.3], [1.7, 0.2]] as const) {
        const sack = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), sackM);
        sack.scale.set(1, 0.85, 1); sack.position.set(sx, 0.38, sz); sack.castShadow = true; g.add(sack);
        const tie = new T.Mesh(new T.CylinderGeometry(0.1, 0.16, 0.25, 6), brownM);
        tie.position.set(sx, 0.85, sz); g.add(tie);
      }
      return g;
    };
    // a wooden bench (shot 6): tourists write postcards on it
    const bench = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(woodM, 2.4, 0.12, 0.7, 0, 0.55, 0, g);
      box(woodM, 2.4, 0.5, 0.1, 0, 0.85, -0.3, g);
      for (const [lx, lz] of [[-1.05, -0.25], [1.05, -0.25], [-1.05, 0.25], [1.05, 0.25]] as const) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.55, 0.1), woodDarkM);
        leg.position.set(lx, 0.28, lz); g.add(leg);
      }
      return g;
    };
    // a yak: dark shaggy body, horns, grazing behind the queue (shot 5)
    const yak = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(1.6, 0.8, 0.7), yakM);
      body.position.y = 1.0; body.castShadow = true; g.add(body);
      const skirt = new T.Mesh(new T.BoxGeometry(1.7, 0.4, 0.75), yakM);
      skirt.position.y = 0.6; g.add(skirt);
      const head = new T.Mesh(new T.BoxGeometry(0.45, 0.5, 0.5), yakM);
      head.position.set(0.95, 1.1, 0); head.castShadow = true; g.add(head);
      for (const s of [-1, 1]) {
        const horn = new T.Mesh(new T.ConeGeometry(0.08, 0.45, 6), whiteM);
        horn.position.set(0.95, 1.45, s * 0.3); horn.rotation.z = -0.6; horn.rotation.x = s * 0.4; g.add(horn);
      }
      const tail = new T.Mesh(new T.BoxGeometry(0.12, 0.7, 0.12), yakM);
      tail.position.set(-0.9, 0.8, 0); tail.rotation.z = 0.25; g.add(tail);
      for (const [lx, lz] of [[-0.6, 0.25], [0.6, 0.25], [-0.6, -0.25], [0.6, -0.25]] as const) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.6, 6), yakM);
        leg.position.set(lx, 0.3, lz); g.add(leg);
      }
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.015, rate: 0.9 });
      return g;
    };
    // the mail jeep (shot 6): olive jeep on the winding mountain road
    const mailJeep = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(2.6, 0.7, 1.3), jeepM);
      body.position.y = 0.65; body.castShadow = true; g.add(body);
      const cab = new T.Mesh(new T.BoxGeometry(1.4, 0.7, 1.2), jeepDarkM);
      cab.position.set(-0.3, 1.3, 0); cab.castShadow = true; g.add(cab);
      const windshield = new T.Mesh(new T.BoxGeometry(0.06, 0.5, 1.1), new T.MeshLambertMaterial({ color: "#b8d0ec", side: T.DoubleSide }));
      windshield.position.set(0.45, 1.3, 0); g.add(windshield);
      for (const [lx, lz] of [[-0.9, 0.65], [0.9, 0.65], [-0.9, -0.65], [0.9, -0.65]] as const) {
        const wheel = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.2, 10), darkM);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(lx, 0.32, lz); wheel.castShadow = true; g.add(wheel);
      }
      // mail sacks in the back
      const sack = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), sackM);
      sack.scale.set(1, 0.8, 1); sack.position.set(1.0, 1.15, 0); sack.castShadow = true; g.add(sack);
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.02, rate: 1.4 });
      return g;
    };
    // a stone cairn: stacked flat stones (trail marker)
    const cairn = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 4; i++) {
        const s = new T.Mesh(new T.BoxGeometry(0.7 - i * 0.12, 0.22, 0.6 - i * 0.1), stoneM);
        s.position.y = 0.11 + i * 0.22; s.rotation.y = i * 0.4; s.castShadow = true; g.add(s);
      }
      return g;
    };

    // ---------- one set builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // barren valley floor + the gravel footpath + the Spiti river beyond
      const grd = new T.Mesh(new T.PlaneGeometry(30, 50), desertM);
      grd.rotation.x = -Math.PI / 2; grd.position.set(cx, 0, -16); grd.receiveShadow = true; g.add(grd);
      const path = new T.Mesh(new T.PlaneGeometry(5, 50), pathM);
      path.rotation.x = -Math.PI / 2; path.position.set(cx, 0.01, -16); path.receiveShadow = true; g.add(path);
      // the Spiti river: a wide blue band far behind the peaks
      const river = new T.Mesh(new T.PlaneGeometry(320, 60), riverM);
      river.rotation.x = -Math.PI / 2; river.position.set(cx, 0.15, -95); river.receiveShadow = true; g.add(river);
      // snow peaks + barren ridges behind EVERY set
      snowPeak(g, cx - 16, -52, 16, 12);
      snowPeak(g, cx + 14, -56, 19, 14);
      snowPeak(g, cx + 28, -48, 12, 10);
      ridge(g, cx - 26, -46, 8, 10);
      ridge(g, cx + 24, -44, 7, 9);
      // prayer flags strung across every set
      prayerFlags(g, cx - 4.5, 3.1, -16, 7, 0.08);
      prayerFlags(g, cx + 4.8, 3.1, -18, 6, -0.06);

      if (si === 0) {
        // THE RED LETTERBOX (hook): the post
        // office GIANT in the frame (scale 2),
        // snow peaks behind, prayer flags
        // fluttering, mud houses at the sides
        letterboxOffice(g, cx, -12.5, 2.0);
        mudHouse(g, cx - 8.2, -20, 5.2, 4.6, 2.6, 0.12);
        mudHouse(g, cx + 8.4, -22, 5.6, 4.8, 2.8, -0.1);
        poplar(g, cx - 6.0, -16, 1.15);
        cairn(g, cx + 5.8, -10);
      }
      if (si === 1) {
        // VILLAGE PANORAMA: whitewashed mud
        // houses along the slope, prayer flags
        // between them, snow peaks behind
        mudHouse(g, cx - 6.0, -13, 5.0, 4.4, 2.6, 0.1);
        mudHouse(g, cx - 0.5, -16, 5.4, 4.6, 2.8, -0.06);
        mudHouse(g, cx + 5.0, -13.5, 4.8, 4.2, 2.5, 0.14);
        mudHouse(g, cx + 9.5, -18, 4.6, 4.0, 2.4, -0.1);
        poplar(g, cx - 3.2, -17, 1.3);
        poplar(g, cx + 7.8, -18, 1.2);
        letterboxOffice(g, cx - 12, -20, 0.9);
      }
      if (si === 2) {
        // THE LETTERBOX SLOT: the red post
        // office up close, its door SWUNG OPEN
        // — the background stays quiet so the
        // red slot wins; a mud house + flags
        // behind
        letterboxOffice(g, cx, -12, 1.0, true);
        mudHouse(g, cx - 7.5, -18, 4.8, 4.2, 2.5, 0.15);
        poplar(g, cx + 5.8, -17, 1.1);
        cairn(g, cx - 5.6, -10);
      }
      if (si === 3) {
        // ONE POSTMASTER: the stamping desk in
        // front of the red office — the stamp
        // prop stands ON the desk (postmaster
        // spot: cx-1.25, z -8.15)
        letterboxOffice(g, cx, -14, 0.9);
        desk(g, cx - 1.25, -9.3);
        stampProp(g, cx - 0.4, -9.05);
        mudHouse(g, cx - 8.0, -20, 4.8, 4.2, 2.5, 0.12);
        mudHouse(g, cx + 7.5, -19, 4.6, 4.0, 2.4, -0.1);
        poplar(g, cx - 6.0, -17, 1.1);
      }
      if (si === 4) {
        // THE QUEUE: villagers with letters,
        // the postcard in the hero's raised
        // hand (hero spot: cx+0.02, z -7.0),
        // a yak grazing behind, the red office
        // at the side
        letterboxOffice(g, cx - 8.5, -16, 0.85);
        postcard(g, cx + 0.55, -6.9);
        yak(g, cx + 3.4, -11.6, -0.5);
        bench(g, cx - 3.8, -12.5, 0.1);
        mudHouse(g, cx + 7.0, -19, 4.8, 4.2, 2.5, -0.12);
        cairn(g, cx - 6.2, -10);
      }
      if (si === 5) {
        // GOLDEN JEEP DEPARTURE: the mail jeep
        // on the winding mountain road, tourists
        // writing postcards on the bench, the
        // red office behind
        const road = new T.Mesh(new T.PlaneGeometry(4.5, 46), pathM);
        road.rotation.x = -Math.PI / 2; road.rotation.z = 0.12; road.position.set(cx + 2.5, 0.02, -16); road.receiveShadow = true; g.add(road);
        mailJeep(g, cx + 2.2, -13, 0.35);
        bench(g, cx - 3.8, -12.5, 0.1);
        letterboxOffice(g, cx - 8.0, -17, 0.85);
        mudHouse(g, cx + 7.5, -19, 4.8, 4.2, 2.5, 0.12);
        poplar(g, cx - 6.2, -17, 1.2);
      }
      if (si === 6) {
        // FAREWELL: the whole valley at sunrise
        // — the red post office, the village,
        // prayer flags, snow peaks
        letterboxOffice(g, cx - 6.0, -14, 1.0);
        mudHouse(g, cx + 1.0, -17, 5.4, 4.6, 2.8, -0.06);
        mudHouse(g, cx + 7.0, -15, 4.8, 4.2, 2.5, 0.14);
        mudHouse(g, cx - 11.0, -18, 5.0, 4.4, 2.6, 0.1);
        poplar(g, cx + 7.8, -8.5, 1.1);
        poplar(g, cx - 7.6, -8.0, 1.0);
        snowPeak(g, cx - 24, -60, 22, 15);
        snowPeak(g, cx + 22, -62, 24, 17);
      }
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

    // drifting clouds — TWO PARKED ABOVE EVERY SET (the twice-learned
    // lesson: 12 random high clouds kept missing the narrow portrait
    // corridor, leaving the day sky empty in 5 of 7 shots). Parked low
    // (y 22-26, z -57..-61, just above the peaks) with a drift phase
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
    // drifting dust motes (pale tan dots, high-altitude air)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#d8cbb0" : "#e8d9a8", transparent: true, depthWrite: false, opacity: 0.75 });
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
    // dust motes drift and fall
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
    // poplars + prayer flags sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // yak + jeep bob gently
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
