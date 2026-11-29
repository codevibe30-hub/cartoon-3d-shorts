// Timeline of the Darvaza short (±34.7 s, Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards anywhere,
// EVERY character moves in every shot, brighter tone).
// The Karakum Desert, Turkmenistan: a drilling accident in
// 1971 opens a methane crater; lit to burn off "in days",
// it is STILL burning 50+ years later — the Door to Hell,
// 70 m wide, flames past 1,000 °C. Line boundaries live in
// the L array (start frame of each script line + total),
// derived from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the burning crater itself — a
// huge pit of dancing flames in the bright desert, embers
// rising — while the hero and his friend walk the dirt
// track toward it, pointing in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json (assembled VO 34.60 s,
// tempo-fixed x1.0144 to land under the 35 s cap).
// Line starts (frames): 2, 159, 316, 422, 540, 688, 802, 934;
// TOTAL 1038 = 34.60 s
export const L: number[] = [2, 159, 316, 422, 540, 688, 802, 934, 1038];
export const TOTAL = L[8];
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const easeIn = (u: number) => clamp01(u) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x1 - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- shared geography (world.ts + cast.ts MUST match) ----------------
// The desert runs along -Z: the dirt track / foreground
// z -10..+8, the camp shelf z -12..-7, the crater centred
// at z = -26 (rim radius ±8.6), dunes far beyond. Portrait
// half-FOV is only ~13-16 deg, so the heroes stay within
// |x| <= 2.6 in close shots; wider shots keep them near
// the camera axis.
export const CRATER_POS: V3 = [0, 0, -26];
export const RIG_POS: V3 = [-3.5, 0, -13];
export const HERO_SPOT: V3 = [1.5, 0, -1.6];
export const FRIEND_SPOT: V3 = [-1.1, 0, -2.2];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "golden"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]], [L[5], L[6]], [L[6], L[8]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 10 };
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const lf = Math.max(0, f - s.a); // shot-local frame
  switch (id) {
    case 1: // THE DOOR TO HELL: the burning crater fills
      // the back of frame, heroes walking the track toward it
      return full(dolly([3.3, 5.6, 10.8], [-0.5, 0.4, -26], Math.exp(-0.00022 * lf), { fov: 50 }));
    case 2: // 1971: the drilling rig on the flat desert,
      // heroes working it as the ground starts to crack
      return full(dolly([3.4, 2.5, 4.8], [-1.4, 2.0, -13], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 3: // THE COLLAPSE: the fresh crater venting gas,
      // heroes scrambling back toward the camera
      return full(dolly([3.3, 5.0, 9.6], [-0.6, 0.4, -25], Math.exp(-0.00035 * lf), { fov: 48 }));
    case 4: // THE IGNITION: a thrown match, then the pit
      // ROARS alight behind the leaping heroes
      return full(dolly([3.1, 4.6, 9.4], [-0.3, 0.5, -24], Math.exp(-0.00035 * lf), { fov: 47 }));
    case 5: // 50 YEARS ON: the camp by the rim — tent,
      // chairs, marshmallows over the eternal flame
      return full(dolly([3.4, 4.3, 10.2], [-0.6, 0.6, -25], Math.exp(-0.00025 * lf), { fov: 48 }));
    case 6: // 1,000 DEGREES: close on the rim — an iron
      // bar glowing and melting, heroes fanning themselves
      return full(dolly([2.6, 2.0, 3.8], [0.2, 1.5, -9], Math.exp(-0.0004 * lf), { fov: 44 }));
    case 7: // GOLDEN: the silver-suited descent, then the
      // wide dusk crater, still burning, heroes waving
      return full(dolly([3.9, 5.9, 12.2], [0.1, 0.0, -24], Math.exp(-0.00025 * lf), { fov: 47 }));
    default:
      return full(dolly([3.3, 5.6, 10.8], [-0.5, 0.4, -26], 1, { fov: 50 }));
  }
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const dofAt = (f: number): Dof => {
  const id = shotAt(f).id;
  switch (id) {
    case 1: return { f: 0, cInf: 0.55, focus: () => [0, 3.0, -26] };
    case 2: return { f: 0, cInf: 0.7, focus: () => [-2.5, 1.6, -12] };
    case 3: return { f: 0, cInf: 0.6, focus: () => [0, 2.0, -20] };
    case 4: return { f: 0, cInf: 0.7, focus: () => [0, 1.8, -14] };
    case 5: return { f: 0, cInf: 0.6, focus: () => [0, 2.2, -18] };
    case 6: return { f: 0, cInf: 0.95, focus: () => [0.4, 1.2, -5] };
    case 7: return { f: 0, cInf: 0.65, focus: () => [0, 2.2, -20] };
    default: return { f: 0, cInf: 0.7, focus: () => [0, 2, -16] };
  }
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
