// Timeline KEJUARAAN DUNIA GENDONG ISTRI,
// Sonkajärvi, Finlandia: pria lari 253,5 m sambil
// menggendong pasangan JUNGKIR gaya Estonia
// (kaki pasangan di bahu, kepala di punggung),
// melewati 2 rintangan kering + kolam air
// sedalam ±1 m. Pasangan minimal 49 kg, kurang
// dari itu ditambah ransel pemberat. Hadiahnya
// minuman seberat pasangan. Sejak 1992, dan
// pasangan tidak harus istri sendiri.
// Format 4 Des 2026: ±60 s (1.800 frame), 10 shot,
// struktur hook → konteks → mockery → eskalasi →
// wait (timbang + ransel) → gaya Estonia → kolam
// → rintangan kedua → hadiah → callback finish.
// L final dari VO (gen_story_timing.py).
// VISUAL CORE frame 0: hero SUDAH lari besar di
// lintasan pasir dengan pasangan jungkir di
// punggung, dua pasangan lain menyusul, bendera
// Finlandia + penonton bergerak. SIANG CERAH.
// Tanpa kartu klaim besar. Semua bergerak.
// Ukuran shot: WIDE 1/2/7/10, MEDIUM 3/4/8/9,
// CLOSE-UP 5, EXTREME 6. Gerakan kamera BESAR
// beda jenis tiap shot: tracking, crane, arc,
// push-in, orbit. Subtitle satu kata ±65%.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 211, 388, 612, 796, 893, 1001, 1210, 1420, 1584, 1800];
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
// Semua kamera menatap kira-kira -Z. Satu arena
// lomba siang cerah: lintasan pasir membentang
// sepanjang X di z = TRACK_Z, pagar penonton +
// tribun di belakang (z -7 s.d. -10), hutan pinus
// berlapis jauh di z -14 s.d. -30.
// Urutan lintasan dari kiri ke kanan: gerbang
// start, rintangan balok 1, kolam air, rintangan
// balok 2, garis finish. Timbangan + tumpukan
// peti hadiah di sisi belakang lintasan kanan.
export const SET_CXS = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
export const GROUND_Y = 0;
export const TRACK_Z = -3.4;
export const START_X = -7.2;
export const HURDLE1_X = -3.6;
export const POOL_X = 0.6;
export const HURDLE2_X = 2.7;
export const FINISH_X = 7.2;
export const SCALE_SPOT = { x: 4.3, z: -5.7 };
export const PRIZE_SPOT = { x: 5.7, z: -6.3 };
export const CROWD_Z = -7.4;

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
// Half-FOV horizontal portrait ±16 derajat pada
// fov vertikal 50-58: subjek utama dijaga dalam
// ±2,2 m dari sumbu lihat pada jarak 7-10 m,
// lebih rapat pada close-up. Semua gerakan BESAR:
// tracking menyapu, crane naik/turun, arc
// mengelilingi trio, push-in cepat, orbit kolam.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
const full = (c: Shot): Cam => ({ fov: 52, roll: 0, ...c });
const mix3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const seg = (u: number, a: number, b: number) => smooth(clamp01((u - a) / (b - a)));

