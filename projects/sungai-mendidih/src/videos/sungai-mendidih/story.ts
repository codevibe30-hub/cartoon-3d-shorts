// Timeline of the Sungai Mendidih short (Fafnir-ID
// format BARU 29 Nov 2026: FAKTA EKSTRIM, NO claim
// boards, EVERY character moves in every shot,
// brighter tone) — in the SAMPLE three.js style:
// flat 2D bean-head sprites acting inside a 3D toon
// world. Shanay-Timpishka, the BOILING RIVER of the
// Peruvian Amazon: 6.4 km of river water averaging
// 86 °C and hitting ~100 °C at its hottest, steaming
// through dense rainforest — yet the nearest volcano
// is ~700 km away. Its heat rises from deep cracks
// in the earth; animals that fall in are cooked at
// once; the Asháninka hold it sacred; geothermal
// scientist Andrés Ruzo brought it to the world.
// Line boundaries live in the L array (start frame
// of each script line + total), derived from
// voice/line_starts.json. 8 VO lines over 7 shots:
// shot 7 carries lines 7+8.
// VISUAL CORE: frame 0 is the boiling river itself —
// a wide steaming channel filling the frame, steam
// billowing hard since the first frame, a frog at
// the near bank leaping back in fright.
import type { LightName } from "./lights";

export const FPS = 30;
// Timing from voice/line_starts.json — REAL starts
// (patched after voice assembly); TOTAL padded to
// 1040 = 34.67 s so the render splits into exactly
// 20 windows of 52 frames — the 20-parallel rule,
// 29 Nov 2026.
export const L: number[] = [2, 150, 288, 402, 515, 660, 801, 917, 1040];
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
// are spread along the river, one per shot group.
// The RIVER runs along X at z ~ -13 (surface y=0.02,
// channel z -16.8..-9.6); the actors stand on the
// near bank (z ~ -3..-6, ground y=0); the far bank
// (z ~ -19) and the jungle wall (z <= -21) close the
// backdrop. Portrait half-FOV is only ~13-16 deg, so
// the heroes stay within |x| <= 2.6 of each shot
// camera's axis. Shots 1 + 7 share the hero bend of
// the river (loop bookend) — the proven series
// geometry: duo spots ~8 deg off-axis, bodies to
// ~12.4 deg vs the ~14.3 deg portrait half-FOV.
// Camera corridors were checked for the WHOLE move
// of every shot: no foreground prop (bank rocks,
// ferns, the vent cliff) stands between a camera and
// its actors, and every actor stays inside the frame
// cone from the first to the last frame of each
// dolly. Steam columns rise over the river at
// z <= -10.5, always BEHIND the actors.
export const GUIDE_POS: V3 = [-1.6, 0, -5.0];
export const HERO_SPOT: V3 = [0.9, 0, -1.6];
export const FRIEND_SPOT: V3 = [-0.5, 0, -1.3];
export const TREK_GUIDE: V3 = [-26.3, 0, 2.6];   // the bank path, set B
export const TREK_HERO: V3 = [-25.4, 0, 1.6];
export const TREK_FRIEND: V3 = [-24.2, 0, 2.2];
export const DSP_GUIDE: V3 = [24.4, 0, -4.6];    // the bubbling reach, set C
export const DSP_HERO: V3 = [25.5, 0, -3.2];
export const DSP_FRIEND: V3 = [27.2, 0, -3.6];
export const VIEW_GUIDE: V3 = [50.6, 0, -5.4];   // the lookout, set D
export const VIEW_HERO: V3 = [51.6, 0, -3.6];
export const VIEW_FRIEND: V3 = [53.2, 0, -3.9];
export const VENT_POS: V3 = [78.0, 0, -11.6];    // the cracked-rock spring vent, set E
export const VENT_GUIDE: V3 = [76.6, 0, -5.2];
export const VENT_HERO: V3 = [77.6, 0, -3.5];
export const VENT_FRIEND: V3 = [79.3, 0, -3.8];
export const LAB_GUIDE: V3 = [101.8, 0, -5.0];   // Ruzo's measuring spot, set F
export const LAB_HERO: V3 = [103.0, 0, -4.2];
export const LAB_FRIEND: V3 = [105.3, 0, -4.5];
export const RUZO_POS: V3 = [104.3, 0, -5.6];
export const ELDER_POS: V3 = [103.4, 0, -18.6];  // the far bank, set F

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
    case 1: // HOOK: the boiling river fills the
      // frame — a wide steaming channel, steam
      // billowing since frame 0, bubbles bursting —
      // while the duo march in below and gape at it;
      // a frog leaps back from the bank; camera
      // pushed in close, corridor clear
      return full(dolly([0.6, 2.7, 5.6], [0.1, 3.2, -15], Math.exp(-0.00012 * lf), { fov: 49 }));
    case 2: // THE 6.4 KM RIVER: the trio treks the
      // bank path beside the winding steaming river
      // as it vanishes into the deep green; birds
      // burst from the canopy — dolly wide to
      // medium, tracking the walk in x so nobody
      // drifts out of the portrait frame
      const c2 = dolly([-25.6, 3.4, 11.5], [-26.0, 1.8, -26], Math.exp(-0.00045 * lf), { fov: 48, roll: 0.006 });
      c2.pos[0] += 1.6 * u; c2.look[0] += 1.6 * u;
      return full(c2);
    case 3: // COOKED ALIVE: a close look at the
      // boiling reach — bubbles bursting, steam
      // rolling; a frog hops back off its rock, a
      // butterfly veers away from the steam; the
      // hero crouches and points, shocked
      return full(dolly([26.2, 2.6, 4.4], [26.0, 1.6, -22], Math.exp(-0.0003 * lf), { fov: 48, roll: -0.005 }));
    case 4: // THE TWIST: NO VOLCANO — from the
      // lookout the guide sweeps a hand across a
      // FLAT green horizon with not one mountain,
      // then back down at the steaming river; the
      // duo look around, baffled, scratching heads
      return full(dolly([52.2, 2.8, 3.2], [52.0, 2.0, -24], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 5: // THE EARTH'S CRACKS: a dark rock vent
      // in the bank cliff jets clear steaming water
      // into the river, bubbles racing up at the
      // inflow; the guide traces crack -> river,
      // the hero nods in wonder
      return full(dolly([78.2, 2.6, 3.6], [78.0, 1.7, -22], Math.exp(-0.0003 * lf), { fov: 48, roll: 0.005 }));
    case 6: // RE-HOOK: RUZO + THE SACRED RIVER —
      // the guest scientist dips a long thermometer
      // probe toward the water from the bank and
      // stares at the reading; across the river an
      // Asháninka elder scatters flower petals in
      // respect; the trio watch, hushed
      return full(dolly([103.6, 3.2, 4.6], [103.4, 1.6, -20], Math.exp(-0.0003 * lf), { fov: 48 }));
    case 7: // PUNCHLINE + LOOP: back at the hero
      // bend an egg sits cracked and steaming in a
      // shallow side puddle — cooked! — the duo
      // crack up, the friend fans it; the camera
      // pulls out to the shot-1 framing
      return full({
        pos: mix3([0.6, 2.5, 1.8], [0.6, 2.7, 5.6], smooth(clamp01((u - 0.25) / 0.65))),
        look: mix3([0.2, 1.8, -14], [0.1, 3.2, -15], smooth(clamp01((u - 0.25) / 0.65))),
        fov: 48 + 1 * smooth(clamp01((u - 0.25) / 0.65)),
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

// depth of field per shot: cInf 0 = everything sharp
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  return { cInf: 0 };
};
