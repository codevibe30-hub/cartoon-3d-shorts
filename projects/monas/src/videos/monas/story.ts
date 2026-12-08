// Timeline of the MONAS short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the tourist's
// "Emas beneran? Paling cat kuning doang!"
// joke → escalation (35 kg → 1995 relayered to
// 50 kg, Teuku Markam's 28 kg) → the "Wait…?"
// (where did the other 22 kg go?) → twist (the
// 22 kg are INSIDE, in the Hall of Independence)
// → explanation + the house-with-gold-on-the-roof
// analogy → the honest nuance (Proklamasi guarded
// in a glass box) → re-hook (only 50 kg visible)
// → callback). NO claim boards, EVERY character
// moves, expressions cycle with the sentence,
// faces unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. MONAS — Jakarta, a 132 m obelisk whose
// golden flame holds 50 kg of gold, but the
// monument hides 72 kg in total.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT GOLDEN FLAME already blazing over
// the plaza, readable in 1 second.
// TIME OF DAY: plaza SIANG CERAH (bright blue
// graded sky); shot 4 SORE KEEMASAN (golden
// hour, construction flashback); shots 9-10 PAGI
// KEEMASAN (golden morning, plaza alive).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// EXTERIOR RULE: ground runs far past every
// camera, foreground dressed (fountain, benches,
// trees, stalls); the obelisk + flame fill the
// background so no frame is ever bare sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (VO 59.47 s, 8 Des 2026).
// L has EXACTLY 11 entries: [1, line2..line10 starts
// x 30 fps rounded, 1800]. TOTAL = L[10] MUST be
// 1800 — the 12-entry shape (including line 1's
// start) breaks TOTAL and shifts every shot span
// by one line (caught 8 Des 2026: 3 windows failed
// with durationInFrames 1603). Word timings in
// voice/words.json.
export const L: number[] = [1, 156, 351, 522, 701, 865, 1065, 1232, 1377, 1555, 1800];
export const TOTAL = L[10];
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
// Every camera looks roughly along -Z. Five sets
// along X: A the Monas plaza (0), B the 1961
// construction site (+30), C the Hall of
// Independence pavilion (-30), E the golden
// vista (+90). (Set D +60 from the Paris episode is NOT
// built for Monas — no shot visits it.)
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5C 6C 7A 8C 9E 10A.
// The Monas obelisk stands at z = -8 in set A
// (flame tip ~14 units up) and set E; the
// fountain sits at z = -4 in set A; the
// construction scaffolding lines z = -8 in set B;
// the camera (looking -Z) sees the plaza in full profile.
export const SET_CXS = [0, 0, 0, 30, -30, -30, 0, -30, 90, 0];
export const GROUND_Y = 0;
// set A's plaza centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's construction ground (local x,z)
export const PLAZA_B: [number, number] = [0, -8];
// set C's hall centre (local x,z)
export const JUMP_C: [number, number] = [0, -8];
// set D (unused for Monas)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the obelisk base line: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: day for the bright plaza (1-3, 5-8),
// GOLDEN for the construction flashback (4) and
// the golden morning (9-10).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "golden", "day", "day", "day", "day", "golden", "golden"];
const SHOT_SPANS: [number, number][] = L.slice(0, 10).map((a, i) => [a, L[i + 1]] as [number, number]);
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — all HARD
// cuts here, landing exactly on line onsets; every
// shot is a different scale/framing AND a
// different kind of camera move.
const XFADE: Record<number, number> = {};
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Shot sizes MIXED (WIDE 4/7/9/10, MEDIUM 2/3/8, CLOSE-UP 1/5, EXTREME CLOSE-UP 6) and every
// camera move is BIG (revisi 19:00): 1 close-up on the golden flame, fast pull-back to wide,
// 2 tracking alongside the hero + guide down the plaza, 3 arc around the joking pair,
// 4 crane UP over the golden construction site, 5 whip-pan from the puzzled hero to the
// golden gate, 6 push-in on the GOLDEN GARUDA + archipelago map, 7 orbit around the
// plaza as the house-with-gold-on-the-roof analogy plays, 8 tracking along the hall to the
// glass Proklamasi case, 9 fast push-in wide→medium on the golden vista, 10 crane down +
// pull-back over the golden plaza.
// Subjects are staged toward the side thirds or the upper third —
// the subtitle word sits at ±65% frame height (revisi 19:00), so the
// lower-middle band stays clear of faces and key action.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const seg = (u: number, a: number, b: number) => smooth(clamp01((u - a) / (b - a)));

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK — CLOSE-UP → WIDE, FAST PULL-BACK
      // Frame 0 is the ANOMALY ITSELF — the
      // GOLDEN FLAME already blazing over the
      // plaza, the hero staring up, the guide
      // pointing; the camera then pulls back fast
      // to reveal the whole plaza. (v2: the camera
      // starts BESIDE the flame, close on it —
      // v1 started UNDER the cup and the cup hid
      // the flame for the first 1.5 s.)
      return full({
        pos: mix3([2.0, 11.5, -3.5], [0, 3.6, 9.0], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 12.3, -8], [0, 4.0, -8], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero + guide
      // down the plaza between the trees, tourists
      // taking photos, the fountain sparkling.
      return full({
        pos: mix3([-4.0, 2.4, 7.5], [2.0, 2.2, 6.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.6, -3.0], [-2.0, 1.6, -5.0], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the tourist
      // as he delivers the quoted joke with a
      // flapping mouth; the fountain + trees
      // behind. (Paris v3 lesson: narrow sweep +
      // pull back + wide FOV so the joking pair
      // AND the bubble stay inside the whole shot.)
      return full({
        pos: mix3([-2.2, 2.2, 6.5], [1.2, 2.0, 6.0], seg(u, 0, 1)),
        look: [0.0, 1.4, -4.5],
        fov: 50,
      });
    case 4: // ESCALATION — CRANE UP (GOLDEN): from
      // the construction site the camera cranes UP
      // and back, revealing the half-built obelisk,
      // the scaffolding, the crane, workers below.
      return full({
        pos: mix3([30, 2.0, 6], [30, 7.0, 10], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.2, -12], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the GOLDEN GATE close-up (set C) —
      // the gold gate gleaming, the guard standing
      // beside it. FUJI LESSON: the whip MUST
      // land on the gate + a character — never a
      // bare wall.
      return full({
        pos: u < 0.2
          ? mix3([-33.8, 1.9, 0.5], [-32.2, 2.0, 0.4], easeIn(seg(u, 0.02, 0.2)))
          : mix3([-32.2, 2.0, 0.4], [-32.1, 2.05, 0.6], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([-33.4, 1.5, -4.0], [-32.5, 1.3, -5.5], easeIn(seg(u, 0.02, 0.2)))
          : [-32.5, 1.3, -5.5],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the GOLDEN GARUDA — the Garuda
      // filling the frame, the archipelago map
      // gleaming behind it. The cast stands CLOSE
      // IN so the push-in keeps everyone beside
      // the Garuda.
      return full({
        pos: mix3([-29.0, 2.2, 4.5], [-29.0, 2.1, 1.5], seg(u, 0, 1)),
        look: [-29.0, 1.6, -4.5],
        fov: 50 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the plaza ~55° as "kayak rumah
      // pajang emas di atap, brankasnya di bawah
      // tanah" lands; the guide explains while
      // walking, visitors strolling past.
      return full({
        pos: mix3([5.0, 3.5, 8.0], [-5.0, 4.2, 7.0], seg(u, 0, 1)),
        look: mix3([0, 1.6, -8], [0, 1.9, -10], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the hall to the hero
      // pointing at the GLASS CASE — the
      // Proklamasi text inside, Wijaya Kusuma
      // flowers around it — the guide nodding,
      // visitors admiring; ends on them, never
      // on a bare wall.
      return full({
        pos: mix3([-37.5, 3.0, 4.5], [-28.5, 2.8, 4.5], seg(u, 0, 1)),
        look: mix3([-32.0, 1.6, -6], [-26.5, 1.5, -4.0], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // VISTA RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole Monas in one
      // golden vista — the obelisk, the cup, the
      // Jakarta skyline — the hero counting on
      // his fingers, amazed: only 50 kg visible.
      return full({
        pos: mix3([90, 5.0, 14], [90, 4.0, 10], seg(u, 0, 1)),
        look: [90, 9.0, -14],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the golden plaza the camera
      // sinks and pulls away; everyone laughing
      // and waving, the golden flame blazing at
      // the top.
      return full({
        pos: mix3([0, 5.5, 7], [1.0, 2.4, 10], seg(u, 0, 1)),
        look: mix3([0, 2.0, -8], [0.3, 1.5, -4.5], seg(u, 0, 1)),
        fov: 50,
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
