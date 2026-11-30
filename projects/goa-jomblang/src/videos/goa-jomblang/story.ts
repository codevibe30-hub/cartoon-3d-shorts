// Timeline of the Goa Jomblang short (Fafnir-ID
// format BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim
// boards, EVERY character moves in every shot,
// brighter tone) — in the SAMPLE three.js style:
// flat 2D bean-head sprites acting inside a 3D toon
// world. GOA JOMBLANG, Gunungkidul, Yogyakarta: a
// collapsed vertical cave (sinkhole) ±60 m deep and
// ±50 m wide; the only way down is ONE rope, lowered
// by hand; an ancient forest grows trapped on the
// cave floor; and near noon a single shaft of
// sunlight — the famous "cahaya surga" — falls
// straight from the mouth to the floor for just a
// few minutes. Line boundaries live in the L array
// (start frame of each script line + total), derived
// from voice/line_starts.json. 8 VO lines over 7
// shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the sinkhole itself — a
// giant round hole with the light beam already
// falling straight to the glowing forest floor,
// dust motes dancing inside the beam, the duo tiny
// at the rim pointing down.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 133, 245, 376, 518, 634, 782, 907, 1040];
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
// Every camera looks roughly along -Z. The sinkhole
// is a cylinder shaft: rim at y=0, floor at y=-22
// (compressed scale — reads as ±60 m deep). RIM sets
// (A hook, B wide doline, C the rope rig) carry the
// full shaft with the forest floor far below; FLOOR
// sets (D ancient forest, E look-up, F the beam) are
// built at floor level (local y=0) inside a rock
// wall ring. Portrait half-FOV is only ~13-16 deg,
// so the heroes stay within |x| <= 2.6 of each shot
// camera's axis; corridors were checked for the
// WHOLE move of every shot: no rim rock, tree or
// wall stands between a camera and its actors, and
// the roped hero of shot 3 stays whole (head to
// boots) inside the frame cone for the full descent.
export const HOLE_A: V3 = [0, 0, -16];      // set A sinkhole centre (rim y=0, floor y=-22)
export const GUIDE_POS: V3 = [-1.05, 0, -2.6];
export const HERO_SPOT: V3 = [1.1, 0, -2.3];
export const FRIEND_SPOT: V3 = [-0.4, 0, -2.8];
export const HOLE_B: V3 = [-30, 0, -18];    // set B wide doline
export const TREK_GUIDE: V3 = [-31.8, 0, -4.6];
export const TREK_HERO: V3 = [-30.6, 0, -4.2];
export const TREK_FRIEND: V3 = [-29.2, 0, -4.9];
export const HOLE_C: V3 = [30, 0, -15];     // set C the rig
export const RIG_ANCHOR: V3 = [31.7, 0, -5.4]; // A-frame top over the edge
export const RIG_GUIDE: V3 = [28.9, 0, -2.6];
export const RIG_FRIEND: V3 = [27.9, 0, -3.1];
export const WINCH_POS: V3 = [30.3, 0, -1.2];
export const FLR_GUIDE: V3 = [58.5, 0, -4.6];   // set D floor forest
export const FLR_HERO: V3 = [61.0, 0, -3.4];
export const FLR_FRIEND: V3 = [59.6, 0, -3.0];
export const UP_GUIDE: V3 = [88.6, 0, -5.8];    // set E look-up
export const UP_HERO: V3 = [90.9, 0, -5.5];
export const UP_FRIEND: V3 = [89.7, 0, -5.0];
export const BEAM_POS: V3 = [120, 0, -13];      // set F the beam pool
export const BM_GUIDE: V3 = [117.8, 0, -5.0];
export const BM_HERO: V3 = [120.9, 0, -4.2];
export const BM_FRIEND: V3 = [119.4, 0, -3.8];
export const PHOTO_POS: V3 = [123.6, 0, -5.6];  // the guest photographer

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
    case 1: // HOOK: the giant hole fills the frame,
      // the beam already falling straight to the
      // glowing forest floor 22 units below, dust
      // dancing in it; the trio stand small at the
      // near rim pointing down; slow push-in
      return full(dolly([0.4, 7.0, 4.5], [0, -8, -16], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE DOLINE: a wide establishing of
      // the whole collapsed hole in the green karst
      // hills — the trio treks the rim path toward
      // it as birds cross the sky; gentle dolly-in
      return full(dolly([-29.2, 6.8, 17], [-30, -2.5, -18], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 3: // THE ROPE: at the rig the guide clips
      // the hero in and the winch crew lower him —
      // he hangs WHOLE on the single rope over the
      // black shaft, swaying gently as he sinks;
      // the camera tilts down with him a touch
      return full({
        pos: mix3([30.2, -6.5, -13.5], [30.2, -7.5, -13.0], smooth(clamp01((u - 0.15) / 0.7))),
        look: mix3([31.7, -1.5, -5.4], [31.7, -2.6, -5.4], smooth(clamp01((u - 0.15) / 0.7))),
        fov: 50,
      });
    case 4: // THE ANCIENT FOREST: down on the cave
      // floor — giant ferns, mossy purba trees, drips
      // falling; the trio land and look around in
      // wonder under the green gloom; slow dolly
      return full(dolly([60.3, 2.5, 5.6], [60, 1.7, -14], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 5: // NOON APPROACHES: a LOW angle from the
      // floor straight up the shaft — the round sky
      // opening far above brightens as the sun
      // slides over it; the trio crane their necks
      return full(dolly([90.2, 0.8, 6.5], [90, 6.0, -13], Math.exp(-0.0002 * lf), { fov: 50 }));
    case 6: // CAHAYA SURGA: the beam CRASHES down —
      // a brilliant column of light striking the
      // forest floor, dust motes swirling inside it;
      // the trio at its edge, the hero reaching a
      // hand into the light; a photographer fires
      return full(dolly([120.4, 2.6, 6.2], [120, 2.4, -13], Math.exp(-0.0003 * lf), { fov: 49 }));
    case 7: // PUNCHLINE + LOOP: the beam thins as
      // its few minutes pass; the photographer packs
      // up delighted, the duo laugh in the last of
      // the light; the camera pulls back and up,
      // widening toward the shot-1 scale
      return full({
        pos: mix3([120.4, 2.5, 2.6], [120.4, 4.6, 9.8], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([120.1, 2.0, -13], [120, 0.5, -13], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 48 + 2 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
