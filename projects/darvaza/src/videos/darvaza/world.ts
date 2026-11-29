// The Karakum Desert, Turkmenistan, as one three.js scene
// for the Darvaza extreme-fact short: a bright sandy plain
// — the dirt track (hero + friend), a camp shelf, scattered
// rocks and dry shrubs, dunes on the horizon — and the
// DARVAZA CRATER itself: a rocky rim, a dark bowl, a
// glowing floor and a crown of living flame sprites that
// flicker, breathe and throw embers into the sky. In the
// 1971 flashback (shot 2) the crater is still capped by
// intact ground and the drilling rig stands over it,
// shaking, tilting and sinking as the ground gives way;
// on shot 3 the rig lies tilted at the rim while the fresh
// crater vents raw gas. Layered light rig: sun key w/ soft
// shadows + hemisphere fill + rim + the crater's own
// flickering point light.
import * as THREE from "three";
import { Kit } from "./build";
import { ctex, rep, rng, cloudHD, CLOUD_DAY, CLOUD_GOLD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, CRATER_POS, RIG_POS, clamp01, smooth } from "./story";

export const loadKit = (): Promise<Kit> => Promise.resolve({});

const lam2 = (p: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(p));

// ---------------- painted textures ----------------
/** Sky dome, day: saturated desert blue melting to a warm
 *  cream horizon, a soft sun glow, dune silhouettes low. */
