// Natron, as one three.js scene
// for the NATRON short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT Rift Valley day, and
// a GIANT blood-red lake filling the frame —
// the anomaly itself.
// Eight outdoor sets along X over Natron: A
// the red lake hook (0), B the red expanse
// (-30), C the calcified birds (+30), D the
// photographer (+60), E the flamingo flock
// (+90), F the mud nests (+120), G the tough
// legs (+150), H the flamingo sunrise (+180).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// THE LAKE IS FLAT: a red water plane at
// y 0.02 (z -9 to -32) — it can never hide
// a character. The trio always stand on the
// white soda-crust shore at z -6..-8.15, IN
// FRONT of the water edge. Flamingos wade IN
// the lake at z -10..-14, clear of the trio
// corridor. Ol Doinyo Lengai's cone stands far
// behind at z -28. NO square plane ever reads
// as a floating rectangle: every prop is a
// full 3D volume — never a bare vertical plane.
// Tone is bright Rift Valley day — warm sun,
// cool shadows, red water shimmering.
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
// golden sky: warm golden-hour, so shot 8 reads
// as real golden hour, not a blue day
const skyTexGolden = () => ctex("sky_golden", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#5a4a72");
  gr.addColorStop(0.55, "#c98a7a");
  gr.addColorStop(0.78, "#ffd08a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// soda crust: white salt flat with pink
// patches, grey cracks and red speckles
const crustTex = () => ctex("crustHD", 512, 512, (g, r) => {
  g.fillStyle = "#efe9dc"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${210 + r() * 35 | 0},${198 + r() * 30 | 0},${180 + r() * 28 | 0},${0.12 + r() * 0.25})` : `rgba(${245 + r() * 10 | 0},${240 + r() * 12 | 0},${228 + r() * 14 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // pink soda patches
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(${225 + r() * 25 | 0},${165 + r() * 30 | 0},${150 + r() * 25 | 0},${0.10 + r() * 0.16})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 30, 0, Math.PI * 2); g.fill();
  }
  // cracks: dark short strokes
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(120,105,90,${0.2 + r() * 0.25})`; g.lineWidth = 1 + r() * 1.5;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 46, y + (r() - 0.5) * 46); g.stroke();
  }
  // red speckles near the water
  for (let i = 0; i < 50; i++) {
    g.fillStyle = `rgba(${190 + r() * 40 | 0},${70 + r() * 30 | 0},${50 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// red lake water: blood-red with darker
// swirls, lighter orange patches, white salt
// streaks — the anomaly itself
const lakeTex = () => {
  const t = ctex("lakeHD", 512, 512, (g, r) => {
    g.fillStyle = "#b83226"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${150 + r() * 40 | 0},${28 + r() * 22 | 0},${22 + r() * 18 | 0},${0.14 + r() * 0.2})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 14 + r() * 42, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 30; i++) {
      g.fillStyle = `rgba(${225 + r() * 25 | 0},${95 + r() * 30 | 0},${55 + r() * 25 | 0},${0.10 + r() * 0.16})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 34, 0, Math.PI * 2); g.fill();
    }
    // white salt streaks
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(242,232,220,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 2;
      const x = r() * 512, y = r() * 512;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 + r() * 30, y + (r() - 0.5) * 8); g.stroke();
    }
    // ripple rings
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(255,180,150,${0.10 + r() * 0.18})`; g.lineWidth = 1 + r();
      g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 14, 0, Math.PI * 2); g.stroke();
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};
// cone rock: dark grey-brown volcanic speckle
const rockTex = () => ctex("rockHD", 512, 512, (g, r) => {
  g.fillStyle = "#6a6258"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 45 | 0},${64 + r() * 40 | 0},${56 + r() * 35 | 0},${0.12 + r() * 0.25})` : `rgba(${130 + r() * 45 | 0},${120 + r() * 40 | 0},${105 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(38,32,26,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke();
  }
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
  private lakeTex!: T.Texture;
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
    const crustM = lam2(rep(crustTex(), 6, 6), "#efe9dc", { rough: 1 });
    const lakeM = lam2(rep((this.lakeTex = lakeTex()), 3, 3), "#c8352a", { rough: 0.35 });
    const rockM = lam2(rep(rockTex(), 4, 4), "#7a7268", { rough: 1 });
    const rockDarkM = lam2(rep(rockTex(), 4, 4), "#544c44", { rough: 1 });
    const lengaiM = lam2(rep(rockTex(), 3, 3), "#6e5a4c", { rough: 1 });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const mudM = lam2(null, "#8a6a42", { rough: 1 });
    const trunkM = lam2(null, "#6a4a2e", { rough: 1 });
    const leafM = lam2(null, "#4a6a3a", { rough: 1 });
    const pinkM = lam2(null, "#f7a8b8", { rough: 0.6 });
    const pinkDarkM = lam2(null, "#e87a92", { rough: 0.6 });
    const legM = lam2(null, "#d83a4a", { rough: 0.6 });
    const chalkM = lam2(null, "#f2ede2", { rough: 1 });
    const jackalM = lam2(null, "#b08a5a", { rough: 1 });
    const jackalDarkM = lam2(null, "#8a6a42", { rough: 1 });
    const chickM = lam2(null, "#9a9a92", { rough: 1 });
    const ridgeM = lam2(rep(rockTex(), 5, 2), "#5d6a58", { rough: 1 });
    // Natron palette: white crust, blood-red
    // lake, pink flamingos, warm sun, blue sky,
    // golden sunrise; chalk-white mummies
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture swaps day/golden per shot)
    const lp0 = LIGHTS.day;
    this.skyDayTex = skyTexDay(lp0, "day");
    this.skyGoldenTex = skyTexGolden();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDayTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights — warm FRONT key (day preset az 150 / el 34)
    this.hemi = new T.HemisphereLight(0xdcecff, 0xc9a88a, 0.55);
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
    // OL DOINYO LENGAI: the grey volcano cone
    // far behind the lake — a full 3D volume,
    // base radius 6, height 10, centre z -28.
    // It stands BEHIND the lake, never between
    // a camera and the actors.
    const lengai = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const cone = new T.Mesh(new T.CylinderGeometry(0.9, 6.0, 10, 14), lengaiM);
      cone.position.set(0, 5, 0); cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(0.95, 1.4, 12), lam2(null, "#9a8a7a", { rough: 1 }));
      cap.position.set(0, 10.4, 0); g.add(cap);
      return g;
    };
    // ACACIA: flat-top Rift Valley tree — a
    // leaning trunk + 2-3 flattened canopy
    // blobs. Stands at the shore EDGES only
    // (|x| >= 8), never in the trio corridor.
    const acacia = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 2.6, 7), trunkM);
      trunk.position.set(0, 1.3, 0); trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 3; i++) {
        const c = new T.Mesh(new T.SphereGeometry(1.5 - i * 0.25, 10, 7), leafM);
        c.scale.set(1.5, 0.32, 1.1);
        c.position.set((i - 1) * 1.1, 2.7 + (i % 2) * 0.15, (i % 2) * 0.5 - 0.25);
        c.castShadow = true; g.add(c);
      }
      return g;
    };
    // FLAMINGO: pink wading bird — thin red
    // legs, pink body, S-curved neck, black-
    // tipped beak. A full 3D volume. Wading
    // ones stand IN the shallow lake (z -10
    // and beyond); flying ones glide above.
    const flamingo = (parent: THREE.Object3D, x: number, z: number, s = 1, flying = false, y = 0.02) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      if (!flying) {
        for (const lx of [-0.12, 0.12]) {
          const leg = new T.Mesh(new T.CylinderGeometry(0.03, 0.025, 0.85, 5), legM);
          leg.position.set(lx, 0.42, 0); g.add(leg);
        }
      }
      const body = new T.Mesh(new T.SphereGeometry(0.42, 12, 9), pinkM);
      body.scale.set(0.8, 0.62, 1.25); body.position.set(0, 0.95, 0); body.castShadow = true; g.add(body);
      // wings: darker pink flattened blobs on the flanks
      for (const wx of [-0.3, 0.3]) {
        const w = new T.Mesh(new T.SphereGeometry(0.3, 9, 7), pinkDarkM);
        w.scale.set(0.35, 0.55, 1.1); w.position.set(wx, 0.98, -0.05); g.add(w);
      }
      // neck: an S-curve of three short cylinders
      const n1 = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.5, 6), pinkM);
      n1.position.set(0, 1.35, 0.42); n1.rotation.x = 0.5; g.add(n1);
      const n2 = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.45, 6), pinkM);
      n2.position.set(0, 1.62, 0.55); n2.rotation.x = -0.35; g.add(n2);
      const head = new T.Mesh(new T.SphereGeometry(0.11, 9, 7), pinkM);
      head.position.set(0, 1.82, 0.48); g.add(head);
      const beak = new T.Mesh(new T.ConeGeometry(0.05, 0.22, 6), darkM);
      beak.rotation.x = Math.PI / 2 + 0.5; beak.position.set(0, 1.78, 0.62); g.add(beak);
      if (flying) {
        // spread wings: two flat pink planes
        for (const wx of [-1, 1]) {
          const wing = new T.Mesh(new T.BoxGeometry(1.1, 0.04, 0.4), pinkDarkM);
          wing.position.set(wx * 0.7, 1.0, 0); wing.rotation.z = wx * 0.18; g.add(wing);
        }
      }
      this.bobs.push({ g, by: y, ph: r() * 6.28, amp: flying ? 0.25 : 0.03, rate: flying ? 0.5 : 1.1 });
      return g;
    };
    // CALCIFIED BIRD: a chalk-white mummy lying
    // on the crust — body, tucked head, stiff
    // legs pointing up. Small, on the ground,
    // never blocking the trio.
    const calcified = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0.06, z); g.rotation.y = ry; parent.add(g);
      const body = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), chalkM);
      body.scale.set(1.0, 0.45, 1.35); body.position.set(0, 0.12, 0); body.castShadow = true; g.add(body);
      const wing = new T.Mesh(new T.SphereGeometry(0.26, 9, 7), chalkM);
      wing.scale.set(0.5, 0.3, 1.1); wing.position.set(0.2, 0.2, -0.05); g.add(wing);
      const head = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), chalkM);
      head.position.set(0, 0.2, 0.48); g.add(head);
      const beak = new T.Mesh(new T.ConeGeometry(0.04, 0.16, 5), darkM);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.18, 0.62); g.add(beak);
      for (const lx of [-0.1, 0.1]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.025, 0.02, 0.5, 5), chalkM);
        leg.position.set(lx, 0.3, -0.3); leg.rotation.x = -0.5; g.add(leg);
      }
      return g;
    };
    // MUD NEST: a truncated mud cone with a
    // grey flamingo chick on top — the
    // breeding set. Nests sit on a small
    // crust island IN the lake (z -10.5),
    // clear of the shore trio.
    const nest = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0.02, z); parent.add(g);
      const mound = new T.Mesh(new T.CylinderGeometry(0.32, 0.55, 0.32, 10), mudM);
      mound.position.set(0, 0.16, 0); mound.castShadow = true; g.add(mound);
      const chick = new T.Mesh(new T.SphereGeometry(0.17, 9, 7), chickM);
      chick.scale.set(1, 1.15, 1); chick.position.set(0, 0.45, 0); chick.castShadow = true; g.add(chick);
      const beak = new T.Mesh(new T.ConeGeometry(0.035, 0.12, 5), darkM);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.46, 0.2); g.add(beak);
      return g;
    };
    // JACKAL: a tan wild dog at the shore edge,
    // turning away from the deadly water — the
    // predator that dares not come close. It
    // paces slowly along the edge (drivers).
    const jackal = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; parent.add(g);
      const body = box(jackalM, 0.85, 0.34, 0.32, 0, 0.55, 0, g);
      body.castShadow = true;
      const head = box(jackalM, 0.3, 0.26, 0.26, 0.5, 0.78, 0, g);
      const snout = box(jackalDarkM, 0.22, 0.12, 0.14, 0.72, 0.72, 0, g);
      for (const ex of [-0.08, 0.08]) {
        const ear = new T.Mesh(new T.ConeGeometry(0.06, 0.18, 5), jackalDarkM);
        ear.position.set(0.48, 0.98, ex); g.add(ear);
      }
      for (const [lx, lz] of [[-0.3, 0.12], [0.3, 0.12], [-0.3, -0.12], [0.3, -0.12]] as const) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.045, 0.04, 0.42, 5), jackalM);
        leg.position.set(lx, 0.21, lz); g.add(leg);
      }
      const tail = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 0.55, 6), jackalDarkM);
      tail.position.set(-0.55, 0.62, 0); tail.rotation.z = 0.7; g.add(tail);
      this.drivers.push({ g, bx: x, mode: "sine", span: 1.2, speed: 0.25, ph: r() * 6.28 });
      return g;
    };
    // THE SHORE RIDGE: a long low vegetated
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
    // SALT RAFTS: white salt patches floating
    // on the red lake — they bob gently, never
    // frozen.
    const saltRaft = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0.05, z); parent.add(g);
      const raft = new T.Mesh(new T.CylinderGeometry(0.5, 0.55, 0.06, 9), chalkM);
      raft.position.set(0, 0, 0); raft.receiveShadow = true; g.add(raft);
      this.bobs.push({ g, by: 0.05, ph: r() * 6.28, amp: 0.02, rate: 0.8 });
      return g;
    };

    // sets — one Natron set per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // white soda-crust shore (z +9 to -9)
      const shore = new T.Mesh(new T.PlaneGeometry(30, 18), crustM);
      shore.rotation.x = -Math.PI / 2; shore.position.set(0, 0, 0);
      shore.receiveShadow = true; g.add(shore);
      // the RED LAKE (z -9 to -33) — the anomaly
      const lake = new T.Mesh(new T.PlaneGeometry(30, 24), lakeM);
      lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.02, -21);
      lake.receiveShadow = true; g.add(lake);
      // Lengai's cone far behind the lake
      lengai(g, 4, -28, 1);
      // vegetated ridge behind, so the horizon is layered
      ridge(g, -8, -30, 18, 4);
      ridge(g, 9, -31, 16, 3.5);
      // acacias at the shore edges — never in the corridor
      acacia(g, -9.5, -7.5, 1);
      acacia(g, 10, -8.5, 0.9);
      acacia(g, -11, -12, 1.1);
      // boulders at the shore edges
      for (const [bx, bz, br] of [[-8, -6, 1.1], [8.5, -6.5, 0.9], [-10, -4, 1.4], [10, -4.5, 1.2]] as const) {
        const b = new T.Mesh(new T.SphereGeometry(br, 10, 8), rockDarkM);
        b.scale.set(1.3, 0.6, 1.0); b.position.set(bx, 0.2, bz); b.castShadow = true; g.add(b);
      }
      // salt rafts drifting on the red water
      saltRaft(g, -4, -12);
      saltRaft(g, 3.5, -14);
      saltRaft(g, -1.5, -17);
      if (si === 0) {
        // A — THE RED LAKE HOOK: the HUGE red
        // lake to the horizon, flamingos already
        // wading in the shallows — never in the
        // trio corridor
        flamingo(g, -2.6, -11, 1);
        flamingo(g, -1.4, -12.5, 0.9);
        flamingo(g, 2.2, -11.5, 1);
        flamingo(g, 3.4, -13, 0.9);
        flamingo(g, 0.6, -14.5, 0.85);
      }
      if (si === 1) {
        // B — THE RED EXPANSE: the lake as far
        // as the eye can see, Lengai behind,
        // a few flamingos far out
        flamingo(g, -3.5, -13, 0.9);
        flamingo(g, 2.8, -15, 0.85);
        flamingo(g, 0.5, -17, 0.8);
      }
      if (si === 2) {
        // C — THE CALCIFIED BIRDS: white chalky
        // mummies on the crust at the shore,
        // clear of the trio corridor
        calcified(g, -3.4, -8.4, 0.4);
        calcified(g, -2.6, -7.6, 2.2);
        calcified(g, 2.8, -8.6, 1.1);
        calcified(g, 3.8, -7.4, 2.8);
        flamingo(g, -2.0, -12, 0.9);
        flamingo(g, 2.4, -13.5, 0.85);
      }
      if (si === 3) {
        // D — THE PHOTOGRAPHER: calcified birds
        // beside the photographer's spot, the
        // lake behind
        calcified(g, -3.4, -8.6, 0.6);
        calcified(g, -2.2, -8.8, 1.8);
        flamingo(g, 2.6, -12, 0.9);
        flamingo(g, -1.2, -14, 0.85);
      }
      if (si === 4) {
        // E — THE FLOCK: hundreds of pink
        // flamingos filling the lake, a few
        // flying low over the water
        for (let i = 0; i < 18; i++) {
          const fx = -7 + (i % 6) * 2.6 + (r() - 0.5) * 0.8;
          const fz = -10.5 - Math.floor(i / 6) * 2.2 - r() * 0.8;
          flamingo(g, fx, fz, 0.85 + r() * 0.25);
        }
        const f1 = flamingo(g, -5, -12, 1, true, 5.5);
        f1.rotation.y = 0.4;
        const f2 = flamingo(g, 4, -13, 1, true, 6.5);
        f2.rotation.y = -0.5;
        this.drivers.push({ g: f1, bx: -5, mode: "sine", span: 6, speed: 0.35, ph: 0 });
        this.drivers.push({ g: f2, bx: 4, mode: "sine", span: 6, speed: 0.3, ph: 2 });
      }
      if (si === 5) {
        // F — THE MUD NESTS: three nests with
        // chicks on a small crust island in the
        // lake, flamingos standing guard around
        const island = new T.Mesh(new T.SphereGeometry(2.6, 12, 8), crustM);
        island.scale.set(1.6, 0.22, 1.1); island.position.set(0, 0.02, -11); island.receiveShadow = true; g.add(island);
        nest(g, -1.6, -10.8);
        nest(g, 0.2, -11.4);
        nest(g, 1.8, -10.6);
        flamingo(g, -3.2, -12.5, 0.9);
        flamingo(g, 3.4, -12.8, 0.9);
      }
      if (si === 6) {
        // G — THE TOUGH LEGS: ONE big flamingo
        // close in the shallows, its legs in the
        // red water, the jackal turning away at
        // the shore's edge
        flamingo(g, 0.3, -9.6, 1.3);
        flamingo(g, -3.0, -12, 0.9);
        flamingo(g, 3.2, -13, 0.85);
        jackal(g, -4.5, -8.5);
      }
      if (si === 7) {
        // H — THE SUNRISE: the flock at golden
        // sunrise, flamingos taking off over
        // the red lake
        for (let i = 0; i < 14; i++) {
          const fx = -6.5 + (i % 5) * 3.0 + (r() - 0.5) * 0.8;
          const fz = -10.5 - Math.floor(i / 5) * 2.4 - r() * 0.8;
          flamingo(g, fx, fz, 0.85 + r() * 0.25);
        }
        const f1 = flamingo(g, -4, -13, 1, true, 6.0);
        f1.rotation.y = 0.3;
        const f2 = flamingo(g, 3.5, -14, 1, true, 7.0);
        f2.rotation.y = -0.4;
        this.drivers.push({ g: f1, bx: -4, mode: "sine", span: 5, speed: 0.4, ph: 1 });
        this.drivers.push({ g: f2, bx: 3.5, mode: "sine", span: 5, speed: 0.35, ph: 3 });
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
    // the red lake shimmers: its texture drifts slowly
    this.lakeTex.offset.x = tt * 0.006;
    this.lakeTex.offset.y = tt * 0.003;
    // flamingos bob gently, salt rafts ride the water
    for (const b of this.bobs) {
      b.g.position.y = b.by + Math.sin(tt * b.rate + b.ph) * b.amp;
    }
    // the jackal paces the shore's edge, flying
    // flamingos glide across the lake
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
