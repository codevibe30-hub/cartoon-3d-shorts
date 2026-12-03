// Timeline of the KEJU MENGGELINDING INGGRIS short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// COOPER'S HILL CHEESE-ROLLING — BROCKWORTH,
// GLOUCESTERSHIRE, INGGRIS: a 3-4 kg wheel of
// Double Gloucester is rolled down a 1-in-2
// near-vertical grass hill; it can hit 110
// km/h, is never caught, the first racer over
// the finish line at the bottom wins it. In
// 2013 the wheel was swapped for a foam
// replica for safety (the prize stayed real).
// Broken bones happen almost every year.
// Tone: BRIGHT day — blue sky, layered clouds,
// lush green hill, warm front key (day az 150 /
// el 34) so the characters stay bright.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT CHEESE WHEEL already bouncing down
// the steep hill toward the camera, the racers
// ALREADY tumbling after it from frame 0.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — PLACEHOLDER until the VO is assembled;
// REGENERATE from voice/line_starts.json.
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 234, 419, 590, 773, 1040];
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
// hill sets along X: A the hook chase (0),
// B the start/release (-30), C the mid-hill
// chase (+30), D the finish + foam twist (+60),
// E the winner celebration (+90).
// THE HILL (per set): a grass slope running
// from the FOOT (z -4, y 0) up to the TOP
// (z -34, y 15) — gradient exactly 1:2, the
// real Cooper's Hill gradient. Above the top
// a flat plateau (z -34..-54, y 15); below the
// foot a flat finish field (z -4..+16, y 0).
// hillY(z) is THE ground height everywhere —
// world geometry and every actor's feet use it.
export const hillY = (z: number) => (z >= -4 ? 0 : z <= -34 ? 15 : (-4 - z) * 0.5);
export const SET_CXS = [0, -30, 30, 60, 90];

// Spectator spots per shot: [x off set centre,
// z, scale, outfit index] — they stand at the
// track SIDES (x ±3.2..4.6, clear of the race
// corridor |x| <= 2.6) on the local ground
// (y = hillY(z)) and cheer / wave the whole
// shot. ALL 5-tuples: [ox, oz, sc, vi, tag?] —
// destructure FIVE elements, never four
// (the Bengkala lesson).
export type KidSpot = [number, number, number, number, string?];
export const CROWD_A: KidSpot[] = [
  [-4.3, -7, 0.85, 0], [4.3, -9, 0.85, 1], [-4.3, -13, 0.85, 2], [4.3, -16, 0.85, 3],
];
export const CROWD_B: KidSpot[] = [
  [-4.4, -15, 0.85, 4], [4.4, -15, 0.85, 5], [-4.4, -21, 0.85, 6], [4.4, -21, 0.85, 7],
  [-3.6, 0.5, 0.85, 8], [3.6, 0.5, 0.85, 9],
];
export const CROWD_C: KidSpot[] = [
  [-3.9, -3.5, 0.85, 10], [3.9, -3.5, 0.85, 11], [-3.9, -2.0, 0.85, 12], [3.9, -2.0, 0.85, 13],
];
export const CROWD_D: KidSpot[] = [
  [-3.4, -6, 0.85, 0], [3.4, -6, 0.85, 2], [-2.2, -3.4, 0.85, 4], [2.2, -3.4, 0.85, 5],
];
export const CROWD_E: KidSpot[] = [
  [-3.4, -6.5, 0.85, 6], [3.4, -6.5, 0.85, 7], [-3.8, 0.8, 0.85, 8], [3.8, 0.8, 0.85, 9],
  [-3.6, -2.2, 0.85, 10], [3.6, -2.2, 0.85, 11],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for all five shots — a bright English
// summer hill under a blue sky. The day preset
// (az 150 / el 34) is a warm FRONT key, so the
// characters stay bright and readable.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
// RINJANI v2 FIX (3 Des 2026): NO crossfade
// into a shot of a very different scale —
// dissolve ONLY between similar-framing shots.
// Here only 4->5 (both at the finish field)
// dissolves; every other cut is HARD.
const XFADE: Record<number, number> = { 5: 10 };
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
// subtitle zone (~y 1682-1920 px). Every
// camera below was checked with elevation
// math (look elevation vs the bottom frame
// edge = look - fov/2): every actor's feet
// stay >= ~250 px above the subtitle zone
// for the FULL shot, including shot ends.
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
    case 1: // HOOK: low at the foot of the hill
      // looking UP the slope — the giant cheese
      // wheel bouncing down toward the camera,
      // the racers already tumbling after it.
      // FOV math: look elev 8.2 deg, fov 62
      // (half 31) -> bottom edge -22.8 deg;
      // nearest feet (spectators z 0.5, y 0) at
      // -10 deg -> ~y 1350 px, clear of the
      // subtitle zone. Hill top (y 15, z -34) at
      // 15.2 deg vs top edge 39.2 deg — fits.
      return full(dolly([7.5, 4.5, 9.0], [0, 5.8, -19], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 2: // THE RELEASE: wide from the foot —
      // the whole hill in frame, the master +
      // racers tiny at the crest, the cheese
      // released and bouncing down, growing.
      // FOV math: look elev 7.8 deg, fov 58
      // (half 29) -> bottom edge -21.2 deg;
      // foot spectators (z 0.5) at -9.5 deg ->
      // ~y 1330 px, clear. Crest (y 15) at
      // 12.9 deg vs top edge 36.8 deg — fits.
      return full(dolly([-20.5, 16.5, -22.0], [-30.5, 13.8, -31], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 3: // THE CHASE (re-hook): mid-slope,
      // camera low looking up diagonally — the
      // racers somersault past, the cheese
      // bouncing away ahead of them.
      // FOV math: look elev 5.1 deg, fov 56
      // (half 28) -> bottom edge -22.9 deg;
      // hero at shot end (z -8, y 2) at -10.1
      // deg -> ~y 1400 px, clear. Slope top at
      // 12 deg vs top edge 33.1 deg — fits.
      return full(dolly([37.5, 5.0, 2.0], [29.0, 5.5, -18], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 4: // THE FOAM TWIST: the finish field —
      // racers tumble in over the finish line,
      // the pale FOAM wheel bouncing gently,
      // the hero catching it. FOV math: look
      // elev 2.2 deg, fov 54 (half 27) ->
      // bottom edge -24.8 deg; hero feet at the
      // line (z -3, y 0) at -9.1 deg -> ~y 1360
      // px, clear. Hill top behind at 15.3 deg
      // vs top edge 29.2 deg — fits.
      return full(dolly([66.5, 3.0, 12.5], [59.3, 3.0, -12.5], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 5: // THE PUNCHLINE: the winner holds
      // the REAL cheese high at the finish line
      // as the camera pulls back and up over
      // the finish field, the hill behind.
      return full({
        pos: mix3([96.0, 3.6, 8.0], [97.0, 6.5, 16.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([89.0, 3.0, -12], [88.6, 2.8, -14], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 6 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
