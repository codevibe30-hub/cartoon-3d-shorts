// Timeline of the BAHASA DAERAH short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// "pasti saling ngerti" joke → escalation (one
// mountain away, the language changes totally)
// → the "Wait…?" (0% mutual understanding?!) →
// twist (Javanese "aku tresna kowe" vs Sundanese
// "abdi bogoh ka anjeun" — same sentence, alien
// sounds) → explanation + the 700-families
// analogy → the 1928 unifying language → the
// Papua re-hook (270+ languages in one province)
// → callback). NO claim boards, EVERY character
// moves, expressions cycle with the sentence,
// faces unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon world.
// BAHASA DAERAH — Indonesia has 700+ living
// regional languages, the second most in the
// world after Papua New Guinea; two Indonesians
// can both "speak a regional language" yet not
// understand a single word of each other.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// TWO CITIZENS from different regions face each
// other in a crowded plaza, each with a SPEECH
// BUBBLE in a completely different regional
// language, both totally confused, while four
// more citizens bubble in four more languages
// around them — readable in 1 second.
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
// with atempo 1.2185 to 59.300 s; TOTAL stays 1800).
// Real starts from voice/line_starts.json.
export const L: number[] = [1, 138, 304, 461, 605, 787, 1013, 1209, 1482, 1635, 1800];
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
// along X: A the festival plaza with market
// stalls + the archipelago stone map (0), B the
// village street of mixed regional houses with
// the long unity table ( +30), C the Papua
// highland valley of honai huts under jagged
// mountains (-30), D the dialogue square under
// the big banyan — two citizens face off here
// (+60), E the archipelago lookout — islands and
// mini villages scattered over the sea (+90).
// Ten shots visit them in story order:
// 1A 2B 3A 4C 5D 6D 7E 8B 9C 10A.
export const SET_CXS = [0, 30, 0, -30, 60, 60, 90, 30, -30, 0];
export const GROUND_Y = 0;
// set A's plaza centre (local x,z)
export const PLAZA_A: [number, number] = [0, -4];
// set B's long unity table (local x,z)
export const TABLE_B: [number, number] = [0, -4.5];
// set C's main honai (local x,z)
export const HONAI_C: [number, number] = [0, -6];
// set D's banyan tree (local x,z)
export const TREE_D: [number, number] = [-5.2, -10.0];
// set E's lookout point (local x,z)
export const LOOK_E: [number, number] = [0, -3];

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
// Shot sizes MIXED (WIDE 4/7/10, MEDIUM 2/3/8/9, CLOSE-UP 1/5/6) and every
// camera move is BIG (revisi 19:00): 1 close-up on the bubble chaos, fast pull-back to wide,
// 2 tracking alongside hero + friend down the village street, 3 arc around the joking pair,
// 4 crane UP over the honai valley revealing village after village, 5 whip-pan from the
// puzzled hero to the face-off pair, 6 push-in on the love-phrase duel, 7 orbit around the
// lookout over the scattered islands, 8 tracking along the unity table, 9 fast push-in
// wide→medium on the Papua village square, 10 crane down + pull-back over the plaza.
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
      // Frame 0 is the BUBBLE CHAOS itself — two
      // citizens face to face, each bubble in a
      // different language, four more citizens
      // bubbling around them, hero + friend
      // reacting at the sides; the camera then
      // pulls back fast to reveal the whole plaza.
      return full({
        pos: mix3([0, 2.2, 6.0], [0, 3.4, 18.5], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 1.6, -5], [0, 1.6, -4.5], seg(u, 0.30, 1)),
        fov: 40 + 18 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH hero + friend down
      // the village street of mixed regional
      // houses, locals waving greeting bubbles.
      return full({
        pos: mix3([23.8, 2.2, 4.6], [33.5, 2.0, 3.0], seg(u, 0, 1)),
        look: mix3([26.5, 1.25, -1.8], [31.5, 1.25, -2.4], seg(u, 0, 1)),
        fov: 47,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // friend delivers the quoted joke with a
      // flapping mouth; the plaza behind.
      return full({
        pos: mix3([-3.2, 2.2, 6.8], [3.0, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // ESCALATION — CRANE UP: from the
      // honai village floor the camera cranes UP
      // and back, revealing hut after hut and
      // valley village after village under the
      // jagged mountains — every village bubbling
      // in its own language.
      return full({
        pos: mix3([-30.5, 2.4, 3.0], [-30, 8.0, 11], seg(u, 0, 1)),
        look: mix3([-30, 1.2, -6], [-30, 0.8, -18], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the face-off pair under the banyan
      // (set D). FUJI LESSON: the whip MUST land
      // on the pair + their bubbles — never a
      // bare wall.
      return full({
        pos: u < 0.2
          ? mix3([57.4, 1.7, -2.2], [60.8, 1.95, -2.6], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.8, 1.95, -2.6], [60.5, 1.9, -2.4], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([58.2, 1.35, -5.5], [60.4, 1.3, -4.6], easeIn(seg(u, 0.02, 0.2)))
          : [60.4, 1.3, -4.6],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the love-phrase duel — the Javanese
      // bubble pops, the Sundanese bubble answers,
      // both citizens dazed, then laughing.
      return full({
        pos: mix3([60, 2.0, 3.2], [60, 1.9, 0.2], seg(u, 0, 1)),
        look: [60, 1.25, -4.4],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the lookout ~55° as "kayak 700
      // keluarga yang nggak pernah tinggal
      // serumah" lands; islands with their own
      // mini villages scattered over the sea.
      return full({
        pos: mix3([97.5, 3.6, 7.0], [82.5, 5.2, 5.5], seg(u, 0, 1)),
        look: mix3([90, 1.8, -24], [90, 2.2, -30], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE UNITY TABLE — TRACKING: the
      // camera tracks along the long table as
      // everyone gathers; the separate bubbles
      // give way to ONE shared bubble.
      return full({
        pos: mix3([22.5, 3.2, 5.0], [34.5, 2.8, 2.5], seg(u, 0, 1)),
        look: mix3([28.0, 1.35, -5.0], [30.5, 1.35, -5.3], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // PAPUA RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the honai village square
      // fills with citizens, bubbles popping in
      // sequence house after house, the hero
      // counting on his fingers, amazed.
      return full({
        pos: mix3([-30, 3.2, 12], [-30, 2.2, 2.5], seg(u, 0, 1)),
        look: [-30, 1.4, -6],
        fov: 52 - 8 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the plaza the camera sinks
      // and pulls away; everyone laughing and
      // exchanging bubbles, hero + friend waving.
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
