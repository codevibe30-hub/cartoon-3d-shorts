// Timeline of the KAMBIRA TORAJA short — format
// 4 Des 2026: ±60 s (1.800 frames), 10 VO lines
// over 10 shots, Ricks 8-beat structure (hook →
// context → MOCKERY at the hero's misunderstanding
// → the rule → the placement → "Wait…?" → twist
// "rahim kedua" → explanation + mother's-milk
// analogy → the tree closes over → callback),
// NO claim boards, EVERY character moves,
// expressions cycle with the sentence, faces
// unlit. SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// KAMBIRA, TANA TORAJA — passiliran: babies who
// died before teething were placed standing in a
// hole carved into a living tarra tree, facing
// their family's home, the hole sealed with ijuk
// palm fibre. The tarra's white sap was believed
// to replace the mother's milk; the tree is a
// second womb and may never be felled.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT tarra tree filling the frame, black
// ijuk doors studding its trunk, already swaying.
// TIME OF DAY: every scene is midday (siang
// cerah, blue graded sky + layered clouds).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast push-in,
// tracking, arc, crane, whip-pan, orbit, macro
// dolly, pull-back — a different kind per shot;
// a slow near-invisible drift = FAIL.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO total
// 59.79 s). TOTAL = 1800 frames = 60.0 s, so the
// render splits into exactly 24 windows of 75.
export const L: number[] = [2, 216, 362, 541, 730, 936, 1027, 1219, 1478, 1616, 1800];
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
// along X: A the great tarra clearing (0),
// B the trunk-base close set (-30), C the
// tongkonan village path (+30), D the ritual
// tree with the bamboo ladder (+60), E the wide
// valley (+90). Ten shots visit them in story
// order: 1A 2C 3A 4B 5D 6B 7A 8B 9D 10E.
export const SET_CXS = [0, 30, 0, -30, 60, -30, 0, -30, 60, 90];
export const GROUND_Y = 0;
// the great tarra of set A: trunk centre + the
// front surface the ijuk doors sit on
export const TREE_A: [number, number] = [0, -14];
export const DOOR_Z = -11.9;
// set B's giant trunk: centre z, front surface z
export const TRUNK_B_Z = -9;
export const TRUNK_B_FRONT = -5.9;
// set D's ritual tree: trunk centre + door spot
export const TREE_D: [number, number] = [0, -13];
export const DOOR_D: [number, number, number] = [0.5, 2.9, -10.63];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Midday throughout: the "day" preset — bright,
// blue graded sky, layered clouds.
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
// Shot sizes MIXED (WIDE 1/5/7/10, MEDIUM 2/3/4,
// CLOSE-UP 9, EXTREME CLOSE-UP 6/8) and every
// camera move is BIG (revisi 19:00): 1 fast
// push-in wide→medium, 2 tracking alongside the
// walkers, 3 arc around the pair, 4 crane up the
// trunk, 5 push-in on the ritual, 6 whip-pan to
// a macro door + slow push, 7 orbit around the
// clearing, 8 macro dolly along the sap run,
// 9 steady push on the weathered door, 10 crane
// down + pull-back. Subjects are staged toward
// the side thirds or the upper third — the
// subtitle word now sits at ±65% frame height
// (revisi 19:00), so the lower-middle band stays
// clear of faces and key action.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const seg = (u: number, a: number, b: number) => smooth(clamp01((u - a) / (b - a)));

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK — WIDE → MEDIUM, FAST PUSH-IN:
      // the giant tarra fills the frame, ijuk
      // doors on its trunk; the camera dives from
      // the clearing edge toward the tree.
      return full({
        pos: mix3([0, 3.6, 17], [0.8, 2.0, 5.5], easeOut(seg(u, 0, 0.85))),
        look: mix3([0, 2.2, -14], [0.2, 1.8, -12], seg(u, 0, 1)),
        fov: 56 - 12 * seg(u, 0, 0.85),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the walkers down
      // the village path between the tongkonan.
      return full({
        pos: mix3([23.5, 2.3, 6.5], [34.5, 2.1, 4.5], seg(u, 0, 1)),
        look: mix3([27.5, 1.1, -6], [33.5, 1.1, -8], seg(u, 0, 1)),
        fov: 47,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // joke lands and the elder steps in.
      return full({
        pos: mix3([-4.6, 2.2, 6.8], [4.4, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // THE RULE — CRANE UP: from the trunk
      // base the camera cranes up the tarra,
      // tilting up past door after door.
      return full({
        pos: mix3([-30.5, 0.9, -0.5], [-29.6, 3.9, -1.6], seg(u, 0, 1)),
        look: mix3([-30.2, 1.3, -5.9], [-29.9, 3.6, -5.9], seg(u, 0, 1)),
        fov: 44,
      });
    case 5: // THE PLACEMENT — PUSH-IN: wide on
      // the ritual tree → medium on the ladder as
      // the elder seals the ijuk door.
      return full({
        pos: mix3([66.5, 3.0, 8.5], [62.3, 2.4, 0.5], easeOut(seg(u, 0, 0.9))),
        look: mix3([60.3, 2.0, -12], [60.5, 2.7, -10.6], seg(u, 0, 1)),
        fov: 52 - 8 * seg(u, 0, 0.9),
      });
    case 6: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the ijuk door macro, then a slow push
      // into the fibres.
      return full({
        pos: u < 0.2
          ? mix3([-32.6, 1.7, -2.2], [-28.6, 1.9, -3.4], easeIn(seg(u, 0.02, 0.2)))
          : mix3([-28.6, 1.9, -3.4], [-29.3, 1.75, -4.6], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([-31.8, 1.35, -5.5], [-29.6, 1.7, -5.9], easeIn(seg(u, 0.02, 0.2)))
          : [-29.6, 1.7, -5.9],
        fov: 42,
      });
    case 7: // TWIST — ORBIT: the camera orbits
      // the clearing ~55° around the great tree
      // as "rahim kedua" lands; the whole group
      // turns with the reveal.
      return full({
        pos: mix3([7.5, 2.4, 6.0], [-7.8, 3.4, 4.2], seg(u, 0, 1)),
        look: mix3([0, 1.6, -10], [0, 2.2, -13], seg(u, 0, 1)),
        fov: 50,
      });
    case 8: // EXPLANATION — MACRO DOLLY: extreme
      // close on the white sap run; the camera
      // dollies down along the bark as the bead
      // swells and starts to slide.
      return full({
        pos: mix3([-29.0, 1.65, -4.35], [-29.05, 1.05, -4.5], seg(u, 0, 1)),
        look: mix3([-29.1, 1.45, -5.9], [-29.1, 0.85, -5.9], seg(u, 0, 1)),
        fov: 38,
      });
    case 9: // TIME PASSES — PUSH: a steady strong
      // push on the weathered door of set D, bark
      // lip grown over its top edge, leaves
      // drifting down past the lens.
      return full({
        pos: mix3([61.8, 2.8, 3.6], [60.9, 2.85, -2.2], seg(u, 0, 1)),
        look: [60.5, 2.8, -10.6],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the valley the camera
      // sinks and pulls away; the tree stands on,
      // hero + friend walk off down the path.
      return full({
        pos: mix3([90, 6.5, 9], [91.5, 1.9, 17.5], seg(u, 0, 1)),
        look: mix3([90, 2.5, -14], [90.3, 1.6, -12], seg(u, 0, 1)),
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
