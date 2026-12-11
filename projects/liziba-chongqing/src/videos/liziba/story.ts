// Timeline LIZIBA, CHONGQING, CHINA — kereta nembus apartemen.
// Format 4 Des 2026: ±60 s (1.800 frame), 10 baris VO /
// 10 shot, struktur 8 beat: hook (monorel nembus gedung
// 19 lantai) → konteks (Stasiun Liziba, dibuka 2005) →
// MOCKERY ("Itu editan, bro") → eskalasi (lantai 6-8
// stasiun, warga di atas) → Wait (nggak keganggu?) →
// twist (dirancang bareng sejak awal) → celah 20 cm →
// ban karet 60 desibel → platform foto → callback
// (kereta lewat tengah apartemen warga).
// VISUAL CORE frame 0: monorel hijau-putih SUDAH masuk
// gedung apartemen, hero bereaksi di bawahnya.
// SIANG CERAH: langit biru bergradasi + awan berlapis.
// Tanpa kartu klaim. Semua karakter bergerak, ekspresi
// berganti per beat, wajah terang. Ukuran shot bervariasi,
// gerakan kamera BESAR beda jenis tiap shot.
// Subtitle satu kata di ±65% tinggi frame.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 166, 333, 517, 689, 854, 1035, 1213, 1398, 1597, 1800];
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
// A gedung apartemen eksterior (0), B peron stasiun
// interior (40), C interior apartemen warga (-40),
// D platform foto seberang jalan (80).
// Shot: 1A 2A 3A 4A 5C 6B 7B 8B 9D 10A.
// Gedung: muka depan z=-5,5, lubang stasiun di y 5,2-7,6,
// rel monorel sepanjang X di y=6,2, z=-6,5.
export const SET_CXS = [0, 0, 0, 0, -40, 40, 40, 40, 80, 0];
export const GROUND_Y = 0;
export const TRAIN_Y = 6.2;
export const TRAIN_Z = -4.55;
export const BUILDING = { w: 11, h: 13.5, frontZ: -5.5 };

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
      // HOOK WIDE TRACKING: monorel sudah masuk gedung
      // sejak frame 0, hero + warga menunjuk ke atas.
      return full({
        pos: mix3([-6.0, 3.6, 7.2], [5.6, 3.0, 6.6], seg(u, 0, 1)),
        look: mix3([-1.0, 5.6, -6], [1.0, 5.2, -6], seg(u, 0, 1)),
        fov: 58,
      });
    case 2:
      // KONTEKS MEDIUM TRACKING di trotoar depan gedung:
      // hero + teman jalan, pemandu menunjuk stasiun.
      return full({
        pos: mix3([-4.6, 2.6, 5.2], [4.6, 3.0, 4.8], seg(u, 0, 1)),
        look: mix3([-1.4, 4.6, -6], [1.4, 4.8, -6], seg(u, 0, 1)),
        fov: 54,
      });
    case 3:
      // MOCKERY MEDIUM ARC trio di depan gedung; kereta
      // lewat lagi di latar belakang mereka.
      return full({
        pos: mix3([4.4, 2.7, 4.8], [-4.4, 3.0, 4.2], seg(u, 0, 1)),
        look: [0, 3.4, -3.4],
        fov: 52,
      });
    case 4:
      // ESKALASI WIDE CRANE UP menyusuri muka gedung:
      // lantai toko, lubang stasiun, apartemen warga.
      return full({
        pos: mix3([-4.0, 2.0, 7.5], [5.0, 11.5, 4.5], seg(u, 0, 1)),
        look: mix3([0, 4.0, -7], [0, 8.6, -7], seg(u, 0, 1)),
        fov: 56,
      });
    case 5:
      // WAIT CLOSE-UP interior apartemen: hero bingung
      // besar, teman santai di sofa, kereta lewat jendela.
      return full({
        pos: mix3([cx - 2.4, 2.3, 2.8], [cx + 2.6, 2.7, 1.4], seg(u, 0, 1)),
        look: mix3([cx - 1.2, 1.9, -3.6], [cx + 1.0, 1.7, -4.2], seg(u, 0, 1)),
        fov: 54,
      });
    case 6:
      // TWIST EXTREME CLOSE-UP muka monorel di peron:
      // kereta memenuhi frame, hero mengintip dari sisi.
      return full({
        pos: mix3([cx + 2.2, 2.4, 2.6], [cx - 2.0, 2.1, 1.8], seg(u, 0, 1)),
        look: [cx, 1.8, -4.2],
        fov: 50,
      });
    case 7: {
      // PENJELASAN CLOSE-UP ORBIT peron stasiun: tiang
      // rel terpisah, celah, penumpang bergerak.
      const ang = -0.75 + 1.5 * seg(u, 0, 1);
      return full({
        pos: [cx + Math.sin(ang) * 6.0, 2.6, -3.6 + Math.cos(ang) * 6.0],
        look: [cx, 1.8, -4.0],
        fov: 52,
      });
    }
    case 8:
      // BAN KARET MEDIUM TRACKING sepanjang peron:
      // roda karet + badan kereta meluncur pelan.
      return full({
        pos: mix3([cx - 4.4, 2.2, 2.6], [cx + 4.4, 2.7, 1.6], seg(u, 0, 1)),
        look: mix3([cx - 1.2, 1.9, -4.6], [cx + 1.2, 2.0, -4.6], seg(u, 0, 1)),
        fov: 54,
      });
    case 9:
      // PLATFORM FOTO WIDE PUSH-IN: kerumunan memotret
      // kereta masuk gedung dari seberang jalan.
      return full({
        pos: mix3([cx - 5.0, 3.8, 8.0], [cx + 2.6, 2.6, 4.0], seg(u, 0, 1)),
        look: mix3([cx - 1.0, 5.0, -7], [cx + 1.0, 5.4, -7], seg(u, 0, 1)),
        fov: 56,
      });
    case 10:
      // CALLBACK WIDE CRANE DOWN + PULL-BACK: gedung
      // utuh, kereta lewat tengah, kerumunan bersorak.
      return full({
        pos: mix3([1.8, 9.5, 5.0], [0.4, 3.6, 14.5], seg(u, 0, 1)),
        look: mix3([0, 6.2, -7], [0, 5.4, -7], seg(u, 0, 1)),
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
