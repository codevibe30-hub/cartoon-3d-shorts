// Pulau Kelinci (Okunoshima), as one three.js
// scene for the PULAU KELINCI short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, a BRIGHT island in the
// Seto Inland Sea. THE ANOMALY is the RABBIT
// SWARM — hundreds of tame rabbits hopping
// around the visitors at the ferry dock —
// against the DARK twin set: the broken
// concrete ruins of the secret poison-gas
// factory. Five sets along X: A the ferry dock
// meadow with the pier + ferry + carrot
// baskets (0), B the gas-factory ruins with
// broken walls + rusted pipes + the museum
// (-30), C the island path through pines
// toward the ruins (+30), D the close set —
// the feeding spot with the museum plaque
// (+60), E the wide island vista with the sea
// + the ferry leaving (+90). Every camera
// looks roughly -Z. Ground y = 0 runs FAR past
// every camera (front apron + the island slab
// ends at the shore, z -70, where the SEA
// takes over to the horizon — an island, not
// a yard), and every wide foreground is
// dressed (carrots, rocks, pines, rabbits).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, PIER_A, RUIN_B, CAGES_B, PLAQUE_D, HILL_E } from "./story";
import { ctex, rep, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};
const basic = (color: THREE.ColorRepresentation, o: { transparent?: boolean; opacity?: number } = {}) =>
  new T.MeshBasicMaterial({ color, transparent: o.transparent ?? false, opacity: o.opacity ?? 1 });

