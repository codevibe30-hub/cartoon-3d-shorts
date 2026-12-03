// Timeline of the LOMPAT BATU NIAS short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// LOMPAT BATU (FAHOMBO) — DESA BAWOMATALUO,
// NIAS SELATAN, SUMATRA UTARA: young men leap
// a stacked-stone tower 2 m high whose top is
// only 40 cm thick; a bad landing can break
// bones. It began as real inter-village WAR
// training (vaulting enemy fortress walls,
// once topped with sharpened bamboo) and is
// now the coming-of-age rite of Bawomataluo.
// Training starts in childhood: rope, low
// stone piles, then the big stone. The jump
// is so iconic it once appeared on the
// Rp1,000 banknote.
// Tone: BRIGHT day — blue sky, layered
// clouds, green hills, warm front key
// (day az 150 / el 34) so the characters
// stay bright and readable.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the JUMPER ALREADY AIRBORNE over the 2 m
// stone tower, the village crowd cheering
// below, dust + leaves ALREADY moving from
// frame 0.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (80 words, VO
// 27.99 s: starts 0.06 / 8.29 / 12.50 / 19.22 /
// 24.17 s). TOTAL stays 1040 = 34.67 s so the
// render splits into exactly 20 windows of 52
// frames — the 20-parallel rule, 29 Nov 2026.
// (The VO ends ~6.7 s before the render ends;
// the closing shot holds on the celebrating
// crowd over the music.)
export const L: number[] = [2, 249, 375, 577, 725, 1040];
export const TOTAL = L[5];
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
// Every camera looks roughly along -Z. Five
// village clearings along X: A the jump plaza
// (0), B the stone close-up (-30), C the war
// flashback (+30), D the training ground
// (+60), E the celebration (+90).
// Each set: THE STONE TOWER at (cx, z -12) —
// stacked stone boxes, 2.0 m tall, the top
// slab only ~0.5 m deep (the real top is
// 40 cm thick), front face at z -11.75. The
// TAKEOFF STONE sits at (cx + 0.9, z -9.2).
// The JUMPER crosses along X at z -11.4, half
// a metre in front of the tower face, feet
// peaking at y 2.5 — on screen he clears the
// 2.0 m top with room to spare. The trio +
// crowd stand on the plaza at z -7.4..-6.6,
// NEVER inside the tower volume (x ±1.1,
// z -12.6..-11.7, y 0..2.0) and never on the
// jump plane z -11.4 while the hero flies.
// Traditional houses (Omo Hada + the big Omo
// Sebua) line the back at z -26..-32; green
// hills behind at z -55..-70; palms at the
// set edges only.
// Portrait half-FOV is only ~14-16 deg at the
// actor plane, so the actors stay within
// |x| <= 1.4 of the plaza axis and the CROWD
// stays within |x| <= 3.4 — checked PER SHOT
// against that shot's camera.
// AURORA v1 LESSON (3 Des 2026): characters
// must be WHOLE in frame AND clear of the
// subtitle zone (~y 1750-1900 in 1080x1920).
// Every camera below keeps standing feet
// ~250+ px above the subtitle zone for the
// FULL shot: look y lowered, fov widened,
// dolly weakened. (Camera math per shot is
// in the camAt comments.)
export const GROUND_Y = 0;
export const TOWER_Z = -12;
export const TOWER_TOP = 2.0;
export const JUMP_Z = -11.4;
export const SET_CXS = [0, -30, 30, 60, 90];

// Actor spots on the plaza, per set (y =
// GROUND_Y; cast adds its idle bob): the
// ELDER at the far side, the HERO mid (when
// he is not flying), the FRIEND near camera.
const plazaSpots = (cx: number) => ({
  elder: [cx - 1.25, GROUND_Y, -7.3] as V3,
  hero: [cx + 0.02, GROUND_Y, -7.0] as V3,
  friend: [cx + 1.3, GROUND_Y, -6.7] as V3,
});
export const A_PLAZA = plazaSpots(0);
export const B_PLAZA = plazaSpots(-30);
export const C_PLAZA = plazaSpots(30);
export const D_PLAZA = plazaSpots(60);
export const E_PLAZA = plazaSpots(90);

