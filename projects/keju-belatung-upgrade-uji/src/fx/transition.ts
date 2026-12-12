// Transisi antar shot bermotif Fafnir-ID (upgrade animasi 12 Des 2026).
// Utamakan gerakan: whip / push-through / moving-dissolve, berpusat di
// batas shot (= onset kata baris VO berikutnya). Hard cut HANYA di onset
// kata dan hanya bila beat memang butuh snap — bukan default.
// Hasil dipakai ShotView sebagai style CSS di atas canvas shot:
// opacity + transform (translateX/scale) + filter blur (motion smear).
import { clamp01, cubicInOut, cubicOut, lerp } from "./easing";

export type TransitionKind = "whip" | "push-through" | "moving-dissolve" | "cut";
export type TransitionDef = { intoShot: number; kind: TransitionKind; dur?: number };
export type LayerStyle = {
  id: number;
  alpha: number;
  translateX: number; // px di kanvas 1080
  scale: number;
  blur: number; // px
};

const DUR: Record<TransitionKind, number> = {
  whip: 8,
  "push-through": 12,
  "moving-dissolve": 12,
  cut: 0,
};

/**
 * Layer yang dirender pada frame f. `shots` = daftar {id,a,b} berurutan,
 * `defs` = transisi masuk ke shot tertentu. Di luar jendela transisi
 * hasilnya satu layer bersih. Transisi berpusat di shot.a (onset kata):
 * separuh akhir shot lama + separuh awal shot baru.
 */
export const transitionLayersAt = (
  f: number,
  shots: { id: number; a: number; b: number }[],
  defs: TransitionDef[],
): LayerStyle[] => {
  for (const d of defs) {
    const s = shots.find((x) => x.id === d.intoShot);
    if (!s || d.kind === "cut") continue;
    const dur = d.dur ?? DUR[d.kind];
    const start = s.a - dur / 2;
    if (f < start || f >= start + dur) continue;
    const u = clamp01((f - start + 1) / (dur + 1)); // 0..1 sepanjang transisi
    const e = cubicInOut(u);
    const prevId = s.id - 1;
    if (d.kind === "whip") {
      // sapuan horizontal cepat + smear: lama keluar kiri, baru masuk kanan
      const smear = Math.sin(u * Math.PI);
      return [
        { id: prevId, alpha: 1, translateX: -1080 * e, scale: 1.06, blur: 14 * smear },
        { id: s.id, alpha: 1, translateX: 1080 * (1 - e), scale: 1.06, blur: 14 * smear },
      ];
    }
    if (d.kind === "push-through") {
      // kamera menembus subjek: lama membesar+fade, baru dari besar settle ke 1
      return [
        { id: prevId, alpha: 1 - e, translateX: 0, scale: lerp(1, 1.22, e), blur: 6 * e },
        { id: s.id, alpha: e, translateX: 0, scale: lerp(1.14, 1, cubicOut(u)), blur: 6 * (1 - e) },
      ];
    }
    // moving-dissolve: crossfade sambil kedua layer bergeser searah
    return [
      { id: prevId, alpha: 1, translateX: -90 * e, scale: 1.04, blur: 3 * Math.sin(u * Math.PI) },
      { id: s.id, alpha: e, translateX: 90 * (1 - e), scale: 1.04, blur: 3 * Math.sin(u * Math.PI) },
    ];
  }
  const cur = shots.find((s) => f >= s.a && f < s.b) ?? shots[0];
  return [{ id: cur.id, alpha: 1, translateX: 0, scale: 1, blur: 0 }];
};
