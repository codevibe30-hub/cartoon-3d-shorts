// Timeline of the TIWAH short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// TIWAH (Dayak Ngaju, Kalimantan Tengah): the
// dead are buried TWICE — the first burial is
// only temporary; 7-10 years later the grave
// is dug up, the bones are cleaned, wrapped in
// red cloth and moved to the sandung (bone
// house of ulin wood, lasting 100+ years), in
// a ceremony that can run 40 days nonstop.
// The soul is escorted to Lewu Tatau, the
// eternal land in the seventh heaven. A soul
// not yet Tiwah-ed is believed to still linger
// among the living. Tone: respectful — this
// is a sacred funeral rite, never mocked.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT carved wooden SANDUNG (bone house)
// on tall stilts, the hero pointing up at it
// in amazement while the family carries a red
// cloth bundle toward it.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — placeholder from the previous episode
// (91 words, VO 30.87 s); REGENERATED from
// voice/line_starts.json after the VO is
// assembled (88 words, expect ~31 s). TOTAL
// stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026. (The VO ends
// ~2.5 s before the render ends; the closing
// shot holds on the waving crowd.)
export const L: number[] = [2, 128, 267, 372, 501, 617, 733, 850, 1040];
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
// Dayak sets along X: A the sandung hook (0),
// B the grave digging (-30), C the bone
// cleaning (+30), D the sandung close-up
// (+60), E the Tiwah festival (+90), F the
// sapundu + buffalo, golden evening (+120), G
// the wide sunset closing with the sandung and
// the rising soul light (+150).
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered trees + street
// lamps, and the trio walking mid-clearing.
// Portrait half-FOV is only ~14-16 deg, so the
// actors stay within |x| <= 1.4 of the plaza
// axis; corridors were checked for the WHOLE
// move of every shot: no grave mound, table,
// tree or lamp stands between a camera and its
// actors. NO flat plane pokes above a set's
// silhouette (the floating-rectangle lesson):
// the sandung, the grave mound, the gongs, the
// sapundu and the buffalo are full 3D volumes
// — never a bare vertical plane.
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

// The BALIAN's spot per shot: [x off set
// centre, z]. Shots 2, 3 and 6 use him (praying
// at the grave, washing the bones, praying at
// the sapundu); shot 7 waves in the closing;
// other shots park him out of the corridor.
export const BALIAN_SPOTS: [number, number][] = [
  [0, -8.0], [2.2, -9.5], [-1.6, -12.5],
  [0, -8.0], [0, -8.0], [-2.6, -9.0], [-2.2, -8.5],
];
// The DANCER's spot per shot: [x off set
// centre, z]. Only shots 5 and 7 use her (the
// festival dance, the closing dance); other
// shots park her out of the corridor.
export const DANCER_SPOTS: [number, number][] = [
  [0, -8.0], [0, -8.0], [0, -8.0],
  [0, -8.0], [-2.2, -9.0], [0, -8.0], [2.2, -8.5],
];

// Background family per shot: [x off set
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
export const GRAVE_B: KidSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const BONE_C: KidSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const SANDUNG_D: KidSpot[] = [
  [-3.0, -9.0, 1, 2], [3.4, -9.0, 1, 1], [-5.0, -7.0, 0.8, 6], [5.0, -7.2, 0.8, 7],
];
export const FEST_E: KidSpot[] = [
  [-4.4, -9.8, 0.8, 0], [-2.2, -6.2, 0.8, 1], [3.6, -9.0, 0.8, 2], [2.9, -6.2, 0.8, 3],
  [3.8, -11.0, 0.8, 8], [-3.8, -10.5, 0.8, 9],
];
export const SAPUNDU_F: KidSpot[] = [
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
// evening at the sapundu, shot 7 is golden
// sunset over the sandung (characters stay
// readable, front warm key).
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
    case 1: // HOOK: the GIANT SANDUNG IS the frame —
      // a HUGE carved wooden bone house on tall
      // stilts, the hero pointing up at it in
      // amazement while the trio ALREADY stand
      // at the plaza and the family carries a
      // red cloth bundle toward it. A slow
      // dolly toward the sandung.
      return full(dolly([0.3, 5.6, 8.0], [0.3, 3.7, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE GRAVE DIGGING: the family
      // digging open the grave mound, the
      // balian praying beside it, the red
      // bundle waiting; the trio walking
      // along the mound; slow push-in
      return full(dolly([-29.8, 4.0, 4.6], [-29.8, 2.8, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE BONE CLEANING: the balian
      // washing white bones in a basin and
      // wrapping them in red cloth on a mat,
      // the hero holding the bundle carefully;
      // slow push-in. The basin sits LEFT of
      // the trio so the hero never occludes it.
      return full(dolly([28.4, 3.0, 2.6], [28.4, 2.0, -10.5], Math.exp(-0.0003 * lf), { fov: 50 }));
    case 4: // THE SANDUNG CLOSE-UP: the ulin
      // wood bone house on its tall carved
      // stilts, the trio looking up at it;
      // gentle tracking. The sandung is big
      // and high, so the camera looks UP at it.
      return full(dolly([60.4, 3.2, 4.8], [60, 4.5, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 5: // THE FESTIVAL (re-hook): Dayak
      // dancers circling, the big gong
      // ringing, colourful cloth banners
      // waving, drums beating; the dancer
      // leading, the hero pointing at the
      // gong in his raised hand; a slow dolly
      return full(dolly([90.1, 4.0, 4.8], [90.1, 2.8, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: { // THE SAPUNDU (golden evening):
      // the carved sapundu post, the buffalo
      // tied beside it, the balian praying,
      // gongs behind; the hero warning with
      // his raised hand; the camera TRACKS the
      // hero so he stays centred.
      const tx = 0.02;
      const d = 1 - Math.pow(1 - u, 2);
      return full({
        pos: [120.2 + 0.5 * d, 3.4 - 0.2 * d, 6.0 + 0.8 * d],
        look: [120 + tx * 0.7, 2.6, -12],
        fov: 48,
      });
    }
    case 7: // THE WIDE SUNSET + PUNCHLINE
      // LOOP: the sandung at sunset — the
      // golden soul light rising to the sky,
      // the trio and the family laughing and
      // waving goodbye as the camera pulls
      // back and up over the whole clearing.
      // The pull-back STARTS further back and
      // higher so the whole sandung + sky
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
