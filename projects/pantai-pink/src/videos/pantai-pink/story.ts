// Timeline of the PANTAI PINK short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// "filter Instagram" joke → escalation (boat from
// Labuan Bajo, 250 m of pink shore) → the
// "Wait…?" (the pink gets STRONGER when wet?!)
// → twist (foraminifera — red shells crumbled
// into the white sand) → explanation + the
// chilli-on-rice analogy → the honest nuance
// (no taking sand home; komodo really roam here)
// → re-hook (seven pink beaches in the world,
// TWO in Komodo) → callback). NO claim boards,
// EVERY character moves, expressions cycle with
// the sentence, faces unlit. SAMPLE three.js
// style: flat 2D bean-head sprites acting
// inside a 3D toon world. PANTAI PINK — Pulau
// Komodo, Taman Nasional Komodo, NTT: one of
// only ~7 pink-sand beaches on Earth; the pink
// is red foraminifera shells mixed with white
// coral sand, and it deepens when the waves
// wash over it.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the whole PINK beach crescent with waves
// washing the pink sand, readable in 1 second.
// TIME OF DAY: ALL shots SIANG CERAH (bright
// blue graded sky + layered clouds).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast push-in,
// tracking, arc, crane up, whip-pan, orbit — a
// different kind per shot; a slow near-invisible
// drift = FAIL.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO
// stretched atempo 1.02814 to 59.300 s): line
// starts × 30 fps, rounded, first = 1, last =
// TOTAL. Word timings in voice/words.json.
export const L: number[] = [1, 161, 331, 494, 682, 817, 1070, 1245, 1437, 1618, 1800];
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
// along X: A the pink beach shoreline with the
// sea + waves (0), B the sand close-up — a big
// pink sand mound with red coral fragments (30),
// C the snorkel shallows with coral reef (-30),
// D the hill viewpoint over three bays (60),
// E the whole bay overview — beach crescent,
// boat, dry hills (90).
// Ten shots visit them in story order:
// 1A 2A 3A 4E 5B 6B 7C 8A 9D 10A.
// The shoreline (where waves meet sand) runs
// along X at z = -6 in set A; the sea lies
// beyond it (z < -6). The sand mound sits at
// z = -5 in set B; the reef lies at z = -8 in
// set C.
export const SET_CXS = [0, 0, 0, 90, 30, 30, -30, 0, 60, 0];
export const GROUND_Y = 0;
// set A's shoreline (local x,z)
export const SHORE_A: [number, number] = [0, -6];
// set B's sand mound (local x,z)
export const MOUND_B: [number, number] = [0, -5];
// set C's reef (local x,z)
export const REEF_C: [number, number] = [0, -8];
// set D's viewpoint (local x,z)
export const VIEW_D: [number, number] = [0, -3];
// set E's bay centre (local x,z)
export const BAY_E: [number, number] = [0, -6];
// the shoreline: local x range + z (world.ts + cast.ts MUST match)
export const SHORE_X0 = -3.2;
export const SHORE_X1 = 3.2;
export const SHORE_Z = -6;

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
// Shot sizes MIXED (WIDE 1/4/9/10, MEDIUM 2/3/7/8, CLOSE-UP 5, EXTREME CLOSE-UP 6) and every
// camera move is BIG (revisi 19:00): 1 fast push-in on the pink bay, 2 tracking along the
// shore, 3 arc around the joking pair, 4 crane UP over the whole bay, 5 whip-pan from the
// puzzled hero to the sand in hand, 6 push-in on the pink grains, 7 orbit around the
// snorkeler + reef, 8 tracking along the shore to the ranger, 9 fast push-in wide→medium
// on the three-bay vista, 10 crane down + pull-back over the beach.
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
    case 1: // HOOK — WIDE, FAST PUSH-IN
      // Frame 0 is the PINK BEACH itself — the
      // whole pink crescent with waves already
      // washing the sand, the wooden boat offshore,
      // hero + friend walking in from the sides;
      // the camera pushes in fast onto the shore.
      return full({
        pos: mix3([0, 4.5, 20], [0, 3.0, 9], easeOut(seg(u, 0.25, 1))),
        look: mix3([0, 1.5, -6], [0, 1.4, -6], seg(u, 0.25, 1)),
        fov: 54 + 4 * seg(u, 0.25, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH hero + friend + the
      // guide along the pink shoreline; snorkelers
      // in the shallows, a beach umbrella, the boat
      // anchored behind.
      return full({
        pos: mix3([0.5, 2.6, 12], [0.5, 2.4, 3], seg(u, 0, 1)),
        look: mix3([-3.0, 1.4, -3], [-3.2, 1.4, -11], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // friend delivers the quoted joke with a
      // flapping mouth; the pink sand + the sea
      // behind.
      return full({
        pos: mix3([-3.2, 2.2, 6.8], [3.0, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // ESCALATION — CRANE UP: from the
      // beach the camera cranes UP and back,
      // revealing the whole pink bay — the 250 m
      // shoreline, the boat arriving from Labuan
      // Bajo, the dry Komodo hills ringing it.
      return full({
        pos: mix3([90, 2.0, 8], [90, 9.5, 15], seg(u, 0, 1)),
        look: mix3([90, 1.5, -8], [90, 1.0, -16], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the SAND IN HAND close-up (set B) —
      // pink grains + red fragments in the palm,
      // the guide crouching beside. FUJI
      // LESSON: the whip MUST land on the sand +
      // the hand + a character — never a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([26.2, 1.9, 0.8], [30.3, 2.05, 0.6], easeIn(seg(u, 0.02, 0.2)))
          : mix3([30.3, 2.05, 0.6], [30.4, 2.1, 0.8], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([27.9, 1.5, -2.5], [30.3, 1.4, -3.8], easeIn(seg(u, 0.02, 0.2)))
          : [30.3, 1.4, -3.8],
        fov: 48,
      });
    case 6: // THE TWIST — EXTREME CLOSE-UP PUSH-IN:
      // a strong push onto the SAND IN THE PALM —
      // red foraminifera fragments among the white
      // grains, a small wave washing over the hand
      // so the pink deepens visibly; hero + guide
      // amazed beside it.
      return full({
        pos: mix3([30, 2.4, 2.5], [30, 1.9, 0.6], seg(u, 0, 1)),
        look: [30, 1.1, -4.2],
        fov: 50 - 6 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the shallows ~55° as the chilli-on-
      // rice analogy lands; the hero snorkels over
      // the red coral, bubbles rising, small fish
      // darting through the reef.
      return full({
        pos: mix3([-26, 3.2, 6.5], [-34, 4.0, 5.0], seg(u, 0, 1)),
        look: mix3([-30, 1.6, -10], [-30, 1.9, -14], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the shore — the guide
      // shrugs (no taking sand home), the hero
      // pours the sand back onto the beach, and
      // far on the hill a komodo silhouette
      // ambles along the ridge.
      return full({
        pos: mix3([-7.5, 3.2, 5.0], [4.5, 2.8, 2.5], seg(u, 0, 1)),
        // the look SWEEPS right with the track: from
        // the guide to the HILL at the end, where the
        // komodo silhouette walks the ridge — the
        // camera must END on the hill, never on
        // empty sand.
        look: mix3([-2.0, 1.6, -5.0], [6.5, 1.4, -2.5], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // THREE-BAY RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the hill viewpoint over
      // THREE bays at once — pink, white, grey
      // sand below — the hero counting on his
      // fingers, amazed: seven in the world, two
      // in Komodo.
      return full({
        pos: mix3([60, 4.5, 13], [60, 3.0, 4], seg(u, 0, 1)),
        look: [60, 1.6, -8],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the beach the camera sinks
      // and pulls away; everyone laughing and
      // waving on the pink sand, waves washing in,
      // the boat offshore, hero + friend waving goodbye.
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
