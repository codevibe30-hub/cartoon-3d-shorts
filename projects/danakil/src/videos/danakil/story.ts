// Timeline of the Danakil short (Fafnir-ID format BARU
// 29 Nov 2026: FAKTA EKSTRIM, NO claim boards anywhere,
// EVERY character moves in every shot, brighter tone).
// Dallol in the Danakil Depression, Ethiopia: the
// hottest inhabited place on Earth — daytime 50°C, a
// 34.6°C yearly average (world record), ground ±120 m
// BELOW sea level, neon acid pools at pH < 0 boiling
// above 100°C, toxic sulfur fumes — and Afar salt miners
// who work there every day anyway. Line boundaries live
// in the L array (start frame of each script line +
// total), derived from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the boiling neon acid pool
// field itself — huge, bubbling, steaming — while the
// hero and his friend march in along the white salt
// path below, sweating, then point at it in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json (assembled VO 34.98 s,
// tempo-fixed x1.0199 to 34.30 s, under the 35 s cap).
// Line starts (frames): 2, 158, 291, 419, 529, 666, 771, 904;
// TOTAL 1029 = 34.30 s
export const L: number[] = [2, 158, 291, 419, 529, 666, 771, 904, 1029];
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
// Every camera looks roughly along -Z. The Dallol cone
// stands far behind the pool field; seven stage sets are
// spread across the depression, one per shot. Portrait
// half-FOV is only ~13-16 deg, so the heroes stay within
// |x| <= 2.6 of each shot camera's axis.
export const CONE_POS: V3 = [0, 0, -70];
export const HERO_SPOT: V3 = [1.35, 0, 4.4];
export const FRIEND_SPOT: V3 = [0.05, 0, 4.9];
export const TRAIL_HERO: V3 = [-26.3, 0, -4.4];
export const TRAIL_FRIEND: V3 = [-25.4, 0, -5.2];
export const CAMP_HERO: V3 = [25.3, 0, -3.2];
export const CAMP_FRIEND: V3 = [26.8, 0, -3.8];
export const POOL_HERO: V3 = [-24.3, 0, 15.2];
export const POOL_FRIEND: V3 = [-23.4, 0, 15.8];
export const ACID_HERO: V3 = [23.6, 0, -20.8];
export const ACID_FRIEND: V3 = [25.2, 0, -21.4];
export const FUM_HERO: V3 = [-22.9, 0, -22.9];
export const FUM_FRIEND: V3 = [-22.0, 0, -23.6];
export const MINE_HERO: V3 = [1.3, 0, -33.2];
export const MINE_FRIEND: V3 = [0.0, 0, -33.8];
export const MINER1_POS: V3 = [-2.6, 0, -35.6];
export const MINER2_POS: V3 = [2.8, 0, -36.4];
// the great acid pool of shot 5 + the rusty can the
// friend dips into it (world.ts animates the dissolve)
export const ACID_POOL_C: V3 = [24.3, 0, -24.8];
export const CAN_POS: V3 = [24.9, 0.55, -23.4];
// the mining flat of shot 7 (salt piles + camel route)
export const MINE_C: V3 = [0.65, 0, -35.4];
export const CAMEL_Z = -41;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "golden", "day", "day", "day", "day"];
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
    case 1: // HOOK: the boiling neon pool field fills
      // the mid-ground, the terraced cone behind it;
      // heroes march up the salt path, sweating
      return full(dolly([1.4, 4.0, 15.0], [0, 3.0, -34], Math.exp(-0.0001 * lf), { fov: 50 }));
    case 2: // DALLOL, 120 m BELOW THE SEA: the coloured
      // terraces — the pair trek up the mineral steps
      // over an endless white salt plain
      return full(dolly([-24.5, 3.4, 3.8], [-26.2, 2.0, -30], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.006 }));
    case 3: // 35°C ALL YEAR — golden camp: even at dusk
      // the pair still fan themselves on the mat
      return full(dolly([26.0, 3.1, 5.8], [26.1, 1.9, -26], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.006 }));
    case 4: // THE NEON POOL FIELD: a dozen acid pools
      // of lime, sulfur and rust; the pair tiptoe the
      // crust path between them
      return full(dolly([-22.5, 4.4, 24.5], [-24.2, 2.4, -30], Math.exp(-0.00025 * lf), { fov: 50 }));
    case 5: // RE-HOOK: pH BELOW ZERO — one big boiling
      // pool; a dipped can fizzes and dissolves
      return full(dolly([25.6, 3.4, -12.5], [24.0, 1.7, -32], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.008 }));
    case 6: // TOXIC FUMES: the fumarole field — sulfur
      // chimneys venting; the pair cough their way past
      return full(dolly([-19.6, 3.0, -15.5], [-23.2, 1.3, -30], Math.exp(-0.0003 * lf), { fov: 44, roll: -0.008 }));
    case 7: // TWIST + PUNCHLINE: the salt-mining flat —
      // Afar miners chop and load salt as if the heat
      // were nothing; pull wide back to the pools
      return full(dolly([2.2, 3.4, -24.5], [-0.6, 1.8, -38], Math.exp(-0.0001 * lf), { fov: 54 }));
    default:
      return full(dolly([1.4, 5.2, 13.5], [0, 4.6, -40], 1, { fov: 50 }));
  }
};

// ---------------- lens: depth of field ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const dofAt = (f: number): Dof => {
  const id = shotAt(f).id;
  switch (id) {
    case 1: return { f: 0, cInf: 0.55, focus: () => [0, 3.0, -16] };
    case 2: return { f: 0, cInf: 0.65, focus: () => [-26.2, 1.8, -12] };
    case 3: return { f: 0, cInf: 0.65, focus: () => [26.1, 1.8, -12] };
    case 4: return { f: 0, cInf: 0.55, focus: () => [-24.2, 3.0, -20] };
    case 5: return { f: 0, cInf: 0.65, focus: () => [24.0, 1.6, -23] };
    case 6: return { f: 0, cInf: 0.7, focus: () => [-22.3, 1.2, -24] };
    case 7: return { f: 0, cInf: 0.6, focus: () => [0.4, 1.6, -35] };
    default: return { f: 0, cInf: 0.65, focus: () => [0, 3, -20] };
  }
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
