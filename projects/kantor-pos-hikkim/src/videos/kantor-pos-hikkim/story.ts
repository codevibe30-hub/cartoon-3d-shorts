// Timeline of the HIKKIM POST OFFICE (world's highest post office) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// HIKKIM: the world's highest post office at
// 4,440 m in Spiti Valley, Himachal Pradesh,
// India — a tiny red letterbox-shaped building,
// open since November 1983, run by ONE
// postmaster (Rinchen Chhering) since day one,
// serving 600 villagers with 15-20 letters a
// day; tourists send postcards that take a
// month to arrive. Line boundaries live in the
// L array (start frame of each script line +
// total), derived from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT red LETTERBOX post office filling
// the frame, snow peaks behind; the trio
// ALREADY walking toward it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — PLACEHOLDER from the previous episode
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 174, 254, 371, 515, 642, 729, 817, 1040];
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
// Himalayan sets along X: A the red letterbox
// post office (0), B the village panorama
// (-30), C the letterbox close-up (+30), D the
// postmaster's desk (+60), E the villagers'
// queue (+90), F the golden jeep departure
// (+120), G the wide farewell (+150). Each set:
// a barren tan clearing at y=0 (x within ±6.5
// of the centre), snow peaks far behind at
// z≈-95, prayer flags, and the trio walking
// mid-clearing. Portrait half-FOV is only
// ~14-16 deg, so the actors stay within |x|
// <= 1.4 of the plaza axis; corridors were
// checked for the WHOLE move of every shot:
// no post office wall, house, yak or jeep
// stands between a camera and its actors. NO
// flat plane pokes above a set's silhouette
// (the floating-rectangle lesson): the post
// office is a full letterbox building, houses
// are full buildings, prayer flags hang on real
// strings — never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// POSTMASTER (Rinchen Chhering, maroon jacket,
// grey cap) at the far side, the HERO
// mid-clearing, the FRIEND near the camera.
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

// Background villagers per shot: [x off
// chamber centre, z, scale, outfit index] —
// cast.ts maps the outfit index to a Who. They
// stand clear of the trio corridor (|x| > 2.2
// or z < -10 / z > -4) and wave / point / cheer
// the whole shot (their wave phase is driven by
// cast.ts). ALL 4-tuples: [ox, oz, sc, vi] —
// destructure FOUR elements, never three (the
// Bengkala lesson: a 3-element destructure
// feeds the scale into `vi` and crashes on
// VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const CROWD_A: VillagerSpot[] = [
  [-3.4, -9.5, 1, 0], [-4.6, -6.5, 1, 1], [3.6, -9.0, 1, 2], [4.8, -6.2, 1, 3],
  [-2.6, -11.5, 0.9, 4], [2.8, -12.0, 0.9, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const WALKERS_B: VillagerSpot[] = [
  [-3.8, -10.5, 1, 1], [4.2, -9.5, 1, 4], [-5.2, -6.0, 0.95, 6], [5.4, -7.5, 0.95, 2],
];
export const DOOR_C: VillagerSpot[] = [
  [-3.2, -8.6, 1, 8], [-1.9, -8.9, 1, 0], [1.9, -8.9, 1, 4], [3.2, -8.6, 1, 5],
];
export const DESK_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const QUEUE_E: VillagerSpot[] = [
  [-3.4, -9.5, 1, 0], [-4.6, -6.5, 1, 1], [3.6, -9.0, 1, 2], [4.8, -6.2, 1, 3],
  // the tourist writing a postcard on the bench + the villager with a letter
  [3.8, -15.2, 1, 8], [-3.8, -13.5, 1, 9],
];
export const TOURISTS_F: VillagerSpot[] = [
  [-2.2, -9.2, 1, 1], [-1.1, -9.4, 1, 3], [0.0, -9.5, 1, 4], [1.1, -9.4, 1, 11], [2.2, -9.2, 1, 13],
];
export const WAVERS_G: VillagerSpot[] = [
  [-3.0, -9.6, 1, 11], [3.0, -9.6, 1, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT Himalayan day, warm FRONT light (day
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
    case 1: // HOOK: the LETTERBOX IS the frame — a
      // GIANT red letterbox-shaped post office
      // filling the frame, snow peaks behind;
      // the trio ALREADY walking toward it, the
      // hero gaping up and pointing at the red
      // building, the postmaster waving from
      // the door, prayer flags fluttering; a
      // slow dolly toward the building
      return full(dolly([0.3, 2.6, 1.5], [0.3, 3.4, -13], Math.exp(-0.00035 * lf), { fov: 50 }));
    case 2: // THE VALLEY: a row of whitewashed
      // stone houses along the slope, prayer
      // flags strung between them, snow peaks
      // behind — the postmaster points along
      // the village, two villagers walk past
      // waving; gentle tracking
      return full(dolly([-29.6, 3.6, 7.5], [-30, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 3: // THE LETTERBOX SLOT: the red post
      // office door standing OPEN — the hero
      // drops a postcard into the giant slot
      // in awe, the postmaster shows the
      // SPECIAL STAMP in his raised hand,
      // villagers walk in and out; slow
      // push-in to the slot
      return full(dolly([30.2, 2.4, 4.6], [30.2, 3.4, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 4: // ONE POSTMASTER (re-hook): Rinchen
      // alone at his stamping desk — letters
      // piling up, mail sacks beside him; the
      // hero counts "one" on his fingers in
      // disbelief; a slow dolly
      return full(dolly([60.1, 2.8, 3.2], [60.1, 3.6, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 5: // SERVING THE VILLAGE: villagers
      // queue with letters, the hero holds a
      // POSTCARD up in his raised hand, the
      // postmaster hands out mail, a yak
      // grazes behind; a slow dolly
      return full(dolly([90.1, 2.6, 4.8], [90.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // THE TOURISTS (golden evening):
      // tourists writing postcards on a bench,
      // the mail jeep on the winding mountain
      // road; the trio wave, the postmaster
      // sees the jeep off; a slow pan
      return full(dolly([120.2, 2.6, 4.8], [120.2, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // FAREWELL + PUNCHLINE LOOP: the
      // whole valley at sunrise — the red post
      // office, the village, prayer flags,
      // snow peaks; the trio laughing and
      // waving goodbye as the camera pulls back
      // and up over the whole valley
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
