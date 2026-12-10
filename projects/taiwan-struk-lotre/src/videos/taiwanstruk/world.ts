// TAIWAN STRUK LOTRE (Uniform Invoice Lottery), as one three.js scene —
// the SAMPLE style (mromidev/claude-animated-shorts): textured low-poly 3D, a
// BRIGHT DAY Taipei street + convenience store + lottery hall, GOLDEN HOUR for
// the home window light + the Taipei 101 vista.
// THE ANOMALY is the GIANT GOLDEN RECEIPT spinning like a lottery ticket in
// close-up — the hero pointing at it in shock, flanked by the convenience
// store, the city buildings, the crosswalk, the scooter, and Taipei 101 far
// behind. All four sets are BRIGHT DAY scenes under a bright blue sky with a
// warm sun and layered clouds, except the home + vista at golden hour. Four
// sets along X: A the Taipei street + store (0), B the lottery hall (+30),
// C the hero's home (-30), E the Taipei 101 vista plaza (+90).
// VISUAL SAFETY (standing rule for this episode): the prize number only ever
// appears as a PHYSICAL PROP (digit balls on the lottery machine, the giant
// receipt, the photocopy receipt) — never a text card, never a claim board.
// No real-brand logos: the store sign is plain green/orange/red stripes.
// The cashier teases the SITUATION, never the customer.
// Every camera looks roughly -Z. Ground y = 0 runs FAR past every camera, and
// every wide foreground is dressed (store, buildings, trees, crosswalk,
// scooter, street lamps, benches).
import * as THREE from "three";
import * as T from "three";
import { FPS, SHOTS, camAt, clamp01, smooth, ShotDef, SET_CXS, STREET_A, PLAZA_B, JUMP_C, MATTRESS_D, VIEW_E, ROW_X0, ROW_X1, ROW_Z } from "./story";
import { ctex, rep, rng } from "./paint";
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

