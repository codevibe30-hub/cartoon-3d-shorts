// Timeline of the Puncak Jaya short (±34.4 s, Fafnir-ID
// format BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards
// anywhere, EVERY character moves in every shot, brighter
// tone). Puncak Jaya (Carstensz Pyramid), Papua: at
// 4,884 m the highest peak in Indonesia — wearing
// PERMANENT SNOW almost exactly on the equator, one of
// the last equatorial glaciers on Earth. But the eternal
// snow is dying: the ice has shrunk 99% since 1850, its
// thickness crashed from 32 m to 4 m, and BMKG warns the
// last ice could vanish around 2027. Line boundaries
// live in the L array (start frame of each script line +
// total), derived from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the snowy pyramid itself —
// huge, gleaming, snow already streaming off the ridge —
// while the hero and his friend march up the hot jungle
// trail below, sweating, then point up in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json (assembled VO 37.74 s,
// tempo-fixed x1.0972 to 34.40 s, under the 35 s cap).
// Line starts (frames): 2, 146, 290, 427, 548, 701, 810, 930;
// TOTAL 1032 = 34.40 s
export const L: number[] = [2, 146, 290, 427, 548, 701, 810, 930, 1032];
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
// Every camera looks roughly along -Z. The great pyramid
// stands at PEAK_POS; seven stage sets are spread across
// the mountainside, one per shot. Portrait half-FOV is
// only ~13-16 deg, so the heroes stay within |x| <= 2.6
// of each shot camera's axis (angles verified per shot).
export const PEAK_POS: V3 = [0, 0, -62];
export const HERO_SPOT: V3 = [1.35, 0, 4.4];
export const FRIEND_SPOT: V3 = [0.05, 0, 4.9];
export const TRAIL_HERO: V3 = [-26.3, 0, -5.2];
export const TRAIL_FRIEND: V3 = [-25.4, 0, -6.0];
export const CREST_HERO: V3 = [25.3, 0, -3.2];
export const CREST_FRIEND: V3 = [26.8, 0, -3.8];
export const VIEW_HERO: V3 = [-24.3, 0, 15.2];
export const VIEW_FRIEND: V3 = [-23.4, 0, 15.8];
export const GLAC_HERO: V3 = [23.6, 0.06, -20.8];
export const GLAC_FRIEND: V3 = [25.2, 0.06, -21.4];
export const CREV_HERO: V3 = [-22.9, 0.06, -22.9];
export const CREV_FRIEND: V3 = [-22.3, -1.45, -24.5];
export const SUM_HERO: V3 = [1.3, 6, -33.2];
export const SUM_FRIEND: V3 = [0.0, 6, -33.8];
export const SUMMIT_Y = 6;
export const ICE_TOP = 0.06;
// the glacier set (shot 5): ice patch centre + the block
// that calves off mid-shot (world.ts animates it)
export const GLACIER_C: V3 = [24.3, 0, -23.5];
export const CALVE_POS: V3 = [27.2, 0.35, -22.6];
// the crevasse set (shot 6): slot centre, ice top y
export const CREV_C: V3 = [-22.3, 0, -24.2];
// the summit terrace (shot 7): snow patch centre
export const TERRACE_C: V3 = [0.65, SUMMIT_Y, -34.6];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day"];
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
    case 1: // HOOK: the snowy pyramid fills the sky,
      // snow streaming off the ridge; heroes march up
      // the jungle trail below, sweating, then point
      return full(dolly([1.4, 4.0, 15.0], [0, 4.6, -40], Math.exp(-0.0001 * lf), { fov: 50 }));
    case 2: // THE HIGHEST IN INDONESIA: the rocky trail —
      // the pair climb, the friend plants his flag
      return full(dolly([-24.5, 3.4, 3.8], [-26.2, 2.0, -30], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.006 }));
    case 3: // THE EQUATOR RIDGE: hot green on the left,
      // snow on the right, the pair walk the crest line
      return full(dolly([26.0, 3.1, 5.8], [26.1, 1.9, -26], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.006 }));
    case 4: // RARE ON EARTH: a sea of green to the
      // horizon and ONE white peak; the viewpoint pair
      // scan the skyline and find no other snow
      return full(dolly([-22.5, 4.4, 24.5], [-24.2, 2.4, -30], Math.exp(-0.00025 * lf), { fov: 50 }));
    case 5: // RE-HOOK: 99% GONE — the last scrap of
      // glacier between bare rocks, meltwater running;
      // a block calves off mid-shot
      return full(dolly([25.6, 3.4, -12.5], [24.0, 1.7, -32], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.008 }));
    case 6: // 32 m -> 4 m: the blue crevasse — hero
      // braces on the rope at the edge, friend measures
      // the shallows from a ledge inside the slot
      return full(dolly([-20.9, 3.1, -16.0], [-22.6, 1.2, -30], Math.exp(-0.0003 * lf), { fov: 46, roll: -0.008 }));
    case 7: // TWIST + PUNCHLINE: the summit terrace —
      // a snowball romp on the last patch of snow,
      // which visibly shrinks in the equatorial sun
      return full(dolly([1.5, 9.6, -23.5], [0, 8.2, -52], Math.exp(-0.0001 * lf), { fov: 50 }));
    default:
      return full(dolly([1.4, 5.2, 13.5], [0, 4.6, -40], 1, { fov: 50 }));
  }
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const dofAt = (f: number): Dof => {
  const id = shotAt(f).id;
  switch (id) {
    case 1: return { f: 0, cInf: 0.55, focus: () => [0, 6.0, -30] };
    case 2: return { f: 0, cInf: 0.65, focus: () => [-26.2, 1.8, -12] };
    case 3: return { f: 0, cInf: 0.65, focus: () => [26.1, 1.8, -12] };
    case 4: return { f: 0, cInf: 0.55, focus: () => [-24.2, 3.0, -26] };
    case 5: return { f: 0, cInf: 0.65, focus: () => [24.0, 1.6, -22] };
    case 6: return { f: 0, cInf: 0.7, focus: () => [-22.3, 1.2, -24] };
    case 7: return { f: 0, cInf: 0.6, focus: () => [0.4, 7.6, -36] };
    default: return { f: 0, cInf: 0.65, focus: () => [0, 3, -20] };
  }
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
