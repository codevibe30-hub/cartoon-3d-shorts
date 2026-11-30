// Timeline of the LENÇÓIS MARANHENSES (Brazil)
// short (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character moves
// in every shot, brighter tone) — in the SAMPLE
// three.js style: flat 2D bean-head sprites acting
// inside a 3D toon world. LENÇÓIS MARANHENSES, the
// giant white-quartz dune field of Maranhão: every
// rainy season the rain CANNOT drain (an
// impermeable rock layer lies under the sand), so
// THOUSANDS of crystal-blue lagoons fill the
// hollows — lagoons full of FISH and TURTLES in
// the middle of a desert — and in the dry season
// every lake vanishes again; the wolf fish sleeps
// buried in the dry mud until its lake returns.
// Line boundaries live in the L array (start frame
// of each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself — a
// GIANT glowing blue lagoon filling the frame
// between white dunes, a big fish ALREADY leaping
// out of it, the trio small on the near rim.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 107, 286, 411, 544, 655, 748, 868, 1040];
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
// Every camera looks roughly along -Z. Seven stage
// sets along X: A the hook lagoon (0), B the dune
// ridge walk (-30), C the rain hollow (+30), D the
// filled lagoon (+60), E the fish & turtle lagoon
// (+90), F the dry cracked hollow (+120), G the
// vanished-lagoon field (+150). Portrait half-FOV
// is only ~14-16 deg, so the heroes stay within
// |x| <= 2.2 of each shot camera's axis; corridors
// were checked for the WHOLE move of every shot:
// no dune, shrub or rock stands between a camera
// and its actors, and no dune berm covers the
// lagoon a shot is about. NO flat plane pokes
// above the silhouette of its set (the floating-
// rectangle lesson): every water / mud / stain
// card lies FLAT at y <= 0.1 and every dune stays
// a smooth buried mound.
export const LAG_A: V3 = [0, 0, -12];          // set A the hook lagoon (centre)
export const LEAP_A0: V3 = [-1.7, 0, -8.6];    // the big fish leaps A0 -> A1
export const LEAP_A1: V3 = [1.9, 0, -9.6];
export const A_GUIDE: V3 = [0.35, 0, -4.3];
export const A_HERO: V3 = [-1.55, 0, -2.6];
export const A_FRIEND: V3 = [1.75, 0, -3.1];
export const LAG_B1: V3 = [-35.5, 0, -14];       // set B lagoons below the ridge
export const LAG_B2: V3 = [-24.5, 0, -15];
export const RB_GUIDE: V3 = [-31.1, 0, -4.2];  // the ridge-walk trio (drift +x)
export const RB_HERO: V3 = [-30.0, 0, -3.6];
export const RB_FRIEND: V3 = [-28.8, 0, -4.4];
export const POOL_C: V3 = [30, 0, -11];        // set C the rain sheet pooling
export const RC_GUIDE: V3 = [30.9, 0, -3.4];
export const RC_HERO: V3 = [28.85, 0, -2.8];
export const RC_FRIEND: V3 = [31.45, 0, -2.4];
export const LAG_D: V3 = [60, 0, -13];         // set D the filled lagoon
export const FIN_D: V3 = [61.5, 0, -9];        // a fish fin circling the surface
export const LD_GUIDE: V3 = [59.8, 0, -4.2];
export const LD_HERO: V3 = [58.5, 0, -3.0];
export const LD_FRIEND: V3 = [61.6, 0, -2.7];
export const LAG_E: V3 = [90, 0, -11];         // set E the fish lagoon
export const LEAP_E0: V3 = [89.2, 0, -8.2];    // fish 1 leaps E0 -> E1
export const LEAP_E1: V3 = [90.6, 0, -9.8];
export const LEAP_E2: V3 = [91.3, 0, -7.6];    // fish 2 leaps E2 -> E3
export const LEAP_E3: V3 = [89.9, 0, -8.8];
export const TURTLE_E: V3 = [90, 0, -8.4];     // the turtle paddles across z=-6.8
export const EE_GUIDE: V3 = [90.1, 0, -4.0];
export const EE_HERO: V3 = [88.8, 0, -2.5];
export const EE_FRIEND: V3 = [91.5, 0, -2.9];
export const MUD_F: V3 = [119.3, 0, -8.6];       // set F the wolf fish asleep in mud
export const MF_GUIDE: V3 = [120.2, 0, -4.2];
export const MF_HERO: V3 = [118.6, 0, -2.7];
export const MF_FRIEND: V3 = [121.5, 0, -3.1];
export const STAIN_G: V3 = [150, 0, -12];      // set G the damp lagoon-shaped stain
export const VG_GUIDE: V3 = [150.15, 0, -3.9];
export const VG_HERO: V3 = [148.5, 0, -2.3];
export const VG_FRIEND: V3 = [151.6, 0, -2.7];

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
    case 1: // HOOK: the giant blue lagoon fills
      // the frame between white dunes, the big
      // fish ALREADY leaping out of it at frame 0;
      // the trio small on the near rim, the hero
      // pointing in shock; slow push-in
      return full(dolly([0.2, 3.0, 5.6], [0.2, 1.5, -9], Math.exp(-0.00035 * lf), { fov: 50 }));
    case 2: // THE RIDGE: the trio walks a white
      // dune ridge — lagoons glitter in the
      // hollows on both sides below, white ibis
      // cross the sky; gentle tracking dolly-in
      return full(dolly([-29.5, 3.1, 5.4], [-30, 1.7, -12], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 3: // THE RAIN: a downpour hammers one
      // hollow — the water SHEETS across the sand
      // instead of soaking in; the guide scoops
      // at the pool edge, the duo shelter under
      // big leaves; slow push
      return full(dolly([30.1, 2.9, 4.8], [30.1, 1.25, -9], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 4: // THE LAGOON: the hollow is now a
      // full crystal-blue lagoon — ripples, sun
      // sparkles, a fish fin circling; the trio
      // at its shore; gentle push
      return full(dolly([60.2, 3.0, 5.6], [60.2, 1.35, -10], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 5: // THE FISH: closer in — fish leap in
      // arcs one after another and a turtle
      // paddles across the surface; the trio
      // recoil and laugh; slow push
      return full(dolly([90.1, 2.8, 4.6], [90.1, 1.25, -8.5], Math.exp(-0.00035 * lf), { fov: 48 }));
    case 6: // THE MUD SLEEPER: a DRY hollow —
      // cracked mud, and in it a wolf fish asleep
      // half-buried, tail fin stirring now and
      // then; the trio peer down from the rim;
      // gentle push, looking down
      return full(dolly([120.1, 3.2, 4.8], [120.2, 0.95, -8], Math.exp(-0.00035 * lf), { fov: 48 }));
    case 7: // THE VANISH + PUNCHLINE LOOP: the
      // dry field — the lagoon is GONE, only a
      // damp lagoon-shaped stain and wind-blown
      // sand streamers remain; the trio shrug,
      // then laugh and wave out; the camera pulls
      // back and up — loop to shot 1
      return full({
        pos: mix3([150.2, 3.0, 4.2], [150.2, 5.0, 11.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 1.5, -9], [150.2, 1.3, -10], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 2 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
