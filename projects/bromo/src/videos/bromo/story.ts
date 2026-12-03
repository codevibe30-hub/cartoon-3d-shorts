// Timeline of the BROMO short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// BROMO — THE VOLCANO THAT NEVER SLEEPS:
// 2,329 metres up in East Java, a smoking
// crater 800 metres wide sits in the middle
// of a 10-square-kilometre Sea of Sand. Since
// 1767 it has erupted more than 60 times —
// most recently 5 November 2026, a 500-metre
// ash column. In June 2004 a sudden blast
// killed two tourists at the crater rim. Yet
// every year thousands climb the 250 concrete
// steps to throw offerings into the smoking
// crater in the Yadnya Kasada ritual.
// Tone: BRIGHT volcanic morning — graded blue
// sky, layered clouds, grey sand, warm front
// key (day az 150 / el 34), golden hour for
// the dawn climb and the sunrise punchline.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 8 VO lines over 8 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT smoking crater filling the frame,
// ash plume already rising, the hero pointing
// at it in shock while masked tourists walk
// the Sea of Sand.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (79 words; VO
// 28.82 s, ends frame ~865). TOTAL stays
// 1040 = 34.67 s so the render splits into
// exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~6 s before the render ends; the closing
// shot holds on the waving sunrise crowd.)
export const L: number[] = [2, 109, 239, 336, 447, 539, 641, 753, 1040];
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
// Bromo sets along X: A the smoking crater
// hook (0), B the Sea of Sand (-30), C the
// eruption (+30), D the 2004 crater rim (+60),
// E the dawn climb (+90), F the Kasada
// offering (+120), G the sulfur steps (+150),
// H the Penanjakan sunrise (+180).
// Each set: a grey sand floor at y=0, the
// Bromo cone (truncated, crater on top,
// smoke plume) at z -15, caldera ridge
// behind at z -28, drifting clouds above.
// Portrait half-FOV is only ~14-16 deg, so
// the actors stay within |x| <= 1.4 of the
// plaza axis; the cone, steps and temple were
// checked for the WHOLE move of every shot:
// no prop stands between a camera and its
// actors. NO flat plane pokes above a set's
// silhouette: every prop is a full 3D volume
// — never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150, 180];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// DUKUN at the far side, the HERO mid-clearing,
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
export const E_PLAZA = {
  // FIX v2 (3 Des 2026): elder moved off the cone slope — plazaSpots(90)
  // put him at (88.75, -8.15), INSIDE the volcano cone (axis (90,-15),
  // base radius 7.5: dist 6.96 < 7.5), so only his white-capped head
  // poked out at the stair edge in shot 5. New spot (88.3, -6.8) is on
  // open sand in front of the cone front tip (z -7.5) and the stairs
  // (front face z -7.2), fully visible, ~-9 deg in frame all shot.
  elder: [88.3, GROUND_Y, -6.8] as V3,
  hero: [90.02, GROUND_Y, -7.0] as V3,
  friend: [91.3, GROUND_Y, -6.0] as V3,
};
export const F_PLAZA = plazaSpots(120);
export const G_PLAZA = plazaSpots(150);
export const H_PLAZA = plazaSpots(180);

