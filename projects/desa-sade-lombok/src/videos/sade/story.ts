// Timeline DESA SADE, LOMBOK — lantai dipel kotoran kerbau.
// Format 4 Des 2026: ±60 s (1.800 frame), 10 baris VO /
// 10 shot, struktur 8 beat: hook (lantai dipel kotoran
// kerbau segar) → konteks (Desa Sade Sasak, ±150 rumah)
// → MOCKERY ("Rumahnya jorok dong?") → eskalasi
// (seminggu sekali digosok + batu) → Wait (bau kandang?
// enggak) → twist (mengeras kayak semen mengkilap) →
// fungsi (hangat, usir nyamuk, tolak bala) → pintu
// rendah wajib nunduk → re-hook (15 generasi + tenun)
// → callback (nyamuknya kabur duluan).
// L final dari VO (gen_story_timing.py), bukan fallback.
// VISUAL CORE frame 0: bale tani raksasa atap jerami,
// ibu MENGEPEL lantai teras pakai ember, kerbau besar
// di samping bergerak, hero kaget tanpa menutupi.
// SIANG CERAH eksterior: langit biru bergradasi + awan
// berlapis bergerak; interior bale terang hangat.
// Tanpa kartu klaim. Semua karakter bergerak, ekspresi
// berganti per beat, wajah terang.
// Ukuran shot: WIDE 1/4/9/10, MEDIUM 2/3/8, CLOSE-UP
// 5/7, EXTREME CLOSE-UP 6. Gerakan kamera BESAR dan
// beda jenis tiap shot; tidak ada dua medium berurutan.
// Subtitle satu kata di ±65% tinggi frame: staging
// utama di sepertiga atas / sisi frame.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 148, 297, 472, 668, 833, 1023, 1202, 1390, 1606, 1800];
// L has EXACTLY 11 entries: [1, line2..line10 starts
// x 30 fps rounded, 1800]. TOTAL = L[10] MUST be 1800.
export const TOTAL = L[10];
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const easeIn = (u: number) => clamp01(u) ** 3;
export const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- geografi bersama (world + cast WAJIB sama) ----------------
// Semua kamera menatap kira-kira -Z. Set sepanjang X:
// A kampung eksterior (0): bale utama tengah z=-6.5,
// teras pel di z=-2.6, kerbau kanan x=3.4 z=-2.2,
// barisan bale + lumbung di sisi/belakang.
// B interior bale (40): lantai mengkilap tengah,
// pintu rendah dinding belakang, alat tenun kiri,
// dapur/tungku kanan. Shot: 1A 2A 3A 4A 5B 6B 7B 8B 9A 10A.
export const SET_CXS = [0, 0, 0, 0, 40, 40, 40, 40, 0, 0];
export const GROUND_Y = 0;
export const BALE_Z = -6.5;
export const MOP_SPOT = { x: 0.2, z: -2.25 };
export const BUFFALO_SPOT = { x: 2.65, z: -1.35 };

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number };
const LIGHTS_OF_SHOT: Light[] = ["day", "day", "day", "day", "day", "day", "day", "day", "day", "day"];
const SHOT_SPANS: [number, number][] = L.slice(0, 10).map((a, i) => [a, L[i + 1]] as [number, number]);
export const SHOTS: ShotDef[] = SHOT_SPANS.map(([a, b], i) => ({
  id: i + 1, a, b, light: LIGHTS_OF_SHOT[i] as Light, tau: (t: number) => t,
}));
export const FLASH_AT = TOTAL + 100;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[0];

