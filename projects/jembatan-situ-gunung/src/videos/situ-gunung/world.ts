// Situ Gunung, as one three.js scene
// for the SITU GUNUNG short — the SAMPLE style
// (mromidev/claude-animated-shorts): textured
// low-poly 3D, a BRIGHT day, and the GIANT
// SUSPENSION BRIDGE spanning the green forest
// valley — the anomaly itself, the hero
// already ON the deck pointing along it in
// awe, the bridge swaying under their feet.
// Five bridge sets along X in Sukabumi: A
// the bridge hook (0), B the deck walk
// (-30), C the drop (+30), D the panorama
// (+60), E the farewell (+90).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
// THE BRIDGE IS THE STAR: a wooden plank deck
// at y=0 (z -7, 1.2 m wide) with steel main
// cables sagging between two towers, vertical
// suspenders, hand rails — it SWAYS gently
// the whole episode. THE VALLEY is far below
// at y -30 (green forest canopy + a river
// ribbon), forested hills (Gede Pangrango)
// tower behind at z -35..-50, cliff platforms
// anchor both ends of the bridge. The trio
// always stand ON THE DECK at z -7.3..-6.7,
// far above the valley floor — they can NEVER
// stand in the air off the planks (the Bromo
// lesson: no floating hats).
// Tone is bright day — blue sky, layered
// clouds, green valley, warm front key so
// the characters stay bright and readable.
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
// forest canopy: deep green with lighter
// tree-crown blobs and dark gaps — the valley
// floor seen from the bridge, a hundred
// metres below
const canopyTex = () => ctex("canopyHD", 512, 512, (g, r) => {
  g.fillStyle = "#2a5a28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 40 | 0},${110 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.4})` : `rgba(${90 + r() * 60 | 0},${170 + r() * 50 | 0},${70 + r() * 40 | 0},${0.2 + r() * 0.35})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 14, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 120; i++) {
    g.fillStyle = `rgba(${12 + r() * 20 | 0},${40 + r() * 25 | 0},${18 + r() * 15 | 0},${0.3 + r() * 0.4})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 18, 0, Math.PI * 2); g.fill();
  }
});
// river: bright blue-green water with pale
// ripple strokes — the Cigunung river ribbon
// at the bottom of the valley
const riverTex = () => ctex("riverHD", 512, 512, (g, r) => {
  g.fillStyle = "#1a7fb2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) {
    g.strokeStyle = `rgba(${120 + r() * 80 | 0},${210 + r() * 40 | 0},${230 + r() * 25 | 0},${0.15 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 8); g.stroke();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${10 + r() * 20 | 0},${60 + r() * 30 | 0},${100 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 26, 0, Math.PI * 2); g.fill();
  }
});
// bridge deck planks: warm ulin wood with
// dark plank gaps running across the deck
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
// cliff rock: warm grey-brown rock with cracks
const rockTex = () => ctex("rockHD", 512, 512, (g, r) => {
  g.fillStyle = "#6a5a48"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${70 + r() * 30 | 0},${58 + r() * 30 | 0},${42 + r() * 30 | 0},${0.12 + r() * 0.25})` : `rgba(${140 + r() * 40 | 0},${120 + r() * 40 | 0},${95 + r() * 35 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(40,30,20,${0.25 + r() * 0.3})`; g.lineWidth = 1 + r() * 2;
    const x = r() * 512, y = r() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40); g.stroke();
  }
});
// grass top: bright green with speckles —
// the cliff platforms and hill tops
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a8a3a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${50 + r() * 40 | 0},${130 + r() * 50 | 0},${50 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${120 + r() * 60 | 0},${180 + r() * 40 | 0},${80 + r() * 30 | 0},${0.15 + r() * 0.25})`;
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
type Sway = { g: T.Group; ph: number; amp: number };
type Bob = { g: T.Object3D; by: number; ph: number; amp: number; rate: number };
type Driver = { g: T.Group; bx: number; mode: "sine" | "drive"; span: number; speed: number; ph: number };
type Bubble = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; size: number; rise: number; op: number };
type BridgeSway = { g: T.Group; ph: number };
type Fall = { m: T.Mesh; mat: T.MeshBasicMaterial; ph: number };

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
  private bobs: Bob[] = [];
  private drivers: Driver[] = [];
  private bubbles: Bubble[] = [];
  private bridges: BridgeSway[] = [];
  private falls: Fall[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const canopyM = lam2(rep(canopyTex(), 6, 6), "#2a5a28", { rough: 1 });
    const riverM = lam2(rep(riverTex(), 2, 6), "#1a7fb2", { rough: 0.25 });
    const woodM = lam2(rep(woodTex(), 8, 1), "#8a5a30", { rough: 0.85 });
    const woodDarkM = lam2(null, "#5a3a20", { rough: 0.9 });
    const steelM = lam2(null, "#5a6a6a", { rough: 0.5 });
    const cableM = new T.MeshBasicMaterial({ color: "#3a4048" });
    const rockM = lam2(rep(rockTex(), 4, 4), "#6a5a48", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 4, 4), "#4a8a3a", { rough: 1 });
    const hillM = lam2(rep(canopyTex(), 3, 3), "#2f6a2e", { rough: 1 });
    const hillTopM = lam2(null, "#7ab85a", { rough: 1 });
    const leafM = lam2(null, "#2f7a2e", { rough: 1 });
    const trunkM = lam2(null, "#4a3626", { rough: 1 });
    // Day palette: blue sky, green valley,
    // warm wood deck, steel cables, white clouds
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
    // soft warm bounce riding the trio — a
    // gentle fill so faces never go flat
    this.bounce = new T.PointLight(0xfff0d0, 3, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };
    // THE SUSPENSION BRIDGE (per set): wooden
    // plank deck at y=0 along X (z -7, 1.2 m
    // wide), hand rails, two steel towers at
    // x +/-11 rising to y 8.5, main cables
    // sagging between the towers, vertical
    // suspenders every 2 m. The deck + cables
    // live in a sway group that rocks gently
    // the whole episode — the towers stay put
    // (they are anchored). Deck sway is TINY
    // (rotation ~0.006 rad) so the characters'
    // feet never visibly leave the planks.
    const cableY = (x: number) => 4.5 + 4.0 * Math.min(1, (x / 11) * (x / 11));
    const bridge = (parent: THREE.Object3D, cx: number) => {
      const sway = new T.Group(); sway.position.set(0, 0, 0); parent.add(sway);
      // deck planks
      const deck = new T.Mesh(new T.BoxGeometry(30, 0.15, 1.2), woodM);
      deck.position.set(0, -0.08, -7); deck.receiveShadow = true; deck.castShadow = true; sway.add(deck);
      // deck edge beams
      for (const dz of [-7.62, -6.38]) {
        const beam = new T.Mesh(new T.BoxGeometry(30, 0.14, 0.1), woodDarkM);
        beam.position.set(0, 0.02, dz); beam.castShadow = true; sway.add(beam);
      }
      // hand rails (steel cables at y 1.0) + posts
      for (const dz of [-7.64, -6.36]) {
        const rail = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 30, 6), cableM);
        rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.0, dz); sway.add(rail);
        for (let x = -14; x <= 14; x += 2) {
          const post = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.0, 6), steelM);
          post.position.set(x, 0.5, dz); sway.add(post);
        }
      }
      // main cables: catenary over the towers
      const pts: T.Vector3[] = [];
      for (const px of [-15, -11, -5.5, 0, 5.5, 11, 15]) pts.push(new T.Vector3(px, px === -15 || px === 15 ? 1.5 : cableY(px), -7));
      const curve = new T.CatmullRomCurve3(pts);
      for (const dz of [-7.62, -6.38]) {
        const tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p.x, p.y, dz))), 40, 0.09, 6), cableM);
        sway.add(tube);
      }
      // vertical suspenders from cable to deck
      for (let x = -10; x <= 10; x += 2) {
        const top = cableY(x), h = top - 0;
        for (const dz of [-7.62, -6.38]) {
          const sus = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, h, 5), cableM);
          sus.position.set(x, h / 2, dz); sway.add(sus);
        }
      }
      this.bridges.push({ g: sway, ph: r() * 6.28 });
      // towers (STATIC — anchored to the cliffs)
      for (const tx of [-11, 11]) {
        const tower = new T.Group(); tower.position.set(tx, 0, -7); parent.add(tower);
        for (const s of [-1, 1]) {
          const leg = new T.Mesh(new T.BoxGeometry(0.5, 9.2, 0.5), steelM);
          leg.position.set(0, 4.4, s * 0.45); leg.rotation.x = s * -0.12; leg.castShadow = true; tower.add(leg);
        }
        const cap = new T.Mesh(new T.BoxGeometry(0.6, 0.5, 1.6), steelM);
        cap.position.set(0, 8.7, 0); cap.castShadow = true; tower.add(cap);
        const beam = new T.Mesh(new T.BoxGeometry(0.4, 0.4, 1.4), steelM);
        beam.position.set(0, 5.5, 0); tower.add(beam);
      }
      return sway;
    };
    // CLIFF PLATFORM: rock + grass top anchoring
    // each end of the bridge — the deck meets
    // solid ground here, never mid-air
    const cliff = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const rock = new T.Mesh(new T.BoxGeometry(4.5, 3.2, 5), rockM);
      rock.position.set(0, -1.6, 0); rock.castShadow = true; rock.receiveShadow = true; g.add(rock);
      const top = new T.Mesh(new T.BoxGeometry(4.5, 0.3, 5), grassM);
      top.position.set(0, 0.05, 0); top.receiveShadow = true; g.add(top);
      return g;
    };
    // FOREST HILL: a big green cone with a
    // lighter crown — Gede Pangrango's forested
    // slopes towering behind the valley
    const hill = (parent: THREE.Object3D, x: number, z: number, br: number, h: number) => {
      const g = new T.Group(); g.position.set(x, -30, z); parent.add(g);
      const cone = new T.Mesh(new T.ConeGeometry(br, h, 16), hillM);
      cone.position.set(0, h / 2, 0);
      cone.castShadow = true; cone.receiveShadow = true; g.add(cone);
      const crown = new T.Mesh(new T.ConeGeometry(br * 0.42, h * 0.4, 16), hillTopM);
      crown.position.set(0, h * 0.8, 0);
      crown.castShadow = true; g.add(crown);
      return g;
    };
    // VALLEY PINE: a green pine on the valley
    // floor or cliff edge — stands at the set
    // EDGES only, never in the trio corridor
    const pine = (parent: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.12, 0.18, 0.8, 6), trunkM);
      trunk.position.set(0, 0.4, 0); trunk.castShadow = true; g.add(trunk);
      for (let k = 0; k < 3; k++) {
        const c = new T.Mesh(new T.ConeGeometry(0.9 - k * 0.22, 1.2, 8), leafM);
        c.position.set(0, 1.1 + k * 0.85, 0); c.castShadow = true; g.add(c);
      }
      return g;
    };
    // WATERFALL: Curug Sawer far below — a
    // thin white ribbon falling down a distant
    // cliff, shimmering in update()
    const fall = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const mat = new T.MeshBasicMaterial({ color: "#e8f4ff", transparent: true, opacity: 0.85 });
      const m = new T.Mesh(new T.PlaneGeometry(1.4, 12), mat);
      m.position.set(x, y, z);
      parent.add(m);
      this.falls.push({ m, mat, ph: r() * 6.28 });
      return m;
    };
    // DRIFTING LEAF: a small green leaf sprite
    // floating down over the valley, looping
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
    // sets — one bridge set per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // THE VALLEY FLOOR far below: green
      // forest canopy (z -5 to -50, y -30)
      const valley = new T.Mesh(new T.PlaneGeometry(34, 46), canopyM);
      valley.rotation.x = -Math.PI / 2; valley.position.set(0, -30, -28);
      valley.receiveShadow = true; g.add(valley);
      // THE RIVER ribbon winding along the valley
      const river = new T.Mesh(new T.PlaneGeometry(2.6, 46), riverM);
      river.rotation.x = -Math.PI / 2; river.rotation.z = 0.12; river.position.set(2, -29.4, -28);
      river.receiveShadow = true; g.add(river);
      // THE BRIDGE across the valley
      bridge(g, cx);
      // cliff platforms anchoring both ends
      cliff(g, -16.5, -7);
      cliff(g, 16.5, -7);
      // forested hills towering behind
      hill(g, -10, -42, 14, 24);
      hill(g, 10, -46, 16, 28);
      hill(g, 0, -50, 18, 22);
      // valley pines scattered on the floor below
      for (let i = 0; i < 10; i++) {
        pine(g, (r() - 0.5) * 28, -30, -12 - r() * 28, 2 + r() * 2.5);
      }
      // cliff-edge pines framing the deck — at
      // the set edges only, never in the corridor
      pine(g, -13.5, 0, -9.5, 1.6);
      pine(g, 13.8, 0, -9.8, 1.4);
      pine(g, -14.5, 0, -4.5, 1.2);
      // drifting leaves over the valley
      for (let i = 0; i < 10; i++) {
        leaf(g, (r() - 0.5) * 24, 1 + r() * 8, -14 + r() * 16, 0.22 + r() * 0.2, 8 + i * 0.7);
      }
      if (si === 1) {
        // B — CURUG SAWER: the waterfall the
        // bridge was built to reach, far below
        // on a distant cliff face
        fall(g, -6, -24, -44);
        fall(g, 8, -25, -46);
      }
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
    // a soft warm bounce rides the current set's trio
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 2.4, -7);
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
    // THE BRIDGE SWAYS: the deck + cables rock
    // gently in the wind the whole episode —
    // the towers stay anchored, the deck moves
    for (const br of this.bridges) {
      br.g.rotation.z = 0.006 * Math.sin(tt * 0.7 + br.ph);
      br.g.position.y = 0.05 * Math.sin(tt * 0.9 + br.ph);
    }
    // the waterfalls shimmer
    for (const fa of this.falls) {
      fa.mat.opacity = 0.75 + 0.15 * Math.sin(tt * 2.2 + fa.ph);
    }
    // leaves drift down and loop forever
    for (const fl of this.leaves) {
      const pr = ((tt * fl.speed + fl.ph) % fl.fall) / fl.fall;
      fl.s.position.y = fl.by + 6 - pr * 9;
      fl.s.position.x = fl.bx + Math.sin(tt * 0.6 + fl.ph) * 0.5 + pr * 1.2;
      fl.mat.opacity = 0.8 * (1 - pr * 0.4);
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