const skyTexDay = () => ctex("darSkyDay", 2048, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#2e6bd2"); grad.addColorStop(0.34, "#6fa8de"); grad.addColorStop(0.56, "#cfe0d8");
  grad.addColorStop(0.72, "#f6e2ac"); grad.addColorStop(0.8, "#e8cf9a"); grad.addColorStop(1, "#c9a86e");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  const glow = g.createRadialGradient(1500, 260, 20, 1500, 260, 640);
  glow.addColorStop(0, "rgba(255,244,200,0.55)"); glow.addColorStop(1, "rgba(255,244,200,0)");
  g.fillStyle = glow; g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = "rgba(190,150,90,0.5)";
  g.beginPath(); g.moveTo(0, 826);
  g.quadraticCurveTo(340, 786, 700, 818); g.quadraticCurveTo(1100, 844, 1500, 806);
  g.quadraticCurveTo(1800, 784, 2048, 818); g.lineTo(2048, 852); g.lineTo(0, 852); g.closePath(); g.fill();
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,250,230" : "30,50,70"},${0.02 + r() * 0.03})`; g.fillRect(r() * 2048, r() * 1024, 2.2, 2.2); }
});
/** Golden-hour dome (shot 7): amber dusk over the desert. */
const skyTexGolden = () => ctex("darSkyGolden", 2048, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#3a2350"); grad.addColorStop(0.36, "#a04a3c"); grad.addColorStop(0.6, "#f09a44");
  grad.addColorStop(0.76, "#f7c46a"); grad.addColorStop(0.84, "#8a6a6a"); grad.addColorStop(1, "#3a2a30");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  const glow = g.createRadialGradient(1024, 580, 20, 1024, 580, 700);
  glow.addColorStop(0, "rgba(255,186,102,0.45)"); glow.addColorStop(1, "rgba(255,186,102,0)");
  g.fillStyle = glow; g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = "rgba(52,30,26,0.55)";
  g.fillRect(0, 806, 2048, 60);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,210,160" : "24,8,8"},${0.02 + r() * 0.03})`; g.fillRect(r() * 2048, r() * 1024, 2.2, 2.2); }
});
/** soft radial glow sprite (fire light + sun sparkle) */
const glowTex = () => ctex("darGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,244,214,1)"); gr.addColorStop(0.18, "rgba(255,226,160,0.75)");
  gr.addColorStop(0.5, "rgba(255,205,120,0.28)"); gr.addColorStop(1, "rgba(255,205,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** a soft smoke puff: layered translucent blobs */
const smokeTex = () => ctex("darSmoke", 128, 128, (g) => {
  for (const [x, y, rad, a] of [[64, 70, 44, 0.5], [44, 56, 30, 0.44], [86, 52, 28, 0.42], [64, 40, 24, 0.36]] as const) {
    const gr = g.createRadialGradient(x, y, 2, x, y, rad);
    gr.addColorStop(0, `rgba(112,104,94,${a})`); gr.addColorStop(1, "rgba(112,104,94,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
});
/** one flame tongue: a teardrop with a white-hot core,
 *  drawn for additive sprites — bright sells the fire */
const flameTex = () => ctex("darFlame", 128, 256, (g) => {
  const body = g.createLinearGradient(0, 256, 0, 0);
  body.addColorStop(0, "rgba(255,110,16,0.95)"); body.addColorStop(0.45, "rgba(255,158,32,0.9)");
  body.addColorStop(0.75, "rgba(255,110,26,0.55)"); body.addColorStop(1, "rgba(255,70,16,0)");
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(64, 252);
  g.bezierCurveTo(18, 190, 26, 120, 52, 66);
  g.bezierCurveTo(60, 44, 62, 26, 64, 6);
  g.bezierCurveTo(66, 26, 70, 46, 78, 68);
  g.bezierCurveTo(102, 122, 110, 192, 64, 252);
  g.closePath(); g.fill();
  const core = g.createLinearGradient(0, 250, 0, 90);
  core.addColorStop(0, "rgba(255,246,200,0.98)"); core.addColorStop(0.6, "rgba(255,214,110,0.8)"); core.addColorStop(1, "rgba(255,180,60,0)");
  g.fillStyle = core;
  g.beginPath();
  g.moveTo(64, 250);
  g.bezierCurveTo(40, 205, 44, 150, 58, 108);
  g.bezierCurveTo(61, 98, 63, 90, 64, 82);
  g.bezierCurveTo(66, 92, 68, 100, 71, 110);
  g.bezierCurveTo(84, 152, 88, 206, 64, 250);
  g.closePath(); g.fill();
});
/** the crater floor: cracked glowing lava-sand — bright
 *  heart, orange cracks running out into dark crust */
const lavaTex = () => ctex("darLava", 512, 512, (g, r) => {
  g.fillStyle = "#40190a"; g.fillRect(0, 0, 512, 512);
  const gr = g.createRadialGradient(256, 256, 10, 256, 256, 250);
  gr.addColorStop(0, "#ffd23e"); gr.addColorStop(0.3, "#ff8a1e"); gr.addColorStop(0.62, "#c64a12"); gr.addColorStop(1, "rgba(64,25,10,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,190,80,0.85)"; g.lineCap = "round";
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, len = 60 + r() * 170;
    g.lineWidth = 2 + r() * 4;
    g.beginPath(); g.moveTo(256, 256);
    g.quadraticCurveTo(256 + Math.cos(a) * len * 0.5 + (r() - 0.5) * 30, 256 + Math.sin(a) * len * 0.5 + (r() - 0.5) * 30,
      256 + Math.cos(a) * len, 256 + Math.sin(a) * len);
    g.stroke();
  }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,170,80" : "20,8,2"},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 2.4, 2.4); }
});
/** crater rock: wavy strata bands in tan/brown/grey —
 *  baked clay and sandstone, NOT brickwork */
const rockTex = () => ctex("darRockStrata", 512, 512, (g, r) => {
  g.fillStyle = "#9a7d5c"; g.fillRect(0, 0, 512, 512);
  const bands = ["#a8895f", "#8f7350", "#b09468", "#7d6244", "#99805e", "#6e563c"];
  let y = 0, bi = 0;
  while (y < 512) {
    const bh = 26 + r() * 22;
    g.fillStyle = bands[bi++ % bands.length];
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + bi * 2.1) * 3.5);
    g.lineTo(512, y + bh); g.lineTo(0, y + bh); g.closePath(); g.fill();
    y += bh;
  }
  for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "240,224,196" : "40,30,18"},${0.04 + r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 2.2, 2.2); }
  g.strokeStyle = "rgba(42,32,20,0.20)"; g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = r() * 512, y0 = r() * 300, len = 60 + r() * 130;
    g.lineWidth = 2.5 + r() * 4;
    g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 6, y0 + len / 2, x - 3, y0 + len); g.stroke();
  }
});
/** desert sand: warm, speckled, shell-and-pebble flecks */
const sandTex = () => ctex("darSand", 512, 512, (g, r) => {
  g.fillStyle = "#e6c88f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5600; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "252,238,204" : "156,120,72"},${0.04 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2.3, 2.3); }
  for (let i = 0; i < 30; i++) {
    g.fillStyle = r() > 0.5 ? "#f6ecd4" : "#c2a068";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 4, 2 + r() * 2.4, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(170,132,80,0.25)"; g.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    const y = r() * 512, x = r() * 400, len = 30 + r() * 80;
    g.lineWidth = 1.6 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - 3 - r() * 4, x + len, y); g.stroke();
  }
});
const blobTex = () => ctex("darBlob", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 126);
  gr.addColorStop(0, "rgba(16,8,2,0.55)"); gr.addColorStop(0.6, "rgba(16,8,2,0.3)"); gr.addColorStop(1, "rgba(16,8,2,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** scorch ring around the crater mouth: dark burnt earth
 *  fading out into clean sand */
const scorchTex = () => ctex("darScorch", 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 256, 120, 256, 256, 254);
  gr.addColorStop(0, "rgba(56,30,14,0.62)"); gr.addColorStop(0.55, "rgba(84,50,22,0.38)"); gr.addColorStop(1, "rgba(84,50,22,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});

// ---------------- builders ----------------
const blob = (parent: THREE.Object3D, x: number, y: number, z: number, sx: number, sz: number, op = 0.9) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz),
    new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: op }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; parent.add(m);
  return m;
};
/** A dry desert shrub: a squashed olive mound with twiggy
 *  spikes — saxaul scrub, Karakum style. */
