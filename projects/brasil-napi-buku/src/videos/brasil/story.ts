// Timeline of the BRASIL NAPI BUKU short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the prisoner's
// "Buku? Gue kira kunci selnya yang dibagi-bagi!"
// joke → escalation (1 buku = 4 hari, 12 buku =
// 48 hari) → the "Wait…?" (resensinya siapa yang
// nulis, hantu penunggu sel?) → twist (resensi
// dinilai hakim, plagiat = ditendang) →
// explanation + the savings analogy (kayak
// nabung pakai halaman, cairnya kebebasan) →
// nuance (buku kekerasan dilarang, yang boleh
// klasik/sains/filosofi/buku anak) → re-hook
// (7.000 napi berebut rak buku) → callback
// (kunci selnya bukan besi, tapi buku).
// NO claim boards, EVERY character moves,
// expressions cycle with the sentence, faces
// unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. BRASIL — Remição pela Leitura: napi
// Brasil motong hukuman 4 hari per buku +
// resensi, maks 12 buku/tahun = 48 hari; program
// jalan sejak 2012; 7.000 napi di Piraquara.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT GLOWING BOOK already hovering over
// the prison yard, spinning and sparkling, a sea
// of orange prisoners reaching up at it,
// readable in 1 second.
// VISUAL SAFETY: a bright cartoon prison — no
// violence, no gore, focus on books + freedom.
// TIME OF DAY: BRIGHT DAY for shots 1-8
// (yard + library + review desk), GOLDEN HOUR
// for shots 9-10 (the gate vista + callback).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// EXTERIOR RULE: ground runs far past every
// camera, foreground dressed (benches, trees,
// hedges, fences); the cell block + its glowing
// book fill the background so no frame is ever
// bare sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO is assembled (VO ~59.7 s).
// TEMP placeholder = Hadaka timings; updated
// after assembly.
export const L: number[] = [1, 115, 275, 426, 687, 848, 1026, 1201, 1359, 1576, 1800];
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
// along X: A the prison yard (0), B the library
// court (+30), C the review-desk corner (-30), E
// the prison gate vista (+90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5C 6C 7A 8B 9E 10A.
// The cell block stands at z = -8 in set A
// (front face z ≈ -6) and the GIANT BOOK hovers
// at (0, 4.8, -5.2) in front of it; the library
// court sits at z = -5 in set B; the review desk
// stands at (0.5,-6.8) in set C with the barred
// window wall behind it; the gate wall stands at
// z = -12 in set E. The camera (looking -Z) sees
// the yard in full profile.
export const SET_CXS = [0, 0, 0, 30, -30, -30, 0, 30, 90, 0];
export const GROUND_Y = 0;
// set A's yard centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's library ground (local x,z)
export const PLAZA_B: [number, number] = [0, -5];
// set C's review-desk centre (local x,z)
export const JUMP_C: [number, number] = [0, -8];
// set D (unused for Brasil)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the cell-block base line: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: DAY for shots 1-8 (yard, library,
// review desk), GOLDEN HOUR for shots 9-10
// (gate vista + callback).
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
// camera move is BIG (revisi 19:00): 1 close-up on the giant glowing book, fast pull-back to wide,
// 2 tracking alongside the hero + librarian down the yard, 3 arc around the joking prisoner,
// 4 crane UP over the library court, 5 whip-pan from the puzzled hero to the review desk,
// 6 push-in on the READER raising the glowing book, 7 orbit around the yard as the
// savings analogy plays, 8 tracking along the library shelves to the banned book,
// 9 fast push-in wide→medium on the golden gate vista, 10 crane down +
// pull-back over the laughing yard.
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
      // Frame 0 is the ANOMALY ITSELF — the GIANT
      // GLOWING BOOK already hovering over the
      // prison yard, spinning and sparkling, the
      // hero staring up, the librarian pointing;
      // the camera then pulls back fast to reveal
      // the whole yard scramble. (Monas v2 lesson:
      // the camera starts BESIDE the anomaly, close
      // on it — never under it where the building
      // hides it for the first 1.5 s.)
      return full({
        pos: mix3([2.2, 5.6, 0.5], [0, 3.6, 9.0], easeOut(seg(u, 0.30, 1))),
        look: mix3([-0.5, 5.0, -8], [0, 4.0, -8], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero + librarian
      // down the yard between the benches, prisoners
      // reading, the guard patrolling behind.
      return full({
        pos: mix3([-4.0, 2.4, 7.5], [2.0, 2.2, 6.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.6, -3.0], [-2.0, 1.6, -5.0], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the orange
      // prisoner as he delivers the quoted joke
      // with a flapping mouth; the watchtowers +
      // trees behind. (Paris v3 lesson: narrow sweep +
      // pull back + wide FOV so the joking pair
      // AND the bubble stay inside the whole shot.)
      return full({
        pos: mix3([-2.2, 2.2, 6.5], [1.2, 2.0, 6.0], seg(u, 0, 1)),
        look: [0.0, 1.4, -4.5],
        fov: 50,
      });
    case 4: // ESCALATION — CRANE UP (DAY): from
      // the library court the camera cranes UP
      // and back, revealing the shelves, the
      // reading tables, prisoners marching with
      // books, the librarian stamping.
      return full({
        pos: mix3([30, 2.0, 6], [30, 6.5, 9.5], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.5, -9], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the REVIEW DESK close-up (set C) —
      // the warden stamping "4 HARI" on a review,
      // the book stack beside him. FUJI LESSON:
      // the whip MUST land on the desk + a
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
      // onto the READER raising the glowing book +
      // his review high — the reader filling the
      // frame, the desk + bookshelf wall gleaming
      // behind. The cast stands CLOSE IN so the
      // push-in keeps everyone beside the reader.
      return full({
        pos: mix3([-29.0, 2.2, 4.5], [-29.0, 2.1, 1.8], seg(u, 0, 1)),
        look: [-29.3, 1.9, -5.5],
        fov: 54 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the yard ~55° as "kayak nabung
      // pakai halaman" lands; the librarian
      // explains while walking, prisoners passing
      // books along.
      return full({
        pos: mix3([5.0, 3.5, 8.0], [-5.0, 4.2, 7.0], seg(u, 0, 1)),
        look: mix3([0, 1.6, -8], [0, 1.9, -10], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the library shelves to
      // the hero pointing at the banned book —
      // the librarian nodding, the reader with a
      // children's book; ends on them, never on a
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
      // WIDE → MEDIUM: the whole prison in one
      // golden-hour vista — the wall, the
      // watchtowers, the glowing gate, the hills —
      // the hero counting on his fingers, amazed:
      // 48 days a year.
      return full({
        pos: mix3([90, 5.0, 14], [90, 4.0, 10], seg(u, 0, 1)),
        look: [90, 4.0, -11],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the golden yard the camera
      // sinks and pulls away; everyone laughing
      // and waving, the giant book glowing above
      // the cell block.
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
