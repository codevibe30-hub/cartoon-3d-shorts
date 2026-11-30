// Pamukkale as one three.js scene for the Pamukkale
// short — the SAMPLE style (mromidev/claude-animated
// -shorts): a bone-white terraced mountainside under
// a graded Anatolian sky, tier on tier of travertine
// holding turquoise pools, spring water streaming
// and glinting down the white faces, dry brown hills
// and dark cypresses around it, the marble ruins of
// Hierapolis on top, and Cleopatra's clear pool with
// drowned columns — six stage sets, one per shot
// group, spread along the valley; every camera looks
// roughly -Z and the cast sprites act inside the 3D
// space.
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, TOTAL, camAt, clamp01, smooth, ShotDef, WALL_POS } from "./story";
import { ctex, rep, rng, cloudHD, planksHD, water, stoneHD } from "./paint";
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

// dry Anatolian earth: tan soil, olive scrub
// speckles, scattered stones, dry-grass patches
const earthTex = () => ctex("earthHD", 512, 512, (g, r) => {
  g.fillStyle = "#b59a68"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 42; i++) {
    g.fillStyle = ["#a3875a", "#c2a878", "#9c7f52", "#b89f6e"][(r() * 4) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 26 + r() * 80, 16 + r() * 46, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 30; i++) { // dry olive scrub patches
    g.fillStyle = ["#7a7a44", "#8a8a4e", "#6d703c"][(r() * 3) | 0];
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 12 + r() * 36, 8 + r() * 22, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(80,62,34,${0.15 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2.5);
  }
  for (let i = 0; i < 150; i++) {
    g.fillStyle = `rgba(226,214,180,${0.25 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// white travertine: layered bands, warm stains,
// fine speckle — the cotton-castle stone
const travTex = () => ctex("travHD", 512, 512, (g, r) => {
  g.fillStyle = "#f4efe3"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 30 + ((r() * 18) | 0)) { // deposition bands
    g.fillStyle = `rgba(206,196,168,${0.25 + r() * 0.3})`;
    g.fillRect(0, y, 512, 3 + r() * 5);
  }
  for (let i = 0; i < 22; i++) { // warm mineral stains
    g.fillStyle = `rgba(206,178,128,${0.10 + r() * 0.16})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(168,156,128,${0.12 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2, 2);
  }
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.4})`;
    g.fillRect(r() * 512, r() * 512, 2.5, 2);
  }
});
// a thin sheet of spring water running down a
// terrace face: bright streaks on transparency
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
    const r = rng(5151);
    const earth = lam2(rep(earthTex(), 40, 40), "#ffffff", { rough: 1 });
    const trav = lam2(rep(travTex(), 6, 2), "#ffffff", { rough: 1 });
    const travPlain = lam2(null, "#f2ecdd", { rough: 1 });
    const travShade = lam2(null, "#ddd2ba", { rough: 1 });
    const marble = lam2(rep(stoneHD(), 1, 2), "#ffffff", { rough: 1 });
    const marbleOld = lam2(rep(stoneHD("stoneOld", ["#cfc0a4", "#c2b294", "#d8cbb2", "#b3a284"]), 1, 1), "#e8e0cc", { rough: 1 });
    const wood = lam2(planksHD(), "#a8845c", { rx: 1, ry: 1, rough: 1 });
    const woodDark = lam2(planksHD(), "#6b4a30", { rx: 1, ry: 1, rough: 1 });
    const hillM = lam2(rep(earthTex(), 10, 10), "#a8905e", { rough: 1 });
    const hillFar = lam2(null, "#9a8a68", { rough: 1 });
    const cyprM = lam2(null, "#2f4d2a", { rough: 1 });
    const scrubM = lam2(null, "#6d703c", { rough: 1 });
    const trunkM = lam2(null, "#6b4a30", { rough: 1 });
    const palmM = lam2(null, "#4d7f38", { rough: 1 });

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

    // ground: one huge dry-earth disc under
    // everything, then a pale travertine apron
    // along the actors' shelf
    const ground = new T.Mesh(new T.CircleGeometry(430, 48), earth);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.group.add(ground);
    const apron = new T.Mesh(new T.PlaneGeometry(400, 10), trav);
    apron.rotation.x = -Math.PI / 2; apron.position.set(8, 0.006, -5.5); apron.receiveShadow = true;
    this.group.add(apron);

    // ---- a terraced travertine cluster: white
    // tiers climbing away from the camera, turquoise
    // pools inset on the tiers, thin spring streams
    // running down some faces ----
    const terraces = (cx: number, baseZ: number, tiers: number, w0: number, stepY: number, depth: number, y0 = 0.55) => {
      for (let i = 0; i < tiers; i++) {
        const top = y0 + i * stepY;
        const w = w0 - i * (w0 * 0.045);
        const cz = baseZ - i * depth;
        const box = new T.Mesh(new T.BoxGeometry(w, top, depth + 0.15), i % 2 ? trav : travPlain);
        box.position.set(cx, top / 2, cz);
        box.castShadow = true; box.receiveShadow = true;
        this.group.add(box);
        // the rounded rim lip at the front edge
        const lip = new T.Mesh(new T.BoxGeometry(w * 0.98, 0.14, 0.3), travPlain);
        lip.position.set(cx, top + 0.05, cz + depth / 2 - 0.1);
        lip.castShadow = true;
        this.group.add(lip);
        if (i % 2 === 0) { // a turquoise pool inset on this tier
          const pt = rep(water(), 7, 1);
          pt.wrapS = pt.wrapT = T.RepeatWrapping;
          this.poolTexs.push(pt);
          const pool = new T.Mesh(new T.PlaneGeometry(w * 0.82, depth * 0.62),
            twoTone(new T.MeshLambertMaterial({ map: pt, color: "#3fb9cf" })));
          pool.rotation.x = -Math.PI / 2;
          pool.position.set(cx, top + 0.115, cz);
          pool.receiveShadow = true;
          this.group.add(pool);
        }
        if (i % 3 === 1) { // a spring stream down the face
          const st = streamTex();
          st.wrapS = st.wrapT = T.RepeatWrapping;
          this.streamTexs.push(st);
          const sheet = new T.Mesh(new T.PlaneGeometry(0.55 + (i % 3) * 0.2, stepY + 0.62),
            new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
          sheet.position.set(cx + ((i * 37) % 11) - 5, top - stepY / 2 + 0.05, cz + depth / 2 + 0.09);
          this.group.add(sheet);
        }
      }
    };

    // THE GREAT WHITE MOUNTAIN (set A, shots 1+7):
    // nine tiers climbing to ~10 m, pools on most
    terraces(0, -15, 9, 36, 1.12, 3.1, 0.6);
    terraces(-24, -17, 5, 16, 0.9, 2.8);
    terraces(25, -18, 5, 15, 0.95, 2.8);
    // set B: the boardwalk terrace slope
    terraces(-26, -13.2, 6, 27, 0.8, 2.6, 0.45);
    // set C: terraces behind the calcium wall
    terraces(26, -14, 6, 24, 0.85, 2.7, 0.5);
    // set D: tiers behind the wading pool
    terraces(52, -13.5, 6, 25, 0.85, 2.7, 0.5);
    // set F: a low cluster behind Cleopatra's Pool
    terraces(104, -20, 4, 20, 0.8, 2.6, 0.5);
    // the far valley wall of white, left + right
    terraces(-70, -22, 6, 30, 1.0, 3.0);
    terraces(150, -24, 6, 30, 1.0, 3.0);

    // ---- the layered calcium wall (set C): five
    // stacked travertine slabs, slightly offset,
    // spring streams running down the face ----
    {
      let wy = 0;
      for (let i = 0; i < 5; i++) {
        const h = 0.62 + (i % 2) * 0.14, w = 7.4 - i * 0.5;
        const slab = new T.Mesh(new T.BoxGeometry(w, h, 1.15), i % 2 ? trav : travPlain);
        slab.position.set(WALL_POS[0] + (i % 2 ? 0.16 : -0.1), wy + h / 2, WALL_POS[2]);
        slab.castShadow = true; slab.receiveShadow = true;
        this.group.add(slab);
        wy += h;
      }
      for (const sx of [-1.6, 0.4, 1.9]) {
        const st = streamTex();
        st.wrapS = st.wrapT = T.RepeatWrapping;
        this.streamTexs.push(st);
        const sheet = new T.Mesh(new T.PlaneGeometry(0.34, wy),
          new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
        sheet.position.set(WALL_POS[0] + sx, wy / 2, WALL_POS[2] + 0.62);
        this.group.add(sheet);
      }
      // the pool at the wall's foot
      const pt = rep(water(), 5, 1);
      pt.wrapS = pt.wrapT = T.RepeatWrapping;
      this.poolTexs.push(pt);
      const foot = new T.Mesh(new T.PlaneGeometry(8.4, 2.0), twoTone(new T.MeshLambertMaterial({ map: pt, color: "#3fb9cf" })));
      foot.rotation.x = -Math.PI / 2; foot.position.set(WALL_POS[0], 0.1, WALL_POS[2] + 1.7);
      foot.receiveShadow = true;
      this.group.add(foot);
    }

    // ---- the boardwalk (set B): plank deck on
    // posts along the terrace rim, top at y=0.5 ----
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

    // ---- the wading pool (set D): a white-rimmed
    // shallow terrace pool, water at y=0.14 ----
    {
      const rimG = new T.BoxGeometry(11.4, 0.3, 0.5);
      const mkRim = (x: number, z: number, rot = 0) => {
        const m = new T.Mesh(rimG, travPlain);
        m.position.set(x, 0.15, z); m.rotation.y = rot; m.castShadow = true; m.receiveShadow = true;
        this.group.add(m);
      };
      mkRim(52, -3.6); mkRim(52, -11.4);
      const sideG = new T.BoxGeometry(0.5, 0.3, 8.3);
      for (const sx of [46.6, 57.4]) {
        const m = new T.Mesh(sideG, travPlain);
        m.position.set(sx, 0.15, -7.5); m.castShadow = true; m.receiveShadow = true;
        this.group.add(m);
      }
      const pt = rep(water(), 6, 3);
      pt.wrapS = pt.wrapT = T.RepeatWrapping;
      this.poolTexs.push(pt);
      const wsurf = new T.Mesh(new T.PlaneGeometry(10.4, 7.3), twoTone(new T.MeshLambertMaterial({ map: pt, color: "#45c2d8" })));
      wsurf.rotation.x = -Math.PI / 2; wsurf.position.set(52, 0.14, -7.5); wsurf.receiveShadow = true;
      this.group.add(wsurf);
      const floor = new T.Mesh(new T.PlaneGeometry(10.4, 7.3), travShade);
      floor.rotation.x = -Math.PI / 2; floor.position.set(52, 0.03, -7.5);
      this.group.add(floor);
    }

    // ---- Hierapolis (set E): marble columns
    // standing + broken + fallen, a gate arch, and
    // the great theatre stepped into the hill ----
    const column = (x: number, z: number, h: number, broken = false) => {
      const g = new T.Group();
      const base = new T.Mesh(new T.BoxGeometry(0.95, 0.35, 0.95), marbleOld);
      base.position.y = 0.17; base.castShadow = true; g.add(base);
      const shaft = new T.Mesh(new T.CylinderGeometry(0.34, 0.4, h, 10), marble);
      shaft.position.y = 0.35 + h / 2; shaft.castShadow = true; g.add(shaft);
      if (!broken) {
        const cap = new T.Mesh(new T.BoxGeometry(0.95, 0.3, 0.95), marbleOld);
        cap.position.y = 0.35 + h + 0.15; cap.castShadow = true; g.add(cap);
      } else {
        const jag = new T.Mesh(new T.CylinderGeometry(0.3, 0.34, 0.3, 7), marbleOld);
        jag.position.y = 0.35 + h + 0.1; jag.rotation.z = 0.2; g.add(jag);
      }
      g.position.set(x, 0, z);
      g.rotation.y = r() * 3;
      this.group.add(g);
    };
    column(71.5, -12, 4.6); column(75.5, -13, 3.4, true); column(80.5, -12.5, 5.0);
    column(84.5, -13.5, 2.4, true); column(88, -11.5, 4.2); column(68, -9.5, 1.6, true);
    { // a fallen column lying in the street's edge
      const fall = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 3.4, 10), marble);
      fall.rotation.z = Math.PI / 2; fall.rotation.y = 0.4;
      fall.position.set(81, 0.38, -8.6); fall.castShadow = true;
      this.group.add(fall);
      const drum = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.8, 10), marbleOld);
      drum.rotation.z = Math.PI / 2; drum.rotation.y = 1.1;
      drum.position.set(74.5, 0.38, -7.8); drum.castShadow = true;
      this.group.add(drum);
    }
    { // the gate arch: two pillars + a lintel
      for (const px of [90.5, 94.5]) {
        const pil = new T.Mesh(new T.BoxGeometry(0.9, 4.4, 0.9), marbleOld);
        pil.position.set(px, 2.2, -14); pil.castShadow = true; this.group.add(pil);
      }
      const lin = new T.Mesh(new T.BoxGeometry(5.6, 0.8, 1.1), marbleOld);
      lin.position.set(92.5, 4.7, -14); lin.castShadow = true; this.group.add(lin);
    }
    { // the theatre: stone steps fanning up the hill
      for (let i = 0; i < 5; i++) {
        const step = new T.Mesh(new T.CylinderGeometry(5 + i * 1.6, 5 + i * 1.6, 0.75, 20, 1, false, 0, Math.PI), marbleOld);
        step.position.set(78, 0.4 + i * 0.75, -36);
        step.rotation.y = Math.PI / 2;
        step.castShadow = true;
        this.group.add(step);
      }
      const back = new T.Mesh(new T.BoxGeometry(17, 5.5, 1.4), marbleOld);
      back.position.set(78, 2.7, -44.5); back.castShadow = true;
      this.group.add(back);
    }

    // ---- Cleopatra's Pool (set F): clear turquoise
    // water over drowned marble columns, palms at
    // the corners, a white rim ----
    {
      const rimLong = new T.BoxGeometry(15.4, 0.42, 0.55);
      for (const rz of [-9.9, -17.1]) {
        const m = new T.Mesh(rimLong, travPlain);
        m.position.set(104, 0.21, rz); m.castShadow = true; m.receiveShadow = true; this.group.add(m);
      }
      const rimSide = new T.BoxGeometry(0.55, 0.42, 7.7);
      for (const rx of [96.6, 111.4]) {
        const m = new T.Mesh(rimSide, travPlain);
        m.position.set(rx, 0.21, -13.5); m.castShadow = true; m.receiveShadow = true; this.group.add(m);
      }
      const pt = rep(water(), 7, 3);
      pt.wrapS = pt.wrapT = T.RepeatWrapping;
      this.poolTexs.push(pt);
      const wsurf = new T.Mesh(new T.PlaneGeometry(14.3, 6.6),
        twoTone(new T.MeshLambertMaterial({ map: pt, color: "#4fc8dc", transparent: true, opacity: 0.62 })));
      wsurf.rotation.x = -Math.PI / 2; wsurf.position.set(104, 0.12, -13.5); wsurf.receiveShadow = true;
      this.group.add(wsurf);
      const floor = new T.Mesh(new T.PlaneGeometry(14.3, 6.6), travShade);
      floor.rotation.x = -Math.PI / 2; floor.position.set(104, -0.55, -13.5);
      this.group.add(floor);
      // the drowned columns on the pool floor
      const drowned = (x: number, z: number, len: number, rot: number) => {
        const c = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, len, 10), marble);
        c.rotation.z = Math.PI / 2; c.rotation.y = rot;
        c.position.set(x, -0.32, z); c.castShadow = true;
        this.group.add(c);
        const cap = new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.9), marbleOld);
        cap.position.set(x + len / 2 + 0.4, -0.3, z + 0.3); cap.rotation.y = rot;
        this.group.add(cap);
      };
      drowned(101, -13.2, 3.6, 0.15); drowned(107.5, -14.8, 3.0, -0.3); drowned(103.5, -11.6, 2.4, 0.7);
      // palms at the corners
      const palm = (x: number, z: number, sc = 1) => {
        const g = new T.Group();
        const trunk = new T.Mesh(new T.CylinderGeometry(0.14 * sc, 0.22 * sc, 3.6 * sc, 7), trunkM);
        trunk.position.y = 1.8 * sc; trunk.rotation.z = 0.1; trunk.castShadow = true; g.add(trunk);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const fr = new T.Mesh(new T.ConeGeometry(0.5 * sc, 2.6 * sc, 5), palmM);
          fr.position.set(Math.cos(a) * 1.05 * sc, 3.9 * sc, Math.sin(a) * 1.05 * sc);
          fr.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15 + Math.PI / 2 * 0);
          fr.rotation.z = -Math.cos(a) * 1.15;
          fr.rotation.x = Math.sin(a) * 1.15;
          fr.castShadow = true;
          g.add(fr);
        }
        g.position.set(x, 0, z);
        this.group.add(g);
      };
      palm(95.2, -9.2, 1.05); palm(112.8, -9.4, 0.95); palm(112.5, -17.8, 1.1);
    }

    // dry hills far behind the valley
    const hillGeo = new T.SphereGeometry(1, 18, 12);
    for (let i = 0; i < 11; i++) {
      const h = new T.Mesh(hillGeo, i % 3 ? hillM : hillFar);
      const hx = -260 + i * 52 + (r() - 0.5) * 22, hz = -160 - r() * 55;
      h.position.set(hx, -6 - r() * 4, hz);
      h.scale.set(36 + r() * 26, 15 + r() * 9, 24 + r() * 12);
      this.group.add(h);
    }
    // cypress sentinels + scrub bushes scattered
    // over the dry slopes (kept clear of corridors)
    const cypress = (x: number, z: number, sc = 1) => {
      const g = new T.Group();
      const trunk = new T.Mesh(new T.CylinderGeometry(0.09 * sc, 0.13 * sc, 0.8 * sc, 6), trunkM);
      trunk.position.y = 0.4 * sc; g.add(trunk);
      const cone = new T.Mesh(new T.ConeGeometry(0.85 * sc, 4.6 * sc, 8), cyprM);
      cone.position.y = 0.8 * sc + 2.3 * sc; cone.castShadow = true; g.add(cone);
      g.position.set(x, 0, z);
      this.group.add(g);
    };
    for (let i = 0; i < 22; i++) {
      const tx = -160 + r() * 340, tz = -20 - r() * 26;
      if ([0, -26, 26, 52, 78, 104].some((cx) => Math.abs(tx - cx) < 10)) continue;
      cypress(tx, tz, 0.9 + r() * 0.7);
    }
    cypress(-9, -13, 1.1); cypress(11, -14, 0.95); cypress(63, -12, 1.0); cypress(93, -10, 1.05);
    const bushGeo = new T.IcosahedronGeometry(0.55, 1);
    for (let i = 0; i < 80; i++) {
      const tx = -150 + r() * 320, tz = -13 - r() * 9;
      if ([0, -26, 26, 52, 78, 104].some((cx) => Math.abs(tx - cx) < 9)) continue;
      const b = new T.Mesh(bushGeo, scrubM);
      b.position.set(tx, 0.28, tz);
      b.scale.set(0.75 + r() * 0.5, 0.5 + r() * 0.3, 0.75 + r() * 0.5);
      this.group.add(b);
    }

    // steam puffs curling off the warm pools
    this.addPuff(0, 1.5, -17, 5.5, 1.7, "#ffffff", 11, 0.05);
    this.addPuff(-26, 0.9, -12.5, 3.6, 1.3, "#ffffff", 47, 0.06);
    this.addPuff(52, 0.7, -8, 3.8, 1.2, "#ffffff", 29, 0.06);
    this.addPuff(104, 0.8, -13.5, 4.2, 1.3, "#ffffff", 63, 0.05);
    this.addPuff(26, 0.8, -11, 3.0, 1.1, "#ffffff", 83, 0.06);

    // birds circling over the valley
    const birdMat = new T.MeshBasicMaterial({ color: "#3a4652", fog: false });
    for (let i = 0; i < 3; i++) {
      const bm = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 4), birdMat);
      bm.scale.set(1, 1, 0.25); bm.rotation.x = Math.PI / 2;
      this.group.add(bm);
      this.birds.push({ s: bm, cx: 20 + (i - 1) * 9, cy: 11 + i * 1.6, cz: -42 - i * 5, r: 4 + i, ph: i * 2.1, sp: 0.5 + i * 0.15 });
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

    // drifting dust motes in the sunlight (points
    // in a local box around the camera)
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
    // bright valley daylight fill everywhere
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4); this.bounce.intensity = 12; this.bounce.color.set("#f7f2e2");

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
    // the spring water flows: pool surfaces shimmer
    // sideways, the terrace streams run DOWNWARD
    for (const pt of this.poolTexs) pt.offset.set((tt * 0.008) % 1, (tt * 0.005) % 1);
    for (const st of this.streamTexs) st.offset.set(0, -((tt * 0.45) % 1));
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
