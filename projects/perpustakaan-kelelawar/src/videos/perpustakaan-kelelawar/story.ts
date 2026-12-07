// Timeline of the PERPUSTAKAAN KELELAWAR short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the neighbouring
// librarian's "gak usah kampanye!" — here "kok
// nggak pakai seragam?" joke → escalation (the
// bats hunt every night) → the "Wait…?" (the
// books are guarded by an animal that… poops?
// what about the tables?) → twist (the tables
// are COVERED IN LEATHER every evening) →
// explanation + the cleaning-service analogy →
// the honest nuance (one of only TWO bat-guarded
// libraries in the world) → re-hook (300 years,
// no pesticides) → callback). NO claim boards,
// EVERY character moves, expressions cycle with
// the sentence, faces unlit. SAMPLE three.js
// style: flat 2D bean-head sprites acting inside
// a 3D toon world. PERPUSTAKAAN KELELAWAR — the
// Joanina Library of Coimbra, whose rare books
// are guarded by a bat colony for 300 years.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT GILDED BOOKSHELVES with a BAT
// SWARM already flying in front of them,
// readable in 1 second.
// TIME OF DAY: interior Baroque library, warm
// golden light; shot 4 is NIGHT (dark blue,
// moonlight, bats hunting); shots 9-10 GOLDEN
// MORNING.
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// INTERIOR RULE (Alaska lesson, 4 Des): interior
// cameras stay INSIDE the hall (z <= 10) with
// ceiling + walls built, so the frame never sees
// past the ceiling edge into sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO 59.109 s, assembled 7 Des 2026 20:42 WIB):
// line starts × 30 fps, rounded, first = 1, last = TOTAL. Word timings in
// voice/words.json.
export const L: number[] = [1, 169, 335, 526, 701, 844, 1052, 1230, 1430, 1586, 1800];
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
// along X: A the main reading hall — gilded
// shelves + long tables (0), B the second hall
// — tables + tall windows (+30), C the shelf
// close-up — one giant bookshelf wall (-30),
// D the leather-table close-up (+60), E the
// Coimbra university hill exterior — tower,
// rooftops, Mondego valley (+90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5D 6C 7B 8A 9E 10A.
// The back shelf wall stands at z = -9 in sets
// A/B/C/D; the reading tables run along X at
// z = -5; the camera (looking -Z) sees the hall
// in full profile.
export const SET_CXS = [0, 0, 0, 30, 60, -30, 30, 0, 90, 0];
export const GROUND_Y = 0;
// set A's main hall centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's second hall (local x,z)
export const PLAZA_B: [number, number] = [0, -8];
// set C's shelf close-up (local x,z)
export const JUMP_C: [number, number] = [0, -5];
// set D's leather table (local x,z)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the back shelf wall: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -3.2;
export const ROW_X1 = 3.2;
export const ROW_Z = -5;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: day inside the warm hall, NIGHT for
// the bat hunt (shot 4), GOLDEN morning for
// shots 9-10.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "night", "day", "day", "day", "day", "golden", "golden"];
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
// camera move is BIG (revisi 19:00): 1 close-up on the bat swarm + shelves, fast pull-back to wide,
// 2 tracking alongside the hero + librarian down the hall, 3 arc around the joking pair,
// 4 crane UP over the dark hall as bats pour out, 5 whip-pan from the puzzled hero to the
// leather-covered table, 6 push-in on the LEATHER SHEET + a bat silhouette, 7 orbit around the
// hall as the old librarian lays the leather, 8 tracking along the hall to the map of two
// libraries, 9 fast push-in wide→medium on the Coimbra hill, 10 crane down + pull-back over
// the golden hall.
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
      // Frame 0 is the ANOMALY ITSELF — the bat
      // swarm already flying before the giant
      // gilded shelves, the hero staring up, the
      // librarian pointing; the camera then pulls
      // back fast to reveal the hall.
      return full({
        pos: mix3([0, 2.2, 2.0], [0, 3.6, 9.0], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 2.2, -5], [0, 1.8, -6], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero + librarian
      // down the hall between towering shelves,
      // students reading, gold dust drifting.
      return full({
        pos: mix3([0.5, 2.4, 7], [0.5, 2.2, 1], seg(u, 0, 1)),
        look: mix3([-3.0, 1.4, -4], [-3.2, 1.4, -10], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the
      // neighbouring librarian as he delivers the
      // quoted joke with a flapping mouth; the
      // shelves + chandelier behind.
      return full({
        pos: mix3([-3.2, 2.2, 5], [3.0, 2.0, 4.5], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.5],
        fov: 46,
      });
    case 4: // ESCALATION — CRANE UP (NIGHT): from
      // the dark hall the camera cranes UP and
      // back, revealing the bats pouring out of
      // the shelves to hunt, moonlight through
      // the tall windows.
      return full({
        pos: mix3([30, 2.0, 6], [30, 6.5, 9], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.2, -12], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the LEATHER-COVERED TABLE close-up
      // (set D) — the brown leather sheet over
      // the reading table, the librarian
      // shrugging beside it. FUJI LESSON: the
      // whip MUST land on the table + a character
      // — never a bare wall.
      return full({
        pos: u < 0.2
          ? mix3([56.2, 1.9, 0.5], [60.3, 2.0, 0.4], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.3, 2.0, 0.4], [60.4, 2.05, 0.6], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([57.9, 1.5, -2.5], [60.3, 1.3, -4.0], easeIn(seg(u, 0.02, 0.2)))
          : [60.3, 1.3, -4.0],
        fov: 48,
      });
    case 6: // THE TWIST — PUSH-IN: a strong push
      // onto the LEATHER SHEET being laid over
      // the table — the brown leather filling
      // the frame, a bat silhouette crossing
      // above it; the gold shelves shimmering
      // behind. The cast stands CLOSE IN so the
      // push-in keeps everyone beside the table.
      return full({
        pos: mix3([-30, 2.2, 6.5], [-30, 2.1, 3.5], seg(u, 0, 1)),
        look: [-30, 1.3, -4.5],
        fov: 50 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the hall ~55° as "kayak cleaning
      // service yang gajinya cuma serangga"
      // lands; the old 18th-century librarian
      // lays leather sheets while bats circle
      // above the tables.
      return full({
        pos: mix3([34, 3.0, 5.5], [26, 3.8, 4.5], seg(u, 0, 1)),
        look: mix3([30, 1.6, -10], [30, 1.9, -13], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the hall to the hero
      // pointing at the map of TWO libraries —
      // Joanina + Mafra — the librarian laughing,
      // students waving; ends on them, never on
      // a bare shelf.
      return full({
        pos: mix3([-7.5, 3.0, 4.5], [4.5, 2.6, 2.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.6, -5], [6.5, 1.4, -2.5], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // HILL RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole Coimbra hill in
      // one golden vista — university tower,
      // terracotta rooftops, the Mondego river —
      // the hero counting on his fingers, amazed:
      // 300 years, no pesticides.
      return full({
        pos: mix3([90, 4.5, 13], [90, 3.0, 4], seg(u, 0, 1)),
        look: [90, 1.6, -8],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the golden hall the camera
      // sinks and pulls away; everyone laughing
      // and waving, bats circling the ceiling.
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
