// Timeline of the AUTOBAHN (fuel fine) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// AUTOBAHN: running out of fuel on the German
// Autobahn is illegal — StVO §18 bans stopping
// except in a genuine emergency, and an empty
// tank counts as preventable negligence, fined
// €30–€70 plus towing. ~70% of the Autobahn
// has no speed limit at all. Line boundaries
// live in the L array (start frame of each
// script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7
// shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a RED CAR stalled dead on the shoulder, hood
// open, hazard lights blinking, while traffic
// STREAKS past it at full speed; the trio
// ALREADY there beside it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — PLACEHOLDER from the previous episode
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [0, 138, 245, 348, 445, 547, 633, 753, 1040];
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
// Autobahn sets along X: A the stalled car (0),
// B the highway panorama (-30), C the giant
// speedometer (+30), D the no-stopping sign
// (+60), E the fuel gauge (+90), F the fine +
// tow truck (+120), G the petrol station
// (+150). Each set: an asphalt shoulder along
// -Z at y=0 (x within ±6.5 of the centre),
// grass + pines + hills behind and beside it,
// and the trio standing mid-shoulder. Portrait
// half-FOV is only ~14-16 deg, so the actors
// stay within |x| <= 1.4 of the shoulder axis;
// corridors were checked for the WHOLE move of
// every shot: no pole, sign, tree or truck
// stands between a camera and its actors. NO
// flat plane pokes above a set's silhouette
// (the floating-rectangle lesson): signs are
// discs on poles, the ticket is a board on
// legs, the gauge is a dial on a stand —
// never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the shoulder, per set (y =
// GROUND_Y; cast adds its idle bob): the
// POLICEMAN (German traffic police) at the far
// side, the HERO mid-shoulder, the FRIEND near
// the camera.
const streetSpots = (cx: number) => ({
  guide: [cx - 1.25, GROUND_Y, -8.15] as V3,
  hero: [cx + 0.02, GROUND_Y, -7.0] as V3,
  friend: [cx + 1.3, GROUND_Y, -6.0] as V3,
});
export const A_STREET = streetSpots(0);
export const B_STREET = streetSpots(-30);
export const C_STREET = streetSpots(30);
export const D_STREET = streetSpots(60);
export const E_STREET = streetSpots(90);
export const F_STREET = streetSpots(120);
export const G_STREET = streetSpots(150);

// Background drivers per shot: [x off
// chamber centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2
// or z < -10 / z > -4) and wave / point / cheer
// the whole shot (their wave phase is driven by
// cast.ts). ALL 4-tuples: [ox, oz, sc, vi] —
// destructure FOUR elements, never three (the
// Lesson from the previous episode: a 3-element destructure
// feeds the scale into `vi` and crashes on
// VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const CROWD_A: VillagerSpot[] = [
  [-3.4, -9.5, 1, 0], [-4.6, -6.5, 1, 1], [3.6, -9.0, 1, 2], [4.8, -6.2, 1, 3],
  [-2.6, -11.5, 0.9, 4], [2.8, -12.0, 0.9, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const DRIVERS_B: VillagerSpot[] = [
  [-3.8, -10.5, 1, 1], [4.2, -9.5, 1, 4], [-5.2, -6.0, 0.95, 6], [5.4, -7.5, 0.95, 2],
];
export const SPEEDERS_C: VillagerSpot[] = [
  [-3.2, -8.6, 1, 8], [-1.9, -8.9, 1, 0], [1.9, -8.9, 1, 4], [3.2, -8.6, 1, 5],
];
export const READERS_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const KIDS_F: VillagerSpot[] = [
  [-2.2, -9.2, 0.8, 9], [2.4, -9.4, 0.8, 10],
];
export const WAVERS_G: VillagerSpot[] = [
  [-3.0, -9.6, 1, 11], [3.0, -9.6, 1, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT German day, warm FRONT light (day preset
// re-aimed az 150 / el 34 — the Tarsius cure:
// never a backlight preset again).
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
    case 1: // HOOK: the stalled car IS the frame —
      // a RED CAR dead on the shoulder, hood
      // open, hazards blinking, traffic
      // STREAKING past both sides; the trio
      // ALREADY there, the hero gaping and
      // pointing at the open hood; a slow dolly
      // toward the car, green hills behind
      return full(dolly([0.3, 2.0, 1.5], [0.3, 1.7, -11], Math.exp(-0.00035 * lf), { fov: 50 }));
    case 2: // THE AUTOBAHN: the long highway
      // receding away, guardrails, a wind
      // turbine turning, green hills and pines —
      // the policeman points down the road, two
      // drivers walk past waving; gentle tracking
      return full(dolly([-29.6, 3.4, 7.5], [-30, 3.0, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 3: // NO SPEED LIMIT: the giant
      // speedometer dial, needle pinned high,
      // the white no-limit sign beside it; the
      // hero stares at the needle in disbelief;
      // slow push-in to the dial
      return full(dolly([30.2, 2.2, 4.6], [30.2, 3.2, -10], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 4: // NO STOPPING: the giant blue
      // no-stopping sign — red ring, red cross;
      // the policeman holds up a stop hand, the
      // hero reads the sign; a slow push-in
      return full(dolly([60.1, 2.6, 3.2], [60.1, 3.4, -8.5], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 5: // THE EMPTY TANK (re-hook): a giant
      // fuel gauge, needle on E, red warning
      // light blinking; the hero shakes an empty
      // jerry can upside down; a slow drift in
      return full(dolly([90.1, 2.5, 4.8], [90.1, 3.0, -9.5], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // THE FINE: a giant €70 ticket and
      // the yellow tow truck hooking the red car;
      // the hero holds the ticket in disbelief,
      // two kids count euro coins; the slowest
      // dolly
      return full(dolly([120.2, 2.5, 8.0], [120.2, 2.8, -10], Math.exp(-0.00022 * lf), { fov: 46 }));
    case 7: // FAREWELL + PUNCHLINE LOOP: the
      // petrol station — canopy and pump, the
      // trio laughing and waving goodbye as the
      // camera pulls back and up over the whole
      // highway
      return full({
        pos: mix3([150.2, 2.8, 5.0], [150.2, 5.2, 14.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 3.2, -12], [150.2, 4.5, -14], smooth(clamp01((u - 0.2) / 0.7))),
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
