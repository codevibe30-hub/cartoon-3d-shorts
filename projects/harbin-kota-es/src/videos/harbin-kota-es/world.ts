// Harbin Kota Es, as one three.js scene for
// the HARBIN KOTA ES short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, WINTER NIGHT in Harbin throughout.
// THE ANOMALY is the GLOWING ICE PALACE: towers
// of ice blocks lit from within in blue/cyan/
// pink, snow falling, the frozen Songhua River
// behind. Five sets along X: A the ice palace
// plaza (0), B the frozen river with the ice
// harvest (-30), C the snow path with lanterns
// (+30), D the ice slide close set (+60), E the
// wide festival vista with the giant snow
// sculpture (+90). Every camera looks roughly
// -Z. Ground y = 0 runs FAR past every camera
// (front apron + far slab — the Onsen world-edge
// lesson), and every wide foreground is dressed
// (snowdrifts, pines, lanterns, ice blocks).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, PALACE_A, HARVEST_B, SLIDE_D, SCULPTURE_E } from "./story";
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

// night sky: deep blue up top, lighter steel blue
// at the horizon — graded, never flat, stars on top
const skyTexNight = () => ctex("sky_night", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#040a14");
  gr.addColorStop(0.45, "#0a1828");
  gr.addColorStop(0.78, "#12283f");
  gr.addColorStop(1, "#1d3a5c");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 220; i++) {
    const a = 0.25 + r() * 0.75, s = r() < 0.85 ? 1 : 2;
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.fillRect(r() * 256, r() * 300, s, s);
  }
});
// snow ground: pale blue-white with sparkles +
// soft drifts — never flat
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#dfe9f4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${190 + r() * 50 | 0},${205 + r() * 40 | 0},${230 + r() * 25 | 0},${0.25 + r() * 0.35})` : `rgba(${150 + r() * 40 | 0},${170 + r() * 35 | 0},${205 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.4})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(${120 + r() * 40 | 0},${140 + r() * 40 | 0},${180 + r() * 40 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// frozen river: pale ice blue with cracks,
// pressure ridges + white frost streaks
const riverTex = () => {
  const t = ctex("riverIceHD", 512, 512, (g, r) => {
    g.fillStyle = "#9fc4dd"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) {
      const y = r() * 512;
      g.strokeStyle = `rgba(${200 + r() * 55 | 0},${225 + r() * 30 | 0},${245 + r() * 10 | 0},${0.15 + r() * 0.25})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath(); g.moveTo(r() * 100, y);
      g.bezierCurveTo(150 + r() * 100, y + (r() - 0.5) * 14, 300 + r() * 100, y + (r() - 0.5) * 14, 512, y + (r() - 0.5) * 10);
      g.stroke();
    }
    // cracks: dark jagged polylines
    for (let i = 0; i < 26; i++) {
      let x = r() * 512, y = r() * 512;
      g.strokeStyle = `rgba(${40 + r() * 30 | 0},${70 + r() * 30 | 0},${110 + r() * 30 | 0},${0.35 + r() * 0.3})`;
      g.lineWidth = 1 + r() * 1.5;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.35})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
    }
  });
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  return t;
};
// ice block: pale cyan with inner streaks +
// bubble flecks — the cut river ice
const iceTex = () => ctex("iceBlockHD", 256, 256, (g, r) => {
  g.fillStyle = "#a8d8ea"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    const y = r() * 256;
    g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`;
    g.lineWidth = 1 + r() * 3;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + (r() - 0.5) * 20, 170, y + (r() - 0.5) * 20, 256, y); g.stroke();
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.4})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 2.5, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(${60 + r() * 40 | 0},${120 + r() * 40 | 0},${170 + r() * 30 | 0},${0.2 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 2 + r() * 6, 0, Math.PI * 2); g.fill();
  }
});
// snow pine needles: layered dark greens
const pineTex = () => ctex("pineHD", 256, 256, (g, r) => {
  g.fillStyle = "#1e4a2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${16 + r() * 22 | 0},${70 + r() * 40 | 0},${30 + r() * 20 | 0},${0.3 + r() * 0.35})` : `rgba(${70 + r() * 50 | 0},${130 + r() * 50 | 0},${70 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dark wood for stalls, fences, sleds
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
// rock face (shared with the series look)
const rockTex = () => ctex("rockHD", 256, 256, (g, r) => {
  g.fillStyle = "#6a7080"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${90 + r() * 36 | 0},${96 + r() * 36 | 0},${110 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${50 + r() * 24 | 0},${56 + r() * 24 | 0},${72 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// a single snowflake sprite
const flakeTex = () => ctex("flakeSprite", 64, 64, (g) => {
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 3;
  for (let a = 0; a < 3; a++) {
    const th = (a * Math.PI) / 3;
    g.beginPath();
    g.moveTo(32 - Math.cos(th) * 26, 32 - Math.sin(th) * 26);
    g.lineTo(32 + Math.cos(th) * 26, 32 + Math.sin(th) * 26);
    g.stroke();
  }
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.beginPath(); g.arc(32, 32, 4, 0, Math.PI * 2); g.fill();
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Flake = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };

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
  private moonDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private sways: Sway[] = [];
  private flakes: Flake[] = [];
  private sunCache = new Map<number, T.Vector3>();
  // animated rigs: the palace glow blocks (colour
  // shifts), the harvest saw, the river truck,
  // the slide sled, the breath puffs
  private glowMats: T.MeshBasicMaterial[] = [];
  private saw!: T.Group;
  private truck!: T.Group;
  private sled!: T.Group;
  private riverTexRef!: THREE.Texture;

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const snowM = lam2(rep(snowTex(), 5, 5), "#ffffff", { rough: 1 });
    const riverM = lam2(rep(riverTex(), 3, 3), "#ffffff", { rough: 0.35 });
    const iceM = lam2(rep(iceTex(), 1, 1), "#ffffff", { rough: 0.25 });
    // FIX (still check 5 Des): opaque tower blocks
    // hid the glow cores completely — frame 0 was
    // flat blue bands. Tower courses are
    // translucent (opacity 0.6) so the lit core
    // glows through, plus glow strips + windows
    // on the outside face.
    const iceTowerM = twoTone(new T.MeshLambertMaterial({ map: rep(iceTex(), 1, 1), transparent: true, opacity: 0.6 }));
    const iceDeepM = lam2(rep(iceTex(), 1, 1), "#8fc8e8", { rough: 0.3 });
    const pineM = lam2(rep(pineTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const rockM = lam2(rep(rockTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const snowCapM = lam2(null, "#f2f7fc", { rough: 0.9 });
    // GLOWING ICE: unlit Basic blocks inside the
    // towers — the light source itself. toneMapped
    // false keeps the colour exact (the Kopi
    // coffee lesson: unlit + toneMapped false is
    // what actually reads through a pale wall).
    const glowBlue = new T.MeshBasicMaterial({ color: "#37c8ff", toneMapped: false });
    const glowCyan = new T.MeshBasicMaterial({ color: "#4df0d8", toneMapped: false });
    const glowPink = new T.MeshBasicMaterial({ color: "#ff7ad9", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    this.glowMats = [glowBlue, glowCyan, glowPink, glowWarm];
    const lanternGlassM = new T.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.35 });
    this.riverTexRef = riverTex();
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexNight(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    // the moon: a pale soft disc high up
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#e8f0ff", transparent: true, depthWrite: false, opacity: 0.9, fog: false });
      this.moonDisc = new T.Sprite(mat);
      this.moonDisc.scale.set(34, 34, 1);
      this.moonDisc.position.set(60, 95, -160);
      this.moonDisc.renderOrder = -9;
      this.group.add(this.moonDisc);
    }
    // lights — cold moonlight key, warm bounce from the ice glow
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
    this.rim = new T.DirectionalLight(0x8fb8ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0x66c8ff, 4, 30, 1.6);
    this.group.add(this.bounce);

    // JAGGED MULTI-PEAK SNOW HILLS (never a plain cone):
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
          const a = uv.getX(i) * Math.PI * 2;
          const push = rad * (0.10 + 0.07 * Math.sin(3 * a + seed) + 0.045 * Math.sin(8 * a + seed * 2.7));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.05 * Math.sin(5 * a + seed * 2.0) - 0.012), Math.cos(a) * push);
        }
      }
      const faceted = geo.toNonIndexed();
      faceted.computeVertexNormals();
      return faceted;
    };
    // ROCK: mossy dodecahedron, squashed — here a
    // snow-dusted boulder
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0.2) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), rockM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      const cap = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), snowCapM);
      cap.scale.set(s, s * 0.4, s); cap.position.set(x, y + 0.35 * s, z);
      parent.add(cap);
      return m;
    };
    // SNOW PINE: trunk + three layered snowy
    // tiers (never a ball on a stick) — tiers sway
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 1.2, 8), woodDarkM);
      trunk.position.set(0, 0.6, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.0, 0); g.add(crown);
      const tiers: [number, number][] = [[1.5, 1.6], [1.15, 1.5], [0.8, 1.4]];
      tiers.forEach(([rad, h], i) => {
        const tier = new T.Mesh(new T.ConeGeometry(rad, h, 10), pineM);
        tier.position.y = 0.7 + i * 0.95; tier.castShadow = true; crown.add(tier);
        const cap = new T.Mesh(new T.ConeGeometry(rad * 0.92, h * 0.45, 10), snowCapM);
        cap.position.y = 0.7 + i * 0.95 + h * 0.28; crown.add(cap);
      });
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.04 });
      return g;
    };
    // ICE LANTERN: a glowing block on a post —
    // warm light in the snow, repeated along paths
    const lantern = (parent: THREE.Object3D, x: number, z: number, glow: T.MeshBasicMaterial) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.1, 7), woodDarkM);
      post.position.y = 0.55; post.castShadow = true; g.add(post);
      const box = new T.Mesh(new T.BoxGeometry(0.42, 0.5, 0.42), lanternGlassM);
      box.position.y = 1.35; g.add(box);
      const core = new T.Mesh(new T.BoxGeometry(0.3, 0.36, 0.3), glow);
      core.position.y = 1.35; g.add(core);
      const cap = new T.Mesh(new T.ConeGeometry(0.36, 0.3, 4), iceDeepM);
      cap.position.y = 1.75; cap.rotation.y = Math.PI / 4; g.add(cap);
      const snowTop = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), snowCapM);
      snowTop.scale.set(1, 0.5, 1); snowTop.position.y = 1.92; g.add(snowTop);
      return g;
    };
    // THE ICE PALACE: stacked translucent ice
    // blocks forming towers with glowing cores —
    // the HERO SET. Three towers (tall centre,
    // two flanks) + a gate arch + a lit wall.
    // The glow cores pulse colour in update().
    const icePalace = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const tower = (tx: number, tz: number, w: number, h: number, glow: T.MeshBasicMaterial) => {
        const tg = new T.Group(); tg.position.set(tx, 0, tz); g.add(tg);
        // stacked ice blocks: slight offsets per course
        const courses = Math.max(3, Math.round(h / 0.9));
        for (let i = 0; i < courses; i++) {
          const bw = w * (1 - i * 0.06);
          const block = new T.Mesh(new T.BoxGeometry(bw, 0.85, bw), iceTowerM);
          block.position.y = 0.45 + i * 0.85; block.castShadow = true; block.receiveShadow = true;
          tg.add(block);
        }
        // exterior glow strips + windows so the
        // tower reads LIT even where the core is
        // hidden behind a course edge
        for (const sx of [-1, 1]) {
          const strip = new T.Mesh(new T.BoxGeometry(0.14, h * 0.8, 0.1), glow);
          strip.position.set(sx * w * 0.42, h * 0.45, w * 0.5 + 0.02); tg.add(strip);
        }
        for (let wi = 0; wi < 3; wi++) {
          const win = new T.Mesh(new T.BoxGeometry(0.4, 0.5, 0.08), glow);
          win.position.set(0, 1.4 + wi * 1.9, w * 0.5 + 0.02); tg.add(win);
        }
        // glowing core: a slim lit column inside
        const core = new T.Mesh(new T.BoxGeometry(w * 0.45, h * 0.85, w * 0.45), glow);
        core.position.y = h * 0.45; tg.add(core);
        // pointed ice roof
        const roof = new T.Mesh(new T.ConeGeometry(w * 0.75, 1.4, 4), iceM);
        roof.position.y = h + 0.7; roof.rotation.y = Math.PI / 4; roof.castShadow = true; tg.add(roof);
        const tip = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), glow);
        tip.position.y = h + 1.45; tg.add(tip);
        return tg;
      };
      tower(0, 0, 2.2, 6.4, glowBlue);
      tower(-2.6, 0.6, 1.7, 4.6, glowCyan);
      tower(2.6, 0.6, 1.7, 4.2, glowPink);
      // low glowing wall between the towers
      for (let i = -1; i <= 1; i++) {
        const block = new T.Mesh(new T.BoxGeometry(1.5, 1.6, 0.9), iceM);
        block.position.set(i * 1.55, 0.8, 0.9); block.castShadow = true; g.add(block);
      }
      const wallCore = new T.Mesh(new T.BoxGeometry(4.4, 0.7, 0.5), glowWarm);
      wallCore.position.set(0, 0.9, 0.9); g.add(wallCore);
      // gate arch in front
      const archL = new T.Mesh(new T.BoxGeometry(0.5, 2.6, 0.5), iceDeepM);
      archL.position.set(-1.6, 1.3, 2.2); archL.castShadow = true; g.add(archL);
      const archR = archL.clone(); archR.position.x = 1.6; g.add(archR);
      const archTop = new T.Mesh(new T.BoxGeometry(3.7, 0.5, 0.5), iceM);
      archTop.position.set(0, 2.75, 2.2); archTop.castShadow = true; g.add(archTop);
      const archGlow = new T.Mesh(new T.BoxGeometry(3.2, 0.28, 0.3), glowCyan);
      archGlow.position.set(0, 2.75, 2.2); g.add(archGlow);
      return g;
    };
    // THE ICE SLIDE: a long glowing chute with
    // side rails + a start platform; the sled
    // (world-animated) rides it in shot 6
    const iceSlide = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const chute = new T.Mesh(new T.BoxGeometry(1.6, 0.18, 7.5), iceM);
      chute.position.set(0, 1.5, -1.5); chute.rotation.x = 0.42; chute.castShadow = true; chute.receiveShadow = true; g.add(chute);
      const chuteGlow = new T.Mesh(new T.BoxGeometry(1.0, 0.06, 7.3), glowCyan);
      chuteGlow.position.set(0, 1.62, -1.5); chuteGlow.rotation.x = 0.42; g.add(chuteGlow);
      for (const sx of [-0.85, 0.85]) {
        const rail = new T.Mesh(new T.BoxGeometry(0.14, 0.5, 7.5), iceDeepM);
        rail.position.set(sx, 1.7, -1.5); rail.rotation.x = 0.42; rail.castShadow = true; g.add(rail);
      }
      const platform = new T.Mesh(new T.BoxGeometry(2.2, 0.3, 2.0), iceM);
      platform.position.set(0, 3.1, -5.4); platform.castShadow = true; g.add(platform);
      const pGlow = new T.Mesh(new T.BoxGeometry(1.8, 0.12, 1.6), glowBlue);
      pGlow.position.set(0, 3.28, -5.4); g.add(pGlow);
      // the sled: a small wooden sled that rides
      // the chute in shot 6 (update() moves it)
      const sled = new T.Group(); g.add(sled);
      const base = new T.Mesh(new T.BoxGeometry(0.7, 0.08, 1.0), woodM);
      base.castShadow = true; sled.add(base);
      const back = new T.Mesh(new T.BoxGeometry(0.7, 0.35, 0.08), woodM);
      back.position.set(0, 0.18, -0.46); sled.add(back);
      this.sled = sled;
      return g;
    };
    // THE HARVEST RIG: a sawn ice block half out
    // of the river + a long saw the carvers work
    const harvest = (parent: THREE.Object3D, x: number, z: number, isMain = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      // the cut block, tilted up out of the ice
      const block = new T.Mesh(new T.BoxGeometry(1.4, 1.0, 1.4), iceM);
      block.position.set(0, 0.55, 0); block.rotation.z = 0.12; block.rotation.x = -0.06; block.castShadow = true; block.receiveShadow = true; g.add(block);
      const blockGlow = new T.Mesh(new T.BoxGeometry(1.0, 0.6, 1.0), glowBlue);
      blockGlow.position.set(0, 0.55, 0); blockGlow.rotation.z = 0.12; g.add(blockGlow);
      // stacked spare blocks beside it
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.BoxGeometry(1.1, 0.8, 1.1), i % 2 ? iceM : iceDeepM);
        b.position.set(1.9 + (i % 2) * 0.3, 0.4 + Math.floor(i / 2) * 0.85, 0.8 - i * 0.2);
        b.rotation.y = 0.2 * i; b.castShadow = true; g.add(b);
      }
      // the long two-man saw, worked in update()
      const saw = new T.Group(); saw.position.set(0, 1.15, 0); g.add(saw);
      const blade = new T.Mesh(new T.BoxGeometry(1.9, 0.1, 0.05), basic("#c8ccd4"));
      saw.add(blade);
      for (const hx of [-1.0, 1.0]) {
        const handle = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.3, 6), woodDarkM);
        handle.rotation.z = Math.PI / 2; handle.position.set(hx, 0, 0); saw.add(handle);
      }
      if (isMain) this.saw = saw;
      return g;
    };
    // THE TRUCK: a boxy truck crossing the frozen
    // river — update() drives it in shot 5
    const truck = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cabM = lam2(null, "#b03a2e", { rough: 0.6 });
      const bedM = lam2(null, "#7a4a21", { rough: 0.8 });
      const cab = new T.Mesh(new T.BoxGeometry(1.4, 1.3, 1.6), cabM);
      cab.position.set(0, 1.15, 1.4); cab.castShadow = true; g.add(cab);
      const shield = new T.Mesh(new T.BoxGeometry(1.2, 0.6, 0.08), lanternGlassM);
      shield.position.set(0, 1.35, 2.22); g.add(shield);
      const bed = new T.Mesh(new T.BoxGeometry(1.5, 0.9, 3.0), bedM);
      bed.position.set(0, 0.95, -1.2); bed.castShadow = true; g.add(bed);
      // ice blocks in the bed
      for (let i = 0; i < 2; i++) {
        const b = new T.Mesh(new T.BoxGeometry(1.2, 0.7, 1.2), iceM);
        b.position.set(0, 1.75, -0.6 - i * 1.3); b.castShadow = true; g.add(b);
      }
      const wheelM = lam2(null, "#1c1c22", { rough: 0.9 });
      for (const [wx, wz] of [[-0.75, 1.4], [0.75, 1.4], [-0.75, -1.6], [0.75, -1.6]] as [number, number][]) {
        const w = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.25, 12), wheelM);
        w.rotation.z = Math.PI / 2; w.position.set(wx, 0.42, wz); w.castShadow = true; g.add(w);
      }
      const light = new T.Mesh(new T.BoxGeometry(0.3, 0.18, 0.06), glowWarm);
      light.position.set(-0.45, 0.9, 2.22); g.add(light);
      const light2 = light.clone(); light2.position.x = 0.45; g.add(light2);
      this.truck = g;
      return g;
    };
    // THE GIANT SNOW SCULPTURE: a 30-metre
    // stylised snow dragon-goddess — stacked
    // rounded masses + a tall spire, white with
    // blue shade, never a plain cone
    const snowSculpture = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const snowM = lam2(null, "#eef4fb", { rough: 0.85 });
      const snowShadeM = lam2(null, "#c4d6ea", { rough: 0.9 });
      const base = new T.Mesh(new T.CylinderGeometry(3.4, 4.2, 1.6, 16), snowM);
      base.position.y = 0.8; base.castShadow = true; base.receiveShadow = true; g.add(base);
      const body = new T.Mesh(new T.SphereGeometry(2.6, 16, 12), snowM);
      body.scale.set(1, 1.25, 0.9); body.position.y = 3.4; body.castShadow = true; g.add(body);
      const chest = new T.Mesh(new T.SphereGeometry(1.9, 14, 10), snowShadeM);
      chest.scale.set(1, 1.3, 0.8); chest.position.set(0, 5.2, 0.6); chest.castShadow = true; g.add(chest);
      const head = new T.Mesh(new T.SphereGeometry(1.3, 14, 10), snowM);
      head.position.set(0, 7.6, 0.4); head.castShadow = true; g.add(head);
      const spire = new T.Mesh(new T.ConeGeometry(0.7, 3.2, 8), snowShadeM);
      spire.position.set(0, 9.6, 0.4); spire.castShadow = true; g.add(spire);
      // swept wings: flattened jagged ridges
      for (const sx of [-1, 1]) {
        const wing = new T.Mesh(craggyCone(1.6, 4.5, 3 + sx), snowM);
        wing.scale.set(0.5, 1, 1.1); wing.position.set(sx * 2.6, 4.4, -0.4);
        wing.rotation.z = sx * -0.5; wing.castShadow = true; g.add(wing);
      }
      // glowing eyes
      for (const ex of [-0.45, 0.45]) {
        const eye = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), glowCyan);
        eye.position.set(ex, 7.8, 1.55); g.add(eye);
      }
      return g;
    };
    // snowfall sprites drifting through a set
    const flakeTexS = flakeTex();
    const flake = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number) => {
      const mat = new T.SpriteMaterial({ map: flakeTexS, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.flakes.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---- the five sets ----
    const snowSet = (cx: number, role: "palace" | "river" | "path" | "slide" | "vista") => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // ground: a long snow slab + a front apron +
      // a far slab — nothing ends inside any camera
      const slab = new T.Mesh(new T.BoxGeometry(40, 0.5, 220), snowM);
      slab.position.set(0, -0.25, -60); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), snowM);
      apron.position.set(0, -0.25, 30); apron.receiveShadow = true; g.add(apron);
      const far = new T.Mesh(new T.BoxGeometry(140, 0.5, 100), snowM);
      far.position.set(0, -0.25, -190); far.receiveShadow = true; g.add(far);
      // the FROZEN RIVER: a wide ice plane behind
      // every set (z -45..-200), faintly scrolling
      const river = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshLambertMaterial({ map: this.riverTexRef }));
      river.rotation.x = -Math.PI / 2; river.position.set(0, -0.04, -120); river.receiveShadow = true; g.add(river);
      const drift = (x: number, z: number, s: number) => {
        const d = new T.Mesh(new T.SphereGeometry(1.0, 10, 8), snowCapM);
        d.scale.set(s, s * 0.35, s); d.position.set(x, 0.12 * s, z);
        d.castShadow = true; d.receiveShadow = true; g.add(d);
      };
      const hill = (x: number, z: number, rad: number, h: number) => {
        // FIX (still check 5 Des): flat snowCap hills
        // read as plain white cones at distance —
        // textured snow so the slope shows.
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), snowM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      if (role === "palace") {
        icePalace(g, PALACE_A[0], PALACE_A[1], 1);
        lantern(g, -4.2, -4.0, glowWarm); lantern(g, 4.2, -4.0, glowCyan);
        lantern(g, -3.0, 2.5, glowPink); lantern(g, 3.0, 2.5, glowBlue);
        pine(g, -7.5, -8, 1.2); pine(g, 7.8, -9.5, 1.0); pine(g, -4.5, 9, 0.9);
        rock(g, -8.5, 4.5, 1.4); rock(g, 8.2, 5.5, 1.1); rock(g, -4.2, 7.5, 0.8);
        drift(-6, -6, 1.4); drift(6.5, -7, 1.2); drift(-3, 8, 1.0);
        // FIX v1 (final check 5 Des): the big near
        // hills read as plain white cones at 55 m —
        // craggyCone facets are invisible at that
        // distance. Smaller, further back, with
        // pines planted on them to break the cone
        // silhouette.
        hill(-30, -72, 9, 5.5); hill(32, -78, 10, 6);
        pine(g, -32, -70, 1.0); pine(g, -28, -74, 1.3); pine(g, -26, -68, 0.9);
        pine(g, 30, -76, 1.1); pine(g, 34, -80, 0.9); pine(g, 36, -74, 1.2);
      } else if (role === "river") {
        harvest(g, HARVEST_B[0], HARVEST_B[1], true);
        // FIX (still check 5 Des): the ground
        // between camera and harvest was empty
        // snow — dress it with cut ice chunks +
        // drifts so the crane's mid-frames read.
        for (let i = 0; i < 4; i++) {
          const ch = new T.Mesh(new T.BoxGeometry(0.7, 0.5, 0.7), i % 2 ? iceM : iceDeepM);
          ch.position.set(-2.5 + i * 1.4, 0.25, -2.5 - (i % 2) * 1.2);
          ch.rotation.y = 0.3 * i; ch.castShadow = true; g.add(ch);
        }
        drift(-3.5, -3.5, 1.1); drift(2.5, -4.0, 0.9); drift(-1.0, -6.5, 0.8);
        truck(g, -8, -9);
        // a second harvest crew further down the river
        harvest(g, 4.5, -12);
        pine(g, -8, -6, 1.1); pine(g, 8.5, -7, 0.9); pine(g, 3, 9, 1.0);
        rock(g, -9, -3, 1.3); rock(g, 9.5, 1, 1.0); rock(g, -5, 7, 0.8); rock(g, 6, 8, 1.1);
        drift(-7, -6, 1.2); drift(8, -7, 1.0); drift(2, 9, 0.9);
      } else if (role === "path") {
        icePalace(g, 0, -13, 1.35);
        lantern(g, -3.5, -4.0, glowWarm); lantern(g, 3.5, -4.0, glowCyan);
        lantern(g, -5.0, 1.5, glowBlue); lantern(g, 5.0, 1.5, glowPink);
        pine(g, -5.5, -6, 1.1); pine(g, 5.5, -11, 0.9); pine(g, -9, 2, 1.0); pine(g, 8, 3, 1.15);
        const path = new T.Mesh(new T.BoxGeometry(2.6, 0.08, 22), snowM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        rock(g, -9.5, 5, 1.2); rock(g, 9, 6, 1.0); rock(g, -4, 8.5, 0.8);
        drift(-7, -7, 1.3); drift(8, -8, 1.1); drift(2, 9, 0.9);
        hill(0, -50, 34, 12);
      } else if (role === "slide") {
        icePalace(g, 0, -10, 1.15);
        iceSlide(g, SLIDE_D[0], SLIDE_D[1]);
        lantern(g, -3.5, -3.0, glowWarm); lantern(g, 3.5, -3.0, glowCyan);
        rock(g, -7.5, -2, 1.0); rock(g, 7.8, -1, 0.9);
        drift(-6, 3, 0.9); drift(6.5, 2.5, 0.8);
        pine(g, -6.5, -8, 0.9); pine(g, 6.8, -7, 0.85);
      } else {
        // vista: the whole festival, the palace
        // small in the distance, the giant snow
        // sculpture rising behind, the frozen
        // river open to the horizon — NO centre
        // hill blocking the view (Kopi v2 lesson).
        hill(-30, -48, 16, 7); hill(32, -50, 17, 7.5);
        hill(-18, -22, 8, 3); hill(20, -26, 10, 3.5); hill(-28, -32, 9, 3);
        icePalace(g, 0, -13, 1.1);
        snowSculpture(g, SCULPTURE_E[0], SCULPTURE_E[1], 1);
        lantern(g, -4.5, -4.0, glowWarm); lantern(g, 4.5, -4.0, glowCyan);
        const path = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 20), snowM);
        path.position.set(0, 0.05, -2); path.receiveShadow = true; g.add(path);
        pine(g, -7, 3.5, 1.1); pine(g, 7.5, 4.5, 1.0); pine(g, -11, -2, 0.9); pine(g, 10.5, -3, 1.2); pine(g, 3.5, 7, 0.8);
        rock(g, -5.5, 6, 1.0); rock(g, 5, 7.5, 0.8); rock(g, -9, 8, 1.2); rock(g, 9.5, 9, 0.9);
        drift(-6, -6, 1.2); drift(8, -7, 1.0); drift(-2, 9, 0.9); drift(4, -9, 1.1);
      }
      // snowfall through every set
      for (let i = 0; i < 12; i++) flake(g, 0, rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.14, 0.3));
    };
    // ROLE MAPPING — the role for index i MUST be
    // the role of shot i+1 (1A 2C 3A 4B 5B 6D 7A
    // 8E 9A 10E). Do NOT re-swap these.
    snowSet(SET_CXS[0], "palace");
    snowSet(SET_CXS[1], "path");
    snowSet(SET_CXS[2], "palace");
    snowSet(SET_CXS[3], "river");
    snowSet(SET_CXS[4], "river");
    snowSet(SET_CXS[5], "slide");
    snowSet(SET_CXS[6], "palace");
    snowSet(SET_CXS[7], "vista");
    snowSet(SET_CXS[8], "palace");
    snowSet(SET_CXS[9], "vista");

    // ---- clouds: high layered night sky + low haze ----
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
    const discMat = this.moonDisc.material as T.SpriteMaterial;
    discMat.color.set("#e8f0ff");
    discMat.opacity = 0.85;
    this.moonDisc.position.copy(cam.position).add(new T.Vector3(60, 95, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 4 * flick;
    this.bounce.color.set("#66c8ff");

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
    // snowfall: flakes fall steadily, drifting
    // sideways with the wind, fading near the ground
    for (const fl of this.flakes) {
      const fall = (tt * fl.speed * 0.06 + fl.ph * 0.37) % 1;
      fl.s.position.set(fl.bx + Math.sin(tt * 1.1 + fl.ph) * 0.9 + fall * 2.0, fl.by - fall * 5.5, fl.bz);
      fl.mat.rotation = tt * 0.9 * fl.speed + fl.ph;
      fl.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // the frozen river never sits still: a faint
    // glint scroll so the ice reads alive
    this.riverTexRef.offset.x = (tt * 0.004) % 1;
    this.riverTexRef.offset.y = (tt * 0.002) % 1;
    // the palace glow breathes: hue cycles slowly
    // through blue → cyan → pink across the night
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.52 + 0.14 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
    // ---- shot 4: the carvers work the saw —
    // the saw rocks back and forth over the block
    if (this.saw) {
      const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      this.saw.position.x = id === 4 ? Math.sin(tt * 6) * 0.25 * smooth(clamp01(u / 0.2)) : 0;
      this.saw.rotation.z = id === 4 ? Math.sin(tt * 6) * 0.08 : 0;
    }
    // ---- shot 5: the truck crosses the frozen
    // river — drives from the far bank to the
    // near bank over the shot, then holds
    if (this.truck) {
      const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      const drive = id === 5 ? smooth(clamp01(u / 0.95)) : 0;
      this.truck.position.set(-8 + 14 * drive, 0, -9);
      this.truck.rotation.y = 0.15;
    }
    // ---- shot 6: the sled rides the ice slide —
    // starts at the platform, slides down over
    // u 0.3..0.8; hidden in every other shot
    if (this.sled) {
      const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      const show = id === 6;
      this.sled.visible = show;
      if (show) {
        const ride = smooth(clamp01((u - 0.3) / 0.5));
        // chute runs from (0, 3.1, -5.4) down to (0, ~0.4, 2.0) in set-D local coords
        this.sled.position.set(0, 3.1 - 2.7 * ride, -5.4 + 7.4 * ride);
        this.sled.rotation.x = 0.42 * (1 - ride * 0.4);
      }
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
