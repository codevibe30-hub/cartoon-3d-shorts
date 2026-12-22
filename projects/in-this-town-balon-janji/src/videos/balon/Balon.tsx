// Balon Janji — video uji murni kit "In this town" (orisinal, fiksi).
// Aturan kota: janji yang belum ditepati = balon merah terikat di tangan,
// makin lama ditunda makin besar. Karakter toy blocky 3D kepala silinder
// membulat (BUKAN voxel/Minecraft), tanpa caption, narasi TTS Indonesia.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

export const BALON_FRAMES = 1299; // 43.28 dtk VO x 30 fps
const FPS = 30;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ss = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (f: number, a: number, b: number) => ss((f - a) / (b - a));

// ---------- materials / helpers ----------
const mat = (color: number, rough = 0.55) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02 });
const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material) => {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};
const box = (w: number, h: number, d: number, m: THREE.Material) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};

// ---------- face decals (smooth, drawn on canvas) ----------
type Face = "smile" | "sad" | "wow" | "grin";
const faceTex = (kind: Face) => {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#26221f"; g.strokeStyle = "#26221f"; g.lineCap = "round";
  for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 100, 16, 25, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (const x of [92, 172]) { g.beginPath(); g.ellipse(x, 96, 4, 6, 0, 0, Math.PI * 2); g.fill(); }
  g.lineWidth = 11;
  if (kind === "smile" || kind === "grin") {
    g.beginPath(); g.arc(128, 138, 42, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    if (kind === "grin") { g.fillStyle = "#7a3b2e"; g.beginPath(); g.arc(128, 140, 36, Math.PI * 0.1, Math.PI * 0.9); g.closePath(); g.fill(); }
  } else if (kind === "sad") {
    g.beginPath(); g.arc(128, 196, 34, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(66, 66); g.lineTo(106, 80); g.stroke();
    g.beginPath(); g.moveTo(190, 66); g.lineTo(150, 80); g.stroke();
  } else {
    g.fillStyle = "#5b3226"; g.beginPath(); g.ellipse(128, 166, 20, 27, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(66, 62); g.quadraticCurveTo(88, 50, 110, 62); g.stroke();
    g.beginPath(); g.moveTo(146, 62); g.quadraticCurveTo(168, 50, 190, 62); g.stroke();
  }
  g.fillStyle = "rgba(244,140,120,0.45)";
  for (const x of [52, 204]) { g.beginPath(); g.ellipse(x, 150, 17, 11, 0, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
};

// rounded-cylinder head via lathe (smooth toy head, never a cube)
const headGeo = () => {
  const pts: THREE.Vector2[] = [];
  const R = 0.48, H = 0.43, E = 0.16;
  pts.push(new THREE.Vector2(0.001, -H));
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(R - E + E * Math.cos(a), -H + E + E * Math.sin(a))); }
  pts.push(new THREE.Vector2(R, H - E));
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); pts.push(new THREE.Vector2(R - E + E * Math.cos(a), H - E + E * Math.sin(a))); }
  pts.push(new THREE.Vector2(0.001, H));
  return new THREE.LatheGeometry(pts, 40);
};

type AvatarOpts = { skin: number; shirt: number; pants: number; hair: number; style: "sweep" | "pony" | "bun" | "cap"; scale?: number };
type Avatar = {
  root: THREE.Group; armL: THREE.Group; armR: THREE.Group; legL: THREE.Group; legR: THREE.Group;
  head: THREE.Group; faceMat: THREE.MeshStandardMaterial; wristR: THREE.Object3D;
};
const makeAvatar = (o: AvatarOpts): Avatar => {
  const root = new THREE.Group();
  const skin = mat(o.skin, 0.5), shirt = mat(o.shirt, 0.6), pants = mat(o.pants, 0.65), hairM = mat(o.hair, 0.45);
  const mkLeg = (x: number) => {
    const hip = new THREE.Group(); hip.position.set(x, 1.55, 0);
    const leg = rbox(0.56, 1.45, 0.56, 0.1, pants); leg.position.y = -0.72; hip.add(leg);
    const shoe = rbox(0.58, 0.24, 0.86, 0.09, mat(0xf2f0eb, 0.5)); shoe.position.set(0, -1.44, 0.12); hip.add(shoe);
    root.add(hip); return hip;
  };
  const legL = mkLeg(-0.32), legR = mkLeg(0.32);
  const torso = rbox(1.25, 1.45, 0.65, 0.14, shirt); torso.position.y = 2.28; root.add(torso);
  const collar = rbox(0.62, 0.2, 0.7, 0.08, mat(0xffffff, 0.6)); collar.position.y = 3.0; root.add(collar);
  const pocket = rbox(0.4, 0.34, 0.06, 0.03, mat(0xffffff, 0.6)); pocket.position.set(-0.3, 2.42, 0.34); root.add(pocket);
  const mkArm = (x: number) => {
    const sh = new THREE.Group(); sh.position.set(x, 2.88, 0);
    const arm = rbox(0.45, 1.3, 0.48, 0.12, shirt); arm.position.y = -0.58; sh.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), skin);
    hand.scale.set(1, 1.15, 1); hand.position.y = -1.32; hand.castShadow = true; sh.add(hand);
    root.add(sh); return sh;
  };
  const armL = mkArm(-0.86), armR = mkArm(0.86);
  const wristR = new THREE.Object3D(); wristR.position.y = -1.32; armR.add(wristR);
  const head = new THREE.Group(); head.position.y = 3.56; root.add(head);
  const skull = new THREE.Mesh(headGeo(), skin); skull.castShadow = true; head.add(skull);
  const faceMat = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
  const decal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.487, 0.487, 0.8, 24, 1, true, -0.62, 1.24), faceMat);
  decal.rotation.y = 0; decal.position.y = -0.02; head.add(decal);
  // hair: smooth sculpted cap + fringe / ponytail / bun / cap
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.53, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM);
  cap.scale.set(1, 0.92, 1); cap.position.y = 0.14; cap.castShadow = true; head.add(cap);
  if (o.style === "sweep") {
    const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), hairM);
    fringe.scale.set(1.02, 0.42, 0.9); fringe.position.set(0.06, 0.34, 0.16); fringe.rotation.z = -0.12; fringe.castShadow = true; head.add(fringe);
  } else if (o.style === "pony") {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.62, 6, 14), hairM);
    tail.position.set(0, 0.05, -0.52); tail.rotation.x = 0.35; tail.castShadow = true; head.add(tail);
    const band = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), mat(0xffcf3f, 0.4));
    band.position.set(0, 0.42, -0.42); head.add(band);
  } else if (o.style === "bun") {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), hairM);
    bun.position.set(0, 0.52, -0.28); bun.castShadow = true; head.add(bun);
  } else {
    const brim = rbox(0.72, 0.08, 0.5, 0.04, mat(0x2e6fd8, 0.5)); brim.position.set(0, 0.3, 0.55); head.add(brim);
  }
  root.scale.setScalar(o.scale ?? 1);
  return { root, armL, armR, legL, legR, head, faceMat, wristR };
};

