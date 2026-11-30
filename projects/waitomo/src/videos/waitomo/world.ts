// The Waitomo glowworm cave as one three.js
// scene for the Waitomo short — the SAMPLE
// style (mromidev/claude-animated-shorts):
// textured low-poly 3D, and THOUSANDS of soft
// round glow points pulsing on every ceiling.
// Seven cave chambers along X over one black
// underground river: A the hook grotto (0), B
// the wide grotto (-30), C the ceiling colony
// (+30), D the thread forest (+60), E the trap
// (+90), F the silence run (+120), G the
// dimming + farewell (+150). Every camera
// looks roughly -Z and the cast sprites act
// inside the 3D space. The set is dark; the
// CHARACTERS are not — a front cool key, a
// lifted shade floor and the warm lantern
// bounce keep every face readable. NO square
// plane ever reads as a glow: every light
// point is a round soft sprite or a point.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, CEIL_Y, BOAT_ZC, DECK, THREAD_D, WORM_E, boatBob, boatRoll, boatPitch, boatDrift, flashWin } from "./story";
import { ctex, rep, rng, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";

const lam2 = (map: THREE.Texture | null, color: THREE.ColorRepresentation, o: { rx?: number; ry?: number; rough?: number } = {}) => {
  if (map && (o.rx || o.ry)) map = rep(map, o.rx ?? 1, o.ry ?? 1);
  return twoTone(new T.MeshLambertMaterial({ map: map ?? undefined, color }));
};

// sky dome texture: the preset's sky colour
// melting into its horizon (deep cave blue)
const skyTexDay = (Lp: LightPreset, key: string) => {
  const top = untone(Lp.sky).lerp(new THREE.Color("#1f5fc4"), 0.72), hor = untone(Lp.hor);
  const mid = untone(Lp.sky).lerp(new THREE.Color("#5b9bd5"), 0.35);
  return ctex(`sky_${key}`, 64, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, `#${top.getHexString()}`);
    gr.addColorStop(0.55, `#${mid.getHexString()}`);
    gr.addColorStop(0.78, `#${hor.getHexString()}`);
    gr.addColorStop(1, `#${hor.getHexString()}`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  });
};

// cave rock: dark blue-grey strata with damp
// sheen streaks and speckle
const rockTex = () => ctex("rockHD", 512, 512, (g, r) => {
  g.fillStyle = "#39424f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(${18 + r() * 30 | 0},${24 + r() * 30 | 0},${34 + r() * 34 | 0},${0.16 + r() * 0.2})`;
    const y = r() * 512; g.fillRect(0, y, 512, 3 + r() * 16);
  }
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.6 ? `rgba(10,14,20,${0.1 + r() * 0.25})` : `rgba(150,170,195,${0.05 + r() * 0.13})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3);
  }
  for (let i = 0; i < 26; i++) {
    const x = r() * 512;
    const gr = g.createLinearGradient(x, 0, x + 8, 0);
    gr.addColorStop(0, "rgba(140,180,210,0)"); gr.addColorStop(0.5, "rgba(140,180,210,0.10)"); gr.addColorStop(1, "rgba(140,180,210,0)");
    g.fillStyle = gr; g.fillRect(x, r() * 200, 8, 200 + r() * 300);
  }
});
// boat timber: dark warm planks
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#5d4128"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 36) { g.fillStyle = "rgba(30,18,8,0.55)"; g.fillRect(0, y, 256, 3); }
  for (let i = 0; i < 700; i++) {
    g.fillStyle = `rgba(${20 + r() * 60 | 0},${12 + r() * 36 | 0},6,${0.08 + r() * 0.16})`;
    g.fillRect(r() * 256, r() * 256, 4 + r() * 22, 1.4);
  }
});
// the black river: near-black blue with faint
// current streaks (scrolled slowly in update)
const waterTex = () => ctex("riverHD", 512, 512, (g, r) => {
  g.fillStyle = "#0d2438"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${6 + r() * 16 | 0},${20 + r() * 30 | 0},${34 + r() * 40 | 0},0.25)`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 30, 3 + r() * 8, 0, 0, 7); g.fill();
  }
  g.lineWidth = 1.6;
  for (let i = 0; i < 130; i++) {
    g.strokeStyle = `rgba(110,180,215,${0.05 + r() * 0.1})`;
    const y = r() * 512, x = r() * 512, l = 20 + r() * 70;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 6, x + l, y); g.stroke();
  }
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** the soft round glow dot — the ONLY shape a
 *  glow point may take in this cave */
