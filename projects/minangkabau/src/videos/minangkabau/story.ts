// Timeline of the MINANGKABAU short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// MINANGKABAU, SUMATERA BARAT: the largest
// matrilineal society in the world — lineage
// runs through the mother, so the Rumah Gadang,
// the rice fields and the ancestral land all
// belong to the women, while the men must leave
// home to seek their fortune. Even a married
// man lives in his wife's house — his
// mother-in-law holds the keys.
// Tone: BRIGHT day — blue sky, layered clouds,
// green rice fields, warm front key (day az 150 /
// el 34) so the characters stay bright.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT RUMAH GADANG with its buffalo-horn
// roofs towering behind Bundo Kanduang as she
// lifts a GIANT GOLDEN KEY, while the young men
// are ALREADY walking away with their backpacks
// from frame 0.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [2, 217, 393, 559, 687, 900];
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
// sets along X: A the hook (0), B the lineage
// line (-34), C the rice fields + bus (+34),
// D the son-in-law's arrival (+68), E the
// punchline celebration (+102).
// THE GROUND is flat everywhere (y = 0):
// groundY(z) is THE ground height — the world
// geometry and every actor's feet use it.
// Each set holds a Rumah Gadang at the back
// (z -14, roof peaks up to y 14), rice fields
// in front, and a dirt path where the young men
// walk away to seek their fortune.
export const groundY = (_z: number) => 0;
export const SET_CXS = [0, -34, 34, 68, 102];

// Cheering spots per shot: [x off set centre,
// z, scale, outfit index] — they stand at the
// sides (clear of the walking corridor) and
// cheer / wave the whole shot. ALL 5-tuples:
// [ox, oz, sc, vi, tag?] — destructure FIVE
// elements, never four.
export type KidSpot = [number, number, number, number, string?];
export const CROWD_A: KidSpot[] = [
  [-5.5, -6, 0.9, 0], [5.5, -6, 0.9, 5], [-5.5, -1.5, 0.9, 1], [5.5, -1.5, 0.9, 6],
];
export const CROWD_B: KidSpot[] = [
  [-6, -7, 0.9, 2], [6, -7, 0.9, 7], [-6, -2, 0.9, 3], [6, -2, 0.9, 8],
];
export const CROWD_C: KidSpot[] = [
  [-6.5, -6, 0.9, 0], [6.5, -6, 0.9, 5], [-6.5, -1.5, 0.9, 4], [6.5, -1.5, 0.9, 9],
];
export const CROWD_D: KidSpot[] = [
  [-4.5, -4, 0.9, 1], [4.5, -4, 0.9, 6], [-3.5, -1.5, 0.9, 2], [3.5, -1.5, 0.9, 7],
];
export const CROWD_E: KidSpot[] = [
  [-5.5, -6, 0.9, 0], [5.5, -6, 0.9, 5], [-6, -1.5, 0.9, 2], [6, -1.5, 0.9, 7],
  [-3.5, -3.5, 0.9, 3], [3.5, -3.5, 0.9, 8],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for all five shots — a bright Sumatran
// morning under a blue sky. The day preset
// (az 150 / el 34) is a warm FRONT key, so the
// characters stay bright and readable.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
// no white flash
export const FLASH_AT = TOTAL + 100;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — every
// cut here is HARD: no two shots share a
// similar framing, so no dissolve anywhere.
const XFADE: Record<number, number> = {};
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Characters must be WHOLE in frame AND clear
// of the subtitle zone (~y 1682-1920 px).
// Every camera below was checked with elevation
// math (look elevation vs the bottom frame
// edge = look - fov/2): every actor's feet
// stay >= ~250 px above the subtitle zone
// for the FULL shot, including shot ends.
// Discipline: all actors stay at z <= -1 and
// the camera stays at z +10..+18, so nobody's
// feet ever drift down into the subtitle zone.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  // shot-local frame
  const lf = Math.max(0, f - s.a);
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK: wide on the giant Rumah Gadang
      // — Bundo Kanduang lifting the GIANT
      // GOLDEN KEY in front of it, the young men
      // already walking away with backpacks.
      // FOV math: look elev -1.6 deg, fov 58
      // (half 29) -> bottom edge -30.6 deg;
      // Bundo feet (z -3) at -16.1 deg ->
      // ~y 1440 px, clear of the subtitle zone.
      // Roof peak (y 14, z -14) at 14.7 deg vs
      // top edge 27.4 deg — fits.
      return full(dolly([9, 6, 15], [0, 5.2, -12], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE LINEAGE: the women walk in a
      // line — grandmother, mother, granddaughter
      // — carrying keys, while the young men wave
      // and walk away into the distance.
      // FOV math: look elev -3.3 deg, fov 56
      // (half 28) -> bottom edge -31.3 deg;
      // nearest woman feet (z -3) at -18.4 deg
      // -> ~y 1430 px, clear.
      return full(dolly([-26, 5.5, 13], [-34, 4, -10], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE FIELDS (re-hook): wide over the
      // green rice fields — the mother points at
      // the fields and the house while the young
      // men board the bus to leave.
      // FOV math (projection-verified): the bus
      // rolls in f440, stops f468-509 at px x
      // 242..750, y 1177..1539 (wheels ~y 1535,
      // clear of the subtitle zone), out by f547.
      // Mother at (-3,-3): feet px (176,1320),
      // head (174,1160) — clear of the bus lane.
      return full(dolly([44, 6, 15], [34, 4.5, -8], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 4: // THE TWIST: medium on the wife's
      // house — the married young man arrives,
      // the mother-in-law waits at the door
      // holding the house key, he knocks and
      // steps inside.
      // FOV math: look elev -2.4 deg, fov 50
      // (half 25) -> bottom edge -27.4 deg;
      // hero feet at the door (z -7.2) at -12
      // deg -> ~y 1330 px, clear; his start
      // (z -2) at -17.6 deg -> ~y 1480 px.
      return full(dolly([73.5, 3.8, 10], [68, 3, -8], Math.exp(-0.00015 * lf), { fov: 50 }));
    case 5: // THE PUNCHLINE: Bundo lifts the
      // golden key high as the camera pulls back
      // and up over the house — the women cheer,
      // the young men wave from far away.
      return full({
        pos: mix3([107, 4, 10], [110, 7.5, 18], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([102, 3.2, -8], [102, 3.2, -8], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 8 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