const poseWalk = (a: Avatar, phase: number, amp = 1, armRUp = 0) => {
  const s = Math.sin(phase);
  a.legL.rotation.x = s * 0.62 * amp; a.legR.rotation.x = -s * 0.62 * amp;
  a.armL.rotation.x = -s * 0.55 * amp;
  a.armR.rotation.x = lerp(s * 0.55 * amp, -2.95, armRUp);
  a.armR.rotation.z = lerp(0.08, -0.75, armRUp);
  a.armL.rotation.z = -0.08;
};

// ---------- balloon ----------
type Balloon = { group: THREE.Group; ball: THREE.Mesh; string: THREE.Mesh };
const makeBalloon = (color = 0xe63b3b): Balloon => {
  const group = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.0, emissive: 0x6e0d0d, emissiveIntensity: 0.55 }));
  ball.scale.set(1, 1.14, 1); ball.castShadow = true; group.add(ball);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 12), mat(color, 0.4));
  knot.rotation.x = Math.PI; knot.position.y = -1.18; group.add(knot);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 6), mat(0x4a4038, 0.8));
  string.castShadow = false;
  return { group, ball, string };
};
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
const tieBalloon = (b: Balloon, wrist: THREE.Object3D, radius: number, sway: number, lift: number) => {
  wrist.getWorldPosition(_v1);
  b.group.position.set(_v1.x + Math.sin(sway) * 0.35, _v1.y + lift + radius * 1.14, _v1.z + Math.cos(sway * 0.8) * 0.2);
  b.group.scale.setScalar(radius);
  _v2.copy(b.group.position); _v2.y -= radius * 1.22;
  const len = _v1.distanceTo(_v2);
  b.string.position.copy(_v1).add(_v2).multiplyScalar(0.5);
  b.string.scale.set(1, len, 1);
  b.string.quaternion.setFromUnitVectors(_up, _v2.sub(_v1).normalize());
};

