// Danakil Depression, Ethiopia as one three.js scene
// for the Fafnir-ID frame: the hottest inhabited place
// on Earth — an endless white salt plain 120 m below
// sea level, the terraced mineral cone of Dallol in
// sulfur yellow, lime green and rust, and fields of
// NEON ACID POOLS that boil and steam from frame 0.
// Seven stage sets are spread across the depression
// (pool field, terraces, golden camp, pool maze, the
// dissolving-can pool, fumaroles, salt-mining flat);
// every set keeps BOTH heroes in frame and moving
// (format revision 29 Nov 2026). NO claim boards
// anywhere. Everything that should move does: clouds
// drift, pool surfaces bubble and pulse, steam rises,
// fumaroles vent, a dipped can fizzes away to nothing.
// Lighting is PARAMETER-DRIVEN (lights.ts): sky dome +
// fog + sun with shadow-mapped shade, plus a two-tone
// lambert (shade.ts) — flat colour bands, NO PBR sheen;
// gloss comes from painted highlight decals and the
// post chain, never from specular.
import * as T from "three";
import { ctex, rep, rng, cloudHD, stoneHD, CLOUD_DAY } from "./paint";
import { LIGHTS, LOOK, type LightPreset, type LightName } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, clamp01, smooth, type ShotDef,
  CONE_POS, ACID_POOL_C, CAN_POS,
} from "./story";

export const loadKit = () => Promise.resolve({});

const V3 = (a: [number, number, number]) => new T.Vector3(a[0], a[1], a[2]);
const D2R = Math.PI / 180;

