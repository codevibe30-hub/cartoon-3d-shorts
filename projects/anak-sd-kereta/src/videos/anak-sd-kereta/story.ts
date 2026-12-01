// Timeline of the ANAK SD NAIK KERETA (Japanese schoolkids commute alone) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// ANAK SD NAIK KERETA: Japanese first
// graders (age 6) ride the train alone to
// school; shudan toko group walks led by a
// 6th grader; kodomo 110-ban safe houses;
// first graders 2.5x the road risk of 6th
// graders; yellow hats + badges; Japan #5 in
// the world for child independent mobility.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT TRAIN rolling into the station,
// a tiny first grader with a HUGE red
// randoseru boarding alone; the trio ALREADY
// walking the platform.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — PLACEHOLDER from the previous episode
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 112, 244, 351, 432, 554, 652, 746, 1040];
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
// Japan sets along X: A the station platform
// with the giant train (0), B the randoseru
// close-up street (-30), C the group-walk
// street (+30), D the kodomo 110-ban house
// (+60), E the zebra crossing (+90), F the
// golden evening street (+120), G the wide
// farewell station (+150). (Round 2: shots 2
// and 3 swapped slots so the visuals match
// the VO lines — B/C are the swapped sets.)
// Each set: a paved street/platform at y=0
// (x within ±6.5 of the centre), layered
// hills + houses far behind at z≈-95, and
// the trio walking mid-clearing. Portrait
// half-FOV is only ~14-16 deg, so the actors
// stay within |x| <= 1.4 of the plaza axis;
// corridors were checked for the WHOLE move
// of every shot: no train, house, tree or car
// stands between a camera and its actors. NO
// flat plane pokes above a set's silhouette
// (the floating-rectangle lesson): the train
// is a full 3D body, houses are full
// buildings, signs hang on real walls —
// never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// LEADER (6th grader with the flag) at the
// far side, the HERO mid-clearing, the
// FRIEND near the camera.
const plazaSpots = (cx: number) => ({
  guide: [cx - 1.25, GROUND_Y, -8.15] as V3,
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

// Background kids + commuters per shot: [x off
// chamber centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2
// or z < -10 / z > -4) and wave / point /
// march the whole shot (their wave phase is
// driven by cast.ts). ALL 4-tuples: [ox, oz,
// sc, vi] — destructure FOUR elements, never
// three (the Bengkala lesson: a 3-element
// destructure feeds the scale into `vi` and
// crashes on VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const CROWD_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const WALKERS_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const DOOR_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const DESK_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const QUEUE_E: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [3.8, -15.2, 0.8, 8], [-3.8, -13.5, 0.8, 9],
];
export const TOURISTS_F: VillagerSpot[] = [
  [-2.2, -9.2, 0.8, 1], [-1.1, -9.4, 0.8, 3], [0.0, -9.5, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const WAVERS_G: VillagerSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT Japan morning, warm FRONT light (day
// preset az 150 / el 34 — the Tarsius cure:
// never a backlight preset again). Shot 6 is
// golden evening, shot 7 is golden sunrise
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
    case 1: // HOOK: the TRAIN IS the frame — a
      // GIANT green-white train rolling into
      // the station, doors open, a tiny first
      // grader with a HUGE red randoseru
      // boarding alone; the trio ALREADY
      // walking the platform, the hero gaping
      // up and pointing at the train, the
      // leader waving his little flag; a slow
      // dolly toward the train.
      // (Betang shot-1 reframe lesson: camera
      // pulled back to z 7 and up to y 4.2,
      // look raised — roof + sky + parked
      // clouds all in frame, trio feet still
      // in frame, train spans past both edges.)
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE GIANT RANDOSERU (moved here
      // in round 2 — v1 had the group walk in
      // this slot under the randoseru VO line;
      // camera is the old shot-3 push-in,
      // translated -60 in x to this set): the
      // little first grader up close, his red
      // randoseru nearly as wide as he is —
      // the hero points at the backpack in awe,
      // kids walk past waving; slow push-in
      return full(dolly([-29.8, 2.4, 4.6], [-29.8, 3.4, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE GROUP WALK (shudan toko,
      // moved here in round 2 — see case 2;
      // camera is the old shot-2 tracking,
      // translated +60 in x to this set): a
      // line of yellow-hatted kids marching
      // down a residential street, the 6th
      // grader leading with a little flag —
      // the leader points along the route, two
      // kids march past waving; gentle tracking
      return full(dolly([30.4, 3.6, 7.5], [30, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 4: // THE 110 HOUSE: the kodomo 110-ban
      // safe house on the school route — a
      // small house with the 110 sticker by
      // its door, a kid running in; the hero
      // points at the sign, the leader waves;
      // a slow dolly
      return full(dolly([60.1, 2.8, 3.2], [60.1, 3.6, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 5: // THE CROSSING (re-hook): the zebra
      // crossing at an intersection — a first
      // grader in a yellow hat waits to cross
      // as a car rolls past; the hero holds a
      // YELLOW HAT up in his raised hand, kids
      // line the crossing; a slow dolly
      return full(dolly([90.1, 2.6, 4.8], [90.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // YELLOW HATS (golden evening):
      // kids in yellow hats walking home at
      // sunset, the station and a train behind
      // — the trio wave, the leader sees them
      // off; a slow pan
      return full(dolly([120.2, 2.6, 4.8], [120.2, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // FAREWELL + PUNCHLINE LOOP: the
      // whole station at sunrise — the train,
      // the platform, the town; the trio
      // laughing and waving goodbye as the
      // camera pulls back and up over the
      // whole station
      return full({
        pos: mix3([150.2, 3.0, 5.0], [150.2, 7.0, 16.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([150.2, 3.4, -13], [150.2, 5.0, -15], smooth(clamp01((u - 0.2) / 0.7))),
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
