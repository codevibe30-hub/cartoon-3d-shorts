// Timeline of the BASTOY PRISON (prison without walls) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// BASTOY: Bastøy Prison on Bastøy Island,
// Norway — a low-security prison with NO walls,
// NO bars, NO barbed wire: 115 inmates live in
// wooden cottages, work the prison farm, cook
// their own meals; guards unarmed, no uniforms;
// only 5 staff stay overnight; recidivism 16%
// vs ~70% European average. Line boundaries
// live in the L array (start frame of each
// script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7
// shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT prison GATE standing WIDE OPEN in an
// open green field, NO wall, NO fence anywhere;
// the trio ALREADY walking in from the ferry
// dock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — PLACEHOLDER from the previous episode
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 122, 234, 355, 479, 596, 714, 832, 1040];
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
// Every camera looks roughly along -Z. Seven
// island sets along X: A the open gate (0),
// B the cottage row panorama (-30), C the
// bar-less cottage door (+30), D the farm
// (+60), E the leisure dock + tennis (+90),
// F the night of five lanterns (+120), G the
// wide farewell (+150). Each set: a grass
// clearing at y=0 (x within ±6.5 of the
// centre), the blue fjord far behind at
// z≈-95, green hills + pines, and the trio
// walking mid-clearing. Portrait half-FOV is
// only ~14-16 deg, so the actors stay within
// |x| <= 1.4 of the plaza axis; corridors
// were checked for the WHOLE move of every
// shot: no gate post, cottage, animal or
// court stands between a camera and its
// actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the gate is posts + swung-open doors on a
// stone base, cottages are full buildings,
// the tennis court is a flat ground plane —
// never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// GUIDE (Bastoy guard, civilian clothes) at
// the far side, the HERO mid-clearing, the
// FRIEND near the camera.
const plazaSpots = (cx: number) => ({
  guide: [cx - 1.25, GROUND_Y, -8.15] as V3,
  hero: [cx + 0.02, GROUND_Y, -7.0] as V3,
  friend: [cx + 1.3, GROUND_Y, -6.0] as V3,
});
export const A_PLAZA = plazaSpots(0);
export const B_PLAZA = plazaSpots(-30);
export const C_PLAZA = plazaSpots(30);
export const D_PLAZA = plazaSpots(60);
export const E_PLAZA = plazaSpots(90);
export const F_PLAZA = plazaSpots(120);
export const G_PLAZA = plazaSpots(150);

// Background inmates per shot: [x off
// chamber centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2
// or z < -10 / z > -4) and wave / point / cheer
// the whole shot (their wave phase is driven by
// cast.ts). ALL 4-tuples: [ox, oz, sc, vi] —
// destructure FOUR elements, never three (the
// Bengkala lesson: a 3-element destructure
// feeds the scale into `vi` and crashes on
// VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const CROWD_A: VillagerSpot[] = [
  [-3.4, -9.5, 1, 0], [-4.6, -6.5, 1, 1], [3.6, -9.0, 1, 2], [4.8, -6.2, 1, 3],
  [-2.6, -11.5, 0.9, 4], [2.8, -12.0, 0.9, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const WALKERS_B: VillagerSpot[] = [
  [-3.8, -10.5, 1, 1], [4.2, -9.5, 1, 4], [-5.2, -6.0, 0.95, 6], [5.4, -7.5, 0.95, 2],
];
export const DOOR_C: VillagerSpot[] = [
  [-3.2, -8.6, 1, 8], [-1.9, -8.9, 1, 0], [1.9, -8.9, 1, 4], [3.2, -8.6, 1, 5],
];
export const FARM_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const LEISURE_E: VillagerSpot[] = [
  [-3.4, -9.5, 1, 0], [-4.6, -6.5, 1, 1], [3.6, -9.0, 1, 2], [4.8, -6.2, 1, 3],
  // the fisherman at the end of the dock + the tennis player on the court
  [3.8, -15.2, 1, 8], [-3.8, -13.5, 1, 9],
];
export const GUARDS_F: VillagerSpot[] = [
  // five adult guards in a row (outfit indices are all adults, never kids)
  [-2.2, -9.2, 1, 1], [-1.1, -9.4, 1, 3], [0.0, -9.5, 1, 4], [1.1, -9.4, 1, 11], [2.2, -9.2, 1, 13],
];
export const WAVERS_G: VillagerSpot[] = [
  [-3.0, -9.6, 1, 11], [3.0, -9.6, 1, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT Norwegian day, warm FRONT light (day
// preset az 150 / el 34 — the Tarsius cure:
// never a backlight preset again). Shot 5 is
// golden evening, shot 6 is night (front-left
// cool key, characters stay readable).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "golden", "night", "day"];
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
    case 1: // HOOK: the GATE IS the frame — a
      // GIANT prison gate standing WIDE OPEN in
      // an open green field, NO wall, NO fence
      // anywhere — just two wooden posts and
      // doors swung open; the fjord and pine
      // forest behind; the trio ALREADY walking
      // in from the ferry dock, the hero gaping
      // up and pointing at the open gate, the
      // guard leading, the friend waving; a slow
      // dolly along the gate
      return full(dolly([0.3, 2.6, 1.5], [0.3, 3.4, -13], Math.exp(-0.00035 * lf), { fov: 50 }));
    case 2: // THE ISLAND: a row of red-white
      // Norwegian wooden cottages along the
      // fjord, pines and a small ferry in the
      // distance — the guard points along the
      // cottages, two inmates walk past waving;
      // gentle tracking
      return full(dolly([-29.6, 3.6, 7.5], [-30, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 3: // THE DOOR WITHOUT BARS: a wooden
      // cottage door standing OPEN, no bars —
      // the hero pushes the door in awe, the
      // guard shows his EMPTY hands, inmates in
      // casual clothes walk in and out; slow
      // push-in to the door
      return full(dolly([30.2, 2.4, 4.6], [30.2, 3.4, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 4: // THE FARM: inmates working the
      // field — sheep, cows, chickens; the hero
      // holds a PITCHFORK in his raised hand,
      // the friend feeds the chickens, the
      // guard lifts a sack; a slow dolly
      return full(dolly([60.1, 2.8, 3.2], [60.1, 3.6, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 5: // LEISURE (golden evening): a wooden
      // dock on the fjord (an inmate fishing),
      // a tennis court, a horse; the trio laugh,
      // inmates play tennis and ride; a slow pan
      return full(dolly([90.1, 2.6, 4.8], [90.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // FIVE LANTERNS (night, re-hook):
      // the dark island, cottage windows glowing
      // warm, the MOON in the sky; FIVE guards
      // in a row holding lanterns, the hero
      // counting on his fingers; the slowest
      // pull-back
      return full(dolly([120.2, 2.8, 8.0], [120.2, 3.4, -12], Math.exp(-0.00022 * lf), { fov: 46 }));
    case 7: // FAREWELL + PUNCHLINE LOOP: the
      // whole island at sunrise — the cottages,
      // the farm, the fjord, the ferry; the trio
      // laughing and waving goodbye as the camera
      // pulls back and up over the whole island
      return full({
        pos: mix3([150.2, 3.0, 5.0], [150.2, 7.0, 16.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 3.4, -13], [150.2, 5.0, -15], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 4 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
