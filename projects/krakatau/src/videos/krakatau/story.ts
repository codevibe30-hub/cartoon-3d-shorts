// Timeline of the Krakatau short (±34.7 s, Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards anywhere,
// EVERY character moves in every shot, brighter tone).
// 27 August 1883, the Sunda Strait: Krakatau makes the
// loudest sound ever recorded — heard 4,800 km away, its
// pressure wave circling the Earth 3.5 times. Line
// boundaries live in the L array (start frame of each
// script line + total), derived from voice/line_starts.json
// (VO tempo-fixed x1.03 to land under the 35 s cap).
// 8 VO lines over 7 shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the eruption itself — the island
// volcano at the back of the strait already exploding, a
// giant ash plume, the shockwave ring expanding toward the
// camera, lava bombs arcing — while the hero and his friend
// sprint along the beach in the foreground.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json (assembled VO 34.68 s).
// Line starts (frames): 2, 173, 297, 411, 538, 685, 819, 880;
// TOTAL 1040 = 34.67 s
export const L: number[] = [2, 173, 297, 411, 538, 685, 819, 880, 1040];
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
// The strait runs along -Z: near beach (sand) z -9..+8,
// the bay z -16..-9, the far-shore village strip z -22..-16,
// open sea beyond, Krakatau island centred at z = -38.
// Portrait half-FOV is only ~13-16 deg, so the heroes stay
// within |x| <= 2.6 on the near beach (z >= -3.5) in close
// shots; wider shots keep them near the camera axis.
export const ISLAND_POS: V3 = [0, 0, -38];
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
    case 1: // THE ERUPTION: low over the beach, the island
      // exploding centre-back, heroes sprinting in front
      return full(dolly([3.4, 2.7, 7.6], [-0.3, 3.0, -24], Math.exp(-0.00022 * lf), { fov: 48 }));
    case 2: // THE CHASE: out on the bay in the boat, rings
      // of sound racing past toward the horizon island
      return full(dolly([4.6, 3.4, 3.0], [-0.4, 1.6, -18], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 3: // THE FAR SHORE: village across the bay, the
      // sound wave sweeping the beach, ears covered
      return full(dolly([3.2, 2.3, 5.6], [-0.2, 1.6, -10], Math.exp(-0.00035 * lf), { fov: 44 }));
    case 4: // CLOSE: eardrums — both clutching their ears,
      // bent under the pressure
      return full(dolly([2.5, 1.9, 3.0], [0, 1.25, -2.2], Math.exp(-0.0004 * lf), { fov: 42 }));
    case 5: // THE WAVE: the 30 m wall behind the village,
      // heroes sprinting up toward the camera
      return full(dolly([3.9, 3.0, 7.2], [-0.2, 2.6, -12], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // THE GLOBE: the Earth mid-frame over the bay,
      // the sound ring circling it again and again
      return full(dolly([3.4, 2.7, 6.2], [0, 2.4, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 7: // GOLDEN CALM: empty sea where the island was,
      // then the child cone rising
      return full(dolly([3.0, 2.5, 7.2], [-0.2, 1.7, -13], Math.exp(-0.00025 * lf), { fov: 46 }));
    default:
      return full(dolly([3.4, 2.7, 7.6], [-0.3, 3.0, -24], 1, { fov: 48 }));
  }
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const dofAt = (f: number): Dof => {
  const id = shotAt(f).id;
  switch (id) {
    case 1: return { f: 0, cInf: 0.55, focus: () => [0, 3.0, -30] };
    case 2: return { f: 0, cInf: 0.6, focus: () => [0, 1.4, -12] };
    case 3: return { f: 0, cInf: 0.8, focus: () => [0, 1.5, -6] };
    case 4: return { f: 0, cInf: 0.95, focus: () => [0, 1.3, -2.2] };
    case 5: return { f: 0, cInf: 0.6, focus: () => [0, 2.4, -14] };
    case 6: return { f: 0, cInf: 0.7, focus: () => [0, 2.6, -11] };
    case 7: return { f: 0, cInf: 0.65, focus: () => [0, 1.4, -13] };
    default: return { f: 0, cInf: 0.7, focus: () => [0, 2, -16] };
  }
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
