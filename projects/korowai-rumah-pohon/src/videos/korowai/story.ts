// Timeline of the KOROWAI RUMAH POHON short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook: a house atop a tree 30 m up → context
// (Korowai, swamp forest SE Papua, 150 km from
// the Arafura Sea) → MOCKERY ("Ah, paling gubuk
// di dahan") → escalation (outside world only
// met them in the 1970s) → the "Wait…?" (why
// live that high?) → twist (below: mosquitoes,
// floods, wild animals, enemies, night spirits;
// above: safe) → explanation + analogy
// (apartment, but the stairs are one notched
// pole) → nuance (30 m is prestige exception;
// family homes 8–12 m) → re-hook (8 m = four
// storeys, no stairs, no lift, every day) →
// callback (not for style — a fortress; the
// stairs? one log).
// FACTS (verified 10 Des 2026): Guinness —
// Korowai build the tallest tree-houses,
// "sometimes at a height of 30 m"; 50 m accounts
// are conflict-era reports, NOT used as fact.
// Atlas Obscura — most homes 8–12 m, banyan /
// wanbom main pole, single notched-pole ladder,
// first contact with Dutch missionaries 1970s.
// Papua Erfgoed — typical family home 8–12 m.
// NO cannibalism sensationalism, NO claim boards,
// EVERY character moves, expressions cycle,
// faces unlit. SAMPLE three.js style.
// Line boundaries live in the L array, derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled with
// scripts/gen_story_timing.py. Until then L is
// the EVEN FALLBACK (10 shots x 180 frames).
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT BANYAN with the tree house in its
// crown, BIG in frame, leaves + birds moving,
// the hero small below pointing up in shock.
// TIME OF DAY: BRIGHT DAY shots 1-8 (jungle),
// GOLDEN HOUR shots 9-10 (city comparison +
// canopy vista).
// CAMERA: every shot a BIG readable move —
// crane-up push, tracking, arc, crane up,
// whip-pan up, push-in, orbit, tracking,
// push-in, crane down. Slow drift = FAIL.
// Hero positions checked against the 16 deg
// portrait half-FOV (Venesia v1 lesson).
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 120, 268, 447, 637, 758, 991, 1240, 1392, 1562, 1800];
// L has EXACTLY 11 entries: [1, line2..line10 starts
// x 30 fps rounded, 1800]. TOTAL = L[10] MUST be 1800.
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
// Every camera looks roughly along -Z. Sets along X:
// A giant tree house clearing (0), B village (30),
// C city comparison (-30), E golden canopy vista (90).
// Ten shots: 1A 2A 3A 4B 5A 6A 7A 8B 9C 10E.
// Set A: banyan trunk at (0,-9), platform floor
// y = 8.2, house centre (0, 8.2..11.4, -9); notched
// ladder pole from (1.9,0,-4.2) to platform edge
// (0.9,8.2,-7.4). River strip at x = -10.
// Set B: family house platform y = 6 at (-4,-10),
// tall prestige house platform y = 11 at (6,-14).
// Set C: 4-storey building at (0,-11), h = 9.5.
// Set E: giant house platform y = 9 at (0,-14).
export const SET_CXS = [0, 0, 0, 30, 0, 0, 0, 30, -30, 90];
export const GROUND_Y = 0;
export const STREET_A: [number, number] = [0, -4];
export const PLAZA_B: [number, number] = [0, -5];
export const JUMP_C: [number, number] = [0, -8];
export const MATTRESS_D: [number, number] = [0, -5];
export const VIEW_E: [number, number] = [0, -3];
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;
// platform heights (world.ts + cast.ts MUST match)
export const PLAT_A = 8.2;
export const PLAT_B_FAM = 6.0;
export const PLAT_B_TALL = 11.0;
export const PLAT_E = 9.0;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day", "day", "golden", "golden"];
const SHOT_SPANS: [number, number][] = L.slice(0, 10).map((a, i) => [a, L[i + 1]] as [number, number]);
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

