// Timeline of the SEMERU short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// SEMERU — THE MOUNTAIN THAT ERUPTS EVERY
// 20 MINUTES: in East Java, the highest
// volcano in Java (Mahameru 3,676 m) erupts
// in small bursts almost every 20-30 minutes
// from the Jonggring Saloko crater. On 4 Dec
// 2021 a pyroclastic flow buried villages
// and killed 57 people. Hikers are banned
// from the crater (toxic gas) yet thousands
// hike the trail past Ranu Kumbolo every year.
// Tone: BRIGHT Java mountain day — graded
// blue sky, layered clouds, grey volcano
// cone, warm front key (day az 150 / el 34),
// golden hour for the sunrise punchline.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT erupting Semeru cone filling the
// frame, an ash column rising from the crater,
// the hero pointing at it in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (85 words, VO
// 27.11 s: starts 0.06 / 6.37 / 12.99 / 18.03 /
// 23.13 s). TOTAL stays 1040 = 34.67 s so the
// render splits into exactly 20 windows of 52
// frames — the 20-parallel rule, 29 Nov 2026.
// (The VO ends ~7.5 s before the render ends;
// the closing shot holds on the waving sunrise
// crowd over the music.)
export const L: number[] = [2, 191, 390, 541, 694, 1040];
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
// Semeru sets along X: A the erupting cone
// hook (0), B the Mahameru peak trail (-30),
// C the ash-buried village (+30), D Ranu
// Kumbolo lake (+60), E the sunrise (+90).
// Each set: VOLCANIC SLOPE ground at y=0
// (dark soil + grass, z +9 to -9), the
// SEMERU CONE far behind at z -28 (base
// radius 7.5, height 13 — a full 3D volume,
// NEVER between a camera and the actors),
// pine trees at the set edges, boulders.
// THE CONE IS FAR: its base front edge is at
// z -20.5, so the trio standing at z -6..-8.15
// can NEVER be inside it (the Bromo lesson:
// no floating hats). The crater smoke/ash
// plume rises from the cone top (y 13+).
// Portrait half-FOV is only ~14-16 deg, so
// the actors stay within |x| <= 1.4 of the
// plaza axis and the CROWD stays within
// |x| <= 3.2 near (z -6..-9) or |x| <= 4.4
// far (z <= -10.5) — the earlier-episode lesson: a
// crowd member at |x| 4.8, z -8.6 was clipped
// by the right frame edge. No prop stands
// between a camera and its actors.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90];

// Actor spots on the slope, per set (y =
// GROUND_Y; cast adds its idle bob): the
// HIKER at the far side, the HERO mid-slope,
// the FRIEND near the camera.
const plazaSpots = (cx: number) => ({
  elder: [cx - 1.25, GROUND_Y, -8.15] as V3,
  hero: [cx + 0.02, GROUND_Y, -7.0] as V3,
  friend: [cx + 1.3, GROUND_Y, -6.0] as V3,
});
export const A_PLAZA = plazaSpots(0);
export const B_PLAZA = plazaSpots(-30);
export const C_PLAZA = plazaSpots(30);
export const D_PLAZA = plazaSpots(60);
export const E_PLAZA = plazaSpots(90);

// The RANGER's spot per shot: [x off set
// centre, z]. Shot 2 walks the trail with
// the group; shot 5 waves at the sunrise;
// other shots park him out of the corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -8.0], [-2.0, -7.2], [0, -8.0],
  [2.4, -6.8], [2.4, -8.0],
];
// The HIKER's spot per shot: [x off set centre, z].
// Shot 3 points at the ash-buried houses;
// shot 5 waves at the sunrise; other shots
// park him out of the corridor.
export const HIKER_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [-2.6, -7.6],
  [0, -8.0], [-2.4, -8.0],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.0] (near camera, right of hero).
// Shot 3 parks him LEFT of the hero ([-2.2, -7.5])
// so the shot-3 push-in camera keeps him in frame.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.0], [1.3, -6.0], [-2.2, -7.5],
  [1.3, -6.0], [1.3, -6.0],
];

// Background crowd per shot:
// [x off set centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer the whole
// shot (their wave phase is driven by cast.ts).
// ALL 5-tuples: [ox, oz, sc, vi, tag?]
// — destructure FIVE elements, never four
// (the Bengkala lesson: a short destructure
// feeds the scale into `vi` and crashes on
// CROWD[0.8]).
export type KidSpot = [number, number, number, number, string?];
export const HOOK_A: KidSpot[] = [
  [-3.0, -8.6, 0.8, 0], [3.0, -8.4, 0.8, 1], [-2.2, -6.5, 0.8, 2], [2.4, -6.2, 0.8, 3],
  [-3.8, -10.5, 0.8, 4], [3.8, -10.8, 0.8, 5],
];
export const TRAIL_B: KidSpot[] = [
  [-3.2, -8.6, 0.8, 1], [3.4, -8.4, 0.8, 4], [-2.6, -6.0, 0.8, 6], [2.8, -7.5, 0.8, 2],
];
export const VILLAGE_C: KidSpot[] = [
  [-3.0, -7.0, 0.8, 8], [-1.9, -8.6, 0.8, 0], [1.9, -8.6, 0.8, 4], [3.2, -8.4, 0.8, 5],
];
export const LAKE_D: KidSpot[] = [
  [-3.4, -8.6, 1, 2], [3.4, -8.6, 1, 1], [-2.4, -7.0, 0.8, 6], [2.6, -7.2, 0.8, 7],
];
export const SUNRISE_E: KidSpot[] = [
  [-3.0, -8.6, 0.8, 11], [3.0, -8.6, 0.8, 12], [-4.2, -10.5, 0.8, 8], [4.2, -10.5, 0.8, 5],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for the bright Java mountain day (warm
// FRONT key az 150 / el 34); golden for the
// sunrise punchline (shot 5).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "golden"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 10 };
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
    case 1: // HOOK: the GIANT ERUPTING CONE
      // IS the frame — the grey volcano fills
      // the frame, the ash column already
      // rising from the crater, the hero
      // pointing at it in shock. A slow dolly
      // toward the cone.
      return full(dolly([0.3, 4.5, 6.0], [0.3, 6.0, -28], Math.exp(-0.00035 * lf), { fov: 55 }));
    case 2: // THE TRAIL: the Mahameru peak and
      // the smoking Jonggring Saloko crater,
      // the hero and friend hiking the trail;
      // slow push-in.
      return full(dolly([-31.5, 4.2, 9.0], [-30, 2.5, -14], Math.exp(-0.0004 * lf), { fov: 54 }));
    case 3: // THE ASH VILLAGE (re-hook): houses
      // buried under grey ash from the 2021
      // eruption, the hero covering his nose,
      // the friend pointing at the ruins; slow
      // push-in.
      return full(dolly([30.5, 4.0, 5.5], [30, 2.5, -12], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // RANU KUMBOLO: the blue crater lake
      // on the hiking trail, hikers resting at
      // the shore, the hero pointing at the
      // lake; gentle push-in.
      return full(dolly([60.2, 4.2, 6.0], [60, 2.0, -14], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 5: // THE SUNRISE PUNCHLINE: golden
      // sunrise over the smoking cone, the
      // trio and the crowd waving from the
      // slope as the camera pulls back and up
      // over the whole scene.
      return full({
        pos: mix3([90.2, 5.0, 9.0], [90.2, 8.0, 18.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([90.2, 4.0, -16], [90.2, 3.5, -18], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 6 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
