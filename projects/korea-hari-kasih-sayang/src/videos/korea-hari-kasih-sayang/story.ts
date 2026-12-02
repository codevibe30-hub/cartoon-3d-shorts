// Timeline of the KOREA HARI KASIH SAYANG short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// KOREA, 12 LOVE DAYS: every 14th of the month
// has a name — Jan Diary Day, Feb Valentine's
// (women give chocolate), Mar White Day (men
// return candy), Apr Black Day (singles eat
// jajangmyeon), May Rose Day, Jun Kiss Day,
// Jul Silver Day, Aug Green Day, Sep Photo Day,
// Oct Wine Day, Nov Movie Day, Dec Hug Day.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT wall calendar with a huge red "14"
// filling the frame, hearts drifting, a couple
// RUNNING toward the camera (she with a diary,
// he with chocolate) while the trio ALREADY
// stand at the plaza, the hero pointing up in
// shock.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 2 Dec 2026, VO total 31.69 s, 8 lines): starts
// in seconds -> frames (x30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~3 s before the render ends; the closing shot
// holds on the waving crowd.)
export const L: number[] = [2, 154, 256, 357, 482, 591, 710, 863, 1040];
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
// Seoul sets along X: A the giant calendar
// hook (0), B the winter cafe terrace (-30),
// C the noodle stall + candy close-up (+30),
// D the spring rose park (+60), E the cinema /
// photo set (+90), F the December hug street,
// golden evening (+120), G the wide Seoul
// street at sunset, N Seoul Tower (+150).
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered trees + street
// lamps, and the trio walking mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no calendar edge, tree
// or lamp stands between a camera and its
// actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the calendar, the cafe awning, the stall,
// the screen and the tower are full 3D
// volumes — never a bare vertical plane.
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

// The couple's spot per shot: [x off set
// centre, z]. Shots 1, 2, 4, 5, 6 use the
// couple (running in, at the cafe table, in
// the park, at the selfie tripod, hugging);
// shot 3 parks them out of the corridor.
export const COUPLE_SPOTS: [number, number][] = [
  [-1.9, -8.2], [-1.9, -8.2], [0, -8.0],
  [-1.9, -8.6], [-1.2, -9.8], [-1.9, -8.4], [-1.9, -8.4],
];

// Shot 1 fixed spots (absolute [x off set
// centre, z]): the couple running in — she
// from the left with the diary, he from the
// right with the chocolate box.
export const RUN_W_FROM: [number, number] = [-4.2, -12.5];
export const RUN_M_FROM: [number, number] = [4.2, -12.5];
// The couple's run path (shot 1): from the
// calendar (z=-12.5) to the plaza (z=-6.5),
// toward the camera — cast.ts puts the runner
// sprites here, so they can never be buried
// or float.
export const runPosW = (u: number): [number, number, number] => {
  const t = clamp01(u);
  return [-4.2 + 2.6 * t, GROUND_Y, -12.5 + 5.5 * t];
};
export const runPosM = (u: number): [number, number, number] => {
  const t = clamp01(u);
  return [4.2 - 2.4 * t, GROUND_Y, -12.5 + 5.8 * t];
};

// Shot 2: the couple at the cafe table
// (world.ts puts the table + chairs here — the
// tables sit just in front of the terrace, at
// the couple's feet, so the diary + chocolate
// exchange reads as happening AT the table).
export const CAFE_SPOT: [number, number] = [2.2, -10.8];
// Shot 3: the single guy in black at his
// noodle stall (world.ts puts the stall +
// steaming bowl here).
export const NOODLE_SPOT: [number, number] = [2.2, -9.2];
// Shot 5: the couple at the selfie tripod
// (camera on tripod + wine table in world.ts).
export const SELFIE_SPOT: [number, number] = [-2.2, -9.2];
// Shot 6: the hugging couple under the string
// lights — two ADJACENT spots (0.45 apart, both
// LEFT of the elder at -1.25 so neither is
// occluded), heads tilted toward each other.
export const HUG_SPOT_W: [number, number] = [-2.4, -9.0];
export const HUG_SPOT_M: [number, number] = [-1.95, -9.0];

// Background visitors per shot: [x off set
// centre, z, scale, outfit index] — cast.ts
// maps the outfit index to a Who. They stand
// clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer the whole
// shot (their wave phase is driven by cast.ts).
// ALL 4-tuples: [ox, oz, sc, vi]
// — destructure FOUR elements, never three
// (the Bengkala lesson: a 3-element
// destructure feeds the scale into `vi` and
// crashes on VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const CAL_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const CAFE_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const NOODLE_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const PARK_D: VillagerSpot[] = [
  [-3.0, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const CINEMA_E: VillagerSpot[] = [
  [-4.4, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [-3.8, -10.5, 0.8, 9],
];
export const HUG_F: VillagerSpot[] = [
  [-4.2, -9.2, 0.8, 1], [-3.4, -9.0, 0.8, 3], [0.2, -9.4, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const STREET_G: VillagerSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT day, warm FRONT light (day preset
// az 150 / el 34 — the Tarsius cure: never a
// backlight preset again). Shot 6 is golden
// evening on the hug street, shot 7 is golden
// sunset over the wide Seoul street
// (characters stay readable, front warm key).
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
    case 1: // HOOK: the CALENDAR IS the frame —
      // a GIANT wall calendar with a huge red
      // "14" filling the frame, hearts drifting,
      // a couple RUNNING toward the camera (she
      // with a diary, he with chocolate) while
      // the trio ALREADY stand at the plaza,
      // the hero pointing up in shock.
      // A slow dolly toward the calendar.
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE WINTER CAFE: the couple at a
      // terrace table exchanging a diary, then
      // a chocolate box — the trio walking to
      // the table, string lights and a
      // snow-dusted tree; slow push-in toward
      // the table
      return full(dolly([-29.8, 4.0, 4.6], [-29.8, 2.8, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE CANDY (close-up): the hero
      // holding a candy box up in his raised
      // hand, the noodle stall behind with a
      // single guy in black eating jajangmyeon,
      // steam rising; slow push-in
      return full(dolly([30.1, 3.0, 5.5], [30.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 52 }));
    case 4: // THE SPRING PARK: rose bushes, a
      // couple strolling with roses, a picnic
      // blanket on the grass; the trio walking
      // through the park; gentle tracking
      return full(dolly([60.4, 3.6, 7.5], [60, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE CINEMA (re-hook): the big
      // movie screen, a couple taking a selfie
      // with a camera on a tripod, wine glasses
      // on a small table; the hero at the
      // screen pointing at it; a slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE HUG STREET (golden evening):
      // a couple HUGGING under the string
      // lights, snow-dusted trees, the trio
      // waving; the camera TRACKS the hugging
      // couple so the hug stays centred.
      const [tx] = HUG_SPOT_W;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE STREET + PUNCHLINE LOOP:
      // the Seoul street at sunset — 12 month
      // banners, N Seoul Tower behind; the
      // trio and the visitors laughing and
      // waving goodbye as the camera pulls back
      // and up over the whole street. The pull-
      // back STARTS further back and higher than
      // v1 (the tower deck + antenna were cropped
      // at the start) so the whole tower reads
      // from the first frame of the shot.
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
