// Timeline COOBER PEDY, AUSTRALIA — kota dugout bawah tanah.
// Format 4 Des 2026: ±60 s (1.800 frame), 10 baris VO /
// 10 shot, struktur 8 beat: hook (panas 48 derajat,
// warga kabur ke bawah tanah) → konteks (kota tambang
// opal, 850 km dari Adelaide) → MOCKERY ("Tinggal di
// gua, bro?") → eskalasi (1915, setengah warga di
// dugout) → Wait (pengap? enggak, adem) → twist (batu
// pasir, stabil 23 derajat tanpa AC) → hotel/gereja
// bawah tanah → golf 18 lubang tanpa rumput → re-hook
// (70% opal dunia, nama = orang di dalam lubang) →
// callback (ngumpet sekalian tinggal di bawah tanah).
// L final dari VO (gen_story_timing.py), bukan fallback.
// VISUAL CORE frame 0: pintu dugout raksasa di bukit
// batu pasir merah, warga BERLARI masuk menghindari
// panas, hero bereaksi di samping tanpa menutupi.
// SIANG CERAH eksterior: langit biru bergradasi + awan
// berlapis bergerak; interior dugout terang hangat.
// Tanpa kartu klaim. Semua karakter bergerak, ekspresi
// berganti per beat, wajah terang.
// Ukuran shot: WIDE 1/4/9/10, MEDIUM 2/3/8, CLOSE-UP
// 5/7, EXTREME CLOSE-UP 6. Gerakan kamera BESAR dan
// beda jenis tiap shot; tidak ada dua medium berurutan.
// Subtitle satu kata di ±65% tinggi frame: staging
// utama di sepertiga atas / sisi frame.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 142, 312, 491, 678, 887, 1061, 1223, 1419, 1610, 1800];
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
// A bukit dugout eksterior (0), B interior rumah dugout
// (40), C interior gereja bawah tanah (-40), D lapangan
// golf pasir (80). Shot: 1A 2A 3A 4A 5B 6B 7B 8C 9D 10A.
// Bukit: sumbu di z = CONE_Z, tinggi CONE_H, jari-jari
// kaki CONE_R, jari-jari puncak CONE_TOP_R. Lereng depan
// menghadap kamera (+Z). slopeZ(x, y) = z permukaan
// lereng pada offset x dari sumbu dan ketinggian y.
export const SET_CXS = [0, 0, 0, 0, 40, 40, 40, -40, 80, 0];
export const GROUND_Y = 0;
export const ROW_Z = -8;
export const CONE_Z = -15;
export const CONE_H = 10.5;
export const CONE_R = 12.5;
export const CONE_TOP_R = 3.4;
export const slopeR = (y: number) => CONE_R - (CONE_R - CONE_TOP_R) * clamp01(y / CONE_H);
export const slopeZ = (x: number, y: number) => {
  const r = slopeR(y);
  return CONE_Z + Math.sqrt(Math.max(0.05, r * r - x * x));
};
export const SLOPE_PITCH = 0.72;

