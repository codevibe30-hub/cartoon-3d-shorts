// Timeline of the NAMA BAYI ISLANDIA short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// NAMA BAYI ISLANDIA: in Iceland a baby's
// first name must come from the official
// register or be approved by the three-person
// Mannanafnanefnd (Personal Names Committee,
// est. 1991, Personal Names Act 45/1996) —
// names must fit Icelandic grammar, use only
// the 32-letter Icelandic alphabet (no C/Q/W/Z),
// and not embarrass the bearer; applying costs
// 4,300 ISK; parents have 6 months to name the
// child. The Blær case: the committee refused
// the name (a masculine noun, "light breeze"),
// the girl was registered as "Stúlka" ("Girl")
// for 15 years, and the Reykjavík District
// Court ruled for the family on 31 Jan 2013.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT BABY sitting on a GIANT birth
// certificate in front of the committee hall,
// a giant red DITOLAK stamp slamming down
// beside it; the trio ALREADY walking the
// hall courtyard.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 1 Dec 2026, VO total 32.602 s, 8 lines): starts
// 0.06 / 3.8 / 7.99 / 12.26 / 17.06 / 20.33 /
// 24.39 / 28.79 s → frames (×30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (Lines 4-5 were
// re-synthesised VERY FAST: 6.02→4.72 s and
// 4.61→3.20 s, total 35.31→32.60 s, so the VO
// ends at 32.53 s inside the 34.667 s render.)
export const L: number[] = [2, 114, 240, 368, 512, 610, 732, 864, 1040];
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
// Iceland sets along X: A the committee hall +
// GIANT baby + DITOLAK stamp (0), B the
// committee desk with the big register book
// (-30), C the registry counter close-up
// (+30), D the Reykjavík street with the
// toppling C/Q/W/Z letter blocks (+60), E the
// courtroom (+90), F the family home, golden
// evening (+120), G the village at sunrise,
// colourful houses + church tower + snowy
// mountains + sea (+150). (Shot 6 reuses the
// home set at a closer camera — same geometry,
// different framing.)
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered hills + houses
// far behind at z≈-95, and the trio walking
// mid-clearing. Portrait half-FOV is only
// ~14-16 deg, so the actors stay within |x|
// <= 1.4 of the plaza axis; corridors were
// checked for the WHOLE move of every shot:
// no hall, desk, counter, house or tower stands
// between a camera and its actors. NO flat
// plane pokes above a set's silhouette (the
// floating-rectangle lesson): the hall is a
// full 3D building with columns + pediment, the
// church a full stepped tower, the letter
// blocks real 3D cubes — never a bare vertical
// plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// ELDER at the far side, the HERO mid-clearing,
// the FRIEND near the camera.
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

// The committee's spot per shot (world.ts puts
// the matching prop — the register book / stamp
// — at the same place): [x off set centre, z]
// is the MIDDLE member; cast.ts offsets the
// other two members ±1.3 in x. Only shots 1-2
// use the committee.
export const COMMITTEE_SPOTS: [number, number][] = [
  [0, -12.8], [0, -12.8], [0, -8.0],
  [0, -8.0], [0, -8.0], [0, -8.0], [0, -8.0],
];

// The parents' spots per shot: [x off set
// centre, z]. Shots 3-4 the parents stand by
// the pram; shot 5 the mother stands by the
// judge's bench with the baby; shots 6-7 the
// family stands together.
export const MOTHER_SPOTS: [number, number][] = [
  [-3.0, -9.0], [-3.0, -9.0], [-2.6, -9.0],
  [-2.8, -8.0], [1.2, -9.5], [-1.2, -8.5], [-1.0, -8.5],
];
export const FATHER_SPOTS: [number, number][] = [
  [-3.0, -9.0], [-3.0, -9.0], [2.6, -9.0],
  [2.8, -8.0], [2.4, -9.5], [1.2, -8.5], [1.0, -8.5],
];

// The baby's spot per shot: [x off set centre,
// y, z]. Shots 3-4 the baby sits IN the pram
// (y 0.5, the pram basket height); shots 5-7
// the baby stands on the ground next to the
// mother (scale 0.45 in cast.ts).
export const BABY_SPOTS: [number, number, number][] = [
  [0, 0, -8.0], [0, 0, -8.0], [-3.6, 0.5, -9.5],
  [-2.8, 0.5, -9.5], [1.2, 0, -8.5], [-1.2, 0, -7.5], [-1.0, 0, -7.5],
];

