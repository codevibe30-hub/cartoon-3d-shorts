// Timeline of the BAYI BALI short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// joke → escalation (105 days carried) → the
// 35-day month "Wait…?" → twist Nyambutin /
// first touch → explanation + honoured-guest
// analogy → the choosing of the object → the
// chicken cage → callback), NO claim boards,
// EVERY character moves, expressions cycle
// with the sentence, faces unlit. SAMPLE three.js
// style: flat 2D bean-head sprites acting inside
// a 3D toon world.
// BAYI BALI — in Bali a newborn must not touch
// the ground until the Nyambutin (Nelu Bulanin /
// Telubulanin) ceremony at 105 days (3 Balinese
// months x 35 days): the baby is still sacred, a
// guest from heaven guarded by 108 spirits
// (nyama bajang), carried at all times. At 105
// days the priest sprinkles holy water on the
// baby's feet and they touch the earth for the
// first time (turun tanah / napak siti, Pertiwi
// ceremony); the baby was kept in a chicken cage
// (womb symbol), then released; the climax: the
// baby is placed among offerings and picks one
// object, said to foretell its life; carried
// around the offerings three times.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the BABY HELD HIGH above the ground, never
// touching it, the whole family reaching to
// carry it in turn, frangipani falling.
// TIME OF DAY: shot 1 PAGI KEEMASAN (golden
// morning), shots 2–5 SIANG CERAH (bright blue
// graded sky), shots 6–10 golden afternoon →
// sunset ceremony.
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast push-in,
// tracking, arc, crane, whip-pan, orbit, macro
// dolly, pull-back — a different kind per shot;
// a slow near-invisible drift = FAIL.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the baby + ≥1 character stay in
// frame through every set-D shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO stretched
// with atempo 1.0988 to 58.499 s; TOTAL stays 1800).
export const L: number[] = [2, 115, 249, 415, 633, 864, 1181, 1308, 1449, 1654, 1800];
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
// along X: A the family yard with the candi
// bentar gate + bale pavilion (0), B the
// ceremony yard with the offerings table +
// chicken cage (-30), C the garden path with
// frangipani + the gate at its end (+30), D the
// close set — the woven mat where tiny feet
// touch the earth (+60), E the wide village
// vista with the pura + rice terraces + Mount
// Agung (+90). Ten shots visit them in story
// order: 1A 2C 3A 4A 5D 6B 7A 8B 9B 10E.
export const SET_CXS = [0, 30, 0, 0, 60, -30, 0, -30, -30, 90];
export const GROUND_Y = 0;
// the candi bentar split gate of set A: centre + the front face
export const GATE_A: [number, number] = [0, -10];
export const GATE_A_FRONT = -7.6;
// set B's ceremony spot (local x,z): the offerings table
export const TABLE_B: [number, number] = [0, -5.5];
// the chicken cage of set B (local x,z)
export const CAGE_B: [number, number] = [-3.5, -4.5];
// set D's woven mat (local x,z)
export const MAT_D: [number, number] = [0, -5.0];
// set E's pura meru tower (local x,z)
export const PURA_E: [number, number] = [0, -12];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// PAGI KEEMASAN shot 1, SIANG CERAH shots 2–5,
// golden ceremony afternoon shots 6–10.
const LIGHTS_OF_SHOT: Light[] = ["golden", "day", "day", "day", "day", "golden", "golden", "golden", "golden", "golden"];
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
// camera move is BIG (revisi 19:00): 1 close-up on the baby held high, fast pull-back to wide,
// 2 tracking alongside the family on the garden path, 3 arc around the joking pair, 4 crane down
// following the baby passed hand to hand, 5 whip-pan from the puzzled hero to the counting mother,
// 6 crane down to the tiny feet touching the earth, 7 orbit around the family semicircle, 8 tracking
// to the baby choosing among the offerings, 9 push on the chicken cage opening, 10 crane down +
// pull-back over the village vista. Subjects are staged toward the side thirds or the upper third —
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
      // Frame 0 is the BABY HELD HIGH itself — the
      // tiny swaddled baby lifted above the ground,
      // the mother's hands + the family's reaching
      // hands around it, frangipani falling; the
      // camera then pulls back fast to reveal the
      // yard, the candi bentar gate, the bale.
      // Start close (z 6.0) so the baby reads big
      // at ~65% of frame height, family at the sides.
      return full({
        pos: mix3([0, 2.6, 6.0], [0, 3.6, 17], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 2.2, -5], [0, 2.2, -14], seg(u, 0.30, 1)),
        fov: 40 + 16 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the family along the
      // garden path toward the candi bentar gate,
      // past frangipani trees and canang offerings,
      // the bale pavilion behind.
      return full({
        pos: mix3([23.5, 2.0, 5.5], [32.5, 1.9, 3.5], seg(u, 0, 1)),
        look: mix3([27.5, 1.3, -6], [30.5, 1.3, -8], seg(u, 0, 1)),
        fov: 47,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // joke lands and the mother laughs, lifting
      // the baby higher, the father shrugging.
      return full({
        pos: mix3([-4.6, 2.2, 6.8], [4.4, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // THE HANDOVER — CRANE DOWN: from
      // above the yard the camera cranes down
      // following the baby passed from mother to
      // grandmother to father — never touching the
      // ground, the family circling below.
      return full({
        pos: mix3([-0.5, 4.5, 2.0], [-0.5, 2.2, 0.5], seg(u, 0, 1)),
        look: mix3([-0.5, 2.0, -5.5], [-0.5, 1.0, -5.5], seg(u, 0, 1)),
        fov: 44,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the mother counting on her fingers at
      // the woven mat (set D). FUJI LESSON: the
      // whip MUST land on the mother + the baby
      // on the mat — never a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([57.4, 1.7, -2.2], [60.9, 1.9, -3.0], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.9, 1.9, -3.0], [60.6, 1.75, -3.5], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([58.2, 1.35, -5.5], [60.55, 1.3, -5.5], easeIn(seg(u, 0.02, 0.2)))
          : [60.55, 1.3, -5.5],
        fov: 48,
      });
    case 6: // THE TWIST — CRANE DOWN: the priest
      // sprinkles holy water on the baby's tiny
      // feet and lowers them to the earth for the
      // first time — EXTREME CLOSE-UP on the feet
      // touching the woven mat, the family holding
      // its breath around the ceremony table.
      return full({
        pos: mix3([-30, 3.2, 1.5], [-30, 1.6, -1.0], seg(u, 0, 1)),
        look: mix3([-30, 1.8, -5.5], [-30, 0.8, -5.5], seg(u, 0, 1)),
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the family semicircle ~55° as
      // "kayak tamu kehormatan" lands; the baby
      // now rests on a mat on the ground, the
      // whole family turned toward it, petals falling.
      return full({
        pos: mix3([7.5, 2.4, 6.0], [-7.8, 3.4, 4.2], seg(u, 0, 1)),
        look: mix3([0, 1.6, -10], [0, 2.2, -13], seg(u, 0, 1)),
        fov: 50,
      });
    case 8: // THE CHOICE — TRACKING: the camera
      // tracks alongside the baby placed among
      // the offerings as it reaches for one small
      // object — the family leaning in, the priest
      // watching, the offerings table glowing warm.
      return full({
        pos: mix3([-35.5, 2.2, 2.5], [-27.5, 2.6, 0.5], seg(u, 0, 1)),
        look: mix3([-31.5, 1.5, -5], [-29.5, 1.2, -5.5], seg(u, 0, 1)),
        fov: 48,
      });
    case 9: // THE CAGE — PUSH: a steady strong
      // push on the chicken cage as its door opens
      // and the baby is lifted out — the parents
      // relieved, the priest smiling, petals drifting.
      return full({
        pos: mix3([-31.8, 2.2, 1.6], [-32.9, 2.0, -1.5], seg(u, 0, 1)),
        look: [-33.5, 1.3, -4.5],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the whole village the
      // camera sinks and pulls away; the pura
      // stands over the rice terraces, Mount Agung
      // behind, hero + friend walk off with the
      // family carrying the baby home.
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
