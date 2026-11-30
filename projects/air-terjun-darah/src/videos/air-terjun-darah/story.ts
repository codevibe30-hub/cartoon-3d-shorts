// Timeline of the Air Terjun Darah (Blood Falls)
// short (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character moves
// in every shot, brighter tone) — in the SAMPLE
// three.js style: flat 2D bean-head sprites acting
// inside a 3D toon world. BLOOD FALLS, Taylor
// Glacier, McMurdo Dry Valleys, Antarctica: a
// blood-red waterfall spills from a crack in the
// white glacier — ancient seawater sealed under
// the ice for nearly two million years, three
// times saltier than the ocean, loaded with iron
// that RUSTS red the moment it meets the air, with
// ancient microbes alive inside it. Line
// boundaries live in the L array (start frame of
// each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the falls itself — a
// giant red cascade bursting from the white
// glacier face, spray flying, the duo tiny beside
// it pointing in disbelief.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 104, 260, 410, 519, 641, 792, 909, 1040];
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
// sets along X: A the falls hook (also the closing
// set), B the ice-valley trek, C the glacier crack
// close-up, D the under-ice trapped lake (shots 3
// and 5), E the rust-pour demo. The glacier face
// stands at z=-16ish; the cast acts on the snow in
// front of it. Portrait half-FOV is only ~13-16
// deg, so the heroes stay within |x| <= 2.6 of
// each shot camera's axis; corridors were checked
// for the WHOLE move of every shot: no ice block,
// drift or rock stands between a camera and its
// actors, and the falls stays dominant in frame 0.
export const FALLS_A: V3 = [0, 0, -16];      // set A glacier face + falls
export const GUIDE_POS: V3 = [-1.7, 0, -2.9];
export const HERO_SPOT: V3 = [1.0, 0, -2.4];
export const FRIEND_SPOT: V3 = [-0.3, 0, -3.1];
export const PHOTO_POS: V3 = [3.6, 0, -6.0];   // photographer in the closing shot
export const VALLEY_B: V3 = [-30, 0, -18];     // set B ice valley
export const TREK_GUIDE: V3 = [-31.8, 0, -4.6];
export const TREK_HERO: V3 = [-30.6, 0, -4.2];
export const TREK_FRIEND: V3 = [-29.2, 0, -4.9];
export const CRACK_C: V3 = [30, 0, -15];       // set C the crack
export const CR_GUIDE: V3 = [28.8, 0, -2.9];
export const CR_HERO: V3 = [31.3, 0, -2.5];
export const CR_FRIEND: V3 = [29.9, 0, -3.2];
export const LAKE_D: V3 = [60, 0, -14];         // set D under-ice lake
export const LK_GUIDE: V3 = [58.3, 0, -4.9];
export const LK_HERO: V3 = [61.2, 0, -3.7];
export const LK_FRIEND: V3 = [59.7, 0, -3.3];
export const RUST_E: V3 = [90, 0, -14];         // set E the rust demo
export const MOUND_POS: V3 = [90, 0, -8.5];     // the white snow mound
export const RS_GUIDE: V3 = [88.7, 0, -3.3];
export const RS_HERO: V3 = [91.4, 0, -2.9];
export const RS_FRIEND: V3 = [90.0, 0, -3.7];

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
    case 1: // HOOK: the giant red falls fills the
      // frame — bursting from the crack high in the
      // white glacier face, crashing to the red
      // pool; the trio stand small on the snow at
      // its side pointing up; slow push-in
      return full(dolly([0.4, 3.4, 6.0], [0, 4.4, -16], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE VALLEY: a wide establishing of
      // the McMurdo ice valley — the glacier tongue
      // far ahead with its red streak; the trio
      // treks through blowing snow toward it;
      // gentle dolly-in
      return full(dolly([-29.2, 4.4, 15], [-30, 1.2, -18], Math.exp(-0.0003 * lf), { fov: 50, roll: 0.005 }));
    case 3: // THE TRAPPED LAKE: inside the blue
      // ice cave under the glacier — the dark red
      // brine lake sealed away, icicles hanging;
      // the trio stand at its shore in wonder;
      // slow dolly
      return full(dolly([60.3, 2.6, 5.8], [60, 1.6, -14], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE CRACK: close on the glacier face
      // — red brine seeps and streams from the
      // crack; the researcher scoops a sample jar
      // and lifts it to the light; the hero leans
      // in close; gentle push
      return full(dolly([30.2, 2.6, 4.8], [30, 3.6, -15], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE MICROBES: back in the ice cave,
      // closer over the lake — thousands of glowing
      // microbe motes swirl alive in the dark red
      // water; the trio crane over the shore
      return full(dolly([60.2, 1.8, 2.4], [60, 0.9, -12], Math.exp(-0.00025 * lf), { fov: 50 }));
    case 6: // THE RUST: on the white snowfield by
      // the crack — the researcher pours the sample
      // onto pure white snow and a RED stain blooms
      // across it live; the duo jump back, then
      // crack up: it is only rust
      return full(dolly([90.3, 2.3, 5.0], [90, 1.0, -8.5], Math.exp(-0.0003 * lf), { fov: 49 }));
    case 7: // PUNCHLINE + LOOP: the full falls
      // wide again — the photographer fires away,
      // the duo laugh and wave out, a penguin
      // crosses; the camera pulls back and up,
      // widening toward the shot-1 scale
      return full({
        pos: mix3([0.4, 2.7, 2.8], [0.4, 5.4, 11.5], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([0, 3.6, -16], [0, 3.2, -16], smooth(clamp01((u - 0.2) / 0.7))),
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
