"""Desa Tanpa Pintu mix timeline: the voice line starts and the
kick times, read from the actual voice assembly, never hand-copied."""
import json, os

_VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "..", "voice", "line_starts.json")))
STARTS = _VOICE["starts"]
TOTAL = _VOICE["total"]

# the moments the picture lands a hit: the hook claim (shot 1),
# then one accent per shot start — the village street (2), the
# joke (3), the temple square (4), the "Wait...?" (5), the
# lockless-bank twist (6), the analogy (7), the donation box (8),
# the village re-hook (9), the callback (10)
KICKS = [0.35] + list(STARTS[1:])


def kicks():
    return KICKS
