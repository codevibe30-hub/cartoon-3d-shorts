// Timeline of the KOPI TERBALIK ACEH short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the hero's
// misunderstanding → escalation (the straw +
// the flowing coffee) → the fishermen's origin
// → "Wait…?" → twist "lahir dari nelayan
// Meulaboh" → explanation + fisherman's-thermos
// analogy → the heritage + the price → callback),
// NO claim boards, EVERY character moves,
// expressions cycle with the sentence, faces
// unlit. SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// KOPI TERBALIK ACEH — Kupi Khop, Meulaboh:
// hot robusta served with the glass FLIPPED on
// a small saucer; air pressure holds the coffee
// in. A straw is slipped under the rim, blown
// gently, and the coffee flows out onto the
// saucer to be sipped. Born from Meulaboh
// fishermen keeping coffee warm + dust-free at
// sea. The flipped glass resembles the Kupiah
// Meukeutop worn by Teuku Umar. WBTB 2019;
// ~Rp5.000 a glass.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the INVERTED GLASS on its saucer, coffee held
// inside by air pressure, steam rising, already
// alive with the barista blowing the straw.
// TIME OF DAY: every scene is midday on the
// Meulaboh coast (siang cerah, blue graded sky
// + layered clouds, sea behind the warung).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast push-in,
// tracking, arc, crane, whip-pan, orbit, macro
// dolly, pull-back — a different kind per shot;
// a slow near-invisible drift = FAIL.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the barista + the glass stay in
// frame through every set-D shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO stretched
// with atempo to 58.499 s; TOTAL stays 1800).
export const L: number[] = [2, 174, 339, 580, 770, 921, 1041, 1250, 1415, 1581, 1800];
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
// along X: A the beach warung (0), B the fishing
// beach with boats (-30), C the beach path (+30),
// D the table close set (+60), E the wide beach
// vista (+90). Ten shots visit them in story
// order: 1A 2C 3A 4D 5B 6D 7A 8D 9A 10E.
export const SET_CXS = [0, 30, 0, 60, -30, 60, 0, 60, 0, 90];
export const GROUND_Y = 0;
// the warung of set A: centre + the front face
// the serving table + sign sit on
export const WARUNG_A: [number, number] = [0, -10];
export const WARUNG_A_FRONT = -7.6;
// set D's table: centre z, front face z
export const TABLE_D_Z = -10;
export const TABLE_D_FRONT = -7.6;
// set D's inverted-glass spot (the glass on the
// table, local to set D's group)
export const GLASS_D: [number, number, number] = [0.4, 1.05, -5.3];
// set A serving table (the hook glass), local
export const GLASS_A: [number, number, number] = [0.4, 1.05, -5.6];
// set B's fisherman flip spot (local x,z)
export const FLIP_B: [number, number] = [0.5, -5.5];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Midday throughout: the "day" preset — bright,
// blue graded sky, layered clouds, sea breeze.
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
// walkers, 3 arc around the pair, 4 crane down
// to the table, 5 push-in on the fishermen, 6
// whip-pan to a macro glass + slow push, 7 orbit
// around the warung, 8 macro dolly along the
// saucer, 9 steady push on the fresh glass, 10
// crane down + pull-back. Subjects are staged
// toward the side thirds or the upper third —
// the subtitle word now sits at ±65% frame
// height (revisi 19:00), so the lower-middle
// band stays clear of faces and key action.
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
      // the INVERTED GLASS on its saucer fills
      // the frame, steam rising, the sea behind;
      // the camera dives from the beach toward
      // the warung table.
      return full({
        pos: mix3([0, 3.6, 17], [0.8, 2.0, 5.5], easeOut(seg(u, 0, 0.85))),
        look: mix3([0, 2.2, -14], [0.2, 1.8, -12], seg(u, 0, 1)),
        fov: 56 - 12 * seg(u, 0, 0.85),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the walkers along
      // the beach path toward the warung, past
      // the palms and the beached boats, the sea
      // glittering behind.
      return full({
        pos: mix3([23.5, 2.3, 6.5], [34.5, 2.1, 4.5], seg(u, 0, 1)),
        look: mix3([27.5, 1.1, -6], [33.5, 1.1, -8], seg(u, 0, 1)),
        fov: 47,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // joke lands and the barista blows the straw
      // so the coffee flows out onto the saucer.
      return full({
        pos: mix3([-4.6, 2.2, 6.8], [4.4, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // THE STRAW — CRANE DOWN: from above
      // the table the camera cranes down to the
      // inverted glass as the barista blows and
      // the coffee creeps out onto the saucer.
      return full({
        pos: mix3([59.5, 0.9, -0.5], [60.4, 3.9, -1.6], seg(u, 0, 1)),
        look: mix3([59.8, 1.3, -5.9], [60.1, 3.6, -5.9], seg(u, 0, 1)),
        fov: 44,
      });
    case 5: // THE FISHERMEN — PUSH-IN: wide on
      // the beached boats → medium on the
      // fisherman who covers his cup with a
      // saucer and flips it — the origin of the
      // tradition.
      return full({
        pos: mix3([-23.5, 3.0, 8.5], [-27.7, 2.4, 0.5], easeOut(seg(u, 0, 0.9))),
        look: mix3([-29.7, 2.0, -12], [-29.5, 2.7, -10.6], seg(u, 0, 1)),
        fov: 52 - 8 * seg(u, 0, 0.9),
      });
    case 6: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the table where the inverted glass
      // holds its coffee. FUJI LESSON: the whip
      // MUST land on the barista behind the table
      // + the glass — never a bare wall. The
      // barista stands right of the glass (ox 0.9)
      // so the glass never covers his face.
      return full({
        pos: u < 0.2
          ? mix3([57.4, 1.7, -2.2], [60.9, 1.9, -3.0], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.9, 1.9, -3.0], [60.6, 1.75, -3.5], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([58.2, 1.35, -5.5], [60.55, 1.3, -5.5], easeIn(seg(u, 0.02, 0.2)))
          : [60.55, 1.3, -5.5],
        fov: 48,
      });
    case 7: // TWIST — ORBIT: the camera orbits
      // the warung ~55° as "lahir dari nelayan
      // Meulaboh" lands; the whole group turns
      // with the reveal, sea wind driving the
      // clouds.
      return full({
        pos: mix3([7.5, 2.4, 6.0], [-7.8, 3.4, 4.2], seg(u, 0, 1)),
        look: mix3([0, 1.6, -10], [0, 2.2, -13], seg(u, 0, 1)),
        fov: 50,
      });
    case 8: // EXPLANATION — MACRO DOLLY along the
      // saucer as the coffee seeps from the glass
      // rim — the barista keeps working the straw
      // behind the table (FUJI LESSON: a
      // character + the flowing coffee stay in
      // frame throughout — camera closer + lower,
      // look x 60.6 sits BETWEEN glass (60.4)
      // and barista (60.9) so both stay in frame
      // — glass left third, face right of centre.
      return full({
        pos: mix3([61.6, 2.0, -2.4], [61.0, 1.7, -3.2], seg(u, 0, 1)),
        look: [60.6, 1.25, -5.4],
        fov: 46,
      });
    case 9: // THE FRESH GLASS — PUSH: a steady
      // strong push on the serving table as the
      // barista sets down a fresh inverted glass,
      // the five-thousand coins beside it.
      return full({
        pos: mix3([1.8, 2.2, 3.6], [0.9, 2.0, -1.5], seg(u, 0, 1)),
        look: [0.5, 1.3, -6.0],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the whole beach the camera
      // sinks and pulls away; the sea stands on,
      // hero + friend walk off along the sand.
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
