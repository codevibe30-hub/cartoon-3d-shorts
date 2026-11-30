// Timeline of the TARSIUS (Sulawesi) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character moves
// in every shot, brighter tone) — in the SAMPLE
// three.js style: flat 2D bean-head sprites acting
// inside a 3D toon world. TARSIUS, the tiny
// nocturnal primate of the Sulawesi forest: each
// eyeball is ~16 mm — BIGGER THAN ITS BRAIN — and
// the eyes cannot move in their sockets at all, so
// the head swivels 180 degrees like an owl's; giant
// ears hear ultrasound; one leap spans 5 metres.
// Line boundaries live in the L array (start frame
// of each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the tarsius itself — a
// GIANT tarsius clinging to a near trunk, already
// turning its huge-eyed head toward camera, the
// trio small below it in the bright dusk forest.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 121, 269, 396, 530, 675, 794, 913, 1040];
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
// Every camera looks roughly along -Z. Six stage
// sets along X: A the hook trunk clearing (also
// the closing set), B the dusk forest path, C the
// close branch, D the head-turn trunk, E the ear
// hunt, F the leap gap. Portrait half-FOV is only
// ~14-16 deg, so the heroes stay within |x| <= 2.2
// of each shot camera's axis; corridors were
// checked for the WHOLE move of every shot: no
// tree, bush or rock stands between a camera and
// its actors. NO flat plane pokes above the
// silhouette of its set (the floating-rectangle
// lesson): every ground card lies flat at y<=0.1
// and every backdrop stays below the canopy line.
export const TAR_A: V3 = [0.75, 1.55, -5.75];   // set A giant tarsius on the near trunk
export const TRUNK_A: V3 = [1.1, 0, -6.9];      // its trunk (world.ts builds it here)
export const GUIDE_POS: V3 = [-1.45, 0, -3.4];
export const HERO_SPOT: V3 = [0.1, 0, -3.0];
export const FRIEND_SPOT: V3 = [1.9, 0, -3.6];
export const PATH_B: V3 = [-30, 0, -14];       // set B the forest path
export const PB_GUIDE: V3 = [-31.2, 0, -4.2];
export const PB_HERO: V3 = [-30.1, 0, -3.7];
export const PB_FRIEND: V3 = [-28.9, 0, -4.5];
export const PB_TAR: V3 = [-33.2, 4.5, -12.5];  // a small wild tarsius watching from a branch
export const CLOSE_C: V3 = [30, 0, -11];       // set C the close branch
export const TAR_C: V3 = [30.15, 2.92, -10.8];
export const CC_GUIDE: V3 = [29.0, 0, -3.8];
export const CC_HERO: V3 = [30.2, 0, -3.3];
export const CC_FRIEND: V3 = [31.3, 0, -4.1];
export const TURN_D: V3 = [60, 0, -12.4];      // set D the head-turn trunk
export const TAR_D: V3 = [60.35, 1.5, -11.55];
export const TD_GUIDE: V3 = [59.1, 0, -3.7];
export const TD_HERO: V3 = [60.3, 0, -3.2];
export const TD_FRIEND: V3 = [61.4, 0, -4.0];
export const EAR_E: V3 = [90, 0, -11];         // set E the ear hunt
export const TAR_E: V3 = [89.6, 2.05, -10.6];
export const BEETLE_E: V3 = [90.9, 2.42, -9.7]; // the beetle on its leaf
export const EE_GUIDE: V3 = [89.0, 0, -3.8];
export const EE_HERO: V3 = [90.2, 0, -3.3];
export const EE_FRIEND: V3 = [91.3, 0, -4.1];
export const LEAP_F: V3 = [120, 0, -11];       // set F the leap gap
export const LEAP_FROM: V3 = [116.9, 3.1, -10.8];
export const LEAP_TO: V3 = [124.0, 3.0, -10.8];
export const MOTH_F: V3 = [120.3, 3.6, -10.5];
export const LF_GUIDE: V3 = [118.9, 0, -3.6];
export const LF_HERO: V3 = [120.1, 0, -3.1];
export const LF_FRIEND: V3 = [121.3, 0, -3.9];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["golden", "golden", "golden", "golden", "golden", "golden", "golden"];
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
    case 1: // HOOK: the GIANT tarsius fills the
      // upper frame — clinging to the near trunk,
      // its enormous eyes staring down camera, its
      // head already swivelling; the trio stand
      // small below, pointing up; slow push-in
      return full(dolly([0.2, 3.1, 5.4], [0.3, 2.9, -8], Math.exp(-0.00035 * lf), { fov: 50 }));
    case 2: // THE PATH: the trio walks the dusk
      // forest path — the guide leads with a
      // swaying lantern, fireflies drift, a small
      // wild tarsius watches from a branch;
      // gentle tracking dolly-in
      return full(dolly([-29.5, 2.8, 5.2], [-30, 1.7, -14], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 3: // THE FIXED EYES: close on the tarsius
      // on its branch — the giant eyes NEVER move;
      // only the whole head makes tiny adjustments;
      // the trio crane up at it; slow push
      return full(dolly([30.1, 2.8, 4.6], [30.1, 2.5, -10.8], Math.exp(-0.00045 * lf), { fov: 47 }));
    case 4: // THE HEAD TURN: the tarsius clings
      // with its BACK to camera — then its head
      // swivels a full 180 degrees to stare
      // straight back at us; gentle push
      return full(dolly([60.2, 2.9, 4.8], [60.25, 2.7, -11.6], Math.exp(-0.00035 * lf), { fov: 48 }));
    case 5: // THE EARS: the tarsius frozen on its
      // branch, giant ears rotating toward a
      // beetle rustling on a leaf — ultrasound
      // rings shimmer between them; slow dolly
      return full(dolly([90.1, 2.7, 4.6], [90.2, 2.3, -10.4], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 6: // THE LEAP: wide on the gap between
      // two trees — the tarsius launches, sails
      // five metres through the dusk air, snatches
      // the moth and lands on the far trunk; the
      // trio track it, jaws dropped; slight pan
      return full({
        pos: mix3([119.4, 3.1, 6.2], [120.6, 3.1, 6.2], smooth(u)),
        look: mix3([119.6, 2.7, -10.8], [120.8, 2.7, -10.8], smooth(u)),
        fov: 52,
      });
    case 7: // PUNCHLINE + LOOP: back at the hook
      // trunk — the giant tarsius stares and slowly
      // turns its head, the duo laugh and wave out
      // beside the guide; the camera pulls back and
      // up, widening toward the shot-1 scale
      return full({
        pos: mix3([0.2, 2.9, 3.4], [0.2, 4.8, 10.5], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([0.3, 2.9, -8], [0.3, 2.6, -8], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 2 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
