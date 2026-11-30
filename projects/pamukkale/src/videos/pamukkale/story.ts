// Timeline of the Pamukkale short (Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards,
// EVERY character moves in every shot, brighter tone)
// — in the SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world. Pamukkale,
// Türkiye — the "cotton castle": a mountainside as
// white as snow, 160 m tall, built by calcium from
// hot springs over thousands of years, its natural
// turquoise pools warm at ~35 °C; on top, the ruined
// city of Hierapolis, 2,000 years old, and Cleopatra's
// Pool, where you swim among fallen marble columns.
// Line boundaries live in the L array (start frame of
// each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the white terraced mountain
// itself, huge, its pools glinting, water streaming.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 188, 336, 474, 608, 716, 817, 917, 1040];
export const TOTAL = L[8];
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
// Every camera looks roughly along -Z. Six stage sets
// are spread along the valley, one per shot group.
// Portrait half-FOV is only ~13-16 deg, so the heroes
// stay within |x| <= 2.6 of each shot camera's axis.
// Shots 1 + 7 share the foot of the great white
// mountain (loop bookend) — the proven Socotra/Mumi/
// Baikal/Bekantan geometry: duo spots ~8 deg off-axis,
// bodies to ~12.4 deg vs the ~14.3 deg portrait
// half-FOV. Camera corridors were checked for the
// WHOLE move of every shot: no foreground prop
// (terrace rims, columns, pool edges) stands between
// a camera and its actors, and every actor stays
// inside the frame cone from the first to the last
// frame of each dolly. The white terraces rise behind
// every set at z <= -12; the actors' ground is the
// dry earth / terrace shelf at y=0 (set B boardwalk
// deck y=0.5, set D wading shelf y=0.12).
export const GUIDE_POS: V3 = [-1.6, 0, -5.0];
export const HERO_SPOT: V3 = [0.9, 0, -1.6];
export const FRIEND_SPOT: V3 = [-0.5, 0, -1.3];
export const TREK_HERO: V3 = [-26.2, 0.5, 1.8];   // boardwalk deck y=0.5, set B
export const TREK_FRIEND: V3 = [-24.9, 0.5, 2.4];
export const TREK_GUIDE: V3 = [-27.0, 0.5, 2.8];
export const WALL_POS: V3 = [26.0, 0, -9.5];       // the layered travertine wall, set C
export const DSP_GUIDE: V3 = [24.6, 0, -4.8];
export const DSP_HERO: V3 = [25.6, 0, -3.4];
export const DSP_FRIEND: V3 = [27.3, 0, -3.8];
export const WADE_GUIDE: V3 = [50.7, 0.12, -6.2];  // wading shelf y=0.12, set D
export const WADE_HERO: V3 = [51.6, 0.12, -5.2];
export const WADE_FRIEND: V3 = [53.2, 0.12, -5.6];
export const RUIN_GUIDE: V3 = [76.7, 0, -5.6];     // Hierapolis street, set E
export const RUIN_HERO: V3 = [77.6, 0, -3.6];
export const RUIN_FRIEND: V3 = [79.3, 0, -3.9];
export const POOL_Z = -13.4;                       // the Cleopatra swim lane, set F
export const POOL_GUIDE: V3 = [104.0, 0, -7.2];
export const POOL_HERO: V3 = [103.2, 0, -5.6];
export const POOL_FRIEND: V3 = [105.0, 0, -5.9];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]], [L[5], L[6]], [L[6], L[8]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 10 };
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const lf = Math.max(0, f - s.a); // shot-local frame
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  switch (id) {
    case 1: // HOOK: the great white mountain fills
      // the frame — tier on tier of snow-white
      // travertine, turquoise pools glinting, water
      // streaming down since frame 0 — while the duo
      // march in below and gape up at it; camera
      // pushed in close, corridor clear
      return full(dolly([0.6, 2.7, 5.6], [0.1, 3.4, -15], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE COTTON CASTLE PANORAMA: the trio
      // treks the boardwalk along the terrace rim,
      // turquoise pools tiering away beside them,
      // steam rising, bathers in the far pools —
      // dolly wide to medium, tracking the walk in x
      // so nobody drifts out of the portrait frame
      const c2 = dolly([-25.6, 3.6, 12.0], [-26.3, 1.9, -28], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 });
      c2.pos[0] += 1.6 * u; c2.look[0] += 1.6 * u;
      return full(c2);
    case 3: // NOT SNOW — CALCIUM: a close look at
      // the layered white wall of a terrace rim,
      // spring water dripping and streaming down its
      // face; the hero reaches out and touches it
      return full(dolly([26.2, 2.9, 4.6], [26.1, 2.2, -23], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE 35° POOLS: the trio wade in a
      // shallow terrace pool, ripples spreading from
      // their legs, steam curling up; white tiers
      // climb behind them
      return full(dolly([52.2, 2.5, 2.0], [52.0, 1.9, -23], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // HIERAPOLIS: the trio walks the ancient
      // street between standing and fallen marble
      // columns, the great theatre on the hill
      // behind; the guide points up at the tallest
      return full(dolly([78.2, 2.4, 3.4], [78.1, 1.3, -19], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.005 }));
    case 6: // RE-HOOK: CLEOPATRA'S POOL — swimmers
      // glide over marble columns lying drowned on
      // the pool floor, bubbles rising; the trio at
      // the pool edge point down into the clear water
      return full(dolly([104.2, 4.6, 0.5], [104.0, 0.4, -15.0], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // TWIST + PUNCHLINE: back at the foot of
      // the white mountain the duo splash warm water
      // on their faces, laughing — "awet muda" — as
      // the camera pulls out to the shot-1 framing
      return full({
        pos: mix3([0.6, 2.5, 1.8], [0.6, 2.7, 5.6], smooth(clamp01((u - 0.25) / 0.65))),
        look: mix3([0.2, 1.9, -14], [0.1, 3.4, -15], smooth(clamp01((u - 0.25) / 0.65))),
        fov: 48 + 1 * smooth(clamp01((u - 0.25) / 0.65)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