// ---------- town ----------
const house = (wall: number, roof: number, w = 6, h = 5.2) => {
  const g = new THREE.Group();
  const body = box(w, h, 5.4, mat(wall, 0.8)); body.position.y = h / 2; g.add(body);
  const roofGeo = new THREE.CylinderGeometry(0.01, 1, 1, 4, 1);
  const rf = new THREE.Mesh(roofGeo, mat(roof, 0.75));
  rf.scale.set(w * 0.78, 2.2, 4.1); rf.rotation.y = Math.PI / 4; rf.position.y = h + 1.05;
  rf.castShadow = true; rf.receiveShadow = true; g.add(rf);
  const door = rbox(1.05, 2.1, 0.12, 0.05, mat(0x7a4a2b, 0.7)); door.position.set(-w / 4, 1.05, 2.74); g.add(door);
  for (const [x, y] of [[w / 4, 1.7], [-w / 4, 3.9], [w / 4, 3.9]] as const) {
    const frame = box(1.15, 1.3, 0.1, mat(0xffffff, 0.6)); frame.position.set(x, y, 2.73); g.add(frame);
    const glass = box(0.95, 1.1, 0.12, new THREE.MeshStandardMaterial({ color: 0x9fd4e8, roughness: 0.15, metalness: 0.3 }));
    glass.position.set(x, y, 2.74); g.add(glass);
  }
  return g;
};
const tree = (s = 1) => {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.2, 10), mat(0x7a4a2b, 0.85));
  trunk.position.y = 1.1; trunk.castShadow = true; g.add(trunk);
  for (const [x, y, z, r] of [[0, 3.3, 0, 1.55], [-0.9, 2.7, 0.3, 1.05], [0.9, 2.8, -0.3, 1.1]] as const) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), mat(0x4da653, 0.85));
    c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true; g.add(c);
  }
  g.scale.setScalar(s); return g;
};
const lamp = () => {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 4.6, 10), mat(0x3c4652, 0.5));
  pole.position.y = 2.3; pole.castShadow = true; g.add(pole);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffdf8a, emissiveIntensity: 0.55, roughness: 0.3 }));
  bulb.position.y = 4.75; g.add(bulb);
  return g;
};

