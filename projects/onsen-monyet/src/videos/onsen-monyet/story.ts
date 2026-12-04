// Timeline of the ONSEN MONYET JEPANG short — REBUILT
// for the 4 Des 2026 format: ±60 s (1.800 frames),
// 10 VO lines over 10 shots, Ricks 8-beat structure
// (hook → context → MOCKERY → origin → escalation →
// "Wait…?" → twist → explanation+analogy → research
// → warm-season callback), NO claim boards, EVERY
// character moves, expressions cycle with the
// sentence, faces unlit. In the SAMPLE three.js
// style: flat 2D bean-head sprites acting inside a
// 3D toon world.
// ONSEN MONYET, JIGOKUDANI NAGANO — the only place
// on Earth where wild monkeys bathe in a hot
// spring. ±160 Japanese macaques soak in the
// steaming pool, snow piled on their heads. The
// habit began in 1963, when a young monkey slipped
// into the Korakukan inn's bath after watching
// human guests soak; the troop copied it, and in
// 1967 a pool was built just for the monkeys. A
// 2018 Kyoto University study proved bathing
// lowers female macaques' stress hormones. When
// the weather warms, the pool stands empty until
// the first snow lands on their heads again.
// Line boundaries live in the L array (start frame
// of each script line + total), derived from
// voice/line_starts.json — REGENERATE after the VO
// is assembled.
// VISUAL CORE: frame 0 is the anomaly itself —
// the steaming onsen pool ALREADY full of
// snow-capped bathing monkeys, huge and moving
// from the very first frame.
// TIME OF DAY: every scene is midday (siang cerah,
// blue graded sky + layered clouds) — the monkeys
// bathe all day; no morning/night scene is staged.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (VO total
// 59.95 s). TOTAL = 1800 frames = 60.0 s, so the
// render splits into exactly 24 windows of 75.
export const L: number[] = [2, 184, 349, 592, 753, 938, 1059, 1197, 1405, 1577, 1800];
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
// along X: A the hook pool (0), B the close pool
// edge (-30), C the Korakukan inn of 1963 (+30),
// D the mother-and-baby pool edge (+60), E the
// same pool in warm season, empty (+90). Ten
// shots visit them in story order:
// 1A 2B 3A 4C 5C 6B 7D 8B 9D 10E.
export const SET_CXS = [0, -30, 0, 30, 30, -30, 60, -30, 60, 90];
export const GROUND_Y = 0;
// pool centre (local coords) + the dive rock on
// set C: the young monkey jumps from the rock top
// into the pool at DIVE_X/DIVE_Z. Water x
// -6.5..6.5, z -15.5..-4.5, ringed with stones;
// the snow bank the cast stands on is z >= -5.
export const POOL: [number, number] = [0, -10];
export const ROCK: [number, number] = [2.5, -6.2];
export const ROCK_TOP_Y = 1.6;
export const DIVE_X = 0;
export const DIVE_Z = -10;

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Midday throughout (see header): the "day"
// preset — bright, blue graded sky, layered clouds.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = L.slice(0, 10).map((a, i) => [a, L[i + 1]] as [number, number]);
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot — all HARD
// cuts here, landing exactly on line onsets; every
// shot is a different scale/framing.
const XFADE: Record<number, number> = {};
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// Shot sizes are MIXED by rule (4 Des 2026):
// WIDE 1/5/7/10, MEDIUM 2/3/4, CLOSE-UP 9,
// EXTREME CLOSE-UP 6/8 — never two medium shots
// in a row, close-ups reserved for reaction and
// detail. Every camera MOVES (dolly / pan / push)
// and reframes inside the shot, so a new
// composition lands about every ±2 s. Subjects
// are staged toward the left/right thirds or the
// upper/lower thirds — the centre of frame is
// kept clear for the one-word centre subtitles.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const seg = (u: number, a: number, b: number) => smooth(clamp01((u - a) / (b - a)));

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK — WIDE: the whole steaming pool
      // ALREADY full of soaking monkeys; a slow
      // push-in tightens to medium by the end.
      return full({
        pos: mix3([0, 2.9, 12.2], [0.6, 2.1, 4.8], seg(u, 0, 1)),
        look: mix3([0, 0.35, -10], [-0.3, 0.25, -10], seg(u, 0, 1)),
        fov: 52 - 6 * seg(u, 0, 1),
      });
    case 2: // CONTEXT — MEDIUM: pan right + push
      // over the close pool edge as the troop
      // comes down to the water.
      return full({
        pos: mix3([-32.5, 2.5, 7.5], [-29.0, 2.3, 6.0], seg(u, 0, 1)),
        look: mix3([-30.6, 0.7, -10], [-29.9, 0.6, -10], seg(u, 0, 1)),
        fov: 48,
      });
    case 3: // MOCKERY — MEDIUM: hero + friend in
      // the side thirds trading the joke, monkeys
      // soaking mid-frame behind them; slow push.
      return full({
        pos: mix3([3.1, 2.3, 8.6], [2.6, 2.1, 6.8], seg(u, 0, 1)),
        look: mix3([0.2, 0.9, -5.5], [0.2, 0.85, -6], seg(u, 0, 1)),
        fov: 46,
      });
    case 4: // 1963 — MEDIUM into CLOSE: the inn
      // wide first, then the camera pushes toward
      // the dive rock as the young monkey jumps.
      return full({
        pos: mix3(mix3([31.2, 2.4, 11.5], [30.9, 2.2, 9.0], seg(u, 0, 0.45)), [30.9, 2.1, 3.2], seg(u, 0.45, 1)),
        look: mix3(mix3([29.3, 2.4, -11], [30.2, 2.0, -9], seg(u, 0, 0.45)), [32.4, 1.5, -6.4], seg(u, 0.45, 1)),
        fov: 56 - 6 * seg(u, 0.45, 1),
      });
    case 5: // ESCALATION — WIDE: the whole troop
      // follows the young one into the inn pool.
      return full({
        pos: mix3([30, 2.7, 14.0], [30, 2.35, 10.5], seg(u, 0, 1)),
        look: [30, 0.35, -10],
        fov: 52,
      });
    case 6: // "WAIT…?" — EXTREME CLOSE-UP: one
      // soaking monkey's face fills the LEFT of
      // the frame (centre kept clear for the
      // subtitle word), blinking at the camera;
      // slow push.
      return full({
        pos: mix3([-32.2, 0.95, -5.6], [-32.3, 0.9, -6.0], seg(u, 0, 1)),
        look: [-32.5, 0.3, -8.4],
        fov: 42,
      });
    case 7: // TWIST — WIDE: the pool built just
      // for the monkeys; they move in one by one.
      return full({
        pos: mix3([60, 2.8, 10.6], [60.4, 2.2, 6.4], seg(u, 0, 1)),
        look: mix3([60, 0.45, -10], [60, 0.45, -10], seg(u, 0, 1)),
        fov: 50,
      });
    case 8: // EXPLANATION — EXTREME CLOSE-UP:
      // macro over the milky water surface, steam
      // and foam; a monkey's head at the frame
      // edge, the hero blowing at the rim.
      return full({
        pos: mix3([-28.9, 0.8, -6.2], [-29.2, 0.75, -6.8], seg(u, 0, 1)),
        look: [-30.3, -0.05, -10.6],
        fov: 40,
      });
    case 9: // RESEARCH — CLOSE-UP: mother + baby
      // at the rim; the camera pushes in gently
      // for the reaction.
      return full({
        pos: mix3([60.4, 2.2, 7.5], [60.3, 1.8, 4.8], seg(u, 0, 1)),
        look: mix3([60, 0.6, -10], [59.9, 0.5, -9.0], seg(u, 0, 1)),
        fov: 48 - 2 * seg(u, 0, 1),
      });
    case 10: // CALLBACK — WIDE: the same pool in
      // warm season, EMPTY; a slow drift as the
      // hero looks around for the missing troop.
      return full({
        pos: mix3([90.5, 2.4, 10.4], [91.0, 1.9, 7.4], seg(u, 0.15, 1)),
        look: mix3([90.0, 1.0, -12], [89.8, 1.0, -12.5], seg(u, 0.15, 1)),
        fov: 48,
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
