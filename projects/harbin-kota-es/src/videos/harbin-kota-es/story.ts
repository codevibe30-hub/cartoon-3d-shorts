// Timeline of the HARBIN KOTA ES short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the friend's
// joke → escalation (the ice harvest) → the
// frozen-river truck → "Wait…?" → twist "rebuilt
// every year, left to melt" → explanation +
// sandcastle analogy → Sun Island + the cold →
// callback), NO claim boards, EVERY character
// moves, expressions cycle with the sentence,
// faces unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon world.
// HARBIN KOTA ES — Harbin Ice and Snow World:
// a whole city built from ice blocks cut from
// the frozen Songhua River, rebuilt from scratch
// EVERY winter since 1985, left to melt in
// spring. Ice and Snow World 600.000+ m² (latest
// editions 1,2+ juta m²); Sun Island snow
// sculptures 30+ m; winter down to −30°C.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GLOWING ICE PALACE, blue towers lit from
// within, snow falling, already alive with hero
// + friend pointing in awe.
// TIME OF DAY: every scene is a WINTER NIGHT
// (malam bersalju — dark blue night sky, falling
// snow, glowing ice; snow replaces the FORMAT's
// night rain because Harbin is −30°C).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast push-in,
// tracking, arc, crane, whip-pan, orbit, macro
// dolly, pull-back — a different kind per shot;
// a slow near-invisible drift = FAIL.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the carver/guide + the ice stay in
// frame through every set-D shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO stretched
// with atempo 1.0429 to 58.498 s; TOTAL stays 1800).
export const L: number[] = [2, 242, 446, 567, 723, 881, 1060, 1289, 1456, 1665, 1800];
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
// along X: A the ice palace plaza (0), B the
// frozen river with the ice harvest (-30), C the
// snow path with lanterns (+30), D the ice slide
// close set (+60), E the wide festival vista
// with the giant snow sculpture (+90). Ten shots
// visit them in story order: 1A 2C 3A 4B 5B 6D
// 7A 8E 9A 10E.
export const SET_CXS = [0, 30, 0, -30, -30, 60, 0, 90, 0, 90];
export const GROUND_Y = 0;
// the ice palace of set A: centre + the front face
// the gate + lanterns sit on
export const PALACE_A: [number, number] = [0, -10];
export const PALACE_A_FRONT = -7.6;
// set B's ice harvest spot (local x,z): the cut
// block the carvers saw out of the river ice
export const HARVEST_B: [number, number] = [-0.5, -5.5];
// set D's ice slide (local x,z)
export const SLIDE_D: [number, number] = [0.4, -5.3];
// set E's giant snow sculpture (local x,z)
export const SCULPTURE_E: [number, number] = [0, -12];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Winter night throughout: the "night" preset —
// dark blue sky, glowing ice, falling snow.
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
// Shot sizes MIXED (WIDE 5/7/10, MEDIUM 2/3/8, CLOSE-UP 1/9, EXTREME CLOSE-UP 4/6) and every
// camera move is BIG (revisi 19:00): 1 close-up on the glowing palace, fast pull-back to wide,
// 2 tracking alongside the walkers, 3 arc around the pair, 4 crane down to the cut ice block,
// 5 push-in on the truck crossing the frozen river, 6 whip-pan to the ice slide + slow push,
// 7 orbit around the palace, 8 tracking under the giant snow sculpture, 9 steady push on the
// hero's breath + glowing palace, 10 crane down + pull-back. Subjects are staged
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
    case 1: // HOOK — CLOSE-UP → WIDE, FAST PULL-BACK
      // Frame 0 is the GLOWING ICE PALACE itself —
      // all three towers + gate, lit from within,
      // snow falling; the camera then pulls back
      // fast to reveal the plaza, the lanterns,
      // hero + friend reacting beside the gate.
      // FIX (still check 5 Des): the first start
      // (z -2.0) sat 8 m from ONE 7.8 m tower, so
      // frame 0 was flat blue bands with no glow
      // and no characters. Start at z 6.0 (16 m)
      // so the whole palace front reads at ~65%
      // of frame height, characters at the sides.
      return full({
        pos: mix3([0, 3.0, 6.0], [0, 3.6, 17], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 2.8, -10], [0, 2.2, -14], seg(u, 0.30, 1)),
        fov: 40 + 16 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the walkers along
      // the snow path toward the ice city gate,
      // past the snow pines and the glowing ice
      // lanterns, the palace glittering behind.
      return full({
        pos: mix3([23.5, 2.0, 5.5], [32.5, 1.9, 3.5], seg(u, 0, 1)),
        look: mix3([27.5, 1.3, -6], [30.5, 1.3, -8], seg(u, 0, 1)),
        fov: 47,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around hero + friend as the
      // joke lands and the guide shrugs, pointing
      // at the glowing palace.
      return full({
        pos: mix3([-4.6, 2.2, 6.8], [4.4, 2.0, 6.2], seg(u, 0, 1)),
        look: [0.4, 1.15, -3.2],
        fov: 46,
      });
    case 4: // THE HARVEST — CRANE DOWN: from above
      // the frozen river the camera cranes down
      // to the ice block the carvers are sawing
      // out — blue, glittering, a saw mid-stroke.
      // The block sits at set B local (-0.5,-5.5)
      // = world (-30.5, -5.5).
      // FIX v1 (final check 5 Des, frames 600/680/
      // 720): the first crane ran straight down
      // the block's centre line and ended 2 m
      // above it — the whole shot was a flat blue
      // block top + empty snow + a plain white
      // cone hill, no saw, no carvers, no rig.
      // The crane now approaches from the FRONT-
      // SIDE (x -27..-28) and ends ~4 m out, so
      // the block + rocking saw + both carvers +
      // the rig posts all read in one frame.
      return full({
        pos: mix3([-27.2, 3.8, -0.8], [-28.0, 1.9, -2.0], seg(u, 0, 1)),
        look: mix3([-30.5, 1.2, -5.5], [-30.5, 1.0, -5.5], seg(u, 0, 1)),
        fov: 44,
      });
    case 5: // THE TRUCK — PUSH-IN: wide on the
      // frozen river → medium on the truck
      // crossing the ice, the carvers waving from
      // the bank — the river holds a truck.
      return full({
        pos: mix3([-23.5, 3.0, 8.5], [-27.7, 2.4, 0.5], easeOut(seg(u, 0, 0.9))),
        look: mix3([-29.7, 2.0, -12], [-29.5, 2.7, -10.6], seg(u, 0, 1)),
        fov: 52 - 8 * seg(u, 0, 0.9),
      });
    case 6: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the hero's puzzled face (left)
      // to the ice slide where visitors are
      // sliding down. FUJI LESSON: the whip
      // MUST land on the guide beside the slide
      // + the sliding visitor — never a bare
      // snow wall. The guide stands right of the
      // slide (ox 0.9) so the slide never covers
      // his face.
      return full({
        pos: u < 0.2
          ? mix3([57.4, 1.7, -2.2], [60.9, 1.9, -3.0], easeIn(seg(u, 0.02, 0.2)))
          : mix3([60.9, 1.9, -3.0], [60.6, 1.75, -3.5], seg(u, 0.2, 1)),
        look: u < 0.2
          ? mix3([58.2, 1.35, -5.5], [60.55, 1.3, -5.5], easeIn(seg(u, 0.02, 0.2)))
          : [60.55, 1.3, -5.5],
        fov: 48,
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the palace ~55° as "kayak istana
      // pasir di pantai" lands; the whole group
      // turns with the reveal, snow driving,
      // the palace lights shifting colour.
      return full({
        pos: mix3([7.5, 2.4, 6.0], [-7.8, 3.4, 4.2], seg(u, 0, 1)),
        look: mix3([0, 1.6, -10], [0, 2.2, -13], seg(u, 0, 1)),
        fov: 50,
      });
    case 8: // SUN ISLAND — TRACKING under the
      // giant snow sculpture: the camera tracks
      // alongside hero + friend as they walk
      // beneath the 30-metre sculpture, necks
      // craned up. The sculpture sits at set E
      // local (0,-12) = world (90,-12).
      return full({
        pos: mix3([84.5, 2.2, 2.5], [92.5, 2.6, 0.5], seg(u, 0, 1)),
        look: mix3([88.5, 4.5, -10], [90.5, 5.5, -12], seg(u, 0, 1)),
        fov: 48,
      });
    case 9: // THE COLD — PUSH: a steady strong
      // push on the hero's steaming breath in
      // front of the glowing palace as visitors
      // take photos beside him.
      return full({
        pos: mix3([1.8, 2.2, 3.6], [0.9, 2.0, -1.5], seg(u, 0, 1)),
        look: [0.5, 1.3, -6.0],
        fov: 46 - 6 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the whole festival the
      // camera sinks and pulls away; the ice city
      // stands on, hero + friend walk off along
      // the snow, the frozen river behind.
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
