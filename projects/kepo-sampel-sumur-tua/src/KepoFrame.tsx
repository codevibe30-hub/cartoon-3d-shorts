import React from "react";
import {
  AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import timing from "./timing.json";

// Sampel gaya Kepo Nalar: siluet minimalis, hook larangan, eskalasi ketukan,
// ekor fakta + logika. Cerita 100% orisinal.
const SUBS = [
  "Di kampung ini ada satu larangan yang tidak pernah ditulis di mana pun. Kalau tengah malam ada ketukan dari arah sumur tua, jangan pernah dijawab.",
  "Raka pulang ke rumah neneknya setelah sepuluh tahun merantau. Sumur di belakang rumah itu sudah ditutup papan sejak dia kecil.",
  "Malam pertama, jam dua belas lewat tujuh. Tok. Tok. Tok. Tiga ketukan pelan dari arah sumur.",
  "Malam kedua, ketukan itu datang lagi. Lebih keras. Lebih dekat. Seolah yang mengetuk sudah berdiri di tanah.",
  "Malam ketiga, Raka tidak tidur. Kali ini ketukannya bukan dari sumur. Tok. Tok. Tok. Dari dinding kamarnya sendiri.",
  "Dia tidak menjawab. Tidak membuka jendela. Saat subuh, di tanah basah depan jendelanya hanya ada jejak kaki yang mengarah kembali ke sumur.",
  "Faktanya, sumur tua yang lama tertutup bisa menyimpan gas berbahaya. Suara air tanah dan kayu lapuk juga bisa terdengar seperti ketukan.",
  "Logikanya sederhana. Orang tua dulu membuat larangan agar anak-anak menjauh dari sumur. Karena yang berbahaya bukan yang mengetuk, tapi yang membuatmu mendekat.",
];

const INK = "#0d1219";
const INK2 = "#1a2230";

const Trees: React.FC<{ y: number; color: string; seed: number }> = ({ y, color, seed }) => {
  const trees = Array.from({ length: 26 }, (_, i) => {
    const x = i * 78 + ((seed * (i + 3)) % 37);
    const h = 130 + ((seed * (i + 7)) % 120);
    return (
      <g key={i} fill={color}>
        <rect x={x + 16} y={y - h * 0.35} width={7} height={h * 0.35} />
        <ellipse cx={x + 20} cy={y - h * 0.62} rx={34 + (i % 4) * 7} ry={h * 0.42} />
      </g>
    );
  });
  return <>{trees}</>;
};

const Well: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK} stroke="#3d4c66" strokeWidth={2}>
    <rect x={-150} y={-330} width={26} height={330} />
    <rect x={124} y={-330} width={26} height={330} />
    <polygon points="-210,-320 0,-430 210,-320 170,-300 0,-392 -170,-300" />
    <rect x={-130} y={-318} width={260} height={20} />
    <rect x={-4} y={-300} width={8} height={150} />
    <polygon points="-34,-150 34,-150 24,-92 -24,-92" />
    <path d="M-170 0 L-150 -120 Q0 -158 150 -120 L170 0 Z" />
    <ellipse cx={0} cy={-122} rx={150} ry={26} fill="#000" />
    <rect x={-165} y={-128} width={330} height={16} transform="rotate(-3)" fill={INK2} />
    <rect x={-160} y={-104} width={320} height={14} transform="rotate(2)" fill={INK2} />
  </g>
);

const House: React.FC<{ x: number; y: number; s: number; lit: boolean }> = ({ x, y, s, lit }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g fill={INK} stroke="#3d4c66" strokeWidth={2}>
      <polygon points="-330,-250 0,-420 330,-250 270,-228 0,-372 -270,-228" />
      <rect x={-260} y={-240} width={520} height={240} />
      <rect x={-300} y={-16} width={600} height={16} />
    </g>
    <rect x={-170} y={-180} width={110} height={140} fill={lit ? "#e8a33d" : "#131a22"} opacity={lit ? 0.92 : 1} />
    <rect x={60} y={-190} width={130} height={190} fill="#0a0e13" />
    <g stroke={INK} strokeWidth={8}>
      <line x1={-115} y1={-180} x2={-115} y2={-40} />
      <line x1={-170} y1={-110} x2={-60} y2={-110} />
    </g>
  </g>
);

