// Lok Baintan, Kalimantan Selatan, as one
// three.js scene for the PASAR TERAPUNG short
// — the SAMPLE style
// (mromidev/claude-animated-shorts):
// textured low-poly 3D, a GOLDEN DAWN over
// the Martapura River for the first two shots
// and bright DAY light after. THE ANOMALY is
// the market itself: hundreds of wooden jukung
// boats packed on the river at dawn, mist
// drifting over the water, stilt houses
// (rumah lanting) and palms on the banks.
// Five sets along X: A the hook flotilla (0),
// B the wide river + stilt houses (-30),
// C the boat-to-boat trade (+30), D the boat
// traffic jam (+60), E the empty river (+90).
// Every camera looks roughly -Z and the cast
// sprites ride in the 3D boats. The water is
// flat everywhere (story.hillY = 0); boats
// float at y 0 and bob with boatBob() — the
// SAME phase function cast.ts uses for riders.
// Tone: golden dawn (peach horizon, mist),
// bright day after.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeIn, easeOut, smooth, ShotDef, SET_CXS, hillY, boatPh, boatBob, boatRoll, BOATS_A, BOATS_B, BOATS_C, BOATS_D, BOATS_E, BoatSpot } from "./story";
import { ctex, rep, rng, cloudHD, CLOUD_DAY } from "./paint";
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

