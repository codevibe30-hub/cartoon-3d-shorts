// The Lençóis Maranhenses dune sea as one
// three.js scene for the Lençóis short — the
// SAMPLE style (mromidev/claude-animated-shorts):
// a BRIGHT tropical day over an endless field of
// white quartz dunes, and in the hollows between
// them, lagoons of impossible blue. Seven stage
// sets along X: A the hook lagoon (0), B the ridge
// walk (-30), C the rain hollow (+30), D the
// filled lagoon (+60), E the fish lagoon (+90),
// F the dry cracked hollow (+120), G the vanished
// lagoon (+150). Every camera looks roughly -Z
// and the cast sprites act inside the 3D space.
// ALL water / mud / stain cards lie FLAT
// (y <= 0.1): no plane ever pokes above its set's
// silhouette, and every dune is a smooth buried
// mound whose crest stays behind or beside the
// actors — never over the lagoon a shot is about.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, LAG_A, LAG_B1, LAG_B2, POOL_C, LAG_D, LAG_E, MUD_F, STAIN_G } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// sky dome texture: the preset's sky colour
// melting into its horizon (bright day blue)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#1f5fc4"), 0.72), hor = untone(Lp.hor);
  const mid = untone(Lp.sky).lerp(new THREE.Color("#5b9bd5"), 0.35);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${mid.getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};

