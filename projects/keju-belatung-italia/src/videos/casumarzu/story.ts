// Timeline CASU MARZU SARDINIA, SARDINIA, ITALIA —
// narapidana sewa sel, anak istri tinggal di dalam.
// Format 4 Des 2026: ±60 s (1.800 frame), 10 baris
// VO / 10 shot, struktur 8 beat: hook (sewa sel +
// keluarga di peternakan keju) → konteks (kapasitas 600 isi
// hampir 3.000) → MOCKERY ("kayak kos-kosan?") →
// eskalasi (beli/sewa sel $20-5.000) → Wait (agen
// properti + iklan + biaya blok) → kontras keju mewah
// 3 lantai vs 5 orang sekamar → kampung blok toko/
// restoran/hotel/RS/gereja → istri+anak pagi keluar
// malam balik → tur turis dipandu narapidana, kini
// dilarang → callback (selnya harus disewa).
// L final dari VO (gen_story_timing.py).
// VISUAL CORE frame 0: gerbang peternakan terbuka,
// pasar ramai + keluarga berjalan di dalam, hero
// kaget di samping. SIANG CERAH langit biru.
// Tanpa kartu klaim. Semua bergerak.
// Ukuran shot: WIDE 1/2/7/9/10, MEDIUM 3/4/8,
// CLOSE-UP 5, EXTREME-ish kontras interior 6.
// Gerakan kamera BESAR beda jenis tiap shot.
// Subtitle satu kata di ±65% tinggi frame.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 172, 394, 590, 763, 926, 1056, 1273, 1426, 1575, 1800];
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
// A halaman peternakan Sardinia (0): rumah peternakan balkon
// z=-11, gerbang terbuka z=-5.6, lapak pasar
// menyebar, menara jaga sisi, kampung blok.
// B interior sel kontras (40): sisi kiri keju mewah
// bertingkat + bak air panas, sisi kanan kamar
// sempit ranjang susun. Shot: 1A 2A 3A 4A 5A 6B
// 7A 8A 9A 10A.
export const SET_CXS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
export const GROUND_Y = 0;
export const BALE_Z = -11;
export const MOP_SPOT = { x: -3.4, z: -3.2 };
export const BUFFALO_SPOT = { x: 0, z: -5.6 };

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
// Kamera interior (6) DI DALAM ruangan (z <= 3),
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
      // HOOK WIDE TRACKING menyapu halaman: gerbang
      // terbuka + pasar + keluarga sejak frame 0.
      return full({
        pos: mix3([-5.4, 3.4, 8.6], [4.9, 2.4, 7.0], seg(u, 0, 1)),
        look: mix3([-0.6, 2.5, -6], [0.5, 2.2, -6], seg(u, 0, 1)),
        fov: 58,
      });
    case 2:
      // KONTEKS WIDE TRACKING halaman penuh: hero +
      // teman jalan, agen menunjuk rumah peternakan balkon.
      return full({
        pos: mix3([-4.6, 2.6, 5.4], [4.6, 3.0, 4.8], seg(u, 0, 1)),
        look: mix3([-1.4, 2.4, -6], [1.4, 2.6, -6], seg(u, 0, 1)),
        fov: 56,
      });
    case 3:
      // MOCKERY MEDIUM ARC mengelilingi trio di depan
      // lapak pasar; pedagang terus menata barang.
      return full({
        pos: mix3([4.2, 2.6, 4.6], [-4.2, 2.9, 4.0], seg(u, 0, 1)),
        look: [0, 1.9, -2.8],
        fov: 52,
      });
    case 4:
      // ESKALASI MEDIUM TRACKING + PUSH agen properti
      // menunjuk papan iklan sel kecil di lapak.
      return full({
        pos: mix3([-4.8, 2.2, 5.4], [3.9, 3.5, 3.2], seg(u, 0, 1)),
        look: mix3([-0.8, 2.0, -4], [1.0, 2.1, -4], seg(u, 0, 1)),
        fov: 54,
      });
    case 5:
      // WAIT CLOSE-UP: wajah bingung hero besar,
      // kamera push-in menyapu ke agen yang ngakak.
      return full({
        pos: mix3([-2.7, 2.3, 3.4], [2.5, 2.6, 1.7], seg(u, 0, 1)),
        look: mix3([-1.1, 1.8, -3.2], [1.1, 1.7, -3.4], seg(u, 0, 1)),
        fov: 54,
      });
    case 6: {
      // ASAL 1945 WIDE ORBIT jalanan kota tua: parade
      // remaja + lapak sayur, keju pertama melayang.
      const ang = 0.72 - 1.44 * seg(u, 0, 1);
      return full({
        pos: [Math.sin(ang) * 8.4, 3.2 + 0.8 * Math.sin(u * Math.PI), -3.6 + Math.cos(ang) * 8.4],
        look: [0, 2.0, -4.4],
        fov: 56,
      });
    }
    case 7: {
      // KAMPUNG BLOK WIDE ORBIT halaman: toko,
      // restoran, hotel, RS, gereja mengelilingi.
      const ang = -0.72 + 1.44 * seg(u, 0, 1);
      return full({
        pos: [Math.sin(ang) * 8.6, 3.4 + 0.7 * Math.sin(u * Math.PI), -4.2 + Math.cos(ang) * 8.6],
        look: [0, 2.1, -4.6],
        fov: 56,
      });
    }
    case 8:
      // KELUARGA MEDIUM TRACKING: istri + anak jalan
      // keluar gerbang pagi, hero bereaksi.
      return full({
        pos: mix3([-4.7, 2.4, 5.2], [4.7, 2.9, 4.2], seg(u, 0, 1)),
        look: mix3([-1.2, 1.9, -3.6], [1.2, 2.0, -3.6], seg(u, 0, 1)),
        fov: 54,
      });
    case 9:
      // TUR WIDE PUSH-IN + TRACKING: narapidana
      // memandu turis keliling halaman + pasar.
      return full({
        pos: mix3([-4.8, 3.9, 8.2], [2.4, 2.2, 3.4], seg(u, 0, 1)),
        look: mix3([-1.2, 2.0, -4.4], [1.2, 1.9, -4.6], seg(u, 0, 1)),
        fov: 56,
      });
    case 10:
      // CALLBACK WIDE CRANE DOWN + PULL-BACK: hero
      // pegang roda keju, gerbang + rumah peternakan utuh.
      return full({
        pos: mix3([1.7, 7.8, 4.6], [0.4, 3.0, 13.8], seg(u, 0, 1)),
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
