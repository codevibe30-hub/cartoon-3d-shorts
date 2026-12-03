// Raja Ampat, as one three.js scene
// for the RAJA AMPAT short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT tropical day, and a
// GIANT coral head rising from the turquoise
// shallows — the anomaly itself filling the
// frame.
// Seven sets along X over Raja Ampat: A the
// giant coral head in the turquoise shallows
// (0), B the Four Kings karst islands (-30),
// C the coral garden (+30), D Cape Kri — the
// record dive (+60), E the grounded cruise
// ship (+90), F the golden-evening meeting
// currents — manta in the shallows (+120), G
// the wide sunset closing over the
// archipelago (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The set is BRIGHT: a warm FRONT sun (day
// preset az 150 / el 34 — the Tarsius cure),
// a blue graded sky with BIG LOW drifting
// clouds, layered palms, turquoise sea with
// white foam, green karst hills behind. NO
// square plane ever reads as a floating
// rectangle: the sign, the boat and the ship
// are full 3D volumes — never a bare vertical
// plane.
// Tone is bright and warm — blue sky, turquoise
// sea, coral in every colour under it.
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
// white sand: warm pale speckle
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${180 + r() * 40 | 0},${140 + r() * 40 | 0},${0.12 + r() * 0.25})` : `rgba(${255 + r() * 0 | 0},${250 + r() * 0 | 0},${230 + r() * 0 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // soft shell / pebble dots
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${180 + r() * 60 | 0},${160 + r() * 50 | 0},${130 + r() * 40 | 0},${0.25 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 4, 0, Math.PI * 2); g.fill();
  }
});
// coral speckle: pink-orange dots on a warm base
const coralTex = () => ctex("coralHD", 256, 256, (g, r) => {
  g.fillStyle = "#ff8a6a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const pick = r();
    g.fillStyle = pick < 0.33 ? `rgba(255,${120 + r() * 60 | 0},${140 + r() * 40 | 0},${0.2 + r() * 0.3})` : pick < 0.66 ? `rgba(255,${170 + r() * 50 | 0},${90 + r() * 40 | 0},${0.2 + r() * 0.3})` : `rgba(255,${210 + r() * 40 | 0},${160 + r() * 40 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 3);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// THE RAJA AMPAT SIGN: a wooden beach sign with
// "RAJA AMPAT" — Latin text only (headless Chrome
// has no CJK font, so no non-Latin glyphs in
// canvas textures: they render as tofu boxes)
const rajaAmpatTex = () => ctex("rajaAmpatSign", 512, 384, (g) => {
  g.fillStyle = "#8a6a3c"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "#f7f5ef"; g.lineWidth = 10; g.strokeRect(10, 10, 492, 364);
  g.fillStyle = "#f7f5ef";
  g.font = "bold 88px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("RAJA AMPAT", 256, 140);
  g.strokeStyle = "#f7f5ef"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(90, 210); g.lineTo(422, 210); g.stroke();
  g.font = "bold 80px sans-serif";
  g.fillText("PAPUA", 256, 290);
});
// THE "374" SLATE: the diver's counting slate
// for the Cape Kri world record — white board,
// big dark numbers
const slateTex = () => ctex("slate374", 256, 192, (g) => {
  g.fillStyle = "#f7f5ef"; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = "#22222a"; g.lineWidth = 8; g.strokeRect(8, 8, 240, 176);
  g.fillStyle = "#22222a";
  g.font = "bold 110px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("374", 128, 100);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Bubble = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Fish = { m: T.Mesh; bx: number; bz: number; ph: number; speed: number; span: number };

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
  private bubbles: Bubble[] = [];
  private fish: Fish[] = [];
  private glowMats: { mat: T.MeshBasicMaterial; base: T.Color; ph: number }[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const sandM = lam2(rep(sandTex(), 6, 6), "#e8dcc0", { rough: 1 });
    const sandDarkM = lam2(rep(sandTex(), 4, 4), "#d8c8a8", { rough: 1 });
    const seaM = new T.MeshLambertMaterial({ color: "#2fb8c8", transparent: true, opacity: 0.92 });
    const seaDeepM = new T.MeshLambertMaterial({ color: "#1a8ab0", transparent: true, opacity: 0.95 });
    const foamM = new T.MeshLambertMaterial({ color: "#ffffff", transparent: true, opacity: 0.75 });
    const woodFloorM = lam2(null, "#a87948", { rough: 1 });
    const rockM = lam2(null, "#6a6a62", { rough: 1 });
    const karstM = lam2(null, "#2c6a32", { rough: 1 });
    const karstM2 = lam2(null, "#3a7a3a", { rough: 1 });
    const limestoneM = lam2(null, "#c8c0a8", { rough: 1 });
    const trunkM = lam2(null, "#6a4a2a", { rough: 1 });
    const palmLeafM = lam2(null, "#2c8a3a", { rough: 1 });
    const palmLeafM2 = lam2(null, "#3aa84a", { rough: 1 });
    const hillM = lam2(null, "#3a7a3a", { rough: 1 });
    const hillM2 = lam2(null, "#2c6a32", { rough: 1 });
    const whiteM = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const woodM = lam2(null, "#6a4a2a", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2a1a", { rough: 1 });
    const woodLightM = lam2(null, "#c8a878", { rough: 1 });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const paperM = new T.MeshLambertMaterial({ color: "#f7f5ef", side: T.DoubleSide });
    const ropeM = lam2(null, "#c8b088", { rough: 1 });
    // Raja Ampat palette: white sand, turquoise
    // sea, coral pink/orange/purple/yellow, karst
    // green, palm green, manta dark, ship white
    const coralPinkM = new T.MeshBasicMaterial({ color: new T.Color(2.2, 0.7, 0.9) });
    const coralOrangeM = new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.0, 0.3) });
    const coralPurpleM = new T.MeshBasicMaterial({ color: new T.Color(1.6, 0.7, 2.4) });
    const coralYellowM = new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.0, 0.4) });
    const bubbleM = new T.MeshLambertMaterial({ color: "#e8f8ff", transparent: true, opacity: 0.6 });
    const shipWhiteM = lam2(null, "#f2f0e8", { rough: 0.6 });
    const shipBlueM = lam2(null, "#2a5a8a", { rough: 0.6 });
    const shipRedM = lam2(null, "#a83232", { rough: 0.6 });
    const boatWoodM = lam2(null, "#8a5a2c", { rough: 0.9 });
    const canopyM = lam2(null, "#e8c33a", { rough: 0.9 });
    const mantaM = lam2(null, "#2a2a34", { rough: 0.9 });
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
    // a karst island: a big smooth green dome
    // rising from the sea, with a limestone cliff
    // base.
    const hill = (parent: THREE.Object3D, x: number, z: number, h: number, rad: number, m = hillM) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const dome = new T.Mesh(new T.SphereGeometry(rad, 20, 12), m);
      dome.scale.set(1.5, h / rad, 1.0); dome.position.y = 0; dome.castShadow = true; dome.receiveShadow = true; g.add(dome);
      return g;
    };
    // a palm tree: curved trunk + spread fronds
    const palmTree = (parent: THREE.Object3D, x: number, z: number, s: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12 * s, 0.2 * s, 4.2 * s, 7), trunkM);
      trunk.position.set(0.3 * s, 2.1 * s, 0); trunk.rotation.z = -0.12; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const frond = new T.Mesh(new T.ConeGeometry(0.55 * s, 2.6 * s, 6), i % 2 ? palmLeafM : palmLeafM2);
        frond.position.set(Math.cos(a) * 1.1 * s, 4.4 * s, Math.sin(a) * 1.1 * s);
        frond.rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1);
        frond.scale.set(1, 1, 0.35);
        frond.castShadow = true; g.add(frond);
      }
      // coconut cluster
      for (let i = 0; i < 3; i++) {
        const nut = new T.Mesh(new T.SphereGeometry(0.16 * s, 8, 6), woodDarkM);
        nut.position.set(0.5 * s + (r() - 0.5) * 0.3, 4.0 * s, (r() - 0.5) * 0.3); g.add(nut);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.012 });
      return g;
    };
    // a beach umbrella: pole + striped cone canopy
    const beachUmbrella = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 2.6, 8), woodDarkM);
      pole.position.y = 1.3; pole.castShadow = true; g.add(pole);
      const canopy = new T.Mesh(new T.ConeGeometry(1.6, 0.7, 10), canopyM);
      canopy.position.y = 2.8; canopy.castShadow = true; g.add(canopy);
      const tip = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), woodDarkM);
      tip.position.y = 3.2; g.add(tip);
      return g;
    };
    // a beach mat: flat striped cloth ON the sand
    const beachMat = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(canopyM, 2.0, 0.06, 1.0, 0, 0.04, 0, g);
      box(whiteM, 0.5, 0.07, 1.0, -0.5, 0.04, 0, g);
      box(whiteM, 0.5, 0.07, 1.0, 0.5, 0.04, 0, g);
      return g;
    };
    // A GIANT CORAL HEAD: a huge brain-coral
    // dome with branching arms — the reef itself
    // filling the frame. Coloured basic-material
    // domes pulse gently in update().
    const giantCoral = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const dome = new T.Mesh(new T.SphereGeometry(2.6, 16, 12), lam2(rep(coralTex(), 2, 2), "#ff8a6a", { rough: 1 }));
      dome.scale.set(1.3, 0.75, 1.0); dome.position.y = 1.2; dome.castShadow = true; g.add(dome);
      const dome2 = new T.Mesh(new T.SphereGeometry(1.6, 14, 10), lam2(rep(coralTex(), 2, 2), "#ff6a9e", { rough: 1 }));
      dome2.scale.set(1.1, 0.7, 0.9); dome2.position.set(-2.2, 0.8, 0.6); dome2.castShadow = true; g.add(dome2);
      const dome3 = new T.Mesh(new T.SphereGeometry(1.4, 14, 10), lam2(rep(coralTex(), 2, 2), "#ffb347", { rough: 1 }));
      dome3.scale.set(1.0, 0.65, 1.0); dome3.position.set(2.3, 0.7, -0.4); dome3.castShadow = true; g.add(dome3);
      // branching staghorn arms
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.5;
        const brMat = (i % 2 ? coralOrangeM : coralPinkM).clone();
        const br = new T.Mesh(new T.CylinderGeometry(0.09, 0.16, 1.8, 6), brMat);
        br.position.set(Math.cos(a) * 1.8, 2.2, Math.sin(a) * 1.2);
        br.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6);
        g.add(br);
        this.glowMats.push({ mat: brMat, base: brMat.color.clone(), ph: r() * 6.28 });
      }
      // small coral nubs around the base
      for (let i = 0; i < 8; i++) {
        const a = r() * Math.PI * 2;
        const nub = new T.Mesh(new T.SphereGeometry(0.35 + r() * 0.3, 8, 6), i % 3 === 0 ? coralPurpleM : i % 3 === 1 ? coralYellowM : coralPinkM);
        nub.scale.set(1, 0.6, 1); nub.position.set(Math.cos(a) * (2.8 + r()), 0.25, Math.sin(a) * (2.2 + r() * 0.5)); g.add(nub);
      }
      return g;
    };
    // A CORAL GARDEN: a cluster of small coral
    // domes + branching arms + a few swimming
    // fish cones that drift in update()
    const coralGarden = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cols = [coralPinkM, coralOrangeM, coralPurpleM, coralYellowM];
      for (let i = 0; i < 9; i++) {
        const a = r() * Math.PI * 2, d = 0.8 + r() * 2.6;
        const dome = new T.Mesh(new T.SphereGeometry(0.5 + r() * 0.6, 10, 8), cols[i % 4]);
        dome.scale.set(1, 0.65, 1); dome.position.set(Math.cos(a) * d, 0.3, Math.sin(a) * d * 0.7); dome.castShadow = true; g.add(dome);
      }
      for (let i = 0; i < 5; i++) {
        const a = r() * Math.PI * 2, d = 1.0 + r() * 2.0;
        const br = new T.Mesh(new T.CylinderGeometry(0.06, 0.12, 1.2, 6), cols[(i + 1) % 4]);
        br.position.set(Math.cos(a) * d, 0.9, Math.sin(a) * d * 0.7);
        br.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8); g.add(br);
      }
      // fish cones swimming through the garden
      for (let i = 0; i < 6; i++) {
        const fl = new T.Mesh(new T.ConeGeometry(0.16, 0.55, 6), i % 3 === 0 ? coralYellowM : i % 3 === 1 ? coralOrangeM : coralPinkM);
        fl.rotation.z = -Math.PI / 2;
        fl.position.set(-2.5 + i * 1.0, 1.6 + (r() - 0.5) * 0.8, (r() - 0.5) * 2.0);
        g.add(fl);
        this.fish.push({ m: fl, bx: fl.position.x + x, bz: fl.position.z + z, ph: r() * 6.28, speed: rr2(0.4, 0.9), span: rr2(1.5, 3.0) });
      }
      bubbleColumn(g, 0, 0, 3);
      return g;
    };
    // A BUBBLE COLUMN: a column of white-blue
    // bubbles rising from the reef — sprites
    // that rise and fade in update()
    const bubbleColumn = (parent: THREE.Object3D, x: number, z: number, n = 3) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const puffT = puffTex();
      for (let i = 0; i < n; i++) {
        const sm = new T.SpriteMaterial({ map: puffT, color: "#d8f4ff", transparent: true, depthWrite: false, opacity: 0.55 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.35, 0.7);
        s.scale.set(sz, sz, 1);
        s.position.set((r() - 0.5) * 0.8, 0.5 + i * 0.4, (r() - 0.5) * 0.8);
        g.add(s);
        this.bubbles.push({ s, bx: s.position.x + x, by: 0.5, bz: s.position.z + z, ph: r() * 6.28, speed: rr2(0.25, 0.5), size: sz });
      }
      return g;
    };
    // A KARST ISLAND: a green dome + limestone
    // cliff rising from the sea — a full 3D
    // volume, never a bare plane
    const karstIsland = (parent: THREE.Object3D, x: number, z: number, w: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cliff = box(limestoneM, w, h * 0.55, 3.0, 0, h * 0.27, 0, g);
      cliff.castShadow = true;
      const dome = new T.Mesh(new T.SphereGeometry(w * 0.42, 16, 10), karstM);
      dome.scale.set(1.2, h * 0.42 / (w * 0.42), 0.7); dome.position.y = h * 0.55; dome.castShadow = true; g.add(dome);
      const dome2 = new T.Mesh(new T.SphereGeometry(w * 0.3, 14, 8), karstM2);
      dome2.scale.set(1.0, 0.8, 0.6); dome2.position.set(-w * 0.25, h * 0.85, 0.3); dome2.castShadow = true; g.add(dome2);
      // palm tuft on top
      palmTree(g, w * 0.2, 0.3, 0.5);
      return g;
    };
    // THE DIVE BOAT: wooden hull + yellow canopy
    // + outboard motor — a full 3D volume
    const diveBoat = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const hull = box(boatWoodM, 4.6, 1.0, 1.8, 0, 0.6, 0, g);
      hull.castShadow = true;
      box(woodDarkM, 4.8, 0.25, 2.0, 0, 1.15, 0, g);
      for (const px of [-1.8, 1.8]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.6, 6), woodDarkM);
        post.position.set(px, 1.9, 0); post.castShadow = true; g.add(post);
      }
      const canopy = box(canopyM, 3.6, 0.12, 1.9, 0, 2.7, 0, g);
      canopy.castShadow = true;
      const motor = box(darkM, 0.4, 0.8, 0.5, -2.5, 0.7, 0, g);
      motor.rotation.z = 0.15;
      // dive tanks on board
      for (let i = 0; i < 3; i++) {
        const tank = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.9, 8), steelM);
        tank.rotation.z = Math.PI / 2; tank.position.set(-0.8 + i * 0.8, 1.35, 0.4); g.add(tank);
      }
      this.bobs.push({ g, by: 0, ph: r() * 6.28, amp: 0.08, rate: 1.1 });
      return g;
    };
    // THE GROUNDED CRUISE SHIP: a big white
    // hull tilted on the reef, decks + funnel —
    // a full 3D volume, never a bare plane
    const cruiseShip = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.z = 0.1; parent.add(g);
      const hull = box(shipWhiteM, 9.0, 2.2, 3.4, 0, 1.4, 0, g);
      hull.castShadow = true;
      box(shipBlueM, 9.2, 0.5, 3.5, 0, 0.4, 0, g);
      box(shipRedM, 9.0, 0.4, 3.4, 0, 2.6, 0, g);
      const deck1 = box(shipWhiteM, 7.6, 1.4, 3.0, -0.4, 3.4, 0, g);
      deck1.castShadow = true;
      const deck2 = box(shipWhiteM, 6.0, 1.2, 2.6, -0.8, 4.7, 0, g);
      deck2.castShadow = true;
      box(glassM, 6.2, 0.7, 2.7, -0.8, 4.7, 0, g);
      const funnel = box(shipRedM, 1.2, 1.8, 1.2, 1.8, 5.9, 0, g);
      funnel.castShadow = true;
      box(darkM, 1.3, 0.3, 1.3, 1.8, 6.85, 0, g);
      // broken coral around the hull
      for (let i = 0; i < 6; i++) {
        const a = r() * Math.PI * 2;
        const frag = new T.Mesh(new T.BoxGeometry(0.7 + r() * 0.5, 0.3, 0.5), i % 2 ? coralOrangeM : coralPinkM);
        frag.position.set(Math.cos(a) * (4.5 + r()), 0.2, Math.sin(a) * (2.2 + r() * 0.8));
        frag.rotation.y = r() * 3; g.add(frag);
      }
      return g;
    };
    // THE BEACH HUT: wooden walls + thatch roof
    // on stilts — a full 3D volume
    const beachHut = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-1.8, 1.8]) for (const pz of [-1.4, 1.4]) {
        const stilt = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 1.0, 6), woodDarkM);
        stilt.position.set(px, 0.5, pz); g.add(stilt);
      }
      box(woodM, 4.4, 2.2, 3.4, 0, 2.1, 0, g);
      roof(g, 0, 3.2, 0, 5.2, 1.4, 4.2, woodLightM);
      box(darkM, 1.0, 1.6, 0.08, 0, 1.8, 1.73, g);
      return g;
    };
    // THE RAJA AMPAT SIGN: a wooden beach sign on
    // two posts — "RAJA AMPAT" over "PAPUA",
    // a full 3D volume, never a bare plane
    const rajaAmpatSign = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-2.4, 2.4]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 4.4, 8), woodDarkM);
        post.position.set(px, 2.2, 0); post.castShadow = true; g.add(post);
      }
      const back = box(woodM, 6.4, 4.4, 0.18, 0, 3.4, 0, g);
      back.castShadow = true;
      const face = new T.Mesh(new T.PlaneGeometry(6.0, 4.0), lam2(rajaAmpatTex(), "#8a6a3c", { rough: 0.9 }));
      face.position.set(0, 3.4, 0.11); g.add(face);
      return g;
    };
    // THE MANTA RAY: a wide flat diamond with a
    // long tail, gliding through the shallows —
    // driven by the drivers array in update()
    const mantaRay = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 1.2, z); g.scale.setScalar(s); parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(1.4, 14, 8), mantaM);
      body.scale.set(1.6, 0.18, 1.0); body.castShadow = true; g.add(body);
      for (const side of [-1, 1]) {
        const wing = new T.Mesh(new T.ConeGeometry(0.7, 1.6, 4), mantaM);
        wing.rotation.z = side * Math.PI / 2.4; wing.scale.set(1, 1, 0.25);
        wing.position.set(side * 1.6, 0, 0); g.add(wing);
      }
      const tail = new T.Mesh(new T.CylinderGeometry(0.05, 0.02, 2.6, 6), mantaM);
      tail.rotation.x = Math.PI / 2; tail.position.set(0, 0, 1.8); g.add(tail);
      this.drivers.push({ g, bx: x, mode: "sine", span: 2.5, speed: 0.25, ph: r() * 6.28 });
      this.bobs.push({ g, by: 1.2, ph: r() * 6.28, amp: 0.25, rate: 0.8 });
      return g;
    };
    // THE DIVER'S SLATE: the "374" counting board
    // held up in shot 5 — a full 3D volume
    const slateBoard = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const back = box(woodDarkM, 1.7, 1.3, 0.1, 0, 0, 0, g);
      back.castShadow = true;
      const face = new T.Mesh(new T.PlaneGeometry(1.5, 1.15), lam2(slateTex(), "#f7f5ef", { rough: 0.9 }));
      face.position.set(0, 0, 0.07); g.add(face);
      return g;
    };

    // sets
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // white-sand beach under every set
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), sandM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // turquoise sea behind the beach
      const sea = new T.Mesh(new T.PlaneGeometry(30, 44), seaM);
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.02, -38); g.add(sea);
      const seaDeep = new T.Mesh(new T.PlaneGeometry(30, 20), seaDeepM);
      seaDeep.rotation.x = -Math.PI / 2; seaDeep.position.set(0, 0.01, -58); g.add(seaDeep);
      // white foam strips along the shoreline, drifting in update()
      for (let i = 0; i < 3; i++) {
        const foam = new T.Group(); foam.position.set(-8 + i * 8, 0.05, -17 - i * 1.2); g.add(foam);
        box(foamM, 5.5, 0.05, 0.5, 0, 0, 0, foam);
        this.drivers.push({ g: foam, bx: -8 + i * 8, mode: "sine", span: 1.2, speed: 0.3 + i * 0.1, ph: r() * 6.28 });
      }
      // distant karst islands behind every set
      hill(g, -16, -55, 8, 13, hillM);
      hill(g, 14, -60, 10, 15, hillM2);
      hill(g, 2, -70, 12, 18, hillM);
      // palms OUTSIDE the camera corridor
      palmTree(g, -13.5, -24, 1.1);
      palmTree(g, 13.5, -26, 1.15);
      palmTree(g, -12, -32, 1.0);
      beachUmbrella(g, -7.5, -13, 1);
      beachUmbrella(g, 7.5, -13, 1);
      if (si === 0) {
        // A — THE GIANT CORAL HEAD HOOK:
        // the HUGE colourful coral head rising
        // from the turquoise shallows, fish
        // swirling, bubbles rising — never in
        // the trio corridor
        giantCoral(g, 0, -10.5, 1.15);
        coralGarden(g, -3.5, -13.5);
        bubbleColumn(g, 2.5, -12.5, 4);
        bubbleColumn(g, -2.0, -11.0, 3);
        karstIsland(g, -9, -28, 9, 7);
        karstIsland(g, 9, -30, 8, 6);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        beachMat(g, -4.5, -7.5);
        beachMat(g, 4.5, -7.5);
      }
      if (si === 1) {
        // B — THE FOUR KINGS: four karst islands
        // rising from the sea, a dive boat in
        // front, bubbles + fish around the reef
        karstIsland(g, -6, -26, 10, 9);
        karstIsland(g, 6, -30, 9, 8);
        karstIsland(g, 0, -34, 8, 7);
        karstIsland(g, -12, -32, 7, 6);
        diveBoat(g, 0, -11.0);
        coralGarden(g, 3.5, -13.5);
        bubbleColumn(g, -3.5, -12.5, 3);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        beachMat(g, 4.5, -7.5);
      }
      if (si === 2) {
        // C — THE CORAL GARDEN: hundreds of
        // colourful corals + swarming fish all
        // across the shallows
        coralGarden(g, -2.5, -9.0);
        coralGarden(g, 2.0, -12.0);
        giantCoral(g, 0.5, -14.5, 0.7);
        bubbleColumn(g, -2.5, -9.0, 3);
        bubbleColumn(g, 2.0, -12.0, 3);
        bubbleColumn(g, -4.5, -13.0, 2);
        karstIsland(g, 0, -28, 9, 7);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        beachMat(g, 4.5, -7.5);
        beachUmbrella(g, -5.5, -12, 1);
        beachUmbrella(g, 5.5, -12, 1);
      }
      if (si === 3) {
        // D — CAPE KRI: the diver's counting
        // ground — a big coral head, a huge
        // school of fish cones, bubbles
        giantCoral(g, 0, -12.0, 0.9);
        coralGarden(g, -4.0, -10.0);
        coralGarden(g, 3.5, -13.0);
        bubbleColumn(g, -3.0, -11.5, 3);
        bubbleColumn(g, 3.5, -12.5, 2);
        karstIsland(g, 0, -28, 10, 8);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        beachMat(g, -4.5, -7.5);
        beachUmbrella(g, -5.5, -12, 1);
        beachUmbrella(g, 5.5, -12, 1);
      }
      if (si === 4) {
        // E — THE GROUNDED CRUISE SHIP: the big
        // white ship tilted on the reef, broken
        // coral around it, the ranger's warning
        // ground — plus the diver's "374" slate
        // held up beside him (re-hook prop)
        cruiseShip(g, 0, -11.0);
        slateBoard(g, 2.6, 1.7, -8.6);
        coralGarden(g, 4.5, -13.5);
        bubbleColumn(g, -3.5, -12.5, 2);
        karstIsland(g, 0, -28, 9, 7);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        beachUmbrella(g, -5.5, -12, 1);
        beachUmbrella(g, 5.5, -12, 1);
      }
      if (si === 5) {
        // F — THE MEETING CURRENTS (golden evening):
        // a manta gliding through the shallows,
        // the RAJA AMPAT sign, a beach hut, fish
        // streaming in two directions
        mantaRay(g, 0, -11.0, 1.1);
        rajaAmpatSign(g, 0, -14.5);
        beachHut(g, 5.5, -13.5);
        coralGarden(g, -3.5, -12.0);
        bubbleColumn(g, 2.5, -12.5, 3);
        karstIsland(g, -8, -27, 8, 7);
        palmTree(g, -12, -22, 1.0);
        palmTree(g, 12, -24, 1.05);
        beachMat(g, 3.8, -7.5);
        beachUmbrella(g, -5.5, -12, 1);
        beachUmbrella(g, 5.5, -12, 1);
      }
      if (si === 6) {
        // G — SUNSET CLOSING: the archipelago at
        // sunset, a manta silhouette, a dive boat
        // and the waving crowd on the beach
        mantaRay(g, -2.0, -13.0, 1.0);
        diveBoat(g, 4.0, -12.0);
        coralGarden(g, 0, -14.0);
        bubbleColumn(g, -4.0, -12.0, 3);
        bubbleColumn(g, 4.0, -13.0, 3);
        hill(g, -18, -48, 9, 14, hillM2);
        hill(g, 16, -52, 11, 16, hillM);
        karstIsland(g, -9, -28, 9, 7);
        karstIsland(g, 9, -30, 8, 6);
        palmTree(g, -12, -22, 1.15);
        palmTree(g, 13, -24, 1.1);
        beachMat(g, -2.8, -7.5);
        beachMat(g, 2.8, -7.5);
        beachUmbrella(g, -8, -12, 1.1);
        beachUmbrella(g, 2, -11, 1);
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
    // drifting fish over the reef sets
    // (the "glints" of this Raja Ampat story)
    const petT = puffTex();
    for (let i = 0; i < 12; i++) {
      const col = i % 3 === 0 ? "#ff8a3c" : i % 3 === 1 ? "#4aa8e8" : "#ffd23a";
      const sm = new T.SpriteMaterial({ map: petT, color: col, transparent: true, depthWrite: false, opacity: 0.6 });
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
    // fish sprites drift and glint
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
    // bubbles rise and fade
    for (const sm of this.bubbles) {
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
    // coral colours pulse gently
    for (const gm of this.glowMats) {
      gm.mat.color.copy(gm.base).multiplyScalar(1 + 0.14 * Math.sin(tt * 3 + gm.ph));
    }
    // fish cones swim back and forth through the gardens
    for (const fl of this.fish) {
      fl.m.position.x = fl.bx + Math.sin(tt * fl.speed + fl.ph) * fl.span;
      fl.m.position.y = 1.6 + Math.sin(tt * 1.3 + fl.ph * 2) * 0.35;
      fl.m.rotation.y = Math.cos(tt * fl.speed + fl.ph) >= 0 ? 0 : Math.PI;
    }
    // palms sway
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // boats bob, mantas glide (never frozen props)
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
