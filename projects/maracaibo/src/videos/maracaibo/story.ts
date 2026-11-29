// Timeline of the Maracaibo short (±34.6 s, Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards anywhere,
// EVERY character moves in every shot, brighter tone).
// Lake Maracaibo, Venezuela: the Catatumbo lightning — an
// almost nightly storm that strikes the SAME spot at the
// river mouth 260 nights a year, up to 280 strikes an hour,
// 1.2 million strikes a year (Guinness record), visible from
// 400 km (the "Lighthouse of Maracaibo") — yet nearly silent,
// because the storm sits far out on the lake. Line boundaries
// live in the L array (start frame of each script line +
// total), derived from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the storm itself — bolts already
// hammering the lake under a violet tower cloud — while the
// hero and his friend march onto the dock, pointing in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json (assembled VO 36.81 s,
// tempo-fixed x1.0639 to 34.58 s, under the 35 s cap).
// Line starts (frames): 2, 129, 250, 378, 523, 636, 761, 899;
// TOTAL 1038 = 34.60 s
export const L: number[] = [2, 129, 250, 378, 523, 636, 761, 899, 1038];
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
// The lake runs along -Z: shore + wooden dock at z 3.4..9
// (deck top y = 1.1), open water to z -75, the Catatumbo
// storm tower over the river mouth at (0,-46), palafito
// stilt village along both shores, Andes ridges far out,
// the dark lighthouse on its rock at (4.9,-13). Portrait
// half-FOV is only ~13-16 deg, so the heroes stay within
// |x| <= 2.6 of the camera axis in close shots.
export const STORM_POS: V3 = [0, 0, -46];
export const DOCK_TOP = 1.1;
export const HERO_SPOT: V3 = [1.3, DOCK_TOP, 4.4];
export const FRIEND_SPOT: V3 = [-1.15, DOCK_TOP, 4.9];
export const BOAT_POS: Record<number, V3> = { 2: [-0.8, 0, -3.5], 3: [0.3, 0, 0.6] };
export const SHIP_POS: Record<number, V3> = { 5: [0.5, 0, -2], 6: [-1.2, 0, -7] };
export const BOAT_DECK = 0.62;
export const SHIP_DECK = 1.31;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["night", "night", "night", "night", "night", "night", "night"];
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
    case 1: // HOOK: the storm tower fills the back of frame,
      // bolts already striking; heroes march onto the dock
      return full(dolly([3.1, 5.2, 11.2], [-0.3, 1.2, -30], Math.exp(-0.00022 * lf), { fov: 50 }));
    case 2: // THE SAME SPOT: heroes in a bobbing boat by the
      // palafito village, every bolt over one point
      return full(dolly([3.0, 2.6, 4.6], [-0.8, 1.6, -20], Math.exp(-0.0003 * lf), { fov: 46, roll: 0.006 }));
    case 3: // 280 AN HOUR: barrage — heroes clamp their ears
      // in the rocking boat, spray flying
      return full(dolly([2.8, 2.4, 6.8], [0.2, 1.8, -22], Math.exp(-0.00035 * lf), { fov: 44, roll: -0.008 }));
    case 4: // RE-HOOK: 1.2 MILLION + the record — a curtain
      // of simultaneous bolts behind the counting heroes
      return full(dolly([3.3, 5.4, 11.6], [-0.3, 1.4, -30], Math.exp(-0.00025 * lf), { fov: 48 }));
    case 5: // 400 KM: an old sailing ship at sea steers by
      // the pulsing glow on the horizon
      return full(dolly([3.2, 3.4, 5.2], [0.2, 2.2, -30], Math.exp(-0.0003 * lf), { fov: 46, roll: 0.01 }));
    case 6: // THE LIGHTHOUSE OF MARACAIBO: the real lighthouse
      // stands dark while the storm does its job
      return full(dolly([3.0, 3.0, 4.4], [-0.6, 2.4, -26], Math.exp(-0.0003 * lf), { fov: 46, roll: -0.006 }));
    case 7: // TWIST + PUNCHLINE: one giant bolt, a long wait
      // for thunder that never comes, then laughter
      return full(dolly([3.2, 5.3, 11.4], [-0.3, 1.3, -30], Math.exp(-0.00022 * lf), { fov: 47 }));
    default:
      return full(dolly([3.1, 5.2, 11.2], [-0.3, 1.2, -30], 1, { fov: 50 }));
  }
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const dofAt = (f: number): Dof => {
  const id = shotAt(f).id;
  switch (id) {
    case 1: return { f: 0, cInf: 0.55, focus: () => [0, 3.0, -26] };
    case 2: return { f: 0, cInf: 0.7, focus: () => [-0.8, 1.6, -8] };
    case 3: return { f: 0, cInf: 0.6, focus: () => [0.3, 1.8, -6] };
    case 4: return { f: 0, cInf: 0.7, focus: () => [0, 2.0, -20] };
    case 5: return { f: 0, cInf: 0.6, focus: () => [0.3, 2.2, -14] };
    case 6: return { f: 0, cInf: 0.8, focus: () => [-0.8, 2.0, -10] };
    case 7: return { f: 0, cInf: 0.65, focus: () => [0, 2.4, -22] };
    default: return { f: 0, cInf: 0.7, focus: () => [0, 2, -16] };
  }
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
