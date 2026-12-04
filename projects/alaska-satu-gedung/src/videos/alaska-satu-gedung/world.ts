// Whittier, Alaska, as one three.js scene
// for the ALASKA SATU GEDUNG short — the
// SAMPLE style (mromidev/claude-animated-
// shorts): textured low-poly 3D, a COLD BRIGHT
// winter outside and WARM interiors inside.
// THE ANOMALY is the building itself: the
// 14-story Begich Towers slab looming over
// the camera in a driving snowstorm, windows
// lit warm, snow already blowing from frame 0.
// Five sets along X: A the hook exterior (0),
// B the tower close + fjord (-30), C the warm
// corridor (+30), D the school tunnel (+60),
// E the lobby + elevator (+90).
// Every camera looks roughly -Z and the cast
// sprites act inside the 3D space. The ground
// is flat snow everywhere (story.hillY = 0);
// the tower front face stands at z -10 in
// every exterior set; interiors are rooms
// built around the same z band.
// Tone: storm light outside (grey-blue sky,
// driving snow), warm day light inside.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, easeIn, easeOut, smooth, ShotDef, SET_CXS, hillY } from "./story";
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

// cold storm sky: grey-blue, pale at the
// horizon, deeper slate up top — never flat
const skyTexStorm = () => ctex("sky_storm", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#47607e");
  gr.addColorStop(0.45, "#75899f");
  gr.addColorStop(0.75, "#a7b4c0");
  gr.addColorStop(1, "#d3dce4");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// warm day sky for the interior shots (seen
// through corridor windows)
const skyTexDay = () => ctex("sky_day", 64, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2f6fc4");
  gr.addColorStop(0.45, "#5e9bd9");
  gr.addColorStop(0.75, "#9cc3e8");
  gr.addColorStop(1, "#cfe4f7");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
});
// snow ground: white-blue with sparkle
// speckles and soft drifts — never flat
const snowTex = () => ctex("snowHD", 512, 512, (g, r) => {
  g.fillStyle = "#e8eef5"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${190 + r() * 50 | 0},${205 + r() * 40 | 0},${225 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${255},${255},${255},${0.2 + r() * 0.35})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  // soft drift bands
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${200 + r() * 30 | 0},${215 + r() * 25 | 0},${235 + r() * 20 | 0},${0.12 + r() * 0.15})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 70, 8 + r() * 16, r() * 3, 0, Math.PI * 2); g.fill();
  }
  // faint blue shadow speckles
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(${150 + r() * 40 | 0},${170 + r() * 40 | 0},${200 + r() * 30 | 0},${0.15 + r() * 0.2})`;
    g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, Math.PI * 2); g.fill();
  }
});
// fjord water: dark steel blue with pale
// glints — the Passage Canal behind the town
const fjordTex = () => ctex("fjordHD", 512, 512, (g, r) => {
  g.fillStyle = "#274b6e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(${120 + r() * 80 | 0},${170 + r() * 60 | 0},${200 + r() * 40 | 0},${0.1 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 14, 1 + r() * 2);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${220 + r() * 35 | 0},${235 + r() * 20 | 0},${240},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 8 + r() * 26, 1 + r() * 2);
  }
});
// Begich Towers facade: concrete panels with
// a grid of windows — most lit warm gold
// (people home), some dark. 14 floors x 8
// bays; the lit windows are the life of the
// building, so they glow.
const towerTex = () => ctex("towerFacade", 512, 1024, (g, r) => {
  g.fillStyle = "#b8ab90"; g.fillRect(0, 0, 512, 1024);
  // concrete panel joints
  g.fillStyle = "rgba(90,80,60,0.35)";
  for (let y = 0; y < 1024; y += 73) g.fillRect(0, y, 512, 3);
  for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 3, 1024);
  // grime + snow dust near the top
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${140 + r() * 40 | 0},${130 + r() * 35 | 0},${105 + r() * 30 | 0},${0.1 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 1024, 2 + r() * 8, 2 + r() * 8);
  }
  // window grid: 14 rows x 8 cols
  for (let row = 0; row < 14; row++) {
    for (let col = 0; col < 8; col++) {
      const x = 14 + col * 62, y = 12 + row * 72;
      const lit = r() < 0.62;
      g.fillStyle = "#3a3f46"; g.fillRect(x - 3, y - 3, 44, 54);
      g.fillStyle = lit ? (r() < 0.75 ? "#ffd27a" : "#ffb45e") : "#20262e";
      g.fillRect(x, y, 38, 48);
      if (lit) {
        g.fillStyle = "rgba(255,255,255,0.35)";
        g.fillRect(x, y, 38, 6);
        g.fillStyle = "rgba(120,70,20,0.5)";
        g.fillRect(x + 17, y, 4, 48);
      }
    }
  }
});
// warm interior wall: cream with a wood
// wainscot band and framed pictures
const interiorWallTex = () => ctex("wallWarm", 512, 512, (g, r) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 800; i++) {
    g.fillStyle = `rgba(${200 + r() * 40 | 0},${185 + r() * 35 | 0},${150 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5);
  }
  g.fillStyle = "#8a6a42"; g.fillRect(0, 380, 512, 132);
  g.fillStyle = "rgba(60,40,20,0.4)"; g.fillRect(0, 376, 512, 6);
  // picture frames
  for (const [px, py, pw, ph] of [[60, 90, 90, 120], [300, 70, 110, 140]] as const) {
    g.fillStyle = "#5a4030"; g.fillRect(px - 6, py - 6, pw + 12, ph + 12);
    g.fillStyle = "#7fa8c8"; g.fillRect(px, py, pw, ph);
    g.fillStyle = "#e8eef5";
    g.beginPath(); g.moveTo(px, py + ph); g.lineTo(px + pw * 0.4, py + ph * 0.3); g.lineTo(px + pw * 0.7, py + ph * 0.6); g.lineTo(px + pw, py + ph * 0.2); g.lineTo(px + pw, py + ph); g.closePath(); g.fill();
  }
});
// corridor carpet: warm red with a border
// runner pattern
const carpetTex = () => ctex("carpet", 512, 512, (g, r) => {
  g.fillStyle = "#8a3a32"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${150 + r() * 60 | 0},${60 + r() * 40 | 0},${50 + r() * 30 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  g.strokeStyle = "#d9a41c"; g.lineWidth = 10;
  g.strokeRect(36, 36, 440, 440);
  g.strokeStyle = "rgba(217,164,28,0.5)"; g.lineWidth = 4;
  g.strokeRect(60, 60, 392, 392);
});
// tunnel wall: pale concrete with a warm
// dado band and lamp glow streaks
const tunnelTex = () => ctex("tunnelWall", 512, 512, (g, r) => {
  g.fillStyle = "#c8bfa8"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${170 + r() * 40 | 0},${160 + r() * 35 | 0},${135 + r() * 30 | 0},${0.12 + r() * 0.2})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 6, 2 + r() * 6);
  }
  g.fillStyle = "#7a6a4a"; g.fillRect(0, 400, 512, 112);
  for (let x = 0; x < 512; x += 128) {
    const gr = g.createLinearGradient(x, 0, x + 128, 0);
    gr.addColorStop(0, "rgba(255,210,122,0)");
    gr.addColorStop(0.5, "rgba(255,210,122,0.20)");
    gr.addColorStop(1, "rgba(255,210,122,0)");
    g.fillStyle = gr; g.fillRect(x, 0, 128, 512);
  }
});
// snow pine: dark green cones with white
// snow caps — the Alaskan treeline
const pineTex = () => ctex("pineHD", 256, 256, (g, r) => {
  g.fillStyle = "#1e4a2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${20 + r() * 30 | 0},${80 + r() * 50 | 0},${40 + r() * 25 | 0},${0.25 + r() * 0.35})` : `rgba(${60 + r() * 50 | 0},${130 + r() * 50 | 0},${70 + r() * 35 | 0},${0.2 + r() * 0.3})`;
    g.beginPath(); g.arc(r() * 256, r() * 256, 3 + r() * 10, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = "rgba(240,244,250,0.85)";
  for (let i = 0; i < 60; i++) {
    g.beginPath(); g.arc(r() * 256, r() * 120, 4 + r() * 9, 0, Math.PI * 2); g.fill();
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Flake = { s: T.Sprite; mat: T.SpriteMaterial; bx: number; by: number; bz: number; ph: number; speed: number; size: number; fall: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Glow = { m: T.SpriteMaterial; ph: number; base: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xa7b4c0, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private skyStormTex!: T.Texture;
  private skyDayTex!: T.Texture;
  private sunDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private flakes: Flake[] = [];
  private sways: Sway[] = [];
  private glows: Glow[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(5151);
    const snowM = lam2(rep(snowTex(), 6, 6), "#e8eef5", { rough: 1 });
    const fjordM = lam2(rep(fjordTex(), 4, 4), "#274b6e", { rough: 0.6 });
    const towerM = lam2(towerTex(), "#ffffff", { rough: 0.9 });
    const concreteM = lam2(null, "#9a8f78", { rough: 1 });
    const darkM = lam2(null, "#3a3f46", { rough: 0.9 });
    const warmGlassM = basic("#ffd27a");
    const pineM = lam2(rep(pineTex(), 1, 1), "#1e4a2e", { rough: 1 });
    const trunkM = lam2(null, "#4a3524", { rough: 1 });
    const wallM = lam2(rep(interiorWallTex(), 3, 1), "#e8dcc0", { rough: 0.95 });
    const carpetM = lam2(rep(carpetTex(), 2, 6), "#8a3a32", { rough: 1 });
    const tunnelM = lam2(rep(tunnelTex(), 4, 1), "#c8bfa8", { rough: 0.95 });
    const ceilM = lam2(null, "#f2ead8", { rough: 1 });
    const steelM = lam2(null, "#8a94a2", { rough: 0.35 });
    const woodM = lam2(null, "#6a4a2a", { rough: 0.9 });
    const mtnM = lam2(null, "#dfe8f2", { rough: 1 });
    const mtnFarM = lam2(null, "#b8c8dc", { rough: 1 });
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update; texture picked per shot light)
    const lp0 = LIGHTS.storm;
    this.skyStormTex = skyTexStorm();
    this.skyDayTex = skyTexDay();
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: this.skyStormTex, side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // the sun: a pale disc behind the storm cloud
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#e8eef5", transparent: true, depthWrite: false, opacity: 0.5, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(26, 26, 1);
      this.sunDisc.position.set(55, 68, -140);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }

    // lights — cold FRONT key for the storm shots (az 105 / el 34), warm day inside
    this.hemi = new T.HemisphereLight(0xc3cedb, 0x8a94a2, 0.6);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xdfe8f2, 1.7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0x9fc8ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    // soft warm bounce riding the actors
    this.bounce = new T.PointLight(0xffe0a8, 3, 30, 1.6);
    this.group.add(this.bounce);

    // SNOW PINE: trunk + three stacked snowy
    // cones; the crown sways a breath in the wind
    const pine = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, hillY(z), z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.22, 1.2, 7), trunkM);
      trunk.position.set(0, 0.6, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.0, 0); g.add(crown);
      const tiers: [number, number, number][] = [[1.35, 0, 1.35], [1.05, 1.1, 1.05], [0.72, 2.1, 0.72]];
      for (const [br, by, _] of tiers) {
        const c = new T.Mesh(new T.ConeGeometry(br, 1.7, 8), pineM);
        c.position.set(0, by + 0.6, 0); c.castShadow = true; c.receiveShadow = true; crown.add(c);
        const cap = new T.Mesh(new T.ConeGeometry(br * 0.82, 0.5, 8), lam2(null, "#f2f6fb", { rough: 1 }));
        cap.position.set(0, by + 1.35, 0); crown.add(cap);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.02 });
      return g;
    };
    // LAMP POST: a dark pole + a warm glowing
    // globe (the glow pulses gently in update)
    const lamp = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, hillY(z), z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 3.0, 6), darkM);
      pole.position.set(0, 1.5, 0); pole.castShadow = true; g.add(pole);
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#ffd27a", transparent: true, depthWrite: false, opacity: 0.9 });
      const glow = new T.Sprite(mat);
      glow.scale.set(1.6, 1.6, 1); glow.position.set(0, 3.1, 0); g.add(glow);
      const bulb = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), warmGlassM);
      bulb.position.set(0, 3.1, 0); g.add(bulb);
      this.glows.push({ m: mat, ph: r() * 6.28, base: 0.9 });
      return g;
    };
    // THE TOWER: one 14-story slab, 14 m wide,
    // 26 m tall, 7 m deep, front face at z -10.
    // The window-grid facade texture carries
    // the life: ~62% of windows lit warm.
    const tower = (parent: THREE.Object3D) => {
      const g = new T.Group(); parent.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(14, 26, 7), towerM);
      slab.position.set(0, 13, -13.5); slab.castShadow = true; slab.receiveShadow = true; g.add(slab);
      // roof cap + snow on the roof edge
      const cap = new T.Mesh(new T.BoxGeometry(14.4, 0.5, 7.4), darkM);
      cap.position.set(0, 26.2, -13.5); g.add(cap);
      const snowCap = new T.Mesh(new T.BoxGeometry(14.4, 0.18, 7.4), lam2(null, "#f2f6fb", { rough: 1 }));
      snowCap.position.set(0, 26.5, -13.5); g.add(snowCap);
      // entrance canopy + warm glass doors
      const canopy = new T.Mesh(new T.BoxGeometry(5.5, 0.25, 2.2), darkM);
      canopy.position.set(0, 3.4, -9.4); canopy.castShadow = true; g.add(canopy);
      const doors = new T.Mesh(new T.PlaneGeometry(3.6, 3.0), warmGlassM);
      doors.position.set(0, 1.5, -9.95); g.add(doors);
      const doorBack = new T.Mesh(new T.PlaneGeometry(4.0, 3.2), darkM);
      doorBack.position.set(0, 1.6, -9.98); g.add(doorBack);
      // a small annex wing to the right (shops)
      const annex = new T.Mesh(new T.BoxGeometry(6, 5, 6), concreteM);
      annex.position.set(10.5, 2.5, -12.5); annex.castShadow = true; annex.receiveShadow = true; g.add(annex);
      const annexRoof = new T.Mesh(new T.BoxGeometry(6.3, 0.2, 6.3), lam2(null, "#f2f6fb", { rough: 1 }));
      annexRoof.position.set(10.5, 5.1, -12.5); g.add(annexRoof);
      return g;
    };
    // SNOWFLAKE: a soft white sprite falling
    // and drifting sideways on the wind, looping
    const flakeT = puffTex();
    const flake = (parent: THREE.Object3D, x: number, y: number, z: number, s: number, fallH: number) => {
      const mat = new T.SpriteMaterial({ map: flakeT, color: "#ffffff", transparent: true, depthWrite: false, opacity: 0.9 });
      const sp = new T.Sprite(mat);
      sp.scale.set(s, s, 1);
      sp.position.set(x, y, z);
      parent.add(sp);
      this.flakes.push({ s: sp, mat, bx: x, by: y, bz: z, ph: r() * 6.28, speed: rr2(0.5, 1.1), size: s, fall: fallH });
      return sp;
    };
    // INTERIOR ROOM: a warm box (floor, back +
    // side walls, ceiling) sized per set — the
    // camera looks down -Z inside it
    const room = (parent: THREE.Object3D, w: number, d: number, h: number, floorM: T.Material, wallMat: T.Material) => {
      const g = new T.Group(); parent.add(g);
      const floor = new T.Mesh(new T.PlaneGeometry(w, d), floorM);
      floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -d / 2 + 4);
      floor.receiveShadow = true; g.add(floor);
      const back = new T.Mesh(new T.PlaneGeometry(w, h), wallMat);
      back.position.set(0, h / 2, -d + 4); back.receiveShadow = true; g.add(back);
      for (const sx of [-1, 1]) {
        const side = new T.Mesh(new T.PlaneGeometry(d, h), wallMat);
        side.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
        side.position.set(sx * w / 2, h / 2, -d / 2 + 4); side.receiveShadow = true; g.add(side);
      }
      const ceil = new T.Mesh(new T.PlaneGeometry(w, d), ceilM);
      ceil.rotation.x = Math.PI / 2; ceil.position.set(0, h, -d / 2 + 4); g.add(ceil);
      // warm ceiling light panels
      for (const lz of [-4, -12]) {
        const panel = new T.Mesh(new T.BoxGeometry(3.2, 0.12, 1.2), warmGlassM);
        panel.position.set(0, h - 0.08, lz); g.add(panel);
      }
      return g;
    };
    // DOOR: a coloured door slab — rotY = Math.PI/2
    // when it hangs on a SIDE wall (door plane
    // runs along Z, not X)
    const door = (parent: THREE.Object3D, x: number, z: number, color: string, w = 1.3, h = 2.6, rotY = 0) => {
      const grp = new T.Group(); grp.position.set(x, 0, z); grp.rotation.y = rotY; parent.add(grp);
      const d = new T.Mesh(new T.BoxGeometry(w, h, 0.12), lam2(null, color, { rough: 0.8 }));
      d.position.set(0, h / 2, 0); d.castShadow = true; grp.add(d);
      const knob = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), steelM);
      knob.position.set(w / 2 - 0.18, 1.05, 0.09); grp.add(knob);
      return grp;
    };
    // WINDOW (interior): a pale-blue snowy pane —
    // rotY = -PI/2 on the RIGHT wall (faces -X),
    // +PI/2 on the LEFT wall (faces +X), so the
    // pane sits IN the wall instead of jutting out
    const winPane = (parent: THREE.Object3D, x: number, y: number, z: number, w = 1.6, h = 1.8, rotY = 0) => {
      const grp = new T.Group(); grp.position.set(x, y, z); grp.rotation.y = rotY; parent.add(grp);
      const p = new T.Mesh(new T.PlaneGeometry(w, h), basic("#c8d8e8"));
      grp.add(p);
      const frame = new T.Mesh(new T.BoxGeometry(w + 0.16, h + 0.16, 0.06), woodM);
      frame.position.set(0, 0, -0.04); grp.add(frame);
      return grp;
    };

    // sets — one world per shot
    SET_CXS.forEach((cx, si) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      if (si <= 1) {
        // ---- EXTERIOR (shots 1-2): snow field,
        // the tower, fjord + snowy mountains ----
        const field = new T.Mesh(new T.PlaneGeometry(64, 44), snowM);
        field.rotation.x = -Math.PI / 2; field.position.set(0, 0, -6);
        field.receiveShadow = true; g.add(field);
        // the fjord behind the tower (z -34..-54)
        const fjord = new T.Mesh(new T.PlaneGeometry(64, 20), fjordM);
        fjord.rotation.x = -Math.PI / 2; fjord.position.set(0, 0.02, -44);
        fjord.receiveShadow = true; g.add(fjord);
        // snowy mountains across the fjord
        for (const [hx, hz, hr, hh2] of [[-26, -72, 24, 18], [18, -78, 28, 22], [2, -66, 16, 12]] as const) {
          const m = new T.Mesh(new T.ConeGeometry(hr, hh2, 12), mtnM);
          m.position.set(hx, hh2 / 2 - 1, hz); m.receiveShadow = true; g.add(m);
          const far = new T.Mesh(new T.ConeGeometry(hr * 0.8, hh2 * 0.7, 12), mtnFarM);
          far.position.set(hx + 10, hh2 * 0.35 - 1, hz - 8); g.add(far);
        }
        tower(g);
        // snow pines at the field edges — never
        // in the walkway corridor |x| < 3.2
        pine(g, -12, -8, 1.6); pine(g, 12.5, -14, 1.9); pine(g, -13.5, -20, 1.4);
        pine(g, 11, -4, 1.2); pine(g, -10, -28, 1.7); pine(g, 13, -26, 1.5);
        // lamp posts along the walkway
        lamp(g, -5.2, -2); lamp(g, 5.2, -6);
        // driving snowflakes
        for (let i = 0; i < 26; i++) {
          flake(g, (r() - 0.5) * 30, 1 + r() * 12, -20 + r() * 26, 0.22 + r() * 0.28, 10 + i * 0.5);
        }
      } else if (si === 2) {
        // ---- CORRIDOR (shot 3): warm hallway —
        // carpet, doors, snowy windows ----
        room(g, 11, 26, 4.2, carpetM, wallM);
        // doors along both walls
        door(g, -5.4, -6, "#7a4a3a", 1.3, 2.6, Math.PI / 2); door(g, 5.4, -8, "#3a5a7a", 1.3, 2.6, Math.PI / 2);
        door(g, -5.4, -14, "#4a6a3a", 1.3, 2.6, Math.PI / 2); door(g, 5.4, -16, "#7a4a3a", 1.3, 2.6, Math.PI / 2);
        // windows on the right wall (storm outside)
        winPane(g, 5.44, 2.4, -5, 1.6, 1.8, -Math.PI / 2); winPane(g, 5.44, 2.4, -12, 1.6, 1.8, -Math.PI / 2); winPane(g, 5.44, 2.4, -19, 1.6, 1.8, -Math.PI / 2);
        // a bench + plant by the left wall
        const bench = new T.Mesh(new T.BoxGeometry(2.2, 0.5, 0.7), woodM);
        bench.position.set(-4.9, 0.45, -10); bench.castShadow = true; g.add(bench);
        // a few snowflakes visible through windows is enough — the storm stays outside
      } else if (si === 3) {
        // ---- SCHOOL TUNNEL (shot 4): warm-lit
        // concrete tunnel, school door glowing
        // at the far end ----
        room(g, 7, 30, 3.6, tunnelM, tunnelM);
        // the glowing school door at the far end
        const glow = new T.Mesh(new T.PlaneGeometry(2.2, 3.0), warmGlassM);
        glow.position.set(0, 1.5, -25.9); g.add(glow);
        const doorF = new T.Mesh(new T.BoxGeometry(2.6, 3.2, 0.15), darkM);
        doorF.position.set(0, 1.6, -26.0); g.add(doorF);
        // warm lamp discs on the ceiling
        for (const lz of [-6, -12, -18, -23]) {
          const l = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.1, 12), warmGlassM);
          l.position.set(0, 3.5, lz); g.add(l);
        }
        // tunnel signs: small warm panels
        for (const sx of [-1, 1]) {
          const sign = new T.Mesh(new T.BoxGeometry(0.1, 0.7, 1.6), warmGlassM);
          sign.position.set(sx * 3.4, 2.2, -10); g.add(sign);
        }
      } else {
        // ---- LOBBY + ELEVATOR (shot 5): the
        // town's living room — elevator doors,
        // reception desk, warm light ----
        room(g, 13, 24, 4.6, carpetM, wallM);
        // the ELEVATOR: two steel doors + warm
        // light strip above — the town's main street
        const shaft = new T.Mesh(new T.BoxGeometry(4.2, 3.6, 0.4), darkM);
        shaft.position.set(0, 1.8, -19.8); g.add(shaft);
        for (const dx of [-1.0, 1.0]) {
          const d = new T.Mesh(new T.BoxGeometry(1.9, 3.3, 0.12), steelM);
          d.position.set(dx, 1.65, -19.55); d.castShadow = true; g.add(d);
        }
        const strip = new T.Mesh(new T.BoxGeometry(3.4, 0.22, 0.12), warmGlassM);
        strip.position.set(0, 3.75, -19.55); g.add(strip);
        // reception desk + a plant
        const desk = new T.Mesh(new T.BoxGeometry(3.4, 1.1, 1.0), woodM);
        desk.position.set(-4.2, 0.55, -14); desk.castShadow = true; g.add(desk);
        const plant = new T.Mesh(new T.ConeGeometry(0.7, 1.6, 8), pineM);
        plant.position.set(4.8, 0.8, -16); plant.castShadow = true; g.add(plant);
        // lobby windows with the storm outside
        winPane(g, 6.44, 2.4, -6, 1.6, 1.8, -Math.PI / 2); winPane(g, 6.44, 2.4, -13, 1.6, 1.8, -Math.PI / 2);
        winPane(g, -6.44, 2.4, -9, 1.6, 1.8, Math.PI / 2);
      }
    });

    // drifting storm clouds — grey, layered, fast
    // in the wind, so the sky is never flat
    const CLOUD_STORM = { lit: "#c9d1d9", mid: "#a8b2bd", shade: "#7e8b99" };
    const cloudStormT = cloudHD(31, CLOUD_STORM);
    const cloudDayT = cloudHD(11, CLOUD_DAY);
    for (let i = 0; i < 9; i++) {
      const storm = i % 3 !== 2;
      const sm = new T.SpriteMaterial({ map: storm ? cloudStormT : cloudDayT, transparent: true, depthWrite: false, opacity: storm ? 0.75 : 0.5, color: "#ffffff" });
      const s = new T.Sprite(sm);
      const w = rr2(20, 38);
      s.scale.set(w, w * 0.45, 1);
      s.position.set(rr2(-60, 220), rr2(22, 38), rr2(-48, -30));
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
    // sky texture follows the shot light: storm
    // outside, warm day inside
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantTex = s.light === "storm" ? this.skyStormTex : this.skyDayTex;
    if (skyMat.map !== wantTex) { skyMat.map = wantTex; skyMat.needsUpdate = true; }
    // the pale sun disc rides the camera so the dome never runs out
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(55, 68, -140));
    // a soft warm bounce rides the current set
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 3 * flick;
    this.bounce.color.set(id <= 2 ? "#dfe8f2" : "#ffe0a8");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // storm clouds race across the sky
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    // snow pines sway in the wind
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // lamp globes breathe warm
    for (const gl of this.glows) {
      gl.m.opacity = gl.base * (0.92 + 0.08 * Math.sin(tt * 2.1 + gl.ph));
    }
    // snowflakes fall and drive sideways on
    // the wind, looping forever
    for (const fl of this.flakes) {
      const pr = ((tt * fl.speed + fl.ph) % fl.fall) / fl.fall;
      fl.s.position.y = fl.by + 4 - pr * 9;
      fl.s.position.x = fl.bx + Math.sin(tt * 0.6 + fl.ph) * 0.6 + pr * 5.5;
      fl.mat.opacity = 0.9 * (1 - pr * 0.35);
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
