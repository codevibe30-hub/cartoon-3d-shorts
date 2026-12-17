// "Wanita yang Menang Lotre Empat Kali" — Joan Ginther, Bishop Texas.
// Ricks Clips style kit (MIT, @caesarscales): characters/rick.js dipakai apa adanya,
// karakter 2D bean-head sebagai kartu datar di dunia 3D toon ber-outline tinta,
// kamera satu flight tanpa henti, caption Lilita One 1-2 kata dalam frame.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
// @ts-ignore rick.js tanpa tipe
import { rick } from "./rick";
import { CAPTIONS } from "./captions";

const FPS = 30;
const INK = "#2e211d";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- tekstur karakter dari rick.js (cache per pose) ----------
const texCache = new Map<string, THREE.CanvasTexture>();
function charTexture(outfit: any, opts: any): THREE.CanvasTexture {
  const key = JSON.stringify([outfit, opts]);
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 512; c.height = 768;
  const g = c.getContext("2d")!;
  g.translate(256, 740);
  g.scale(1.05, 1.05);
  rick(g, outfit, opts);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  texCache.set(key, tex);
  return tex;
}

type Cast = {
  outfit: any; x: number; z: number; s?: number; danceFrom?: number; danceTo?: number;
  collapseAt?: number; appearAt?: number; phase?: number; expr?: string; expr2?: string;
  arms?: [string, string]; hat?: string;
};

const FRAU: Cast = { outfit: { outfit: "suit", top: "#7d3c98", shirt: "#fdf6e3", hairStyle: "bun", hair: "#888", glasses: "round" }, x: 0, z: 0, s: 1.15, danceFrom: 0, phase: 0, expr: "nervous", expr2: "shock" };
const NEIGHBORS: Cast[] = [
  { outfit: { outfit: "tee", top: "#e67e22", pants: "#5d4037", hat: "straw", hatCol: "#e8c96a" }, x: -2.2, z: 1.6, danceFrom: 21, phase: 1, expr: "laugh", expr2: "shock" },
  { outfit: { outfit: "hoodie", top: "#27ae60", hairStyle: "curly", hair: "#222" }, x: 2.3, z: 1.2, danceFrom: 22, phase: 2, expr: "laugh", expr2: "nervous" },
  { outfit: { outfit: "suit", top: "#5b4a8a", tie: "#e8c96a", hat: "fedora", hatCol: "#3a2f5a", beard: "#888" }, x: -3.1, z: -0.6, danceFrom: 23, phase: 3, expr: "smirk", expr2: "shock" },
  { outfit: { outfit: "tee", top: "#2980b9", pants: "#2c3e50", hairStyle: "long", hair: "#8a5a2b" }, x: 3.2, z: -1.0, danceFrom: 24, phase: 4, expr: "grin", expr2: "nervous" },
];
const DOCTORS: Cast[] = [0, 1, 2].map((i) => ({
  outfit: { outfit: "lab", shirt: ["#8dbbe4", "#a4d8a4", "#f2c14e"][i], beard: ["#555", "#999", "#333"][i], glasses: i === 1 ? "round" : undefined },
  x: -3.4 + i * 1.5, z: -7.5, s: 1.05, danceFrom: 999, phase: i, expr: "stern", expr2: "think",
}));
const MUSICIANS: Cast[] = [0, 1, 2, 3].map((i) => ({
  outfit: { outfit: "suit", top: ["#c0392b", "#2471a3", "#7d3c98", "#b7950b"][i], tie: "#f6f3ee", hat: "tophat", hatCol: "#222" },
  x: -2.4 + i * 1.6, z: -13.5, s: 1.0, danceFrom: 41, phase: i * 1.3, expr: "grin", expr2: "beam",
}));
const CROWD_COLORS = ["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6", "#1abc9c", "#e67e22", "#fd79a8", "#00b894", "#6c5ce7"];
const CROWD: Cast[] = Array.from({ length: 30 }, (_, i) => {
  const row = Math.floor(i / 6), col = i % 6;
  return {
    outfit: { outfit: i % 3 === 0 ? "hoodie" : "tee", top: CROWD_COLORS[i % 10], pants: "#3b3f52", hairStyle: ["curly", "spiky", "long", "bun", "pigtails"][i % 5], hair: ["#222", "#6b3a1f", "#c9a227", "#888"][i % 4] },
    x: -3.4 + col * 1.35 + (row % 2) * 0.4, z: -2.5 - row * 1.7, s: 0.92,
    appearAt: 11 + i * 0.45, danceFrom: 12 + i * 0.45, collapseAt: i % 9 === 4 ? 52 + (i % 5) : undefined,
    phase: i * 0.7, expr: "shock", expr2: "nervous",
  } as Cast;
});
const ALL: Cast[] = [FRAU, ...NEIGHBORS, ...DOCTORS, ...MUSICIANS, ...CROWD];

