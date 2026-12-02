// Timeline of the KOPI TELUR VIETNAM short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// HANOI EGG COFFEE (ca phe trung): in 1946,
// bartender Nguyen Van Giang replaced scarce
// wartime milk with whisked egg yolk — the
// emergency drink became a legend, and his
// Cafe Giang still brews the same recipe
// 80 years later.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT glass cup of egg coffee with a thick
// golden custard foam cap, steam curling up,
// the hero pointing at it in amazement while
// street-cafe customers cheer around it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 2 Dec 2026, VO total 32.24 s, 8 lines): starts
// in seconds -> frames (x30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~2.4 s before the render ends; the closing shot
// holds on the waving crowd.)
export const L: number[] = [2, 88, 267, 371, 494, 616, 731, 854, 1040];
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
// Hanoi sets along X: A the Old Quarter street
// cafe hook (0), B the 1946 Metropole hotel bar
// (-30), C the whisking close-up (+30), D the
// pouring station (+60), E the tasting table
// (+90), F the Cafe Giang alley, golden evening
// (+120), G the wide Hoan Kiem Lake at sunset
// with the Turtle Tower (+150).
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered trees + street
// lamps, and the trio walking mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no cafe table edge, tree
// or lamp stands between a camera and its
// actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the cafe facades, the bar, the lake pavilion
// and the Turtle Tower are full 3D volumes —
// never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// ELDER at the far side, the HERO mid-clearing,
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
export const F_PLAZA = plazaSpots(120);
export const G_PLAZA = plazaSpots(150);

// Giang the bartender's spot per shot: [x off
// set centre, z]. Shots 2, 3, 4 and 6 use him
// (at the bar whisking, at the whisking bowl,
// pouring at the station, serving in the alley);
// other shots park him out of the corridor.
export const GIANG_SPOTS: [number, number][] = [
  [0, -8.0], [2.2, -9.5], [-2.4, -10.5],
  [-2.0, -9.0], [0, -8.0], [2.4, -8.6], [0, -8.0],
];
// The waiter's spot per shot: [x off set
// centre, z]. Shots 1 and 5 use him (carrying
// a tray at the street cafe, serving the
// tasting table).
export const WAITER_SPOTS: [number, number][] = [
  [2.6, -9.2], [0, -8.0], [0, -8.0],
  [0, -8.0], [-2.4, -9.0], [0, -8.0], [-2.6, -9.0],
];

// Background customers per shot: [x off set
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
export type KidSpot = [number, number, number, number, string?];
export const CAFE_A: KidSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const BAR_B: KidSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const WHISK_C: KidSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const POUR_D: KidSpot[] = [
  [-3.0, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const TASTE_E: KidSpot[] = [
  [-4.4, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [-3.8, -10.5, 0.8, 9],
];
export const ALLEY_F: KidSpot[] = [
  [-4.2, -9.2, 0.8, 1], [-3.4, -9.0, 0.8, 3], [0.2, -9.4, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const LAKE_G: KidSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT day, warm FRONT light (day preset
// az 150 / el 34 — the Tarsius cure: never a
// backlight preset again). Shot 6 is golden
// evening in the Cafe Giang alley, shot 7 is
// golden sunset over Hoan Kiem Lake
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
    case 1: // HOOK: the GIANT CUP IS the frame —
      // a HUGE glass cup of egg coffee with a
      // thick golden custard foam cap, steam
      // curling up, on a low street-cafe table;
      // the hero points at it in amazement while
      // the trio ALREADY stand at the plaza and
      // customers cheer from their low stools.
      // A slow dolly toward the cup.
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE 1946 BAR: bartender Giang
      // whisking egg yolk in a bowl behind the
      // Metropole bar counter, shelves of
      // bottles and tipped-over empty milk
      // bottles behind him; the trio walking
      // along the bar; slow push-in
      return full(dolly([-29.8, 4.0, 4.6], [-29.8, 2.8, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE WHISKING (close-up): the
      // golden yolk + sugar + condensed milk
      // beaten into thick custard peaks, the
      // whisk flashing; the hero pointing up
      // with his raised hand; slow push-in.
      // R2: camera closer + lower (the bowl was
      // small and hidden behind the hero), and
      // the bowl sits LEFT of the trio so the
      // hero no longer occludes it.
      return full(dolly([30.1, 2.8, 4.2], [30.1, 2.5, -11], Math.exp(-0.0003 * lf), { fov: 52 }));
    case 4: // THE POURING: the phin filter
      // dripping dark robusta into a small cup,
      // golden foam spooned on top, the cup set
      // in a bowl of hot water with steam
      // rising; the trio walking through the
      // station; gentle tracking. R2: camera
      // closer + station moved LEFT and nearer
      // (it was a tiny line behind the hero).
      return full(dolly([60.4, 3.2, 4.8], [60, 2.6, -11], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE TASTING (re-hook): the hero
      // spooning the golden foam, eyes wide;
      // the friend sipping coffee through the
      // foam; customers cheering at the table;
      // a slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE ALLEY (golden evening): the
      // hero carrying a cup of egg coffee in
      // his raised hand down the Cafe Giang
      // alley, a queue of customers, string
      // lights, the trio waving; the camera
      // TRACKS the hero so the cup stays centred.
      const tx = 0.02;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE LAKE + PUNCHLINE LOOP:
      // Hoan Kiem Lake at sunset — the Turtle
      // Tower on its island, lakeside cafes,
      // Old Quarter rooftops behind; the trio
      // and the customers laughing and waving
      // goodbye as the camera pulls back and up
      // over the whole lake. The pull-back
      // STARTS further back and higher so the
      // whole tower + lake read from the first
      // frame of the shot.
      return full({
        pos: mix3([150.2, 5.0, 7.0], [150.2, 7.0, 16.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 5.5, -13], [150.2, 5.0, -15], smooth(clamp01((u - 0.2) / 0.7))),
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
