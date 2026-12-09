// Timeline of the IKI PALEG short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the villager's
// "Nangis aja kali, ngapain motong jari?!"
// joke → escalation (1 orang pergi = 1 ruas
// jari) → the "Wait…?" (dipotong pakai apa,
// pisau dapur? gergaji?) → twist (batu tajam,
// kadang cuma diikat tali sampai putus sendiri)
// → explanation + the tree-branch analogy
// (kayak pohon yang rantingnya patah) →
// nuance (para ibu yang paling sering, luka
// dibakar/dikubur biar arwah tenang) → re-hook
// (tradisi mulai hilang, tapi bekas di tangan
// tetua masih kelihatan) → callback
// (duka dipotong, disimpan, dibawa seumur hidup).
// NO claim boards, EVERY character moves,
// expressions cycle with the sentence, faces
// unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. IKI PALEG — suku Dani, Lembah Baliem,
// Papua Pegunungan: jari = keluarga, satu ruas
// hilang = satu keluarga pergi; duka harus
// kerasa di badan, bukan cuma di hati.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the ELDER'S BANDAGED HAND already raised high
// in close-up, the elder's face beside it, the
// Baliem valley + honai behind — readable in
// 1 second. NO cutting action is ever shown,
// NO blood/gore: the stone cutter + cord appear
// only as OBJECTS on a woven mat; the bandaged
// hand and the elders' short fingers are shown
// with respect.
// VISUAL SAFETY: a bright cartoon Dani village
// — no violence, no gore, focus on grief +
// family meaning. The narrator is tengil at the
// SITUATION, never mocking the Dani people.
// TIME OF DAY: BRIGHT DAY for shots 1-8
// (honai village + gathering ground + tool
// corner), GOLDEN HOUR for shots 9-10 (the
// valley vista + callback).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// EXTERIOR RULE: ground runs far past every
// camera, foreground dressed (honai, fences,
// trees, garden rows, fire pit); the honai
// cluster + jagged mountains fill the
// background so no frame is ever bare sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO is assembled (VO 59.34 s after
// tempo 1.135; v2 resynth assembled 67.36 s,
// Speko speed caps at 2.0 so tempo was applied
// with ffmpeg atempo, see voice/apply_tempo.py).
export const L: number[] = [1, 108, 256, 469, 637, 750, 989, 1150, 1332, 1549, 1800];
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
// along X: A the honai village (0), B the
// gathering ground (+30), C the tool corner
// (-30), E the Baliem valley vista (+90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5C 6C 7A 8B 9E 10A.
// The honai cluster stands at z = -8 in set A
// (front face z ≈ -6) and the ELDER raises his
// bandaged hand at (0, 2.2, -3) in front of it;
// the gathering ground sits at z = -5 in set B
// with its fire pit; the tool corner stands at
// (0.5,-6.8) in set C with the woven mat + stone
// cutter + cord; the valley vista opens at
// z = -12 in set E with the river + jagged
// peaks. The camera (looking -Z) sees the
// village in full profile.
export const SET_CXS = [0, 0, 0, 30, -30, -30, 0, 30, 90, 0];
export const GROUND_Y = 0;
// set A's village centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's gathering ground (local x,z)
export const PLAZA_B: [number, number] = [0, -5];
// set C's tool-corner centre (local x,z)
export const JUMP_C: [number, number] = [0, -8];
// set D (unused for Iki Paleg)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the honai-row base line: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: DAY for shots 1-8 (village, gathering
// ground, tool corner), GOLDEN HOUR for shots
// 9-10 (valley vista + callback).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day", "day", "golden", "golden"];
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
// camera move is BIG (revisi 19:00): 1 close-up on the elder's raised bandaged hand, fast pull-back to wide,
// 2 tracking alongside the hero + mother down the village, 3 arc around the joking villager,
// 4 crane UP over the gathering ground, 5 whip-pan from the puzzled hero to the tool corner,
// 6 push-in on the MOTHER raising the stone cutter + cord, 7 orbit around the village as the
// tree-branch analogy plays, 8 tracking along the honai row to the fire pit,
// 9 fast push-in wide→medium on the golden valley vista, 10 crane down +
// pull-back over the laughing village.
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
      // ELDER'S BANDAGED HAND already raised high
      // in close-up, the elder's face beside it,
      // the hero staring up, the mother pointing;
      // the camera then pulls back fast to reveal
      // the whole village + valley. (Monas v2 lesson:
      // the camera starts BESIDE the anomaly, close
      // on it — never under it where the building
      // hides it for the first 1.5 s.) (v2: the
      // v1 start was 7.7 m out — the elder filled
      // only ~13% of frame height, the hand unreadable.
      // Start now ~4.3 m from the elder: he fills
      // ~half the frame, hand + face big, hero still
      // inside the 16 deg portrait half-FOV at -8 deg.)
      return full({
        pos: mix3([2.2, 3.2, 1.0], [0, 3.6, 9.0], easeOut(seg(u, 0.30, 1))),
        look: mix3([0.2, 2.8, -3.2], [0, 4.0, -8], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero + mother
      // down the village between the honai, villagers
      // gathering, the children running behind.
      return full({
        pos: mix3([-4.0, 2.4, 7.5], [2.0, 2.2, 6.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.6, -3.0], [-2.0, 1.6, -5.0], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the villager
      // as he delivers the quoted joke with a
      // flapping mouth; the honai + trees behind.
      // (Paris v3 lesson: narrow sweep + pull back +
      // wide FOV so the joking pair AND the bubble
      // stay inside the whole shot.)
      return full({
        pos: mix3([-2.2, 2.2, 6.5], [1.2, 2.0, 6.0], seg(u, 0, 1)),
        look: [0.0, 1.4, -4.5],
        fov: 50,
      });
    case 4: // ESCALATION — CRANE UP (DAY): from
      // the gathering ground the camera cranes UP
      // and back, revealing the honai, the fire
      // pit, villagers marching with sweet
      // potatoes, the mother pointing at her hand.
      return full({
        pos: mix3([30, 2.2, 5.0], [30, 3.4, 7.5], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.8, -9], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the TOOL CORNER close-up (set C) —
      // the woven mat with the sharp stone + cord
      // as OBJECTS, the elder pointing at them.
      // FUJI LESSON: the whip MUST land on the
      // tools + a character — never a bare wall.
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
      // onto the MOTHER raising the stone cutter +
      // cord high — the mother filling the frame,
      // the fire pit + honai wall glowing behind.
      // The cast stands CLOSE IN so the push-in
      // keeps everyone beside the mother. NO
      // cutting action, NO blood — the stone +
      // cord are shown as objects only.
      return full({
        pos: mix3([-29.0, 2.2, 4.5], [-29.0, 2.0, 0.8], seg(u, 0, 1)),
        look: [-29.3, 1.9, -5.5],
        fov: 54 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the village ~55° as "kayak pohon
      // yang rantingnya patah" lands; the mother
      // explains while walking, villagers passing
      // sweet potatoes along.
      return full({
        pos: mix3([5.0, 3.5, 8.0], [-5.0, 4.2, 7.0], seg(u, 0, 1)),
        look: mix3([0, 1.6, -8], [0, 1.9, -10], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the honai row to the
      // hero pointing at the fire pit — the
      // mother nodding, the elder with a woven
      // mat; ends on them, never on a bare wall.
      // (Paris v2 lesson: the group clusters by the
      // thing he points at; bubbles pop when the
      // track arrives, at 0.55/0.65, not 0.05.)
      return full({
        pos: mix3([22.5, 3.0, 4.5], [31.5, 2.8, 4.5], seg(u, 0, 1)),
        look: mix3([28.0, 1.6, -6], [33.5, 1.5, -4.5], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // VISTA RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole Baliem valley in
      // one golden-hour vista — the jagged peaks,
      // the river, the honai far below, the hills —
      // the hero counting on his fingers, amazed:
      // the marks are still visible today.
      return full({
        pos: mix3([90, 5.0, 14], [90, 4.0, 10], seg(u, 0, 1)),
        look: [90, 4.0, -11],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the golden village the camera
      // sinks and pulls away; everyone laughing
      // and waving, the elder raising his bandaged
      // hand above the honai.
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
