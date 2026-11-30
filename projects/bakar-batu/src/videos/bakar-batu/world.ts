// The Papua highlands as one three.js scene for
// the Bakar Batu short — the SAMPLE style
// (mromidev/claude-animated-shorts): a bright green
// mountain valley under a graded blue sky, layered
// clouds, a winding river, round thatched honai
// huts, wavy sweet-potato gardens, wooden fences,
// banana plants, and at its heart the great stone
// fire — river stones glowing orange inside a ring
// of logs — with leaf-lined earth pits beside it.
// Five stage sets, one per shot group, spread
// across the valley; every camera looks roughly -Z
// and the cast sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, FIRE_POS, FIRE2_POS, PIT_A, PIT_POS, FEAST_POS } from "./story";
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

// dense leaf-canopy texture for valley trees
const leafTex = () => ctex("leafHD", 512, 512, (g, r) => {
  g.fillStyle = "#2e6b27"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) {
    g.fillStyle = ["#3a7d33", "#478f3d", "#57a34b", "#265e22"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 6 + r() * 14, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(215,240,170,${0.1 + r() * 0.22})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 9, 3 + r() * 7, r() * 3, 0, 7); g.fill();
  }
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
type Bird = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };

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
  private birds: Bird[] = [];
  private river!: T.Mesh;
  private pollen!: T.Points;
  private pollenPos!: Float32Array;
  private pollenSpd!: Float32Array;
  private glowMats: T.MeshBasicMaterial[] = [];
  private pitACover!: T.Object3D;
  private pitAFood!: T.Object3D;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(777);
    const grass = lam2(rep(grassHD(), 42, 42), "#ffffff", { rough: 1 });
    const grassDark = lam2(rep(grassHD(), 10, 10), "#9db98a", { rough: 1 });
    const dirtM = lam2(rep(stoneHD(), 6, 6), "#c9a87e", { rough: 1 });
    const soilM = lam2(null, "#4a3826", { rough: 1 });
    const wood = lam2(planksHD(), "#a8845c", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#6b4a30", { rx: 1, ry: 1, rough: 1 });
    const thatch = lam2(roofHD("#8a6b4a"), "#b99a6a", { rx: 1, ry: 1, rough: 1 });
    const leaf = lam2(leafTex(), "#ffffff", { rough: 1 });
    const leafPlain = lam2(null, "#3f7d2e", { rough: 1 });
    const leafDark = lam2(null, "#2c5a1f", { rough: 1 });
    const stoneM = lam2(stoneHD(), "#b7ab9c", { rx: 1, ry: 1, rough: 1 });
    const rockM = lam2(null, "#7d7f85", { rough: 1 });
    const ashM = lam2(null, "#9a938a", { rough: 1 });
    const sandM = lam2(null, "#e3d3a8", { rough: 1 });
    const riverM = lam2(rep(water(), 16, 3), "#63b8d8", { rough: 1 });
    const hillM = lam2(rep(grassHD(), 16, 16), "#a8c69a", { rough: 1 });
    const mountM = lam2(rep(stoneHD(), 8, 8), "#93a7b5", { rough: 1 });
    const ubiM = lam2(null, "#c97b2e", { rough: 1 });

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

    // ground: one huge grass disc for the whole valley
    const ground = new T.Mesh(new T.CircleGeometry(420, 48), grass);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    // dirt clearings where the work happens (kept OUT
    // of texture scale surprises: plain tinted stone)
    const clearing = (x: number, z: number, rad: number) => {
      const c = new T.Mesh(new T.CircleGeometry(rad, 24), dirtM);
      c.rotation.x = -Math.PI / 2; c.position.set(x, 0.012, z); c.receiveShadow = true; this.group.add(c);
    };
    clearing(0, -13, 8.5); clearing(26, -11, 6.5); clearing(-52, -12, 7.5); clearing(49, -12.5, 8.5);

    // the winding river far behind the sets: a bright
    // band of water with pale sand banks
    const bank = new T.Mesh(new T.PlaneGeometry(460, 22), sandM);
    bank.rotation.x = -Math.PI / 2; bank.position.set(0, 0.006, -56); this.group.add(bank);
    this.river = new T.Mesh(new T.PlaneGeometry(460, 13), riverM);
    this.river.rotation.x = -Math.PI / 2; this.river.position.set(0, 0.02, -56); this.river.receiveShadow = true;
    this.group.add(this.river);

    // layered green hills, then misty mountains
    const hillGeo = new T.SphereGeometry(1, 18, 12);
    for (let i = 0; i < 11; i++) {
      const h = new T.Mesh(hillGeo, hillM);
      const hx = -260 + i * 52 + (r() - 0.5) * 22, hz = -120 - r() * 55;
      h.position.set(hx, -6 - r() * 4, hz);
      h.scale.set(34 + r() * 26, 15 + r() * 10, 22 + r() * 12);
      this.group.add(h);
    }
    for (let i = 0; i < 5; i++) {
      const m = new T.Mesh(new T.ConeGeometry(55 + r() * 35, 62 + r() * 30, 7), mountM);
      m.position.set(-280 + i * 135 + (r() - 0.5) * 30, 24, -275 - r() * 45);
      m.rotation.y = r() * 3;
      this.group.add(m);
    }

    // canopy tree: trunk + layered leaf spheres
    const canopyTree = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.22 * sc, 0.38 * sc, 3.2 * sc, 8), woodDark);
      trunk.position.y = 1.6 * sc; trunk.castShadow = true; g.add(trunk);
      const top = new T.Mesh(new T.SphereGeometry(2.4 * sc, 16, 12), leaf);
      top.scale.set(1, 0.62, 1); top.position.y = 3.9 * sc; top.castShadow = true; g.add(top);
      const top2 = new T.Mesh(new T.SphereGeometry(1.5 * sc, 14, 10), leaf);
      top2.scale.set(1, 0.6, 1); top2.position.set(1.2 * sc, 3.3 * sc, 0.4 * sc); top2.castShadow = true; g.add(top2);
      const top3 = new T.Mesh(new T.SphereGeometry(1.3 * sc, 14, 10), leaf);
      top3.scale.set(1, 0.6, 1); top3.position.set(-1.3 * sc, 3.2 * sc, -0.3 * sc); top3.castShadow = true; g.add(top3);
      g.position.set(x, 0, z); g.rotation.y = r() * 3;
      this.group.add(g);
    };
    canopyTree(-8.5, -13, 1.1); canopyTree(9.5, -14.5, 0.95); canopyTree(-13, -21, 1.25); canopyTree(14, -23, 1.15);
    canopyTree(-31, -7, 1.0); canopyTree(-20.5, -8.5, 1.15); canopyTree(20.5, -10, 1.1); canopyTree(32, -11.5, 1.0);
    canopyTree(-60, -15, 1.1); canopyTree(-44, -14, 1.05); canopyTree(43.5, -13, 1.0); canopyTree(55.5, -13.5, 1.1);
    for (let i = 0; i < 16; i++) canopyTree(-130 + r() * 260, -30 - r() * 14, 0.9 + r() * 1.1);

    // banana plant: short trunk + a fan of big leaves
    const banana = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * sc, 0.2 * sc, 2.0 * sc, 7), leafDark);
      trunk.position.y = 1.0 * sc; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 6; i++) {
        const lf = new T.Mesh(new T.SphereGeometry(1.15 * sc, 10, 6), leafPlain);
        lf.scale.set(1, 0.07, 0.3);
        const a = (i / 6) * Math.PI * 2;
        lf.position.set(Math.cos(a) * 0.75 * sc, (2.15 + (i % 2) * 0.22) * sc, Math.sin(a) * 0.75 * sc);
        lf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
        lf.castShadow = true; g.add(lf);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    banana(5.5, -19, 1.0); banana(-6.5, -20, 0.9); banana(22.5, -17, 0.95); banana(30, -18.5, 0.85);
    banana(-57, -19, 1.0); banana(-47.5, -20.5, 0.9); banana(44.5, -19.5, 0.95); banana(54, -18, 0.85);

    // honai: round wooden hut with a tall thatched cone roof
    const honai = (x: number, z: number, ry: number, sc = 1) => {
      const g = new T.Group();
      const body = new T.Mesh(new T.CylinderGeometry(1.7 * sc, 1.8 * sc, 1.5 * sc, 12), wood);
      body.position.y = 0.75 * sc; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.35 * sc, 2.3 * sc, 12), thatch);
      roof.position.y = 2.6 * sc; roof.castShadow = true; g.add(roof);
      const door = new T.Mesh(new T.BoxGeometry(0.7 * sc, 1.0 * sc, 0.1 * sc), woodDark);
      door.position.set(0, 0.5 * sc, 1.76 * sc); g.add(door);
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
    };
    honai(10.5, -27, -0.3, 0.95); honai(-9.5, -26, 0.4, 0.9);
    honai(-35, -24, 0.3, 0.95); honai(-17, -25.5, -0.2, 0.9); honai(-27, -30, 0.1, 1.05);
    honai(19.5, -22, 0.2, 0.95); honai(33, -24, -0.3, 0.9);
    honai(-58, -25, 0.25, 1.05); honai(-46, -26.5, -0.2, 0.95);
    honai(41, -24, -0.15, 1.0); honai(57.5, -23, 0.3, 0.9);

    // sweet-potato garden mounds: wavy rows of green
    // mounds flanking the trek path and behind the pit
    const moundGeo = new T.SphereGeometry(1.15, 12, 8);
    const gardenPatch = (cx: number, cz: number, cols: number, rows: number) => {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const m = new T.Mesh(moundGeo, grassDark);
        m.position.set(cx + i * 2.6 + (r() - 0.5) * 0.5, 0.02, cz + j * 2.4 + (r() - 0.5) * 0.5);
        m.scale.set(1, 0.34, 1); m.receiveShadow = true;
        this.group.add(m);
      }
    };
    gardenPatch(-36, -14, 3, 4); gardenPatch(-19, -15, 3, 4);
    gardenPatch(-61, -22, 4, 3); gardenPatch(-45, -23, 3, 3);
    gardenPatch(38, -20, 3, 3); gardenPatch(58, -21, 3, 3);

    // wooden fence posts along the trek path (set B)
    for (const fx of [-30.6, -21.9]) {
      for (let i = 0; i < 8; i++) {
        const post = new T.Mesh(new T.BoxGeometry(0.14, 0.95, 0.14), woodDark);
        post.position.set(fx + Math.sin(i * 0.7) * 0.3, 0.47, 5 - i * 3.2); post.rotation.y = (r() - 0.5) * 0.15;
        this.group.add(post);
      }
      const rail = new T.Mesh(new T.BoxGeometry(0.08, 0.12, 23), woodDark);
      rail.position.set(fx, 0.78, -6); this.group.add(rail);
    }

    // ================= the stone fire (sets A + C) =================
    // A ring of grey stones, crossed logs, and a pile
    // of river stones — several of them GLOWING
    // orange (MeshBasicMaterial, pulsed in update).
    const firePit = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const ash = new T.Mesh(new T.CircleGeometry(1.9 * sc, 20), ashM);
      ash.rotation.x = -Math.PI / 2; ash.position.set(0, 0.02, 0); ash.receiveShadow = true; g.add(ash);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const st = new T.Mesh(new T.SphereGeometry(0.3 * sc, 9, 7), rockM);
        st.position.set(Math.cos(a) * 1.65 * sc, 0.14 * sc, Math.sin(a) * 1.65 * sc);
        st.scale.y = 0.75; st.castShadow = true; g.add(st);
      }
      for (let i = 0; i < 3; i++) {
        const log = new T.Mesh(new T.CylinderGeometry(0.13 * sc, 0.15 * sc, 2.3 * sc, 7), woodDark);
        log.rotation.z = Math.PI / 2; log.rotation.y = i * 1.05;
        log.position.y = 0.22 * sc; log.castShadow = true; g.add(log);
      }
      const pileAt: [number, number, number][] = [[0, 0.42, 0], [-0.45, 0.36, 0.25], [0.45, 0.36, -0.2], [-0.2, 0.38, -0.45], [0.25, 0.62, 0.15], [-0.05, 0.66, -0.1], [0.1, 0.4, 0.5]];
      pileAt.forEach(([px, py, pz], i) => {
        const glow = i % 2 === 0;
        const mat = glow ? new T.MeshBasicMaterial({ color: "#ff7a26" }) : rockM;
        if (glow) this.glowMats.push(mat as T.MeshBasicMaterial);
        const st = new T.Mesh(new T.SphereGeometry(0.3 * sc, 10, 8), mat);
        st.position.set(px * sc, py * sc, pz * sc); st.scale.y = 0.8;
        g.add(st);
      });
      g.position.set(x, 0, z);
      this.group.add(g);
      return g;
    };
    firePit(FIRE_POS[0], FIRE_POS[2], 1.55);
    firePit(FIRE2_POS[0], FIRE2_POS[2], 1.3);
    // spare grey river stones waiting beside each fire
    for (const [sx, sz] of [[3.4, -13.5], [-3.2, -18.5], [29.5, -10.5], [22.8, -15.5]] as [number, number][]) {
      for (let i = 0; i < 4; i++) {
        const st = new T.Mesh(new T.SphereGeometry(0.26 + (i % 2) * 0.08, 9, 7), rockM);
        st.position.set(sx + (r() - 0.5) * 0.7, 0.16, sz + (r() - 0.5) * 0.7);
        st.scale.y = 0.75; st.castShadow = true; this.group.add(st);
      }
    }

    // ================= the earth pits =================
    // A dark soil circle ringed with small stones and
    // lined with big green leaves.
    const earthPit = (x: number, z: number, rad: number) => {
      const g = new T.Group();
      const soil = new T.Mesh(new T.CircleGeometry(rad, 22), soilM);
      soil.rotation.x = -Math.PI / 2; soil.position.y = 0.025; soil.receiveShadow = true; g.add(soil);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2;
        const st = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), rockM);
        st.position.set(Math.cos(a) * (rad + 0.15), 0.09, Math.sin(a) * (rad + 0.15));
        st.scale.y = 0.7; g.add(st);
        const lf = new T.Mesh(new T.SphereGeometry(0.55, 9, 6), leafPlain);
        lf.scale.set(1, 0.16, 0.62);
        lf.position.set(Math.cos(a) * (rad - 0.35), 0.06, Math.sin(a) * (rad - 0.35));
        lf.rotation.y = -a; g.add(lf);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
      return g;
    };
    earthPit(PIT_POS[0], PIT_POS[2], 2.2);
    earthPit(PIT_A[0], PIT_A[2], 1.9);
    // set A pit dressing: a leaf cover mound (shots
    // 1-6: the pit waits covered) and the cooked food
    // inside (shot 7 only) — toggled per shot in
    // update(), since the world is one shared scene.
    {
      const cover = new T.Group();
      const dome = new T.Mesh(new T.SphereGeometry(1.55, 14, 10), leafPlain);
      dome.scale.set(1, 0.34, 1); dome.position.y = 0.1; dome.castShadow = true; cover.add(dome);
      const dome2 = new T.Mesh(new T.SphereGeometry(1.0, 12, 8), leafDark);
      dome2.scale.set(1, 0.3, 1); dome2.position.set(0.3, 0.32, 0.2); cover.add(dome2);
      cover.position.set(PIT_A[0], 0, PIT_A[2]);
      this.group.add(cover);
      this.pitACover = cover;
      const food = new T.Group();
      for (let i = 0; i < 6; i++) {
        const ub = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), ubiM);
        const a = (i / 6) * Math.PI * 2;
        ub.position.set(Math.cos(a) * 0.85, 0.14, Math.sin(a) * 0.85);
        ub.scale.set(1.25, 0.62, 0.8); ub.rotation.y = a; ub.castShadow = true; food.add(ub);
      }
      for (let i = 0; i < 3; i++) {
        const pc = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), leafPlain);
        pc.position.set((i - 1) * 0.7, 0.12, 0.15 - (i % 2) * 0.3);
        pc.scale.set(1.15, 0.55, 0.85); food.add(pc);
      }
      food.position.set(PIT_A[0], 0, PIT_A[2]);
      this.group.add(food);
      this.pitAFood = food;
    }
    // leaf mats + parcel piles beside the set D pit
    for (const [mx, mz] of [[-56.5, -10.5], [-47.5, -10.8]] as [number, number][]) {
      const mat = new T.Mesh(new T.CircleGeometry(1.5, 16), leafDark);
      mat.rotation.x = -Math.PI / 2; mat.position.set(mx, 0.03, mz); mat.receiveShadow = true; this.group.add(mat);
      for (let i = 0; i < 3; i++) {
        const pc = new T.Mesh(new T.SphereGeometry(0.4, 10, 8), leafPlain);
        pc.position.set(mx + (r() - 0.5) * 1.1, 0.16, mz + (r() - 0.5) * 1.1);
        pc.scale.set(1.15, 0.55, 0.85); pc.castShadow = true; this.group.add(pc);
      }
    }

    // ================= SET B: trek path over the valley floor =================
    {
      for (let i = 0; i < 9; i++) {
        const seg = new T.Mesh(new T.BoxGeometry(2.2, 0.03, 4.4), dirtM);
        seg.position.set(-27.6 + Math.sin(i * 0.7) * 0.8, 0.015, 6 - i * 4.6);
        seg.rotation.y = Math.sin(i * 0.7) * 0.18; seg.receiveShadow = true; this.group.add(seg);
      }
    }

    // ================= SET E: the feast ground =================
    {
      // the great leaf mat: a wide woven-green circle
      const mat = new T.Mesh(new T.CircleGeometry(4.6, 26), leafDark);
      mat.rotation.x = -Math.PI / 2; mat.position.set(FEAST_POS[0], 0.03, FEAST_POS[2]); mat.receiveShadow = true; this.group.add(mat);
      const mat2 = new T.Mesh(new T.CircleGeometry(3.4, 22), leafPlain);
      mat2.rotation.x = -Math.PI / 2; mat2.position.set(FEAST_POS[0], 0.045, FEAST_POS[2]); mat2.receiveShadow = true; this.group.add(mat2);
      // parcels + ubi waiting at the mat's far edge
      for (let i = 0; i < 5; i++) {
        const pc = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), i % 2 ? leafPlain : ubiM);
        pc.position.set(FEAST_POS[0] - 2.2 + i * 1.1, 0.16, FEAST_POS[2] - 2.6 + (i % 2) * 0.5);
        pc.scale.set(1.15, 0.55, 0.85); pc.castShadow = true; this.group.add(pc);
      }
      // carved wooden poles at the feast ground corners
      for (const [px, pz] of [[44.2, -17.5], [53.8, -17.5]] as [number, number][]) {
        const pole = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 3.4, 8), woodDark);
        pole.position.set(px, 1.7, pz); pole.castShadow = true; this.group.add(pole);
        const band = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.4, 8), lam2(null, "#c0392b", { rough: 1 }));
        band.position.set(px, 2.9, pz); this.group.add(band);
      }
    }

    // smoke columns over the fires + steam over the pits (sprites)
    this.addPuff(FIRE_POS[0], 2.2, FIRE_POS[2], 2.4, 3.4, "#d8dde2", 11, 0.1);
    this.addPuff(FIRE_POS[0] + 1, 2.6, FIRE_POS[2] - 0.5, 2.0, 3.8, "#c3c9cf", 47, 0.08);
    this.addPuff(FIRE2_POS[0], 2.0, FIRE2_POS[2], 2.0, 3.0, "#d8dde2", 83, 0.11);
    this.addPuff(PIT_POS[0], 0.8, PIT_POS[2], 1.7, 1.7, "#ffffff", 29, 0.16);
    this.addPuff(PIT_A[0], 0.7, PIT_A[2], 1.4, 1.4, "#ffffff", 61, 0.15);

    // birds circling over the valley
    const birdMat = new T.MeshBasicMaterial({ color: "#ffffff", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -26 + (i - 1) * 7, cy: 9 + i * 1.6, cz: -38 - i * 5, r: 4 + i, ph: i * 2.1, sp: 0.5 + i * 0.15 });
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

    // drifting warm dust motes around the camera (points in a local box)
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
    for (let i = 0; i < 20; i++) this.actors.push(new Actor(this.group));
    for (let i = 0; i < 48; i++) this.fxs.push(new Fx(this.group));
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
    // warm fire bounce at the fire sets, soft daylight fill elsewhere
    if (id === 1 || id === 7) { this.bounce.position.set(FIRE_POS[0], 1.5, FIRE_POS[2] + 2.2); this.bounce.intensity = 16; this.bounce.color.set("#ffb066"); }
    else if (id === 3) { this.bounce.position.set(FIRE2_POS[0], 1.5, FIRE2_POS[2] + 2.2); this.bounce.intensity = 16; this.bounce.color.set("#ffb066"); }
    else { this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4); this.bounce.intensity = 12; this.bounce.color.set("#fff2dd"); }
    // the set A pit: covered while it waits (shots
    // 1-6 are staged at other sets, but keep the rule
    // explicit), opened with the food showing in 7
    this.pitACover.visible = id !== 7;
    this.pitAFood.visible = id === 7;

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
      (pf.s.material as T.SpriteMaterial).opacity = 0.42 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
    }
    // the glowing stones breathe with the fire's heat
    this.glowMats.forEach((m, i) => { m.color.setHSL(0.055, 0.95, 0.46 + 0.09 * Math.sin(tt * 6 + i * 1.7)); });
    // the river shimmers as it flows
    this.river.position.y = 0.02 + Math.sin(tt * 0.8) * 0.012;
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
