// Timeline of the Bakar Batu short (Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards,
// EVERY character moves in every shot, brighter tone)
// — in the SAMPLE three.js style (Baginda Raja 29 Nov
// 2026 ~18:48 WIB): flat 2D bean-head sprites acting
// inside a 3D toon world. Bakar Batu, Papua highlands:
// river stones are burned in a big fire until they
// glow red-hot, arranged in a leaf-lined earth pit,
// and sweet potatoes, greens and meat cook purely
// from the stones' heat — no pot at all. A communal
// feast tradition thousands of years old, one of the
// oldest cooking methods in Indonesia. Line
// boundaries live in the L array (start frame of each
// script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8. VISUAL CORE: frame 0 is
// the stone fire itself — a pile of river stones
// glowing orange inside dancing flames, the prepared
// leaf-lined pit beside it, while the hero and his
// friend march in below it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (assembled 30 Nov): VO total 32.734 s; TOTAL padded
// to 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026. The last line ends ~32.66 s; the final
// ~2 s of shot 7 are the feast wave-out over music
// (no tempo fix: 32.734 < 34.21).
// Line starts (frames): 2, 125, 235, 346, 474, 619, 736, 868.
export const L: number[] = [2, 125, 235, 346, 474, 619, 736, 868, 1040];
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
// are spread across the Papua highland valley, one per
// shot group. Portrait half-FOV is only ~13-16 deg, so
// the heroes stay within |x| <= 2.6 of each shot
// camera's axis. Shot 1 + 7 share the main fire
// (loop bookend) — the proven Socotra/Mumi geometry:
// duo spots sit ~8 deg off-axis, bodies to ~12.4 deg
// vs the ~14.3 deg portrait half-FOV.
export const FIRE_POS: V3 = [0, 0, -16];
export const ELDER_POS: V3 = [-2.7, 0, -14.4];
export const HERO_SPOT: V3 = [0.9, 0, -1.6];
export const FRIEND_SPOT: V3 = [-0.5, 0, -1.3];
export const PIT_A: V3 = [0.4, 0, -10.8];
export const TREK_HERO: V3 = [-26.5, 0, 2.0];
export const TREK_FRIEND: V3 = [-25.2, 0, 2.6];
export const TREK_ELDER: V3 = [-27.2, 0, 3.0];
export const FIRE2_POS: V3 = [26, 0, -13];
export const FIRE2_ELDER: V3 = [24.1, 0, -10.2];
export const WATCH_HERO: V3 = [25.3, 0, -6.2];
export const WATCH_FRIEND: V3 = [27.1, 0, -6.6];
export const PIT_POS: V3 = [-52, 0, -13];
export const PIT_ELDER: V3 = [-54.0, 0, -11.4];
export const PIT_HERO: V3 = [-52.3, 0, -7.4];
export const PIT_FRIEND: V3 = [-50.5, 0, -7.7];
export const FEAST_POS: V3 = [49, 0, -13];
export const FEAST_ELDER: V3 = [49.3, 0, -11.6];
export const FEAST_HERO: V3 = [47.7, 0, -9.6];
export const FEAST_FRIEND: V3 = [50.8, 0, -9.9];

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
    case 1: // HOOK: the great stone fire fills the
      // mid-ground, flames dancing over the glowing
      // river stones, the leaf-lined pit waiting
      // beside it; the duo march in below it — camera
      // pushed in close so the duo loom large in the
      // foreground and the fire reads big behind them
      return full(dolly([0.8, 2.6, 6.0], [0, 2.2, -17], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE VALLEY TREK: green highland valley,
      // winding river, honai huts, wavy sweet-potato
      // gardens; the trio treks the dirt path toward
      // the feast ground — dolly wide to medium
      return full(dolly([-25.6, 3.8, 12.5], [-26.3, 2.0, -30], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 }));
    case 3: // THE HEATING: close on the second fire —
      // the elder stacks river stones into the flames
      // with a wooden tong, the stones glow orange;
      // the friend fans the fire with a big leaf
      return full(dolly([26.2, 2.7, 2.0], [26, 2.0, -24], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE PIT: the leaf-lined earth pit — the
      // elder and hero carry glowing stones over with
      // wooden tongs, the friend lays leaf parcels of
      // food on top of the stones
      return full(dolly([-51.6, 2.9, -0.5], [-51.6, 1.9, -26], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // NO POT AT ALL: the pit is covered —
      // leaf parcels buried under big leaves and
      // another layer of hot stones, steam curling
      // out; the hero flips an empty pot upside down
      return full(dolly([-52.4, 2.6, 0.8], [-52.0, 1.8, -24], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.005 }));
    case 6: // RE-HOOK: THE FEAST — the whole village
      // circles the great leaf mat, everyone moving;
      // the elder raises his arms and tells of a
      // tradition thousands of years old
      return full(dolly([49.3, 2.2, 3.6], [49.3, 1.5, -14], Math.exp(-0.0003 * lf), { fov: 44, roll: -0.006 }));
    case 7: // TWIST + PUNCHLINE: the pit beside the
      // fire is OPENED — a burst of steam, golden
      // roasted sweet potatoes inside; the duo grab
      // one each, blow on it, bite in delight as the
      // camera pulls out to the shot-1 framing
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