// The clerk's spot per shot: [x off set centre,
// z]. Only shot 3 uses the clerk (registry
// counter).
export const CLERK_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [1.5, -12.2],
  [0, -8.0], [0, -8.0], [0, -8.0], [0, -8.0],
];

// The judge's spot per shot: [x off set centre,
// z]. Only shot 5 uses the judge (courtroom).
export const JUDGE_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [0, -8.0], [0, -13.0], [0, -8.0], [0, -8.0],
];

// The stamp prop spot per shot: [x off set centre, z].
// Shot 1 the GIANT stamp slams the giant birth
// certificate beside the giant baby; shot 2 a
// stamp sits on the committee desk; shot 3 the
// stamp is in the clerk's raised hand.
// Shots 4-7: unused.
export const STAMP_SPOTS: [number, number][] = [
  [1.4, -12.0], [0.9, -10.8], [0.9, -11.0],
  [0.5, -8.0], [0.5, -8.0], [0.5, -8.0], [0.5, -8.0],
];

// Background Icelanders per shot: [x off chamber
// centre, z, scale, outfit index] — cast.ts
// maps the outfit index to a Who. They stand
// clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer the whole
// shot (their wave phase is driven by cast.ts).
// ALL 4-tuples: [ox, oz, sc, vi]
// — destructure FOUR elements, never three
// (the Bengkala lesson: a 3-element
// destructure feeds the scale into `vi` and
// crashes on VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const FAMILY_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const REGISTRY_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const STREET_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const COURT_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const HOME_E: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [3.8, -15.2, 0.8, 8], [-3.8, -13.5, 0.8, 9],
];
export const VILLAGE_F: VillagerSpot[] = [
  [-2.2, -9.2, 0.8, 1], [-1.1, -9.4, 0.8, 3], [0.0, -9.5, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const WAVERS_G: VillagerSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT Iceland day, warm FRONT light (day
// preset az 150 / el 34 — the Tarsius cure:
// never a backlight preset again). Shot 6 is
// golden evening at home, shot 7 is golden
// sunrise (characters stay readable, front
// warm key).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "golden", "golden"];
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
    case 1: // HOOK: the BABY IS the frame — a
      // GIANT BABY sitting on a GIANT birth
      // certificate in front of the committee
      // hall, the giant red DITOLAK stamp
      // slamming down beside it; the trio
      // ALREADY walking the hall courtyard,
      // the hero gaping up and pointing at the
      // baby, the elder waving; a slow dolly
      // toward the hall.
      // (Betang shot-1 reframe lesson: camera
      // pulled back to z 7 and up to y 4.2,
      // look raised — hall + sky + parked
      // clouds all in frame, trio feet still
      // in frame, hall spans past both edges.)
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE COMMITTEE: the long desk —
      // three committee members in dark robes,
      // the big register book open, the middle
      // member raising the stamp; the trio
      // watching; slow push-in toward the desk
      return full(dolly([-29.8, 2.4, 4.6], [-29.8, 3.4, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE REGISTRY (close-up): the
      // counter up close — the clerk raising
      // the stamp to the certificate, the coin
      // stack (the fee) on the counter, the
      // parents + baby in the pram beside;
      // slow push-in
      return full(dolly([30.1, 2.8, 3.2], [30.1, 3.6, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 4: // THE STREET: Reykjavík — giant
      // letter blocks C, Q, W, Z toppling off
      // the table, colourful houses + the
      // church tower behind, the parents
      // pushing the pram past; gentle tracking
      return full(dolly([60.4, 3.6, 7.5], [60, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE COURTROOM (re-hook): the
      // judge's bench — the gavel, the mother
      // holding baby Blær, the trio counting
      // along; a slow dolly
      return full(dolly([90.1, 2.6, 4.8], [90.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // HOME (golden evening): the family
      // home at sunset — the mother reading
      // the name book to the baby, the father
      // beside her, warm windows; the trio
      // wave; a slow pan
      return full(dolly([120.2, 2.6, 4.8], [120.2, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // VILLAGE + PUNCHLINE LOOP: the
      // Iceland village at sunrise — colourful
      // houses, the church tower, snowy
      // mountains + the sea; the family and
      // the trio laughing and waving goodbye
      // as the camera pulls back and up over
      // the whole village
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
