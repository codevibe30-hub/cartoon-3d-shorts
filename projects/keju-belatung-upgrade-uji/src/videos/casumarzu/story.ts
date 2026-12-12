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
import { planCamAt, dollyKey, orbitKey, validateShotPlans, type ShotPlan, type CamKey } from "../../fx/camera";
import { transitionLayersAt, type TransitionDef, type LayerStyle } from "../../fx/transition";
import type { KineticCue } from "../../fx/kinetic";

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

// Transisi bermotif (upgrade 12 Des 2026): whip/push-through/moving-dissolve
// berpusat di onset kata baris berikutnya; hard cut tidak dipakai episode ini.
export const TRANSITIONS: TransitionDef[] = [
  { intoShot: 2, kind: "moving-dissolve" },
  { intoShot: 3, kind: "whip" },
  { intoShot: 4, kind: "push-through" },
  { intoShot: 5, kind: "whip" },
  { intoShot: 6, kind: "push-through" },
  { intoShot: 7, kind: "moving-dissolve" },
  { intoShot: 8, kind: "whip" },
  { intoShot: 9, kind: "moving-dissolve" },
  { intoShot: 10, kind: "push-through" },
];
export const layersAt = (f: number): LayerStyle[] => transitionLayersAt(f, SHOTS, TRANSITIONS);

// Teks kinetik angka/klaim ekstrem zona aman atas (upgrade 12 Des 2026),
// sinkron kata VO (captions.ts), hilang sebelum beat berikutnya.
export const KINETIC_CUES: KineticCue[] = [
  { text: "BELATUNG HIDUP?!", sub: "KEJU DILARANG DIJUAL", from: 126, to: 171 },
  { text: "15 CM", sub: "LOMPATAN BELATUNG", from: 964, to: 1054 },
  { text: "2009", sub: "KEJU PALING BERBAHAYA", from: 1061, to: 1169 },
  { text: "1962", sub: "DILARANG DIJUAL", from: 1336, to: 1423 },
];

// ---------------- kamera: rencana per shot (upgrade 12 Des 2026) ----------------
// WAJIB tertulis: ukuran + gerakan + keyframe + jendela travel.
// Pola hold(drift parallax) -> travel 22f cubic inOut (fov ikut zoom) ->
// hold settle, dua travel per shot: buka tight pada aksi -> reveal
// konteks -> payoff. Travel di 18% & 58% panjang shot, durasi 22f
// (dalam rentang wajib 14-24f). Tidak ada dua medium berurutan:
// W W M CU ECU W W M CU W. Half-FOV horizontal portrait ±16°:
// subjek utama dijaga dalam ±2,5 m sumbu pandang jarak 8-10 m.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
const midKey = (a: CamKey, b: CamKey, fov: number): CamKey => ({
  pos: [(a.pos[0] + b.pos[0]) / 2, (a.pos[1] + b.pos[1]) / 2, (a.pos[2] + b.pos[2]) / 2],
  look: [(a.look[0] + b.look[0]) / 2, (a.look[1] + b.look[1]) / 2, (a.look[2] + b.look[2]) / 2],
  fov,
});
const keys3 = (a: CamKey, b: CamKey, fovMid: number): CamKey[] => [a, midKey(a, b, fovMid), b];
const travelsOf = (id: number) => {
  const len = SHOTS[id - 1].b - SHOTS[id - 1].a;
  return [{ at: Math.round(len * 0.18), dur: 22 }, { at: Math.round(len * 0.58), dur: 22 }];
};
const plan = (id: number, size: ShotPlan["size"], move: ShotPlan["move"], keys: CamKey[]): ShotPlan =>
  ({ id, size, move, keys, travels: travelsOf(id) });

