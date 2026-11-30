// Timeline of the WAITOMO GLOWWORM CAVES (New
// Zealand) short (Fafnir-ID format BARU 29 Nov
// 2026: FAKTA EKSTRIM, NO claim boards, EVERY
// character moves in every shot, brighter tone)
// — in the SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. WAITOMO: a limestone cave whose ceiling
// carries THOUSANDS of Arachnocampa luminosa
// larvae — and their blue-green glow is not a
// light show, it is a DEATH TRAP: every larva
// dangles dozens of sticky glowing silk threads,
// and any insect drawn to the light sticks fast,
// is reeled in and eaten alive. Below them the
// tour boat drifts down an underground river in
// TOTAL darkness and TOTAL silence. Line
// boundaries live in the L array (start frame of
// each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7
// shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// the cave ceiling FILLING the frame with
// thousands of pulsing blue-green glow points
// and beaded trap threads hanging down, the
// trio's boat ALREADY gliding in beneath them.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 105, 218, 359, 485, 625, 761, 872, 1040];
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
// Every camera looks roughly along -Z. Seven cave
// chambers along X: A the hook grotto (0), B the
// wide grotto (-30), C the ceiling colony (+30),
// D the thread forest (+60), E the trap (+90),
// F the silence run (+120), G the dimming +
// farewell (+150). Each chamber: a black river
// along -Z at y=0 (x within ±6.5 of the centre),
// rock banks and walls, a glow ceiling at CEIL_Y,
// and the trio's boat riding the middle (bow -Z).
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the boat axis;
// corridors were checked for the WHOLE move of
// every shot: no stalactite, thread cluster or
// wall stands between a camera and its actors,
// and the glow ceiling (z -9..-36, where the
// camera tilt can actually see it) is never
// covered by set geometry. NO flat plane pokes
// above a set's silhouette (the floating-
// rectangle lesson): the glow is round soft
// sprites and points only, never square planes.
export const CEIL_Y = 8.4;
export const DECK = 0.55;              // the boat deck: the actors' floor
export const BOAT_ZC = -7.05;          // boat centre z in every chamber
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// The boat ride, SHARED by world.ts (the hull)
// and cast.ts (the actors standing in it) so the
// two can never drift apart: a slow two-sine bob,
// a whisper of roll and pitch, a tiny surge.
export const boatBob = (tt: number) => Math.sin(tt * 1.35) * 0.045 + Math.sin(tt * 0.9 + 1.3) * 0.03;
export const boatRoll = (tt: number) => Math.sin(tt * 1.1) * 0.014;
export const boatPitch = (tt: number) => Math.sin(tt * 0.8 + 0.5) * 0.011;
export const boatDrift = (tt: number) => Math.sin(tt * 0.45) * 0.12;

// Actor spots inside the boat, per chamber (y =
// DECK; cast adds the shared bob): the GUIDE at
// the bow (far, -Z) pulling the boat along its
// overhead wire, the HERO mid-boat, the FRIEND
// at the stern (near the camera).
const boatSpots = (cx: number) => ({
  guide: [cx - 1.25, DECK, -8.15] as V3,
  hero: [cx + 0.02, DECK, -7.0] as V3,
  friend: [cx + 1.3, DECK, -6.0] as V3,
});
export const A_BOAT = boatSpots(0);
export const B_BOAT = boatSpots(-30);
export const C_BOAT = boatSpots(30);
export const D_BOAT = boatSpots(60);
export const E_BOAT = boatSpots(90);
export const F_BOAT = boatSpots(120);
export const G_BOAT = boatSpots(150);