// ---------- bahan 3D ----------
const mat = (color: string) => new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.38) });
function box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, ink = true): THREE.Group {
  const grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  grp.add(m);
  if (ink) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: INK }));
    e.position.copy(m.position);
    grp.add(e);
  }
  return grp;
}
function signTexture(text: string, bg: string, fg = "#2e211d"): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, 498, 146);
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
  let size = 64; g.font = `bold ${size}px sans-serif`;
  while (g.measureText(text).width > 470 && size > 24) { size -= 4; g.font = `bold ${size}px sans-serif`; }
  g.fillText(text, 256, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function sign(text: string, bg: string, w: number, x: number, y: number, z: number, ry = 0): THREE.Group {
  const grp = new THREE.Group();
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.32, 0.08),
    [mat("#8a5a2b"), mat("#8a5a2b"), mat("#8a5a2b"), mat("#8a5a2b"),
     new THREE.MeshBasicMaterial({ map: signTexture(text, bg) }), mat("#8a5a2b")]);
  grp.add(board);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, y, 6), mat("#6b3a1f"));
  post.position.y = -y / 2;
  grp.add(post);
  grp.position.set(x, y, z); grp.rotation.y = ry;
  return grp;
}

function buildWorld(): { root: THREE.Group; dyn: { update: (t: number) => void } } {
  const root = new THREE.Group();
  // langit + tanah
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 16, 12), new THREE.MeshBasicMaterial({ color: "#8ec9ee", side: THREE.BackSide }));
  root.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 80), mat("#b8a888"));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -8;
  root.add(ground);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(9, 46), mat("#9a8f7a"));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.01, -6);
  root.add(street);
  // batu jalan
  for (let i = 0; i < 90; i++) {
    const sx = Math.sin(i * 12.9898) * 4.1, sz = 12 - (i * 0.47) % 42;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 7), mat(i % 3 ? "#a89a80" : "#8f8271"));
    st.position.set(sx, 0.03, sz);
    root.add(st);
  }
  // rumah kayu dua sisi
  const wallCols = ["#f2e3c6", "#f6d7b0", "#e8f0d8", "#f9e2e2", "#dfe9f5", "#f2e3c6"];
  const roofCols = ["#b03a2e", "#7d4a21", "#935116", "#6e2c00", "#a93226", "#7d4a21"];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = 8 - i * 5.2, h = 4.6 + (i % 3) * 0.9, x = side * 7.4;
      const house = new THREE.Group();
      house.add(box(4.4, h, 4.6, wallCols[(i + (side > 0 ? 3 : 0)) % 6], 0, h / 2, 0));
      // balok kayu
      for (const by of [0.4, h / 2, h - 0.3]) house.add(box(4.5, 0.22, 4.7, "#6b3a1f", 0, by, 0, false));
      for (const bx of [-2.1, 0, 2.1]) house.add(box(0.22, h, 4.7, "#6b3a1f", bx, h / 2, 0, false));
      // atap prisma
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.4, 2.2, 4, 1), mat(roofCols[(i + (side > 0 ? 2 : 0)) % 6]));
      roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.78); roof.position.y = h + 1.05;
      house.add(roof);
      const roofEdge = new THREE.LineSegments(new THREE.EdgesGeometry(roof.geometry), new THREE.LineBasicMaterial({ color: INK }));
      roofEdge.rotation.copy(roof.rotation); roofEdge.scale.copy(roof.scale); roofEdge.position.copy(roof.position);
      house.add(roofEdge);
      // jendela menyala
      for (const wy of [1.6, h - 1.3]) for (const wz of [-1.2, 1.2]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.05), new THREE.MeshBasicMaterial({ color: "#ffd76a" }));
        win.position.set(-side * 2.21, wy, wz); win.rotation.y = -side * Math.PI / 2;
        house.add(win);
        const frame = box(0.06, 1.15, 0.95, "#6b3a1f", -side * 2.2, wy, wz, false);
        house.add(frame);
      }
      // cerobong
      house.add(box(0.55, 1.4, 0.55, "#a93226", side * 1.2, h + 1.6, -1));
      house.position.set(x, 0, z);
      root.add(house);
    }
  }
  // menara gereja di ujung
  const tower = new THREE.Group();
  tower.add(box(3.4, 13, 3.4, "#d8cdb4", 0, 6.5, 0));
  const spire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.5, 4), mat("#2471a3"));
  spire.rotation.y = Math.PI / 4; spire.position.y = 15.7;
  tower.add(spire);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.05, 24), new THREE.MeshBasicMaterial({ color: "#fdf6e3" }));
  clock.position.set(0, 10.6, 1.72);
  tower.add(clock);
  tower.position.set(5.5, 0, -24);
  root.add(tower);
  // lapak pasar
  const stallCols = ["#e74c3c", "#27ae60", "#f39c12", "#8e44ad"];
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1, z = 4.5 - Math.floor(i / 2) * 9;
    const stall = new THREE.Group();
    stall.add(box(2.4, 1.0, 1.4, "#8a5a2b", 0, 0.5, 0));
    for (const px of [-1.1, 1.1]) for (const pz of [-0.6, 0.6])
      stall.add(box(0.12, 2.3, 0.12, "#6b3a1f", px, 1.15, pz, false));
    for (let sIdx = 0; sIdx < 5; sIdx++) {
      const stripe = box(0.56, 0.08, 1.9, sIdx % 2 ? "#fdf6e3" : stallCols[i], -1.12 + sIdx * 0.56, 2.42, 0, false);
      stripe.rotation.z = 0.16;
      stall.add(stripe);
    }
    // buah di lapak
    for (let fIdx = 0; fIdx < 9; fIdx++) {
      const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mat(["#e74c3c", "#f39c12", "#2ecc71"][fIdx % 3]));
      fruit.position.set(-0.8 + (fIdx % 3) * 0.8, 1.15, -0.35 + Math.floor(fIdx / 3) * 0.35);
      stall.add(fruit);
    }
    stall.position.set(side * 5.5, 0, z);
    stall.rotation.y = -side * 0.25;
    root.add(stall);
  }
  // panggung + aula di ujung jalan
  const stage = new THREE.Group();
  stage.add(box(8.6, 0.7, 3.4, "#a9713a", 0, 0.35, 0));
  stage.add(box(8.6, 0.25, 3.4, "#c0392b", 0, 0.82, 0, false));
  for (const px of [-4.1, 4.1]) stage.add(box(0.28, 5.2, 0.28, "#6b3a1f", px, 2.6, -1.4));
  stage.add(box(9.0, 0.9, 0.18, "#7d3c98", 0, 5.1, -1.4));
  stage.position.set(0, 0, -15.2);
  root.add(stage);
  // meja dokter
  const desk = new THREE.Group();
  desk.add(box(4.6, 0.18, 1.3, "#8a5a2b", 0, 1.02, 0));
  for (const px of [-2.1, 2.1]) desk.add(box(0.18, 1.0, 1.1, "#6b3a1f", px, 0.5, 0, false));
  for (let i = 0; i < 5; i++) desk.add(box(0.55, 0.08, 0.75, "#fdf6e3", -1.6 + i * 0.8, 1.16, 0.1, false));
  desk.position.set(-1.9, 0, -6.6);
  root.add(desk);
  // tong + peti + pohon
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.95, 10), mat("#9a6a35"));
    barrel.position.set(side * 4.9, 0.48, 6 - i * 3.1);
    root.add(barrel);
    root.add(box(0.85, 0.85, 0.85, "#b5854a", side * 5.3, 0.43, 4.4 - i * 3.1));
  }
  for (let i = 0; i < 5; i++) {
    const side = i % 2 ? 1 : -1, tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.2, 7), mat("#6b3a1f"));
    trunk.position.y = 1.1; tree.add(trunk);
    for (const [ox, oy, r] of [[0, 3.1, 1.35], [-0.8, 2.5, 0.95], [0.8, 2.6, 1.0]] as const) {
      const blob = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat("#3d9970"));
      blob.position.set(ox, oy, 0); tree.add(blob);
    }
    tree.position.set(side * 5.6, 0, 9 - i * 6.5);
    root.add(tree);
  }
  // papan tulisan in-world
  root.add(sign("TOKO BISHOP, TEXAS", "#f9e79f", 3.6, -4.4, 3.1, 6.5, 0.35));
  root.add(sign("$5,4 JUTA! 1993", "#f5b7b1", 2.6, 4.3, 2.7, 2.6, -0.4));
  root.add(sign("$2 JUTA! 2006", "#aed6f1", 2.8, 4.5, 3.0, -4.2, -0.35));
  root.add(sign("$3 JUTA! 2008", "#abebc6", 3.4, -4.2, 3.2, -8.6, 0.4));
  root.add(sign("$10 JUTA! 2010", "#f5cba7", 3.0, 4.4, 3.1, -11.5, -0.4));
  root.add(sign("80.000 KARTU?!", "#d2b4de", 2.8, -4.3, 3.0, -13.8, 0.4));
  // bendera gantung melintasi jalan
  const flags: THREE.Mesh[] = [];
  for (let row = 0; row < 3; row++) {
    const z = 5 - row * 7;
    for (let i = 0; i < 9; i++) {
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7),
        new THREE.MeshBasicMaterial({ color: CROWD_COLORS[(i + row * 3) % 10], side: THREE.DoubleSide }));
      flag.position.set(-4.4 + i * 1.1, 5.4 - Math.sin((i / 8) * Math.PI) * 0.7, z);
      root.add(flag); flags.push(flag);
    }
  }
  // awan + burung + asap
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const cl = new THREE.Group();
    for (const [ox, r] of [[0, 1.6], [1.5, 1.1], [-1.5, 1.2]] as const) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
      puff.position.x = ox; puff.scale.y = 0.55; cl.add(puff);
    }
    cl.position.set(-14 + i * 7, 13 + (i % 3), -18 + i * 4);
    root.add(cl); clouds.push(cl);
  }
  const birds: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const bird = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), mat("#2c3e50"));
    bird.rotation.z = -Math.PI / 2;
    root.add(bird); birds.push(bird);
  }
  const smokes: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const sm = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 }));
    root.add(sm); smokes.push(sm);
  }
  const bigCard = new THREE.Group();
  const cardFace = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.6, 0.14),
    [mat("#b7950b"),mat("#b7950b"),mat("#b7950b"),mat("#b7950b"),new THREE.MeshBasicMaterial({ map: signTexture("$10.000.000", "#f9e79f") }),mat("#b7950b")]);
  bigCard.add(cardFace);
  bigCard.position.set(0, 3.1, -14.6); bigCard.rotation.z = -0.05;
  root.add(bigCard);
  const coins: THREE.Mesh[] = [];
  for (let i = 0; i < 42; i++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 12), mat("#f2c14e"));
    root.add(coin); coins.push(coin);
  }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffd93b" }));
  sun.position.set(-16, 17, -30);
  root.add(sun);

  const dyn = {
    update(t: number) {
      flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 3.2 + i * 0.9) * 0.55; });
      clouds.forEach((c, i) => { c.position.x = -14 + i * 7 + Math.sin(t * 0.07 + i * 2) * 2.4; });
      birds.forEach((b, i) => {
        const a = t * 0.35 + i * 0.9;
        b.position.set(Math.sin(a) * 11, 9.5 + Math.sin(t * 1.7 + i) * 0.7, -8 + Math.cos(a) * 9);
        b.rotation.y = -a;
      });
      coins.forEach((cn, i) => {
        const ph = (t * 0.16 + i / 42) % 1;
        cn.position.set(Math.sin(i * 7.3) * 4.2, 7.5 - ph * 7.2, -1 - (i % 9) * 1.5);
        cn.rotation.set(t * 3 + i, t * 2.2 + i * 0.7, 0);
        cn.visible = t > 3;
      });
      bigCard.rotation.z = -0.05 + Math.sin(t * 1.4) * 0.03;
      bigCard.position.y = 3.1 + Math.sin(t * 1.1) * 0.12;
      smokes.forEach((s, i) => {
        const ph = (t * 0.22 + i / 10) % 1;
        const side = i % 2 ? 1 : -1;
        s.position.set(side * 8.6 + ph * 1.4, 7.6 + ph * 3.4, 8 - Math.floor(i / 2) * 5.2 - 1);
        const sc = 0.6 + ph * 1.5; s.scale.set(sc, sc, sc);
        (s.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - ph);
      });
    },
  };
  return { root, dyn };
}

