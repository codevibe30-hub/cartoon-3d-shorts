// Timeline CERRO NEGRO, NIKARAGUA — volcano boarding.
// Format 4 Des 2026: ±60 s (1.800 frame), 10 baris VO /
// 10 shot, struktur 8 beat: hook (meluncur gunung berapi
// aktif 80 km/jam) → konteks (dekat Leon, puncak 728 m,
// termuda di Amerika Tengah) → MOCKERY ("Paling bukit
// pasir item") → eskalasi (muncul 1850, meletus ±23 kali,
// terakhir 1999, masih aktif) → Wait (naik puncak buat
// meluncur turun) → twist (lereng kerikil hitam 45°,
// lintasan ±500 m) → penjelasan (papan kayu, jumpsuit
// oranye, kacamata, sarung tangan, rem tumit) → asal
// (±2004 Darryn Webb, pintu kulkas + meja piknik) →
// re-hook (kebanyakan jauh lebih pelan, tercatat tembus
// 80 km/jam, salah rem jadi bakso kerikil) → callback
// (gunung berapi dinaiki lalu diluncuri papan kayu).
// L final dari VO (durasi shot 134/163/170/188/175/
// 172/181/190/226/200 frame), bukan even fallback.
// VISUAL CORE frame 0: pengendara jumpsuit oranye SUDAH
// meluncur di lereng hitam curam, debu kerikil
// beterbangan, hero bereaksi di samping tanpa menutupi.
// SIANG CERAH semua shot: langit biru bergradasi + awan
// berlapis bergerak. Tanpa papan klaim. Semua karakter
// bergerak, ekspresi berganti per beat, wajah terang.
// Ukuran shot: WIDE 1/4/9/10, MEDIUM 2/3/8, CLOSE-UP 5/7,
// EXTREME CLOSE-UP 6. Gerakan kamera BESAR dan beda
// jenis tiap shot; tidak ada dua medium berurutan.
// Subtitle satu kata di ±65% tinggi frame: staging
// utama di sepertiga atas / sisi frame.
import type { LightName } from "./lights";

export const FPS = 30;
export const L: number[] = [1, 135, 298, 468, 656, 831, 1003, 1184, 1374, 1600, 1800];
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
// A lereng utama (0), B puncak/kawah (40), C lereng gag
// sejarah (-40). Shot: 1A 2A 3A 4B 5B 6A 7A 8C 9A 10A.
// Kerucut: sumbu di z = CONE_Z, tinggi CONE_H, jari-jari
// kaki CONE_R, jari-jari kawah CRATER_R. Lereng depan
// menghadap kamera (+Z). slopeZ(x, y) = z permukaan
// lereng pada offset x dari sumbu dan ketinggian y.
export const SET_CXS = [0, 0, 0, 40, 40, 0, 0, -40, 0, 0];
export const GROUND_Y = 0;
export const ROW_Z = -8;
export const CONE_Z = -15;
export const CONE_H = 10.5;
export const CONE_R = 12.5;
export const CRATER_R = 1.9;
export const slopeR = (y: number) => CONE_R - (CONE_R - CRATER_R) * clamp01(y / CONE_H);
export const slopeZ = (x: number, y: number) => {
  const r = slopeR(y);
  return CONE_Z + Math.sqrt(Math.max(0.05, r * r - x * x));
};
export const SLOPE_PITCH = 0.72;

