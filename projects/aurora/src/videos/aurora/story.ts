// Timeline of the AURORA short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// AURORA — LANGIT NORWEGIA MENARI HIJAU:
// over Tromso, Norway, the aurora borealis —
// charged particles from the sun slamming
// into oxygen 100 km up until it glows green,
// nitrogen adding purple-blue fringes below,
// and solar storms pushing the curtain down
// to tropical latitudes. Tromso sits under
// the auroral oval, so the lights appear
// almost every winter night.
// Tone: BRIGHT night — deep blue night sky
// full of stars, the green aurora curtain
// dancing, snow sparkling, warm front key
// (night az 150 / el 32) so the characters
// stay bright and readable, never dark.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT GREEN AURORA CURTAIN dancing
// across the whole night sky, the hero
// pointing up at it in awe from the snow.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (85 words, VO
// 30.13 s: starts 0.06 / 7.99 / 15.45 / 22.97 /
// 27.14 s). TOTAL stays 1040 = 34.67 s so the
// render splits into exactly 20 windows of 52
// frames — the 20-parallel rule, 29 Nov 2026.
// (The VO ends ~4.5 s before the render ends;
// the closing shot holds on the waving aurora
// crowd over the music.)
export const L: number[] = [2, 240, 464, 689, 814, 1040];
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
// Tromso sets along X: A the aurora hook (0),
// B the snow ridge walk (-30), C the solar
// storm (+30), D the sky panorama (+60), E
// the farewell (+90).
// Each set: SNOW ground at y=0 (white-blue
// snow + sparkle, z +9 to -9), the FJORD far
// behind at z -20 (a flat dark-blue ellipse,
// radii 10.5 x 7 — flat water, NEVER a volume
// a character can stand inside), the AURORA
// CURTAINS high in the sky (z -28 / -38 /
// -50, y 10..30 — light ribbons, never a
// solid volume), and SNOWY MOUNTAINS far
// behind at z -32 (dark ridge cones with
// white caps, base r 8, height 13).
// The trio always stand on the snow at z
// -6..-8.15, 4.8+ m from the fjord edge and
// far below the aurora — they can NEVER be
// inside a mountain or the water (the Bromo
// lesson: no floating hats). Pines + boulders
// at the set edges.
// Portrait half-FOV is only ~14-16 deg, so
// the actors stay within |x| <= 1.4 of the
// plaza axis and the CROWD stays within
// |x| <= 2.8 near (z -6..-9) or |x| <= 3.6
// far (z <= -10.5) — TIGHTENED after three
// episodes of edge-clipped crowd: the crowd is
// checked PER SHOT against that shot's camera
// (an |x| limit alone is not enough when a
// shot's camera is wider than assumed).
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90];

// Actor spots on the snow, per set (y =
// GROUND_Y; cast adds its idle bob): the
// EXPLORER at the far side, the HERO mid,
// the FRIEND near the camera.
const plazaSpots = (cx: number) => ({
  elder: [cx - 1.25, GROUND_Y, -8.15] as V3,
  hero: [cx + 0.02, GROUND_Y, -7.0] as V3,
  friend: [cx + 1.3, GROUND_Y, -6.0] as V3,
});
export const A_PLAZA = plazaSpots(0);
export const B_PLAZA = plazaSpots(-30);
export const C_PLAZA = plazaSpots(30);
export const D_PLAZA = plazaSpots(60);
export const E_PLAZA = plazaSpots(90);

// The GUIDE's spot per shot: [x off set
// centre, z]. Shot 2 walks the snow ridge
// with the group; shot 5 waves at the aurora;
// other shots park him out of the corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -8.0], [-2.0, -7.2], [0, -8.0],
  [2.4, -6.8], [2.4, -8.0],
];
// The EXPLORER's spot per shot: [x off set centre, z].
// Shot 3 points at the storm in the sky;
// shot 5 waves at the aurora; other shots
// park him out of the corridor.
export const HIKER_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [-2.6, -7.6],
  [0, -8.0], [-2.4, -8.0],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.0] (near camera, right of hero).
// Shot 3 parks him LEFT of the hero ([-2.2, -7.5])
// so the shot-3 camera keeps him in frame.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.0], [1.3, -6.0], [-2.2, -7.5],
  [1.3, -6.0], [1.3, -6.0],
];