type World = ReturnType<typeof buildWorld>;
const buildWorld = () => {
  const root = new THREE.Group();
  const faces: Record<Face, THREE.Texture> = { smile: faceTex("smile"), sad: faceTex("sad"), wow: faceTex("wow"), grin: faceTex("grin") };
  // ground: road along Z, sidewalks, lawns, park at far end
  const road = box(7, 0.1, 110, mat(0x4a4f57, 0.95)); road.position.set(0, -0.05, -12); root.add(road);
  for (let i = 0; i < 16; i++) {
    const dash = box(0.28, 0.03, 2.2, mat(0xf5f2e8, 0.8)); dash.position.set(0, 0.02, 26 - i * 6); root.add(dash);
  }
  for (const sx of [-1, 1]) {
    const walk = box(3.4, 0.22, 110, mat(0xcac2b4, 0.95)); walk.position.set(sx * 5.2, 0.06, -12); root.add(walk);
    const lawn = box(16, 0.08, 110, mat(0x69b45e, 0.95)); lawn.position.set(sx * 14.5, -0.02, -12); root.add(lawn);
  }
  const park = box(34, 0.12, 30, mat(0x5cab52, 0.95)); park.position.set(0, 0.0, -52); root.add(park);
  const path = box(3.2, 0.06, 28, mat(0xdcc9a3, 0.95)); path.position.set(2.5, 0.08, -50); root.add(path);
  // houses both sides
  const walls = [0xf6d8a8, 0xf2b8c6, 0xa8d8ea, 0xfdf3d8, 0xc3e6c0, 0xf6c89f];
  const roofs = [0xc4553b, 0x8a5a44, 0x4a6fa5, 0xb84a5e, 0x6b8f5e, 0xd97b3f];
  for (let i = 0; i < 7; i++) {
    for (const sx of [-1, 1]) {
      if (i === 2 && sx === 1) continue; // bakery spot
      const h = house(walls[(i + (sx > 0 ? 3 : 0)) % 6], roofs[(i * 2 + (sx > 0 ? 1 : 0)) % 6], 5.6 + (i % 3) * 0.5, 4.8 + (i % 2) * 0.9);
      h.position.set(sx * 11.5, 0, 22 - i * 10.5);
      h.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      root.add(h);
    }
  }
  // bakery with awning + sign
  const bakery = house(0xfff1d6, 0xc4553b, 6.4, 5.4);
  bakery.position.set(11.5, 0, 1); bakery.rotation.y = -Math.PI / 2; root.add(bakery);
  const awning = box(4.6, 0.14, 1.7, mat(0xe63b3b, 0.7));
  awning.position.set(8.2, 3.1, 1); awning.rotation.z = 0.28; root.add(awning);
  const signC = document.createElement("canvas"); signC.width = 512; signC.height = 128;
  const sg = signC.getContext("2d")!; sg.fillStyle = "#7a4a2b"; sg.fillRect(0, 0, 512, 128);
  sg.fillStyle = "#ffe9c4"; sg.font = "bold 64px sans-serif"; sg.textAlign = "center"; sg.fillText("ROTI  PAGI", 256, 86);
  const signTex = new THREE.CanvasTexture(signC); signTex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 4.2),
    [mat(0x7a4a2b), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.7 }), mat(0x7a4a2b), mat(0x7a4a2b), mat(0x7a4a2b), mat(0x7a4a2b)]);
  sign.position.set(8.35, 4.15, 1); sign.castShadow = true; root.add(sign);
  // trees + lamps along street, park trees
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) {
    const t = tree(0.9 + (i % 3) * 0.18); t.position.set(sx * 7.6, 0, 24 - i * 9); root.add(t);
    if (i % 2 === 0) { const l = lamp(); l.position.set(sx * 4.4, 0, 20 - i * 9); root.add(l); }
  }
  for (const [x, z, s] of [[-9, -46, 1.3], [10, -48, 1.15], [-6, -60, 1.45], [8, -62, 1.3], [-13, -55, 1.1]] as const) {
    const t = tree(s); t.position.set(x, 0, z); root.add(t);
  }
  // bench in park
  const bench = new THREE.Group();
  for (const dx of [-1.1, 1.1]) { const leg = box(0.16, 0.85, 0.8, mat(0x3c4652, 0.5)); leg.position.set(dx, 0.42, 0); bench.add(leg); }
  for (let i = 0; i < 3; i++) { const slat = box(2.9, 0.13, 0.3, mat(0xa06a3c, 0.8)); slat.position.set(0, 0.88, -0.32 + i * 0.32); bench.add(slat); }
  for (let i = 0; i < 2; i++) { const slat = box(2.9, 0.3, 0.12, mat(0xa06a3c, 0.8)); slat.position.set(0, 1.35 + i * 0.45, -0.48); bench.add(slat); }
  bench.position.set(2.5, 0.06, -46); bench.rotation.y = 0; root.add(bench);
  // parked car
  const car = new THREE.Group();
  const carBody = rbox(2.1, 0.85, 4.6, 0.28, mat(0x3f8fd2, 0.3)); carBody.position.y = 0.75; car.add(carBody);
  const cabin = rbox(1.85, 0.8, 2.3, 0.3, mat(0xbfe3f2, 0.15)); cabin.position.set(0, 1.5, -0.2); car.add(cabin);
  for (const [x, z] of [[-1.0, 1.5], [1.0, 1.5], [-1.0, -1.5], [1.0, -1.5]] as const) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20), mat(0x2b2b2b, 0.7));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.42, z); wheel.castShadow = true; car.add(wheel);
  }
  car.position.set(-2.4, 0, 14); root.add(car);
  // kite (diamond + tail)
  const kite = new THREE.Group();
  const kiteShape = new THREE.Shape();
  kiteShape.moveTo(0, 1.1); kiteShape.lineTo(0.75, 0.1); kiteShape.lineTo(0, -1.25); kiteShape.lineTo(-0.75, 0.1); kiteShape.closePath();
  const kiteMesh = new THREE.Mesh(new THREE.ShapeGeometry(kiteShape),
    new THREE.MeshStandardMaterial({ color: 0xffcf3f, side: THREE.DoubleSide, roughness: 0.6 }));
  kiteMesh.castShadow = true; kite.add(kiteMesh);
  const kiteStripe = new THREE.Mesh(new THREE.ShapeGeometry(kiteShape),
    new THREE.MeshStandardMaterial({ color: 0xe63b3b, side: THREE.DoubleSide, roughness: 0.6 }));
  kiteStripe.scale.set(0.55, 0.55, 1); kiteStripe.position.z = 0.01; kite.add(kiteStripe);
  const kiteString = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), mat(0x555555, 0.8));
  root.add(kite, kiteString);
  // clouds
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const cl = new THREE.Group();
    for (const [x, r] of [[0, 1.6], [-1.5, 1.1], [1.5, 1.2]] as const) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mat(0xffffff, 1));
      puff.position.x = x; puff.scale.y = 0.62; cl.add(puff);
    }
    cl.position.set(-22 + i * 7.5, 17 + (i % 3) * 3.2, -18 - (i % 4) * 13);
    root.add(cl); clouds.push(cl);
  }
  // cast
  const hero = makeAvatar({ skin: 0xf2c29b, shirt: 0x2e9e8f, pants: 0x35507a, hair: 0x3a2a20, style: "sweep" });
  const sister = makeAvatar({ skin: 0xf6cfa8, shirt: 0xf2a03d, pants: 0xe65e7a, hair: 0x4a2c1a, style: "pony", scale: 0.7 });
  const baker = makeAvatar({ skin: 0xd99e73, shirt: 0xffffff, pants: 0x8a5a44, hair: 0x222222, style: "bun" });
  const postman = makeAvatar({ skin: 0xb87a52, shirt: 0x2e6fd8, pants: 0x2b3a55, hair: 0x1c1c1c, style: "cap" });
  for (const a of [hero, sister, baker, postman]) root.add(a.root);
  const heroBalloon = makeBalloon(0xf04444);
  const bakerBalloon = makeBalloon(0xf04444);
  const postBalloons = [makeBalloon(0xf04444), makeBalloon(0xf04444), makeBalloon(0xf04444)];
  for (const b of [heroBalloon, bakerBalloon, ...postBalloons]) root.add(b.group, b.string);
  // lights
  const sun = new THREE.DirectionalLight(0xfff3dd, 3.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -26; sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 120;
  sun.shadow.bias = -0.0004;
  root.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x8a9a6a, 0.95); root.add(hemi);
  return { root, faces, hero, sister, baker, postman, heroBalloon, bakerBalloon, postBalloons, kite, kiteString, clouds, sun, hemi };
};

