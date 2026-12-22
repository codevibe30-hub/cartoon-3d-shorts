// "Di dunia ini, setiap kebohongan membuat satu blok tanah hilang."
// Video uji bikinan sendiri, gaya blocky cuboid (kepala kubus), tanpa aset/logo
// Minecraft asli. Satu aturan aneh + twist ibu. 1290 frame @30fps = 43 dtk,
// narasi TTS Indonesia 42,3 dtk. Deterministik per frame.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";

export const BLOK_FRAMES = 1290;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (f: number, a: number, b: number) => {
  const t = clamp01((f - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---- lubang lantai kamar: [x, z, frame jatuh, frame kembali] ----
const HOLES: [number, number, number, number][] = [
  [0, 0, 95, 900],
  [-2, 0, 255, 940],
  [2, -1, 405, 980],
  [-1, 1, 490, 860],
  [1, 1, 520, 880],
  [-3, -1, 550, 920],
  [3, 0, 580, 960],
  [0, -2, 605, 1000],
  [-2, 2, 630, 1020],
  [2, 2, 655, 1040],
  [1, -2, 675, 1060],
];
const holeAt = (x: number, z: number) => HOLES.find((h) => h[0] === x && h[1] === z);

// lorong (kamar ibu di kanan): lubang permanen buat twist
const HALL_HOLES = new Set(["6,0", "7,-1", "7,1", "8,0", "6,-2", "8,2", "9,-1"]);

const Box: React.FC<{
  p: [number, number, number];
  s: [number, number, number];
  c: string;
  r?: [number, number, number];
  rough?: number;
}> = ({ p, s, c, r, rough = 0.9 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);

// satu blok lantai: permukaan hijau toska + badan cokelat (gaya sendiri)
const FloorBlock: React.FC<{ x: number; z: number; f: number }> = ({ x, z, f }) => {
  const hole = holeAt(x, z);
  let y = -0.5;
  let rot = 0;
  if (hole) {
    const [, , drop, back] = hole;
    const shake = f > drop - 18 && f < drop ? Math.sin(f * 1.7) * 0.03 : 0;
    const falling = seg(f, drop, drop + 26);
    const returning = seg(f, back, back + 30);
    y = -0.5 - falling * 4.5 * (1 - returning) + shake;
    rot = falling * (1 - returning) * 0.7;
    if (falling >= 1 && returning <= 0) return null;
  }
  const checker = (x + z) % 2 === 0;
  return (
    <group position={[x, y, z]} rotation={[rot, 0, rot * 0.6]}>
      <Box p={[0, 0, 0]} s={[0.98, 1, 0.98]} c={checker ? "#8a5a33" : "#7c4f2b"} />
      <Box p={[0, 0.42, 0]} s={[0.99, 0.18, 0.99]} c={checker ? "#3fae6a" : "#35985c"} />
    </group>
  );
};

const Floor: React.FC<{ f: number }> = ({ f }) => {
  const blocks = [];
  for (let x = -4; x <= 4; x++)
    for (let z = -3; z <= 3; z++) blocks.push(<FloorBlock key={`${x},${z}`} x={x} z={z} f={f} />);
  // lantai lorong kanan (x 5..9), lubang permanen
  for (let x = 5; x <= 9; x++)
    for (let z = -3; z <= 3; z++) {
      if (HALL_HOLES.has(`${x},${z}`)) continue;
      const checker = (x + z) % 2 === 0;
      blocks.push(
        <group key={`h${x},${z}`} position={[x, -0.5, z]}>
          <Box p={[0, 0, 0]} s={[0.98, 1, 0.98]} c={checker ? "#96683c" : "#87592f"} />
          <Box p={[0, 0.42, 0]} s={[0.99, 0.18, 0.99]} c={checker ? "#c98f4e" : "#ba7f40"} />
        </group>,
      );
    }
  return <>{blocks}</>;
};

// karakter cuboid: kepala kubus, badan/lengan/kaki balok, engsel bahu+pinggul
const Character: React.FC<{
  f: number;
  pos: [number, number, number];
  faceY: number;
  scale: number;
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  mood: "normal" | "shock" | "sad" | "laugh" | "talk";
  walkPhase: number; // 0 diam, >0 fase jalan/lompat
  bun?: boolean;
}> = ({ f, pos, faceY, scale, skin, hair, shirt, pants, mood, walkPhase, bun }) => {
  const swing = walkPhase > 0 ? Math.sin(walkPhase) * 0.7 : Math.sin(f * 0.05) * 0.05;
  const laughShake = mood === "laugh" ? Math.abs(Math.sin(f * 0.55)) * 0.06 : 0;
  const headTilt = mood === "laugh" ? Math.sin(f * 0.55) * 0.14 : mood === "sad" ? 0.22 : 0;
  const browY = mood === "shock" ? 0.1 : mood === "sad" ? -0.02 : 0.05;
  const mouthH = mood === "shock" ? 0.13 : mood === "talk" ? 0.05 + Math.abs(Math.sin(f * 0.9)) * 0.07 : mood === "laugh" ? 0.11 : 0.035;
  const mouthW = mood === "laugh" ? 0.26 : mood === "sad" ? 0.13 : 0.16;
  return (
    <group position={[pos[0], pos[1] + laughShake, pos[2]]} rotation={[0, faceY, 0]} scale={scale}>
      {/* kaki */}
      <group position={[-0.14, 0.55, 0]} rotation={[swing, 0, 0]}>
        <Box p={[0, -0.27, 0]} s={[0.22, 0.55, 0.24]} c={pants} />
        <Box p={[0, -0.52, 0.05]} s={[0.24, 0.1, 0.34]} c="#333a45" />
      </group>
      <group position={[0.14, 0.55, 0]} rotation={[-swing, 0, 0]}>
        <Box p={[0, -0.27, 0]} s={[0.22, 0.55, 0.24]} c={pants} />
        <Box p={[0, -0.52, 0.05]} s={[0.24, 0.1, 0.34]} c="#333a45" />
      </group>
      {/* badan */}
      <Box p={[0, 0.88, 0]} s={[0.58, 0.66, 0.32]} c={shirt} />
      <Box p={[0, 0.62, 0.17]} s={[0.4, 0.1, 0.02]} c="#ffffff" />
      {/* lengan */}
      <group position={[-0.38, 1.14, 0]} rotation={[-swing, 0, mood === "shock" ? 2.4 : 0.08]}>
        <Box p={[0, -0.26, 0]} s={[0.18, 0.55, 0.2]} c={shirt} />
        <Box p={[0, -0.58, 0]} s={[0.17, 0.14, 0.18]} c={skin} />
      </group>
      <group position={[0.38, 1.14, 0]} rotation={[swing, 0, mood === "shock" ? -2.4 : -0.08]}>
        <Box p={[0, -0.26, 0]} s={[0.18, 0.55, 0.2]} c={shirt} />
        <Box p={[0, -0.58, 0]} s={[0.17, 0.14, 0.18]} c={skin} />
      </group>
      {/* kepala kubus */}
      <group position={[0, 1.5, 0]} rotation={[headTilt, Math.sin(f * 0.03) * 0.06, 0]}>
        <Box p={[0, 0, 0]} s={[0.56, 0.56, 0.56]} c={skin} />
        <Box p={[0, 0.3, -0.02]} s={[0.6, 0.16, 0.6]} c={hair} />
        <Box p={[0, 0.12, -0.26]} s={[0.6, 0.34, 0.1]} c={hair} />
        {bun && <Box p={[0, 0.48, -0.12]} s={[0.26, 0.24, 0.26]} c={hair} />}
        {/* wajah di sisi +z */}
        <Box p={[-0.14, 0.03, 0.29]} s={[0.09, mood === "laugh" ? 0.04 : 0.13, 0.02]} c="#20242c" />
        <Box p={[0.14, 0.03, 0.29]} s={[0.09, mood === "laugh" ? 0.04 : 0.13, 0.02]} c="#20242c" />
        <Box p={[-0.14, 0.03 + browY + 0.08, 0.29]} s={[0.13, 0.035, 0.02]} c={hair} r={[0, 0, mood === "sad" ? -0.4 : 0.1]} />
        <Box p={[0.14, 0.03 + browY + 0.08, 0.29]} s={[0.13, 0.035, 0.02]} c={hair} r={[0, 0, mood === "sad" ? 0.4 : -0.1]} />
        <Box p={[0, -0.16, 0.29]} s={[mouthW, mouthH, 0.02]} c={mood === "laugh" ? "#7a2e2e" : "#20242c"} />
        <Box p={[-0.21, -0.1, 0.29]} s={[0.09, 0.06, 0.02]} c="#f2a18c" />
        <Box p={[0.21, -0.1, 0.29]} s={[0.09, 0.06, 0.02]} c="#f2a18c" />
      </group>
    </group>
  );
};

// waypoint gerak: [frame, x, z] — lompat parabola antar titik
const pathAt = (f: number, pts: [number, number, number][]) => {
  if (f <= pts[0][0]) return { x: pts[0][1], z: pts[0][2], y: 0, moving: 0 };
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [f0, x0, z0] = pts[i - 1];
      const [f1, x1, z1] = pts[i];
      const t = clamp01((f - f0) / Math.max(1, f1 - f0));
      const dist = Math.hypot(x1 - x0, z1 - z0);
      const hop = dist > 0.05 ? Math.sin(t * Math.PI) * Math.min(0.55, 0.2 + dist * 0.18) : 0;
      return { x: lerp(x0, x1, t), z: lerp(z0, z1, t), y: hop, moving: dist > 0.05 && t > 0 && t < 1 ? f * 0.45 : 0 };
    }
  }
  const last = pts[pts.length - 1];
  return { x: last[1], z: last[2], y: 0, moving: 0 };
};

const KID_PATH: [number, number, number][] = [
  [0, 0, 0], [80, 0, 0], [115, 1, 0], [170, -1, 0], [230, -2, 1], [285, -1, 0],
  [340, 1, -1], [420, 2, 0], [470, 0, 1], [540, -2, 1], [610, 0, 2], [680, 2, 1],
  [740, 3, 1], [800, 2, 1], [850, 1, 0], [1080, 1, 0], [1140, 2, 0], [1200, 3.4, 0], [1290, 3.4, 0],
];
const MOM_PATH: [number, number, number][] = [
  [0, 8, 0], [700, 8, 0], [790, 4.6, 0], [850, 2.6, 0], [1080, 2.6, 0],
  [1140, 4.6, 0], [1185, 5.6, 0], [1220, 6.6, -1], [1255, 7.6, 0], [1290, 8.4, 0],
];

const Room: React.FC<{ f: number }> = ({ f }) => {
  const potTip = seg(f, 360, 385);
  const night = seg(f, 800, 880) * (1 - seg(f, 1100, 1180));
  const doorOpen = seg(f, 740, 800) + seg(f, 1120, 1160) * 0; // tetap terbuka
  return (
    <group>
      <Floor f={f} />
      {/* dinding belakang + kiri (depan terbuka buat kamera) */}
      <Box p={[0, 2, -3.75]} s={[9.5, 5, 0.5]} c="#f3e2c7" />
      <Box p={[-4.75, 2, 0]} s={[0.5, 5, 8]} c="#ecd7b8" />
      <Box p={[4.75, 2, -2.4]} s={[0.5, 5, 2.6]} c="#ecd7b8" />
      <Box p={[4.75, 2, 2.4]} s={[0.5, 5, 2.6]} c="#ecd7b8" />
      <Box p={[4.75, 3.6, 0]} s={[0.5, 1.8, 2.2]} c="#ecd7b8" />
      {/* jendela + langit kubus */}
      <Box p={[-2, 2.7, -3.45]} s={[2.2, 1.8, 0.12]} c={night > 0.5 ? "#2b3a67" : "#8fd3f4"} />
      <Box p={[-2.6, 3.1, -3.38]} s={[0.5, 0.5, 0.06]} c={night > 0.5 ? "#f5f0d8" : "#ffd94d"} />
      <Box p={[-1.5, 2.5, -3.38]} s={[0.8, 0.3, 0.06]} c="#ffffff" />
      <Box p={[-2, 2.7, -3.36]} s={[0.1, 1.8, 0.06]} c="#8a5a33" />
      <Box p={[-2, 2.7, -3.36]} s={[2.2, 0.1, 0.06]} c="#8a5a33" />
      {/* poster blok */}
      <Box p={[1.8, 3, -3.45]} s={[1.3, 1.6, 0.08]} c="#ff8a5c" />
      <Box p={[1.8, 3.15, -3.4]} s={[0.7, 0.7, 0.06]} c="#ffe29a" />
      <Box p={[1.8, 2.55, -3.4]} s={[0.9, 0.25, 0.06]} c="#3fae6a" />
      {/* kasur */}
      <Box p={[-3.2, 0.25, -2.2]} s={[2.2, 0.5, 1.4]} c="#5b8def" />
      <Box p={[-3.2, 0.55, -2.2]} s={[2.2, 0.14, 1.4]} c="#dbeafe" />
      <Box p={[-3.9, 0.7, -2.2]} s={[0.7, 0.22, 0.9]} c="#ffffff" />
      <Box p={[-4.25, 0.8, -2.2]} s={[0.18, 1.6, 1.4]} c="#8a5a33" />
      {/* meja + buku PR */}
      <Box p={[-2.6, 0.75, 1.6]} s={[1.8, 0.14, 1]} c="#a06a3b" />
      {[[-3.35, 1.25], [-1.85, 1.25], [-3.35, 1.95], [-1.85, 1.95]].map(([x, z], i) => (
        <Box key={i} p={[x, 0.37, z]} s={[0.14, 0.75, 0.14]} c="#7c4f2b" />
      ))}
      <Box p={[-2.7, 0.88, 1.6]} s={[0.7, 0.1, 0.5]} c="#e74c3c" r={[0, 0.3, 0]} />
      <Box p={[-2.7, 0.94, 1.6]} s={[0.62, 0.04, 0.44]} c="#ffffff" r={[0, 0.3, 0]} />
      {/* lampu malam */}
      <Box p={[3.6, 0.5, -2.6]} s={[0.16, 1, 0.16]} c="#555f6e" />
      <Box p={[3.6, 1.2, -2.6]} s={[0.55, 0.45, 0.55]} c={night > 0.3 ? "#ffd94d" : "#f3e2c7"} />
      {/* pot tanaman (tumbang di beat kucing) */}
      <group position={[2.6, 0, -2.2]} rotation={[0, 0, potTip * 1.45]}>
        <Box p={[0, 0.28, 0]} s={[0.55, 0.55, 0.55]} c="#c65b39" />
        <Box p={[0, 0.85, 0]} s={[0.16, 0.6, 0.16]} c="#2e7d4f" />
        <Box p={[0, 1.3, 0]} s={[0.7, 0.55, 0.7]} c="#3fae6a" />
        <Box p={[0.3, 1.05, 0.2]} s={[0.4, 0.4, 0.4]} c="#35985c" />
      </group>
      {/* kucing blocky */}
      <group position={[1.7 + Math.sin(f * 0.04) * 0.15, 0, -1.7]} rotation={[0, -0.5, 0]}>
        <Box p={[0, 0.28, 0]} s={[0.55, 0.34, 0.34]} c="#f0a04b" />
        <Box p={[0.38, 0.45, 0]} s={[0.34, 0.34, 0.34]} c="#f0a04b" />
        <Box p={[0.3, 0.68, -0.1]} s={[0.1, 0.14, 0.1]} c="#f0a04b" />
        <Box p={[0.3, 0.68, 0.1]} s={[0.1, 0.14, 0.1]} c="#f0a04b" />
        <Box p={[0.56, 0.48, -0.08]} s={[0.03, 0.07, 0.07]} c="#20242c" />
        <Box p={[0.56, 0.48, 0.08]} s={[0.03, 0.07, 0.07]} c="#20242c" />
        <group position={[-0.3, 0.42, 0]} rotation={[0, 0, 0.7 + Math.sin(f * 0.18) * 0.3]}>
          <Box p={[-0.2, 0, 0]} s={[0.42, 0.1, 0.1]} c="#f0a04b" />
        </group>
        {[[-0.18, -0.1], [0.18, -0.1], [-0.18, 0.1], [0.18, 0.1]].map(([x, z], i) => (
          <Box key={i} p={[x, 0.08, z]} s={[0.11, 0.17, 0.11]} c="#e08a35" />
        ))}
      </group>
      {/* pintu kanan */}
      <group position={[4.55, 0, -1.05]} rotation={[0, -doorOpen * 1.9, 0]}>
        <Box p={[0, 1.35, 0.55]} s={[0.12, 2.7, 1.1]} c="#a06a3b" />
        <Box p={[-0.1, 1.35, 0.95]} s={[0.1, 0.12, 0.12]} c="#ffd94d" />
      </group>
      {/* dinding lorong belakang */}
      <Box p={[7.5, 2, -3.75]} s={[5.5, 5, 0.5]} c="#e8d3ae" />
      <Box p={[7.5, 2.9, -3.45]} s={[1.6, 1.2, 0.08]} c="#7fb6d9" />
      <Box p={[7.5, 2.9, -3.4]} s={[0.6, 0.6, 0.06]} c="#ffffff" />
      {/* partikel tanda tanya kubus saat blok jatuh */}
      {HOLES.map(([x, z, drop], i) => {
        const t = seg(f, drop, drop + 40);
        if (t <= 0 || t >= 1) return null;
        return (
          <Box key={i} p={[x, 0.4 + t * 1.6, z]} s={[0.22, 0.22, 0.22]} c="#ffd94d" r={[t * 3, t * 4, 0]} />
        );
      })}
    </group>
  );
};

const CameraRig: React.FC<{ f: number }> = ({ f }) => {
  const camera = useThree((s) => s.camera);
  // keyframe kamera: [frame, pos, target]
  const keys: [number, [number, number, number], [number, number, number]][] = [
    [0, [0.6, 2.6, 9.5], [0, 1.1, 0]],
    [150, [-0.6, 2.4, 8.6], [-0.8, 1, 0.3]],
    [300, [1.2, 2.5, 8.8], [1.2, 1, -0.8]],
    [480, [0, 4.6, 10.5], [0, 0.4, 0]],
    [700, [1.4, 3, 9.2], [1.6, 1, 0.4]],
    [860, [0.4, 2.3, 8.2], [1.7, 1.1, 0]],
    [1080, [0.8, 2.5, 8.8], [1.8, 1.1, 0]],
    [1180, [3.2, 2.8, 9.6], [5.2, 0.9, 0]],
    [1290, [4.4, 3.1, 10.2], [6.4, 0.8, 0]],
  ];
  let pos = keys[0][1];
  let tgt = keys[0][2];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const t = seg(f, keys[i - 1][0], keys[i][0]);
      pos = [0, 1, 2].map((j) => lerp(keys[i - 1][1][j], keys[i][1][j], t)) as [number, number, number];
      tgt = [0, 1, 2].map((j) => lerp(keys[i - 1][2][j], keys[i][2][j], t)) as [number, number, number];
      break;
    }
    pos = keys[i][1];
    tgt = keys[i][2];
  }
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(tgt[0], tgt[1], tgt[2]);
  return null;
};

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const kid = pathAt(f, KID_PATH);
  const mom = pathAt(f, MOM_PATH);
  const kidMood =
    f < 95 ? "talk" : f < 150 ? "shock" : f < 700 ? "talk" : f < 850 ? "sad" : f < 1080 ? "talk" : "laugh";
  const momMood = f < 850 ? "normal" : f < 1080 ? "normal" : "laugh";
  const night = seg(f, 800, 880) * (1 - seg(f, 1100, 1180));
  return (
    <>
      <color attach="background" args={[night > 0.5 ? "#1d2748" : "#aee3f7"]} />
      <ambientLight intensity={lerp(0.85, 0.45, night)} />
      <directionalLight
        position={[6, 10, 7]}
        intensity={lerp(1.6, 0.55, night)}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={11}
        shadow-camera-top={9}
        shadow-camera-bottom={-6}
      />
      {night > 0.1 && <pointLight position={[3.6, 1.5, -2.6]} intensity={night * 14} color="#ffca66" distance={9} />}
      <CameraRig f={f} />
      <Room f={f} />
      <Character
        f={f}
        pos={[kid.x, kid.y, kid.z]}
        faceY={f > 1140 ? 0.7 : 0.15}
        scale={0.92}
        skin="#f2c49b"
        hair="#3a2a1e"
        shirt="#14b8a6"
        pants="#3b5bdb"
        mood={kidMood as never}
        walkPhase={kid.moving}
      />
      <Character
        f={f}
        pos={[mom.x, mom.y, mom.z]}
        faceY={f > 1120 ? 0.5 : -0.35}
        scale={1.12}
        skin="#e8b48c"
        hair="#241a12"
        shirt="#e8590c"
        pants="#7048e8"
        mood={momMood as never}
        walkPhase={mom.moving}
        bun
      />
    </>
  );
};

export const BlokShort: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#aee3f7" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 42, near: 0.1, far: 100, position: [0.6, 2.6, 9.5] }}>
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