const makeShrub = (s = 1) => {
  const g = new THREE.Group();
  const m1 = lam2({ color: "#7d7a3e" });
  const m2 = lam2({ color: "#97914c" });
  const a = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), m1);
  a.scale.set(1.2, 0.55, 1.1); a.position.y = 0.26; a.castShadow = true; g.add(a);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), m2);
  b.scale.set(1.1, 0.5, 1); b.position.set(0.34, 0.34, 0.14); g.add(b);
  const twigM = lam2({ color: "#6e5636" });
  for (let i = 0; i < 5; i++) {
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.8, 5), twigM);
    const an = (i / 5) * Math.PI * 2;
    tw.position.set(Math.cos(an) * 0.3, 0.55, Math.sin(an) * 0.3);
    tw.rotation.set(Math.sin(an) * 0.5, 0, Math.cos(an) * 0.5);
    g.add(tw);
  }
  g.scale.setScalar(s);
  return g;
};
/** The 1971 drilling rig: a steel derrick on a wooden
 *  platform, winch house at its foot, drill pipe down the
 *  middle. Built at origin; the World poses it per shot. */
const makeRig = () => {
  const g = new THREE.Group();
  const steel = lam2({ color: "#77828e" });
  const steelD = lam2({ color: "#59636e" });
  const rust = lam2({ color: "#9a5a34" });
  const wood = lam2({ color: "#8a6238" });
  const plat = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 3.6), wood);
  plat.position.y = 0.35; plat.castShadow = true; plat.receiveShadow = true; g.add(plat);
  for (const [lx, lz, rz, rx] of [[-1.7, -1.2, 0.17, 0.14], [1.7, -1.2, -0.17, 0.14], [-1.7, 1.2, 0.17, -0.14], [1.7, 1.2, -0.17, -0.14]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 6.0, 0.2), steel);
    leg.position.set(lx * 0.82, 3.3, lz * 0.82);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true; g.add(leg);
  }
  for (const yy of [2.2, 4.1]) {
    const ring = new THREE.Mesh(new THREE.BoxGeometry(3.1 - (yy - 2.2) * 0.35, 0.14, 2.3 - (yy - 2.2) * 0.28), steelD);
    ring.position.y = yy; g.add(ring);
  }
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 1.0), rust);
  crown.position.y = 6.1; crown.castShadow = true; g.add(crown);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.4, 8), steelD);
  pipe.position.y = 3.0; g.add(pipe);
  const winch = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.0), rust);
  winch.position.set(1.35, 0.98, 0.7); winch.castShadow = true; g.add(winch);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 10), steelD);
  drum.rotation.z = Math.PI / 2; drum.position.set(1.35, 1.62, 0.7); g.add(drum);
  const hut = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.25, 1.3), lam2({ color: "#a8b0a0" }));
  hut.position.set(-1.5, 1.12, 0.85); hut.castShadow = true; g.add(hut);
  return g;
};
/** The crater: rim torus + outer apron + inner bowl +
 *  glowing floor, built at origin around the pit axis. */
