// Timeline of the SINGAPURA PERMEN KARET short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// SINGAPURA — LARANGAN PERMEN KARET: since
// 1992 Singapore bans the sale and import of
// chewing gum — after gum stuck on MRT train
// door sensors jammed the doors and stalled
// trains (July & Aug 1991). Importing can mean
// a S$100,000 fine (about Rp1.3 billion) or 2
// years in prison; selling up to S$2,000.
// Chewing itself is NOT an offence — only
// selling and bringing it in. Since 2004,
// therapeutic gum (dental / quit-smoking) is
// allowed on prescription. Tone: playful — a
// famously clean country banning a snack.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT pink chewing-gum pack with a giant
// gum bubble on an MRT platform, the hero
// pointing up at it in amazement while the
// friend chews a small gum and commuters walk
// past with shopping bags.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — REGENERATED from voice/line_starts.json
// after the VO was assembled (98 words, VO 32.95 s).
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~1.7 s before the render ends; the closing
// shot holds on the waving crowd.)
export const L: number[] = [2, 136, 239, 374, 510, 644, 750, 850, 1040];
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
// Singapore sets along X: A the giant gum pack
// on the MRT platform (0), B the shop with the
// EMPTY gum shelf (-30), C the jammed MRT door
// (+30), D the stalled-train platform transfer
// (+60), E the customs hall (+90), F the closed
// gum stall, golden evening (+120), G the wide
// sunset closing with the pharmacy + Marina Bay
// skyline (+150).
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered trees + street
// lamps, and the trio walking mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no train body, shelf,
// desk or stall stands between a camera and
// its actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the gum pack, the MRT train, the shophouse,
// the customs desk and the Marina Bay Sands
// are full 3D volumes — never a bare vertical
// plane.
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

// The OFFICER's spot per shot: [x off set
// centre, z]. Shots 4, 5 and 7 use him (the
// platform officer waving passengers to the
// next train, the customs officer with the
// seized suitcase, waving in the closing);
// other shots park him out of the corridor.
export const OFFICER_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [-2.6, -9.0], [-3.2, -11.2], [0, -8.0], [-2.2, -8.5],
];
// The SHOPKEEPER's spot per shot: [x off set
// centre, z]. Only shots 2 and 6 use her (the
// empty shelf, the closed stall); other shots
// park her out of the corridor.
export const SHOPKEEPER_SPOTS: [number, number][] = [
  [0, -8.0], [-3.0, -10.5], [0, -8.0],
  [0, -8.0], [0, -8.0], [-1.6, -9.0], [2.2, -8.5],
];

// Background commuters per shot: [x off set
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
export type KidSpot = [number, number, number, number, string?];
export const HOOK_A: KidSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const SHOP_B: KidSpot[] = [
  [-2.8, -10.5, 0.8, 1], [3.6, -9.5, 0.8, 4], [-4.0, -6.0, 0.8, 6], [4.0, -7.5, 0.8, 2],
];
export const DOOR_C: KidSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const PLATFORM_D: KidSpot[] = [
  [-4.2, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const CUSTOMS_E: KidSpot[] = [
  [4.8, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [4.6, -6.5, 0.8, 9],
];
export const STALL_F: KidSpot[] = [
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
// evening at the closed stall, shot 7 is
// golden sunset over Marina Bay (characters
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
    case 1: // HOOK: the GIANT GUM PACK IS the
      // frame — a HUGE pink chewing-gum pack
      // with a giant gum bubble on the MRT
      // platform, the hero pointing up at it
      // in amazement while the trio ALREADY
      // stand at the plaza and commuters walk
      // past with shopping bags. A slow dolly
      // toward the giant pack.
      return full(dolly([0.3, 5.6, 8.0], [0.3, 3.7, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE EMPTY SHELF: the shopkeeper
      // shrugging at the EMPTY gum shelf, the
      // hero pointing at the bare shelf in
      // disbelief; the trio walking along the
      // shophouse street; slow push-in
      // the shophouse pushed BACK and the camera
      // pulled OUT (R1: the shop filled the frame,
      // shelf cropped, shopkeeper off-frame left)
      return full(dolly([-29.8, 4.0, 6.5], [-29.8, 2.6, -11], Math.exp(-0.0004 * lf), { fov: 52 }));
    case 3: // THE JAMMED DOOR: pink gum stuck
      // on the MRT door sensor, the train door
      // half-open and stuck, commuters waiting
      // on the platform; the hero pointing at
      // the gum on the sensor; slow push-in.
      // The gum sits LEFT of the trio so the
      // hero never occludes it.
      return full(dolly([28.4, 3.0, 2.6], [28.4, 2.0, -10.5], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // THE STALLED TRAIN: passengers
      // transferring along the platform to the
      // next train, the platform officer waving
      // them on, the trio walking with their
      // bags; gentle tracking. The train is big
      // and long, so the camera looks along it.
      return full(dolly([60.4, 3.2, 4.8], [60, 2.8, -12], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 5: // CUSTOMS (re-hook): the customs
      // officer holding up the seized suitcase
      // FULL of gum packs, the hero shocked,
      // the queue of passengers behind; the
      // officer waving the pack in his raised
      // hand; a slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE CLOSED STALL (golden
      // evening): the hero chewing a small gum
      // happily while the gum stall beside him
      // stands CLOSED (shutter down), the
      // shopkeeper shrugging, the friend
      // pointing at the shutter; the camera
      // TRACKS the hero so he stays centred.
      const tx = 0.02;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE SUNSET + PUNCHLINE
      // LOOP: the pharmacy with its medicinal
      // gum in the window, Marina Bay Sands +
      // the Supertree behind at sunset — the
      // trio and the commuters laughing and
      // waving goodbye as the camera pulls
      // back and up over the whole clearing.
      // The pull-back STARTS further back and
      // higher so the whole skyline + sky
      // read from the first frame of the shot.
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
