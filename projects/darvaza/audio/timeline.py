"""Darvaza mix timeline: the voice line starts and the
kick times, read from the actual voice assembly, never
hand-copied."""
import json, os

_VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "..", "voice", "line_starts.json")))
STARTS = _VOICE["starts"]
TOTAL = _VOICE["total"]

# the moments the picture lands a hit: the burning crater
# (shot 1), then one accent per shot start — the drilling
# (line 2), the collapse (3), the ignition (4), the camp
# 50 years on (5), the melting iron (6), the descent (7)
KICKS = [0.3, STARTS[1], STARTS[2], STARTS[3], STARTS[4],
         STARTS[5], STARTS[6]]


def kicks():
    return KICKS