const XFADE: Record<number, number> = {};
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Shot sizes MIXED (WIDE 1/4/10, MEDIUM 2/3/8/9,
// CLOSE-UP 5, EXTREME CLOSE-UP 6/7) and every move
// BIG, a different kind per shot. Subjects staged
// to the side thirds / upper third — subtitle word
// sits at ±65% frame height.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const seg = (u: number, a: number, b: number) => smooth(clamp01((u - a) / (b - a)));

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK — LOW WIDE → CRANE-UP PUSH:
      // frame 0 the GIANT BANYAN + tree house
      // fill the frame, hero small below-left
      // pointing up; camera cranes up and pushes
      // toward the house in the crown.
      return full({
        pos: mix3([0, 1.7, 9.5], [2.6, 6.8, 1.5], easeOut(seg(u, 0.25, 1))),
        look: mix3([0, 5.4, -8], [0, 8.8, -9], seg(u, 0.25, 1)),
        fov: 56,
      });
    case 2: // CONTEXT — TRACKING along the jungle
      // path with the hero; river + ladder +
      // trunk behind, locals waving above.
      return full({
        pos: mix3([-3.4, 2.5, 1.5], [2.8, 2.5, 1.0], seg(u, 0, 1)),
        look: mix3([-2.0, 3.0, -5], [1.0, 3.2, -5], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC around the trio at
      // the ladder foot; the giant trunk +
      // ladder fill the background.
      return full({
        pos: mix3([3.6, 2.4, 0.6], [-3.4, 2.4, 0.2], seg(u, 0, 1)),
        look: mix3([0.4, 1.9, -4.2], [-0.2, 1.9, -4.2], seg(u, 0, 1)),
        fov: 52,
      });
    case 4: // ESCALATION — CRANE UP over the
      // village: family house + tall house +
      // garden revealed as the camera rises.
      return full({
        pos: mix3([30, 2.0, 5.5], [30, 7.5, 12], seg(u, 0, 1)),
        look: mix3([30, 3.2, -9], [30, 5.8, -10], seg(u, 0, 1)),
        fov: 52,
      });
    case 5: // "WAIT…?" — WHIP-PAN UP: starts on
      // the puzzled hero's face, whips UP the
      // trunk to the house in the crown.
      return full({
        pos: u < 0.22
          ? mix3([-0.4, 2.0, -0.6], [-0.6, 3.4, 3.6], easeIn(seg(u, 0.02, 0.22)))
          : mix3([-0.6, 3.4, 3.6], [-0.4, 3.8, 4.2], seg(u, 0.22, 1)),
        look: u < 0.22
          ? mix3([-1.4, 1.7, -4.2], [0, 9.2, -9], easeIn(seg(u, 0.02, 0.22)))
          : [0, 9.2, -9],
        fov: 54,
      });
    case 6: // TWIST — PUSH-IN on the swamp floor:
      // hero nervous on a log, mosquito swarm,
      // flood water, a calm local on the ladder
      // above. The dangers are physical props.
      return full({
        pos: mix3([-2.4, 2.3, 2.6], [0.2, 1.8, -0.6], seg(u, 0, 1)),
        look: [0.7, 1.2, -4.6],
        fov: 54,
      });
    case 7: // EXPLANATION — ORBIT at platform
      // height: locals lashing rattan, hero
      // climbing the notched pole, house detail.
      return full({
        pos: mix3([6.8, 8.6, 2.5], [-6.8, 9.4, 1.5], seg(u, 0, 1)),
        look: [0, 8.9, -9],
        fov: 52,
      });
    case 8: // NUANSA — TRACKING across the
      // village: family house (8–12 m) near,
      // tall prestige house far behind.
      return full({
        pos: mix3([24, 2.7, 2.2], [36, 2.7, 2.2], seg(u, 0, 1)),
        look: mix3([27, 2.8, -7], [34, 3.6, -8], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // RE-HOOK — PUSH-IN, city: the hero
      // + kid under a 4-storey building, looking
      // up — "8 metres is THIS, no stairs".
      return full({
        pos: mix3([-30, 2.7, 4.5], [-30, 2.3, -0.8], seg(u, 0, 1)),
        look: [-30, 3.6, -11],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK
      // over the golden canopy vista; hero waves
      // below the giant house, locals wave from
      // the platform, birds in formation.
      return full({
        pos: mix3([90, 9.5, 7], [91, 3.2, 13.5], seg(u, 0, 1)),
        look: mix3([90, 7.5, -12], [90, 5.0, -8], seg(u, 0, 1)),
        fov: 50,
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