const Figure: React.FC<{ x: number; y: number; s: number; flip?: boolean }> = ({ x, y, s, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={INK} stroke="#3d4c66" strokeWidth={2}>
    <circle cx={0} cy={-468} r={42} />
    <path d="M-34 -428 Q0 -446 34 -428 L46 -250 L30 -246 L26 -120 L40 0 L8 0 L0 -150 L-8 0 L-40 0 L-26 -120 L-30 -246 L-46 -250 Z" />
    <path d="M-40 -410 L-96 -250 L-72 -238 L-30 -330 Z" />
    <path d="M40 -410 L92 -268 L68 -254 L30 -330 Z" />
  </g>
);

const Footprints: React.FC = () => (
  <g fill="#000" opacity={0.55}>
    {Array.from({ length: 7 }, (_, i) => (
      <ellipse key={i} cx={760 + i * 95} cy={952 - i * 16 + (i % 2) * 26}
        rx={17} ry={30} transform={`rotate(${18 + (i % 2) * 14} ${760 + i * 95} ${952 - i * 16})`} />
    ))}
  </g>
);

const HandShadow: React.FC<{ opacity: number }> = ({ opacity }) => (
  <g fill="#000" opacity={opacity} transform="translate(1180 560)">
    <path d="M0 260 L26 40 Q30 -6 52 -4 Q70 -2 66 44 L74 -70 Q78 -112 100 -108 Q120 -104 112 -58 L128 -86 Q140 -122 160 -110 Q178 -98 158 -52 L186 -66 Q214 -84 222 -60 Q228 -38 196 -14 L250 6 Q282 20 268 44 Q256 62 214 52 L120 96 L96 260 Z" />
  </g>
);

export const KepoFrame: React.FC = () => {
  const frame = useCurrentFrame();
  useVideoConfig();
  const scenes = timing.scenes;
  let idx = scenes.findIndex((s) => frame >= s.start && frame < s.end);
  if (idx < 0) idx = scenes.length - 1;
  const sc = scenes[idx];
  const local = frame - sc.start;
  const len = sc.end - sc.start;
  const p = local / len;
  const zoom = interpolate(p, [0, 1], [1.0, 1.07]);
  const fadeIn = interpolate(local, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const fogX = interpolate(frame % 900, [0, 900], [-260, 260]);
  const flicker = 0.82 + 0.18 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
  const dawn = idx === 5 ? interpolate(p, [0.35, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;

  const skyTop = dawn > 0 ? "#2b3550" : "#0a0f1c";
  const skyBot = dawn > 0 ? "#a06a42" : "#5c4230";

  return (
    <AbsoluteFill style={{ background: "#05070b", fontFamily: "Nunito, sans-serif" }}>
      <style>{`@font-face{font-family:Nunito;src:url(${staticFile("fonts/Nunito.ttf")});}`}</style>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, opacity: fadeIn }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyTop} />
              <stop offset="62%" stopColor="#262b3d" />
              <stop offset="100%" stopColor={skyBot} />
            </linearGradient>
            <radialGradient id="vig" cx="50%" cy="46%" r="75%">
              <stop offset="55%" stopColor="#000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000" stopOpacity="0.72" />
            </radialGradient>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffb347" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffb347" stopOpacity="0" />
            </radialGradient>
            <filter id="soft"><feGaussianBlur stdDeviation="26" /></filter>
          </defs>
          <rect width={1920} height={1080} fill="url(#sky)" />
          {Array.from({ length: 70 }, (_, i) => (
            <circle key={i} cx={(i * 173) % 1920} cy={(i * 97) % 430} r={i % 5 === 0 ? 2.4 : 1.3}
              fill="#dfe8ff" opacity={0.25 + (i % 4) * 0.14} />
          ))}
          <circle cx={1610} cy={168} r={74} fill="#e9e4d2" opacity={0.92} />
          <circle cx={1578} cy={146} r={66} fill={skyTop} opacity={0.55} />
          <path d="M0 640 Q420 540 900 612 T1920 590 L1920 1080 L0 1080 Z" fill="#1a2231" />
          <Trees y={700} color="#141b28" seed={13} />
          <path d="M0 800 Q560 730 1180 788 T1920 770 L1920 1080 L0 1080 Z" fill="#0b0f16" />
          <Trees y={905} color="#070a0f" seed={29} />

          {idx === 0 && (<><Well x={1030} y={960} s={1.5} /><Figure x={540} y={960} s={1.08} /></>)}
          {idx === 1 && (<><House x={640} y={920} s={1.05} lit /><Well x={1500} y={935} s={0.8} /><Figure x={1080} y={940} s={0.9} /></>)}
          {idx === 2 && (<><House x={430} y={925} s={0.95} lit /><Well x={1330} y={960} s={1.3} /></>)}
          {idx === 3 && (<><House x={400} y={925} s={0.9} lit /><Well x={1260} y={970} s={1.6} /><Figure x={730} y={965} s={1.1} /></>)}
          {idx === 4 && (<><House x={900} y={960} s={1.5} lit /><HandShadow opacity={interpolate(p, [0.45, 0.8], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} /></>)}
          {idx === 5 && (<><House x={620} y={925} s={1.05} lit={false} /><Well x={1520} y={935} s={0.85} /><Footprints /></>)}
          {idx >= 6 && (<><Well x={1480} y={960} s={1.25} /><Figure x={430} y={960} s={1.05} /></>)}

          {(idx === 2 || idx === 3) && (
            <circle cx={idx === 2 ? 560 : 800} cy={760} r={190} fill="url(#glow)" opacity={flicker} />
          )}
          <g filter="url(#soft)" fill="#cfd8e6">
            <ellipse cx={480 + fogX} cy={880} rx={620} ry={66} opacity={0.13} />
            <ellipse cx={1420 - fogX} cy={950} rx={700} ry={80} opacity={0.16} />
            <ellipse cx={960 + fogX * 0.5} cy={790} rx={520} ry={48} opacity={0.09} />
          </g>
          <rect width={1920} height={1080} fill="url(#vig)" />
        </svg>
      </div>

      {idx === 0 && (
        <div style={{
          position: "absolute", top: 92, width: "100%", textAlign: "center",
          color: "#f3ead8", fontWeight: 800, letterSpacing: 3,
          opacity: interpolate(local, [10, 40], [0, 1], { extrapolateRight: "clamp" }),
          textShadow: "0 4px 24px #000",
        }}>
          <div style={{ fontSize: 34, letterSpacing: 10, color: "#c9b48a" }}>SAMPEL CERITA</div>
          <div style={{ fontSize: 72, marginTop: 10 }}>JANGAN JAWAB KETUKAN<br />DARI SUMUR TUA</div>
        </div>
      )}
      {idx >= 6 && (
        <div style={{
          position: "absolute", top: 110, left: 130, color: "#f3ead8",
          opacity: interpolate(local, [8, 34], [0, 1], { extrapolateRight: "clamp" }),
          textShadow: "0 4px 24px #000",
        }}>
          <div style={{ fontSize: 30, letterSpacing: 8, color: "#c9b48a", fontWeight: 700 }}>
            {idx === 6 ? "FAKTA" : "LOGIKA DI BALIKNYA"}
          </div>
          <div style={{ width: 120, height: 5, background: "#c9b48a", marginTop: 16 }} />
        </div>
      )}

      <div style={{
        position: "absolute", bottom: 64, width: "100%", display: "flex",
        justifyContent: "center", opacity: interpolate(local, [4, 18], [0, 1], { extrapolateRight: "clamp" }),
      }}>
        <div style={{
          maxWidth: 1480, textAlign: "center", color: "#fff", fontSize: 43,
          fontWeight: 800, lineHeight: 1.32,
          textShadow: "0 2px 0 #000, 0 0 18px rgba(0,0,0,.95), 2px 0 0 #000, -2px 0 0 #000",
        }}>{SUBS[idx]}</div>
      </div>
    </AbsoluteFill>
  );
};
