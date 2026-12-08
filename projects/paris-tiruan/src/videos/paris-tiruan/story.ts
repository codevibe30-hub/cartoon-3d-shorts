// Timeline of the PARIS TIRUAN short —
// format 4 Des 2026: ±60 s (1.800 frames), 10
// VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY at the property
// agent's "Mau tinggal di Paris? Di sini aja!"
// joke → escalation (the empty boulevard, 2.000
// people in 2013) → the "Wait…?" (a city this
// grand… a ghost town? who takes photos here?)
// → twist (the WEDDING PHOTOGRAPHERS) →
// explanation + the mall-in-a-rice-field analogy
// → the honest nuance (30.000 people by 2017,
// metro 2022) → re-hook (15 years late) →
// callback). NO claim boards, EVERY character
// moves, expressions cycle with the sentence,
// faces unlit. SAMPLE three.js style: flat 2D
// bean-head sprites acting inside a 3D toon
// world. PARIS TIRUAN — Tianducheng, Hangzhou,
// a knockoff Paris with a 108 m Eiffel Tower
// that was a ghost town until its residents
// finally showed up.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE after
// the VO is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT EIFFEL TOWER REPLICA already
// towering over the plaza, readable in 1 second.
// TIME OF DAY: plaza + boulevard SIANG CERAH
// (bright blue graded sky); shots 4-7 SORE
// KEEMASAN (golden hour, empty streets); shots
// 9-10 PAGI KEEMASAN (golden morning, town alive).
// CAMERA (REVISI 4 Des 2026 ~19:00): every shot
// has a BIG readable move — fast pull-back,
// tracking, arc, crane up, whip-pan, push-in,
// orbit — a different kind per shot; a slow
// near-invisible drift = FAIL.
// EXTERIOR RULE: ground runs far past every
// camera, foreground dressed (fountain, benches,
// trees, stalls); the tower + facades fill the
// background so no frame is ever bare sky.
// FUJI LESSON (5 Des): a close-up camera must
// NEVER end staring at a bare wall with no
// character — the hero + ≥1 character stay in
// frame through every shot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (VO 59.49 s, 8 Des 2026).
// L has EXACTLY 11 entries: [1, line2..line10 starts
// x 30 fps rounded, 1800]. TOTAL = L[10] MUST be
// 1800 — the 12-entry shape (including line 1's
// start) breaks TOTAL and shifts every shot span
// by one line (caught 8 Des 2026: 3 windows failed
// with durationInFrames 1603). Word timings in
// voice/words.json.
export const L: number[] = [1, 136, 331, 478, 679, 879, 1077, 1252, 1455, 1602, 1800];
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
// along X: A the plaza under the Eiffel replica
// (0), B the Haussmann boulevard (+30), C the
// tower-base close-up (-30), D the wedding-photo
// spot (+60), E the town vista (+90).
// Ten shots visit them in story order:
// 1A 2A 3A 4B 5D 6C 7B 8A 9E 10A.
// The Eiffel replica stands at z = -8 in set A
// (tower base) and set C; the fountain sits at
// z = -4 in set A; the boulevard facades line
// z = -8 in set B; the camera (looking -Z) sees
// the plaza in full profile.
export const SET_CXS = [0, 0, 0, 30, 60, -30, 30, 0, 90, 0];
export const GROUND_Y = 0;
// set A's plaza centre (local x,z)
export const STREET_A: [number, number] = [0, -4];
// set B's boulevard (local x,z)
export const PLAZA_B: [number, number] = [0, -8];
// set C's tower base (local x,z)
export const JUMP_C: [number, number] = [0, -8];
// set D's wedding spot (local x,z)
export const MATTRESS_D: [number, number] = [0, -5];
// set E's overview point (local x,z)
export const VIEW_E: [number, number] = [0, -3];
// the tower base line: local x range + z (world.ts + cast.ts MUST match)
export const ROW_X0 = -4;
export const ROW_X1 = 4;
export const ROW_Z = -8;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Lights: day for the bright plaza (1-3, 8),
// GOLDEN for the empty golden-hour boulevard
// (4-7) and the golden morning (9-10).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "golden", "golden", "golden", "golden", "day", "golden", "golden"];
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
// camera move is BIG (revisi 19:00): 1 close-up on the tower, fast pull-back to wide,
// 2 tracking alongside the hero + agent down the plaza, 3 arc around the joking pair,
// 4 crane UP over the empty golden boulevard, 5 whip-pan from the puzzled hero to the
// wedding couple, 6 push-in on the CAMERA LENS + the bride, 7 orbit around the
// boulevard as the 2007 flashback plays, 8 tracking along the plaza to the metro sign,
// 9 fast push-in wide→medium on the town vista, 10 crane down + pull-back over the
// golden plaza.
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
      // Eiffel replica already towering over the
      // plaza, the hero staring up, the agent
      // pointing; the camera then pulls back fast
      // to reveal the whole plaza.
      return full({
        pos: mix3([0, 3.0, -1.5], [0, 3.6, 9.0], easeOut(seg(u, 0.30, 1))),
        look: mix3([0, 9.0, -8], [0, 4.0, -8], seg(u, 0.30, 1)),
        fov: 54 + 4 * seg(u, 0.30, 1),
      });
    case 2: // CONTEXT — TRACKING: the camera
      // travels sideways WITH the hero + agent
      // down the plaza between the French
      // facades, tourists taking photos, the
      // fountain sparkling.
      return full({
        pos: mix3([-3.5, 2.4, 5], [3.5, 2.2, 3], seg(u, 0, 1)),
        look: mix3([-1.0, 2.5, -8], [1.0, 2.2, -8], seg(u, 0, 1)),
        fov: 52,
      });
    case 3: // MOCKERY — ARC: the camera swings in
      // a wide arc around the hero + the property
      // agent as he delivers the quoted joke with
      // a flapping mouth; the fountain + facades
      // behind.
      return full({
        // v3 (8 Des 2026): v2 arc STILL pushed the hero (x -1.35) out the
        // LEFT edge for the back half of the shot (f400-470) and clipped the
        // mockery bubble at the start (f360). Narrow the sweep + pull back
        // + widen FOV so the joking pair AND the bubble stay inside the
        // whole shot.
        pos: mix3([-2.2, 2.2, 6.5], [1.2, 2.0, 6.0], seg(u, 0, 1)),
        look: [0.0, 1.4, -4.5],
        fov: 50,
      });
    case 4: // ESCALATION — CRANE UP (GOLDEN): from
      // the empty boulevard the camera cranes UP
      // and back, revealing the shuttered shops,
      // the dry fountain, the whole street empty.
      return full({
        pos: mix3([30, 2.0, 6], [30, 7.0, 10], seg(u, 0, 1)),
        look: mix3([30, 1.8, -8], [30, 1.2, -12], seg(u, 0, 1)),
        fov: 50,
      });
    case 5: // "WAIT…?" — WHIP-PAN + PUSH: a fast
      // whip from the puzzled hero's face (left)
      // to the WEDDING COUPLE close-up (set D) —
      // the white dress fluttering, the
      // photographer raising his camera. FUJI
      // LESSON: the whip MUST land on the couple
      // + a character — never a bare wall.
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
      // onto the PHOTOGRAPHER'S CAMERA LENS —
      // the lens filling the frame, the bride
      // posing behind it, the tower gleaming
      // above. The cast stands CLOSE IN so the
      // push-in keeps everyone beside the lens.
      return full({
        pos: mix3([-30, 2.2, 4.5], [-30, 2.1, 1.5], seg(u, 0, 1)),
        look: [-30, 1.6, -4.5],
        fov: 50 - 4 * seg(u, 0, 1),
      });
    case 7: // EXPLANATION — ORBIT: the camera
      // orbits the boulevard ~55° as "kayak
      // bangun mal megah di tengah sawah" lands;
      // the 2007 worker puts up the "Paris" sign
      // while an empty bus rolls past.
      return full({
        pos: mix3([34, 3.0, 5.5], [26, 3.8, 4.5], seg(u, 0, 1)),
        look: mix3([30, 1.6, -10], [30, 1.9, -13], seg(u, 0, 1)),
        fov: 52,
      });
    case 8: // THE HONEST NUANCE — TRACKING: the
      // camera tracks along the plaza to the hero
      // pointing at the METRO SIGN — Huangheshan
      // 2022 — the agent laughing, residents
      // waving from the balconies; ends on them,
      // never on a bare facade.
      return full({
        // v2 (8 Des 2026): track end pulled back +
        // re-aimed onto the group by the metro sign
        // (was [4.5,2.6,2.5]/look [6.5,...]) — v1
        // ended on an empty plaza + bench with the
        // hero + sign out of frame.
        pos: mix3([-7.5, 3.0, 4.5], [3.5, 2.8, 4.5], seg(u, 0, 1)),
        look: mix3([-2.0, 1.6, -6], [5.5, 1.5, -3.5], seg(u, 0, 1)),
        fov: 50,
      });
    case 9: // VISTA RE-HOOK — FAST PUSH-IN
      // WIDE → MEDIUM: the whole Tianducheng in
      // one golden vista — the tower, mansard
      // rooftops, the busy streets — the hero
      // counting on his fingers, amazed: 15 years
      // late.
      return full({
        pos: mix3([90, 4.5, 13], [90, 3.0, 4], seg(u, 0, 1)),
        look: [90, 1.6, -8],
        fov: 54,
      });
    case 10: // CALLBACK — CRANE DOWN + PULL-BACK:
      // from high over the golden plaza the camera
      // sinks and pulls away; everyone laughing
      // and waving, the wedding couple posing
      // under the tower.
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