const XFADE: Record<number, number> = {};
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- kamera ----------------
// Half-FOV horizontal portrait ±16° pada fov vertikal
// 52-58: subjek utama dijaga dalam ±2,5 m dari sumbu
// pandang pada jarak 8-10 m. Semua gerakan BESAR.
// Kamera interior (5/6/7/8) DI DALAM ruangan (z <= 3),
// di bawah langit-langit, supaya tidak melihat melewati
// tepi depan ruangan.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 52, roll: 0, ...c });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const seg = (u: number, a: number, b: number) => smooth(clamp01((u - a) / (b - a)));

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const cx = SET_CXS[id - 1];
  switch (id) {
    case 1:
      // HOOK WIDE TRACKING menyapu teras bale utama:
      // ibu mengepel + kerbau besar sejak frame 0,
      // hero kaget di kiri, atap jerami raksasa.
      return full({
        pos: mix3([-5.2, 3.4, 7.5], [4.8, 2.5, 6.2], seg(u, 0, 1)),
        look: mix3([-0.6, 2.6, -4.5], [0.4, 2.3, -4.5], seg(u, 0, 1)),
        fov: 58,
      });
    case 2:
      // KONTEKS MEDIUM TRACKING jalan kampung: hero +
      // teman jalan, pemandu menunjuk barisan bale.
      return full({
        pos: mix3([-4.4, 2.4, 4.8], [4.4, 2.7, 4.4], seg(u, 0, 1)),
        look: mix3([-1.6, 2.2, -4.5], [1.6, 2.4, -4.5], seg(u, 0, 1)),
        fov: 54,
      });
    case 3:
      // MOCKERY MEDIUM ARC mengelilingi trio di depan
      // bale utama; ibu terus mengepel di latar.
      return full({
        pos: mix3([4.2, 2.6, 4.6], [-4.2, 2.9, 4.0], seg(u, 0, 1)),
        look: [0, 1.9, -2.8],
        fov: 52,
      });
    case 4:
      // ESKALASI WIDE CRANE UP dari teras ke atas
      // kampung: barisan atap jerami + lumbung muncul.
      return full({
        pos: mix3([-3.6, 1.9, 6.5], [4.8, 9.6, 2.5], seg(u, 0, 1)),
        look: mix3([0, 2.8, -7], [0, 3.4, -11], seg(u, 0, 1)),
        fov: 56,
      });
    case 5:
      // WAIT CLOSE-UP interior bale: wajah bingung
      // hero besar, kamera push-in menyapu ke teman
      // yang santai di atas tikar lantai mengkilap.
      return full({
        pos: mix3([cx - 2.4, 2.3, 2.8], [cx + 2.6, 2.7, 1.4], seg(u, 0, 1)),
        look: mix3([cx - 1.2, 1.8, -3.6], [cx + 1.0, 1.6, -4.2], seg(u, 0, 1)),
        fov: 54,
      });
    case 6:
      // TWIST EXTREME CLOSE-UP lantai mengkilap +
      // batu gosok di tengah ruangan: kilau memenuhi
      // frame, hero + teman mengintip dari sisi.
      return full({
        pos: mix3([cx + 1.3, 2.2, 0.7], [cx - 1.2, 1.9, -0.1], seg(u, 0, 1)),
        look: [cx, 1.1, -3.4],
        fov: 50,
      });
    case 7: {
      // FUNGSI CLOSE-UP ORBIT interior: tikar, tungku,
      // alat tenun, dinding bedek terbaca; nyamuk
      // kabur, hero + teman santai hangat di tengah.
      const ang = -0.75 + 1.5 * seg(u, 0, 1);
      return full({
        pos: [cx + Math.sin(ang) * 6.0, 2.6, -3.6 + Math.cos(ang) * 6.0],
        look: [cx, 1.6, -3.8],
        fov: 52,
      });
    }
    case 8:
      // PINTU RENDAH MEDIUM TRACKING interior: hero
      // nunduk lewat pintu rendah belakang, pemandu
      // menunjuk, warga bergerak di ruangan.
      return full({
        pos: mix3([cx - 4.2, 2.5, 2.6], [cx + 4.2, 3.0, 1.6], seg(u, 0, 1)),
        look: mix3([cx - 1.2, 2.0, -5], [cx + 1.2, 2.1, -5], seg(u, 0, 1)),
        fov: 54,
      });
    case 9:
      // RE-HOOK WIDE PUSH-IN + TRACKING eksterior:
      // penenun di teras, bale tertua + lumbung,
      // hero + teman kagum, kerbau lewat.
      return full({
        pos: mix3([-4.6, 3.8, 7.5], [2.4, 2.2, 3.2], seg(u, 0, 1)),
        look: mix3([-1.4, 2.0, -4], [1.2, 1.8, -4.5], seg(u, 0, 1)),
        fov: 56,
      });
    case 10:
      // CALLBACK WIDE CRANE DOWN + PULL-BACK: hero
      // melambai di teras bale, kerumunan bersorak,
      // kampung bale + lumbung utuh di belakang.
      return full({
        pos: mix3([1.6, 7.6, 4.0], [0.4, 3.2, 13.5], seg(u, 0, 1)),
        look: mix3([0, 3.0, -7], [0, 2.8, -8], seg(u, 0, 1)),
        fov: 54,
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  void f;
  return { cInf: 0 };
};
