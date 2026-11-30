// Timeline of the Bekantan short (Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards,
// EVERY character moves in every shot, brighter tone)
// — in the SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world. The bekantan
// (proboscis monkey), endemic to Borneo's mangrove
// rivers: a male whose nose grows 10 cm long and
// hangs over his mouth, a pot belly that ferments
// leaves, webbed feet that make this primate a real
// swimmer — dives of 20 m to escape crocodiles — and
// babies born with blue faces. Line boundaries live
// in the L array (start frame of each script line +
// total), derived from voice/line_starts.json. 8 VO
// lines over 7 shots: shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the giant swaying nose
// itself, huge on its branch over the river.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 167, 287, 419, 552, 682, 790, 888, 1040];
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
// Every camera looks roughly along -Z. Six stage sets
// are spread along the mangrove river bank, one per
// shot group. Portrait half-FOV is only ~13-16 deg, so
// the heroes stay within |x| <= 2.6 of each shot
// camera's axis. Shots 1 + 7 share the big riverside
// tree (loop bookend) — the proven Socotra/Mumi/Baikal
// geometry: duo spots ~8 deg off-axis, bodies to
// ~12.4 deg vs the ~14.3 deg portrait half-FOV.
// Camera corridors were checked for the WHOLE move of
// every shot: no foreground prop (boardwalk posts,
// jetty, branches) stands between a camera and its
// actors, and every actor stays inside the frame cone
// from the first to the last frame of each dolly.
// The river surface runs along z <= -13 everywhere;
// perch branches hang over the bank at z -9..-12.5.
export const PERCH_A: V3 = [0.3, 2.0, -9.0];   // the big male's branch, set A (shots 1+7)
export const GUIDE_POS: V3 = [-2.6, 0, -3.4];
export const HERO_SPOT: V3 = [0.9, 0, -1.6];
export const FRIEND_SPOT: V3 = [-0.5, 0, -1.3];
export const TREK_HERO: V3 = [-26.5, 0.5, 1.8];   // boardwalk deck y=0.5, set B
export const TREK_FRIEND: V3 = [-25.2, 0.5, 2.4];
export const TREK_GUIDE: V3 = [-27.3, 0.5, 2.8];
export const PERCH_C: V3 = [26.0, 3.0, -10.0];     // the displaying male, set C
export const PERCH_C2: V3 = [28.1, 2.1, -10.6];    // two females, lower branch
export const DSP_GUIDE: V3 = [24.0, 0, -4.6];
export const DSP_HERO: V3 = [25.4, 0, -3.4];
export const DSP_FRIEND: V3 = [27.3, 0, -3.8];
export const PERCH_D: V3 = [52.0, 1.5, -9.0];      // the leaf-fermenting belly, set D
export const FED_GUIDE: V3 = [49.6, 0, -4.4];
export const FED_HERO: V3 = [51.2, 0, -3.6];
export const FED_FRIEND: V3 = [53.1, 0, -3.9];
export const PERCH_E: V3 = [78.0, 2.6, -12.5];     // branch over the water, set E
export const SWIM_Z = -14.6;                       // the swimmer's lane
export const SWM_GUIDE: V3 = [78.1, 0, -7.4];
export const SWM_HERO: V3 = [76.8, 0, -5.4];
export const SWM_FRIEND: V3 = [79.4, 0, -5.7];
export const DIVE_POS: V3 = [104.0, 0, -13.8];     // the underwater glide, set F
export const DIV_GUIDE: V3 = [104.2, 0.35, -7.2];  // jetty deck y=0.35
export const DIV_HERO: V3 = [103.0, 0.35, -5.6];
export const DIV_FRIEND: V3 = [105.4, 0.35, -5.9];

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
    case 1: // HOOK: the bekantan fills the upper
      // frame on his branch — the giant nose swaying
      // since frame 0 — while the duo march in below
      // and gape up at him; camera pushed in close,
      // corridor clear of the branch and the trunk
      return full(dolly([0.6, 2.7, 5.6], [0.1, 2.5, -15], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE TROOP PANORAMA: the endless
      // mangrove river; the trio treks the boardwalk
      // while bekantan sit and swing in the trees
      // behind the far bank — dolly wide to medium
      return full(dolly([-25.6, 3.6, 12.0], [-26.3, 1.9, -28], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 }));
    case 3: // THE DISPLAY: the male on his high
      // branch sways his great nose as two females
      // edge closer on the lower branch; the trio
      // below point up, comparing noses
      return full(dolly([26.2, 2.7, 2.2], [26.1, 2.3, -23], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE BELLY: the bekantan sits low over
      // the bank stuffing leaves into his mouth, his
      // fermentation belly round as a drum; the duo
      // pat their own bellies and laugh
      return full(dolly([52.2, 2.5, 2.0], [52.0, 1.9, -23], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE SWIM: from his branch over the
      // water the bekantan LEAPS, splashes down and
      // swims the river with just his nose and head
      // above the surface; the trio cheers at the bank
      return full(dolly([78.2, 2.4, 3.4], [78.1, 1.3, -19], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.005 }));
    case 6: // RE-HOOK: THE DIVE — under the surface
      // the bekantan glides a long way down the river
      // trailing bubbles, while a crocodile's shadow
      // slides along the far bank and turns away;
      // the trio kneel on the jetty staring down
      return full(dolly([104.2, 2.3, 3.0], [104.1, 1.0, -19], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // TWIST + PUNCHLINE: the blue-faced
      // baby — back at the big tree the camera pulls
      // out to the shot-1 framing: a mother bekantan
      // holds her blue-faced baby on the branch, the
      // great male sways his nose beside them, and
      // the duo wave goodbye under the tree
      return full({
        pos: mix3([0.6, 2.3, -3.2], [0.6, 2.7, 5.6], smooth(clamp01((u - 0.45) / 0.55))),
        look: mix3([0.2, 1.9, -14], [0.1, 2.5, -15], smooth(clamp01((u - 0.45) / 0.55))),
        fov: 48 + 1 * smooth(clamp01((u - 0.45) / 0.55)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