// The GUIDE's spot per shot: [x off set
// centre, z]. Shot 2 drives the jeep crowd;
// shot 5 climbs with the group; shot 8 waves
// at the viewpoint; other shots park him out
// of the corridor.
export const GUIDE_SPOTS: [number, number][] = [
  [0, -8.0], [-2.0, -9.2], [0, -8.0],
  // FIX v2: shot 5 was [1.8, -9.0] — inside the cone (dist 6.26 < 7.5),
  // only his orange cap tip showed, floating right of the stairs.
  // New spot (92.4, -6.8): open sand, ~+10 deg in frame all shot.
  [0, -8.0], [2.4, -6.8], [2.2, -9.4], [-2.2, -8.5], [2.4, -8.0],
];
// The DUKUN's spot per shot: [x off set centre, z].
// Shot 6 leads the Kasada offering; shot 8
// waves at the sunrise; other shots park him
// out of the corridor.
export const DUKUN_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [0, -8.0], [-1.8, -9.0], [-2.6, -9.2], [2.2, -8.5], [-2.4, -8.0],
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
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const SAND_B: KidSpot[] = [
  [-4.2, -10.5, 0.8, 1], [3.6, -9.5, 0.8, 4], [-4.0, -6.0, 0.8, 6], [4.0, -7.5, 0.8, 2],
];
export const ERUPT_C: KidSpot[] = [
  [-4.4, -7.0, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const RIM_D: KidSpot[] = [
  [-4.2, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const CLIMB_E: KidSpot[] = [
  [4.8, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [4.0, -7.0, 0.8, 9],
];
// CLIMB_E5 — shot-5-only crowd (FIX v2, 3 Des 2026). The v1 CLIMB_E put
// three members inside the volcano cone / off-frame in shot 5: vi 0 at
// (94.8, -9.8) was off-frame right (17.5 deg > 14.7 half-FOV), vi 2 teal
// at (93.6, -9.0) was cut at the right edge (13.8 deg), vi 8 at
// (93.8, -11.0) was fully inside the cone (invisible), vi 9 at
// (94.0, -7.0) was off-frame right (17.1 deg). All five below stand on
// open sand z -6.2..-6.9, in front of the cone tip (z -7.5) and the
// stairs (front face z -7.2), angles -11.9..+12.9 deg across the whole
// shot (u 0..1). vi 9 dropped — no open slot left without overlap or
// an edge cut. CLIMB_E itself is UNCHANGED: shot 8 still uses it.
// (Shot-5 angles verified by hand from camAt(5): pos
// [90.8+0.4u, 3.6+1.2u, 5.5-0.6u], look [90, 3.2+1.0u, -11], fov 50.)
export const CLIMB_E5: KidSpot[] = [
  [-2.2, -6.2, 0.8, 1], [-1.0, -6.9, 0.8, 0], [-0.4, -6.4, 0.8, 8],
  [1.9, -6.9, 0.8, 2], [2.9, -6.2, 0.8, 3],
];
export const KASADA_F: KidSpot[] = [
  [-4.2, -9.2, 0.8, 1], [-3.4, -9.0, 0.8, 3], [-2.6, -9.4, 0.8, 4], [3.2, -9.4, 0.8, 11], [4.6, -7.5, 0.8, 13],
];
export const STEPS_G: KidSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];
export const SUNRISE_H: KidSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12], [-4.4, -7.0, 0.8, 8], [4.4, -7.0, 0.8, 5],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Day for the bright volcanic morning (warm
// FRONT key az 150 / el 34); golden for the
// dawn climb (shot 5) and the sunrise
// punchline (shot 8).
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "golden", "day", "day", "golden"];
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
    case 1: // HOOK: the GIANT SMOKING CRATER
      // IS the frame — the huge cone rising
      // floor to sky, ash plume already
      // rising, the hero pointing at it in
      // shock while masked tourists walk the
      // sand. A slow dolly toward the crater.
      return full(dolly([0.3, 5.6, 8.0], [0.3, 3.7, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE SEA OF SAND: the vast grey
      // plain, Bromo cone centre frame, the
      // hero and friend walking with backpacks,
      // jeeps passing; slow push-in.
      return full(dolly([-31.5, 4.2, 9.0], [-30, 2.0, -14], Math.exp(-0.0004 * lf), { fov: 54 }));
    case 3: // THE ERUPTION: ash bursting from
      // the crater, the hero ducking, the ash
      // cloud billowing, embers flying; slow
      // push-in.
      return full(dolly([30.5, 4.5, 6.0], [30, 4.5, -13], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // THE 2004 RIM: the hero and friend
      // looking down into the smoking vent in
      // silence, warning flag + rope barrier,
      // flowers at the edge; gentle push-in.
      return full(dolly([60.2, 4.0, 3.5], [60, 3.2, -12], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE DAWN CLIMB (re-hook): the
      // crowd climbing the 250 steps in golden
      // dawn light, the hero joining the climb;
      // the camera TRACKS upward with them.
      return full({
        pos: [90.8 + 0.4 * u, 3.6 + 1.2 * u, 5.5 - 0.6 * u],
        look: [90, 3.2 + 1.0 * u, -11],
        fov: 50,
      });
    case 6: // YADNYA KASADA: offerings thrown
      // into the smoking crater, the dukun
      // leading, the hero and friend watching
      // in awe; slow push-in.
      return full(dolly([119.5, 4.2, 6.5], [120, 3.0, -12], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 7: { // THE SULFUR STEPS: the hero
      // climbing through sulfur smoke, coughing,
      // the friend fanning himself; the camera
      // TRACKS the hero so he stays centred.
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [150.8 + 0.5 * d, 3.8 - 0.2 * d, 5.0 + 0.8 * d],
        look: [150 - 0.8, 2.8, -11],
        fov: 48,
      });
    }
    case 8: // THE SUNRISE PUNCHLINE: sunrise
      // over the caldera, Bromo smoking, Semeru
      // in the distance, the trio and the crowd
      // waving from the viewpoint as the camera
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
