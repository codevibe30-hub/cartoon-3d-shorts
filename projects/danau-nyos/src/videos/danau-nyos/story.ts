// Timeline of the DANAU NYOS short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// LAKE NYOS, CAMEROON — on 21 August 1986 the
// crater lake burped out ±1.6 million tonnes of
// CO2 trapped beneath its surface (a limnic
// eruption). The invisible cloud, heavier than
// air, rolled down into the valley and killed
// ±1,746 people and thousands of livestock in
// one night — no sound, no fire, no warning.
// Today degassing pipes fountain water skyward
// to bleed the gas off slowly.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the calm golden lake ALREADY erupting: a
// thick white gas cloud bursts from the surface
// and rolls down toward the valley, huge and
// moving from the very first frame, the hero
// and friend recoiling on the shore path.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json.
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 232, 441, 599, 742, 1040];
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
// sets along X: A the hook lake shore (0),
// B the eruption close over the lake (-30),
// C the valley village at dusk (+30), D the
// same village the morning after (+60), E the
// degassing pipe on the lake today (+90).
// Land surface is y = 0 everywhere; the lake
// water sits just below at y = -0.06. On the
// lake sets the shore strip is z >= -6; open
// water is z < -6.
export const SET_CXS = [0, -30, 30, 60, 90];
export const GROUND_Y = 0;
// where the gas bursts out of the lake on sets
// A / B / E (local coords, x off set centre)
export const VENT: [number, number] = [0, -15];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Golden late light for the disaster (shots
// 1-3), dawn gold the morning after (4),
// bright day for the degassing pipe today (5).
const LIGHTS_OF_SHOT: Light[] = ["golden", "golden", "golden", "golden", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — all
// HARD cuts here: every shot is a different
// scale/framing (shore / eruption / village /
// empty village / pipe), so no dissolve.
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
// stands on land at y 0; every camera below
// keeps feet around y 1000-1200 px — clear of
// the subtitle zone for the FULL shot.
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
    case 1: // HOOK: low on the shore path —
      // the lake fills the frame, the gas cloud
      // ALREADY bursting out of the vent and
      // rolling toward camera; hero + friend
      // recoil on the path at the sides.
      return full(dolly([0.8, 1.8, 10.5], [-0.3, 1.5, -13], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE ERUPTION: closer over the
      // water — the vent boils, a white column
      // mushrooms up and spills outward; hero
      // points from the shore ledge at left.
      return full(dolly([-28.6, 2.4, 7.5], [-29.9, 1.6, -15], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE VILLAGE (re-hook): the street
      // runs away from camera between houses;
      // villagers stroll home while the gas
      // creeps in from the far end of the street.
      return full(dolly([30.5, 2.4, 10.5], [30, 1.0, -14], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 4: // THE MORNING AFTER: the same
      // street, empty and silent at dawn — the
      // hero + friend walk slowly up it.
      return full(dolly([59.0, 2.2, 9.5], [60, 1.0, -12], Math.exp(-0.00015 * lf), { fov: 54 }));
    case 5: // THE PIPE TODAY: bright day — the
      // degassing pipe fountains water high
      // over the lake centre-back; hero +
      // friend grin on the shore in front.
      return full({
        pos: mix3([91.8, 2.2, 10.2], [91.2, 2.0, 9.6], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([90.0, 1.7, -14], [89.8, 1.7, -14.5], smooth(clamp01((u - 0.2) / 0.7))),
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
