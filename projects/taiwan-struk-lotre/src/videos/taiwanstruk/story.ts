// Timeline of the TAIWAN STRUK LOTRE short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the cashier's
// "Bang, struk doang, buang aja kali!"
// joke → escalation (draw every two months,
// the 25th of odd months, Finance Ministry)
// → the "Wait…?" (grand prize? NT$10 million!
// match eight digits) → twist (a NT$27
// photocopy receipt won NT$10 million)
// → explanation + the 7-Eleven analogy
// (five winners, a NT$139 coffee became
// NT$10 million) → nuance (the system runs
// since 1951 so shops cannot hide tax —
// the receipt is proof, citizens are
// accidental tax auditors paid in lottery
// prizes) → re-hook (don't throw the receipt
// away yet) → callback (a receipt is not
// trash — it is a lottery ticket).
// NO claim boards, EVERY character moves,
// expressions cycle with the sentence, faces
// unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. TAIWAN — Uniform Invoice Lottery:
// every official receipt (uniform invoice,
// 8 digits) is automatically a lottery
// ticket; the draw is every two months on
// the 25th of odd months; special prize
// NT$10,000,000; the system has run since
// 1 Jan 1951 to push people to ask for
// receipts and squeeze tax evasion.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled with
// scripts/gen_story_timing.py (it rewrites L
// from voice/line_starts.json). Until then L
// is the EVEN FALLBACK below (10 shots x 180
// frames) — NOT final timing, never ship on it.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT GOLDEN RECEIPT already spinning
// like a lottery ticket in extreme close-up,
// the hero beside it pointing in shock, the
// Taipei convenience store + street behind —
// readable in 1 second. The prize number only
// ever appears as a PHYSICAL PROP (lottery
// balls on the machine, the giant receipt,
// the photocopy receipt) — never a text card.
// VISUAL SAFETY: a bright cartoon Taipei —
// the cashier teases the SITUATION, never the
// customer; no real-brand logos, the store
// sign is plain green/orange/red stripes.
// TIME OF DAY: BRIGHT DAY for shots 1-8
// (store + street + lottery hall), GOLDEN HOUR
// for shots 9-10 (home window light + the
// Taipei 101 vista).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// EXTERIOR RULE: ground runs far past every
// camera, foreground dressed (store, buildings,
// trees, crosswalk, scooter, street lamps);
// the Taipei 101 tower + city skyline fill the
// background so no frame is ever bare sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — EVEN FALLBACK (10 shots x 180 frames)
// until the VO is assembled; REGENERATE with
// scripts/gen_story_timing.py from
// voice/line_starts.json after the VO exists.
export const L: number[] = [1, 176, 341, 463, 624, 833, 995, 1191, 1483, 1635, 1800];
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
// Every camera looks roughly along -Z. Four sets
// along X: A the Taipei street + convenience
// store (0), B the lottery hall (+30), C the
// hero's home (-30), E the Taipei 101 vista
// plaza (+90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5B 6B 7A 8A 9C 10E.
// The store stands at z = -8 in set A
// (glass front z ≈ -5.5) and the GIANT
// RECEIPT spins at (0, 2.6, -4) in front of
// it; the lottery hall sits at z = -6.5 in
// set B with its ball machine; the home room
// stands at z = -6 in set C with the table +
// receipt stack; the vista plaza opens at
// z = -3 in set E with Taipei 101 far behind.
// The camera (looking -Z) sees the street in
// full profile.
export const SET_CXS = [0, 0, 0, 30, 30, 30, 0, 0, -30, 90];
export const GROUND_Y = 0;
// set A's store centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's lottery hall (local x,z)
export const PLAZA_B: [number, number] = [0, -5];
// set C's home-room centre (local x,z)
export const JUMP_C: [number, number] = [0, -8];
// set D (unused for Taiwan Struk)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the shop-row base line: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: DAY for shots 1-8 (store, street,
// lottery hall), GOLDEN HOUR for shots 9-10
// (home window light + Taipei 101 vista).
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
// Shot sizes MIXED (WIDE 4/7/10, MEDIUM 2/3/8/9, CLOSE-UP 1/5, EXTREME CLOSE-UP 6) and every
// camera move is BIG (revisi 19:00): 1 extreme close-up on the giant golden receipt, fast pull-back to wide,
// 2 tracking alongside the hero inside the store, 3 arc around the teasing cashier,
// 4 crane UP over the lottery hall, 5 whip-pan from the puzzled hero to the ball machine,
// 6 push-in on the hero raising the small photocopy receipt, 7 orbit around the store as five
// customers raise their receipts, 8 tracking along the shop row,
// 9 fast push-in on the hero checking receipts at home, 10 crane down +
// pull-back over the cheering plaza with Taipei 101.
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
    case 1: // HOOK — EXTREME CLOSE-UP → WIDE, FAST PULL-BACK
      // Frame 0 is the ANOMALY ITSELF — the
      // GIANT GOLDEN RECEIPT already spinning in
      // close-up, the hero beside it pointing in
      // shock; the camera then pulls back fast to
      // reveal the whole store + Taipei street.
      // (Monas v2 lesson: the camera starts BESIDE
      // the anomaly, close on it — never under it
      // where the building hides it for the first
      // 1.5 s.) Start ~4.5 m from the receipt: it
      // fills ~half the frame, hero still inside
      // the 16 deg portrait half-FOV.
      return full({
        pos: mix3([1.6, 3.0, 0.8], [0, 3.8, 9.5], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 2.6, -4.0], [0, 3.5, -8], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero inside the
      // convenience store as the cashier hands him
      // the softly glowing receipt; textured
      // shelves behind the counter.
      return full({
        pos: mix3([-3.0, 2.2, 1.0], [2.5, 2.2, 0.5], seg(u, 0, 1)),
        look: mix3([-1.5, 1.5, -6.5], [0.5, 1.5, -6.5], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the cashier
      // as she delivers the quoted joke with a
      // flapping mouth; the shelves + glass front
      // behind. (Paris v3 lesson: narrow sweep +
      // pull back + wide FOV so the joking pair
      // stays inside the whole shot.)
      return full({
        pos: mix3([-2.6, 2.2, -2.0], [2.2, 2.0, -2.6], seg(u, 0, 1)),
        look: [0.0, 1.5, -6.5],
        fov: 50,
      });
    case 4: // ESCALATION — CRANE UP (DAY): from
      // the lottery hall floor the camera cranes
      // UP and back, revealing the giant ball
      // machine, the wall calendar, the crowd
      // checking their own receipts while moving.
      return full({
        pos: mix3([30, 2.2, 4.0], [30, 4.5, 8.0], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.8, -9], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the BALL MACHINE close-up (set B) —
      // the machine's digit balls as PHYSICAL
      // PROPS showing the prize number, the
      // cashier pointing at them.
      // FUJI LESSON: the whip MUST land on the
      // machine + a character — never a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([26.2, 1.9, 0.5], [29.0, 2.0, 1.0], easeIn(seg(u, 0.02, 0.2)))
          : mix3([29.0, 2.0, 1.0], [29.2, 2.05, 1.2], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([26.6, 1.5, -4.0], [30.0, 1.8, -6.5], easeIn(seg(u, 0.02, 0.2)))
          : [30.0, 1.8, -6.5],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the HERO raising the small PHOTOCOPY
      // RECEIPT high — golden light bursting from
      // it, the hero filling the frame, the ball
      // machine + hall glowing behind. The cast
      // stands CLOSE IN so the push-in keeps
      // everyone beside the hero. The receipt is
      // a physical prop (twistReceipt in world.ts),
      // never a text card.
      return full({
        pos: mix3([29.0, 2.2, 2.5], [29.6, 2.0, 0.2], seg(u, 0, 1)),
        look: [30.3, 2.0, -4.8],
        fov: 54 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the store ~55° as the 7-Eleven
      // five-winner story lands; five different
      // customers raise their receipts and cheer,
      // one holding a coffee; the busy Taipei
      // street + Taipei 101 far behind.
      return full({
        pos: mix3([5.5, 3.5, 6.0], [-5.5, 4.0, 5.0], seg(u, 0, 1)),
        look: mix3([0, 1.8, -6], [0, 1.8, -7], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE TAX NUANCE — TRACKING: the
      // camera tracks along the shop row as the
      // hero walks explaining; the shop owner
      // smiles handing a receipt to a customer;
      // gold coins drift as a visual motif.
      // (Paris v2 lesson: the group clusters by
      // the thing he points at; bubbles pop when
      // the track arrives, at 0.55/0.65, not 0.05.)
      return full({
        pos: mix3([-6.0, 2.6, 2.0], [6.0, 2.6, 2.0], seg(u, 0, 1)),
        look: mix3([-3.0, 1.6, -6], [4.0, 1.6, -6], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the hero at home stacking
      // receipts on the table, checking the
      // numbers one by one with a magnifier;
      // golden hour light through the window.
      return full({
        pos: mix3([-30, 3.2, 4.0], [-30, 2.4, 0.5], seg(u, 0, 1)),
        look: [-30, 1.4, -6],
        fov: 52,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the golden plaza the camera
      // sinks and pulls away; the hero waves the
      // giant receipt like a flag, the crowd waves
      // and cheers, Taipei 101 against the golden
      // evening sky.
      return full({
        pos: mix3([90, 6.0, 6.0], [91, 2.6, 10.5], seg(u, 0, 1)),
        look: mix3([90, 2.2, -8], [90, 1.6, -4], seg(u, 0, 1)),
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
