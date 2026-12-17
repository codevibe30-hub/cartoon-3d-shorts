// "Pria yang Membeli 12.150 Puding demi Terbang Gratis Seumur Hidup" — David Phillips, 1999.
// Karakter bean-head desain sendiri (src/bean.js: kulit tan, kacamata kotak teal, syal merah,
// freckles), kartu 2D di dunia 3D toon ber-outline tinta, kamera satu flight, caption Lilita One.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
// @ts-ignore bean.js tanpa tipe
import { bean } from "./bean";
import { CAPTIONS } from "./captions";

const FPS = 30;
const DUR = 56.6;
const INK = "#2e211d";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
  bean(g, outfit, opts);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  texCache.set(key, tex);
  return tex;
}

type Cast = {
  outfit: any; x: number; z: number; s?: number; phase?: number;
  expr?: string; expr2?: string; arms?: [string, string][]; hero?: boolean; jump?: boolean;
};
// David: kulit tan, rambut cokelat kemerahan spiky, kacamata kotak teal, jaket mustard, syal merah, freckles
const HERO: Cast = {
  outfit: { outfit: "hoodie", top: "#e0a100", pants: "#1d4e5f", skin: "#e8b08a", skinSh: "#c98a5e", hairStyle: "spiky", hair: "#8a3b12", glasses: "square", glassCol: "#0e7c86", scarf: "#c0392b", freckles: true, shoes: "#0e7c86" },
  x: 0, z: 2, s: 1.18, phase: 0, expr: "grin", expr2: "beam", hero: true,
  arms: [["hold", "hold"], ["up", "wave"], ["point", "hold"], ["wave", "up"]],
};
const CAST: Cast[] = [
  HERO,
  // kasir afro hijau + pembeli supermarket
  { outfit: { outfit: "tee", top: "#16a085", pants: "#5d4037", skin: "#8a5a3b", skinSh: "#6e452a", hairStyle: "curly", hair: "#14532d" }, x: 2.4, z: -3.4, phase: 1, expr: "shock", expr2: "laugh", arms: [["wave", "hold"], ["up", "up"]] },
  { outfit: { outfit: "hoodie", top: "#7d3c98", skin: "#f2c9a0", skinSh: "#d8a878", hairStyle: "bun", hair: "#222" }, x: -2.5, z: 2.6, phase: 2, expr: "laugh", expr2: "shock", arms: [["point", "hip"], ["wave", "point"]] },
  { outfit: { outfit: "tee", top: "#2980b9", pants: "#2c3e50", skin: "#c98a5e", skinSh: "#a96f47", hairStyle: "long", hair: "#3a2a22" }, x: -2.7, z: -0.6, phase: 3, expr: "grin", expr2: "nervous", arms: [["hold", "hold"], ["wave", "hold"]] },
  { outfit: { outfit: "suit", top: "#5b4a8a", tie: "#e8c96a", skin: "#f8e3c8", skinSh: "#e0c4a0", hat: "fedora", hatCol: "#3a2f5a", beard: "#888" }, x: 2.8, z: 0.6, phase: 4, expr: "smirk", expr2: "shock", arms: [["hip", "point"], ["cross", "cross"]] },
  // teman yang mengejek + sopir van
  { outfit: { outfit: "hoodie", top: "#e67e22", skin: "#e8b08a", skinSh: "#c98a5e", hat: "cap", hatCol: "#2471a3" }, x: -2.4, z: -6.4, phase: 5, expr: "laugh", expr2: "grin", arms: [["point", "point"], ["up", "wave"]], jump: true },
  { outfit: { outfit: "vest", top: "#5c6b7a", skin: "#8a5a3b", skinSh: "#6e452a", hairStyle: "bald", hair: "#ddd", moustache: "#333" }, x: 2.6, z: -7.2, phase: 6, expr: "stern", expr2: "shock", arms: [["hold", "hold"], ["wave", "hold"]] },
  // relawan dapur amal (celemek warna beda-beda)
  { outfit: { outfit: "tee", top: "#fdf6e3", pants: "#2471a3", skin: "#f2c9a0", skinSh: "#d8a878", hairStyle: "pigtails", hair: "#8a3b12" }, x: -2.3, z: -11.2, phase: 7, expr: "beam", expr2: "grin", arms: [["hold", "hold"], ["wave", "hold"]] },
  { outfit: { outfit: "tee", top: "#f9e79f", pants: "#c0392b", skin: "#6e452a", skinSh: "#54331d", hairStyle: "curly", hair: "#111" }, x: 0.2, z: -12.4, phase: 8, expr: "grin", expr2: "laugh", arms: [["hold", "wave"], ["hold", "hold"]] },
  { outfit: { outfit: "hoodie", top: "#fd79a8", skin: "#f8e3c8", skinSh: "#e0c4a0", hairStyle: "long", hair: "#c9a227" }, x: 2.5, z: -11.4, phase: 9, expr: "smile", expr2: "beam", arms: [["hold", "hold"], ["up", "wave"]] },
  { outfit: { outfit: "tee", top: "#aed6f1", pants: "#1d4e5f", skin: "#c98a5e", skinSh: "#a96f47", hat: "beanie", hatCol: "#27ae60" }, x: -1.2, z: -13.2, phase: 10, expr: "think", expr2: "grin", arms: [["hold", "hold"], ["point", "hold"]] },
  // petugas + penumpang bandara
  { outfit: { outfit: "pilot", skin: "#e8b08a", skinSh: "#c98a5e", hat: "pilot" }, x: 2.7, z: -16.6, phase: 11, expr: "grin", expr2: "shock", arms: [["wave", "hip"], ["thumb", "wave"]] },
  { outfit: { outfit: "suit", top: "#c0392b", tie: "#f6f3ee", skin: "#8a5a3b", skinSh: "#6e452a", hairStyle: "bun", hair: "#111" }, x: -2.6, z: -16.2, phase: 12, expr: "shock", expr2: "beam", arms: [["up", "up"], ["wave", "wave"]], jump: true },
  { outfit: { outfit: "hoodie", top: "#1abc9c", skin: "#f2c9a0", skinSh: "#d8a878", hairStyle: "spiky", hair: "#2471a3", backpack: "#e67e22" }, x: -3.1, z: -18.4, phase: 13, expr: "laugh", expr2: "shock", arms: [["wave", "up"], ["up", "wave"]], jump: true },
  { outfit: { outfit: "tee", top: "#f39c12", pants: "#6c3483", skin: "#6e452a", skinSh: "#54331d", hairStyle: "pigtails", hair: "#111" }, x: 3.2, z: -18.8, phase: 14, expr: "beam", expr2: "laugh", arms: [["up", "wave"], ["wave", "up"]], jump: true },
  // kerumunan pengisi sepanjang rute
  ...Array.from({ length: 10 }, (_, i) => ({
    outfit: { outfit: i % 3 === 0 ? "hoodie" : "tee", top: ["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6"][i % 5], pants: "#3b3f52",
      skin: ["#f2c9a0", "#c98a5e", "#8a5a3b", "#f8e3c8"][i % 4], skinSh: ["#d8a878", "#a96f47", "#6e452a", "#e0c4a0"][i % 4],
      hairStyle: ["curly", "spiky", "long", "bun", "pigtails"][i % 5], hair: ["#222", "#6b3a1f", "#c9a227", "#888"][i % 4] },
    x: (i % 2 ? 3.6 : -3.6), z: 4.5 - i * 2.4, s: 0.92, phase: i * 0.8, expr: "shock", expr2: "grin",
    arms: [["wave", "hold"], ["up", "wave"]] as [string, string][],
  })),
];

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
  let size = 62; g.font = `bold ${size}px sans-serif`;
  while (g.measureText(text).width > 470 && size > 22) { size -= 4; g.font = `bold ${size}px sans-serif`; }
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
function puddingCup(scale = 1): THREE.Group {
  const grp = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 10), mat("#f6e8d8"));
  grp.add(cup);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.04, 10), mat("#6b3a1f"));
  top.position.y = 0.12; grp.add(top);
  const label = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.02), mat("#e74c3c"));
  label.position.set(0, 0, 0.145); grp.add(label);
  grp.scale.setScalar(scale);
  return grp;
}

