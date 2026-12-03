// Cooper's Hill, as one three.js scene
// for the KEJU MENGGELINDING INGGRIS short —
// the SAMPLE style (mromidev/claude-animated-
// shorts): textured low-poly 3D, a BRIGHT day,
// and one very steep grass hill: THE ANOMALY —
// a giant Double Gloucester wheel bouncing
// down a 1-in-2 slope with racers tumbling
// after it, already moving from frame 0.
// Five hill sets along X: A the hook chase
// (0), B the start/release (-30), C the
// mid-hill chase (+30), D the finish + foam
// twist (+60), E the winner celebration (+90).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// THE HILL (per set): grass slope from the
// FOOT (z -4, y 0) to the TOP (z -34, y 15) —
// gradient exactly 1:2, the real Cooper's
// Hill gradient — with a flat plateau above
// and a flat finish field below. story.hillY
// is the ground height everywhere; the world
// geometry and every actor's feet obey it.
// THE CHEESE: one 3D wheel per set, animated
// in update() by that set's shot role — the
// real wheel (golden, red ribbon) in shots
// 1-3, the pale FOAM replica in shot 4, and
// hidden in shot 5 (the winner hoists a 2D
// wheel in cast.ts). Tone is bright day —
// blue sky, layered clouds, lush green hill,
// warm front key so everyone stays readable.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeIn, easeOut, smooth, ShotDef, SET_CXS, hillY } from "./story";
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
// the slope face: lush green grass with a
// WORN brown race track down the centre and
// bump speckles — Cooper's Hill is famously
// rutted where generations have tumbled
const slopeTex = () => ctex("slopeHD", 512, 512, (g, r) => {
  g.fillStyle = "#4c8f3e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${52 + r() * 42 | 0},${128 + r() * 52 | 0},${48 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${118 + r() * 58 | 0},${178 + r() * 42 | 0},${78 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // the worn track: a soft-edged dirt band
  // down the middle (u 0.36..0.64)
  const gr = g.createLinearGradient(184, 0, 328, 0);
  gr.addColorStop(0, "rgba(146,116,72,0)");
  gr.addColorStop(0.25, "rgba(146,116,72,0.55)");
  gr.addColorStop(0.5, "rgba(158,126,80,0.95)");
  gr.addColorStop(0.75, "rgba(146,116,72,0.55)");
  gr.addColorStop(1, "rgba(146,116,72,0)");
  g.fillStyle = gr; g.fillRect(184, 0, 144, 512);
  // faint horizontal contour bands so the
  // slope face reads as a steep hillside,
  // never a flat wall
  for (let y = 20; y < 512; y += 42) {
    g.fillStyle = "rgba(30,70,26,0.10)";
    g.fillRect(0, y, 512, 7);
    g.fillStyle = "rgba(190,230,150,0.07)";
    g.fillRect(0, y + 7, 512, 5);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${120 + r() * 50 | 0},${95 + r() * 40 | 0},${58 + r() * 26 | 0},${0.25 + r() * 0.35})`;
    g.beginPath(); g.arc(200 + r() * 112, r() * 512, 2 + r() * 6, 0, Math.PI * 2); g.fill();
  }
});
// flat grass: the finish field + plateau
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${50 + r() * 40 | 0},${130 + r() * 50 | 0},${50 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${120 + r() * 60 | 0},${180 + r() * 40 | 0},${80 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
});
// leafy canopy: green crown blobs, light + dark
const canopyTex = () => ctex("canopyHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6a2e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 40 | 0},${110 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.4})` : `rgba(${90 + r() * 60 | 0},${170 + r() * 50 | 0},${70 + r() * 40 | 0},${0.2 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 14, 0, Math.PI * 2); g.fill();
  }
});
// wood: fence posts + the banner poles
const woodTex = () => ctex("woodHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a5a30"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    g.fillStyle = `rgba(${110 + r() * 30 | 0},${70 + r() * 25 | 0},${35 + r() * 20 | 0},0.85)`;
    g.fillRect(0, y, 512, 28);
    g.fillStyle = "rgba(40,22,10,0.9)";
    g.fillRect(0, y + 28, 512, 4);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${60 + r() * 40 | 0},${40 + r() * 25 | 0},${20 + r() * 15 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 1 + r() * 2);
  }
});
// cheese SIDE: golden rind with speckles and
// the red ribbon band the real wheels wear
const cheeseSideTex = () => ctex("cheeseSide", 512, 128, (g, r) => {
  g.fillStyle = "#e89b26"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${200 + r() * 55 | 0},${130 + r() * 50 | 0},${30 + r() * 30 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 128, 1 + r() * 3, 1 + r() * 3);
  }
  g.fillStyle = "#b03030"; g.fillRect(236, 0, 40, 128);
  g.fillStyle = "rgba(255,220,220,0.5)"; g.fillRect(248, 0, 6, 128);
});
// cheese FACE: pale gold with the rind ring
// and a few shallow eyes
const cheeseFaceTex = () => ctex("cheeseFace", 256, 256, (g, r) => {
  g.fillStyle = "#f2b33d"; g.fillRect(0, 0, 256, 256);
  g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2);
  g.fillStyle = "#e89b26"; g.fill();
  g.beginPath(); g.arc(128, 128, 100, 0, Math.PI * 2);
  g.fillStyle = "#f8cd6a"; g.fill();
  g.fillStyle = "rgba(217,147,44,0.8)";
  for (let i = 0; i < 7; i++) {
    g.beginPath(); g.ellipse(50 + r() * 156, 50 + r() * 156, 8 + r() * 10, 5 + r() * 7, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// FOAM replica: pale matte cream — reads
// instantly as NOT the real cheese
const foamTex = () => ctex("foamSide", 512, 128, (g, r) => {
  g.fillStyle = "#e6dec4"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${190 + r() * 40 | 0},${180 + r() * 35 | 0},${140 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 128, 1 + r() * 3, 1 + r() * 3);
  }
});
// finish banner: a plain chequer — a prop,
// NOT a text board (claim boards are banned)
const checkerTex = () => ctex("checker", 256, 64, (g) => {
  const s = 32;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 8; x++) {
    g.fillStyle = (x + y) % 2 ? "#20242c" : "#f4f1e8";
    g.fillRect(x * s, y * s, s, s);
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
type Sway = { g: T.Object3D; ph: number; amp: number };
type Wheel = { g: T.Group; spin: T.Group; set: number; foam: boolean };
type Banner = { m: T.Mesh; ph: number };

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
  private wheels: Wheel[] = [];
  private banners: Banner[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(1717);
    const slopeM = lam2(rep(slopeTex(), 1, 2), "#4c8f3e", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 6, 6), "#4a8a3a", { rough: 1 });
    const canopyM = lam2(rep(canopyTex(), 2, 2), "#2f6a2e", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 1), "#8a5a30", { rough: 0.9 });
    const trunkM = lam2(null, "#5a4030", { rough: 1 });
    const ropeM = new T.MeshBasicMaterial({ color: "#e8e2d2" });
    const hillFarM = lam2(rep(canopyTex(), 4, 4), "#3a7038", { rough: 1 });
    const cheeseSideM = lam2(cheeseSideTex(), "#e89b26", { rough: 0.7 });
    const cheeseFaceM = lam2(cheeseFaceTex(), "#f2b33d", { rough: 0.7 });
    const foamSideM = lam2(foamTex(), "#e6dec4", { rough: 1 });
    const foamFaceM = lam2(null, "#eae1c8", { rough: 1 });
    const checkerM = lam2(checkerTex(), "#ffffff", { rough: 0.9 });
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
    // soft warm bounce riding the actors
    this.bounce = new T.PointLight(0xfff0d0, 3, 30, 1.6);
    this.group.add(this.bounce);

    // LEAFY TREE: a round English tree — trunk +
    // three layered canopy spheres; the canopy
    // sways a breath in the wind (registered in
    // sways, animated in update)
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, hillY(z), z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 1.6, 7), trunkM);
      trunk.position.set(0, 0.8, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.6, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [
        [0, 1.1, 0, 1.5], [-0.9, 0.7, 0.2, 1.05], [0.95, 0.75, -0.15, 1.1], [0.1, 1.9, 0.1, 0.95],
      ];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.IcosahedronGeometry(br, 1), canopyM);
        b.position.set(bx, by, bz); b.castShadow = true; b.receiveShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // BUSH: a low leafy mound at the slope edges
    const bush = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, hillY(z), z); g.scale.set(s, s * 0.72, s); parent.add(g);
      const b = new T.Mesh(new T.IcosahedronGeometry(0.85, 1), canopyM);
      b.position.set(0, 0.5, 0); b.castShadow = true; b.receiveShadow = true; g.add(b);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // GRASS TUFT: a small bright cone cluster
    // swaying on the slope — never in the race
    // corridor (|x| < 3.2)
    const tuft = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, hillY(z), z); g.scale.setScalar(s); parent.add(g);
      for (let k = 0; k < 4; k++) {
        const c = new T.Mesh(new T.ConeGeometry(0.16, 0.55, 5), canopyM);
        c.position.set((r() - 0.5) * 0.3, 0.26, (r() - 0.5) * 0.3);
        c.rotation.z = (r() - 0.5) * 0.5; g.add(c);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.09 });
      return g;
    };
    // FENCE run along one side of the track:
    // posts + a rope rail, following the slope
    const fence = (parent: THREE.Object3D, sideX: number) => {
      const g = new T.Group(); parent.add(g);
      const postAt = (z: number) => {
        const p = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 1.0, 6), woodM);
        p.position.set(sideX, hillY(z) + 0.5, z); p.castShadow = true; g.add(p);
      };
      for (const z of [2.5, -1.5, -5.5, -9.5, -13.5, -17.5]) postAt(z);
      // foot rail (flat, z -3.5..3.5)
      const railF = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 7, 5), ropeM);
      railF.rotation.x = Math.PI / 2; railF.position.set(sideX, 0.92, 0); g.add(railF);
      // slope rail (z -19..-5, tilted with the hill)
      const railS = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 15.7, 5), ropeM);
      railS.rotation.x = -(Math.PI / 2 - Math.atan(0.5));
      railS.position.set(sideX, hillY(-12) + 0.92, -12); g.add(railS);
      return g;
    };
    // BANNER GATE: two poles + a chequer banner
    // (finish sets D/E, start set B) — the cloth
    // flutters gently (animated in update)
    const gate = (parent: THREE.Object3D, z: number) => {
      const g = new T.Group(); g.position.set(0, hillY(z), z); parent.add(g);
      for (const px of [-3.3, 3.3]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.6, 7), woodM);
        pole.position.set(px, 1.8, 0); pole.castShadow = true; g.add(pole);
      }
      const cloth = new T.Mesh(new T.BoxGeometry(6.6, 0.95, 0.07), checkerM);
      cloth.position.set(0, 3.15, 0); cloth.castShadow = true; g.add(cloth);
      this.banners.push({ m: cloth, ph: r() * 6.28 });
      return g;
    };
    // THE CHEESE WHEEL: a fat cylinder (axis X)
    // in a spin group inside a position group.
    // Real = golden + ribbon; foam = pale matte.
    const wheel = (parent: THREE.Object3D, setIdx: number, foam: boolean) => {
      const g = new T.Group(); parent.add(g);
      const spin = new T.Group(); g.add(spin);
      const R = foam ? 0.95 : 1.05;
      const geo = new T.CylinderGeometry(R, R, 0.55, 26);
      const mesh = new T.Mesh(geo, foam ? [foamSideM, foamFaceM, foamFaceM] : [cheeseSideM, cheeseFaceM, cheeseFaceM]);
      mesh.rotation.z = Math.PI / 2;
      mesh.castShadow = true; mesh.receiveShadow = true;
      spin.add(mesh);
      this.wheels.push({ g, spin, set: setIdx, foam });
      return g;
    };
    // DRIFTING LEAF: a small green leaf sprite
    // floating on the breeze, looping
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

    // sets — one hill per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // THE FINISH FIELD: flat grass below the
      // foot (z -4..+16, y 0)
      const flat = new T.Mesh(new T.PlaneGeometry(32, 20), grassM);
      flat.rotation.x = -Math.PI / 2; flat.position.set(0, 0, 6);
      flat.receiveShadow = true; g.add(flat);
      // THE SLOPE: a plane tilted to the exact
      // 1:2 gradient (rot.x = -PI/2 + atan(0.5)),
      // centre (0, 7.5, -19), length 33.54
      const slope = new T.Mesh(new T.PlaneGeometry(32, 33.54), slopeM);
      slope.rotation.x = -Math.PI / 2 + Math.atan(0.5);
      slope.position.set(0, 7.5, -19);
      slope.receiveShadow = true; g.add(slope);
      // THE PLATEAU: flat grass above the top
      // (z -34..-54, y 15)
      const plat = new T.Mesh(new T.PlaneGeometry(32, 20), grassM);
      plat.rotation.x = -Math.PI / 2; plat.position.set(0, 15, -44);
      plat.receiveShadow = true; g.add(plat);
      // distant rolling hills behind the top
      for (const [hx, hz, hr, hh2] of [[-22, -78, 26, 13], [16, -84, 30, 16], [2, -70, 18, 9]] as const) {
        const h = new T.Mesh(new T.ConeGeometry(hr, hh2, 14), hillFarM);
        h.position.set(hx, 15 + hh2 / 2 - 2.5, hz);
        h.receiveShadow = true; g.add(h);
      }
      // fences along both sides of the track
      fence(g, -4.3);
      fence(g, 4.3);
      // gates: start gate on B, finish gates on D + E
      if (si === 1) gate(g, -33);
      if (si === 3 || si === 4) gate(g, -3.2);
      // trees at the set edges (on the slope
      // sides + plateau corners — never in the
      // race corridor |x| < 3.2, z > -36)
      tree(g, -11, -12, 1.5);
      tree(g, 11.5, -18, 1.8);
      tree(g, -12.5, -26, 1.3);
      tree(g, 10.5, -6, 1.2);
      tree(g, -9, -40, 1.6);
      tree(g, 9.5, -42, 1.4);
      // bushes + tufts at the slope edges
      for (let i = 0; i < 7; i++) {
        const sx = (r() < 0.5 ? -1 : 1) * (5.2 + r() * 6), sz = -6 - r() * 24;
        bush(g, sx, sz, 0.8 + r() * 0.7);
      }
      for (let i = 0; i < 12; i++) {
        const sx = (r() < 0.5 ? -1 : 1) * (3.6 + r() * 8), sz = -5 - r() * 27;
        tuft(g, sx, sz, 0.8 + r() * 0.6);
      }
      for (let i = 0; i < 5; i++) {
        tuft(g, (r() < 0.5 ? -1 : 1) * (3.4 + r() * 9), 1 + r() * 9, 0.8 + r() * 0.6);
      }
      // drifting leaves on the breeze
      for (let i = 0; i < 8; i++) {
        leaf(g, (r() - 0.5) * 22, 1 + r() * 9, -16 + r() * 18, 0.22 + r() * 0.2, 8 + i * 0.7);
      }
      // THE CHEESE for this set (foam on D)
      wheel(g, si, si === 3);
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
    // a soft warm bounce rides the current set
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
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
    // trees, bushes and grass tufts sway in the breeze
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // the gate banners flutter
    for (const b of this.banners) {
      b.m.rotation.x = 0.05 * Math.sin(tt * 3.2 + b.ph);
      b.m.rotation.z = 0.02 * Math.sin(tt * 2.3 + b.ph);
    }
    // leaves drift on the breeze and loop forever
    for (const fl of this.leaves) {
      const pr = ((tt * fl.speed + fl.ph) % fl.fall) / fl.fall;
      fl.s.position.y = fl.by + 4 - pr * 6;
      fl.s.position.x = fl.bx + Math.sin(tt * 0.6 + fl.ph) * 0.5 + pr * 1.6;
      fl.mat.opacity = 0.8 * (1 - pr * 0.4);
    }

    // ---- THE CHEESE WHEELS (one per set) ----
    // Each wheel follows its own shot's clock:
    // u = progress through that set's shot.
    for (const w of this.wheels) {
      const sh = SHOTS[w.set];
      const u = clamp01((f - sh.a) / Math.max(1, sh.b - sh.a));
      const R = w.foam ? 0.95 : 1.05;
      if (w.set === 4) { w.g.visible = false; continue; } // shot 5: the 2D wheel in cast.ts
      w.g.visible = true;
      let x = 0.3, z = -30, bounce = 0, spinA = 0;
      if (w.set === 0) {
        // HOOK: already bouncing down at frame 0,
        // accelerating, growing toward the camera
        const e = Math.pow(u, 1.2);
        z = -19 + 14 * e;
        const distT = z + 19;
        bounce = Math.abs(Math.sin(distT * 1.55)) * 0.62 * (1 - u * 0.35);
        spinA = distT / R;
        x = 0.3 + Math.sin(distT * 0.45) * 0.35;
      } else if (w.set === 1) {
        // RELEASE: held at the crest until u 0.08,
        // then let go — gone down the hill
        if (u < 0.08) { z = -33.2; spinA = 0; bounce = 0.02 * Math.sin(tt * 2); }
        else {
          const e = easeIn(clamp01((u - 0.08) / 0.92));
          z = -33.2 + 13.2 * e;
          const distT = z + 33.2;
          bounce = Math.abs(Math.sin(distT * 1.55)) * 0.5 * (1 - e * 0.3);
          spinA = distT / R;
        }
        x = 0.4;
      } else if (w.set === 2) {
        // CHASE: far ahead of the racers, bouncing
        // wildly, never in reach
        const e = Math.pow(u, 1.2);
        z = -28 + 22 * e;
        const distT = z + 28;
        bounce = Math.abs(Math.sin(distT * 1.7)) * 0.7 * (1 - u * 0.25);
        spinA = distT / R;
        x = -0.2 + Math.sin(distT * 0.4) * 0.4;
      } else if (w.set === 3) {
        // FOAM TWIST: slow, gentle, almost floaty —
        // the comic opposite of the real wheel —
        // then the hero catches it at chest height
        const u1 = clamp01(u / 0.7);
        const e = easeOut(u1);
        z = -13 + 8.6 * e;
        const distT = z + 13;
        bounce = Math.abs(Math.sin(u1 * Math.PI * 3)) * 0.85 * (1 - u1 * 0.55);
        spinA = distT / R * 0.7;
        x = 0.15;
        const held = smooth(clamp01((u - 0.6) / 0.25));
        if (held > 0) {
          x = x + (-0.55 - x) * held;
          z = z + (-3.1 - z) * held;
          bounce = bounce * (1 - held) + held * (1.55 - R + 0.06 * Math.sin(tt * 2.2));
        }
      }
      w.g.position.set(x, hillY(z) + R + bounce, z);
      w.spin.rotation.x = spinA;
      w.g.rotation.y = Math.sin(spinA * 0.45) * 0.07;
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
