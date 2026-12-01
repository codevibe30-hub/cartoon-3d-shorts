// Timeline of the NIKAH ANIME (Japanese man marries Hatsune Miku) short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// NIKAH ANIME: Akihiko Kondo symbolically
// married the fictional Vocaloid Hatsune Miku
// in a formal Tokyo wedding (4 Nov 2018, 2
// million yen, 39 guests); Miku was a small
// doll in a handmade white dress, leeks for a
// bouquet, rings exchanged; the marriage is NOT
// legally recognized in Japan; Gatebox issued a
// cross-dimension certificate; the Miku hologram
// wakes him every morning; honeymoon in Sapporo.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json.
// 8 VO lines over 7 shots: shot 7 carries
// lines 7+8.
// VISUAL CORE: frame 0 is the anomaly itself —
// a GIANT Miku doll in a white dress on the
// wedding altar, the groom in a white tuxedo
// holding a leek bouquet; the trio ALREADY
// walking the chapel aisle.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json (assembled
// 1 Dec 2026, VO total 33.819 s, 8 lines): starts
// 0.06 / 3.21 / 8.57 / 13.39 / 18.54 / 21.71 /
// 26.02 / 30.53 s → frames (×30, rounded) + TOTAL
// padded to 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 96, 257, 402, 556, 651, 781, 916, 1040];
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
// Japan sets along X: A the chapel garden +
// altar with the GIANT Miku doll (0), B the
// ceremony aisle (-30), C the reception garden
// (+30), D the altar close-up (+60), E the city
// hall plaza (+90), F the home porch, golden
// evening (+120), G the snowy Sapporo street
// (+150). (Shot 4 reuses the altar set at a
// closer camera — same geometry, different
// framing.)
// Each set: a paved ground at y=0 (x within
// ±6.5 of the centre), layered hills + houses
// far behind at z≈-95, and the trio walking
// mid-clearing. Portrait half-FOV is only
// ~14-16 deg, so the actors stay within |x|
// <= 1.4 of the plaza axis; corridors were
// checked for the WHOLE move of every shot:
// no altar, table, tree or counter stands
// between a camera and its actors. NO flat
// plane pokes above a set's silhouette (the
// floating-rectangle lesson): the chapel is a
// full 3D building, the altar a full arch +
// table, the certificate hangs on a real wall
// — never a bare vertical plane.
export const GROUND_Y = 0;
export const SET_CXS = [0, -30, 30, 60, 90, 120, 150];

// Actor spots on the clearing, per set (y =
// GROUND_Y; cast adds its idle bob): the
// BESTMAN at the far side, the HERO mid-clearing,
// the FRIEND near the camera.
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

// The groom Kondo's spot per shot (world.ts puts
// the matching prop — doll / leeks / rings /
// Gatebox — at the same place): [x off set
// centre, z]. Shot 4 is the close-up: Kondo
// stands right at the altar with the doll.
export const KONDO_SPOTS: [number, number][] = [
  [1.8, -10.5], [1.5, -10.5], [0.5, -8.0], [1.2, -9.5],
  [0.5, -8.0], [0.5, -8.0], [0.5, -8.0],
];

