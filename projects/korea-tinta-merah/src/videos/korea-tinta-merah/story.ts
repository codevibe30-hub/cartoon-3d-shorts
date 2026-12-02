// Timeline of the KOREA TINTA MERAH short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// KOREA — NAMA DITULIS TINTA MERAH: writing a
// living person's name in red ink is a death
// omen — the names of the dead were once
// written red in the family register (jokbo),
// so a red name is like adding someone to the
// list of the dead. Korean teachers never write
// a student's name in red pen; a red pen for
// grading answers is fine — only the NAME in
// red is taboo. Tone: warm + a little spooky
// (the funeral shot), never preachy.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT red pen writing the name "MIN-JUN"
// in red ink on a giant sheet of paper in a
// Korean schoolyard, the hero pointing up at
// it in shock while students walk past.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (94 words, VO 28.40 s).
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~6.3 s before the render ends; the closing
// shot holds on the waving crowd.)
export const L: number[] = [2, 137, 232, 360, 455, 560, 652, 737, 1040];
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
// Korean sets along X: A the schoolyard with
// the GIANT red pen + name paper (0), B the
// classroom with the blackboard + name list
// (-30), C the hanok with the family register
// jokbo (+30), D the funeral hall with the
// white wreath + memorial table (+60), E the
// office with the greeting card (+90), F the
// golden-evening grading desk (+120), G the
// wide sunset closing with N Seoul Tower +
// the Seoul skyline (+150).
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered trees + street
// lamps, and the trio walking mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no paper, blackboard,
// desk or tower stands between a camera and
// its actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the giant pen, the paper sheet, the hanok,
// the wreath and the Seoul Tower are full 3D
// volumes — never a bare vertical plane.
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

// The TEACHER's spot per shot: [x off set
// centre, z]. Shots 2 and 6 use her (the
// classroom name list, grading exam papers);
// shot 7 waves in the closing; other shots
// park her out of the corridor.
export const TEACHER_SPOTS: [number, number][] = [
  [0, -8.0], [-0.6, -9.6], [0, -8.0],
  [0, -8.0], [0, -8.0], [-0.4, -9.4], [-2.2, -8.5],
];
// The COLLEAGUE's spot per shot: [x off set
// centre, z]. Only shot 5 uses him (writing
// the boss's name in red on the office greeting
// card); shot 7 waves in the closing; other
// shots park him out of the corridor.
export const COLLEAGUE_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [0, -8.0], [-1.0, -9.4], [0, -8.0], [2.2, -8.5],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.0] (near camera, right of hero).
// Shot 3 parks him LEFT of the hero ([-2.2, -7.5])
// so the shot-3 push-in camera (look x = set centre,
// portrait half-FOV ~14.7 deg) keeps him in frame —
// at [1.3, -6.0] he sat ~18.6 deg off-axis, outside
// the right edge (v2 defect, frame 300).
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.0], [1.3, -6.0], [-2.2, -7.5],
  [1.3, -6.0], [1.3, -6.0], [1.3, -6.0], [1.3, -6.0],
];

// Background students / office workers per shot:
// [x off set centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer the whole
// shot (their wave phase is driven by cast.ts).
// ALL 5-tuples: [ox, oz, sc, vi, tag?]
// — destructure FIVE elements, never four
// (the Bengkala lesson: a short destructure
// feeds the scale into `vi` and crashes on
// VILLAGERS[0.8]).
export type KidSpot = [number, number, number, number, string?];
export const HOOK_A: KidSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const CLASS_B: KidSpot[] = [
  [-4.2, -10.5, 0.8, 1], [3.6, -9.5, 0.8, 4], [-4.0, -6.0, 0.8, 6], [4.0, -7.5, 0.8, 2],
];
export const JOKBO_C: KidSpot[] = [
  [-4.4, -7.0, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const FUNERAL_D: KidSpot[] = [
  [-4.2, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const OFFICE_E: KidSpot[] = [
  [4.8, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [4.0, -7.0, 0.8, 9],
];
export const GRADE_F: KidSpot[] = [
  [-4.2, -9.2, 0.8, 1], [-3.4, -9.0, 0.8, 3], [-2.6, -9.4, 0.8, 4], [3.2, -9.4, 0.8, 11], [4.6, -7.5, 0.8, 13],
];
export const SUNSET_G: KidSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT day, warm FRONT light (day preset
// az 150 / el 34 — the Tarsius cure: never a
// backlight preset again). Shot 6 is golden
// evening at the grading desk, shot 7 is
// golden sunset over Seoul (characters stay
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
    case 1: // HOOK: the GIANT RED PEN IS the
      // frame — a HUGE red pen writing the
      // name "MIN-JUN" in red ink on a giant
      // paper sheet in the schoolyard, the
      // hero pointing up at it in shock while
      // the trio ALREADY stand at the plaza
      // and students walk past. A slow dolly
      // toward the giant pen.
      return full(dolly([0.3, 5.6, 8.0], [0.3, 3.7, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE CLASSROOM: the teacher holding
      // a red pen over the student name list,
      // the blackboard behind, the hero pointing
      // at the list in disbelief; the trio
      // walking along the classroom; slow
      // push-in. The blackboard is pushed BACK
      // and the camera pulled OUT so the whole
      // board + teacher stay in frame.
      return full(dolly([-29.8, 4.0, 6.5], [-29.8, 2.6, -11], Math.exp(-0.0004 * lf), { fov: 52 }));
    case 3: // THE FAMILY REGISTER: the elder
      // showing the old open jokbo book on a
      // low table, names written in it — the
      // dead in red; the hero and friend
      // listening seriously beside the hanok;
      // slow push-in. The book sits LEFT of
      // the trio so the hero never occludes it.
      return full(dolly([28.4, 3.0, 2.6], [28.4, 2.0, -10.5], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // THE FUNERAL HALL: the big white
      // chrysanthemum wreath with the red-name
      // ribbon, incense smoke rising, the
      // memorial table with the framed photo;
      // the hero learning where the taboo comes
      // from; gentle tracking. The wreath is
      // big and tall, so the camera looks along
      // the hall.
      return full(dolly([60.4, 3.2, 4.8], [60, 2.8, -12], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 5: // THE OFFICE (re-hook): the
      // colleague writing the boss's name in
      // RED on the greeting card, the whole
      // office staring in silence, the hero
      // shocked; the colleague waving the red
      // pen in his raised hand; a slow dolly.
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // GRADING (golden evening): the
      // teacher grading exam papers with a red
      // pen at her desk, the stack of papers
      // beside her, the hero nodding in
      // understanding; the camera TRACKS the
      // hero so he stays centred.
      const tx = 0.02;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE SUNSET + PUNCHLINE
      // LOOP: N Seoul Tower + the Seoul skyline
      // behind at sunset, the hero holding a
      // BLACK pen overhead — the trio and the
      // crowd laughing and waving goodbye as
      // the camera pulls back and up over the
      // whole clearing. The pull-back STARTS
      // further back and higher so the whole
      // tower + skyline + sky read from the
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
