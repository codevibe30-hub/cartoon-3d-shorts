// Timeline of the MEPANDES (Balinese tooth-filing ceremony) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// MEPANDES: the Hindu-Balinese coming-of-age
// rite where a sangging files six upper teeth
// (four incisors + two canines) as a symbol of
// controlling the Sad Ripu, the six enemies
// within — filed, never pulled; chiselled
// symbolically three times; after Mepandes the
// teenager is officially an adult, ready to
// marry. Presented with RESPECT — the humour
// lives only in the hero's reactions, never in
// the ritual itself.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT white fang on the ceremony bale, a
// sangging filing it with a big file; the trio
// ALREADY walking the bale courtyard.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 1 Dec 2026, VO total 29.649 s, 8 lines): starts
// 0.06 / 3.17 / 8.28 / 12.26 / 15.93 / 19.23 /
// 23.06 / 26.54 s → frames (×30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 95, 248, 368, 478, 577, 692, 796, 1040];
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
// Bali sets along X: A the ceremony bale +
// GIANT fang (0), B the family compound with
// the filing bed (-30), C the filing close-up
// (+30), D the offerings garden (+60), E the
// Sad Ripu plaza with the six-tooth row (+90),
// F the family temple, golden evening (+120),
// G the village at sunrise, rice terraces
// (+150). (Shot 3 reuses the filing-bed set at
// a closer camera — same geometry, different
// framing.)
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered hills + houses
// far behind at z≈-95, and the trio walking
// mid-clearing. Portrait half-FOV is only
// ~14-16 deg, so the actors stay within |x|
// <= 1.4 of the plaza axis; corridors were
// checked for the WHOLE move of every shot:
// no bale, table, tree or shrine stands
// between a camera and its actors. NO flat
// plane pokes above a set's silhouette (the
// floating-rectangle lesson): the bale is a
// full 3D pavilion, the pura a full shrine
// with a tiered meru roof, the offerings a
// real tower — never a bare vertical plane.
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

// The sangging's spot per shot (world.ts puts
// the matching prop — file / tooth row — at the
// same place): [x off set centre, z]. Shot 3
// is the close-up: the sangging stands right
// at the filing bed with the file raised.
export const SANGGING_SPOTS: [number, number][] = [
  [1.8, -10.5], [1.5, -10.5], [1.2, -9.5],
  [0.5, -8.0], [0.5, -8.0], [0.5, -8.0], [0.5, -8.0],
];

// The teenager's spot per shot: [x off set
// centre, z]. Shots 2-3 the teenager SITS on
// the filing bed (cast mode "sit"); shot 6-7
// the teenager stands in ceremonial dress.
export const TEEN_SPOTS: [number, number][] = [
  [0.5, -8.0], [-0.5, -10.0], [-0.5, -10.0],
  [0.5, -8.0], [0.5, -8.0], [0.5, -8.0], [0.5, -8.0],
];

// The kikir (file) prop spot per shot: [x off set centre, z].
// Shot 1 the file saws the giant fang (sangging hand +0.44);
// shot 2 the sangging carries it; shot 3 it sits between the
// sangging and the teenager's teeth. Shots 4-7: unused.
export const FILE_SPOTS: [number, number][] = [
  [2.24, -10.45], [1.94, -10.45], [0.2, -9.8],
  [0.5, -8.0], [0.5, -8.0], [0.5, -8.0], [0.5, -8.0],
];

// Background family per shot: [x off chamber
// centre, z, scale, outfit index] — cast.ts
// maps the outfit index to a Who. They stand
// clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer / pray
// the whole shot (their wave phase is driven
// by cast.ts). ALL 4-tuples: [ox, oz, sc, vi]
// — destructure FOUR elements, never three
// (the Bengkala lesson: a 3-element
// destructure feeds the scale into `vi` and
// crashes on VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const FAMILY_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const FAMILY_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const OFFER_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const SAD_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const TEMPLE_E: VillagerSpot[] = [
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
// BRIGHT Bali day, warm FRONT light (day
// preset az 150 / el 34 — the Tarsius cure:
// never a backlight preset again). Shot 6 is
// golden evening, shot 7 is golden sunrise
// (characters stay readable, front warm key).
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
    case 1: // HOOK: the FANG IS the frame — a
      // GIANT white fang on the ceremony bale,
      // the sangging filing it with a big file;
      // the trio ALREADY walking the bale
      // courtyard, the hero gaping up and
      // pointing at the fang, the elder waving;
      // a slow dolly toward the bale.
      // (Betang shot-1 reframe lesson: camera
      // pulled back to z 7 and up to y 4.2,
      // look raised — bale + sky + parked
      // clouds all in frame, trio feet still
      // in frame, bale spans past both edges.)
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE TEENAGER: the family compound —
      // the teenager sitting on the decorated
      // filing bed, the sangging approaching
      // with the file, parents beside; slow
      // push-in toward the bed
      return full(dolly([-29.8, 2.4, 4.6], [-29.8, 3.4, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE FILING (close-up): the bed up
      // close — the sangging raising the file
      // to the teenager's teeth; the hero
      // points at the teeth in awe; slow push-in
      return full(dolly([30.1, 2.8, 3.2], [30.1, 3.6, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 4: // THE OFFERINGS: the long sesajen
      // table — tiered fruit tower, frangipani
      // flowers, smoking incense, family
      // placing offerings; the trio beside the
      // table; gentle tracking
      return full(dolly([60.4, 3.6, 7.5], [60, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // SAD RIPU (re-hook): the plaza —
      // SIX white teeth in a row on a poleng
      // cloth, the sangging pointing at each
      // one, the trio counting along; a slow
      // dolly
      return full(dolly([90.1, 2.6, 4.8], [90.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // THE TEMPLE (golden evening): the
      // family pura at sunset — the teenager in
      // ceremonial white with a gold sash, the
      // family praying, incense smoking; the
      // trio wave; a slow pan
      return full(dolly([120.2, 2.6, 4.8], [120.2, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // VILLAGE + PUNCHLINE LOOP: the
      // Bali village at sunrise — the teenager
      // and family before the pura, rice
      // terraces + palm trees; the trio laughing
      // and waving goodbye as the camera pulls
      // back and up over the whole village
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
