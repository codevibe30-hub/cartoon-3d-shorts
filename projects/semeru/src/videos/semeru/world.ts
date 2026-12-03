// Semeru, as one three.js scene
// for the SEMERU short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT Java mountain day, and
// a GIANT grey volcano cone filling the frame —
// the anomaly itself, its crater smoking.
// Five outdoor sets along X over Semeru: A
// the erupting cone hook (0), B the Mahameru
// peak trail (-30), C the ash-buried village
// (+30), D Ranu Kumbolo lake (+60), E the
// sunrise (+90).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// THE CONE IS FAR: base radius 7.5 at z -28,
// front edge z -20.5 — it can never hide a
// character. The trio always stand on the
// volcanic slope at z -6..-8.15, IN FRONT of
// the cone. The ash plume rises from the
// crater top (y 13+). NO square plane ever
// reads as a floating rectangle: every prop
// is a full 3D volume — never a bare
// vertical plane.
// Tone is bright Java mountain day — warm
// sun, cool shadows, grey ash, blue lake.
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
// volcanic slope: dark brown soil with grass
// tufts, ash-grey patches and scattered stones
const slopeTex = () => ctex("slopeHD", 512, 512, (g, r) => {
  g.fillStyle = "#6a5a44"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 40 | 0},${58 + r() * 35 | 0},${42 + r() * 30 | 0},${0.12 + r() * 0.25})` : `rgba(${130 + r() * 40 | 0},${112 + r() * 35 | 0},${88 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // grass tufts: green speckles
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${70 + r() * 40 | 0},${120 + r() * 40 | 0},${60 + r() * 30 | 0},${0.25 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2.5, 0, Math.PI * 2); g.fill();
  }
  // ash-grey patches
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(${150 + r() * 30 | 0},${145 + r() * 25 | 0},${135 + r() * 25 | 0},${0.10 + r() * 0.16})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 30, 0, Math.PI * 2); g.fill();
  }
  // cracks: dark short strokes
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(40,32,24,${0.2 + r() * 0.25})`; g.lineWidth = 1 + r() * 1.5;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 46, y + (r() - 0.5) * 46); g.stroke();
  }
});
// Ranu Kumbolo water: deep blue-green with
// lighter turquoise patches, white sparkle
// streaks — the trail lake of shot 4
const ranuTex = () => {
  const t = ctex("ranuHD", 512, 512, (g, r) => {
    g.fillStyle = "#2a6a8a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${20 + r() * 30 | 0},${70 + r() * 30 | 0},${100 + r() * 30 | 0},${0.14 + r() * 0.2})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 14 + r() * 42, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 30; i++) {
      g.fillStyle = `rgba(${60 + r() * 40 | 0},${160 + r() * 40 | 0},${180 + r() * 30 | 0},${0.10 + r() * 0.16})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 34, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(220,240,245,${0.15 + r() * 0.25})`; g.lineWidth = 1 + r() * 2;
      const x = r() * 512, y = r() * 512;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 + r() * 30, y + (r() - 0.5) * 8); g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = `rgba(180,220,235,${0.10 + r() * 0.18})`; g.lineWidth = 1 + r();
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
type AshPuff = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; speed: number; size: number; rise: number };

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
  private ranuTex!: T.Texture;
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
  private ash: AshPuff[] = [];
  private glowMats: { mat: T.MeshBasicMaterial; base: T.Color; ph: number }[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const slopeM = lam2(rep(slopeTex(), 6, 6), "#7a6a52", { rough: 1 });
    const ranuM = lam2(rep((this.ranuTex = ranuTex()), 3, 3), "#2a6a8a", { rough: 0.3 });
    const rockM = lam2(rep(rockTex(), 4, 4), "#7a7268", { rough: 1 });
    const rockDarkM = lam2(rep(rockTex(), 4, 4), "#544c44", { rough: 1 });
    const coneM = lam2(rep(rockTex(), 3, 3), "#6e5a4c", { rough: 1 });
    const ashM = lam2(null, "#9a958c", { rough: 1 });
    const wallM = lam2(null, "#b0a090", { rough: 1 });
    const roofM = lam2(null, "#8a8580", { rough: 1 });
    const pineM = lam2(null, "#2e5230", { rough: 1 });
    const darkM = new T.MeshLambertMaterial({ color: "#22222a", side: T.DoubleSide });
    const mudM = lam2(null, "#8a6a42", { rough: 1 });
    const trunkM = lam2(null, "#6a4a2e", { rough: 1 });
    const leafM = lam2(null, "#4a6a3a", { rough: 1 });
    const pinkM = lam2(null, "#f7a8b8", { rough: 0.6 });
    const pinkDarkM = lam2(null, "#e87a92", { rough: 0.6 });
    const legM = lam2(null, "#d83a4a", { rough: 0.6 });
    const chalkM = lam2(null, "#f2ede2", { rough: 1 });
    const chickM = lam2(null, "#9a9a92", { rough: 1 });
    const ridgeM = lam2(rep(rockTex(), 5, 2), "#5d6a58", { rough: 1 });
    // Semeru palette: dark volcanic slope,
    // grey cone, blue lake, warm sun, blue sky,
    // golden sunrise; grey ash, green pines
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
    // SEMERU: the grey volcano cone far
    // behind the slope — a full 3D volume,
    // base radius 7.5, height 13, centre
    // z -28. It stands BEHIND the slope,
    // never between a camera and the actors.
    // A dark crater pit crowns the top.
    const semeru = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const cone = new T.Mesh(new T.CylinderGeometry(1.2, 7.5, 13, 14), coneM);
      cone.position.set(0, 6.5, 0); cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
      const crater = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 0.4, 12), darkM);
      crater.position.set(0, 13.05, 0); g.add(crater);
      return g;
    };
    // PINE: a tall Javanese mountain pine —
    // straight trunk + 3 stacked dark-green
    // cones. Stands at the set EDGES only
    // (|x| >= 8), never in the trio corridor.
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 2.2, 7), trunkM);
      trunk.position.set(0, 1.1, 0); trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 3; i++) {
        const c = new T.Mesh(new T.ConeGeometry(1.4 - i * 0.35, 2.2, 9), pineM);
        c.position.set(0, 2.6 + i * 1.3, 0); c.castShadow = true; g.add(c);
      }
      return g;
    };
    // ASH PLUME: grey smoke puffs rising from
    // the crater — sprites that rise, drift
    // and fade in update(). A full 3D feel
    // without a single flat plane.
    const puffT = puffTex();
    const ashPuff = (parent: THREE.Object3D, x: number, y: number, z: number, s: number, rise: number) => {
      const mat = new T.SpriteMaterial({ map: puffT, color: "#8a8580", transparent: true, depthWrite: false, opacity: 0.85 });
      const sp = new T.Sprite(mat);
      sp.scale.set(s, s * 0.8, 1);
      sp.position.set(x, y, z);
      parent.add(sp);
      this.ash.push({ s: sp, mat, bx: x, by: y, bz: z, ph: r() * 6.28, speed: rr2(0.5, 0.9), size: s, rise });
      return sp;
    };
    // HOUSE: a village house buried under grey
    // ash — walls, a prism roof, ash piled on
    // the roof. A full 3D volume, small, at
    // the village set only.
    const house = (parent: THREE.Object3D, x: number, z: number, s = 1, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
      const walls = new T.Mesh(new T.BoxGeometry(2.2, 1.4, 1.8), wallM);
      walls.position.set(0, 0.7, 0); walls.castShadow = true; walls.receiveShadow = true; g.add(walls);
      const roof = new T.Mesh(new T.ConeGeometry(1.8, 1.0, 4), roofM);
      roof.position.set(0, 1.9, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 0.95); roof.castShadow = true; g.add(roof);
      const door = new T.Mesh(new T.BoxGeometry(0.5, 0.9, 0.06), darkM);
      door.position.set(0, 0.45, 0.92); g.add(door);
      return g;
    };
    // TENT: a hiker's tent at the Ranu Kumbolo
    // shore — a small orange prism, a full 3D
    // volume.
    const tent = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const t = new T.Mesh(new T.ConeGeometry(0.9, 0.9, 4), lam2(null, "#e8722a", { rough: 0.8 }));
      t.position.set(0, 0.45, 0); t.rotation.y = Math.PI / 4; t.scale.set(1.3, 1, 1); t.castShadow = true; g.add(t);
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
    // sets — one Semeru set per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // volcanic slope ground (z +9 to -9)
      const slope = new T.Mesh(new T.PlaneGeometry(30, 18), slopeM);
      slope.rotation.x = -Math.PI / 2; slope.position.set(0, 0, 0);
      slope.receiveShadow = true; g.add(slope);
      // far ground under the cone (z -9 to -33)
      const far = new T.Mesh(new T.PlaneGeometry(30, 24), slopeM);
      far.rotation.x = -Math.PI / 2; far.position.set(0, -0.01, -21);
      far.receiveShadow = true; g.add(far);
      // the SEMERU CONE far behind the slope
      semeru(g, 0, -28, 1);
      // vegetated ridge behind, so the horizon is layered
      ridge(g, -8, -30, 18, 4);
      ridge(g, 9, -31, 16, 3.5);
      // pines at the set edges — never in the corridor
      pine(g, -9.5, -7.5, 1);
      pine(g, 10, -8.5, 0.9);
      pine(g, -11, -12, 1.1);
      // boulders at the set edges
      for (const [bx, bz, br] of [[-8, -6, 1.1], [8.5, -6.5, 0.9], [-10, -4, 1.4], [10, -4.5, 1.2]] as const) {
        const b = new T.Mesh(new T.SphereGeometry(br, 10, 8), rockDarkM);
        b.scale.set(1.3, 0.6, 1.0); b.position.set(bx, 0.2, bz); b.castShadow = true; g.add(b);
      }
      // the crater ash plume: puffs stacked
      // above the cone top, rising in update()
      const plumeN = si === 0 ? 9 : 5;
      for (let i = 0; i < plumeN; i++) {
        ashPuff(g, (r() - 0.5) * 2.5, 13.5 + i * 1.6, -28 + (r() - 0.5) * 1.5, 2.2 + r() * 1.8, 8 + i * 1.2);
      }
      if (si === 2) {
        // C — THE ASH VILLAGE: houses buried
        // under grey ash from the 2021 eruption,
        // an ash-grey ground patch, clear of
        // the trio corridor
        const ashPatch = new T.Mesh(new T.PlaneGeometry(16, 8), ashM);
        ashPatch.rotation.x = -Math.PI / 2; ashPatch.position.set(0, 0.01, -11.5); ashPatch.receiveShadow = true; g.add(ashPatch);
        house(g, -4.5, -11.5, 1, 0.3);
        house(g, -1.5, -13, 0.9, -0.2);
        house(g, 2.5, -12, 1.1, 0.5);
        house(g, 5.0, -10.5, 0.85, -0.4);
        house(g, -6.5, -13.5, 0.9, 0.1);
      }
      if (si === 3) {
        // D — RANU KUMBOLO: the blue crater
        // lake behind the shore (z -9 to -30),
        // tents at the shore edge
        const ranu = new T.Mesh(new T.PlaneGeometry(30, 21), ranuM);
        ranu.rotation.x = -Math.PI / 2; ranu.position.set(0, 0.02, -19.5);
        ranu.receiveShadow = true; g.add(ranu);
        tent(g, -4.5, -7.8, 0.4);
        tent(g, 4.8, -8.2, -0.3);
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
    // the Ranu Kumbolo water shimmers: its texture drifts slowly
    this.ranuTex.offset.x = tt * 0.006;
    this.ranuTex.offset.y = tt * 0.003;
    // the ash plume rises, drifts and fades, looping forever
    for (const a of this.ash) {
      const pr = ((tt * a.speed + a.ph) % a.rise) / a.rise;
      a.s.position.y = a.by + pr * 3.0;
      a.s.position.x = a.bx + pr * 2.0;
      const sc = a.size * (1 + pr * 0.6);
      a.s.scale.set(sc, sc * 0.8, 1);
      a.mat.opacity = 0.85 * (1 - pr * 0.9);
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
