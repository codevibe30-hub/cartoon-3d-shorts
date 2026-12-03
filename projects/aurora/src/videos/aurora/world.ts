// Aurora, as one three.js scene
// for the AURORA short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT night, and the GIANT
// GREEN AURORA CURTAIN dancing across the
// whole sky — the anomaly itself, the hero
// pointing up at it in awe from the snow.
// Five outdoor sets along X over Tromso: A
// the aurora hook (0), B the snow ridge walk
// (-30), C the solar storm (+30), D the sky
// panorama (+60), E the farewell (+90).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// THE AURORA IS LIGHT, NOT A PROP: three
// wavy ribbon curtains high in the sky
// (z -28 / -38 / -50, y 10..30) with soft
// gradient alpha (green below, purple-red
// fringes above), additive blending, no fog
// — they read as glowing light, never as a
// solid floating rectangle. The FJORD is a
// flat dark-blue ellipse at z -20 (radii
// 10.5 x 7) and the SNOWY MOUNTAINS are
// distant dark cones with white caps at
// z -32 — ground decoration and distant
// volumes, never a volume a character can
// stand inside. The trio always stand on
// the snow at z -6..-8.15, far below the
// aurora and 4.8+ m from the fjord edge
// (the Bromo lesson: no floating hats).
// Tone is bright night — deep blue starry
// sky, green aurora, sparkling snow, warm
// lantern bounce so the characters stay
// bright and readable.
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