function buildWorld(): { root: THREE.Group; dyn: { update: (t: number) => void } } {
  const root = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 16, 12), new THREE.MeshBasicMaterial({ color: "#8ec9ee", side: THREE.BackSide }));
  root.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), mat("#cfd8c2"));
  ground.rotation.x = -Math.PI / 2; ground.position.z = -8;
  root.add(ground);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 52), mat("#f2e3c6"));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.01, -7);
  root.add(floor);
  // karpet/runway bergaris
  for (let i = 0; i < 26; i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 0.5), mat(i % 2 ? "#e8d9b8" : "#dcc9a0"));
    stripe.rotation.x = -Math.PI / 2; stripe.position.set(0, 0.02, 9 - i * 1.9);
    root.add(stripe);
  }
  // rak supermarket dua sisi (z 7..-2) penuh cup puding + kaleng warna-warni
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = 5.5 - i * 3.6, shelf = new THREE.Group();
      shelf.add(box(0.5, 3.6, 3.2, "#2471a3", 0, 1.8, 0));
      for (let lvl = 0; lvl < 4; lvl++) {
        shelf.add(box(0.9, 0.1, 3.3, "#f6f3ee", -side * 0.25, 0.55 + lvl * 0.85, 0, false));
        for (let k = 0; k < 7; k++) {
          if ((k + lvl + i) % 3 === 0) {
            const cup = puddingCup(1.15);
            cup.position.set(-side * 0.55, 0.72 + lvl * 0.85, -1.35 + k * 0.45);
            shelf.add(cup);
          } else {
            const can = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 9),
              mat(["#e74c3c", "#27ae60", "#f39c12", "#8e44ad", "#16a085"][(k + lvl * 2) % 5]));
            can.position.set(-side * 0.55, 0.82 + lvl * 0.85, -1.35 + k * 0.45);
            shelf.add(can);
          }
        }
      }
      shelf.position.set(side * 4.6, 0, z);
      root.add(shelf);
    }
  }
  // meja kasir + mesin kasir
  const counter = new THREE.Group();
  counter.add(box(3.6, 1.05, 1.1, "#16a085", 0, 0.53, 0));
  counter.add(box(3.8, 0.12, 1.3, "#f6f3ee", 0, 1.12, 0, false));
  counter.add(box(0.7, 0.55, 0.6, "#2c3e50", 1.2, 1.45, 0));
  counter.add(box(0.55, 0.4, 0.06, "#aef2c0", 1.2, 1.55, 0.32, false));
  for (let i = 0; i < 8; i++) { const cup = puddingCup(1.2); cup.position.set(-1.4 + i * 0.36, 1.3, 0.25); counter.add(cup); }
  counter.position.set(0.6, 0, -4.2);
  root.add(counter);
  // van + tumpukan kardus puding (z -7)
  const van = new THREE.Group();
  van.add(box(2.2, 1.7, 4.4, "#f39c12", 0, 1.25, 0));
  van.add(box(2.0, 0.85, 1.1, "#aed6f1", 0, 1.55, 2.55));
  van.add(box(2.24, 0.5, 4.44, "#c0392b", 0, 0.62, 0, false));
  for (const [wx, wz] of [[-1.05, 1.7], [1.05, 1.7], [-1.05, -1.6], [1.05, -1.6]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 12), mat("#222"));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(wx, 0.42, wz);
    van.add(wheel);
  }
  van.position.set(3.4, 0, -7.4); van.rotation.y = 0.35;
  root.add(van);
  for (let i = 0; i < 14; i++) {
    const bx = -3.4 + (i % 4) * 0.95, by = 0.42 + Math.floor(i / 4) * 0.85;
    root.add(box(0.88, 0.82, 0.88, i % 3 ? "#b5854a" : "#d9a05b", bx, by, -7.6 - (i % 2) * 0.5));
    const cup = puddingCup(1.3); cup.position.set(bx, by + 0.55, -7.6 - (i % 2) * 0.5); root.add(cup);
  }
  // dapur amal: meja panjang + mangkuk + tumpukan cup (z -11..-13.5)
  for (let i = 0; i < 2; i++) {
    const table = new THREE.Group();
    table.add(box(5.6, 0.16, 1.3, "#8a5a2b", 0, 1.0, 0));
    table.add(box(5.6, 0.5, 1.34, "#fdf6e3", 0, 0.72, 0, false));
    for (let k = 0; k < 10; k++) { const cup = puddingCup(1.25); cup.position.set(-2.4 + k * 0.53, 1.2, k % 2 ? 0.3 : -0.3); table.add(cup); }
    table.position.set(0, 0, -11.6 - i * 1.9);
    root.add(table);
  }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.9, 12), mat("#95a5a6"));
  pot.position.set(-3.6, 0.45, -12.6); root.add(pot);
  const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 12), mat("#e67e22"));
  soup.position.set(-3.6, 0.92, -12.6); root.add(soup);
  // pesawat di ujung (z -19)
  const plane = new THREE.Group();
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 7.5, 14), mat("#f6f3ee"));
  fus.rotation.z = Math.PI / 2; fus.position.y = 2.0; plane.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 10), mat("#f6f3ee"));
  nose.position.set(3.75, 2.0, 0); plane.add(nose);
  const stripeP = new THREE.Mesh(new THREE.CylinderGeometry(1.07, 1.07, 7.5, 14, 1, true), mat("#2471a3"));
  stripeP.rotation.z = Math.PI / 2; stripeP.position.y = 1.72; stripeP.scale.set(1, 1, 0.32); plane.add(stripeP);
  for (let i = 0; i < 8; i++) {
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.17, 10), new THREE.MeshBasicMaterial({ color: "#ffd76a" }));
    win.position.set(-2.8 + i * 0.85, 2.35, 1.03); plane.add(win);
  }
  const wing = box(2.2, 0.14, 4.6, "#c0392b", -0.3, 1.55, 0); plane.add(wing);
  const tail = box(0.16, 1.9, 1.3, "#c0392b", -3.7, 3.2, 0); plane.add(tail);
  for (const ez of [-1.9, 1.9]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 10), mat("#5d6d7e"));
    eng.rotation.z = Math.PI / 2; eng.position.set(-0.1, 1.05, ez); plane.add(eng);
  }
  plane.position.set(0, 0, -20.5); plane.rotation.y = -0.28;
  root.add(plane);
  // papan in-world
  root.add(sign("PUDING 25 SEN!", "#f9e79f", 3.4, -3.9, 3.6, 6.2, 0.35));
  root.add(sign("500 MIL / 10 BARCODE", "#aed6f1", 3.6, 4.0, 3.7, 1.8, -0.35));
  root.add(sign("DOBEL DI MEI!", "#f5b7b1", 3.0, -4.0, 3.5, -2.2, 0.4));
  root.add(sign("10 TOKO! $3.140", "#abebc6", 3.4, 4.1, 3.6, -6.2, -0.4));
  root.add(sign("DAPUR AMAL", "#f5cba7", 3.2, -4.0, 3.6, -10.6, 0.4));
  root.add(sign("1.253.000 MIL!", "#d2b4de", 3.8, 4.0, 3.9, -15.2, -0.35));
  root.add(sign("GOLD SEUMUR HIDUP", "#f9e79f", 3.8, -3.9, 3.7, -18.6, 0.35));
  // bendera gantung
  const flags: THREE.Mesh[] = [];
  const flagCols = ["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6", "#1abc9c"];
  for (let row = 0; row < 4; row++) {
    const z = 6 - row * 6.5;
    for (let i = 0; i < 9; i++) {
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7),
        new THREE.MeshBasicMaterial({ color: flagCols[(i + row * 2) % 6], side: THREE.DoubleSide }));
      flag.position.set(-4.4 + i * 1.1, 5.5 - Math.sin((i / 8) * Math.PI) * 0.7, z);
      root.add(flag); flags.push(flag);
    }
  }
  // awan, burung, matahari
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const cl = new THREE.Group();
    for (const [ox, r] of [[0, 1.6], [1.5, 1.1], [-1.5, 1.2]] as const) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
      puff.position.x = ox; puff.scale.y = 0.55; cl.add(puff);
    }
    cl.position.set(-14 + i * 7, 13 + (i % 3), -16 + i * 4);
    root.add(cl); clouds.push(cl);
  }
  const birds: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const bird = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), mat("#2c3e50"));
    bird.rotation.z = -Math.PI / 2; root.add(bird); birds.push(bird);
  }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffd93b" }));
  sun.position.set(-16, 17, -30); root.add(sun);
  // troli belanja mengikuti hero
  const cart = new THREE.Group();
  cart.add(box(1.15, 0.75, 1.5, "#bdc3c7", 0, 0.85, 0));
  cart.add(box(1.25, 0.1, 1.6, "#7f8c8d", 0, 1.28, 0, false));
  for (const [wx, wz] of [[-0.45, 0.6], [0.45, 0.6], [-0.45, -0.6], [0.45, -0.6]] as const) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 10), mat("#222"));
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.17, wz); cart.add(w);
  }
  for (let i = 0; i < 9; i++) { const cup = puddingCup(1.5); cup.position.set(-0.32 + (i % 3) * 0.32, 1.45, -0.45 + Math.floor(i / 3) * 0.45); cart.add(cup); }
  root.add(cart);
  // koper hero di akhir
  const suitcase = new THREE.Group();
  suitcase.add(box(0.85, 1.15, 0.34, "#c0392b", 0, 0.6, 0));
  suitcase.add(box(0.87, 0.16, 0.36, "#f2c14e", 0, 0.85, 0, false));
  suitcase.add(box(0.4, 0.08, 0.1, "#2c3e50", 0, 1.3, 0, false));
  root.add(suitcase);
  // cup puding beterbangan (hook) + amplop barcode + tiket/koin akhir
  const flyCups: THREE.Group[] = [];
  for (let i = 0; i < 16; i++) { const c = puddingCup(1.6); root.add(c); flyCups.push(c); }
  const envelopes: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.04), mat("#fdf6e3"));
    root.add(e); envelopes.push(e);
  }
  const coins: THREE.Mesh[] = [];
  for (let i = 0; i < 40; i++) {
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 12), mat("#f2c14e"));
    root.add(coin); coins.push(coin);
  }
  const steam: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5 }));
    root.add(s); steam.push(s);
  }

  const dyn = {
    update(t: number) {
      flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 3.2 + i * 0.9) * 0.55; });
      clouds.forEach((c, i) => { c.position.x = -14 + i * 7 + Math.sin(t * 0.07 + i * 2) * 2.4; });
      birds.forEach((b, i) => {
        const a = t * 0.35 + i * 0.9;
        b.position.set(Math.sin(a) * 11, 9.5 + Math.sin(t * 1.7 + i) * 0.7, -8 + Math.cos(a) * 9);
        b.rotation.y = -a;
      });
      const hz = heroZ(t);
      cart.position.set(0.95, Math.abs(Math.sin(t * 6)) * 0.04, hz + 0.4);
      cart.rotation.y = Math.sin(t * 2.2) * 0.08;
      cart.visible = t < 30;
      suitcase.position.set(1.05, Math.abs(Math.sin(t * 5)) * 0.05, hz + 0.2);
      suitcase.visible = t >= 44;
      flyCups.forEach((c, i) => {
        const ph = (t * 0.45 + i / 16) % 1;
        c.position.set(Math.sin(i * 5.1) * 2.6, 4.6 - ph * 3.4, 3.4 - (i % 5) * 0.9);
        c.rotation.set(t * 2.4 + i, t * 1.8 + i, 0);
        c.visible = t < 14;
      });
      envelopes.forEach((e, i) => {
        const ph = (t * 0.28 + i / 14) % 1;
        e.position.set(Math.sin(i * 3.7 + t * 1.4) * 2.8, 1.4 + ph * 3.6, -12 + Math.cos(i * 2.3) * 1.6);
        e.rotation.set(t * 2 + i, t * 2.6 + i * 0.8, 0.4);
        e.visible = t > 30 && t < 47;
      });
      coins.forEach((cn, i) => {
        const ph = (t * 0.18 + i / 40) % 1;
        cn.position.set(Math.sin(i * 7.3) * 4.2, 7.5 - ph * 7.2, -14 - (i % 7) * 0.9);
        cn.rotation.set(t * 3 + i, t * 2.2 + i * 0.7, 0);
        cn.visible = t > 42;
      });
      steam.forEach((s, i) => {
        const ph = (t * 0.3 + i / 8) % 1;
        s.position.set(-3.6 + Math.sin(t * 2 + i) * 0.3, 1.1 + ph * 2.2, -12.6);
        const sc = 0.6 + ph * 1.4; s.scale.set(sc, sc, sc);
        (s.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - ph);
      });
      plane.position.y = t > 50 ? smooth((t - 50) / 6) * 1.6 + Math.sin(t * 2.4) * 0.08 : Math.sin(t * 1.8) * 0.05;
      plane.rotation.z = t > 50 ? smooth((t - 50) / 6) * 0.1 : 0;
      van.position.y = Math.abs(Math.sin(t * 7)) * 0.03;
    },
  };
  return { root, dyn };
}