// Per-shot spots, [x off set centre, z].
// The HERO flies in shots 1, 3 and 5 — cast.ts
// drives him along JUMP_PATHS there and these
// spots are only his fallback / landing marks.
// Shot 2: he stands at the tower's left side
// (z -11.2) measuring the top slab. Shot 4:
// he watches the kids train, right side.
export const HERO_SPOTS: [number, number][] = [
  [0.02, -7.0], [-1.55, -11.2], [0.02, -7.0],
  [2.4, -7.0], [0.02, -7.0],
];
export const ELDER_SPOTS: [number, number][] = [
  [-1.25, -7.3], [-2.6, -10.6], [-2.8, -8.0],
  [-1.6, -7.3], [-1.25, -7.3],
];
// The FELLOW WARRIOR / second jumper's spot
// per shot (the GUIDE slot of the scaffold).
export const GUIDE_SPOTS: [number, number][] = [
  [3.2, -7.2], [-3.1, -7.0], [1.9, -8.2],
  [-3.0, -7.0], [2.6, -7.0],
];
// The CHIEF's spot per shot (the HIKER slot
// of the scaffold): staff in hand, watching.
export const HIKER_SPOTS: [number, number][] = [
  [-3.1, -7.0], [3.0, -7.2], [-1.9, -8.2],
  [-3.2, -7.2], [-2.6, -7.0],
];
// The FRIEND's spot per shot: [x off set
// centre, z]. Shot 2: at the tower's right
// side with the hero, staring at the thin
// top. Shot 4: cheering the kids, right side.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.7], [1.75, -11.2], [2.6, -8.0],
  [3.3, -6.7], [1.3, -6.7],
];

// Background crowd per shot:
// [x off set centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who.
// They stand ON THE PLAZA (|x| <= 3.4,
// z -7.4..-6.6) and cheer / wave the whole
// shot (their wave phase is driven by
// cast.ts).
// ALL 5-tuples: [ox, oz, sc, vi, tag?]
// — destructure FIVE elements, never four
// (the Bengkala lesson: a short destructure
// feeds the scale into `vi` and crashes on
// CROWD[0.8]).
export type KidSpot = [number, number, number, number, string?];
export const HOOK_A: KidSpot[] = [
  [-2.6, -7.4, 0.8, 0], [2.6, -7.4, 0.8, 1], [-2.0, -6.6, 0.8, 2], [2.2, -6.6, 0.8, 3],
  [-3.4, -7.4, 0.8, 4], [3.4, -7.4, 0.8, 5],
];
export const MEASURE_B: KidSpot[] = [
  [-2.9, -7.2, 0.8, 6], [2.9, -7.2, 0.8, 7], [-2.2, -6.6, 0.8, 8], [2.4, -6.6, 0.8, 9],
];
export const WAR_C: KidSpot[] = [
  [-2.8, -8.4, 0.8, 10], [2.8, -8.4, 0.8, 11], [-2.2, -7.6, 0.8, 12], [2.3, -7.6, 0.8, 13],
];
export const TRAIN_D: KidSpot[] = [
  [-3.2, -7.4, 0.8, 3], [3.3, -7.4, 0.8, 5], [-2.5, -6.6, 0.8, 7],
];
export const CELEB_E: KidSpot[] = [
  [-2.6, -7.4, 0.8, 11], [2.6, -7.4, 0.8, 12], [-3.4, -7.4, 0.8, 8], [3.4, -7.4, 0.8, 5],
  [-1.8, -6.6, 0.8, 0], [1.9, -6.6, 0.8, 2],
];

