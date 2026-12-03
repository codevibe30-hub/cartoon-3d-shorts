// Timeline of the CENTRALIA short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// CENTRALIA — THE TOWN BURNING UNDERGROUND:
// in Centralia, Pennsylvania, a coal-seam fire
// has burned under the town since 27 May 1962 —
// started by a trash fire at the landfill that
// found the anthracite below — and it may burn
// for 250 more years. Streets cracked, toxic
// smoke seeps from the ground, and of 1,100
// residents only five remained by 2020. In
// 1981 the ground opened under 12-year-old
// Todd Domboski — a 150-foot hole. Congress
// spent $42 million moving the people out.
// Tone: bright day, warm FRONT sun, the orange
// glow of the fire under a blue sky.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT cracked street with smoke pouring out
// and orange-glowing cracks, the hero pointing
// at it in shock while residents walk past.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (89 words).
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~6 s before the render ends; the closing
// shot holds on the waving crowd.)
export const L: number[] = [2, 126, 217, 325, 447, 598, 734, 845, 1040];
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
// Every camera looks roughly along -Z. Seven
// Centralia sets along X: A the cracked smoking
// street with the glowing crack (0), B the 1962
// landfill fire (-30), C the fire spreading —
// glowing cracks + smoke vents (+30), D the
// abandoned street with empty boarded houses
// (+60), E the 1981 sinkhole (+90), F the
// golden-evening evacuation — moving truck +
// demolished house + ROUTE 61 sign (+120), G
// the wide sunset closing over the empty town
// grid (+150).
// Each set: an asphalt street ground at y=0
// (x within ±6.5 of the centre), layered
// trees + street lamps, and the trio walking
// mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no sign, truck, house or
// sinkhole fence stands between a camera and
// its actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the sign, the truck and the houses are full
// 3D volumes — never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// ELDER at the far side, the HERO mid-clearing,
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
export const F_PLAZA = plazaSpots(120);
export const G_PLAZA = plazaSpots(150);

// The FIREMAN's spot per shot: [x off set
// centre, z]. Shot 2 uses him (working the
// landfill fire); shot 6 loads the moving
// truck; shot 7 waves in the closing; other
// shots park him out of the corridor.
export const MINER_SPOTS: [number, number][] = [
  [0, -8.0], [-2.0, -9.2], [0, -8.0],
  [0, -8.0], [0, -8.0], [2.2, -9.4], [-2.2, -8.5],
];
// The RESCUER's spot per shot: [x off set centre, z].
// Shot 5 uses him (pulling the boy out of the
// sinkhole); shot 6 loads the truck; shot 7
// waves in the closing; other shots park him
// out of the corridor.
export const HELPER_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [0, -8.0], [1.8, -9.0], [2.6, -9.2], [2.2, -8.5],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.0] (near camera, right of hero).
// Shot 3 parks him LEFT of the hero ([-2.2, -7.5])
// so the shot-3 push-in camera keeps him in frame.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.0], [1.3, -6.0], [-2.2, -7.5],
  [1.3, -6.0], [1.3, -6.0], [1.3, -6.0], [1.3, -6.0],
];

// Background residents per shot:
// [x off set centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer the whole
// shot (their wave phase is driven by cast.ts).
// ALL 5-tuples: [ox, oz, sc, vi, tag?]
// — destructure FIVE elements, never four
// (the Bengkala lesson: a short destructure
// feeds the scale into `vi` and crashes on
// VILLAGERS[0.8]).
export type KidSpot = [number, number, number, number, string?];
export const HOOK_A: KidSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const BANK_B: KidSpot[] = [
  [-4.2, -10.5, 0.8, 1], [3.6, -9.5, 0.8, 4], [-4.0, -6.0, 0.8, 6], [4.0, -7.5, 0.8, 2],
];
export const PAN_C: KidSpot[] = [
  [-4.4, -7.0, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const PIT_D: KidSpot[] = [
  [-4.2, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const FIND_E: KidSpot[] = [
  [4.8, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [4.0, -7.0, 0.8, 9],
];
export const VALUE_F: KidSpot[] = [
  [-4.2, -9.2, 0.8, 1], [-3.4, -9.0, 0.8, 3], [-2.6, -9.4, 0.8, 4], [3.2, -9.4, 0.8, 11], [4.6, -7.5, 0.8, 13],
];
export const SUNSET_G: KidSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT day, warm FRONT light (day preset
// az 150 / el 34 — the Tarsius cure: never a
// backlight preset again). Shot 6 is golden
// evening at the evacuation, shot 7 is
// golden sunset over the empty town (characters
// stay readable, front warm key).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "golden", "golden"];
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
    case 1: // HOOK: the CRACKED SMOKING STREET IS
      // the frame — a HUGE cracked asphalt road
      // with smoke pouring out and orange-glowing
      // cracks, the hero pointing at it in shock
      // while the trio ALREADY stand at the plaza
      // and residents walk past. A slow dolly
      // toward the glowing crack.
      return full(dolly([0.3, 5.6, 8.0], [0.3, 3.7, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE 1962 LANDFILL FIRE: the burning
      // trash pit at the edge of town, the
      // fireman spraying water, flames licking
      // up; the trio walking along the road;
      // slow push-in.
      return full(dolly([-29.8, 4.0, 6.5], [-29.8, 2.6, -11], Math.exp(-0.0004 * lf), { fov: 52 }));
    case 3: // THE FIRE SPREADS: glowing cracks
      // and smoke vents across the ground, the
      // hero crouching with his hand near the
      // hot earth; slow push-in. The vents sit
      // LEFT of the trio so the hero never
      // occludes the glowing cracks.
      return full(dolly([28.4, 3.6, 2.6], [28.0, 1.8, -10.0], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // THE ABANDONED STREET: boarded-up
      // empty houses along a cracked road, smoke
      // seeping from the ground, the trio walking
      // down the empty street; gentle tracking.
      return full(dolly([60.4, 3.2, 4.8], [60, 2.8, -12], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 5: // THE SINKHOLE 1981 (re-hook): the
      // ground opened under the boy, his cousin
      // pulling him out, the hero shocked; the
      // rescuer leaning over the hole; a slow
      // dolly.
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE EVACUATION (golden evening):
      // the moving truck loaded with boxes, the
      // demolished house, the ROUTE 61 sign, the
      // elder waving goodbye; the camera TRACKS
      // the hero so he stays centred.
      const tx = 0.02;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7 - 0.8, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE SUNSET + PUNCHLINE
      // LOOP: the empty town grid + hills behind
      // at sunset, smoke columns rising, the hero
      // waving goodbye — the trio and the crowd
      // laughing and waving as the camera pulls
      // back and up over the whole clearing. The
      // pull-back STARTS further back and higher
      // so the whole town + hills + sky read from
      // the first frame of the shot.
      return full({
        pos: mix3([150.2, 5.0, 7.0], [150.2, 7.0, 16.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 5.5, -13], [150.2, 5.0, -15], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 4 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
