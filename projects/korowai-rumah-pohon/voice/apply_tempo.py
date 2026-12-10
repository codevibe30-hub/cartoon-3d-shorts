#!/usr/bin/env python3
"""Apply a tempo factor to the assembled VO so it fits the 60 s / 1800-frame
film, and scale voice/line_starts.json by the same factor.

Why: Speko speed caps at 2.0 (HTTP 400 above it), so if the assembled VO
runs over the 60 s film, ffmpeg atempo (pitch-preserving) shortens it
instead. TUNE FACTOR after voice/assemble.py prints the assembled
duration: FACTOR = assembled_total / 59.3 (target: VO ends ~59.3 s,
~20 frames before 1800). The exact naskah is unchanged.
Run AFTER voice/assemble.py, BEFORE transcribe.py (Whisper must hear
the sped-up VO so word timings match the final audio).
Outputs: voice/voice_assembled.wav (sped-up; original kept as
voice_assembled_v2.wav), voice/voice.wav, voice/voice16k.wav,
voice/line_starts.json (scaled)."""
import json, subprocess, sys

FACTOR = 1.0732
ROOT = "/home/hatch/workspace/cartoon-3d/korowai-rumah-pohon"

subprocess.run(["cp", f"{ROOT}/voice/voice_assembled.wav", f"{ROOT}/voice/voice_assembled_v2.wav"], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{ROOT}/voice/voice_assembled.wav",
                "-filter:a", f"atempo={FACTOR}", "-c:a", "pcm_s16le",
                f"{ROOT}/voice/voice_assembled_fast.wav"], check=True)
subprocess.run(["mv", f"{ROOT}/voice/voice_assembled_fast.wav", f"{ROOT}/voice/voice_assembled.wav"], check=True)
subprocess.run(["cp", f"{ROOT}/voice/voice_assembled.wav", f"{ROOT}/voice/voice.wav"], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", f"{ROOT}/voice/voice_assembled.wav",
                "-ar", "16000", "-c:a", "pcm_s16le", f"{ROOT}/voice/voice16k.wav"], check=True)

ls = json.load(open(f"{ROOT}/voice/line_starts.json"))
ls["starts"] = [round(s / FACTOR, 4) for s in ls["starts"]]
ls["durs"] = [round(d / FACTOR, 4) for d in ls["durs"]]
ls["total"] = round(ls["total"] / FACTOR, 4)
ls["tempo_factor"] = FACTOR
json.dump(ls, open(f"{ROOT}/voice/line_starts.json", "w"), indent=1)
print("tempo", FACTOR, "total", ls["total"], "starts", [round(s, 2) for s in ls["starts"]])
