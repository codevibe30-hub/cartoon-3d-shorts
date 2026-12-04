// Minangkabau, as one three.js scene for the
// MINANGKABAU short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and one giant
// Rumah Gadang with buffalo-horn gonjong roofs
// towering over green rice fields: THE ANOMALY
// — Bundo Kanduang lifting a giant golden key
// in front of it while the young men walk away
// to seek their fortune, already moving from
// frame 0. Five sets along X: A the hook (0),
// B the lineage line (-34), C the rice fields
// + bus (+34), D the son-in-law's arrival
// (+68), E the punchline celebration (+102).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// THE GROUND is flat everywhere (y = 0):
// story.groundY is the ground height; the world
// geometry and every actor's feet obey it.
// Tone is bright day — blue sky, layered
// clouds, green rice fields, warm front key so
// everyone stays readable.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeIn, smooth, ShotDef, SET_CXS, groundY } from "./story";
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
// flat grass: the village green
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${50 + r() * 40 | 0},${130 + r() * 50 | 0},${50 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${120 + r() * 60 | 0},${180 + r() * 40 | 0},${80 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
});
// rice field water: green-blue mirror with
// ripple speckles and young rice rows
const sawahTex = () => ctex("sawahHD", 512, 512, (g, r) => {
  g.fillStyle = "#5a9a6a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${90 + r() * 50 | 0},${170 + r() * 50 | 0},${120 + r() * 40 | 0},${0.15 + r() * 0.25})` : `rgba(${140 + r() * 60 | 0},${200 + r() * 40 | 0},${170 + r() * 40 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // young rice rows: faint green lines across
  for (let y = 16; y < 512; y += 34) {
    g.fillStyle = "rgba(40,110,60,0.28)";
    g.fillRect(0, y, 512, 5);
    g.fillStyle = "rgba(190,235,180,0.12)";
    g.fillRect(0, y + 5, 512, 4);
  }
  // sun glints on the water
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(255,250,220,${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 1 + r() * 2);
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
// wood: house walls, stilts, fence posts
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
// dirt path: warm tan with speckles
const pathTex = () => ctex("pathHD", 512, 512, (g, r) => {
  g.fillStyle = "#b89a6a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 40 | 0},${115 + r() * 35 | 0},${70 + r() * 25 | 0},${0.2 + r() * 0.3})` : `rgba(${200 + r() * 40 | 0},${170 + r() * 35 | 0},${120 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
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
type Bus = { g: T.Group; wheels: T.Group[] };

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
  private bus: Bus | null = null;
  private sunCache = new Map<number, T.Vector3>();

  constructor(_kit?: unknown) {
    const r = rng(1717);
    const grassM = lam2(rep(grassTex(), 6, 6), "#4a8a3a", { rough: 1 });
    const sawahM = lam2(rep(sawahTex(), 3, 2), "#5a9a6a", { rough: 0.6 });
    const canopyM = lam2(rep(canopyTex(), 2, 2), "#2f6a2e", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 1), "#8a5a30", { rough: 0.9 });
    const trunkM = lam2(null, "#5a4030", { rough: 1 });
    const palmM = lam2(null, "#6a4a28", { rough: 1 });
    const frondM = lam2(null, "#3a8a3a", { rough: 0.9 });
    const pathM = lam2(rep(pathTex(), 4, 1), "#b89a6a", { rough: 1 });
    const roofM = lam2(null, "#4a3220", { rough: 0.85 });
    const roofDarkM = lam2(null, "#33241a", { rough: 0.9 });
    const goldM = lam2(null, "#e8b93a", { rough: 0.4 });
    const wallDarkM = lam2(null, "#2a2018", { rough: 1 });
    const hillFarM = lam2(rep(canopyTex(), 4, 4), "#3a7038", { rough: 1 });
    const mountainM = lam2(null, "#5a7a9a", { rough: 1 });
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

    // LEAFY TREE: a round village tree — trunk +
    // three layered canopy spheres; the canopy
    // sways a breath in the wind
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, groundY(z), z); g.scale.setScalar(s); parent.add(g);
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
    // PALM TREE: a tall Sumatran palm — leaning
    // trunk, drooping fronds, three coconuts
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, groundY(z), z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 4.2, 7), palmM);
      trunk.position.set(0, 2.1, 0); trunk.rotation.z = 0.08; trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0.34, 4.2, 0); g.add(crown);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(2.4, 0.06, 0.5), frondM);
        frond.position.set(Math.cos(a) * 1.1, -0.25 - 0.12 * (k % 2), Math.sin(a) * 1.1);
        frond.rotation.y = -a;
        frond.rotation.z = 0.5;
        frond.castShadow = true; crown.add(frond);
      }
      for (let k = 0; k < 3; k++) {
        const nut = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), trunkM);
        nut.position.set(0.3 + (k - 1) * 0.2, -0.35, 0.15 * (k % 2 ? 1 : -1));
        crown.add(nut);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.03 });
      return g;
    };
    // BUSH: a low leafy mound at the field edges
    const bush = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, groundY(z), z); g.scale.set(s, s * 0.72, s); parent.add(g);
      const b = new T.Mesh(new T.IcosahedronGeometry(0.85, 1), canopyM);
      b.position.set(0, 0.5, 0); b.castShadow = true; b.receiveShadow = true; g.add(b);
      this.sways.push({ g, ph: r() * 6.28, amp: 0.015 });
      return g;
    };
    // RICE TUFT: a small bright shoot cluster
    // standing in the sawah water, swaying
    const tuft = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, groundY(z), z); g.scale.setScalar(s); parent.add(g);
      for (let k = 0; k < 4; k++) {
        const c = new T.Mesh(new T.ConeGeometry(0.14, 0.6, 5), canopyM);
        c.position.set((r() - 0.5) * 0.3, 0.3, (r() - 0.5) * 0.3);
        c.rotation.z = (r() - 0.5) * 0.4; g.add(c);
      }
      this.sways.push({ g, ph: r() * 6.28, amp: 0.12 });
      return g;
    };
    // RUMAH GADANG: the great house — stilts, a
    // long wooden body with windows and a door,
    // and a gonjong roof: an extruded zigzag
    // silhouette with N buffalo-horn peaks, a
    // darker layer behind for depth, and a gold
    // ridge trim that catches the sun.
    const rumahGadang = (parent: THREE.Object3D, x: number, z: number, w: number, peaks: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, groundY(z), z); g.scale.setScalar(s); parent.add(g);
      const D = 5, bodyH = 2.6, stiltH = 1.2, roofH = 3.4;
      for (let i = 0; i < 6; i++) {
        const px = -w / 2 + 0.8 + i * ((w - 1.6) / 5);
        for (const pz of [-D / 2 + 0.5, D / 2 - 0.5]) {
          const st = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, stiltH, 6), trunkM);
          st.position.set(px, stiltH / 2, pz); st.castShadow = true; g.add(st);
        }
      }
      const body = new T.Mesh(new T.BoxGeometry(w, bodyH, D), woodM);
      body.position.set(0, stiltH + bodyH / 2, 0); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const nWin = Math.max(2, Math.floor(w / 4));
      for (let i = 0; i < nWin; i++) {
        const wx = -w / 2 + (i + 0.5) * (w / nWin);
        if (Math.abs(wx) < 1.2) continue;
        const win = new T.Mesh(new T.BoxGeometry(1.1, 1.0, 0.08), wallDarkM);
        win.position.set(wx, stiltH + bodyH * 0.62, D / 2 + 0.04); g.add(win);
        const sill = new T.Mesh(new T.BoxGeometry(1.3, 0.1, 0.12), goldM);
        sill.position.set(wx, stiltH + bodyH * 0.62 - 0.6, D / 2 + 0.05); g.add(sill);
      }
      const door = new T.Mesh(new T.BoxGeometry(1.4, 2.0, 0.1), wallDarkM);
      door.position.set(0, stiltH + 1.0, D / 2 + 0.04); g.add(door);
      const doorTrim = new T.Mesh(new T.BoxGeometry(1.7, 0.12, 0.12), goldM);
      doorTrim.position.set(0, stiltH + 2.06, D / 2 + 0.05); g.add(doorTrim);
      const roofShape = (ww: number, hh: number, pk: number) => {
        const sh = new T.Shape();
        sh.moveTo(-ww / 2, 0);
        sh.lineTo(-ww / 2, 0.5);
        for (let i = 0; i < pk; i++) {
          const px = -ww / 2 + (i + 0.5) * (ww / pk);
          sh.lineTo(px, hh);
          if (i < pk - 1) sh.lineTo(-ww / 2 + (i + 1) * (ww / pk), hh * 0.42);
        }
        sh.lineTo(ww / 2, 0.5);
        sh.lineTo(ww / 2, 0);
        sh.closePath();
        return sh;
      };
      const roofGeo = new T.ExtrudeGeometry(roofShape(w, roofH, peaks), { depth: D + 0.8, bevelEnabled: false });
      roofGeo.translate(0, 0, -(D + 0.8) / 2);
      const roof = new T.Mesh(roofGeo, roofM);
      roof.position.set(0, stiltH + bodyH, 0); roof.castShadow = true; roof.receiveShadow = true; g.add(roof);
      const backGeo = new T.ExtrudeGeometry(roofShape(w * 0.96, roofH * 0.9, peaks), { depth: 0.3, bevelEnabled: false });
      backGeo.translate(0, 0, -0.15);
      const back = new T.Mesh(backGeo, roofDarkM);
      back.position.set(0, stiltH + bodyH + 0.15, -D / 2 - 0.55); back.castShadow = true; g.add(back);
      const ridge = new T.Mesh(new T.BoxGeometry(w * 0.98, 0.09, 0.09), goldM);
      ridge.position.set(0, stiltH + bodyH + 0.05, D / 2 + 0.45); g.add(ridge);
      return g;
    };
    // THE BUS: a bright red-orange village bus
    // with a cream stripe, dark windows and four
    // rolling wheels — it stops to pick the young
    // men up in shot 3, then drives off.
    const bus = (parent: THREE.Object3D) => {
      const g = new T.Group(); parent.add(g);
      const bodyM = lam2(null, "#d94f2a", { rough: 0.6 });
      const creamM = lam2(null, "#f7f0dc", { rough: 0.6 });
      const glassM = lam2(null, "#2a3a4a", { rough: 0.3 });
      const tyreM = lam2(null, "#1a1a1e", { rough: 1 });
      const body = new T.Mesh(new T.BoxGeometry(4.6, 1.9, 1.9), bodyM);
      body.position.set(0, 1.35, 0); body.castShadow = true; g.add(body);
      const stripe = new T.Mesh(new T.BoxGeometry(4.62, 0.35, 1.92), creamM);
      stripe.position.set(0, 1.05, 0); g.add(stripe);
      const roofB = new T.Mesh(new T.BoxGeometry(4.3, 0.25, 1.7), creamM);
      roofB.position.set(0, 2.4, 0); roofB.castShadow = true; g.add(roofB);
      for (let i = 0; i < 3; i++) {
        const win = new T.Mesh(new T.BoxGeometry(0.9, 0.7, 0.06), glassM);
        win.position.set(-1.4 + i * 1.4, 1.75, 0.97); g.add(win);
      }
      const shield = new T.Mesh(new T.BoxGeometry(0.06, 0.8, 1.2), glassM);
      shield.position.set(2.31, 1.75, 0); g.add(shield);
      const wheels: T.Group[] = [];
      for (const [wx, wz] of [[-1.5, 0.96], [1.5, 0.96], [-1.5, -0.96], [1.5, -0.96]] as const) {
        const wg = new T.Group(); wg.position.set(wx, 0.42, wz); g.add(wg);
        const tyre = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.18, 14), tyreM);
        tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; wg.add(tyre);
        const hub = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.2, 10), creamM);
        hub.rotation.x = Math.PI / 2; wg.add(hub);
        wheels.push(wg);
      }
      this.bus = { g, wheels };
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

    // sets — one village per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // THE VILLAGE GREEN: flat grass under everything
      const green = new T.Mesh(new T.PlaneGeometry(40, 44), grassM);
      green.rotation.x = -Math.PI / 2; green.position.set(0, 0, -6);
      green.receiveShadow = true; g.add(green);
      // THE RICE FIELD: water in front of the
      // house (z +2..+14), ringed with rice tufts
      const field = new T.Mesh(new T.PlaneGeometry(36, 12), sawahM);
      field.rotation.x = -Math.PI / 2; field.position.set(0, 0.02, 8);
      field.receiveShadow = true; g.add(field);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 12; col++) {
          tuft(g, -16 + col * 2.9 + (row % 2 ? 1.2 : 0), 3.5 + row * 2.8, 0.7 + r() * 0.3);
        }
      }
      // THE DIRT PATH where the young men walk
      const path = new T.Mesh(new T.PlaneGeometry(36, 2.6), pathM);
      path.rotation.x = -Math.PI / 2; path.position.set(0, 0.03, -1.2);
      path.receiveShadow = true; g.add(path);
      // the great house at the back of every set
      // (smaller on the wife's-house set D)
      if (si === 3) rumahGadang(g, 0, -10.5, 10, 3, 1);
      else if (si === 1) rumahGadang(g, 0, -14, 13, 3, 1);
      else rumahGadang(g, 0, -14, 17, 5, 1);
      // distant blue mountains behind the house
      for (const [mx, mz, mr, mh] of [[-24, -72, 24, 15], [18, -78, 28, 18], [0, -66, 18, 11]] as const) {
        const m = new T.Mesh(new T.ConeGeometry(mr, mh, 12), mountainM);
        m.position.set(mx, mh / 2 - 1, mz);
        m.receiveShadow = true; g.add(m);
      }
      // palms + trees at the set edges (never in
      // the walking corridor |x| < 3, z -8..0)
      palm(g, -13, -8, 1.4);
      palm(g, 13.5, -10, 1.6);
      palm(g, -14.5, 2, 1.2);
      tree(g, 12, -4, 1.5);
      tree(g, -11, -18, 1.3);
      tree(g, 10.5, -20, 1.4);
      // bushes at the field edges
      for (let i = 0; i < 6; i++) {
        const sx = (r() < 0.5 ? -1 : 1) * (7 + r() * 8), sz = -4 - r() * 14;
        bush(g, sx, sz, 0.8 + r() * 0.7);
      }
      // drifting leaves on the breeze
      for (let i = 0; i < 8; i++) {
        leaf(g, (r() - 0.5) * 22, 1 + r() * 9, -16 + r() * 18, 0.22 + r() * 0.2, 8 + i * 0.7);
      }
      // the bus lives on set C (shot 3)
      if (si === 2) bus(g);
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
    // palms, trees, bushes and rice tufts sway in the breeze
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // leaves drift on the breeze and loop forever
    for (const fl of this.leaves) {
      const pr = ((tt * fl.speed + fl.ph) % fl.fall) / fl.fall;
      fl.s.position.y = fl.by + 4 - pr * 6;
      fl.s.position.x = fl.bx + Math.sin(tt * 0.6 + fl.ph) * 0.5 + pr * 1.6;
      fl.mat.opacity = 0.8 * (1 - pr * 0.4);
    }

    // ---- THE BUS (shot 3 only) ----
    // It rolls in from the left, stops at the
    // house so the young men can board, then
    // drives off to the right. bx is LOCAL to
    // set C's group (already at cx +34): the old
    // `34 + bx` double-counted the set offset
    // and parked the bus at world x 68, ~81 deg
    // off the shot-3 camera axis — outside the
    // frame in every shot-3 sample. It stops at
    // local +3, clear of the mother at local -3,
    // and the men walk to its door. Verified
    // by projection: f440 px x -192..246 (rolling
    // in), stopped f468-509 px x 242..750,
    // y 1177..1535 (clear of the subtitle zone),
    // out of frame by f547.
    if (this.bus) {
      const sh = SHOTS[2];
      const u = clamp01((f - sh.a) / Math.max(1, sh.b - sh.a));
      if (id === 3) {
        this.bus.g.visible = true;
        let bx = 0, moving = false;
        if (u < 0.45) { bx = -16 + 19 * smooth(u / 0.45); moving = true; }
        else if (u < 0.7) { bx = 3; }
        else { bx = 3 + 20 * easeIn((u - 0.7) / 0.3); moving = true; }
        this.bus.g.position.set(bx, moving ? 0.02 * Math.abs(Math.sin(tt * 9)) : 0, 0);
        for (const w of this.bus.wheels) w.rotation.z = -bx / 0.42;
      } else {
        this.bus.g.visible = false;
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
