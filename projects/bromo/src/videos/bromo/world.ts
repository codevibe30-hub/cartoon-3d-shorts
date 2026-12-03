// Bromo, as one three.js scene
// for the BROMO short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT volcanic morning, and
// a GIANT smoking crater filling the frame —
// the anomaly itself.
// Eight outdoor sets along X over Bromo: A
// the smoking crater hook (0), B the Sea of
// Sand (-30), C the eruption (+30), D the
// 2004 crater rim (+60), E the dawn climb
// (+90), F the Kasada offering (+120), G the
// sulfur steps (+150), H the Penanjakan
// sunrise (+180).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// The volcano is lit DAY: graded blue sky +
// layered drifting clouds, grey volcanic sand
// with speckle and ripples, warm front key
// (az 150 / el 34), golden hour for the dawn
// climb and the sunrise punchline. NO square
// plane ever reads as a floating rectangle:
// every prop is a full 3D volume — never a
// bare vertical plane.
// Tone is bright volcanic morning — warm sun,
// cool shadows, smoke always rising.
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

// sky dome texture: a SATURATED blue
// (the pale preset colours wash out to white
// on camera — the Bengkala pale-sky defect — so
// the stops are forced deep blue here)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#1e63c8"), 0.8), hor = untone(Lp.sky).lerp(new THREE.Color("#8ab8e8"), 0.7);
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
// golden sky: warm golden-hour, so shots 5+8 read as real
// golden hour, not a blue day
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a4a72");
  gr.addColorStop(0.55, "#c98a7a");
  gr.addColorStop(0.78, "#ffd08a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// volcanic sand: grey ash speckle with darker patches
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a8178"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${90 + r() * 40 | 0},${84 + r() * 36 | 0},${76 + r() * 32 | 0},${0.12 + r() * 0.25})` : `rgba(${150 + r() * 45 | 0},${142 + r() * 40 | 0},${130 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // darker ash patches
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(70,64,58,${0.08 + r() * 0.14})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 12 + r() * 34, 0, Math.PI * 2); g.fill();
  }
  // sand ripples: short pale strokes
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(190,180,168,${0.15 + r() * 0.2})`; g.lineWidth = 1 + r() * 1.5;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + r() * 22, y + (r() - 0.5) * 6); g.stroke();
  }
});
// cone rock: dark grey-brown volcanic speckle
const rockTex = () => ctex("rockHD", 512, 512, (g, r) => {
  g.fillStyle = "#6a6258"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 45 | 0},${64 + r() * 40 | 0},${56 + r() * 35 | 0},${0.12 + r() * 0.25})` : `rgba(${130 + r() * 45 | 0},${120 + r() * 40 | 0},${105 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // cracks: dark short strokes
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(38,32,26,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke();
  }
  // pale ash flecks
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${195 + r() * 30 | 0},${185 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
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
type Bubble = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number; rise: number; op: number };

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
  private glowMats: { mat: T.MeshBasicMaterial; base: T.Color; ph: number }[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const sandM = lam2(rep(sandTex(), 6, 6), "#9a9186", { rough: 1 });
    const rockM = lam2(rep(rockTex(), 4, 4), "#7a7268", { rough: 1 });
    const rockDarkM = lam2(rep(rockTex(), 4, 4), "#544c44", { rough: 1 });
    const coneM = lam2(rep(rockTex(), 3, 3), "#6e655c", { rough: 1 });
    const ashM = new T.MeshLambertMaterial({ color: "#2e2a26" });
    const templeM = lam2(rep(rockTex(), 2, 2), "#33322f", { rough: 1 });
    const concreteM = lam2(null, "#9a938a", { rough: 0.9 });
    const steelM = lam2(null, "#8a8a92", { rough: 0.4 });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const grassM = lam2(null, "#c9a85c", { rough: 1 });
    const ridgeM = lam2(rep(rockTex(), 5, 2), "#5d6a58", { rough: 1 });
    // Bromo palette: grey sand, dark cone rock,
    // warm sun, blue sky, golden dawn; smoke
    // pale grey, embers orange, sulfur yellow
    const smokeM = (col: string, op: number) => new T.SpriteMaterial({ map: puffTex(), color: col, transparent: true, depthWrite: false, opacity: op });
    const emberM = new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.1, 0.25) });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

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
    this.rim = new T.DirectionalLight(0x9fd4ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffe0b0, 8, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };
    // THE VOLCANO CONE: a truncated cone with a
    // dark crater bowl on top — the mountain
    // itself, in every set. Base radius 7.5,
    // top radius 2.2, height 8, centre z -15.
    const volcanoCone = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const cone = new T.Mesh(new T.CylinderGeometry(2.2, 7.5, 8, 14), coneM);
      cone.position.set(0, 4, 0); cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
      // crater rim ring: a torus of rock at the top
      const rimRing = new T.Mesh(new T.TorusGeometry(2.1, 0.35, 8, 16), rockDarkM);
      rimRing.rotation.x = Math.PI / 2; rimRing.position.set(0, 8.0, 0); rimRing.castShadow = true; g.add(rimRing);
      // the crater bowl: a dark disc sunk just below the rim
      const bowl = new T.Mesh(new T.CylinderGeometry(2.0, 1.2, 0.9, 14), ashM);
      bowl.position.set(0, 7.6, 0); g.add(bowl);
      // glowing vent: a small ember-orange disc deep in the bowl
      const vent = new T.Mesh(new T.CircleGeometry(0.7, 12), emberM.clone());
      vent.rotation.x = -Math.PI / 2; vent.position.set(0, 7.85, 0); g.add(vent);
      this.glowMats.push({ mat: vent.material as T.MeshBasicMaterial, base: (vent.material as T.MeshBasicMaterial).color.clone(), ph: r() * 6.28 });
      return g;
    };
    // THE STEPS: the 250-step concrete stairway
    // up the cone's front slope — 12 visible
    // steps hugging the slope from the sand to
    // the rim. A full 3D volume, never a plane.
    const steps = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 12; i++) {
        const y = 0.35 + i * 0.65;
        const zz = -7.58 - i * 0.48;
        const st = box(concreteM, 2.6, 0.7, 0.75, 0, y, zz, g);
        st.castShadow = true;
      }
      // side rails: two thin posts + rope along the stair
      for (const px of [-1.5, 1.5]) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 8.4, 6), steelM);
        rail.position.set(px, 4.4, -10.2); rail.rotation.x = 0.72; g.add(rail);
      }
      return g;
    };
    // THE TEMPLE: Pura Luhur Poten — black
    // volcanic stone, three tiered roofs, at the
    // cone's foot. A full 3D volume.
    const temple = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      box(templeM, 3.4, 0.8, 2.4, 0, 0.4, 0, g);
      box(templeM, 2.6, 0.7, 1.8, 0, 1.15, 0, g);
      box(templeM, 1.8, 0.6, 1.2, 0, 1.8, 0, g);
      box(templeM, 3.8, 0.18, 2.8, 0, 0.88, 0, g);
      box(templeM, 3.0, 0.18, 2.2, 0, 1.58, 0, g);
      box(templeM, 2.2, 0.18, 1.6, 0, 2.18, 0, g);
      for (const px of [-2.0, 2.0]) box(templeM, 0.4, 1.6, 0.4, px, 0.8, 1.4, g);
      return g;
    };
    // A JEEP: the Bromo tour jeep — body + cabin
    // + four wheels, a full 3D volume. The
    // driving one rides the drivers[] array.
    const jeep = (parent: THREE.Object3D, x: number, z: number, col: string, drive = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const paint = lam2(null, col, { rough: 0.5 });
      const body = box(paint, 2.4, 0.8, 1.3, 0, 0.62, 0, g);
      body.castShadow = true;
      box(paint, 1.3, 0.75, 1.2, -0.2, 1.35, 0, g);
      const glass = new T.Mesh(new T.BoxGeometry(0.08, 0.5, 1.1), new T.MeshLambertMaterial({ color: "#b8d8e8" }));
      glass.position.set(0.5, 1.35, 0); g.add(glass);
      for (const [wx, wz] of [[-0.85, 0.62], [0.85, 0.62], [-0.85, -0.62], [0.85, -0.62]] as const) {
        const wh = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.26, 10), darkM);
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.36, wz); wh.castShadow = true; g.add(wh);
      }
      if (drive) this.drivers.push({ g, bx: x, mode: "drive", span: 16, speed: 1.1, ph: r() * 6.28 });
      return g;
    };
    // THE CALDERA RIDGE: a long low vegetated
    // ridge behind the sets — flattened spheres,
    // so the horizon is never a flat line.
    const ridge = (parent: THREE.Object3D, x: number, z: number, w: number, h: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 3; i++) {
        const m = new T.Mesh(new T.SphereGeometry(w / 3, 12, 8), ridgeM);
        m.scale.set(1.4, h / (w / 3) * 0.55, 0.5);
        m.position.set((i - 1) * w / 2.4, 0, (i % 2) * -1.2);
        m.castShadow = true; g.add(m);
      }
      return g;
    };
    // SEMERU: the distant cone south of Bromo —
    // taller, bluer, smoking, only in the
    // sunrise set.
    const semeru = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.CylinderGeometry(1.2, 5.0, 12, 12), lam2(rep(rockTex(), 3, 3), "#5a5e6e", { rough: 1 }));
      cone.position.set(0, 6, 0); cone.castShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(1.25, 1.2, 12), ashM);
      cap.position.set(0, 12.4, 0); g.add(cap);
      return g;
    };
    // THE FLAG BARRIER: warning posts + rope +
    // red flag at the crater rim — the 2004 set.
    const flagBarrier = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (const px of [-1.6, 1.6]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.2, 6), steelM);
        post.position.set(px, 0.6, 0); post.castShadow = true; g.add(post);
      }
      const rope = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 3.2, 6), new T.MeshLambertMaterial({ color: "#d8c040" }));
      rope.rotation.z = Math.PI / 2; rope.position.set(0, 1.05, 0); g.add(rope);
      const flag = box(new T.MeshLambertMaterial({ color: "#d83a2a" }), 0.55, 0.35, 0.04, -1.6, 1.35, 0, g);
      flag.castShadow = true;
      return g;
    };
    // FLOWERS: a small tribute of coloured
    // blooms at the rim edge — the 2004 set.
    const flowers = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cols = ["#e86a9e", "#ffd23a", "#f7f5ef", "#e86a9e", "#ffd23a"];
      cols.forEach((c, i) => {
        const f = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshLambertMaterial({ color: c }));
        f.position.set(-0.4 + i * 0.22, 0.08, (i % 2) * 0.12); g.add(f);
      });
      return g;
    };
    // OFFERINGS: small baskets of fruit and
    // flowers at the rim — the Kasada set.
    const offerings = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cols = ["#e8722a", "#ffd23a", "#3ab86a"];
      for (let i = 0; i < 3; i++) {
        const bx = -1.2 + i * 1.2;
        const basket = new T.Mesh(new T.CylinderGeometry(0.28, 0.22, 0.22, 10), lam2(null, "#8a6a42", { rough: 1 }));
        basket.position.set(bx, 0.11, 0); basket.castShadow = true; g.add(basket);
        for (let j = 0; j < 3; j++) {
          const fr = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshLambertMaterial({ color: cols[(i + j) % 3] }));
          fr.position.set(bx - 0.1 + j * 0.1, 0.28, (j % 2) * 0.1 - 0.05); g.add(fr);
        }
      }
      return g;
    };
    // DRY GRASS: small yellow tufts at the sand
    // edges — the only vegetation on the plain.
    const grassTuft = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 3; i++) {
        const blade = new T.Mesh(new T.ConeGeometry(0.09, 0.55 + r() * 0.2, 5), grassM);
        blade.position.set((r() - 0.5) * 0.3, 0.28, (r() - 0.5) * 0.3);
        blade.rotation.z = (r() - 0.5) * 0.4; blade.castShadow = true; g.add(blade);
      }
      return g;
    };
    // SMOKE PLUME: sprites rising from the
    // crater and fading — children of the SET
    // group, positions in set-local coords so
    // update() stays correct (the nested-group steam
    // bug: nested-group offsets double-counted).
    const plume = (parent: THREE.Object3D, x: number, z: number, n: number, col: string, op: number, size0: number, rise: number, baseY = 8.6) => {
      for (let i = 0; i < n; i++) {
        const sm = new T.SpriteMaterial({ map: puffTex(), color: col, transparent: true, depthWrite: false, opacity: op });
        const s = new T.Sprite(sm);
        const sz = rr2(size0 * 0.7, size0 * 1.3);
        s.scale.set(sz, sz, 1);
        s.position.set(x + (r() - 0.5) * 1.6, baseY + i * 0.7, z + (r() - 0.5) * 1.6);
        parent.add(s);
        this.bubbles.push({ s, bx: s.position.x, by: baseY, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.14, 0.3), size: sz, rise, op });
      }
    };
    // EMBERS: orange sparks bursting from the
    // crater in the eruption set — fast risers.
    const embers = (parent: THREE.Object3D, x: number, z: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const sm = new T.SpriteMaterial({ map: puffTex(), color: "#ff9a3c", transparent: true, depthWrite: false, opacity: 0.85 });
        const s = new T.Sprite(sm);
        const sz = rr2(0.3, 0.6);
        s.scale.set(sz, sz, 1);
        s.position.set(x + (r() - 0.5) * 2.0, 8.6 + i * 0.5, z + (r() - 0.5) * 2.0);
        parent.add(s);
        this.bubbles.push({ s, bx: s.position.x, by: 8.6, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.5, 0.85), size: sz, rise: 9, op: 0.85 });
      }
    };

    // sets — one outdoor Bromo set per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // grey sand floor
      const ground = new T.Mesh(new T.PlaneGeometry(30, 50), sandM);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -16);
      ground.receiveShadow = true; g.add(ground);
      // caldera ridge behind, so the horizon is layered
      ridge(g, -6, -28, 18, 5);
      ridge(g, 7, -30, 16, 4);
      // the volcano itself — every set
      volcanoCone(g, 0, -15, 1);
      // boulders at the sand edges
      for (const [bx, bz, br] of [[-8, -8, 1.4], [8.5, -9, 1.1], [-10, -18, 1.8], [10, -20, 1.5], [-6, -27, 1.2]] as const) {
        const b = new T.Mesh(new T.SphereGeometry(br, 10, 8), rockDarkM);
        b.scale.set(1.3, 0.6, 1.0); b.position.set(bx, 0.2, bz); b.castShadow = true; g.add(b);
      }
      // dry grass tufts at the edges
      grassTuft(g, -9.5, -6.5);
      grassTuft(g, 9.8, -7.0);
      grassTuft(g, -11, -14);
      grassTuft(g, 11, -15);
      if (si === 0) {
        // A — THE SMOKING CRATER HOOK: the HUGE
        // cone + a strong ash plume already
        // rising, embers glinting — never in
        // the trio corridor
        plume(g, 0, -15, 6, "#b8b8bc", 0.55, 2.2, 9);
        embers(g, 0, -15, 3);
      }
      if (si === 1) {
        // B — THE SEA OF SAND: the temple at
        // the cone's foot, jeeps on the plain —
        // one parked, one driving across
        temple(g, -6.5, -12);
        jeep(g, 4.5, -9.5, "#c23a2a", false);
        const dj = jeep(g, -4.0, -10.5, "#3a7a4a", true);
        dj.position.z = -10.5;
        plume(g, 0, -15, 4, "#c8c8cc", 0.45, 1.8, 8);
      }
      if (si === 2) {
        // C — THE ERUPTION: a huge dark ash
        // burst + embers flying from the crater
        plume(g, 0, -15, 7, "#5a5650", 0.7, 2.8, 11);
        embers(g, 0, -15, 8);
        plume(g, 0, -15, 3, "#8a8680", 0.5, 2.0, 10);
      }
      if (si === 3) {
        // D — THE 2004 RIM: the warning barrier
        // + flower tribute at the rim's foot,
        // the steps climbing behind
        steps(g, 0, 0);
        flagBarrier(g, 0, -9.6);
        flowers(g, 0.6, -9.9);
        plume(g, 0, -15, 4, "#b8b8bc", 0.5, 1.9, 8);
      }
      if (si === 4) {
        // E — THE DAWN CLIMB: the stairway in
        // golden light, the crowd climbing
        steps(g, 0, 0);
        plume(g, 0, -15, 4, "#d8c8b8", 0.45, 1.8, 8);
      }
      if (si === 5) {
        // F — THE KASADA: offerings at the rim,
        // the steps behind, smoke curling
        steps(g, 0, 0);
        offerings(g, 0, -9.4);
        plume(g, 0, -15, 5, "#c8c8cc", 0.5, 2.0, 9);
      }
      if (si === 6) {
        // G — THE SULFUR STEPS: yellow-white
        // sulfur smoke drifting low over the
        // stairs the hero climbs
        steps(g, 0, 0);
        plume(g, 0, -10.5, 5, "#e8dd9a", 0.5, 1.4, 5, 1.2);
        plume(g, 0, -15, 4, "#b8b8bc", 0.5, 1.9, 8);
      }
      if (si === 7) {
        // H — THE SUNRISE: Semeru in the
        // distance, the ridge glowing, the
        // crowd waving at the viewpoint
        semeru(g, 10, -27);
        plume(g, 0, -15, 5, "#e8c8a8", 0.5, 2.0, 9);
        plume(g, 10, -27, 3, "#c8c8cc", 0.45, 1.8, 8, 12.6);
      }
    });

    // drifting clouds — the sky is never flat:
    // layered cumulus sprites across all sets,
    // day-white and gold for the golden shots
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    const cloudGoldT = cloudHD(23, CLOUD_GOLD);
    for (let i = 0; i < 12; i++) {
      const gold = i % 3 === 0;
      const sm = new T.SpriteMaterial({ map: gold ? cloudGoldT : cloudDayT, transparent: true, depthWrite: false, opacity: 0.95 });
      const s = new T.Sprite(sm);
      const w = rr2(16, 30);
      s.scale.set(w, w * 0.5, 1);
      s.position.set(rr2(-60, 220), rr2(16, 28), rr2(-48, -30));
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
    // clouds drift slowly across the sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.35 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.5, 1);
    }
    // smoke and embers rise and fade (sprites are
    // children of their SET group, positions in
    // set-local coords — no double-counting)
    for (const sm of this.bubbles) {
      const cyc = (tt * sm.speed + sm.ph * 0.13) % 1;
      sm.s.position.set(
        sm.bx + Math.sin(tt * 0.3 + sm.ph) * 0.5 + cyc * 1.5,
        sm.by + cyc * sm.rise,
        sm.bz + Math.cos(tt * 0.25 + sm.ph) * 0.4,
      );
      (sm.s.material as T.SpriteMaterial).opacity = sm.op * Math.sin(Math.PI * Math.min(1, cyc * 1.05 + 0.05));
      const sc2 = sm.size * (1 + cyc * 1.6);
      sm.s.scale.set(sc2, sc2, 1);
    }
    // the crater vent glows and pulses
    for (const gm of this.glowMats) {
      gm.mat.color.copy(gm.base).multiplyScalar(1 + 0.14 * Math.sin(tt * 3 + gm.ph));
    }
    // grass never sways as a group (tufts are static cones) — the
    // sways array stays empty by design
    for (const sw of this.sways) {
      sw.g.rotation.z = Math.sin(tt * 0.7 + sw.ph) * sw.amp;
      sw.g.rotation.x = Math.cos(tt * 0.55 + sw.ph) * sw.amp * 0.6;
    }
    // flood water bobs gently, never frozen — unused here
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    // the tour jeep drives across the Sea of Sand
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