// hero berjalan menyusuri rute: supermarket -> kasir -> van -> dapur amal -> pesawat
const HERO_PATH: [number, number][] = [[0, 2.2], [8, 0.6], [16, -2.6], [24, -5.6], [32, -9.6], [40, -12.2], [47, -14.8], [56.6, -16.8]];
function heroZ(t: number): number {
  for (let i = 1; i < HERO_PATH.length; i++) {
    if (t <= HERO_PATH[i][0]) {
      const [t0, z0] = HERO_PATH[i - 1], [t1, z1] = HERO_PATH[i];
      return lerp(z0, z1, smooth((t - t0) / (t1 - t0)));
    }
  }
  return HERO_PATH[HERO_PATH.length - 1][1];
}

// ---------- kamera: satu flight mengikuti hero, komposisi baru tiap ~2,18 dtk ----------
type Key = { p: [number, number, number]; l: [number, number, number] };
const KEYS: Key[] = [
  { p: [2.7, 2.1, 6.6], l: [0, 1.5, 2.2] },      // hook: cup beterbangan + troli
  { p: [-2.9, 1.8, 5.2], l: [0.4, 1.6, 1.8] },
  { p: [3.3, 2.7, 4.4], l: [-1.2, 1.4, 2.2] },   // pembeli ketawa
  { p: [-2.2, 2.6, 4.6], l: [0.8, 1.4, 0.8] },
  { p: [1.7, 1.7, 3.4], l: [0, 1.7, 0.8] },      // wajah David
  { p: [0.3, 3.0, 6.4], l: [0, 1.2, -0.5] },     // lebar lorong rak
  { p: [-3.1, 2.0, 1.6], l: [0.6, 1.5, -1.2] },
  { p: [3.0, 1.9, 0.2], l: [-0.6, 1.5, -2.2] },
  { p: [0.5, 4.3, 4.6], l: [0, 0.8, -3] },       // kasir dari atas
  { p: [-2.7, 2.1, -1.4], l: [1.0, 1.3, -3.8] },
  { p: [1.9, 2.8, -0.8], l: [-0.5, 1.3, -4.5] },
  { p: [0.2, 5.0, 1.2], l: [0, 0.6, -5.5] },     // van + kardus
  { p: [-3.3, 1.9, -4.2], l: [1.2, 1.1, -6.8] }, // teman mengejek
  { p: [-0.6, 2.6, -3.6], l: [0.6, 1.3, -7.2] },
  { p: [0.8, 3.0, -6.0], l: [-0.6, 1.4, -10.5] },// menuju dapur amal
  { p: [-2.6, 2.4, -8.2], l: [0.8, 1.4, -11.5] },
  { p: [0.4, 1.9, -8.8], l: [0, 1.6, -12] },     // relawan melepas barcode
  { p: [-3.0, 3.3, -9.4], l: [0.6, 1.1, -13] },
  { p: [2.6, 2.2, -12.8], l: [-0.4, 1.6, -15] },// amplop beterbangan
  { p: [2.2, 2.2, -12.6], l: [0, 1.6, -15.6] },
  { p: [-2.8, 2.6, -13.8], l: [0.3, 1.7, -16.4] }, // pesawat terungkap
  { p: [3.4, 3.1, -13.2], l: [-0.8, 1.2, -17] },
  { p: [0.6, 5.5, -9.6], l: [0, 0.6, -17.5] },   // koin hujan
  { p: [-2.5, 2.0, -13.6], l: [0.6, 1.5, -16.6] },// David + koper
  { p: [2.5, 1.9, -13.4], l: [0, 1.6, -16.8] },
  { p: [-1.8, 1.8, -13.8], l: [0, 1.65, -16.8] },// wajah akhir
];
const SHOT = DUR / KEYS.length;
function cameraAt(t: number): { pos: THREE.Vector3; look: THREE.Vector3; roll: number } {
  const idx = Math.min(KEYS.length - 1, Math.floor(t / SHOT));
  const local = (t - idx * SHOT) / SHOT;
  const cur = KEYS[idx], prev = KEYS[Math.max(0, idx - 1)];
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
  const beat = Math.floor(t * 2.6 + (c.phase ?? 0));
  const expr = beat % 4 === 3 && c.expr2 ? c.expr2 : c.expr ?? "neutral";
  const arms = c.arms ? c.arms[beat % c.arms.length] : ["hang", "hang"] as [string, string];
  const tex = charTexture(c.outfit, { expr, L: arms[0], R: arms[1], look: Math.sin(t * 0.8 + (c.phase ?? 0)) * 0.7, headTilt: beat % 2 ? 5 : -5 });
  const s = c.s ?? 1;
  const x = c.hero ? Math.sin(t * 0.7) * 0.35 : c.x + Math.sin(t * 1.9 + (c.phase ?? 0)) * 0.14;
  const z = c.hero ? heroZ(t) : c.z;
  const bob = c.jump
    ? Math.abs(Math.sin(t * 5.2 + (c.phase ?? 0) * 2)) * 0.32
    : Math.abs(Math.sin(t * 3.4 + (c.phase ?? 0) * 2)) * 0.1;
  const y = 1.1 * s + bob;
  const yaw = Math.atan2(camPos.x - x, camPos.z - z);
  return (
    <mesh position={[x, y, z]} rotation={[0, yaw, Math.sin(t * 3.4 + (c.phase ?? 0) * 2) * 0.05]}>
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
      {CAST.map((c, i) => <Card key={i} c={c} t={t} camPos={cam.pos} />)}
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

export const PudingFrame: React.FC = () => {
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
