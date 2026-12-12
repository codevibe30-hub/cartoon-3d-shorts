"""Giethoorn music + SFX + mix, built on the house dsp/
instruments/sfx_gen toolkit. A bright C-major canal-side score:
plucked-string groove + pads under the village tour, a lone fife
drifting over the whisper-boat calm, a glock cascade for the
Venice-of-the-North vista, and a musicbox twinkle for the
goat-horn punchline. The SFX track follows the film: canal water
under everything, birds and breeze, the boat pushing off with a
splash and a wood creak, a bicycle bell where a car horn would
be, footsteps creaking over the 176th bridge, near-silence under
the whisper boat, and a warm village babble for the loop home.
Master: exactly the VO length, -14.0 LUFS integrated, true peak <= -1 dBTP.
Run: python3 audio/build_audio.py (writes audio/music.wav, audio/sfx.wav,
audio/mix.wav)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, ns, st, dbg, rng, place, lp, bp, read_wav, write_wav, integrated, true_peak, norm_to
import instruments as ins
import sfx_gen as sfx
import timeline as tl

DUR = tl.TOTAL
N = ns(DUR)
BPM = 120.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
N_BARS = int(np.ceil(DUR / BAR))
ROOT = 130.81  # C3
# C major — bright Dutch daylight, a hint of folk
SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
CHORDS = [(0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12),
          (0, 4, 7), (7, 11, 14), (5, 9, 12), (0, 4, 7)]
R = rng(1170)
S = tl.STARTS  # line starts: index 0..9 = shots 1..10


def _r():
    return rng(int(R.integers(1, 1 << 30)))


def hz(semi):
    return ROOT * 2 ** (semi / 12.0)


def music():
    out = np.zeros((2, N))
    for bar in range(N_BARS):
        ch = CHORDS[bar % len(CHORDS)]
        place(out, ins.pad([hz(s) for s in ch], BAR * 1.05, 0.075, _r()), bar * BAR)
        for e in range(4):
            t4 = bar * BAR + e * BEAT
            place(out, ins.pluck(hz(ch[e % 3]) / 2, 0.085, _r(), dur=1.0, bright=0.4), t4)
            if (e + bar) % 2 == 0:
                i1 = (e * 3 + bar * 2) % (len(SCALE) - 3) + 2
                place(out, ins.pluck(hz(SCALE[i1]), 0.10, _r(), dur=0.55, bright=0.75), t4 + BEAT / 2)
            if e == 2 and bar % 2 == 0:
                i2 = (bar * 5 + 3) % (len(SCALE) - 3) + 2
                place(out, ins.musicbox(hz(SCALE[i2]) * 2, 0.05, _r(), dur=1.1), t4)
        place(out, ins.brush(0.13, _r(), dur=0.2), bar * BAR + BEAT * 1.5)
        place(out, ins.brush(0.11, _r(), dur=0.18), bar * BAR + BEAT * 3.5)
        place(out, ins.snare(0.15, _r(), dur=0.2, tune=0.7), bar * BAR + BEAT * 3)
    # the whisper-boat calm (shots 6-7): a lone fife line, slow as the water
    calm_notes = (12, 16, 19, 16, 14, 12, 14, 16)
    for j, semi in enumerate(calm_notes):
        place(out, ins.fife(hz(semi), BEAT * 1.8, 0.10, _r()), S[5] + 0.7 + j * BEAT * 1.9)
    # Venice of the North (shot 7): a small glock cascade of wonder
    for j, semi in enumerate((24, 21, 19, 24)):
        place(out, ins.glock(hz(semi), 0.10, _r(), dur=1.3), S[6] + 0.4 + j * 0.3)
    # the goat-horn twist (shot 8): a musicbox double-take
    for j, semi in enumerate((19, 24, 19, 24, 28)):
        place(out, ins.musicbox(hz(semi), 0.09, _r(), dur=1.2), S[7] + 0.9 + j * 0.26)
    # the punchline (shot 10): a warm musicbox arpeggio over the babble
    for j, semi in enumerate((24, 28, 31, 28, 31, 36)):
        place(out, ins.musicbox(hz(semi), 0.09, _r(), dur=1.5), S[9] + 0.5 + j * 0.34)
    for k in tl.kicks():
        place(out, ins.timpani(hz(0) / 2, 0.34, _r(), dur=0.9), k)
    out = lp(out, 8000)
    return norm_to(out, -25.5, mode="integrated")


def sfx_track():
    out = np.zeros((2, N))
    # ---- the canal itself: water lapping under the whole film ----
    place(out, sfx.water_bed(DUR - 0.3, _r(), close=0.7), 0.1, gain=0.05)
    place(out, sfx.breeze(12.0, _r(), bright=900), 0.1, gain=0.02)
    place(out, sfx.bird_chirps(6.0, _r(), density=0.4), 0.6, gain=0.02)
    # ---- the hook: a rising whoosh as the claim lands ----
    place(out, sfx.whoosh(1.2, _r()), 0.12, gain=0.10)
    # ---- the name (shot 2): village morning — babble far off, birds ----
    place(out, sfx.babble(4.6, _r(), 150, 0.95), S[1] + 0.3, gain=0.02)
    place(out, sfx.bird_chirps(4.0, _r(), density=0.35), S[1] + 0.5, gain=0.018)
    # ---- the boat ride (shot 3): push-off splash, hull creak, bubbles ----
    place(out, sfx.splash_big(_r()), S[2] + 0.25, gain=0.16)
    place(out, sfx.creak(1.1, _r()), S[2] + 0.5, gain=0.08)
    place(out, sfx.bubbles(3.6, _r(), 26), S[2] + 0.9, gain=0.05)
    # ---- no cars (shot 4): where a horn would honk — a bicycle bell ----
    place(out, sfx.clink(_r(), f0=2600, dur=0.3), S[3] + 2.6, gain=0.10)
    place(out, sfx.clink(_r(), f0=2600, dur=0.3), S[3] + 3.1, gain=0.08)
    place(out, sfx.stroll_step(_r()), S[3] + 0.6, gain=0.05)
    # ---- 176 bridges (shot 5): footsteps creaking over the arch ----
    for j in range(5):
        place(out, sfx.stroll_step(_r()), S[4] + 0.5 + j * 0.85, gain=0.055)
    place(out, sfx.creak(0.9, _r()), S[4] + 1.2, gain=0.07)
    # ---- whisper boat (shot 6): almost nothing — one far-off chirp ----
    place(out, sfx.bird_chirps(2.2, _r(), density=0.18), S[5] + 1.8, gain=0.012)
    place(out, sfx.bubbles(2.8, _r(), 14), S[5] + 0.6, gain=0.03)
    # ---- 1170 (shot 9): the flood memory — water, a found horn splashes ----
    place(out, sfx.bubbles(4.0, _r(), 20), S[8] + 0.6, gain=0.045)
    place(out, sfx.splash_big(_r()), S[8] + 5.6, gain=0.10)
    # ---- the punchline (shot 10): the village laughs along ----
    place(out, sfx.hurrah(_r(), 150, 1.0), S[9] + 0.4, gain=0.10)
    place(out, sfx.babble(4.8, _r(), 150, 1.0, rate=5.0), S[9] + 0.3, gain=0.026)
    place(out, sfx.bird_chirps(3.4, _r(), density=0.3), S[9] + 0.8, gain=0.016)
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
