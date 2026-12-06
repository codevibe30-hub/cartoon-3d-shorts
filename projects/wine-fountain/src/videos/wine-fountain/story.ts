// Timeline of the WINE FOUNTAIN short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// "dispenser paling gokil sedunia" joke →
// escalation (Cammino di San Tommaso, 300+ km
// from Rome) → the "Wait…?" (press the button
// and RED WINE flows into your glass?!) → twist
// (genuine Montepulciano d'Abruzzo DOC — not
// cheap plonk) → explanation + the desert-oasis
// analogy → the honest nuance (one glass each —
// NOT for drunkards) → re-hook (thousands of
// pilgrims every year) → callback). NO claim
// boards, EVERY character moves, expressions
// cycle with the sentence, faces unlit. SAMPLE
// three.js style: flat 2D bean-head sprites
// acting inside a 3D toon world. WINE FOUNTAIN
// — Fontana del Vino, Caldari di Ortona,
// Abruzzo, Italy: a stone basin under a giant
// wine barrel, brass taps pouring free red wine
// for pilgrims on the Cammino di San Tommaso
// since October 2016.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the RED WINE STREAM pouring from the brass tap
// into a glass, readable in 1 second.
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
// Timing — from voice/line_starts.json (VO
// stretched atempo 1.0588 to 59.299 s): line starts × 30 fps,
// rounded, first = 1, last = TOTAL. Word timings
// in voice/words.json.
export const L: number[] = [1, 152, 310, 424, 613, 880, 1102, 1277, 1442, 1627, 1800];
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
// along X: A the Italian village street with the
// WINE FOUNTAIN (0), B the pilgrim path through
// the vineyard hills (30), C the fountain
// close-up — tap + glass ( -30), D the single
// glass close-up (60), E the village overview —
// stone houses, church, vineyards (90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5D 6C 7B 8A 9E 10A.
// The fountain stands at z = -5 in sets A/C/D;
// the pilgrim path runs along X at z = -5 in
// set B; the camera (looking -Z) sees the wine
// stream in full profile.
export const SET_CXS = [0, 0, 0, 30, 60, -30, 30, 0, 90, 0];
export const GROUND_Y = 0;
// set A's street centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's pilgrim path (local x,z)
export const PLAZA_B: [number, number] = [0, -8];
// set C's fountain close-up (local x,z)
export const JUMP_C: [number, number] = [0, -5];
// set D's single glass (local x,z)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the fountain: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -3.2;
export const ROW_X1 = 3.2;
export const ROW_Z = -5;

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
// Shot sizes MIXED (WIDE 4/9/10, MEDIUM 2/3/7/8, CLOSE-UP 1/5, EXTREME CLOSE-UP 6) and every
// camera move is BIG (revisi 19:00): 1 close-up on the pouring wine stream, fast pull-back to wide,
// 2 tracking alongside hero + friend down the Italian street, 3 arc around the joking pair,
// 4 crane UP over the pilgrim path revealing the vineyard rows, 5 whip-pan from the puzzled
// hero to the single glass, 6 push-in on the WINE FILLING THE GLASS itself, 7 orbit around the
// vineyard as the keeper pours for a tired pilgrim, 8 tracking along the street to the one-glass
// sign, 9 fast push-in wide→medium on the village overview, 10 crane down + pull-back over the street.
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
      // Frame 0 is the WINE ITSELF — the red stream
      // already POURING from the brass tap into the
      // glass, hero + friend pointing in shock at
      // the sides; the camera then pulls back fast
      // to reveal the street + the giant barrel.
      return full({
        pos: mix3([0, 2.4, 1.5], [0, 4.0, 19], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 1.5, -5], [0, 1.7, -6], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH hero + friend down
      // the Italian street of stone houses, locals
      // waving from balconies, pilgrim banners
      // overhead, the giant barrel ahead.
      return full({
        pos: mix3([0.5, 2.6, 12], [0.5, 2.4, 3], seg(u, 0, 1)),
        look: mix3([-3.0, 1.4, -3], [-3.2, 1.4, -11], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // friend delivers the quoted joke with a
      // flapping mouth; the fountain + stone
      // houses behind.
      return full({
        pos: mix3([-3.2, 2.2, 6.8], [3.0, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // ESCALATION — CRANE UP: from the
      // pilgrim path the camera cranes UP and
      // back, revealing the vineyard rows, the
      // church of Ortona in the distance, pilgrims
      // marching with backpacks + walking sticks.
      return full({
        pos: mix3([30, 2.0, 8], [30, 7.5, 13], seg(u, 0, 1)),
        look: mix3([30, 1.5, -8], [30, 1.0, -14], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the SINGLE GLASS close-up (set D) —
      // the glass on the stone ledge, a hand
      // reaching for the button, the tap behind.
      // FUJI LESSON: the whip MUST land on the
      // glass + the tap + a character — never a
      // bare wall.
      return full({
        pos: u < 0.2
          ? mix3([56.2, 1.9, 0.8], [60.3, 2.05, 0.6], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.3, 2.05, 0.6], [60.4, 2.1, 0.8], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([57.9, 1.5, -2.5], [60.3, 1.4, -3.8], easeIn(seg(u, 0.02, 0.2)))
          : [60.3, 1.4, -3.8],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the WINE FILLING THE GLASS — the red
      // stream, the rising liquid, bubbles + shine
      // filling the frame; hero + friend dazed,
      // then laughing.
      // V2 FIX (6 Des): the v1 push-in ended too
      // tight (z 4.0, fov 44) and pushed ALL
      // characters out of the portrait frame for
      // the whole twist shot — FUJI LESSON. The
      // push now ends wider (z 5.2, fov 46) and the
      // cast stands closer in (cast.ts shot 6),
      // so hero + friend + keeper + pilgrim + kid
      // stay in frame beside the filling glass.
      return full({
        pos: mix3([-30, 2.4, 7.5], [-30, 2.3, 5.2], seg(u, 0, 1)),
        look: [-30, 1.4, -4.5],
        fov: 50 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the vineyard ~55° as "oasis di
      // tengah gurun, tapi isinya wine" lands;
      // the keeper pours a glass for a tired
      // pilgrim resting on the path.
      return full({
        pos: mix3([34, 3.2, 6.5], [26, 4.0, 5.0], seg(u, 0, 1)),
        look: mix3([30, 1.6, -10], [30, 1.9, -14], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the street to the
      // one-glass sign — the keeper shrugs, the
      // pilgrims queue patiently — then to a
      // tourist lifting an empty gallon jug and
      // getting laughed at.
      return full({
        pos: mix3([-7.5, 3.2, 5.0], [4.5, 2.8, 2.5], seg(u, 0, 1)),
        // the look SWEEPS right with the track: from
        // the fountain to the TOURIST with the gallon
        // at the end — the camera must END on the
        // tourist, never on the row.
        look: mix3([-2.0, 1.6, -5.0], [6.5, 1.4, -2.5], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // VILLAGE RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole village in one
      // vista — stone houses, church, vineyards —
      // the hero counting on his fingers, amazed:
      // thousands of pilgrims every year.
      return full({
        pos: mix3([90, 4.5, 13], [90, 3.0, 4], seg(u, 0, 1)),
        look: [90, 1.6, -8],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the street the camera sinks
      // and pulls away; everyone laughing and
      // waving, the hero pressing the button once
      // more in the distance, hero + friend waving goodbye.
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