const makeCrater = () => {
  const g = new THREE.Group();
  const rockM = lam2({ map: rep(rockTex(), 4, 1), color: "#b09a78" });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(8.7, 1.25, 10, 40), rockM);
  rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1, 0.55); rim.position.y = 0.55;
  rim.castShadow = true; rim.receiveShadow = true; g.add(rim);
  const apron = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 13.4, 1.7, 40, 1, true), lam2({ map: rep(rockTex(), 5, 1), color: "#c2a87e" }));
  apron.position.y = -0.25; apron.receiveShadow = true; g.add(apron);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 2.4, 5.6, 40, 1, true),
    lam2({ map: rep(rockTex(), 5, 2), color: "#7d6248", side: THREE.DoubleSide }));
  bowl.position.y = -1.8; g.add(bowl);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(2.7, 28),
    new THREE.MeshBasicMaterial({ map: lavaTex() }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -4.55; g.add(floor);
  return g;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private fireLight: THREE.PointLight;
  private fog = new THREE.Fog("#e3c491", 20, 190);
  private sky: THREE.Mesh;
  private skyGolden = false;
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private clouds: THREE.Sprite[] = [];
  private cloudBase: { x: number; y: number; z: number; sp: number }[] = [];
  private crater: THREE.Group;
  private cap: THREE.Mesh;
  private rig: THREE.Group;
  private flames: THREE.Sprite[] = [];
  private flameBase: { x: number; z: number; w: number; h: number; ph: number }[] = [];
  private embers: THREE.Sprite[] = [];
  private emberBase: { x: number; z: number; sp: number; ph: number; s: number }[] = [];
  private glows: THREE.Sprite[] = [];
  private smoke: THREE.Sprite[] = [];
  private smokeBase: { x: number; z: number; sp: number; ph: number; s0: number }[] = [];
  private jets: THREE.Sprite[] = [];

  constructor(_kit: Kit) {
    const R = this.root;
    const r = rng(1971);
    // ---- light rig ----
    this.hemi = new THREE.HemisphereLight("#ffe8c8", "#6e5636", 0.55);
    this.sun = new THREE.DirectionalLight("#ffedd6", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.rim = new THREE.DirectionalLight("#ffd9b0", 0.35);
    this.fireLight = new THREE.PointLight("#ff8a3c", 0, 52, 1.6);
    this.fireLight.position.set(CRATER_POS[0], 2.2, CRATER_POS[2]);
    R.add(this.hemi, this.sun, this.sun.target, this.rim, this.rim.target, this.fireLight);
    // ---- backdrop dome ----
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(680, 28, 18),
      new THREE.MeshBasicMaterial({ map: skyTexDay(), side: THREE.BackSide, fog: false }));
    this.sky.layers.set(NOINK); R.add(this.sky);
    // ---- drifting layered clouds ----
    const pals = [CLOUD_DAY, CLOUD_DAY, CLOUD_GOLD];
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudHD(37 + i * 7, pals[i % 3]), transparent: true, depthWrite: false, opacity: 0.92 }));
      const bx = -90 + r() * 180, by = 22 + r() * 26, bz = -130 + r() * 80;
      sp.position.set(bx, by, bz);
      const w = 26 + r() * 30;
      sp.scale.set(w, w * 0.42, 1); sp.layers.set(NOINK);
      R.add(sp); this.clouds.push(sp);
      this.cloudBase.push({ x: bx, y: by, z: bz, sp: 0.24 + r() * 0.3 });
    }
    // ---- ground: one big sand sheet with the crater hole
    // cut into it (shape Y maps to -worldZ) ----
    const shape = new THREE.Shape();
    shape.moveTo(-170, -80); shape.lineTo(170, -80); shape.lineTo(170, 140); shape.lineTo(-170, 140); shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 26, 8.6, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const groundTex = rep(sandTex(), 0.16, 0.16);
    const ground = new THREE.Mesh(new THREE.ShapeGeometry(shape, 6), lam2({ map: groundTex }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true; R.add(ground);
    // scorch ring decal around the crater mouth
    const scorch = new THREE.Mesh(new THREE.PlaneGeometry(30, 30),
      new THREE.MeshBasicMaterial({ map: scorchTex(), transparent: true, depthWrite: false }));
    scorch.rotation.x = -Math.PI / 2; scorch.position.set(CRATER_POS[0], 0.05, CRATER_POS[2]);
    scorch.renderOrder = 1; R.add(scorch);
    // the dirt track the heroes walk in on
    const trackTex = rep(sandTex(), 0.3, 0.08);
    const track = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 30), lam2({ map: trackTex, color: "#f2e2b2" }));
    track.rotation.x = -Math.PI / 2; track.rotation.z = 0.05;
    track.position.set(0.3, 0.045, -3);
    track.receiveShadow = true; R.add(track);
    // ---- the crater + its living fire ----
    this.crater = makeCrater();
    this.crater.position.set(CRATER_POS[0], 0, CRATER_POS[2]);
    R.add(this.crater);
    const flameM = new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 });
    for (let i = 0; i < 20; i++) {
      const sp = new THREE.Sprite(flameM.clone());
      const aa = r() * Math.PI * 2, rr = Math.sqrt(r()) * 2.1;
      const bx = CRATER_POS[0] + Math.cos(aa) * rr, bz = CRATER_POS[2] + Math.sin(aa) * rr;
      sp.position.set(bx, -2, bz);
      sp.layers.set(NOINK);
      R.add(sp); this.flames.push(sp);
      this.flameBase.push({ x: bx, z: bz, w: 1.7 + r() * 1.1, h: 6.4 + r() * 3.0, ph: r() });
    }
    const glowM = new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4, color: "#ff9a3c" });
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Sprite(glowM.clone());
      sp.position.set(CRATER_POS[0] + (r() - 0.5) * 3, 1.8 + i * 0.9, CRATER_POS[2] + (r() - 0.5) * 3);
      const sc = 11 + r() * 6;
      sp.scale.set(sc, sc * 0.7, 1); sp.layers.set(NOINK);
      R.add(sp); this.glows.push(sp);
    }
    const embM = new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9, color: "#ffb050" });
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(embM.clone());
      sp.layers.set(NOINK);
      R.add(sp); this.embers.push(sp);
      this.emberBase.push({ x: CRATER_POS[0] + (r() - 0.5) * 4.4, z: CRATER_POS[2] + (r() - 0.5) * 4.4, sp: 0.5 + r() * 0.7, ph: r(), s: 0.16 + r() * 0.22 });
    }
    const smokeM = new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, opacity: 0.4, color: "#a89c8c" });
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(smokeM.clone());
      sp.layers.set(NOINK);
      R.add(sp); this.smoke.push(sp);
      this.smokeBase.push({ x: CRATER_POS[0] + (r() - 0.5) * 3.4, z: CRATER_POS[2] + (r() - 0.5) * 3.4, sp: 0.5 + r() * 0.5, ph: r(), s0: 4 + r() * 4 });
    }
    // raw-gas jets for the fresh crater (shot 3): pale
    // shimmering cones hissing out of the pit floor
    const jetM = new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, color: "#bfe2ff" });
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Sprite(jetM.clone());
      const aa = (i / 5) * Math.PI * 2 + 0.5;
      sp.position.set(CRATER_POS[0] + Math.cos(aa) * 1.7, -1.6, CRATER_POS[2] + Math.sin(aa) * 1.7);
      sp.scale.set(1.6, 4.6, 1); sp.layers.set(NOINK);
      R.add(sp); this.jets.push(sp);
    }
    // ---- the intact ground cap (shot 2 only) ----
    const capTex = rep(sandTex(), 0.16, 0.16);
    this.cap = new THREE.Mesh(new THREE.CircleGeometry(8.62, 36), lam2({ map: capTex }));
    this.cap.rotation.x = -Math.PI / 2;
    this.cap.position.set(CRATER_POS[0], 0.06, CRATER_POS[2]);
    this.cap.receiveShadow = true;
    R.add(this.cap);
    // ---- the rig (shots 2-3) ----
    this.rig = makeRig();
    this.rig.position.set(RIG_POS[0], 0, RIG_POS[2]);
    R.add(this.rig);
    // ---- dunes on the horizon ----
    const duneM = lam2({ map: rep(sandTex(), 0.03, 0.03), color: "#f0d6a2" });
    for (const [x, z, sx, sy] of [[-46, -72, 34, 7], [28, -88, 42, 9], [66, -58, 26, 5.5], [-78, -52, 24, 5], [2, -108, 55, 11], [-110, -80, 40, 8], [110, -84, 44, 8]] as const) {
      const dune = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), duneM);
      dune.scale.set(sx, sy, sx * 0.42);
      dune.position.set(x, -sy * 0.25, z);
      R.add(dune);
    }
    // ---- shrubs + rocks scattered over the plain ----
    const shrubSpots: [number, number, number][] = [[-6.8, -6.4, 1.1], [7.4, -8.8, 0.9], [-9.5, -16.5, 1.3], [9.8, -18.5, 1.0], [-12.5, -3.5, 0.8], [12.8, -5.5, 1.2], [5.6, -14.2, 0.75], [-4.4, -20.8, 0.9], [14.5, -24.5, 1.1], [-15, -27, 1.0]];
    shrubSpots.forEach(([x, z, s]) => {
      const sh = makeShrub(s);
      sh.position.set(x, 0, z); sh.rotation.y = x * 1.7;
      R.add(sh);
      blob(R, x, 0.05, z, 1.7 * s, 1.3 * s, 0.28);
    });
    const rockM2 = lam2({ map: rep(rockTex(), 1, 1), color: "#a08b6c" });
    for (const [x, z, s] of [[-3.9, -4.4, 0.5], [3.6, -5.6, 0.66], [-2.4, -11.8, 0.42], [6.9, -12.4, 0.55], [-7.8, -21.5, 0.8], [8.4, -22.5, 0.7]] as const) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM2);
      rock.position.set(x, s * 0.4, z); rock.rotation.set(r() * 3, r() * 3, r() * 3);
      rock.castShadow = true; rock.receiveShadow = true; R.add(rock);
    }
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
    const az = THREE.MathUtils.degToRad(Lp.az), el = THREE.MathUtils.degToRad(Lp.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    v.y = Math.max(v.y, 0.34);
    v.normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], tt = s.tau(t), Lp = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = new THREE.Vector3(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, Lp);
    this.hemi.color.set(Lp.sky); this.hemi.groundColor.set(Lp.ground); this.hemi.intensity = Lp.hemiI;
    this.sun.color.set(Lp.sunCol); this.sun.intensity = Lp.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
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
    // ---- backdrop dome swap on golden shots ----
    this.sky.visible = true;
    const golden = s.light === "golden";
    if (golden !== this.skyGolden) {
      this.skyGolden = golden;
      (this.sky.material as THREE.MeshBasicMaterial).map = golden ? skyTexGolden() : skyTexDay();
      (this.sky.material as THREE.MeshBasicMaterial).needsUpdate = true;
    }
    // ---- shot state: how alive is the fire? ----
    const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
    const fireK = id === 1 ? 1 : id === 2 ? 0 : id === 3 ? 0 : id === 4 ? smooth((u - 0.45) / 0.3) : 1;
    this.crater.visible = id !== 2;
    this.cap.visible = id === 2;
    this.fireLight.intensity = fireK * (95 + 14 * Math.sin(tt * 13.7) + 8 * Math.sin(tt * 29.3));
    // ---- STANDAR GERAK: everything that should move, moves ----
    // clouds drift
    for (let i = 0; i < this.clouds.length; i++) {
      const b = this.cloudBase[i], sp = this.clouds[i];
      sp.position.x = b.x + ((tt * b.sp) % 26);
      sp.position.y = b.y + Math.sin(tt * 0.11 + i * 1.7) * 0.5;
    }
    // flames dance: flicker in height, width and brightness
    for (let i = 0; i < this.flames.length; i++) {
      const b = this.flameBase[i], sp = this.flames[i];
      const on = fireK > 0.02;
      sp.visible = on;
      if (!on) continue;
      const fl = 0.82 + 0.26 * Math.sin(tt * 11 + b.ph * 41) + 0.1 * Math.sin(tt * 23 + b.ph * 17);
      const h = b.h * fireK * fl;
      sp.scale.set(b.w * (0.9 + 0.16 * Math.sin(tt * 9 + b.ph * 29)), h, 1);
      sp.position.set(b.x + Math.sin(tt * 3.1 + b.ph * 13) * 0.14, -4.35 + h / 2, b.z);
      (sp.material as THREE.SpriteMaterial).opacity = 0.88 * Math.min(1, fireK * 1.4);
    }
    // the fire's halo breathes
    this.glows.forEach((sp, i) => {
      sp.visible = fireK > 0.02;
      (sp.material as THREE.SpriteMaterial).opacity = (0.3 + 0.1 * Math.sin(tt * 7.3 + i * 2.1)) * fireK;
    });
    // embers rise, swirl and wink out
    for (let i = 0; i < this.embers.length; i++) {
      const b = this.emberBase[i], sp = this.embers[i];
      const eu = (tt * 0.07 * b.sp + b.ph) % 1;
      sp.visible = fireK > 0.1;
      sp.position.set(b.x + Math.sin(tt * 0.9 + b.ph * 9 + eu * 5) * 0.8 + eu * 1.6, -2.5 + eu * 11.5, b.z + Math.cos(tt * 0.7 + b.ph * 7) * 0.5);
      sp.scale.set(b.s, b.s, 1);
      (sp.material as THREE.SpriteMaterial).opacity = 0.9 * fireK * Math.sin(Math.PI * Math.min(1, eu * 1.2));
    }
    // smoke climbs off the fire and drifts
    for (let i = 0; i < this.smoke.length; i++) {
      const b = this.smokeBase[i], sp = this.smoke[i];
      const su = (tt * 0.05 * b.sp + b.ph) % 1;
      sp.visible = fireK > 0.25;
      sp.position.set(b.x + su * 5.5 + Math.sin(tt * 0.5 + b.ph * 8) * 0.4, 4.5 + su * 15, b.z);
      const ss = b.s0 + su * 11;
      sp.scale.set(ss, ss * 0.8, 1);
      (sp.material as THREE.SpriteMaterial).opacity = 0.34 * fireK * Math.sin(Math.PI * Math.min(1, su * 1.15));
    }
    // raw gas jets hiss on the fresh crater only
    this.jets.forEach((sp, i) => {
      sp.visible = id === 3;
      if (id !== 3) return;
      const p = 0.85 + 0.3 * Math.sin(tt * 17 + i * 1.9) + 0.08 * Math.sin(tt * 41 + i);
      sp.scale.set(1.6 * p, 4.6 * p, 1);
      (sp.material as THREE.SpriteMaterial).opacity = 0.34 + 0.14 * Math.sin(tt * 23 + i * 2.6);
    });
    // ---- the rig + the collapsing ground (1971) ----
    if (id === 2) {
      this.rig.visible = true;
      const shake = u > 0.45 ? (u - 0.45) * 0.055 : 0;
      const su = smooth((u - 0.8) / 0.2);
      this.rig.position.set(RIG_POS[0] - su * 0.9, -su * 1.7, RIG_POS[2]);
      this.rig.rotation.set(Math.sin(tt * 39) * shake * 0.6, 0, Math.sin(tt * 43) * shake + su * 0.4);
      // the ground disc itself gives way at the end
      const cu = smooth((u - 0.8) / 0.2);
      this.cap.position.set(CRATER_POS[0] + cu * 1.6, 0.06 - cu * 3.4, CRATER_POS[2]);
      this.cap.rotation.x = -Math.PI / 2 + cu * 0.65;
    } else if (id === 3) {
      this.rig.visible = true;
      this.rig.position.set(-4.8, -1.5, -19.5);
      this.rig.rotation.set(0.08, 0.3, 0.42);
    } else {
      this.rig.visible = false;
    }
    // ---------------- cast + effects ----------------
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const dir = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1);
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
      const e2 = this.fx(fi++);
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