const glowDotTex = () => ctex("glowDot", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.25, "rgba(190,250,255,0.85)");
  gr.addColorStop(0.55, "rgba(110,225,250,0.32)");
  gr.addColorStop(1, "rgba(80,200,240,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

export const loadKit = () => Promise.resolve({});

type Puff = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string; speed: number };
type GlowMat = { m: T.PointsMaterial; base: number; op: number; ph: number };
type GlowSprite = { sp: T.Sprite; ph: number; base: number; s0: number };
type ThreadG = { g: T.Group; ph: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0x0a1424, 13, 96);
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
  private puffs: Puff[] = [];
  private glowMats: GlowMat[] = [];
  private glowSprites: GlowSprite[] = [];
  private threadGs: ThreadG[] = [];
  private boats: T.Group[] = [];
  private lanternGlows: T.Sprite[] = [];
  private waterTex!: T.Texture;
  private sunCache = new Map<number, T.Vector3>();
  private lpCache = new Map<string, LightPreset>();

  constructor(_kit?: unknown) {
    const r = rng(4242);
    const rockM = lam2(rep(rockTex(), 3, 2), "#7d8898", { rough: 1 });
    const ceilM = lam2(rep(rockTex(), 4, 6), "#626c7c", { rough: 1 });
    const wallM = lam2(rep(rockTex(), 6, 2), "#67727f", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 2, 2), "#a97d52", { rough: 1 });
    const woodDarkM = lam2(rep(woodTex(), 1, 1), "#7c5a38", { rough: 1 });
    const waterT = rep(waterTex(), 2, 7);
    this.waterTex = waterT;
    const waterM = lam2(waterT, "#8fb8cf", { rough: 1 });
    const glowT = glowDotTex();
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    const lp0 = LIGHTS.night;
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(lp0, "night"), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);

    // lights
    this.hemi = new T.HemisphereLight(0x33507e, 0x131c28, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xa9c6ff, 1.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0x9fd4ff, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffc98a, 14, 30, 1.6);
    this.group.add(this.bounce);

    const box = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
      const ms = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      ms.position.set(x, y, z); ms.receiveShadow = true; parent.add(ms); return ms;
    };

    // ---------- one chamber builder ----------
    const buildSet = (cx: number, si: number) => {
      const g = new T.Group(); this.group.add(g);
      // the black river + rock banks + walls + ceiling shell
      const wtr = new T.Mesh(new T.PlaneGeometry(13.4, 50), waterM);
      wtr.rotation.x = -Math.PI / 2; wtr.position.set(cx, 0, -16); wtr.receiveShadow = true; g.add(wtr);
      box(wallM, 4.6, 1.1, 50, cx - 8.6, 0.05, -16, g);
      box(wallM, 4.6, 1.1, 50, cx + 8.6, 0.05, -16, g);
      box(wallM, 5, 11.5, 50, cx - 12.6, 4.4, -16, g);
      box(wallM, 5, 11.5, 50, cx + 12.6, 4.4, -16, g);
      box(wallM, 30, 11.5, 4, cx, 4.4, -40.5, g);
      box(ceilM, 28, 1.4, 50, cx, CEIL_Y + 0.7, -16, g);
      // the entrance arch behind the camera (the
      // camera always passes between its pillars)
      box(rockM, 3.4, 10.5, 3, cx - 8.8, 4.4, 7.5, g);
      box(rockM, 3.4, 10.5, 3, cx + 8.8, 4.4, 7.5, g);
      box(rockM, 21, 2.4, 3, cx, 9.6, 7.5, g);
      // boulders on the banks
      for (let i = 0; i < 7; i++) {
        const s = rr2(0.4, 1.3), side = i % 2 ? 1 : -1;
        const b = new T.Mesh(new T.DodecahedronGeometry(s, 0), rockM);
        b.position.set(cx + side * rr2(7.2, 9.6), s * 0.4, rr2(-34, 2));
        b.rotation.set(r() * 3, r() * 3, r() * 3); b.scale.y = 0.7;
        b.castShadow = true; g.add(b);
      }
      // stalactites (tips stay clear of the actor
      // corridor) + stalagmites on the banks
      const coneGeo = new T.ConeGeometry(1, 1, 7);
      for (let i = 0; i < 26; i++) {
        const x = cx + rr2(-11, 11), z = rr2(-36, -1);
        let len = rr2(0.8, 3.2);
        if (Math.abs(x - cx) < 3.4 && z > -13) len = Math.min(len, 1.5);
        const c = new T.Mesh(coneGeo, i % 3 ? rockM : ceilM);
        c.scale.set(rr2(0.35, 0.9), len, rr2(0.35, 0.9));
        c.rotation.x = Math.PI;
        c.position.set(x, CEIL_Y - len / 2 + 0.05, z);
        c.castShadow = true; g.add(c);
      }
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1, h = rr2(0.5, 1.5);
        const c = new T.Mesh(coneGeo, rockM);
        c.scale.set(rr2(0.3, 0.6), h, rr2(0.3, 0.6));
        c.position.set(cx + side * rr2(7.0, 9.4), 0.5 + h / 2, rr2(-32, 0));
        g.add(c);
      }
      // ---- THE GLOW FIELD: two pulsing Points
      // layers on the ceiling + the mirrored
      // shimmer on the black water below
      const mkLayer = (n: number, yBase: number, yJit: number, z0: number, z1: number, xR: number, size: number, col: THREE.Color, op: number) => {
        const pos = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          pos[i * 3] = cx + rr2(-xR, xR);
          pos[i * 3 + 1] = yBase - r() * yJit;
          pos[i * 3 + 2] = rr2(z0, z1);
        }
        const geo = new T.BufferGeometry();
        geo.setAttribute("position", new T.BufferAttribute(pos, 3));
        const m = new T.PointsMaterial({
          map: glowT, size, transparent: true, opacity: op, depthWrite: false,
          blending: T.AdditiveBlending, color: col, sizeAttenuation: true,
        });
        const pts = new T.Points(geo, m);
        pts.frustumCulled = false; g.add(pts);
        this.glowMats.push({ m, base: size, op, ph: r() * 6.28 });
      };
      mkLayer(430, CEIL_Y - 0.28, 0.35, -36, -9, 10.5, 0.52, new T.Color(0.5, 1.9, 2.2), 0.95);  // the galaxy
      mkLayer(300, CEIL_Y - 0.28, 0.35, -34, -3, 10.5, 0.33, new T.Color(0.42, 1.5, 2.6), 0.85); // the near dust
      mkLayer(200, 0.07, 0, -34, -7, 6, 0.42, new T.Color(0.3, 1.0, 1.25), 0.32);                 // the reflection
      // hero glow blobs: soft sprites pulsing out of phase
      for (let i = 0; i < 13; i++) {
        const sm = new T.SpriteMaterial({
          map: glowT, color: "#79e6ff", transparent: true, opacity: 0.4,
          depthWrite: false, blending: T.AdditiveBlending,
        });
        const sp = new T.Sprite(sm);
        const s0 = rr2(1.1, 2.3);
        sp.scale.set(s0, s0, 1);
        sp.position.set(cx + rr2(-9.5, 9.5), CEIL_Y - 0.55, rr2(-33, -7));
        g.add(sp);
        this.glowSprites.push({ sp, ph: r() * 6.28, base: rr2(0.3, 0.5), s0 });
      }
      // ---- TRAP THREAD clusters: sticky silk
      // lines + mucus beads, swaying as one
      const threadAt = (x: number, z: number, n: number, lMin: number, lMax: number) => {
        const grp = new T.Group();
        grp.position.set(x, CEIL_Y - 0.2, z);
        const lp2: number[] = [], beads: number[] = [];
        for (let i = 0; i < n; i++) {
          const dx = rr2(-0.55, 0.55), dz = rr2(-0.4, 0.4), len = rr2(lMin, lMax);
          const bx = dx * 1.25, bz = dz * 1.25;
          lp2.push(dx, 0, dz, bx, -len, bz);
          for (const t of [0.3, 0.55, 0.8, 1]) beads.push(dx + (bx - dx) * t, -len * t, dz + (bz - dz) * t);
        }
        const lg = new T.BufferGeometry();
        lg.setAttribute("position", new T.BufferAttribute(new Float32Array(lp2), 3));
        grp.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: "#a8e2f2", transparent: true, opacity: 0.5 })));
        const bg = new T.BufferGeometry();
        bg.setAttribute("position", new T.BufferAttribute(new Float32Array(beads), 3));
        const bp = new T.Points(bg, new T.PointsMaterial({
          map: glowT, size: 0.15, transparent: true, opacity: 0.9, depthWrite: false,
          blending: T.AdditiveBlending, color: new T.Color(0.7, 1.6, 1.85), sizeAttenuation: true,
        }));
        bp.frustumCulled = false;
        grp.add(bp);
        g.add(grp);
        this.threadGs.push({ g: grp, ph: r() * 6.28 });
      };
      const spots: [number, number][] = si === 3
        ? THREAD_D
        : [[-4.4, -6.5], [-2.6, -9.5], [2.8, -7], [4.6, -10.5], [0.4, -12]];
      for (const [ox, oz] of spots) threadAt(cx + ox, oz, 8 + (r() * 5 | 0), 1.8, 3.3);
      if (si === 4) threadAt(WORM_E[0], WORM_E[2], 12, 2.4, 3.2); // shot 5's hero trap
      // ---- THE BOAT (its bobbing group rides the
      // SHARED story.ts functions cast.ts uses)
      const boat = new T.Group();
      boat.position.set(cx, 0, BOAT_ZC);
      box(woodM, 2.9, 0.62, 5.6, 0, 0.33, 0, boat);
      box(woodDarkM, 0.18, 0.18, 5.6, -1.38, 0.7, 0, boat);
      box(woodDarkM, 0.18, 0.18, 5.6, 1.38, 0.7, 0, boat);
      box(woodDarkM, 2.9, 0.18, 0.2, 0, 0.7, -2.72, boat);
      box(woodDarkM, 2.9, 0.18, 0.2, 0, 0.7, 2.72, boat);
      box(woodDarkM, 2.5, 0.1, 0.5, 0, 0.52, -1.8, boat);
      box(woodDarkM, 2.5, 0.1, 0.5, 0, 0.52, 0, boat);
      box(woodDarkM, 2.5, 0.1, 0.5, 0, 0.52, 1.8, boat);
      const pole = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 1.6, 6), woodDarkM);
      pole.position.set(-1.0, 1.35, -1.7); boat.add(pole);
      const lamp = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), new T.MeshBasicMaterial({ color: "#ffd9a0" }));
      lamp.position.set(-1.0, 2.2, -1.7); boat.add(lamp);
      const lgm = new T.SpriteMaterial({
        map: glowT, color: "#ffca7a", transparent: true, opacity: 0.5,
        depthWrite: false, blending: T.AdditiveBlending,
      });
      const lglow = new T.Sprite(lgm);
      lglow.scale.set(1.7, 1.7, 1); lglow.position.set(-1.0, 2.2, -1.7);
      boat.add(lglow);
      this.lanternGlows.push(lglow);
      g.add(boat);
      this.boats.push(boat);
      // a breath of cave mist at the far end
      this.addPuff(cx + rr2(-3, 3), 2.6, -31, 17, 0.5, "#5a7396", si * 13 + 7, 0.012);
    };
    SET_CXS.forEach((cx, si) => buildSet(cx, si));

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
    // the warm lantern bounce rides the current
    // chamber's boat (halved in the silence shot)
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.05 * Math.sin(tt * 13) + 0.04 * Math.sin(tt * 7.3 + 1);
    this.bounce.position.set(cx - 1.0, 2.3, BOAT_ZC - 1.7 + boatDrift(tt));
    this.bounce.intensity = (id === 6 ? 8.5 : 14) * flick;
    this.bounce.color.set("#ffc98a");

    // ---- STANDAR GERAK: everything that should move, moves ----
    // the glow field pulses; in shot 7 the whole
    // ceiling dims as one when the torch flashes
    const dim = 1 - 0.62 * flashWin(f);
    for (const gm of this.glowMats) {
      gm.m.size = gm.base * (1 + 0.17 * Math.sin(tt * 2.2 + gm.ph)) * (0.75 + 0.25 * dim);
      gm.m.opacity = gm.op * (0.82 + 0.18 * Math.sin(tt * 1.9 + gm.ph)) * dim;
    }
    for (const gs of this.glowSprites) {
      const m = gs.sp.material as T.SpriteMaterial;
      m.opacity = gs.base * (0.68 + 0.32 * Math.sin(tt * 1.7 + gs.ph)) * dim;
      const s2 = gs.s0 * (1 + 0.1 * Math.sin(tt * 1.7 + gs.ph));
      gs.sp.scale.set(s2, s2, 1);
    }
    // the trap threads sway, barely, in the cave air
    for (const th of this.threadGs) {
      th.g.rotation.x = Math.sin(tt * 0.6 + th.ph) * 0.02;
      th.g.rotation.z = Math.cos(tt * 0.5 + th.ph) * 0.025;
    }
    // every boat rides the shared bob
    for (const b of this.boats) {
      b.position.y = boatBob(tt);
      b.position.z = BOAT_ZC + boatDrift(tt);
      b.rotation.z = boatRoll(tt);
      b.rotation.x = boatPitch(tt);
    }
    for (const lg of this.lanternGlows) {
      (lg.material as T.SpriteMaterial).opacity = (id === 6 ? 0.3 : 0.5) * flick;
    }
    // the black river crawls (texture scroll)
    this.waterTex.offset.y = (tt * 0.015) % 1;
    this.waterTex.offset.x = Math.sin(tt * 0.21) * 0.01;
    // cave mist breathing at the far ends
    for (const pf of this.puffs) {
      const cyc = (tt * pf.speed + pf.ph * 0.013) % 1;
      pf.s.position.set(pf.bx + Math.sin(tt * 0.5 + pf.ph) * 0.3, pf.by + cyc * pf.rise, pf.bz);
      const grow = pf.base * (0.5 + cyc * 0.8);
      pf.s.scale.set(grow, grow * 0.45, 1);
      (pf.s.material as T.SpriteMaterial).opacity = 0.10 * Math.sin(Math.PI * Math.min(1, cyc * 1.15));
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