export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  void SET_CXS[id - 1];
  switch (id) {
    case 1:
      // HOOK WIDE TRACKING menyapu lintasan: hero
      // lari gendong jungkir besar sejak frame 0,
      // dua pasangan lain menyusul di jalur lain.
      return full({
        pos: mix3([-4.9, 2.7, 4.9], [3.9, 2.2, 3.7], seg(u, 0, 1)),
        look: mix3([-1.3, 2.0, TRACK_Z], [1.1, 1.9, TRACK_Z], seg(u, 0, 1)),
        fov: 58,
      });
    case 2:
      // KONTEKS WIDE CRANE UP: arena utuh terungkap,
      // tribun + bendera + kolam + rintangan, hero
      // dan pasangan lain terus lari di bawah.
      return full({
        pos: mix3([0.5, 2.1, 7.6], [-0.7, 6.6, 9.6], seg(u, 0, 1)),
        look: mix3([0, 1.9, -4.2], [0, 1.5, -5.2], seg(u, 0, 1)),
        fov: 56,
      });
    case 3:
      // MOCKERY MEDIUM ARC mengelilingi trio: teman
      // ngeledek, hero jogging gendong pasangan,
      // wasit tertawa sambil melambai bendera kecil.
      return full({
        pos: mix3([3.7, 2.4, 1.9], [-3.7, 2.8, 1.3], seg(u, 0, 1)),
        look: [0, 1.9, -3.2],
        fov: 52,
      });
    case 4:
      // ESKALASI MEDIUM TRACKING + PUSH-IN: hero
      // melompat rintangan balok kayu pertama,
      // pasangan jungkir ikut terangkat.
      return full({
        pos: mix3([-5.7, 2.0, 1.7], [-1.1, 2.9, 0.5], seg(u, 0, 1)),
        look: mix3([HURDLE1_X, 1.6, TRACK_Z], [-2.7, 1.7, TRACK_Z], seg(u, 0, 1)),
        fov: 54,
      });
    case 5:
      // WAIT CLOSE-UP PUSH-IN timbangan: pasangan
      // berdiri di timbangan, jarum bergerak, ransel
      // pemberat dipasang karena kurang 49 kg.
      return full({
        pos: mix3([2.1, 2.2, 0.9], [3.5, 2.0, -0.7], seg(u, 0, 1)),
        look: [SCALE_SPOT.x, 1.8, SCALE_SPOT.z + 0.4],
        fov: 52,
      });
    case 6:
      // GAYA ESTONIA EXTREME CLOSE-UP push-in +
      // menyapu: kaki pasangan di bahu hero, kepala
      // pasangan di punggung hero, wajah besar.
      return full({
        pos: mix3([-1.7, 2.5, 0.3], [1.0, 2.2, -1.0], seg(u, 0, 1)),
        look: [0, 2.1, -3.3],
        fov: 50,
      });
    case 7: {
      // KOLAM WIDE ORBIT: hero nyebur kolam air
      // sedalam ±1 m, cipratan besar, pasangan
      // jungkir basah, penonton bersorak.
      const ang = 0.68 - 1.36 * seg(u, 0, 1);
      return full({
        pos: [POOL_X + Math.sin(ang) * 8.6, 3.5 + 0.8 * Math.sin(u * Math.PI), TRACK_Z + Math.cos(ang) * 8.6],
        look: [POOL_X, 1.7, TRACK_Z],
        fov: 56,
      });
    }
    case 8:
      // RINTANGAN KEDUA MEDIUM TRACKING sprint:
      // lompat balok kedua lalu gas ke finish,
      // pasangan lain mengejar dari belakang.
      return full({
        pos: mix3([0.5, 2.2, 1.5], [4.7, 2.7, 0.7], seg(u, 0, 1)),
        look: mix3([2.1, 1.7, TRACK_Z], [3.5, 1.7, TRACK_Z], seg(u, 0, 1)),
        fov: 54,
      });
    case 9:
      // HADIAH MEDIUM ARC: tumpukan peti + kaleng
      // minuman seberat pasangan, hero menunjuk,
      // wasit mengangkat satu peti, teman kaget.
      return full({
        pos: mix3([7.7, 2.9, 0.3], [3.1, 3.3, 0.9], seg(u, 0, 1)),
        look: [5.4, 1.9, -4.8],
        fov: 54,
      });
    case 10:
      // CALLBACK FINISH WIDE CRANE DOWN + PULL-BACK:
      // hero angkat trofi + peti hadiah, pasangan
      // lompat kegirangan, confetti, gerbang finish
      // + bendera Finlandia utuh.
      return full({
        pos: mix3([6.1, 7.0, 3.3], [5.1, 2.9, 8.8], seg(u, 0, 1)),
        look: mix3([6.3, 2.1, -4.1], [5.7, 2.0, -4.7], seg(u, 0, 1)),
        fov: 56,
      });
    default:
      return full({ pos: [0, 3, 13], look: [0, 2, -20] });
  }
};

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  void f;
  return { cInf: 0 };
};
