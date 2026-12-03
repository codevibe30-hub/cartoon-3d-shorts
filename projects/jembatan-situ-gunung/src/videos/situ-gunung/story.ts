// Timeline of the SITU GUNUNG short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// SITU GUNUNG — JEMBATAN GANTUNG SUKABUMI:
// a 243-metre suspension bridge over a green
// forest valley in Taman Nasional Gede
// Pangrango — built in 2017 as a shortcut to
// the Curug Sawer waterfall, opened March
// 2019, and now the bridge itself is the
// main attraction. Visitors cross on wooden
// planks with a safety belt, a green ravine
// more than a hundred metres below, the wind
// swaying the bridge under their feet.
// Tone: BRIGHT day — blue sky, layered
// clouds, green forest valley, warm front key
// (day az 150 / el 34) so the characters
// stay bright and readable.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT SUSPENSION BRIDGE spanning the
// green valley, deck planks + steel cables +
// towers, the hero already ON the deck
// pointing along it in awe, the bridge
// ALREADY swaying from frame 0.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (67 words, VO
// 22.67 s: starts 0.06 / 7.19 / 10.74 / 14.50 /
// 21.99 s). TOTAL stays 1040 = 34.67 s so the
// render splits into exactly 20 windows of 52
// frames — the 20-parallel rule, 29 Nov 2026.
// (The VO ends ~12 s before the render ends;
// the closing shot holds on the waving crowd
// over the music.)
export const L: number[] = [2, 216, 322, 435, 660, 1040];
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
// bridge sets along X: A the bridge hook (0),
// B the deck walk (-30), C the drop (+30), D
// the panorama (+60), E the farewell (+90).
// Each set: THE BRIDGE DECK at y=0 — wooden
// planks along X at z -7 (deck width 1.2 m,
// z -7.6..-6.4), steel cables + two towers
// rising above it; the VALLEY far below at
// y -30 (green forest canopy + a river
// ribbon), forested hills (Gede Pangrango)
// behind at z -35..-50, cliff platforms
// anchoring both ends of the bridge at
// x +/-15. The trio always stand ON THE DECK
// at z -7.3..-6.7 — NEVER off the planks
// (the Bromo lesson: no floating hats; the
// deck is only 1.2 m wide, so every z in
// this file must sit inside -7.6..-6.4).
// Portrait half-FOV is only ~14-16 deg, so
// the actors stay within |x| <= 1.4 of the
// plaza axis and the CROWD stays within
// |x| <= 3.4 on the deck — checked PER SHOT
// against that shot's camera (an |x| limit
// alone is not enough when a shot's camera
// is wider than assumed).
// AURORA v1 LESSON (3 Des 2026): characters
// must be WHOLE in frame AND clear of the
// subtitle zone (~y 1750-1900 in 1080x1920).
// Every camera below keeps feet ~150 px above
// the subtitle zone for the FULL shot: look
// y lowered, fov widened, dolly weakened.
export const GROUND_Y = 0;
export const DECK_Z = -7;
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

// The GUIDE's spot per shot: [x off set
// centre, z]. Shot 2 walks the deck with the
// group; shot 5 waves at the farewell;
// other shots park him out of the corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -7.0], [-2.0, -7.2], [0, -7.0],
  [2.4, -6.8], [2.4, -7.0],
];
// The EXPLORER's spot per shot: [x off set centre, z].
// Shot 3 points down at the valley; shot 5
// waves at the farewell; other shots park
// him out of the corridor.
export const HIKER_SPOTS: [number, number][] = [
  [0, -7.0], [0, -7.0], [-2.6, -7.4],
  [0, -7.0], [-2.4, -7.0],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.7] (near camera, right of hero).
// Shot 3 parks him LEFT of the hero ([-2.2, -7.4])
// so the shot-3 camera keeps him in frame.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.7], [1.3, -6.7], [-2.2, -7.4],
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
// Day for all five shots — a bright forest
// valley under a blue sky. The day preset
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
// (1->2 side-on deck, 4->5 wide); hard cuts
// into shot 3 (the drop, looking down) and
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
    case 1: // HOOK: the GIANT SUSPENSION BRIDGE
      // spanning the green valley — deck
      // planks + steel cables + towers filling
      // the frame, the trio ALREADY on the deck
      // pointing along it in awe, the forest
      // valley + river far below, the bridge
      // ALREADY swaying from frame 0.
      // AURORA v2 camera lesson: a steep upward
      // look puts feet below the bottom edge
      // and the subtitle on faces — look y
      // lowered to 6, fov widened to 58, dolly
      // weakened so the whole trio stays in
      // frame with feet clear of the subtitle
      // zone (~y 1730+) for the full shot;
      // the tower tops still fit inside the
      // top edge.
      return full(dolly([0.5, 2.0, 8.0], [0.3, 6.0, -20], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE DECK WALK: on the bridge deck,
      // the trio walking the planks with the
      // guide, the cables overhead, the green
      // valley + Curug Sawer waterfall below;
      // slow push-in.
      // AURORA v2 camera lesson: a strong dolly
      // drags feet into the subtitle zone by
      // shot end — weakened to -0.00015, look
      // y 6, fov 56, feet stay above the
      // subtitle zone for the whole shot.
      return full(dolly([-31.5, 3.5, 9.0], [-30, 6.0, -16], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE DROP (re-hook): the camera
      // looks DOWN over the deck edge — the
      // green ravine a hundred metres below,
      // the river ribbon at the bottom, the
      // hero ducking and gripping the cable,
      // the friend pointing down; slow push-in.
      // Look y is BELOW the deck (y -2) so the
      // valley fills the frame; the trio's
      // feet stay in frame because the camera
      // sits high (y 5) and the fov is wide
      // (60) — faces sit ~150 px above the
      // subtitle zone.
      return full(dolly([30.5, 5.0, 8.5], [30, -2.0, -20], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 4: // THE PANORAMA: pulled back, the
      // whole bridge at once — deck + towers +
      // cables spanning the valley, forested
      // hills behind, the trio small on the
      // deck; gentle drift.
      // AURORA v2 camera lesson: a high camera
      // with a close z puts the tiny trio at
      // the bottom edge under the subtitle —
      // pulled back to z 18, look y 2, so the
      // trio sits ~150 px above the subtitle
      // zone while the bridge + hills stay in
      // frame.
      return full(dolly([60.2, 14.0, 18.0], [60, 2.0, -20], Math.exp(-0.0002 * lf), { fov: 50 }));
    case 5: // THE FAREWELL PUNCHLINE: the trio
      // and the crowd waving from the far end
      // of the bridge as the camera pulls back
      // and up over the whole valley.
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