// dawn sky: peach-gold at the horizon, warm
// rose mid, soft mauve up top — never flat
const skyTexDawn = () => ctex("sky_dawn", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#6a4f8c");
  gr.addColorStop(0.4, "#d98a7a");
  gr.addColorStop(0.7, "#f7b96a");
  gr.addColorStop(1, "#ffd08a");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// bright day sky for shots 3-5
const skyTexDay = () => ctex("sky_day", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.45, "#5e9bd9");
  gr.addColorStop(0.75, "#9cc3e8");
  gr.addColorStop(1, "#cfe4f7");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// river water: deep teal-green with pale
// glints and slow ripple streaks — never flat
const riverTex = () => ctex("riverHD", 512, 512, (g, r) => {
  // blue-teal base: the golden dawn light skews
  // warm, so the texture itself must lean BLUE
  // or the river reads as a grass field
  g.fillStyle = "#2e7d99"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(${70 + r() * 60 | 0},${160 + r() * 60 | 0},${190 + r() * 50 | 0},${0.1 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 3 + r() * 18, 1 + r() * 2);
  }
  for (let i = 0; i < 80; i++) {
    g.fillStyle = `rgba(${225 + r() * 30 | 0},${235 + r() * 20 | 0},${245},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 10 + r() * 30, 1 + r() * 2);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${15 + r() * 25 | 0},${70 + r() * 30 | 0},${100 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 4 + r() * 8, 0, 0, Math.PI * 2); g.fill();
  }
});
// river bank: muddy grass with tufts — the
// strip of land the stilt houses stand on
const bankTex = () => ctex("bankHD", 512, 512, (g, r) => {
  g.fillStyle = "#7a8a4a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${110 + r() * 50 | 0},${140 + r() * 50 | 0},${60 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${150 + r() * 50 | 0},${130 + r() * 40 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 2 + r() * 6);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${90 + r() * 40 | 0},${80 + r() * 30 | 0},${50 + r() * 25 | 0},${0.2 + r() * 0.25})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 3 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// wood planks: warm brown with grain lines —
// jukung hulls, stilt-house walls, docks
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a5a32"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = "rgba(60,35,15,0.5)"; g.fillRect(0, y, 256, 3);
    g.fillStyle = `rgba(${170 + r() * 40 | 0},${120 + r() * 30 | 0},${70 + r() * 25 | 0},0.5)`;
    g.fillRect(0, y + 3, 256, 6);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(${60 + r() * 40 | 0},${40 + r() * 25 | 0},${20 + r() * 15 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 6 + r() * 20);
  }
});
// thatch roof: golden straw with layered bands
const thatchTex = () => ctex("thatchHD", 256, 256, (g, r) => {
  g.fillStyle = "#c8a24a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) {
    g.fillStyle = `rgba(${140 + r() * 40 | 0},${105 + r() * 30 | 0},${40 + r() * 25 | 0},0.55)`;
    g.fillRect(0, y, 256, 5);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${165 + r() * 35 | 0},${70 + r() * 30 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 4 + r() * 10);
  }
});
// palm frond: layered green strokes
const palmTex = () => ctex("palmHD", 256, 256, (g, r) => {
  g.fillStyle = "#2e7a3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 40 | 0},${130 + r() * 60 | 0},${50 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${80 + r() * 60 | 0},${180 + r() * 50 | 0},${70 + r() * 35 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 9, 0, Math.PI * 2); g.fill();
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Mist = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; speed: number; size: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Boat = { g: T.Group; ph: number; x: number; z: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xe59d78, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private skyDawnTex!: T.Texture;
  private skyDayTex!: T.Texture;
  private waterTex!: T.Texture;
  private sunDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private mists: Mist[] = [];
  private sways: Sway[] = [];
  private boats: Boat[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(6969);
    this.waterTex = riverTex();
    this.waterTex.wrapS = this.waterTex.wrapT = T.RepeatWrapping;
    // the river is UNLIT (MeshBasicMaterial):
    // the golden twoTone preset crushes blue to
    // 0.24, so a twoTone river can never read
    // teal at dawn — it goes grass-green. Basic
    // keeps the texture's teal true; fog still
    // applies, so the distance hazes peach.
    const waterM = new T.MeshBasicMaterial({ map: rep(this.waterTex, 5, 13) });
    const bankM = lam2(rep(bankTex(), 4, 4), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const woodDarkM = lam2(null, "#5a3a20", { rough: 0.9 });
    const thatchM = lam2(rep(thatchTex(), 2, 2), "#ffffff", { rough: 1 });
    const palmM = lam2(rep(palmTex(), 1, 1), "#ffffff", { rough: 1 });
    const trunkM = lam2(null, "#6a4a2a", { rough: 1 });
    const wallM = lam2(rep(woodTex(), 3, 1), "#ffffff", { rough: 0.95 });
    const fruitOrangeM = lam2(null, "#e8722a", { rough: 0.7 });
    const fruitGreenM = lam2(null, "#5a9a3a", { rough: 0.7 });
    const fruitYellowM = lam2(null, "#f2c230", { rough: 0.7 });
    const basketM = lam2(null, "#7a5a30", { rough: 1 });
    const clothM = lam2(null, "#c25a7a", { rough: 0.95 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture picked per shot light)
    const lp0 = LIGHTS.golden;
    this.skyDawnTex = skyTexDawn();
    this.skyDayTex = skyTexDay();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyDawnTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // the low dawn sun: a warm disc on the horizon
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#ffcf9e", transparent: true, depthWrite: false, opacity: 0.85, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(34, 34, 1);
      this.sunDisc.position.set(40, 18, -140);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }

    // lights — warm FRONT key for the dawn shots, bright day after
    this.hemi = new T.HemisphereLight(0xffd9b0, 0x5a6a72, 0.6);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xffd9b0, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xffb060, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    // soft warm bounce riding the actors
    this.bounce = new T.PointLight(0xffe0a8, 3, 30, 1.6);
    this.group.add(this.bounce);

    // JUKUNG: a narrow wooden dugout — hull +
    // pointed bow/stern, benches, an optional
    // fruit basket. Riders sit at deck ~0.35.
    const jukung = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0, fruit = false) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(0.95, 0.42, 3.4), woodM);
      hull.position.set(0, 0.21, 0); hull.castShadow = true; hull.receiveShadow = true; g.add(hull);
      for (const sz of [-1, 1]) {
        const tip = new T.Mesh(new T.ConeGeometry(0.48, 1.0, 4), woodDarkM);
        tip.rotation.x = sz > 0 ? Math.PI / 2 : -Math.PI / 2;
        tip.rotation.y = Math.PI / 4;
        tip.scale.set(1, 1, 0.45);
        tip.position.set(0, 0.26, sz * 2.1); tip.castShadow = true; g.add(tip);
      }
      // gunwale rails
      for (const sx of [-1, 1]) {
        const rail = new T.Mesh(new T.BoxGeometry(0.08, 0.1, 3.2), woodDarkM);
        rail.position.set(sx * 0.46, 0.46, 0); g.add(rail);
      }
      // benches
      for (const bz of [-0.9, 0.2, 1.1]) {
        const bench = new T.Mesh(new T.BoxGeometry(0.8, 0.07, 0.3), woodDarkM);
        bench.position.set(0, 0.38, bz); g.add(bench);
      }
      // fruit basket at the bow for trader boats
      if (fruit) {
        const basket = new T.Mesh(new T.CylinderGeometry(0.34, 0.26, 0.28, 10), basketM);
        basket.position.set(0, 0.55, 1.25); basket.castShadow = true; g.add(basket);
        const fruits: [number, number, number, T.Material][] = [
          [-0.12, 0.72, 1.2, fruitOrangeM], [0.12, 0.72, 1.3, fruitGreenM], [0, 0.74, 1.15, fruitYellowM],
          [-0.05, 0.7, 1.38, fruitOrangeM], [0.15, 0.7, 1.18, fruitGreenM],
        ];
        for (const [fx, fy, fz, fm] of fruits) {
          const fr = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), fm);
          fr.position.set(fx, fy, fz); fr.castShadow = true; g.add(fr);
        }
        // a folded cloth over the middle bench
        const cloth = new T.Mesh(new T.BoxGeometry(0.7, 0.06, 0.5), clothM);
        cloth.position.set(0, 0.44, -0.4); g.add(cloth);
      }
      const ph = boatPh(x, z);
      this.boats.push({ g, ph, x, z });
      return g;
    };
    // KLOTOK: a bigger motorboat with a small
    // cabin, chugging in the distance
    const klotok = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(1.5); parent.add(g);
      const hull = new T.Mesh(new T.BoxGeometry(1.5, 0.55, 5.2), woodM);
      hull.position.set(0, 0.28, 0); hull.castShadow = true; g.add(hull);
      const cabin = new T.Mesh(new T.BoxGeometry(1.3, 1.1, 1.8), wallM);
      cabin.position.set(0, 1.1, -0.6); cabin.castShadow = true; g.add(cabin);
      const roof = new T.Mesh(new T.ConeGeometry(1.15, 0.7, 4), thatchM);
      roof.rotation.y = Math.PI / 4; roof.scale.set(1.2, 1, 1.7);
      roof.position.set(0, 2.0, -0.6); g.add(roof);
      const ph = boatPh(x, z);
      this.boats.push({ g, ph, x, z });
      return g;
    };
    // STILT HOUSE (rumah lanting): a wooden
    // house on poles over the water, thatch
    // pyramid roof, warm window glow
    const stiltHouse = (parent: THREE.Object3D, x: number, z: number, s = 1, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); parent.add(g);
      for (const [px, pz] of [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2], [0, -1.2], [0, 1.2]] as const) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 1.6, 6), woodDarkM);
        pole.position.set(px, 0.8, pz); pole.castShadow = true; g.add(pole);
      }
      const floor = new T.Mesh(new T.BoxGeometry(3.6, 0.2, 3.2), woodM);
      floor.position.set(0, 1.7, 0); floor.castShadow = true; floor.receiveShadow = true; g.add(floor);
      const body = new T.Mesh(new T.BoxGeometry(3.2, 2.0, 2.8), wallM);
      body.position.set(0, 2.8, 0); body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.6, 1.6, 4), thatchM);
      roof.rotation.y = Math.PI / 4; roof.scale.set(1.35, 1, 1.2);
      roof.position.set(0, 4.6, 0); roof.castShadow = true; g.add(roof);
      // warm lit window facing the river
      const win = new T.Mesh(new T.PlaneGeometry(0.9, 0.9), basic("#ffd27a"));
      win.position.set(0, 2.9, 1.42); g.add(win);
      const winF = new T.Mesh(new T.BoxGeometry(1.06, 1.06, 0.06), woodDarkM);
      winF.position.set(0, 2.9, 1.38); g.add(winF);
      return g;
    };
    // PALM: leaning trunk + drooping fronds; the
    // crown sways a breath in the river breeze
    const palm = (parent: THREE.Object3D, x: number, z: number, s = 1, lean = 0.12) => {
      const g = new T.Group(); g.position.set(x, hillY(z), z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 4.2, 7), trunkM);
      trunk.position.set(0, 2.1, 0); trunk.rotation.z = lean; trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(lean * 4.2, 4.2, 0); g.add(crown);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const frond = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 2.6), palmM);
        frond.position.set(Math.cos(a) * 1.1, -0.25, Math.sin(a) * 1.1);
        frond.rotation.y = -a;
        frond.rotation.x = 0.55;
        frond.castShadow = true; crown.add(frond);
      }
      const nuts = new T.Mesh(new T.SphereGeometry(0.22, 8, 6), fruitGreenM);
      nuts.position.set(0.2, -0.3, 0.1); crown.add(nuts);
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.03 });
      return g;
    };
    // MIST: a soft white sprite hugging the
    // water at dawn, drifting slowly
    const mistT = puffTex();
    const mist = (parent: THREE.Object3D, x: number, y: number, z: number, s: number) => {
      const mat = new T.SpriteMaterial({ map: mistT, color: "#ffe8d0", transparent: true, depthWrite: false, opacity: 0.28 });
      const sp = new T.Sprite(mat);
      sp.scale.set(s, s * 0.32, 1);
      sp.position.set(x, y, z);
      parent.add(sp);
      this.mists.push({ s: sp, mat, bx: x, by: y, bz: z, ph: r() * 6.28, speed: rr2(0.15, 0.4), size: s });
      return sp;
    };

    // sets — one river stretch per shot
    const BOAT_SETS: BoatSpot[][] = [BOATS_A, BOATS_B, BOATS_C, BOATS_D, BOATS_E];
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      // the river itself — a wide water plane.
      // Sets sit 30 m apart, so each set's water
      // spans only x +/-15: any wider and the
      // NEIGHBOUR set's bank (y 0.35) intrudes
      // into this set's view and fills the
      // foreground with grass (smoke-test lesson).
      const water = new T.Mesh(new T.PlaneGeometry(30, 80), waterM);
      water.rotation.x = -Math.PI / 2; water.position.set(0, si * 0.002, -24);
      water.receiveShadow = true; g.add(water);
      // grassy banks on both sides of the river
      // (x 11..17 — inside the +/-15 water edge
      // is open river, outside it the bank)
      for (const sx of [-1, 1]) {
        const bank = new T.Mesh(new T.PlaneGeometry(6, 80), bankM);
        bank.rotation.x = -Math.PI / 2; bank.position.set(sx * 14, 0.35 + si * 0.002, -24);
        bank.receiveShadow = true; g.add(bank);
      }
      // the boats of this shot — same spots
      // cast.ts seats the riders on
      const spots = BOAT_SETS[si];
      spots.forEach(([ox, oz, sc, vi], idx) => {
        const fruit = (si === 2 && idx === 1) || vi % 4 === 0;
        jukung(g, ox, oz, sc, (r() - 0.5) * 0.6, fruit);
      });
      if (si === 1) {
        // ---- WIDE RIVER: stilt houses + palms
        // on both banks, a klotok chugging past
        klotok(g, 12, -24, 0.4);
        stiltHouse(g, -18.5, -14, 1.1, 0.15);
        stiltHouse(g, -19.5, -22, 0.95, -0.1);
        stiltHouse(g, 18.5, -18, 1.05, -0.2);
        palm(g, -13.5, -6, 1.2, 0.1); palm(g, -14.5, -26, 1.4, -0.08); palm(g, 13.5, -10, 1.1, 0.12);
        palm(g, 14.5, -24, 1.3, -0.1); palm(g, -13, -18, 1.0, 0.06);
      } else if (si === 2) {
        // ---- TRADE: one stilt house + palms
        // watching from the left bank
        stiltHouse(g, -18.5, -16, 1.05, 0.12);
        palm(g, -13.5, -8, 1.2, 0.08); palm(g, 13.5, -14, 1.15, -0.1); palm(g, -14.5, -24, 1.3, 0.05);
      } else if (si === 0) {
        // ---- HOOK: palms framing the flotilla,
        // a stilt house far on the right bank
        palm(g, -13.5, -8, 1.25, 0.1); palm(g, 13.5, -12, 1.2, -0.08); palm(g, -14.5, -20, 1.35, 0.06);
        stiltHouse(g, 19, -22, 1.0, -0.15);
      } else if (si === 3) {
        // ---- JAM: palms on both banks, a
        // stilt house peeking through
        palm(g, -13.5, -10, 1.2, -0.06); palm(g, 13.5, -16, 1.25, 0.1); palm(g, -14.5, -22, 1.1, 0.08);
        stiltHouse(g, -19, -18, 1.0, 0.1);
      } else {
        // ---- EMPTY RIVER: quiet banks, one
        // stilt house, palms in the morning sun
        palm(g, -13.5, -10, 1.2, 0.08); palm(g, 13.5, -14, 1.3, -0.06); palm(g, -14.5, -22, 1.15, 0.1);
        stiltHouse(g, 18.5, -20, 1.05, -0.12);
      }
      // dawn mist hugging the water (shots 1-2
      // thick, shot 5 just a wisp or two)
      const mistN = si <= 1 ? 8 : si === 4 ? 2 : 4;
      for (let i = 0; i < mistN; i++) {
        mist(g, (r() - 0.5) * 26, 0.5 + r() * 0.7, -4 - r() * 18, 5 + r() * 7);
      }
    });

    // drifting clouds — warm dawn puffs for the
    // golden shots, bright day clouds after
    const CLOUD_DAWN = { lit: "#ffe0b8", mid: "#f0a878", shade: "#c07888" };
    const cloudDawnT = cloudHD(41, CLOUD_DAWN);
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    for (let i = 0; i < 9; i++) {
      const dawn = i % 3 !== 2;
      const sm = new T.SpriteMaterial({ map: dawn ? cloudDawnT : cloudDayT, transparent: true, depthWrite: false, opacity: dawn ? 0.7 : 0.5, color: "#ffffff" });
      const s = new T.Sprite(sm);
      const w = rr2(20, 38);
      s.scale.set(w, w * 0.45, 1);
      s.position.set(rr2(-60, 220), rr2(14, 26), rr2(-48, -30));
      this.group.add(s);
      this.clouds.push({ s, bx: s.position.x, by: s.position.y, bz: s.position.z, ph: r() * 6.28, speed: rr2(0.8, 1.6), w });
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
    // sky texture follows the shot light: dawn
    // gold for shots 1-2, bright day after
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantTex = s.light === "golden" ? this.skyDawnTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // the dawn sun disc rides the camera; it
    // fades out once the day shots start
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set(Lp.sunDisc);
    discMat.opacity = s.light === "golden" ? 0.85 : 0.12;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(40, 18, -140));
    // a soft warm bounce rides the current set
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 3 * flick;
    this.bounce.color.set(id <= 2 ? "#ffd9a8" : "#ffe0a8");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // the river itself drifts: texture offset
    this.waterTex.offset.x = (tt * 0.008) % 1;
    this.waterTex.offset.y = (tt * 0.004) % 1;
    // dawn clouds drift across the sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    // mist hugs the water and slides along
    for (const mi of this.mists) {
      mi.s.position.x = mi.bx + Math.sin(tt * 0.12 + mi.ph) * 2.5 + ((tt * mi.speed) % 8) - 4;
      mi.s.position.y = mi.by + Math.sin(tt * 0.2 + mi.ph) * 0.15;
      mi.mat.opacity = 0.28 * (0.8 + 0.2 * Math.sin(tt * 0.5 + mi.ph));
    }
    // palm crowns sway in the river breeze
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // every boat bobs and rolls on the water —
    // SAME phase as the riders in cast.ts
    for (const b of this.boats) {
      b.g.position.y = boatBob(tt, b.ph);
      b.g.rotation.z = boatRoll(tt, b.ph);
      b.g.rotation.x = 0.02 * Math.sin(tt * 1.3 + b.ph);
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