// ---------- kamera: satu flight, komposisi baru tiap ~2,14 dtk ----------
type Key = { p: [number, number, number]; l: [number, number, number] };
const KEYS: Key[] = [
  { p: [2.6, 2.2, 6.4], l: [0, 1.5, 0] },        // hook: Frau menari
  { p: [-2.8, 1.9, 4.6], l: [0, 1.6, 0] },
  { p: [3.4, 2.6, 5.2], l: [-1.4, 1.4, 1.2] },   // tetangga ketawa
  { p: [-3.6, 2.4, 4.2], l: [1.6, 1.4, 0.8] },
  { p: [1.8, 1.7, 3.6], l: [0, 1.7, 0] },        // wajah Frau
  { p: [0.4, 3.4, 8.6], l: [0, 1.2, -2] },       // lebar jalan
  { p: [-3.2, 2.0, 2.8], l: [0.4, 1.5, -1] },
  { p: [3.0, 1.8, 1.4], l: [-0.6, 1.5, -2] },
  { p: [0.6, 4.2, 6.8], l: [0, 0.8, -4] },       // kerumunan tumbuh
  { p: [-2.6, 2.2, -0.6], l: [0.8, 1.3, -4] },
  { p: [2.8, 2.4, -1.8], l: [-1, 1.2, -5] },
  { p: [0.2, 5.0, 3.4], l: [0, 0.6, -6] },       // 400 penari
  { p: [-3.4, 1.9, -3.4], l: [1.2, 1.0, -6.5] }, // kolaps
  { p: [2.2, 1.6, -3.0], l: [-0.8, 1.4, -6] },   // "tunggu kenapa"
  { p: [-1.6, 2.6, -2.6], l: [-1.9, 1.5, -7.2] },// dokter rapat
  { p: [2.6, 2.2, -4.4], l: [-2.2, 1.5, -7.4] },
  { p: [0.4, 1.8, -4.8], l: [-1.9, 1.7, -7.5] }, // resep
  { p: [-3.0, 3.2, -6.2], l: [0.6, 1.2, -11] },  // panggung dibangun
  { p: [3.2, 2.4, -8.4], l: [-0.6, 1.8, -13.4] },// musisi
  { p: [0.2, 2.0, -9.2], l: [0, 1.9, -13.8] },
  { p: [-2.8, 4.4, -5.6], l: [0.4, 0.8, -12] },  // aula/kerumunan menyebar
  { p: [3.4, 3.0, -6.8], l: [-0.8, 1.0, -11] },
  { p: [0.6, 5.4, -1.2], l: [0, 0.5, -9] },
  { p: [-2.4, 2.0, -1.4], l: [0.6, 1.4, -4] },   // tak ada yang tahu
  { p: [2.4, 1.9, 3.2], l: [0, 1.6, 0] },        // balik ke Frau
  { p: [-1.8, 1.7, 3.4], l: [0, 1.65, 0] },
  { p: [1.4, 2.3, 4.8], l: [0, 1.5, 0] },        // pasar lagi
  { p: [0.3, 2.8, 6.2], l: [0, 1.4, -1] },
];
const SHOT = 62.5 / KEYS.length;
function cameraAt(t: number): { pos: THREE.Vector3; look: THREE.Vector3; roll: number } {
  const idx = Math.min(KEYS.length - 1, Math.floor(t / SHOT));
  const local = (t - idx * SHOT) / SHOT;
  const cur = KEYS[idx], prev = KEYS[Math.max(0, idx - 1)];
  // gerak cepat 0,5 dtk masuk komposisi, lalu drift pelan
  const moveT = smooth(local / 0.24);
  const drift = Math.max(0, local - 0.24);
  const pos = new THREE.Vector3(
    lerp(prev.p[0], cur.p[0], moveT) + Math.sin(t * 0.9) * 0.05 + drift * 0.22 * Math.sign(cur.p[0] || 1),
    lerp(prev.p[1], cur.p[1], moveT) + Math.sin(t * 1.3 + 2) * 0.04,
    lerp(prev.p[2], cur.p[2], moveT) - drift * 0.35,
  );
  const look = new THREE.Vector3(
    lerp(prev.l[0], cur.l[0], moveT),
    lerp(prev.l[1], cur.l[1], moveT),
    lerp(prev.l[2], cur.l[2], moveT),
  );
  return { pos, look, roll: Math.sin(t * 0.55) * 0.035 };
}