// night sky dome: deep navy, fixed stops —
// the day preset's bright blues would wash
// the night out to pale blue on camera
const skyTexNight = () => ctex("sky_night", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#030714");
  gr.addColorStop(0.55, "#0a1830");
  gr.addColorStop(0.78, "#12283f");
  gr.addColorStop(1, "#16324a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// snow ground: white-blue with blue-grey
// speckles, pale drifts and sparkle dots
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#dfe8f2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 40 | 0},${190 + r() * 35 | 0},${220 + r() * 30 | 0},${0.12 + r() * 0.25})` : `rgba(${235 + r() * 20 | 0},${240 + r() * 15 | 0},${250 + r() * 5 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // sparkle dots: tiny bright glints
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 0.6 + r() * 1.4, 0, Math.PI * 2); g.fill();
  }
  // pale blue drift patches
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(${160 + r() * 30 | 0},${185 + r() * 30 | 0},${220 + r() * 25 | 0},${0.10 + r() * 0.16})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 10 + r() * 30, 0, Math.PI * 2); g.fill();
  }
  // wind strokes: pale wavy strokes
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(190,205,230,${0.2 + r() * 0.25})`; g.lineWidth = 1 + r() * 1.5;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 46, y + (r() - 0.5) * 10); g.stroke();
  }
});
// fjord water: dark blue night water with
// pale ripple strokes and a green aurora
// glint — the Tromso fjord surface, glossy
const fjordTex = () => ctex("fjordHD", 512, 512, (g, r) => {
  g.fillStyle = "#0e2a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) {
    g.strokeStyle = `rgba(${80 + r() * 60 | 0},${200 + r() * 40 | 0},${160 + r() * 30 | 0},${0.10 + r() * 0.25})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 8); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${8 + r() * 20 | 0},${30 + r() * 25 | 0},${60 + r() * 25 | 0},${0.12 + r() * 0.2})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 26, 0, Math.PI * 2); g.fill();
  }
});
// mountain rock: dark blue-grey night rock
const rockTex = () => ctex("rockHD", 512, 512, (g, r) => {
  g.fillStyle = "#3a4254"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 30 | 0},${36 + r() * 30 | 0},${50 + r() * 30 | 0},${0.12 + r() * 0.25})` : `rgba(${90 + r() * 40 | 0},${100 + r() * 40 | 0},${125 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(16,20,30,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${210 + r() * 30 | 0},${235 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 3, 0, Math.PI * 2); g.fill();
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// aurora curtain texture: vertical gradient
// green below, teal mid, purple-red fringe
// above, fading to transparent at the top
// and at both horizontal ends — so the
// ribbon reads as light, never a rectangle
const auroraTex = (redTop: boolean) => ctex(redTop ? "auroraRed" : "auroraGreen", 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 512, 0, 0);
  gr.addColorStop(0, "rgba(40,220,120,0)");
  gr.addColorStop(0.18, "rgba(60,230,130,0.85)");
  gr.addColorStop(0.45, "rgba(90,240,170,0.75)");
  gr.addColorStop(0.68, "rgba(120,200,230,0.55)");
  if (redTop) {
    gr.addColorStop(0.85, "rgba(230,90,120,0.6)");
    gr.addColorStop(1, "rgba(200,60,140,0)");
  } else {
    gr.addColorStop(0.85, "rgba(170,110,230,0.5)");
    gr.addColorStop(1, "rgba(150,90,220,0)");
  }
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  // horizontal end fade: punch soft alpha out at both ends
  g.globalCompositeOperation = "destination-in";
  const hg = g.createLinearGradient(0, 0, 256, 0);
  hg.addColorStop(0, "rgba(0,0,0,0)");
  hg.addColorStop(0.18, "rgba(0,0,0,1)");
  hg.addColorStop(0.82, "rgba(0,0,0,1)");
  hg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = hg; g.fillRect(0, 0, 256, 512);
  g.globalCompositeOperation = "source-over";
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Leaf = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Bubble = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number; rise: number; op: number };
type Flake = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; speed: number; size: number; fall: number };
type Curtain = { m: T.Mesh; mat: T.MeshBasicMaterial; tex: T.Texture; bx: number; by: number; bz: number; ph: number; baseOp: number; red: boolean };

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
  private skyNightTex!: T.Texture;
  private stars!: T.Points;
  private starsMat!: T.PointsMaterial;
  private moon!: T.Sprite;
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
  private flakes: Flake[] = [];
  private curtains: Curtain[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const snowM = lam2(rep(snowTex(), 6, 6), "#dfe8f2", { rough: 0.9 });
    const fjordM = lam2(rep(fjordTex(), 3, 3), "#16355c", { rough: 0.25 });
    const rockM = lam2(rep(rockTex(), 4, 4), "#4a5468", { rough: 1 });
    const rockDarkM = lam2(rep(rockTex(), 4, 4), "#2e3444", { rough: 1 });
    const mtnM = lam2(rep(rockTex(), 3, 3), "#2a3040", { rough: 1 });
    const capM = lam2(null, "#e8f0fa", { rough: 0.85 });
    const pineM = lam2(null, "#1e3a28", { rough: 1 });
    const darkM = new T.MeshLambertMaterial({ color: "#1a1e28", side: T.DoubleSide });
    const trunkM = lam2(null, "#4a3626", { rough: 1 });
    const leafM = lam2(null, "#24402e", { rough: 1 });
    const ridgeM = lam2(rep(rockTex(), 5, 2), "#333c50", { rough: 1 });
    // Aurora palette: deep navy night, green
    // aurora, white-blue snow, warm lantern
    // bounce; dark mountains, pale moon
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; night texture)
    const lp0 = LIGHTS.night;
    this.skyNightTex = skyTexNight();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyNightTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // stars: 500 points on the upper dome,
    // twinkling gently in update()
    {
      const n = 500, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, e = 0.15 + r() * 1.35;
        const rad = 380 + r() * 220;
        pos[i * 3] = Math.cos(a) * Math.cos(e) * rad;
        pos[i * 3 + 1] = Math.sin(e) * rad;
        pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * rad;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      this.starsMat = new T.PointsMaterial({ color: "#ffffff", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.9, fog: false, depthWrite: false });
      this.stars = new T.Points(geo, this.starsMat);
      this.stars.renderOrder = -9;
      this.group.add(this.stars);
    }
    // the moon: a pale disc high in the sky
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#e8eefc", transparent: true, depthWrite: false, opacity: 0.95, fog: false });
      this.moon = new T.Sprite(mat);
      this.moon.scale.set(14, 14, 1);
      this.moon.position.set(-45, 52, -140);
      this.moon.renderOrder = -9;
      this.group.add(this.moon);
    }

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
    this.rim = new T.DirectionalLight(0x7fb8ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    // warm lantern bounce riding the trio — the
    // characters stay bright and readable at night
    this.bounce = new T.PointLight(0xffd9a0, 10, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };
    // THE FJORD: a flat dark-blue ellipse on
    // the snow at z -20 — radii 10.5 x 7,
    // glossy night water with a green aurora
    // glint. Flat ground decoration: the trio
    // stand 4.8+ m from its edge, so no
    // character can ever stand in the water
    // (the Bromo lesson: no floating hats).
    const fjord = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const water = new T.Mesh(new T.CircleGeometry(1, 48), fjordM);
      water.rotation.x = -Math.PI / 2; water.scale.set(10.5, 7, 1);
      water.position.set(0, 0.02, 0);
      water.receiveShadow = true; g.add(water);
      // a pale snowy shore ring around the water
      const shore = new T.Mesh(new T.RingGeometry(0.96, 1.06, 48), lam2(null, "#e8eef6", { rough: 0.9 }));
      shore.rotation.x = -Math.PI / 2; shore.scale.set(10.5, 7, 1);
      shore.position.set(0, 0.015, 0);
      shore.receiveShadow = true; g.add(shore);
      return g;
    };
    // SNOWY MOUNTAIN: a dark peak far behind
    // at z -32 — base r 8, height 13, with a
    // white snow cap. A distant volume towering
    // over the fjord.
    const mountain = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(8, 13, 20), mtnM);
      cone.position.set(0, 6.5, 0);
      cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
      const cap = new T.Mesh(new T.ConeGeometry(3.4, 5.2, 20), capM);
      cap.position.set(0, 10.6, 0);
      cap.castShadow = true; g.add(cap);
      return g;
    };
    // SNOW PINE: a dark green pine with a
    // white snow cap — stands at the set EDGES
    // only (|x| >= 8), never in the trio
    // corridor.
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      for (let k = 0; k < 3; k++) {
        const c = new T.Mesh(new T.ConeGeometry(0.5 - k * 0.1, 0.9, 7), leafM);
        c.position.set((k - 1) * 0.35, 0.45, (k % 2) * 0.3 - 0.15); c.castShadow = true; g.add(c);
      }
      const cap = new T.Mesh(new T.ConeGeometry(0.42, 0.5, 7), capM);
      cap.position.set(0, 1.05, 0); g.add(cap);
      return g;
    };
    // AURORA CURTAIN: a long wavy ribbon of
    // light high in the sky — a bent plane
    // (arc + wavy top edge) with the gradient
    // alpha texture, additive blending, no fog.
    // It IS a curtain of light, so it reads as
    // light, never as a solid prop.
    const curtain = (parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, redTop: boolean, baseOp: number, ph: number) => {
      const geo = new T.PlaneGeometry(w, h, 80, 6);
      const pos = geo.attributes.position as T.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i), py = pos.getY(i);
        // bend the ribbon into a gentle arc
        const pz = 3 * Math.sin((px / w) * Math.PI * 1.2 + ph);
        // wavy top edge, calmer bottom edge
        const topK = (py / h) + 0.5;
        const py2 = py + topK * topK * 2.5 * Math.sin((px / w) * Math.PI * 3 + ph * 2);
        pos.setXYZ(i, px, py2, pz);
      }
      geo.computeVertexNormals();
      const tex = auroraTex(redTop);
      tex.wrapS = T.RepeatWrapping;
      const mat = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: baseOp, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.renderOrder = 2;
      parent.add(m);
      this.curtains.push({ m, mat, tex, bx: x, by: y, bz: z, ph, baseOp, red: redTop });
      return m;
    };
    // SNOWFLAKES: small white sprites drifting
    // down over the sets, looping forever
    const flakeT = puffTex();
    const flake = (parent: THREE.Object3D, x: number, y: number, z: number, s: number, fall: number) => {
      const mat = new T.SpriteMaterial({ map: flakeT, color: "#ffffff", transparent: true, depthWrite: false, opacity: 0.7 });
      const sp = new T.Sprite(mat);
      sp.scale.set(s, s, 1);
      sp.position.set(x, y, z);
      parent.add(sp);
      this.flakes.push({ s: sp, mat, bx: x, by: y, bz: z, ph: r() * 6.28, speed: rr2(0.4, 0.8), size: s, fall });
      return sp;
    };
    // TENT: an expedition tent at the ridge
    // camp — a small orange prism, a full 3D
    // volume.
    const tent = (parent: THREE.Object3D, x: number, z: number, ry = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      const t = new T.Mesh(new T.ConeGeometry(0.9, 0.9, 4), lam2(null, "#e8722a", { rough: 0.8 }));
      t.position.set(0, 0.45, 0); t.rotation.y = Math.PI / 4; t.scale.set(1.3, 1, 1); t.castShadow = true; g.add(t);
      return g;
    };
    // THE RIDGE: a long low snowy ridge
    // behind the sets — flattened spheres, so
    // the horizon is never a flat line.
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
    // sets — one Tromso set per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // snow ground (z +9 to -9)
      const snow = new T.Mesh(new T.PlaneGeometry(30, 18), snowM);
      snow.rotation.x = -Math.PI / 2; snow.position.set(0, 0, 0);
      snow.receiveShadow = true; g.add(snow);
      // far ground under the fjord (z -9 to -33)
      const far = new T.Mesh(new T.PlaneGeometry(30, 24), snowM);
      far.rotation.x = -Math.PI / 2; far.position.set(0, -0.01, -21);
      far.receiveShadow = true; g.add(far);
      // the FJORD far behind the snow
      fjord(g, 0, -20);
      // the SNOWY MOUNTAIN towering behind
      mountain(g, 0, -32);
      // snowy ridge behind, so the horizon is layered
      ridge(g, -8, -30, 18, 4);
      ridge(g, 9, -31, 16, 3.5);
      // snow pines at the set edges — never in the corridor
      pine(g, -9.5, -7.5, 1);
      pine(g, 10, -8.5, 0.9);
      pine(g, -11, -12, 1.1);
      // snow boulders at the set edges
      for (const [bx, bz, br] of [[-8, -6, 1.1], [8.5, -6.5, 0.9], [-10, -4, 1.4], [10, -4.5, 1.2]] as const) {
        const b = new T.Mesh(new T.SphereGeometry(br, 10, 8), rockDarkM);
        b.scale.set(1.3, 0.6, 1.0); b.position.set(bx, 0.2, bz); b.castShadow = true; g.add(b);
      }
      // the AURORA CURTAINS high in the sky
      // above this set — three depths, the
      // red-top layer only bright in the storm
      curtain(g, 0, 19, -28, 70, 18, false, 0.55, r() * 6.28);
      curtain(g, -4, 22, -38, 80, 20, false, 0.45, r() * 6.28);
      curtain(g, 2, 20, -50, 85, 16, true, 0.35, r() * 6.28);
      // snowflakes drifting down over the set
      for (let i = 0; i < 12; i++) {
        flake(g, (r() - 0.5) * 24, 1 + r() * 9, -14 + r() * 18, 0.14 + r() * 0.16, 8 + i * 0.7);
      }
      if (si === 1) {
        // B — THE RIDGE CAMP: expedition tents
        // at the trail edge, clear of the trio
        // corridor
        tent(g, -5.5, -8.0, 0.4);
        tent(g, 5.8, -8.4, -0.3);
      }
    });

    // drifting night clouds — dark blue-grey,
    // low opacity, so the sky is never flat
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    const cloudGoldT = cloudHD(23, CLOUD_GOLD);
    for (let i = 0; i < 8; i++) {
      const gold = i % 4 === 0;
      const sm = new T.SpriteMaterial({ map: gold ? cloudGoldT : cloudDayT, transparent: true, depthWrite: false, opacity: 0.28, color: "#8fa8c8" });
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
    // night sky dome (single texture for all shots)
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    if (skyMat.map !== this.skyNightTex) { skyMat.map = this.skyNightTex; skyMat.needsUpdate = true; }
    // the stars ride the camera so the dome never runs out
    this.stars.position.copy(cam.position);
    this.starsMat.opacity = 0.75 + 0.15 * Math.sin(tt * 0.7);
    // a warm lantern bounce rides the current set's trio
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
    this.bounce.intensity = 10 * flick;
    this.bounce.color.set("#ffd9a0");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift slowly across the night sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.35 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.5, 1);
    }
    // the aurora curtains DANCE: the texture
    // drifts, the opacity breathes, the ribbon
    // sways — shot 3 (the solar storm) flares
    // them brighter and wakes the red tops
    const storm = id === 3 ? clamp01((f - s.a) / Math.max(1, s.b - s.a)) : -1;
    for (const cu of this.curtains) {
      cu.tex.offset.x = (tt * 0.012 + cu.ph * 0.05) % 1;
      const breathe = 1 + 0.18 * Math.sin(tt * 0.9 + cu.ph);
      let op = cu.baseOp * breathe;
      if (storm >= 0) op = cu.red ? 0.35 + storm * 0.45 : cu.baseOp * 1.5 * breathe;
      cu.mat.opacity = Math.min(0.95, op);
      cu.m.position.y = cu.by + Math.sin(tt * 0.5 + cu.ph) * 0.6;
      cu.m.scale.y = storm >= 0 ? 1 + storm * 0.15 : 1;
    }
    // snowflakes drift down and loop forever
    for (const fl of this.flakes) {
      const pr = ((tt * fl.speed + fl.ph) % fl.fall) / fl.fall;
      fl.s.position.y = fl.by + 6 - pr * 9;
      fl.s.position.x = fl.bx + Math.sin(tt * 0.6 + fl.ph) * 0.5 + pr * 1.2;
      fl.mat.opacity = 0.7 * (1 - pr * 0.4);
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
