// Centralia, as one three.js scene
// for the CENTRALIA short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and a GIANT
// cracked street with smoke pouring out and
// orange-glowing cracks — the anomaly itself
// filling the frame.
// Seven sets along X over Centralia: A the
// cracked smoking street with the glowing
// crack (0), B the 1962 landfill fire (-30),
// C the fire spreading — glowing cracks +
// smoke vents (+30), D the abandoned street
// with empty boarded houses (+60), E the 1981
// sinkhole (+90), F the golden-evening
// evacuation — moving truck + demolished
// house + ROUTE 61 sign (+120), G the wide
// sunset closing over the empty town grid
// (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered trees, street lamps, green
// hills behind. NO square plane ever reads as
// a floating rectangle: the sign, the truck,
// the houses and the sinkhole fence are full
// 3D volumes — never a bare vertical plane.
// Tone is bright and warm — blue sky, orange
// fire glow under it.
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
// cracked asphalt: dark grey speckle + black crack lines
const asphaltTex = () => ctex("asphaltHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a4a50"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${50 + r() * 40 | 0},${50 + r() * 40 | 0},${55 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${110 + r() * 30 | 0},${110 + r() * 30 | 0},${115 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // jagged black cracks across the asphalt
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = `rgba(15,15,18,${0.5 + r() * 0.4})`;
    g.lineWidth = 2 + r() * 3;
    g.beginPath();
    let x = r() * 512, y = r() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); }
    g.stroke();
  }
  // soft darker patches: heat-scorched asphalt
  for (let i = 0; i < 18; i++) {
    g.fillStyle = `rgba(20,16,12,${0.06 + r() * 0.1})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 20 + r() * 50, 0, Math.PI * 2); g.fill();
  }
});
// dry lawn: yellow-green speckle (a town gone dry)
const grassTex = () => ctex("grassHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a9a4a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = `rgba(${120 + r() * 60 | 0},${130 + r() * 50 | 0},${50 + r() * 40 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// THE ROUTE 61 SIGN: a green highway sign with
// "ROUTE 61" — Latin text only (headless Chrome
// has no CJK font, so no non-Latin glyphs in
// canvas textures: they render as tofu boxes)
const route61Tex = () => ctex("route61Sign", 512, 384, (g) => {
  g.fillStyle = "#1a5a2c"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#f7f5ef"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 364);
  g.fillStyle = "#f7f5ef";
  g.font = "bold 88px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("ROUTE 61", 256, 140);
  g.strokeStyle = "#f7f5ef"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(90, 210); g.lineTo(422, 210); g.stroke();
  g.font = "bold 80px sans-serif";
  g.fillText("CENTRALIA", 256, 290);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Smoke = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Flame = { m: T.Mesh; base: number; ph: number };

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
  private drivers: Driver[] = [];
  private smokes: Smoke[] = [];
  private flames: Flame[] = [];
  private glowMats: { mat: T.MeshBasicMaterial; base: T.Color; ph: number }[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const asphaltM = lam2(rep(asphaltTex(), 6, 6), "#4a4a50", { rough: 1 });
    const asphaltLightM = lam2(rep(asphaltTex(), 4, 4), "#5c5c62", { rough: 1 });
    const asphaltDarkM = lam2(rep(asphaltTex(), 3, 3), "#333338", { rough: 1 });
    const woodFloorM = lam2(null, "#a87948", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 2, 2), "#8a9a4a", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const trunkM = lam2(null, "#5a3a22", { rough: 1 });
    const leafM = lam2(null, "#3a7a3a", { rough: 1 });
    const leafM2 = lam2(null, "#2c6a32", { rough: 1 });
    const hillM = lam2(null, "#3a7a3a", { rough: 1 });
    const hillM2 = lam2(null, "#2c6a32", { rough: 1 });
    const mudM = lam2(null, "#6a4a2a", { rough: 1 });
    const mudDarkM = lam2(null, "#2a1c10", { rough: 1 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const woodLightM = lam2(null, "#c8a878", { rough: 1 });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const ropeM = lam2(null, "#c8b088", { rough: 1 });
    // Centralia palette: cracked asphalt grey,
    // dry grass yellow-green, fire orange, smoke
    // grey, boarded-house faded blue + peeling
    // white, moving-truck red, Route 61 green
    const glowM = new T.MeshBasicMaterial({ color: new T.Color(2.2, 0.7, 0.15) });
    const glowDeepM = new T.MeshBasicMaterial({ color: new T.Color(2.6, 0.35, 0.08) });
    const flameM = new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.1, 0.25) });
    const flameCoreM = new T.MeshBasicMaterial({ color: new T.Color(3.0, 2.2, 0.6) });
    const smokeM = new T.MeshLambertMaterial({ color: "#9a9aa2", transparent: true, opacity: 0.5 });
    const houseBlueM = lam2(null, "#5a7a9a", { rough: 0.9 });
    const houseWhiteM = lam2(null, "#e8e2d2", { rough: 0.9 });
    const houseRedM = lam2(null, "#9a4a3a", { rough: 0.9 });
    const boardM = lam2(null, "#8a6a3c", { rough: 1 });
    const roofDarkM = lam2(null, "#3a3a42", { rough: 0.9 });
    const truckRedM = lam2(null, "#a83232", { rough: 0.6 });
    const truckWhiteM = lam2(null, "#e8e8e2", { rough: 0.6 });
    const tireM = lam2(null, "#1a1a1e", { rough: 1 });
    const boxM = lam2(null, "#b89a5a", { rough: 1 });
    const trashM = lam2(null, "#4a4038", { rough: 1 });
    const signGreenM = lam2(null, "#1a5a2c", { rough: 0.9 });
    const warmWinM = new T.MeshBasicMaterial({ color: "#ffd98a" });
    const glassM = new T.MeshLambertMaterial({ color: "#b8d8e8", transparent: true, opacity: 0.25, side: T.DoubleSide });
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
    // a DEAD tree: bare trunk + thin leafless
    // branches — the Centralia street tree
    const deadTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.13 * s, 0.22 * s, 4.2 * s, 7), trunkM);
      trunk.position.y = 2.1 * s; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        const br = new T.Mesh(new T.CylinderGeometry(0.05 * s, 0.09 * s, 2.2 * s, 6), trunkM);
        br.position.set(Math.cos(a) * 0.8 * s, 4.6 * s, Math.sin(a) * 0.8 * s);
        br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7);
        br.castShadow = true; g.add(br);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.006 });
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
    // A GLOWING CRACK: a jagged orange-glowing
    // fissure in the asphalt — the fire showing
    // through the street. Thin glowing boxes
    // laid ON the ground, pulsing in update().
    const glowCrack = (parent: THREE.Object3D, x: number, z: number, len: number, rot = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
      const segs = 5;
      for (let i = 0; i < segs; i++) {
        const segLen = len / segs * (0.8 + r() * 0.4);
        const mat = (i % 2 ? glowM : glowDeepM).clone();
        const seg = new T.Mesh(new T.BoxGeometry(segLen, 0.06, 0.22 + r() * 0.18), mat);
        seg.position.set(-len / 2 + (i + 0.5) * (len / segs) + (r() - 0.5) * 0.5, 0.05, (r() - 0.5) * 0.9);
        seg.rotation.y = (r() - 0.5) * 0.5;
        g.add(seg);
        this.glowMats.push({ mat, base: mat.color.clone(), ph: r() * 6.28 });
      }
      // scorched dark rim around the crack
      const scorch = new T.Mesh(new T.PlaneGeometry(len * 1.1, 1.4), mudDarkM);
      scorch.rotation.x = -Math.PI / 2; scorch.position.y = 0.03; g.add(scorch);
      return g;
    };
    // A SMOKE VENT: a column of grey smoke
    // rising from a crack — sprites that rise
    // and fade in update()
    const smokeVent = (parent: THREE.Object3D, x: number, z: number, n = 3) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const puffT = puffTex();
      for (let i = 0; i < n; i++) {
        const sm = new T.SpriteMaterial({ map: puffT, color: "#b8b8c0", transparent: true, depthWrite: false, opacity: 0.5 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.9, 1.6);
        s.scale.set(sz, sz, 1);
        s.position.set((r() - 0.5) * 0.8, 0.5 + i * 0.4, (r() - 0.5) * 0.8);
        g.add(s);
        this.smokes.push({ s, bx: s.position.x + x, by: 0.5, bz: s.position.z + z, ph: r() * 6.28, speed: rr2(0.12, 0.25), size: sz });
      }
      return g;
    };
    // THE LANDFILL FIRE: a burning trash pit —
    // dark pit, trash mound, orange flame cones
    // that flicker in update(), smoke above
    const landfillFire = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pit = new T.Mesh(new T.CircleGeometry(2.2, 20), mudDarkM);
      pit.rotation.x = -Math.PI / 2; pit.position.y = 0.03; g.add(pit);
      const rim = new T.Mesh(new T.TorusGeometry(2.2, 0.22, 8, 20), rockM);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.1; g.add(rim);
      // trash mound: lumpy dark dome
      const mound = new T.Mesh(new T.SphereGeometry(1.6, 12, 8), trashM);
      mound.scale.set(1.2, 0.55, 1.0); mound.position.set(0.3, 0.2, -0.2); mound.castShadow = true; g.add(mound);
      for (let i = 0; i < 4; i++) {
        const junk = new T.Mesh(new T.BoxGeometry(0.5 + r() * 0.4, 0.3, 0.4), i % 2 ? woodDarkM : steelM);
        junk.position.set(-1.2 + r() * 2.4, 0.35, -0.8 + r() * 1.6);
        junk.rotation.y = r() * 3; junk.castShadow = true; g.add(junk);
      }
      // flame cones
      for (let i = 0; i < 5; i++) {
        const fl = new T.Mesh(new T.ConeGeometry(0.5 + r() * 0.3, 1.6 + r() * 0.9, 7), i % 2 ? flameM : flameCoreM);
        fl.position.set(-1.2 + i * 0.6, 1.0, (r() - 0.5) * 0.8);
        g.add(fl);
        this.flames.push({ m: fl, base: fl.scale.y, ph: r() * 6.28 });
      }
      smokeVent(g, 0, 0, 4);
      return g;
    };
    // AN ABANDONED HOUSE: faded walls, boarded
    // windows, sagging dark roof — a full 3D
    // volume, never a bare plane
    const abandonedHouse = (parent: THREE.Object3D, x: number, z: number, w: number, wallM: THREE.Material) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = box(wallM, w, 3.2, 4.5, 0, 1.6, 0, g);
      body.castShadow = true;
      roof(g, 0, 3.2, 0, w + 0.8, 1.2, 5.2, roofDarkM);
      // boarded windows: crossed planks over dark glass
      for (const px of [-w / 4, w / 4]) {
        box(darkM, 1.3, 1.5, 0.08, px, 1.7, 2.28, g);
        const b1 = box(boardM, 1.6, 0.18, 0.06, px, 1.7, 2.34, g);
        b1.rotation.z = 0.5;
        const b2 = box(boardM, 1.6, 0.18, 0.06, px, 1.7, 2.34, g);
        b2.rotation.z = -0.5;
      }
      box(darkM, 1.1, 2.0, 0.08, 0, 1.0, 2.28, g);
      // peeling paint: pale patches on the wall
      for (let i = 0; i < 3; i++) {
        const patch = new T.Mesh(new T.PlaneGeometry(0.8, 0.6), houseWhiteM);
        patch.position.set(-w / 2 + 1 + i * 1.6, 2.6, 2.27);
        g.add(patch);
      }
      return g;
    };
    // THE SINKHOLE: a dark hole with broken
    // asphalt chunks tilted around it and a
    // tilted wooden fence
    const sinkhole = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const hole = new T.Mesh(new T.CircleGeometry(1.9, 20), mudDarkM);
      hole.rotation.x = -Math.PI / 2; hole.position.y = 0.03; g.add(hole);
      const rim = new T.Mesh(new T.TorusGeometry(1.9, 0.2, 8, 20), rockM);
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.1; g.add(rim);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const chunk = new T.Mesh(new T.BoxGeometry(0.9, 0.25, 0.7), asphaltDarkM);
        chunk.position.set(Math.cos(a) * 2.3, 0.15, Math.sin(a) * 2.3);
        chunk.rotation.set((r() - 0.5) * 0.6, r() * 3, (r() - 0.5) * 0.6);
        chunk.castShadow = true; g.add(chunk);
      }
      // tilted fence around the hole
      for (let i = 0; i < 5; i++) {
        const a = -0.6 + i * 0.3;
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 1.6, 6), woodDarkM);
        post.position.set(-2.8 + i * 1.4, 0.7, 2.6);
        post.rotation.z = a * 0.4; post.castShadow = true; g.add(post);
      }
      const rail = box(woodM, 6.0, 0.12, 0.1, 0, 1.3, 2.6, g);
      rail.rotation.z = 0.08;
      return g;
    };
    // THE MOVING TRUCK: cab + cargo box + wheels
    // + cardboard boxes — a full 3D volume
    const movingTruck = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cargo = box(truckWhiteM, 4.6, 2.6, 2.2, -0.6, 1.7, 0, g);
      cargo.castShadow = true;
      const cab = box(truckRedM, 1.6, 1.8, 2.2, 2.6, 1.3, 0, g);
      cab.castShadow = true;
      box(glassM, 0.1, 0.9, 1.8, 3.42, 1.6, 0, g);
      box(truckRedM, 1.0, 0.7, 2.2, 2.6, 0.35, 0, g);
      for (const wx of [-2.4, -0.6, 2.4]) for (const wz of [-1.15, 1.15]) {
        const wheel = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.3, 12), tireM);
        wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.45, wz); g.add(wheel);
      }
      // cardboard boxes stacked at the open back
      for (let i = 0; i < 4; i++) {
        const bx2 = box(boxM, 0.7, 0.6, 0.6, -3.1 - (i % 2) * 0.2, 0.4 + Math.floor(i / 2) * 0.65, -0.5 + (i % 2) * 0.9, g);
        bx2.rotation.y = (r() - 0.5) * 0.4;
      }
      return g;
    };
    // THE DEMOLISHED HOUSE: half-height walls +
    // a rubble pile — the town being taken down
    const demoHouse = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(houseWhiteM, 5.0, 1.4, 4.0, 0, 0.7, 0, g);
      box(houseBlueM, 2.0, 1.0, 3.6, -1.6, 0.5, 0, g);
      const rubble = new T.Mesh(new T.SphereGeometry(1.4, 10, 8), rockM);
      rubble.scale.set(1.3, 0.5, 1.0); rubble.position.set(2.8, 0.2, 1.0); g.add(rubble);
      for (let i = 0; i < 4; i++) {
        const plank = new T.Mesh(new T.BoxGeometry(1.2, 0.12, 0.3), woodM);
        plank.position.set(2.0 + r() * 1.6, 0.3, 0.4 + r() * 1.2);
        plank.rotation.y = r() * 3; g.add(plank);
      }
      return g;
    };
    // THE ROUTE 61 SIGN: a green highway sign on
    // two posts — "ROUTE 61" over "CENTRALIA",
    // a full 3D volume, never a bare plane
    const route61Sign = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-2.4, 2.4]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 4.4, 8), steelM);
        post.position.set(px, 2.2, 0); post.castShadow = true; g.add(post);
      }
      const back = box(signGreenM, 6.4, 4.4, 0.18, 0, 3.4, 0, g);
      back.castShadow = true;
      const face = new T.Mesh(new T.PlaneGeometry(6.0, 4.0), lam2(route61Tex(), "#1a5a2c", { rough: 0.9 }));
      face.position.set(0, 3.4, 0.11); g.add(face);
      return g;
    };

    // sets
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // cracked asphalt street under every set
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), asphaltM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // dry grass verges at the far edges
      const vergeL = new T.Mesh(new T.PlaneGeometry(6, 50), grassM);
      vergeL.rotation.x = -Math.PI / 2; vergeL.position.set(-13.5, 0.01, -16); g.add(vergeL);
      const vergeR = new T.Mesh(new T.PlaneGeometry(6, 50), grassM);
      vergeR.rotation.x = -Math.PI / 2; vergeR.position.set(13.5, 0.01, -16); g.add(vergeR);
      // sidewalk strips along the road
      box(asphaltLightM, 1.2, 0.08, 46, -6.2, 0.04, -16, g);
      box(asphaltLightM, 1.2, 0.08, 46, 6.2, 0.04, -16, g);
      // distant green hills behind every set
      hill(g, -16, -55, 8, 13, hillM);
      hill(g, 14, -60, 10, 15, hillM2);
      hill(g, 2, -70, 12, 18, hillM);
      // dead trees + a few living ones OUTSIDE the camera corridor
      deadTree(g, -13.5, -24, 1.1);
      deadTree(g, 13.5, -26, 1.15);
      leafTree(g, -12, -32, 1.0);
      streetLamp(g, -7.5, -13, 1);
      streetLamp(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE CRACKED SMOKING STREET HOOK:
        // the HUGE glowing crack across the road
        // with smoke pouring out, dead trees +
        // houses behind — never in the trio
        // corridor
        glowCrack(g, 0, -10.5, 8, 0.25);
        glowCrack(g, -3.5, -13.5, 4, -0.4);
        smokeVent(g, 0, -10.5, 4);
        smokeVent(g, 3.5, -12.5, 3);
        abandonedHouse(g, -8, -26, 9, houseBlueM);
        abandonedHouse(g, 9, -28, 8, houseWhiteM);
        deadTree(g, -12, -22, 1.0);
        deadTree(g, 12, -24, 1.05);
        bench(g, -4.5, -7.5);
        bench(g, 4.5, -7.5);
      }
      if (si === 1) {
        // B — THE 1962 LANDFILL FIRE: the
        // burning trash pit, flames + smoke,
        // a wooden fence around the old dump
        landfillFire(g, 0, -11.0);
        glowCrack(g, 2.5, -13.5, 3, 0.6);
        smokeVent(g, -3.5, -12.5, 3);
        abandonedHouse(g, 0, -28, 9, houseRedM);
        deadTree(g, -12, -22, 1.0);
        deadTree(g, 12, -24, 1.05);
        bench(g, 4.5, -7.5);
      }
      if (si === 2) {
        // C — THE FIRE SPREADS: glowing cracks
        // and smoke vents all across the ground
        glowCrack(g, -2.5, -9.0, 6, 0.15);
        glowCrack(g, 2.0, -12.0, 5, -0.5);
        glowCrack(g, 0.5, -14.5, 3, 0.9);
        smokeVent(g, -2.5, -9.0, 3);
        smokeVent(g, 2.0, -12.0, 3);
        smokeVent(g, -4.5, -13.0, 2);
        abandonedHouse(g, 0, -28, 9, houseWhiteM);
        deadTree(g, -12, -22, 1.0);
        deadTree(g, 12, -24, 1.05);
        bench(g, 4.5, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — THE ABANDONED STREET: boarded-up
        // empty houses along the cracked road,
        // smoke seeping from the ground
        abandonedHouse(g, -5.5, -12.5, 8, houseBlueM);
        abandonedHouse(g, 5.5, -13.5, 8, houseWhiteM);
        abandonedHouse(g, 0, -28, 10, houseRedM);
        glowCrack(g, 0, -10.0, 5, 0.3);
        smokeVent(g, -3.0, -11.5, 3);
        smokeVent(g, 3.5, -12.5, 2);
        deadTree(g, -12, -22, 1.0);
        deadTree(g, 12, -24, 1.05);
        bench(g, -4.5, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 4) {
        // E — THE 1981 SINKHOLE: the dark hole
        // with broken asphalt around it, the
        // tilted fence, a glowing crack nearby
        sinkhole(g, 0, -11.0);
        glowCrack(g, 3.5, -13.0, 3, -0.6);
        smokeVent(g, 3.5, -13.0, 2);
        abandonedHouse(g, 0, -28, 9, houseBlueM);
        deadTree(g, -12, -22, 1.0);
        deadTree(g, 12, -24, 1.05);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE EVACUATION (golden evening):
        // the moving truck loaded with boxes,
        // the demolished house, the ROUTE 61
        // sign, a bench for the elder
        movingTruck(g, -2.5, -9.0);
        demoHouse(g, 4.5, -12.5);
        route61Sign(g, 0, -14.5);
        abandonedHouse(g, -8, -27, 8, houseWhiteM);
        deadTree(g, -12, -22, 1.0);
        deadTree(g, 12, -24, 1.05);
        bench(g, 3.8, -7.5);
        streetLamp(g, -5.5, -12, 1);
        streetLamp(g, 5.5, -12, 1);
      }
      if (si === 6) {
        // G — SUNSET CLOSING: the empty town
        // grid at sunset, smoke columns rising,
        // houses far away, palms + benches for
        // the waving crowd
        glowCrack(g, 0, -12.0, 4, 0.2);
        smokeVent(g, -4.0, -12.0, 3);
        smokeVent(g, 4.0, -13.0, 3);
        smokeVent(g, 0, -16.0, 2);
        hill(g, -18, -48, 9, 14, hillM2);
        hill(g, 16, -52, 11, 16, hillM);
        abandonedHouse(g, -9, -28, 9, houseBlueM);
        abandonedHouse(g, 9, -30, 8, houseWhiteM);
        deadTree(g, -12, -22, 1.15);
        deadTree(g, 13, -24, 1.1);
        bench(g, -2.8, -7.5);
        bench(g, 2.8, -7.5);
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
    // drifting embers over the fire sets
    // (the "glints" of this Centralia story)
    const petT = puffTex();
    for (let i = 0; i < 12; i++) {
      const sm = new T.SpriteMaterial({ map: petT, color: i % 3 ? "#ffb347" : "#ff8a3c", transparent: true, depthWrite: false, opacity: 0.6 });
      const s = new T.Sprite(sm);
      const sz = rr2(0.25, 0.55);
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
    // embers drift and glint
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
    // smoke columns rise and fade
    for (const sm of this.smokes) {
      const cyc = (tt * sm.speed + sm.ph * 0.13) % 1;
      sm.s.position.set(
        sm.bx + Math.sin(tt * 0.3 + sm.ph) * 0.5 + cyc * 1.5,
        sm.by + cyc * 7,
        sm.bz + Math.cos(tt * 0.25 + sm.ph) * 0.4,
      );
      (sm.s.material as T.SpriteMaterial).opacity = 0.55 * Math.sin(Math.PI * Math.min(1, cyc * 1.05 + 0.05));
      const sc2 = sm.size * (1 + cyc * 1.6);
      sm.s.scale.set(sc2, sc2, 1);
    }
    // glowing cracks pulse with the fire below
    for (const gm of this.glowMats) {
      gm.mat.color.copy(gm.base).multiplyScalar(1 + 0.14 * Math.sin(tt * 3 + gm.ph));
    }
    // landfill flames flicker
    for (const fl of this.flames) {
      fl.m.scale.y = fl.base * (1 + 0.28 * Math.sin(tt * 7 + fl.ph) + 0.12 * Math.sin(tt * 13 + fl.ph * 2));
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
