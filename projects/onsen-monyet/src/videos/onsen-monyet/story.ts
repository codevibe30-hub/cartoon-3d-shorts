// Timeline of the ONSEN MONYET JEPANG short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// ONSEN MONYET, JIGOKUDANI NAGANO — the only
// place on Earth where wild monkeys bathe in a
// hot spring. Every winter the Japanese
// macaque troop comes down from the snowy
// mountains to soak in the onsen pool, snow
// piled on their heads, bodies in steaming
// water. The habit began in 1963, when a young
// monkey slipped into the Korakukan inn's
// outdoor bath after watching human guests
// soak — the troop copied it, and it is now
// culture passed down the generations. A 2018
// Kyoto University study proved bathing lowers
// their stress hormones. When the weather
// warms up, the pool stands empty — the
// monkeys refuse to bathe until the snow falls
// again.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the steaming onsen pool ALREADY full of
// snow-capped bathing monkeys, huge and moving
// from the very first frame.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json.
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 167, 389, 619, 829, 1040];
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
// sets along X: A the hook pool (0), B the
// close pool edge (-30), C the Korakukan inn
// of 1963 (+30), D the mother-and-baby pool
// edge (+60), E the same pool in warm season,
// empty (+90).
// Snow ground is y = 0 everywhere; the onsen
// pool water sits just below at y = -0.06.
// The pool basin (local coords) spans x -4..4,
// z -14..-6, ringed with stones; the snow
// bank the cast stands on is z >= -5.
export const SET_CXS = [0, -30, 30, 60, 90];
export const GROUND_Y = 0;
// pool centre (local coords) + the dive rock
// on set C: the young monkey jumps from the
// rock top into the pool at DIVE_X/DIVE_Z
export const POOL: [number, number] = [0, -10];
export const ROCK: [number, number] = [2.5, -6.2];
export const ROCK_TOP_Y = 1.6;
export const DIVE_X = 0;
export const DIVE_Z = -10;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Winter day light for the snowy present
// (shots 1, 2, 4, 5); warm GOLDEN hour for the
// 1963 flashback at the wooden inn (shot 3).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "golden", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — all
// HARD cuts here: every shot is a different
// scale/framing (pool wide / pool close /
// inn flashback / mother-baby / empty pool),
// no dissolve.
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
// subtitle zone (~y 1682-1920 px). Everyone
// stands on snow at y 0 (or soaks in the pool
// with head + shoulders above water); every
// camera below keeps feet around y 1000-1250 px —
// clear of the subtitle zone for the FULL shot.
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
    case 1: // HOOK: low at the pool edge — the
      // steaming pool fills the frame, ALREADY
      // full of snow-capped soaking monkeys;
      // hero + friend walk in from the side,
      // pointing in disbelief.
      return full(dolly([0.6, 1.5, 7.6], [-0.3, 0.9, -11], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE SOAK: closer over the pool —
      // monkeys submerged to the chin, eyes
      // closed in bliss, a little one rubbing
      // the snow on its head; hero crouches at
      // the rim, friend lifts a camera.
      return full(dolly([-29.2, 2.1, 8.5], [-30, 0.9, -11], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // 1963: the wooden Korakukan inn at
      // golden hour — the young monkey peeks
      // from behind a snow rock, then SPLASHES
      // into the bath; the troop at the rim
      // turns, gasps, then follows one by one.
      return full(dolly([31.2, 2.4, 11.5], [29.3, 2.6, -11], Math.exp(-0.00012 * lf), { fov: 56 }));
    case 4: // MOTHER + BABY: at the pool rim a
      // mother soaks hugging the baby clinging
      // to her chest; hero + friend watch from
      // a respectful distance, taking notes.
      return full(dolly([60.4, 2.0, 10.5], [60, 1.0, -10], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 5: // WARM SEASON (twist): bright day —
      // the same pool EMPTY and still, not a
      // monkey in sight; the hero stands at the
      // rim looking around, the friend points
      // at the clear sky and shrugs.
      return full({
        pos: mix3([91.6, 2.1, 10.4], [91.0, 1.9, 9.8], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([90.0, 1.4, -12], [89.8, 1.4, -12.5], smooth(clamp01((u - 0.2) / 0.7))),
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
