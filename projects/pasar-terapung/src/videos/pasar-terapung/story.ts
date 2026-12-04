// Timeline of the PASAR TERAPUNG short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// LOK BAINTAN, SUNGAI MARTAPURA, KALIMANTAN
// SELATAN — a floating market where hundreds
// of wooden jukung boats trade on the river
// from ~06.00 to ~09.00 WITA, a tradition
// sailing since the 18th century. Traders are
// mostly women in tanggui hats; fruit, veg and
// Soto Banjar are sold boat to boat, barter
// still alive. Tone: GOLDEN DAWN light for
// the first two shots (mist, low sun), bright
// DAY light for the rest.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// a DENSE FLOTILLA of jukung boats already
// packed on the river at dawn, mist drifting,
// the hero ALREADY paddling his jukung from
// frame 0, every boat bobbing and moving.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json
// (starts 0.06 / 6.75 / 13.39 / 19.61 / 24.60 s).
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 202, 402, 588, 738, 1040];
export const TOTAL = L[5];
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
// Every camera looks roughly along -Z. Five
// sets along X: A the hook flotilla (0),
// B the wide river + stilt houses (-30),
// C the boat-to-boat trade (+30), D the boat
// traffic jam (+60), E the empty river (+90).
// THE WATER is flat everywhere: hillY returns
// 0 for every z — boats float at y 0, riders
// sit at deck height ~0.35 + bob.
// Boat bob MUST match between world.ts (the
// 3D hulls) and cast.ts (the riders): same
// phase function of boat position, same
// amplitude and rate.
export const hillY = (_z: number) => 0;
export const SET_CXS = [0, -30, 30, 60, 90];
export const boatPh = (x: number, z: number) => x * 1.3 + z * 0.7;
export const boatBob = (tt: number, ph: number) => 0.05 * Math.sin(tt * 1.8 + ph);
export const boatRoll = (tt: number, ph: number) => 0.03 * Math.sin(tt * 1.5 + ph + 1.2);
// deck height where a seated rider's sprite sits
export const DECK_Y = 0.35;

// Boat spots per shot: [x off set centre,
// z, scale, outfit index, tag?] — destructure
// FIVE elements, never four (the Bengkala lesson).
export type BoatSpot = [number, number, number, number, string?];
export const BOATS_A: BoatSpot[] = [
  [-6.5, -7, 1, 0], [-3.2, -9, 1, 1], [3.4, -8, 1, 2], [6.8, -10, 1, 3],
  [-8.5, -11, 0.9, 4], [0.5, -12, 0.9, 5], [8.8, -13, 0.9, 6], [-5.0, -14, 0.85, 7],
  [5.5, -15, 0.85, 8], [-1.5, -16, 0.8, 9], [-9.5, -6, 0.9, 10], [9.8, -7.5, 0.9, 11],
];
export const BOATS_B: BoatSpot[] = [
  [-7, -8, 1, 0], [-2, -12, 1, 1], [4, -10, 1, 2], [8, -14, 0.9, 3],
  [-9, -16, 0.85, 4], [1, -18, 0.85, 5], [-4, -20, 0.8, 6], [10, -6, 0.9, 7],
];
export const BOATS_C: BoatSpot[] = [
  [-2.2, -7, 1, 0], [2.4, -9, 1, 1], [-6, -11, 0.9, 2], [6.5, -12, 0.9, 3],
  [0, -14, 0.85, 4], [-8.5, -8, 0.85, 5],
];
export const BOATS_D: BoatSpot[] = [
  [-5.5, -7, 1, 0], [-2, -8, 1, 1], [1.5, -7.5, 1, 2], [5, -9, 1, 3],
  [-7.5, -11, 0.9, 4], [-3.5, -12, 0.9, 5], [0.5, -12.5, 0.9, 6], [4, -13, 0.9, 7],
  [-1, -16, 0.85, 8], [7, -15, 0.85, 9], [-8.5, -14, 0.85, 10],
];
export const BOATS_E: BoatSpot[] = [
  [0, -9, 1, 0],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Golden dawn light for the first two shots
// (mist + low sun), bright day light after.
const LIGHTS_OF_SHOT: Light[] = ["golden", "golden", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — all
// HARD cuts here: every shot is a different
// scale/framing (flotilla / wide / close trade
// / jam / empty), so no dissolve anywhere.
const XFADE: Record<number, number> = {};
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// AURORA v1 LESSON (3 Des 2026): characters
// must be WHOLE in frame AND clear of the
// subtitle zone (~y 1682-1920 px). Riders sit
// at deck y ~0.35 on the water; every camera
// below keeps their feet >= ~250 px above the
// subtitle zone for the FULL shot.
// Rule of thumb used here: feet elevation
// >= look elevation - 0.75 * (fov/2).
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const lf = Math.max(0, f - s.a); // shot-local frame
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK: low over the water, inside
      // the flotilla — boats packed around the
      // camera, mist drifting, dawn gold.
      // FOV math: look elev -1.2 deg, fov 56
      // (half 28) -> bottom edge -29.2 deg;
      // nearest deck (z -7, y 0.35) at -4.4 deg
      // -> ~y 1100 px, clear of the subtitle zone.
      return full(dolly([6.5, 1.7, 11.0], [0, 1.0, -12], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 2: // THE WIDE RIVER: high over the
      // water — stilt houses + palms on the
      // banks, boats streaming to market, the
      // hero + friend paddling after them.
      // FOV math: look elev -4.4 deg, fov 60
      // (half 30) -> bottom edge -34.4 deg;
      // nearest deck (z -6) at -6.9 deg ->
      // ~y 1150 px, clear.
      return full(dolly([-24.0, 3.2, 11.0], [-30, 1.2, -16], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 3: // THE TRADE (re-hook): close on two
      // boats — the hero's jukung pulled up
      // beside the trader's boat, baskets of
      // fruit between them, both boats bobbing.
      // FOV math: look elev -3.6 deg, fov 52
      // (half 26) -> bottom edge -29.6 deg;
      // nearest deck (z -7) at -6.6 deg ->
      // ~y 1150 px, clear.
      return full(dolly([31.5, 1.9, 7.0], [30, 1.0, -8], Math.exp(-0.00015 * lf), { fov: 52 }));
    case 4: // THE BOAT JAM: the traffic jam —
      // boats wedged together, everyone
      // paddling and laughing, the hero stuck
      // in the middle of the crowd.
      // FOV math: look elev -2.6 deg, fov 56
      // (half 28) -> bottom edge -30.6 deg;
      // nearest deck (z -7) at -5.4 deg ->
      // ~y 1100 px, clear.
      return full(dolly([60.0, 2.6, 10.0], [60, 1.1, -12], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 5: // THE EMPTY RIVER: the punchline —
      // 9 AM, the river wide and quiet, the
      // sun up, the hero paddling home alone
      // with a basket of fruit.
      // FOV math: look elev -2.9 deg, fov 56
      // (half 28) -> bottom edge -30.9 deg;
      // hero deck (z -9) at -5.0 deg ->
      // ~y 1100 px, clear.
      return full({
        pos: mix3([93.0, 2.8, 11.0], [94.0, 3.4, 12.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([90.0, 1.0, -14], [90.2, 1.0, -13], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 56,
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
