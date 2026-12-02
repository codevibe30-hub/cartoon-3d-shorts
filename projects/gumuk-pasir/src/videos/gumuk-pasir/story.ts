// Timeline of the GUMUK PASIR short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// GUMUK PASIR PARANGKUSUMO: in Bantul, Jogja,
// a 420-hectare aeolian dune field sits on the
// Parangtritis beach — the only natural aeolian
// dune expanse in Southeast Asia, built from
// Merapi volcanic ash carried down the Opak
// River and piled by sea wind over thousands of
// years; barchan (crescent) dunes 5-15 m high;
// the only sandboarding spot in Southeast Asia.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT crescent sand dune filling the frame,
// sand blowing off its crest, two sandboarders
// sliding down its face; the trio ALREADY at
// the dune base, the hero pointing up in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 2 Dec 2026, VO total 34.08 s, 8 lines): starts
// 0.06 / 4.60 / 9.00 / 13.17 / 18.23 / 21.49 /
// 25.84 / 30.05 s → frames (×30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// at 34.01 s, 0.65 s before the render ends.)
export const L: number[] = [2, 138, 270, 395, 547, 645, 775, 902, 1040];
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
// dune sets along X: A the giant crescent dune
// hook (0), B the dune field (-30), C the
// volcanic-sand close-up with Merapi behind
// (+30), D the Opak River (+60), E the giant
// crescent dune to climb (+90), F the
// sandboarding slope, golden evening (+120), G
// the dune field at sunset, sea + beach huts
// (+150). (Shot 6 reuses the slope set — the
// hero slides down its face.)
// Each set: a sand ground at y=0 (x within
// ±6.5 of the centre), layered dunes + sea far
// behind at z≈-95, and the trio walking
// mid-clearing. Portrait half-FOV is only
// ~14-16 deg, so the actors stay within |x|
// <= 1.4 of the plaza axis; corridors were
// checked for the WHOLE move of every shot:
// no dune, hut, tree or volcano stands
// between a camera and its actors. NO flat
// plane pokes above a set's silhouette (the
// floating-rectangle lesson): the dunes are
// full 3D mounds, the volcano a full cone, the
// huts full 3D prisms — never a bare vertical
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

// The guide's spot per shot: [x off set
// centre, z]. Shots 2, 5 and 6 use the guide
// (leading the walk, measuring the dune, coaching
// the slide); other shots park him out of the
// corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -8.0], [-1.9, -8.2], [0, -8.0],
  [0, -8.0], [-1.9, -8.6], [2.3, -6.4], [-1.9, -8.4],
];

// The hero's sandboard slide path (shot 6):
// down the FACE of the big crescent dune in set
// F — the hero rides the dome surface itself,
// so he can never be buried or float. The set-F
// crescent dome is centred at z=-22.5 (radius 9,
// height 7.5, x-radius 13.5); the slide runs
// from near the crest (z=-21, y≈7.4) down the
// fall line to the lower face (z=-14.5, y≈3.3),
// drifting slightly right as he descends.
// cast.ts puts the hero sprite here AND world.ts
// puts the 3D sandboard here — one function,
// both sides, so they can never drift apart.
// (R1 lesson: the old path ran FLAT at y≈1.7
// while the dune face rose to 7.5 — the hero
// slid straight INTO the mountain and vanished
// for the whole shot.)
export const slidePos = (u: number): [number, number, number] => {
  const t = clamp01(u / 0.85);
  const z = -21.0 + 6.5 * t;
  const x = 0.3 + 1.5 * t;
  const inside = Math.max(0, 1 - (x / 13.5) ** 2 - ((z + 22.5) / 9) ** 2);
  const y = 7.5 * Math.sqrt(inside) + 0.05;
  return [x, y, z];
};

// Background tourists per shot: [x off set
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
export const DUNE_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const FIELD_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const SAND_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const RIVER_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const CRESCENT_E: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-2.9, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [-3.8, -10.5, 0.8, 9],
];
export const SLOPE_F: VillagerSpot[] = [
  [-2.2, -9.2, 0.8, 1], [-1.1, -9.4, 0.8, 3], [0.0, -9.5, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const SUNSET_G: VillagerSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT tropical day, warm FRONT light (day
// preset az 150 / el 34 — the Tarsius cure:
// never a backlight preset again). Shot 6 is
// golden evening on the slope, shot 7 is golden
// sunset over the dune field (characters stay
// readable, front warm key).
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
    case 1: // HOOK: the DUNE IS the frame — a
      // GIANT crescent sand dune filling the
      // frame, sand blowing off its crest, two
      // sandboarders sliding down its face; the
      // trio ALREADY at the dune base, the hero
      // pointing up in shock, the elder waving;
      // the sea behind. A slow dolly toward
      // the dune.
      // (Betang shot-1 reframe lesson: camera
      // pulled back to z 7 and up to y 4.2,
      // look raised — dune + sky + parked
      // clouds all in frame, trio feet still
      // in frame, dune spans past both edges.)
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE DUNE FIELD: rows of crescent
      // barchan dunes — the trio marching
      // across a crest, the guide leading with
      // a sandboard on his shoulder; slow
      // push-in toward the crest
      return full(dolly([-29.8, 4.0, 4.6], [-29.8, 2.8, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE VOLCANIC SAND (close-up):
      // the hero holding dark volcanic sand up
      // in his raised hand, Merapi smoking far
      // behind, the friend pointing at the
      // volcano; slow push-in
      return full(dolly([30.1, 3.0, 5.5], [30.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 52 }));
    case 4: // THE RIVER: the Opak River carrying
      // sand to the sea, wind streaks blowing
      // sand up the dune face, the trio at the
      // riverbank, the elder gesturing at the
      // flow; gentle tracking
      return full(dolly([60.4, 3.6, 7.5], [60, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE CRESCENT (re-hook): the giant
      // moon-crescent dune — the trio climbing
      // its ridge, the guide measuring its
      // height with a long stick; a slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // SANDBOARDING (golden evening): the
      // hero sliding down the dune face on his
      // board, sand spraying behind him, the
      // friend + elder cheering at the bottom;
      // the camera TRACKS the hero down the face
      // (look = slidePos + 1 m up) so he stays
      // centred the whole slide.
      const [hx, hy, hz] = slidePos(u);
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.7 * d, 2.6 - 0.2 * d, 4.8 + 1.2 * d],
        look: [120 + hx, hy + 1.0, hz],
        fov: 48,
      });
    }
    case 7: // DUNES + PUNCHLINE LOOP: the dune
      // field at sunset — dunes, the sea and
      // the beach; the trio and the tourists
      // laughing and waving goodbye as the
      // camera pulls back and up over the
      // whole field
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
