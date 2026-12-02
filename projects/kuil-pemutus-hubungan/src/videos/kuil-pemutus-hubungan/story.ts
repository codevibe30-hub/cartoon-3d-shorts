// Timeline of the KUIL PEMUTUS HUBUNGAN short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// TOKEIJI, Kamakura: founded 1285 by
// Kakusan-ni, widow of regent Hojo Tokimune;
// enkiri-dera, the "divorce temple" — a refuge
// where women fleeing abusive husbands could
// earn a legal divorce after 2-3 years of
// service; ~2,000 women sheltered in the
// Tokugawa period alone; men barred ~600 years
// until 1902; husbands could divorce with a
// 3.5-line letter (mikudarihan), no reason
// needed; today people come to cut bad ties,
// bad habits, bad luck.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT red sanmon temple gate filling the
// frame, cherry petals drifting, a kimono woman
// RUNNING through the gate toward the nuns
// while her husband is STOPPED at the gate; the
// trio ALREADY at the gate plaza, the hero
// pointing up in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 2 Dec 2026, VO total 33.15 s, 8 lines): starts
// 0.06 / 5.46 / 10.01 / 14.24 / 18.61 / 22.70 /
// 26.09 / 30.62 s → frames (×30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// at 33.15 s, 1.52 s before the render ends.)
export const L: number[] = [2, 164, 300, 427, 558, 681, 783, 919, 1040];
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
// temple sets along X: A the giant sanmon gate
// hook (0), B the stone path + hondo (-30), C
// the letter close-up with the hondo behind
// (+30), D the refuge garden (+60), E the
// barred gate with shimenawa (+90), F the ema
// board, golden evening (+120), G the temple
// grounds at sunset, hondo + pagoda (+150).
// Each set: a stone-paved ground at y=0 (x
// within ±6.5 of the centre), maple + cherry
// trees + stone lanterns, and the trio walking
// mid-clearing. Portrait half-FOV is only
// ~14-16 deg, so the actors stay within |x|
// <= 1.4 of the plaza axis; corridors were
// checked for the WHOLE move of every shot:
// no gate pillar, tree or lantern stands
// between a camera and its actors. NO flat
// plane pokes above a set's silhouette (the
// floating-rectangle lesson): the gate, the
// hall, the pagoda and the ema board are full
// 3D volumes — never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// NUN at the far side, the HERO mid-clearing,
// the FRIEND near the camera.
const plazaSpots = (cx: number) => ({
  nun: [cx - 1.25, GROUND_Y, -8.15] as V3,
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

// The nun's spot per shot: [x off set
// centre, z]. Shots 1, 2, 4 and 6 use the nun
// (welcoming at the gate, leading the walk,
// welcoming the refuge line, at the ema board);
// shot 5 parks her at the shimenawa rope;
// other shots park her out of the corridor.
export const NUN_SPOTS: [number, number][] = [
  [-1.9, -8.2], [-1.9, -8.2], [0, -8.0],
  [-1.9, -8.6], [-1.2, -9.8], [-1.9, -8.4], [-1.9, -8.4],
];

// Shot 1 fixed spots (absolute [x off set
// centre, z]): the husband stopped at the
// gate, and the nun holding him back.
export const HUSBAND_GATE: [number, number] = [-3.6, -10.5];
export const NUN_GATE: [number, number] = [-2.9, -10.2];
// The fleeing woman's run path (shot 1):
// from the gate (z=-13.5) to the plaza
// (z=-6.5), toward the camera — cast.ts puts
// the runner sprite here, so she can never be
// buried or float.
export const runPos = (u: number): [number, number, number] => {
  const t = clamp01(u);
  return [-2.5 + 1.1 * t, GROUND_Y, -13.5 + 5.9 * t];
};

// Shot 3: the letter-writing samurai at his
// low desk (world.ts puts the desk + paper
// here, cast.ts puts the writer).
export const WRITER_SPOT: [number, number] = [1.8, -9.5];
// Shot 5: the samurai turned away at the
// shimenawa rope (rope at z=-10.5 in world.ts).
export const SAMURAI_SPOT: [number, number] = [-2.5, -9.0];
// Shot 6: the thread-cutting woman at her
// station (two posts + red thread in world.ts).
export const THREAD_SPOT: [number, number] = [-2.2, -9.2];

// Background visitors per shot: [x off set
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
export const GATE_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const PATH_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const LETTER_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const GARDEN_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const BARRED_E: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-2.9, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [-3.8, -10.5, 0.8, 9],
];
export const EMA_F: VillagerSpot[] = [
  [-3.4, -9.0, 0.8, 1], [-1.1, -9.4, 0.8, 3], [0.0, -9.5, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const SUNSET_G: VillagerSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT day, warm FRONT light (day preset
// az 150 / el 34 — the Tarsius cure: never a
// backlight preset again). Shot 6 is golden
// evening at the ema board, shot 7 is golden
// sunset over the temple grounds (characters
// stay readable, front warm key).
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
    case 1: // HOOK: the GATE IS the frame — a
      // GIANT red sanmon gate filling the
      // frame, cherry petals drifting, a kimono
      // woman RUNNING through it toward the
      // nuns while her husband is STOPPED at
      // the gate; the trio ALREADY at the gate
      // plaza, the hero pointing up in shock.
      // A slow dolly toward the gate.
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE STONE PATH: the path to the
      // hondo — the trio walking toward the
      // main hall, the nun leading; maple trees
      // and stone lanterns along the path; slow
      // push-in toward the hall
      return full(dolly([-29.8, 4.0, 4.6], [-29.8, 2.8, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE LETTER (close-up): the
      // samurai writing the tiny 3.5-line
      // divorce letter at his low desk, the
      // hero holding the letter up in his
      // raised hand, the hondo behind; slow
      // push-in
      return full(dolly([30.1, 3.0, 5.5], [30.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 52 }));
    case 4: // THE REFUGE: the garden — a line
      // of kimono women entering through the
      // gate, nuns welcoming them, women
      // sweeping the zen garden and carrying
      // buckets; bamboo fence behind; gentle
      // tracking
      return full(dolly([60.4, 3.6, 7.5], [60, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE BARRED GATE (re-hook): the
      // shimenawa rope across the gate — a
      // samurai turned away by the nun, the
      // hero at the rope pointing at him; a
      // slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE EMA BOARD (golden evening):
      // modern visitors tying wish plaques,
      // a woman CUTTING a red thread with
      // scissors, the hero tying his own ema
      // plaque; the camera TRACKS the thread
      // station so the cut stays centred.
      const [tx] = THREAD_SPOT;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.4, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // GROUNDS + PUNCHLINE LOOP: the
      // temple grounds at sunset — hondo,
      // pagoda, cherry trees; the trio and the
      // visitors laughing and waving goodbye as
      // the camera pulls back and up over the
      // whole grounds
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
