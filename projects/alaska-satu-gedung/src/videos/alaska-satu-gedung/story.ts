// Timeline of the ALASKA SATU GEDUNG short
// (Fafnir-ID format BARU 29 Nov 2026: FAKTA
// EKSTRIM, NO claim boards, EVERY character
// moves in every shot, brighter tone) — in the
// SAMPLE three.js style: flat 2D bean-head
// sprites acting inside a 3D toon world.
// WHITTIER, ALASKA — BEGICH TOWERS: a 14-story
// former Army barracks where almost the whole
// town (~270 people) lives under one roof,
// with a post office, store, clinic and church
// inside. Winter winds hit 60 mph (~100 km/h),
// so residents school, shop and worship without
// ever going outside; kids reach school through
// an underground tunnel, and the only road out
// of town is a one-way tunnel that closes at
// 11 pm. Tone: COLD BRIGHT winter outside
// (storm light, grey-blue sky, driving snow),
// WARM day light inside the corridors, tunnel
// and lobby.
// Line boundaries live in the L array (start
// frame of each script line + total), derived
// from voice/line_starts.json — REGENERATE
// after the VO is assembled.
// 5 VO lines over 5 shots: one line per shot.
// VISUAL CORE: frame 0 is the anomaly itself —
// the GIANT BEGICH TOWERS slab already looming
// over the camera in a driving snowstorm, its
// windows lit warm, snow already blowing, the
// hero + friend already walking at its foot.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing — from voice/line_starts.json
// (starts 0.06 / 6.48 / 13.83 / 20.57 / 25.91 s).
// TOTAL stays 1040 = 34.67 s so the render splits
// into exactly 20 windows of 52 frames — the
// 20-parallel rule, 29 Nov 2026.
export const L: number[] = [2, 194, 415, 617, 777, 1040];
export const TOTAL = L[5];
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
// Every camera looks roughly along -Z. Five
// sets along X: A the hook exterior (0),
// B the tower close + fjord (-30), C the warm
// corridor (+30), D the school tunnel (+60),
// E the lobby + elevator (+90).
// THE GROUND is flat snow everywhere: hillY
// returns 0 for every z — the world geometry
// and every actor's feet use it. The tower
// front face stands at z -10 in every exterior
// set; interiors are rooms built around the
// same z band so the cameras stay consistent.
export const hillY = (_z: number) => 0;
export const SET_CXS = [0, -30, 30, 60, 90];