// Shot 3's big glowworm close-ups: [x, body centre
// y, z] — hung in the ceiling colony, threads
// dropping toward the boat.
export const WORM_C1: V3 = [28.3, 6.35, -8.8];
export const WORM_C2: V3 = [30.5, 6.7, -10.6];
export const WORM_C3: V3 = [31.9, 6.15, -7.9];
// Shot 5's hero trap: the big larva, the moth's
// flight start and the thread point it sticks to.
export const WORM_E: V3 = [90.4, 7.5, -8.8];
export const MOTH_E0: V3 = [86.8, 3.4, -5.8];
export const TRAP_E: V3 = [90.35, 5.85, -8.55];
// Shot 4's thread-forest cluster anchors [x off,
// z] (world.ts grows the 3D threads here; cast.ts
// hangs its droplet twinkles on the same spots).
export const THREAD_D: [number, number][] = [
  [-4.6, -6], [-2.8, -8.5], [-1.2, -5.6], [1.4, -6.4], [3.2, -9],
  [4.8, -6.8], [-3.8, -11.5], [0.2, -10.5], [2.6, -12.5],
];

// Shot 7's gag envelope, SHARED by world.ts (the
// whole glow field dims as one) and cast.ts (the
// flashlight flare sprite): 0 outside line 7's
// flash moment, ramping up while the friend's
// torch is raised, easing back as the guide
// smothers it and the glow recovers.
export const flashWin = (f: number) => {
  const a = L[6] + (L[7] - L[6]) * 0.3, b = L[6] + (L[7] - L[6]) * 0.52;
  if (f < a - 10 || f > b + 34) return 0;
  if (f < a) return (f - (a - 10)) / 10;
  if (f <= b) return 1;
  return Math.max(0, 1 - (f - b) / 34);
};

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["night", "night", "night", "night", "night", "night", "night"];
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
    case 1: // HOOK: the ceiling IS the frame —
      // thousands of pulsing glow points and
      // beaded trap threads overhead, the boat
      // ALREADY gliding in below them, the hero
      // gaping up beside (never over) the anomaly;
      // a slow dolly down the river
      return full(dolly([0.3, 2.6, 5.8], [0.3, 3.7, -12], Math.exp(-0.00035 * lf), { fov: 50 }));
    case 2: // THE GROTTO: the wide chamber — a
      // galaxy of glow overhead AND its sparkle
      // mirrored in the black river; the boat
      // crosses mid-frame, all three heads turning
      // slowly up; gentle tracking dolly
      return full(dolly([-29.6, 3.4, 7.5], [-30, 3.3, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 3: // THE WORM ITSELF: the camera tilts
      // UP into the ceiling colony — big glowworm
      // larvae readable one by one in their silk
      // hammocks, tails blazing, threads dropping;
      // the trio point up from the boat; slow push
      return full(dolly([30.2, 1.9, 3.4], [30.2, 5.3, -10], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 4: // THE LINES: a forest of sticky
      // threads at close range, mucus beads
      // catching the light; the guide lifts the
      // lantern low beside one cluster while the
      // duo hold their breath; a slow drift in
      return full(dolly([60.1, 2.4, 4.6], [60.1, 3.5, -9], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE TRAP SPRINGS (the twist): a
      // moth spirals toward one bright glow…
      // STICKS to a thread, is reeled up and
      // eaten; the trio recoil. A short, faster
      // push-in, then hold
      return full(dolly([90.1, 2.5, 4.8], [90.1, 3.3, -9.5], Math.exp(-0.0006 * lf), { fov: 48 }));
    case 6: // WAJIB DIAM: finger to lips, hands
      // over mouths; the boat whispers on, the
      // lantern halved, the glow pulsing calm and
      // huge above them; the slowest dolly of the
      // episode
      return full(dolly([120.2, 2.5, 5.2], [120.2, 3.0, -10], Math.exp(-0.00022 * lf), { fov: 46 }));
    case 7: // THE DIMMING + PUNCHLINE LOOP: the
      // friend's torch flashes — the whole ceiling
      // dims as one — then the glow swells back;
      // the camera pulls back and up over the
      // star-full grotto as the trio laugh WITHOUT
      // a sound — loop to shot 1
      return full({
        pos: mix3([150.2, 2.8, 5.0], [150.2, 4.8, 11.5], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 3.5, -12], [150.2, 3.9, -14], smooth(clamp01((u - 0.2) / 0.7))),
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
