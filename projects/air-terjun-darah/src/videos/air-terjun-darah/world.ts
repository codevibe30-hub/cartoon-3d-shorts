// Blood Falls as one three.js scene for the
// Darah short — the SAMPLE style
// (mromidev/claude-animated-shorts): a GIANT white
// glacier face in bright Antarctic sun with a
// blood-RED waterfall bursting from a dark crack,
// crashing onto a red-stained frozen lake; an ice
// valley to trek, a close crack where the brine is
// sampled, a blue ice cave holding the trapped
// ancient lake with its glowing microbes, and a
// white snowfield where the rust is proven live.
// Five stage sets along X: A the falls hook (also
// the closing set), B the valley, C the crack,
// D the under-ice lake (shots 3 + 5), E the rust
// demo. Every camera looks roughly -Z and the
// cast sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, FALLS_A, CRACK_C, LAKE_D, MOUND_POS } from "./story";
import { ctex, rep, rng, cloudHD, stoneHD } from "./paint";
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

// Antarctic snowfield: bright white-blue, soft
// drift shading, glitter flecks
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#e9f1f8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = ["#dde9f4", "#f4f9fd", "#d2e2f0", "#e2edf7"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 84, 16 + r() * 48, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(150,180,215,${0.12 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// glacier ice: pale blue-white blotches, crack
// streaks, deep crevasse lines — no rock courses
const iceTex = (key: string, base: string, cols: string[]) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = cols[(r() * cols.length) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 90, 14 + r() * 60, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 22; i++) { // vertical melt streaks
    g.fillStyle = `rgba(120,165,205,${0.08 + r() * 0.14})`;
    g.fillRect(r() * 512, r() * 260, 3 + r() * 8, 100 + r() * 240);
  }
  for (let i = 0; i < 12; i++) { // crevasse cracks
    g.strokeStyle = `rgba(52,96,140,${0.35 + r() * 0.3})`;
    g.lineWidth = 1.5 + r() * 2;
    g.beginPath();
    let x = r() * 512, y = r() * 200;
    g.moveTo(x, y);
    for (let s = 0; s < 5; s++) { x += (r() - 0.5) * 60; y += 40 + r() * 60; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.6 ? `rgba(255,255,255,${0.15 + r() * 0.3})` : `rgba(140,175,215,${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
});
// THE FALLS: vertical brine streaks — rusty orange
// at the crack, deep blood red below; the texture
// SCROLLS downward in update() so the water pours
const fallsTex = () => ctex("fallsHD", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#d85a30");
  gr.addColorStop(0.35, "#b2341e");
  gr.addColorStop(0.75, "#932414");
  gr.addColorStop(1, "#7c1c0f");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 60; i++) { // flow streaks
    const x = r() * 256;
    g.fillStyle = r() < 0.5 ? `rgba(255,170,120,${0.12 + r() * 0.25})` : `rgba(70,10,4,${0.12 + r() * 0.25})`;
    g.fillRect(x, r() * 200, 2 + r() * 5, 140 + r() * 340);
  }
  for (let i = 0; i < 240; i++) { // spray flecks
    g.fillStyle = `rgba(255,205,170,${0.2 + r() * 0.4})`;
    g.fillRect(r() * 256, r() * 512, 2, 3);
  }
});
// cave ice: SMALL low-contrast blotches — the
// big iceTex ellipses read as stacked plates on
// the cave ring wall
const caveTex = () => ctex("caveHD", 512, 512, (g, r) => {
  g.fillStyle = "#5f83a8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) {
    g.fillStyle = ["#587aa0", "#678cb2", "#54749c", "#6e92b6"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 6 + r() * 20, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 30; i++) { // vertical drip streaks
    g.fillStyle = `rgba(210,230,248,${0.05 + r() * 0.1})`;
    g.fillRect(r() * 512, r() * 260, 2 + r() * 5, 110 + r() * 240);
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() < 0.6 ? `rgba(230,242,252,${0.1 + r() * 0.22})` : `rgba(30,52,78,${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
});
// radial red fan: the stained pool / rust bloom
const fanTex = () => ctex("fanHD", 256, 256, (g, r) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 126);
  gr.addColorStop(0, "rgba(168,36,18,0.96)");
  gr.addColorStop(0.45, "rgba(150,32,16,0.78)");
  gr.addColorStop(0.8, "rgba(140,30,15,0.32)");
  gr.addColorStop(1, "rgba(140,30,15,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { // splatter fingers
    g.strokeStyle = `rgba(150,32,16,${0.25 + r() * 0.3})`;
    g.lineWidth = 2 + r() * 4;
    const a = r() * Math.PI * 2;
    g.beginPath(); g.moveTo(128, 128);
    g.lineTo(128 + Math.cos(a) * (70 + r() * 55), 128 + Math.sin(a) * (70 + r() * 55)); g.stroke();
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteTex = () => ctex("moteDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(235,245,255,0.7)"); gr.addColorStop(1, "rgba(235,245,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Bird = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xdfe8ee, 40, 520);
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
  private fallsMaps: { map: T.Texture; spd: number }[] = [];
  private poolMats: T.Material[] = [];   // the red pool shimmer (sets A + C)
  private stain!: T.Mesh;                // set E rust bloom (grows in shot 6)
  private microbes!: T.Points;           // set D glowing microbe motes
  private motePts!: T.Points;
  private motePos!: Float32Array;
  private moteSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(777);
    const snow = lam2(rep(snowTex(), 42, 42), "#ffffff", { rough: 1 });
    const snowCave = lam2(rep(snowTex(), 10, 10), "#b9d2ea", { rough: 1 });
    const iceM = lam2(rep(iceTex("iceA", "#dcebf6", ["#cfe2f2", "#e8f3fb", "#bcd6ee", "#d5e7f5"]), 2, 2), "#ffffff", { rough: 1 });
    const iceM2 = lam2(rep(iceTex("iceB", "#cfe0f0", ["#bfd4ea", "#dcebf7", "#aecbe8", "#cbdef0"]), 2, 2), "#f2f7fc", { rough: 1 });
    const iceDarkM = lam2(rep(caveTex(), 3, 2), "#cfe0f2", { rough: 1 });
    const rockM = lam2(rep(stoneHD("rockBlue", ["#8a97a5", "#7c8a99", "#99a5b2", "#6e7d8c"]), 3, 2), "#cfd8e0", { rough: 1 });
    const icePaleM = lam2(null, "#d9ecfa", { rough: 1 });
    const iceClearM = lam2(null, "#a9cdec", { rough: 1 });
    const darkM = lam2(null, "#16222e", { rough: 1 });
    const tentM = lam2(null, "#e86a17", { rough: 1 });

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
    this.bounce = new T.PointLight(0xeaf4ff, 0.3, 30, 1.6);
    this.group.add(this.bounce);

    // the snowfield: one huge bright disc under
    // everything (the cave set D floor sits on it,
    // hidden by its own ring wall)
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), snow);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);

    // ---------- the glacier face builder ----------
    // A wall of layered ice blocks at (cx, cz)
    // with a dark crack near the top and — when
    // fallsK > 0 — the red cascade pouring out of
    // it onto a stained red fan on the frozen lake.
    const fallsBase = fallsTex();
    const fan = fanTex();
    const glacierFace = (cx: number, cz: number, w: number, h: number, fallsK: number) => {
      // main slab + jittered side blocks
      const slab = new T.Mesh(new T.BoxGeometry(w, h, 5), iceM);
      slab.position.set(cx, h / 2, cz - 2.5);
      slab.castShadow = true; slab.receiveShadow = true;
      this.group.add(slab);
      for (let i = 0; i < 4; i++) {
        const bw = 4 + (i % 3) * 2.2, bh = h * (0.45 + (i % 2) * 0.3);
        const b = new T.Mesh(new T.BoxGeometry(bw, bh, 3.4), i % 2 ? iceM2 : iceM);
        b.position.set(cx + (i < 2 ? -1 : 1) * (w / 2 + bw / 2 - 0.6), bh / 2, cz - 1.7 + (i % 2) * 0.5);
        b.rotation.y = (i % 2 ? -1 : 1) * 0.05;
        b.castShadow = true;
        this.group.add(b);
      }
      // a snow cap along the top edge
      const cap = new T.Mesh(new T.BoxGeometry(w + 1.5, 0.9, 6), snow);
      cap.position.set(cx, h + 0.3, cz - 2.5);
      this.group.add(cap);
      // icicles hanging off the cap + ledges
      for (let i = 0; i < 9; i++) {
        const ix = cx - w / 2 + 1.5 + i * (w - 3) / 8;
        const ic = new T.Mesh(new T.ConeGeometry(0.16 + (i % 3) * 0.07, 0.9 + (i % 4) * 0.35, 6), i % 2 ? icePaleM : iceClearM);
        ic.rotation.x = Math.PI;
        ic.position.set(ix, h - 0.4 - (i % 4) * 0.18, cz + 0.15);
        this.group.add(ic);
      }
      if (fallsK <= 0) return;
      const crackY = h * 0.74, fallsH = h * 0.78, fallsW = 3.9 * fallsK;
      // THE CRACK: a dark recess the water bursts from
      const crack = new T.Mesh(new T.BoxGeometry(fallsW * 0.7, 1.7, 0.8), darkM);
      crack.position.set(cx, crackY + 0.5, cz - 0.1);
      this.group.add(crack);
      // icicle teeth flanking the crack mouth
      for (const sgn of [-1, 1]) {
        const ic = new T.Mesh(new T.ConeGeometry(0.15, 1.0, 6), icePaleM);
        ic.rotation.x = Math.PI;
        ic.position.set(cx + sgn * (fallsW / 2 + 0.55), crackY + 0.7, cz + 0.3);
        this.group.add(ic);
      }
      // THE FALLS: two nested scrolling sheets
      const mkSheet = (wd: number, z: number, op: number, spd: number, repY: number) => {
        const m = fallsBase.clone();
        m.repeat.set(1, repY); m.needsUpdate = true;
        const mat = new T.MeshBasicMaterial({ map: m, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, fog: false });
        const sheet = new T.Mesh(new T.PlaneGeometry(wd, fallsH, 1, 1), mat);
        sheet.position.set(cx, crackY - fallsH / 2 + 0.25, z);
        sheet.rotation.x = 0.05;
        this.group.add(sheet);
        this.fallsMaps.push({ map: m, spd });
      };
      mkSheet(fallsW, cz + 0.42, 0.92, 0.85, 1);
      mkSheet(fallsW * 0.62, cz + 0.62, 0.95, 1.25, 1);
      // the red fan + pool where it lands
      const poolMat = new T.MeshBasicMaterial({ map: fan, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
      const poolM = new T.Mesh(new T.CircleGeometry(4.6 * fallsK + 1.2, 26), poolMat);
      poolM.rotation.x = -Math.PI / 2;
      poolM.scale.set(1.3, 0.85, 1);
      poolM.position.set(cx, 0.04, cz + 2.6);
      this.group.add(poolM);
      this.poolMats.push(poolMat);
      const coreMat = new T.MeshBasicMaterial({ map: fan, transparent: true, opacity: 0.9, depthWrite: false, fog: false });
      const core = new T.Mesh(new T.CircleGeometry(1.9 * fallsK + 0.5, 20), coreMat);
      core.rotation.x = -Math.PI / 2;
      core.scale.set(1.2, 0.7, 1);
      core.position.set(cx, 0.06, cz + 2.1);
      this.group.add(core);
      this.poolMats.push(coreMat);
      // red-stained streaks frozen on the face
      // below the crack (the old flows)
      for (let i = 0; i < 3; i++) {
        const sm = fallsBase.clone(); sm.needsUpdate = true;
        const st = new T.Mesh(new T.PlaneGeometry(0.5 + i * 0.2, fallsH * 0.5),
          new T.MeshBasicMaterial({ map: sm, transparent: true, opacity: 0.35, depthWrite: false, fog: false }));
        st.position.set(cx + (i - 1) * fallsW * 0.75, crackY - fallsH * 0.28, cz + 0.28);
        this.group.add(st);
      }
    };

    glacierFace(FALLS_A[0], FALLS_A[2], 36, 15.5, 1.0);   // set A — the hook falls
    glacierFace(CRACK_C[0], CRACK_C[2], 24, 10.5, 0.5);   // set C — the crack close-up

    // ---------- set B: the ice valley ----------
    {
      // the glacier tongue far ahead: a huge
      // sloping ice wedge with a thin red streak
      const tongue = new T.Mesh(new T.BoxGeometry(38, 8.5, 12), iceM2);
      tongue.position.set(-30, 3.1, -36);
      tongue.rotation.x = 0.16;
      tongue.castShadow = true;
      this.group.add(tongue);
      const sm = fallsBase.clone(); sm.needsUpdate = true;
      const streak = new T.Mesh(new T.PlaneGeometry(2.8, 5.5),
        new T.MeshBasicMaterial({ map: sm, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
      streak.position.set(-30, 3.2, -29.8);
      streak.rotation.x = 0.16;
      this.group.add(streak);
      const streakPool = new T.Mesh(new T.CircleGeometry(3.4, 18),
        new T.MeshBasicMaterial({ map: fanTex(), transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
      streakPool.rotation.x = -Math.PI / 2;
      streakPool.scale.set(1.3, 0.6, 1);
      streakPool.position.set(-30, 0.04, -27.5);
      this.group.add(streakPool);
      // snowy mountains ringing the valley
      const mtn = (x: number, z: number, s: number, m: T.Material) => {
        const c = new T.Mesh(new T.ConeGeometry(9 * s, 13 * s, 7), m);
        c.position.set(x, 6 * s, z);
        c.castShadow = true;
        this.group.add(c);
        const tip = new T.Mesh(new T.ConeGeometry(3.6 * s, 5 * s, 7), snow);
        tip.position.set(x, 10.6 * s, z);
        this.group.add(tip);
      };
      mtn(-58, -38, 1.35, iceM2); mtn(-4, -41, 1.6, iceM); mtn(-84, -28, 0.9, iceM2); mtn(22, -40, 1.1, iceM);
      // the expedition tent, off the trek path
      const tent = new T.Mesh(new T.ConeGeometry(1.9, 1.7, 4), tentM);
      tent.position.set(-38.5, 0.85, -10);
      tent.rotation.y = Math.PI / 4;
      tent.scale.set(1.25, 1, 0.9);
      tent.castShadow = true;
      this.group.add(tent);
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 6), darkM);
      pole.position.set(-36.6, 1.3, -10);
      this.group.add(pole);
      const flag = new T.Mesh(new T.PlaneGeometry(0.85, 0.5), new T.MeshBasicMaterial({ color: "#d23c2a", side: T.DoubleSide, fog: false }));
      flag.position.set(-36.2, 2.35, -10);
      this.group.add(flag);
    }

    // ---------- set D: the under-ice lake cave ----------
    {
      const cx = LAKE_D[0], cz = LAKE_D[2], rad = 17;
      const fl = new T.Mesh(new T.CircleGeometry(rad, 36), snowCave);
      fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0.01, cz); fl.receiveShadow = true;
      this.group.add(fl);
      const wallMatD = (iceDarkM as T.MeshLambertMaterial).clone(); wallMatD.side = T.BackSide;
      const wall = new T.Mesh(new T.CylinderGeometry(rad, rad * 1.05, 15, 36, 1, true), wallMatD);
      wall.position.set(cx, 7, cz);
      this.group.add(wall);
      const ceil = new T.Mesh(new T.CircleGeometry(rad, 36), iceDarkM);
      ceil.rotation.x = Math.PI / 2; ceil.position.set(cx, 14.2, cz);
      this.group.add(ceil);
      // icicles hanging from the cave roof
      for (let i = 0; i < 14; i++) {
        const a = i * 2.35 + cx;
        const ix = cx + Math.cos(a) * (4 + (i % 5) * 2.4), iz = cz + Math.sin(a) * (4 + (i % 5) * 2.4);
        if (Math.abs(ix - cx) < 4 && iz > cz + 4) continue;
        const ic = new T.Mesh(new T.ConeGeometry(0.22 + (i % 3) * 0.1, 1.6 + (i % 4) * 0.6, 6), i % 2 ? icePaleM : iceClearM);
        ic.rotation.x = Math.PI;
        ic.position.set(ix, 13.2 - (i % 4) * 0.3, iz);
        this.group.add(ic);
      }
      // THE TRAPPED LAKE: a dark red brine pool
      const lakeMat = new T.MeshBasicMaterial({ map: fanTex(), transparent: true, opacity: 0.97, depthWrite: false, fog: false });
      const lake = new T.Mesh(new T.CircleGeometry(9.2, 30), lakeMat);
      lake.rotation.x = -Math.PI / 2;
      lake.scale.set(1.15, 0.8, 1);
      lake.position.set(cx, 0.05, cz + 3.0);
      this.group.add(lake);
      this.poolMats.push(lakeMat);
      // broken shore ice around the pool
      for (let i = 0; i < 8; i++) {
        const a = i * 2.2 + 0.6;
        const b = new T.Mesh(new T.DodecahedronGeometry(0.55 + (i % 3) * 0.25, 0), i % 2 ? icePaleM : iceClearM);
        b.position.set(cx + Math.cos(a) * 9.9, 0.25, cz + 3.0 + Math.sin(a) * 6.9);
        b.scale.y = 0.55;
        b.castShadow = true;
        this.group.add(b);
      }
      // the microbes: a cloud of glowing motes
      // swirling slowly in the brine (rotated in
      // update around the pool centre)
      const N = 300;
      const pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * 7.2;
        pos[i * 3] = Math.cos(a) * rr * 1.15;
        pos[i * 3 + 1] = 0.25 + r() * 1.1;
        pos[i * 3 + 2] = Math.sin(a) * rr * 0.72;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pos, 3));
      const mat = new T.PointsMaterial({ color: 0xc4ff9e, size: 0.17, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
      this.microbes = new T.Points(geo, mat);
      this.microbes.position.set(cx, 0, cz + 3.0);
      this.microbes.frustumCulled = false;
      this.group.add(this.microbes);
    }

    // ---------- set E: the rust demo snowfield ----------
    {
      // the pure-white snow mound the sample is
      // poured onto
      const mound = new T.Mesh(new T.SphereGeometry(3.1, 20, 14), snow);
      mound.scale.set(1.15, 0.42, 0.8);
      mound.position.set(MOUND_POS[0], 0, MOUND_POS[2]);
      mound.receiveShadow = true;
      this.group.add(mound);
      // THE STAIN: a red fan disc on the snow in
      // front of the mound — scale 0 until shot 6
      // pours it alive (animated in update)
      const stainMat = new T.MeshBasicMaterial({ map: fanTex(), transparent: true, opacity: 0.96, depthWrite: false, fog: false });
      this.stain = new T.Mesh(new T.CircleGeometry(1, 22), stainMat);
      this.stain.rotation.x = -Math.PI / 2;
      this.stain.scale.set(0.001, 0.001, 0.001);
      this.stain.position.set(MOUND_POS[0], 0.05, MOUND_POS[2] + 3.6);
      this.group.add(this.stain);
      // a sample crate + spare jars by the mound
      const crate = new T.Mesh(new T.BoxGeometry(1.1, 0.7, 0.8), lam2(null, "#7a5c38", { rough: 1 }));
      crate.position.set(MOUND_POS[0] - 3.4, 0.35, MOUND_POS[2] + 1.6);
      crate.castShadow = true;
      this.group.add(crate);
    }

    // ---------- scattered dressing: drifts + ice boulders ----------
    // hand-placed clear of every actor corridor
    // (actor zones sit |x-cx| < 4.5, z -1..-7 of
    // each set centre)
    const drift = (x: number, z: number, s: number) => {
      const d = new T.Mesh(new T.SphereGeometry(1.6, 14, 10), snow);
      d.scale.set(s, s * 0.3, s * 0.7);
      d.position.set(x, 0, z);
      d.receiveShadow = true;
      this.group.add(d);
    };
    const boulder = (x: number, z: number, s: number, m: T.Material) => {
      const b = new T.Mesh(new T.DodecahedronGeometry(s, 0), m);
      b.position.set(x, s * 0.4, z);
      b.rotation.set(x * 1.3, z * 2.1, x * 0.7);
      b.scale.y = 0.75;
      b.castShadow = true;
      this.group.add(b);
    };
    for (const cx of [0, -30, 30, 90]) {
      drift(cx - 8.5, -6, 1.6); drift(cx + 9, -9, 2.0); drift(cx - 11, -13, 2.4);
      drift(cx + 12, -4, 1.3); drift(cx + 6.5, -13.5, 1.5); drift(cx - 6.8, -11, 1.2);
      boulder(cx - 9.5, -12, 0.8, iceClearM); boulder(cx + 10.5, -7, 0.65, icePaleM);
      boulder(cx + 13, -13, 1.0, rockM); boulder(cx - 13.5, -5, 0.7, iceClearM);
    }
    // cave set dressing stays inside its ring
    boulder(LAKE_D[0] - 12, LAKE_D[2] - 8, 1.1, iceDarkM); boulder(LAKE_D[0] + 12.5, LAKE_D[2] - 6, 0.9, iceDarkM);

    // SPRAY: soft puffs bursting at the falls
    // base + a breath of vapour at the crack set
    this.addPuff(FALLS_A[0] - 2.2, 0.9, FALLS_A[2] + 3.4, 5.6, 1.5, "#f7d3c2", 11, 0.07);
    this.addPuff(FALLS_A[0] + 2.6, 0.7, FALLS_A[2] + 4.2, 4.6, 1.1, "#ffffff", 47, 0.08);
    this.addPuff(CRACK_C[0] + 1.4, 0.6, CRACK_C[2] + 3.6, 3.2, 0.8, "#f7d3c2", 23, 0.075);
    this.addPuff(-30 - 5, 0.6, -14 + 3, 4.6, 1.0, "#ffffff", 37, 0.06);
    this.addPuff(90 + 5, 0.6, -14 + 2, 4.8, 1.0, "#ffffff", 53, 0.06);

    // skuas crossing the bright sky
    const birdMat = new T.MeshBasicMaterial({ color: "#3a3f45", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -20 + (i - 1) * 22, cy: 15 + i * 1.6, cz: -38 - i * 4, r: 4 + i, ph: i * 1.7, sp: 0.55 + i * 0.13 });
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

    // blowing snow (points in a local box around
    // the camera — wind-driven flecks everywhere)
    {
      const N = 380;
      this.motePos = new Float32Array(N * 3);
      this.moteSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.motePos[i * 3] = (r() - 0.5) * 56;
        this.motePos[i * 3 + 1] = r() * 24;
        this.motePos[i * 3 + 2] = (r() - 0.5) * 56;
        this.moteSpd[i] = 0.25 + r() * 0.4;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.motePos, 3));
      const mat = new T.PointsMaterial({ map: moteTex(), size: 0.22, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true });
      this.motePts = new T.Points(geo, mat);
      this.motePts.frustumCulled = false;
      this.group.add(this.motePts);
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
    // bright polar daylight on the surface; inside
    // the ice cave the bounce turns deep blue
    const inCave = id === 3 || id === 5;
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4);
    this.bounce.intensity = inCave ? 6 : 12;
    this.bounce.color.set(inCave ? "#cfe2f7" : "#f2f7e2");

    // ---- the falls pour: scroll the brine sheets ----
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    for (const fm of this.fallsMaps) fm.map.offset.y = -((tt * fm.spd) % 1);
    const flick = 0.93 + 0.07 * Math.sin(tt * 2.3) * Math.sin(tt * 0.7 + 2);
    this.poolMats.forEach((m, i) => { (m as T.MeshBasicMaterial).opacity = (i === 2 ? 0.97 : 0.88 + 0.1 * flick); });
    // ---- the rust bloom: grows live in shot 6 ----
    if (id === 6) {
      const k = smooth(clamp01((u - 0.22) / 0.5));
      const sc2 = 0.25 + 2.1 * k;
      this.stain.scale.set(sc2 * 1.25, sc2 * 0.8, 1);
      (this.stain.material as T.MeshBasicMaterial).opacity = 0.96 * Math.min(1, k * 3);
    } else {
      this.stain.scale.set(0.001, 0.001, 0.001);
    }
    // ---- the microbes swirl in their dark lake ----
    this.microbes.rotation.y = tt * 0.07;
    (this.microbes.material as T.PointsMaterial).opacity = inCave ? 0.65 + 0.3 * Math.sin(tt * 1.8) : 0.85;

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const cl of this.clouds) {
      cl.s.position.x += cl.vx * 0.016;
      if (cl.s.position.x > 230) cl.s.position.x = -230;
    }
    for (const pf of this.puffs) {
      const cyc = (tt * pf.speed + pf.ph * 0.013) % 1;
      pf.s.position.set(pf.bx + Math.sin(tt * 0.7 + pf.ph) * 0.22 * cyc + cyc * 0.7, pf.by + cyc * pf.rise, pf.bz + cyc * 0.4);
      const grow = pf.base * (0.35 + cyc * 1.15);
      pf.s.scale.set(grow, grow * 0.82, 1);
      (pf.s.material as T.SpriteMaterial).opacity = 0.42 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      if (inCave) { bd.s.visible = false; continue; }
      bd.s.visible = true;
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
    }
    this.motePts.position.set(cam.position.x, inCave ? 0 : cam.position.y - 2, cam.position.z - 6);
    {
      const pos = this.motePos, dt = 1 / FPS;
      for (let i = 0; i < this.moteSpd.length; i++) {
        pos[i * 3 + 1] -= this.moteSpd[i] * dt;
        pos[i * 3] += (0.012 + Math.sin(tt * 1.1 + i) * 0.006); // wind push
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 24;
        if (pos[i * 3] > 28) pos[i * 3] = -28;
      }
      (this.motePts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
