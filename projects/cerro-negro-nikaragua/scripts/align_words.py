"""Align script words to Whisper tokens for caption timing.
Whisper normalises spoken numbers ("dua ratus tiga puluh" -> "230",
"dua ribu lima belas" -> "2015", "delapan setengah" -> "8 ,5") and mishears
some words, so naive index mapping drifts ~1s. This collapses the script's
number-words to the same digit forms Whisper emits, diffs the two sequences,
and splits the union span of each replace-block evenly across its script words.
Output: voice/words.json with exactly one entry per SCRIPT word (171).
Saved in the project (scripts/align_words.py) — NOT /tmp, so it survives.
"""
import json, difflib, re

ROOT = "/home/hatch/workspace/cartoon-3d/cerro-negro-nikaragua"
lines = [l.strip() for l in open(f"{ROOT}/voice/lines.txt") if l.strip()]
script_words = []  # (line_idx, word)
for li, line in enumerate(lines):
    for w in line.split():
        script_words.append((li, w))
whisper = json.load(open(f"{ROOT}/voice/words.json"))

def norm(w):
    return re.sub(r"[^\w]", "", w.lower())

# Longest sequences FIRST — "dua ribu lima belas" must collapse to 2015,
# not to 2000 + leftovers.
COLLAPSE = [
    (["seribu", "sembilan", "ratus", "sembilan", "puluh", "sembilan"], "1999"),
    (["seribu", "delapan", "ratus", "lima", "puluh"], "1850"),
    (["tujuh", "ratus", "dua", "puluh", "delapan"], "728"),
    (["dua", "ribu", "empat"], "2004"),
    (["lima", "ratus"], "500"),
    (["delapan", "puluh"], "80"),
    (["empat", "puluh", "lima"], "45"),
    (["dua", "puluh", "tiga"], "23"),
]

def collapse(words):
    out, i = [], 0
    while i < len(words):
        hit = None
        for seq, rep in COLLAPSE:
            if [norm(w) for w in words[i:i + len(seq)]] == seq:
                hit = (len(seq), rep)
                break
        if hit:
            out.append((hit[1], hit[0]))  # (normalised token, n script words)
            i += hit[0]
        else:
            out.append((norm(words[i]), 1))
            i += 1
    return out

script_norm = collapse([w for _, w in script_words])
whisper_norm = [norm(w["w"]) for w in whisper]
print("script collapsed:", len(script_norm), "whisper:", len(whisper_norm))

# expand collapsed script tokens back to per-word entries, keeping the
# COLLAPSED index each script word belongs to
expanded = []  # (collapsed_idx, token); one entry per script word, in order
for ci, (tok, n) in enumerate(script_norm):
    for _ in range(n):
        expanded.append((ci, tok))

sm = difflib.SequenceMatcher(a=[t for t, _ in script_norm], b=whisper_norm, autojunk=False)
spans = [None] * len(script_words)  # (s, e) per script word
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag == "equal":
        for k in range(a1 - a0):
            # script words belonging to collapsed index a0+k
            idxs = [i for i, (cidx, _) in enumerate(expanded) if cidx == a0 + k]
            tok = whisper[b0 + k]
            if len(idxs) == 1:
                spans[idxs[0]] = (tok["s"], tok["e"])
            else:
                step = (tok["e"] - tok["s"]) / len(idxs)
                for j, ix in enumerate(idxs):
                    spans[ix] = (round(tok["s"] + j * step, 3), round(tok["s"] + (j + 1) * step, 3))
    elif tag == "replace":
        toks = whisper[b0:b1]
        idxs = [i for i, (cidx, _) in enumerate(expanded) if a0 <= cidx < a1]
        s0 = min(t["s"] for t in toks)
        e1 = max(t["e"] for t in toks)
        step = (e1 - s0) / max(1, len(idxs))
        for j, ix in enumerate(idxs):
            spans[ix] = (round(s0 + j * step, 3), round(s0 + (j + 1) * step, 3))
    elif tag == "delete":
        idxs = [i for i, (cidx, _) in enumerate(expanded) if a0 <= cidx < a1]
        # neighbour span: use previous token end / next token start
        prev_e = whisper[b0 - 1]["e"] if b0 > 0 else 0.0
        next_s = whisper[b0]["s"] if b0 < len(whisper) else prev_e + 0.3
        step = (next_s - prev_e) / max(1, len(idxs))
        for j, ix in enumerate(idxs):
            spans[ix] = (round(prev_e + j * step, 3), round(prev_e + (j + 1) * step, 3))
    # insert: extra whisper tokens are absorbed by neighbouring spans

missing = [i for i, s in enumerate(spans) if s is None]
assert not missing, f"unmapped script words: {missing}"
out = [{"w": w, "s": spans[i][0], "e": spans[i][1]} for i, (_, w) in enumerate(script_words)]
json.dump(out, open(f"{ROOT}/voice/words.json", "w"), indent=1)
print("aligned", len(out), "words")
for o in out:
    print(o["s"], o["w"])
