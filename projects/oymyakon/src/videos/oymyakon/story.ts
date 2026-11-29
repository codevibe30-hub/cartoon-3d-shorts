// Timeline of the Oymyakon short (Fafnir-ID format BARU
// 29 Nov 2026: FAKTA EKSTRIM, NO claim boards, EVERY
// character moves in every shot, brighter tone) — now in
// the SAMPLE three.js style (Baginda Raja 29 Nov 2026
// ~18:48 WIB): flat 2D bean-head sprites acting inside a
// 3D toon world. Oymyakon, Siberia: the coldest inhabited
// place on Earth — official record -67.7 C (1933),
// winters averaging -50 C, eyelashes freezing in minutes,
// car engines that may never be switched off, frozen pen
// ink, schools closing only below -55 C, and graves whose
// ground is thawed with bonfires for days. Line
// boundaries live in the L array (start frame of each
// script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots: shot
// 7 carries lines 7+8. VISUAL CORE: frame 0 is the giant
// thermometer of the village square itself, its column
// sunk to the bottom, snow already falling, while the
// hero and his friend march in shivering below it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json (assembled VO
// 34.03 s, no tempo fix needed; TOTAL padded to 1040 =
// 34.67 s so the render splits into exactly 20 windows
// of 52 frames — the new 20-parallel rule, 29 Nov 2026).
// Line starts (frames): 2, 164, 325, 414, 537, 680, 787, 887.
export const L: number[] = [2, 164, 325, 414, 537, 680, 787, 887, 1040];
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
// Every camera looks roughly along -Z. Seven stage sets
// are spread across the frozen valley, one per shot.
// Portrait half-FOV is only ~13-16 deg, so the heroes
// stay within |x| <= 2.6 of each shot camera's axis.
// Shot 1 + 7 share the village square (loop bookend).
export const THERM_POS: V3 = [0, 0, -16];
export const HERO_SPOT: V3 = [1.3, 0, 2.6];
export const FRIEND_SPOT: V3 = [-0.9, 0, 3.1];
export const TREK_HERO: V3 = [-26.5, 0, 2.0];
export const TREK_FRIEND: V3 = [-25.2, 0, 2.6];
export const FROST_HERO: V3 = [25.4, 0, 0.5];
export const FROST_FRIEND: V3 = [27.0, 0, 1.0];
export const CAR_POS: V3 = [-25.5, 0, -14];
export const CAR_DEAD_POS: V3 = [-21.6, 0, -15.5];
export const AUTO_HERO: V3 = [-26.7, 0, -8.5];
export const AUTO_FRIEND: V3 = [-24.1, 0, -8.8];
export const HOUSE_POS: V3 = [-52, 0, -19];
export const PEN_HERO: V3 = [-53.1, 0, -12.5];
export const PEN_FRIEND: V3 = [-50.7, 0, -12.8];
export const FIRE_POS: V3 = [0, 0, -36];
export const DIG_POS: V3 = [-3.1, 0, -34.2];
export const FAN_POS: V3 = [3.3, 0, -34.4];
export const FIRE_HERO: V3 = [1.7, 0, -31.4];
export const FIRE_FRIEND: V3 = [-1.5, 0, -31.1];
export const TABLE_POS: V3 = [-1.4, 0, -12.6];
export const EAT_HERO: V3 = [0.9, 0, -11.3];
export const EAT_FRIEND: V3 = [2.05, 0, -11.9];
export const EAT_LOCAL: V3 = [-1.5, 0, -13.4];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day"];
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
    case 1: // HOOK: the giant thermometer fills the
      // mid-ground, snow falling; heroes march in below
      return full(dolly([1.2, 3.2, 13.5], [0, 2.6, -20], Math.exp(-0.00012 * lf), { fov: 50 }));
    case 2: // THE VALLEY: endless snow mountains, a
      // frozen river, the tiny smoking village; the pair
      // trek the snow road — dolly wide to medium
      return full(dolly([-25.6, 3.8, 12.5], [-26, 2.0, -30], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 }));
    case 3: // EYELASHES FREEZE: low close-up, breath
      // clouds thick, frost on brows
      return full(dolly([26.2, 2.1, 7.6], [26.2, 1.55, -10], Math.exp(-0.0003 * lf), { fov: 44, roll: -0.006 }));
    case 4: // ENGINES NEVER OFF: the running car
      // steaming at idle, its dead twin buried in snow
      return full(dolly([-25.4, 2.8, -1.0], [-25.4, 1.8, -26], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // RE-HOOK: FROZEN INK — the house yard; the
      // hero's pen dies mid-stroke, kids run inside
      return full(dolly([-51.9, 2.6, -4.0], [-51.9, 1.8, -24], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.005 }));
    case 6: // GRAVES THAWED WITH FIRE: the bonfire on
      // the frozen ground, a pick bouncing off the ice
      return full(dolly([0, 3.0, -19.5], [0, 1.8, -40], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // TWIST + PUNCHLINE: stroganina at the
      // square — camera pulls back out to the shot-1
      // framing (thermometer + village) for the loop
      return full({
        pos: mix3([0.8, 2.4, -3.5], [1.2, 3.2, 13.5], smooth(clamp01((u - 0.45) / 0.55))),
        look: mix3([0.3, 1.6, -16], [0, 2.6, -20], smooth(clamp01((u - 0.45) / 0.55))),
        fov: 48 + 2 * smooth(clamp01((u - 0.45) / 0.55)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const s = shotAt(f);
  if (s.id === 3) return { cInf: 0.35, focus: () => [26.2, 1.5, 0.7] };
  return { cInf: 0 };
};
