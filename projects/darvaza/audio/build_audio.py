"""Darvaza music + SFX + mix, built on the house dsp/
instruments/sfx_gen toolkit. A BRIGHT desert adventure
score (major pentatonic, plucked groove + pads + musicbox)
under the Door to Hell: desert wind, a drilling rig that
creaks, cracks and collapses, hissing gas, the WHOOMPH of
ignition, a fire bed that crackles from the first frame
to the last, a melting-iron sizzle, a straining rope, and
a warm cascade for the golden descent. Master: exactly
the VO length, -14.0 LUFS integrated, true peak <= -1 dBTP.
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
N = ns(DUR)
BPM = 126.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
N_BARS = int(np.ceil(DUR / BAR))
ROOT = 164.81  # E3
# major pentatonic — the brighter 29 Nov tone
SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
CHORDS = [(0, 4, 7), (5, 9, 12), (7, 11, 14), (9, 12, 16),
          (0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)]
R = rng(1971)
S = tl.STARTS  # line starts: shots 1..7 begin at lines 0..6


def _r():
    return rng(int(R.integers(1, 1 << 30)))


def hz(semi):
    return ROOT * 2 ** (semi / 12.0)


def fire_bed(dur, r, crackle_rate=26.0):
    """A living fire: low roaring body (filtered noise with
    a slow swell) + dry crackle impulses popping at random.
    Mono in, placed as a stereo bed by the caller."""
    n = ns(dur)
    body = colored(n, r, slope=-1.6)
    body = lp(body, 420)
    swell = 0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * np.arange(n) / SR + r.random() * 6.0)
    body = body * swell
    times = np.sort(r.random(int(dur * crackle_rate)) * dur)
    amps = 0.25 + r.random(len(times)) ** 2 * 0.9
    pops = impulse_train(times, dur, amps)
    pops = bp(pops, 900, 4200)
    if len(pops) < n:
        pops = np.pad(pops, (0, n - len(pops)))
    out = body * 0.8 + pops[:n] * 0.5
    return fades(st(out), 0.05, 0.08)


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
    # the hook (shot 1): a bright musicbox figure over the fire
    for j, semi in enumerate((24, 28, 31, 35)):
        place(out, ins.musicbox(hz(semi), 0.085, _r(), dur=1.2), S[0] + 0.5 + j * 0.24)
    # the camp (shot 5): a lazy, contented glock figure
    for j, semi in enumerate((24, 26, 28, 26, 24, 21)):
        place(out, ins.glock(hz(semi), 0.07, _r(), dur=1.1), S[4] + 0.4 + j * 0.44)
    # the punchline (shot 7): a warm musicbox arpeggio of wonder
    for j, semi in enumerate((24, 28, 31, 35, 31, 36)):
        place(out, ins.musicbox(hz(semi), 0.085, _r(), dur=1.5), S[6] + 0.6 + j * 0.34)
    for k in tl.kicks():
        place(out, ins.timpani(hz(0) / 2, 0.3, _r(), dur=0.9), k)
    out = lp(out, 8000)
    return norm_to(out, -25.5, mode="integrated")


def sfx_track():
    out = np.zeros((2, N))
    # ---- desert air under the whole film: wind + far birds ----
    place(out, sfx.breeze(DUR - 0.3, _r(), bright=520), 0.1, gain=0.011)
    place(out, sfx.bird_chirps(DUR - 0.3, _r(), density=0.1), 0.1, gain=0.005)
    # ---- the fire bed: under shot 1 (present day), gone for
    # the flashback, back from the ignition to the end ----
    place(out, fire_bed(S[1] - 0.1, _r()), 0.05, gain=0.05)
    place(out, fire_bed(DUR - (S[3] + 2.1), _r()), S[3] + 2.1, gain=0.05)
    # ---- shot 1: heat shimmer whooshes over the crater ----
    place(out, sfx.whoosh(1.8, _r()), 0.4, gain=0.05)
    place(out, sfx.whoosh(1.4, _r()), S[0] + 2.6, gain=0.04)
    # ---- shot 2: the rig works — creaks, rattles, thumps —
    # then the ground CRACKS and the rig goes over ----
    place(out, sfx.creak(2.6, _r()), S[1] + 0.3, gain=0.05)
    place(out, sfx.rattle(1.8, _r(), density=22.0), S[1] + 1.2, gain=0.03)
    place(out, sfx.boot(_r(), hard=0.7), S[1] + 2.2, gain=0.07)
    place(out, sfx.wood_crack(_r()), S[1] + 3.6, gain=0.09)
    place(out, sfx.timber_tear(_r(), dur=0.9), S[1] + 4.3, gain=0.08)
    _stomp, _pre = sfx.column_stomp(_r(), intensity=0.7, boom_gain=0.8)
    place(out, _stomp, S[2] - 0.35, gain=0.10)
    # ---- shot 3: raw gas HISSING out of the fresh crater,
    # dust bursting, two choked coughs ----
    place(out, sfx.breeze(S[3] - S[2] - 0.2, _r(), bright=2600), S[2] + 0.1, gain=0.02)
    place(out, sfx.whoosh(1.1, _r()), S[2] + 0.3, gain=0.07)
    place(out, sfx.whoosh(0.9, _r()), S[2] + 1.9, gain=0.055)
    place(out, sfx.oof(_r(), kind="oof"), S[2] + 1.1, gain=0.05)
    place(out, sfx.oof(_r(), kind="oof"), S[2] + 2.4, gain=0.045)
    # ---- shot 4: the match strikes, arcs — WHOOMPH ----
    place(out, sfx.stick_slip(0.3, 30.0, _r()), S[3] + 0.25, gain=0.06)
    place(out, sfx.whoosh(0.8, _r()), S[3] + 0.8, gain=0.06)
    _boom, _pre2 = sfx.column_stomp(_r(), intensity=1.0, boom_gain=1.25)
    place(out, _boom, S[3] + 2.05, gain=0.15)
    place(out, sfx.whoosh(2.4, _r()), S[3] + 2.1, gain=0.11)
    place(out, sfx.bubbles(2.8, _r(), 30.0), S[3] + 2.2, gain=0.018)
    # ---- shot 5: camp life — a mug clink, a happy sigh of
    # a bubble-pop from the fire, lazy contentment ----
    place(out, sfx.clink(_r(), f0=2600, dur=0.3), S[4] + 1.2, gain=0.04)
    place(out, sfx.clink(_r(), f0=3100, dur=0.3), S[4] + 2.9, gain=0.035)
    place(out, sfx.hurrah(_r(), 180, 0.8), S[4] + 3.6, gain=0.035)
    # ---- shot 6: 1,000 degrees — the sizzle rises, the
    # iron ticks and pings as it melts ----
    place(out, sfx.bubbles(S[6] - S[5] - 0.3, _r(), 44.0, f_lo=900, f_hi=5200), S[5] + 0.15, gain=0.016)
    place(out, sfx.clink(_r(), f0=4800, dur=0.5), S[5] + 1.4, gain=0.045)
    place(out, sfx.clink(_r(), f0=5200, dur=0.7), S[5] + 2.8, gain=0.04)
    place(out, sfx.whoosh(1.6, _r()), S[5] + 0.4, gain=0.05)
    # ---- shot 7: the rope strains and creaks as the diver
    # goes down; a cheer when he makes it ----
    place(out, sfx.creak(2.8, _r(), rate0=90, rate1=140), S[6] + 0.4, gain=0.05)
    place(out, sfx.chain_groan(2.2, _r(), i0=0.3, i1=0.8), S[6] + 1.2, gain=0.03)
    place(out, sfx.hurrah(_r(), 175, 1.0), S[7] + 1.1, gain=0.055)
    place(out, sfx.bubbles(2.4, _r(), 16.0), S[7] + 0.6, gain=0.02)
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