// Resident spots per shot: [x off set centre,
// z, scale, outfit index] — they stand/walk at
// the walkway SIDES (x ±3.2..4.6, clear of the
// hero corridor |x| <= 2.6) on the local ground
// (y = hillY(z) = 0) and wave / walk the whole
// shot. ALL 5-tuples: [ox, oz, sc, vi, tag?] —
// destructure FIVE elements, never four
// (the Bengkala lesson).
export type KidSpot = [number, number, number, number, string?];
export const CROWD_A: KidSpot[] = [
  [-4.3, -6.5, 0.85, 0], [4.3, -8, 0.85, 1], [-4.3, -9, 0.85, 2], [4.3, -9.3, 0.85, 3],
];
export const CROWD_B: KidSpot[] = [
  [-4.4, -8, 0.85, 4], [4.4, -8, 0.85, 5], [-4.4, -9, 0.85, 6], [4.4, -9, 0.85, 7],
  [-3.6, -6.5, 0.85, 8], [3.6, -6.5, 0.85, 9],
];
export const CROWD_C: KidSpot[] = [
  [-3.9, -6, 0.85, 10], [3.9, -6, 0.85, 11], [-3.9, -10, 0.85, 12], [3.9, -10, 0.85, 13],
];
export const CROWD_D: KidSpot[] = [
  [-3.4, -7, 0.85, 0], [3.4, -7, 0.85, 2], [-2.2, -10, 0.85, 4], [2.2, -10, 0.85, 5],
];
export const CROWD_E: KidSpot[] = [
  [-3.4, -6.5, 0.85, 6], [3.4, -6.5, 0.85, 7], [-3.8, -9, 0.85, 8], [3.8, -9, 0.85, 9],
  [-3.6, -11, 0.85, 10], [3.6, -11, 0.85, 11],
];

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
// Storm light for the two exterior shots (cold
// grey-blue, wind-driven snow), warm day light
// for the three interiors.
const LIGHTS_OF_SHOT: Light[] = ["storm", "storm", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = [[L[0], L[1]], [L[1], L[2]], [L[2], L[3]], [L[3], L[4]], [L[4], L[5]]];
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100; // no white flash

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

// crossfades (frames) INTO each shot
// RINJANI v2 FIX (3 Des 2026): NO crossfade
// into a shot of a very different scale —
// dissolve ONLY between similar-framing shots.
// Here only 4->5 (both warm interiors) dissolves;
// every other cut is HARD.
const XFADE: Record<number, number> = { 5: 10 };
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- camera ----------------
// AURORA v1 LESSON (3 Des 2026): characters
// must be WHOLE in frame AND clear of the
// subtitle zone (~y 1682-1920 px). Every
// camera below was checked with elevation
// math (look elevation vs the bottom frame
// edge = look - fov/2): every actor's feet
// stay >= ~250 px above the subtitle zone
// for the FULL shot, including shot ends.
// Rule of thumb used here: feet elevation
// >= look elevation - 0.75 * (fov/2).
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
    case 1: // HOOK: low at the foot of the tower
      // looking UP at the giant Begich Towers
      // slab — it fills the frame top to bottom,
      // windows lit warm, snow driving across.
      // FOV math: look elev 16.2 deg, fov 60
      // (half 30) -> bottom edge -13.8 deg;
      // nearest feet (walkers z -8, y 0) at
      // -6.0 deg -> ~y 1400 px, clear of the
      // subtitle zone. Tower top (y 26, z -10)
      // at 41.6 deg vs top edge 46.2 deg — fits.
      return full(dolly([7.5, 2.2, 12.0], [0, 10.0, -14], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 2: // THE TOWER CLOSE + FJORD: wide from
      // the side — the whole slab, the fjord
      // water and snowy mountains behind, the
      // postman + residents at the entrance.
      // FOV math: look elev 14.7 deg, fov 60
      // (half 30) -> bottom edge -15.3 deg;
      // nearest feet (z -8) at -7.5 deg ->
      // ~y 1380 px, clear. Tower top at 41 deg
      // vs top edge 44.7 deg — fits.
      return full(dolly([-24.0, 2.5, 10.0], [-30, 9.0, -14], Math.exp(-0.00015 * lf), { fov: 60 }));
    case 3: // THE CORRIDOR (re-hook): inside the
      // warm hallway, camera looking down its
      // length — residents walking with bags,
      // kids running, snow hammering the
      // windows outside.
      // CAMERA MUST SIT INSIDE THE ROOM (room
      // front edge z +4, ceiling 4.2): a camera
      // outside at z 9 looks OVER the ceiling
      // front edge into the sky — v1 showed a
      // blue sky + cloud band at the frame top.
      // FOV math: look elev 1.1 deg, fov 55
      // (half 27.5) -> top edge 28.6 deg; the
      // ceiling (y 4.2) is hit at z -2.7, inside
      // its span, so no sky. Bottom edge
      // -26.4 deg; nearest feet (z -7) at
      // -13 deg -> ~y 1500 px, clear.
      return full(dolly([31.5, 2.2, 1.0], [30, 2.5, -14], Math.exp(-0.00015 * lf), { fov: 55 }));
    case 4: // THE SCHOOL TUNNEL: the underground
      // tunnel — kids walking in line toward
      // the glowing school door at the far end,
      // warm lamps overhead.
      // CAMERA INSIDE THE ROOM (front edge z +4,
      // ceiling 3.6) — same sky-band fix as
      // shot 3: v1 camera at z 10 looked over
      // the ceiling into the sky.
      // FOV math: look elev 1.0 deg, fov 55
      // (half 27.5) -> top edge 28.5 deg; the
      // ceiling (y 3.6) is hit at z -1.6, inside
      // its span. Bottom edge -26.5 deg; nearest
      // feet (z -7) at -15 deg -> ~y 1450 px.
      return full(dolly([60, 2.2, 1.0], [60, 2.5, -16], Math.exp(-0.00015 * lf), { fov: 55 }));
    case 5: // THE LOBBY + ELEVATOR: the punchline
      // — the hero waving at the open elevator
      // doors as the camera pulls back over the
      // lobby, the whole town gathered.
      // CAMERA INSIDE THE ROOM (front edge z +4,
      // ceiling 4.6, camera y MUST stay < 4.6):
      // v1 dollied out to z 15 / y 5.5 — above
      // the ceiling, sky filled the top 30% of
      // the frame and the void below the floor
      // front edge showed at the bottom.
      // End camera y 4.0, z 3.0: top edge 21.4
      // deg hits the ceiling at z 1.5, inside
      // its span; nearest feet (z -6.5) at
      // -22.7 deg vs bottom edge -34.6 deg.
      return full({
        pos: mix3([93.0, 3.0, 2.0], [94.5, 4.0, 3.0], smooth(clamp01((u - 0.2) / 0.7))),
        look: mix3([89.5, 2.5, -8], [89.8, 2.4, -10], smooth(clamp01((u - 0.2) / 0.7))),
        fov: 50 + 6 * smooth(clamp01((u - 0.2) / 0.7)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
