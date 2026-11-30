// Timeline of the Socotra short (Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards,
// EVERY character moves in every shot, brighter tone)
// — in the SAMPLE three.js style (Baginda Raja 29 Nov
// 2026 ~18:48 WIB): flat 2D bean-head sprites acting
// inside a 3D toon world. Socotra Island, Yemen: the
// dragon's blood tree (Dracaena cinnabari) — cut it and
// it bleeds vivid red resin, used as medicine and dye
// for 2,000 years; 37% of the island's plants exist
// nowhere else on Earth after millions of years of
// isolation; plus the desert rose with its swollen
// water-storing trunk. Line boundaries live in the L
// array (start frame of each script line + total),
// derived from voice/line_starts.json. 8 VO lines over
// 7 shots: shot 7 carries lines 7+8. VISUAL CORE:
// frame 0 is the giant dragon's blood tree itself,
// umbrella canopy filling the frame, red sap already
// dripping from a cut in its trunk, while the hero and
// his friend march in below it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (assembled 30 Nov ~10:49 WIB): VO total 30.704 s;
// TOTAL padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. The last line ends
// ~30.63 s; the final ~4 s of shot 7 are the farewell
// wave-out over music (no tempo fix: 30.704 < 34.21).
// Line starts (frames): 2, 125, 225, 343, 453, 566, 715, 798.
export const L: number[] = [2, 125, 225, 343, 453, 566, 715, 798, 1040];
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
// Every camera looks roughly along -Z. Five stage sets
// are spread across the Socotra plateau, one per shot
// group. Portrait half-FOV is only ~13-16 deg, so the
// heroes stay within |x| <= 2.6 of each shot camera's
// axis. Shot 1 + 7 share the giant tree (loop bookend).
// ROUND-2 FIX (30 Nov): HERO_SPOT/FRIEND_SPOT pulled
// 1 m back and toward the camera axis — v1 had the
// friend half out of frame from f~55 (shot 1 march
// end: friend at x=-0.8, z=-0.1 sat ~12.7 deg off-axis,
// body to ~17.7 deg vs portrait half-FOV ~14.3 deg).
// New spots: friend ~8.1 deg off-axis, body to ~12.4.
// Geometry mirrors the proven Mumi Papua layout (rounds
// 3-4 fixed the duo spots there) — only the skin is new.
export const TREE_POS: V3 = [0, 0, -16];
export const GUIDE_POS: V3 = [-2.7, 0, -14.4];
export const HERO_SPOT: V3 = [0.9, 0, -1.6];
export const FRIEND_SPOT: V3 = [-0.5, 0, -1.3];
export const TREK_HERO: V3 = [-26.5, 0, 2.0];
export const TREK_FRIEND: V3 = [-25.2, 0, 2.6];
export const TREK_GUIDE: V3 = [-27.2, 0, 3.0];
export const SAP_POS: V3 = [26, 0, -13];
export const SAP_GUIDE: V3 = [24.1, 0, -10.2];
export const WATCH_HERO: V3 = [25.3, 0, -6.2];
export const WATCH_FRIEND: V3 = [27.1, 0, -6.6];
export const GARDEN_GUIDE: V3 = [-53.7, 0, -12.6];
export const GARDEN_HERO: V3 = [-52.2, 0, -7.6];
export const GARDEN_FRIEND: V3 = [-50.4, 0, -7.9];
export const ROSE_POS: V3 = [-47, 0, -14.5];
export const CLIFF_GUIDE: V3 = [49.3, 0, -11.6];
export const CLIFF_HERO: V3 = [47.7, 0, -9.6];
export const CLIFF_FRIEND: V3 = [50.8, 0, -9.9];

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
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const lf = Math.max(0, f - s.a); // shot-local frame
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK: the giant dragon's blood tree fills
      // the mid-ground, umbrella canopy wide, red sap
      // already dripping from its trunk; the duo march
      // in below it — camera pushed in close so the duo
      // loom large in the foreground and the tree reads
      // big behind them (same proven framing as Mumi)
      return full(dolly([0.8, 2.6, 6.0], [0, 2.2, -17], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE PLATEAU TREK: dragon's blood forest
      // on pale limestone, cliffs, turquoise sea far
      // below; the trio treks the rocky path — dolly
      // wide to medium
      return full(dolly([-25.6, 3.8, 12.5], [-26.3, 2.0, -30], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 }));
    case 3: // THE BLEEDING: close on the trunk — the
      // guide scores the bark, vivid red resin oozes
      // and drips; the duo watch from close by
      return full(dolly([26.2, 2.7, 2.0], [26, 2.0, -24], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE RESIN: the guide holds up a hardened
      // ruby-red lump, stains a white cloth red; the
      // duo marvel at the bowl of resin
      return full(dolly([26.0, 2.6, -0.5], [26, 1.9, -20], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // RE-HOOK: THE ALIEN GARDEN — the trio walk
      // past desert roses, cucumber trees and mini
      // umbrella trees; the guide counts on his
      // fingers; a goat nibbles a sapling far behind
      return full(dolly([-51.6, 2.9, -0.5], [-51.6, 1.9, -26], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // THE ISOLATION: cliff edge over the turquoise
      // sea — the trio stand at the edge, gulls ride
      // the wind, the guide points at the empty horizon
      return full(dolly([49.3, 2.2, 3.6], [49.3, 1.5, -14], Math.exp(-0.0003 * lf), { fov: 44, roll: -0.006 }));
    case 7: // TWIST + PUNCHLINE: farewell at the giant
      // tree — the desert rose blooms at its base, the
      // duo bow to the tree, then back away waving as
      // the camera pulls out to the shot-1 framing
      return full({
        pos: mix3([0.8, 2.4, -3.5], [0.8, 2.6, 6.0], smooth(clamp01((u - 0.45) / 0.55))),
        look: mix3([0.3, 1.6, -16], [0, 2.2, -17], smooth(clamp01((u - 0.45) / 0.55))),
        fov: 48 + 1 * smooth(clamp01((u - 0.45) / 0.55)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