// ---------- karakter kartu ----------
const Card: React.FC<{ c: Cast; t: number; camPos: THREE.Vector3 }> = ({ c, t, camPos }) => {
  const appear = c.appearAt ?? 0;
  if (t < appear) return null;
  const dancing = t >= (c.danceFrom ?? 999);
  const collapsed = c.collapseAt !== undefined && t >= c.collapseAt;
  const beat = Math.floor(t * 2.6 + (c.phase ?? 0));
  const expr = collapsed ? "sleepy" : (beat % 4 === 3 && c.expr2 ? c.expr2 : c.expr ?? "neutral");
  const arms: [string, string] = collapsed ? ["hang", "hang"]
    : dancing ? (beat % 2 ? ["up", "wave"] : ["wave", "up"])
    : c === FRAU ? ["up", "wave"] : ["hang", "hang"];
  const tex = charTexture(c.outfit, { expr, L: arms[0], R: arms[1], look: Math.sin(t * 0.8 + (c.phase ?? 0)) * 0.7, headTilt: dancing ? (beat % 2 ? 7 : -7) : 0 });
  const s = c.s ?? 1;
  const bob = dancing && !collapsed ? Math.abs(Math.sin(t * 5.2 + (c.phase ?? 0) * 2)) * 0.34 : Math.sin(t * 1.6 + (c.phase ?? 0)) * 0.03;
  const enter = smooth((t - appear) / 0.6);
  const x = c.x + (dancing && !collapsed ? Math.sin(t * 2.6 + (c.phase ?? 0)) * 0.22 : 0);
  const y = (collapsed ? 0.7 : 1.1 * s) + bob;
  const yaw = Math.atan2(camPos.x - x, camPos.z - c.z);
  return (
    <mesh position={[x, y - (1 - enter) * 0.4, c.z]} rotation={[0, yaw, collapsed ? Math.PI / 2.15 : dancing ? Math.sin(t * 5.2 + (c.phase ?? 0) * 2) * 0.09 : 0]}>
      <planeGeometry args={[1.5 * s, 2.25 * s]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.08} side={THREE.DoubleSide} />
    </mesh>
  );
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const { camera } = useThree();
  const world = useMemo(buildWorld, []);
  const cam = cameraAt(t);
  camera.position.copy(cam.pos);
  camera.lookAt(cam.look);
  camera.rotateZ(cam.roll);
  world.dyn.update(t);
  return (
    <>
      <ambientLight intensity={1.75} />
      <directionalLight position={[-8, 14, 6]} intensity={1.6} color="#fff2d8" />
      <primitive object={world.root} dispose={null} />
      {ALL.map((c, i) => <Card key={i} c={c} t={t} camPos={cam.pos} />)}
    </>
  );
};

