"""Krakatau music + SFX + mix, built on the house dsp/
instruments/sfx_gen toolkit. A BRIGHT seafaring adventure
score (major pentatonic, plucked groove + pads + musicbox)
under the loudest sound in history: a sea bed of water and
breeze, the eruption BOOM, rings of sound whooshing past
the boat, a tinnitus ping for the eardrums, the tsunami
roar, orbiting sparkle for the globe, and a warm cascade
for Anak Krakatau. Master: exactly the VO length,
-14.0 LUFS integrated, true peak <= -1 dBTP.
Run: python3 audio/build_audio.py (writes audio/music.wav,
audio/sfx.wav, audio/mix.wav)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, ns, st, dbg, rng, place, lp, bp, read_wav, write_wav, integrated, true_peak, norm_to
import instruments as ins
import sfx_gen as sfx
import timeline as tl

DUR = tl.TOTAL
N = ns(DUR)
BPM = 124.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
N_BARS = int(np.ceil(DUR / BAR))
ROOT = 146.83  # D3
# major pentatonic — the brighter 29 Nov tone
SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
CHORDS = [(0, 4, 7), (5, 9, 12), (7, 11, 14), (9, 12, 16),
          (0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)]
R = rng(1883)
S = tl.STARTS  # line starts: shots 1..7 begin at lines 0..6


def _r():
    return rng(int(R.integers(1, 1 << 30)))


def hz(semi):
    return ROOT * 2 ** (semi / 12.0)


def music():
    out = np.zeros((2, N))
    for bar in range(N_BARS):
        ch = CHORDS[bar % len(CHORDS)]
        place(out, ins.pad([hz(s) for s in ch], BAR * 1.05, 0.07, _r()), bar * BAR)
        for e in range(4):
            t4 = bar * BAR + e * BEAT
            place(out, ins.pluck(hz(ch[e % 3]) / 2, 0.08, _r(), dur=1.0, bright=0.45), t4)
            if (e + bar) % 2 == 0:
                i1 = (e * 3 + bar * 2) % (len(SCALE) - 3) + 2
                place(out, ins.pluck(hz(SCALE[i1]), 0.095, _r(), dur=0.55, bright=0.8), t4 + BEAT / 2)
            if e == 2 and bar % 2 == 0:
                i2 = (bar * 5 + 3) % (len(SCALE) - 3) + 2
                place(out, ins.musicbox(hz(SCALE[i2]) * 2, 0.045, _r(), dur=1.1), t4)
        place(out, ins.brush(0.12, _r(), dur=0.2), bar * BAR + BEAT * 1.5)
        place(out, ins.brush(0.10, _r(), dur=0.18), bar * BAR + BEAT * 3.5)
        place(out, ins.snare(0.13, _r(), dur=0.2, tune=0.8), bar * BAR + BEAT * 3)
    # the hook (shot 1): a bright musicbox figure over the boom
    for j, semi in enumerate((24, 28, 31, 35)):
        place(out, ins.musicbox(hz(semi), 0.085, _r(), dur=1.2), S[0] + 0.5 + j * 0.24)
    # the globe (shot 6): an orbiting glock figure, round and round
    for j, semi in enumerate((24, 26, 28, 31, 28, 26, 24, 26, 28, 31)):
        place(out, ins.glock(hz(semi), 0.085, _r(), dur=1.1), S[5] + 0.3 + j * 0.42)
    # the punchline (shot 7): a warm musicbox arpeggio of wonder
    for j, semi in enumerate((24, 28, 31, 35, 31, 36)):
        place(out, ins.musicbox(hz(semi), 0.085, _r(), dur=1.5), S[6] + 0.6 + j * 0.34)
    for k in tl.kicks():
        place(out, ins.timpani(hz(0) / 2, 0.3, _r(), dur=0.9), k)
    out = lp(out, 8000)
    return norm_to(out, -25.5, mode="integrated")


def sfx_track():
    out = np.zeros((2, N))
    # ---- sea air under the whole film: water, breeze, gulls ----
    place(out, sfx.water_bed(DUR - 0.3, _r(), close=0.8), 0.1, gain=0.05)
    place(out, sfx.breeze(DUR - 0.3, _r(), bright=650), 0.1, gain=0.007)
    place(out, sfx.bird_chirps(DUR - 0.3, _r(), density=0.22), 0.1, gain=0.008)
    # ---- shot 1: THE ERUPTION — the biggest boom we can make,
    # a rolling rumble and the shockwave whoosh over the beach ----
    _stomp, _pre = sfx.column_stomp(_r(), intensity=1.0, boom_gain=1.2)
    place(out, _stomp, 0.12, gain=0.16)
    place(out, sfx.boot(_r(), hard=1.0), 0.16, gain=0.12)
    place(out, sfx.whoosh(1.6, _r()), 0.35, gain=0.12)
    place(out, sfx.bubbles(3.2, _r(), 26.0), S[0] + 0.4, gain=0.02)
    # ---- shot 2: rings of sound racing past the boat ----
    for j in range(3):
        place(out, sfx.whoosh(0.9, _r()), S[1] + 0.3 + j * 1.25, gain=0.075)
    place(out, sfx.splash_big(_r()), S[1] + 1.1, gain=0.03)
    # ---- shot 3: the wave of sound hits the far shore —
    # a sweeping whoosh, the birds scatter, an ear-ping ----
    place(out, sfx.whoosh(1.3, _r()), S[2] + 0.15, gain=0.11)
    place(out, sfx.bird_chirps(2.2, _r(), density=1.4), S[2] + 0.3, gain=0.03)
    place(out, sfx.clink(_r(), f0=4200, dur=0.8), S[2] + 1.5, gain=0.05)
    # ---- shot 4: eardrums — a deep pressure thump, then the
    # high ringing that stays in your ears ----
    place(out, sfx.boot(_r(), hard=0.55), S[3] + 0.25, gain=0.10)
    place(out, sfx.clink(_r(), f0=4600, dur=1.3), S[3] + 0.7, gain=0.055)
    place(out, sfx.clink(_r(), f0=4600, dur=1.0), S[3] + 2.3, gain=0.04)
    # ---- shot 5: THE TSUNAMI — a long roar of water, spray
    # and the crash as it swallows the far shore ----
    place(out, sfx.whoosh(2.8, _r()), S[4] + 0.1, gain=0.10)
    place(out, sfx.splash_big(_r()), S[4] + 0.8, gain=0.11)
    place(out, sfx.splash_big(_r()), S[4] + 2.2, gain=0.09)
    place(out, sfx.water_bed(4.2, _r(), close=1.6, slosh_rate=1.7), S[4] + 0.3, gain=0.06)
    # ---- shot 6: the sound circles the Earth — three soft
    # passes whooshing around the globe ----
    for j in range(3):
        place(out, sfx.whoosh(1.1, _r()), S[5] + 0.4 + j * 1.45, gain=0.06)
    # ---- shot 7: calm again — gentle water, one small happy
    # shout, and the baby volcano's tiny rumble-bubble ----
    place(out, sfx.hurrah(_r(), 170, 1.0), S[6] + 2.6, gain=0.06)
    place(out, sfx.bubbles(2.6, _r(), 15.0), S[7] + 0.8, gain=0.025)
    place(out, sfx.splash_big(_r()), S[7] + 0.5, gain=0.025)
    return norm_to(out, -16.5, mode="momentary")


def duck_env(voice, depth_db=6.0, atk=0.05, rel=0.35):
    n = len(voice)
    env = np.abs(voice)
    k = int(0.01 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    target = np.where(env > 0.02, 10 ** (-depth_db / 20.0), 1.0)
    g = np.ones(n)
    ca, cr = np.exp(-1.0 / (atk * SR)), np.exp(-1.0 / (rel * SR))
    cur = 1.0
    for i in range(n):
        c = ca if target[i] < cur else cr
        cur = target[i] + (cur - target[i]) * c
        g[i] = cur
    return g


def limit(x, ceiling_db=-1.05):
    """simple look-ahead peak limiter on a (2, n) buffer"""
    from scipy.ndimage import minimum_filter1d
    ceil = dbg(ceiling_db)
    peak = np.max(np.abs(x), axis=0)
    g = np.minimum(1.0, ceil / np.maximum(peak, 1e-12))
    g = minimum_filter1d(g, size=int(0.005 * SR), mode="nearest")
    cr = np.exp(-1.0 / (0.25 * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else g[i] + (cur - g[i]) * cr
        out[i] = cur
    return x * out


def main():
    mus = music()
    sfxw = sfx_track()
    write_wav("audio/music.wav", mus)
    write_wav("audio/sfx.wav", sfxw)
    vx, sr = read_wav("voice/voice.wav")
    voice = vx[0] if vx.shape[0] == 1 else vx.mean(0)
    if sr != SR:
        from scipy.signal import resample_poly
        from math import gcd
        g0 = gcd(sr, SR)
        voice = resample_poly(voice, SR // g0, sr // g0)
    vbuf = np.zeros(N)
    vbuf[: min(N, len(voice))] = voice[:N]
    g = duck_env(vbuf)
    mix = st(vbuf) + mus * g + sfxw * (0.55 + 0.45 * g)
    mix = norm_to(mix, -14.0, mode="integrated")
    mix = limit(mix)
    tp = true_peak(mix)
    if tp > -1.0:
        mix = mix * dbg(-1.05 - tp)
    write_wav("audio/mix.wav", mix)
    print(f"mix: {DUR:.2f}s  LUFS {integrated(mix):.2f}  TP {true_peak(mix):.2f} dBTP")


if __name__ == "__main__":
    main()
