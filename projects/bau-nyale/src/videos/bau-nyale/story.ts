// Timeline of the BAU NYALE short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// BAU NYALE, LOMBOK — once a year, for just a
// few hours before dawn around the full moon
// (Feb-Mar, Sasak calendar), the sea at Seger
// Beach fills with nyale: colourful palolo sea
// worms (Palola viridis) rising to spawn.
// Thousands of Sasak people wade in with nets
// and buckets to catch them. Legend says the
// nyale are Princess Mandalika, who threw
// herself from the Seger cliff into the sea so
// rival princes would not go to war over her —
// and who returns as the worms, a blessing for
// everyone. Wake up late and they are GONE
// until next year.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the dawn sea ALREADY carpeted with wriggling
// red-green nyale while the crowd surges into
// the shallows scooping with nets, huge and
// moving from the very first frame.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json.
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 198, 343, 499, 631, 1040];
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
// sets along X: A the hook beach at dawn (0),
// B the scooping close over the water (-30),
// C the Seger cliff of the legend (+30), D the
// tasting beach after the hunt (+60), E the
// same beach in bright morning, empty (+90).
// Land surface is y = 0 everywhere; the sea
// water sits just below at y = -0.06. On the
// beach sets the sand strip is z >= -6; open
// water is z < -6.
export const SET_CXS = [0, -30, 30, 60, 90];
export const GROUND_Y = 0;
// the Seger cliff on set C (local coords): the
// princess stands on top at CLIFF_TOP_Y and
// dives toward the water at DIVE_Z
export const CLIFF: [number, number] = [-3.5, -9];
export const CLIFF_TOP_Y = 5.4;
export const DIVE_X = 1.5;
export const DIVE_Z = -13.5;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Pre-dawn gold for the hunt and the legend
// (shots 1-4), bright day for the empty beach
// the morning after (5).
const LIGHTS_OF_SHOT: Light[] = ["golden", "golden", "golden", "golden", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — all
// HARD cuts here: every shot is a different
// scale/framing (beach wide / water close /
// cliff / tasting / empty beach), no dissolve.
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
// stands on land/water at y 0; every camera
// below keeps feet around y 1000-1250 px —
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
    case 1: // HOOK: low on the beach — the sea
      // fills the frame, ALREADY carpeted with
      // wriggling nyale; the crowd surges in
      // through the shallows scooping, hero +
      // friend wading toward camera with nets.
      return full(dolly([0.6, 1.5, 7.6], [-0.3, 0.9, -11], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE SCOOP: closer over the water —
      // nets dip and lift full of red-green
      // worms around the hero + friend, buckets
      // filling on the sand edge behind them.
      return full(dolly([-29.2, 2.1, 8.5], [-30, 0.9, -11], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE LEGEND: the Seger cliff at
      // dawn — the princess small but clear on
      // top of the rock, the crowd of princes
      // and villagers watching from the beach
      // below; she spreads her arms and DIVES.
      return full(dolly([31.2, 2.4, 11.5], [29.3, 2.6, -11], Math.exp(-0.00012 * lf), { fov: 56 }));
    case 4: // THE TASTING: stalls and mats on
      // the sand — bowls of nyale, the hero
      // dares a raw bite, the friend laughs.
      return full(dolly([60.4, 2.0, 10.5], [60, 1.0, -10], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 5: // TOO LATE (twist): bright morning —
      // the same beach EMPTY, the sea calm; the
      // hero sprints in with an empty net, the
      // friend points at the high sun, shrugging.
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