// white quartz sand: warm near-white with wind
// ripple streaks and glittering grains
const sandTex = () => ctex("sandHD", 512, 512, (g, r) => {
  g.fillStyle = "#f4ead0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = ["#eee0bc", "#faf2dc", "#ead9ae", "#f8efdb"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 90, 10 + r() * 26, (r() - 0.5) * 0.7, 0, 7); g.fill();
  }
  for (let i = 0; i < 46; i++) { // wind ripple streaks
    g.strokeStyle = `rgba(214,192,142,${0.16 + r() * 0.2})`;
    g.lineWidth = 1.5 + r() * 2;
    const y = r() * 512, x = r() * 380;
    g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + 40, y - 6 + r() * 12, x + 90, y - 6 + r() * 12, x + 130, y);
    g.stroke();
  }
  for (let i = 0; i < 700; i++) { // glittering quartz grains
    g.fillStyle = `rgba(255,255,250,${0.25 + r() * 0.5})`;
    g.fillRect(r() * 512, r() * 512, 1.8, 1.8);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(196,172,120,${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2.2, 1.6);
  }
});
// lagoon water: layered turquoise with pale
// ripple streaks and sun glints (scrolled slowly
// in update so the surface never sits still)
const waterTex = () => ctex("lagoonHD", 512, 512, (g, r) => {
  g.fillStyle = "#1b8ab4"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 52; i++) {
    g.fillStyle = ["#22a7b6", "#167fb2", "#2db3c4", "#1a74a8"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 8 + r() * 20, (r() - 0.5) * 0.5, 0, 7); g.fill();
  }
  for (let i = 0; i < 60; i++) { // ripple streaks
    g.strokeStyle = `rgba(220,248,255,${0.14 + r() * 0.22})`;
    g.lineWidth = 1.5 + r() * 2;
    const y = r() * 512, x = r() * 400;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + r() * 70, y + (r() - 0.5) * 6); g.stroke();
  }
  for (let i = 0; i < 260; i++) { // sun glints
    g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.55})`;
    g.fillRect(r() * 512, r() * 512, 2.4, 1.7);
  }
});
// cracked dry mud: warm brown plates split by
// dark polygonal cracks
const crackTex = () => ctex("crackHD", 512, 512, (g, r) => {
  g.fillStyle = "#a37f56"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#99744c", "#ad875c", "#8f6c44", "#b08a5e"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 24 + r() * 60, 16 + r() * 40, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(84,60,34,0.85)";
  for (let i = 0; i < 34; i++) { // the crack web
    g.lineWidth = 2 + r() * 2.5;
    let x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let s2 = 0; s2 < 3; s2++) { x += (r() - 0.5) * 130; y += (r() - 0.5) * 130; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(230,205,160,${0.12 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2.4, 2);
  }
});
// the damp stain: all that remains of a lagoon —
// darker wet sand in a lake-shaped patch with a
// pale dry rim
const stainTex = () => ctex("stainHD", 512, 512, (g, r) => {
  g.fillStyle = "#e9d8ae"; g.fillRect(0, 0, 512, 512);
  const gr = g.createRadialGradient(256, 256, 30, 256, 256, 235);
  gr.addColorStop(0, "#b99c68");
  gr.addColorStop(0.55, "#cbb181");
  gr.addColorStop(0.85, "#e2cd9c");
  gr.addColorStop(1, "rgba(233,216,174,0)");
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(256, 256, 250, 190, 0, 0, 7); g.fill();
  for (let i = 0; i < 26; i++) { // salt-white flecks in the damp patch
    g.fillStyle = `rgba(250,246,230,${0.2 + r() * 0.3})`;
    g.beginPath(); g.ellipse(90 + r() * 330, 110 + r() * 290, 4 + r() * 16, 3 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 20; i++) { // hairline cracks starting
    g.strokeStyle = `rgba(120,92,52,${0.3 + r() * 0.3})`;
    g.lineWidth = 1.5;
    const x = 120 + r() * 280, y = 140 + r() * 240;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); g.stroke();
  }
});
// restinga shrub leaves: sparse sandy olive
const shrubTex = (key: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = "#77813f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 130; i++) {
    g.fillStyle = ["#87914a", "#68743a", "#98a456", "#7d8a44", "#a8b264"][(r() * 5) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 13 + r() * 40, 9 + r() * 26, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 240; i++) {
    g.fillStyle = `rgba(245,250,215,${0.08 + r() * 0.18})`;
    g.fillRect(r() * 512, r() * 512, 3, 2);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteTex = () => ctex("moteDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,250,220,0.7)"); gr.addColorStop(1, "rgba(255,250,220,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Bird = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xdcebf7, 96, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: { s: T.Sprite; vx: number }[] = [];
  private puffs: Puff[] = [];
  private birds: Bird[] = [];
  private palms: { g: T.Group; ph: number }[] = [];
  private waterTex!: T.Texture;
  private rainPts!: T.Points;
  private rainPos!: Float32Array;
  private sandPts!: T.Points;
  private sandPos!: Float32Array;
  private sandSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const sand = lam2(rep(sandTex(), 42, 42), "#ffffff", { rough: 1 });
    const sandDune = lam2(rep(sandTex(), 3, 3), "#fdf8ea", { rough: 1 });
    const sandDune2 = lam2(rep(sandTex(), 4, 4), "#f7ecd2", { rough: 1 });
    const waterT = rep(waterTex(), 2, 2);
    this.waterTex = waterT;
    const waterM = lam2(waterT, "#ffffff", { rough: 1 });
    const deepM = lam2(null, "#1b74a8", { rough: 1 });
    const wetM = lam2(null, "#e2cd9e", { rough: 1 });
    const soakM = lam2(null, "#c9ad76", { rough: 1 });
    const crackM = lam2(rep(crackTex(), 2, 2), "#ffffff", { rough: 1 });
    const stainM = lam2(stainTex(), "#ffffff", { rough: 1 });
    const shrubM = lam2(rep(shrubTex("shrubA"), 2, 2), "#ffffff", { rough: 1 });
    const shrubM2 = lam2(rep(shrubTex("shrubB"), 2, 2), "#eef4e2", { rough: 1 });
    const palmM = lam2(null, "#8a6f4d", { rough: 1 });

    // sky dome (follows the camera in update)
    const lp0 = LIGHTS.day;
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(lp0, "day"), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights
    this.hemi = new T.HemisphereLight(0xbcd8ff, 0xe8d9b0, 0.9);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff2d8, 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xd8ecff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xfff3da, 0.3, 30, 1.6);
    this.group.add(this.bounce);

    // the sand sea: one huge white disc
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), sand);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);

    // ---------- dune + lagoon builders ----------
    // a smooth quartz dune: a squashed sphere
    // buried a third into the ground — crests stay
    // smooth, never a flat card
    const makeDune = (x: number, z: number, sx: number, sy: number, sz: number, m = sandDune) => {
      const d = new T.Mesh(new T.SphereGeometry(1, 18, 12), m);
      d.scale.set(sx, sy, sz);
      d.position.set(x, -sy * 0.34, z);
      d.rotation.y = (x * 0.7 + z * 1.3) % 3;
      d.castShadow = true; d.receiveShadow = true;
      this.group.add(d);
      return d;
    };
    // the giant dune wall behind a set
    const duneRow = (cx: number, cz: number, x0: number, x1: number, step: number) => {
      for (let x = x0; x <= x1; x += step) {
        if (Math.abs(x - cx) < 6.5) continue; // keep the camera corridor open
        makeDune(x + (r() - 0.5) * 2.4, cz + (r() - 0.5) * 3.4, 6.5 + r() * 3.2, 3.6 + r() * 2.6, 5.5 + r() * 3, r() < 0.5 ? sandDune : sandDune2);
      }
    };
    // a lagoon: wet rim + scrolling water + a
    // darker deep heart, ringed by LOW sand berms
    // (the near berm is kept ankle-low so it never
    // hides the water from the camera)
    const makeLagoon = (cx: number, cz: number, rx: number, rz: number) => {
      const rim = new T.Mesh(new T.CircleGeometry(1, 36), wetM);
      rim.rotation.x = -Math.PI / 2; rim.scale.set(rx * 1.14, rz * 1.14, 1);
      rim.position.set(cx, 0.035, cz); rim.receiveShadow = true;
      this.group.add(rim);
      const w = new T.Mesh(new T.CircleGeometry(1, 36), waterM);
      w.rotation.x = -Math.PI / 2; w.scale.set(rx, rz, 1);
      w.position.set(cx, 0.055, cz); w.receiveShadow = true;
      this.group.add(w);
      const deep = new T.Mesh(new T.CircleGeometry(1, 28), deepM);
      deep.rotation.x = -Math.PI / 2; deep.scale.set(rx * 0.52, rz * 0.52, 1);
      deep.position.set(cx + rx * 0.08, 0.07, cz - rz * 0.08);
      this.group.add(deep);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        const bx = cx + Math.cos(a) * (rx + 1.1), bz = cz + Math.sin(a) * (rz + 1.1);
        const near = bz > cz + rz * 0.4; // the camera side
        makeDune(bx, bz, 2.3 + r() * 1.2, near ? 0.30 : 0.55 + r() * 0.4, 1.5 + r() * 0.7, sandDune2);
      }
    };
    // a buriti palm: leaning trunk + a crown of
    // drooping frond cones; sways in the wind
    const makePalm = (x: number, z: number, s: number) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.16 * s, 0.26 * s, 5.6 * s, 7), palmM);
      trunk.position.set(0, 2.8 * s, 0);
      trunk.rotation.z = 0.07;
      trunk.castShadow = true;
      g.add(trunk);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const fr = new T.Mesh(new T.ConeGeometry(0.34 * s, 3.4 * s, 5), lam2(null, i % 2 ? "#5d8140" : "#6f9450", { rough: 1 }));
        fr.position.set(Math.cos(a) * 1.15 * s, 5.9 * s, Math.sin(a) * 1.15 * s);
        fr.rotation.z = Math.cos(a) * 1.85;
        fr.rotation.x = -Math.sin(a) * 1.85;
        g.add(fr);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      this.palms.push({ g, ph: r() * 6.28 });
      return g;
    };
    const shrub = (x: number, z: number, s: number) => {
      const b = new T.Mesh(new T.SphereGeometry(1.15 * s, 9, 7), r() < 0.5 ? shrubM : shrubM2);
      b.position.set(x, 0.5 * s, z);
      b.scale.y = 0.6;
      b.castShadow = true;
      this.group.add(b);
    };
    const tuft = (x: number, z: number, s: number) => {
      const g = new T.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fr = new T.Mesh(new T.ConeGeometry(0.13 * s, 1.5 * s, 5), lam2(null, i % 2 ? "#b3a05e" : "#8f9a4e", { rough: 1 }));
        fr.position.set(Math.cos(a) * 0.42 * s, 0.55 * s, Math.sin(a) * 0.42 * s);
        fr.rotation.z = Math.cos(a) * 0.8;
        fr.rotation.x = -Math.sin(a) * 0.8;
        g.add(fr);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      return g;
    };
    const rock = (x: number, z: number, s: number) => {
      const b = new T.Mesh(new T.DodecahedronGeometry(s, 0), lam2(null, "#cbb894", { rough: 1 }));
      b.position.set(x, s * 0.35, z);
      b.rotation.set(x * 1.3, z * 2.1, x * 0.7);
      b.scale.y = 0.7;
      b.castShadow = true;
      this.group.add(b);
    };

    // ---------- set A: the hook lagoon ----------
    makeLagoon(LAG_A[0], LAG_A[2], 6.4, 5.2);
    duneRow(0, -27, -38, 38, 9.5);
    makeDune(-14, -16, 8, 3.4, 6, sandDune2); makeDune(15, -17, 9, 3.8, 6.5);
    makeDune(-18, -7, 6, 2.4, 4.5); makeDune(19, -8, 6.5, 2.6, 5);
    makePalm(-10.5, -9, 1.0); makePalm(12, -10.5, 0.9);
    shrub(-8.2, -5.2, 0.8); shrub(9.6, -5.6, 0.85); shrub(-13, -3.8, 0.65);
    tuft(-5.4, -6.2, 1.0); tuft(6.4, -6.6, 1.1); tuft(-11.5, -2.8, 0.85); tuft(13.5, -3, 0.9);

    // ---------- set B: the ridge walk ----------
    makeLagoon(LAG_B1[0], LAG_B1[2], 5.4, 4.0);
    makeLagoon(LAG_B2[0], LAG_B2[2], 6.0, 4.4);
    // low separate mounds behind the walk line —
    // NEVER one long spine (it read as a stage
    // platform with a hard straight edge)
    makeDune(-36, -7.6, 3.4, 0.5, 1.8, sandDune2);
    makeDune(-30, -8.2, 3.8, 0.55, 2.0, sandDune2);
    makeDune(-24, -7.6, 3.4, 0.5, 1.8, sandDune2);
    duneRow(-30, -28, -52, -8, 9.5);
    makeDune(-41, -8, 6.5, 2.6, 5); makeDune(-19.5, -9, 7, 2.8, 5.5);
    makePalm(-39.5, -6.5, 0.95); makePalm(-21, -6, 0.85);
    shrub(-37, -4.6, 0.75); shrub(-23.5, -4.8, 0.8);
    tuft(-35.2, -5.8, 0.95); tuft(-25, -6, 1.0); tuft(-40.5, -12, 0.8);

    // ---------- set C: the rain hollow ----------
    {
      // the soaked-but-sealed sand sheet under the pool
      const soak = new T.Mesh(new T.CircleGeometry(1, 32), soakM);
      soak.rotation.x = -Math.PI / 2; soak.scale.set(6.4, 4.8, 1);
      soak.position.set(POOL_C[0], 0.03, POOL_C[2]); soak.receiveShadow = true;
      this.group.add(soak);
    }
    makeLagoon(POOL_C[0], POOL_C[2], 4.4, 3.3);
    duneRow(30, -27, 8, 52, 9.5);
    makeDune(16.5, -15, 8, 3.2, 6); makeDune(44, -16, 8.5, 3.5, 6);
    makeDune(13.5, -7, 5.5, 2.2, 4.5); makeDune(47, -8, 6, 2.4, 4.5);
    makePalm(20.5, -9.5, 1.0); makePalm(41, -10, 0.9);
    shrub(23, -5.4, 0.85); shrub(38, -5.2, 0.8);
    tuft(26, -6.4, 1.0); tuft(35, -6.6, 0.95);

    // ---------- set D: the filled lagoon ----------
    makeLagoon(LAG_D[0], LAG_D[2], 7.0, 5.4);
    { // two baby lagoons glittering in the back
      const w2 = new T.Mesh(new T.CircleGeometry(1, 24), waterM);
      w2.rotation.x = -Math.PI / 2; w2.scale.set(2.6, 1.8, 1);
      w2.position.set(49, 0.05, -21); this.group.add(w2);
      const w3 = new T.Mesh(new T.CircleGeometry(1, 24), waterM);
      w3.rotation.x = -Math.PI / 2; w3.scale.set(3.2, 2.2, 1);
      w3.position.set(72, 0.05, -22); this.group.add(w3);
    }
    duneRow(60, -28, 38, 82, 9.5);
    makeDune(46, -16, 8, 3.4, 6, sandDune2); makeDune(75, -17, 9, 3.6, 6.5);
    makeDune(43, -7.5, 6, 2.4, 4.5); makeDune(78, -8, 6.5, 2.5, 5);
    makePalm(50, -9.5, 1.0); makePalm(71.5, -10, 0.95);
    shrub(52, -5.4, 0.85); shrub(68.5, -5.2, 0.8); shrub(46.5, -4.2, 0.65);
    tuft(55.5, -6.4, 1.0); tuft(65.5, -6.6, 1.05);

    // ---------- set E: the fish lagoon ----------
    makeLagoon(LAG_E[0], LAG_E[2], 5.8, 4.6);
    duneRow(90, -27, 68, 112, 9.5);
    makeDune(76, -15, 8, 3.2, 6); makeDune(105, -16, 8.5, 3.5, 6);
    makeDune(73.5, -7.5, 5.5, 2.2, 4.5); makeDune(108, -8, 6, 2.4, 4.5);
    makePalm(80.5, -9.5, 0.95); makePalm(100.5, -10, 0.9);
    shrub(82, -5.2, 0.8); shrub(98.5, -5.4, 0.85);
    tuft(85.5, -6.4, 1.0); tuft(95, -6.5, 0.95);

    // ---------- set F: the dry cracked hollow ----------
    {
      const crack = new T.Mesh(new T.CircleGeometry(1, 32), crackM);
      crack.rotation.x = -Math.PI / 2; crack.scale.set(5.6, 4.0, 1);
      crack.position.set(120.3, 0.045, -9.5); crack.receiveShadow = true;
      this.group.add(crack);
      // the last puddle, glinting in the corner
      const pud = new T.Mesh(new T.CircleGeometry(1, 20), waterM);
      pud.rotation.x = -Math.PI / 2; pud.scale.set(1.15, 0.8, 1);
      pud.position.set(118.6, 0.06, -10.2);
      this.group.add(pud);
      // mud chunks around the hollow
      for (const [mx, mz, ms] of [[116.8, -7.4, 0.5], [124.2, -8.2, 0.65], [119, -12.8, 0.55], [123.4, -12.2, 0.45]] as const) {
        const ch = new T.Mesh(new T.DodecahedronGeometry(ms, 0), lam2(null, "#8f6c44", { rough: 1 }));
        ch.position.set(mx, ms * 0.32, mz);
        ch.rotation.set(mx, mz * 2, mx * 0.5);
        ch.scale.y = 0.62;
        ch.castShadow = true;
        this.group.add(ch);
      }
      // the hollow's own low berm ring
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.5;
        makeDune(120.3 + Math.cos(a) * 6.6, -9.5 + Math.sin(a) * 5.0, 2.2 + r() * 1.1, 0.5 + r() * 0.35, 1.5 + r() * 0.6, sandDune2);
      }
    }
    duneRow(120, -27, 98, 142, 9.5);
    makeDune(106.5, -15, 8, 3.2, 6); makeDune(135, -16, 8.5, 3.4, 6);
    makePalm(110.5, -9.5, 0.95); makePalm(131, -10, 0.9);
    shrub(112, -5.2, 0.8); shrub(129, -5.4, 0.75);
    tuft(115, -6.4, 1.0); tuft(126, -6.5, 0.9);

    // ---------- set G: the vanished lagoon ----------
    {
      const stain = new T.Mesh(new T.CircleGeometry(1, 32), stainM);
      stain.rotation.x = -Math.PI / 2; stain.scale.set(5.8, 3.6, 1);
      stain.position.set(STAIN_G[0], 0.04, STAIN_G[2]); stain.receiveShadow = true;
      this.group.add(stain);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        makeDune(STAIN_G[0] + Math.cos(a) * 7.0, STAIN_G[2] + Math.sin(a) * 4.8, 2.3 + r() * 1.2, 0.45 + r() * 0.4, 1.5 + r() * 0.7, sandDune2);
      }
    }
    duneRow(150, -27, 128, 172, 9.5);
    makeDune(136, -15, 8, 3.4, 6, sandDune2); makeDune(165, -16, 9, 3.6, 6.5);
    makeDune(133, -7.5, 6, 2.4, 4.5); makeDune(168, -8, 6.5, 2.5, 5);
    makePalm(140, -9.5, 1.0); makePalm(161.5, -10, 0.9);
    shrub(142, -5.2, 0.8); shrub(159, -5.4, 0.85);
    tuft(145.5, -6.4, 1.0); tuft(155.5, -6.5, 0.95);

    // scattered pale rocks, clear of every actor
    // corridor (actor zones sit |x-cx| < 4.5,
    // z -1..-7 of each set centre)
    for (const cx of [0, -30, 30, 60, 90, 120, 150]) {
      rock(cx - 9.5, -12.5, 0.7); rock(cx + 10.5, -7.4, 0.55); rock(cx + 13, -13.5, 0.9); rock(cx - 13.5, -5.4, 0.6);
    }

    // SAND STREAMERS: wind-blown sand breathing
    // low across the vanished lagoon + the hook rim
    this.addPuff(147.5, 0.5, -6, 4.6, 0.4, "#f3e5c0", 11, 0.07);
    this.addPuff(153, 0.45, -9.5, 3.8, 0.35, "#f3e5c0", 47, 0.09);
    this.addPuff(-2.5, 0.5, -5.5, 3.6, 0.3, "#f7ecd2", 23, 0.06);

    // white ibis crossing the bright sky
    const ibisMat = new T.MeshBasicMaterial({ color: "#ffffff", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.55, 1.5, 4), ibisMat);
      bm.scale.set(1.25, 1, 0.22); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -10 + (i - 1) * 26, cy: 16 + i * 1.9, cz: -42 - i * 6, r: 5 + i, ph: i * 1.7, sp: 0.55 + i * 0.13 });
    }

    // drifting tropical clouds (sprites, house pattern)
    for (let i = 0; i < 9; i++) {
      const sm = new T.SpriteMaterial({ map: cloudHD(100 + i * 7), transparent: true, depthWrite: false, opacity: 0.92, fog: false, color: new T.Color("#ffffff") });
      const sp = new T.Sprite(sm);
      const sc = 46 + r() * 55;
      sp.scale.set(sc, sc * 0.42, 1);
      sp.position.set(-190 + r() * 380, 24 + r() * 18, -70 - r() * 50);
      sp.renderOrder = -9;
      this.group.add(sp);
      this.clouds.push({ s: sp, vx: 0.4 + r() * 0.55 });
    }

    // RAIN over the set-C hollow: a falling points
    // box that only the shot-3 camera ever sees
    {
      const N = 260;
      this.rainPos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        this.rainPos[i * 3] = 30 + (r() - 0.5) * 20;
        this.rainPos[i * 3 + 1] = r() * 10;
        this.rainPos[i * 3 + 2] = -10 + (r() - 0.5) * 17;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.rainPos, 3));
      const mat = new T.PointsMaterial({ map: moteTex(), color: 0xd8ecff, size: 0.2, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true });
      this.rainPts = new T.Points(geo, mat);
      this.rainPts.frustumCulled = false;
      this.group.add(this.rainPts);
    }

    // WIND-BLOWN SAND: a drifting mote cloud in a
    // local box around the camera
    {
      const N = 300;
      this.sandPos = new Float32Array(N * 3);
      this.sandSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.sandPos[i * 3] = (r() - 0.5) * 56;
        this.sandPos[i * 3 + 1] = 0.2 + r() * 9;
        this.sandPos[i * 3 + 2] = (r() - 0.5) * 56;
        this.sandSpd[i] = 0.6 + r() * 1.1;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.sandPos, 3));
      const mat = new T.PointsMaterial({ map: moteTex(), color: 0xf7e8c8, size: 0.2, transparent: true, opacity: 0.45, depthWrite: false, sizeAttenuation: true });
      this.sandPts = new T.Points(geo, mat);
      this.sandPts.frustumCulled = false;
      this.group.add(this.sandPts);
    }

    // cast sprite pools
    for (let i = 0; i < 20; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 48; i++) this.fxs.push(new Fx(this.group));
    this.group.traverse((o) => { o.layers.enable(NOINK); });
    for (const bd of this.birds) bd.s.layers.set(NOINK); // white birds: no ink outline (it read as dirt specks)
  }

  private addPuff(bx: number, by: number, bz: number, base: number, rise: number, tint: string, ph: number, speed: number) {
    const sm = new T.SpriteMaterial({ map: puffTex(), transparent: true, depthWrite: false, color: new T.Color(tint), opacity: 0 });
    const s = new T.Sprite(sm);
    s.position.set(bx, by, bz);
    this.group.add(s);
    this.puffs.push({ s, bx, by, bz, ph, base, rise, tint, speed });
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
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4);
    this.bounce.intensity = 12;
    this.bounce.color.set("#fff3da");

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const pm of this.palms) {
      pm.g.rotation.z = 0.02 * Math.sin(tt * 0.9 + pm.ph);
      pm.g.rotation.x = 0.012 * Math.sin(tt * 0.66 + pm.ph * 1.7);
    }
    for (const cl of this.clouds) {
      cl.s.position.x += cl.vx * 0.016;
      if (cl.s.position.x > 230) cl.s.position.x = -230;
    }
    for (const pf of this.puffs) {
      const cyc = (tt * pf.speed + pf.ph * 0.013) % 1;
      pf.s.position.set(pf.bx + Math.sin(tt * 0.7 + pf.ph) * 0.22 * cyc + cyc * 2.2, pf.by + cyc * pf.rise, pf.bz + cyc * 0.4);
      const grow = pf.base * (0.35 + cyc * 1.15);
      pf.s.scale.set(grow, grow * 0.5, 1);
      (pf.s.material as T.SpriteMaterial).opacity = 0.26 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
      bd.s.rotation.z = 0.5 * Math.sin(tt * 9 + bd.ph); // wing-flap shudder
    }
    // the lagoon surface itself crawls (texture scroll)
    this.waterTex.offset.x = (tt * 0.010) % 1;
    this.waterTex.offset.y = Math.sin(tt * 0.23) * 0.012;
    // the rain hammers down over the set-C hollow
    {
      const pos = this.rainPos, dt = 1 / FPS;
      for (let i = 0; i < pos.length / 3; i++) {
        pos[i * 3 + 1] -= dt * 10.5;
        pos[i * 3] += dt * 0.8;
        if (pos[i * 3 + 1] < 0.05) { pos[i * 3 + 1] += 10; pos[i * 3] = 30 + (Math.sin(i * 39.7) * 0.5) * 20; }
      }
      (this.rainPts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
    }
    // wind-blown sand streaming past the camera
    this.sandPts.position.set(cam.position.x, 0, cam.position.z - 6);
    {
      const pos = this.sandPos, dt = 1 / FPS;
      for (let i = 0; i < this.sandSpd.length; i++) {
        pos[i * 3] += dt * this.sandSpd[i] * 2.6;
        pos[i * 3 + 1] += Math.sin(tt * 1.1 + i * 1.7) * dt * 0.3;
        if (pos[i * 3] > 28) pos[i * 3] = -28;
        if (pos[i * 3 + 1] < 0.15) pos[i * 3 + 1] = 0.15;
        if (pos[i * 3 + 1] > 9.5) pos[i * 3 + 1] = 9.5;
      }
      (this.sandPts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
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
