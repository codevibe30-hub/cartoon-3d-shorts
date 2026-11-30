// The bekantan's mangrove river as one three.js
// scene for the Bekantan short — the SAMPLE style
// (mromidev/claude-animated-shorts): a wide green
// river under a graded tropical sky, layered clouds,
// muddy banks with grass, mangrove trees with prop
// roots and layered canopies, perch branches over
// the bank, a wooden boardwalk and a small jetty —
// six stage sets, one per shot group, spread along
// the river; every camera looks roughly -Z and the
// cast sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, PERCH_A, PERCH_C, PERCH_C2, PERCH_D, PERCH_E } from "./story";
import { ctex, rep, rng, cloudHD, planksHD, water, waterNear, grassHD } from "./paint";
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

// the muddy river bank: wet brown mud with grass
// patches, speckles and root tangles
const bankTex = () => ctex("bankHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a6f45"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#7a5f3a", "#99804f", "#6d5636", "#86703f"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 16 + r() * 46, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 34; i++) { // grass patches
    g.fillStyle = ["#6d8a44", "#7fa050", "#5d7a3a"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 14 + r() * 44, 9 + r() * 26, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(60,44,24,${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
  for (let i = 0; i < 130; i++) {
    g.fillStyle = `rgba(190,220,130,${0.2 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 2, 3);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const leafDotTex = () => ctex("leafDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(214,236,160,1)"); gr.addColorStop(0.7, "rgba(160,200,110,0.7)"); gr.addColorStop(1, "rgba(160,200,110,0)");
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
  private riverTex!: THREE.Texture;
  private riverNearTex!: THREE.Texture;
  private leafPts!: T.Points;
  private leafPos!: Float32Array;
  private leafSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const bank = lam2(rep(bankTex(), 40, 40), "#ffffff", { rough: 1 });
    const grass = lam2(rep(grassHD(), 30, 30), "#cfe0a8", { rough: 1 });
    this.riverTex = rep(water(), 34, 7);
    const river = lam2(this.riverTex, "#6f9a58", { rough: 1 });
    this.riverNearTex = rep(waterNear(), 22, 2);
    const riverNear = lam2(this.riverNearTex, "#8fae72", { rough: 1 });
    const wood = lam2(planksHD(), "#a8845c", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#6b4a30", { rx: 1, ry: 1, rough: 1 });
    const trunkM = lam2(null, "#6b4a30", { rough: 1 });
    const rootM = lam2(null, "#54382a", { rough: 1 });
    const canA = lam2(null, "#3e6b2f", { rough: 1 });
    const canB = lam2(null, "#4d7f38", { rough: 1 });
    const canC = lam2(null, "#5d9142", { rough: 1 });
    const canHi = lam2(null, "#79a94e", { rough: 1 });
    const hillM = lam2(rep(bankTex(), 10, 10), "#7d9455", { rough: 1 });
    const farTreeM = lam2(null, "#33512a", { rough: 1 });
    const whiteM = lam2(null, "#ffffff", { rough: 1 });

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

    // ground: one huge BANK disc under everything,
    // then the RIVER sheet behind the bank line
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), bank);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    const grassStrip = new T.Mesh(new T.PlaneGeometry(380, 10), grass);
    grassStrip.rotation.x = -Math.PI / 2; grassStrip.position.set(8, 0.008, -6); grassStrip.receiveShadow = true;
    this.group.add(grassStrip);
    const riverM = new T.Mesh(new T.PlaneGeometry(420, 72), river);
    riverM.rotation.x = -Math.PI / 2; riverM.position.set(8, 0.015, -49); riverM.receiveShadow = true;
    this.group.add(riverM);
    const riverNearM = new T.Mesh(new T.PlaneGeometry(420, 5), riverNear);
    riverNearM.rotation.x = -Math.PI / 2; riverNearM.position.set(8, 0.028, -15.5); riverNearM.receiveShadow = true;
    this.group.add(riverNearM);
    // the wet mud edge where bank meets water
    const mud = new T.Mesh(new T.PlaneGeometry(420, 2.2), lam2(null, "#6d5636", { rough: 1 }));
    mud.rotation.x = -Math.PI / 2; mud.position.set(8, 0.004, -12.4); mud.receiveShadow = true;
    this.group.add(mud);

    // layered green hills far behind the far bank
    const hillGeo = new T.SphereGeometry(1, 18, 12);
    for (let i = 0; i < 11; i++) {
      const h = new T.Mesh(hillGeo, hillM);
      const hx = -260 + i * 52 + (r() - 0.5) * 22, hz = -150 - r() * 55;
      h.position.set(hx, -6 - r() * 4, hz);
      h.scale.set(36 + r() * 26, 17 + r() * 11, 24 + r() * 12);
      this.group.add(h);
    }
    // the far-bank jungle wall: dark canopy blobs on
    // trunks, one long unbroken line of green
    for (let i = 0; i < 34; i++) {
      const fx = -230 + i * 14 + (r() - 0.5) * 6, fz = -92 - r() * 16, sc = 1.6 + r() * 1.3;
      const tr = new T.Mesh(new T.CylinderGeometry(0.3 * sc, 0.45 * sc, 6 * sc, 7), trunkM);
      tr.position.set(fx, 3 * sc, fz); this.group.add(tr);
      for (let b = 0; b < 3; b++) {
        const blob = new T.Mesh(new T.IcosahedronGeometry(3.4 * sc, 1), b % 2 ? farTreeM : canA);
        blob.position.set(fx + (r() - 0.5) * 4 * sc, (6.4 + b * 1.1) * sc, fz + (r() - 0.5) * 2);
        blob.scale.set(1.25, 0.72, 1);
        this.group.add(blob);
      }
    }

    // ---- a mangrove tree: bent trunk, prop roots,
    // layered canopy, optional perch branch reaching
    // toward the camera at the given height ----
    const canMats = [canA, canB, canC, canHi];
    const mangrove = (x: number, z: number, sc = 1, perch?: { y: number; len: number }) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.34 * sc, 0.55 * sc, 5.6 * sc, 8), trunkM);
      trunk.position.y = 2.8 * sc; trunk.rotation.z = 0.06; trunk.castShadow = true; g.add(trunk);
      for (let i = 0; i < 6; i++) { // prop roots splaying into the mud
        const a = (i / 6) * Math.PI * 2 + r() * 0.5;
        const root = new T.Mesh(new T.CylinderGeometry(0.07 * sc, 0.1 * sc, 1.9 * sc, 6), rootM);
        root.position.set(Math.cos(a) * 0.75 * sc, 0.62 * sc, Math.sin(a) * 0.75 * sc);
        root.rotation.set(Math.sin(a) * 0.65, 0, -Math.cos(a) * 0.65);
        g.add(root);
      }
      const blobs: [number, number, number, number][] = [
        [0, 6.6, 0, 3.6], [-2.2, 5.9, 0.4, 2.7], [2.3, 6.1, -0.3, 2.9], [0.4, 7.6, 0.2, 2.6], [-1.1, 6.9, -0.9, 2.2],
      ];
      blobs.forEach(([bx, by, bz, br], bi) => {
        const blob = new T.Mesh(new T.IcosahedronGeometry(br * sc, 1), canMats[(bi + ((r() * 3) | 0)) % 4]);
        blob.position.set(bx * sc, by * sc, bz * sc);
        blob.scale.set(1.3, 0.68, 1.05);
        blob.castShadow = true;
        g.add(blob);
      });
      // hanging lianas
      for (let i = 0; i < 3; i++) {
        const lx = (r() - 0.5) * 4 * sc;
        const lia = new T.Mesh(new T.CylinderGeometry(0.035 * sc, 0.035 * sc, 1.3 * sc, 5), canA);
        lia.position.set(lx, 5.3 * sc, -0.7 * sc);
        g.add(lia);
      }
      if (perch) { // the bekantan's branch, reaching toward +Z (camera)
        const br = new T.Mesh(new T.CylinderGeometry(0.13 * sc, 0.17 * sc, perch.len, 7), trunkM);
        br.rotation.x = Math.PI / 2 - 0.06;
        br.position.set(0, perch.y, perch.len / 2 - 0.4);
        br.castShadow = true;
        g.add(br);
        const twig = new T.Mesh(new T.CylinderGeometry(0.06 * sc, 0.09 * sc, perch.len * 0.55, 6), trunkM);
        twig.rotation.x = Math.PI / 2 - 0.06; twig.rotation.z = 0.5;
        twig.position.set(0.7 * sc, perch.y + 0.35 * sc, perch.len * 0.3);
        g.add(twig);
      }
      g.position.set(x, 0, z);
      g.rotation.y = r() * 3;
      this.group.add(g);
      return g;
    };
    // the stage trees (perch heights match story.ts PERCH_*)
    mangrove(PERCH_A[0], -11.8, 1.15, { y: PERCH_A[1], len: 3.0 });
    mangrove(PERCH_C[0], -12.6, 1.25, { y: PERCH_C[1], len: 2.6 });
    { // the females' lower branch on the set-C tree's neighbour
      const br = new T.Mesh(new T.CylinderGeometry(0.11, 0.15, 3.4, 7), trunkM);
      br.rotation.x = Math.PI / 2 - 0.05;
      br.position.set(PERCH_C2[0], PERCH_C2[1], PERCH_C2[2] - 1.2);
      br.castShadow = true;
      this.group.add(br);
    }
    mangrove(PERCH_D[0], -11.4, 1.0, { y: PERCH_D[1], len: 2.4 });
    mangrove(PERCH_E[0], -14.6, 1.1, { y: PERCH_E[1], len: 2.6 });
    // set-B far-bank troop trees
    mangrove(-32.5, -15.5, 1.05, { y: 3.3, len: 3.0 });
    mangrove(-26.0, -16.5, 1.15, { y: 3.9, len: 3.0 });
    mangrove(-19.5, -15.5, 1.0, { y: 3.1, len: 3.0 });
    // set-F flanking trees
    mangrove(97.5, -13.5, 1.1);
    mangrove(110.5, -14.0, 1.05);
    // the bank jungle line behind all sets
    for (let i = 0; i < 26; i++) {
      const tx = -170 + i * 13.5 + (r() - 0.5) * 5;
      if (Math.abs(tx) < 7 || Math.abs(tx + 26) < 8 || Math.abs(tx - 26) < 8 || Math.abs(tx - 52) < 8 || Math.abs(tx - 78) < 8 || Math.abs(tx - 104) < 9) continue;
      mangrove(tx, -19 - r() * 8, 0.95 + r() * 0.5);
    }

    // ---- the boardwalk (set B): plank deck on posts,
    // top at y=0.5, running along X at z 0.8..3.8 ----
    {
      const deck = new T.Mesh(new T.BoxGeometry(30, 0.18, 3.0), wood);
      deck.position.set(-26, 0.41, 2.3); deck.castShadow = true; deck.receiveShadow = true; this.group.add(deck);
      const rim1 = new T.Mesh(new T.BoxGeometry(30, 0.14, 0.16), woodDark);
      rim1.position.set(-26, 0.57, 0.86); this.group.add(rim1);
      for (let i = 0; i < 8; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 1.1, 6), woodDark);
        post.position.set(-39.5 + i * 3.9, 0.85, 0.86); this.group.add(post);
        const leg = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 0.5, 6), woodDark);
        leg.position.set(-39.5 + i * 3.9, 0.2, 3.6); this.group.add(leg);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 30, 6), woodDark);
      rail.rotation.z = Math.PI / 2; rail.position.set(-26, 1.32, 0.86); this.group.add(rail);
    }
    // ---- the jetty (set F): a small plank platform,
    // top at y=0.35, at z -5..-8.4 ----
    {
      const deck = new T.Mesh(new T.BoxGeometry(7.4, 0.16, 3.4), wood);
      deck.position.set(104.2, 0.27, -6.7); deck.castShadow = true; deck.receiveShadow = true; this.group.add(deck);
      for (const [px, pz] of [[101, -5.2], [107.4, -5.2], [101, -8.2], [107.4, -8.2]]) {
        const leg = new T.Mesh(new T.CylinderGeometry(0.1, 0.13, 0.6, 6), woodDark);
        leg.position.set(px, 0.05, pz); this.group.add(leg);
      }
    }

    // grass tufts + shrubs scattered on the bank
    // (kept clear of the stage corridors)
    const tuftGeo = new T.ConeGeometry(0.32, 0.85, 6);
    for (let i = 0; i < 90; i++) {
      const tx = -150 + r() * 320, tz = -3 - r() * 8;
      if ([0, -26, 26, 52, 78, 104].some((cx) => Math.abs(tx - cx) < 5.5 && tz > -9)) continue;
      const tu = new T.Mesh(tuftGeo, r() > 0.5 ? canB : canC);
      tu.position.set(tx, 0.4, tz);
      tu.scale.setScalar(0.7 + r() * 0.9);
      this.group.add(tu);
    }
    // lily pads drifting at the water's edge
    const padGeo = new T.CircleGeometry(0.42, 10);
    for (let i = 0; i < 26; i++) {
      const pad = new T.Mesh(padGeo, canB);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(-140 + r() * 300, -0.01, -14.5 - r() * 4);
      pad.scale.setScalar(0.6 + r() * 0.9);
      this.group.add(pad);
    }

    // river mist puffs, low over the water far behind
    this.addPuff(-30, 1.4, -30, 7, 1.6, "#eef4ea", 11, 0.05);
    this.addPuff(40, 1.2, -34, 6, 1.9, "#e6efe2", 47, 0.04);
    this.addPuff(95, 1.5, -28, 6.5, 1.5, "#eef4ea", 29, 0.05);

    // birds circling over the river
    const birdMat = new T.MeshBasicMaterial({ color: "#3a4652", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: -26 + (i - 1) * 7, cy: 10 + i * 1.6, cz: -40 - i * 5, r: 4 + i, ph: i * 2.1, sp: 0.5 + i * 0.15 });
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

    // falling leaves around the camera (points in a local box)
    {
      const N = 380;
      this.leafPos = new Float32Array(N * 3);
      this.leafSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.leafPos[i * 3] = (r() - 0.5) * 56;
        this.leafPos[i * 3 + 1] = r() * 24;
        this.leafPos[i * 3 + 2] = (r() - 0.5) * 56;
        this.leafSpd[i] = 0.25 + r() * 0.4;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.leafPos, 3));
      const mat = new T.PointsMaterial({ map: leafDotTex(), size: 0.22, transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true });
      this.leafPts = new T.Points(geo, mat);
      this.leafPts.frustumCulled = false;
      this.group.add(this.leafPts);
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
      pf.s.position.set(pf.bx + Math.sin(tt * 0.7 + pf.ph) * 0.22 * cyc + cyc * 1.1, pf.by + cyc * pf.rise, pf.bz + cyc * 0.4);
      const grow = pf.base * (0.35 + cyc * 1.15);
      pf.s.scale.set(grow, grow * 0.82, 1);
      (pf.s.material as T.SpriteMaterial).opacity = 0.3 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
    }
    for (const bd of this.birds) {
      const a = tt * bd.sp + bd.ph;
      bd.s.position.set(bd.cx + Math.cos(a) * bd.r, bd.cy + Math.sin(a * 0.7) * 0.8, bd.cz + Math.sin(a) * bd.r * 0.5);
      bd.s.rotation.y = -a;
    }
    // the river flows: both water layers scroll slowly
    this.riverTex.offset.set((tt * 0.006) % 1, 0);
    this.riverNearTex.offset.set((tt * 0.011) % 1, 0);
    this.leafPts.position.set(cam.position.x, 0, cam.position.z - 6);
    {
      const pos = this.leafPos, dt = 1 / FPS;
      for (let i = 0; i < this.leafSpd.length; i++) {
        pos[i * 3 + 1] -= this.leafSpd[i] * dt;
        pos[i * 3] += Math.sin(tt * 1.1 + i) * 0.008;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 24;
      }
      (this.leafPts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