// ---------------- sky dome ----------------
const skyTexDay = (P: LightPreset, name: LightName) => {
  const S = LOOK[name].sky;
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 1024;
  const g = cv.getContext("2d")!;
  const colAt = (el: number) => {
    for (let i = 1; i < S.e.length; i++) if (el <= S.e[i]) {
      const u = smooth((el - S.e[i - 1]) / (S.e[i] - S.e[i - 1]));
      const a = new T.Color(untone(S.c[i - 1])), b = new T.Color(untone(S.c[i]));
      return `#${a.lerp(b, u).getHexString()}`;
    }
    return "#" + untone(S.c[S.c.length - 1]).getHexString();
  };
  for (let y = 0; y < 1024; y++) {
    const el = (y / 1023) * 95 - 8;
    g.fillStyle = colAt(el); g.fillRect(0, 1023 - y, 1024, 1);
  }
  const azR = P.az * D2R;
  const sx = ((azR / (2 * Math.PI)) % 1) * 1024, sy = 1024 - ((P.el + 8) / 95) * 1024;
  const halo = g.createRadialGradient(sx, sy, 4, sx, sy, 190);
  halo.addColorStop(0, "rgba(255,250,230,0.95)"); halo.addColorStop(0.25, "rgba(255,244,205,0.5)"); halo.addColorStop(1, "rgba(255,244,205,0)");
  g.fillStyle = halo; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#fffdf4"; g.beginPath(); g.arc(sx, sy, 17, 0, 7); g.fill();
  const r = rng(41);
  g.globalAlpha = 0.10; g.fillStyle = "#ffffff";
  for (let i = 0; i < 46; i++) { const y = 60 + r() * 420; g.beginPath(); g.ellipse(r() * 1024, y, 90 + r() * 190, 5 + r() * 9, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const img = g.getImageData(0, 0, 1024, 1024), d = img.data, rr = rng(7);
  for (let i = 0; i < d.length; i += 4) { const n = (rr() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
  return t;
};

// ---------------- local painted textures ----------------
/** White salt crust: polygonal crack network, sparkle
 *  grains, warm dust in the hollows — never flat. */
const saltTex = rep(ctex("salt", 512, 512, (g) => { const W = 512, H = 512;
  g.fillStyle = "#f2ede0"; g.fillRect(0, 0, W, H);
  const r = rng(23);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(${216 + r() * 30 | 0},${204 + r() * 26 | 0},${176 + r() * 30 | 0},${0.12 + r() * 0.18})`;
    g.beginPath(); g.ellipse(r() * W, r() * H, 24 + r() * 80, 10 + r() * 30, r() * 3, 0, 7); g.fill();
  }
  g.strokeStyle = "rgba(146,132,108,0.55)"; g.lineWidth = 2;
  for (let i = 0; i < 34; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 110; y += (r() - 0.5) * 110; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 500; i++) { g.fillRect(r() * W, r() * H, 1.6, 1.6); }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${170 + r() * 70 | 0},${155 + r() * 60 | 0},${120 + r() * 50 | 0},${0.05 + r() * 0.1})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }
}), 6, 6);
/** Sulfur mineral crust: cream-yellow mottle with lime
 *  and rust flecks — the skin of the Dallol terraces. */
const crustTex = rep(ctex("crust", 512, 512, (g) => { const W = 512, H = 512;
  g.fillStyle = "#e9cf7a"; g.fillRect(0, 0, W, H);
  const r = rng(37);
  const cols = ["#f4e29a", "#dfb84e", "#cfe06a", "#e09543", "#c96f35", "#f7efc8"];
  for (let i = 0; i < 240; i++) {
    g.fillStyle = cols[(r() * cols.length) | 0] + "";
    g.globalAlpha = 0.14 + r() * 0.24;
    g.beginPath(); g.ellipse(r() * W, r() * H, 8 + r() * 42, 5 + r() * 22, r() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${120 + r() * 120 | 0},${95 + r() * 100 | 0},${40 + r() * 60 | 0},${0.05 + r() * 0.12})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 3); }
  g.fillStyle = "rgba(255,252,235,0.5)";
  for (let i = 0; i < 200; i++) { g.fillRect(r() * W, r() * H, 2, 2); }
}), 3, 3);
/** Acid pool surface: bright brine with bubble rings and
 *  a lighter scum swirl — tinted per pool by material
 *  colour, scrolled slowly in update(). */
const acidTex = rep(ctex("acid", 256, 256, (g) => { const W = 256, H = 256;
  g.fillStyle = "#eaffea"; g.fillRect(0, 0, W, H);
  const r = rng(53);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.4})`; g.lineWidth = 1.6 + r() * 1.6;
    g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 11, 0, 7); g.stroke();
  }
  for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 3.4, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(210,240,190,${0.10 + r() * 0.16})`;
    g.beginPath(); g.ellipse(r() * W, r() * H, 14 + r() * 36, 5 + r() * 12, r() * 3, 0, 7); g.fill();
  }
}), 1, 1);
/** A tiny distant bird: two ink arcs. */
const birdTex = ctex("bird", 128, 64, (g) => {
  g.strokeStyle = "rgba(30,38,52,0.9)"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.arc(34, 40, 24, -2.6, -0.7); g.stroke();
  g.beginPath(); g.arc(94, 40, 24, -2.45, -0.55); g.stroke();
});

const lam2 = (
  map: T.Texture | null, color: string,
  o: { rx?: number; ry?: number; rough?: number; metal?: number; flat?: boolean; fs?: boolean } = {},
) => twoTone(new T.MeshLambertMaterial({
  ...(map ? { map: rep(map, o.rx ?? 1, o.ry ?? 1) } : {}),
  color,
}));

const sheenTex = ctex("sheen", 256, 256, (g) => { const W = 256, H = 256;
  const gr = g.createRadialGradient(W * 0.5, H * 0.42, 6, W * 0.5, H * 0.5, W * 0.55);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
});

type Steam = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; base: number; rise: number; tint: string };

export class World {
  group = new T.Group();
  root = this.group;
  private pool = new Pool();
  private sky!: T.Mesh;
  private sun!: T.DirectionalLight;
  private hemi!: T.HemisphereLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private clouds: { s: T.Sprite; v: number; bx: number; by: number; bz: number }[] = [];
  private birds: { s: T.Sprite; v: number; ph: number }[] = [];
  private pools: { m: T.Mesh; ph: number }[] = [];
  private steams: Steam[] = [];
  private can!: T.Mesh;
  private canSteam!: T.Sprite;
  private fog = new T.Fog(0xcfe0ee, 40, 520);
  private sunCache = new Map<number, T.Vector3>();
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }

  constructor(_kit: unknown) {
    const P = LIGHTS.day;
    const r = rng(97);

    // sky dome (follows the camera)
    this.sky = new T.Mesh(
      new T.SphereGeometry(640, 32, 16),
      new T.MeshBasicMaterial({ map: skyTexDay(P, "day"), side: T.BackSide, fog: false, depthWrite: false }),
    );
    this.sky.renderOrder = -10; this.sky.frustumCulled = false;
    this.group.add(this.sky);

    // lights (values driven per-frame from lights.ts)
    this.hemi = new T.HemisphereLight(new T.Color(P.sky), new T.Color(P.ground), P.hemiI);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(new T.Color(P.sunCol), P.sunI);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 300;
    this.sun.shadow.bias = P.bias; this.sun.shadow.normalBias = P.normalBias;
    this.group.add(this.sun, this.sun.target);
    this.rim = new T.DirectionalLight(0xcfe2ff, 0.5);
    this.group.add(this.rim, this.rim.target);
    this.bounce = new T.PointLight(0xfff2dd, 12, 30, 1.6);
    this.group.add(this.bounce);

    // sparse high desert clouds, drifting
    for (let i = 0; i < 6; i++) {
      const m = new T.SpriteMaterial({ map: cloudHD(300 + i * 17, CLOUD_DAY), transparent: true, opacity: 0.85, depthWrite: false, fog: false });
      const s = new T.Sprite(m);
      const sc2 = 36 + r() * 30;
      s.scale.set(sc2, sc2 * 0.3, 1);
      s.position.set(-180 + r() * 360, 34 + r() * 30, -170 - r() * 130);
      s.renderOrder = -9;
      this.group.add(s);
      this.clouds.push({ s, v: 0.25 + r() * 0.5, bx: s.position.x, by: s.position.y, bz: s.position.z });
    }

    // two vultures circling the thermals
    for (let i = 0; i < 2; i++) {
      const m = new T.SpriteMaterial({ map: birdTex, transparent: true, opacity: 0.8, depthWrite: false, fog: false });
      const s = new T.Sprite(m);
      s.scale.set(3.4, 1.7, 1);
      s.position.set(-30 + i * 46, 24 + i * 3, -80 - i * 14);
      this.group.add(s);
      this.birds.push({ s, v: 0.9 + i * 0.3, ph: i * 1.9 });
    }

    this.buildLandscape(r);
    this.buildSets(r);
  }

  // ---------------- steam / smoke vents ----------------
  private addSteam(x: number, y: number, z: number, base: number, rise: number, tint: string, seed: number) {
    const m = new T.SpriteMaterial({ map: cloudHD(900 + seed * 13, CLOUD_DAY), transparent: true, opacity: 0, depthWrite: false, color: new T.Color(tint) });
    const s = new T.Sprite(m);
    s.position.set(x, y, z);
    s.scale.set(base, base * 0.62, 1);
    this.group.add(s);
    this.steams.push({ s, bx: x, by: y, bz: z, ph: seed * 0.77, base, rise, tint });
    return s;
  }

  // ---------------- an acid pool ----------------
  private makePool(x: number, z: number, rad: number, color: string, r: () => number, steam = false) {
    const rim = new T.Mesh(new T.TorusGeometry(rad, rad * 0.17, 8, 26), lam2(crustTex, "#e8cf7e", { rx: 2, ry: 1, rough: 1 }));
    rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.05, z);
    rim.scale.set(1, 1, 0.45); rim.castShadow = true; rim.receiveShadow = true;
    this.group.add(rim);
    const surf = new T.Mesh(new T.CircleGeometry(rad * 0.94, 26), lam2(acidTex, color, { rx: 1, ry: 1, rough: 0.3 }));
    surf.rotation.x = -Math.PI / 2; surf.position.set(x, 0.07, z);
    surf.receiveShadow = true;
    this.group.add(surf);
    this.pools.push({ m: surf, ph: r() * 6.28 });
    if (steam) this.addSteam(x, 0.5, z, 2.6 + rad * 0.5, 2.4, "#ffffff", (r() * 90) | 0);
  }

  // ---------------- the depression landscape ----------------
  private buildLandscape(r: () => number) {
    // the endless salt plain
    const plain = new T.Mesh(new T.CircleGeometry(230, 44), lam2(saltTex, "#f5efe1", { rx: 34, ry: 34, rough: 1 }));
    plain.rotation.x = -Math.PI / 2; plain.position.set(0, -0.08, -30); plain.receiveShadow = true;
    this.group.add(plain);
    // mineral stains bleeding across the salt
    const stainCols = ["#e6cf8a", "#d9b96a", "#cfe06a", "#e0a05a"];
    for (let i = 0; i < 14; i++) {
      const m = new T.Mesh(new T.CircleGeometry(1, 20), lam2(crustTex, stainCols[i % 4], { rx: 2, ry: 2, rough: 1 }));
      m.rotation.x = -Math.PI / 2;
      m.scale.set(6 + r() * 13, 3.5 + r() * 6, 1);
      m.position.set(-80 + r() * 160, -0.04, -6 - r() * 90);
      m.receiveShadow = true;
      this.group.add(m);
    }
    // THE DALLOL CONE: stacked mineral terraces in sulfur,
    // lime, rust and salt white, steaming at the top
    const [cx, , cz] = CONE_POS;
    const cone = new T.Group(); cone.position.set(cx, 0, cz);
    const bandCols = ["#e8c33a", "#cfe06a", "#e09543", "#f2ead2", "#d9b84e", "#b7c24a", "#c96f35", "#ecd27c"];
    let rad = 27, y = 0;
    for (let i = 0; i < 8; i++) {
      const h = 2.1 + r() * 0.7;
      const step = new T.Mesh(new T.CylinderGeometry(rad * 0.88, rad, h, 22), lam2(crustTex, bandCols[i % bandCols.length], { rx: 4, ry: 1, rough: 1 }));
      step.position.y = y + h / 2; step.castShadow = true; step.receiveShadow = true;
      cone.add(step);
      y += h; rad *= 0.84;
    }
    const topPool = new T.Mesh(new T.CircleGeometry(4.6, 22), lam2(acidTex, "#9df03a", { rough: 0.3 }));
    topPool.rotation.x = -Math.PI / 2; topPool.position.y = y + 0.06;
    cone.add(topPool);
    this.pools.push({ m: topPool, ph: 1.3 });
    const sheen = new T.Mesh(new T.PlaneGeometry(20, 10),
      new T.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
    sheen.position.set(4, y * 0.55, 15); sheen.rotation.set(-0.4, 0.2, 0);
    cone.add(sheen);
    this.group.add(cone);
    this.addSteam(cx, y + 0.8, cz, 7, 5, "#ffffff", 5);
    this.addSteam(cx - 6, y * 0.6, cz + 6, 4.4, 3.4, "#f7efc8", 9);
    // Erta Ale far off: a dark shield cone with a smoke
    // plume and a faint lava glow
    const erta = new T.Group(); erta.position.set(-95, 0, -150);
    const eb = new T.Mesh(new T.ConeGeometry(30, 15, 18), lam2(crustTex, "#6e5138", { rx: 3, ry: 2, rough: 1 }));
    eb.position.y = 7.5;
    erta.add(eb);
    const glow = new T.Mesh(new T.CircleGeometry(3.6, 16), new T.MeshBasicMaterial({ color: "#ff7a26", fog: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 15.1;
    erta.add(glow);
    this.group.add(erta);
    this.addSteam(-95, 16, -150, 10, 7, "#cfc8bd", 21);
    // far rust ridges on the horizon
    for (const [rx, rz, rw] of [[-80, -80, 55], [84, -70, 60], [30, -125, 110]] as const) {
      const m = new T.Mesh(new T.SphereGeometry(1, 18, 12), lam2(crustTex, "#a8814f", { rough: 1 }));
      m.scale.set(rw, 9 + r() * 5, 15); m.position.set(rx, -2, rz);
      this.group.add(m);
    }
  }

  // ---------------- the seven stage sets ----------------
  private buildSets(r: () => number) {
    const salt = lam2(saltTex, "#f5efe1", { rx: 3, ry: 3, rough: 1 });
    const crust = lam2(crustTex, "#e8cf7e", { rx: 2, ry: 2, rough: 1 });
    const scatterCrust = (cx: number, cz: number, rad: number, n: number, y = 0) => {
      for (let i = 0; i < n; i++) {
        const m = new T.Mesh(new T.DodecahedronGeometry(0.26 + r() * 0.55), crust);
        m.position.set(cx + (r() - 0.5) * 2 * rad, y + 0.1 + r() * 0.18, cz + (r() - 0.5) * 2 * rad);
        m.rotation.set(r() * 3, r() * 3, r() * 3);
        m.castShadow = true; m.receiveShadow = true;
        this.group.add(m);
      }
    };
    const saltPile = (cx: number, cz: number, rows: number) => {
      for (let i = 0; i < rows; i++) for (let j = 0; j < rows - i; j++) {
        const b = new T.Mesh(new T.BoxGeometry(0.95, 0.26, 0.62), salt);
        b.position.set(cx + (j - (rows - i - 1) / 2) * 1.0, 0.13 + i * 0.27, cz);
        b.rotation.y = (r() - 0.5) * 0.14;
        b.castShadow = true; b.receiveShadow = true;
        this.group.add(b);
      }
    };

    // SET A — the great pool field (shot 1): the salt
    // path, five neon pools boiling in the mid-ground,
    // a terraced mound behind them
    const path = new T.Mesh(new T.BoxGeometry(2.4, 0.05, 13), lam2(saltTex, "#faf5e8", { rx: 1, ry: 5, rough: 1 }));
    path.position.set(0.7, 0.01, 5.5); path.receiveShadow = true;
    this.group.add(path);
    this.makePool(0, -9, 4.6, "#8fe63a", r, true);
    this.makePool(-6.2, -13.5, 3.0, "#ffd23e", r, true);
    this.makePool(6.5, -14.5, 3.4, "#6fe07a", r, false);
    this.makePool(-3.2, -18.5, 2.4, "#ffb03a", r, false);
    this.makePool(4.2, -20.5, 2.2, "#a4e84e", r, true);
    this.makePool(-9.5, -7.5, 1.9, "#c6f04a", r, false);
    this.makePool(9.8, -8.5, 2.0, "#ffe066", r, false);
    let mrad = 9.5, my = 0;
    for (let i = 0; i < 3; i++) {
      const step = new T.Mesh(new T.CylinderGeometry(mrad * 0.86, mrad, 1.25, 20), lam2(crustTex, ["#e8c33a", "#cfe06a", "#e09543"][i], { rx: 4, ry: 1, rough: 1 }));
      step.position.set(-15, my + 0.62, -31); step.castShadow = true; step.receiveShadow = true;
      this.group.add(step);
      my += 1.25; mrad *= 0.78;
    }
    scatterCrust(-4.2, 2.5, 1.8, 4); scatterCrust(4.6, 0.5, 1.5, 3);

    // SET B — the Dallol terraces (shot 2): a stone-salt
    // platform, mineral steps climbing behind, salt piles
    const platB = new T.Mesh(new T.BoxGeometry(11.5, 1, 10.5), lam2(stoneHD(), "#cfc4ae", { rx: 3, ry: 3, rough: 0.95 }));
    platB.position.set(-26, -0.5, -6); platB.receiveShadow = true; platB.castShadow = true;
    this.group.add(platB);
    const stepCols = ["#e8c33a", "#cfe06a", "#e09543", "#f2ead2", "#d9b84e"];
    for (let i = 0; i < 5; i++) {
      const st = new T.Mesh(new T.BoxGeometry(12 - i * 0.8, 0.85, 3.2), lam2(crustTex, stepCols[i], { rx: 3, ry: 1, rough: 1 }));
      st.position.set(-26.2, 0.42 + i * 0.85, -11.5 - i * 3.1);
      st.castShadow = true; st.receiveShadow = true;
      this.group.add(st);
    }
    saltPile(-29.3, -2.2, 3); saltPile(-22.6, -9.6, 2);
    scatterCrust(-28.6, -8.6, 2.0, 5); scatterCrust(-23.2, -3.2, 1.6, 4);

    // SET C — the golden camp (shot 3): two salt-block
    // dome huts (arri), a woven mat, a water jerrycan
    const platC = new T.Mesh(new T.BoxGeometry(11.5, 1, 10.5), lam2(stoneHD(), "#d3c8b2", { rx: 3, ry: 3, rough: 0.95 }));
    platC.position.set(26.1, -0.5, -3.5); platC.receiveShadow = true; platC.castShadow = true;
    this.group.add(platC);
    const hutMat = lam2(stoneHD(), "#e9e1cd", { rx: 2, ry: 2, rough: 1 });
    const hut1 = new T.Mesh(new T.SphereGeometry(2.7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), hutMat);
    hut1.position.set(29.6, 0, -7.8); hut1.castShadow = true; hut1.receiveShadow = true;
    this.group.add(hut1);
    const hut2 = new T.Mesh(new T.SphereGeometry(1.9, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2), hutMat);
    hut2.position.set(21.6, 0, -8.6); hut2.castShadow = true; hut2.receiveShadow = true;
    this.group.add(hut2);
    const mat = new T.Mesh(new T.BoxGeometry(4.6, 0.06, 2.8), lam2(crustTex, "#b8563a", { rx: 2, ry: 2, rough: 1 }));
    mat.position.set(25.9, 0.03, -3.4); mat.receiveShadow = true;
    this.group.add(mat);
    const jerry = new T.Mesh(new T.BoxGeometry(0.42, 0.55, 0.24), lam2(null, "#2e6fb0", { rough: 0.7 }));
    jerry.position.set(23.4, 0.28, -1.4); jerry.castShadow = true;
    this.group.add(jerry);
    saltPile(28.9, -0.6, 2);
    scatterCrust(22.4, -5.5, 1.4, 3);

    // SET D — the pool maze (shot 4): a crust apron with
    // a dozen neon pools flanking the heroes' path
    const apronD = new T.Mesh(new T.CircleGeometry(17, 26), lam2(saltTex, "#f0e9d8", { rx: 8, ry: 8, rough: 1 }));
    apronD.rotation.x = -Math.PI / 2; apronD.position.set(-24, 0.005, 6); apronD.receiveShadow = true;
    this.group.add(apronD);
    const poolCols = ["#8fe63a", "#ffd23e", "#6fe07a", "#ffb03a", "#c6f04a", "#ffe066", "#7fe07a", "#f2c53a"];
    const poolSpots: [number, number, number][] = [
      [-28.6, 10.5, 2.3], [-19.6, 11.5, 1.9], [-29.2, 4.5, 2.7], [-19.2, 5.2, 2.1],
      [-28.4, -1.5, 2.0], [-20.0, -2.2, 2.5], [-32.5, -12.5, 2.6], [-21.5, -9.5, 2.4],
      [-30.5, 17.5, 1.8], [-17.8, 18.5, 1.7],
    ];
    poolSpots.forEach(([px2, pz2, pr], i) => this.makePool(px2, pz2, pr, poolCols[i % poolCols.length], r, i % 3 === 0));
    scatterCrust(-24.2, 8.5, 1.2, 4);

    // SET E — the dissolving pool (shot 5): rock apron,
    // ONE big boiling pool, and the rusty can on a rock
    const apronE = new T.Mesh(new T.BoxGeometry(16, 0.8, 14), lam2(stoneHD(), "#c9bda6", { rx: 3, ry: 3, rough: 0.95 }));
    apronE.position.set(24.3, -0.4, -23.5); apronE.receiveShadow = true;
    this.group.add(apronE);
    this.makePool(ACID_POOL_C[0], ACID_POOL_C[2], 4.3, "#8fe63a", r, true);
    const canRock = new T.Mesh(new T.DodecahedronGeometry(0.55), crust);
    canRock.position.set(CAN_POS[0], 0.18, CAN_POS[2]); canRock.castShadow = true; canRock.receiveShadow = true;
    this.group.add(canRock);
    this.can = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.44, 12), lam2(null, "#9a5a34", { rough: 0.6 }));
    this.can.position.set(CAN_POS[0], CAN_POS[1], CAN_POS[2]);
    this.can.castShadow = true;
    this.group.add(this.can);
    this.canSteam = this.addSteam(CAN_POS[0], CAN_POS[1] + 0.3, CAN_POS[2], 0.9, 0.8, "#d8ffb0", 33);
    (this.canSteam.material as T.SpriteMaterial).opacity = 0;
    scatterCrust(19.8, -26.5, 1.8, 5); scatterCrust(28.8, -20.4, 1.7, 4);

    // SET F — the fumarole field (shot 6): sulfur
    // chimneys venting pale-yellow smoke, crust platform
    const platF = new T.Mesh(new T.BoxGeometry(15, 0.8, 13), lam2(crustTex, "#e2c56e", { rx: 3, ry: 3, rough: 1 }));
    platF.position.set(-22.5, -0.4, -23.5); platF.receiveShadow = true;
    this.group.add(platF);
    const chimSpots: [number, number, number][] = [[-27.5, -27.5, 2.4], [-24.8, -28.6, 1.8], [-21.5, -27.8, 2.7], [-18.6, -28.4, 1.6], [-26.2, -30.5, 2.0]];
    for (const [hx2, hz2, hh2] of chimSpots) {
      const ch = new T.Mesh(new T.ConeGeometry(0.75 + hh2 * 0.22, hh2, 10), lam2(crustTex, "#f0d24a", { rx: 2, ry: 2, rough: 1 }));
      ch.position.set(hx2, hh2 / 2, hz2); ch.castShadow = true; ch.receiveShadow = true;
      this.group.add(ch);
      this.addSteam(hx2, hh2 + 0.3, hz2, 2.2 + hh2 * 0.5, 3.2, "#f7efc8", (r() * 80) | 0);
    }
    scatterCrust(-19.5, -21.5, 1.6, 5); scatterCrust(-26.5, -20.6, 1.5, 4);

    // SET G — the salt-mining flat (shot 7): slab piles,
    // a cutting trench, scattered cut blocks
    const platG = new T.Mesh(new T.BoxGeometry(21, 0.8, 13), salt);
    platG.position.set(0.65, -0.4, -35.4); platG.receiveShadow = true; platG.castShadow = true;
    this.group.add(platG);
    saltPile(-4.8, -37.5, 4); saltPile(5.8, -38.2, 3); saltPile(-0.5, -39.8, 3); saltPile(8.6, -34.5, 2);
    const trench = new T.Mesh(new T.BoxGeometry(7.5, 0.05, 0.5), lam2(crustTex, "#cbb693", { rough: 1 }));
    trench.position.set(-1.5, 0.02, -38.6);
    this.group.add(trench);
    for (let i = 0; i < 6; i++) {
      const b = new T.Mesh(new T.BoxGeometry(0.95, 0.26, 0.62), salt);
      b.position.set(-3.5 + i * 1.35, 0.13, -37.2 + (r() - 0.5) * 0.7);
      b.rotation.y = (r() - 0.5) * 0.5;
      b.castShadow = true; b.receiveShadow = true;
      this.group.add(b);
    }
    scatterCrust(6.8, -32.8, 1.5, 3); scatterCrust(-6.2, -33.4, 1.4, 3);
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
    // ---- STANDAR GERAK: everything that should move, moves ----
    for (let i = 0; i < this.clouds.length; i++) {
      const cl = this.clouds[i];
      cl.s.position.x = cl.bx + ((tt * cl.v * 2.2) % 30);
      cl.s.position.y = cl.by + Math.sin(tt * 0.11 + i * 1.7) * 0.6;
    }
    for (const b of this.birds) {
      b.s.position.x = -60 + ((tt * b.v * 2.2 + b.ph * 37) % 130);
      b.s.position.y += Math.sin(tt * 2.0 + b.ph) * 0.004;
    }
    // the acid pools bubble: surfaces pulse and churn
    for (const pl of this.pools) {
      const k = 1 + 0.028 * Math.sin(tt * 2.7 + pl.ph) + 0.012 * Math.sin(tt * 6.3 + pl.ph * 2);
      pl.m.scale.set(k, k, 1);
      const m = (pl.m.material as T.MeshLambertMaterial).map;
      if (m) { m.offset.x = Math.sin(tt * 0.22 + pl.ph) * 0.03; m.offset.y = (tt * 0.015 + pl.ph) % 1; }
    }
    // steam and fumarole smoke: rise, swell, fade, loop
    for (const st of this.steams) {
      if (st.s === this.canSteam) continue; // driven by the dissolve beat
      const cyc = (tt * 0.16 + st.ph) % 1;
      st.s.position.set(st.bx + Math.sin(tt * 0.7 + st.ph * 3) * 0.35 + cyc * 0.8, st.by + cyc * st.rise, st.bz);
      const grow = st.base * (0.7 + cyc * 0.9);
      st.s.scale.set(grow, grow * 0.62, 1);
      (st.s.material as T.SpriteMaterial).opacity = 0.34 * Math.sin(Math.PI * cyc);
    }
    // the can (shot 5): dipped at u .38, fizzing, gone
    // by u .62 — world mirrors the cast's leap back
    {
      const s5 = SHOTS[4];
      const u5 = clamp01((tt - s5.a / FPS) / Math.max(0.01, (s5.b - s5.a) / FPS));
      const k = f < s5.a ? 0 : smooth(clamp01((u5 - 0.38) / 0.24));
      this.can.scale.set(1 - k * 0.55, Math.max(0.06, 1 - k * 0.92), 1 - k * 0.55);
      this.can.position.y = CAN_POS[1] - k * 0.34;
      this.can.rotation.z = k * 0.5;
      const fizz = f >= s5.a && u5 > 0.38 && u5 < 0.66 ? Math.sin(Math.PI * clamp01((u5 - 0.38) / 0.28)) : 0;
      (this.canSteam.material as T.SpriteMaterial).opacity = 0.65 * fizz;
      this.canSteam.position.y = CAN_POS[1] + 0.3 + fizz * 0.5;
    }
    this.bounce.position.set(focus.x, focus.y + 1.5, focus.z + 4);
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
