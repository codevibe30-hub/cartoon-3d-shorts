#!/usr/bin/env python3
"""Mix: VO + musik sintesis orisinal (marimba-ish) + pop blok. Musik = 0.5x RMS VO."""
import subprocess, wave
import numpy as np

SR = 44100
TOTAL = 43.0
N = int(SR * TOTAL)

# VO -> wav mono
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "voice/vo.mp3", "-ar", str(SR), "-ac", "1", "audio/vo.wav"], check=True)
with wave.open("audio/vo.wav") as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
voice = np.zeros(N); voice[: len(vo)] = vo[:N]

# musik: arpeggio pentatonik lembut, nada sine + harmonik, decay
music = np.zeros(N)
notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 329.63,
         261.63, 329.63, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0]
step = 0.42
t = np.arange(int(SR * 0.9)) / SR
for i in range(int(TOTAL / step)):
    freq = notes[i % len(notes)] * (2 if i % 32 >= 24 else 1)
    tone = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t)) * np.exp(-t * 5)
    start = int(i * step * SR)
    end = min(N, start + len(tone))
    music[start:end] += tone[: end - start] * 0.5
# bass lembut tiap 2 langkah
for i in range(int(TOTAL / (step * 2))):
    freq = [130.81, 98.0, 110.0, 98.0][i % 4]
    tone = np.sin(2 * np.pi * freq * t) * np.exp(-t * 3)
    start = int(i * step * 2 * SR)
    end = min(N, start + len(tone))
    music[start:end] += tone[: end - start] * 0.4

# SFX pop saat blok jatuh/kembali (frame/30)
sfx = np.zeros(N)
drops = [95, 255, 405, 490, 520, 550, 580, 605, 630, 655, 675]
backs = [860, 880, 900, 920, 940, 960, 980, 1000, 1020, 1040, 1060]
tp = np.arange(int(SR * 0.18)) / SR
for fr, f0 in [(d, 320) for d in drops] + [(b, 520) for b in backs]:
    sweep = f0 * (1 - 0.45 * tp / 0.18) if f0 == 320 else f0 * (1 + 0.5 * tp / 0.18)
    phase = 2 * np.pi * np.cumsum(sweep) / SR
    tone = np.sin(phase) * np.exp(-tp * 18)
    start = int(fr / 30 * SR)
    end = min(N, start + len(tone))
    sfx[start:end] += tone[: end - start]

def rms(x):
    act = x[np.abs(x) > 0.01]
    return float(np.sqrt(np.mean(act ** 2))) if len(act) else 0.0

vr, mr, sr_ = rms(voice), rms(music), rms(sfx)
music *= 0.5 * vr / mr
sfx *= min(0.45 * vr / sr_, 0.7 * np.max(np.abs(voice)) / np.max(np.abs(sfx)))
mix = voice + music + sfx
peak = np.max(np.abs(mix))
if peak > 0.89:
    mix *= 0.89 / peak
stereo = np.stack([mix, mix], axis=1)
with wave.open("audio/mix.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((stereo * 32767).astype(np.int16).tobytes())
print(f"voice_rms={vr:.4f} music_rms_after={rms(music):.4f} sfx_rms_after={rms(sfx):.4f} peak={np.max(np.abs(mix)):.3f}")
