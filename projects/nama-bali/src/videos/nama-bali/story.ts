// Timeline of the NAMA BALI short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// BALI: a child's name is decided by BIRTH
// ORDER — 1st Wayan/Putu, 2nd Made/Kadek,
// 3rd Nyoman/Komang, 4th Ketut, 5th back to
// Wayan Balik. One school can hold a dozen
// Wayans who are not siblings at all.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a classroom where EVERY kid wears a WAYAN
// name tag, a GIANT green blackboard with a
// huge "WAYAN" behind them, all the kids
// raising their hands at once while the hero
// points in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 2 Dec 2026, VO total 30.77 s, 8 lines): starts
// in seconds -> frames (x30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~4 s before the render ends; the closing shot
// holds on the waving crowd.)
export const L: number[] = [2, 144, 284, 388, 514, 619, 735, 851, 1040];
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
// Bali sets along X: A the classroom hook (0),
// B the family home yard (-30), C the temple
// courtyard (+30), D the school corridor
// (+60), E the school yard close-up (+90),
// F the candi bentar gate, golden evening
// (+120), G the wide village at sunset with
// rice terraces + pura (+150).
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered trees + street
// lamps, and the trio walking mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no blackboard edge, tree
// or lamp stands between a camera and its
// actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the blackboard, the gate, the meru shrine
// and the terraces are full 3D volumes — never
// a bare vertical plane.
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

// The teacher's spot per shot: [x off set
// centre, z]. Shots 1, 4, 5 use the teacher
// (at the blackboard, in the corridor with the
// attendance list, calling "Wayan!" in the
// yard); other shots park her out of the
// corridor.
export const TEACHER_SPOTS: [number, number][] = [
  [-2.2, -9.2], [0, -8.0], [0, -8.0],
  [2.2, -9.0], [-3.4, -9.4], [0, -8.0], [-2.6, -9.0],
];
// Shot 2: the four kids in birth order —
// [x off set centre, z, name tag]
export const KIDROW_B: [number, number, string][] = [
  [-2.4, -8.6, "WAYAN"], [-0.8, -8.6, "MADE"], [0.8, -8.6, "NYOMAN"], [2.4, -8.6, "KETUT"],
];
// Shot 2: the proud parents behind the row
export const PARENTS_B: [number, number][] = [[-1.6, -10.2], [1.6, -10.2]];
// Shot 3: the fifth baby + mother (baby stands
// in front of the mother, clear of the elder
// and the hero — v1 parked the baby behind the
// hero at scale 0.55 and it was invisible)
export const BABY_SPOT: [number, number] = [-1.9, -7.2];
export const MOTHER_SPOT: [number, number] = [-2.6, -9.4];
// Shot 4: the corridor kids march across the
// frame (x from -4 to +4) — cast.ts drives
// their x from u.
export const MARCH_FROM = -4.0;
export const MARCH_TO = 4.0;
// Shot 5: the row of kids who turn their
// heads together when the teacher calls
export const TURNROW_E: [number, number][] = [
  [-3.0, -8.6], [-1.8, -8.6], [-0.6, -8.6], [0.6, -8.6], [1.8, -8.6], [3.0, -8.6],
];

// Background kids per shot: [x off set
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
// Shot 1 kids ALL wear WAYAN tags (cast.ts
// draws the tag from the spot's 5th element).
export type KidSpot = [number, number, number, number, string?];
export const CLASS_A: KidSpot[] = [
  [-3.4, -9.5, 0.8, 0, "WAYAN"], [-4.6, -6.5, 0.8, 1, "WAYAN"], [3.6, -9.0, 0.8, 2, "WAYAN"], [4.8, -6.2, 0.8, 3, "WAYAN"],
  [-2.6, -11.5, 0.8, 4, "WAYAN"], [2.8, -12.0, 0.8, 5, "WAYAN"], [-5.4, -4.6, 1, 6, "WAYAN"], [5.6, -4.4, 1, 7, "WAYAN"],
];
export const YARD_B: KidSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const TEMPLE_C: KidSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const CORRIDOR_D: KidSpot[] = [
  [-3.0, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const SCHOOL_E: KidSpot[] = [
  [-4.4, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [-3.8, -10.5, 0.8, 9],
];
export const GATE_F: KidSpot[] = [
  [-4.2, -9.2, 0.8, 1], [-3.4, -9.0, 0.8, 3], [0.2, -9.4, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const VILLAGE_G: KidSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT day, warm FRONT light (day preset
// az 150 / el 34 — the Tarsius cure: never a
// backlight preset again). Shot 6 is golden
// evening at the candi bentar gate, shot 7 is
// golden sunset over the wide village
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
    case 1: // HOOK: the BLACKBOARD IS the frame —
      // a GIANT green blackboard with a huge
      // "WAYAN" filling the frame, a classroom
      // full of kids ALL wearing WAYAN name
      // tags, all raising their hands at once
      // while the trio ALREADY stand at the
      // plaza, the hero pointing up in shock.
      // A slow dolly toward the blackboard.
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE FAMILY YARD: four kids in a
      // row in birth order — WAYAN, MADE,
      // NYOMAN, KETUT — name tags above their
      // heads, proud parents behind them; the
      // trio walking along the row; slow
      // push-in toward the row
      return full(dolly([-29.8, 4.0, 4.6], [-29.8, 2.8, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE FIFTH BABY (close-up): the
      // mother holding the fifth baby, the hero
      // holding the "WAYAN BALIK" tag up in his
      // raised hand, the family smiling behind;
      // slow push-in
      return full(dolly([30.1, 3.0, 5.5], [30.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 52 }));
    case 4: // THE SCHOOL CORRIDOR: a crowd of
      // Wayan kids walking along the corridor,
      // the teacher confused with her
      // attendance list; the trio walking
      // through the crowd; gentle tracking
      return full(dolly([60.4, 3.6, 7.5], [60, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE CALL (re-hook): the teacher
      // calling "Wayan!" — a whole row of kids
      // turning their heads together toward the
      // camera; the hero beside the teacher
      // turning too; a slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE GATE (golden evening): the
      // hero holding the big identity card up
      // in his raised hand under the candi
      // bentar gate, frangipani trees, the trio
      // waving; the camera TRACKS the hero so
      // the card stays centred.
      const tx = 0.02;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE VILLAGE + PUNCHLINE LOOP:
      // the Balinese village at sunset — rice
      // terraces, a pura, the candi bentar gate
      // behind; the trio and the kids laughing
      // and waving goodbye as the camera pulls
      // back and up over the whole village. The
      // pull-back STARTS further back and higher
      // so the whole gate + meru read from the
      // first frame of the shot.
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
