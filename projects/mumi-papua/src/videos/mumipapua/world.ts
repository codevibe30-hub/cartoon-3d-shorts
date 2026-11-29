// Jiwika village, Baliem Valley, Papua as one three.js
// scene for the Mumi Papua short — the SAMPLE style
// (mromidev/claude-animated-shorts): a lush green
// valley under a graded blue sky, layered clouds,
// drifting pollen, steep green hills, honai (round
// Dani houses: plank walls + tall thatch cones), sweet-
// potato garden plots, a river, the mummy's bamboo
// throne on a stone platform, a smoking shelter where
// the ancestor was smoked over fire, a bakar batu
// stone pit, and an elder's yard. Seven stage sets, one
// per shot, spread across the valley; every camera
// looks roughly -Z and the cast sprites act inside the
// 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, MUMMY_POS, SMOKE_POS, TEND_POS } from "./story";
import { ctex, rep, rng, cloudHD, stoneHD, planksHD, grassHD, roofHD, water } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// bright-day sky dome texture (house pattern)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky), hor = untone(Lp.hor);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${hor.clone().lerp(top, 0.45).getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};

// leafy canopy texture for the valley trees
const leafTex = () => ctex("leafHD", 512, 512, (g, r) => {
  g.fillStyle = "#3e7d33"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = ["#4c8f3e", "#5da24b", "#6fae5a", "#356e2b"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 6 + r() * 14, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(190,230,150,${0.1 + r() * 0.22})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 9, 3 + r() * 7, r() * 3, 0, 7); g.fill();
  }
});
// woven Dani mat texture (throne backing, feast mats)
const weaveTex = () => ctex("weaveHD", 256, 256, (g, r) => {
  g.fillStyle = "#b99a67"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = (y / 32) % 2 ? "#7a3b2e" : "#5d4630"; g.fillRect(0, y + 8, 256, 15); }
  for (let x = 0; x < 256; x += 21) { g.fillStyle = "rgba(60,40,20,0.30)"; g.fillRect(x, 0, 5, 256); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,58,30,${0.05 + r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 3, 3); }
});
// packed-earth texture for yards and the ceremony ground
const dirtTex = () => ctex("dirtHD", 512, 512, (g, r) => {
  g.fillStyle = "#b08d5f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${120 + r() * 60 | 0},${88 + r() * 44 | 0},${50 + r() * 30 | 0},${0.08 + r() * 0.16})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(230,205,160,${0.1 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2.4, 2.4); }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const flameTex = () => ctex("flameSoft", 256, 256, (g) => {
  let gr = g.createRadialGradient(128, 150, 6, 128, 140, 120);
  gr.addColorStop(0, "rgba(255,236,170,0.95)"); gr.addColorStop(0.4, "rgba(255,166,60,0.75)"); gr.addColorStop(0.75, "rgba(232,92,32,0.35)"); gr.addColorStop(1, "rgba(232,92,32,0)");
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(128, 140, 86, 112, 0, 0, 7); g.fill();
});
const dotTex = () => ctex("pollenDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,246,201,1)"); gr.addColorStop(0.7, "rgba(255,246,201,0.7)"); gr.addColorStop(1, "rgba(255,246,201,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Flame = { s: T.Sprite; w: number; h: number; ph: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xcfe0ee, 40, 520);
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
  private flames: Flame[] = [];
  private pollen!: T.Points;
  private pollenPos!: Float32Array;
  private pollenSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grass = lam2(rep(grassHD(), 42, 42), "#ffffff", { rough: 1 });
    const grassPlain = lam2(null, "#69a353", { rough: 1 });
    const hillM = lam2(rep(grassHD(), 7, 7), "#a8bf92", { rough: 1 });
    const wood = lam2(planksHD(), "#d3af76", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#7d5a38", { rx: 1, ry: 1, rough: 1 });
    const thatch = lam2(roofHD("#c9a86a"), "#e6d199", { rx: 1, ry: 1, rough: 1 });
    const leaf = lam2(leafTex(), "#ffffff", { rough: 1 });
    const stone = lam2(stoneHD(), "#b7ab9c", { rx: 1, ry: 1, rough: 1 });
    const dirt = lam2(rep(dirtTex(), 3, 3), "#ffffff", { rough: 1 });
    const dirtDark = lam2(null, "#8a6b42", { rough: 1 });
    const bamboo = lam2(null, "#c9b458", { rough: 1 });
    const weave = lam2(weaveTex(), "#ffffff", { rough: 1 });
    const riverM = lam2(rep(water(), 10, 2), "#bfe3ec", { rough: 1 });

    // sky dome (follows the camera in update)
    const lp0 = LIGHTS.day;
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(lp0, "day"), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights
    this.hemi = new T.HemisphereLight(0xcfe4ff, 0x8fa3c0, 0.85);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff2d8, 2.4);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xbfd9ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffc98a, 0.3, 30, 1.6);
    this.group.add(this.bounce);

    // ground: one huge grass disc
    const ground = new T.Mesh(new T.CircleGeometry(420, 48), grass);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    // soft grass mounds everywhere
    const moundGeo = new T.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 90; i++) {
      const d = new T.Mesh(moundGeo, grassPlain);
      const a = r() * Math.PI * 2, dist = 14 + r() * 130;
      d.position.set(Math.cos(a) * dist, -0.12, -30 + Math.sin(a) * dist * 0.7);
      d.scale.set(2 + r() * 5, 0.35 + r() * 0.5, 1.6 + r() * 3.6);
      d.rotation.y = r() * 3;
      d.receiveShadow = true;
      this.group.add(d);
    }

    // green hill ring (steep Baliem valley walls)
    const hill = (x: number, z: number, h: number, rad: number) => {
      const m = new T.Mesh(new T.ConeGeometry(rad, h, 9), hillM);
      m.position.set(x, h / 2 - 0.5, z); m.rotation.y = r() * 3;
      m.castShadow = true; m.receiveShadow = true;
      this.group.add(m);
    };
    hill(-95, -150, 40, 46); hill(-40, -165, 50, 54); hill(15, -155, 44, 48); hill(70, -148, 36, 42); hill(120, -160, 47, 50);
    hill(-130, -110, 31, 37); hill(140, -105, 29, 33); hill(-70, -120, 26, 29); hill(45, -125, 24, 27);

    // leafy valley trees
    const tree = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.13 * sc, 0.2 * sc, 2.0 * sc, 7), woodDark);
      trunk.position.y = 1.0 * sc; trunk.castShadow = true; g.add(trunk);
      const blobs: [number, number, number, number][] = [[0, 3.0, 0, 1.5], [0.95, 2.45, 0.3, 1.05], [-0.9, 2.55, -0.25, 0.95]];
      for (const [bx, by, bz, br] of blobs) {
        const c = new T.Mesh(new T.SphereGeometry(br * sc, 12, 10), leaf);
        c.position.set(bx * sc, by * sc, bz * sc); c.castShadow = true; g.add(c);
      }
      g.position.set(x, 0, z); g.rotation.y = r() * 3;
      this.group.add(g);
    };
    for (let i = 0; i < 26; i++) tree(-120 + r() * 240, -34 - r() * 46, 0.9 + r() * 1.1);
    for (let i = 0; i < 10; i++) tree(-95 + r() * 30, -20 + r() * 44, 0.8 + r() * 0.9);
    for (let i = 0; i < 10; i++) tree(68 + r() * 30, -20 + r() * 44, 0.8 + r() * 0.9);
    tree(-8.5, -12, 1.1); tree(9, -13.5, 0.95); tree(-13, -20, 1.25); tree(14, -22, 1.15);
    tree(-31, -6, 1.0); tree(-20.5, -7.5, 1.15); tree(20.5, -9, 1.1); tree(32, -10.5, 1.0);
    tree(-60, -14, 1.1); tree(-44, -13, 1.05); tree(43.5, -12, 1.0); tree(55.5, -12.5, 1.1); tree(49.3, -15.8, 1.35);

    // honai: round plank walls + tall thatch cone + door
    const honai = (x: number, z: number, ry: number, sc = 1) => {
      const g = new T.Group();
      const wall = new T.Mesh(new T.CylinderGeometry(2.5 * sc, 2.7 * sc, 1.7 * sc, 16), wood);
      wall.position.y = 0.85 * sc; wall.castShadow = true; wall.receiveShadow = true; g.add(wall);
      const roof = new T.Mesh(new T.ConeGeometry(3.6 * sc, 3.1 * sc, 16), thatch);
      roof.position.y = (1.7 + 1.55) * sc; roof.castShadow = true; g.add(roof);
      const finial = new T.Mesh(new T.CylinderGeometry(0.08 * sc, 0.08 * sc, 0.55 * sc, 6), woodDark);
      finial.position.y = 5.05 * sc; g.add(finial);
      const door = new T.Mesh(new T.BoxGeometry(0.9 * sc, 1.15 * sc, 0.12 * sc), woodDark);
      door.position.set(0, 0.58 * sc, 2.62 * sc); g.add(door);
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
      // a thread of cooking smoke from the roof
      this.addPuff(x + 0.8, 4.6 * sc, z - 0.5, 1.5, 3.2, "#e9e5dc", (r() * 80) | 0, 0.15);
    };
    // SET A — the honai yard (shots 1 + 7)
    honai(0.5, -23.5, 0, 1.15); honai(-9.5, -26, 0.4, 0.9); honai(10.5, -27, -0.3, 0.95);
    // SET B — trek village backdrop (shot 2)
    honai(-35, -24, 0.3, 0.95); honai(-17, -25.5, -0.2, 0.9); honai(-27, -30, 0.1, 1.05);
    // SET C — smoking shelter backdrop (shot 3)
    honai(19.5, -22, 0.2, 0.95); honai(33, -24, -0.3, 0.9);
    // SET D — ceremony backdrop (shot 4)
    honai(-58, -25, 0.25, 1.05); honai(-46, -26.5, -0.2, 0.95); honai(-52, -30, 0, 1.1);
    // SET E — elder's yard backdrop (shots 5 + 6)
    honai(52.5, -21, -0.15, 1.05); honai(44.5, -22.5, 0.3, 0.9);

    // fences: simple post-and-rail runs
    const fence = (x: number, z: number, ry: number, n: number) => {
      const g = new T.Group();
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.BoxGeometry(0.12, 0.9, 0.12), woodDark);
        post.position.set(i * 1.1 - (n - 1) * 0.55, 0.45, 0); post.castShadow = true; g.add(post);
      }
      for (const ry2 of [0.32, 0.68]) {
        const rail = new T.Mesh(new T.BoxGeometry(n * 1.1, 0.09, 0.06), wood);
        rail.position.set(0, ry2, 0.02); g.add(rail);
      }
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
    };
    fence(21.5, -17, 0, 9); fence(-33.5, -15, 0, 7); fence(-19.5, -17, 0, 7); fence(49.6, -19.5, 0, 11); fence(-52, -20, 0.4, 8);

    // flame sprite helper (guardian fire, smoking fire)
    const addFlame = (x: number, y: number, z: number, w: number, h: number, ph: number) => {
      const fl = new T.Sprite(new T.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, opacity: 0.9 }));
      fl.position.set(x, y, z);
      fl.scale.set(w, h, 1);
      this.group.add(fl);
      this.flames.push({ s: fl, w, h, ph });
    };
    // wood pile helper
    const woodPile = (x: number, z: number) => {
      const g = new T.Group();
      const logG = new T.CylinderGeometry(0.13, 0.13, 1.45, 8);
      const spots: [number, number][] = [[0, 0.13], [0.28, 0.13], [-0.28, 0.13], [0.14, 0.37], [-0.14, 0.37], [0, 0.6]];
      for (const [lx, ly] of spots) {
        const log = new T.Mesh(logG, wood);
        log.rotation.z = Math.PI / 2; log.position.set(lx, ly, 0); log.castShadow = true; g.add(log);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
    };

    // ================= SET A: the mummy's throne + yard =================
    {
      const g = new T.Group();
      // packed-earth yard
      const yard = new T.Mesh(new T.CircleGeometry(7.5, 24), dirt);
      yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.012, -13); yard.receiveShadow = true; g.add(yard);
      // stone platform (top at y=0.55, where the mummy sits)
      const plat = new T.Mesh(new T.BoxGeometry(3.4, 0.55, 3.0), stone);
      plat.position.set(MUMMY_POS[0], 0.275, MUMMY_POS[2]); plat.castShadow = true; plat.receiveShadow = true; g.add(plat);
      // bamboo backrest frame + woven mat + seat plank
      for (const dx of [-1.05, 1.05]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.1, 7), bamboo);
        post.position.set(MUMMY_POS[0] + dx, 0.55 + 1.55, MUMMY_POS[2] - 0.85); post.castShadow = true; g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 7), bamboo);
      rail.rotation.z = Math.PI / 2; rail.position.set(MUMMY_POS[0], 0.55 + 2.9, MUMMY_POS[2] - 0.85); g.add(rail);
      const mat = new T.Mesh(new T.BoxGeometry(2.0, 2.2, 0.08), weave);
      mat.position.set(MUMMY_POS[0], 0.55 + 1.55, MUMMY_POS[2] - 0.8); g.add(mat);
      const seat = new T.Mesh(new T.BoxGeometry(2.2, 0.12, 1.5), wood);
      seat.position.set(MUMMY_POS[0], 0.55 + 0.06, MUMMY_POS[2] + 0.1); seat.castShadow = true; g.add(seat);
      // stepping stones from the duo to the throne
      for (let i = 0; i < 5; i++) {
        const st = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, 0.05, 10), stone);
        st.position.set(-0.8 + (i % 2) * 1.4, 0.025, -9.5 + i * 2.1); st.receiveShadow = true; g.add(st);
      }
      // guardian fire: stone ring + logs + flame (always lit)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const st = new T.Mesh(new T.SphereGeometry(0.14, 8, 6), stone);
        st.position.set(MUMMY_POS[0] - 1.9 + Math.cos(a) * 0.32, 0.08, MUMMY_POS[2] + 1.6 + Math.sin(a) * 0.32); g.add(st);
      }
      addFlame(MUMMY_POS[0] - 1.9, 0.42, MUMMY_POS[2] + 1.6, 0.55, 0.62, 0.4);
      addFlame(MUMMY_POS[0] - 1.9, 0.36, MUMMY_POS[2] + 1.6, 0.38, 0.45, 2.1);
      // woven mat hanging on a pole + wood pile
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.6, 6), woodDark);
      pole.position.set(5.9, 1.3, -19); pole.castShadow = true; g.add(pole);
      const hang = new T.Mesh(new T.BoxGeometry(1.1, 1.5, 0.05), weave);
      hang.position.set(5.9, 1.75, -19); g.add(hang);
      this.group.add(g);
      woodPile(-5.6, -18.5);
    }

    // ================= SET B: trek path, gardens, river =================
    {
      // dirt path winding through the valley
      for (let i = 0; i < 9; i++) {
        const seg = new T.Mesh(new T.BoxGeometry(2.0, 0.03, 4.4), dirt);
        seg.position.set(-27.6 + Math.sin(i * 0.7) * 0.8, 0.015, 6 - i * 4.6);
        seg.rotation.y = Math.sin(i * 0.7) * 0.18; seg.receiveShadow = true; this.group.add(seg);
      }
      // sweet-potato garden plots: mounds + leaf tops inside fences
      const plot = (cx: number, cz: number) => {
        for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 4; cI++) {
          const mnd = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), dirtDark);
          mnd.position.set(cx - 2.4 + cI * 1.6, 0.1, cz - 1.6 + rI * 1.6); mnd.scale.y = 0.55; this.group.add(mnd);
          const lf = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), leaf);
          lf.position.set(cx - 2.4 + cI * 1.6, 0.42, cz - 1.6 + rI * 1.6); this.group.add(lf);
        }
      };
      plot(-33.5, -12); plot(-19.5, -14);
      fence(-33.5, -9.2, 0, 7); fence(-33.5, -14.8, 0, 7); fence(-19.5, -11.2, 0, 7); fence(-19.5, -16.8, 0, 7);
      // the river along the far side + bank rocks
      const river = new T.Mesh(new T.PlaneGeometry(95, 5), riverM);
      river.rotation.x = -Math.PI / 2; river.position.set(-26, 0.03, -34); river.receiveShadow = true; this.group.add(river);
      for (let i = 0; i < 7; i++) {
        const rk = new T.Mesh(new T.SphereGeometry(0.3 + (i % 3) * 0.16, 9, 7), stone);
        rk.position.set(-52 + i * 8.5, 0.1, -31.6); this.group.add(rk);
      }
    }

    // ================= SET C: the smoking shelter =================
    {
      const g = new T.Group();
      // four poles + thatch roof, open sides
      for (const [dx, dz] of [[-1.9, -1.5], [1.9, -1.5], [-1.9, 1.5], [1.9, 1.5]] as [number, number][]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 3.4, 8), woodDark);
        pole.position.set(SMOKE_POS[0] + dx, 1.7, SMOKE_POS[2] + dz); pole.castShadow = true; g.add(pole);
      }
      const roof = new T.Mesh(new T.ConeGeometry(3.4, 1.7, 14), thatch);
      roof.position.set(SMOKE_POS[0], 3.4 + 0.85, SMOKE_POS[2]); roof.castShadow = true; g.add(roof);
      // hanging platform the figure rests on (bed top y=1.53; mummy at y=1.5)
      for (const dz of [-0.7, 0.7]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 4.4, 7), bamboo);
        pole.rotation.z = Math.PI / 2; pole.position.set(SMOKE_POS[0], 1.42, SMOKE_POS[2] + dz); g.add(pole);
      }
      const bed = new T.Mesh(new T.BoxGeometry(2.4, 0.1, 1.7), woodDark);
      bed.position.set(SMOKE_POS[0], 1.48, SMOKE_POS[2]); bed.castShadow = true; g.add(bed);
      // fire pit below: stone ring, logs, big flame
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const st = new T.Mesh(new T.SphereGeometry(0.17, 8, 6), stone);
        st.position.set(SMOKE_POS[0] + Math.cos(a) * 0.85, 0.09, SMOKE_POS[2] + Math.sin(a) * 0.85); g.add(st);
      }
      for (let i = 0; i < 3; i++) {
        const log = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1.3, 7), woodDark);
        log.rotation.z = Math.PI / 2 - 0.2 + i * 0.2; log.position.set(SMOKE_POS[0] - 0.3 + i * 0.3, 0.14, SMOKE_POS[2] + (i % 2) * 0.2 - 0.1); log.castShadow = true; g.add(log);
      }
      addFlame(SMOKE_POS[0], 0.66, SMOKE_POS[2], 1.2, 1.3, 0);
      addFlame(SMOKE_POS[0] - 0.3, 0.55, SMOKE_POS[2] + 0.2, 0.8, 0.95, 1.7);
      addFlame(SMOKE_POS[0] + 0.32, 0.52, SMOKE_POS[2] - 0.15, 0.7, 0.85, 3.1);
      // thick smoke columns rising off the fire
      this.addPuff(SMOKE_POS[0] - 0.3, 2.4, SMOKE_POS[2], 2.6, 5.4, "#6f675e", 51, 0.2);
      this.addPuff(SMOKE_POS[0] + 0.7, 3.2, SMOKE_POS[2] - 0.4, 3.4, 6.2, "#7d756c", 87, 0.17);
      this.addPuff(SMOKE_POS[0] + 0.1, 2.8, SMOKE_POS[2] + 0.5, 2.0, 4.6, "#8a8178", 23, 0.23);
      // log bench for the watchers
      const bench = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 2.6, 8), woodDark);
      bench.rotation.z = Math.PI / 2; bench.position.set(26.2, 0.3, -4.6); bench.castShadow = true; g.add(bench);
      this.group.add(g);
      woodPile(TEND_POS[0] - 0.9, TEND_POS[2] - 1.2);
    }

    // ================= SET D: ceremony ground + bakar batu =================
    {
      const cg = new T.Mesh(new T.CircleGeometry(11, 26), dirt);
      cg.rotation.x = -Math.PI / 2; cg.position.set(-52, 0.012, -13); cg.receiveShadow = true; this.group.add(cg);
      // bakar batu pit: leaf bed + hot stones + steam
      const leafBed = new T.Mesh(new T.BoxGeometry(2.2, 0.1, 2.2), leaf);
      leafBed.position.set(-44.6, 0.05, -19); this.group.add(leafBed);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const st = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), stone);
        st.position.set(-44.6 + Math.cos(a) * 1.0, 0.1, -19 + Math.sin(a) * 1.0); this.group.add(st);
      }
      for (let i = 0; i < 5; i++) {
        const st = new T.Mesh(new T.SphereGeometry(0.24, 8, 6), stone);
        st.position.set(-44.6 + (i - 2) * 0.3, 0.16, -19 + (i % 2) * 0.3 - 0.15); this.group.add(st);
      }
      this.addPuff(-44.6, 0.8, -19, 1.6, 2.4, "#f2efe8", 61, 0.3);
      this.addPuff(-44.6, 0.8, -19, 1.3, 2.0, "#e9e5dc", 95, 0.36);
      // feast mats laid out on the ground
      const matA = new T.Mesh(new T.BoxGeometry(3.2, 0.04, 1.6), weave);
      matA.position.set(-58.5, 0.03, -18.5); this.group.add(matA);
      const matB = new T.Mesh(new T.BoxGeometry(3.2, 0.04, 1.6), weave);
      matB.position.set(-45.5, 0.03, -19.5); this.group.add(matB);
    }

    // ================= SET E: the elder's yard =================
    {
      const yardE = new T.Mesh(new T.CircleGeometry(6.5, 22), dirt);
      yardE.rotation.x = -Math.PI / 2; yardE.position.set(49.6, 0.011, -12.5); yardE.receiveShadow = true; this.group.add(yardE);
      // the grandmother's bench (she sits at ELDER_POS z=-11.6; bench just behind her)
      const benchTop = new T.Mesh(new T.BoxGeometry(2.4, 0.12, 0.6), wood);
      benchTop.position.set(49.3, 0.42, -11.45); benchTop.castShadow = true; this.group.add(benchTop);
      for (const dx of [-1.0, 1.0]) {
        const leg = new T.Mesh(new T.BoxGeometry(0.14, 0.42, 0.5), woodDark);
        leg.position.set(49.3 + dx, 0.21, -11.45); this.group.add(leg);
      }
      // flower bushes around the yard
      const bush = (x: number, z: number, col: string) => {
        const b = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leaf);
        b.position.set(x, 0.4, z); b.castShadow = true; this.group.add(b);
        const fm = lam2(null, col, { rough: 1 });
        const rr = rng(Math.round(x * 10) + 7);
        for (let i = 0; i < 7; i++) {
          const fl = new T.Mesh(new T.SphereGeometry(0.07, 6, 5), fm);
          fl.position.set(x - 0.4 + rr() * 0.8, 0.45 + rr() * 0.4, z - 0.3 + rr() * 0.6); this.group.add(fl);
        }
      };
      bush(46.8, -12.5, "#e86a8a"); bush(52.2, -13, "#e8a13a"); bush(44.8, -17, "#f2f0e6"); bush(54, -18.5, "#e86a8a");
      woodPile(54.6, -15.8);
    }

    // drifting clouds (sprites, house pattern)
    for (let i = 0; i < 9; i++) {
      const sm = new T.SpriteMaterial({ map: cloudHD(100 + i * 7), transparent: true, depthWrite: false, opacity: 0.92, fog: false });
      const sp = new T.Sprite(sm);
      const sc = 46 + r() * 55;
      sp.scale.set(sc, sc * 0.42, 1);
      sp.position.set(-190 + r() * 380, 42 + r() * 30, -120 - r() * 90);
      sp.renderOrder = -9;
      this.group.add(sp);
      this.clouds.push({ s: sp, vx: 0.35 + r() * 0.5 });
    }

    // drifting pollen motes around the camera (points in a local box)
    {
      const N = 500;
      this.pollenPos = new Float32Array(N * 3);
      this.pollenSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.pollenPos[i * 3] = (r() - 0.5) * 56;
        this.pollenPos[i * 3 + 1] = r() * 26;
        this.pollenPos[i * 3 + 2] = (r() - 0.5) * 56;
        this.pollenSpd[i] = 0.35 + r() * 0.55;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.pollenPos, 3));
      const mat = new T.PointsMaterial({ map: dotTex(), size: 0.15, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
      this.pollen = new T.Points(geo, mat);
      this.pollen.frustumCulled = false;
      this.group.add(this.pollen);
    }

    // cast sprite pools
    for (let i = 0; i < 14; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 40; i++) this.fxs.push(new Fx(this.group));
    this.group.traverse((o) => { o.layers.enable(NOINK); });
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
    // warm bounce over the fires: smoking shelter (shot 3),
    // the guardian fire at the throne (shots 1 + 7)
    if (id === 3) { this.bounce.position.set(SMOKE_POS[0], 1.6, SMOKE_POS[2] + 1.2); this.bounce.intensity = 40; this.bounce.color.set("#ff9a3c"); }
    else if (id === 1 || id === 7) { this.bounce.position.set(MUMMY_POS[0] - 1.9, 1.0, MUMMY_POS[2] + 2.2); this.bounce.intensity = 18; this.bounce.color.set("#ffb066"); }
    else { this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4); this.bounce.intensity = 12; this.bounce.color.set("#fff2dd"); }

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const cl of this.clouds) {
      cl.s.position.x += cl.vx * 0.016;
      if (cl.s.position.x > 230) cl.s.position.x = -230;
    }
    for (const pf of this.puffs) {
      const cyc = (tt * pf.speed + pf.ph * 0.013) % 1;
      pf.s.position.set(pf.bx + Math.sin(tt * 0.7 + pf.ph) * 0.22 * cyc + cyc * 1.1, pf.by + cyc * pf.rise, pf.bz + cyc * 0.4);
      const grow = pf.base * (0.35 + cyc * 1.15);
      pf.s.scale.set(grow, grow * 0.82, 1);
      (pf.s.material as T.SpriteMaterial).opacity = 0.5 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const fl of this.flames) {
      const w = 1 + 0.16 * Math.sin(tt * 11 + fl.ph) + 0.08 * Math.sin(tt * 23 + fl.ph * 2);
      fl.s.scale.set(fl.w * w, fl.h * (2 - w) * 0.92, 1);
      (fl.s.material as T.SpriteMaterial).opacity = 0.82 + 0.14 * Math.sin(tt * 13 + fl.ph);
    }
    this.pollen.position.set(cam.position.x, 0, cam.position.z - 6);
    {
      const pos = this.pollenPos, dt = 1 / FPS;
      for (let i = 0; i < this.pollenSpd.length; i++) {
        pos[i * 3 + 1] -= this.pollenSpd[i] * dt;
        pos[i * 3] += Math.sin(tt * 1.3 + i) * 0.006;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 26;
      }
      (this.pollen.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
