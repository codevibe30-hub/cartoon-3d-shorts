// Timeline of the NATRON short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// NATRON — THE LAKE THAT TURNS ANIMALS TO
// STONE: in northern Tanzania, a soda lake
// runs blood-red with a pH up to 10.5, almost
// as caustic as ammonia, its water up to 60
// degrees. Animals that die here do not rot —
// they are preserved as chalky mummies, the
// birds Nick Brandt photographed in 2013. Yet
// lesser flamingos breed here instead: 75% of
// the world's lesser flamingos hatch at this
// lake, because no predator dares come close.
// Tone: BRIGHT Rift Valley day — graded blue
// sky, layered clouds, red lake, white soda
// crust, warm front key (day az 150 / el 34),
// golden hour for the sunrise punchline.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 8 VO lines over 8 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT blood-red lake filling the frame
// to the horizon, flamingos wading in the
// shallows, the hero pointing at it in shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (83 words).
// TOTAL stays 1040 = 34.67 s so the render
// splits into exactly 20 windows of 52 frames
// — the 20-parallel rule, 29 Nov 2026. (The VO
// ends ~6 s before the render ends; the closing
// shot holds on the waving sunrise crowd.)
export const L: number[] = [2, 125, 258, 375, 473, 593, 728, 832, 1040];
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
// Every camera looks roughly along -Z. Eight
// Natron sets along X: A the red lake hook
// (0), B the red expanse (-30), C the
// calcified birds (+30), D the photographer
// (+60), E the flamingo flock (+90), F the
// mud nests (+120), G the tough legs (+150),
// H the flamingo sunrise (+180).
// Each set: a WHITE SODA-CRUST shore at y=0
// (z +8 to -9), the RED LAKE plane at y=0.02
// (z -9 to -32), Ol Doinyo Lengai's cone far
// behind at z -28, acacia trees at the shore
// edges, drifting clouds above.
// THE LAKE IS FLAT: it can never hide a
// character — the trio always stand on the
// shore at z -6..-8.15, IN FRONT of the water
// edge (z -9). Flamingos wade IN the lake at
// z -10..-14, clear of the trio corridor.
// Portrait half-FOV is only ~14-16 deg, so
// the actors stay within |x| <= 1.4 of the
// plaza axis; the Lengai cone, acacias and
// flamingos were checked for the WHOLE move
// of every shot: no prop stands between a
// camera and its actors. NO flat plane pokes
// above a set's silhouette: every prop is a
// full 3D volume — never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150, 180];

// Actor spots on the shore, per set (y =
// GROUND_Y; cast adds its idle bob): the
// PHOTOGRAPHER at the far side, the HERO
// mid-shore, the FRIEND near the camera.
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
export const H_PLAZA = plazaSpots(180);

