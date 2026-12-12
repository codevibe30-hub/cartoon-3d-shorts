// Teks kinetik angka/klaim ekstrem Fafnir-ID (upgrade animasi 12 Des 2026).
// BUKAN papan klaim tengah (dihapus 29 Nov 2026) dan BUKAN subtitle:
// angka/klaim kunci hook+payoff muncul singkat di ZONA AMAN ATAS
// (±13% tinggi frame, di bawah rel UI atas, jauh dari subtitle ±65%),
// masuk dengan spring scale + overshoot kecil, hilang sebelum beat
// berikutnya. Tanpa kartu/latar — teks beroutline saja, maks ±4 cue/episode.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp01, cubicIn, lerp, spring } from "./easing";

export type KineticCue = {
  /** teks utama: angka/klaim ekstrem, mis. "15 CM", "2009", "BELATUNG HIDUP?!" */
  text: string;
  /** label kecil di bawahnya, opsional */
  sub?: string;
  from: number; // frame muncul (sinkron kata VO yang mengucapkannya)
  to: number; // frame hilang total (sebelum beat berikutnya)
  accent?: string; // warna teks utama, default kuning hook
};

export const kineticState = (f: number, cue: KineticCue) => {
  if (f < cue.from || f >= cue.to) return { visible: false, scale: 0, opacity: 0, y: 0 };
  const inU = (f - cue.from) / 13; // spring settle ±13 frame
  const outStart = cue.to - 8;
  const outU = clamp01((f - outStart) / 8);
  const scale = lerp(0.55, 1, spring(inU, 0.14)) * lerp(1, 1.06, cubicIn(outU));
  return {
    visible: true,
    scale,
    opacity: 1 - cubicIn(outU),
    y: lerp(26, 0, spring(inU, 0.1)) - 34 * cubicIn(outU), // naik masuk, melayang keluar
  };
};

const OUTLINE =
  "0 6px 0 #000, 6px 0 0 #000, -6px 0 0 #000, 0 -6px 0 #000, 4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000, 0 22px 44px rgba(0,0,0,0.5)";

export const KineticOverlay: React.FC<{ cues: KineticCue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const cue = cues.find((c) => f >= c.from && f < c.to);
  if (!cue) return null;
  const st = kineticState(f, cue);
  if (!st.visible) return null;
  const fontSize = Math.min(190, Math.floor(900 / Math.max(1, cue.text.length) / 0.58));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: Math.round(0.13 * 1920 - fontSize / 2),
          left: 0,
          width: 1080,
          textAlign: "center",
          opacity: st.opacity,
          transform: `translateY(${st.y}px) scale(${st.scale}) rotate(-2deg)`,
        }}
      >
        <div
          style={{
            whiteSpace: "nowrap",
            color: cue.accent ?? "#ffd23e",
            fontFamily: "'Nunito', sans-serif",
            fontWeight: 900,
            fontSize,
            lineHeight: 1.05,
            letterSpacing: 1,
            textShadow: OUTLINE,
          }}
        >
          {cue.text}
        </div>
        {cue.sub && (
          <div
            style={{
              whiteSpace: "nowrap",
              color: "#ffffff",
              fontFamily: "'Nunito', sans-serif",
              fontWeight: 700,
              fontSize: Math.round(fontSize * 0.34),
              lineHeight: 1.15,
              textShadow: OUTLINE,
            }}
          >
            {cue.sub}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
