// Bayi Bali, as one three.js scene for
// the BAYI BALI short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a SUNNY Balinese family yard.
// THE ANOMALY is the BABY HELD HIGH above the
// ground, never touching it, in a yard of
// candi bentar gates, bale pavilions, frangipani
// trees and offerings. Five sets along X: A the
// family yard with the split gate + bale (0),
// B the ceremony yard with the offerings table
// + chicken cage (-30), C the garden path with
// frangipani + the gate at its end (+30), D the
// close set — the woven mat where tiny feet
// touch the earth (+60), E the wide village
// vista with the pura + rice terraces + Mount
// Agung (+90). Every camera looks roughly
// -Z. Ground y = 0 runs FAR past every camera
// (front apron + far slab — the Onsen world-edge
// lesson), and every wide foreground is dressed
// (frangipani, offerings, stones, penjor).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, GATE_A, TABLE_B, CAGE_B, MAT_D, PURA_E } from "./story";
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
// packed-earth yard: warm tan with grass flecks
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
// rice-terrace grass: layered greens
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40 | 0},${140 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${30 + r() * 30 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// paras stone: warm grey-brown, carved look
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
// frangipani foliage: layered greens
const frangTex = () => ctex("frangHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e6b34"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${20 + r() * 22 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.3 + r() * 0.35})` : `rgba(${80 + r() * 50 | 0},${150 + r() * 50 | 0},${60 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dark wood for bale posts, fences, cage slats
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
// thatch: golden-brown straw layers
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#b98d4a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${160 + r() * 30 | 0},${80 + r() * 25 | 0},${0.25 + r() * 0.3})` : `rgba(${130 + r() * 30 | 0},${100 + r() * 25 | 0},${50 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 6, 2 + r() * 8);
  }
});
// woven mat: tan + brown checker weave
const matTex = () => ctex("matHD", 256, 256, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    g.fillStyle = (x + y) % 2 ? "#c8a25e" : "#a8823f";
    g.fillRect(x * 32, y * 32, 32, 32);
  }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${90 + r() * 30 | 0},${70 + r() * 25 | 0},${35 + r() * 15 | 0},${0.15 + r() * 0.2})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 1 + r() * 3);
  }
});
// a single frangipani petal sprite (white + pink)
const petalTex = () => ctex("petalSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(255,244,246,0.95)";
  g.beginPath(); g.ellipse(32, 32, 14, 24, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,190,205,0.9)";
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
  // the chicken-cage door, the holy-water sparkles
  private glowMats: T.MeshBasicMaterial[] = [];
  private cageDoor!: T.Group;
  private sprinkle!: T.Group;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const yardM = lam2(rep(yardTex(), 5, 5), "#ffffff", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const stoneDarkM = lam2(rep(stoneTex(), 1, 1), "#6a5c48", { rough: 1 });
    const frangM = lam2(rep(frangTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#ffffff", { rough: 1 });
    const matM = lam2(rep(matTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const leafM = lam2(null, "#3f7a34", { rough: 0.9 });
    const flowerM = lam2(null, "#f2f7f2", { rough: 0.9 });
    // WARM OFFERING GLOW: unlit Basic — the light
    // source itself. toneMapped false keeps the
    // colour exact (the Kopi coffee lesson).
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
    // lights — warm tropical sun key, soft sky fill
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
    // PARAS STONE: a mossy boulder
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
    // FRANGIPANI TREE: grey trunk + layered green
    // canopy + white-pink flower clusters — tiers sway
    const frangipani = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16, 0.26, 1.6, 8), woodDarkM);
      trunk.position.set(0, 0.8, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.5, 0); g.add(crown);
      const tiers: [number, number][] = [[1.9, 1.1], [1.5, 1.0], [1.1, 0.9]];
      tiers.forEach(([rad, h], i) => {
        const tier = new T.Mesh(new T.SphereGeometry(rad, 10, 8), frangM);
        tier.scale.set(1, h / rad * 0.55, 1);
        tier.position.y = 0.5 + i * 0.7; tier.castShadow = true; crown.add(tier);
      });
      // flower clusters: small white-pink spheres
      for (let i = 0; i < 7; i++) {
        const fl = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), i % 2 ? flowerM : glowPink);
        fl.position.set(rr2(-1.2, 1.2), rr2(0.4, 1.8), rr2(-1.2, 1.2));
        crown.add(fl);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.04 });
      return g;
    };
    // CANANG SARI: a small woven offering basket
    // with flowers + incense — repeated along paths
    const canang = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const basket = new T.Mesh(new T.BoxGeometry(0.4, 0.12, 0.4), matM);
      basket.position.y = 0.06; basket.castShadow = true; g.add(basket);
      for (let i = 0; i < 4; i++) {
        const pet = new T.Mesh(new T.SphereGeometry(0.07, 6, 5), i % 2 ? glowPink : glowGold);
        pet.position.set(rr2(-0.12, 0.12), 0.16, rr2(-0.12, 0.12)); g.add(pet);
      }
      const stick = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.35, 5), woodDarkM);
      stick.position.y = 0.25; g.add(stick);
      return g;
    };
    // PENJOR: a tall curved bamboo pole with a
    // coconut-leaf ornament — sways gently
    const penjor = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 5.5, 7), leafM);
      pole.position.y = 2.75; pole.rotation.z = 0.12; pole.castShadow = true; g.add(pole);
      const ornament = new T.Mesh(new T.SphereGeometry(0.35, 8, 6), glowGold);
      ornament.position.set(0.55, 4.6, 0); g.add(ornament);
      const flag = new T.Mesh(new T.BoxGeometry(0.5, 0.7, 0.02), basic("#ff5a5a"));
      flag.position.set(0.35, 3.3, 0); flag.rotation.z = 0.12; g.add(flag);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // THE CANDI BENTAR: the split gate — two
    // stepped stone towers with a gap between
    // them, the HERO SET of the yard. Stepped
    // courses + carved caps, never a plain slab.
    const candiBentar = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const tower = (tx: number) => {
        const tg = new T.Group(); tg.position.set(tx, 0, 0); g.add(tg);
        const steps: [number, number, number][] = [[1.5, 0.9, 0.9], [1.25, 0.8, 1.7], [1.0, 0.8, 2.4], [0.75, 0.8, 3.1], [0.5, 0.7, 3.7]];
        steps.forEach(([w, h, y], i) => {
          const block = new T.Mesh(new T.BoxGeometry(w, h, w * 0.85), i % 2 ? stoneM : stoneDarkM);
          block.position.y = y; block.castShadow = true; block.receiveShadow = true; tg.add(block);
        });
        const cap = new T.Mesh(new T.ConeGeometry(0.55, 0.8, 4), stoneM);
        cap.position.y = 4.5; cap.rotation.y = Math.PI / 4; cap.castShadow = true; tg.add(cap);
        const finial = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), glowGold);
        finial.position.y = 4.95; tg.add(finial);
        // a small shrine niche with a warm glow
        const niche = new T.Mesh(new T.BoxGeometry(0.4, 0.6, 0.1), glowWarm);
        niche.position.set(0, 1.4, 0.66); tg.add(niche);
        return tg;
      };
      tower(-1.5);
      tower(1.5);
      // low wall wings flanking the gate
      for (const sx of [-1, 1]) {
        const wing = new T.Mesh(new T.BoxGeometry(2.2, 1.1, 0.5), stoneM);
        wing.position.set(sx * 3.0, 0.55, 0); wing.castShadow = true; g.add(wing);
        const wingCap = new T.Mesh(new T.BoxGeometry(2.3, 0.18, 0.6), stoneDarkM);
        wingCap.position.set(sx * 3.0, 1.18, 0); g.add(wingCap);
      }
      return g;
    };
    // THE BALE BENGONG: an open pavilion — four
    // posts, a layered thatch roof, a woven mat
    // floor where the family rests
    const bale = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (const [px, pz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 2.4, 8), woodM);
        post.position.set(px, 1.2, pz); post.castShadow = true; g.add(post);
      }
      const floor = new T.Mesh(new T.BoxGeometry(4.0, 0.25, 3.0), matM);
      floor.position.y = 0.35; floor.castShadow = true; floor.receiveShadow = true; g.add(floor);
      const roof = new T.Mesh(new T.ConeGeometry(3.2, 1.6, 8), thatchM);
      roof.position.y = 3.4; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      const roof2 = new T.Mesh(new T.ConeGeometry(2.4, 1.2, 8), thatchM);
      roof2.position.y = 2.6; roof2.rotation.y = Math.PI / 4; g.add(roof2);
      const finial = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), glowGold);
      finial.position.y = 4.35; g.add(finial);
      return g;
    };
    // THE OFFERINGS TABLE (BANTEN): a low table
    // piled with fruit, flowers and small objects
    // the baby will choose among — the ceremony
    // centrepiece of set B
    const offeringsTable = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const table = new T.Mesh(new T.BoxGeometry(2.6, 0.5, 1.4), woodM);
      table.position.y = 0.45; table.castShadow = true; table.receiveShadow = true; g.add(table);
      const cloth = new T.Mesh(new T.BoxGeometry(2.7, 0.12, 1.5), basic("#d96a8a"));
      cloth.position.y = 0.75; g.add(cloth);
      // fruit piles: small coloured spheres
      const fruits: [number, number, string][] = [[-0.9, 0.2, "#ff8c2e"], [-0.6, 0.3, "#ffd23e"], [0.7, 0.2, "#ff5a5a"], [0.95, 0.3, "#7ac74f"], [0.1, 0.25, "#ff8c2e"]];
      fruits.forEach(([fx, fz, col]) => {
        const f = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, col, { rough: 0.7 }));
        f.position.set(fx, 0.95, fz); f.castShadow = true; g.add(f);
      });
      // the small objects the baby chooses among
      const objs: [number, number, string][] = [[-0.3, -0.3, "#ffd166"], [0.3, -0.35, "#7ab8ff"], [0.0, -0.45, "#ff9ec6"]];
      objs.forEach(([ox, oz, col]) => {
        const o = new T.Mesh(new T.BoxGeometry(0.18, 0.18, 0.18), lam2(null, col, { rough: 0.6 }));
        o.position.set(ox, 0.9, oz); o.rotation.y = 0.4; o.castShadow = true; g.add(o);
      });
      // flower garlands + a warm glow strip
      const glow = new T.Mesh(new T.BoxGeometry(2.4, 0.1, 0.1), glowGold);
      glow.position.set(0, 0.85, 0.68); g.add(glow);
      canang(g, -1.1, 0.9); canang(g, 1.1, 0.9);
      return g;
    };
    // THE CHICKEN CAGE: bamboo slats forming a
    // small dome cage — the womb symbol. The door
    // (world-animated) swings open in shot 9.
    const chickenCage = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const base = new T.Mesh(new T.CylinderGeometry(0.85, 0.9, 0.12, 12), woodM);
      base.position.y = 0.06; base.castShadow = true; g.add(base);
      // slats: thin vertical bamboo strips curving in
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const slat = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.1, 5), woodM);
        slat.position.set(Math.cos(a) * 0.8, 0.6, Math.sin(a) * 0.8);
        slat.rotation.z = Math.cos(a) * 0.35; slat.rotation.x = -Math.sin(a) * 0.35;
        g.add(slat);
      }
      const dome = new T.Mesh(new T.SphereGeometry(0.82, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), thatchM);
      dome.scale.y = 0.6; dome.position.y = 1.05; dome.castShadow = true; g.add(dome);
      const top = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), glowGold);
      top.position.y = 1.55; g.add(top);
      // the door: a slatted panel hinged at the front
      const door = new T.Group(); door.position.set(0, 0.55, 0.82); g.add(door);
      for (let i = -2; i <= 2; i++) {
        const s = new T.Mesh(new T.BoxGeometry(0.09, 0.9, 0.04), woodM);
        s.position.set(i * 0.16, 0, 0); door.add(s);
      }
      const bar = new T.Mesh(new T.BoxGeometry(0.85, 0.07, 0.05), woodDarkM);
      bar.position.y = 0.3; door.add(bar);
      this.cageDoor = door;
      return g;
    };
    // THE WOVEN MAT (set D close set): a large
    // tikar on the ground with petals + canang
    const wovenMat = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const mat = new T.Mesh(new T.BoxGeometry(3.2, 0.08, 2.2), matM);
      mat.position.y = 0.04; mat.receiveShadow = true; g.add(mat);
      canang(g, -1.3, 0.8); canang(g, 1.3, 0.8); canang(g, -1.3, -0.8); canang(g, 1.3, -0.8);
      // scattered frangipani petals on the mat
      for (let i = 0; i < 8; i++) {
        const p = new T.Mesh(new T.SphereGeometry(0.07, 6, 5), i % 2 ? flowerM : glowPink);
        p.scale.y = 0.4; p.position.set(rr2(-1.4, 1.4), 0.1, rr2(-0.9, 0.9)); g.add(p);
      }
      return g;
    };
    // THE PURA: a meru tower — stacked thatch
    // roofs on a stone base, the village temple
    const puraMeru = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const base = new T.Mesh(new T.BoxGeometry(3.4, 1.0, 3.4), stoneM);
      base.position.y = 0.5; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const roofs: [number, number][] = [[2.6, 1.4], [2.0, 1.2], [1.4, 1.0], [0.9, 0.9]];
      roofs.forEach(([w, h], i) => {
        const roof = new T.Mesh(new T.ConeGeometry(w, h, 8), thatchM);
        roof.position.y = 1.6 + i * 1.15; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
      });
      const finial = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), glowGold);
      finial.position.y = 6.3; g.add(finial);
      return g;
    };
    // RICE TERRACES: layered grass steps stepping
    // down toward the camera — never a flat plane
    const terraces = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 6; i++) {
        const step = new T.Mesh(new T.BoxGeometry(26 - i * 2, 0.5, 3.2), i % 2 ? grassM : lam2(rep(grassTex(), 3, 3), "#7ab85a", { rough: 1 }));
        step.position.set(0, -0.1 - i * 0.45, -i * 3.0); step.receiveShadow = true; g.add(step);
        // water glint on every other terrace
        if (i % 2 === 0) {
          const water = new T.Mesh(new T.BoxGeometry(24 - i * 2, 0.06, 2.6), new T.MeshBasicMaterial({ color: "#7ec8e8", toneMapped: false }));
          water.position.set(0, 0.18 - i * 0.45, -i * 3.0); g.add(water);
        }
      }
      return g;
    };
    // frangipani petals drifting through a set
    const petalTexS = petalTex();
    const petal = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: petalTexS, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.petals.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };
    // holy-water sparkles above the ceremony table
    // (shot 6 only — update() shows them)
    {
      const sg = new T.Group(); sg.position.set(-0.5, 1.0, -4.2); this.group.add(sg);
      for (let i = 0; i < 8; i++) {
        const s = new T.Mesh(new T.SphereGeometry(0.05, 6, 5), glowGold);
        s.position.set(rr2(-0.3, 0.3), rr2(-0.2, 0.3), rr2(-0.25, 0.25));
        sg.add(s);
      }
      sg.visible = false;
      this.sprinkle = sg;
    }

    // ---- the five sets ----
    const baliSet = (cx: number, role: "yard" | "ceremony" | "path" | "mat" | "vista") => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground: a long yard slab + a front apron +
      // a far slab — nothing ends inside any camera
      const slab = new T.Mesh(new T.BoxGeometry(40, 0.5, 220), yardM);
      slab.position.set(0, -0.25, -60); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), yardM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      const far = new T.Mesh(new T.BoxGeometry(140, 0.5, 100), grassM);
      far.position.set(0, -0.25, -190); far.receiveShadow = true; g.add(far);
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), grassM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      if (role === "yard") {
        candiBentar(g, GATE_A[0], GATE_A[1], 1);
        bale(g, -5.5, -8, 1);
        penjor(g, -4.2, -4.0); penjor(g, 4.2, -4.0);
        frangipani(g, -7.5, -8, 1.2); frangipani(g, 7.8, -9.5, 1.0); frangipani(g, -4.5, 9, 0.9);
        canang(g, -3.0, 2.5); canang(g, 3.0, 2.5); canang(g, -1.5, -2.0); canang(g, 1.5, -2.0);
        rock(g, -8.5, 4.5, 1.4); rock(g, 8.2, 5.5, 1.1); rock(g, -4.2, 7.5, 0.8);
        hill(-30, -72, 9, 5.5); hill(32, -78, 10, 6);
        frangipani(g, -32, -70, 1.0); frangipani(g, -28, -74, 1.3); frangipani(g, -26, -68, 0.9);
        frangipani(g, 30, -76, 1.1); frangipani(g, 34, -80, 0.9); frangipani(g, 36, -74, 1.2);
      } else if (role === "ceremony") {
        offeringsTable(g, TABLE_B[0], TABLE_B[1]);
        chickenCage(g, CAGE_B[0], CAGE_B[1]);
        bale(g, 5.5, -8, 0.9);
        penjor(g, -5.0, -3.0); penjor(g, 5.0, -3.0);
        frangipani(g, -8, -6, 1.1); frangipani(g, 8.5, -7, 0.9); frangipani(g, 3, 9, 1.0);
        canang(g, -2.5, -2.0); canang(g, 2.5, -2.0); canang(g, -4.0, 0.5); canang(g, 4.0, 0.5);
        canang(g, -2.5, -1.5); canang(g, 2.5, -1.5); rock(g, -4, -1, 0.8); rock(g, 4, -1, 0.9);
        rock(g, -9, -3, 1.3); rock(g, 9.5, 1, 1.0); rock(g, -5, 7, 0.8); rock(g, 6, 8, 1.1);
        wovenMat(g, 0, -2.0);
        hill(-32, -75, 12, 4.5); hill(32, -78, 13, 5);
      } else if (role === "path") {
        candiBentar(g, 0, -13, 1.35);
        penjor(g, -3.5, -4.0); penjor(g, 3.5, -4.0);
        frangipani(g, -5.5, -6, 1.1); frangipani(g, 5.5, -11, 0.9); frangipani(g, -9, 2, 1.0); frangipani(g, 8, 3, 1.15);
        const path = new T.Mesh(new T.BoxGeometry(2.6, 0.08, 22), stoneM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        canang(g, -1.8, -1.0); canang(g, 1.8, -1.0); canang(g, -1.8, 3.0); canang(g, 1.8, 3.0);
        rock(g, -9.5, 5, 1.2); rock(g, 9, 6, 1.0); rock(g, -4, 8.5, 0.8);
        hill(0, -50, 34, 12);
      } else if (role === "mat") {
        wovenMat(g, MAT_D[0], MAT_D[1]);
        frangipani(g, -5.5, -8, 1.1); frangipani(g, 5.5, -9, 1.0); frangipani(g, -7, 3, 0.9); frangipani(g, 7, 2, 1.0);
        penjor(g, -4.0, -3.0); penjor(g, 4.0, -3.0);
        canang(g, -2.5, -1.0); canang(g, 2.5, -1.0);
        rock(g, -6.5, 4, 1.0); rock(g, 6.5, 5, 0.9);
        hill(-20, -45, 14, 6); hill(22, -48, 15, 6.5);
      } else {
        // vista: the whole village — the pura
        // rising over the rice terraces, Mount
        // Agung behind, the yard path leading in
        hill(-30, -48, 16, 7); hill(32, -50, 17, 7.5);
        hill(-18, -22, 8, 3); hill(20, -26, 10, 3.5); hill(-28, -32, 9, 3);
        puraMeru(g, PURA_E[0], PURA_E[1], 1);
        terraces(g, 0, -30);
        // Mount Agung: a big craggy cone far back,
        // green slopes + a mist cap
        const agung = new T.Mesh(craggyCone(26, 22, 7), grassM);
        agung.position.set(0, 8, -95); agung.castShadow = true; g.add(agung);
        const mist = new T.Mesh(new T.SphereGeometry(6, 12, 8), new T.MeshBasicMaterial({ color: "#e8eef4", transparent: true, opacity: 0.35 }));
        mist.scale.set(1.5, 0.25, 1); mist.position.set(0, 14.5, -95); g.add(mist);
        candiBentar(g, 0, -13, 1.1);
        penjor(g, -4.5, -4.0); penjor(g, 4.5, -4.0);
        const path = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 20), stoneM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        frangipani(g, -7, 3.5, 1.1); frangipani(g, 7.5, 4.5, 1.0); frangipani(g, -11, -2, 0.9); frangipani(g, 10.5, -3, 1.2); frangipani(g, 3.5, 7, 0.8);
        frangipani(g, -3.5, 8, 0.9); frangipani(g, 4, 9, 0.8); canang(g, -1.5, 6); canang(g, 1.5, 6.5); rock(g, -2.5, 10, 0.8);
        rock(g, -5.5, 6, 1.0); rock(g, 5, 7.5, 0.8); rock(g, -9, 8, 1.2); rock(g, 9.5, 9, 0.9);
        canang(g, -2.0, 1.0); canang(g, 2.0, 1.0);
      }
      // frangipani petals through every set
      for (let i = 0; i < 12; i++) petal(g, 0, rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.14, 0.3));
    };
    // ROLE MAPPING — the role for index i MUST be
    // the role of shot i+1 (1A 2C 3A 4A 5D 6B 7A
    // 8B 9B 10E). Do NOT re-swap these.
    baliSet(SET_CXS[0], "yard");
    baliSet(SET_CXS[1], "path");
    baliSet(SET_CXS[2], "yard");
    baliSet(SET_CXS[3], "yard");
    baliSet(SET_CXS[4], "mat");
    baliSet(SET_CXS[5], "ceremony");
    baliSet(SET_CXS[6], "yard");
    baliSet(SET_CXS[7], "ceremony");
    baliSet(SET_CXS[8], "ceremony");
    baliSet(SET_CXS[9], "vista");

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
    // frangipani petals: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.petals) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // the offering glow breathes warm: gold → warm
    // orange → pink across the ceremony
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.08 + 0.05 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
    // ---- shot 6: holy-water sparkles above the
    // ceremony table — visible only in the twist
    if (this.sprinkle) {
      const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      this.sprinkle.visible = id === 6;
      // FIX v4: was above the table at y 1.6 — read as
      // random floating dots (v3f0950). Now above the
      // baby's drop spot (-30.5, -4.2), y 1.0.
      this.sprinkle.position.set(-30.5, 1.0 + Math.sin(tt * 2.2) * 0.08, -4.2);
      this.sprinkle.rotation.y = tt * 0.8;
      this.sprinkle.scale.setScalar(1 + 0.1 * Math.sin(tt * 3));
      void u;
    }
    // ---- shot 9: the chicken-cage door swings
    // open over u 0.2..0.6, then holds
    if (this.cageDoor) {
      const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      const open = id === 9 ? smooth(clamp01((u - 0.2) / 0.4)) : 0;
      this.cageDoor.rotation.y = -open * 1.9;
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
      // figure's feet).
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
