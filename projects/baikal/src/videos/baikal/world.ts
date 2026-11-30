// The frozen Lake Baikal as one three.js scene for
// the Baikal short — the SAMPLE style
// (mromidev/claude-animated-shorts): a vast sheet of
// winter ice under a graded blue sky, layered
// clouds, snow shores with dark taiga pines, snowy
// mountains, a log cabin, and at its heart the
// GLASS-ICE stages — patches of ice so clear the
// dark water and fish show through, webbed with
// glowing cracks — plus the marked ice road, the
// water hole and the nerpa's breathing hole. Six
// stage sets, one per shot group, spread across the
// lake; every camera looks roughly -Z and the cast
// sprites act inside the 3D space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, ICE_POS, HOLE_A, HOLE_POS, SEAL_HOLE, ROAD_POS, FISH_POS } from "./story";
import { ctex, rep, rng, cloudHD, stoneHD, planksHD, water } from "./paint";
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

// the lake ice sheet: pale blue-white, milky patches,
// hairline cracks and sparkle glints
const iceTex = () => ctex("iceHD", 512, 512, (g, r) => {
  g.fillStyle = "#d9ecf6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = ["#cfe6f2", "#e6f3fa", "#c2dcee", "#eef7fc"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 90, 20 + r() * 60, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) { // hairline cracks
    g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.4})`; g.lineWidth = 1 + r() * 1.6;
    g.beginPath();
    let x = r() * 512, y = r() * 512; g.moveTo(x, y);
    for (let sgm = 0; sgm < 4; sgm++) { x += (r() - 0.5) * 130; y += (r() - 0.5) * 130; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 300; i++) { // sparkles
    g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
});
// snow: soft white with blue shadow drifts + glints
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#f2f7fc"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = ["#e6eff8", "#ffffff", "#dbe8f4"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 14 + r() * 40, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 380; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
});
// THE GLASS ICE: a disc of deep dark water seen
// through clear ice — bright crack web, trapped
// bubbles, and the dark silhouettes of fish below
const glassTex = (key: string) => ctex(key, 1024, 1024, (g, r) => {
  const gr = g.createRadialGradient(512, 512, 60, 512, 512, 512);
  gr.addColorStop(0, "#123c5c"); gr.addColorStop(0.62, "#16486b"); gr.addColorStop(0.88, "#3f7ea3"); gr.addColorStop(1, "#a8cede");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 130; i++) { // trapped air bubbles
    g.fillStyle = `rgba(230,246,255,${0.12 + r() * 0.3})`;
    g.beginPath(); g.ellipse(90 + r() * 844, 90 + r() * 844, 2 + r() * 6, 2 + r() * 5, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 7; i++) { // fish silhouettes in the deep
    const fx = 160 + r() * 700, fy = 200 + r() * 620, fs = 0.7 + r() * 0.9, fa = r() * 6.28;
    g.save(); g.translate(fx, fy); g.rotate(fa); g.scale(fs, fs);
    g.fillStyle = "rgba(10,30,48,0.5)";
    g.beginPath(); g.ellipse(0, 0, 62, 17, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(52, 0); g.lineTo(88, -20); g.lineTo(88, 20); g.closePath(); g.fill();
    g.restore();
  }
  for (let i = 0; i < 34; i++) { // the crack web
    g.strokeStyle = `rgba(215,244,255,${0.35 + r() * 0.45})`; g.lineWidth = 1.5 + r() * 2.5;
    g.beginPath();
    let x = 120 + r() * 784, y = 120 + r() * 784; g.moveTo(x, y);
    for (let sgm = 0; sgm < 5; sgm++) { x += (r() - 0.5) * 190; y += (r() - 0.5) * 190; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.55})`;
    g.fillRect(r() * 1024, r() * 1024, 2.5, 2.5);
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const snowDotTex = () => ctex("snowDot", 64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.7, "rgba(235,246,255,0.7)"); gr.addColorStop(1, "rgba(235,246,255,0)");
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
  private waterBand!: T.Mesh;
  private snowPts!: T.Points;
  private snowPos!: Float32Array;
  private snowSpd!: Float32Array;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(777);
    const snow = lam2(rep(snowTex(), 42, 42), "#ffffff", { rough: 1 });
    const ice = lam2(rep(iceTex(), 26, 10), "#ffffff", { rough: 1 });
    const glassA = lam2(glassTex("glassA"), "#ffffff", { rough: 1 });
    const glassF = lam2(glassTex("glassF"), "#ffffff", { rough: 1 });
    const snowFlat = lam2(null, "#eef4fa", { rough: 1 });
    const wood = lam2(planksHD(), "#a8845c", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#6b4a30", { rx: 1, ry: 1, rough: 1 });
    const pineM = lam2(null, "#2c5240", { rough: 1 });
    const pineDark = lam2(null, "#22402f", { rough: 1 });
    const rockM = lam2(null, "#7d7f85", { rough: 1 });
    const mountM = lam2(rep(stoneHD(), 8, 8), "#93a7b5", { rough: 1 });
    const hillM = lam2(rep(snowTex(), 14, 14), "#e8f0f8", { rough: 1 });
    const deepM = lam2(null, "#0d2f47", { rough: 1 });
    const trackM = lam2(null, "#a9bfd2", { rough: 1 });
    const coneM = lam2(null, "#e8641c", { rough: 1 });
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

    // ground: one huge SNOW disc under everything,
    // then the LAKE ICE sheet on top of it
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), snow);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    const lake = new T.Mesh(new T.PlaneGeometry(360, 130), ice);
    lake.rotation.x = -Math.PI / 2; lake.position.set(8, 0.012, -14); lake.receiveShadow = true;
    this.group.add(lake);
    // THE GLASS-ICE stages: clear patches where the
    // dark water + fish show through (sets A and F)
    const glassPatch = (x: number, z: number, rad: number, mat: T.Material) => {
      const p = new T.Mesh(new T.CircleGeometry(rad, 30), mat);
      p.rotation.x = -Math.PI / 2; p.position.set(x, 0.03, z); p.receiveShadow = true; this.group.add(p);
      const rim = new T.Mesh(new T.RingGeometry(rad - 0.28, rad + 0.1, 30), snowFlat);
      rim.rotation.x = -Math.PI / 2; rim.position.set(x, 0.032, z); this.group.add(rim);
    };
    glassPatch(ICE_POS[0], ICE_POS[2] + 0.5, 10.5, glassA);
    glassPatch(FISH_POS[0], FISH_POS[2] + 0.5, 10, glassF);

    // an open-water lead far behind the taiga line
    const bank = new T.Mesh(new T.PlaneGeometry(460, 8), snowFlat);
    bank.rotation.x = -Math.PI / 2; bank.position.set(0, 0.006, -63); this.group.add(bank);
    this.waterBand = new T.Mesh(new T.PlaneGeometry(460, 9), lam2(rep(water(), 16, 3), "#2a6ea6", { rough: 1 }));
    this.waterBand.rotation.x = -Math.PI / 2; this.waterBand.position.set(0, 0.02, -69); this.waterBand.receiveShadow = true;
    this.group.add(this.waterBand);

    // layered snowy hills, then misty mountains with snow caps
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
      const cap = new T.Mesh(new T.ConeGeometry(55 * 0.36, 62 * 0.36, 7), whiteM);
      cap.position.set(m.position.x, 24 + 62 * 0.32, m.position.z);
      cap.rotation.y = m.rotation.y;
      cap.scale.setScalar(1.02);
      this.group.add(cap);
    }

    // taiga pine: trunk + stacked dark-green cones
    // with snow rings and a snowy tip
    const pine = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * sc, 0.22 * sc, 1.4 * sc, 7), woodDark);
      trunk.position.y = 0.7 * sc; trunk.castShadow = true; g.add(trunk);
      const tiers: [number, number, number][] = [[1.9, 2.0, 1.6], [1.45, 1.7, 2.9], [0.95, 1.4, 4.1]];
      tiers.forEach(([rad, hgt, y], ti) => {
        const c = new T.Mesh(new T.ConeGeometry(rad * sc, hgt * sc, 9), ti % 2 ? pineDark : pineM);
        c.position.y = y * sc; c.castShadow = true; g.add(c);
        const ring = new T.Mesh(new T.ConeGeometry(rad * 0.72 * sc, hgt * 0.4 * sc, 9), snowFlat);
        ring.position.y = (y + hgt * 0.26) * sc; g.add(ring);
      });
      const tip = new T.Mesh(new T.ConeGeometry(0.4 * sc, 0.7 * sc, 8), snowFlat);
      tip.position.y = 4.95 * sc; g.add(tip);
      g.position.set(x, 0, z); g.rotation.y = r() * 3;
      this.group.add(g);
    };
    // the shore taiga line behind the sets
    for (let i = 0; i < 30; i++) pine(-150 + i * 10.5 + (r() - 0.5) * 4, -44 - r() * 12, 0.9 + r() * 0.9);
    // clusters flanking the stage areas
    pine(-9.5, -20, 1.05); pine(11, -21, 0.95); pine(-14, -26, 1.2); pine(15.5, -27, 1.1);
    pine(-36, -16, 1.0); pine(-17, -17, 1.1); pine(17.5, -19, 1.0); pine(35, -18, 1.05);
    pine(-64, -20, 1.1); pine(-41, -21, 1.0); pine(40, -19, 1.05); pine(58, -20, 1.1);
    pine(66, -18, 1.0); pine(90, -19, 1.05); pine(-72, -30, 1.25); pine(98, -30, 1.2);

    // a log cabin (izba) on the shore behind set C,
    // chimney smoking; a smaller one behind set B
    const cabin = (x: number, z: number, ry: number, sc = 1) => {
      const g = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(4.4 * sc, 2.2 * sc, 3.4 * sc), wood);
      body.position.y = 1.1 * sc; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(3.6 * sc, 1.7 * sc, 4), woodDark);
      roof.position.y = 3.0 * sc; roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.72); roof.castShadow = true; g.add(roof);
      const snowTop = new T.Mesh(new T.ConeGeometry(3.0 * sc, 1.3 * sc, 4), snowFlat);
      snowTop.position.y = 3.35 * sc; snowTop.rotation.y = Math.PI / 4; snowTop.scale.set(1, 1, 0.72); g.add(snowTop);
      const win = new T.Mesh(new T.BoxGeometry(0.8 * sc, 0.8 * sc, 0.08 * sc), lam2(null, "#ffd94d", { rough: 1 }));
      win.position.set(-1.1 * sc, 1.25 * sc, 1.72 * sc); g.add(win);
      const win2 = win.clone(); win2.position.x = 1.1 * sc; g.add(win2);
      const chim = new T.Mesh(new T.BoxGeometry(0.5 * sc, 1.1 * sc, 0.5 * sc), rockM);
      chim.position.set(1.3 * sc, 3.6 * sc, 0); g.add(chim);
      g.position.set(x, 0, z); g.rotation.y = ry;
      this.group.add(g);
      return { x: x + 1.3 * sc * Math.cos(ry), z: z - 1.3 * sc * Math.sin(ry), top: 4.15 * sc };
    };
    const cab1 = cabin(31, -31, -0.15, 1.0);
    cabin(-38, -30, 0.25, 0.9);

    // snow drifts: soft flattened domes along the
    // shore and scattered at the ice edge
    const driftGeo = new T.SphereGeometry(1, 12, 8);
    const drift = (x: number, z: number, sc: number) => {
      const d = new T.Mesh(driftGeo, snowFlat);
      d.position.set(x, 0.02, z); d.scale.set(sc, sc * 0.3, sc * 0.7); d.receiveShadow = true;
      this.group.add(d);
    };
    for (let i = 0; i < 22; i++) drift(-140 + r() * 300, -36 - r() * 6, 1.4 + r() * 2.4);
    drift(-7.5, -6, 1.6); drift(8.6, -7.5, 1.9); drift(20, -8, 1.5); drift(33, -9, 1.7);
    drift(-59, -6.5, 1.8); drift(-45, -5.5, 1.4); drift(43, -6, 1.5); drift(56, -7, 1.8);
    drift(70, -6.5, 1.6); drift(86, -8, 1.5); drift(-33, -9, 1.7); drift(-19, -10, 1.4);

    // ================= the holes =================
    // A round dark hole in the ice with a rim of
    // chipped ice chunks.
    const iceHole = (x: number, z: number, rad: number) => {
      const g = new T.Group();
      const dark = new T.Mesh(new T.CircleGeometry(rad, 22), deepM);
      dark.rotation.x = -Math.PI / 2; dark.position.y = 0.028; dark.receiveShadow = true; g.add(dark);
      const lip = new T.Mesh(new T.RingGeometry(rad - 0.06, rad + 0.3, 22), lam2(null, "#bcd9ea", { rough: 1 }));
      lip.rotation.x = -Math.PI / 2; lip.position.y = 0.03; g.add(lip);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + r() * 0.4;
        const ch = new T.Mesh(new T.BoxGeometry(0.3, 0.14, 0.24), whiteM);
        ch.position.set(Math.cos(a) * (rad + 0.42), 0.06, Math.sin(a) * (rad + 0.42));
        ch.rotation.y = r() * 3; ch.castShadow = true; g.add(ch);
      }
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    iceHole(HOLE_POS[0], HOLE_POS[2], 1.15);
    iceHole(SEAL_HOLE[0], SEAL_HOLE[2], 0.95);
    iceHole(HOLE_A[0], HOLE_A[2], 0.85);

    // ================= SET D: the ice road =================
    {
      // twin tyre tracks running along X behind the
      // trio, marker cones on the near edge, a sign
      const track = (z: number) => {
        const t = new T.Mesh(new T.PlaneGeometry(30, 0.6), trackM);
        t.rotation.x = -Math.PI / 2; t.position.set(ROAD_POS[0], 0.024, z); t.receiveShadow = true; this.group.add(t);
      };
      track(ROAD_POS[2] - 0.85); track(ROAD_POS[2] + 0.85);
      for (let i = 0; i < 5; i++) {
        const cone = new T.Mesh(new T.ConeGeometry(0.17, 0.52, 9), coneM);
        cone.position.set(ROAD_POS[0] - 11 + i * 5.5, 0.26, ROAD_POS[2] + 2.6); cone.castShadow = true; this.group.add(cone);
        const band = new T.Mesh(new T.CylinderGeometry(0.115, 0.135, 0.14, 9), whiteM);
        band.position.set(ROAD_POS[0] - 11 + i * 5.5, 0.3, ROAD_POS[2] + 2.6); this.group.add(band);
      }
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 7), rockM);
      pole.position.set(ROAD_POS[0] - 13.5, 1.2, ROAD_POS[2] + 2.6); this.group.add(pole);
      const sign = new T.Mesh(new T.BoxGeometry(0.9, 0.9, 0.06), lam2(null, "#2a6ea6", { rough: 1 }));
      sign.position.set(ROAD_POS[0] - 13.5, 2.2, ROAD_POS[2] + 2.6); this.group.add(sign);
    }
    // the FAR ice road behind set A (shot 7 backdrop):
    // a darker band with twin tracks across the bay
    {
      const bandF = new T.Mesh(new T.PlaneGeometry(110, 3.6), lam2(null, "#c3d5e2", { rough: 1 }));
      bandF.rotation.x = -Math.PI / 2; bandF.position.set(0, 0.018, -34.5); this.group.add(bandF);
      for (const dz of [-0.8, 0.8]) {
        const t = new T.Mesh(new T.PlaneGeometry(110, 0.4), trackM);
        t.rotation.x = -Math.PI / 2; t.position.set(0, 0.024, -34.5 + dz); this.group.add(t);
      }
    }

    // smoke from the cabin chimney + cold mist over the water hole
    this.addPuff(cab1.x, cab1.top, cab1.z, 1.6, 3.2, "#dfe5ea", 11, 0.1);
    this.addPuff(cab1.x + 0.6, cab1.top + 0.3, cab1.z - 0.4, 1.3, 3.6, "#ccd4db", 47, 0.08);
    this.addPuff(HOLE_POS[0], 0.7, HOLE_POS[2], 1.2, 1.3, "#ffffff", 29, 0.16);

    // birds circling over the lake
    const birdMat = new T.MeshBasicMaterial({ color: "#3a4652", fog: false });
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

    // drifting snow sparkles around the camera (points in a local box)
    {
      const N = 500;
      this.snowPos = new Float32Array(N * 3);
      this.snowSpd = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        this.snowPos[i * 3] = (r() - 0.5) * 56;
        this.snowPos[i * 3 + 1] = r() * 26;
        this.snowPos[i * 3 + 2] = (r() - 0.5) * 56;
        this.snowSpd[i] = 0.35 + r() * 0.55;
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(this.snowPos, 3));
      const mat = new T.PointsMaterial({ map: snowDotTex(), size: 0.15, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true });
      this.snowPts = new T.Points(geo, mat);
      this.snowPts.frustumCulled = false;
      this.group.add(this.snowPts);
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
    // cool daylight fill everywhere (bright winter noon)
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4); this.bounce.intensity = 12; this.bounce.color.set("#eaf4ff");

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
    // the open water in the far lead shimmers
    this.waterBand.position.y = 0.02 + Math.sin(tt * 0.8) * 0.012;
    this.snowPts.position.set(cam.position.x, 0, cam.position.z - 6);
    {
      const pos = this.snowPos, dt = 1 / FPS;
      for (let i = 0; i < this.snowSpd.length; i++) {
        pos[i * 3 + 1] -= this.snowSpd[i] * dt;
        pos[i * 3] += Math.sin(tt * 1.3 + i) * 0.006;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 26;
      }
      (this.snowPts.geometry.getAttribute("position") as T.BufferAttribute).needsUpdate = true;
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