// day sky: bright blue graded, lighter at the
// horizon, warm sun glow — never flat
const skyTexDay = () => ctex("sky_day", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#2a7fd9");
  gr.addColorStop(0.4, "#5aa8e8");
  gr.addColorStop(0.75, "#a8d8f8");
  gr.addColorStop(1, "#dff2ff");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(200, 120, 4, 200, 120, 110);
  sg.addColorStop(0, "rgba(255,242,176,0.95)"); sg.addColorStop(0.35, "rgba(255,240,190,0.4)"); sg.addColorStop(1, "rgba(255,240,190,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
// golden-hour sky: warm rose-mauve up top, peach-orange at the horizon —
// the LOOK.golden sky stops (#eaa26e horizon -> #86708c zenith).
// (v2: the dome was day-blue in EVERY shot, so the golden-hour vista
// in shots 9-10 read as bright noon. update() now swaps the dome map
// per shot light.)
const skyTexGolden = () => ctex("sky_golden", 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#86708c");
  gr.addColorStop(0.35, "#b57d88");
  gr.addColorStop(0.6, "#d3866e");
  gr.addColorStop(0.8, "#e29468");
  gr.addColorStop(1, "#eaa26e");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  const sg = g.createRadialGradient(200, 150, 4, 200, 150, 130);
  sg.addColorStop(0, "rgba(255,207,158,0.95)"); sg.addColorStop(0.35, "rgba(255,200,140,0.45)"); sg.addColorStop(1, "rgba(255,200,140,0)");
  g.fillStyle = sg; g.fillRect(0, 0, 256, 512);
});
// cobbled street: warm stone blocks + speckle
const cobbleTex = () => ctex("cobbleHD", 512, 512, (g, r) => {
  g.fillStyle = "#a89880"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${170 + r() * 50 | 0},${150 + r() * 40 | 0},${115 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${110 + r() * 40 | 0},${95 + r() * 35 | 0},${70 + r() * 25 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 2 + r() * 6);
  }
  g.strokeStyle = "rgba(70,60,45,0.45)"; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke();
  }
});
// meadow grass: layered greens
const grassTex = () => ctex("grassHD", 512, 512, (g, r) => {
  g.fillStyle = "#2f6b28"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${60 + r() * 40 | 0},${140 + r() * 60 | 0},${40 + r() * 30 | 0},${0.25 + r() * 0.35})` : `rgba(${30 + r() * 30 | 0},${90 + r() * 40 | 0},${30 + r() * 20 | 0},${0.2 + r() * 0.3})`;
    g.fillRect(r() * 512, r() * 512, 1 + r() * 5, 2 + r() * 7);
  }
});
// paving stone: grey blocks with speckle + joints
const stoneTex = () => ctex("stoneHD", 256, 256, (g, r) => {
  g.fillStyle = "#8a7a66"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${150 + r() * 36 | 0},${135 + r() * 36 | 0},${105 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${90 + r() * 24 | 0},${80 + r() * 24 | 0},${60 + r() * 20 | 0},${0.18 + r() * 0.28})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(60,52,40,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
    g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
  }
});
// broadleaf foliage: layered greens, round blobs
const leafTex = () => ctex("leafHD", 256, 256, (g, r) => {
  g.fillStyle = "#256b2e"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1100; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${30 + r() * 30 | 0},${110 + r() * 45 | 0},${35 + r() * 25 | 0},${0.3 + r() * 0.35})` : `rgba(${90 + r() * 55 | 0},${165 + r() * 50 | 0},${65 + r() * 30 | 0},${0.22 + r() * 0.3})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// dark wood planks
const woodTex = () => ctex("woodHD", 256, 256, (g, r) => {
  g.fillStyle = "#5a4030"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = `rgba(${20 + r() * 16 | 0},${14 + r() * 12 | 0},${8 + r() * 6 | 0},0.55)`;
    g.fillRect(0, y, 256, 3);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(${80 + r() * 36 | 0},${56 + r() * 26 | 0},${34 + r() * 16 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 256, y + 3 + r() * 26, 2 + r() * 10, 1 + r() * 2);
    }
  }
});
// roof tiles: warm red-brown rows (Spanish terracotta)
const tileTex = () => ctex("tileHD", 256, 256, (g, r) => {
  g.fillStyle = "#9a4a30"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    g.fillStyle = `rgba(${40 + r() * 20 | 0},${18 + r() * 12 | 0},${10 + r() * 8 | 0},0.5)`;
    g.fillRect(0, y, 256, 4);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(${170 + r() * 50 | 0},${85 + r() * 35 | 0},${50 + r() * 25 | 0},${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, y + 4 + r() * 18, 3 + r() * 9, 2 + r() * 4);
    }
  }
});
// warm plaster: cream base, stains + speckle
const plasterTex = () => ctex("plasterHD", 256, 256, (g, r) => {
  g.fillStyle = "#e8dcc4"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const v = r();
    g.fillStyle = v < 0.5 ? `rgba(${200 + r() * 40 | 0},${175 + r() * 35 | 0},${130 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${160 + r() * 30 | 0},${130 + r() * 30 | 0},${90 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 8, 2 + r() * 6);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${150 + r() * 30 | 0},${120 + r() * 25 | 0},${80 + r() * 20 | 0},${0.08 + r() * 0.1})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 22, 4 + r() * 12, r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// book spines: rows of colourful vertical spines with gold bands
const bookTex = () => ctex("bookHD", 512, 512, (g, r) => {
  g.fillStyle = "#3a2c20"; g.fillRect(0, 0, 512, 512);
  const cols = ["#a52a3a", "#2a5a7a", "#2a6a4a", "#c9982a", "#5a3b6a", "#7a5230", "#8a2a2e", "#3a6a8a"];
  for (let row = 0; row < 4; row++) {
    const y0 = row * 128;
    let x = 0;
    while (x < 512) {
      const w = 22 + r() * 26;
      g.fillStyle = cols[(r() * cols.length) | 0];
      g.fillRect(x, y0 + 8, w - 3, 112);
      g.fillStyle = "rgba(232,196,90,0.85)";
      g.fillRect(x, y0 + 18, w - 3, 4);
      g.fillRect(x, y0 + 100, w - 3, 4);
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(x, y0 + 8, 3, 112);
      x += w;
    }
    g.fillStyle = "#2a1c12"; g.fillRect(0, y0 + 120, 512, 8);
  }
});
// gilded carved wood: gold + brown speckle
const goldTex = () => ctex("goldHD", 256, 256, (g, r) => {
  g.fillStyle = "#c9982a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,209,102,${0.2 + r() * 0.4})` : `rgba(120,80,20,${0.2 + r() * 0.35})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 4);
  }
  g.strokeStyle = "rgba(90,60,10,0.5)"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
});
// brown leather: warm hide with sheen speckle
const leatherTex = () => ctex("leatherHD", 256, 256, (g, r) => {
  g.fillStyle = "#6a4a2a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(150,105,60,${0.2 + r() * 0.3})` : `rgba(60,40,20,${0.2 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 7, 2 + r() * 5);
  }
});
// dark wood floor planks
const floorTex = () => ctex("floorHD", 512, 512, (g, r) => {
  g.fillStyle = "#4a3220"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = "rgba(20,12,6,0.6)"; g.fillRect(0, y, 512, 3);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(${90 + r() * 40 | 0},${62 + r() * 28 | 0},${36 + r() * 16 | 0},${0.2 + r() * 0.25})`;
      g.fillRect(r() * 512, y + 3 + r() * 58, 2 + r() * 12, 1 + r() * 2);
    }
  }
});
// painted ceiling: warm cream with gold rosettes + double frame
const ceilTex = () => ctex("ceilHD", 512, 512, (g, r) => {
  g.fillStyle = "#e8d9b0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${180 + r() * 40 | 0},${150 + r() * 30 | 0},${90 + r() * 25 | 0},${0.15 + r() * 0.25})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(180,140,40,0.7)"; g.lineWidth = 5;
  g.strokeRect(20, 20, 472, 472);
  g.strokeRect(60, 60, 392, 392);
});
const clothTex = (base: string, stripe: string) => ctex(`cloth_${base}`, 128, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  g.fillStyle = stripe;
  for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 10, 128);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`;
    g.fillRect(r() * 128, r() * 128, 2, 2);
  }
});
// a drifting sparkle sprite (golden sunlight glint)
const leafSpriteTex = () => ctex("leafSprite", 64, 64, (g) => {
  g.fillStyle = "rgba(242,167,195,0.95)";
  g.beginPath(); g.ellipse(32, 32, 13, 22, 0.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,243,250,0.9)";
  g.beginPath(); g.ellipse(32, 40, 7, 11, 0.4, 0, Math.PI * 2); g.fill();
});
const puffTex = () => ctex("puffSoft", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.55, "rgba(255,255,255,0.38)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// THE RECEIPT: white paper, gold border, grey
// printed lines, a row of EIGHT digit cells
// (the lottery number, a physical prop) and a
// red circular stamp — the giant receipt in
// shot 1, the flag receipt in shot 10, the
// small photocopy receipt in shot 6.
const receiptTex = () => ctex("receiptBig", 256, 384, (g, r) => {
  g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = "#c9982a"; g.lineWidth = 10; g.strokeRect(10, 10, 236, 364);
  g.strokeStyle = "#e8c45a"; g.lineWidth = 3; g.strokeRect(22, 22, 212, 340);
  g.fillStyle = "#8a8a8a";
  for (let i = 0; i < 9; i++) g.fillRect(34, 48 + i * 22, 120 + (r() * 60 | 0), 5);
  // the eight digit cells: lucky 8s
  for (let i = 0; i < 8; i++) {
    const x = 34 + i * 24;
    g.fillStyle = "#ffffff"; g.fillRect(x, 258, 20, 26);
    g.strokeStyle = "#2a2a2e"; g.lineWidth = 2; g.strokeRect(x, 258, 20, 26);
    g.fillStyle = "#c0392b"; g.font = "700 20px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("8", x + 10, 272);
  }
  g.fillStyle = "#8a8a8a";
  for (let i = 0; i < 3; i++) g.fillRect(34, 296 + i * 20, 150 + (r() * 40 | 0), 5);
  // red circular stamp
  g.strokeStyle = "#c0392b"; g.lineWidth = 6;
  g.beginPath(); g.arc(196, 330, 26, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(196, 330, 16, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#c0392b"; g.font = "700 22px Arial, sans-serif"; g.textAlign = "center";
  g.fillText("★", 196, 338);
});
// THE WALL CALENDAR: white board, red header,
// a 7x5 grid of day cells with tiny numbers,
// a red circle around the 25th — the draw day,
// a physical prop on the lottery-hall wall.
const calendarTex = () => ctex("calendarWall", 256, 256, (g) => {
  g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#c0392b"; g.fillRect(0, 0, 256, 34);
  g.fillStyle = "#ffffff"; g.font = "700 18px Arial, sans-serif"; g.textAlign = "center";
  g.fillText("★ ★ ★", 128, 24);
  g.strokeStyle = "#8a8a8a"; g.lineWidth = 2;
  for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(8 + i * 34, 44); g.lineTo(8 + i * 34, 248); g.stroke(); }
  for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(8, 44 + j * 41); g.lineTo(246, 44 + j * 41); g.stroke(); }
  g.fillStyle = "#2a2a2e"; g.font = "12px Arial, sans-serif";
  for (let d = 1; d <= 31; d++) {
    const cx = 8 + ((d - 1) % 7) * 34 + 17, cy = 44 + Math.floor((d - 1) / 7) * 41 + 24;
    g.fillText(String(d), cx, cy);
  }
  g.strokeStyle = "#c0392b"; g.lineWidth = 5;
  g.beginPath(); g.arc(8 + 3 * 34 + 17, 44 + 3 * 41 + 20, 17, 0, Math.PI * 2); g.stroke();
});
// A LOTTERY BALL: coloured ball with a white
// disc + one big digit — the prize number as
// physical props inside the machine + on the rack.
const digitTex = (d: number) => ctex(`digitBall${d}`, 128, 128, (g) => {
  const cols = ["#e0483e", "#2a6a8a", "#2a6a4a", "#c9982a", "#6a4a8a", "#d06a1e", "#2a8a6a", "#8a2a5a", "#3a6a8a", "#b5502a"];
  g.fillStyle = cols[d % 10]; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.ellipse(44, 40, 26, 16, -0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff"; g.beginPath(); g.arc(64, 64, 34, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#20242c"; g.font = "700 44px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(String(d), 64, 66);
});
// TAIPEI 101 GLASS: teal-blue gradient + floor
// lines + window dots — the tower's curtain wall.
const glassTex = () => ctex("taipeiGlass", 128, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#2a7a8a"); gr.addColorStop(0.5, "#3a9ab0"); gr.addColorStop(1, "#1d5a6a");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  g.fillStyle = "rgba(255,255,255,0.35)";
  for (let y = 0; y < 256; y += 16) g.fillRect(0, y, 128, 2);
  for (let i = 0; i < 200; i++) {
    g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.4})`;
    g.fillRect(r() * 128, r() * 256, 3, 4);
  }
});
// THE STORE SIGN: plain green / orange / red
// stripes — no brand, no logo, no text.
const stripesTex = () => ctex("storeSign", 512, 64, (g) => {
  const cols = ["#1e7a46", "#e07b1e", "#c0392b", "#1e7a46", "#e07b1e", "#c0392b", "#f7f5ef"];
  for (let i = 0; i < 7; i++) { g.fillStyle = cols[i]; g.fillRect(i * 74, 0, 74, 64); }
  g.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 7; i++) g.fillRect(i * 74, 0, 4, 64);
});

export const loadKit = () => Promise.resolve({});

type Cloud = { s: T.Sprite; bx: number; by: number; bz: number; ph: number; speed: number; w: number };
type Sway = { g: T.Object3D; ph: number; amp: number };
type Leaf = { s: T.Sprite; mat: T.SpriteMaterial; setI: number; bx: number; by: number; bz: number; ph: number; size: number; speed: number };
type SparkleStream = { m: T.Mesh; baseY: number; ph: number; h: number };
type PetalFill = { m: T.Mesh; baseH: number; baseY: number; shot: number };
type Coin = { m: T.Mesh; bx: number; by: number; bz: number; ph: number };

export class World {
  group = new T.Group();
  root = this.group;
  private fog = new T.Fog(0xb8d0ec, 40, 480);
  private frustum = new T.Frustum();
  private m4 = new T.Matrix4();
  private sph = new T.Sphere();
  private v = new T.Vector3();
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.group)); return this.actors[i]; }
  private fxGet(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.group)); return this.fxs[i]; }
  private sky!: T.Mesh;
  private sunDisc!: T.Sprite;
  private hemi!: T.HemisphereLight;
  private sun!: T.DirectionalLight;
  private rim!: T.DirectionalLight;
  private bounce!: T.PointLight;
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private clouds: Cloud[] = [];
  private sways: Sway[] = [];
  private leaves: Leaf[] = [];
  private streams: SparkleStream[] = [];
  private fills: PetalFill[] = [];
  private spinners: { m: T.Object3D; speed: number }[] = [];
  private twistReceipt: T.Group | null = null;
  private giantReceipt: T.Group | null = null;
  private flagReceipt: T.Group | null = null;
  private coins: Coin[] = [];
  private waters: T.Mesh[] = [];
  private sunCache = new Map<number, T.Vector3>();
  private glowMats: T.MeshBasicMaterial[] = [];

  constructor(_kit?: unknown) {
    const r = rng(4177);
    const cobbleM = lam2(rep(cobbleTex(), 5, 5), "#ffffff", { rough: 1 });
    const asphaltM = lam2(rep(cobbleTex(), 5, 5), "#8a8f96", { rough: 1 });
    const grassM = lam2(rep(grassTex(), 3, 3), "#ffffff", { rough: 1 });
    const stoneM = lam2(rep(stoneTex(), 2, 2), "#ffffff", { rough: 0.95 });
    const leafM = lam2(rep(leafTex(), 1, 1), "#ffffff", { rough: 1 });
    const woodM = lam2(rep(woodTex(), 1, 1), "#ffffff", { rough: 0.95 });
    const tileM = lam2(rep(tileTex(), 2, 1), "#ffffff", { rough: 0.9 });
    const plasterM = lam2(rep(plasterTex(), 2, 1), "#ffffff", { rough: 0.95 });
    const woodDarkM = lam2(null, "#3a2c20", { rough: 0.9 });
    const trunkM = lam2(rep(woodTex(), 1, 2), "#6a4c30", { rough: 1 });
    const whiteWallM = lam2(null, "#f2ede2", { rough: 0.9 });
    const glowGold = new T.MeshBasicMaterial({ color: "#ffd166", toneMapped: false });
    const glowWarm = new T.MeshBasicMaterial({ color: "#ffab5e", toneMapped: false });
    this.glowMats = [glowGold, glowWarm];
    const rr2 = (a: number, b: number) => a + r() * (b - a);

    // sky dome (follows the camera in update)
    this.sky = new T.Mesh(new T.SphereGeometry(760, 24, 16), new T.MeshBasicMaterial({ map: skyTexDay(), side: T.BackSide, fog: false }));
    this.sky.renderOrder = -10;
    this.group.add(this.sky);
    // the sun: a warm soft disc high up
    {
      const mat = new T.SpriteMaterial({ map: puffTex(), color: "#fff2b0", transparent: true, depthWrite: false, opacity: 0.95, fog: false });
      this.sunDisc = new T.Sprite(mat);
      this.sunDisc.scale.set(44, 44, 1);
      this.sunDisc.position.set(60, 120, -160);
      this.sunDisc.renderOrder = -9;
      this.group.add(this.sunDisc);
    }
    // lights — warm sun key, soft sky fill
    this.hemi = new T.HemisphereLight(0xdcecff, 0xb49a78, 0.55);
    this.group.add(this.hemi);
    this.sun = new T.DirectionalLight(0xfff3e0, 2.8);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -16; this.sun.shadow.camera.right = 16;
    this.sun.shadow.camera.top = 16; this.sun.shadow.camera.bottom = -16;
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 90;
    this.sun.shadow.bias = -0.00025; this.sun.shadow.normalBias = 0.015;
    this.group.add(this.sun); this.group.add(this.sun.target);
    this.rim = new T.DirectionalLight(0xffe0b0, 0.7);
    this.group.add(this.rim); this.group.add(this.rim.target);
    this.bounce = new T.PointLight(0xffc46a, 4, 30, 1.6);
    this.group.add(this.bounce);

    // JAGGED MULTI-PEAK HILLS (never a plain cone):
    // radial noise varies along the slope so the
    // silhouette breaks, ridge noise steps the
    // slope, the summit splits into a crown of
    // mini-peaks — the Kambira fix, kept.
    const craggyCone = (rad: number, h: number, seed: number) => {
      const geo = new T.ConeGeometry(rad, h, 30, 9);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const th = Math.atan2(v.z, v.x);
        const t = THREE.MathUtils.clamp(v.y / h + 0.5, 0, 1);
        const radNow = Math.hypot(v.x, v.z);
        if (radNow > 0.01) {
          const n =
            0.13 * Math.sin(3 * th + seed) * (1 - 0.3 * t) +
            0.105 * Math.sin(8 * th + seed * 2.7) * Math.sin(Math.PI * t) +
            0.06 * Math.sin(14 * th + seed * 4.3) * Math.sin(2 * Math.PI * t + 1.3) +
            0.05 * Math.sin(5 * th + seed * 1.9) * Math.sin(3 * Math.PI * t);
          const k = 1 + n;
          const ny = v.y + h * (0.045 * Math.sin(4 * th + seed * 0.8) * Math.sin(Math.PI * t) + 0.028 * Math.sin(9 * th + seed * 3.3) * Math.sin(2 * Math.PI * t));
          pos.setXYZ(i, v.x * k, ny, v.z * k);
        } else if (v.y > 0) {
          const a = uv.getX(i) * Math.PI * 2;
          const push = rad * (0.05 + 0.03 * Math.sin(3 * a + seed));
          pos.setXYZ(i, Math.sin(a) * push, v.y + h * (0.02 * Math.sin(5 * a + seed * 2.0) - 0.006), Math.cos(a) * push);
        }
      }
      geo.computeVertexNormals();
      return geo;
    };
    // A mossy boulder
    const rock = (parent: THREE.Object3D, x: number, z: number, s = 1, y = 0.2) => {
      const m = new T.Mesh(new T.DodecahedronGeometry(0.7, 0), stoneM);
      m.position.set(x, y, z); m.scale.set(s, s * 0.7, s);
      m.rotation.set(r() * 3, r() * 3, r() * 3);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      const moss = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
      moss.scale.set(s, s * 0.4, s); moss.position.set(x, y + 0.35 * s, z);
      parent.add(moss);
      return m;
    };
    // BROADLEAF TREE: textured trunk + three
    // layered foliage blobs, slightly offset —
    // the crown sways in update()
    const tree = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.24, 1.7, 8), trunkM);
      trunk.position.set(0, 0.85, 0); trunk.castShadow = true; g.add(trunk);
      const crown = new T.Group(); crown.position.set(0, 1.6, 0); g.add(crown);
      const blobs: [number, number, number, number][] = [[0, 0.75, 0, 1.25], [-0.8, 0.45, 0.2, 0.9], [0.85, 0.5, -0.15, 0.95], [0.1, 1.25, 0.1, 0.8]];
      for (const [bx, by, bz, br] of blobs) {
        const b = new T.Mesh(new T.SphereGeometry(br, 12, 10), leafM);
        b.position.set(bx, by, bz); b.scale.y = 0.82; b.castShadow = true; crown.add(b);
      }
      this.sways.push({ g: crown, ph: r() * 6.28, amp: 0.04 });
      return g;
    };
    // MARKET STALL: four posts, a striped cloth
    // canopy, a counter with fruit piles
    const stall = (parent: THREE.Object3D, x: number, z: number, base: string, stripe: string, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (const [px, pz] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]] as [number, number][]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
        post.position.set(px, 1.15, pz); post.castShadow = true; g.add(post);
      }
      const canopy = new T.Mesh(new T.BoxGeometry(2.9, 0.1, 2.1), lam2(rep(clothTex(base, stripe), 2, 1), "#ffffff", { rough: 0.9 }));
      canopy.position.set(0, 2.42, 0); canopy.rotation.z = 0.06; canopy.castShadow = true; g.add(canopy);
      const counter = new T.Mesh(new T.BoxGeometry(2.4, 0.75, 1.3), woodM);
      counter.position.set(0, 0.38, 0); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
      const fruitCols = ["#ff8c2e", "#ffd23e", "#7ac74f", "#e0483e"];
      for (let i = 0; i < 4; i++) {
        const pile = new T.Group(); pile.position.set(-0.85 + i * 0.57, 0.78, 0); g.add(pile);
        const fm = lam2(null, fruitCols[i], { rough: 0.55 });
        for (let j = 0; j < 5; j++) {
          const fr = new T.Mesh(new T.SphereGeometry(0.11, 8, 7), fm);
          fr.position.set((j % 3 - 1) * 0.17, j > 2 ? 0.17 : 0.05, (j % 2 - 0.5) * 0.2);
          fr.castShadow = true; pile.add(fr);
        }
      }
      return g;
    };
    // CRATE with bottles / gourds
    const crate = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const box = new T.Mesh(new T.BoxGeometry(0.62, 0.4, 0.62), woodM);
      box.position.y = 0.2; box.castShadow = true; g.add(box);
      for (let i = 0; i < 3; i++) {
        const b = new T.Mesh(new T.SphereGeometry(0.13, 8, 7), lam2(null, i % 2 ? "#7ac74f" : "#ffd23e", { rough: 0.5 }));
        b.position.set(-0.16 + i * 0.16, 0.5, (i % 2) * 0.14 - 0.07); b.castShadow = true; g.add(b);
      }
      return g;
    };
    // GARDEN ROW — posts + wire + hedge blobs
    // with pink + yellow flower clusters, in a row along X
    const gardenRow = (parent: THREE.Object3D, x: number, z: number, n = 6, sc = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 1.6, 6), woodDarkM);
        post.position.set(i * 1.4, 0.8, 0); post.castShadow = true; g.add(post);
        const vine = new T.Mesh(new T.SphereGeometry(0.55, 10, 8), leafM);
        vine.scale.set(1.15, 0.75, 0.8); vine.position.set(i * 1.4, 1.25, 0); vine.castShadow = true; g.add(vine);
        const vine2 = new T.Mesh(new T.SphereGeometry(0.4, 9, 7), leafM);
        vine2.position.set(i * 1.4 + 0.45, 1.05, 0.15); g.add(vine2);
        const flowers = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), lam2(null, i % 2 ? "#e07b9a" : "#ffd23e", { rough: 0.6 }));
        flowers.position.set(i * 1.4 - 0.2, 0.95, 0.35); g.add(flowers);
      }
      const wire = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, n * 1.4, 5), woodDarkM);
      wire.rotation.z = Math.PI / 2; wire.position.set((n - 1) * 0.7, 1.45, 0); g.add(wire);
      return g;
    };
    // FESTIVAL BUNTING: a sagging rope strung
    // across the street with alternating red /
    // yellow triangular flags — it sways gently.
    const bunting = (parent: THREE.Object3D, x: number, z: number, span = 11, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const rope = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, span, 5), woodDarkM);
      rope.rotation.z = Math.PI / 2; rope.position.y = 4.4; g.add(rope);
      const flagCols = ["#e0483e", "#ffd23e", "#e0483e", "#ffd23e", "#e0483e", "#ffd23e", "#e0483e", "#ffd23e"];
      for (let i = 0; i < 8; i++) {
        const fx = -span / 2 + 1 + i * (span - 2) / 7;
        const flag = new T.Mesh(new T.ConeGeometry(0.16, 0.34, 3), lam2(null, flagCols[i], { rough: 0.9 }));
        flag.position.set(fx, 4.22, 0); flag.rotation.x = Math.PI; flag.rotation.z = 0; flag.castShadow = true;
        g.add(flag);
        this.sways.push({ g: flag, ph: r() * 6.28, amp: 0.06 });
      }
      return g;
    };
    // LANTERN POST with a warm lamp
    const lantern = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 2.3, 6), woodDarkM);
      pole.position.y = 1.15; pole.castShadow = true; g.add(pole);
      const lamp = new T.Mesh(new T.BoxGeometry(0.3, 0.36, 0.3), new T.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, opacity: 0.35 }));
      lamp.position.y = 2.42; g.add(lamp);
      const cap = new T.Mesh(new T.ConeGeometry(0.3, 0.26, 4), woodDarkM);
      cap.position.y = 2.72; cap.rotation.y = Math.PI / 4; g.add(cap);
      return g;
    };
    // STICK FENCE run
    const fence = (parent: THREE.Object3D, x: number, z: number, n = 6, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (let i = 0; i < n; i++) {
        const post = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 1.0 + (i % 3) * 0.12, 5), woodDarkM);
        post.position.set(i * 0.85, 0.5, 0); post.rotation.z = (i % 2 ? 0.04 : -0.04); post.castShadow = true; g.add(post);
      }
      const rail = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, n * 0.85, 5), woodDarkM);
      rail.rotation.z = Math.PI / 2; rail.position.set((n - 1) * 0.425, 0.72, 0); g.add(rail);
      return g;
    };
    // PARK BENCH: wooden slats + iron ends
    const steelM = lam2(null, "#46586a", { rough: 0.55 });
    const bench = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      for (const ex of [-0.8, 0.8]) {
        const end = new T.Mesh(new T.BoxGeometry(0.08, 0.5, 0.5), steelM);
        end.position.set(ex, 0.25, 0); g.add(end);
      }
      const seat = new T.Mesh(new T.BoxGeometry(1.8, 0.08, 0.55), woodM);
      seat.position.y = 0.48; seat.castShadow = true; g.add(seat);
      const back = new T.Mesh(new T.BoxGeometry(1.8, 0.5, 0.07), woodM);
      back.position.set(0, 0.8, -0.26); back.rotation.x = -0.15; g.add(back);
      return g;
    };
    // drifting golden sparkles through a set
    const leafTexS = leafSpriteTex();
    const leafCols = ["#ffd166", "#fff3b0", "#e8c45a", "#ffffff", "#f7c948"];
    const leaf = (parent: THREE.Object3D, setI: number, x: number, y: number, z: number, size: number, col: string) => {
      const mat = new T.SpriteMaterial({ map: leafTexS, color: col, transparent: true, depthWrite: false, opacity: 0.95 });
      const sp = new T.Sprite(mat);
      sp.scale.set(size, size, 1);
      sp.position.set(x, y, z);
      sp.renderOrder = 3;
      parent.add(sp);
      this.leaves.push({ s: sp, mat, setI, bx: x, by: y, bz: z, ph: r() * 6.28, size, speed: rr2(0.5, 1.0) });
      return sp;
    };

    // ---- Taiwan builders (Taipei street, store, lottery hall, home, vista) ----
    // TAIPEI 101: the tower — a podium + EIGHT
    // stacked tapered glass segments (never one
    // plain box) + a spire + a gold tip. The
    // skyline anchor of sets A (far) and E.
    const taipei101 = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const glassM = lam2(rep(glassTex(), 1, 2), "#ffffff", { rough: 0.35 });
      const podium = new T.Mesh(new T.BoxGeometry(7, 1.6, 7), lam2(rep(stoneTex(), 2, 1), "#c8c0b0", { rough: 0.9 }));
      podium.position.y = 0.8; podium.castShadow = true; podium.receiveShadow = true; g.add(podium);
      let y = 1.6, radBot = 2.6;
      for (let i = 0; i < 8; i++) {
        const radTop = radBot * 0.92;
        const seg = new T.Mesh(new T.CylinderGeometry(radTop, radBot, 2.0, 4), glassM);
        seg.rotation.y = Math.PI / 4; seg.position.y = y + 1.0; seg.castShadow = true; g.add(seg);
        const trim = new T.Mesh(new T.BoxGeometry(radBot * 2.1, 0.14, radBot * 2.1), lam2(null, "#c9982a", { rough: 0.5 }));
        trim.position.y = y + 2.0; trim.rotation.y = Math.PI / 4; g.add(trim);
        y += 2.0; radBot = radTop;
      }
      const spire = new T.Mesh(new T.CylinderGeometry(0.12, 0.3, 3.2, 6), lam2(null, "#2a6a7a", { rough: 0.4 }));
      spire.position.y = y + 1.6; g.add(spire);
      const tip = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), glowGold);
      tip.position.y = y + 3.3; g.add(tip);
      return g;
    };
    // CITY BUILDING: a textured box + a grid of
    // warm glowing windows + a sign band + roof
    // trim — never a plain primitive.
    const cityBuilding = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, wallCol = "#e8dcc4", winCol = "#ffab5e") => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(w, h, d), lam2(rep(plasterTex(), 2, 1), wallCol, { rough: 0.95 }));
      body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body);
      const winM = new T.MeshBasicMaterial({ color: winCol, toneMapped: false });
      const cols = Math.max(2, Math.floor(w / 1.4)), rows = Math.max(2, Math.floor(h / 1.6));
      for (let ci = 0; ci < cols; ci++) {
        for (let ri = 0; ri < rows; ri++) {
          if (r() < 0.25) continue;
          const win = new T.Mesh(new T.BoxGeometry(0.55, 0.7, 0.06), winM);
          win.position.set(-w / 2 + 0.8 + ci * ((w - 1.6) / Math.max(1, cols - 1)), 1.2 + ri * ((h - 2.0) / Math.max(1, rows - 1)), d / 2 + 0.03);
          g.add(win);
        }
      }
      const band = new T.Mesh(new T.BoxGeometry(w + 0.2, 0.5, d + 0.2), lam2(rep(tileTex(), 2, 1), "#b5502a", { rough: 0.9 }));
      band.position.y = h + 0.25; band.castShadow = true; g.add(band);
      const roof = new T.Mesh(new T.BoxGeometry(w + 0.4, 0.18, d + 0.4), lam2(null, "#5a4a3a", { rough: 0.95 }));
      roof.position.y = h + 0.6; g.add(roof);
      // rooftop water tank + antenna, so the
      // skyline never reads flat
      const tank = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.8, 8), steelM);
      tank.position.set(w / 4, h + 1.1, 0); tank.castShadow = true; g.add(tank);
      const ant = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.6, 4), steelM);
      ant.position.set(-w / 4, h + 1.4, 0); g.add(ant);
      return g;
    };
    // THE CONVENIENCE STORE: an open-front shop —
    // back + side walls, a glass front (transparent
    // so the interior reads), a striped sign band,
    // a counter with a cash register, and shelves
    // stacked with colourful products. NO ceiling
    // (dollhouse view, never a camera trapped
    // under a roof edge). The counter sits at
    // local z +1.0 (world -7.0), the shelves at
    // local z -1.8 (world -9.8) — cast.ts MUST match.
    const convenienceStore = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const floor = new T.Mesh(new T.BoxGeometry(7, 0.15, 5), lam2(rep(floorTex(), 2, 1), "#ffffff", { rough: 0.9 }));
      floor.position.y = 0.07; floor.receiveShadow = true; g.add(floor);
      const back = new T.Mesh(new T.BoxGeometry(7, 3.2, 0.2), lam2(rep(plasterTex(), 2, 1), "#dfe8dc", { rough: 0.95 }));
      back.position.set(0, 1.6, -2.5); back.castShadow = true; back.receiveShadow = true; g.add(back);
      for (const sx of [-3.4, 3.4]) {
        const side = new T.Mesh(new T.BoxGeometry(0.2, 3.2, 5), lam2(rep(plasterTex(), 1, 1), "#dfe8dc", { rough: 0.95 }));
        side.position.set(sx, 1.6, 0); side.castShadow = true; g.add(side);
      }
      const roof = new T.Mesh(new T.BoxGeometry(7.4, 0.2, 5.4), lam2(null, "#5a4a3a", { rough: 0.95 }));
      roof.position.y = 3.3; roof.castShadow = true; g.add(roof);
      // striped sign band above the glass front
      const sign = new T.Mesh(new T.BoxGeometry(7.2, 0.8, 0.25), lam2(rep(stripesTex(), 1, 1), "#ffffff", { rough: 0.8 }));
      sign.position.set(0, 3.55, 2.55); sign.castShadow = true; g.add(sign);
      // glass front: two windows + a door, all transparent
      const glassM = new T.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.28, depthWrite: false });
      for (const wx of [-1.9, 1.9]) {
        const win = new T.Mesh(new T.PlaneGeometry(2.4, 2.2), glassM);
        win.position.set(wx, 1.5, 2.52); g.add(win);
        const frame = new T.Mesh(new T.BoxGeometry(2.5, 0.08, 0.06), woodDarkM);
        frame.position.set(wx, 2.62, 2.52); g.add(frame);
      }
      const door = new T.Mesh(new T.PlaneGeometry(1.3, 2.5), glassM);
      door.position.set(0, 1.45, 2.52); g.add(door);
      const doorFrame = new T.Mesh(new T.BoxGeometry(1.45, 2.6, 0.08), woodDarkM);
      doorFrame.position.set(0, 1.5, 2.5); g.add(doorFrame);
      // the counter + cash register
      const counter = new T.Mesh(new T.BoxGeometry(2.4, 1.0, 0.8), lam2(rep(woodTex(), 1, 1), "#c9a45e", { rough: 0.9 }));
      counter.position.set(0.5, 0.5, 1.0); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
      const register = new T.Mesh(new T.BoxGeometry(0.5, 0.4, 0.4), lam2(null, "#2a2e33", { rough: 0.5 }));
      register.position.set(0.5, 1.2, 1.0); register.castShadow = true; g.add(register);
      const screen = new T.Mesh(new T.BoxGeometry(0.4, 0.3, 0.04), glowWarm);
      screen.position.set(0.5, 1.45, 1.0); screen.rotation.x = -0.2; g.add(screen);
      // the glowing receipt on the counter — the
      // one the cashier hands the hero
      const slip = new T.Mesh(new T.BoxGeometry(0.28, 0.02, 0.45), lam2(rep(receiptTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      slip.position.set(0.9, 1.02, 1.15); slip.rotation.y = 0.3; g.add(slip);
      // shelves stacked with colourful products
      const prodCols = ["#e0483e", "#ffd23e", "#2a6a8a", "#7ac74f", "#e07b9a", "#c9982a"];
      for (const shx of [-2.2, 2.2]) {
        const shelf = new T.Mesh(new T.BoxGeometry(2.2, 1.8, 0.6), woodM);
        shelf.position.set(shx, 0.9, -1.8); shelf.castShadow = true; g.add(shelf);
        for (let lv = 0; lv < 3; lv++) {
          for (let pi = 0; pi < 4; pi++) {
            const prod = new T.Mesh(new T.BoxGeometry(0.32, 0.42, 0.3), lam2(null, prodCols[(lv * 4 + pi) % prodCols.length], { rough: 0.6 }));
            prod.position.set(shx - 0.75 + pi * 0.5, 0.35 + lv * 0.55, -1.45);
            g.add(prod);
          }
        }
      }
      // a coffee machine + cups by the counter
      const brewer = new T.Mesh(new T.BoxGeometry(0.6, 0.9, 0.5), lam2(null, "#2a2e33", { rough: 0.5 }));
      brewer.position.set(-1.2, 1.35, 1.0); brewer.castShadow = true; g.add(brewer);
      for (let i = 0; i < 3; i++) {
        const cup = new T.Mesh(new T.CylinderGeometry(0.09, 0.07, 0.18, 8), lam2(null, ["#e0483e", "#ffd23e", "#f7f5ef"][i], { rough: 0.6 }));
        cup.position.set(-1.6 + i * 0.25, 1.0, 1.35); g.add(cup);
      }
      return g;
    };
    // A LOTTERY BALL: one coloured sphere with a
    // digit texture — the prize number as a
    // physical prop.
    const digitBall = (d: number, rBall = 0.28) => {
      const m = new T.Mesh(new T.SphereGeometry(rBall, 14, 12), lam2(rep(digitTex(d), 1, 1), "#ffffff", { rough: 0.4 }));
      m.castShadow = true;
      return m;
    };
    // THE LOTTERY MACHINE: a stage platform, a gold
    // pedestal, a TRANSPARENT drum full of tumbling
    // digit balls, a rack of eight balls in a row
    // showing the winning number, a crank, and
    // golden sparkle columns. The drum cluster
    // spins slowly (registered in spinners).
    const lotteryMachine = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const stage2 = new T.Mesh(new T.BoxGeometry(4.5, 0.3, 3.5), lam2(rep(stoneTex(), 2, 2), "#e8e2d2", { rough: 0.8 }));
      stage2.position.y = 0.15; stage2.castShadow = true; stage2.receiveShadow = true; g.add(stage2);
      const ped = new T.Mesh(new T.CylinderGeometry(1.1, 1.35, 0.9, 14), lam2(rep(goldTex(), 1, 1), "#ffffff", { rough: 0.5 }));
      ped.position.y = 0.75; ped.castShadow = true; g.add(ped);
      const drum = new T.Mesh(new T.SphereGeometry(1.5, 20, 16), new T.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.28, depthWrite: false }));
      drum.position.y = 2.6; g.add(drum);
      const rim2 = new T.Mesh(new T.TorusGeometry(1.5, 0.08, 8, 24), lam2(null, "#c9982a", { rough: 0.4 }));
      rim2.rotation.x = Math.PI / 2; rim2.position.y = 2.6; g.add(rim2);
      const cluster = new T.Group(); cluster.position.y = 2.6; g.add(cluster);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, b = new T.Mesh(new T.SphereGeometry(0.28, 14, 12), lam2(rep(digitTex(i), 1, 1), "#ffffff", { rough: 0.4 }));
        b.position.set(Math.cos(a) * 0.85, Math.sin(i * 2.4) * 0.55, Math.sin(a) * 0.85);
        b.castShadow = true; cluster.add(b);
      }
      this.spinners.push({ m: cluster, speed: 0.008 });
      // the winning-number rack: eight balls in a row
      const rack = new T.Mesh(new T.BoxGeometry(3.4, 0.16, 0.5), woodDarkM);
      rack.position.set(0, 1.35, 1.9); rack.castShadow = true; g.add(rack);
      for (let i = 0; i < 8; i++) {
        const b = digitBall(8, 0.3);
        b.position.set(-1.22 + i * 0.35, 1.65, 1.9);
        g.add(b);
      }
      // crank handle on the side
      const crank = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.7, 6), lam2(null, "#c9982a", { rough: 0.4 }));
      crank.rotation.z = Math.PI / 2; crank.position.set(1.5, 1.1, 0); g.add(crank);
      const knob = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), glowGold);
      knob.position.set(1.85, 1.1, 0); g.add(knob);
      // golden sparkle columns shimmering around it
      const sparkleMat = new T.MeshBasicMaterial({ color: "#ffdf8a", transparent: true, opacity: 0.32, toneMapped: false });
      for (const [sx, sz, sr] of [[-1.6, 0.6, 0.05], [1.6, 0.6, 0.045], [0.0, -1.2, 0.055]] as [number, number, number][]) {
        const stream = new T.Mesh(new T.CylinderGeometry(sr, sr * 1.25, 2.6, 8), sparkleMat);
        stream.position.set(sx, 2.0, sz); g.add(stream);
        this.streams.push({ m: stream, baseY: 2.0, ph: r() * 6.28, h: 2.6 });
      }
      return g;
    };
    // THE WALL CALENDAR: the draw-day board on the
    // hall wall — a physical prop, never a card.
    const calendarWall = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const frame = new T.Mesh(new T.BoxGeometry(2.6, 2.6, 0.08), woodDarkM);
      frame.position.set(0, 0, 0); frame.castShadow = true; g.add(frame);
      const board = new T.Mesh(new T.BoxGeometry(2.4, 2.4, 0.06), lam2(rep(calendarTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      board.position.set(0, 0, 0.05); g.add(board);
      return g;
    };
    // THE GIANT RECEIPT: gold-framed paper with the
    // eight-digit number, on a thin gold stand —
    // spins slowly when registered in spinners
    // (shot 1), waves on its pole as the flag
    // (shot 10, flagReceipt in update()).
    const giantReceipt = (parent: THREE.Object3D, x: number, y: number, z: number, w = 1.7, h = 2.7, spin = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const frame = new T.Mesh(new T.BoxGeometry(w + 0.14, h + 0.14, 0.04), lam2(rep(goldTex(), 1, 1), "#ffffff", { rough: 0.4 }));
      frame.castShadow = true; g.add(frame);
      const paper = new T.Mesh(new T.BoxGeometry(w, h, 0.06), lam2(rep(receiptTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      paper.position.z = 0.03; paper.castShadow = true; g.add(paper);
      const glow = new T.Mesh(new T.PlaneGeometry(w + 0.5, h + 0.5), new T.MeshBasicMaterial({ color: "#ffd166", transparent: true, opacity: 0.18, depthWrite: false }));
      glow.position.z = -0.05; g.add(glow);
      if (spin) this.spinners.push({ m: g, speed: spin });
      return g;
    };
    // THE HOME ROOM: the hero's living room — a
    // dollhouse room with NO ceiling and NO front
    // wall (the camera looks in through the open
    // front, never over a roof edge). Back wall
    // with a golden window, a table with the
    // receipt stack + magnifier, a book shelf, a
    // plant, a rug, a wall clock. cast.ts MUST
    // match: table at local (0,-6), hero at
    // (0.3,-5.2).
    const homeRoom = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const floor = new T.Mesh(new T.BoxGeometry(12, 0.15, 8), lam2(rep(floorTex(), 2, 1), "#ffffff", { rough: 0.9 }));
      floor.position.set(0, 0.07, -6); floor.receiveShadow = true; g.add(floor);
      const back = new T.Mesh(new T.BoxGeometry(12, 4, 0.25), lam2(rep(plasterTex(), 2, 1), "#f2e8d8", { rough: 0.95 }));
      back.position.set(0, 2.0, -10); back.castShadow = true; back.receiveShadow = true; g.add(back);
      for (const sx of [-6, 6]) {
        const side = new T.Mesh(new T.BoxGeometry(0.25, 4, 8), lam2(rep(plasterTex(), 1, 1), "#f2e8d8", { rough: 0.95 }));
        side.position.set(sx, 2.0, -6); side.castShadow = true; g.add(side);
      }
      // the golden window: frame + warm glow + cross bars
      const winFrame = new T.Mesh(new T.BoxGeometry(2.4, 2.2, 0.12), woodM);
      winFrame.position.set(-1.5, 2.2, -9.85); g.add(winFrame);
      const winGlow = new T.Mesh(new T.BoxGeometry(2.0, 1.8, 0.06), glowWarm);
      winGlow.position.set(-1.5, 2.2, -9.8); g.add(winGlow);
      const barV = new T.Mesh(new T.BoxGeometry(0.08, 1.8, 0.08), woodDarkM);
      barV.position.set(-1.5, 2.2, -9.75); g.add(barV);
      const barH = new T.Mesh(new T.BoxGeometry(2.0, 0.08, 0.08), woodDarkM);
      barH.position.set(-1.5, 2.2, -9.75); g.add(barH);
      // the table + the receipt stack + the magnifier
      const table = new T.Mesh(new T.BoxGeometry(2.4, 0.1, 1.3), woodM);
      table.position.set(0, 0.78, -6); table.castShadow = true; table.receiveShadow = true; g.add(table);
      for (const [lx, lz] of [[-1.05, -0.5], [1.05, -0.5], [-1.05, 0.5], [1.05, 0.5]] as [number, number][]) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.75, 0.1), woodDarkM);
        leg.position.set(lx, 0.38, -6 + lz); g.add(leg);
      }
      for (let i = 0; i < 5; i++) {
        const slip = new T.Mesh(new T.BoxGeometry(0.5, 0.02, 0.9), lam2(rep(receiptTex(), 1, 1), "#ffffff", { rough: 0.9 }));
        slip.position.set(0.2, 0.85 + i * 0.025, -6); slip.rotation.y = (i - 2) * 0.12; slip.castShadow = true; g.add(slip);
      }
      const magRing = new T.Mesh(new T.TorusGeometry(0.22, 0.035, 8, 18), lam2(null, "#c9982a", { rough: 0.4 }));
      magRing.position.set(0.75, 0.95, -5.8); magRing.rotation.set(0.4, 0.3, 0); g.add(magRing);
      const magGlass = new T.Mesh(new T.CircleGeometry(0.2, 18), new T.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.35, depthWrite: false }));
      magGlass.position.set(0.75, 0.95, -5.8); magGlass.rotation.set(0.4, 0.3, 0); g.add(magGlass);
      const magHandle = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.35, 6), woodDarkM);
      magHandle.position.set(0.85, 0.78, -5.65); magHandle.rotation.z = 0.9; g.add(magHandle);
      // the book shelf + a plant + a rug + a wall clock
      const shelf = new T.Mesh(new T.BoxGeometry(1.8, 1.6, 0.4), woodM);
      shelf.position.set(-4.2, 0.8, -9.7); shelf.castShadow = true; g.add(shelf);
      for (let lv = 0; lv < 3; lv++) {
        for (let bi = 0; bi < 5; bi++) {
          const bk = new T.Mesh(new T.BoxGeometry(0.22, 0.4, 0.3), lam2(null, ["#a52a3a", "#2a5a7a", "#2a6a4a", "#c9982a", "#5a3b6a"][bi], { rough: 0.8 }));
          bk.position.set(-4.85 + bi * 0.32, 0.35 + lv * 0.5, -9.7); g.add(bk);
        }
      }
      const pot = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
      pot.scale.y = 1.1; pot.position.set(3.8, 0.32, -9); pot.castShadow = true; g.add(pot);
      for (let i = 0; i < 3; i++) {
        const lf = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), leafM);
        lf.position.set(3.8 + (i - 1) * 0.3, 0.95 + (i % 2) * 0.2, -9); lf.scale.y = 1.2; g.add(lf);
      }
      const rug = new T.Mesh(new T.BoxGeometry(3, 0.03, 2), lam2(null, "#a52a3a", { rough: 0.95 }));
      rug.position.set(0, 0.03, -4.5); rug.receiveShadow = true; g.add(rug);
      const clock = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.06, 16), lam2(null, "#f7f5ef", { rough: 0.8 }));
      clock.rotation.x = Math.PI / 2; clock.position.set(2.5, 2.8, -9.85); g.add(clock);
      const hand1 = new T.Mesh(new T.BoxGeometry(0.04, 0.22, 0.02), lam2(null, "#20242c", { rough: 0.8 }));
      hand1.position.set(2.5, 2.86, -9.8); hand1.rotation.z = 0.6; g.add(hand1);
      const hand2 = new T.Mesh(new T.BoxGeometry(0.03, 0.16, 0.02), lam2(null, "#20242c", { rough: 0.8 }));
      hand2.position.set(2.56, 2.82, -9.8); hand2.rotation.z = -1.1; g.add(hand2);
      return g;
    };
    // CROSSWALK: five white stripes on the asphalt
    const crosswalk = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      for (let i = 0; i < 5; i++) {
        const stripe = new T.Mesh(new T.BoxGeometry(0.7, 0.02, 2.2), lam2(null, "#f7f5ef", { rough: 0.9 }));
        stripe.position.set(-2.8 + i * 1.4, 0.02, 0); stripe.receiveShadow = true; g.add(stripe);
      }
      return g;
    };
    // TRAFFIC LIGHT: a pole + a head with three lamps
    const trafficLight = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 3.2, 8), steelM);
      pole.position.y = 1.6; pole.castShadow = true; g.add(pole);
      const head = new T.Mesh(new T.BoxGeometry(0.35, 0.9, 0.35), lam2(null, "#2a2e33", { rough: 0.6 }));
      head.position.y = 3.4; g.add(head);
      const lampCols = ["#e0483e", "#ffd23e", "#2a6a4a"];
      for (let i = 0; i < 3; i++) {
        const lamp = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: lampCols[i], toneMapped: false }));
        lamp.position.set(0, 3.68 - i * 0.28, 0.19); g.add(lamp);
      }
      return g;
    };
    // SCOOTER: a parked city scooter — body, seat,
    // two wheels, handlebar
    const scooter = (parent: THREE.Object3D, x: number, z: number, rotY = 0.4) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const body = new T.Mesh(new T.BoxGeometry(1.15, 0.32, 0.42), lam2(null, "#e0483e", { rough: 0.5 }));
      body.position.y = 0.55; body.castShadow = true; g.add(body);
      const seat = new T.Mesh(new T.BoxGeometry(0.6, 0.1, 0.4), lam2(null, "#2a2e33", { rough: 0.8 }));
      seat.position.set(-0.2, 0.75, 0); g.add(seat);
      for (const wx of [-0.5, 0.5]) {
        const wheel = new T.Mesh(new T.TorusGeometry(0.26, 0.09, 8, 14), lam2(null, "#1a1d21", { rough: 0.9 }));
        wheel.position.set(wx, 0.26, 0); wheel.castShadow = true; g.add(wheel);
      }
      const bar = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.7, 6), steelM);
      bar.rotation.z = Math.PI / 2; bar.position.set(0.55, 0.95, 0); g.add(bar);
      const lamp = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), glowWarm);
      lamp.position.set(0.62, 0.6, 0); g.add(lamp);
      return g;
    };
    // GOLD COINS: a drifting arc of gold coins
    // along the street — the tax-motif of shot 8,
    // bobbing + spinning in update().
    const coinArc = (parent: THREE.Object3D, x0: number, x1: number, y: number, z: number, n = 8) => {
      const g = new T.Group(); parent.add(g);
      const coinM = lam2(null, "#e8c45a", { rough: 0.3 });
      for (let i = 0; i < n; i++) {
        const bx = x0 + ((x1 - x0) * i) / (n - 1);
        const coin = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.04, 12), coinM);
        coin.position.set(bx, y + Math.sin((i / (n - 1)) * Math.PI) * 0.5, z);
        coin.castShadow = true; g.add(coin);
        this.coins.push({ m: coin, bx, by: coin.position.y, bz: z, ph: r() * 6.28 });
      }
      return g;
    };

    // ---- the four sets ----
    const baseSet = (cx: number, groundM: THREE.Material, depth = 120, zc = -10) => {
      const g = new T.Group(); g.position.set(cx, 0, 0); this.group.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(46, 0.5, depth), groundM);
      slab.position.set(0, -0.25, zc); slab.receiveShadow = true; g.add(slab);
      const apron = new T.Mesh(new T.BoxGeometry(80, 0.5, 80), grassM);
      apron.position.set(0, -0.28, 30); apron.receiveShadow = true; g.add(apron);
      return g;
    };
    const forestM = lam2(rep(leafTex(), 5, 5), "#ffffff", { rough: 1 });

    // SET A — the Taipei street + convenience store:
    // the store front, the GIANT RECEIPT spinning
    // in front of it, city buildings, Taipei 101
    // far behind, crosswalk, scooter, lamps, a
    // market stall, bunting, drifting gold coins.
    {
      const g = baseSet(SET_CXS[0], asphaltM);
      const sidewalk = new T.Mesh(new T.BoxGeometry(16, 0.12, 4), stoneM);
      sidewalk.position.set(0, 0.06, -3.5); sidewalk.receiveShadow = true; g.add(sidewalk);
      convenienceStore(g, 0, -8);
      cityBuilding(g, -8.5, -13, 6, 7, 5, "#e8dcc4");
      cityBuilding(g, 8.5, -13.5, 6, 8, 5, "#d8c8b8");
      cityBuilding(g, -14, -11, 5, 6, 5, "#c8d8e8");
      cityBuilding(g, 14, -11.5, 5, 9, 5, "#e8d0c0");
      cityBuilding(g, -8, -17, 7, 10, 5, "#d8d8c8");
      cityBuilding(g, 8, -18, 7, 11, 5, "#c8ccd8");
      taipei101(g, 22, -68, 1);
      crosswalk(g, 0, 2.5);
      trafficLight(g, 4.5, 1.5);
      scooter(g, -4.5, 0.5);
      lantern(g, -5.5, -1); lantern(g, 5.5, -1);
      tree(g, -8.5, -3, 1.0); tree(g, 9, -2.5, 1.1);
      stall(g, -11, 1.5, "#e0483e", "#ffd23e");
      crate(g, -9, 2.0);
      bunting(g, 0, -1, 11);
      // the GIANT RECEIPT spins slowly in front
      // of the store — the anomaly, alive from frame 0
      // (hidden ONLY in shot 3 — see update():
      // the v1 arc swept straight through it and
      // it filled 70-90% of the frame there)
      this.giantReceipt = giantReceipt(g, 0, 2.6, -4.0, 1.7, 2.7, 0.012);
      const sparkleMat = new T.MeshBasicMaterial({ color: "#ffdf8a", transparent: true, opacity: 0.32, toneMapped: false });
      for (const [sx, sz, sr] of [[-1.2, -3.4, 0.05], [1.2, -3.4, 0.045], [0.0, -4.8, 0.055]] as [number, number, number][]) {
        const stream = new T.Mesh(new T.CylinderGeometry(sr, sr * 1.25, 2.6, 8), sparkleMat);
        stream.position.set(sx, 2.2, sz); g.add(stream);
        this.streams.push({ m: stream, baseY: 2.2, ph: r() * 6.28, h: 2.6 });
      }
      coinArc(g, -5, 5, 2.6, -2.0, 8);
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), forestM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-34, -95, 13, 6.5); hill(36, -100, 14, 7);
    }
    // SET B — the lottery hall: marble floor, back
    // + side walls, red drapes, the wall calendar,
    // the giant ball machine, benches, plants.
    // Layout (set-local): machine at (0,-6.5);
    // calendar at (-3.8, 2.2, -11.8); the TWIST
    // RECEIPT rises at the hero's raised hand
    // (0.95, 1.95, -3.3) in shot 6 — cast.ts MUST
    // match (hero stands at local (0.3,-3.2),
    // well in front of the ball rack at z -4.6).
    {
      const g = baseSet(SET_CXS[3], lam2(rep(stoneTex(), 2, 2), "#e8e2d2", { rough: 0.8 }), 60, -8);
      const hallFloor = new T.Mesh(new T.BoxGeometry(14, 0.2, 10), lam2(rep(stoneTex(), 2, 2), "#e8e2d2", { rough: 0.8 }));
      hallFloor.position.set(0, 0.1, -6); hallFloor.castShadow = true; hallFloor.receiveShadow = true; g.add(hallFloor);
      const backWall = new T.Mesh(new T.BoxGeometry(14, 4.5, 0.3), lam2(rep(plasterTex(), 2, 1), "#f2e8d8", { rough: 0.95 }));
      backWall.position.set(0, 2.25, -12); backWall.castShadow = true; backWall.receiveShadow = true; g.add(backWall);
      for (const sx of [-7, 7]) {
        const side = new T.Mesh(new T.BoxGeometry(0.3, 4.5, 10), lam2(rep(plasterTex(), 1, 1), "#f2e8d8", { rough: 0.95 }));
        side.position.set(sx, 2.25, -6); side.castShadow = true; g.add(side);
      }
      for (const dx of [-6.2, 6.2]) {
        const drape = new T.Mesh(new T.BoxGeometry(1.2, 4, 0.2), lam2(null, "#a52a3a", { rough: 0.9 }));
        drape.position.set(dx, 2, -11.8); drape.castShadow = true; g.add(drape);
      }
      calendarWall(g, -3.8, 2.2, -11.8);
      lotteryMachine(g, 0, -6.5);
      // TWIST RECEIPT (shot 6): the hero raises
      // the small PHOTOCOPY RECEIPT high — visible
      // only then, rising into his raised hand.
      // Animated in update(). A physical prop:
      // paper + gold glow, never a text card.
      // (v2 fix: it used to sit at (0.75, 1.4,
      // -4.75), right behind the ball rack — the
      // rack hid it and the hero. Now it floats
      // at the hero's raised hand in front of
      // the machine, centre-frame.)
      const tb = new T.Group();
      const tpaper = new T.Mesh(new T.BoxGeometry(0.5, 0.8, 0.03), lam2(rep(receiptTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      tpaper.castShadow = true; tb.add(tpaper);
      const tframe = new T.Mesh(new T.BoxGeometry(0.56, 0.86, 0.02), lam2(rep(goldTex(), 1, 1), "#ffffff", { rough: 0.4 }));
      tframe.position.z = -0.01; tb.add(tframe);
      const tglow = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), glowWarm);
      tglow.position.set(0.25, 0.3, 0); tb.add(tglow);
      tb.position.set(0.95, 1.95, -3.3);
      tb.rotation.set(0.15, 0.5, 0);
      tb.visible = false;
      g.add(tb);
      this.twistReceipt = tb;
      bench(g, -3.5, -3.5, 0.2); bench(g, 3.5, -3.5, -0.2);
      for (const px of [-6, 6]) {
        const pot = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
        pot.scale.y = 1.1; pot.position.set(px, 0.32, -10.5); pot.castShadow = true; g.add(pot);
        const lf = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), leafM);
        lf.position.set(px, 1.0, -10.5); lf.scale.y = 1.2; g.add(lf);
      }
    }
    // SET C — the hero's home: the dollhouse room
    // with the golden window, the table + receipt
    // stack + magnifier, shelf, plant, rug, clock.
    {
      const g = baseSet(SET_CXS[8], lam2(rep(floorTex(), 2, 2), "#ffffff", { rough: 0.9 }), 60, -8);
      homeRoom(g, 0, -6);
    }
    // SET E — the Taipei 101 vista plaza (GOLDEN
    // HOUR): stone plaza, the tower big behind,
    // flanking buildings, trees, bunting, benches,
    // and the FLAG RECEIPT on its pole beside the
    // hero (local (0.9,-3.2) — cast.ts MUST match,
    // hero stands at local (0,-2.2)).
    {
      const g = baseSet(90, stoneM, 60, -10);
      const plaza = new T.Mesh(new T.BoxGeometry(20, 0.2, 14), lam2(rep(stoneTex(), 3, 3), "#d8d0c0", { rough: 0.85 }));
      plaza.position.set(0, 0.1, -4); plaza.castShadow = true; plaza.receiveShadow = true; g.add(plaza);
      taipei101(g, 0, -42, 1.6);
      cityBuilding(g, -12, -30, 6, 9, 5, "#e8dcc4");
      cityBuilding(g, 12, -32, 6, 10, 5, "#d8c8b8");
      cityBuilding(g, -18, -26, 5, 7, 5, "#c8d8e8");
      cityBuilding(g, 18, -28, 5, 8, 5, "#e8d0c0");
      tree(g, -8, -2, 1.1); tree(g, 8, -3, 1.0); tree(g, -5, 4, 0.95); tree(g, 6, 5, 1.0);
      bunting(g, 0, 2, 11);
      bench(g, -4, -1, 0.3); bench(g, 4, -1, -0.3);
      // the FLAG RECEIPT on its pole — the hero
      // waves it like a flag in shot 10
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 3.4, 8), lam2(null, "#c9982a", { rough: 0.4 }));
      pole.position.set(0.9, 1.7, -3.2); pole.castShadow = true; g.add(pole);
      this.flagReceipt = giantReceipt(g, 0.9, 3.4, -3.2, 1.4, 2.0, 0);
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), forestM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-30, -70, 14, 7); hill(30, -75, 15, 8);
    }
    // drifting golden sparkles through every set (city sunlight, alive from frame 0)
    for (const cx of SET_CXS) for (let i = 0; i < 5; i++) leaf(this.group, 0, cx + rr2(-10, 10), rr2(1, 7), rr2(-12, 8), rr2(0.07, 0.16), leafCols[i % leafCols.length]);

    // ---- clouds: high layered day sky + low haze ----
    const puffM = (op: number) => new T.SpriteMaterial({ map: puffTex(), color: "#ffffff", transparent: true, depthWrite: false, opacity: op });
    for (let i = 0; i < 14; i++) {
      const sp = new T.Sprite(puffM(0.45));
      const bx = rr2(-60, 150), by = rr2(14, 26), bz = rr2(-70, -15), w = rr2(20, 42);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.45, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.5, 1.1), w });
    }
    for (let i = 0; i < 8; i++) {
      const sp = new T.Sprite(puffM(0.4));
      const bx = rr2(-40, 110), by = rr2(1.5, 4.5), bz = rr2(-55, -28), w = rr2(22, 34);
      sp.position.set(bx, by, bz); sp.scale.set(w, w * 0.4, 1); sp.renderOrder = 2;
      this.group.add(sp);
      this.clouds.push({ s: sp, bx, by, bz, ph: r() * 6.28, speed: rr2(0.25, 0.6), w });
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
    // golden-hour shots get the golden dome, day shots the day dome
    // (v2: the dome never changed before, so shots 9-10 looked like noon)
    const skyMat = this.sky.material as T.MeshBasicMaterial;
    const wantSky = s.light === "golden" ? skyTexGolden() : skyTexDay();
    if (skyMat.map !== wantSky) { skyMat.map = wantSky; skyMat.needsUpdate = true; }
    const discMat = this.sunDisc.material as T.SpriteMaterial;
    discMat.color.set(s.light === "golden" ? "#ffcf9e" : "#fff2b0");
    discMat.opacity = 0.95;
    this.sunDisc.position.copy(cam.position).add(new T.Vector3(60, 120, -160));
    const cx = SET_CXS[id - 1];
    const flick = 1 + 0.03 * Math.sin(tt * 5) + 0.02 * Math.sin(tt * 3.1 + 1);
    this.bounce.position.set(cx, 3.2, -8);
    this.bounce.intensity = 4 * flick;
    this.bounce.color.set("#ffc46a");

    // ---- STANDAR GERAK: everything that should move, moves ----
    for (const cl of this.clouds) {
      const drift = ((tt * cl.speed * 0.9 + cl.ph * 7) % 40);
      cl.s.position.set(cl.bx + drift - 20 + Math.sin(tt * 0.08 + cl.ph) * 2, cl.by + Math.sin(tt * 0.1 + cl.ph) * 0.4, cl.bz);
      const sc2 = cl.w * (1 + 0.03 * Math.sin(tt * 0.3 + cl.ph));
      cl.s.scale.set(sc2, sc2 * 0.45, 1);
    }
    for (const sw of this.sways) {
      sw.g.rotation.z = sw.amp * Math.sin(tt * 1.4 + sw.ph);
      sw.g.rotation.x = sw.amp * 0.6 * Math.sin(tt * 1.1 + sw.ph + 1);
    }
    // drifting golden sparkles: fall steadily, drifting
    // sideways with the breeze, fading near the ground
    for (const pt of this.leaves) {
      const fall = (tt * pt.speed * 0.06 + pt.ph * 0.37) % 1;
      pt.s.position.set(pt.bx + Math.sin(tt * 1.1 + pt.ph) * 0.9 + fall * 2.0, pt.by - fall * 5.5, pt.bz);
      pt.mat.rotation = tt * 0.9 * pt.speed + pt.ph;
      pt.mat.opacity = 0.95 * (1 - fall * 0.25);
    }
    // the pool water breathes: the discs pulse
    // gently so the water is alive, never a still plate
    for (const w of this.waters) {
      const wp = 1 + 0.03 * Math.sin(tt * 2.4 + w.position.x * 1.7);
      w.scale.set(wp, 1, wp);
    }
    // the sparkle streams shimmer + pulse as they fall;
    // the close-up mound GROWS during shot 6
    for (const st of this.streams) {
      const pulse = 1 + 0.05 * Math.sin(tt * 9 + st.ph);
      st.m.scale.set(pulse, 1 + 0.03 * Math.sin(tt * 7 + st.ph), pulse);
    }
    for (const wf of this.fills) {
      const fillU = wf.shot === 6 ? clamp01((tt * FPS - SHOTS[5].a) / Math.max(1, SHOTS[5].b - SHOTS[5].a)) : 1;
      const h = wf.baseH * (0.25 + 0.75 * fillU);
      wf.m.scale.y = h / wf.baseH;
      wf.m.position.y = wf.baseY + h / 2;
    }
    // the twist receipt: visible only in shot 6, rising into the hero's
    // raised hand — paper + gold as a PHYSICAL PROP, never a text card.
    if (this.twistReceipt) {
      const inSix = id === 6;
      this.twistReceipt.visible = inSix;
      if (inSix) {
        const u6 = clamp01((f - SHOTS[5].a) / Math.max(1, SHOTS[5].b - SHOTS[5].a));
        this.twistReceipt.position.y = 1.95 + 0.5 * smooth(clamp01(u6 / 0.45)) + 0.05 * Math.sin(tt * 2.2);
        this.twistReceipt.rotation.y = 0.5 + 0.25 * Math.sin(tt * 1.3);
      }
    }
    // the giant receipt: hidden ONLY in shot 3,
    // where the v1 camera arc swept straight
    // through it (it filled 70-90% of the frame
    // there); it stays the spinning motif in
    // shots 1, 2, 7 and 8.
    if (this.giantReceipt) this.giantReceipt.visible = id !== 3;
    // the flag receipt: visible only in shot 10, waving on its pole
    // as the hero cheers beside it.
    if (this.flagReceipt) {
      const inTen = id === 10;
      this.flagReceipt.visible = inTen;
      if (inTen) {
        this.flagReceipt.rotation.z = 0.18 * Math.sin(tt * 2.2);
        this.flagReceipt.rotation.y = 0.12 * Math.sin(tt * 1.3);
      }
    }
    // the gold coins drift + spin along the street, alive from frame 0
    for (const cn of this.coins) {
      cn.m.position.y = cn.by + 0.15 * Math.sin(tt * 1.5 + cn.ph);
      cn.m.rotation.set(Math.PI / 2, 0, tt * 1.5 + cn.ph);
    }
    // the giant receipt + the drum cluster keep spinning, alive from frame 0
    for (const sp of this.spinners) sp.m.rotation.y += sp.speed;
    // the warm glow breathes gently
    const hueShift = (tt * 0.008) % 1;
    this.glowMats.forEach((m, i) => {
      const h = (hueShift + i * 0.25) % 1;
      const col = new T.Color().setHSL(0.08 + 0.05 * Math.sin(h * Math.PI * 2), 0.9, 0.62);
      m.color.copy(col);
    });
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
      // CHARACTER SCALE FIX (Bayi Bali v3, 5 Des):
      // Place.scale NEVER scaled the mesh — it only
      // picked a canvas tier. The mesh itself must
      // carry the scale (feet stay at p.y: the BODY
      // geometry origin is at the figure's feet).
      // This is what makes the KID (scale 0.62)
      // render child-high instead of adult-high.
      a.mesh.scale.setScalar(sc2);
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