// Pintu dugout utama di kaki bukit (anomali frame 0)
// dan pintu-pintu kecil di lereng. Dipakai world.ts
// (pintu 3D) DAN cast.ts (warga masuk/keluar).
export const MAIN_DOOR = { x: 0, y: 0, z: -2.35 };
export const SLOPE_DOORS: { x: number; y: number }[] = [
  { x: -4.6, y: 2.2 }, { x: 4.4, y: 2.6 }, { x: -3.1, y: 4.8 },
  { x: 3.2, y: 5.4 }, { x: -1.4, y: 7.0 }, { x: 1.8, y: 7.6 },
];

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
      // HOOK WIDE TRACKING menyapu kaki bukit: pintu
      // dugout raksasa besar di tengah-atas sejak frame
      // 0, warga berlari masuk, hero kepanasan di kiri.
      return full({
        pos: mix3([-5.2, 3.4, 7.5], [4.8, 2.5, 6.2], seg(u, 0, 1)),
        look: mix3([-0.6, 2.9, -5], [0.4, 2.5, -5], seg(u, 0, 1)),
        fov: 58,
      });
    case 2:
      // KONTEKS MEDIUM TRACKING di kaki bukit: hero +
      // teman jalan, pemandu menunjuk pintu-pintu,
      // gundukan sisa tambang opal putih di latar.
      return full({
        pos: mix3([-4.4, 2.4, 4.8], [4.4, 2.7, 4.4], seg(u, 0, 1)),
        look: mix3([-1.6, 2.3, -4.5], [1.6, 2.5, -4.5], seg(u, 0, 1)),
        fov: 54,
      });
    case 3:
      // MOCKERY MEDIUM ARC mengelilingi trio di depan
      // pintu utama; warga terus keluar-masuk di latar.
      return full({
        pos: mix3([4.0, 2.5, 1.6], [-4.0, 2.8, 1.0], seg(u, 0, 1)),
        look: [0, 2.0, -3.2],
        fov: 52,
      });
    case 4:
      // ESKALASI WIDE CRANE UP dari kaki bukit ke
      // puncak: pintu-pintu lereng + cerobong ventilasi
      // bermunculan, warga di teras-teras lereng.
      return full({
        pos: mix3([-3.6, 1.9, 6.5], [4.8, 9.6, 2.5], seg(u, 0, 1)),
        look: mix3([0, 3.0, -8], [0, 6.4, -12], seg(u, 0, 1)),
        fov: 56,
      });
    case 5:
      // WAIT CLOSE-UP interior rumah dugout: wajah
      // bingung hero besar, kamera push-in menyapu ke
      // teman yang santai di sofa batu.
      return full({
        pos: mix3([cx - 2.4, 2.3, 2.8], [cx + 2.6, 2.7, 1.4], seg(u, 0, 1)),
        look: mix3([cx - 1.2, 1.9, -3.6], [cx + 1.0, 1.7, -4.2], seg(u, 0, 1)),
        fov: 54,
      });
    case 6:
      // TWIST EXTREME CLOSE-UP opal raksasa di meja
      // batu: kilau warna memenuhi frame, hero + teman
      // mengintip dari sisi, kamera tracking nempel.
      return full({
        pos: mix3([cx + 1.1, 2.1, -0.4], [cx - 1.0, 1.8, -1.2], seg(u, 0, 1)),
        look: [cx, 1.55, -3.4],
        fov: 50,
      });
    case 7: {
      // PENJELASAN CLOSE-UP ORBIT interior: sofa, dapur,
      // kolam kecil, dinding batu pasir terbaca; hero +
      // teman santai adem di tengah ruangan.
      const ang = -0.75 + 1.5 * seg(u, 0, 1);
      return full({
        pos: [cx + Math.sin(ang) * 6.0, 2.6, -3.6 + Math.cos(ang) * 6.0],
        look: [cx, 1.7, -3.8],
        fov: 52,
      });
    }
    case 8:
      // GEREJA MEDIUM TRACKING interior gereja bawah
      // tanah: bangku kayu, kaca patri menyala, warga
      // berjalan di lorong tengah.
      return full({
        pos: mix3([cx - 4.2, 2.5, 2.6], [cx + 4.2, 3.0, 1.6], seg(u, 0, 1)),
        look: mix3([cx - 1.2, 2.3, -5], [cx + 1.2, 2.4, -5], seg(u, 0, 1)),
        fov: 54,
      });
    case 9:
      // GOLF WIDE PUSH-IN + TRACKING lapangan pasir:
      // hero mengayun di tee karpet, bola menyala
      // meluncur ke bendera, tanpa rumput sama sekali.
      return full({
        pos: mix3([cx - 4.6, 3.8, 7.5], [cx + 2.4, 2.2, 3.2], seg(u, 0, 1)),
        look: mix3([cx - 1.4, 1.3, -3], [cx + 1.2, 1.1, -4.5], seg(u, 0, 1)),
        fov: 56,
      });
    case 10:
      // CALLBACK WIDE CRANE DOWN + PULL-BACK: hero
      // keluar pintu utama melambai, kerumunan bersorak,
      // bukit dugout utuh + cerobong ventilasi di belakang.
      return full({
        pos: mix3([1.6, 7.6, 4.0], [0.4, 3.2, 13.5], seg(u, 0, 1)),
        look: mix3([0, 3.4, -7], [0, 3.0, -8], seg(u, 0, 1)),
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
