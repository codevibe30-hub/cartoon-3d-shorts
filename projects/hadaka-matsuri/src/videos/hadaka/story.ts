// Timeline of the HADAKA MATSURI short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the participant's
// "Cuma tongkat kayu dua puluh senti, ngapain
// direbutin?!" joke → escalation (dulu tengah
// malam → sekarang jam 10 malam, 100 tongkat
// kecil dulu baru 2 shingi) → the "Wait…?"
// (10.000 orang rebutan DUA tongkat doang?) →
// twist (yang dapet jadi fuku-otoko — tapi 2026
// kemarin 2 orang meninggal) → explanation +
// the concert-seat-scramble analogy → the honest
// nuance (disiram air es dulu buat penyucian) →
// re-hook (tongkatnya soal hoki setahun) →
// callback). NO claim boards, EVERY character
// moves, expressions cycle with the sentence,
// faces unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. HADAKA MATSURI — Saidaiji, Okayama:
// ~10.000 men in white fundoshi scramble for two
// sacred shingi sticks thrown from the temple
// window at 10 pm; the catcher becomes
// fuku-otoko, the luckiest man of the year.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the TWO GLOWING GOLDEN SHINGI sticks already
// flying out of the temple window over a sea of
// fundoshi men, readable in 1 second.
// VISUAL SAFETY: fundoshi men are drawn as
// tasteful cartoons (bare chest like a sumo,
// white mawashi) — focus on the stick scramble,
// NO body close-ups / suggestive framing.
// TIME OF DAY: the whole festival is at NIGHT —
// dark blue sky, moon, warm paper-lantern light
// in every shot.
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// EXTERIOR RULE: ground runs far past every
// camera, foreground dressed (torii, lanterns,
// trees, stalls); the temple hall + its glowing
// window fill the background so no frame is ever
// bare sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (VO 59.66 s, 8 Des 2026;
// lines pause-compressed + atempo 1.12, L8 atempo 1.25,
// because gemini-3.8-flash-tts speaks ~20% slower than
// the Monas model and speed caps at 2.0).
export const L: number[] = [1, 156, 289, 475, 626, 780, 976, 1173, 1421, 1632, 1800];
// L has EXACTLY 11 entries: [1, line2..line10 starts
// x 30 fps rounded, 1800]. TOTAL = L[10] MUST be
// 1800 — the 12-entry shape (including line 1's
// start) breaks TOTAL and shifts every shot span
// by one line (caught 8 Des 2026: 3 windows failed
// with durationInFrames 1603). Word timings in
// voice/words.json.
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
// along X: A the temple courtyard (0), B the
// purification pool area (+30), C the shrine
// pedestal area (-30), E the night vista (+90).
// (Set D +60 from the Paris episode is NOT
// built for Hadaka — no shot visits it.)
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5C 6C 7A 8B 9E 10A.
// The temple hall stands at z = -8 in set A
// (Gofuku-mado window ~4.5 units up, front face
// z ≈ -6) and set E; the purification pool sits
// at z = -5 in set B; the shingi pedestal stands
// at (0.5,-6.8) in set C with the ema wall
// behind it; the camera (looking -Z) sees the
// courtyard in full profile.
export const SET_CXS = [0, 0, 0, 30, -30, -30, 0, 30, 90, 0];
export const GROUND_Y = 0;
// set A's courtyard centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's purification ground (local x,z)
export const PLAZA_B: [number, number] = [0, -5];
// set C's shrine centre (local x,z)
export const JUMP_C: [number, number] = [0, -8];
// set D (unused for Hadaka)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the temple base line: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: NIGHT for the whole festival (all 10 shots).
const LIGHTS_OF_SHOT: Light[] = ["night", "night", "night", "night", "night", "night", "night", "night", "night", "night"];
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
// camera move is BIG (revisi 19:00): 1 close-up on the glowing shingi at the temple window, fast pull-back to wide,
// 2 tracking alongside the hero + guide down the courtyard, 3 arc around the joking pair,
// 4 crane UP over the purification pool, 5 whip-pan from the puzzled hero to the
// shingi pedestal, 6 push-in on the FUKU-OTOKO raising the glowing shingi, 7 orbit around the
// courtyard as the concert-seat analogy plays, 8 tracking along the pool to the
// cold-water purification, 9 fast push-in wide→medium on the night vista, 10 crane down +
// pull-back over the lantern-lit courtyard.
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
      // Frame 0 is the ANOMALY ITSELF — the TWO
      // GLOWING SHINGI sticks already flying out
      // of the Gofuku-mado window, the hero staring
      // up, the guide pointing; the camera then
      // pulls back fast to reveal the whole
      // courtyard scramble. (Monas v2 lesson: the
      // camera starts BESIDE the anomaly, close on
      // it — never under it where the building
      // hides it for the first 1.5 s.)
      return full({
        pos: mix3([1.5, 5.2, -2.0], [0, 3.6, 9.0], easeOut(seg(u, 0.30, 1))),
        look: mix3([-0.5, 4.6, -6], [0, 4.0, -8], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero + guide
      // down the courtyard between the lanterns,
      // tourists taking photos, the torii behind.
      return full({
        pos: mix3([-4.0, 2.4, 7.5], [2.0, 2.2, 6.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.6, -3.0], [-2.0, 1.6, -5.0], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the fundoshi
      // participant as he delivers the quoted joke
      // with a flapping mouth; the lanterns + trees
      // behind. (Paris v3 lesson: narrow sweep +
      // pull back + wide FOV so the joking pair
      // AND the bubble stay inside the whole shot.)
      return full({
        pos: mix3([-2.2, 2.2, 6.5], [1.2, 2.0, 6.0], seg(u, 0, 1)),
        look: [0.0, 1.4, -4.5],
        fov: 50,
      });
    case 4: // ESCALATION — CRANE UP (NIGHT): from
      // the purification pool the camera cranes UP
      // and back, revealing the pool, the bamboo
      // fence, participants being splashed with
      // cold water, the temple behind.
      return full({
        pos: mix3([30, 2.0, 6], [30, 6.5, 9.5], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.5, -9], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the SHINGI PEDESTAL close-up (set C) —
      // the two glowing sticks on the pedestal,
      // the priest standing beside it. FUJI LESSON:
      // the whip MUST land on the pedestal + a
      // character — never a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([-33.8, 1.9, 0.5], [-31.0, 2.0, 1.0], easeIn(seg(u, 0.02, 0.2)))
          : mix3([-31.0, 2.0, 1.0], [-30.9, 2.05, 1.2], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([-33.4, 1.5, -4.0], [-29.8, 1.6, -6.5], easeIn(seg(u, 0.02, 0.2)))
          : [-29.8, 1.6, -6.5],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the FUKU-OTOKO raising the glowing
      // shingi high — the winner filling the frame,
      // the pedestal + ema wall gleaming behind.
      // The cast stands CLOSE IN so the push-in
      // keeps everyone beside the winner.
      return full({
        pos: mix3([-29.0, 2.2, 4.5], [-29.0, 2.1, 1.8], seg(u, 0, 1)),
        look: [-29.3, 1.9, -5.5],
        fov: 54 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the courtyard ~55° as "kayak
      // rebutan kursi di konser" lands; the guide
      // explains while walking, participants
      // jostling past.
      return full({
        pos: mix3([5.0, 3.5, 8.0], [-5.0, 4.2, 7.0], seg(u, 0, 1)),
        look: mix3([0, 1.6, -8], [0, 1.9, -10], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the purification pool
      // to the hero pointing at the cold water —
      // steam rising, participants shivering, the
      // guide nodding; ends on them, never on a
      // bare wall.
      // (Paris v2 lesson: the group clusters by the
      // thing he points at; bubbles pop when the
      // track arrives, at 0.55/0.65, not 0.05.)
      return full({
        pos: mix3([22.5, 3.0, 4.5], [31.5, 2.8, 4.5], seg(u, 0, 1)),
        look: mix3([28.0, 1.6, -6], [33.5, 1.5, -4.5], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // VISTA RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole temple in one
      // night vista — the hall, the pagodas, the
      // torii, the moon — the hero counting on
      // his fingers, amazed: only two winners.
      return full({
        pos: mix3([90, 5.0, 14], [90, 4.0, 10], seg(u, 0, 1)),
        look: [90, 9.0, -14],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the lantern-lit courtyard
      // the camera sinks and pulls away; everyone
      // laughing and waving, the shingi glowing at
      // the temple window.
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