const useCaptionFont = () => {
  const [handle] = useState(() => delayRender("lilita font"));
  useEffect(() => {
    let done = false;
    const finish = () => { if (!done) { done = true; continueRender(handle); } };
    (async () => {
      try {
        const face = new FontFace("Lilita One", `url(${staticFile("fonts/LilitaOne.ttf")})`);
        const loaded = await face.load();
        (document.fonts as any).add(loaded);
        await document.fonts.load('92px "Lilita One"', "Ag");
        await document.fonts.ready;
      } catch { /* fallback sans */ }
      finish();
    })();
    const to = setTimeout(finish, 15000);
    return () => clearTimeout(to);
  }, [handle]);
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cap = CAPTIONS.find((c: any) => f >= c.from && f < c.to);
  if (!cap) return null;
  const pop = interpolate(f, [cap.from, cap.from + 4], [0.88, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{
        position: "absolute", top: 1250, left: 0, right: 0, display: "flex", justifyContent: "center",
        transform: `scale(${pop})`,
      }}>
        <div style={{
          maxWidth: "96%", whiteSpace: "nowrap", color: "#ffffff",
          fontFamily: "'Lilita One', sans-serif", fontSize: 92, lineHeight: 1.12,
          textAlign: "center", letterSpacing: 1,
          textShadow: "0 5px 0 #000, 5px 0 0 #000, -5px 0 0 #000, 0 -5px 0 #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000, 0 16px 32px rgba(0,0,0,0.5)",
        }}>{cap.text}</div>
      </div>
    </AbsoluteFill>
  );
};

export const WabahMenari: React.FC = () => {
  useCaptionFont();
  return (
    <AbsoluteFill style={{ background: "#8ec9ee" }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ fov: 46, near: 0.15, far: 220 }}>
        <Scene />
      </ThreeCanvas>
      <Captions />
    </AbsoluteFill>
  );
};
