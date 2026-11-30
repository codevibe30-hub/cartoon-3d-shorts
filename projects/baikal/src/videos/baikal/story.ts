// Timeline of the Lake Baikal short (Fafnir-ID format
// BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim boards,
// EVERY character moves in every shot, brighter tone)
// — in the SAMPLE three.js style (Baginda Raja 29 Nov
// 2026 ~18:48 WIB): flat 2D bean-head sprites acting
// inside a 3D toon world. Lake Baikal, Siberia in
// winter: the deepest lake on Earth (1,642 m) holding
// a fifth of the world's surface fresh water, frozen
// under ice so clear it reads like glass — dark water
// and fish visible beneath your feet — thick enough
// for an official truck ice road, home to the nerpa
// freshwater seal and the transparent golomyanka
// fish. Line boundaries live in the L array (start
// frame of each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8. VISUAL CORE: frame 0 is
// the clear ice itself — glowing cracks spreading
// under the duo's feet, dark water below.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (assembled 30 Nov): VO total 33.657 s; TOTAL
// padded to 1040 = 34.67 s so the render splits into
// exactly 20 windows of 52 frames — the 20-parallel
// rule, 29 Nov 2026. The last line ends ~33.59 s;
// the final ~1 s of shot 7 is the wave-out over
// music (no tempo fix: 33.657 < 34.21).
// Line starts (frames): 2, 150, 297, 433, 552, 663, 793, 900.
export const L: number[] = [2, 150, 297, 433, 552, 663, 793, 900, 1040];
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
// are spread across the frozen lake, one per shot
// group. Portrait half-FOV is only ~13-16 deg, so the
// heroes stay within |x| <= 2.6 of each shot camera's
// axis. Shot 1 + 7 share the clear-ice stage (loop
// bookend) — the proven Socotra/Mumi geometry: duo
// spots sit ~8 deg off-axis, bodies to ~12.4 deg vs
// the ~14.3 deg portrait half-FOV. Camera corridors
// were checked for the WHOLE move of every shot: no
// foreground prop (cones, sled, bucket, hole rims)
// stands between a camera and its actors, and every
// actor stays inside the frame cone from the first
// to the last frame of each dolly.
export const ICE_POS: V3 = [0, 0, -10];       // the great glowing crack cluster, set A
export const GUIDE_POS: V3 = [-2.7, 0, -14.4];
export const HERO_SPOT: V3 = [0.9, 0, -1.6];
export const FRIEND_SPOT: V3 = [-0.5, 0, -1.3];
export const HOLE_A: V3 = [3.1, 0, -8.6];      // nerpa breathing hole beside set A (shot 7)
export const TREK_HERO: V3 = [-26.5, 0, 2.0];
export const TREK_FRIEND: V3 = [-25.2, 0, 2.6];
export const TREK_GUIDE: V3 = [-27.2, 0, 3.0];
export const HOLE_POS: V3 = [26, 0, -13];      // the water/fishing hole, set C
export const HOLE_GUIDE: V3 = [24.1, 0, -10.2];
export const SCOOP_HERO: V3 = [25.3, 0, -6.2];
export const SCOOP_FRIEND: V3 = [27.1, 0, -6.6];
export const ROAD_POS: V3 = [-52, 0, -16];     // the ice road centre line, set D
export const ROAD_GUIDE: V3 = [-54.0, 0, -8.8];
export const ROAD_HERO: V3 = [-52.3, 0, -7.4];
export const ROAD_FRIEND: V3 = [-50.5, 0, -7.7];
export const SEAL_HOLE: V3 = [49, 0, -13];     // the nerpa hole, set E
export const SEAL_GUIDE: V3 = [49.2, 0, -11.9];
export const SEAL_HERO: V3 = [47.7, 0, -9.0];
export const SEAL_FRIEND: V3 = [50.7, 0, -9.3];
export const FISH_POS: V3 = [78, 0, -13];      // the glass-ice fish stage, set F
export const FISH_GUIDE: V3 = [78.2, 0, -10.8];
export const FISH_HERO: V3 = [77.1, 0, -7.4];
export const FISH_FRIEND: V3 = [79.4, 0, -7.7];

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
    case 1: // HOOK: the clear ice fills the
      // mid-ground — glowing cracks under the duo's
      // feet, dark water and fish below the glass;
      // the guide points at the cracks; the duo march
      // in below and gape down at their own feet —
      // camera pushed in close, corridor kept clear
      // of the crack cluster's near edge
      return full(dolly([0.8, 2.6, 6.0], [0, 2.2, -17], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE SCALE TREK: the endless frozen
      // lake to the snowy mountains, taiga at the
      // shore; the trio treks the ice dragging a
      // small sled — dolly wide to medium
      return full(dolly([-25.6, 3.8, 12.5], [-26.3, 2.0, -30], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 }));
    case 3: // THE WATER HOLE: the guide hauls a
      // bucket of crystal-clear water out of the ice
      // hole; the hero holds a small jumping fish;
      // the friend points at the glass-clear bucket
      return full(dolly([26.2, 2.7, 2.0], [26, 2.0, -24], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE ICE ROAD: marker cones and tyre
      // tracks on the ice; a truck rolls slowly past
      // BEHIND the trio (road at z=-16, trio at
      // z~-8, camera corridor never crosses the road)
      return full(dolly([-51.6, 2.9, -0.5], [-51.6, 1.9, -26], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE NERPA: close on the seal's
      // breathing hole — the nerpa pops up, splashes,
      // dives, pops up again; the duo crouch at the
      // hole rim, delighted; camera nearer + lower
      return full(dolly([49.3, 2.4, 3.2], [49.1, 1.5, -17], Math.exp(-0.0003 * lf), { fov: 47, roll: 0.005 }));
    case 6: // RE-HOOK: THE GLASS FISH — the trio
      // kneel on the clearest ice, staring DOWN:
      // translucent golomyanka glide beneath the
      // glass, lit by the guide's torch beam; the
      // look point rides lower so the under-ice
      // swimmers stay mid-frame the whole shot
      return full(dolly([78.2, 2.6, 2.8], [78.1, 1.1, -19], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // TWIST + PUNCHLINE: the ice highway —
      // back at the clear-ice stage the camera pulls
      // out to the shot-1 framing while tiny vehicles
      // cross the far ice road, the duo skate in
      // place and wave, and the nerpa pops up in the
      // side hole for the loop back to frame 0
      return full({
        pos: mix3([0.8, 2.4, -3.5], [0.8, 2.6, 6.0], smooth(clamp01((u - 0.45) / 0.55))),
        look: mix3([0.3, 1.6, -16], [0, 2.2, -17], smooth(clamp01((u - 0.45) / 0.55))),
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