// Background crowd per shot:
// [x off set centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer the whole
// shot (their wave phase is driven by cast.ts).
// ALL 5-tuples: [ox, oz, sc, vi, tag?]
// — destructure FIVE elements, never four
// (the Bengkala lesson: a short destructure
// feeds the scale into `vi` and crashes on
// CROWD[0.8]).
export type KidSpot = [number, number, number, number, string?];
export const HOOK_A: KidSpot[] = [
  [-2.6, -8.6, 0.8, 0], [2.6, -8.4, 0.8, 1], [-2.0, -6.5, 0.8, 2], [2.2, -6.2, 0.8, 3],
  [-3.4, -10.5, 0.8, 4], [3.4, -10.8, 0.8, 5],
];
export const TRAIL_B: KidSpot[] = [
  [-2.8, -8.6, 0.8, 1], [2.8, -8.4, 0.8, 4], [-2.4, -6.0, 0.8, 6], [2.6, -7.5, 0.8, 2],
];
export const VILLAGE_C: KidSpot[] = [
  [-2.6, -7.0, 0.8, 8], [-1.9, -8.6, 0.8, 0], [1.9, -8.6, 0.8, 4], [2.6, -8.4, 0.8, 5],
];
export const SKY_D: KidSpot[] = [
  [-2.8, -8.6, 1, 2], [2.8, -8.6, 1, 1], [-2.2, -7.0, 0.8, 6], [2.4, -7.2, 0.8, 7],
];
export const FAREWELL_E: KidSpot[] = [
  [-2.6, -8.6, 0.8, 11], [2.6, -8.6, 0.8, 12], [-3.4, -10.5, 0.8, 8], [3.4, -10.5, 0.8, 5],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Night for all five shots — the aurora
// only shows in the dark. The night preset
// (az 150 / el 32) is a cool FRONT key, so
// the characters stay bright and readable.
const LIGHTS_OF_SHOT: Light[] = ["night", "night", "night", "night", "night"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
// RINJANI v2 FIX (3 Des 2026): NO crossfade into shot 4.
// The 8-frame dissolve made the incoming layer semi-transparent
// (CSS opacity on a full 3D render) so the Rinjani cone read as
// GLASS for frames 514-521 — and finalize's temporal atadenoise
// then smeared the old shot for ~13 more frames (522-534). A hard
// cut is the only clean transition when the two shots differ this
// much in scale. XFADE[4] removed; all other shot transitions
// keep their dissolve. Same for AURORA: shot 4 is the very high
// sky panorama, a different scale from shot 3.
const XFADE: Record<number, number> = { 2: 8, 3: 8, 5: 10 };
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
    case 1: // HOOK: the GIANT GREEN AURORA
      // CURTAIN dancing across the whole night
      // sky — low camera looking UP, the
      // curtain already rippling from frame 0,
      // the trio on the snow below pointing up
      // in awe, the fjord and mountains behind.
      // AURORA v2 FIX (3 Des 2026): v1 looked
      // up so steeply (look y 14, fov 55) that
      // the characters' feet sat BELOW the
      // bottom edge — frame 0 showed heads +
      // shoulders only, and the subtitle sat on
      // their faces. Lowered the look to y 8,
      // widened fov to 58 and weakened the
      // dolly push-in so the whole trio stays
      // in frame with feet clear of the
      // subtitle zone (~y 1730+) for the full
      // shot; the aurora top (y 30, z -28)
      // still fits inside the top edge.
      return full(dolly([0.5, 2.0, 8.0], [0.3, 8.0, -20], Math.exp(-0.00015 * lf), { fov: 58 }));
    case 2: // THE SNOW RIDGE: on the snowy
      // ridge, the trio walking the trail with
      // the guide, the green aurora rippling
      // above them, the fjord behind; slow
      // push-in.
      // AURORA v2 FIX ROUND 2 (3 Des 2026):
      // v1's strong dolly (exp -0.0004) dragged
      // the camera forward through the shot, so
      // the trio's feet sank into the subtitle
      // zone — frame 260 was still OK (subtitle
      // only touched the foot shadow) but by
      // frame 440 the "tiap malam" subtitle
      // covered their legs. Weakened the dolly
      // to -0.00015, lowered the look to y 7
      // and widened fov to 56 so feet stay
      // above the subtitle zone for the whole
      // shot; the aurora top still grazes the
      // top edge.
      return full(dolly([-31.5, 3.5, 9.0], [-30, 7.0, -16], Math.exp(-0.00015 * lf), { fov: 56 }));
    case 3: // THE SOLAR STORM (re-hook): the
      // aurora curtain flares — red tops
      // appear, the curtain drops lower and
      // brighter — the hero ducking, the friend
      // pointing at the sky, the explorer
      // pointing up; slow push-in.
      // AURORA v2 FIX (3 Des 2026): v1's steep
      // upward look (look y 10, camera y 3)
      // put the DUCKING hero's face at the very
      // bottom edge, so the "tirai hijau"
      // subtitle covered his face at ~frame 520
      // and the trio's feet were cut. Raised
      // the camera and pulled it back, lowered
      // the look to y 7, widened fov to 60 and
      // weakened the dolly so faces sit ~150 px
      // above the subtitle zone and feet stay
      // in frame; the aurora red tops still
      // graze the top edge at shot end.
      return full(dolly([30.5, 4.0, 8.5], [30, 7.0, -20], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 4: // THE SKY PANORAMA: very high
      // camera, the whole sky at once — the
      // aurora corona overhead, purple-blue
      // fringes below, the snowy ridge and the
      // trio small below; gentle drift.
      // AURORA v2 FIX (3 Des 2026): v1's high
      // camera at z 12 with look y 8 put the
      // tiny trio at the very bottom edge, so
      // the "neon raksasa" subtitle covered
      // them at ~frame 780. Pulled the camera
      // back to z 18 and lowered the look to
      // y 4, so the trio sits ~150 px above
      // the subtitle zone while the aurora body
      // stays in frame.
      return full(dolly([60.2, 30.0, 18.0], [60, 4.0, -20], Math.exp(-0.0002 * lf), { fov: 50 }));
    case 5: // THE FAREWELL PUNCHLINE: the
      // aurora dancing over the snow, the trio
      // and the crowd waving from the ridge as
      // the camera pulls back and up over the
      // whole scene.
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
