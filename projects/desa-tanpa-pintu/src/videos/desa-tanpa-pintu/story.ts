// Timeline of the DESA TANPA PINTU short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// "paling malingnya kehabisan barang" joke →
// escalation (the 300-year legend: bleeding black
// stone, Shani's dream promise) → the "Wait…?"
// (anyone can walk into any house?!) → twist
// (the BANK has no padlock — UCO 2011, first
// lockless branch in India) → explanation + the
// never-sleeping-guard analogy → the honest
// nuance (donation box IS locked, 2010 theft
// report) → re-hook (the whole village, 300
// years) → callback). NO claim boards, EVERY
// character moves, expressions cycle with the
// sentence, faces unlit. SAMPLE three.js style:
// flat 2D bean-head sprites acting inside a 3D
// toon world. DESA TANPA PINTU — Shani
// Shingnapur, Maharashtra, India: houses with NO
// doors and NO locks for ~300 years, protected
// by Lord Shani; even the bank opened without a
// lock on its front door in 2011.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// a row of INDIAN HOUSES WITH OPEN DOORWAYS and
// NO DOORS, interiors visible, curtains fluttering,
// readable in 1 second.
// TIME OF DAY: ALL shots SIANG CERAH (bright
// blue graded sky + layered clouds).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO stretched
// with atempo 1.1898 to 59.298 s; TOTAL stays 1800).
// Real starts from voice/line_starts.json.
export const L: number[] = [1, 156, 303, 398, 694, 855, 1088, 1238, 1465, 1632, 1800];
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
// along X: A the village street of doorless
// houses + shops (0), B the temple square with
// the open-air black stone idol (+30), C the
// bank street with the UCO lockless branch (-30),
// D the single-house doorway close-up (+60),
// E the village overview — houses, temple,
// fields, hills (+90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5D 6C 7B 8A 9E 10A.
export const SET_CXS = [0, 0, 0, 30, 60, -30, 30, 0, 90, 0];
export const GROUND_Y = 0;
// set A's street centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's temple platform (local x,z)
export const TEMPLE_B: [number, number] = [0, -6];
// set C's bank building (local x,z)
export const BANK_C: [number, number] = [0, -5];
// set D's doorway house (local x,z)
export const DOOR_D: [number, number] = [0, -6];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// ALL shots SIANG CERAH.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day", "day", "day", "day"];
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
// Shot sizes MIXED (WIDE 4/9/10, MEDIUM 2/3/7/8, CLOSE-UP 1/5/6) and every
// camera move is BIG (revisi 19:00): 1 close-up on the doorless row, fast pull-back to wide,
// 2 tracking alongside hero + friend down the village street, 3 arc around the joking pair,
// 4 crane UP over the temple square revealing the open-air black stone,
// 5 whip-pan from the puzzled hero to the empty doorway, 6 push-in on the lockless bank,
// 7 orbit around the temple as the elder explains, 8 tracking along the street to the locked
// donation box, 9 fast push-in wide→medium on the village overview, 10 crane down + pull-back
// over the street.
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
      // Frame 0 is the DOORLESS ROW itself — a
      // row of houses with OPEN DOORWAYS, no
      // doors, interiors visible, curtains
      // fluttering; hero + friend pointing in
      // shock at the sides; the camera then
      // pulls back fast to reveal the street.
      return full({
        pos: mix3([0, 2.2, 6.0], [0, 3.4, 18.5], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 1.6, -5], [0, 1.6, -4.5], seg(u, 0.30, 1)),
        fov: 40 + 18 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH hero + friend down
      // the village street of doorless houses,
      // locals waving from their open doorways.
      return full({
        pos: mix3([-2.6, 2.7, 14.6], [-2.6, 2.5, 4.6], seg(u, 0, 1)),
        look: mix3([-2.4, 1.3, 3.4], [-2.4, 1.3, -4.4], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // friend delivers the quoted joke with a
      // flapping mouth; the doorless houses behind.
      return full({
        pos: mix3([-3.2, 2.2, 6.8], [3.0, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // ESCALATION — CRANE UP: from the
      // temple square floor the camera cranes UP
      // and back, revealing the open-air black
      // stone idol, the carved temple, pilgrims
      // arriving — the legend's ground zero.
      return full({
        pos: mix3([29.5, 2.4, 3.0], [30, 8.0, 11], seg(u, 0, 1)),
        look: mix3([30, 1.2, -6], [30, 0.8, -18], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the EMPTY DOORWAY of the single house
      // (set D) — the thief peeking in, then
      // hesitating. FUJI LESSON: the whip MUST
      // land on the doorway + the thief — never
      // a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([57.4, 1.7, -2.2], [60.6, 2.05, -0.2], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.6, 2.05, -0.2], [60.4, 2.1, 0.8], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([58.2, 1.35, -5.5], [60.4, 1.35, -4.6], easeIn(seg(u, 0.02, 0.2)))
          : [60.4, 1.35, -4.6],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the LOCKLESS BANK — the glass front
      // with NO padlock, the teller waving, cash
      // boxes visible inside; hero + friend
      // dazed, then laughing.
      return full({
        pos: mix3([-30, 2.1, 3.2], [-30, 2.05, 0.2], seg(u, 0, 1)),
        look: [-30, 1.45, -4.4],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the temple ~55° as "kayak satpam
      // yang nggak pernah tidur" lands; the elder
      // explains, villagers going about their day.
      return full({
        pos: mix3([34, 3.2, 6.5], [26, 4.0, 5.0], seg(u, 0, 1)),
        look: mix3([30, 1.6, -10], [30, 1.9, -14], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the street to the
      // temple donation box — the ONE locked box
      // in the village — then back to the houses
      // that stay doorless anyway.
      return full({
        pos: mix3([-7.5, 3.2, 5.0], [4.5, 2.8, 2.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.35, -5.0], [0.5, 1.35, -5.3], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // VILLAGE RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole village in one
      // vista — doorless houses, temple, fields —
      // the hero counting on his fingers, amazed:
      // three hundred years.
      return full({
        pos: mix3([90, 3.2, 12], [90, 2.2, 2.5], seg(u, 0, 1)),
        look: [90, 1.4, -6],
        fov: 52 - 8 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the street the camera sinks
      // and pulls away; everyone laughing and
      // waving from their open doorways, hero +
      // friend waving goodbye.
      return full({
        pos: mix3([0, 6.0, 8], [1.0, 2.4, 13.5], seg(u, 0, 1)),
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
