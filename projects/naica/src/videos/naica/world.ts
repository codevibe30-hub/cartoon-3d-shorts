// Naica, as one three.js scene
// for the NAICA short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a DARK cave made readable, and
// a GIANT glowing crystal beam filling the
// frame — the anomaly itself.
// Seven cave sets along X over Naica: A the
// giant crystal beam (0), B the drill
// discovery (-30), C the crystal forest (+30),
// D the heat / sauna (+60), E the 10-minute
// limit (+90), F the cooling suit (+120), G
// the flooded farewell (+150).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The cave is lit NIGHT: dark limestone walls
// + ceiling enclosing every chamber, warm lamp
// glows, milky crystals glowing bright, dust
// motes drifting in the lamplight. NO square
// plane ever reads as a floating rectangle:
// every prop is a full 3D volume — never a
// bare vertical plane.
// Tone is dark-cave readable — glowing
// crystals, warm lamps, cool front key.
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
// golden sky: warm golden-hour, so shots 6-7 read as real
// golden hour, not a blue day
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a4a72");
  gr.addColorStop(0.55, "#c98a7a");
  gr.addColorStop(0.78, "#ffd08a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// cave rock: dark brown-grey limestone speckle
const rockTex = () => ctex("rockHD", 512, 512, (g, r) => {
  g.fillStyle = "#5a4a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 50 | 0},${55 + r() * 40 | 0},${40 + r() * 35 | 0},${0.12 + r() * 0.25})` : `rgba(${120 + r() * 50 | 0},${100 + r() * 40 | 0},${80 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // cracks: dark short strokes
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(30,22,16,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke();
  }
  // pale mineral flecks
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${210 + r() * 30 | 0},${220 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// warm lamp glow: radial amber, for lamp points
const lampTex = () => ctex("lampGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,200,110,0.9)"); gr.addColorStop(0.5, "rgba(255,170,80,0.35)"); gr.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Bubble = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0x0a1424, 40, 480);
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
  private glowMats: { mat: T.MeshBasicMaterial; base: T.Color; ph: number }[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const rockM = lam2(rep(rockTex(), 6, 6), "#6a584a", { rough: 1 });
    const rockDarkM = lam2(rep(rockTex(), 4, 4), "#4a3a2e", { rough: 1 });
    const floorM = lam2(rep(rockTex(), 8, 8), "#5d4c3e", { rough: 1 });
    const ceilM = lam2(rep(rockTex(), 5, 5), "#3e3226", { rough: 1 });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const waterM = new T.MeshLambertMaterial({ color: "#2a6a8a", transparent: true, opacity: 0.78 });
    // Naica palette: dark limestone brown, milky
    // crystal white-blue, warm lamp amber, ice
    // blue for the cooling suit set, flood water
    // deep blue
    const crystalM = new T.MeshBasicMaterial({ color: new T.Color(1.9, 2.1, 2.3) });
    const crystalBlueM = new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.9, 2.5) });
    const crystalWarmM = new T.MeshBasicMaterial({ color: new T.Color(2.3, 2.0, 1.6) });
    const iceM = new T.MeshBasicMaterial({ color: new T.Color(1.4, 1.9, 2.4) });
    const lampM = new T.MeshBasicMaterial({ color: new T.Color(2.6, 1.8, 0.7) });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    // — inside the cave it is hidden behind the chamber walls; kept for the
    // shared update() path.
    const lp0 = LIGHTS.night;
    this.skyDayTex = skyTexDay(lp0, "night");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — cool FRONT key (night preset az 150 / el 32)
    this.hemi = new T.HemisphereLight(0x33507e, 0x131c28, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xa9c6ff, 1.5);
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
    // A CRYSTAL BEAM: a long hexagonal milky prism,
    // tilted — the iconic Naica selenite beam.
    // Basic-material (unlit, bright) so it glows
    // in the dark cave; registered in glowMats so
    // it pulses gently in update().
    const crystalBeam = (parent: THREE.Object3D, x: number, y: number, z: number, len: number, rad: number, tiltX: number, tiltZ: number, mat?: T.MeshBasicMaterial) => {
      const base = mat ?? (r() < 0.6 ? crystalM : r() < 0.8 ? crystalBlueM : crystalWarmM);
      const m = base.clone();
      const beam = new T.Mesh(new T.CylinderGeometry(rad * 0.75, rad, len, 6), m);
      beam.position.set(x, y, z);
      beam.rotation.set(tiltX, 0, tiltZ);
      beam.castShadow = true; parent.add(beam);
      this.glowMats.push({ mat: m, base: m.color.clone(), ph: r() * 6.28 });
      // pointed tip
      const tip = new T.Mesh(new T.ConeGeometry(rad * 0.75, rad * 1.6, 6), m);
      tip.position.set(0, len / 2 + rad * 0.7, 0);
      beam.add(tip);
      return beam;
    };
    // A CRYSTAL CLUSTER: several beams jutting in
    // all directions from one base point — the
    // classic Naica forest look. Base shards stay
    // static (rock at the base; the beams pulse).
    const crystalCluster = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const n = 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4;
        const len = 3.2 + r() * 2.6;
        const tilt = 0.35 + r() * 0.5;
        const beam = crystalBeam(g, Math.cos(a) * 0.7, len / 2 - 0.4, Math.sin(a) * 0.7, len, 0.42 + r() * 0.22, Math.sin(a) * tilt, Math.cos(a) * tilt);
        beam.rotation.y = a;
      }
      // one tall central beam
      crystalBeam(g, 0, 4.2, 0, 8.4, 0.62, 0.12, -0.08);
      // small shards around the base (static)
      for (let i = 0; i < 7; i++) {
        const a = r() * Math.PI * 2;
        const shard = new T.Mesh(new T.OctahedronGeometry(0.3 + r() * 0.35), i % 2 ? crystalBlueM : crystalM);
        shard.position.set(Math.cos(a) * (2.2 + r()), 0.3, Math.sin(a) * (1.8 + r() * 0.5));
        shard.rotation.set(r() * 3, r() * 3, 0);
        g.add(shard);
      }
      return g;
    };
    // THE GIANT CRYSTAL: the hook prop — one
    // MASSIVE 11-metre beam rising floor to
    // ceiling, leaning, glowing, with smaller
    // beams bracing it. Never in the trio
    // corridor.
    const giantCrystal = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const main = crystalBeam(g, 0, 5.2, 0, 10.4, 0.85, 0.16, -0.12);
      main.rotation.y = 0.4;
      crystalBeam(g, -2.4, 3.4, 0.8, 6.8, 0.55, 0.5, 0.35);
      crystalBeam(g, 2.3, 3.0, -0.6, 6.0, 0.5, -0.42, -0.3);
      crystalBeam(g, 0.6, 2.6, 1.4, 5.2, 0.45, 0.55, 0.1);
      // glowing base shards (static)
      for (let i = 0; i < 8; i++) {
        const a = r() * Math.PI * 2;
        const shard = new T.Mesh(new T.OctahedronGeometry(0.35 + r() * 0.3), i % 3 === 0 ? crystalBlueM : crystalM);
        shard.position.set(Math.cos(a) * (2.6 + r()), 0.3, Math.sin(a) * (2.0 + r() * 0.5));
        shard.rotation.set(r() * 3, r() * 3, 0);
        g.add(shard);
      }
      return g;
    };
    // A STALACTITE: a rock cone hanging from the
    // ceiling, with a crystal tip.
    const stalactite = (parent: THREE.Object3D, x: number, y: number, z: number, len: number, rad: number) => {
      const cone = new T.Mesh(new T.ConeGeometry(rad, len, 8), rockDarkM);
      cone.position.set(x, y - len / 2, z); cone.rotation.x = Math.PI; cone.castShadow = true; parent.add(cone);
      return cone;
    };
    // A LAMP GLOW: a warm glow sprite + a small
    // lamp box — the miners' helmet lamps and
    // set lamps. No extra real lights: the
    // shared bounce light does the warm work.
    // The lamp box material is cloned per lamp so
    // each pulses with its own phase.
    const lampGlow = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const sm = new T.SpriteMaterial({ map: lampTex(), transparent: true, depthWrite: false, opacity: 0.9 });
      const sp = new T.Sprite(sm);
      sp.scale.set(3.2, 3.2, 1); g.add(sp);
      const lm = lampM.clone();
      const lamp = new T.Mesh(new T.BoxGeometry(0.28, 0.28, 0.28), lm);
      lamp.position.set(0, 0, 0); g.add(lamp);
      this.glowMats.push({ mat: lm, base: lm.color.clone(), ph: r() * 6.28 });
      return g;
    };
    // HEAT SHIMMER: translucent pale sprites
    // rising from the floor — steam in the
    // lamplight, drifting in update().
    const heatShimmer = (parent: THREE.Object3D, x: number, z: number, n = 3) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const puffT = puffTex();
      for (let i = 0; i < n; i++) {
        const sm = new T.SpriteMaterial({ map: puffT, color: "#cfd8e8", transparent: true, depthWrite: false, opacity: 0.3 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.9, 1.6);
        s.scale.set(sz, sz, 1);
        s.position.set((r() - 0.5) * 1.2, 0.6 + i * 0.5, (r() - 0.5) * 1.2);
        g.add(s);
        this.bubbles.push({ s, bx: s.position.x + x, by: 0.6, bz: s.position.z + z, ph: r() * 6.28, speed: rr2(0.2, 0.45), size: sz });
      }
      return g;
    };
    // A BUBBLE COLUMN: bubbles rising from the
    // flood water — sprites that rise and fade
    // in update()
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
    // THE DRILL RIG: a tripod + drill machine
    // boring into a ROCK FACE — a full 3D
    // volume. The glowing crack in the rock
    // face is the discovery itself: crystal
    // light bursting from the wall.
    const drillRig = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // the rock face the drill bores into (front
      // face at z -3.45, behind the trio)
      const face = box(rockDarkM, 7, 6.5, 1.5, 0, 3.2, -4.2, g);
      face.castShadow = true;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 3.4, 6), steelM);
        leg.position.set(Math.cos(a) * 0.9, 1.6, Math.sin(a) * 0.9);
        leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
        leg.castShadow = true; g.add(leg);
      }
      const body = box(steelM, 1.4, 1.0, 1.0, 0, 2.6, 0, g);
      body.castShadow = true;
      const rod = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 4.2, 8), darkM);
      rod.rotation.x = Math.PI / 2 - 0.35; rod.position.set(0, 2.4, -1.8); g.add(rod);
      // the glowing crack: crystal light bursting from the wall
      const crack = new T.Mesh(new T.BoxGeometry(1.6, 0.25, 0.2), crystalBlueM);
      crack.position.set(0, 2.2, -3.4); crack.rotation.z = 0.3; g.add(crack);
      const crack2 = new T.Mesh(new T.BoxGeometry(0.9, 0.2, 0.2), crystalM);
      crack2.position.set(0.7, 1.9, -3.4); crack2.rotation.z = -0.4; g.add(crack2);
      lampGlow(g, -1.6, 2.2, 0.6, 0.8);
      return g;
    };
    // THE ICE BACKPACK: the scientist's cooling
    // pack — a silver box with ice-blue glow,
    // standing by the crystal face in shot 6.
    const icePack = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const pack = box(steelM, 0.9, 1.1, 0.5, 0, 0.55, 0, g);
      pack.castShadow = true;
      const ice = new T.Mesh(new T.BoxGeometry(0.95, 0.3, 0.55), iceM);
      ice.position.set(0, 1.15, 0); g.add(ice);
      const hose = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1.0, 6), darkM);
      hose.rotation.z = 0.5; hose.position.set(0.5, 0.9, 0.1); g.add(hose);
      return g;
    };
    // THE TUNNEL MOUTH: a warm-lit arched opening
    // in the back wall — the farewell spot. A
    // full 3D volume: stone pillars + lintel +
    // warm glow plane IN FRONT of the wall face
    // (the wall front sits at z -28.75; the glow
    // plane at -27.85 stays visible).
    const tunnelMouth = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-2.2, 2.2]) box(rockDarkM, 1.0, 5.0, 1.2, px, 2.5, 0.6, g);
      box(rockDarkM, 5.4, 1.0, 1.2, 0, 5.0, 0.6, g);
      const glow = new T.Mesh(new T.PlaneGeometry(3.6, 4.6), new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.5, 0.7) }));
      glow.position.set(0, 2.4, 0.65); g.add(glow);
      lampGlow(g, -3.2, 3.0, 0.8, 1.0);
      lampGlow(g, 3.2, 3.0, 0.8, 1.0);
      return g;
    };

    // sets — one enclosed cave chamber per set
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // rocky cave floor
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), floorM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // back wall + side walls + ceiling: the
      // chamber enclosure (keeps the sky dome
      // and neighbouring sets out of frame)
      const back = box(rockM, 30, 13, 2.5, 0, 6.5, -30, g);
      back.castShadow = true;
      box(rockDarkM, 2.5, 13, 50, -15.5, 6.5, -16, g);
      box(rockDarkM, 2.5, 13, 50, 15.5, 6.5, -16, g);
      const ceil = box(ceilM, 30, 2, 50, 0, 12.2, -16, g);
      ceil.castShadow = true;
      // stalactites hanging from the ceiling,
      // OUTSIDE the camera corridor (|x| > 3)
      for (const [sx, sz, sl, sr] of [[-6, -12, 2.2, 0.5], [6.5, -14, 2.8, 0.6], [-9, -20, 3.2, 0.7], [9, -22, 2.4, 0.5], [-4, -26, 2.0, 0.45], [5, -28, 3.0, 0.65]] as const) {
        stalactite(g, sx, 11.2, sz, sl, sr);
      }
      // boulders at the chamber edges
      for (const [bx, bz, br] of [[-8, -8, 1.4], [8.5, -9, 1.1], [-10, -18, 1.8], [10, -20, 1.5], [-6, -27, 1.2]] as const) {
        const b = new T.Mesh(new T.SphereGeometry(br, 10, 8), rockDarkM);
        b.scale.set(1.3, 0.6, 1.0); b.position.set(bx, 0.2, bz); b.castShadow = true; g.add(b);
      }
      // lamp glows at the chamber corners so no
      // set is ever pitch black
      lampGlow(g, -6.5, 2.6, -6.5, 1.0);
      lampGlow(g, 6.5, 2.6, -6.5, 1.0);
      if (si === 0) {
        // A — THE GIANT CRYSTAL HOOK: the HUGE
        // glowing beam rising floor to ceiling,
        // smaller beams bracing it, glints
        // sparkling — never in the trio corridor
        giantCrystal(g, 0, -10.5, 1.15);
        crystalCluster(g, -4.5, -13.5, 0.9);
        crystalCluster(g, 4.2, -13.0, 0.8);
        heatShimmer(g, 2.5, -12.5, 3);
        lampGlow(g, -3.5, 3.0, -11.0, 1.1);
        lampGlow(g, 3.5, 3.0, -11.5, 1.0);
      }
      if (si === 1) {
        // B — THE DISCOVERY: the drill rig boring
        // into the rock wall, crystal light
        // bursting from the crack, clusters
        // around the tunnel
        drillRig(g, 0, -11.0);
        crystalCluster(g, 3.5, -13.5, 0.85);
        crystalCluster(g, -4.0, -13.0, 0.7);
        heatShimmer(g, -3.0, -12.0, 2);
        lampGlow(g, 3.0, 3.0, -11.0, 1.0);
      }
      if (si === 2) {
        // C — THE CRYSTAL FOREST: beams jutting
        // in every direction across the chamber
        crystalCluster(g, -3.0, -10.0, 1.1);
        crystalCluster(g, 2.5, -12.5, 1.0);
        giantCrystal(g, 0.5, -15.5, 0.7);
        crystalCluster(g, -5.0, -14.0, 0.8);
        crystalCluster(g, 5.0, -13.5, 0.75);
        heatShimmer(g, -2.0, -11.0, 3);
        heatShimmer(g, 3.0, -13.0, 2);
        lampGlow(g, -4.0, 3.0, -11.0, 1.0);
        lampGlow(g, 4.0, 3.0, -12.0, 1.0);
      }
      if (si === 3) {
        // D — THE SAUNA: steam everywhere, the
        // biggest heat shimmer, crystals sweating
        // in the lamplight
        giantCrystal(g, 0, -12.0, 0.9);
        crystalCluster(g, -4.0, -10.5, 0.85);
        crystalCluster(g, 3.5, -13.0, 0.8);
        heatShimmer(g, -3.0, -10.5, 4);
        heatShimmer(g, 3.0, -12.5, 4);
        heatShimmer(g, 0, -13.5, 3);
        lampGlow(g, -3.5, 2.8, -11.0, 1.2);
        lampGlow(g, 3.5, 2.8, -12.0, 1.2);
      }
      if (si === 4) {
        // E — THE 10-MINUTE LIMIT: the hero's
        // collapse ground — a big crystal, the
        // ice pack waiting, steam thin so the
        // gasping reads
        giantCrystal(g, 0, -12.0, 0.85);
        crystalCluster(g, -4.5, -13.5, 0.8);
        heatShimmer(g, 2.5, -11.5, 2);
        icePack(g, 2.6, 0, -8.6);
        lampGlow(g, -3.0, 2.8, -11.0, 1.0);
        lampGlow(g, 3.0, 2.8, -12.0, 1.0);
      }
      if (si === 5) {
        // F — THE COOLING SUIT: the scientist's
        // work ground — crystal face, ice pack,
        // cold steam, lamp light on the suit
        crystalCluster(g, 0, -13.5, 1.0);
        giantCrystal(g, -3.5, -14.0, 0.7);
        icePack(g, -2.6, 0, -9.2);
        heatShimmer(g, 2.5, -12.5, 3);
        bubbleColumn(g, -3.5, -12.0, 2);
        lampGlow(g, -3.5, 3.0, -11.0, 1.1);
        lampGlow(g, 3.5, 3.0, -12.0, 1.1);
      }
      if (si === 6) {
        // G — THE FLOOD + FAREWELL: water rising
        // over the crystals, the warm tunnel
        // mouth behind, the waving crowd
        const water = new T.Mesh(new T.PlaneGeometry(30, 44), waterM);
        water.rotation.x = -Math.PI / 2; water.position.set(0, 0.55, -20); g.add(water);
        this.bobs.push({ g: water, by: 0.55, ph: r() * 6.28, amp: 0.05, rate: 0.7 });
        giantCrystal(g, 0, -13.0, 0.9);
        crystalCluster(g, -4.0, -14.0, 0.85);
        crystalCluster(g, 4.0, -13.5, 0.8);
        bubbleColumn(g, -3.0, -12.0, 3);
        bubbleColumn(g, 3.0, -13.0, 3);
        tunnelMouth(g, 0, -28.5);
        lampGlow(g, -4.0, 3.0, -11.0, 1.0);
        lampGlow(g, 4.0, 3.0, -12.0, 1.0);
      }
    });

    // drifting dust motes in the lamplight —
    // the "glints" of this Naica story: tiny
    // pale sprites floating through the cave
    // air, visible in every shot's light
    const petT = puffTex();
    for (let i = 0; i < 12; i++) {
      const col = i % 3 === 0 ? "#ffe0b0" : i % 3 === 1 ? "#cfe0ff" : "#ffffff";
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
    // golden shots: swap in the warm golden sky dome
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
    // dust motes drift and glint in the lamplight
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
    // steam and bubbles rise and fade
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
    // crystal colours pulse gently
    for (const gm of this.glowMats) {
      gm.mat.color.copy(gm.base).multiplyScalar(1 + 0.14 * Math.sin(tt * 3 + gm.ph));
    }
    // stalactites never sway (rock is still) — the
    // sways array stays empty by design
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // flood water bobs gently, never frozen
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