// The RANGER's spot per shot: [x off set
// centre, z]. Shot 2 walks the shore with
// the group; shot 7 points at the flamingo
// legs; shot 8 waves at the sunrise; other
// shots park him out of the corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -8.0], [-2.0, -7.2], [0, -8.0],
  [0, -8.0], [2.4, -6.8], [2.2, -7.4], [-2.2, -7.0], [2.4, -8.0],
];
// The PHOTOGRAPHER's spot per shot: [x off set centre, z].
// Shot 4 photographs the calcified bird; shot 8
// waves at the sunrise; other shots park him
// out of the corridor.
export const DUKUN_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [-2.6, -7.6], [0, -8.0], [-1.8, -7.2], [2.2, -7.0], [-2.4, -8.0],
];
// The FRIEND's spot per shot: [x off set centre, z].
// Default [1.3, -6.0] (near camera, right of hero).
// Shot 3 parks him LEFT of the hero ([-2.2, -7.5])
// so the shot-3 push-in camera keeps him in frame.
export const FRIEND_SPOTS: [number, number][] = [
  [1.3, -6.0], [1.3, -6.0], [-2.2, -7.5],
  [1.3, -6.0], [1.3, -6.0], [1.3, -6.0], [1.3, -6.0], [1.3, -6.0],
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
  [-3.4, -8.6, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -8.4, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -9.0, 0.8, 4], [2.8, -9.2, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const LAKE_B: KidSpot[] = [
  [-4.2, -8.6, 0.8, 1], [3.6, -8.4, 0.8, 4], [-4.0, -6.0, 0.8, 6], [4.0, -7.5, 0.8, 2],
];
export const MUMMI_C: KidSpot[] = [
  [-4.4, -7.0, 0.8, 8], [-1.9, -8.6, 0.8, 0], [1.9, -8.6, 0.8, 4], [3.2, -8.4, 0.8, 5],
];
export const PHOTO_D: KidSpot[] = [
  [-4.2, -8.6, 1, 2], [3.4, -8.6, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const FLOCK_E: KidSpot[] = [
  [4.8, -8.6, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -8.4, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -9.0, 0.8, 8], [4.0, -7.0, 0.8, 9],
];
export const NEST_F: KidSpot[] = [
  [-4.2, -8.6, 0.8, 1], [-3.4, -8.4, 0.8, 3], [-2.6, -8.8, 0.8, 4], [3.2, -8.6, 0.8, 11], [4.6, -7.5, 0.8, 13],
];
export const LEGS_G: KidSpot[] = [
  [-3.0, -8.6, 0.8, 11], [3.0, -8.6, 0.8, 12],
];
export const SUNRISE_H: KidSpot[] = [
  [-3.0, -8.6, 0.8, 11], [3.0, -8.6, 0.8, 12], [-4.4, -7.0, 0.8, 8], [4.4, -7.0, 0.8, 5],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for the bright Rift Valley day (warm
// FRONT key az 150 / el 34); golden for the
// sunrise punchline (shot 8).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day", "golden"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]], [L[5], L[6]], [L[6], L[7]], [L[7], L[8]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 8, 8: 10 };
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
    case 1: // HOOK: the GIANT BLOOD-RED LAKE
      // IS the frame — red water to the
      // horizon, flamingos wading in the
      // shallows, the hero pointing at it in
      // shock. A slow dolly toward the lake.
      return full(dolly([0.3, 5.6, 8.0], [0.3, 3.7, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE RED EXPANSE: red water as far
      // as the eye can see, Lengai's cone in
      // the distance, the hero and friend
      // walking the white-crust shore; slow
      // push-in.
      return full(dolly([-31.5, 4.2, 9.0], [-30, 2.0, -14], Math.exp(-0.0004 * lf), { fov: 54 }));
    case 3: // THE CALCIFIED BIRDS: white chalky
      // mummies on the soda crust, the hero
      // crouching to look, the friend covering
      // her nose; slow push-in.
      return full(dolly([30.5, 4.5, 6.0], [30, 4.5, -13], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // THE PHOTOGRAPHER: the photographer
      // with his big camera shooting a
      // calcified bird, the hero and friend
      // watching in awe; gentle push-in.
      return full(dolly([60.2, 4.0, 3.5], [60, 3.2, -12], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE FLOCK (re-hook): hundreds of
      // pink flamingos filling the lake, some
      // flying low, the hero arms wide; the
      // camera TRACKS across the flock.
      return full({
        pos: [90.8 + 0.4 * u, 3.6 + 1.2 * u, 5.5 - 0.6 * u],
        look: [90, 3.2 + 1.0 * u, -11],
        fov: 50,
      });
    case 6: // THE MUD NESTS: mud-mound nests on
      // a small island, grey flamingo chicks,
      // the hero pointing at a nest; slow
      // push-in.
      return full(dolly([119.5, 4.2, 6.5], [120, 3.0, -12], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 7: { // THE TOUGH LEGS: a flamingo's legs
      // in the red water, close, the hero
      // pointing at them, the jackal turning
      // away at the shore's edge; the camera
      // TRACKS the hero so he stays centred.
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [150.8 + 0.5 * d, 3.8 - 0.2 * d, 5.0 + 0.8 * d],
        look: [150 - 0.8, 2.8, -11],
        fov: 48,
      });
    }
    case 8: // THE SUNRISE PUNCHLINE: golden
      // sunrise over the red lake, the flamingo
      // flock taking off, the trio and the crowd
      // waving from the shore as the camera
      // pulls back and up over the whole scene.
      return full({
        pos: mix3([180.2, 5.0, 9.0], [180.2, 8.0, 18.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([180.2, 4.0, -16], [180.2, 3.5, -18], smooth(clamp01((u - 0.2) / 0.7))),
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
