// Timeline of the JOMON SUGI short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// JOMON SUGI — PULAU YAKUSHIMA, JEPANG:
// a giant cedar estimated 2,000–7,200 years
// old (never stated as a flat 7,000 — the
// range IS the honest fact), 25.3 m tall,
// trunk circumference 16.4 m, the largest
// conifer in Japan. Named after the Jomon
// period. Visitors may only look from an
// observation deck 15 m away — touching is
// forbidden. The round trip hike takes
// 9–10 hours.
// Tone: BRIGHT day — blue sky, layered
// clouds, mossy primeval forest, sun rays
// through the canopy, warm front key
// (day az 150 / el 34) so the characters
// stay bright and readable.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT CEDAR trunk towering out of the
// top of the frame, the hero already at its
// base pointing up in awe, leaves + mist
// ALREADY moving from frame 0.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (81 words, VO
// 26.00 s: starts 0.06 / 8.65 / 13.49 / 17.17 /
// 21.54 s). TOTAL stays 1040 = 34.67 s so the
// render splits into exactly 20 windows of 52
// frames — the 20-parallel rule, 29 Nov 2026.
// (The VO ends ~7 s before the render ends;
// the closing shot holds on the waving crowd
// over the music.)
export const L: number[] = [2, 259, 405, 515, 646, 1040];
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
// forest clearings along X: A the tree hook
// (0), B the trail walk (-30), C the girth
// (+30), D the panorama (+60), E the farewell
// (+90).
// Each set: THE GIANT CEDAR at (cx, z -20) —
// trunk radius 2.6 m (16.4 m circumference),
// 25 m tall, canopy to ~29 m. The OBSERVATION
// DECK is a thin wooden platform at y 0.02
// (z -9..-3) — the trio always stand ON the
// deck / forest floor at y=0, NEVER in the air
// (the Bromo lesson: no floating hats). The
// trio stand at z -7.3..-6.7, a full 10 m in
// front of the trunk face (z -17.4) — the hero
// can NEVER be swallowed by the trunk. In shot
// 3 the trio gather at the trunk base
// (z -16.5), 0.9 m in front of the trunk face.
// Mossy forest floor everywhere; smaller
// cedars + ferns at the set EDGES only, never
// in the trio corridor; Yakushima mountains
// behind at z -35..-50.
// Portrait half-FOV is only ~14-16 deg, so
// the actors stay within |x| <= 1.4 of the
// plaza axis and the CROWD stays within
// |x| <= 3.4 — checked PER SHOT against that
// shot's camera (an |x| limit alone is not
// enough when a shot's camera is wider than
// assumed).
// AURORA v1 LESSON (3 Des 2026): characters
// must be WHOLE in frame AND clear of the
// subtitle zone (~y 1750-1900 in 1080x1920).
// Every camera below keeps feet ~150 px above
// the subtitle zone for the FULL shot: look
// y lowered, fov widened, dolly weakened.
// (Camera math per shot is in the camAt
// comments — elevation of the look dir vs
// the bottom frame edge, feet angle above it.)
export const GROUND_Y = 0;
export const DECK_Z = -6;
export const TREE_Z = -20;
export const TREE_R = 2.6;
export const TREE_H = 25;
export const SET_CXS = [0, -30, 30, 60, 90];

// Actor spots on the deck, per set (y =
// GROUND_Y; cast adds its idle bob): the
// EXPLORER at the far side, the HERO mid,
// the FRIEND near the camera.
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

// Per-shot z for the HERO and the EXPLORER:
// shot 3 gathers both at the trunk base
// (z -16.5, 0.9 m in front of the trunk face
// at z -17.4); other shots stay on the deck.
export const HERO_SPOTS: [number, number][] = [
  [0.02, -7.0], [0.02, -7.0], [0.02, -16.5],
  [0.02, -7.0], [0.02, -7.0],
];
export const ELDER_SPOTS: [number, number][] = [
  [-1.25, -7.3], [-1.25, -7.3], [-1.25, -16.5],
  [-1.25, -7.3], [-1.25, -7.3],
];

// The GUIDE's spot per shot: [x off set
// centre, z]. Shot 2 walks the trail with the
// group; shot 5 waves at the farewell;
// other shots park him out of the corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -7.0], [-2.0, -7.2], [0, -7.0],
  [2.4, -6.8], [2.4, -7.0],
];
// The EXPLORER's spot per shot: [x off set centre, z].
// Shot 4 stands him RIGHT of the hero ([2.6,
// -6.8]) — NOT at the hero's spot (the
// situ-gunung latent bug: HIKER_SPOTS[3] was
// [0, -7.0], exactly the hero's spot, so two
// sprites overlapped). Shot 5 waves at the
// farewell; other shots park him out of the
// corridor.
export const HIKER_SPOTS: [number, number][] = [
  [0, -7.0], [0, -7.0], [-2.6, -16.5],
  [2.6, -6.8], [-2.4, -7.0],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.7] (near camera, right of hero).