// ---------------- the jump ----------------
// One jump arc: the hero crosses x0 -> x1 at
// JUMP_Z, feet following a parabola that
// peaks at `peak` (2.5 m — half a metre over
// the tower top). t0/t1 are SHOT-LOCAL
// frames. cast.ts reads this for shots 1, 3
// and 5; outside the listed air windows the
// hero runs, lands or celebrates (also
// driven by cast.ts).
export type JumpSeg = { t0: number; t1: number; x0: number; x1: number; peak: number };
export const JUMPS: Record<number, JumpSeg[]> = {
  // shot 1: airborne ALREADY at frame 0
  // (the arc starts 15 frames before the
  // shot), lands, jogs back, jumps again
  1: [
    { t0: -15, t1: 55, x0: -2.6, x1: 2.2, peak: 2.5 },
    { t0: 165, t1: 235, x0: -2.6, x1: 2.2, peak: 2.5 },
  ],
  // shot 3: the war leap over the fort wall
  3: [{ t0: 95, t1: 160, x0: -2.6, x1: 2.2, peak: 2.5 }],
  // shot 5: two celebration jumps
  5: [
    { t0: 25, t1: 90, x0: -2.6, x1: 2.2, peak: 2.5 },
    { t0: 200, t1: 265, x0: -2.6, x1: 2.2, peak: 2.5 },
  ],
};
export const jumpAt = (segs: JumpSeg[], lf: number): { x: number; y: number; u: number } | null => {
  for (const s of segs) {
    if (lf >= s.t0 && lf <= s.t1) {
      const u = (lf - s.t0) / (s.t1 - s.t0);
      return { x: s.x0 + (s.x1 - s.x0) * u, y: s.peak * 4 * u * (1 - u), u };
    }
  }
  return null;
};

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for all five shots — a bright village
// day under a blue sky. The day preset
// (az 150 / el 34) is a warm FRONT key, so
// the characters stay bright and readable.
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
// RINJANI v2 FIX (3 Des 2026): NO crossfade
// into a shot of a very different scale —
// the 8-frame dissolve made the incoming
// layer semi-transparent (CSS opacity on a
// full 3D render) so geometry read as GLASS.
// Dissolve ONLY between similar-framing shots
// (3->4 both wide village, 4->5 both wide);
// hard cuts into shot 2 (the close-up) and
// shot 3 (the flashback re-hook).
const XFADE: Record<number, number> = { 4: 8, 5: 10 };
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
    case 1: // HOOK: the JUMPER mid-air over
      // the 2 m stone tower — the tower centre
      // frame, the hero crossing it at z -11.4,
      // the trio + crowd cheering on the plaza
      // below, houses + hills behind.
      // FOV math: look elev -3.3 deg, fov 58
      // (half 29) -> bottom edge -32.3 deg;
      // standing feet (z -7, cam y 3.4) sit at
      // -12.4 deg abs, ~19.9 deg above the
      // bottom edge -> feet ~y 1258, clear of
      // the subtitle zone (top ~y 1682) by
      // 400+ px. The jumper's peak head
      // (y ~4.7 at z -11.4) stays under the
      // top edge.
      return full(dolly([0.4, 3.4, 8.5], [0, 2.2, -12], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE STONE TOP (close-up): the
      // hero + friend beside the tower at
      // z -11.2, the hero's hand spanning the
      // thin top slab, the tower looming over
      // them. Camera close at z -3.4.
      // FOV math: look elev -5.8 deg, fov 56
      // -> bottom edge -33.8 deg; feet (z -11.2,
      // cam y 2.6) at -18.2 deg abs, ~15.6 deg
      // above the bottom edge -> feet ~y 1385,
      // clear of the subtitle zone by ~300 px.
      return full(dolly([-29.1, 2.6, -3.4], [-29.9, 1.7, -12.2], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE WAR FLASHBACK (re-hook):
      // the fort wall + sharpened bamboo, the
      // young warrior running and leaping it,
      // fellow warriors watching. Same wide
      // framing family as shot 1.
      // Feet math as shot 1 -> ~y 1258, clear.
      return full(dolly([30.4, 3.4, 8.5], [30, 2.2, -13], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 4: // THE TRAINING LADDER: kids on the
      // rope + the low stack at the training
      // ground, the big tower looming behind
      // at z -17, the hero watching them.
      // FOV math: look elev -3.8 deg, fov 56
      // -> bottom edge -31.8 deg; feet (z -7,
      // cam y 3.0) at -11.3 deg abs -> feet
      // ~y 1280, clear of the subtitle zone.
      return full(dolly([60.3, 3.0, 8.0], [60, 1.9, -11], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 5: // THE CELEBRATION PUNCHLINE: the
      // hero jumping again over the tower,
      // the whole village cheering as the
      // camera pulls back and up over the
      // plaza. Feet stay on the shot-1 line
      // (~y 1258) and rise as the camera pulls
      // back — always clear of the subtitles.
      return full({
        pos: mix3([90.2, 3.6, 8.5], [90.2, 6.5, 16.5], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([90.2, 2.1, -12], [90.2, 1.8, -13], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 6 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
