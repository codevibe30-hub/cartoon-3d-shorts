// Oymyakon, Siberia as one three.js scene for the
// Fafnir-ID frame — the SAMPLE style (mromidev/claude-
// animated-shorts): a bright snow valley under a graded
// blue sky, layered clouds, falling snow, smoking
// chimneys, snow-capped pines and mountains, a frozen
// river, wooden houses, the village square with its
// GIANT THERMOMETER (the frame-0 anomaly, a physical
// prop — never a board), a car idling forever beside
// its snow-buried dead twin, and a grave-thawing
// bonfire. Seven stage sets, one per shot, spread
// across the valley; every camera looks roughly -Z and
// the cast sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, THERM_POS, CAR_POS, CAR_DEAD_POS, HOUSE_POS, FIRE_POS, TABLE_POS } from "./story";
import { ctex, rep, rng, cloudHD, stoneHD, planksHD } from "./paint";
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

// sparkling snow ground texture
const snowTex = () => ctex("snowGround", 1024, 1024, (g, r) => {
  g.fillStyle = "#eef4fb"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${190 + r() * 40 | 0},${205 + r() * 30 | 0},${235 + r() * 20 | 0},${0.05 + r() * 0.1})`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 8 + r() * 42, 5 + r() * 22, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.55})`;
    g.fillRect(r() * 1024, r() * 1024, 2.2, 2.2);
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(150,175,215,${0.12 + r() * 0.2})`;
    g.fillRect(r() * 1024, r() * 1024, 1.8, 1.8);
  }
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
const dotTex = () => ctex("snowDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
const PUFF_GEO = new T.PlaneGeometry(1, 1);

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
  private flames: T.Sprite[] = [];
  private carRun!: T.Group;
  private snow!: T.Points;
  private snowPos!: Float32Array;
  private snowSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const snow = lam2(rep(snowTex(), 30, 30), "#ffffff", { rough: 1 });
    const snowPlain = lam2(null, "#f4f8fd", { rough: 1 });
    const rock = lam2(rep(snowTex(), 4, 4), "#dde8f6", { rough: 1 });
    const wood = lam2(planksHD(), "#d3af76", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#7d5a38", { rx: 1, ry: 1, rough: 1 });
    const pine = lam2(null, "#2c5a3c", { rough: 1 });
    const ice = lam2(rep(snowTex(), 8, 3), "#cfe6f8", { rough: 1 });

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

    // ground: one huge snow disc
    const ground = new T.Mesh(new T.CircleGeometry(420, 48), snow);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    // soft drifts everywhere
    const driftGeo = new T.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 90; i++) {
      const d = new T.Mesh(driftGeo, snowPlain);
      const a = r() * Math.PI * 2, dist = 14 + r() * 130;
      d.position.set(Math.cos(a) * dist, -0.12, -30 + Math.sin(a) * dist * 0.7);
      d.scale.set(2 + r() * 5, 0.35 + r() * 0.5, 1.6 + r() * 3.6);
      d.rotation.y = r() * 3;
      d.receiveShadow = true;
      this.group.add(d);
    }

    // mountain ring (snow-capped rock cones)
    const mtn = (x: number, z: number, h: number, rad: number) => {
      const m = new T.Mesh(new T.ConeGeometry(rad, h, 7), rock);
      m.position.set(x, h / 2 - 0.5, z); m.rotation.y = r() * 3;
      m.castShadow = true; m.receiveShadow = true;
      this.group.add(m);
      const cap = new T.Mesh(new T.ConeGeometry(rad * 0.46, h * 0.44, 7), snowPlain);
      cap.position.set(x, h - 0.5 - h * 0.22, z); cap.rotation.y = m.rotation.y;
      this.group.add(cap);
    };
    mtn(-95, -150, 46, 42); mtn(-40, -165, 58, 50); mtn(15, -155, 50, 44); mtn(70, -148, 42, 38); mtn(120, -160, 54, 46);
    mtn(-130, -110, 36, 34); mtn(140, -105, 34, 30); mtn(-70, -120, 30, 26); mtn(45, -125, 28, 24);

    // snow pines
    const pineTree = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.09 * sc, 0.14 * sc, 0.8 * sc, 7), woodDark);
      trunk.position.y = 0.4 * sc; trunk.castShadow = true; g.add(trunk);
      const tiers: [number, number, number][] = [[0.95, 1.25, 0.95], [0.72, 1.05, 1.6], [0.48, 0.9, 2.2]];
      for (const [rr, hh2, yy] of tiers) {
        const c = new T.Mesh(new T.ConeGeometry(rr * sc, hh2 * sc, 8), pine);
        c.position.y = yy * sc; c.castShadow = true; g.add(c);
        const capS = new T.Mesh(new T.ConeGeometry(rr * 0.82 * sc, hh2 * 0.5 * sc, 8), snowPlain);
        capS.position.y = (yy + hh2 * 0.22) * sc; g.add(capS);
      }
      g.position.set(x, 0, z); g.rotation.y = r() * 3;
      this.group.add(g);
    };
    for (let i = 0; i < 26; i++) pineTree(-120 + r() * 240, -34 - r() * 46, 0.9 + r() * 1.1);
    for (let i = 0; i < 10; i++) pineTree(-95 + r() * 30, -20 + r() * 44, 0.8 + r() * 0.9);
    for (let i = 0; i < 10; i++) pineTree(68 + r() * 30, -20 + r() * 44, 0.8 + r() * 0.9);
    pineTree(-8.5, -7.5, 1.05); pineTree(9.5, -9, 0.95); pineTree(20.5, -6, 1.0); pineTree(31.5, -5.5, 0.9);
    pineTree(-33, -22, 1.1); pineTree(-18.5, -23, 1.0); pineTree(8.5, -44, 1.1); pineTree(-10.5, -45, 1.0);

    // wooden houses with smoking chimneys
    const house = (x: number, z: number, ry: number, wallCol: string, sc = 1) => {
      const g = new T.Group();
      const wall = lam2(planksHD(), wallCol, { rx: 1, ry: 1, rough: 1 });
      const body = new T.Mesh(new T.BoxGeometry(4.4 * sc, 2.6 * sc, 3.6 * sc), wall);
      body.position.y = 1.3 * sc; body.castShadow = true; body.receiveShadow = true; g.add(body);
      for (const sgn of [-1, 1]) {
        const slab = new T.Mesh(new T.BoxGeometry(4.9 * sc, 0.14 * sc, 2.35 * sc), woodDark);
        slab.position.set(0, 3.12 * sc, sgn * 0.92 * sc); slab.rotation.x = -sgn * 0.6;
        slab.castShadow = true; g.add(slab);
        const snowSlab = new T.Mesh(new T.BoxGeometry(4.95 * sc, 0.1 * sc, 2.4 * sc), snowPlain);
        snowSlab.position.set(0, 3.24 * sc, sgn * 0.98 * sc); snowSlab.rotation.x = -sgn * 0.6;
        g.add(snowSlab);
      }
      const chim = new T.Mesh(new T.BoxGeometry(0.42 * sc, 1.15 * sc, 0.42 * sc), lam2(stoneHD(), "#9a8d7c", { rough: 1 }));
      chim.position.set(1.2 * sc, 3.8 * sc, -0.4 * sc); chim.castShadow = true; g.add(chim);
      const winMat = new T.MeshLambertMaterial({ color: "#ffd98a", emissive: "#c07f16", emissiveIntensity: 0.5 });
      for (const wx of [-1.35, 1.35]) {
        const frame = new T.Mesh(new T.BoxGeometry(0.78 * sc, 0.92 * sc, 0.06 * sc), woodDark);
        frame.position.set(wx * sc, 1.55 * sc, 1.83 * sc); g.add(frame);
        const win = new T.Mesh(new T.PlaneGeometry(0.58 * sc, 0.72 * sc), winMat);
        win.position.set(wx * sc, 1.55 * sc, 1.87 * sc); g.add(win);
      }
      const door = new T.Mesh(new T.BoxGeometry(0.85 * sc, 1.65 * sc, 0.07 * sc), woodDark);
      door.position.set(0, 0.83 * sc, 1.84 * sc); g.add(door);
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
      const wx = x + Math.sin(ry) * -0.4 + Math.cos(ry) * 1.2, wz = z + Math.cos(ry) * -0.4 - Math.sin(ry) * 1.2;
      this.addPuff(wx, 4.45 * sc, wz, 2.6, 4.6, "#e8eef4", (r() * 80) | 0, 0.16);
    };
    // SET A — the village square (shots 1 + 7)
    house(-7.5, -23, 0.3, "#d3af76"); house(7, -25, -0.25, "#c39a5e"); house(-11.5, -13, 1.2, "#dbb87f", 0.9); house(11, -16, -1.1, "#cda96c", 0.9);
    // SET B — far village across the valley (shot 2 backdrop)
    house(-38, -42, 0.2, "#d3af76", 0.8); house(-30, -45, -0.15, "#c39a5e", 0.8); house(-20, -43, 0.1, "#dbb87f", 0.8); house(-13, -46, 0, "#cda96c", 0.75);
    // SET C — frost close-up backdrop (shot 3)
    house(26, -8.5, 0, "#d3af76", 1.15);
    // SET D — car yard backdrop (shot 4)
    house(-25, -25, 0.05, "#c39a5e", 1.05);
    // SET E — the frozen-ink house (shot 5)
    house(HOUSE_POS[0], HOUSE_POS[2], 0, "#dbb87f", 1.15);
    // SET F — bonfire ground backdrop (shot 6)
    house(-9, -49, 0.2, "#d3af76", 0.85); house(10, -50, -0.2, "#c39a5e", 0.85);

    // fences: simple post-and-rail runs
    const fence = (x: number, z: number, ry: number, n: number) => {
      const g = new T.Group();
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.BoxGeometry(0.12, 1.0, 0.12), woodDark);
        post.position.set(i * 1.1 - (n - 1) * 0.55, 0.5, 0); post.castShadow = true; g.add(post);
      }
      for (const ry2 of [0.35, 0.75]) {
        const rail = new T.Mesh(new T.BoxGeometry(n * 1.1, 0.09, 0.06), wood);
        rail.position.set(0, ry2, 0.02); g.add(rail);
        const snowRail = new T.Mesh(new T.BoxGeometry(n * 1.1, 0.05, 0.09), snowPlain);
        snowRail.position.set(0, ry2 + 0.07, 0.02); g.add(snowRail);
      }
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
    };
    fence(-4.6, -8, 0, 5); fence(5.4, -8.5, 0.1, 5); fence(20.6, -12, 1.35, 6); fence(30.5, -13, 1.5, 5); fence(-17.5, -11, -0.3, 6); fence(-57.6, -13, 1.5, 5); fence(-46.6, -12, 1.35, 6);

    // THE GIANT THERMOMETER — the anomaly prop (no text)
    {
      const g = new T.Group();
      const pole = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 7.6, 8), woodDark);
      pole.position.y = 3.8; pole.castShadow = true; g.add(pole);
      const boardM = new T.MeshLambertMaterial({ color: "#f6f9ff", emissive: "#aebfe0", emissiveIntensity: 0.38 });
      const board = new T.Mesh(new T.BoxGeometry(1.7, 5.9, 0.18), boardM);
      board.position.y = 4.6; board.castShadow = true; g.add(board);
      const rim2 = new T.Mesh(new T.BoxGeometry(1.86, 6.06, 0.1), woodDark);
      rim2.position.set(0, 4.6, -0.06); g.add(rim2);
      const tube = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 4.9, 10), lam2(null, "#dceefb", { rough: 1 }));
      tube.position.set(0, 4.75, 0.13); g.add(tube);
      const colMat = new T.MeshLambertMaterial({ color: "#d43a2e", emissive: "#8c1408", emissiveIntensity: 0.35 });
      const col = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.62, 8), colMat);
      col.position.set(0, 2.62, 0.14); g.add(col);
      const bulb = new T.Mesh(new T.SphereGeometry(0.3, 12, 10), colMat);
      bulb.position.set(0, 2.2, 0.14); g.add(bulb);
      for (let i = 0; i < 8; i++) {
        const tick = new T.Mesh(new T.BoxGeometry(i % 2 ? 0.3 : 0.48, 0.055, 0.03), lam2(null, "#22314a", { rough: 1 }));
        tick.position.set(0.42, 2.9 + i * 0.56, 0.11); g.add(tick);
      }
      const capTop = new T.Mesh(new T.ConeGeometry(1.25, 0.7, 4), snowPlain);
      capTop.position.y = 7.95; capTop.rotation.y = Math.PI / 4; g.add(capTop);
      g.position.set(THERM_POS[0], 0, THERM_POS[2]);
      this.group.add(g);
    }

    // snowman prop on the square
    {
      const g = new T.Group();
      const b1 = new T.Mesh(new T.SphereGeometry(0.62, 14, 12), snowPlain); b1.position.y = 0.55; b1.castShadow = true; g.add(b1);
      const b2 = new T.Mesh(new T.SphereGeometry(0.42, 14, 12), snowPlain); b2.position.y = 1.45; b2.castShadow = true; g.add(b2);
      const nose = new T.Mesh(new T.ConeGeometry(0.07, 0.42, 8), lam2(null, "#e07b28", { rough: 1 }));
      nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.5, 0.45); g.add(nose);
      g.position.set(4.6, 0, -9.5);
      this.group.add(g);
    }

    // SET B — packed snow road + frozen river
    const road = new T.Mesh(new T.PlaneGeometry(7.5, 64), lam2(rep(snowTex(), 2, 14), "#e2ecf7", { rough: 1 }));
    road.rotation.x = -Math.PI / 2; road.rotation.z = 0.04; road.position.set(-26, 0.012, -12);
    road.receiveShadow = true; this.group.add(road);
    const river = new T.Mesh(new T.PlaneGeometry(150, 17), ice);
    river.rotation.x = -Math.PI / 2; river.position.set(-10, 0.008, -56);
    river.receiveShadow = true; this.group.add(river);

    // cars
    const buildCar = (colr: string) => {
      const g = new T.Group();
      const bodyM = lam2(null, colr, { rough: 1 });
      const body = new T.Mesh(new T.BoxGeometry(3.5, 0.72, 1.6), bodyM);
      body.position.y = 0.62; body.castShadow = true; g.add(body);
      const cabin = new T.Mesh(new T.BoxGeometry(1.85, 0.62, 1.48), lam2(null, "#7fa8cc", { rough: 1 }));
      cabin.position.set(-0.15, 1.26, 0); cabin.castShadow = true; g.add(cabin);
      const roofS = new T.Mesh(new T.BoxGeometry(1.95, 0.09, 1.56), snowPlain);
      roofS.position.set(-0.15, 1.61, 0); g.add(roofS);
      const wheelG = new T.CylinderGeometry(0.34, 0.34, 0.22, 12);
      const wheelM = lam2(null, "#22242c", { rough: 1 });
      for (const [wx, wz] of [[-1.15, 0.82], [1.15, 0.82], [-1.15, -0.82], [1.15, -0.82]]) {
        const w = new T.Mesh(wheelG, wheelM);
        w.rotation.x = Math.PI / 2; w.position.set(wx, 0.34, wz); g.add(w);
      }
      return g;
    };
    this.carRun = buildCar("#3f7fbf");
    this.carRun.position.set(CAR_POS[0], 0, CAR_POS[2]);
    this.carRun.rotation.y = 0.52;
    this.group.add(this.carRun);
    this.addPuff(CAR_POS[0] - 1.95, 0.5, CAR_POS[2] - 0.3, 0.85, 1.5, "#cfd8de", 0, 0.55);
    this.addPuff(CAR_POS[0] - 1.95, 0.5, CAR_POS[2] - 0.3, 0.85, 1.5, "#cfd8de", 40, 0.55);
    const dead = buildCar("#7a4a3a");
    dead.position.set(CAR_DEAD_POS[0], -0.18, CAR_DEAD_POS[2]); dead.rotation.y = 0.5;
    this.group.add(dead);
    const burial = new T.Mesh(new T.SphereGeometry(1, 16, 12), snowPlain);
    burial.scale.set(2.5, 0.95, 1.35); burial.position.set(CAR_DEAD_POS[0], 0.28, CAR_DEAD_POS[2]);
    burial.castShadow = true; burial.receiveShadow = true;
    this.group.add(burial);

    // wood piles + a sled (sets C + E)
    const woodPile = (x: number, z: number) => {
      const g = new T.Group();
      const logG = new T.CylinderGeometry(0.14, 0.14, 1.5, 8);
      const spots: [number, number][] = [[0, 0.14], [0.3, 0.14], [-0.3, 0.14], [0.15, 0.4], [-0.15, 0.4], [0, 0.64]];
      for (const [lx, ly] of spots) {
        const log = new T.Mesh(logG, wood);
        log.rotation.z = Math.PI / 2; log.position.set(lx, ly, 0); log.castShadow = true; g.add(log);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    woodPile(29.6, -3.2); woodPile(-49.6, -13.5);
    {
      const g = new T.Group();
      for (const sgn of [-1, 1]) {
        const runner = new T.Mesh(new T.BoxGeometry(1.7, 0.07, 0.09), woodDark);
        runner.position.set(0, 0.12, sgn * 0.3); g.add(runner);
      }
      const deck = new T.Mesh(new T.BoxGeometry(1.6, 0.07, 0.75), wood);
      deck.position.y = 0.3; deck.castShadow = true; g.add(deck);
      const snowD = new T.Mesh(new T.BoxGeometry(1.62, 0.05, 0.77), snowPlain);
      snowD.position.y = 0.36; g.add(snowD);
      g.position.set(21.6, 0, -12.2); g.rotation.y = 0.5;
      this.group.add(g);
    }

    // SET F — the grave-thawing bonfire + simple grave markers
    {
      const g = new T.Group();
      const scorch = new T.Mesh(new T.CircleGeometry(1.7, 20), lam2(null, "#4a4038", { rough: 1 }));
      scorch.rotation.x = -Math.PI / 2; scorch.position.y = 0.015; g.add(scorch);
      const stoneG = new T.DodecahedronGeometry(0.17);
      const stoneM = lam2(stoneHD(), "#8d99a8", { rough: 1 });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const st = new T.Mesh(stoneG, stoneM);
        st.position.set(Math.cos(a) * 1.25, 0.1, Math.sin(a) * 1.25); st.castShadow = true; g.add(st);
      }
      const logG2 = new T.CylinderGeometry(0.09, 0.09, 1.25, 7);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const log = new T.Mesh(logG2, woodDark);
        log.position.set(Math.cos(a) * 0.3, 0.3, Math.sin(a) * 0.3);
        log.rotation.set(Math.sin(a) * 1.05, 0, Math.cos(a) * 1.05);
        log.castShadow = true; g.add(log);
      }
      g.position.set(FIRE_POS[0], 0, FIRE_POS[2]);
      this.group.add(g);
      for (let i = 0; i < 3; i++) {
        const fl = new T.Sprite(new T.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, opacity: 0.9 }));
        fl.position.set(FIRE_POS[0] + (i - 1) * 0.22, 0.85, FIRE_POS[2]);
        fl.scale.set(1.1 - Math.abs(i - 1) * 0.25, 1.5 - Math.abs(i - 1) * 0.3, 1);
        this.group.add(fl); this.flames.push(fl);
      }
      this.addPuff(FIRE_POS[0], 1.9, FIRE_POS[2], 2.2, 5.2, "#5a5148", 10, 0.2);
      this.addPuff(FIRE_POS[0], 1.9, FIRE_POS[2], 2.2, 5.2, "#5a5148", 50, 0.2);
      const cross = (x: number, z: number, tilt: number) => {
        const cg = new T.Group();
        const v = new T.Mesh(new T.BoxGeometry(0.09, 1.05, 0.09), woodDark); v.position.y = 0.5; cg.add(v);
        const hbar = new T.Mesh(new T.BoxGeometry(0.55, 0.09, 0.09), woodDark); hbar.position.y = 0.72; cg.add(hbar);
        const snowC = new T.Mesh(new T.BoxGeometry(0.6, 0.06, 0.13), snowPlain); snowC.position.y = 0.79; cg.add(snowC);
        cg.position.set(x, 0, z); cg.rotation.z = tilt;
        this.group.add(cg);
      };
      cross(-6.5, -40, 0.08); cross(-8.2, -41.5, -0.06); cross(-7.2, -43, 0.12); cross(6.8, -41, -0.09);
    }

    // SET A/G — the stroganina table
    {
      const g = new T.Group();
      const top = new T.Mesh(new T.BoxGeometry(1.8, 0.09, 0.85), wood);
      top.position.y = 0.78; top.castShadow = true; g.add(top);
      for (const [lx, lz] of [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]]) {
        const leg = new T.Mesh(new T.BoxGeometry(0.09, 0.78, 0.09), woodDark);
        leg.position.set(lx, 0.39, lz); g.add(leg);
      }
      g.position.set(TABLE_POS[0], 0, TABLE_POS[2]);
      this.group.add(g);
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

    // falling snow around the camera (position follows
    // the camera in update; points live in a local box)
    {
      const N = 850;
      this.snowPos = new Float32Array(N * 3);
      this.snowSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.snowPos[i * 3] = (r() - 0.5) * 56;
        this.snowPos[i * 3 + 1] = r() * 26;
        this.snowPos[i * 3 + 2] = (r() - 0.5) * 56;
        this.snowSpd[i] = 1.1 + r() * 1.5;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.snowPos, 3));
      const mat = new T.PointsMaterial({ map: dotTex(), size: 0.17, transparent: true, opacity: 0.95, depthWrite: false, sizeAttenuation: true });
      this.snow = new T.Points(geo, mat);
      this.snow.frustumCulled = false;
      this.group.add(this.snow);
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
    this.bounce.position.set(id === 6 ? FIRE_POS[0] : focus.x, id === 6 ? 1.6 : focus.y + 1.5, id === 6 ? FIRE_POS[2] : focus.z + 4);
    this.bounce.intensity = id === 6 ? 40 : 12;
    this.bounce.color.set(id === 6 ? "#ff9a3c" : "#fff2dd");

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
    for (let i = 0; i < this.flames.length; i++) {
      const fl = this.flames[i];
      const w = 1 + 0.16 * Math.sin(tt * 11 + i * 2.4) + 0.08 * Math.sin(tt * 23 + i);
      fl.scale.set((1.1 - Math.abs(i - 1) * 0.25) * w, (1.5 - Math.abs(i - 1) * 0.3) * (2 - w) * 0.92, 1);
      (fl.material as T.SpriteMaterial).opacity = 0.82 + 0.14 * Math.sin(tt * 13 + i * 3);
    }
    this.carRun.position.y = 0.012 * Math.sin(tt * 47);
    this.snow.position.set(cam.position.x, 0, cam.position.z - 6);
    {
      const pos = this.snowPos, dt = 1 / FPS;
      for (let i = 0; i < this.snowSpd.length; i++) {
        pos[i * 3 + 1] -= this.snowSpd[i] * dt;
        pos[i * 3] += Math.sin(tt * 1.3 + i) * 0.006;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 26;
      }
      (this.snow.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