// Background guests per shot: [x off chamber
// centre, z, scale, outfit index] — cast.ts
// maps the outfit index to a Who. They stand
// clear of the trio corridor (|x| > 2.2 or
// z < -10 / z > -4) and wave / cheer / clap
// the whole shot (their wave phase is driven
// by cast.ts). ALL 4-tuples: [ox, oz, sc, vi]
// — destructure FOUR elements, never three
// (the Bengkala lesson: a 3-element
// destructure feeds the scale into `vi` and
// crashes on VILLAGERS[0.8]).
export type VillagerSpot = [number, number, number, number];
export const GUESTS_A: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [-2.6, -11.5, 0.8, 4], [2.8, -12.0, 0.8, 5], [-5.4, -4.6, 1, 6], [5.6, -4.4, 1, 7],
];
export const GUESTS_B: VillagerSpot[] = [
  [-3.8, -10.5, 0.8, 1], [4.2, -9.5, 0.8, 4], [-5.2, -6.0, 0.8, 6], [5.4, -7.5, 0.8, 2],
];
export const TOAST_C: VillagerSpot[] = [
  [-3.2, -8.6, 0.8, 8], [-1.9, -8.9, 0.8, 0], [1.9, -8.9, 0.8, 4], [3.2, -8.6, 0.8, 5],
];
export const CLERKS_D: VillagerSpot[] = [
  [-3.6, -9.8, 1, 2], [4.0, -9.6, 1, 1],
];
export const HOME_E: VillagerSpot[] = [
  [-3.4, -9.5, 0.8, 0], [-4.6, -6.5, 0.8, 1], [3.6, -9.0, 0.8, 2], [4.8, -6.2, 0.8, 3],
  [3.8, -15.2, 0.8, 8], [-3.8, -13.5, 0.8, 9],
];
export const SNOW_F: VillagerSpot[] = [
  [-2.2, -9.2, 0.8, 1], [-1.1, -9.4, 0.8, 3], [0.0, -9.5, 0.8, 4], [1.1, -9.4, 0.8, 11], [2.2, -9.2, 0.8, 13],
];
export const WAVERS_G: VillagerSpot[] = [
  [-3.0, -9.6, 0.8, 11], [3.0, -9.6, 0.8, 12],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// BRIGHT Japan day, warm FRONT light (day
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
    case 1: // HOOK: the DOLL IS the frame — a
      // GIANT Miku doll in a white dress on the
      // wedding altar, the groom in a white
      // tuxedo holding a leek bouquet; the trio
      // ALREADY walking the chapel aisle, the
      // hero gaping up and pointing at the altar,
      // the bestman waving; a slow dolly toward
      // the altar.
      // (Betang shot-1 reframe lesson: camera
      // pulled back to z 7 and up to y 4.2,
      // look raised — altar + sky + parked
      // clouds all in frame, trio feet still
      // in frame, chapel spans past both edges.)
      return full(dolly([0.3, 4.2, 7.0], [0.3, 4.6, -13], Math.exp(-0.00035 * lf), { fov: 52 }));
    case 2: // THE CEREMONY: the chapel aisle —
      // pews full of guests, the groom at the
      // altar with the doll, the bestman leading
      // the way; slow push-in toward the altar
      return full(dolly([-29.8, 2.4, 4.6], [-29.8, 3.4, -11], Math.exp(-0.0004 * lf), { fov: 48 }));
    case 3: // THE RECEPTION: the long reception
      // table — tiered wedding cake, raised
      // toast glasses, guests cheering; the trio
      // beside the table; gentle tracking
      return full(dolly([30.4, 3.6, 7.5], [30, 3.2, -16], Math.exp(-0.0003 * lf), { fov: 52, roll: 0.005 }));
    case 4: // THE RINGS (close-up): the altar
      // up close — the doll in her white dress,
      // the leek bouquet, the groom sliding a
      // ring onto the doll's wrist; the hero
      // points at the ring in awe; slow push-in
      return full(dolly([60.1, 2.8, 3.2], [60.1, 3.6, -11], Math.exp(-0.0003 * lf), { fov: 46 }));
    case 5: // THE CITY HALL (re-hook): the
      // service counter — a clerk shaking his
      // head at the paper, the groom holding
      // his certificate sadly, the trio pointing
      // at the counter; a slow dolly
      return full(dolly([90.1, 2.6, 4.8], [90.1, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 6: // GATEBOX (golden evening): the
      // home porch at sunset — the glowing glass
      // Gatebox with the hologram Miku inside,
      // the framed certificate on the house wall
      // — the trio wave, the groom sees the
      // hologram off; a slow pan
      return full(dolly([120.2, 2.6, 4.8], [120.2, 3.2, -11], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // HONEYMOON + PUNCHLINE LOOP: the
      // snowy Sapporo street at sunrise — the
      // groom and his doll on a snowy bench, the
      // town in snow; the trio laughing and
      // waving goodbye as the camera pulls back
      // and up over the whole street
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
