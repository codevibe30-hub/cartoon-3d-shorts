// Timeline of the PULAU KELINCI short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// lab-rabbit joke → escalation (erased from
// the map, 16 years of poison gas) → the
// "Wait…?" (mustard gas?!) → twist (200 test
// rabbits destroyed) → explanation + seed
// analogy → 8 → 900 → visitors with carrots
// → callback). NO claim boards, EVERY
// character moves, expressions cycle with the
// sentence, faces unlit. SAMPLE three.js
// style: flat 2D bean-head sprites acting
// inside a 3D toon world.
// PULAU KELINCI — Okunoshima, Japan: an island
// of ~900 tame wild rabbits in the Seto Inland
// Sea — no cars, no permanent residents. But
// 1929–1945 the Imperial Japanese Army made
// >6,000 tons of poison gas here in secret and
// the island was ERASED from the maps; ~200
// rabbits were used to test the gas and all
// were destroyed when the factory was
// demolished. Today's rabbits are NOT their
// descendants: 8 were released by schoolkids
// in 1971 and, with no predators, multiplied
// to ~900. ~200,000 visitors a year now.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// HUNDREDS OF RABBITS swarming the visitors at
// the ferry dock, already hopping, carrots in
// hand, the sea behind.
// TIME OF DAY: shots 1–3 + 7–10 SIANG CERAH
// (bright blue graded sky); shots 4–6 golden
// late afternoon at the gas-factory ruins.
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast push-in,
// tracking, arc, crane, whip-pan, orbit, macro
// dolly, pull-back — a different kind per shot;
// a slow near-invisible drift = FAIL.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character (or a
// rabbit cluster) stay in frame through every
// set-D shot. RABBITS are scale 0.25 (knee
// height) via the Bayi Bali mesh-scale fix.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO stretched
// with atempo to 58.499 s; TOTAL stays 1800).
// Real starts from voice/line_starts.json
// (VO stretched with atempo 1.1339 to 58.499 s).
export const L: number[] = [2, 180, 394, 535, 778, 978, 1157, 1383, 1502, 1631, 1800];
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
// along X: A the ferry dock meadow with the pier
// + ferry + carrot baskets (0), B the gas-factory
// ruins with broken concrete + rusted pipes +
// the museum ( -30), C the island path through
// pines toward the ruins (+30), D the close set
// — the feeding spot with the museum plaque
// (+60), E the wide island vista with the sea +
// the ferry leaving (+90). Ten shots visit them
// in story order: 1A 2C 3A 4B 5D 6B 7A 8C 9A 10E.
export const SET_CXS = [0, 30, 0, -30, 60, -30, 0, 30, 0, 90];
export const GROUND_Y = 0;
// the ferry pier of set A: centre + the front face
export const PIER_A: [number, number] = [0, -10];
export const PIER_A_FRONT = -7.6;
// set B's ruin spot (local x,z): the broken wall
export const RUIN_B: [number, number] = [0, -5.5];
// the empty test cages of set B (local x,z)
export const CAGES_B: [number, number] = [-3.5, -4.5];
// set D's museum plaque (local x,z)
export const PLAQUE_D: [number, number] = [0, -5.0];
// set E's island hill (local x,z)
export const HILL_E: [number, number] = [0, -12];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// SIANG CERAH shots 1–3 + 7–10, golden
// afternoon at the ruins shots 4–6.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "golden", "golden", "golden", "day", "day", "day", "day"];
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
// Shot sizes MIXED (WIDE 7/10, MEDIUM 2/3/4/8, CLOSE-UP 1/5/9, EXTREME CLOSE-UP 6) and every
// camera move is BIG (revisi 19:00): 1 close-up on the rabbit swarm, fast pull-back to wide,
// 2 tracking alongside the family on the island path, 3 arc around the joking pair, 4 crane down
// over the gas-factory ruins, 5 whip-pan from the puzzled hero to the museum plaque,
// 6 crane down to the empty test cages, 7 orbit around the rabbit circle, 8 tracking
// along the rabbit-crowded path, 9 push on the carrot feeding, 10 crane down +
// pull-back over the island vista. Subjects are staged toward the side thirds or the upper third —
// the subtitle word now sits at ±65% frame height (revisi 19:00), so the lower-middle band stays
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
    case 1: // HOOK — CLOSE-UP → WIDE, FAST PULL-BACK
      // Frame 0 is the RABBIT SWARM itself — dozens
      // of rabbits hopping around the hero's feet at
      // the dock, carrots in hand, the ferry + sea
      // behind; the camera then pulls back fast to
      // reveal the meadow, the pier, the pines.
      // Start close (z 6.0) so the rabbits read big
      // at ~65% of frame height, humans at the sides.
      return full({
        pos: mix3([0, 2.2, 6.0], [0, 3.6, 17], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 1.6, -5], [0, 2.2, -14], seg(u, 0.30, 1)),
        fov: 40 + 16 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH hero + friend along
      // the island path toward the ruins, past
      // pine trees and hopping rabbits, the sea
      // glinting behind.
      return full({
        pos: mix3([23.5, 2.0, 5.5], [32.5, 1.9, 3.5], seg(u, 0, 1)),
        look: mix3([27.5, 1.3, -6], [30.5, 1.3, -8], seg(u, 0, 1)),
        fov: 47,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // joke lands and the guide laughs, feeding
      // a rabbit, the dock behind.
      return full({
        pos: mix3([-4.6, 2.2, 6.8], [4.4, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // THE RUINS — CRANE DOWN: from above
      // the broken concrete walls the camera cranes
      // down to the rusted pipes and the warning
      // sign — the hero staring, shocked, a rabbit
      // hopping through the rubble.
      return full({
        pos: mix3([-30.5, 4.5, 2.0], [-30.5, 2.2, 0.5], seg(u, 0, 1)),
        look: mix3([-30.5, 2.0, -5.5], [-30.5, 1.0, -5.5], seg(u, 0, 1)),
        fov: 44,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the museum plaque at the feeding spot
      // (set D). FUJI LESSON: the whip MUST land
      // on the plaque + a rabbit + the guide —
      // never a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([57.4, 1.7, -2.2], [60.9, 1.9, -3.0], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.9, 1.9, -3.0], [60.6, 1.75, -3.5], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([58.2, 1.35, -5.5], [60.55, 1.3, -5.5], easeIn(seg(u, 0.02, 0.2)))
          : [60.55, 1.3, -5.5],
        fov: 48,
      });
    case 6: // THE TWIST — CRANE DOWN: the empty
      // test cages in the ruins — one live rabbit
      // hops past them as the guide bows her head;
      // EXTREME CLOSE-UP on a cage, then the
      // rabbit hopping away.
      return full({
        pos: mix3([-30, 3.2, 1.5], [-30, 1.6, -1.0], seg(u, 0, 1)),
        look: mix3([-30, 1.8, -5.5], [-30, 0.8, -5.5], seg(u, 0, 1)),
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the rabbit circle ~55° as "kayak
      // delapan biji yang tumbuh jadi kebun" lands;
      // rabbits hopping all around hero + friend,
      // the guide scattering feed, petals/seeds drifting.
      return full({
        pos: mix3([7.5, 2.4, 6.0], [-7.8, 3.4, 4.2], seg(u, 0, 1)),
        look: mix3([0, 1.6, -10], [0, 2.2, -13], seg(u, 0, 1)),
        fov: 50,
      });
    case 8: // 8 → 900 — TRACKING: the camera
      // tracks alongside hero + friend counting on
      // their fingers as the path fills with
      // rabbits — more and more of them hopping
      // along the pine-lined path.
      return full({
        pos: mix3([24.5, 2.2, 2.5], [32.5, 2.6, 0.5], seg(u, 0, 1)),
        look: mix3([28.5, 1.5, -5], [30.5, 1.2, -5.5], seg(u, 0, 1)),
        fov: 48,
      });
    case 9: // THE FEEDING — PUSH: a steady strong
      // push on a rabbit standing up to eat a
      // carrot from the hero's hand — visitors
      // around with cabbages, the friend laughing,
      // seeds drifting over the dock meadow.
      return full({
        pos: mix3([-1.8, 2.2, 1.6], [-2.9, 2.0, -1.5], seg(u, 0, 1)),
        look: [-3.5, 1.3, -4.5],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the whole island the
      // camera sinks and pulls away; the ferry
      // leaves the dock, the ruins and the pine
      // forest behind, hero + friend waving from
      // the meadow as the rabbits hop on.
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
