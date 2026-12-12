// Easing bersama Fafnir-ID (upgrade animasi 12 Des 2026).
// Prinsip: gerak kamera & karakter TIDAK linear / smoothstep generik —
// kamera cubic inOut, reaksi spring overshoot kecil, aksi besar didahului
// anticipation, squash-stretch halus yang SELALU kembali ke proporsi asal
// (proporsi karakter permanen tidak berubah — aturan 23 Nov 2026).
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Cubic in-out: akselerasi + deselerasi simetris untuk travel kamera. */
export const cubicInOut = (u: number) => {
  const t = clamp01(u);
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
};
export const cubicOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
export const cubicIn = (u: number) => clamp01(u) ** 3;

/**
 * Spring overshoot teredam: 0 -> lewat 1 sedikit -> settle di 1.
 * `overshoot` 0.08-0.16 untuk reaksi/kinetik (kecil, bukan kartun liar).
 * u = frame sejak mulai / durasi settle (12-16 frame).
 */
export const spring = (u: number, overshoot = 0.12) => {
  const t = clamp01(u);
  if (t >= 1) return 1;
  // damped sine: puncak pertama ~1+overshoot di t~0.45
  const decay = Math.exp(-3.2 * t);
  return 1 - decay * Math.cos(t * Math.PI * 1.9) * (1 + overshoot * 2.2) + decay * overshoot * 1.2 * Math.sin(t * Math.PI);
};

/** Pop reaksi: skala spring dari `from` ke 1 dengan overshoot. */
export const reactionPop = (frame: number, at: number, dur = 14, from = 0.82, overshoot = 0.1) =>
  frame < at ? from : lerp(from, 1, spring((frame - at) / dur, overshoot));

/**
 * Anticipation: sebelum aksi besar di frame `at`, subjek mundur/mengecil
 * sebentar (wind-up `depth`, default 6%) selama `wind` frame, lalu lepas.
 * Mengembalikan pengali skala/offset 1 -> 1-depth -> 1 (lepas di `at`).
 */
export const anticipation = (frame: number, at: number, wind = 7, depth = 0.06) => {
  if (frame < at - wind || frame >= at) return 1;
  const u = (frame - (at - wind)) / wind;
  return 1 - depth * Math.sin(u * Math.PI * 0.5) ** 2;
};

/**
 * Squash-stretch halus di sekitar momen `at` (mendarat / reaksi kaget):
 * squash (sy<1, sx>1) tepat sebelum/saat `at`, stretch sesudahnya,
 * kembali PERSIS {1,1} di luar jendela — proporsi tidak berubah permanen.
 * amp maks 0.07 (7%) supaya bentuk tidak gepeng (aturan 23 Nov 2026).
 */
export const squashStretch = (frame: number, at: number, dur = 12, amp = 0.06): { sx: number; sy: number } => {
  const u = (frame - at) / dur;
  if (u < -0.5 || u > 1) return { sx: 1, sy: 1 };
  const s = Math.sin((u + 0.5) * Math.PI * 1.5) * amp * (1 - Math.abs(u - 0.25));
  return { sx: 1 + s, sy: 1 - s };
};

/**
 * Squash siklik untuk bounce berjalan/melompat di tempat: fase 0..1,
 * squash saat kontak tanah (fase~0), stretch saat melayang (fase~0.5).
 */
export const bounceSquash = (phase: number, amp = 0.05): { sx: number; sy: number } => {
  const s = Math.cos(phase * Math.PI * 2) * amp;
  return { sx: 1 + s, sy: 1 - s };
};