// day sky: bright blue graded, lighter at the
// horizon, warm sun glow low — never flat
const skyTexDay = () => ctex("sky_day", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.4, "#5e93d9");
  gr.addColorStop(0.75, "#9cbfea");
  gr.addColorStop(1, "#cfe0f2");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  // warm sun glow, low in the sky
  const sg = g.createRadialGradient(200, 420, 4, 200, 420, 90);
  sg.addColorStop(0, "rgba(255,236,180,0.9)"); sg.addColorStop(0.4, "rgba(255,220,150,0.35)"); sg.addColorStop(1, "rgba(255,220,150,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
// island dirt: warm tan with grass flecks
// + pebble speckles — never flat
const yardTex = () => ctex("yardHD", 512, 512, (g, r) => {
  g.fillStyle = "#c9a06b"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 50 | 0},${130 + r() * 40 | 0},${80 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${120 + r() * 40 | 0},${150 + r() * 50 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(${90 + r() * 40 | 0},${110 + r() * 40 | 0},${60 + r() * 30 | 0},${0.3 + r() * 0.4})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${170 + r() * 40 | 0},${120 + r() * 40 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// meadow grass: layered greens
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40 | 0},${140 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${30 + r() * 30 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// sea: deep blue with wave flecks + white glints
const seaTex = () => ctex("seaHD", 512, 512, (g, r) => {
  g.fillStyle = "#2e6fb0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${90 + r() * 40 | 0},${160 + r() * 40 | 0},${220 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${40 + r() * 30 | 0},${100 + r() * 40 | 0},${170 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 14, 1 + r() * 3);
  }
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 10, 1 + r() * 2);
  }
});
// concrete: grey, cracked look
const stoneTex = () => ctex("stoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 36 | 0},${135 + r() * 36 | 0},${105 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${90 + r() * 24 | 0},${80 + r() * 24 | 0},${60 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  for (let i = 0; i < 24; i++) {
    g.strokeStyle = `rgba(${60 + r() * 20 | 0},${52 + r() * 18 | 0},${40 + r() * 14 | 0},0.4)`;
    g.lineWidth = 1 + r() * 2;
    const y = r() * 256;
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + (r() - 0.5) * 20); g.stroke();
  }
});
// pine foliage: layered dark greens
const pineTex = () => ctex("pineHD", 256, 256, (g, r) => {
  g.fillStyle = "#1e4d2a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${20 + r() * 22 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.3 + r() * 0.35})` : `rgba(${80 + r() * 50 | 0},${150 + r() * 50 | 0},${60 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dark wood for pier planks, fences, posts
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a4030"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = `rgba(${20 + r() * 16 | 0},${14 + r() * 12 | 0},${8 + r() * 6 | 0},0.55)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${80 + r() * 36 | 0},${56 + r() * 26 | 0},${34 + r() * 16 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 256, y + 3 + r() * 26, 2 + r() * 10, 1 + r() * 2);
    }
  }
});
// rust: orange-brown mottled metal
const rustTex = () => ctex("rustHD", 256, 256, (g, r) => {
  g.fillStyle = "#7a4a26"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${160 + r() * 40 | 0},${90 + r() * 30 | 0},${40 + r() * 25 | 0},${0.25 + r() * 0.3})` : `rgba(${90 + r() * 30 | 0},${60 + r() * 25 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 6, 2 + r() * 8);
  }
});
// a drifting seed/fluff sprite (white)
const seedTex = () => ctex("seedSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(255,255,255,0.95)";
  g.beginPath(); g.ellipse(32, 32, 14, 24, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(230,240,255,0.9)";
  g.beginPath(); g.ellipse(32, 40, 8, 12, 0.4, 0, Math.PI * 2); g.fill();
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Petal = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };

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
  private sunDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private sways: Sway[] = [];
  private petals: Petal[] = [];
  private sunCache = new Map<number, T.Vector3>();
  // animated rigs: the offering glow (warm pulse),
  // the ferry bobbing at the dock
  private glowMats: T.MeshBasicMaterial[] = [];
  private ferry!: T.Group;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const yardM = lam2(rep(yardTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const seaM = lam2(rep(seaTex(), 6, 6), "#ffffff", { rough: 0.85 });
    const stoneM = lam2(rep(stoneTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6a5c48", { rough: 1 });
    const concreteM = lam2(rep(stoneTex(), 1, 1), "#9a9a92", { rough: 1 });
    const concreteDarkM = lam2(rep(stoneTex(), 1, 1), "#5a5a54", { rough: 1 });
    const pineM = lam2(rep(pineTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const rustM = lam2(rep(rustTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const leafM = lam2(null, "#3f7a34", { rough: 0.9 });
    const metalM = lam2(null, "#6a6a72", { rough: 0.6 });
    // WARM GLOW: unlit Basic — the light source
    // itself. toneMapped false keeps the colour
    // exact (the Kopi coffee lesson).
    const glowGold = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffab5e", toneMapped: false });
    const glowPink = new T.MeshBasicMaterial({ color: "#ff9ec6", toneMapped: false });
    this.glowMats = [glowGold, glowWarm, glowPink];
    const lanternGlassM = new T.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.35 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    // the sun: a warm soft disc high up
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#ffdf9e", transparent: true, depthWrite: false, opacity: 0.9, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(46, 46, 1);
      this.sunDisc.position.set(60, 95, -160);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    // lights — warm sun key, soft sky fill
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
    this.rim = new T.DirectionalLight(0xffe0b0, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffc46a, 4, 30, 1.6);
    this.group.add(this.bounce);

    // JAGGED MULTI-PEAK HILLS (never a plain cone):
    // radial noise varies along the slope so the
    // silhouette breaks, ridge noise steps the
    // slope, the summit splits into a crown of
    // mini-peaks — the Kambira fix, kept.
    const craggyCone = (rad: number, h: number, seed: number) => {
      const geo = new T.ConeGeometry(rad, h, 30, 9);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const t = THREE.MathUtils.clamp(v.y / h + 0.5, 0, 1);
        const radNow = Math.hypot(v.x, v.z);
        if (radNow > 0.01) {
          const n =
            0.13 * Math.sin(3 * th + seed) * (1 - 0.3 * t) +
            0.105 * Math.sin(8 * th + seed * 2.7) * Math.sin(Math.PI * t) +
            0.06 * Math.sin(14 * th + seed * 4.3) * Math.sin(2 * Math.PI * t + 1.3) +
            0.05 * Math.sin(5 * th + seed * 1.9) * Math.sin(3 * Math.PI * t);
          const k = 1 + n;
          const ny = v.y + h * (0.045 * Math.sin(4 * th + seed * 0.8) * Math.sin(Math.PI * t) + 0.028 * Math.sin(9 * th + seed * 3.3) * Math.sin(2 * Math.PI * t));
          pos.setXYZ(i, v.x * k, ny, v.z * k);
        } else if (v.y > 0) {
          // FIX v2 (5 Des): the old apex branch pushed the
          // summit into a spiky crown that read as black
          // scribbles (f0000/f0864/f1308). Gentle now.
          const a = uv.getX(i) * Math.PI * 2;
          const push = rad * (0.05 + 0.03 * Math.sin(3 * a + seed));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.02 * Math.sin(5 * a + seed * 2.0) - 0.006), Math.cos(a) * push);
        }
      }
      // FIX v2: smooth shading, NOT toNonIndexed — the
      // faceted edges drew black ink lines all over the
      // green hills (the "scribble" in f0000/f1308).
      geo.computeVertexNormals();
      return geo;
    };
    // A mossy boulder
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0.2) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), stoneM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      const moss = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
      moss.scale.set(s, s * 0.4, s); moss.position.set(x, y + 0.35 * s, z);
      parent.add(moss);
      return m;
    };
    // PINE TREE: brown trunk + three layered
    // textured cones, slightly offset — tiers sway
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16, 0.26, 1.6, 8), woodDarkM);
      trunk.position.set(0, 0.8, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.5, 0); g.add(crown);
      const tiers: [number, number, number][] = [[1.9, 1.7, 0], [1.5, 1.5, 0.85], [1.1, 1.3, 1.6]];
      tiers.forEach(([rad, h, y], i) => {
        const tier = new T.Mesh(new T.ConeGeometry(rad, h, 10), pineM);
        tier.position.set((i % 2 ? 0.12 : -0.1), y + h / 2 - 0.2, 0); tier.castShadow = true; crown.add(tier);
      });
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.04 });
      return g;
    };
    // CARROT BASKET: a woven basket piled with
    // orange carrots + green tops
    const carrotBasket = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const basket = new T.Mesh(new T.CylinderGeometry(0.34, 0.26, 0.3, 10), woodM);
      basket.position.y = 0.15; basket.castShadow = true; g.add(basket);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const carrot = new T.Mesh(new T.ConeGeometry(0.09, 0.5, 7), lam2(null, "#ff8c2e", { rough: 0.7 }));
        carrot.position.set(Math.cos(a) * 0.14, 0.5, Math.sin(a) * 0.14);
        carrot.rotation.z = Math.cos(a) * 0.5; carrot.rotation.x = -Math.sin(a) * 0.5; carrot.castShadow = true; g.add(carrot);
        const top = new T.Mesh(new T.ConeGeometry(0.09, 0.3, 6), leafM);
        top.position.set(Math.cos(a) * 0.3, 0.78, Math.sin(a) * 0.3);
        top.rotation.z = Math.cos(a) * 0.5 + 0.4; g.add(top);
      }
      return g;
    };
    // THE FERRY PIER: wooden planks running out
    // toward the sea + posts + a lantern
    const ferryPier = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 9; i++) {
        const plank = new T.Mesh(new T.BoxGeometry(2.4, 0.12, 1.6), i % 2 ? woodM : woodDarkM);
        plank.position.set(0, 0.35, 6 - i * 1.9); plank.castShadow = true; plank.receiveShadow = true; g.add(plank);
      }
      for (const [px, pz] of [[-1.1, 5.5], [1.1, 5.5], [-1.1, -2.5], [1.1, -2.5], [-1.1, -10.5], [1.1, -10.5]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 1.1, 7), woodDarkM);
        post.position.set(px, 0.1, pz); post.castShadow = true; g.add(post);
      }
      // a lantern on the pier end, warm glow
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.6, 6), woodDarkM);
      pole.position.set(1.1, 1.1, -11.5); g.add(pole);
      const lamp = new T.Mesh(new T.BoxGeometry(0.3, 0.35, 0.3), lanternGlassM);
      lamp.position.set(1.1, 2.0, -11.5); g.add(lamp);
      const lampCap = new T.Mesh(new T.ConeGeometry(0.28, 0.25, 4), woodDarkM);
      lampCap.position.set(1.1, 2.3, -11.5); lampCap.rotation.y = Math.PI / 4; g.add(lampCap);
      return g;
    };
    // THE FERRY: a small white island ferry —
    // hull, red stripe, cabin with lit windows,
    // funnel. Bobs in update().
    const ferryBoat = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0.1, z); parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(3.2, 1.0, 7.0), lam2(null, "#f2f0e8", { rough: 0.8 }));
      hull.position.y = 0.5; hull.castShadow = true; g.add(hull);
      const stripe = new T.Mesh(new T.BoxGeometry(3.3, 0.25, 7.1), basic("#d42f2f"));
      stripe.position.y = 0.75; g.add(stripe);
      const bow = new T.Mesh(new T.ConeGeometry(1.6, 1.8, 4), lam2(null, "#f2f0e8", { rough: 0.8 }));
      bow.position.set(0, 0.5, -4.4); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, 0.6); g.add(bow);
      const cabin = new T.Mesh(new T.BoxGeometry(2.4, 1.3, 3.6), lam2(null, "#e8e4d8", { rough: 0.8 }));
      cabin.position.set(0, 1.6, -0.6); cabin.castShadow = true; g.add(cabin);
      for (let i = -1; i <= 1; i++) {
        const win = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.06), glowWarm);
        win.position.set(i * 0.8, 1.7, 1.25); g.add(win);
      }
      const funnel = new T.Mesh(new T.CylinderGeometry(0.28, 0.34, 1.1, 8), lam2(null, "#d42f2f", { rough: 0.8 }));
      funnel.position.set(0, 2.6, -2.6); g.add(funnel);
      this.ferry = g;
      return g;
    };
    // THE GAS-FACTORY RUINS: broken concrete
    // walls (stepped, tilted, cracked), rusted
    // pipes, rubble, a dead tree, a yellow
    // warning board — the dark twin of the dock.
    const gasRuins = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // main broken wall: two courses + a tilted slab
      const w1 = new T.Mesh(new T.BoxGeometry(4.2, 2.4, 0.55), concreteM);
      w1.position.set(-1.2, 1.2, 0); w1.castShadow = true; w1.receiveShadow = true; g.add(w1);
      const w2 = new T.Mesh(new T.BoxGeometry(2.6, 1.6, 0.55), concreteDarkM);
      w2.position.set(1.8, 0.8, 0.2); w2.castShadow = true; g.add(w2);
      const slab = new T.Mesh(new T.BoxGeometry(2.2, 0.5, 1.6), concreteDarkM);
      slab.position.set(-0.6, 2.7, 0.1); slab.rotation.z = 0.22; slab.rotation.x = 0.1; slab.castShadow = true; g.add(slab);
      const pillar = new T.Mesh(new T.BoxGeometry(0.7, 3.4, 0.7), concreteM);
      pillar.position.set(3.6, 1.7, -0.4); pillar.rotation.z = -0.06; pillar.castShadow = true; g.add(pillar);
      // rusted pipes: horizontal run + a vertical stack
      for (const [py, pz] of [[0.7, 0.9], [1.1, 0.9], [0.9, -0.6]] as [number, number][]) {
        const pipe = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 4.4, 8), rustM);
        pipe.rotation.z = Math.PI / 2; pipe.position.set(0.4, py, pz); pipe.castShadow = true; g.add(pipe);
      }
      const stack = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 2.6, 8), rustM);
      stack.position.set(-3.4, 1.3, -0.8); stack.castShadow = true; g.add(stack);
      // rubble: broken concrete chunks
      for (let i = 0; i < 7; i++) {
        const ch = new T.Mesh(new T.DodecahedronGeometry(0.35 + r() * 0.3, 0), i % 2 ? concreteM : concreteDarkM);
        ch.position.set(rr2(-3.5, 3.5), 0.15, rr2(1.2, 3.2));
        ch.rotation.set(r() * 3, r() * 3, r() * 3); ch.castShadow = true; g.add(ch);
      }
      // dead tree: bare trunk + two branches
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 2.6, 7), woodDarkM);
      trunk.position.set(-4.6, 1.3, -1.2); trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
      const br1 = new T.Mesh(new T.CylinderGeometry(0.05, 0.08, 1.4, 6), woodDarkM);
      br1.position.set(-4.2, 2.8, -1.2); br1.rotation.z = -0.7; g.add(br1);
      const br2 = new T.Mesh(new T.CylinderGeometry(0.04, 0.07, 1.1, 6), woodDarkM);
      br2.position.set(-5.0, 2.6, -1.2); br2.rotation.z = 0.8; g.add(br2);
      // warning board: yellow, on two posts — v2 fix:
      // moved to the SIDE of the ruins (local x -2.8)
      // after v1 put it dead-centre on the shot 4/6
      // camera axis, a big blank yellow card hiding
      // the actors (read as a banned claim board).
      for (const sx of [-3.3, -2.3]) {
        const post = new T.Mesh(new T.BoxGeometry(0.1, 1.4, 0.1), woodDarkM);
        post.position.set(sx, 0.7, 1.2); g.add(post);
      }
      const board = new T.Mesh(new T.BoxGeometry(1.15, 0.8, 0.06), basic("#ffd23e"));
      board.position.set(-2.8, 1.5, 1.2); board.castShadow = true; g.add(board);
      const boardEdge = new T.Mesh(new T.BoxGeometry(1.25, 0.09, 0.08), basic("#d42f2f"));
      boardEdge.position.set(-2.8, 1.08, 1.2); g.add(boardEdge);
      return g;
    };
    // THE MUSEUM: a small white building with a
    // gabled roof + dark windows + a warm door
    const museum = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(3.6, 2.2, 2.6), lam2(null, "#f2f0e8", { rough: 0.9 }));
      base.position.y = 1.1; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const roofL = new T.Mesh(new T.BoxGeometry(2.1, 0.14, 2.9), concreteDarkM);
      roofL.position.set(-0.9, 2.7, 0); roofL.rotation.z = 0.5; roofL.castShadow = true; g.add(roofL);
      const roofR = new T.Mesh(new T.BoxGeometry(2.1, 0.14, 2.9), concreteDarkM);
      roofR.position.set(0.9, 2.7, 0); roofR.rotation.z = -0.5; roofR.castShadow = true; g.add(roofR);
      for (const wx of [-1.2, 1.2]) {
        const win = new T.Mesh(new T.BoxGeometry(0.6, 0.7, 0.06), lam2(null, "#2a3440", { rough: 0.4 }));
        win.position.set(wx, 1.3, 1.33); g.add(win);
      }
      const door = new T.Mesh(new T.BoxGeometry(0.9, 1.5, 0.08), glowWarm);
      door.position.set(0, 0.75, 1.33); g.add(door);
      return g;
    };
    // THE EMPTY TEST CAGES: small wire cages
    // with their doors hanging open — the twist
    // set piece. Metal grey slats, no animal.
    const rabbitCage = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const base = new T.Mesh(new T.CylinderGeometry(0.55, 0.6, 0.1, 10), metalM);
      base.position.y = 0.05; base.castShadow = true; g.add(base);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const slat = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.7, 4), metalM);
        slat.position.set(Math.cos(a) * 0.5, 0.45, Math.sin(a) * 0.5);
        slat.rotation.z = Math.cos(a) * 0.25; slat.rotation.x = -Math.sin(a) * 0.25; g.add(slat);
      }
      const dome = new T.Mesh(new T.SphereGeometry(0.52, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), metalM);
      dome.scale.y = 0.55; dome.position.y = 0.75; dome.castShadow = true; g.add(dome);
      // the door: hanging open at the front
      const door = new T.Group(); door.position.set(0, 0.4, 0.52); door.rotation.y = -1.4; g.add(door);
      for (let i = -1; i <= 1; i++) {
        const s = new T.Mesh(new T.BoxGeometry(0.07, 0.6, 0.03), metalM);
        s.position.set(i * 0.13, 0, 0); door.add(s);
      }
      return g;
    };
    // THE MUSEUM PLAQUE: a tilted stone slab
    // with a gold plate (no text in 3D)
    const plaque = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(1.7, 1.25, 0.16), stoneM);
      slab.position.y = 0.62; slab.rotation.x = -0.18; slab.castShadow = true; slab.receiveShadow = true; g.add(slab);
      const plate = new T.Mesh(new T.BoxGeometry(1.35, 0.9, 0.04), glowGold);
      plate.position.set(0, 0.66, 0.1); plate.rotation.x = -0.18; g.add(plate);
      const base = new T.Mesh(new T.BoxGeometry(1.9, 0.25, 0.7), stoneDarkM);
      base.position.y = 0.12; base.castShadow = true; g.add(base);
      return g;
    };
    // drifting seeds through a set
    const seedTexS = seedTex();
    const seed = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: seedTexS, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.petals.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---- the five sets ----
    const islandSet = (cx: number, role: "dock" | "ruins" | "path" | "feed" | "vista") => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground: the island slab (ends at the shore,
      // z -70) + a front apron — nothing ends
      // inside any camera
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, 120), yardM);
      slab.position.set(0, -0.25, -10); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), grassM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      // the sea: from the shore (z -70) to the
      // horizon — the island's far edge
      const sea = new T.Mesh(new T.PlaneGeometry(280, 200), seaM);
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.1, -170); sea.receiveShadow = true; g.add(sea);
      // distant islets rising from the sea
      const islet = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), grassM);
        m.position.set(x, h / 2 - 0.6, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), grassM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      if (role === "dock") {
        ferryPier(g, PIER_A[0], PIER_A[1]);
        ferryBoat(g, 7.5, -13);
        carrotBasket(g, -3.0, 2.5); carrotBasket(g, 3.0, 2.5); carrotBasket(g, -1.5, -2.0); carrotBasket(g, 1.5, -2.0);
        pine(g, -7.5, -8, 1.2); pine(g, 7.8, -9.5, 1.0); pine(g, -4.5, 9, 0.9);
        rock(g, -8.5, 4.5, 1.4); rock(g, 8.2, 5.5, 1.1); rock(g, -4.2, 7.5, 0.8);
        hill(-30, -72, 9, 5.5); hill(32, -78, 10, 6);
        islet(-60, -120, 12, 7); islet(55, -130, 14, 8);
      } else if (role === "ruins") {
        gasRuins(g, RUIN_B[0], RUIN_B[1]);
        rabbitCage(g, CAGES_B[0], CAGES_B[1], 0.4);
        rabbitCage(g, CAGES_B[0] + 1.6, CAGES_B[1] + 0.8, -0.7);
        rabbitCage(g, CAGES_B[0] - 1.4, CAGES_B[1] + 1.2, 1.2);
        museum(g, 6.5, -9, );
        pine(g, -8, -6, 1.1); pine(g, 8.5, -7, 0.9); pine(g, 3, 9, 1.0);
        carrotBasket(g, -2.5, -2.0); carrotBasket(g, 2.5, -2.0);
        rock(g, -4, -1, 0.8); rock(g, 4, -1, 0.9);
        rock(g, -9, -3, 1.3); rock(g, 9.5, 1, 1.0); rock(g, -5, 7, 0.8); rock(g, 6, 8, 1.1);
        hill(-32, -75, 12, 4.5); hill(32, -78, 13, 5);
        islet(-55, -115, 11, 6); islet(60, -125, 12, 7);
      } else if (role === "path") {
        pine(g, -5.5, -6, 1.1); pine(g, 5.5, -11, 0.9); pine(g, -9, 2, 1.0); pine(g, 8, 3, 1.15);
        pine(g, -6.5, -14, 1.2); pine(g, 6.8, -16, 1.0);
        const path = new T.Mesh(new T.BoxGeometry(2.6, 0.08, 22), stoneM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        carrotBasket(g, -1.8, -1.0); carrotBasket(g, 1.8, -1.0); carrotBasket(g, -1.8, 3.0); carrotBasket(g, 1.8, 3.0);
        rock(g, -9.5, 5, 1.2); rock(g, 9, 6, 1.0); rock(g, -4, 8.5, 0.8);
        hill(0, -50, 34, 12);
        islet(-58, -118, 12, 7); islet(58, -128, 13, 7);
      } else if (role === "feed") {
        plaque(g, PLAQUE_D[0], PLAQUE_D[1]);
        carrotBasket(g, -2.5, -1.0); carrotBasket(g, 2.5, -1.0); carrotBasket(g, -1.5, -3.0); carrotBasket(g, 1.5, -3.0);
        pine(g, -5.5, -8, 1.1); pine(g, 5.5, -9, 1.0); pine(g, -7, 3, 0.9); pine(g, 7, 2, 1.0);
        rock(g, -6.5, 4, 1.0); rock(g, 6.5, 5, 0.9);
        hill(-20, -45, 14, 6); hill(22, -48, 15, 6.5);
        islet(-52, -112, 11, 6); islet(56, -122, 12, 7);
      } else {
        // vista: the whole island — the dock, the
        // ruins, the pine forest, the ferry leaving
        hill(-30, -48, 16, 7); hill(32, -50, 17, 7.5);
        hill(-18, -22, 8, 3); hill(20, -26, 10, 3.5); hill(-28, -32, 9, 3);
        ferryPier(g, 0, -13, );
        ferryBoat(g, 8, -16);
        gasRuins(g, -14, -30, );
        museum(g, 14, -28, );
        pine(g, -7, 3.5, 1.1); pine(g, 7.5, 4.5, 1.0); pine(g, -11, -2, 0.9); pine(g, 10.5, -3, 1.2);
        pine(g, 3.5, 7, 0.8); pine(g, -3.5, 8, 0.9); pine(g, 4, 9, 0.8);
        pine(g, -14, -18, 1.3); pine(g, 16, -20, 1.2); pine(g, -20, -10, 1.1); pine(g, 20, -12, 1.0);
        carrotBasket(g, -1.5, 6); carrotBasket(g, 1.5, 6.5); rock(g, -2.5, 10, 0.8);
        rock(g, -5.5, 6, 1.0); rock(g, 5, 7.5, 0.8); rock(g, -9, 8, 1.2); rock(g, 9.5, 9, 0.9);
        carrotBasket(g, -2.0, 1.0); carrotBasket(g, 2.0, 1.0);
        islet(-60, -120, 13, 7); islet(58, -130, 14, 8); islet(0, -150, 16, 9);
      }
      // drifting seeds through every set
      for (let i = 0; i < 12; i++) seed(g, 0, rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.14, 0.3));
    };
    // ROLE MAPPING — the role for index i MUST be
    // the role of shot i+1 (1A 2C 3A 4B 5D 6B 7A
    // 8C 9A 10E). Do NOT re-swap these.
    islandSet(SET_CXS[0], "dock");
    islandSet(SET_CXS[1], "path");
    islandSet(SET_CXS[2], "dock");
    islandSet(SET_CXS[3], "ruins");
    islandSet(SET_CXS[4], "feed");
    islandSet(SET_CXS[5], "ruins");
    islandSet(SET_CXS[6], "dock");
    islandSet(SET_CXS[7], "path");
    islandSet(SET_CXS[8], "dock");
    islandSet(SET_CXS[9], "vista");

    // ---- clouds: high layered day sky + low haze ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, opacity: op });
    for (let i = 0; i < 14; i++) {
      const sp = new T.Sprite(puffM(0.5));
      const bx = rr2(-60, 150), by = rr2(14, 26), bz = rr2(-70, -15), w = rr2(20, 42);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.45, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.5, 1.1), w });
    }
    for (let i = 0; i < 8; i++) {
      const sp = new T.Sprite(puffM(0.55));
      const bx = rr2(-40, 110), by = rr2(1.5, 4.5), bz = rr2(-55, -28), w = rr2(22, 34);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.4, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.25, 0.6), w });
    }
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
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set(s.light === "golden" ? "#ffcf9e" : "#ffdf9e");
    discMat.opacity = s.light === "golden" ? 0.95 : 0.85;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(60, 95, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 4 * flick;
    this.bounce.color.set("#ffc46a");

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // drifting seeds: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.petals) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // the warm glow breathes: gold → warm
    // orange → pink across the film
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.08 + 0.05 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
    // ---- the ferry bobs gently on the swell ----
    if (this.ferry) {
      this.ferry.position.y = 0.1 + 0.04 * Math.sin(tt * 0.9);
      this.ferry.rotation.z = 0.015 * Math.sin(tt * 0.7 + 1);
      this.ferry.rotation.x = 0.01 * Math.sin(tt * 0.6);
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
      // FIX v3 (5 Des, frames v2f0040/v2f0950/v2f1350):
      // Place.scale NEVER scaled the mesh — it only
      // picked a canvas tier. The baby (scale 0.38)
      // rendered at FULL adult height in v1+v2. The
      // mesh itself must carry the scale (feet stay
      // at p.y: the BODY geometry origin is at the
      // figure's feet). Same fix carries the RABBITS
      // (scale 0.25) in this episode.
      a.mesh.scale.setScalar(sc2);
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
