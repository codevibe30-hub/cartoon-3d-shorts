// Shanay-Timpishka as one three.js scene for the
// Sungai Mendidih short — the SAMPLE style
// (mromidev/claude-animated-shorts): a wide river
// channel STEAMING hard through bright green
// rainforest — turquoise-brown water boiling with
// bubble patches, white steam columns billowing up
// along the whole reach, layered jungle walls on
// the far bank, kapok crowns overhead, ferns and
// rocks on the near bank, and one dark cracked-rock
// vent jetting spring water into the flow — six
// stage sets, one per shot group, spread along the
// river; every camera looks roughly -Z and the
// cast sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, VENT_POS } from "./story";
import { ctex, rep, rng, cloudHD, water, stoneHD } from "./paint";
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

// jungle floor: leaf-litter greens and browns,
// fallen-leaf speckles, mossy patches
const jungleTex = () => ctex("jungleHD", 512, 512, (g, r) => {
  g.fillStyle = "#5d6b35"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 42; i++) {
    g.fillStyle = ["#52602e", "#6a7a3c", "#4c5c2a", "#66743a"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 16 + r() * 46, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 30; i++) { // mossy bright patches
    g.fillStyle = ["#7d9b47", "#8fae52", "#75913f"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 12 + r() * 36, 8 + r() * 22, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 420; i++) { // fallen leaves
    g.fillStyle = `rgba(122,94,44,${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 3.5, 2.5);
  }
  for (let i = 0; i < 150; i++) {
    g.fillStyle = `rgba(210,226,160,${0.2 + r() * 0.35})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// wet bank sand and mud at the water's edge
const sandTex = () => ctex("bankHD", 512, 512, (g, r) => {
  g.fillStyle = "#b39b6d"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 36; i++) {
    g.fillStyle = ["#a58c5e", "#c0aa7c", "#97804f"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 70, 12 + r() * 40, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 380; i++) {
    g.fillStyle = `rgba(80,62,34,${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(240,230,200,${0.25 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// the dark river bed under the clear hot water
const bedTex = () => ctex("bedHD", 512, 512, (g, r) => {
  g.fillStyle = "#46685a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#3c5c4e", "#527a68", "#35503f", "#5d8672"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 16 + r() * 60, 10 + r() * 34, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 200; i++) { // pale mineral flecks
    g.fillStyle = `rgba(214,226,196,${0.2 + r() * 0.35})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// a thin sheet of spring water jetting down the
// vent rock: bright streaks on transparency
const streamTex = () => ctex("streamHD", 128, 256, (g, r) => {
  g.clearRect(0, 0, 128, 256);
  for (let i = 0; i < 15; i++) {
    const x = 6 + r() * 116, w = 2 + r() * 5;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(230,250,255,0.95)");
    gr.addColorStop(1, "rgba(190,235,250,0.55)");
    g.fillStyle = gr;
    g.fillRect(x, 0, w, 256);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`;
    g.fillRect(r() * 128, r() * 256, 2.5, 5 + r() * 9);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteTex = () => ctex("moteDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(250,240,205,1)"); gr.addColorStop(0.7, "rgba(235,220,170,0.7)"); gr.addColorStop(1, "rgba(235,220,170,0)");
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
  private poolTexs: THREE.Texture[] = [];
  private streamTexs: THREE.Texture[] = [];
  private motePts!: T.Points;
  private motePos!: Float32Array;
  private moteSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(777);
    const jungle = lam2(rep(jungleTex(), 40, 40), "#ffffff", { rough: 1 });
    const sand = lam2(rep(sandTex(), 30, 2), "#ffffff", { rough: 1 });
    const bed = lam2(rep(bedTex(), 24, 4), "#ffffff", { rough: 1 });
    const rockM = lam2(rep(stoneHD("rockHD", ["#8a7f6e", "#7c7263", "#988b78", "#6e6355"]), 1, 1), "#cfc4b2", { rough: 1 });
    const rockDark = lam2(rep(stoneHD("rockDark", ["#5d564c", "#514a41", "#6a6257", "#463f37"]), 1, 1), "#b8b0a2", { rough: 1 });
    const trunkM = lam2(null, "#5a4230", { rough: 1 });
    const trunk2M = lam2(null, "#6d5138", { rough: 1 });
    const leafM = lam2(null, "#3e7d32", { rough: 1 });
    const leaf2M = lam2(null, "#4c9440", { rough: 1 });
    const leafDark = lam2(null, "#2c5c26", { rough: 1 });
    const fernM = lam2(null, "#4f9c46", { rough: 1 });
    const SETS = [0, -26, 26, 52, 78, 104];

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

    // ground: one huge jungle-floor disc under
    // everything; the river channel is laid over it
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), jungle);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);

    // ---- THE BOILING RIVER: one long steaming
    // channel per set — dark bed below, bright
    // hot water on top (its texture flows in
    // update), pale bubble patches where the boil
    // is hardest, sand banks near and far ----
    for (const cx of SETS) {
      const bedM = new T.Mesh(new T.PlaneGeometry(38, 9.6), bed);
      bedM.rotation.x = -Math.PI / 2; bedM.position.set(cx, -0.06, -13.2);
      this.group.add(bedM);
      const wt = rep(water(), 16, 3);
      wt.wrapS = wt.wrapT = T.RepeatWrapping;
      this.poolTexs.push(wt);
      const wsurf = new T.Mesh(new T.PlaneGeometry(38, 9.0),
        twoTone(new T.MeshLambertMaterial({ map: wt, color: "#37b3c9", transparent: true, opacity: 0.82 })));
      wsurf.rotation.x = -Math.PI / 2; wsurf.position.set(cx, 0.02, -13.2); wsurf.receiveShadow = true;
      this.group.add(wsurf);
      // the boil patches: pale foam discs churning
      for (let i = 0; i < 4; i++) {
        const bt = rep(water(), 3, 3);
        bt.wrapS = bt.wrapT = T.RepeatWrapping;
        this.poolTexs.push(bt);
        const bp = new T.Mesh(new T.CircleGeometry(1.1 + (i % 3) * 0.4, 14),
          twoTone(new T.MeshLambertMaterial({ map: bt, color: "#cfeef2", transparent: true, opacity: 0.8 })));
        bp.rotation.x = -Math.PI / 2;
        bp.position.set(cx - 7.5 + i * 4.6 + (i % 2) * 1.2, 0.045, -11.2 - (i % 3) * 1.3);
        this.group.add(bp);
      }
      // near + far sand banks
      const nb = new T.Mesh(new T.PlaneGeometry(38, 3.1), sand);
      nb.rotation.x = -Math.PI / 2; nb.position.set(cx, 0.012, -7.15); nb.receiveShadow = true;
      this.group.add(nb);
      const fb = new T.Mesh(new T.PlaneGeometry(38, 3.4), sand);
      fb.rotation.x = -Math.PI / 2; fb.position.set(cx, 0.012, -19.3); fb.receiveShadow = true;
      this.group.add(fb);
      // bank rocks poking at the waterline
      for (let i = 0; i < 5; i++) {
        const rk = new T.Mesh(new T.DodecahedronGeometry(0.32 + ((i * 7) % 3) * 0.16, 0), i % 2 ? rockM : rockDark);
        rk.position.set(cx - 13 + i * 6.4, 0.14, -9.35 + (i % 2) * 0.3);
        rk.rotation.set(i * 1.3, i * 2.1, i * 0.7);
        rk.castShadow = true;
        this.group.add(rk);
      }
    }

    // ---- the side puddle at the hero bend (set A):
    // a shallow milky pool where the punchline egg
    // cooks — sand rim + pale hot water ----
    {
      const rimD = new T.Mesh(new T.CircleGeometry(1.0, 18), sand);
      rimD.rotation.x = -Math.PI / 2; rimD.position.set(0.2, 0.014, -7.4); rimD.receiveShadow = true;
      this.group.add(rimD);
      const pt = rep(water(), 2, 2);
      pt.wrapS = pt.wrapT = T.RepeatWrapping;
      this.poolTexs.push(pt);
      const pw = new T.Mesh(new T.CircleGeometry(0.82, 18),
        twoTone(new T.MeshLambertMaterial({ map: pt, color: "#a8d8ce", transparent: true, opacity: 0.85 })));
      pw.rotation.x = -Math.PI / 2; pw.position.set(0.2, 0.03, -7.4);
      this.group.add(pw);
    }

    // ---- the vent cliff (set E): stacked dark
    // rocks in the bank at the waterline, a crack
    // jetting spring water down into the river ----
    {
      // irregular boulders, NOT boxes — box geometry
      // + the ashlar stone texture read as a brick
      // wall in round 1; chunky dodecahedra read as
      // cracked river rock
      const cliff: [number, number, number, number][] = [
        // dx, dy, dz, radius
        [-1.6, 0.55, 0, 1.15], [0.2, 0.8, 0, 1.35], [1.8, 0.5, 0, 1.05],
        [-0.8, 1.65, -0.2, 1.0], [0.9, 1.8, -0.2, 1.05], [0, 2.55, -0.3, 0.9],
      ];
      cliff.forEach(([dx, dy, dz, rr], ci) => {
        const m = new T.Mesh(new T.DodecahedronGeometry(rr, 0), rockDark);
        m.position.set(VENT_POS[0] + dx, dy, VENT_POS[2] + dz);
        m.rotation.set(ci * 1.1, ci * 2.3, ci * 0.6);
        m.scale.y = 0.82;
        m.castShadow = true; m.receiveShadow = true;
        this.group.add(m);
      });
      // the jet: a bright sheet pouring from the
      // crack into the river (flows in update)
      const st = streamTex();
      st.wrapS = st.wrapT = T.RepeatWrapping;
      this.streamTexs.push(st);
      const jet = new T.Mesh(new T.PlaneGeometry(0.85, 1.9),
        new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
      jet.position.set(VENT_POS[0], 1.05, VENT_POS[2] + 1.05);
      jet.rotation.x = 0.22;
      this.group.add(jet);
      // the churning inflow pool at its foot
      const pt = rep(water(), 3, 3);
      pt.wrapS = pt.wrapT = T.RepeatWrapping;
      this.poolTexs.push(pt);
      const ip = new T.Mesh(new T.CircleGeometry(1.25, 16),
        twoTone(new T.MeshLambertMaterial({ map: pt, color: "#d6f2f4", transparent: true, opacity: 0.8 })));
      ip.rotation.x = -Math.PI / 2; ip.position.set(VENT_POS[0], 0.05, VENT_POS[2] + 1.5);
      this.group.add(ip);
    }

    // ---- the jungle: kapok giants along the far
    // bank, layered canopy crowns, buttress trunks;
    // nearer framing trees kept OUT of the camera
    // corridors (|x - set| >= 9.5 at z > -10) ----
    const tree = (x: number, z: number, sc = 1, lean = 0) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.32 * sc, 0.55 * sc, 7.5 * sc, 7), (x * 7) % 2 ? trunkM : trunk2M);
      trunk.position.y = 3.75 * sc; trunk.rotation.z = lean; trunk.castShadow = true; g.add(trunk);
      // buttress fins at the base
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + x;
        const fin = new T.Mesh(new T.BoxGeometry(0.16 * sc, 1.5 * sc, 1.1 * sc), trunkM);
        fin.position.set(Math.cos(a) * 0.55 * sc, 0.7 * sc, Math.sin(a) * 0.55 * sc);
        fin.rotation.y = -a;
        g.add(fin);
      }
      const crowns: [number, number, number, number][] = [
        [0, 8.6, 0, 3.4], [-2.2, 7.6, 0.6, 2.5], [2.3, 7.9, -0.5, 2.7], [0.6, 9.8, 0.9, 2.4], [-1.1, 9.3, -1.0, 2.1],
      ];
      crowns.forEach(([ox, oy, oz, rr], ci) => {
        const c = new T.Mesh(new T.IcosahedronGeometry(rr * sc, 1), ci % 3 === 0 ? leafDark : ci % 3 === 1 ? leafM : leaf2M);
        c.position.set(ox * sc, oy * sc, oz * sc);
        c.scale.y = 0.72;
        c.castShadow = true;
        g.add(c);
      });
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    for (let i = 0; i < 16; i++) {
      const tx = -52 + i * 13.5 + (r() - 0.5) * 5;
      tree(tx, -26 - r() * 3, 1.3 + r() * 0.5, (r() - 0.5) * 0.05);
    }
    // THE JUNGLE WALL: a continuous mass of canopy
    // crowns closing the horizon behind the far
    // bank — round 1's sparse lone trunks left a
    // flat empty plain to a white horizon; this
    // overlapping double row reads as unbroken
    // rainforest from every set
    {
      const wallMats = [leafDark, leafM, leaf2M];
      for (let x = -74; x < 190; x += 6.8) {
        const c = new T.Mesh(new T.IcosahedronGeometry(4.6 + r() * 2.2, 1), wallMats[(x * 7) % 3 === 0 ? 0 : (x * 7) % 3 === 1 ? 1 : 2]);
        c.position.set(x + (r() - 0.5) * 2, 4.6 + r() * 1.8, -30 - r() * 2);
        c.scale.y = 0.78;
        this.group.add(c);
      }
      for (let x = -70; x < 190; x += 8.5) {
        const c = new T.Mesh(new T.IcosahedronGeometry(5.5 + r() * 2.6, 1), wallMats[(x * 3) % 3 === 0 ? 2 : (x * 3) % 3 === 1 ? 0 : 1]);
        c.position.set(x + 3 + (r() - 0.5) * 2, 5.6 + r() * 2.2, -37 - r() * 3);
        c.scale.y = 0.8;
        this.group.add(c);
      }
    }
    for (const cx of SETS) { // framing giants at the set edges, kept back
      tree(cx - 12, -11, 0.85, 0.04); tree(cx + 12.5, -11.5, 0.8, -0.05);
      tree(cx - 13, 3.5, 0.8, 0.06); tree(cx + 13.5, 4.5, 0.85, -0.04);
    }
    // a fallen log on the far bank (set B) and a
    // leaning palm-like cecropia at set D
    {
      const log = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, 7.5, 8), trunk2M);
      log.rotation.z = Math.PI / 2; log.rotation.y = 0.25;
      log.position.set(-27, 0.36, -19.2); log.castShadow = true;
      this.group.add(log);
      tree(61.5, -19.5, 0.8, 0.16);
    }
    // ferns + bushes along the near bank (kept
    // clear of the actor spots and corridors)
    const fernGeo = new T.IcosahedronGeometry(0.55, 1);
    for (let i = 0; i < 90; i++) {
      const tx = -58 + r() * 220, tz = -6.6 - r() * 2.2;
      if (SETS.some((cx) => Math.abs(tx - cx) < 5.6)) continue;
      const b = new T.Mesh(fernGeo, i % 3 ? fernM : leaf2M);
      b.position.set(tx, 0.3, tz);
      b.scale.set(0.8 + r() * 0.6, 0.55 + r() * 0.35, 0.8 + r() * 0.6);
      b.castShadow = true;
      this.group.add(b);
    }
    for (let i = 0; i < 40; i++) { // far-bank undergrowth
      const tx = -58 + r() * 220, tz = -20.5 - r() * 2;
      const b = new T.Mesh(fernGeo, i % 3 ? leafDark : fernM);
      b.position.set(tx, 0.32, tz);
      b.scale.set(0.9 + r() * 0.7, 0.6 + r() * 0.4, 0.9 + r() * 0.7);
      this.group.add(b);
    }

    // STEAM: thick columns billowing off the whole
    // boiling reach — the anomaly itself, moving
    // since frame 0 (bigger + denser than a normal
    // hot pool: this river BOILS)
    for (const cx of SETS) {
      this.addPuff(cx - 3, 1.3, -13.5, 8.2, 3.6, "#ffffff", 11 + cx, 0.045);
      this.addPuff(cx + 4.2, 1.1, -12.4, 6.4, 3.0, "#ffffff", 47 + cx, 0.055);
      this.addPuff(cx + 0.5, 1.5, -14.6, 7.2, 3.2, "#ffffff", 83 + cx, 0.04);
      this.addPuff(cx - 1.5, 0.8, -15.2, 5.6, 2.2, "#ffffff", 31 + cx, 0.05);
    }
    this.addPuff(0, 1.7, -15.8, 10.0, 4.4, "#ffffff", 7, 0.038);
    this.addPuff(VENT_POS[0], 0.9, VENT_POS[2] + 1.4, 3.6, 2.0, "#ffffff", 29, 0.06);
    this.addPuff(0.2, 0.35, -7.4, 1.5, 0.9, "#ffffff", 61, 0.07);

    // birds bursting over the river valley
    const birdMat = new T.MeshBasicMaterial({ color: "#33402e", fog: false });
    for (let i = 0; i < 4; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: 14 + (i - 1.5) * 16, cy: 10 + i * 1.4, cz: -34 - i * 4, r: 4 + i, ph: i * 1.7, sp: 0.55 + i * 0.13 });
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

    // drifting motes in the sun shafts (points in
    // a local box around the camera)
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
    // bright jungle daylight fill everywhere
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4); this.bounce.intensity = 12; this.bounce.color.set("#f2f7e2");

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
      (pf.s.material as T.SpriteMaterial).opacity = 0.5 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
    }
    // the hot water flows: the river surface runs
    // along +X, the boil patches churn in place,
    // the vent jet pours DOWNWARD
    for (const pt of this.poolTexs) pt.offset.set((tt * 0.02) % 1, (tt * 0.006) % 1);
    for (const st of this.streamTexs) st.offset.set(0, -((tt * 0.55) % 1));
    this.motePts.position.set(cam.position.x, 0, cam.position.z - 6);
    {
      const pos = this.motePos, dt = 1 / FPS;
      for (let i = 0; i < this.moteSpd.length; i++) {
        pos[i * 3 + 1] -= this.moteSpd[i] * dt;
        pos[i * 3] += Math.sin(tt * 1.1 + i) * 0.008;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 24;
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
