// The Sunda Strait, 27 August 1883, as one three.js scene
// for the Krakatau extreme-fact short: a bright tropical
// seascape — the near beach (hero + friend), a small bay,
// the far shore with a fishing village, and KRAKATAU island
// itself on the horizon, mid-eruption: a living ash plume
// of smoke sprites, crater glow, drifting clouds, swaying
// palms, scrolling sea. On the golden final shot the 3D
// island is hidden (it is GONE — Anak Krakatau is a cast
// billboard that rises in its place). Layered light rig:
// sun key w/ soft shadows + hemisphere fill + rim.
import * as THREE from "three";
import { Kit } from "./build";
import { ctex, rep, rng, cloudHD, CLOUD_DAY, CLOUD_GOLD, stoneHD, planks } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, camAt, ShotDef, ISLAND_POS } from "./story";

export const loadKit = (): Promise<Kit> => Promise.resolve({});

const lam2 = (p: THREE.MeshLambertMaterialParameters) => twoTone(new THREE.MeshLambertMaterial(p));

// ---------------- painted textures ----------------
/** Sky dome, day: saturated tropical blue melting to a warm
 *  cream horizon, a soft sun glow, and the low silhouettes
 *  of the Java + Sumatra headlands along the sea line. */
const skyTexDay = () => ctex("kraSkyDay", 2048, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#2f6fd0"); grad.addColorStop(0.34, "#6aa6dd"); grad.addColorStop(0.56, "#cfe2da");
  grad.addColorStop(0.72, "#f4e3ae"); grad.addColorStop(0.8, "#7fb0c9"); grad.addColorStop(1, "#3d74a8");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  const glow = g.createRadialGradient(1560, 270, 20, 1560, 270, 620);
  glow.addColorStop(0, "rgba(255,242,196,0.55)"); glow.addColorStop(1, "rgba(255,242,196,0)");
  g.fillStyle = glow; g.fillRect(0, 0, 2048, 1024);
  // distant headland silhouettes at the horizon band
  g.fillStyle = "rgba(64,90,104,0.5)";
  g.beginPath(); g.moveTo(0, 822);
  g.quadraticCurveTo(300, 770, 620, 806); g.quadraticCurveTo(900, 836, 1240, 800);
  g.quadraticCurveTo(1560, 772, 2048, 812); g.lineTo(2048, 850); g.lineTo(0, 850); g.closePath(); g.fill();
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,250,230" : "30,50,70"},${0.02 + r() * 0.03})`; g.fillRect(r() * 2048, r() * 1024, 2.2, 2.2); }
});
/** Golden-hour dome (shot 7): amber dusk over a calm sea. */
const skyTexGolden = () => ctex("kraSkyGolden", 2048, 1024, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#3a2350"); grad.addColorStop(0.36, "#a04a3c"); grad.addColorStop(0.6, "#f09a44");
  grad.addColorStop(0.76, "#f7c46a"); grad.addColorStop(0.84, "#7a6a8c"); grad.addColorStop(1, "#2e2438");
  g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
  const glow = g.createRadialGradient(1024, 580, 20, 1024, 580, 700);
  glow.addColorStop(0, "rgba(255,186,102,0.45)"); glow.addColorStop(1, "rgba(255,186,102,0)");
  g.fillStyle = glow; g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = "rgba(34,20,34,0.55)";
  g.fillRect(0, 806, 2048, 60);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,210,160" : "24,8,8"},${0.02 + r() * 0.03})`; g.fillRect(r() * 2048, r() * 1024, 2.2, 2.2); }
});
/** soft radial glow sprite (crater fire + sun sparkle) */
const glowTex = () => ctex("kraGlow", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,244,214,1)"); gr.addColorStop(0.18, "rgba(255,226,160,0.75)");
  gr.addColorStop(0.5, "rgba(255,205,120,0.28)"); gr.addColorStop(1, "rgba(255,205,120,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** a soft smoke puff: layered translucent blobs, no hard
 *  edge — grey and dense enough to read as an ash column
 *  against the bright tropical sky */
const smokeTex = () => ctex("kraSmoke", 128, 128, (g) => {
  for (const [x, y, rad, a] of [[64, 70, 44, 0.52], [44, 56, 30, 0.46], [86, 52, 28, 0.44], [64, 40, 24, 0.38]] as const) {
    const gr = g.createRadialGradient(x, y, 2, x, y, rad);
    gr.addColorStop(0, `rgba(104,107,114,${a})`); gr.addColorStop(1, "rgba(104,107,114,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
});
/** volcanic rock for the island cones: wavy horizontal
 *  strata bands in grey-browns with speckle and dark
 *  runoff streaks — layered lava rock, NOT brickwork */
const rockTex = () => ctex("kraRockStrata", 512, 512, (g, r) => {
  g.fillStyle = "#8d7d68"; g.fillRect(0, 0, 512, 512);
  const bands = ["#97836c", "#857258", "#a08b6f", "#77644e", "#8d7a5f", "#6e5c46"];
  let y = 0, bi = 0;
  while (y < 512) {
    const bh = 26 + r() * 22;
    g.fillStyle = bands[bi++ % bands.length];
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + bi * 2.1) * 3.5);
    g.lineTo(512, y + bh); g.lineTo(0, y + bh); g.closePath(); g.fill();
    y += bh;
  }
  for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "235,220,195" : "38,28,18"},${0.04 + r() * 0.07})`; g.fillRect(r() * 512, r() * 512, 2.2, 2.2); }
  g.strokeStyle = "rgba(40,30,20,0.20)"; g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = r() * 512, y0 = r() * 300, len = 60 + r() * 130;
    g.lineWidth = 2.5 + r() * 4;
    g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 6, y0 + len / 2, x - 3, y0 + len); g.stroke();
  }
});
/** sea surface: deep teal with lighter crest streaks and
 *  sun glints — tiles and scrolls slowly in update(). */
const seaTex = () => ctex("kraSea", 512, 512, (g, r) => {
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#1d6f8e"); grad.addColorStop(1, "#155a7a");
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(190,235,240,0.35)"; g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const y = r() * 512, x = r() * 420, len = 26 + r() * 70;
    g.lineWidth = 1.6 + r() * 2.2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - 3 - r() * 4, x + len, y); g.stroke();
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,240,${0.05 + r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 2.4, 1.6); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "220,245,245" : "8,40,60"},${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 512, 2.2, 2.2); }
});
/** beach sand: warm, speckled, with shell flecks and a
 *  darker wet band baked along one edge */
const sandTex = () => ctex("kraSand", 512, 512, (g, r) => {
  g.fillStyle = "#e3c491"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "250,236,200" : "150,116,70"},${0.04 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2.3, 2.3); }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = r() > 0.5 ? "#f4ead2" : "#c9a06a";
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 4, 2 + r() * 2.4, r() * 3, 0, 7); g.fill();
  }
});
const blobTex = () => ctex("kraBlob", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 126);
  gr.addColorStop(0, "rgba(16,8,2,0.55)"); gr.addColorStop(0.6, "rgba(16,8,2,0.3)"); gr.addColorStop(1, "rgba(16,8,2,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

// ---------------- builders ----------------
const blob = (parent: THREE.Object3D, x: number, y: number, z: number, sx: number, sz: number, op = 0.9) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz),
    new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: op }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; parent.add(m);
  return m;
};
/** A coconut palm: leaning segmented trunk + a crown of
 *  arched frond planes. Sways as one group in update(). */
const makePalm = (h = 6.4, lean = 0.16) => {
  const g = new THREE.Group();
  const trunkM = lam2({ color: "#8a6844" });
  const seg = 6, pts: THREE.Vector3[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    pts.push(new THREE.Vector3(Math.sin(u * lean) * h * 0.55, u * h, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.14, 6), trunkM);
  trunk.castShadow = true; g.add(trunk);
  const top = pts[seg];
  const frondM = lam2({ color: "#3f8f3f", side: THREE.DoubleSide });
  const frondM2 = lam2({ color: "#57a83e", side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.9, 1, 4), i % 2 ? frondM : frondM2);
    const pos = fr.geometry.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < pos.count; j++) {
      const y = pos.getY(j);
      pos.setZ(j, -(((y + 1.45) / 2.9) ** 2) * 1.15);
    }
    pos.needsUpdate = true;
    fr.position.copy(top);
    fr.rotation.set(0, a, 0);
    fr.rotateX(-Math.PI / 2 + 0.5);
    fr.translateY(1.45);
    fr.castShadow = true;
    g.add(fr);
  }
  const nutM = lam2({ color: "#6e5230" });
  for (const [nx, nz] of [[0.18, 0.1], [-0.14, 0.16], [0.02, -0.2]] as const) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), nutM);
    nut.position.set(top.x + nx, top.y - 0.22, top.z + nz);
    g.add(nut);
  }
  return g;
};
/** A far-shore fishing hut: stilt box + steep prism roof. */
const makeHut = (w = 2.6, h = 1.7, wall = "#c9a06a") => {
  const g = new THREE.Group();
  const wallM = lam2({ color: wall });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.8), wallM);
  body.position.y = 0.85 + h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
  const roofM = lam2({ color: "#7a4a26" });
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.78, 1.15, 4, 1), roofM);
  roof.position.y = 0.85 + h + 0.55; roof.rotation.y = Math.PI / 4; roof.scale.z = 0.72; roof.castShadow = true; g.add(roof);
  const legM = lam2({ color: "#5e4028" });
  for (const [lx, lz] of [[-w / 2 + 0.2, -w * 0.3], [w / 2 - 0.2, -w * 0.3], [-w / 2 + 0.2, w * 0.3], [w / 2 - 0.2, w * 0.3]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), legM);
    leg.position.set(lx, 0.45, lz); g.add(leg);
  }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.6), new THREE.MeshBasicMaterial({ color: "#2c3844" }));
  win.position.set(0.3, 0.85 + h / 2, w * 0.4 + 0.01); g.add(win);
  return g;
};
/** Krakatau island: two rocky cones (the main cone tall,
 *  a shoulder cone beside it) with a notched crater rim. */
const makeIsland = () => {
  const g = new THREE.Group();
  const rockM = lam2({ map: rep(rockTex(), 3, 2), color: "#a39684" });
  const darkM = lam2({ color: "#6e6154" });
  const main = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 13.5, 13, 24, 1), rockM);
  main.position.y = 6.5; main.castShadow = true; g.add(main);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.55, 8, 20), darkM);
  rim.rotation.x = Math.PI / 2; rim.position.y = 13.0; g.add(rim);
  const crater = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 1.2, 1.1, 16),
    new THREE.MeshBasicMaterial({ color: "#2a1c12" }));
  crater.position.y = 12.8; g.add(crater);
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 8.5, 8.5, 20, 1), rockM);
  shoulder.position.set(-10.5, 4.25, 2.5); shoulder.castShadow = true; g.add(shoulder);
  const greenM = lam2({ color: "#4d7d3a" });
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(12.8, 14.6, 1.6, 24, 1), greenM);
  skirt.position.y = 0.8; g.add(skirt);
  return g;
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private rim: THREE.DirectionalLight;
  private fog = new THREE.Fog("#c8a888", 18, 170);
  private sky: THREE.Mesh;
  private skyGolden = false;
  private sunCache = new Map<number, THREE.Vector3>();
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private clouds: THREE.Sprite[] = [];
  private cloudBase: { x: number; y: number; z: number; sp: number }[] = [];
  private plume: THREE.Sprite[] = [];
  private plumeBase: { x: number; z: number; sp: number; ph: number; s0: number }[] = [];
  private craterGlows: THREE.Sprite[] = [];
  private palms: THREE.Group[] = [];
  private island: THREE.Group;
  private seaMat: THREE.MeshLambertMaterial;

  constructor(_kit: Kit) {
    const R = this.root;
    const r = rng(1883);
    // ---- light rig ----
    this.hemi = new THREE.HemisphereLight("#ffe8c8", "#4a3423", 0.55);
    this.sun = new THREE.DirectionalLight("#ffedd6", 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.rim = new THREE.DirectionalLight("#ffd9b0", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.rim, this.rim.target);
    // ---- backdrop dome ----
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(680, 28, 18),
      new THREE.MeshBasicMaterial({ map: skyTexDay(), side: THREE.BackSide, fog: false }));
    this.sky.layers.set(NOINK); R.add(this.sky);
    // ---- drifting layered clouds ----
    const pals = [CLOUD_DAY, CLOUD_DAY, CLOUD_GOLD];
    for (let i = 0; i < 9; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudHD(31 + i * 7, pals[i % 3]), transparent: true, depthWrite: false, opacity: 0.92 }));
      const bx = -90 + r() * 180, by = 20 + r() * 26, bz = -120 + r() * 70;
      sp.position.set(bx, by, bz);
      const w = 26 + r() * 30;
      sp.scale.set(w, w * 0.42, 1); sp.layers.set(NOINK);
      R.add(sp); this.clouds.push(sp);
      this.cloudBase.push({ x: bx, y: by, z: bz, sp: 0.24 + r() * 0.3 });
    }
    // ---- the island + its living eruption plume ----
    this.island = makeIsland();
    this.island.position.set(ISLAND_POS[0], 0, ISLAND_POS[2]);
    R.add(this.island);
    const smokeM = new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, opacity: 0.5, color: "#c9ccd2" });
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Sprite(smokeM.clone());
      sp.position.set(ISLAND_POS[0], 14, ISLAND_POS[2]);
      sp.layers.set(NOINK);
      R.add(sp); this.plume.push(sp);
      this.plumeBase.push({ x: ISLAND_POS[0] + (r() - 0.5) * 3, z: ISLAND_POS[2] + (r() - 0.5) * 3, sp: 0.55 + r() * 0.5, ph: r(), s0: 5 + r() * 6 });
    }
    const glowM = new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, opacity: 0.85, color: "#ff9a3c" });
    for (let i = 0; i < 3; i++) {
      const sp = new THREE.Sprite(glowM.clone());
      sp.position.set(ISLAND_POS[0] + (r() - 0.5) * 2.4, 13.4, ISLAND_POS[2] + (r() - 0.5) * 2.4);
      const sc = 4 + r() * 3;
      sp.scale.set(sc, sc, 1); sp.layers.set(NOINK);
      R.add(sp); this.craterGlows.push(sp);
    }
    // ---- sea + shores ----
    this.seaMat = lam2({ map: rep(seaTex(), 26, 26) });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), this.seaMat);
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, -60);
    sea.receiveShadow = true; R.add(sea);
    const sandM = lam2({ map: rep(sandTex(), 8, 3) });
    const beach = new THREE.Mesh(new THREE.PlaneGeometry(90, 17), sandM);
    beach.rotation.x = -Math.PI / 2; beach.position.set(0, 0.04, -0.5);
    beach.receiveShadow = true; R.add(beach);
    const farSand = new THREE.Mesh(new THREE.PlaneGeometry(90, 7), sandM);
    farSand.rotation.x = -Math.PI / 2; farSand.position.set(0, 0.04, -19.5);
    farSand.receiveShadow = true; R.add(farSand);
    blob(R, 0, 0.06, -19.5, 60, 6, 0.18);
    // ---- far-shore village: huts + palms across the bay ----
    const hutSpots: [number, number, number][] = [[-6.4, -20.5, 0.2], [-2.8, -21.5, -0.12], [1.2, -20.8, 0.1], [4.8, -21.6, -0.2], [8.2, -20.4, 0.16]];
    hutSpots.forEach(([x, z, rot], i) => {
      const hut = makeHut(2.4 + (i % 3) * 0.35, 1.6 + (i % 2) * 0.3, i % 2 ? "#c9a06a" : "#b98d5a");
      hut.position.set(x, 0, z); hut.rotation.y = rot;
      R.add(hut);
    });
    // ---- palms: two framing the near beach, more far shore ----
    const palmSpots: [number, number, number][] = [[-5.6, -5.5, 0.9], [5.9, -6.2, -0.7], [-8.6, -19.8, 0.4], [7.2, -19.6, -0.5], [0.4, -22.3, 0.2]];
    palmSpots.forEach(([x, z, ry], i) => {
      const palm = makePalm(5.6 + (i % 3) * 0.7, 0.13 + (i % 4) * 0.03);
      palm.position.set(x, 0, z); palm.rotation.y = ry;
      R.add(palm); this.palms.push(palm);
      blob(R, x, 0.05, z, 2.6, 1.8, 0.3);
    });
    // ---- scattered beach rocks ----
    const rockM = lam2({ map: rep(stoneHD("kraRockS"), 1, 1), color: "#a3988a" });
    for (const [x, z, s] of [[-3.9, -3.4, 0.5], [3.4, -4.6, 0.7], [-2.2, -6.8, 0.42], [6.8, -3.2, 0.55]] as const) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockM);
      rock.position.set(x, s * 0.4, z); rock.rotation.set(r() * 3, r() * 3, r() * 3);
      rock.castShadow = true; rock.receiveShadow = true; R.add(rock);
    }
    // a beached wooden boat hull on the near shore (set dressing)
    const hullM = lam2({ map: rep(planks(), 2, 1), color: "#a9805a" });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 1.2), hullM);
    hull.position.set(-7.6, 0.35, -2.6); hull.rotation.set(0, 0.5, 0.06); hull.castShadow = true; R.add(hull);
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
    // ---- the island is GONE on the final shot ----
    this.island.visible = id !== 7;
    // ---- STANDAR GERAK: everything that should move, moves ----
    // the sea scrolls gently toward shore
    if (this.seaMat.map) { this.seaMat.map.offset.y = -tt * 0.006; this.seaMat.map.offset.x = Math.sin(tt * 0.05) * 0.01; }
    // clouds drift
    for (let i = 0; i < this.clouds.length; i++) {
      const b = this.cloudBase[i], sp = this.clouds[i];
      sp.position.x = b.x + ((tt * b.sp) % 26);
      sp.position.y = b.y + Math.sin(tt * 0.11 + i * 1.7) * 0.5;
    }
    // palms sway in the sea breeze (harder when the wave comes)
    const swayAmp = id === 5 ? 0.05 : 0.022;
    this.palms.forEach((palm, i) => {
      palm.rotation.z = Math.sin(tt * (id === 5 ? 3.1 : 1.3) + i * 1.9) * swayAmp;
      palm.rotation.x = Math.cos(tt * 1.1 + i * 2.6) * swayAmp * 0.6;
    });
    // eruption plume: sprites rise, swell, drift and fade —
    // full violence on shot 1, a thinner column on shot 2,
    // gone afterwards
    const plumeK = id === 1 ? 1 : id === 2 ? 0.45 : 0;
    for (let i = 0; i < this.plume.length; i++) {
      const b = this.plumeBase[i], sp = this.plume[i];
      const u = (tt * 0.055 * b.sp + b.ph) % 1;
      sp.position.set(
        b.x + Math.sin(tt * 0.6 + b.ph * 7) * 0.5 + u * 2.6,
        13.6 + u * 17,
        b.z + Math.cos(tt * 0.5 + b.ph * 5) * 0.4,
      );
      const sc3 = (b.s0 + u * 15) * (0.4 + plumeK * 0.6);
      sp.scale.set(sc3, sc3 * 0.82, 1);
      (sp.material as THREE.SpriteMaterial).opacity = 0.8 * plumeK * Math.sin(Math.PI * Math.min(1, u * 1.15));
    }
    // crater fire breathes while the island lives
    this.craterGlows.forEach((sp, i) => {
      const on = id <= 2 ? 1 : 0;
      const k = (0.8 + 0.22 * Math.sin(tt * 11 + i * 2.4) + 0.08 * Math.sin(tt * 27 + i)) * on;
      const base = 4 + i;
      sp.scale.set(base * (0.7 + k * 0.5), base * (0.7 + k * 0.5), 1);
      (sp.material as THREE.SpriteMaterial).opacity = 0.85 * k;
    });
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
