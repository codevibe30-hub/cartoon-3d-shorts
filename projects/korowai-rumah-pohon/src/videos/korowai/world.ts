// KOROWAI RUMAH POHON, as one three.js scene —
// the SAMPLE style: textured low-poly 3D, BRIGHT
// DAY swamp jungle in SE Papua, GOLDEN HOUR for
// the city comparison + canopy vista. THE ANOMALY
// is the GIANT BANYAN with the tree house in its
// crown (platform 8.2 m in set A) — leaves, birds
// and canopy sparkles moving from frame 0, the
// hero small below pointing up. Four sets along X:
// A giant tree house clearing (0), B village (30),
// C city 4-storey comparison (-30), E golden
// canopy vista (90). Facts ride on VO + subtitles
// + action; dangers in shot 6 are physical props
// (swamp pool, log, mosquito swarm in cast.ts).
// Every camera looks roughly -Z. Ground y = 0 runs
// FAR past every camera; foregrounds dressed
// (ferns, banana plants, torches, garden beds).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, PLAT_A, PLAT_B_FAM, PLAT_B_TALL, PLAT_E } from "./story";
import { ctex, rep, rng } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

const skyTexDay = () => ctex("sky_day", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2a7fd9");
  gr.addColorStop(0.4, "#5aa8e8");
  gr.addColorStop(0.75, "#a8d8f8");
  gr.addColorStop(1, "#dff2ff");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(200, 120, 4, 200, 120, 110);
  sg.addColorStop(0, "rgba(255,242,176,0.95)"); sg.addColorStop(0.35, "rgba(255,240,190,0.4)"); sg.addColorStop(1, "rgba(255,240,190,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
const skyTexGolden = () => ctex("sky_golden", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#86708c");
  gr.addColorStop(0.35, "#b57d88");
  gr.addColorStop(0.6, "#d3866e");
  gr.addColorStop(0.8, "#e29468");
  gr.addColorStop(1, "#eaa26e");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(200, 150, 4, 200, 150, 130);
  sg.addColorStop(0, "rgba(255,207,158,0.95)"); sg.addColorStop(0.35, "rgba(255,200,140,0.45)"); sg.addColorStop(1, "rgba(255,200,140,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40 | 0},${140 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${30 + r() * 30 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// jungle floor: dark soil + leaf litter speckle
const soilTex = () => ctex("soilHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a3826"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) {
    const v = r();
    g.fillStyle = v < 0.4 ? `rgba(${90 + r() * 50 | 0},${64 + r() * 36 | 0},${36 + r() * 22 | 0},${0.25 + r() * 0.35})`
      : v < 0.75 ? `rgba(${52 + r() * 40 | 0},${96 + r() * 44 | 0},${34 + r() * 24 | 0},${0.2 + r() * 0.3})`
      : `rgba(${30 + r() * 24 | 0},${22 + r() * 16 | 0},${14 + r() * 10 | 0},${0.25 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 7, 1 + r() * 4, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const leafTex = () => ctex("leafHD", 256, 256, (g, r) => {
  g.fillStyle = "#256b2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 30 | 0},${110 + r() * 45 | 0},${35 + r() * 25 | 0},${0.3 + r() * 0.35})` : `rgba(${90 + r() * 55 | 0},${165 + r() * 50 | 0},${65 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// banyan bark: vertical fissured ridges
const barkTex = () => ctex("barkHD", 256, 512, (g, r) => {
  g.fillStyle = "#5a4632"; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 14) {
    g.fillStyle = `rgba(${28 + r() * 20 | 0},${20 + r() * 14 | 0},${12 + r() * 8 | 0},0.65)`;
    g.fillRect(x, 0, 4 + r() * 3, 512);
    g.fillStyle = `rgba(${130 + r() * 40 | 0},${100 + r() * 30 | 0},${64 + r() * 20 | 0},${0.25 + r() * 0.3})`;
    g.fillRect(x + 6, 0, 3, 512);
  }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${60 + r() * 40 | 0},${110 + r() * 44 | 0},${40 + r() * 26 | 0},${0.12 + r() * 0.22})`;
    g.fillRect(r() * 256, r() * 512, 2 + r() * 6, 2 + r() * 5);
  }
});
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
// sago-bark wall panels: vertical pale strips + lashings
const sagoTex = () => ctex("sagoHD", 256, 256, (g, r) => {
  g.fillStyle = "#a8845a"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    g.fillStyle = `rgba(${70 + r() * 30 | 0},${50 + r() * 22 | 0},${28 + r() * 14 | 0},0.6)`;
    g.fillRect(x, 0, 3, 256);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(${190 + r() * 40 | 0},${150 + r() * 34 | 0},${96 + r() * 26 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(x + 3 + r() * 26, r() * 256, 2 + r() * 5, 3 + r() * 9);
    }
  }
  for (const y of [42, 128, 214]) {
    g.fillStyle = "rgba(58,40,22,0.75)"; g.fillRect(0, y, 256, 6);
  }
});
// leaf thatch roof: layered frond rows
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#6a7a34"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 26) {
    g.fillStyle = `rgba(${36 + r() * 22 | 0},${52 + r() * 26 | 0},${18 + r() * 14 | 0},0.55)`;
    g.fillRect(0, y + 20, 256, 6);
    for (let i = 0; i < 110; i++) {
      g.fillStyle = `rgba(${120 + r() * 60 | 0},${140 + r() * 50 | 0},${52 + r() * 30 | 0},${0.25 + r() * 0.35})`;
      g.fillRect(r() * 256, y + r() * 22, 2 + r() * 4, 4 + r() * 9);
    }
  }
});
const stoneTex = () => ctex("stoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 36 | 0},${135 + r() * 36 | 0},${105 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${90 + r() * 24 | 0},${80 + r() * 24 | 0},${60 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(60,52,40,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
});
const plasterTex = () => ctex("plasterHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${175 + r() * 35 | 0},${130 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${160 + r() * 30 | 0},${130 + r() * 30 | 0},${90 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 6);
  }
});
const tileTex = () => ctex("tileHD", 256, 256, (g, r) => {
  g.fillStyle = "#9a4a30"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    g.fillStyle = `rgba(${40 + r() * 20 | 0},${18 + r() * 12 | 0},${10 + r() * 8 | 0},0.5)`;
    g.fillRect(0, y, 256, 4);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${170 + r() * 50 | 0},${85 + r() * 35 | 0},${50 + r() * 25 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + 4 + r() * 18, 3 + r() * 9, 2 + r() * 4);
    }
  }
});
const waterTex = () => ctex("waterHD", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 256);
  gr.addColorStop(0, "#2a6a5a"); gr.addColorStop(0.5, "#3a8a72"); gr.addColorStop(1, "#256050");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${180 + r() * 60 | 0},${230 + r() * 25 | 0},${200 + r() * 30 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 6 + r() * 22, 2 + r() * 3);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const leafSpriteTex = () => ctex("leafSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(120,200,90,0.95)";
  g.beginPath(); g.ellipse(32, 32, 13, 22, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(220,255,200,0.9)";
  g.beginPath(); g.ellipse(32, 40, 7, 11, 0.4, 0, Math.PI * 2); g.fill();
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Leaf = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type Smoke = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number };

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
  private leaves: Leaf[] = [];
  private smokes: Smoke[] = [];
  private waters: T.Mesh[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private glowMats: T.MeshBasicMaterial[] = [];

  constructor(_kit?: unknown) {
    const r = rng(8117);
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const soilM = lam2(rep(soilTex(), 4, 4), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const leafDarkM = lam2(rep(leafTex(), 1, 1), "#9fd08a", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const barkM = lam2(rep(barkTex(), 2, 3), "#ffffff", { rough: 1 });
    const sagoM = lam2(rep(sagoTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#ffffff", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const trunkM = lam2(rep(barkTex(), 1, 2), "#b08a64", { rough: 1 });
    const steelM = lam2(null, "#46586a", { rough: 0.55 });
    const glowGold = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffab5e", toneMapped: false });
    this.glowMats = [glowGold, glowWarm];
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#fff2b0", transparent: true, depthWrite: false, opacity: 0.95, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(44, 44, 1);
      this.sunDisc.position.set(60, 120, -160);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    this.hemi = new T.HemisphereLight(0xdcecff, 0x5a7a48, 0.55);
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

    // JAGGED MULTI-PEAK HILLS (never a plain cone)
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
          const a = uv.getX(i) * Math.PI * 2;
          const push = rad * (0.05 + 0.03 * Math.sin(3 * a + seed));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.02 * Math.sin(5 * a + seed * 2.0) - 0.006), Math.cos(a) * push);
        }
      }
      geo.computeVertexNormals();
      return geo;
    };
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
    // JUNGLE TREE: buttressed trunk + layered crown
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16, 0.34, 2.6, 8), trunkM);
      trunk.position.set(0, 1.3, 0); trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        const root = new T.Mesh(new T.BoxGeometry(0.16, 1.0, 0.7), trunkM);
        root.position.set(Math.sin(a) * 0.42, 0.4, Math.cos(a) * 0.42);
        root.rotation.y = a; root.rotation.x = 0.35; root.castShadow = true; g.add(root);
      }
      const crown = new T.Group(); crown.position.set(0, 2.5, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.9, 0, 1.5], [-1.0, 0.55, 0.25, 1.05], [1.05, 0.6, -0.2, 1.1], [0.15, 1.55, 0.1, 0.95], [-0.5, 1.2, -0.5, 0.8]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 12, 10), r() < 0.5 ? leafM : leafDarkM);
        b.position.set(bx, by, bz); b.scale.y = 0.82; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.035 });
      return g;
    };
    // BANANA / SAGO PALM: trunk + radiating fronds
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.09, 0.14, 1.8, 7), trunkM);
      trunk.position.y = 0.9; trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0.15, 1.85, 0); g.add(crown);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(0.34, 0.04, 1.7), leafM);
        frond.position.set(Math.sin(a) * 0.8, 0.18, Math.cos(a) * 0.8);
        frond.rotation.y = a; frond.rotation.x = 0.5; frond.castShadow = true; crown.add(frond);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.05 });
      return g;
    };
    // FERN clump: layered flattened blobs + fronds
    const fern = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + r();
        const b = new T.Mesh(new T.SphereGeometry(0.42, 9, 7), r() < 0.5 ? leafM : leafDarkM);
        b.position.set(Math.sin(a) * 0.4, 0.3, Math.cos(a) * 0.4);
        b.scale.set(1.15, 0.55, 1.15); b.castShadow = true; g.add(b);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.03 });
      return g;
    };
    const crate = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const box = new T.Mesh(new T.BoxGeometry(0.62, 0.4, 0.62), woodM);
      box.position.y = 0.2; box.castShadow = true; g.add(box);
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.SphereGeometry(0.13, 8, 7), lam2(null, i % 2 ? "#7ac74f" : "#ffd23e", { rough: 0.5 }));
        b.position.set(-0.16 + i * 0.16, 0.5, (i % 2) * 0.14 - 0.07); b.castShadow = true; g.add(b);
      }
      return g;
    };
    // GARDEN BED: soil mound rows + green crop blobs
    const gardenBed = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const bed = new T.Mesh(new T.BoxGeometry(3.2, 0.3, 1.4), soilM);
      bed.position.y = 0.15; bed.castShadow = true; bed.receiveShadow = true; g.add(bed);
      for (let i = 0; i < 6; i++) {
        const crop = new T.Mesh(new T.SphereGeometry(0.3, 9, 7), r() < 0.5 ? leafM : leafDarkM);
        crop.position.set(-1.3 + i * 0.52, 0.48, (i % 2 ? 0.3 : -0.3));
        crop.scale.y = 0.75; crop.castShadow = true; g.add(crop);
      }
      for (const px of [-1.7, 1.7]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.1, 6), woodDarkM);
        post.position.set(px, 0.55, 0); post.castShadow = true; g.add(post);
      }
      return g;
    };
    // TORCH POST: pole + warm flame glow
    const torch = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 1.9, 6), woodDarkM);
      pole.position.y = 0.95; pole.castShadow = true; g.add(pole);
      const cup = new T.Mesh(new T.CylinderGeometry(0.16, 0.09, 0.22, 8), woodM);
      cup.position.y = 1.98; g.add(cup);
      const flame = new T.Mesh(new T.ConeGeometry(0.13, 0.42, 8), glowWarm);
      flame.position.y = 2.28; g.add(flame);
      return g;
    };
    const fence = (parent: THREE.Object3D, x: number, z: number, n = 6, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.0 + (i % 3) * 0.12, 5), woodDarkM);
        post.position.set(i * 0.85, 0.5, 0); post.rotation.z = (i % 2 ? 0.04 : -0.04); post.castShadow = true; g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, n * 0.85, 5), woodDarkM);
      rail.rotation.z = Math.PI / 2; rail.position.set((n - 1) * 0.425, 0.72, 0); g.add(rail);
      return g;
    };
    const bench = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (const ex of [-0.8, 0.8]) {
        const end = new T.Mesh(new T.BoxGeometry(0.08, 0.5, 0.5), steelM);
        end.position.set(ex, 0.25, 0); g.add(end);
      }
      const seat = new T.Mesh(new T.BoxGeometry(1.8, 0.08, 0.55), woodM);
      seat.position.y = 0.48; seat.castShadow = true; g.add(seat);
      const back = new T.Mesh(new T.BoxGeometry(1.8, 0.5, 0.07), woodM);
      back.position.set(0, 0.8, -0.26); back.rotation.x = -0.15; g.add(back);
      return g;
    };
    const leafTexS = leafSpriteTex();
    const leafCols = ["#ffd166", "#fff3b0", "#b8e986", "#ffffff", "#f7c948"];
    const leaf = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number, col: string) => {
      const mat = new T.SpriteMaterial({ map: leafTexS, color: col, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.leaves.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };
    // RIVER: rippling water strip + muddy banks
    const river = (parent: THREE.Object3D, x: number, z: number, w: number, len: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const water = new T.Mesh(new T.BoxGeometry(w, 0.1, len), lam2(rep(waterTex(), 3, 6), "#ffffff", { rough: 0.35 }));
      water.position.y = 0.02; water.receiveShadow = true; g.add(water);
      for (const sx of [-w / 2 - 0.6, w / 2 + 0.6]) {
        const bank = new T.Mesh(new T.BoxGeometry(1.2, 0.35, len), soilM);
        bank.position.set(sx, 0.17, 0); bank.castShadow = true; bank.receiveShadow = true; g.add(bank);
      }
      for (let i = 0; i < 5; i++) {
        const disc = new T.Mesh(new T.CircleGeometry(0.8 + r() * 0.8, 12), new T.MeshBasicMaterial({ color: "#bfe8dd", transparent: true, opacity: 0.25, depthWrite: false }));
        disc.rotation.x = -Math.PI / 2; disc.position.set((r() - 0.5) * (w - 1), 0.08, (r() - 0.5) * (len - 2)); g.add(disc);
        this.waters.push(disc);
      }
      return g;
    };
    // CANOE: hollowed log hull + seats + paddle
    const canoe = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0.08, z); g.rotation.y = rotY; parent.add(g);
      const hull = new T.Mesh(new T.CylinderGeometry(0.42, 0.3, 4.2, 10, 1, false, 0, Math.PI), woodM);
      hull.rotation.z = Math.PI / 2; hull.rotation.y = Math.PI / 2; hull.position.y = 0.32; hull.castShadow = true; g.add(hull);
      const rim2 = new T.Mesh(new T.BoxGeometry(0.8, 0.08, 4.2), woodDarkM);
      rim2.position.y = 0.36; g.add(rim2);
      for (let i = 0; i < 2; i++) {
        const seat = new T.Mesh(new T.BoxGeometry(0.6, 0.07, 0.4), woodM);
        seat.position.set(0, 0.42, -0.9 + i * 1.6); g.add(seat);
      }
      const paddle = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.7, 6), woodDarkM);
      paddle.rotation.z = 0.7; paddle.position.set(0.45, 0.7, -1.2); g.add(paddle);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // CITY BUILDING (set C comparison): textured box
    // + glowing window grid + roof trim
    const cityBuilding = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, wallCol = "#e8dcc4", winCol = "#ffab5e") => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(w, h, d), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const winM = new T.MeshBasicMaterial({ color: winCol, toneMapped: false });
      const cols = Math.max(2, Math.floor(w / 1.4)), rows = Math.max(2, Math.floor(h / 1.6));
      for (let ci = 0; ci < cols; ci++) {
        for (let ri = 0; ri < rows; ri++) {
          if (r() < 0.25) continue;
          const win = new T.Mesh(new T.BoxGeometry(0.55, 0.7, 0.06), winM);
          win.position.set(-w / 2 + 0.8 + ci * ((w - 1.6) / Math.max(1, cols - 1)), 1.2 + ri * ((h - 2.0) / Math.max(1, rows - 1)), d / 2 + 0.03);
          g.add(win);
        }
      }
      const band = new T.Mesh(new T.BoxGeometry(w + 0.2, 0.5, d + 0.2), lam2(rep(tileTex(), 2, 1), "#b5502a", { rough: 0.9 }));
      band.position.y = h + 0.25; band.castShadow = true; g.add(band);
      const roof = new T.Mesh(new T.BoxGeometry(w + 0.4, 0.18, d + 0.4), lam2(null, "#5a4a3a", { rough: 0.95 }));
      roof.position.y = h + 0.6; g.add(roof);
      const tank = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.8, 8), steelM);
      tank.position.set(w / 4, h + 1.1, 0); tank.castShadow = true; g.add(tank);
      return g;
    };

    // ---- THE TREE HOUSE: giant banyan trunk with
    // buttress roots + branches + layered crown, a
    // lashed platform at platY, sago-bark walls, a
    // leaf-thatch gable roof, support poles, railing,
    // firewood + pots, hearth smoke. Platform front
    // edge at z + 2.4 (cast.ts MUST match: locals
    // stand at z + 2.0), house front wall at z + 1.3.
    const treeHouse = (parent: THREE.Object3D, x: number, z: number, platY: number, s = 1, ladder = true) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const py = platY / s;
      // trunk: tapered, fissured bark, slight lean
      const trunk = new T.Mesh(new T.CylinderGeometry(0.62, 1.05, py + 3.6, 12), barkM);
      trunk.position.set(0, (py + 3.6) / 2, 0); trunk.rotation.z = 0.02;
      trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);
      // buttress roots
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const root = new T.Mesh(new T.BoxGeometry(0.34, 2.4, 1.7), barkM);
        root.position.set(Math.sin(a) * 1.05, 0.95, Math.cos(a) * 1.05);
        root.rotation.y = a; root.rotation.x = 0.42; root.castShadow = true; g.add(root);
      }
      // aerial roots hanging from branches
      for (let i = 0; i < 7; i++) {
        const a = r() * Math.PI * 2, d = 1.6 + r() * 1.6;
        const vine = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 2.2 + r() * 1.6, 5), trunkM);
        vine.position.set(Math.sin(a) * d, py + 1.6, Math.cos(a) * d);
        vine.rotation.z = (r() - 0.5) * 0.14; g.add(vine);
      }
      // branches above the roof
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.7;
        const br = new T.Mesh(new T.CylinderGeometry(0.14, 0.3, 3.4, 8), barkM);
        br.position.set(Math.sin(a) * 1.5, py + 3.1, Math.cos(a) * 1.5);
        br.rotation.z = Math.sin(a) * 0.85; br.rotation.x = -Math.cos(a) * 0.85;
        br.castShadow = true; g.add(br);
      }
      // layered crown blobs (swaying)
      const crown = new T.Group(); crown.position.set(0, py + 3.4, 0); g.add(crown);
      const cblobs: [number, number, number, number][] = [[0, 1.3, 0, 2.6], [-2.3, 0.7, 0.5, 1.9], [2.4, 0.8, -0.4, 2.0], [0.4, 2.5, 0.2, 1.7], [-1.2, 1.9, -1.1, 1.5], [1.5, 2.0, 1.0, 1.4]];
      for (const [bx, by, bz, br] of cblobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 13, 11), r() < 0.5 ? leafM : leafDarkM);
        b.position.set(bx, by, bz); b.scale.y = 0.8; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.022 });
      // support poles: ground to platform corners
      for (const [px, pz] of [[-2.9, 2.0], [2.9, 2.0], [-2.9, -2.0], [2.9, -2.0]] as [number, number][]) {
        const len = Math.hypot(py, 0.9);
        const pole = new T.Mesh(new T.CylinderGeometry(0.11, 0.14, len, 7), trunkM);
        pole.position.set(px * 1.12, py / 2, pz * 1.12);
        pole.rotation.z = px > 0 ? 0.1 : -0.1;
        pole.rotation.x = pz > 0 ? -0.1 : 0.1;
        pole.castShadow = true; g.add(pole);
      }
      // platform: lashed planks + edge beams
      const plat = new T.Mesh(new T.BoxGeometry(6.6, 0.28, 4.8), lam2(rep(woodTex(), 3, 2), "#c9a45e", { rough: 0.95 }));
      plat.position.set(0, py - 0.14, 0); plat.castShadow = true; plat.receiveShadow = true; g.add(plat);
      for (const ez of [-2.4, 2.4]) {
        const beam = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 6.8, 6), woodDarkM);
        beam.rotation.z = Math.PI / 2; beam.position.set(0, py - 0.3, ez); g.add(beam);
      }
      // house: sago-bark walls, front wall z +1.3
      const house = new T.Mesh(new T.BoxGeometry(4.8, 2.3, 3.4), sagoM);
      house.position.set(0, py + 1.15, -0.4); house.castShadow = true; house.receiveShadow = true; g.add(house);
      // door (dark opening) + warm hearth windows
      const door = new T.Mesh(new T.BoxGeometry(0.85, 1.7, 0.08), lam2(null, "#241a10", { rough: 1 }));
      door.position.set(-0.9, py + 0.85, 1.34); g.add(door);
      for (const wx of [0.7, 1.8]) {
        const win = new T.Mesh(new T.BoxGeometry(0.62, 0.62, 0.08), glowWarm);
        win.position.set(wx, py + 1.45, 1.34); g.add(win);
        const frame = new T.Mesh(new T.BoxGeometry(0.74, 0.08, 0.1), woodDarkM);
        frame.position.set(wx, py + 1.8, 1.34); g.add(frame);
      }
      // thatch gable roof: two sloped slabs + ridge log
      for (const rs of [-1, 1]) {
        const slab = new T.Mesh(new T.BoxGeometry(5.6, 0.16, 2.6), thatchM);
        slab.position.set(0, py + 2.95, -0.4 + rs * 1.05);
        slab.rotation.x = rs * 0.62; slab.castShadow = true; g.add(slab);
      }
      const ridge = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 5.8, 7), woodDarkM);
      ridge.rotation.z = Math.PI / 2; ridge.position.set(0, py + 3.62, -0.4); ridge.castShadow = true; g.add(ridge);
      // gable triangles (sago panels)
      for (const gx of [-2.4, 2.4]) {
        const tri = new T.Mesh(new T.CylinderGeometry(1.55, 1.55, 0.1, 3), sagoM);
        tri.rotation.z = Math.PI / 2; tri.rotation.y = Math.PI / 2;
        tri.scale.set(1, 1, 0.72);
        tri.position.set(gx, py + 2.85, -0.4); g.add(tri);
      }
      // railing sticks along the platform front
      for (let i = 0; i < 9; i++) {
        const stick = new T.Mesh(new T.CylinderGeometry(0.035, 0.04, 0.85, 5), woodDarkM);
        stick.position.set(-3.1 + i * 0.78, py + 0.42, 2.32);
        stick.rotation.z = (i % 2 ? 0.05 : -0.05); g.add(stick);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 6.4, 5), woodDarkM);
      rail.rotation.z = Math.PI / 2; rail.position.set(0, py + 0.82, 2.32); g.add(rail);
      // firewood stack + clay pots + rattan coil
      for (let i = 0; i < 5; i++) {
        const log = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.9, 6), trunkM);
        log.rotation.z = Math.PI / 2;
        log.position.set(-2.7, py + 0.1 + (i > 2 ? 0.17 : 0), 1.7 + (i % 3) * 0.2);
        log.castShadow = true; g.add(log);
      }
      for (const [px, pz] of [[2.7, 1.8], [3.0, 1.3]] as [number, number][]) {
        const pot = new T.Mesh(new T.SphereGeometry(0.26, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
        pot.scale.y = 1.15; pot.position.set(px, py + 0.28, pz); pot.castShadow = true; g.add(pot);
      }
      const coil = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 7, 14), lam2(null, "#c9a45e", { rough: 0.9 }));
      coil.rotation.x = Math.PI / 2; coil.position.set(2.5, py + 0.08, 0.6); g.add(coil);
      // hearth smoke sprites rising from the ridge
      for (let i = 0; i < 4; i++) {
        const mat = new T.SpriteMaterial({ map: puffTex(), color: "#e8e4da", transparent: true, depthWrite: false, opacity: 0.4 });
        const sp = new T.Sprite(mat);
        sp.position.set(x + 1.2 * s, platY + 3.8 * s, z - 0.4 * s);
        sp.scale.set(1.2, 1.2, 1); sp.renderOrder = 2;
        parent.add(sp);
        this.smokes.push({ s: sp, mat, bx: x + 1.2 * s, by: platY + 3.8 * s, bz: z - 0.4 * s, ph: i / 4 });
      }
      // THE NOTCHED-POLE LADDER: one leaning trunk
      // with cut notches, foot at local (1.9, 0, 4.8)
      // (set A world (1.9,0,-4.2)), top at platform
      // front edge (0.9, py, 2.2) — cast.ts MUST match.
      if (ladder) {
        const foot: [number, number, number] = [1.9, 0, 4.8];
        const top: [number, number, number] = [0.9, py, 2.2];
        const dir = new T.Vector3(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]);
        const len = dir.length();
        const pole = new T.Mesh(new T.CylinderGeometry(0.13, 0.17, len, 8), trunkM);
        pole.position.set((foot[0] + top[0]) / 2, (foot[1] + top[1]) / 2, (foot[2] + top[2]) / 2);
        pole.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
        pole.castShadow = true; g.add(pole);
        const nNotch = Math.max(8, Math.floor(py * 1.7));
        for (let i = 1; i < nNotch; i++) {
          const p = i / nNotch;
          const notch = new T.Mesh(new T.BoxGeometry(0.42, 0.07, 0.3), woodDarkM);
          notch.position.set(foot[0] + dir.x * p, foot[1] + dir.y * p, foot[2] + dir.z * p + 0.12);
          notch.castShadow = true; g.add(notch);
        }
      }
      return g;
    };

    // ---- the four sets ----
    const baseSet = (cx: number, groundM: THREE.Material, depth = 120, zc = -10) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, depth), groundM);
      slab.position.set(0, -0.25, zc); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), grassM);
      apron.position.set(0, -0.28, 30); apron.receiveShadow = true; g.add(apron);
      return g;
    };
    const forestM = lam2(rep(leafTex(), 5, 5), "#ffffff", { rough: 1 });
    const jungleRing = (g: THREE.Object3D, cx: number) => {
      const spots: [number, number, number][] = [
        [-8, -14, 2.2], [8.5, -15, 2.4], [-13, -10, 2.0], [13.5, -11, 2.1],
        [-6, -20, 2.8], [6.5, -21, 2.9], [0, -24, 3.2], [-16, -18, 2.6],
        [16.5, -19, 2.7], [-11, -4, 1.7], [11.5, -5, 1.8], [-18, -8, 2.3], [18, -9, 2.4],
      ];
      for (const [x, z, s] of spots) tree(g, x, z, s);
      for (const [x, z, s] of [[-5.5, -7, 1.3], [6, -8, 1.4], [-7, -2, 1.1], [7.5, -3, 1.2]] as [number, number, number][]) palm(g, x, z, s);
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), forestM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-34, -95, 13, 6.5); hill(36, -100, 14, 7); hill(0, -115, 16, 8);
    };

    // SET A — giant tree house clearing: banyan +
    // house at (0,-9) platform PLAT_A, river left,
    // swamp pool + log front (shot 6), garden beds,
    // torches, ferns framing the foreground.
    {
      const g = baseSet(SET_CXS[0], soilM);
      const clearing = new T.Mesh(new T.CircleGeometry(9, 24), lam2(rep(soilTex(), 3, 3), "#d8c8a8", { rough: 1 }));
      clearing.rotation.x = -Math.PI / 2; clearing.position.set(0, 0.03, -5); clearing.receiveShadow = true; g.add(clearing);
      treeHouse(g, 0, -9, PLAT_A, 1);
      river(g, -11, -4, 4, 36);
      canoe(g, -11, -1, 0.25);
      jungleRing(g, 0);
      // swamp pool + fallen log (shot 6 dangers)
      const pool = new T.Mesh(new T.CircleGeometry(2.9, 20), lam2(rep(waterTex(), 2, 2), "#bfe0cc", { rough: 0.3 }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(0.5, 0.05, -5.2); pool.receiveShadow = true; g.add(pool);
      for (let i = 0; i < 4; i++) {
        const disc = new T.Mesh(new T.CircleGeometry(0.5 + r() * 0.5, 12), new T.MeshBasicMaterial({ color: "#bfe8dd", transparent: true, opacity: 0.3, depthWrite: false }));
        disc.rotation.x = -Math.PI / 2; disc.position.set(0.5 + (r() - 0.5) * 3.6, 0.09, -5.2 + (r() - 0.5) * 3.2); g.add(disc);
        this.waters.push(disc);
      }
      const log = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 3.6, 10), barkM);
      log.rotation.z = Math.PI / 2; log.rotation.y = 0.25;
      log.position.set(0.7, 0.3, -4.6); log.castShadow = true; log.receiveShadow = true; g.add(log);
      for (let i = 0; i < 8; i++) {
        const reed = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 1.3 + r() * 0.7, 5), leafM);
        const a = r() * Math.PI * 2;
        reed.position.set(0.5 + Math.cos(a) * 2.8, 0.6, -5.2 + Math.sin(a) * 2.8);
        reed.rotation.z = (r() - 0.5) * 0.25; g.add(reed);
      }
      gardenBed(g, 5.8, -6.5, 0.2); gardenBed(g, -5.6, -8.5, -0.15);
      torch(g, -3.6, -2.2); torch(g, 3.8, -2.6);
      fern(g, -4.6, 1.8, 1.5); fern(g, 4.8, 2.2, 1.6); fern(g, -5.4, -3.4, 1.2); fern(g, 5.6, -3.8, 1.25);
      palm(g, -4.9, 0.6, 1.35); palm(g, 5.2, 0.9, 1.45);
      crate(g, -3.9, -5.6); crate(g, 4.4, -5.2);
      rock(g, -3.2, -7.6, 1.1); rock(g, 4.1, -8.2, 0.9);
      fence(g, -6.4, -1.2, 5, 0.3);
    }
    // SET B — village: family house (-4,-10) plat
    // PLAT_B_FAM, tall prestige house (6,-14) plat
    // PLAT_B_TALL, garden beds, river right.
    {
      const g = baseSet(SET_CXS[3], soilM, 70, -8);
      const clearing = new T.Mesh(new T.CircleGeometry(11, 24), lam2(rep(soilTex(), 3, 3), "#d8c8a8", { rough: 1 }));
      clearing.rotation.x = -Math.PI / 2; clearing.position.set(0, 0.03, -6); clearing.receiveShadow = true; g.add(clearing);
      treeHouse(g, -4, -10, PLAT_B_FAM, 0.85);
      treeHouse(g, 6, -14, PLAT_B_TALL, 1.05);
      treeHouse(g, -11, -16, 7.2, 0.8, false);
      river(g, 12.5, -5, 4, 34);
      canoe(g, 12.5, -2, -0.2);
      jungleRing(g, 30);
      gardenBed(g, -1.5, -6.8, 0.1); gardenBed(g, 2.8, -7.6, -0.2); gardenBed(g, -7.5, -5.4, 0.3);
      torch(g, -2.4, -3.0); torch(g, 3.4, -3.4); torch(g, 0.4, -8.8);
      fern(g, -5.2, 1.6, 1.5); fern(g, 5.6, 2.0, 1.6);
      palm(g, -6.2, -1.5, 1.3); palm(g, 8.6, -6.5, 1.4);
      crate(g, -0.6, -5.0); crate(g, 4.8, -5.6);
      rock(g, 1.8, -9.4, 1.0);
      fence(g, -8.6, -2.4, 6, -0.2);
    }
    // SET C — city comparison (GOLDEN): 4-storey
    // building (0,-11) h 9.5, neighbours, street.
    {
      const g = baseSet(SET_CXS[8], lam2(rep(stoneTex(), 3, 3), "#9aa0a6", { rough: 0.95 }), 60, -8);
      const street = new T.Mesh(new T.BoxGeometry(22, 0.14, 9), lam2(rep(stoneTex(), 4, 2), "#7a8087", { rough: 0.95 }));
      street.position.set(0, 0.07, -4.5); street.receiveShadow = true; g.add(street);
      for (let i = 0; i < 5; i++) {
        const stripe = new T.Mesh(new T.BoxGeometry(0.7, 0.03, 2.4), lam2(null, "#f7f5ef", { rough: 0.9 }));
        stripe.position.set(-2.8 + i * 1.4, 0.16, -2.2); stripe.receiveShadow = true; g.add(stripe);
      }
      cityBuilding(g, 0, -11, 7, 9.5, 5, "#e8c8a0");
      cityBuilding(g, -8.5, -12, 6, 7, 5, "#d89a6a");
      cityBuilding(g, 8.5, -12.5, 6, 8, 5, "#c98a7a");
      cityBuilding(g, -15, -11, 5, 6, 5, "#e8b070");
      cityBuilding(g, 15, -11.5, 5, 9, 5, "#d8a888");
      tree(g, -5.6, -5.5, 1.0); tree(g, 5.8, -5.8, 1.1);
      bench(g, -3.6, -3.4, 0.2); bench(g, 3.8, -3.6, -0.2);
      torch(g, -6.4, -2.4); torch(g, 6.6, -2.6);
      fern(g, -5.0, 1.8, 1.2); fern(g, 5.4, 2.0, 1.3);
    }
    // SET E — golden canopy vista: giant house
    // (0,-14) plat PLAT_E over a sea of canopy,
    // river glinting in front, hills behind.
    {
      const g = baseSet(90, soilM, 70, -10);
      treeHouse(g, 0, -14, PLAT_E, 1.12);
      river(g, 0, -4.5, 5, 44, Math.PI / 2);
      canoe(g, 4.5, -4.5, Math.PI / 2);
      jungleRing(g, 90);
      // canopy sea blobs at ground level around
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const d = 9 + r() * 7;
        const b = new T.Mesh(new T.SphereGeometry(2.2 + r() * 1.6, 11, 9), r() < 0.5 ? leafM : leafDarkM);
        b.position.set(Math.sin(a) * d, 0.8 + r() * 0.8, -10 + Math.cos(a) * d * 0.7);
        b.scale.y = 0.62; b.castShadow = true; g.add(b);
      }
      torch(g, -3.4, -2.0); torch(g, 3.6, -2.4);
      fern(g, -4.8, 2.0, 1.6); fern(g, 5.0, 2.4, 1.7);
      palm(g, -5.4, 0.4, 1.5); palm(g, 5.8, 0.8, 1.55);
      gardenBed(g, -6.4, -6.8, 0.25); gardenBed(g, 6.8, -7.2, -0.2);
      crate(g, -2.8, -5.8);
    }
    // drifting canopy sparkles through every set
    for (const cx of [0, 30, -30, 90]) for (let i = 0; i < 6; i++) leaf(this.group, 0, cx + rr2(-10, 10), rr2(1, 9), rr2(-12, 6), rr2(0.07, 0.16), leafCols[i % leafCols.length]);

    // ---- clouds ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), color: "#ffffff", transparent: true, depthWrite: false, opacity: op });
    for (let i = 0; i < 14; i++) {
      const sp = new T.Sprite(puffM(0.45));
      const bx = rr2(-70, 160), by = rr2(16, 30), bz = rr2(-75, -18), w = rr2(20, 42);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.45, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.5, 1.1), w });
    }
    for (let i = 0; i < 8; i++) {
      const sp = new T.Sprite(puffM(0.38));
      const bx = rr2(-50, 130), by = rr2(3, 7), bz = rr2(-58, -30), w = rr2(22, 34);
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
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantSky = s.light === "golden" ? skyTexGolden() : skyTexDay();
    if (skyMat.map !== wantSky) { skyMat.map = wantSky; skyMat.needsUpdate = true; }
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set(s.light === "golden" ? "#ffcf9e" : "#fff2b0");
    discMat.opacity = 0.95;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(60, 120, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 4.5, -8);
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
    for (const pt of this.leaves) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 6.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    for (const w of this.waters) {
      const wp = 1 + 0.03 * Math.sin(tt * 2.4 + w.position.x * 1.7);
      w.scale.set(wp, 1, wp);
    }
    // hearth smoke: puffs rise, drift, grow, fade
    for (const sm of this.smokes) {
      const cyc2 = (tt * 0.14 + sm.ph) % 1;
      sm.s.position.set(sm.bx + cyc2 * 1.6 + Math.sin(tt * 0.9 + sm.ph * 9) * 0.2, sm.by + cyc2 * 3.2, sm.bz);
      const ss = 0.9 + cyc2 * 2.0;
      sm.s.scale.set(ss, ss, 1);
      sm.mat.opacity = 0.42 * (1 - cyc2) * Math.min(1, cyc2 * 6);
    }
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.08 + 0.05 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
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
