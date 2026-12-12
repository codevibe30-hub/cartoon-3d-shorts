// Rig kamera keyframe Fafnir-ID (upgrade animasi 12 Des 2026).
// Pola wajib per shot: HOLD (drift parallax pelan, tidak beku) ->
// TRAVEL 14-24 frame cubic inOut (focal+zoom: fov ikut berubah) ->
// HOLD settle. Buka tight pada aksi bergerak, travel reveal konteks,
// travel lagi ke payoff. Rencana kamera WAJIB ditulis per shot di
// story.ts sebagai SHOT_PLANS (ukuran + gerakan + jendela travel);
// validateShotPlans menolak dua medium berurutan & travel di luar 14-24.
import { clamp01, cubicInOut, lerp } from "./easing";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type ShotSize = "wide" | "medium" | "close-up" | "ecu";
export type CamMove = "push-in" | "pull-back" | "tracking" | "orbit" | "crane" | "pan-parallax" | "arc";

export type CamKey = { pos: V3; look: V3; fov?: number; roll?: number };
/** Satu travel: mulai di offset frame dari awal shot, durasi 14-24 frame. */
export type Travel = { at: number; dur: number };
export type ShotPlan = {
  id: number;
  size: ShotSize;
  move: CamMove;
  /** keyframe kamera: keys[0] = framing buka (tight pada aksi), keys[akhir] = payoff/settle */
  keys: CamKey[];
  /** travels.length === keys.length - 1 */
  travels: Travel[];
};

export const TRAVEL_MIN = 14;
export const TRAVEL_MAX = 24;

export const validateShotPlans = (plans: ShotPlan[]): string[] => {
  const errs: string[] = [];
  plans.forEach((p, i) => {
    if (p.travels.length !== p.keys.length - 1)
      errs.push(`shot ${p.id}: travels (${p.travels.length}) != keys-1 (${p.keys.length - 1})`);
    for (const t of p.travels)
      if (t.dur < TRAVEL_MIN || t.dur > TRAVEL_MAX)
        errs.push(`shot ${p.id}: travel ${t.dur}f di luar ${TRAVEL_MIN}-${TRAVEL_MAX}f`);
    if (i > 0 && p.size === "medium" && plans[i - 1].size === "medium")
      errs.push(`shot ${plans[i - 1].id}-${p.id}: dua medium berurutan dilarang`);
  });
  return errs;
};

const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const camLerp = (a: CamKey, b: CamKey, u: number, baseFov = 52): Cam => ({
  pos: mix3(a.pos, b.pos, u),
  look: mix3(a.look, b.look, u),
  fov: lerp(a.fov ?? baseFov, b.fov ?? baseFov, u),
  roll: lerp(a.roll ?? 0, b.roll ?? 0, u),
});

/** Geser kamera mendekat/menjauh dari titik look (ubah ukuran shot tanpa ganti staging). */
export const dollyKey = (k: CamKey, factor: number): CamKey => ({
  ...k,
  pos: [
    k.look[0] + (k.pos[0] - k.look[0]) * factor,
    k.look[1] + (k.pos[1] - k.look[1]) * factor,
    k.look[2] + (k.pos[2] - k.look[2]) * factor,
  ],
});

/**
 * Evaluasi rencana satu shot pada frame absolut f.
 * Di antara travel = HOLD dengan drift 10% menuju key berikutnya
 * (parallax hidup, bukan frame beku); selama travel = cubic inOut penuh.
 */
export const planCamAt = (plan: ShotPlan, shotStart: number, f: number, baseFov = 52): Cam => {
  const lf = Math.max(0, f - shotStart);
  const { keys, travels } = plan;
  for (let i = 0; i < travels.length; i++) {
    const t = travels[i];
    if (lf < t.at) {
      // hold sebelum travel i: drift pelan dari keys[i] ke arah keys[i+1]
      const holdStart = i === 0 ? 0 : travels[i - 1].at + travels[i - 1].dur;
      const u = clamp01((lf - holdStart) / Math.max(1, t.at - holdStart));
      return camLerp(keys[i], keys[i + 1], 0.1 * u, baseFov);
    }
    if (lf < t.at + t.dur) {
      const u = cubicInOut((lf - t.at) / t.dur);
      // sisa drift hold (10%) menyatu ke travel supaya tidak ada lompatan
      return camLerp(keys[i], keys[i + 1], 0.1 + 0.9 * u, baseFov);
    }
  }
  // hold settle sesudah travel terakhir: drift sangat pelan melewati key akhir
  const last = keys[keys.length - 1], prev = keys[keys.length - 2] ?? last;
  const end = travels.length ? travels[travels.length - 1].at + travels[travels.length - 1].dur : 0;
  const u = clamp01((lf - end) / 90);
  return camLerp(prev, last, 1 + 0.06 * u, baseFov);
};

/** Key orbit: posisi di lingkaran radius r mengelilingi center pada sudut ang. */
export const orbitKey = (center: V3, r: number, ang: number, y: number, look: V3, fov?: number): CamKey => ({
  pos: [center[0] + Math.sin(ang) * r, y, center[2] + Math.cos(ang) * r],
  look,
  fov,
});
