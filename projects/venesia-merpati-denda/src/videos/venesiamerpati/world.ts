// VENESIA MERPATI DENDA, as one three.js scene —
// the SAMPLE style (mromidev/claude-animated-shorts): textured low-poly 3D, a
// BRIGHT DAY Piazza San Marco + canal cafe row, GOLDEN HOUR for
// the home window light + the canal vista.
// THE ANOMALY is the PIGEON FLOCK covering the piazza — birds flying and
// pecking from frame 0, the hero pointing at them in shock, flanked by the
// Basilica, the Campanile, the arcades, the cafe, and the canal with its
// gondola. All four sets are BRIGHT DAY scenes under a bright blue sky with a
// warm sun and layered clouds, except the home + vista at golden hour. Four
// sets along X: A Piazza San Marco (0), B the canal cafe / vendor row (+30),
// C the hero's home (-30), E the canal vista plaza (+90).
// VISUAL SAFETY (standing rule for this episode): the fine only ever
// appears as a PHYSICAL PROP (the ban sign, the stained marble slab, the fine
// ticket the officer hands over) — never a text card, never a claim board.
// No real-brand logos: the cafe awning is plain red/white stripes.
// The officer teases the SITUATION, never the tourist.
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
// THE FINE TICKET: white paper, red border, grey
// printed lines, a big "€500" fine amount and a
// red circular stamp — the flag ticket in shot
// 10, the fine ticket the officer hands over in
// shot 8. A physical prop, never a text card.
const ticketTex = () => ctex("ticketBig", 256, 384, (g, r) => {
  g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, 256, 384);
  g.strokeStyle = "#c0392b"; g.lineWidth = 10; g.strokeRect(10, 10, 236, 364);
  g.strokeStyle = "#e8c45a"; g.lineWidth = 3; g.strokeRect(22, 22, 212, 340);
  g.fillStyle = "#c0392b"; g.font = "700 30px Arial, sans-serif"; g.textAlign = "center";
  g.fillText("MULTA", 128, 62);
  g.fillStyle = "#8a8a8a";
  for (let i = 0; i < 5; i++) g.fillRect(34, 84 + i * 22, 120 + (r() * 60 | 0), 5);
  // the fine amount, big and red
  g.fillStyle = "#c0392b"; g.font = "700 52px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("€500", 128, 232);
  g.fillStyle = "#8a8a8a";
  for (let i = 0; i < 3; i++) g.fillRect(34, 268 + i * 20, 150 + (r() * 40 | 0), 5);
  // red circular stamp
  g.strokeStyle = "#c0392b"; g.lineWidth = 6;
  g.beginPath(); g.arc(196, 330, 26, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(196, 330, 16, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#c0392b"; g.font = "700 22px Arial, sans-serif"; g.textAlign = "center";
  g.fillText("★", 196, 338);
});
// BASILICA MARBLE: warm white marble with
// arched inlay lines + grey veins — the facade
// of San Marco, never a flat white box.
const basilicaTex = () => ctex("basilicaHD", 512, 512, (g, r) => {
  g.fillStyle = "#efe6d2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(${190 + r() * 40 | 0},${175 + r() * 35 | 0},${140 + r() * 30 | 0},${0.2 + r() * 0.3})` : `rgba(${120 + r() * 30 | 0},${110 + r() * 25 | 0},${90 + r() * 20 | 0},${0.15 + r() * 0.25})`;
    g.fillRect(r() * 512, r() * 512, 2 + r() * 8, 2 + r() * 5);
  }
  g.strokeStyle = "rgba(140,110,70,0.55)"; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke();
  }
  // arched inlays
  g.strokeStyle = "rgba(160,120,60,0.6)"; g.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    g.beginPath(); g.arc(64 + i * 128, 300, 44, Math.PI, 0); g.stroke();
  }
});
// CANAL WATER: deep teal-green with light ripple
// streaks + sparkle — the lagoon water, alive.
const waterTex = () => ctex("waterHD", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 256, 256);
  gr.addColorStop(0, "#2a6a5a"); gr.addColorStop(0.5, "#3a8a72"); gr.addColorStop(1, "#256050");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(${180 + r() * 60 | 0},${230 + r() * 25 | 0},${200 + r() * 30 | 0},${0.15 + r() * 0.3})`;
    g.fillRect(r() * 256, r() * 256, 6 + r() * 22, 2 + r() * 3);
  }
});
// THE BAN SIGN: white board, red ring + diagonal
// slash over a grey pigeon silhouette — the
// "do not feed the pigeons" sign the officer
// points at. A physical prop, never a text card.
const signTex = () => ctex("banSign", 256, 256, (g) => {
  g.fillStyle = "#fdf8ec"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#c0392b"; g.lineWidth = 14;
  g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.stroke();
  // pigeon silhouette
  g.fillStyle = "#5a5e63";
  g.beginPath(); g.ellipse(128, 138, 44, 30, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(128, 100, 22, 20, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(146, 96); g.lineTo(166, 102); g.lineTo(146, 110); g.closePath(); g.fill();
  g.beginPath();
  g.moveTo(128, 132);
  g.quadraticCurveTo(88, 92, 58, 108);
  g.quadraticCurveTo(90, 128, 118, 132);
  g.closePath(); g.fill();
  g.beginPath();
  g.moveTo(128, 132);
  g.quadraticCurveTo(168, 92, 198, 108);
  g.quadraticCurveTo(166, 128, 138, 132);
  g.closePath(); g.fill();
  // red slash
  g.strokeStyle = "#c0392b"; g.lineWidth = 16;
  g.beginPath(); g.moveTo(54, 202); g.lineTo(202, 54); g.stroke();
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
type Pigeon = { g: T.Group; bx: number; by: number; bz: number; ph: number; wingL: T.Mesh; wingR: T.Mesh; flying: boolean };
type Gondola = { g: T.Group; bx: number; bz: number; ph: number };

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
  private fineTicket: T.Group | null = null;
  private flagTicket: T.Group | null = null;
  private pigeons: Pigeon[] = [];
  private gondolas: Gondola[] = [];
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

    // ---- Venice builders (piazza, cafe, vendor row, home, canal vista) ----
    // CAMPANILE: the bell tower of San Marco — a
    // tall brick shaft with white stone trim, an
    // arched belfry with dark openings + bells, a
    // pyramid spire + a gold tip. The skyline
    // anchor of sets A (near) and E (far). Never
    // one plain box: the shaft steps, the belfry
    // opens, the spire crowns it.
    const campanile = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const brickM = lam2(rep(plasterTex(), 1, 2), "#a5502e", { rough: 0.9 });
      const trimM = lam2(rep(basilicaTex(), 1, 1), "#efe6d2", { rough: 0.9 });
      const podium = new T.Mesh(new T.BoxGeometry(5, 1.6, 5), lam2(rep(stoneTex(), 2, 1), "#c8c0b0", { rough: 0.9 }));
      podium.position.y = 0.8; podium.castShadow = true; podium.receiveShadow = true; g.add(podium);
      const shaft = new T.Mesh(new T.BoxGeometry(3.4, 24, 3.4), brickM);
      shaft.position.y = 1.6 + 12; shaft.castShadow = true; g.add(shaft);
      // white stone trim bands up the shaft
      for (let i = 0; i < 4; i++) {
        const band = new T.Mesh(new T.BoxGeometry(3.6, 0.3, 3.6), trimM);
        band.position.y = 5 + i * 6; g.add(band);
      }
      // small arched slits up the shaft
      for (let i = 0; i < 3; i++) {
        const slit = new T.Mesh(new T.BoxGeometry(0.5, 1.1, 0.1), lam2(null, "#3a2c20", { rough: 0.9 }));
        slit.position.set(0, 8 + i * 6, 1.72); g.add(slit);
      }
      // the belfry: wider, arched openings, bells inside
      const belfry = new T.Mesh(new T.BoxGeometry(4.4, 3.4, 4.4), trimM);
      belfry.position.y = 25.6 + 1.7; belfry.castShadow = true; g.add(belfry);
      for (const [bx, bz, ry] of [[0, 2.22, 0], [0, -2.22, 0], [2.22, 0, Math.PI / 2], [-2.22, 0, Math.PI / 2]] as [number, number, number][]) {
        const arch = new T.Mesh(new T.BoxGeometry(1.5, 2.4, 0.12), lam2(null, "#2a2018", { rough: 0.9 }));
        arch.position.set(bx, 27.3, bz); arch.rotation.y = ry; g.add(arch);
        const bell = new T.Mesh(new T.ConeGeometry(0.4, 0.7, 8), lam2(null, "#c9982a", { rough: 0.4 }));
        bell.position.set(bx * 0.8, 27.0, bz * 0.8); g.add(bell);
      }
      const crown = new T.Mesh(new T.BoxGeometry(4.8, 0.4, 4.8), lam2(null, "#c9982a", { rough: 0.5 }));
      crown.position.y = 29.5; g.add(crown);
      const spire = new T.Mesh(new T.ConeGeometry(2.2, 4.5, 4), lam2(rep(tileTex(), 1, 1), "#7a3a28", { rough: 0.9 }));
      spire.position.y = 29.7 + 2.25; spire.rotation.y = Math.PI / 4; spire.castShadow = true; g.add(spire);
      const tip = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), glowGold);
      tip.position.y = 34.6; g.add(tip);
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
    // THE VENETIAN CAFE: an open-front cafe —
    // back + side walls, a red/white striped
    // awning over the front, a counter with
    // bread loaves + cups, shelves stacked with
    // colourful jars, and round tables + chairs
    // outside on the piazza. NO ceiling
    // (dollhouse view, never a camera trapped
    // under a roof edge). The counter sits at
    // local z +1.0 (world -7.0), the shelves at
    // local z -1.8 (world -9.8) — cast.ts MUST match.
    const cafe = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const floor = new T.Mesh(new T.BoxGeometry(7, 0.15, 5), lam2(rep(floorTex(), 2, 1), "#ffffff", { rough: 0.9 }));
      floor.position.y = 0.07; floor.receiveShadow = true; g.add(floor);
      const back = new T.Mesh(new T.BoxGeometry(7, 3.2, 0.2), lam2(rep(plasterTex(), 2, 1), "#e8d8b8", { rough: 0.95 }));
      back.position.set(0, 1.6, -2.5); back.castShadow = true; back.receiveShadow = true; g.add(back);
      for (const sx of [-3.4, 3.4]) {
        const side = new T.Mesh(new T.BoxGeometry(0.2, 3.2, 5), lam2(rep(plasterTex(), 1, 1), "#e8d8b8", { rough: 0.95 }));
        side.position.set(sx, 1.6, 0); side.castShadow = true; g.add(side);
      }
      // red/white striped awning over the front
      const awning = new T.Mesh(new T.BoxGeometry(7.2, 0.1, 2.2), lam2(rep(clothTex("#c0392b", "#fdf8ec"), 3, 1), "#ffffff", { rough: 0.9 }));
      awning.position.set(0, 3.1, 1.6); awning.rotation.x = 0.25; awning.castShadow = true; g.add(awning);
      for (const ax of [-3.2, 3.2]) {
        const arm = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.0, 6), woodDarkM);
        arm.position.set(ax, 2.6, 2.4); arm.rotation.x = 0.5; g.add(arm);
      }
      // striped sign band above the awning
      const sign = new T.Mesh(new T.BoxGeometry(7.2, 0.8, 0.25), lam2(rep(stripesTex(), 1, 1), "#ffffff", { rough: 0.8 }));
      sign.position.set(0, 3.55, 2.55); sign.castShadow = true; g.add(sign);
      // the counter + bread loaves + cups
      const counter = new T.Mesh(new T.BoxGeometry(2.4, 1.0, 0.8), lam2(rep(woodTex(), 1, 1), "#c9a45e", { rough: 0.9 }));
      counter.position.set(0.5, 0.5, 1.0); counter.castShadow = true; counter.receiveShadow = true; g.add(counter);
      const loafM = lam2(null, "#c98a3e", { rough: 0.8 });
      for (let i = 0; i < 3; i++) {
        const loaf = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), loafM);
        loaf.scale.set(1.5, 0.7, 0.8); loaf.position.set(0.1 + i * 0.4, 1.12, 1.0); loaf.castShadow = true; g.add(loaf);
      }
      for (let i = 0; i < 3; i++) {
        const cup = new T.Mesh(new T.CylinderGeometry(0.09, 0.07, 0.18, 8), lam2(null, ["#e0483e", "#ffd23e", "#f7f5ef"][i], { rough: 0.6 }));
        cup.position.set(-1.6 + i * 0.25, 1.0, 1.35); g.add(cup);
      }
      // shelves stacked with colourful jars
      const jarCols = ["#e0483e", "#ffd23e", "#2a6a8a", "#7ac74f", "#e07b9a", "#c9982a"];
      for (const shx of [-2.2, 2.2]) {
        const shelf = new T.Mesh(new T.BoxGeometry(2.2, 1.8, 0.6), woodM);
        shelf.position.set(shx, 0.9, -1.8); shelf.castShadow = true; g.add(shelf);
        for (let lv = 0; lv < 3; lv++) {
          for (let pi = 0; pi < 4; pi++) {
            const jar = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.42, 8), lam2(null, jarCols[(lv * 4 + pi) % jarCols.length], { rough: 0.5 }));
            jar.position.set(shx - 0.75 + pi * 0.5, 0.35 + lv * 0.55, -1.45);
            g.add(jar);
          }
        }
      }
      // round tables + chairs outside on the piazza
      for (const [tx, tz] of [[-2.4, 3.6], [2.4, 3.6]] as [number, number][]) {
        const top = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 0.06, 12), lam2(null, "#f7f5ef", { rough: 0.8 }));
        top.position.set(tx, 0.72, tz); top.castShadow = true; g.add(top);
        const leg = new T.Mesh(new T.CylinderGeometry(0.05, 0.07, 0.7, 6), steelM);
        leg.position.set(tx, 0.36, tz); g.add(leg);
        for (const [cx2, cz2] of [[-0.7, 0], [0.7, 0]] as [number, number][]) {
          const chair = new T.Mesh(new T.BoxGeometry(0.4, 0.5, 0.4), woodM);
          chair.position.set(tx + cx2, 0.25, tz + cz2); chair.castShadow = true; g.add(chair);
        }
      }
      return g;
    };
    // THE FINE TICKET (small, handheld): the
    // ticket the officer hands the tourist in
    // shot 8 — paper + red border + gold glow,
    // a physical prop. Built in set B and
    // animated in update().
    // THE GIANT TICKET: red-framed paper with the
    // big "€500" fine, on a thin gold stand —
    // waves on its pole as the flag (shot 10,
    // flagTicket in update()).
    const giantTicket = (parent: THREE.Object3D, x: number, y: number, z: number, w = 1.7, h = 2.7, spin = 0) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const frame = new T.Mesh(new T.BoxGeometry(w + 0.14, h + 0.14, 0.04), lam2(rep(goldTex(), 1, 1), "#ffffff", { rough: 0.4 }));
      frame.castShadow = true; g.add(frame);
      const paper = new T.Mesh(new T.BoxGeometry(w, h, 0.06), lam2(rep(ticketTex(), 1, 1), "#ffffff", { rough: 0.9 }));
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
    // bread loaf + paper bag, a book shelf, a
    // plant, a rug, a wall clock. cast.ts MUST
    // match: table at set-local (0,-12), hero
    // beside it at (-1.3,-11.2).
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
      // the table + the bread loaf + the paper bag
      // (the hero hides the bread in the bag in
      // shot 9 — cast.ts MUST match: table at
      // set-local (0,-12), hero beside it at
      // (-1.3,-11.2))
      const table = new T.Mesh(new T.BoxGeometry(2.4, 0.1, 1.3), woodM);
      table.position.set(0, 0.78, -6); table.castShadow = true; table.receiveShadow = true; g.add(table);
      for (const [lx, lz] of [[-1.05, -0.5], [1.05, -0.5], [-1.05, 0.5], [1.05, 0.5]] as [number, number][]) {
        const leg = new T.Mesh(new T.BoxGeometry(0.1, 0.75, 0.1), woodDarkM);
        leg.position.set(lx, 0.38, -6 + lz); g.add(leg);
      }
      // a crusty bread loaf on the table + the open
      // paper bag it gets hidden in
      const loafM = lam2(null, "#c98a3e", { rough: 0.8 });
      const loaf = new T.Mesh(new T.SphereGeometry(0.3, 12, 9), loafM);
      loaf.scale.set(1.6, 0.7, 0.9); loaf.position.set(0.2, 0.95, -6); loaf.castShadow = true; g.add(loaf);
      const loaf2 = new T.Mesh(new T.SphereGeometry(0.24, 12, 9), loafM);
      loaf2.scale.set(1.5, 0.65, 0.85); loaf2.position.set(-0.5, 0.93, -6.2); loaf2.rotation.y = 0.5; loaf2.castShadow = true; g.add(loaf2);
      const bag = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 0.35), lam2(null, "#d8b878", { rough: 0.95 }));
      bag.position.set(0.75, 1.13, -5.8); bag.rotation.y = 0.3; bag.castShadow = true; g.add(bag);
      const bagBread = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), loafM);
      bagBread.scale.set(1.4, 0.7, 0.8); bagBread.position.set(0.75, 1.45, -5.8); bagBread.rotation.y = 0.3; bagBread.castShadow = true; g.add(bagBread);
      // crumbs scattered on the table
      for (let i = 0; i < 6; i++) {
        const crumb = new T.Mesh(new T.SphereGeometry(0.03, 6, 5), loafM);
        crumb.position.set(-0.3 + r() * 1.0, 0.85, -6.3 + r() * 0.7); g.add(crumb);
      }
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

    // ---- Venice builders (Basilica, pigeons, canal, gondola, bridge, ban sign) ----
    // BASILICA DI SAN MARCO: a marble facade with
    // five arched portals + five onion domes +
    // gold mosaics — never a flat white box.
    const basilica = (parent: THREE.Object3D, x: number, z: number, s = 1) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
      const marbleM = lam2(rep(basilicaTex(), 2, 1), "#ffffff", { rough: 0.85 });
      const base = new T.Mesh(new T.BoxGeometry(16, 6, 4), marbleM);
      base.position.y = 3; base.castShadow = true; base.receiveShadow = true; g.add(base);
      // five arched portals
      for (let i = 0; i < 5; i++) {
        const px = -6 + i * 3;
        const portal = new T.Mesh(new T.BoxGeometry(2.2, 3.6, 0.3), lam2(null, "#3a2c20", { rough: 0.9 }));
        portal.position.set(px, 1.8, 2.05); g.add(portal);
        const arch = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.3, 12, 1, false, 0, Math.PI), lam2(null, "#c9982a", { rough: 0.5 }));
        arch.rotation.x = Math.PI / 2; arch.rotation.z = Math.PI / 2; arch.position.set(px, 3.6, 2.05); g.add(arch);
        const mosaic = new T.Mesh(new T.BoxGeometry(1.8, 1.0, 0.06), new T.MeshBasicMaterial({ color: "#e8c45a", toneMapped: false }));
        mosaic.position.set(px, 4.6, 2.08); g.add(mosaic);
      }
      // upper gallery + five onion domes
      const gallery = new T.Mesh(new T.BoxGeometry(16, 1.2, 3.6), marbleM);
      gallery.position.y = 6.6; gallery.castShadow = true; g.add(gallery);
      for (let i = 0; i < 5; i++) {
        const dx = -6 + i * 3;
        const drum = new T.Mesh(new T.CylinderGeometry(1.3, 1.4, 1.2, 10), marbleM);
        drum.position.set(dx, 7.8, 0); drum.castShadow = true; g.add(drum);
        const dome = new T.Mesh(new T.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam2(null, "#3a6a4a", { rough: 0.6 }));
        dome.scale.y = 1.25; dome.position.set(dx, 8.4, 0); dome.castShadow = true; g.add(dome);
        const finial = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), glowGold);
        finial.position.set(dx, 10.4, 0); g.add(finial);
      }
      return g;
    };
    // A 3D PIGEON: grey body + head + orange beak
    // + tail + two flapping wings. Ground birds
    // peck (head bobs); flying birds flap.
    const pigeon = (parent: THREE.Object3D, x: number, y: number, z: number, flying = false, s = 1) => {
      const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
      const bodyM = lam2(null, "#7a7f86", { rough: 0.85 });
      const body = new T.Mesh(new T.SphereGeometry(0.16, 12, 9), bodyM);
      body.scale.set(1.25, 0.9, 1.5); body.position.y = 0.16; body.castShadow = true; g.add(body);
      const head = new T.Mesh(new T.SphereGeometry(0.1, 10, 8), lam2(null, "#6a6f76", { rough: 0.85 }));
      head.position.set(0, 0.32, 0.2); head.castShadow = true; g.add(head);
      const neck = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), lam2(null, "#3d8a6a", { rough: 0.7 }));
      neck.position.set(0, 0.24, 0.18); g.add(neck);
      const beak = new T.Mesh(new T.ConeGeometry(0.035, 0.12, 6), lam2(null, "#e87a2d", { rough: 0.6 }));
      beak.rotation.x = Math.PI / 2; beak.position.set(0, 0.32, 0.32); g.add(beak);
      const tail = new T.Mesh(new T.BoxGeometry(0.14, 0.03, 0.3), lam2(null, "#5a5e63", { rough: 0.9 }));
      tail.position.set(0, 0.16, -0.28); tail.rotation.x = -0.25; g.add(tail);
      const wingM = lam2(null, "#8a8f96", { rough: 0.9 });
      const wingL = new T.Mesh(new T.BoxGeometry(0.03, 0.02, 0.3), wingM);
      wingL.position.set(-0.18, 0.2, 0); wingL.castShadow = true; g.add(wingL);
      const wingR = new T.Mesh(new T.BoxGeometry(0.03, 0.02, 0.3), wingM);
      wingR.position.set(0.18, 0.2, 0); wingR.castShadow = true; g.add(wingR);
      g.rotation.y = r() * Math.PI * 2;
      this.pigeons.push({ g, bx: x, by: y, bz: z, ph: r() * 6.28, wingL, wingR, flying });
      return g;
    };
    // A GROUND FLOCK: n pigeons scattered around
    // (cx, cz), pecking on the piazza stones.
    const pigeonFlock = (parent: THREE.Object3D, cx: number, cz: number, n: number, spread = 4) => {
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * spread;
        pigeon(parent, cx + Math.cos(a) * d, 0, cz + Math.sin(a) * d * 0.7, false, 0.9 + r() * 0.3);
      }
    };
    // CANAL: a rippling water strip + stone quays
    // on both sides. Water discs pulse in update().
    const canal = (parent: THREE.Object3D, x: number, z: number, w: number, len: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const water = new T.Mesh(new T.BoxGeometry(w, 0.1, len), lam2(rep(waterTex(), 3, 6), "#ffffff", { rough: 0.35 }));
      water.position.y = 0.02; water.receiveShadow = true; g.add(water);
      for (const sx of [-w / 2 - 0.6, w / 2 + 0.6]) {
        const quay = new T.Mesh(new T.BoxGeometry(1.2, 0.4, len), lam2(rep(stoneTex(), 1, 3), "#d8d0c0", { rough: 0.9 }));
        quay.position.set(sx, 0.2, 0); quay.castShadow = true; quay.receiveShadow = true; g.add(quay);
      }
      // pulsing ripple discs on the water
      for (let i = 0; i < 5; i++) {
        const disc = new T.Mesh(new T.CircleGeometry(0.8 + r() * 0.8, 12), new T.MeshBasicMaterial({ color: "#bfe8dd", transparent: true, opacity: 0.25, depthWrite: false }));
        disc.rotation.x = -Math.PI / 2; disc.position.set((r() - 0.5) * (w - 1), 0.08, (r() - 0.5) * (len - 2)); g.add(disc);
        this.waters.push(disc);
      }
      return g;
    };
    // GONDOLA: a long black hull with upturned bow
    // + stern, a ferro prow, red seats, a standing
    // gondolier pole. Drifts slowly in update().
    const gondola = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0.05, z); g.rotation.y = rotY; parent.add(g);
      const hullM = lam2(null, "#1a1d21", { rough: 0.4 });
      const hull = new T.Mesh(new T.BoxGeometry(0.9, 0.35, 4.6), hullM);
      hull.position.y = 0.2; hull.castShadow = true; g.add(hull);
      for (const ez of [-2.35, 2.35]) {
        const tip = new T.Mesh(new T.ConeGeometry(0.32, 0.9, 4), hullM);
        tip.rotation.x = ez < 0 ? -0.9 : 0.9; tip.rotation.y = Math.PI / 4;
        tip.position.set(0, 0.45, ez); tip.castShadow = true; g.add(tip);
      }
      const ferro = new T.Mesh(new T.BoxGeometry(0.08, 0.5, 0.06), lam2(null, "#c8c8c8", { rough: 0.3 }));
      ferro.position.set(0, 0.6, 2.5); g.add(ferro);
      for (let i = 0; i < 2; i++) {
        const seat = new T.Mesh(new T.BoxGeometry(0.6, 0.12, 0.5), lam2(null, "#a52a3a", { rough: 0.8 }));
        seat.position.set(0, 0.42, -0.6 + i * 1.0); g.add(seat);
      }
      const gondolier = new T.Mesh(new T.CylinderGeometry(0.09, 0.11, 0.9, 8), lam2(null, "#2a2e33", { rough: 0.8 }));
      gondolier.position.set(0, 0.85, -1.9); gondolier.castShadow = true; g.add(gondolier);
      const oar = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.4, 6), woodDarkM);
      oar.rotation.z = 0.5; oar.position.set(0.5, 1.0, -1.9); g.add(oar);
      this.gondolas.push({ g, bx: x, bz: z, ph: r() * 6.28 });
      return g;
    };
    // A small arched stone bridge over the canal
    const bridge = (parent: THREE.Object3D, x: number, z: number, rotY = 0) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
      const arch = new T.Mesh(new T.TorusGeometry(2.2, 0.45, 8, 16, Math.PI), lam2(rep(stoneTex(), 2, 1), "#d8d0c0", { rough: 0.9 }));
      arch.rotation.y = Math.PI / 2; arch.position.y = 0; arch.castShadow = true; g.add(arch);
      const deck = new T.Mesh(new T.BoxGeometry(1.6, 0.25, 5.2), lam2(rep(stoneTex(), 1, 2), "#c8c0b0", { rough: 0.9 }));
      deck.position.y = 2.0; deck.castShadow = true; g.add(deck);
      for (const sx of [-0.8, 0.8]) {
        const rail = new T.Mesh(new T.BoxGeometry(0.12, 0.7, 5.2), lam2(null, "#8a7a66", { rough: 0.9 }));
        rail.position.set(sx, 2.45, 0); g.add(rail);
      }
      return g;
    };
    // THE STAINED MARBLE SLAB: a chunk of Basilica
    // marble, white-stained + eroded — the twist
    // prop of shot 6, a physical prop.
    const stainedSlab = (parent: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new T.Group(); g.position.set(x, y, z); parent.add(g);
      const slab = new T.Mesh(new T.BoxGeometry(1.1, 1.6, 0.25), lam2(rep(basilicaTex(), 1, 1), "#ffffff", { rough: 0.85 }));
      slab.castShadow = true; slab.receiveShadow = true; g.add(slab);
      // white dropping stains + eroded pits
      for (let i = 0; i < 9; i++) {
        const stain = new T.Mesh(new T.SphereGeometry(0.09 + r() * 0.1, 8, 6), lam2(null, "#f7f5ef", { rough: 1 }));
        stain.scale.set(1, 1, 0.25);
        stain.position.set((r() - 0.5) * 0.8, (r() - 0.5) * 1.2, 0.14);
        g.add(stain);
      }
      for (let i = 0; i < 4; i++) {
        const pit = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), lam2(null, "#8a7a66", { rough: 1 }));
        pit.scale.set(1, 1, 0.3);
        pit.position.set((r() - 0.5) * 0.8, (r() - 0.5) * 1.2, 0.14);
        g.add(pit);
      }
      const plinth = new T.Mesh(new T.BoxGeometry(1.3, 0.25, 0.5), lam2(rep(stoneTex(), 1, 1), "#c8c0b0", { rough: 0.9 }));
      plinth.position.y = -0.9; plinth.castShadow = true; g.add(plinth);
      return g;
    };
    // THE BAN SIGN: a pole + the no-feeding sign
    // the officer points at in shot 3.
    const banSign = (parent: THREE.Object3D, x: number, z: number) => {
      const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 2.6, 8), steelM);
      pole.position.y = 1.3; pole.castShadow = true; g.add(pole);
      const board = new T.Mesh(new T.BoxGeometry(1.0, 1.0, 0.06), lam2(rep(signTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      board.position.y = 2.9; board.castShadow = true; g.add(board);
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

    // SET A — Piazza San Marco: the Basilica +
    // the Campanile, Venetian arcades flanking,
    // the cafe at the piazza edge, the PIGEON
    // FLOCK covering the square, the ban sign,
    // the stained marble slab, a canal strip +
    // gondola at the left edge, lanterns, a
    // flower stall, bunting, drifting euro coins.
    // Layout (set-local): basilica at (0,-20),
    // campanile at (-13,-16); cafe at (0,-11);
    // flock around (0,-3); ban sign at (2.6,-5.2);
    // stained slab at (0.9, 1.0, -5.0) — cast.ts
    // MUST match (hero at (-1.7,-3.4) in shot 1,
    // officer at (1.4,-4.4) in shot 3).
    {
      const g = baseSet(SET_CXS[0], asphaltM);
      const sidewalk = new T.Mesh(new T.BoxGeometry(16, 0.12, 4), stoneM);
      sidewalk.position.set(0, 0.06, -3.5); sidewalk.receiveShadow = true; g.add(sidewalk);
      basilica(g, 0, -20, 1);
      campanile(g, -13, -16, 0.9);
      cafe(g, 0, -11);
      cityBuilding(g, -11.5, -13, 6, 7, 5, "#e8b070");
      cityBuilding(g, 11.5, -13.5, 6, 8, 5, "#d89a6a");
      cityBuilding(g, -16, -11, 5, 6, 5, "#c98a7a");
      cityBuilding(g, 16, -11.5, 5, 9, 5, "#e8c8a0");
      cityBuilding(g, -9, -18, 7, 10, 5, "#d8a888");
      cityBuilding(g, 9, -18.5, 7, 11, 5, "#c8b8a0");
      // the PIGEON FLOCK covers the piazza —
      // the anomaly, alive from frame 0
      pigeonFlock(g, 0, -3, 26, 4.5);
      banSign(g, 2.6, -5.2);
      stainedSlab(g, 0.9, 1.0, -5.0);
      // the canal strip + gondola at the piazza's
      // left edge, opening to the lagoon
      canal(g, -17, -4, 4, 30);
      gondola(g, -17, -2, 0.3);
      lantern(g, -5.5, -1); lantern(g, 5.5, -1);
      tree(g, -8.5, -3, 1.0); tree(g, 9, -2.5, 1.1);
      stall(g, -11, 1.5, "#e0483e", "#ffd23e");
      crate(g, -9, 2.0);
      bunting(g, 0, -1, 11);
      coinArc(g, -5, 5, 2.6, -2.0, 8);
      const hill = (x: number, z: number, rad: number, h: number) => {
        const m = new T.Mesh(craggyCone(rad, h, r() * 10), forestM);
        m.position.set(x, h / 2 - 0.4, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
      };
      hill(-34, -95, 13, 6.5); hill(36, -100, 14, 7);
    }
    // SET B — the canal cafe / vendor row: an
    // open-air row of corn stalls (the pre-2008
    // flashback) + the cafe row behind + Venetian
    // buildings as backdrop, benches, lanterns,
    // pigeons on the stones. Layout (set-local):
    // stalls at z = -6.5 (x -4.5, 0, 4.5); cafe
    // at (0,-11); buildings at z = -17. The FINE
    // TICKET floats at the officer's raised hand
    // (2.5, 1.6, -3.2) in shot 8 only — cast.ts
    // MUST match (officer stands at (2.5,-3.5)).
    {
      const g = baseSet(SET_CXS[3], lam2(rep(stoneTex(), 2, 2), "#e8e2d2", { rough: 0.8 }), 60, -8);
      const rowFloor = new T.Mesh(new T.BoxGeometry(20, 0.2, 12), lam2(rep(stoneTex(), 3, 2), "#e8e2d2", { rough: 0.8 }));
      rowFloor.position.set(0, 0.1, -6); rowFloor.castShadow = true; rowFloor.receiveShadow = true; g.add(rowFloor);
      // three corn stalls with yellow corn bags
      for (const sx of [-4.5, 0, 4.5]) {
        stall(g, sx, -6.5, "#c0392b", "#fdf8ec");
        const cornM = lam2(null, "#ffd23e", { rough: 0.7 });
        for (let i = 0; i < 5; i++) {
          const bag = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), cornM);
          bag.scale.set(1, 0.7, 1); bag.position.set(sx - 0.7 + i * 0.35, 0.85, -6.5); bag.castShadow = true; g.add(bag);
        }
        const sack = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 0.4), lam2(null, "#d8b878", { rough: 0.95 }));
        sack.position.set(sx + 0.9, 0.3, -5.8); sack.castShadow = true; g.add(sack);
      }
      cafe(g, 0, -11);
      cityBuilding(g, -12, -17, 6, 8, 5, "#e8b070");
      cityBuilding(g, 12, -17.5, 6, 9, 5, "#c98a7a");
      cityBuilding(g, 0, -19, 7, 10, 5, "#d8a888");
      // THE FINE TICKET (shot 8): the officer hands
      // it to the tourist — visible only then,
      // floating at his raised hand. Animated in
      // update(). A physical prop: paper + gold
      // frame, never a text card.
      const tb = new T.Group();
      const tpaper = new T.Mesh(new T.BoxGeometry(0.5, 0.8, 0.03), lam2(rep(ticketTex(), 1, 1), "#ffffff", { rough: 0.9 }));
      tpaper.castShadow = true; tb.add(tpaper);
      const tframe = new T.Mesh(new T.BoxGeometry(0.56, 0.86, 0.02), lam2(rep(goldTex(), 1, 1), "#ffffff", { rough: 0.4 }));
      tframe.position.z = -0.01; tb.add(tframe);
      const tglow = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), glowWarm);
      tglow.position.set(0.25, 0.3, 0); tb.add(tglow);
      tb.position.set(2.5, 1.6, -3.2);
      tb.rotation.set(0.15, 0.5, 0);
      tb.visible = false;
      g.add(tb);
      this.fineTicket = tb;
      pigeonFlock(g, 0, -3, 8, 3.5);
      bench(g, -3.5, -3.5, 0.2); bench(g, 3.5, -3.5, -0.2);
      lantern(g, -6, -2); lantern(g, 6, -2);
      bunting(g, 0, -1, 11);
      coinArc(g, -5, 5, 2.6, -2.0, 8);
      for (const px of [-6, 6]) {
        const pot = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), lam2(null, "#b5502a", { rough: 0.85 }));
        pot.scale.y = 1.1; pot.position.set(px, 0.32, -10.5); pot.castShadow = true; g.add(pot);
        const lf = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), leafM);
        lf.position.set(px, 1.0, -10.5); lf.scale.y = 1.2; g.add(lf);
      }
    }
    // SET C — the hero's home: the dollhouse room
    // with the golden window, the table + bread
    // + paper bag, shelf, plant, rug, clock.
    {
      const g = baseSet(SET_CXS[8], lam2(rep(floorTex(), 2, 2), "#ffffff", { rough: 0.9 }), 60, -8);
      homeRoom(g, 0, -6);
    }
    // SET E — the canal vista (GOLDEN HOUR): a
    // stone plaza at the canal edge, the canal
    // with a gliding gondola + an arched bridge,
    // the Campanile big behind, flanking
    // buildings, trees, bunting, benches, and
    // the FLAG TICKET on its pole beside the
    // hero (local (0.9,-3.2) — cast.ts MUST match,
    // hero stands at local (0,-2.2)).
    {
      const g = baseSet(90, stoneM, 60, -10);
      const plaza = new T.Mesh(new T.BoxGeometry(20, 0.2, 14), lam2(rep(stoneTex(), 3, 3), "#d8d0c0", { rough: 0.85 }));
      plaza.position.set(0, 0.1, -4); plaza.castShadow = true; plaza.receiveShadow = true; g.add(plaza);
      canal(g, 0, -8, 6, 44, Math.PI / 2);
      gondola(g, 4, -8, Math.PI / 2);
      bridge(g, -6, -8, 0);
      campanile(g, 0, -42, 1.6);
      cityBuilding(g, -12, -30, 6, 9, 5, "#e8b070");
      cityBuilding(g, 12, -32, 6, 10, 5, "#c98a7a");
      cityBuilding(g, -18, -26, 5, 7, 5, "#d8a888");
      cityBuilding(g, 18, -28, 5, 8, 5, "#e8c8a0");
      tree(g, -8, -2, 1.1); tree(g, 8, -3, 1.0); tree(g, -5, 4, 0.95); tree(g, 6, 5, 1.0);
      bunting(g, 0, 2, 11);
      bench(g, -4, -1, 0.3); bench(g, 4, -1, -0.3);
      // the FLAG TICKET on its pole — the hero
      // waves it like a flag in shot 10
      const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 3.4, 8), lam2(null, "#c9982a", { rough: 0.4 }));
      pole.position.set(0.9, 1.7, -3.2); pole.castShadow = true; g.add(pole);
      this.flagTicket = giantTicket(g, 0.9, 3.4, -3.2, 1.4, 2.0, 0);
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
    // the canal ripples breathe: the discs pulse
    // gently so the water is alive, never a still plate
    for (const w of this.waters) {
      const wp = 1 + 0.03 * Math.sin(tt * 2.4 + w.position.x * 1.7);
      w.scale.set(wp, 1, wp);
    }
    // the pigeons peck + bob on the piazza stones, wings fluttering;
    // the gondolas drift slowly on the canal, bobbing with the water
    for (const pg of this.pigeons) {
      const peck = Math.max(0, Math.sin(tt * 2.2 + pg.ph));
      pg.g.position.y = pg.by + 0.02 * Math.sin(tt * 3 + pg.ph);
      pg.g.rotation.x = pg.flying ? 0 : 0.3 * peck;
      const flap = pg.flying ? 0.9 : 0.15 * peck;
      pg.wingL.rotation.z = 0.25 + flap * Math.sin(tt * 9 + pg.ph);
      pg.wingR.rotation.z = -0.25 - flap * Math.sin(tt * 9 + pg.ph);
    }
    for (const gd of this.gondolas) {
      gd.g.position.x = gd.bx + Math.sin(tt * 0.25 + gd.ph) * 1.2;
      gd.g.position.y = 0.05 + 0.03 * Math.sin(tt * 1.4 + gd.ph);
    }
    // the fine ticket: visible only in shot 8, floating at the officer's
    // raised hand — paper + gold as a PHYSICAL PROP, never a text card.
    if (this.fineTicket) {
      const inEight = id === 8;
      this.fineTicket.visible = inEight;
      if (inEight) {
        const u8 = clamp01((f - SHOTS[7].a) / Math.max(1, SHOTS[7].b - SHOTS[7].a));
        this.fineTicket.position.y = 1.6 + 0.15 * smooth(clamp01(u8 / 0.45)) + 0.05 * Math.sin(tt * 2.2);
        this.fineTicket.rotation.y = 0.5 + 0.25 * Math.sin(tt * 1.3);
      }
    }
    // the flag ticket: visible only in shot 10, waving on its pole
    // as the hero cheers beside it.
    if (this.flagTicket) {
      const inTen = id === 10;
      this.flagTicket.visible = inTen;
      if (inTen) {
        this.flagTicket.rotation.z = 0.18 * Math.sin(tt * 2.2);
        this.flagTicket.rotation.y = 0.12 * Math.sin(tt * 1.3);
      }
    }
    // the gold coins drift + spin along the street, alive from frame 0
    for (const cn of this.coins) {
      cn.m.position.y = cn.by + 0.15 * Math.sin(tt * 1.5 + cn.ph);
      cn.m.rotation.set(Math.PI / 2, 0, tt * 1.5 + cn.ph);
    }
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
