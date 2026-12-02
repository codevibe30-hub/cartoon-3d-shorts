"""Singapura Permen Karet music + SFX + mix, built on
the house dsp/instruments/sfx_gen toolkit. A
BRIGHT score (vibes-led major pentatonic,
soft plucks, warm pads — sunny, warm,
never a groove) over the Singapore gum story:
a breeze bed and soft whooshes under
everything, a whoa under the hook of the
giant gum pack, soft clinks at the
empty shelf and the jammed MRT door, a
hushed whoa at the customs re-hook, applause and a cheer
under the farewell. Master: the full render
length (34.667 s), -14.0 LUFS integrated,
true peak <= -1 dBTP — the VO ends ~28 s and
the music runs out over the final wave-out,
so the ending is musical, never silent.
Run: python3 audio/build_audio.py (writes audio/music.wav,
audio/sfx.wav, audio/mix.wav)"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, ns, st, dbg, rng, place, lp, bp, read_wav, write_wav, integrated, true_peak, norm_to, colored, impulse_train, fades
import instruments as ins
import sfx_gen as sfx
import timeline as tl

DUR = tl.TOTAL
VIDEO_DUR = 1040 / 30.0  # render length: 20 windows x 52 frames @ 30 fps
if VIDEO_DUR > DUR:
    DUR = VIDEO_DUR
N = ns(DUR)
BPM = 100.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
N_BARS = int(np.ceil(DUR / BAR))
ROOT = 220.00  # A3
# major pentatonic — the brighter 29 Nov tone
SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
CHORDS = [(0, 4, 7), (5, 9, 12), (7, 11, 14), (9, 12, 16),
          (0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)]
R = rng(2027)
S = tl.STARTS  # line starts: shots 1..7 begin at lines 0..6


def _r():
    return rng(int(R.integers(1, 1 << 30)))


def hz(semi):
    return ROOT * 2 ** (semi / 12.0)


def music():
    out = np.zeros((2, N))
    for bar in range(N_BARS):
        ch = CHORDS[bar % len(CHORDS)]
        place(out, ins.pad([hz(s) for s in ch], BAR * 1.05, 0.05, _r()), bar * BAR)
        # a sparse gamelan-like figure — vibes + plucks, two or three notes a bar
        for e in range(4):
            t4 = bar * BAR + e * BEAT
            if e % 2 == 0:
                place(out, ins.pluck(hz(ch[e % 3]) / 2, 0.06, _r(), dur=1.2, bright=0.35), t4)
            if (e + bar) % 3 != 2:
                i1 = (e * 3 + bar * 2) % (len(SCALE) - 3) + 2
                place(out, ins.vibes(hz(SCALE[i1]) * 2, 0.04, _r(), dur=1.6), t4 + BEAT / 2)
        if bar % 2 == 1:
            place(out, ins.musicbox(hz(ch[1]) * 2, 0.03, _r(), dur=2.2), bar * BAR + BEAT * 2)
    # the hook (shot 1): a rising glock sparkle as the giant gum pack fills the frame
    for j, semi in enumerate((24, 28, 31, 35)):
        place(out, ins.glock(hz(semi), 0.075, _r(), dur=1.3), S[0] + 0.4 + j * 0.22)
    # the jammed door (shot 3): a fast vibes run as the gum on the sensor is revealed
    for j, semi in enumerate((24, 26, 28, 30, 31, 33)):
        place(out, ins.vibes(hz(semi) * 2, 0.042, _r(), dur=1.4), S[2] + 0.4 + j * 0.5)
    # customs (shot 5): a low pluck pulse under the re-hook
    for j in range(4):
        place(out, ins.pluck(hz(0) / 2, 0.07, _r(), dur=0.5, bright=0.3), S[4] + 0.4 + j * 0.55)
    # the farewell (shot 7): a joyful musicbox arpeggio as the trio wave out
    for j, semi in enumerate((24, 28, 31, 35, 31, 36)):
        place(out, ins.musicbox(hz(semi), 0.08, _r(), dur=1.5), S[6] + 0.6 + j * 0.34)
    for k in tl.kicks():
        place(out, ins.timpani(hz(0) / 2, 0.22, _r(), dur=0.9), k)
    out = lp(out, 8000)
    return norm_to(out, -26.0, mode="integrated")


def sfx_track():
    out = np.zeros((2, N))
    # ---- bed: a soft breeze over the MRT platform, and soft
    # wind gusts every few seconds ----
    place(out, sfx.breeze(DUR - 0.3, _r(), bright=900), 0.1, gain=0.008)
    for j, dt in enumerate((2.4, 6.1, 10.2, 14.6, 19.3, 23.8, 28.4, 32.1)):
        place(out, sfx.whoosh(0.9, _r()), dt, gain=0.010)
    for j, dt in enumerate((1.8, 5.9, 9.4, 13.8, 18.9, 22.6, 27.9, 31.5)):
        place(out, sfx.clink(_r(), f0=2500 + (j % 4) * 260, dur=0.055), dt, gain=0.006)
    # ---- shot 1: THE GIANT GUM PACK -- a rising
    # whoosh as the pack fills the frame, a shocked
    # whoa under the billion-rupiah claim ----
    place(out, sfx.whoosh(1.2, _r()), S[0] + 0.4, gain=0.010)
    place(out, sfx.oof(_r(), kind="whoa"), S[0] + 2.2, gain=0.032)
    # ---- shot 2: THE EMPTY SHELF -- a held whoa
    # as the hero points at the bare shelf ----
    place(out, sfx.oof(_r(), kind="whoa"), S[1] + 3.0, gain=0.028)
    place(out, sfx.whoosh(1.0, _r()), S[1] + 0.2, gain=0.010)
    # ---- shot 3: THE JAMMED DOOR -- soft whooshes
    # as the door sticks, a wondering whoa ----
    for j, dt in enumerate((0.6, 1.4, 2.3, 3.1)):
        place(out, sfx.whoosh(0.7, _r()), S[2] + dt, gain=0.008)
    place(out, sfx.oof(_r(), kind="whoa"), S[2] + 3.6, gain=0.030)
    # ---- shot 4: THE STALLED TRAIN -- clinks on
    # the platform, a soft laugh under the hero's
    # disbelief ----
    for j, dt in enumerate((0.8, 1.9, 2.8)):
        place(out, sfx.clink(_r(), f0=2700 + j * 240, dur=0.05), S[3] + dt, gain=0.007)
    place(out, sfx.oof(_r(), kind="whoa"), S[3] + 3.2, gain=0.018)
    # ---- shot 5: CUSTOMS -- a whoosh as
    # the suitcase opens, a whoa under the
    # re-hook ----
    place(out, sfx.whoosh(0.8, _r()), S[4] + 0.5, gain=0.012)
    place(out, sfx.oof(_r(), kind="whoa"), S[4] + 3.9, gain=0.030)
    # ---- shot 6: THE CLOSED STALL -- soft clinks
    # as the shutter stays down, a hushed whoa as the hero
    # chews his gum ----
    for j, dt in enumerate((0.5, 1.2, 2.0, 2.7)):
        place(out, sfx.clink(_r(), f0=3200 + j * 200, dur=0.05), S[5] + dt, gain=0.007)
    place(out, sfx.oof(_r(), kind="whoa"), S[5] + 2.6, gain=0.018)
    # ---- shot 7: THE FAREWELL -- applause under
    # the wavers, then the cheer under the
    # waving farewell ----
    place(out, sfx.applause(2.5, _r(), people=24), S[6] + 0.8, gain=0.012)
    place(out, sfx.hurrah(_r(), 196, 0.9), S[7] + 0.8, gain=0.030)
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
    mix = norm_to(mix, -13.6, mode="integrated")
    mix = limit(mix)
    tp = true_peak(mix)
    if tp > -1.0:
        mix = mix * dbg(-1.05 - tp)
    write_wav("audio/mix.wav", mix)
    print(f"mix: {DUR:.2f}s  LUFS {integrated(mix):.2f}  TP {true_peak(mix):.2f} dBTP")


if __name__ == "__main__":
    main()