// Posisi pengendara papan per shot (offset x dari cx set,
// y, z permukaan lereng). Dipakai cast.ts (orang duduk)
// DAN world.ts (papan 3D + debu) supaya selalu nempel.
export type RiderSpot = { x: number; y: number; z: number };
const spot = (x: number, y: number): RiderSpot => ({ x, y, z: slopeZ(x, y) });
export const riderAt = (id: number, u: number, lane = 0): RiderSpot => {
  const p = clamp01(u);
  switch (id) {
    case 1: return spot(-1.1 + 2.6 * easeIn(p) + lane * 2.4, 8.3 - 5.1 * easeIn(p) + lane * 0.9);
    case 3: return spot(2.6 - 1.4 * p + lane * 2.2, 7.6 - 4.6 * p + lane * 0.8);
    case 5: return spot(0.6 + 1.1 * easeIn(p) + lane * 2.0, 9.7 - 3.4 * easeIn(p) + lane * 0.7);
    case 6: return spot(-0.7 + 1.5 * p + lane * 2.3, 6.4 - 2.5 * p + lane * 1.1);
    case 7: return spot(-0.9 + 1.7 * p + lane * 2.2, 5.2 - 1.5 * p + lane * 0.55);
    case 9: return spot(-1.3 + 2.8 * easeIn(p) + lane * 2.6, 8.8 - 6.2 * easeIn(p) + lane * 1.0);
    case 10: return spot(-0.8 + 1.5 * easeOut(p) + lane * 2.7, 5.6 - 4.3 * easeOut(p) + lane * 0.8);
    default: return spot(lane * 2.4, 6 - 2 * p);
  }
};
// Gag sejarah shot 8: dua luncuran aneh di set C.
export const gagAt = (u: number, lane = 0): RiderSpot => {
  const p = clamp01(u);
  return spot(-1.6 + lane * 3.1 + 1.2 * easeIn(p), 6.8 - 4.4 * easeIn(p) + lane * 0.5);
};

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
    case 1: {
      // HOOK WIDE TRACKING ikut pengendara turun lereng:
      // frame 0 anomali besar di tengah-atas, hero di
      // tepian kiri lereng bereaksi, kerucut + kawah
      // mengisi latar.
      const r0 = riderAt(1, u);
      return full({
        pos: mix3([-4.6, 7.4, 1.5], [4.4, 3.6, 5.0], easeOut(seg(u, 0, 1))),
        look: [r0.x, r0.y + 0.7, r0.z],
        fov: 58,
      });
    }
    case 2:
      // KONTEKS MEDIUM TRACKING menyusuri kaki gunung:
      // hero + teman jalan, antrean pendaki naik lereng,
      // kerucut utuh di latar.
      return full({
        pos: mix3([-4.2, 2.7, 4.6], [4.2, 3.1, 4.2], seg(u, 0, 1)),
        look: mix3([-1.8, 4.4, -9], [1.8, 4.8, -9], seg(u, 0, 1)),
        fov: 54,
      });
    case 3:
      // MOCKERY MEDIUM ARC mengelilingi trio di kaki
      // lereng; pengendara meluncur di latar belakang.
      return full({
        pos: mix3([3.9, 2.5, 1.2], [-3.9, 2.7, 0.8], seg(u, 0, 1)),
        look: [0, 2.1, -4.6],
        fov: 52,
      });
    case 4:
      // ESKALASI WIDE CRANE UP dari kaki lereng ke bibir
      // kawah set B: asap, batuan kawah, antrean pendaki.
      return full({
        pos: mix3([cx - 3.4, 1.9, 5.5], [cx + 5.2, 13.2, -1.5], seg(u, 0, 1)),
        look: mix3([cx, 4.2, -10], [cx, 10.4, -15], seg(u, 0, 1)),
        fov: 56,
      });
    case 5: {
      // WAIT CLOSE-UP lalu WHIP-PAN: wajah bingung hero
      // di dekat puncak, kamera menyapu ke pengendara
      // yang baru meluncur dari bibir kawah.
      const r5 = riderAt(5, Math.max(0, (u - 0.22) / 0.78));
      if (u < 0.22) {
        const w = easeIn(seg(u, 0.02, 0.22));
        return full({
          pos: mix3([cx - 2.1, 11.3, -6.4], [cx + 2.6, 10.6, -3.4], w),
          look: mix3([cx - 2.3, 11.0, -10.6], [cx + r5.x, r5.y + 0.8, r5.z], w),
          fov: 54,
        });
      }
      return full({
        pos: mix3([cx + 2.6, 10.6, -3.4], [cx + 4.6, 8.2, 0.5], seg(u, 0.22, 1)),
        look: [cx + r5.x, r5.y + 0.8, r5.z],
        fov: 54,
      });
    }
    case 6: {
      // TWIST EXTREME CLOSE-UP TRACKING nempel papan:
      // tumit mengerem, kerikil beterbangan, hero di
      // papan kedua sebelah kiri-atas.
      const r6 = riderAt(6, u);
      return full({
        pos: [r6.x + 1.9, r6.y + 1.15, r6.z + 4.6],
        look: [r6.x - 0.2, r6.y + 0.75, r6.z],
        fov: 50,
      });
    }
    case 7: {
      // PENJELASAN CLOSE-UP ORBIT mengelilingi dua
      // pengendara pelan: jumpsuit oranye, kacamata,
      // papan kayu, rem tumit terbaca.
      const r7 = riderAt(7, u);
      const ang = -0.85 + 1.7 * seg(u, 0, 1);
      return full({
        pos: [r7.x + 0.6 + Math.sin(ang) * 6.1, r7.y + 1.7, r7.z + Math.cos(ang) * 6.1],
        look: [r7.x + 0.85, r7.y + 0.85, r7.z],
        fov: 50,
      });
    }
    case 8: {
      // ASAL MEDIUM TRACKING gag sejarah set C: pintu
      // kulkas + meja piknik meluncur berdampingan.
      const g8 = gagAt(u);
      return full({
        pos: mix3([cx - 4.4, 5.4, 1.0], [cx + 4.6, 2.9, 4.6], seg(u, 0, 1)),
        look: [cx + g8.x + 1.4, g8.y + 0.6, g8.z],
        fov: 54,
      });
    }
    case 9: {
      // RE-HOOK WIDE PUSH-IN + TRACKING balapan turun:
      // tiga papan, satu teman terguling jadi bakso
      // kerikil, kamera makin nempel.
      const r9 = riderAt(9, u);
      const d = 11.5 - 4.5 * seg(u, 0, 1);
      return full({
        pos: [r9.x - 2.2 + 3.4 * u, r9.y + 2.0, r9.z + d],
        look: [r9.x + 0.4, r9.y + 0.7, r9.z],
        fov: 56,
      });
    }
    case 10:
      // CALLBACK WIDE CRANE DOWN + PULL-BACK: dua papan
      // meluncur ke kaki gunung, kerucut utuh + kawah
      // berasap di belakang, kerumunan bersorak.
      return full({
        pos: mix3([1.5, 8.6, 3.5], [0.5, 3.4, 13.5], seg(u, 0, 1)),
        look: mix3([0, 5.4, -9], [0, 4.6, -10], seg(u, 0, 1)),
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
