"""Iki Paleg music + SFX + mix, built on the
house dsp/instruments/sfx_gen toolkit. A WARM,
bright score (major pentatonic, soft plucks, warm
pads) over a sunny Baliem valley: valley birds
and a mountain breeze under everything, river
water under the whole film, crowd babble,
timpani kicks on every shot start, stone-tick
clinks as the elder points at the tools, firewood
rattles at the fire pit, and a huge crowd ROAR as
the mother raises the stone cutter + cord.
Master: the full render length (60.0 s), -14.0 LUFS
integrated, true peak <= -1 dBTP — the VO ends
~59.4 s and the music bed runs under the whole
film, so the ending is musical, never silent.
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
VIDEO_DUR = 1800 / 30.0  # render length: 24 windows x 75 frames @ 30 fps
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
R = rng(4177)
S = tl.STARTS  # line starts: shots 1..10 begin at lines 0..9


def _r():
    return rng(int(R.integers(1, 1 << 30)))


def hz(semi):
    return ROOT * 2 ** (semi / 12.0)


def music():
    out = np.zeros((2, N))
    for bar in range(N_BARS):
        ch = CHORDS[bar % len(CHORDS)]
        place(out, ins.pad([hz(s) for s in ch], BAR * 1.05, 0.05, _r()), bar * BAR)
        # a sparse bright figure — vibes + plucks, two or three notes a bar
        for e in range(4):
            t4 = bar * BAR + e * BEAT
            if e % 2 == 0:
                place(out, ins.pluck(hz(ch[e % 3]) / 2, 0.06, _r(), dur=1.2, bright=0.35), t4)
            if (e + bar) % 3 != 2:
                i1 = (e * 3 + bar * 2) % (len(SCALE) - 3) + 2
                place(out, ins.vibes(hz(SCALE[i1]) * 2, 0.04, _r(), dur=1.6), t4 + BEAT / 2)
        if bar % 2 == 1:
            place(out, ins.musicbox(hz(ch[1]) * 2, 0.03, _r(), dur=2.2), bar * BAR + BEAT * 2)
    # the hook (shot 1): a rising glock sparkle as the
    # sun motes fall over the elder's raised hand
    for j, semi in enumerate((24, 28, 31, 35)):
        place(out, ins.glock(hz(semi), 0.075, _r(), dur=1.3), S[0] + 0.4 + j * 0.22)
    # the courtyard (shot 2): a light vibes run under the tracking shot
    for j, semi in enumerate((24, 26, 28, 30, 31, 33)):
        place(out, ins.vibes(hz(semi) * 2, 0.042, _r(), dur=1.4), S[1] + 0.4 + j * 0.5)
    # the joke (shot 3): a cheeky musicbox figure under the mockery line
    for j, semi in enumerate((31, 28, 35, 31)):
        place(out, ins.musicbox(hz(semi), 0.05, _r(), dur=1.0), S[2] + 0.8 + j * 0.55)
    # the gathering ground (shot 4): a low pluck pulse under the crane shot
    for j in range(4):
        place(out, ins.pluck(hz(0) / 2, 0.07, _r(), dur=0.5, bright=0.3), S[3] + 0.4 + j * 0.55)
    # the twist (shot 6): a warm glock lift as the
    # camera pushes into the mother raising the stone + cord
    for j, semi in enumerate((24, 28, 31, 36)):
        place(out, ins.glock(hz(semi), 0.07, _r(), dur=1.4), S[5] + 0.5 + j * 0.26)
    # the analogy (shot 7): a gentle musicbox figure over the courtyard arc
    for j, semi in enumerate((24, 31, 28, 35, 31)):
        place(out, ins.musicbox(hz(semi), 0.05, _r(), dur=1.1), S[6] + 0.7 + j * 0.62)
    # the nuance (shot 8): a rising figure as the
    # hero points at the fire pit
    for j, semi in enumerate((24, 28, 31, 35, 36)):
        place(out, ins.glock(hz(semi), 0.07, _r(), dur=1.3), S[7] + 0.5 + j * 0.3)
    # the callback (shot 10): a gentle musicbox arpeggio under the farewell
    for j, semi in enumerate((24, 28, 31, 35, 31, 36)):
        place(out, ins.musicbox(hz(semi), 0.08, _r(), dur=1.5), S[9] + 0.6 + j * 0.34)
    for k in tl.kicks():
        place(out, ins.timpani(hz(0) / 2, 0.22, _r(), dur=0.9), k)
    out = lp(out, 8000)
    return norm_to(out, -26.0, mode="integrated")


def sfx_track():
    out = np.zeros((2, N))
    # ---- bed: a sunny Baliem valley — valley birds,
    # a soft mountain breeze, the RIVER water under
    # everything, a low crowd murmur ----
    place(out, sfx.bird_chirps(DUR - 0.3, _r(), density=0.5), 0.1, gain=0.008)
    place(out, sfx.breeze(DUR - 0.3, _r(), level=1.0, gust=0.25, bright=900), 0.1, gain=0.010)
    place(out, sfx.water_bed(DUR - 0.3, _r(), close=0.8, slosh_rate=0.8), 0.1, gain=0.010)
    place(out, sfx.babble(DUR - 0.5, _r(), 180, 0.85), 0.2, gain=0.005)
    # ---- shot 1: THE HOOK — the pull-back whoosh,
    # the SUN-MOTE RUSH as the motes fall, stone
    # ticks as the elder lifts his hand, a shocked
    # whoa, feet STOMPING as the village gathers ----
    place(out, sfx.whoosh(1.4, _r()), S[0] + 0.2, gain=0.015)
    place(out, sfx.bubbles(4.2, _r(), rate=16), S[0] + 0.3, gain=0.016)
    place(out, sfx.breeze(3.6, _r(), level=0.7, gust=0.35, bright=2400), S[0] + 0.4, gain=0.010)
    for j, dt in enumerate((0.15, 0.75, 1.35, 1.95)):
        place(out, sfx.clink(_r(), f0=2400, dur=0.1), S[0] + dt, gain=0.016)
    place(out, sfx.push_thump(_r()), S[0] + 2.95, gain=0.020)
    place(out, sfx.oof(_r(), kind="whoa"), S[0] + 1.6, gain=0.030)
    place(out, sfx.babble(3.6, _r(), 196, 0.9), S[0] + 2.2, gain=0.009)
    place(out, sfx.column_stomp(_r(), intensity=0.7, boots=40)[0], S[0] + 2.6, gain=0.012)
    # ---- shot 2: THE VILLAGE — walking steps,
    # valley birds, kids running ----
    for j, dt in enumerate((0.3, 0.95, 1.6, 2.25, 2.9, 3.55)):
        place(out, sfx.boot(_r(), hard=0.3), S[1] + dt, gain=0.011)
    place(out, sfx.bird_chirps(3.0, _r(), density=0.6), S[1] + 0.9, gain=0.010)
    place(out, sfx.bird_chirps(3.0, _r(), density=0.6), S[1] + 1.5, gain=0.010)
    place(out, sfx.bird_chirps(3.0, _r(), density=0.5), S[1] + 2.0, gain=0.006)
    # ---- shot 3: THE JOKE — the laugh lands on
    # the punchline, a baffled murmur behind ----
    place(out, sfx.babble(2.6, _r(), 196, 0.9), S[2] + 0.3, gain=0.008)
    place(out, sfx.hurrah(_r(), 196, 0.9), S[2] + 2.6, gain=0.022)
    place(out, sfx.oof(_r(), kind="whoa"), S[2] + 3.8, gain=0.018)
    place(out, sfx.whoosh(0.7, _r()), S[2] + 5.2, gain=0.010)
    # ---- shot 4: THE GATHERING GROUND — firewood
    # rattles as villagers march with ubi, feet
    # shuffling on grass, crowd babble, river
    # water under the crane shot ----
    place(out, sfx.whoosh(1.6, _r()), S[3] + 0.3, gain=0.013)
    place(out, sfx.rattle(1.2, _r(), density=30.0), S[3] + 0.6, gain=0.022)
    place(out, sfx.rattle(1.2, _r(), density=30.0), S[3] + 2.4, gain=0.020)
    place(out, sfx.water_bed(4.6, _r(), close=1.0, slosh_rate=1.2), S[3] + 0.5, gain=0.012)
    for j, dt in enumerate((0.8, 1.5, 2.2, 2.9, 3.6, 4.3, 5.0)):
        place(out, sfx.stroll_step(_r(), scuff=0.5), S[3] + dt, gain=0.012)
    place(out, ins.pluck(hz(0), 0.07, _r(), dur=0.5, bright=0.3), S[3] + 1.0, gain=0.020)
    place(out, sfx.babble(3.4, _r(), 170, 0.9), S[3] + 1.0, gain=0.007)
    place(out, sfx.oof(_r(), kind="whoa"), S[3] + 3.4, gain=0.018)
    place(out, sfx.bird_chirps(3.6, _r(), density=0.5), S[3] + 2.4, gain=0.005)
    # ---- shot 5: "WAIT...?" — the whip-pan whoosh,
    # a puzzled whoa, the stone TICK as the
    # elder points at the stone + cord ----
    place(out, sfx.whoosh(0.5, _r()), S[4] + 0.35, gain=0.017)
    place(out, sfx.oof(_r(), kind="whoa"), S[4] + 1.2, gain=0.026)
    place(out, sfx.clink(_r(), f0=2400, dur=0.12), S[4] + 2.8, gain=0.016)
    # ---- shot 6: THE TWIST — the mother push-in:
    # a long sparkle rush + breeze, stone ticks,
    # a soft thump, then the crowd ROARS,
    # feet STOMPING as the mother raises the stone + cord ----
    place(out, sfx.whoosh(0.8, _r()), S[5] + 0.2, gain=0.010)
    place(out, sfx.bubbles(5.0, _r(), rate=20), S[5] + 0.4, gain=0.018)
    place(out, sfx.breeze(4.6, _r(), level=0.7, gust=0.35, bright=2400), S[5] + 0.5, gain=0.012)
    for j, dt in enumerate((3.6, 4.4, 5.2)):
        place(out, sfx.clink(_r(), f0=2500, dur=0.1), S[5] + dt, gain=0.016)
    place(out, sfx.push_thump(_r()), S[5] + 7.2, gain=0.022)
    place(out, sfx.oof(_r(), kind="whoa"), S[5] + 3.0, gain=0.020)
    place(out, sfx.hurrah(_r(), 196, 0.9), S[5] + 4.2, gain=0.024)
    place(out, sfx.column_stomp(_r(), intensity=1.0, boots=60)[0], S[5] + 4.6, gain=0.014)
    place(out, sfx.applause(2.4, _r(), people=20), S[5] + 5.0, gain=0.009)
    # ---- shot 7: THE ANALOGY — the arc whooshes,
    # a pluck over the village as the mother strolls,
    # sun-mote breeze, valley birds ----
    place(out, sfx.whoosh(1.3, _r()), S[6] + 0.3, gain=0.014)
    place(out, sfx.whoosh(1.0, _r()), S[6] + 2.6, gain=0.012)
    place(out, ins.pluck(hz(7), 0.07, _r(), dur=0.5, bright=0.3), S[6] + 0.6, gain=0.018)
    for j, dt in enumerate((1.2, 2.0, 2.8)):
        place(out, sfx.boot(_r(), hard=0.3), S[6] + dt, gain=0.010)
    place(out, sfx.breeze(2.2, _r(), level=0.6, gust=0.35, bright=2400), S[6] + 3.4, gain=0.012)
    place(out, sfx.bird_chirps(3.4, _r(), density=0.5), S[6] + 1.2, gain=0.005)
    # ---- shot 8: THE NUANCE — gathering steps
    # and babble, a FIREWOOD RATTLE as the hero
    # points at the fire pit, a warm pluck,
    # then a warm hurrah as the crowd laughs anyway ----
    for j, dt in enumerate((0.3, 0.9, 1.5, 2.1)):
        place(out, sfx.boot(_r(), hard=0.3), S[7] + dt, gain=0.010)
    place(out, sfx.babble(3.2, _r(), 196, 0.9), S[7] + 0.5, gain=0.009)
    place(out, sfx.rattle(1.2, _r(), density=30.0), S[7] + 2.6, gain=0.022)
    place(out, ins.pluck(hz(12), 0.07, _r(), dur=0.5, bright=0.3), S[7] + 2.9, gain=0.020)
    place(out, ins.pluck(hz(16), 0.07, _r(), dur=0.5, bright=0.3), S[7] + 3.5, gain=0.020)
    place(out, sfx.hurrah(_r(), 210, 0.95), S[7] + 4.6, gain=0.024)
    place(out, sfx.applause(2.0, _r(), people=14), S[7] + 5.2, gain=0.008)
    # ---- shot 9: VISTA RE-HOOK — the fast push
    # whoosh, valley birds in sequence, an amazed whoa ----
    place(out, sfx.whoosh(0.9, _r()), S[8] + 0.2, gain=0.014)
    for j, dt in enumerate((0.5, 1.3, 2.1, 2.9)):
        place(out, sfx.bird_chirps(0.8, _r(), density=0.8), S[8] + dt, gain=0.014)
    place(out, sfx.oof(_r(), kind="whoa"), S[8] + 2.4, gain=0.024)
    place(out, sfx.babble(2.8, _r(), 180, 0.9), S[8] + 1.0, gain=0.008)
    # ---- shot 10: THE CALLBACK — steps walking
    # off, the pull-back whoosh, a warm send-off
    # and the final chime ----
    place(out, sfx.boot(_r(), hard=0.3), S[9] + 0.4, gain=0.011)
    place(out, sfx.boot(_r(), hard=0.3), S[9] + 1.1, gain=0.011)
    place(out, sfx.boot(_r(), hard=0.3), S[9] + 1.8, gain=0.010)
    place(out, sfx.whoosh(1.5, _r()), S[9] + 2.8, gain=0.010)
    place(out, sfx.hurrah(_r(), 196, 0.9), S[9] + 3.6, gain=0.018)
    place(out, ins.triangle(0.6, _r(), dur=1.8, f=1320.0), S[9] + 4.9, gain=0.022)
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
