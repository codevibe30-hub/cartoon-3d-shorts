// Goa Jomblang as one three.js scene for the
// Jomblang short — the SAMPLE style
// (mromidev/claude-animated-shorts): a GIANT
// collapsed sinkhole in bright green karst hills —
// a round shaft ±22 units deep with layered rock
// walls, an ancient forest trapped on its floor,
// and one brilliant column of sunlight ("cahaya
// surga") falling straight from the mouth to a
// glowing pool on the floor, dust motes dancing
// inside it. Six stage sets along X: A the rim
// hook, B the wide doline, C the rope rig (winch +
// A-frame + the single rope), D the ancient forest
// floor, E the look-up shaft, F the beam floor.
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, HOLE_A, HOLE_B, HOLE_C, BEAM_POS } from "./story";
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

// karst grassland: bright greens, limestone flecks,
// dry patches — the hills around the doline
const grassTex = () => ctex("karstHD", 512, 512, (g, r) => {
  g.fillStyle = "#69913c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 42; i++) {
    g.fillStyle = ["#5b8434", "#77a347", "#527a2e", "#82ab52"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 16 + r() * 46, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { // pale limestone patches
    g.fillStyle = ["#b9bfa4", "#aab39a", "#c6cbb2"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 34, 7 + r() * 20, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 380; i++) {
    g.fillStyle = `rgba(60,80,30,${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 3, 2.5);
  }
  for (let i = 0; i < 140; i++) {
    g.fillStyle = `rgba(226,238,190,${0.2 + r() * 0.35})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// the cave floor: dark humus, moss and wet stone
const floorTex = () => ctex("cavefloorHD", 512, 512, (g, r) => {
  g.fillStyle = "#4c4a38"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#413f30", "#59543e", "#3a382b", "#665f45"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 64, 11 + r() * 38, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 34; i++) { // mossy green patches
    g.fillStyle = ["#4d7038", "#5d8142", "#42622f"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 32, 7 + r() * 20, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 240; i++) {
    g.fillStyle = `rgba(200,205,170,${0.12 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// irregular cave cliff: mottled blotches + streaks,
// NO ashlar courses (the stoneHD blocks read as a
// brick wall on the big shaft cylinders)
const cliffTex = (key: string, base: string, cols: string[]) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = cols[(r() * cols.length) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 90, 14 + r() * 60, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { // vertical rain streaks
    g.fillStyle = `rgba(40,32,22,${0.05 + r() * 0.1})`;
    g.fillRect(r() * 512, r() * 300, 3 + r() * 9, 90 + r() * 220);
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() < 0.6 ? `rgba(30,24,16,${0.12 + r() * 0.25})` : `rgba(235,226,205,${0.1 + r() * 0.22})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const moteTex = () => ctex("moteDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,246,214,1)"); gr.addColorStop(0.7, "rgba(240,226,170,0.7)"); gr.addColorStop(1, "rgba(240,226,170,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
// soft radial glow for the light pool + sky mouth
const glowTex = () => ctex("glowDisc", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 6, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.5, "rgba(255,240,190,0.55)"); gr.addColorStop(1, "rgba(255,240,190,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type Bird = { s: T.Mesh; cx: number; cy: number; cz: number; r: number; ph: number; sp: number };
type Beam = { mats: T.Material[]; kind: "rim" | "floor" | "mouth" };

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
  private beams: Beam[] = [];
  private beamMatsA: T.Material[] = [];   // set A rim beam (shot 1: strong)
  private beamMatsF: T.Material[] = [];   // set F floor beam (shots 6-7)
  private mouthMats: T.Material[] = [];   // set E sky mouth (shot 5)
  private motePts!: T.Points;
  private motePos!: Float32Array;
  private moteSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const grass = lam2(rep(grassTex(), 42, 42), "#ffffff", { rough: 1 });
    const cfloor = lam2(rep(floorTex(), 10, 10), "#ffffff", { rough: 1 });
    const rockM = lam2(rep(stoneHD("rockHD", ["#8a7f6e", "#7c7263", "#988b78", "#6e6355"]), 3, 2), "#cfc4b2", { rough: 1 });
    const rockDark = lam2(rep(stoneHD("rockDark", ["#5d564c", "#514a41", "#6a6257", "#463f37"]), 3, 2), "#b8b0a2", { rough: 1 });
    const cliffM = lam2(rep(cliffTex("cliffA", "#7d6c52", ["#8a7a5f", "#6e5d45", "#98876a", "#5f5040"]), 3, 2), "#d8cbb6", { rough: 1 });
    const cliffDarkM = lam2(rep(cliffTex("cliffB", "#55483a", ["#5f5344", "#4a3f31", "#6e6151", "#3f3429"]), 3, 2), "#c2b6a4", { rough: 1 });
    const trunkM = lam2(null, "#5a4230", { rough: 1 });
    const trunk2M = lam2(null, "#6d5138", { rough: 1 });
    const leafM = lam2(null, "#3e7d32", { rough: 1 });
    const leaf2M = lam2(null, "#4c9440", { rough: 1 });
    const leafDark = lam2(null, "#2c5c26", { rough: 1 });
    const fernM = lam2(null, "#4f9c46", { rough: 1 });
    const mossM = lam2(null, "#557d3a", { rough: 1 });
    const woodM = lam2(null, "#7a5c38", { rough: 1 });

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

    // surface ground: one huge karst disc; the
    // shafts are cut visually by their dark wall
    // cylinders + floor discs laid over it
    // the disc MUST have real holes cut for the three
    // sinkholes — a solid disc caps the shafts and
    // hides everything below y=0 (round-1 defect)
    const gShape = new T.Shape(); gShape.absarc(0, 0, 430, 0, Math.PI * 2, false);
    for (const [hx, hz, hr] of [[0, -16, 13], [-30, -18, 13.5], [30, -15, 12.5]] as const) {
      const hole = new T.Path(); hole.absarc(hx, -hz, hr, 0, Math.PI * 2, true); gShape.holes.push(hole);
    }
    const gGeo = new T.ShapeGeometry(gShape, 40);
    { const uv = gGeo.attributes.uv as T.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 430) / 860, (uv.getY(i) + 430) / 860); }
    const ground = new T.Mesh(gGeo, grass);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);

    // ---------- the sinkhole builder ----------
    // A shaft at (cx, cz): grassy rim ring sloping
    // to the edge, layered rock wall cylinder down
    // to the floor, the ancient-forest floor disc,
    // fallen boulders, and — when beam=true — the
    // cahaya surga column + its glowing pool.
    const beamMats = (store: T.Material[]) => {
      const side = new T.MeshBasicMaterial({ color: "#fff3c4", transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, fog: false });
      const core = new T.MeshBasicMaterial({ color: "#fffbe8", transparent: true, opacity: 0.30, depthWrite: false, side: T.DoubleSide, fog: false });
      store.push(side, core);
      return { side, core };
    };
    const sinkhole = (cx: number, cz: number, rad: number, beamStore: T.Material[] | null, floorForest: boolean) => {
      // rim apron: a grass ring sloping gently down
      // toward the edge (a cone frustum, open)
      const apron = new T.Mesh(new T.CylinderGeometry(rad + 2.5, rad - 0.5, 2.2, 36, 1, true), grass);
      apron.position.set(cx, -1.1, cz);
      apron.material.side = T.DoubleSide;
      this.group.add(apron);
      // jagged rim rocks around the lip
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + cx;
        const rk = new T.Mesh(new T.DodecahedronGeometry(0.5 + (i % 3) * 0.22, 0), i % 2 ? rockM : rockDark);
        rk.position.set(cx + Math.cos(a) * (rad + 3.4), 0.25, cz + Math.sin(a) * (rad + 3.4));
        rk.rotation.set(i * 1.3, i * 2.1, i * 0.7);
        rk.castShadow = true;
        // keep the near-centre of the lip clear of
        // the actor spots (actors stand z > cz+rad-1)
        if (Math.abs(rk.position.x - cx) < 3.4 && rk.position.z > cz + rad - 2.5) rk.visible = false;
        this.group.add(rk);
      }
      // the shaft wall: layered rock, darker with
      // depth (vertex-ish trick: two stacked bands)
      const wallMatT = (cliffM as T.MeshLambertMaterial).clone(); wallMatT.side = T.BackSide;
      const wallTop = new T.Mesh(new T.CylinderGeometry(rad, rad * 0.94, 8, 36, 1, true), wallMatT);
      wallTop.position.set(cx, -4, cz);
      this.group.add(wallTop);
      const wallMatB = (cliffDarkM as T.MeshLambertMaterial).clone(); wallMatB.side = T.BackSide;
      const wallBot = new T.Mesh(new T.CylinderGeometry(rad * 0.94, rad * 0.88, 14.5, 36, 1, true), wallMatB);
      wallBot.position.set(cx, -15.2, cz);
      this.group.add(wallBot);
      // ledges jutting from the wall
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + cx * 0.7 + 0.9;
        const led = new T.Mesh(new T.DodecahedronGeometry(0.9 + (i % 3) * 0.35, 0), cliffDarkM);
        led.position.set(cx + Math.cos(a) * (rad - 0.8), -5 - i * 2.3, cz + Math.sin(a) * (rad - 0.8));
        led.scale.y = 0.55;
        this.group.add(led);
      }
      // the floor: humus disc + the trapped forest
      const fl = new T.Mesh(new T.CircleGeometry(rad * 0.92, 30), cfloor);
      fl.rotation.x = -Math.PI / 2; fl.position.set(cx, -21.9, cz); fl.receiveShadow = true;
      this.group.add(fl);
      if (floorForest) {
        for (let i = 0; i < 8; i++) {
          const a = i * 2.6 + cx;
          const tx = cx + Math.cos(a) * (rad * 0.55), tz = cz + Math.sin(a) * (rad * 0.55);
          const c = new T.Mesh(new T.IcosahedronGeometry(1.5 + (i % 3) * 0.5, 1), i % 2 ? leafDark : leafM);
          c.position.set(tx, -19.6 + (i % 3) * 0.4, tz);
          c.scale.y = 1.25;
          this.group.add(c);
          const tr = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 2.6, 6), trunkM);
          tr.position.set(tx, -20.8, tz);
          this.group.add(tr);
        }
      }
      // fallen boulders on the floor
      for (let i = 0; i < 4; i++) {
        const a = i * 1.9 + cx * 1.3;
        const b = new T.Mesh(new T.DodecahedronGeometry(0.7 + (i % 2) * 0.4, 0), rockDark);
        b.position.set(cx + Math.cos(a) * rad * 0.6, -21.5, cz + Math.sin(a) * rad * 0.6);
        this.group.add(b);
      }
      // THE BEAM: two nested additive cylinders
      // from the mouth to the floor + the pool glow
      if (beamStore) {
        const { side, core } = beamMats(beamStore);
        const outer = new T.Mesh(new T.CylinderGeometry(rad * 0.30, rad * 0.42, 22.5, 24, 1, true), side);
        outer.position.set(cx, -10.8, cz);
        this.group.add(outer);
        const inner = new T.Mesh(new T.CylinderGeometry(rad * 0.16, rad * 0.24, 22.5, 20, 1, true), core);
        inner.position.set(cx, -10.8, cz);
        this.group.add(inner);
        const poolG = new T.Mesh(new T.CircleGeometry(rad * 0.46, 24),
          new T.MeshBasicMaterial({ map: glowTex(), transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
        poolG.rotation.x = -Math.PI / 2; poolG.position.set(cx, -21.8, cz);
        this.group.add(poolG);
        beamStore.push(poolG.material as T.Material);
      }
    };

    sinkhole(HOLE_A[0], HOLE_A[2], 10.5, this.beamMatsA, true);   // set A — the hook
    sinkhole(HOLE_B[0], HOLE_B[2], 12, null, true);               // set B — wide doline
    sinkhole(HOLE_C[0], HOLE_C[2], 10, null, true);               // set C — the rig

    // ---------- floor sets (D, E, F) ----------
    // At floor level: a humus disc, an encircling
    // dark rock wall ring, ancient trees + giant
    // ferns; E adds the bright sky mouth far above,
    // F adds the beam column + pool at BEAM_POS.
    const floorSet = (cx: number, cz: number, kind: "forest" | "mouth" | "beam") => {
      const rad = 17;
      const fl = new T.Mesh(new T.CircleGeometry(rad, 36), cfloor);
      fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0, cz); fl.receiveShadow = true;
      this.group.add(fl);
      const wallMatD = (cliffDarkM as T.MeshLambertMaterial).clone(); wallMatD.side = T.BackSide;
      const wall = new T.Mesh(new T.CylinderGeometry(rad, rad * 1.04, 30, 36, 1, true), wallMatD);
      wall.position.set(cx, 13, cz);
      this.group.add(wall);
      const wallMatU = (cliffM as T.MeshLambertMaterial).clone(); wallMatU.side = T.BackSide;
      const wallUp = new T.Mesh(new T.CylinderGeometry(rad * 0.8, rad, 8, 36, 1, true), wallMatU);
      wallUp.position.set(cx, 30, cz);
      this.group.add(wallUp);
      // ancient trees: thick mossy trunks, layered
      // crowns, buttress roots — kept out of the
      // actor corridor (|x-cx| < 5 at z > cz+6)
      const treeAt = (tx: number, tz: number, sc: number) => {
        const g = new T.Group();
        const trunk = new T.Mesh(new T.CylinderGeometry(0.34 * sc, 0.6 * sc, 8.5 * sc, 7), (tx * 7) % 2 ? trunkM : trunk2M);
        trunk.position.y = 4.25 * sc; trunk.castShadow = true; g.add(trunk);
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + tx;
          const fin = new T.Mesh(new T.BoxGeometry(0.16 * sc, 1.6 * sc, 1.2 * sc), trunkM);
          fin.position.set(Math.cos(a) * 0.6 * sc, 0.75 * sc, Math.sin(a) * 0.6 * sc);
          fin.rotation.y = -a;
          g.add(fin);
        }
        const crowns: [number, number, number, number][] = [
          [0, 9.4, 0, 3.2], [-2.0, 8.4, 0.5, 2.3], [2.1, 8.7, -0.4, 2.5], [0.5, 10.6, 0.8, 2.2],
        ];
        crowns.forEach(([ox, oy, oz, rr], ci) => {
          const c = new T.Mesh(new T.IcosahedronGeometry(rr * sc, 1), ci % 3 === 0 ? leafDark : ci % 3 === 1 ? leafM : leaf2M);
          c.position.set(ox * sc, oy * sc, oz * sc);
          c.scale.y = 0.75;
          c.castShadow = true;
          g.add(c);
        });
        g.position.set(tx, 0, tz);
        this.group.add(g);
      };
      treeAt(cx - 9.5, cz - 6, 1.15); treeAt(cx + 10, cz - 7, 1.0);
      treeAt(cx - 7.5, cz - 13, 0.9); treeAt(cx + 8, cz - 14.5, 1.1);
      treeAt(cx - 13, cz + 2, 0.95); treeAt(cx + 13.5, cz + 1, 1.05);
      // giant ferns + mossy boulders scattered wide
      // of the actor spots
      const fernGeo = new T.IcosahedronGeometry(0.6, 1);
      for (let i = 0; i < 14; i++) {
        const a = i * 1.71 + cx;
        const tx = cx + Math.cos(a) * (6.5 + (i % 4) * 1.8), tz = cz - 2 - (i % 5) * 2.4;
        if (Math.abs(tx - cx) < 4.6 && tz > cz - 8) continue;
        const b = new T.Mesh(fernGeo, i % 3 ? fernM : mossM);
        b.position.set(tx, 0.34, tz);
        b.scale.set(1 + (i % 3) * 0.4, 0.7 + (i % 2) * 0.3, 1 + (i % 4) * 0.3);
        b.castShadow = true;
        this.group.add(b);
      }
      for (let i = 0; i < 5; i++) {
        const a = i * 2.5 + cx * 0.9;
        const b = new T.Mesh(new T.DodecahedronGeometry(0.8 + (i % 2) * 0.45, 0), i % 2 ? cliffM : cliffDarkM);
        b.position.set(cx + Math.cos(a) * 11, 0.4, cz + Math.sin(a) * 11 - 3);
        b.scale.y = 0.7;
        b.castShadow = true;
        this.group.add(b);
      }
      if (kind === "mouth") {
        // the sky mouth far above: a brilliant disc
        // + a soft glow cone widening downward
        const disc = new T.Mesh(new T.CircleGeometry(6.4, 28),
          new T.MeshBasicMaterial({ color: "#eaf6ff", fog: false, transparent: true, opacity: 0.95 }));
        disc.rotation.x = Math.PI / 2; disc.position.set(cx, 26.5, cz);
        this.group.add(disc);
        this.mouthMats.push(disc.material as T.Material);
        const glow = new T.Mesh(new T.CylinderGeometry(6.2, 10.5, 26, 24, 1, true),
          new T.MeshBasicMaterial({ color: "#fff3c4", transparent: true, opacity: 0.10, depthWrite: false, side: T.DoubleSide, fog: false }));
        glow.position.set(cx, 13.5, cz);
        this.group.add(glow);
        this.mouthMats.push(glow.material as T.Material);
      }
      if (kind === "beam") {
        const { side, core } = beamMats(this.beamMatsF);
        const outer = new T.Mesh(new T.CylinderGeometry(3.1, 4.4, 27, 24, 1, true), side);
        outer.position.set(BEAM_POS[0], 13.2, BEAM_POS[2]);
        this.group.add(outer);
        const inner = new T.Mesh(new T.CylinderGeometry(1.7, 2.5, 27, 20, 1, true), core);
        inner.position.set(BEAM_POS[0], 13.2, BEAM_POS[2]);
        this.group.add(inner);
        const poolG = new T.Mesh(new T.CircleGeometry(4.8, 24),
          new T.MeshBasicMaterial({ map: glowTex(), transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
        poolG.rotation.x = -Math.PI / 2; poolG.position.set(BEAM_POS[0], 0.03, BEAM_POS[2]);
        this.group.add(poolG);
        this.beamMatsF.push(poolG.material as T.Material);
        // a fallen mossy log at the beam's edge
        const log = new T.Mesh(new T.CylinderGeometry(0.36, 0.44, 6.4, 8), trunk2M);
        log.rotation.z = Math.PI / 2; log.rotation.y = 0.3;
        log.position.set(cx - 6.5, 0.4, cz - 4);
        log.castShadow = true;
        this.group.add(log);
      }
    };
    floorSet(60, -14, "forest");   // set D
    floorSet(90, -14, "mouth");    // set E
    floorSet(120, -14, "beam");    // set F

    // ---------- the rig (set C): winch + A-frame + rope ----------
    {
      const drum = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 1.5, 12), woodM);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(30.3, 0.85, -1.2);
      drum.castShadow = true;
      this.group.add(drum);
      for (const dx of [-0.85, 0.85]) {
        const post = new T.Mesh(new T.BoxGeometry(0.18, 1.1, 0.18), woodM);
        post.position.set(30.3 + dx, 0.55, -1.2);
        post.castShadow = true;
        this.group.add(post);
        const crank = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 6), rockDark);
        crank.rotation.x = Math.PI / 2;
        crank.position.set(30.3 + dx, 0.85, -0.75);
        this.group.add(crank);
      }
      // rope wound on the drum
      const coil = new T.Mesh(new T.TorusGeometry(0.44, 0.09, 8, 20), lam2(null, "#c8b088", { rough: 1 }));
      coil.rotation.y = Math.PI / 2;
      coil.position.set(30.3, 0.85, -1.2);
      this.group.add(coil);
      // the A-frame over the edge: two legs + top bar
      for (const sgn of [-1, 1]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 3.4, 8), woodM);
        leg.position.set(31.7 + sgn * 0.85, 1.45, -5.0);
        leg.rotation.z = sgn * 0.42;
        leg.castShadow = true;
        this.group.add(leg);
      }
      const bar = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 2.1, 8), woodM);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(31.7, 2.95, -5.0);
      this.group.add(bar);
      // THE ROPE: from the drum up to the frame top,
      // then straight down the shaft to the floor
      const ropeM = lam2(null, "#d8c096", { rough: 1 });
      const seg = (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => {
        const a = new T.Vector3(ax, ay, az), b = new T.Vector3(bx, by, bz);
        const len = a.distanceTo(b);
        const m = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, len, 6), ropeM);
        m.position.copy(a).lerp(b, 0.5);
        m.lookAt(b); m.rotateX(Math.PI / 2);
        this.group.add(m);
      };
      seg(30.3, 1.25, -1.2, 31.7, 2.95, -5.0);
      seg(31.7, 2.95, -5.0, 31.7, -21.5, -5.6);
    }

    // ---------- surface dressing: karst trees + scrub ----------
    const tree = (x: number, z: number, sc = 1, lean = 0) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.3 * sc, 0.5 * sc, 7 * sc, 7), (x * 7) % 2 ? trunkM : trunk2M);
      trunk.position.y = 3.5 * sc; trunk.rotation.z = lean; trunk.castShadow = true; g.add(trunk);
      const crowns: [number, number, number, number][] = [
        [0, 8.0, 0, 3.1], [-2.0, 7.1, 0.5, 2.3], [2.1, 7.4, -0.4, 2.5], [0.5, 9.1, 0.8, 2.2],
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
    for (let i = 0; i < 14; i++) {
      const tx = -64 + i * 15 + (r() - 0.5) * 5;
      if ([0, -30, 30].some((hx) => Math.abs(tx - hx) < 15)) continue; // keep the holes' rims clear
      tree(tx, -30 - r() * 4, 1.2 + r() * 0.5, (r() - 0.5) * 0.05);
    }
    tree(-14, -6, 0.9, 0.05); tree(15, -7, 0.85, -0.05);
    tree(-46, -4, 0.9, 0.04); tree(46, -5, 0.9, -0.04);
    tree(14, 6, 0.8, 0.06); tree(-16, 7, 0.85, -0.05);
    // scrub bushes on the surface, clear of paths
    const bushGeo = new T.IcosahedronGeometry(0.55, 1);
    for (let i = 0; i < 46; i++) {
      const tx = -70 + r() * 150, tz = -8 - r() * 14;
      if ([0, -30, 30].some((hx) => Math.abs(tx - hx) < 13.5)) continue;
      const b = new T.Mesh(bushGeo, i % 3 ? fernM : leaf2M);
      b.position.set(tx, 0.3, tz);
      b.scale.set(0.8 + r() * 0.6, 0.55 + r() * 0.35, 0.8 + r() * 0.6);
      b.castShadow = true;
      this.group.add(b);
    }

    // MIST: soft puffs pooling on the cave floors
    // (sets A floor far below, F beam floor) and a
    // breath of vapour at the shaft mouths
    this.addPuff(HOLE_A[0] - 3, -20.4, HOLE_A[2] + 2, 7.5, 1.6, "#ffffff", 11, 0.05);
    this.addPuff(HOLE_A[0] + 3.5, -20.8, HOLE_A[2] - 2, 6.0, 1.3, "#ffffff", 47, 0.06);
    this.addPuff(BEAM_POS[0] - 4.5, 0.7, BEAM_POS[2] + 3, 5.2, 1.1, "#ffffff", 23, 0.055);
    this.addPuff(BEAM_POS[0] + 4.8, 0.6, BEAM_POS[2] - 1, 4.4, 0.9, "#ffffff", 71, 0.065);
    this.addPuff(60 - 5, 0.6, -14 + 3, 4.6, 1.0, "#ffffff", 37, 0.06);
    this.addPuff(90 + 5, 0.6, -14 + 2, 4.8, 1.0, "#ffffff", 53, 0.06);

    // birds crossing the surface sky
    const birdMat = new T.MeshBasicMaterial({ color: "#33402e", fog: false });
    for (let i = 0; i < 4; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -20 + (i - 1.5) * 18, cy: 13 + i * 1.5, cz: -38 - i * 4, r: 4 + i, ph: i * 1.7, sp: 0.55 + i * 0.13 });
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

    // dust motes drifting in the light (points in
    // a local box around the camera — they read as
    // the beam's dancing dust in the cave shots)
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
    // bright daylight fill on the surface; inside
    // the cave the bounce drops so the beam reads
    const inCave = id >= 4;
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4);
    this.bounce.intensity = inCave ? 5 : 12;
    this.bounce.color.set(inCave ? "#e8f2d8" : "#f2f7e2");

    // ---- beam life: the cahaya surga breathes ----
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    const flick = 0.92 + 0.08 * Math.sin(tt * 1.7) * Math.sin(tt * 0.6 + 2);
    const setBeam = (mats: T.Material[], k: number) => {
      mats.forEach((m, i) => { (m as T.MeshBasicMaterial).opacity = (i === 0 ? 0.16 : i === 1 ? 0.30 : 0.85) * k * flick; });
    };
    setBeam(this.beamMatsA, id === 1 ? 1 : 0.55);
    // set F: full blaze in shot 6; in shot 7 it
    // thins away as its few minutes run out
    setBeam(this.beamMatsF, id === 7 ? Math.max(0.12, 1 - 0.85 * smooth(clamp01((u - 0.15) / 0.8))) : 1);
    // set E mouth: brightens as the sun slides over
    this.mouthMats.forEach((m, i) => { (m as T.MeshBasicMaterial).opacity = (i === 0 ? 0.95 : 0.10 + 0.14 * smooth(u)) * (id === 5 ? 1 : 0.8); });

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
