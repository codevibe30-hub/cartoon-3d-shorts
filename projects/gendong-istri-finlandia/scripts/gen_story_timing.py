"""Rewrite the L timing array in src/videos/gendong/story.ts from
voice/line_starts.json — the same pattern as the reference project
(where L is regenerated after the VO is assembled).

Run AFTER voice/assemble.py (+ apply_tempo.py): the VO line starts
(in seconds) become frame starts (x 30 fps, rounded), L keeps its
EXACT 11-entry shape [1, line2..line10 starts, 1800] and TOTAL stays
1800. Until this runs, story.ts ships the EVEN FALLBACK (10 x 180).
Run: python3 scripts/gen_story_timing.py"""
import json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FPS = 30
starts = json.load(open(os.path.join(ROOT, "voice", "line_starts.json")))
secs = starts["starts"]
assert len(secs) == 9, f"expected 9 line starts, got {len(secs)}"
L = [1] + [max(1, round(s * FPS)) for s in secs[1:5]] + [893] + [max(1, round(s * FPS)) for s in secs[5:]] + [1800]  # 893 = "Iya" hadiah reveal inside line 5, shot 6 start
assert len(L) == 11 and L[-1] == 1800 and all(L[i] < L[i + 1] for i in range(10)), L
p = os.path.join(ROOT, "src", "videos", "gendong", "story.ts")
src = open(p).read()
new, n = re.subn(r"export const L: number\[\] = \[[0-9, ]+\];",
                 f"export const L: number[] = [{', '.join(map(str, L))}];", src, count=1)
assert n == 1, "L array not found in story.ts"
open(p, "w").write(new)
print("L =", L)