export const SHOT_PLANS: ShotPlan[] = [
  // 1 HOOK wide pull-back reveal: buka tight hero+gerbang, reveal halaman+pasar, tracking payoff
  plan(1, "wide", "pull-back", keys3(
    dollyKey({ pos: [-5.4, 3.4, 8.6], look: [-0.6, 2.5, -6], fov: 52 }, 0.72),
    { pos: [4.9, 2.4, 7.0], look: [0.5, 2.2, -6], fov: 56 }, 58)),
  // 2 KONTEKS wide tracking halaman penuh
  plan(2, "wide", "tracking", keys3(
    { pos: [-4.6, 2.6, 5.4], look: [-1.4, 2.4, -6], fov: 56 },
    { pos: [4.6, 3.0, 4.8], look: [1.4, 2.6, -6], fov: 52 }, 50)),
  // 3 MOCKERY medium arc mengelilingi trio depan lapak
  plan(3, "medium", "arc", keys3(
    dollyKey({ pos: [4.2, 2.6, 4.6], look: [0, 1.9, -2.8], fov: 52 }, 0.92),
    dollyKey({ pos: [-4.2, 2.9, 4.0], look: [0, 1.9, -2.8], fov: 48 }, 0.92), 50)),
  // 4 ESKALASI close-up tracking+push ke agen/belatung
  plan(4, "close-up", "tracking", keys3(
    dollyKey({ pos: [-4.8, 2.2, 5.4], look: [-0.8, 2.0, -4], fov: 54 }, 0.78),
    dollyKey({ pos: [3.9, 3.5, 3.2], look: [1.0, 2.1, -4], fov: 48 }, 0.78), 50)),
  // 5 WAIT ecu push-in wajah bingung hero -> reveal hero+agen+bubble.
  // FIX uji 12 Des: key akhir lama ke sisi agen bikin papan iklan
  // (x0.95,z-3.55) mendominasi frame + bubble kepotong + hero hilang
  // (frame 860/900). Key akhir hero-centric dari kiri (papan x0.95 keluar frame),
  // bubble digeser ke atas hero di cast.ts. Frontal tengah terbukti
  // tetap papan-dominan di cek v2 frame 860/900.
  plan(5, "ecu", "push-in", keys3(
    dollyKey({ pos: [-2.7, 2.3, 3.4], look: [-1.1, 1.8, -3.2], fov: 50 }, 0.52),
    { pos: [-1.6, 2.4, 1.8], look: [-1.0, 1.9, -3.0], fov: 48 }, 44)),
  // 6 LOMPATAN wide orbit halaman (belatung melompat ke muka)
  plan(6, "wide", "orbit", [
    orbitKey([0, 0, -3.6], 8.4, 0.72, 3.2, [0, 2.0, -4.4], 56),
    orbitKey([0, 0, -3.6], 8.4, 0, 4.0, [0, 2.0, -4.4], 50),
    orbitKey([0, 0, -3.6], 8.4, -0.72, 3.2, [0, 2.0, -4.4], 54),
  ]),
  // 7 GUINNESS wide orbit arah sebaliknya
  plan(7, "wide", "orbit", [
    orbitKey([0, 0, -4.2], 8.6, -0.72, 3.4, [0, 2.1, -4.6], 56),
    orbitKey([0, 0, -4.2], 8.6, 0, 4.1, [0, 2.1, -4.6], 50),
    orbitKey([0, 0, -4.2], 8.6, 0.72, 3.4, [0, 2.1, -4.6], 54),
  ]),
  // 8 LARANGAN medium tracking keluarga keluar gerbang
  plan(8, "medium", "tracking", keys3(
    dollyKey({ pos: [-4.7, 2.4, 5.2], look: [-1.2, 1.9, -3.6], fov: 54 }, 0.9),
    dollyKey({ pos: [4.7, 2.9, 4.2], look: [1.2, 2.0, -3.6], fov: 50 }, 0.9), 48)),
  // 9 DIAM-DIAM close-up push-in+tracking lapak/roti.
  // FIX uji 12 Des: key akhir lama (frame 1550) papan iklan tengah
  // frame + bubble kepotong kiri. Key akhir hero-centric kiri (papan keluar frame), bubble
  // digeser kiri di cast.ts. Frontal terbukti tetap papan-dominan v2.
  plan(9, "close-up", "push-in", keys3(
    { pos: [-4.8, 3.9, 8.2], look: [-1.2, 2.0, -4.4], fov: 56 },
    { pos: [-1.0, 2.5, 4.0], look: [-1.7, 1.9, -2.8], fov: 50 }, 50)),
  // 10 CALLBACK wide crane down + pull-back gerbang utuh (loop).
  // FIX uji 12 Des: pull-back lama terlalu jauh (frame 1785 langit
  // kosong ~35% + karakter mungil) -> settle lebih dekat.
  plan(10, "wide", "crane", keys3(
    { pos: [1.7, 7.8, 4.6], look: [0, 3.0, -7], fov: 54 },
    { pos: [0.4, 3.4, 10.5], look: [0, 2.4, -6], fov: 54 }, 48)),
];
const planErrs = validateShotPlans(SHOT_PLANS);
if (planErrs.length) throw new Error("SHOT_PLANS invalid: " + planErrs.join("; "));

export const camAt = (id: number, f: number): Cam =>
  planCamAt(SHOT_PLANS[id - 1], SHOTS[id - 1].a, f, 52);

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  void f;
  return { cInf: 0 };
};
