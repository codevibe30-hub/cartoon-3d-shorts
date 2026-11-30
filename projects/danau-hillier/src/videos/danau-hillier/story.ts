// Timeline of the Danau Hillier (Lake Hillier)
// short (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character moves
// in every shot, brighter tone) — in the SAMPLE
// three.js style: flat 2D bean-head sprites acting
// inside a 3D toon world. LAKE HILLIER, Middle
// Island, Western Australia: a bubblegum-PINK salt
// lake sitting right beside the blue Southern
// Ocean, split only by a strip of woodland and
// sand. Its pink is PERMANENT — bottled, it stays
// pink — brewed by Dunaliella salina algae and
// salt-loving bacteria making carotenoid pigment
// in water about eight times saltier than the sea,
// Dead-Sea grade, yet harmless to human skin.
// Line boundaries live in the L array (start frame
// of each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the lake itself — a giant
// pink water surface already rippling, green
// woodland across it, a strip of blue ocean at the
// horizon, the duo small on its sandy shore.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 124, 256, 372, 529, 659, 771, 889, 1040];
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
// Every camera looks roughly along -Z. Five stage
// sets along X: A the lake shore hook (also the
// swim + closing set), B the strip between the
// pink lake and the blue ocean, C the bottle test,
// D the microbe shallows, E the salt-crust pans.
// The pink lake surface stands at z=-16ish; the
// cast acts on the sand in front of it. Portrait
// half-FOV is only ~13-16 deg, so the heroes stay
// within |x| <= 2.6 of each shot camera's axis;
// corridors were checked for the WHOLE move of
// every shot: no tree, bush or rock stands between
// a camera and its actors, and the pink lake stays
// dominant in frame 0. NO flat plane pokes above
// the silhouette of its set (the floating-rectangle
// lesson): every water plane lies flat at y<=0.1
// and every backdrop band stays below the tree line.
export const LAKE_A: V3 = [0, 0, -19];       // set A pink lake centre
export const GUIDE_POS: V3 = [-1.7, 0, -2.9];
export const HERO_SPOT: V3 = [1.0, 0, -2.4];
export const FRIEND_SPOT: V3 = [-0.3, 0, -3.1];
export const PHOTO_POS: V3 = [3.6, 0, -6.0];   // photographer in the closing shot
export const SWIM_GUIDE: V3 = [-2.2, 0, -3.6]; // shot 6 at set A shallows
export const SWIM_HERO: V3 = [0.9, 0, -3.3];
export const SWIM_FRIEND: V3 = [-0.6, 0, -2.9];
export const STRIP_B: V3 = [-30, 0, -18];      // set B the strip
export const STP_GUIDE: V3 = [-31.8, 0, -4.6];
export const STP_HERO: V3 = [-30.6, 0, -4.2];
export const STP_FRIEND: V3 = [-29.2, 0, -4.9];
export const BOTTLE_C: V3 = [30, 0, -16];      // set C the bottle test
export const BT_GUIDE: V3 = [28.8, 0, -2.9];
export const BT_HERO: V3 = [31.3, 0, -2.5];
export const BT_FRIEND: V3 = [29.9, 0, -3.2];
export const MICRO_D: V3 = [60, 0, -10];       // set D microbe shallows pool
export const MB_GUIDE: V3 = [58.3, 0, -4.9];
export const MB_HERO: V3 = [61.2, 0, -3.7];
export const MB_FRIEND: V3 = [59.7, 0, -3.3];
export const SALT_E: V3 = [90, 0, -12];        // set E the salt pans
export const SL_GUIDE: V3 = [88.7, 0, -3.3];
export const SL_HERO: V3 = [91.4, 0, -2.9];
export const SL_FRIEND: V3 = [90.0, 0, -3.7];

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
    case 1: // HOOK: the giant PINK lake fills the
      // frame — its rippling surface running back
      // to the green tree line, a strip of BLUE
      // ocean at the horizon; the trio stand small
      // on the sand at its shore; slow push-in
      return full(dolly([0.4, 3.4, 6.0], [0, 2.6, -19], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE STRIP: a wide establishing of
      // the narrow sand strip — the pink lake on
      // the left, the blue ocean surf on the
      // right; the trio walks the strip between
      // the two waters; gentle dolly-in
      return full(dolly([-29.2, 3.4, 14], [-30, 1.4, -18], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 3: // THE BOTTLE TEST: close at the shore
      // — the guide scoops pink lake water into a
      // glass bottle and lifts it to the light:
      // still pink; the hero leans right in;
      // gentle push
      return full(dolly([30.2, 2.6, 4.8], [30, 1.8, -16], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 4: // THE MICROBES: over the pink
      // shallows — thousands of orange-pink motes
      // (the pigment microbes) swirl alive in the
      // water; the trio crane over the shore
      // pointing; slow dolly down
      return full(dolly([60.3, 2.6, 5.8], [60, 0.9, -10], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 5: // THE SALT: the white salt-crust pans
      // at the lake edge — the guide lifts a chunk
      // of crust; behind, the pink lake lies empty:
      // no fish, no boats; gentle push
      return full(dolly([90.2, 2.6, 4.8], [90, 1.3, -12], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // THE SWIM TEST: back at the set-A
      // shallows, closer and lower — the friend
      // splashes pink water, the hero dips a foot
      // in and bursts out laughing: it is safe
      return full(dolly([-0.2, 2.3, 5.2], [-0.5, 1.0, -4], Math.exp(-0.0003 * lf), { fov: 49 }));
    case 7: // PUNCHLINE + LOOP: the full lake
      // wide again — the photographer fires away,
      // the duo laugh and wave out, a kangaroo
      // hops across; the camera pulls back and up,
      // widening toward the shot-1 scale
      return full({
        pos: mix3([0.4, 2.7, 2.8], [0.4, 5.4, 11.5], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([0, 2.6, -19], [0, 2.2, -19], smooth(clamp01((u - 0.2) / 0.7))),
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
