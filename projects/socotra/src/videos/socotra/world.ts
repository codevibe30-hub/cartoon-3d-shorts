// Socotra Island, Yemen as one three.js scene for
// the Socotra short — the SAMPLE style
// (mromidev/claude-animated-shorts): a bright pale
// limestone plateau under a graded blue sky, layered
// clouds, drifting dust, flat-topped limestone cliffs,
// dragon's blood trees (thick trunk + wide flat
// umbrella canopy), desert roses (swollen trunk +
// pink blooms), white cubic stone houses, and a
// turquoise sea breaking on white sand far below the
// cliff. Five stage sets, one per shot group, spread
// across the plateau; every camera looks roughly -Z
// and the cast sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, TREE_POS, SAP_POS } from "./story";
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

// dense umbrella-canopy texture for dragon's blood trees
const canopyTex = () => ctex("canopyHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b2f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = ["#3a7d38", "#478f42", "#55a04d", "#275e28"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 6 + r() * 14, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(200,235,160,${0.1 + r() * 0.22})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 9, 3 + r() * 7, r() * 3, 0, 7); g.fill();
  }
});
// pale limestone texture for the plateau ground
const limeTex = () => ctex("limeHD", 512, 512, (g, r) => {
  g.fillStyle = "#cfc4ae"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${150 + r() * 60 | 0},${135 + r() * 50 | 0},${105 + r() * 40 | 0},${0.08 + r() * 0.16})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(240,230,205,${0.1 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2.4, 2.4); }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const dotTex = () => ctex("pollenDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,246,201,1)"); gr.addColorStop(0.7, "rgba(255,246,201,0.7)"); gr.addColorStop(1, "rgba(255,246,201,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Gull = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };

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
  private gulls: Gull[] = [];
  private sea!: T.Mesh;
  private pollen!: T.Points;
  private pollenPos!: Float32Array;
  private pollenSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const lime = lam2(rep(limeTex(), 42, 42), "#ffffff", { rough: 1 });
    const limePlain = lam2(null, "#c9bda6", { rough: 1 });
    const cliffM = lam2(rep(stoneHD(), 7, 7), "#b5a88f", { rough: 1 });
    const wood = lam2(planksHD(), "#d3af76", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#7d5a38", { rx: 1, ry: 1, rough: 1 });
    const canopy = lam2(canopyTex(), "#ffffff", { rough: 1 });
    const trunkM = lam2(null, "#8a6b4a", { rough: 1 });
    const trunkDark = lam2(null, "#6b4a30", { rough: 1 });
    const stone = lam2(stoneHD(), "#b7ab9c", { rx: 1, ry: 1, rough: 1 });
    const white = lam2(null, "#f2ede2", { rough: 1 });
    const sandM = lam2(null, "#efe3c2", { rough: 1 });
    const seaM = lam2(rep(water(), 12, 3), "#7fd4d8", { rough: 1 });
    const roseM = lam2(null, "#8a6b4a", { rough: 1 });
    const bloomM = lam2(null, "#e86a8a", { rough: 1 });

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

    // ground: one huge limestone disc
    const ground = new T.Mesh(new T.CircleGeometry(420, 48), lime);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    // pale rock outcrops scattered over the plateau
    const rockGeo = new T.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 90; i++) {
      const d = new T.Mesh(rockGeo, limePlain);
      const a = r() * Math.PI * 2, dist = 14 + r() * 130;
      d.position.set(Math.cos(a) * dist, -0.12, -30 + Math.sin(a) * dist * 0.7);
      d.scale.set(2 + r() * 5, 0.35 + r() * 0.5, 1.6 + r() * 3.6);
      d.rotation.y = r() * 3;
      d.receiveShadow = true;
      this.group.add(d);
    }

    // flat-topped limestone cliffs ringing the plateau
    const cliff = (x: number, z: number, h: number, rad: number) => {
      const m = new T.Mesh(new T.CylinderGeometry(rad * 0.82, rad, h, 9), cliffM);
      m.position.set(x, h / 2 - 0.5, z); m.rotation.y = r() * 3;
      m.castShadow = true; m.receiveShadow = true;
      this.group.add(m);
    };
    cliff(-95, -150, 40, 46); cliff(-40, -165, 50, 54); cliff(15, -155, 44, 48); cliff(70, -148, 36, 42); cliff(120, -160, 47, 50);
    cliff(-130, -110, 31, 37); cliff(140, -105, 29, 33); cliff(-70, -120, 26, 29); cliff(45, -125, 24, 27);

    // dragon's blood tree: thick short trunk + wide flat umbrella canopy
    const dragonTree = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.32 * sc, 0.5 * sc, 3.4 * sc, 9), trunkM);
      trunk.position.y = 1.7 * sc; trunk.castShadow = true; g.add(trunk);
      const trunk2 = new T.Mesh(new T.CylinderGeometry(0.2 * sc, 0.3 * sc, 1.6 * sc, 8), trunkDark);
      trunk2.position.set(0.5 * sc, 3.6 * sc, 0.2 * sc); trunk2.rotation.z = -0.35; trunk2.castShadow = true; g.add(trunk2);
      const trunk3 = new T.Mesh(new T.CylinderGeometry(0.18 * sc, 0.28 * sc, 1.5 * sc, 8), trunkDark);
      trunk3.position.set(-0.55 * sc, 3.5 * sc, -0.15 * sc); trunk3.rotation.z = 0.4; trunk3.castShadow = true; g.add(trunk3);
      const top = new T.Mesh(new T.SphereGeometry(2.9 * sc, 16, 12), canopy);
      top.scale.set(1, 0.42, 1); top.position.y = 4.6 * sc; top.castShadow = true; g.add(top);
      const top2 = new T.Mesh(new T.SphereGeometry(1.7 * sc, 14, 10), canopy);
      top2.scale.set(1, 0.45, 1); top2.position.set(1.4 * sc, 4.1 * sc, 0.5 * sc); top2.castShadow = true; g.add(top2);
      const top3 = new T.Mesh(new T.SphereGeometry(1.5 * sc, 14, 10), canopy);
      top3.scale.set(1, 0.45, 1); top3.position.set(-1.5 * sc, 4.0 * sc, -0.4 * sc); top3.castShadow = true; g.add(top3);
      g.position.set(x, 0, z); g.rotation.y = r() * 3;
      this.group.add(g);
      return g;
    };
    // THE GIANT TREE — set A (shots 1 + 7): fills frame 0
    dragonTree(TREE_POS[0], TREE_POS[2], 2.1);
    // set C tree (shots 3 + 4): the bleeding close-up tree
    dragonTree(SAP_POS[0], SAP_POS[2], 1.5);
    // forest across the plateau
    for (let i = 0; i < 22; i++) dragonTree(-120 + r() * 240, -34 - r() * 46, 0.9 + r() * 1.1);
    for (let i = 0; i < 8; i++) dragonTree(-95 + r() * 30, -20 + r() * 44, 0.8 + r() * 0.9);
    for (let i = 0; i < 8; i++) dragonTree(68 + r() * 30, -20 + r() * 44, 0.8 + r() * 0.9);
    dragonTree(-8.5, -12, 1.1); dragonTree(9, -13.5, 0.95); dragonTree(-13, -20, 1.25); dragonTree(14, -22, 1.15);
    dragonTree(-31, -6, 1.0); dragonTree(-20.5, -7.5, 1.15); dragonTree(20.5, -9, 1.1); dragonTree(32, -10.5, 1.0);
    dragonTree(-60, -14, 1.1); dragonTree(-44, -13, 1.05); dragonTree(43.5, -12, 1.0); dragonTree(55.5, -12.5, 1.1); dragonTree(52.8, -16.6, 1.12);

    // desert rose: swollen water-storing trunk + pink blooms
    const desertRose = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.SphereGeometry(0.7 * sc, 12, 10), roseM);
      trunk.scale.set(1, 1.25, 1); trunk.position.y = 0.8 * sc; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 5; i++) {
        const br = new T.Mesh(new T.CylinderGeometry(0.06 * sc, 0.09 * sc, 0.9 * sc, 6), trunkDark);
        br.position.set((r() - 0.5) * 0.7 * sc, 1.7 * sc, (r() - 0.5) * 0.7 * sc);
        br.rotation.z = (r() - 0.5) * 0.7; br.castShadow = true; g.add(br);
        const fl = new T.Mesh(new T.SphereGeometry(0.16 * sc, 8, 6), bloomM);
        fl.position.set(br.position.x * 1.4, 2.1 * sc, br.position.z * 1.4); g.add(fl);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    desertRose(1.8, -13.2, 1.0); desertRose(-3.4, -18.5, 0.85);
    desertRose(-48.2, -12.6, 1.1); desertRose(-55.5, -14.5, 0.95); desertRose(-50.2, -16.8, 1.0);
    desertRose(-46.0, -9.5, 0.8); desertRose(24.5, -16.5, 0.9); desertRose(28.5, -9.8, 0.85);
    desertRose(46.0, -14.0, 0.9); desertRose(53.5, -16.0, 1.0);

    // cucumber tree (tall, swollen stem) in the alien garden — set D
    const cucumberTree = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const stem = new T.Mesh(new T.CylinderGeometry(0.35 * sc, 0.55 * sc, 5.2 * sc, 9), roseM);
      stem.position.y = 2.6 * sc; stem.castShadow = true; g.add(stem);
      const top = new T.Mesh(new T.SphereGeometry(1.1 * sc, 12, 9), canopy);
      top.scale.set(1, 0.5, 1); top.position.y = 5.6 * sc; top.castShadow = true; g.add(top);
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    cucumberTree(-56.5, -15.5, 1.0); cucumberTree(-47.5, -17.5, 0.9);

    // white cubic stone houses (Socotran village)
    const house = (x: number, z: number, ry: number, sc = 1) => {
      const g = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(3.4 * sc, 2.4 * sc, 3.0 * sc), white);
      body.position.y = 1.2 * sc; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.BoxGeometry(3.7 * sc, 0.22 * sc, 3.3 * sc), stone);
      roof.position.y = 2.5 * sc; roof.castShadow = true; g.add(roof);
      const door = new T.Mesh(new T.BoxGeometry(0.9 * sc, 1.5 * sc, 0.12 * sc), woodDark);
      door.position.set(0, 0.75 * sc, 1.53 * sc); g.add(door);
      const win = new T.Mesh(new T.BoxGeometry(0.7 * sc, 0.7 * sc, 0.1 * sc), woodDark);
      win.position.set(1.1 * sc, 1.5 * sc, 1.53 * sc); g.add(win);
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
    };
    // SET A backdrop
    house(10.5, -27, -0.3, 0.95); house(-9.5, -26, 0.4, 0.9);
    // SET B backdrop
    house(-35, -24, 0.3, 0.95); house(-17, -25.5, -0.2, 0.9); house(-27, -30, 0.1, 1.05);
    // SET C backdrop
    house(19.5, -22, 0.2, 0.95); house(33, -24, -0.3, 0.9);
    // SET D backdrop
    house(-58, -25, 0.25, 1.05); house(-46, -26.5, -0.2, 0.95);
    // SET E backdrop
    house(52.5, -21, -0.15, 1.05); house(44.5, -22.5, 0.3, 0.9);

    // ================= SET A: the giant tree's yard =================
    {
      const g = new T.Group();
      // pale stone yard circle
      const yard = new T.Mesh(new T.CircleGeometry(7.5, 24), stone);
      yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.012, -13); yard.receiveShadow = true; g.add(yard);
      // flat rocks + stepping stones from the duo to the tree
      for (let i = 0; i < 5; i++) {
        const st = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, 0.05, 10), stone);
        st.position.set(-0.8 + (i % 2) * 1.4, 0.025, -9.5 + i * 2.1); st.receiveShadow = true; g.add(st);
      }
      // the red wound on the giant trunk: a glossy red scar patch
      const wound = new T.Mesh(new T.BoxGeometry(0.5, 1.1, 0.12), lam2(null, "#a31212", { rough: 1 }));
      wound.position.set(TREE_POS[0] - 0.4, 2.4, TREE_POS[2] + 1.15); g.add(wound);
      const wound2 = new T.Mesh(new T.BoxGeometry(0.3, 0.7, 0.12), lam2(null, "#c81e1e", { rough: 1 }));
      wound2.position.set(TREE_POS[0] + 0.45, 2.1, TREE_POS[2] + 1.1); g.add(wound2);
      // red resin streaks running down the trunk base
      for (const dx of [-0.4, 0.1, 0.5]) {
        const streak = new T.Mesh(new T.BoxGeometry(0.09, 1.6, 0.06), lam2(null, "#8f0f0f", { rough: 1 }));
        streak.position.set(TREE_POS[0] + dx, 1.1, TREE_POS[2] + 1.18); g.add(streak);
      }
      this.group.add(g);
    }

    // ================= SET B: trek path over the plateau =================
    {
      for (let i = 0; i < 9; i++) {
        const seg = new T.Mesh(new T.BoxGeometry(2.0, 0.03, 4.4), stone);
        seg.position.set(-27.6 + Math.sin(i * 0.7) * 0.8, 0.015, 6 - i * 4.6);
        seg.rotation.y = Math.sin(i * 0.7) * 0.18; seg.receiveShadow = true; this.group.add(seg);
      }
      // dry-stone wall runs along the path
      for (let i = 0; i < 8; i++) {
        const st = new T.Mesh(new T.BoxGeometry(1.1, 0.5, 0.6), stone);
        st.position.set(-31.5 + (i % 2) * 0.4, 0.25, 4 - i * 3.4); st.rotation.y = (r() - 0.5) * 0.2; this.group.add(st);
      }
    }

    // ================= SET C: the bleeding tree's clearing =================
    {
      const g = new T.Group();
      const yard = new T.Mesh(new T.CircleGeometry(6.0, 22), stone);
      yard.rotation.x = -Math.PI / 2; yard.position.set(SAP_POS[0], 0.011, SAP_POS[2] + 2); yard.receiveShadow = true; g.add(yard);
      // the fresh cut on this trunk + red streaks
      const wound = new T.Mesh(new T.BoxGeometry(0.45, 1.0, 0.12), lam2(null, "#a31212", { rough: 1 }));
      wound.position.set(SAP_POS[0] - 0.4, 2.3, SAP_POS[2] + 0.85); g.add(wound);
      for (const dx of [-0.4, 0.15]) {
        const streak = new T.Mesh(new T.BoxGeometry(0.09, 1.4, 0.06), lam2(null, "#8f0f0f", { rough: 1 }));
        streak.position.set(SAP_POS[0] + dx, 1.0, SAP_POS[2] + 0.88); g.add(streak);
      }
      // flat rock work-table with resin jars (small red pots)
      const table = new T.Mesh(new T.BoxGeometry(2.2, 0.5, 1.2), stone);
      table.position.set(SAP_POS[0] + 2.6, 0.25, SAP_POS[2] + 2.2); table.castShadow = true; g.add(table);
      for (let i = 0; i < 3; i++) {
        const pot = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.34, 8), lam2(null, "#a31212", { rough: 1 }));
        pot.position.set(SAP_POS[0] + 2.0 + i * 0.6, 0.67, SAP_POS[2] + 2.2); g.add(pot);
      }
      this.group.add(g);
    }

    // ================= SET D: the alien garden =================
    {
      const cg = new T.Mesh(new T.CircleGeometry(11, 26), sandM);
      cg.rotation.x = -Math.PI / 2; cg.position.set(-52, 0.012, -13); cg.receiveShadow = true; this.group.add(cg);
      // sandy drifts + scattered pale stones
      for (let i = 0; i < 12; i++) {
        const st = new T.Mesh(new T.SphereGeometry(0.3 + (i % 3) * 0.16, 9, 7), stone);
        st.position.set(-60 + i * 1.6, 0.1, -18 + (i % 4) * 2.4); this.group.add(st);
      }
    }

    // ================= SET E: the cliff over the turquoise sea =================
    {
      // cliff ledge: flat-topped rock slab the trio stand on
      const ledge = new T.Mesh(new T.BoxGeometry(16, 2.2, 10), cliffM);
      ledge.position.set(49, -1.1, -14); ledge.receiveShadow = true; this.group.add(ledge);
      // the drop: a sheer face below the ledge
      const face = new T.Mesh(new T.BoxGeometry(18, 7, 1.2), cliffM);
      face.position.set(49, -4.5, -19.5); this.group.add(face);
      // white sand beach far below
      const beach = new T.Mesh(new T.PlaneGeometry(120, 8), sandM);
      beach.rotation.x = -Math.PI / 2; beach.position.set(49, -7.4, -24); this.group.add(beach);
      // turquoise sea
      this.sea = new T.Mesh(new T.PlaneGeometry(400, 220), seaM);
      this.sea.rotation.x = -Math.PI / 2; this.sea.position.set(49, -7.2, -140); this.sea.receiveShadow = true;
      this.group.add(this.sea);
      // foam puffs drifting along the shoreline
      this.addPuff(40, -6.6, -27, 3.0, 0.5, "#ffffff", 11, 0.25);
      this.addPuff(49, -6.6, -27.5, 3.4, 0.5, "#ffffff", 47, 0.22);
      this.addPuff(58, -6.6, -27, 3.0, 0.5, "#ffffff", 83, 0.28);
      // gulls riding the wind over the sea
      const gullMat = new T.MeshBasicMaterial({ color: "#ffffff", fog: false });
      for (let i = 0; i < 3; i++) {
        const gm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), gullMat);
        gm.scale.set(1, 1, 0.25); gm.rotation.x = Math.PI / 2;
        this.group.add(gm);
        this.gulls.push({ s: gm, cx: 49 + (i - 1) * 6, cy: 6 + i * 1.5, cz: -26 - i * 4, r: 3 + i, ph: i * 2.1, sp: 0.5 + i * 0.15 });
      }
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

    // drifting dust motes around the camera (points in a local box)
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
    // warm bounce over the giant tree (shots 1 + 7), cool fill elsewhere
    if (id === 1 || id === 7) { this.bounce.position.set(TREE_POS[0], 1.5, TREE_POS[2] + 2.2); this.bounce.intensity = 14; this.bounce.color.set("#ffd9a0"); }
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
    for (const gl of this.gulls) {
      const a = tt * gl.sp + gl.ph;
      gl.s.position.set(gl.cx + Math.cos(a) * gl.r, gl.cy + Math.sin(a * 0.7) * 0.8, gl.cz + Math.sin(a) * gl.r * 0.5);
      gl.s.rotation.y = -a;
    }
    // gentle sea shimmer: the sea plane breathes with the swell
    this.sea.position.y = -7.2 + Math.sin(tt * 0.9) * 0.12;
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
