// Bawomataluo village, as one three.js scene
// for the LOMPAT BATU NIAS short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT day, and the
// 2 m STONE TOWER at the heart of the plaza —
// the anomaly itself, the jumper already
// airborne over it at frame 0, the village
// cheering below. Five village clearings
// along X: A the jump plaza (0), B the stone
// close-up (-30), C the war flashback (+30),
// D the training ground (+60), E the
// celebration (+90). Every camera looks
// roughly -Z and the cast sprites act inside
// the 3D space.
// THE TOWER IS THE STAR: stacked stone boxes
// 2.0 m tall at (cx, z -12), the top slab
// only ~0.5 m deep, front face at z -11.75.
// The jumper crosses at z -11.4, half a metre
// in front of the face — he can NEVER be
// swallowed by the tower volume. Traditional
// houses line the back at z -26..-32, the
// big Omo Sebua chief house among them;
// green hills behind at z -55..-70; palms
// sway at the set edges only.
// Tone is bright day — blue sky, layered
// clouds, green hills, warm front key so the
// characters stay bright and readable.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, ShotDef, SET_CXS, GROUND_Y } from "./story";
import { ctex, rep, rng, cloudHD, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// day sky dome: bright blue, pale at the
// horizon, deeper blue up top — never flat
const skyTexDay = () => ctex("sky_day", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.45, "#5e9bd9");
  gr.addColorStop(0.75, "#9cc3e8");
  gr.addColorStop(1, "#cfe4f7");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// stacked stone: grey blocks with dark mortar
// lines and warm speckles — the jump tower
const stoneTex = () => ctex("stoneHD", 512, 512, (g, r) => {
  g.fillStyle = "#7a7268"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 128) {
      const ox = (y / 64) % 2 === 0 ? 0 : 64;
      g.fillStyle = `rgba(${110 + r() * 40 | 0},${102 + r() * 36 | 0},${88 + r() * 30 | 0},0.9)`;
      g.fillRect(x + ox - 64, y + 3, 122, 58);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 30 | 0},${55 + r() * 28 | 0},${45 + r() * 22 | 0},${0.15 + r() * 0.25})` : `rgba(${150 + r() * 45 | 0},${140 + r() * 40 | 0},${118 + r() * 32 | 0},${0.12 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
});
// packed earth plaza: warm brown with stone
// speckles and faint slab seams — the village
// square of Bawomataluo
const earthTex = () => ctex("earthHD", 512, 512, (g, r) => {
  g.fillStyle = "#9a7a52"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${120 + r() * 40 | 0},${95 + r() * 32 | 0},${60 + r() * 24 | 0},${0.2 + r() * 0.3})` : `rgba(${170 + r() * 40 | 0},${145 + r() * 35 | 0},${105 + r() * 28 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 7, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(${105 + r() * 25 | 0},${100 + r() * 22 | 0},${88 + r() * 18 | 0},${0.35 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 6, 0, Math.PI * 2); g.fill();
  }
});
// grass: bright green with speckles — the
// village edges and hill tops
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${50 + r() * 40 | 0},${130 + r() * 50 | 0},${50 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${120 + r() * 60 | 0},${180 + r() * 40 | 0},${80 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
});
// hill green: deep green with lighter crown
// blobs and dark gaps — the Nias hills
const hillTex = () => ctex("hillHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6a2e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 40 | 0},${110 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.4})` : `rgba(${90 + r() * 60 | 0},${170 + r() * 50 | 0},${70 + r() * 40 | 0},${0.2 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 14, 0, Math.PI * 2); g.fill();
  }
});
// house wood planks: warm dark ulin wood with
// plank gaps running down the walls
const woodTex = () => ctex("woodHD", 512, 512, (g, r) => {
  g.fillStyle = "#6a4526"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 36) {
    g.fillStyle = `rgba(${95 + r() * 30 | 0},${62 + r() * 24 | 0},${32 + r() * 18 | 0},0.85)`;
    g.fillRect(x, 0, 32, 512);
    g.fillStyle = "rgba(35,20,8,0.9)";
    g.fillRect(x + 32, 0, 4, 512);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${55 + r() * 35 | 0},${36 + r() * 22 | 0},${18 + r() * 14 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 2 + r() * 8);
  }
});
// roof thatch: layered straw strokes in
// greys and browns — the steep Nias roofs
const thatchTex = () => ctex("thatchHD", 512, 512, (g, r) => {
  g.fillStyle = "#5e4c33"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 35 | 0},${58 + r() * 28 | 0},${38 + r() * 20 | 0},${0.25 + r() * 0.35})` : `rgba(${140 + r() * 45 | 0},${118 + r() * 38 | 0},${80 + r() * 28 | 0},${0.18 + r() * 0.28})`;
    const x = r() * 512, y = r() * 512;
    g.fillRect(x, y, 1 + r() * 2, 8 + r() * 18);
  }
  for (let y = 42; y < 512; y += 84) {
    g.fillStyle = "rgba(30,22,12,0.35)";
    g.fillRect(0, y, 512, 5);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; speed: number; size: number; fall: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Bubble = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number; rise: number; op: number };
type CanopySway = { g: T.Group; ph: number };
type Mist = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; speed: number; w: number };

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
  private sunDisc!: T.Sprite;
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
  private canopies: CanopySway[] = [];
  private mists: Mist[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#8a8074", { rough: 1 });
    const stoneTopM = lam2(rep(stoneTex(), 1, 1), "#968a7a", { rough: 1 });
    const earthM = lam2(rep(earthTex(), 10, 10), "#a37f52", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 14, 14), "#4a8a3a", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 1), "#7a5230", { rough: 0.9 });
    const woodDarkM = lam2(null, "#4a3018", { rough: 0.95 });
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#6a5638", { rough: 1 });
    const hillM = lam2(rep(hillTex(), 3, 3), "#2f6a2e", { rough: 1 });
    const hillTopM = lam2(null, "#5f9a52", { rough: 1 });
    const leafM = lam2(null, "#2f7a2e", { rough: 1 });
    const trunkM = lam2(null, "#5a4030", { rough: 1 });
    const bambooM = lam2(null, "#7a8a3a", { rough: 0.8 });
    // Day palette: blue sky, packed-earth plaza,
    // grey stacked stone, dark wood + thatch
    // houses, green hills, white clouds
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; day texture)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // the sun: a warm disc high in the sky
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#fff2c8", transparent: true, depthWrite: false, opacity: 0.95, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(22, 22, 1);
      this.sunDisc.position.set(55, 68, -140);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }

    // lights — warm FRONT key (day preset az 150 / el 34)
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
    this.rim = new T.DirectionalLight(0x9fc8ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    // soft warm bounce riding the trio — a
    // gentle fill so faces never go flat
    this.bounce = new T.PointLight(0xfff0d0, 3, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; ms.castShadow = true; parent.add(ms); return ms;
    };
    // THE STONE TOWER: three stacked stone
    // boxes, 2.0 m tall in total — a wide base
    // (2.0 x 1.2), a mid box (1.6 x 0.95) and
    // the thin TOP slab (1.2 wide, only 0.5
    // deep — the real top is 40 cm thick).
    // Tiny per-box offsets sell the hand-
    // stacked look. Optional sharpened bamboo
    // spikes on top (the war flashback set).
    const tower = (parent: THREE.Object3D, z: number, spikes: boolean) => {
      const g = new T.Group(); g.position.set(0, 0, z); parent.add(g);
      box(stoneM, 2.0, 0.7, 1.2, 0.03, 0.35, 0, g);
      box(stoneM, 1.6, 0.7, 0.95, -0.04, 1.05, -0.02, g);
      box(stoneTopM, 1.2, 0.6, 0.5, 0.02, 1.7, -0.05, g);
      // loose side stones at the base
      box(stoneM, 0.5, 0.3, 0.5, -1.35, 0.15, 0.3, g);
      box(stoneM, 0.4, 0.22, 0.4, 1.3, 0.11, 0.42, g);
      if (spikes) {
        for (let i = 0; i < 5; i++) {
          const sp = new T.Mesh(new T.ConeGeometry(0.045, 0.55, 6), bambooM);
          sp.position.set(-0.44 + i * 0.22, 2.24, -0.05);
          sp.rotation.z = (r() - 0.5) * 0.14;
          sp.castShadow = true; g.add(sp);
        }
      }
      return g;
    };
    // THE TAKEOFF STONE: the small stepping
    // stone beside the tower (0.9, z -9.2)
    const takeoff = (parent: THREE.Object3D) => {
      box(stoneM, 0.55, 0.25, 0.55, 0.9, 0.125, -9.2, parent);
    };
    // THE RUNWAY: a lighter stone-slab strip
    // down the plaza axis, from the crowd to
    // the takeoff stone
    const runway = (parent: THREE.Object3D) => {
      const m = new T.Mesh(new T.BoxGeometry(2.4, 0.05, 7.6), stoneTopM);
      m.position.set(0, 0.025, -5.4); m.receiveShadow = true; parent.add(m);
    };
    // A NIAS HOUSE (Omo Hada): stilts, a dark
    // wood body and the tall steep saddle roof
    // of thatch. `big` builds the Omo Sebua
    // chief house at ~1.7x scale.
    const house = (parent: THREE.Object3D, x: number, z: number, s: number, big: boolean) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const W = big ? 4.6 : 3.4, D = big ? 5.2 : 4.0, BH = big ? 2.2 : 1.7, RH = big ? 4.4 : 3.1;
      for (const px of [-W / 2 + 0.3, W / 2 - 0.3]) for (const pz of [-D / 2 + 0.3, D / 2 - 0.3]) {
        box(woodDarkM, 0.22, 0.7, 0.22, px, 0.35, pz, g);
      }
      box(woodM, W, BH, D, 0, 0.7 + BH / 2, 0, g);
      // the roof: a triangular prism (extruded
      // gable) overhanging the body
      const shape = new T.Shape();
      shape.moveTo(-W / 2 - 0.5, 0); shape.lineTo(W / 2 + 0.5, 0); shape.lineTo(0, RH); shape.closePath();
      const roofGeo = new T.ExtrudeGeometry(shape, { depth: D + 0.9, bevelEnabled: false });
      const roof = new T.Mesh(roofGeo, thatchM);
      roof.position.set(0, 0.7 + BH, -(D + 0.9) / 2);
      roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
      // ridge beam along the top
      box(woodDarkM, 0.18, 0.18, D + 1.1, 0, 0.7 + BH + RH - 0.05, 0, g);
      return g;
    };
    // PALM: a leaning trunk of stacked segments
    // with a star of drooping fronds — the
    // fronds sway gently the whole episode
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      let px = 0;
      for (let k = 0; k < 3; k++) {
        const seg = new T.Mesh(new T.CylinderGeometry(0.13 - k * 0.02, 0.16 - k * 0.02, 1.3, 7), trunkM);
        px += k * 0.14;
        seg.position.set(px, 0.65 + k * 1.22, 0); seg.rotation.z = -0.1;
        seg.castShadow = true; g.add(seg);
      }
      const fronds = new T.Group(); fronds.position.set(px + 0.28, 3.95, 0); g.add(fronds);
      for (let k = 0; k < 7; k++) {
        const fr = new T.Mesh(new T.ConeGeometry(0.3, 2.4, 5), leafM);
        const a = (k / 7) * Math.PI * 2;
        fr.position.set(Math.cos(a) * 0.85, -0.25, Math.sin(a) * 0.85);
        fr.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15);
        fr.castShadow = true; fronds.add(fr);
      }
      this.canopies.push({ g: fronds, ph: r() * 6.28 });
      return g;
    };
    // HILL: a big green cone with a lighter
    // crown — the Nias hills behind the village
    const hill = (parent: THREE.Object3D, x: number, z: number, br: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(br, h, 16), hillM);
      cone.position.set(0, h / 2, 0);
      cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
      const crown = new T.Mesh(new T.ConeGeometry(br * 0.42, h * 0.4, 16), hillTopM);
      crown.position.set(0, h * 0.8, 0);
      crown.castShadow = true; g.add(crown);
      return g;
    };
    // GRASS TUFT: a low star of green cones at
    // the plaza edges
    const tuft = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      for (let k = 0; k < 6; k++) {
        const f = new T.Mesh(new T.ConeGeometry(0.24, 0.8, 5), leafM);
        f.position.set(Math.cos(k * 1.05) * 0.22, 0.28, Math.sin(k * 1.05) * 0.22);
        f.rotation.z = Math.cos(k * 1.05) * 0.7; f.rotation.x = -Math.sin(k * 1.05) * 0.7;
        f.castShadow = true; g.add(f);
      }
      return g;
    };
    // PALISADE (war set): a row of upright logs
    // behind the tower, with a GAP at the jump
    // corridor (|x| < 3) so the leap reads
    const palisade = (parent: THREE.Object3D) => {
      const g = new T.Group(); g.position.set(0, 0, -15.5); parent.add(g);
      for (let x = -9; x <= 9; x += 0.55) {
        if (Math.abs(x) < 3.0) continue;
        const log = new T.Mesh(new T.CylinderGeometry(0.13, 0.15, 2.3 + (r() - 0.5) * 0.3, 6), trunkM);
        log.position.set(x, 1.1, 0); log.castShadow = true; g.add(log);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 18, 6), trunkM);
      rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.7, 0.18); g.add(rail);
      return g;
    };
    // DUST: a soft tan puff sprite drifting
    // low over the plaza, looping
    const dustT = puffTex();
    const dust = (parent: THREE.Object3D, x: number, y: number, z: number, s: number) => {
      const mat = new T.SpriteMaterial({ map: dustT, color: "#e2d2ac", transparent: true, depthWrite: false, opacity: 0.13 });
      const sp = new T.Sprite(mat);
      sp.scale.set(s, s * 0.35, 1);
      sp.position.set(x, y, z);
      parent.add(sp);
      this.mists.push({ s: sp, mat, bx: x, by: y, bz: z, ph: r() * 6.28, speed: rr2(0.15, 0.35), w: s });
      return sp;
    };
    // DRIFTING LEAF: a small green leaf sprite
    // floating down through the sunlight, looping
    const leafT = puffTex();
    const leaf = (parent: THREE.Object3D, x: number, y: number, z: number, s: number, fallH: number) => {
      const mat = new T.SpriteMaterial({ map: leafT, color: "#3a8a3a", transparent: true, depthWrite: false, opacity: 0.8 });
      const sp = new T.Sprite(mat);
      sp.scale.set(s, s * 0.7, 1);
      sp.position.set(x, y, z);
      parent.add(sp);
      this.leaves.push({ s: sp, mat, bx: x, by: y, bz: z, ph: r() * 6.28, speed: rr2(0.3, 0.6), size: s, fall: fallH });
      return sp;
    };
    // sets — one village clearing per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // THE GRASS FIELD under everything
      const field = new T.Mesh(new T.PlaneGeometry(70, 90), grassM);
      field.rotation.x = -Math.PI / 2; field.position.set(0, -0.02, -14);
      field.receiveShadow = true; g.add(field);
      // THE PLAZA: a packed-earth disc the
      // village gathers on (radius 15)
      const plaza = new T.Mesh(new T.CircleGeometry(15, 28), earthM);
      plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0, -8);
      plaza.receiveShadow = true; g.add(plaza);
      if (si === 3) {
        // TRAINING GROUND: the big tower looms
        // FAR behind (z -17); in front, the low
        // practice stack (0.8 m) + the rope
        tower(g, -17, false);
        box(stoneM, 1.1, 0.4, 0.8, 0.1, 0.2, -10.5, g);
        box(stoneTopM, 0.9, 0.4, 0.6, 0.05, 0.6, -10.5, g);
        // rope posts at x -3.4 / -1.4, z -8.5
        box(woodDarkM, 0.09, 0.62, 0.09, -3.4, 0.31, -8.5, g);
        box(woodDarkM, 0.09, 0.62, 0.09, -1.4, 0.31, -8.5, g);
        const rope = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 2.0, 5), bambooM);
        rope.rotation.z = Math.PI / 2; rope.position.set(-2.4, 0.52, -8.5); g.add(rope);
      } else {
        // THE STONE TOWER + takeoff + runway
        tower(g, -12, si === 2);
        takeoff(g);
        runway(g);
        if (si === 2) palisade(g);
      }
      // the houses along the back of the plaza
      house(g, -8.5, -27, 1, false);
      house(g, -5.0, -30, 1.1, false);
      house(g, 9.5, -27.5, 1, false);
      if (si === 0 || si === 4) house(g, 17, -30, 1.15, true); // the Omo Sebua
      if (si === 0 || si === 4) house(g, -17.5, -30, 1.05, false);
      // Nias hills towering behind the village
      hill(g, -26, -64, 15, 26);
      hill(g, 26, -68, 17, 30);
      hill(g, 0, -74, 19, 24);
      // palms at the set edges only, never in
      // the actor corridor
      palm(g, -12.5, -10, 1.05);
      palm(g, 13, -11, 0.9);
      palm(g, -14, -20, 1.15);
      palm(g, 15, -21, 1.0);
      // grass tufts at the plaza rim
      for (let i = 0; i < 10; i++) {
        const a = r() * Math.PI * 2, rad = 12.5 + r() * 3.5;
        tuft(g, Math.cos(a) * rad, 0, -8 - Math.abs(Math.sin(a)) * rad * 0.7, 0.8 + r() * 0.9);
      }
      // dust drifting low over the plaza
      for (let i = 0; i < 4; i++) {
        dust(g, (r() < 0.5 ? -1 : 1) * (5 + r() * 5), 0.5 + r() * 0.7, -6 - r() * 8, 5 + r() * 4);
      }
      // drifting leaves in the sunlight
      for (let i = 0; i < 8; i++) {
        leaf(g, (r() - 0.5) * 22, 1 + r() * 7, -13 + r() * 14, 0.22 + r() * 0.2, 8 + i * 0.7);
      }
    });

    // drifting day clouds — white, layered, so
    // the sky is never flat
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    const cloudGoldT = cloudHD(23, CLOUD_GOLD);
    for (let i = 0; i < 8; i++) {
      const gold = i % 4 === 0;
      const sm = new T.SpriteMaterial({ map: gold ? cloudGoldT : cloudDayT, transparent: true, depthWrite: false, opacity: 0.55, color: "#ffffff" });
      const s = new T.Sprite(sm);
      const w = rr2(18, 34);
      s.scale.set(w, w * 0.5, 1);
      s.position.set(rr2(-60, 220), rr2(20, 36), rr2(-48, -30));
      this.group.add(s);
      this.clouds.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.25, 0.6), w });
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
    // day sky dome (single texture for all shots)
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    if (skyMat.map !== this.skyDayTex) { skyMat.map = this.skyDayTex; skyMat.needsUpdate = true; }
    // the sun disc rides the camera so the dome never runs out
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(55, 68, -140));
    // a soft warm bounce rides the current set's cast
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = 3 * flick;
    this.bounce.color.set("#fff0d0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift slowly across the blue sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.35 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.5, 1);
    }
    // THE PALM FRONDS SWAY in the wind the
    // whole episode — the tower never moves
    for (const cp of this.canopies) {
      cp.g.rotation.z = 0.02 * Math.sin(tt * 0.9 + cp.ph);
      cp.g.rotation.x = 0.013 * Math.sin(tt * 0.7 + cp.ph);
    }
    // the plaza dust drifts and breathes
    for (const mi of this.mists) {
      mi.s.position.x = mi.bx + Math.sin(tt * mi.speed + mi.ph) * 1.6;
      mi.mat.opacity = 0.10 + 0.05 * Math.sin(tt * 0.4 + mi.ph);
    }
    // leaves drift down and loop forever
    for (const fl of this.leaves) {
      const pr = ((tt * fl.speed + fl.ph) % fl.fall) / fl.fall;
      fl.s.position.y = fl.by + 6 - pr * 9;
      fl.s.position.x = fl.bx + Math.sin(tt * 0.6 + fl.ph) * 0.5 + pr * 1.2;
      fl.mat.opacity = 0.8 * (1 - pr * 0.4);
    }
    // bobbing props (none in this episode — kept for the house API)
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    // drifting props glide across their sets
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
