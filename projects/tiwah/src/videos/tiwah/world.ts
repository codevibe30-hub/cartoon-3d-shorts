// Kalimantan Tengah, as one three.js scene
// for the TIWAH short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and a GIANT
// carved wooden SANDUNG (bone house) on tall
// stilts — the anomaly itself filling the
// frame. Seven sets along X over Kalimantan:
// A the sandung hook (0), B the grave digging
// (-30), C the bone cleaning (+30), D the
// sandung close-up (+60), E the Tiwah festival
// (+90), F the sapundu + buffalo, golden
// evening (+120), G the wide sunset closing
// with the sandung and the rising soul light
// (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the sandung, the grave
// mound, the gongs, the sapundu and the
// buffalo are full 3D volumes — never a bare
// vertical plane. Tone is respectful: a sacred
// funeral rite, never mocked; the bones are
// stylised white bundles, never graphic.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, ShotDef, SET_CXS, GROUND_Y } from "./story";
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
// warm wooden floor: planks + grain
const woodFloorTex = () => ctex("woodFloorHD", 512, 512, (g, r) => {
  g.fillStyle = "#a87948"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "#9a6a3c" : "#b08254";
    g.fillRect(0, i * 64, 512, 64);
    g.strokeStyle = "rgba(60,40,20,0.5)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${90 + r() * 60 | 0},${60 + r() * 40 | 0},${30 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 2);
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
  private bundleProp!: T.Group;
  private soulLight!: T.Group;
  private soulMat!: T.MeshBasicMaterial;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const stoneM = lam2(rep(stoneTex(), 6, 6), "#9a9a92", { rough: 1 });
    const stoneLightM = lam2(rep(stoneTex(), 4, 4), "#b8b8ae", { rough: 1 });
    const stoneDarkM = lam2(rep(stoneTex(), 3, 3), "#7a7a72", { rough: 1 });
    const woodFloorM = lam2(rep(woodFloorTex(), 4, 4), "#a87948", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 2, 2), "#5a9a4a", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM = lam2(null, "#3a7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#2c6a32", { rough: 1 });
    const blossomM = lam2(null, "#f2a8c0", { rough: 1 });
    const blossomM2 = lam2(null, "#fdf6ec", { rough: 1 });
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
    const woodLightM = lam2(null, "#c8a878", { rough: 1 });
    const roofM = lam2(null, "#2c3e50", { rough: 0.9 });
    const thatchM = lam2(null, "#b89a5a", { rough: 1 });
    const thatchDarkM = lam2(null, "#8a6a3a", { rough: 1 });
    // Tiwah palette: ulin wood, bone white, red cloth, buffalo dark, gong gold
    const ulinM = lam2(null, "#4a2e1a", { rough: 1 });
    const ulinLightM = lam2(null, "#6a4a2a", { rough: 1 });
    const boneM = lam2(null, "#f2ede2", { rough: 0.8 });
    const redClothM = lam2(null, "#c0353a", { rough: 0.9 });
    const goldClothM = lam2(null, "#e8c33a", { rough: 0.9 });
    const buffaloM = lam2(null, "#5a3d24", { rough: 0.9 });
    const muzzleM = lam2(null, "#8a6a44", { rough: 0.85 });
    const hornM = lam2(null, "#d9c9a8", { rough: 0.7 });
    const gongM = lam2(null, "#c9a227", { rough: 0.35 });
    const drumM = lam2(null, "#8a5a2c", { rough: 0.9 });
    const drumSkinM = lam2(null, "#e8dcc0", { rough: 0.9 });
    const earthM = lam2(null, "#6a4a2a", { rough: 1 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = new T.MeshLambertMaterial({ color: "#b8d8e8", transparent: true, opacity: 0.25, side: T.DoubleSide });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const waterM = lam2(null, "#2a6a8a", { rough: 0.45 });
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
    // a park bench: seat + back + legs, sitting ON the ground
    const bench = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(woodM, 2.2, 0.12, 0.6, 0, 0.5, 0, g);
      box(woodM, 2.2, 0.5, 0.1, 0, 0.85, -0.28, g);
      for (const px of [-0.9, 0.9]) box(woodDarkM, 0.12, 0.5, 0.55, px, 0.25, 0, g);
      return g;
    };
    // a Dayak longhouse (betang): a long wooden house on stilts with a
    // big gabled roof and a row of windows — a full 3D volume, never a plane
    const longhouse = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // stilts
      for (let i = 0; i < Math.floor(w / 2); i++) {
        for (const pz of [-d / 2 + 0.4, d / 2 - 0.4]) {
          const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 2.2, 7), ulinM);
          post.position.set(-w / 2 + 1 + i * 2, 1.1, pz); post.castShadow = true; g.add(post);
        }
      }
      const body = box(ulinLightM, w, h, d, 0, 2.2 + h / 2, 0, g);
      body.castShadow = true;
      // windows with warm light
      for (let col = 0; col < Math.floor(w / 2); col++) {
        if (r() < 0.6) box(warmWinM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 3.2, d / 2 + 0.02, g);
        else box(paperM, 0.7, 0.9, 0.06, -w / 2 + 1 + col * 2, 3.2, d / 2 + 0.02, g);
      }
      // carved trim band under the roof
      box(redClothM, w, 0.25, d + 0.06, 0, 2.2 + h - 0.1, 0, g);
      roof(g, 0, 2.2 + h, 0, w + 0.4, 1.4, d + 0.4, thatchDarkM);
      roof(g, 0, 2.2 + h, 0, w + 0.9, 0.4, d + 0.9, thatchM);
      return g;
    };
    // THE SANDUNG: the bone house of the Tiwah — a carved wooden house on
    // TALL stilts (total ~9-10 high), a small door, red cloth trim, a
    // steep gabled roof. A full 3D volume, never a plane.
    const sandung = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      // four tall carved stilts
      for (const [px, pz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]] as const) {
        const post = new T.Mesh(new T.CylinderGeometry(0.22, 0.28, 4.6, 8), ulinM);
        post.position.set(px, 2.3, pz); post.castShadow = true; g.add(post);
        // carved ring near the top of each stilt
        const ring = new T.Mesh(new T.TorusGeometry(0.3, 0.09, 6, 12), goldM);
        ring.position.set(px, 4.2, pz); ring.rotation.x = Math.PI / 2; g.add(ring);
      }
      // the house body
      const body = box(ulinLightM, 4.2, 2.8, 3.4, 0, 6.0, 0, g);
      body.castShadow = true;
      // carved vertical panels on the front
      for (let i = -1; i <= 1; i++) box(ulinM, 0.18, 2.2, 0.08, i * 1.3, 6.0, 1.74, g);
      // small door + window
      box(darkM, 0.9, 1.6, 0.1, 0, 5.6, 1.76, g);
      box(warmWinM, 0.7, 0.7, 0.06, -1.5, 6.4, 1.76, g);
      box(warmWinM, 0.7, 0.7, 0.06, 1.5, 6.4, 1.76, g);
      // red cloth trim under the roof
      box(redClothM, 4.2, 0.3, 3.46, 0, 7.5, 0, g);
      // steep gabled roof with upturned eaves
      roof(g, 0, 7.65, 0, 5.2, 1.8, 4.4, thatchDarkM);
      roof(g, 0, 7.65, 0, 5.7, 0.5, 4.9, thatchM);
      // a small finial on the ridge
      const fin = new T.Mesh(new T.ConeGeometry(0.25, 0.9, 8), goldM);
      fin.position.set(0, 9.9, 0); g.add(fin);
      return g;
    };
    // a grave mound: a low earth dome, a wooden marker post, shovels
    // stuck in the ground, a red cloth bundle waiting beside it
    const graveMound = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const mound = new T.Mesh(new T.SphereGeometry(2.2, 16, 10), earthM);
      mound.scale.set(1.6, 0.45, 1.0); mound.position.y = 0; mound.castShadow = true; mound.receiveShadow = true; g.add(mound);
      // fresh dug earth pile beside the open grave
      const pile = new T.Mesh(new T.SphereGeometry(1.1, 12, 8), earthM);
      pile.scale.set(1.2, 0.5, 1.0); pile.position.set(2.6, 0, 0.6); pile.castShadow = true; g.add(pile);
      // wooden marker post
      const marker = new T.Mesh(new T.BoxGeometry(0.3, 2.2, 0.12), ulinM);
      marker.position.set(-1.8, 1.1, -0.8); marker.castShadow = true; g.add(marker);
      box(redClothM, 0.5, 0.3, 0.06, -1.8, 1.9, -0.72, g);
      // two shovels stuck in the mound
      for (const [sx, sz, rz] of [[0.8, 0.4, 0.25], [-0.4, -0.5, -0.2]] as const) {
        const handle = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.6, 6), woodM);
        handle.position.set(sx, 0.9, sz); handle.rotation.z = rz; g.add(handle);
        const blade = new T.Mesh(new T.BoxGeometry(0.3, 0.45, 0.06), steelM);
        blade.position.set(sx - rz * 0.4, 0.25, sz); blade.rotation.z = rz; g.add(blade);
      }
      // the red cloth bundle waiting beside the grave
      const bundle = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.6), redClothM);
      bundle.position.set(3.4, 0.25, -0.6); bundle.castShadow = true; g.add(bundle);
      const tie = new T.Mesh(new T.BoxGeometry(0.94, 0.12, 0.64), goldClothM);
      tie.position.set(3.4, 0.3, -0.6); g.add(tie);
      return g;
    };
    // the bone cleaning: a woven mat, a basin of water, stylised white
    // bones (never graphic), and red cloth bundles — all sitting ON the mat
    const boneBasin = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // woven mat
      box(goldClothM, 3.4, 0.08, 2.2, 0, 0.04, 0, g);
      // basin with water
      const basin = new T.Mesh(new T.CylinderGeometry(0.7, 0.5, 0.4, 14), woodDarkM);
      basin.position.set(-0.8, 0.28, 0); basin.castShadow = true; g.add(basin);
      const water = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.04, 14), waterM);
      water.position.set(-0.8, 0.46, 0); g.add(water);
      // stylised white bones laid out on the mat — smooth, respectful
      for (let i = 0; i < 4; i++) {
        const bone = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.9, 8), boneM);
        bone.position.set(0.2 + i * 0.42, 0.17, (i % 2 ? 0.3 : -0.3));
        bone.rotation.z = Math.PI / 2; bone.rotation.y = (i - 1.5) * 0.4; bone.castShadow = true; g.add(bone);
        const knob = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), boneM);
        knob.position.set(0.2 + i * 0.42 + 0.45, 0.17, (i % 2 ? 0.3 : -0.3)); g.add(knob);
      }
      // red cloth bundles, wrapped and tied
      for (const [bx, bz] of [[1.6, -0.6], [2.2, 0.5]] as const) {
        const b = new T.Mesh(new T.BoxGeometry(0.8, 0.45, 0.55), redClothM);
        b.position.set(bx, 0.3, bz); b.castShadow = true; g.add(b);
        const t = new T.Mesh(new T.BoxGeometry(0.84, 0.1, 0.58), goldClothM);
        t.position.set(bx, 0.34, bz); g.add(t);
      }
      return g;
    };
    // a big gong on its frame + drums: the sound of the Tiwah
    const gongStand = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // A-frame posts
      for (const px of [-1.2, 1.2]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.1, 0.13, 3.0, 8), ulinM);
        post.position.set(px, 1.5, 0); post.rotation.z = px < 0 ? 0.12 : -0.12; post.castShadow = true; g.add(post);
      }
      const bar = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 2.6, 8), ulinM);
      bar.position.set(0, 2.9, 0); bar.rotation.z = Math.PI / 2; g.add(bar);
      // the big golden gong, hanging — BIG so it reads as a gong
      const gong = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.16, 20), gongM);
      gong.rotation.x = Math.PI / 2; gong.position.set(0, 1.9, 0); gong.castShadow = true; g.add(gong);
      const boss = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), goldM);
      boss.scale.set(1, 1, 0.5); boss.position.set(0, 1.9, 0.12); g.add(boss);
      // drums beside the gong
      for (const [dx, dz] of [[-2.2, 0.4], [2.2, 0.4]] as const) {
        const drum = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.9, 12), drumM);
        drum.position.set(dx, 0.45, dz); drum.castShadow = true; g.add(drum);
        const skin = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, 0.05, 12), drumSkinM);
        skin.position.set(dx, 0.92, dz); g.add(skin);
      }
      return g;
    };
    // a tall cloth banner (anjungan) on a pole — colourful festival flags
    const banner = (parent: THREE.Object3D, x: number, z: number, c1: THREE.Material, c2: THREE.Material) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 5.2, 8), ulinM);
      pole.position.y = 2.6; pole.castShadow = true; g.add(pole);
      const cloth = new T.Mesh(new T.BoxGeometry(1.1, 2.6, 0.06), c1);
      cloth.position.set(0.6, 3.6, 0); cloth.castShadow = true; g.add(cloth);
      const stripe = new T.Mesh(new T.BoxGeometry(1.1, 0.5, 0.07), c2);
      stripe.position.set(0.6, 4.4, 0); g.add(stripe);
      const tip = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), goldM);
      tip.position.set(0, 5.3, 0); g.add(tip);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // the SAPUNDU: a tall carved post with a human figure on top, where
    // the sacrificial buffalo is tied — a full 3D volume, never a plane
    const sapundu = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const post = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 5.2, 10), ulinM);
      post.position.y = 2.6; post.castShadow = true; g.add(post);
      // carved rings up the post
      for (const ry of [1.2, 2.4, 3.6]) {
        const ring = new T.Mesh(new T.TorusGeometry(0.36, 0.08, 6, 12), goldM);
        ring.position.set(0, ry, 0); ring.rotation.x = Math.PI / 2; g.add(ring);
      }
      // the carved human figure on top
      const fig = new T.Mesh(new T.BoxGeometry(0.7, 1.1, 0.4), ulinLightM);
      fig.position.set(0, 5.7, 0); fig.castShadow = true; g.add(fig);
      const head = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), boneM);
      head.position.set(0, 6.5, 0); g.add(head);
      const arms = new T.Mesh(new T.BoxGeometry(1.1, 0.18, 0.18), ulinLightM);
      arms.position.set(0, 6.0, 0); g.add(arms);
      return g;
    };
    // a water buffalo: dark body, head with curved horns, legs, tail —
    // stylised but unmistakably a buffalo, standing ON the ground
    const buffalo = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(1.1, 16, 10), buffaloM);
      body.scale.set(1.7, 0.95, 0.9); body.position.set(0, 1.35, 0); body.castShadow = true; g.add(body);
      const head = new T.Mesh(new T.BoxGeometry(1.0, 0.9, 0.85), buffaloM);
      head.position.set(1.95, 1.55, 0); head.castShadow = true; g.add(head);
      const muzzle = new T.Mesh(new T.BoxGeometry(0.55, 0.5, 0.6), muzzleM);
      muzzle.position.set(2.5, 1.35, 0); g.add(muzzle);
      // eyes on the camera-facing (+Z) side of the head — the buffalo
      // must READ as an animal, not a dark mound
      for (const ex of [1.7, 2.2]) {
        const eye = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), boneM);
        eye.position.set(ex, 1.75, 0.44); g.add(eye);
        const pupil = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), darkM);
        pupil.position.set(ex, 1.75, 0.52); g.add(pupil);
      }
      // curved horns — torus arcs sweeping back, BIGGER so they read
      for (const hz of [0.4, -0.4]) {
        const horn = new T.Mesh(new T.TorusGeometry(0.72, 0.12, 6, 12, Math.PI * 0.9), hornM);
        horn.position.set(1.9, 2.05, hz); horn.rotation.set(0, hz > 0 ? 0.4 : -0.4, 1.2); g.add(horn);
      }
      // ears
      for (const ez of [0.45, -0.45]) {
        const ear = new T.Mesh(new T.BoxGeometry(0.3, 0.12, 0.25), buffaloM);
        ear.position.set(1.7, 1.85, ez); g.add(ear);
      }
      // legs
      for (const [lx, lz] of [[-1.2, -0.4], [-1.2, 0.4], [1.2, -0.4], [1.2, 0.4]] as const) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 1.0, 8), buffaloM);
        leg.position.set(lx, 0.5, lz); leg.castShadow = true; g.add(leg);
      }
      // tail with a tuft
      const tail = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.1, 6), buffaloM);
      tail.position.set(-1.9, 1.0, 0); tail.rotation.z = 0.3; g.add(tail);
      const tuft = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), darkM);
      tuft.position.set(-2.05, 0.5, 0); g.add(tuft);
      return g;
    };

    // the hero's held bundle: a small red cloth bundle riding the hero's
    // raised hand in shot 7, hidden in other shots
    this.bundleProp = new T.Group();
    const bbundle = new T.Mesh(new T.BoxGeometry(0.5, 0.32, 0.36), redClothM);
    bbundle.position.y = 0.16; bbundle.castShadow = true; this.bundleProp.add(bbundle);
    const btie = new T.Mesh(new T.BoxGeometry(0.54, 0.08, 0.4), goldClothM);
    btie.position.y = 0.2; this.bundleProp.add(btie);
    this.bundleProp.visible = false;
    this.group.add(this.bundleProp);

    // the golden soul light: a tall glowing beam above the closing
    // sandung in shot 7 only — the soul rising to Lewu Tatau
    this.soulLight = new T.Group();
    this.soulMat = new T.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0.45, depthWrite: false, fog: false });
    const beam = new T.Mesh(new T.CylinderGeometry(0.5, 0.9, 14, 12, 1, true), this.soulMat);
    beam.position.y = 7; this.soulLight.add(beam);
    const glow = new T.Mesh(new T.SphereGeometry(1.1, 12, 8), new T.MeshBasicMaterial({ color: "#ffeec0", transparent: true, opacity: 0.7, depthWrite: false, fog: false }));
    glow.position.y = 14; this.soulLight.add(glow);
    this.soulLight.position.set(154, 0, -28);
    this.soulLight.visible = false;
    this.group.add(this.soulLight);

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
      // leafy trees OUTSIDE the camera corridor
      leafTree(g, -13.5, -24, 1.1);
      leafTree(g, 13.5, -26, 1.15);
      streetLamp(g, -7.5, -13, 1);
      streetLamp(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE SANDUNG HOOK: the GIANT bone
        // house on its tall stilts, red bundles
        // + a gong at the sides, longhouses
        // behind — never in the trio corridor
        sandung(g, 0.3, -13, 1.3);
        gongStand(g, -5.5, -9.5);
        const b1 = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.6), redClothM);
        b1.position.set(5.5, 0.25, -9.5); b1.castShadow = true; g.add(b1);
        longhouse(g, -9, -22, 8, 3, 6);
        longhouse(g, 9, -22, 8, 3, 6);
        leafTree(g, -13, -30, 1.0);
        leafTree(g, 13, -30, 1.05);
        streetLamp(g, -6.5, -19.5, 1.1);
        streetLamp(g, 6.5, -19.5, 1.1);
      }
      if (si === 1) {
        // B — THE GRAVE DIGGING: the grave mound
        // with its marker and shovels, the red
        // bundle waiting, a longhouse behind
        graveMound(g, 0, -10);
        longhouse(g, -9, -22, 8, 3, 6);
        longhouse(g, 9, -22, 8, 3, 6);
        leafTree(g, -12, -24, 1.0);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 2) {
        // C — THE BONE CLEANING: the mat with
        // the basin, the stylised bones and the
        // red bundles, a wooden floor under the
        // whole set, a longhouse behind.
        // The basin sits LEFT of the trio (it was
        // dead-centre behind the hero in the
        // first draft, who would occlude it).
        const floor = new T.Mesh(new T.PlaneGeometry(16, 26), woodFloorM);
        floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -12);
        floor.receiveShadow = true; g.add(floor);
        boneBasin(g, -3.2, -11);
        longhouse(g, 0, -30, 8, 3, 6);
        leafTree(g, -12, -22, 1.0);
        leafTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE SANDUNG CLOSE-UP: the bone
        // house up close with its carved stilts,
        // a gong and banners flanking it, the
        // trio looking up
        sandung(g, 1, -14, 1.0);
        gongStand(g, -5.0, -10);
        banner(g, 5.5, -11, redClothM, goldClothM);
        banner(g, -6.5, -12, goldClothM, redClothM);
        leafTree(g, -12, -20, 1.0);
        leafTree(g, 12, -24, 1.1);
      }
      if (si === 4) {
        // E — THE FESTIVAL: the big gong and
        // drums at centre, banners waving, the
        // dance circle, a longhouse behind
        gongStand(g, -1.6, -10.5);
        banner(g, 3.4, -9.5, redClothM, goldClothM);
        banner(g, -5.5, -9.5, goldClothM, redClothM);
        banner(g, 5.5, -11.5, redClothM, goldClothM);
        longhouse(g, 0, -30, 8, 3, 6);
        leafTree(g, -11, -20, 1.0);
        leafTree(g, 11, -20, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE SAPUNDU (golden evening): the
        // carved sapundu post, the buffalo tied
        // beside it, gongs behind, a longhouse
        // pushed OUT so its dark side leaves
        // the frame
        const floor = new T.Mesh(new T.PlaneGeometry(16, 26), woodFloorM);
        floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.02, -12);
        floor.receiveShadow = true; g.add(floor);
        sapundu(g, -2.6, -11);
        buffalo(g, 0.2, -9.0);
        gongStand(g, 4.6, -12.5);
        banner(g, -5.5, -11, redClothM, goldClothM);
        longhouse(g, -15, -30, 7, 3, 6);
        longhouse(g, 15, -30, 8, 3, 6);
        streetLamp(g, -2.5, -11, 1);
        streetLamp(g, 4.0, -13.5, 1);
      }
      if (si === 6) {
        // G — SUNSET CLOSING: the sandung on its
        // hill, a shelter pavilion, benches, the
        // family waving as the soul light rises
        hill(g, 4, -30, 6, 8, hillM2);
        sandung(g, 4, -28, 0.9);
        const pav = new T.Group(); pav.position.set(-6, 0, -14); g.add(pav);
        box(stoneM, 5, 0.4, 4, 0, 0.2, 0, pav);
        for (const [px, pz] of [[-2.2, -1.7], [2.2, -1.7], [-2.2, 1.7], [2.2, 1.7]] as const) {
          const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 2.6, 8), woodDarkM);
          post.position.set(px, 1.7, pz); post.castShadow = true; pav.add(post);
        }
        roof(pav, 0, 3.0, 0, 6.2, 1.6, 5.2, thatchM);
        roof(pav, 0, 3.0, 0, 6.6, 0.4, 5.6, thatchDarkM);
        bench(pav, 0, 0.5);
        bench(g, -2.8, -7.5);
        bench(g, 2.8, -7.5);
        longhouse(g, -11, -22, 7, 3, 6);
        longhouse(g, 12, -24, 8, 3, 6);
        leafTree(g, -12, -22, 1.15);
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
    // red and gold festival petals drifting across the world (the
    // "petals" of this Dayak story)
    const petT = puffTex();
    for (let i = 0; i < 22; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#c0353a" : "#e8c33a", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
      s.scale.set(sz, sz, 1);
      s.position.set(rr2(-140, 160), rr2(0, 9), rr2(-30, 4));
      this.group.add(s);
      this.leaves.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), size: sz });
    }
    // incense smoke: puffs above the sandung in set A and the sapundu
    // in set F (the F smoke follows the sapundu at (117.4, 5, -11))
    for (const [bx, by, bz] of [[0.3, 9.5, -13], [117.4, 5.5, -11]] as const) {
      for (let i = 0; i < 3; i++) {
        const sm = new T.SpriteMaterial({ map: petT, color: "#e8e8e8", transparent: true, depthWrite: false, opacity: 0.5 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.9, 1.4);
        s.scale.set(sz, sz * 0.7, 1);
        const px = bx + (r() - 0.5) * 0.5, py = by + i * 0.5, pz = bz + (r() - 0.5) * 0.5;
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
    // festival petals drift and fall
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
    // incense smoke rises and drifts — SHORT drift so puffs stay above the
    // sandung/sapundu instead of wandering onto the wall behind
    for (const sm of this.smokes) {
      const cyc = (tt * sm.speed * 0.1 + sm.ph * 0.13) % 1;
      sm.s.position.set(
        sm.bx + cyc * 2.5,
        sm.by + cyc * 2,
        sm.bz,
      );
      (sm.s.material as T.SpriteMaterial).opacity = 0.8 * (1 - cyc * 0.6);
      const sc3 = sm.size * (1 + cyc * 0.8);
      sm.s.scale.set(sc3, sc3 * 0.5, 1);
    }
    // trees sway (banners sway with them — they share the sways list)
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
    // the hero's held bundle rides his raised hand in shot 7 only,
    // hidden elsewhere. Lowered to the hand (1.55) and scaled up
    // 1.3x so it reads as held, not hovering (the kopi-telur fix).
    if (id === 7) {
      this.bundleProp.visible = true;
      this.bundleProp.scale.setScalar(1.3);
      this.bundleProp.position.set(cx + 0.30, 1.55 + Math.sin(tt * 1.4) * 0.03, -7.05);
      this.bundleProp.rotation.set(-0.15, 0.2, 0.08);
    } else {
      this.bundleProp.visible = false;
    }
    // the soul light rises above the closing sandung in shot 7 only
    if (id === 7) {
      this.soulLight.visible = true;
      this.soulMat.opacity = 0.35 + 0.15 * Math.sin(tt * 1.2);
    } else {
      this.soulLight.visible = false;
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