// Shot 3 parks her LEFT of the hero at the
// trunk base ([-2.2, -16.5]) so the shot-3
// camera keeps her in frame beside the trunk.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.7], [1.3, -6.7], [-2.2, -16.5],
  [1.3, -6.7], [1.3, -6.7],
];

// Background crowd per shot:
// [x off set centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand ON THE DECK (|x| <= 3.4, z -7.4..-6.6)
// and wave / cheer the whole shot (their wave
// phase is driven by cast.ts).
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
export const TRAIL_B: KidSpot[] = [
  [-2.8, -7.4, 0.8, 1], [2.8, -7.4, 0.8, 4], [-2.4, -6.6, 0.8, 6], [2.6, -7.2, 0.8, 2],
];
export const VILLAGE_C: KidSpot[] = [
  [-2.6, -7.0, 0.8, 8], [-1.9, -7.4, 0.8, 0], [1.9, -7.4, 0.8, 4], [2.6, -7.4, 0.8, 5],
];
export const SKY_D: KidSpot[] = [
  [-2.8, -7.4, 1, 2], [2.8, -7.4, 1, 1], [-2.2, -7.0, 0.8, 6], [2.4, -7.0, 0.8, 7],
];
export const FAREWELL_E: KidSpot[] = [
  [-2.6, -7.4, 0.8, 11], [2.6, -7.4, 0.8, 12], [-3.4, -7.4, 0.8, 8], [3.4, -7.4, 0.8, 5],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for all five shots — a bright primeval
// forest under a blue sky. The day preset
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
// full 3D render) so geometry read as GLASS,
// and finalize's temporal atadenoise then
// smeared the old shot for ~13 more frames.
// Dissolve ONLY between similar-framing shots
// (1->2 side-on trail, 4->5 wide); hard cuts
// into shot 3 (the trunk close-up) and
// shot 4 (the panorama).
const XFADE: Record<number, number> = { 2: 8, 5: 10 };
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
    case 1: // HOOK: the GIANT CEDAR towering
      // out of the top of the frame — the
      // colossal trunk + canopy, the trio tiny
      // at its base pointing up in awe, leaves
      // + mist already moving from frame 0.
      // FOV math: look elev 5 deg, fov 62
      // (half 31) -> bottom edge -26 deg; hero
      // feet (z -7, cam y 5) sit at -13.4 deg,
      // ~12.6 deg above the bottom edge -> feet
      // ~y 1517, clear of the subtitle zone
      // (top ~y 1682). Trunk top (y 25) at
      // 30.5 deg vs top edge 36 deg — fits.
      return full(dolly([0.5, 5.0, 14.0], [0.3, 8.0, -20], Math.exp(-0.00015 * lf), { fov: 62 }));
    case 2: // THE TRAIL WALK: on the mossy
      // forest trail, the trio walking toward
      // the tree with the guide, ferns + small
      // cedars + mist around them, sun rays
      // through the canopy; slow push-in.
      // FOV math: look elev 3.4 deg, fov 56
      // -> bottom edge -24.6 deg; feet at
      // -12.3 deg -> ~y 1526, clear.
      return full(dolly([-31.5, 3.5, 9.0], [-30, 5.0, -16], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE GIRTH (re-hook): close on the
      // trunk — the hero arms spread trying to
      // hug the 16.4 m circumference, the
      // friend measuring with her hands, the
      // trunk filling the frame behind them.
      // FOV math: camera z -6, 10.5 m from the
      // trio at the trunk base; look elev 4.1
      // deg, fov 62 -> bottom edge -26.9 deg;
      // feet at -15.9 deg -> ~y 1568, clear.
      // Trunk (5.2 m wide at 14 m) spans ~57%
      // of the frame width.
      return full(dolly([30.5, 3.0, -6.0], [30, 4.0, -20], Math.exp(-0.00015 * lf), { fov: 62 }));
    case 4: // THE PANORAMA: pulled far back,
      // the whole tree at once — trunk + canopy
      // towering over the Yakushima forest, the
      // observation deck + tiny trio below,
      // mountains behind; gentle drift.
      // FOV math: look elev -12.3 deg, fov 52
      // -> bottom edge -38.3 deg; feet at
      // -25.4 deg -> ~y 1507, clear. Canopy
      // top (y 29) at 13.4 deg vs top edge
      // 13.7 deg — just fits.
      return full(dolly([60.2, 18.0, 26.0], [60, 8.0, -20], Math.exp(-0.0002 * lf), { fov: 52 }));
    case 5: // THE FAREWELL PUNCHLINE: the trio
      // and the crowd waving from the
      // observation deck as the camera pulls
      // back and up over the forest. Feet sit
      // higher than in situ-gunung (deck z -7
      // is farther from the camera) so the
      // verified-clean situ-gunung framing
      // carries over with extra margin.
      return full({
        pos: mix3([90.2, 4.5, 9.0], [90.2, 7.0, 17.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([90.2, 6.0, -16], [90.2, 5.0, -18], smooth(clamp01((u - 0.2) / 0.7))),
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