// ---------- story timeline (fractions of VO) ----------
// S1 0-.16 hook jalan | S2 .16-.34 tukang roti + pak pos | S3 .34-.52 balon membesar, terangkat
// S4 .52-.72 lari ke taman | S5 .72-.88 sampai, balon lepas | S6 .88-1 layangan senja
const DAY_SKY = new THREE.Color(0x8fd0f2), DUSK_SKY = new THREE.Color(0xef9a5f);
const DAY_SUN = new THREE.Color(0xfff3dd), DUSK_SUN = new THREE.Color(0xff9a4d);
const _sky = new THREE.Color();

const pose = (w: World, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => {
  const t = f / FPS, u = f / BALON_FRAMES;
  const { hero, sister, baker, postman } = w;
  const dusk = seg(u, 0.7, 0.95);
  _sky.copy(DAY_SKY).lerp(DUSK_SKY, dusk);
  scene.background = _sky;
  scene.fog = new THREE.Fog(_sky.getHex(), 70, 150);
  w.sun.color.copy(DAY_SUN).lerp(DUSK_SUN, dusk);
  w.sun.intensity = lerp(3.1, 2.5, dusk);
  w.hemi.intensity = lerp(0.95, 0.7, dusk);
  for (let i = 0; i < w.clouds.length; i++) w.clouds[i].position.x += 0; // static base
  w.clouds.forEach((c, i) => { c.position.x = -22 + i * 7.5 + Math.sin(t * 0.05 + i) * 1.2; });

  // defaults: baker at bakery, postman crossing, sister at bench
  baker.root.position.set(6.2, 0.17, 2.6); baker.root.rotation.y = -Math.PI / 2 + 0.3;
  poseWalk(baker, 0, 0, 0.55); baker.armL.rotation.x = -0.5;
  baker.faceMat.map = w.faces.smile;
  const postU = clamp01((u - 0.14) / 0.24);
  postman.root.position.set(lerp(-6.5, 6.5, postU), 0.17, -7);
  postman.root.rotation.y = Math.PI / 2;
  poseWalk(postman, t * 7, u > 0.14 && u < 0.4 ? 1 : 0, 0.8);
  postman.faceMat.map = w.faces.smile;
  sister.root.position.set(2.5, 0.72, -45.9); sister.root.rotation.y = -0.25;
  sister.legL.rotation.x = -0.95; sister.legR.rotation.x = -0.95 + Math.sin(t * 2.2) * 0.14;
  sister.armL.rotation.x = -0.35; sister.armR.rotation.x = -0.35; sister.armL.rotation.z = -0.1; sister.armR.rotation.z = 0.1;
  sister.head.rotation.x = u < 0.72 ? 0.22 : -0.08;
  sister.faceMat.map = u < 0.72 ? w.faces.sad : w.faces.grin;

  let balloonR = 1.5, balloonLift = 1.7, heroFace: Face = "smile";
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();

  if (u < 0.16) { // S1 hook: hero walks toward camera, big balloon proves the rule
    const p = u / 0.16;
    hero.root.position.set(5.2, 0.17 + Math.abs(Math.sin(t * 6.4)) * 0.07, lerp(16, 7, p));
    hero.root.rotation.y = Math.PI;
    poseWalk(hero, t * 6.4, 1, 0.85);
    balloonR = lerp(1.1, 1.35, p);
    camPos.set(1.6, 3.1, hero.root.position.z - 12.5);
    camTgt.set(4.7, 4.1, hero.root.position.z);
  } else if (u < 0.34) { // S2 everyday examples: baker small, postman three
    const p = (u - 0.16) / 0.18;
    hero.root.position.set(5.2, 0.17, 4.5); hero.root.rotation.y = Math.PI * 0.82;
    poseWalk(hero, 0, 0, 0.85); hero.head.rotation.y = Math.sin(t * 0.9) * 0.35;
    balloonR = 1.35;
    camPos.set(lerp(-4.5, -6.5, p), 3.7, lerp(11, 4.5, p));
    camTgt.set(lerp(6.2, 1.5, p), 3.2, lerp(1.5, -6.5, p));
  } else if (u < 0.52) { // S3 personal: balloon grows huge, lifts hero off ground
    const p = (u - 0.34) / 0.18;
    const lift = seg(p, 0.55, 1) * 1.15;
    hero.root.position.set(5.2, 0.17 + lift + Math.sin(t * 2.4) * 0.08 * seg(p, 0.55, 1), 4.5);
    hero.root.rotation.y = Math.PI + Math.sin(t * 1.6) * 0.16 * seg(p, 0.55, 1);
    poseWalk(hero, t * 5.2, seg(p, 0.55, 1) * 0.8, 1);
    hero.armL.rotation.x = lerp(-0.2, -2.2, seg(p, 0.55, 1));
    balloonR = lerp(1.35, 2.15, ss(p));
    balloonLift = lerp(1.7, 2.3, ss(p));
    heroFace = p > 0.4 ? "wow" : "sad";
    camPos.set(-1.8, lerp(3.2, 4.8, p), -6.5);
    camTgt.set(5.0, lerp(3.9, 5.4, p), 4.5);
  } else if (u < 0.72) { // S4 run to the park before sunset
    const p = (u - 0.52) / 0.2;
    const z = lerp(4.5, -40, ss(p));
    hero.root.position.set(lerp(5.2, 2.8, p), 0.17 + Math.abs(Math.sin(t * 11)) * 0.16, z);
    hero.root.rotation.y = Math.PI; hero.root.rotation.x = -0.14;
    poseWalk(hero, t * 11, 1.25, 0.9);
    balloonR = 2.15; balloonLift = 2.5;
    heroFace = "wow";
    camPos.set(hero.root.position.x - 10, 4.3, z + 8.5);
    camTgt.set(hero.root.position.x + 0.5, 4.4, z - 2);
  } else if (u < 0.88) { // S5 arrival: balloon shrinks and lets go
    const p = (u - 0.72) / 0.16;
    hero.root.rotation.x = 0;
    hero.root.position.set(lerp(2.8, 4.6, ss(p)), 0.1, lerp(-40, -43.6, ss(p)));
    hero.root.rotation.y = lerp(Math.PI, -0.25, seg(p, 0.25, 0.7));
    poseWalk(hero, t * 6.4, p < 0.45 ? 0.9 : 0, p < 0.55 ? 0.9 : 0.25);
    if (p >= 0.45) { hero.armL.rotation.x = -0.4; hero.armR.rotation.x = -0.4; }
    balloonR = lerp(2.15, 0.55, seg(p, 0.4, 0.85));
    balloonLift = lerp(2.5, 9.5, seg(p, 0.55, 1));
    heroFace = p > 0.45 ? "grin" : "smile";
    sister.head.rotation.x = -0.15;
    camPos.set(-3.2, 3.2, -36.5);
    camTgt.set(3.6, 3.2, -44.5);
  } else { // S6 payoff: kite at sunset, wide pull-back
    const p = (u - 0.88) / 0.12;
    hero.root.position.set(4.6, 0.1, -43.6); hero.root.rotation.y = Math.PI * 0.92; hero.root.rotation.x = 0;
    poseWalk(hero, 0, 0, 0);
    hero.armR.rotation.x = -1.9; hero.armL.rotation.x = -0.3;
    hero.head.rotation.x = -0.32;
    sister.root.position.set(2.5, 0.1, -43.9); sister.root.rotation.y = Math.PI * 0.95;
    sister.legL.rotation.x = 0; sister.legR.rotation.x = 0;
    sister.armL.rotation.x = -2.3 + Math.sin(t * 3) * 0.25; sister.armR.rotation.x = -2.3 - Math.sin(t * 3) * 0.25;
    sister.head.rotation.x = -0.35;
    balloonR = 0.55; balloonLift = lerp(9.5, 17, p);
    heroFace = "grin";
    camPos.set(lerp(-3.2, -7.0, ss(p)), lerp(3.2, 5.6, ss(p)), lerp(-36.5, -33.5, ss(p)));
    camTgt.set(lerp(3.6, 4.5, ss(p)), lerp(3.2, 6.8, ss(p)), lerp(-44.5, -52, ss(p)));
  }
  hero.faceMat.map = w.faces[heroFace]; hero.faceMat.needsUpdate = true;
  hero.head.rotation.z = Math.sin(t * 1.3) * 0.04;
  // kite: in sister's lap early, flying in S6
  const fly = seg(u, 0.86, 0.93);
  const kx = lerp(1.1, 7.5 + Math.sin(t * 0.9) * 1.6, fly);
  const ky = lerp(1.35, 13.5 + Math.sin(t * 1.4) * 0.8, fly);
  const kz = lerp(-45.0, -56, fly);
  w.kite.position.set(kx, ky, kz);
  w.kite.rotation.set(Math.sin(t * 1.7) * 0.18, 0.5, Math.sin(t * 1.2) * 0.3);
  w.kite.scale.setScalar(lerp(0.8, 1.5, fly));
  _v1.set(4.6, 2.6, -43.6); _v2.set(kx, ky - 1.2, kz);
  const kLen = _v1.distanceTo(_v2);
  w.kiteString.position.copy(_v1).add(_v2).multiplyScalar(0.5);
  w.kiteString.scale.set(1, kLen, 1);
  w.kiteString.quaternion.setFromUnitVectors(_up, _v2.sub(_v1).normalize());
  w.kiteString.visible = fly > 0.02;
  // balloons tied after roots posed (world matrices)
  w.root.updateMatrixWorld(true);
  tieBalloon(w.heroBalloon, hero.wristR, balloonR, t * 1.1, balloonLift);
  tieBalloon(w.bakerBalloon, baker.wristR, 0.34, t * 1.7, 1.15);
  w.postBalloons.forEach((b, i) => tieBalloon(b, postman.wristR, 0.5 + i * 0.14, t * 1.3 + i * 2.1, 1.5 + i * 0.55));
  // sun follows action for tight shadows
  w.sun.position.set(camTgt.x + lerp(18, -22, dusk), lerp(30, 13, dusk), camTgt.z + 16);
  w.sun.target.position.copy(camTgt);
  cam.position.copy(camPos);
  cam.lookAt(camTgt);
};

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(buildWorld, []);
  pose(world, f, camera as THREE.PerspectiveCamera, scene);
  return <primitive object={world.root} dispose={null} />;
};

export const BalonShort: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#8fd0f2" }}>
    <ThreeCanvas width={1080} height={1920} shadows
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 42, near: 0.2, far: 260, position: [2, 3, 8] }}
      onCreated={(s) => {
        s.gl.toneMapping = THREE.ACESFilmicToneMapping;
        s.gl.toneMappingExposure = 1.12;
        s.gl.shadowMap.type = THREE.PCFSoftShadowMap;
        s.gl.outputColorSpace = THREE.SRGBColorSpace;
      }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
