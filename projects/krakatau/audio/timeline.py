"""Krakatau mix timeline: the voice line starts and the
kick times, read from the actual voice assembly, never
hand-copied."""
import json, os

_VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "..", "voice", "line_starts.json")))
STARTS = _VOICE["starts"]
TOTAL = _VOICE["total"]

# the moments the picture lands a hit: the eruption BOOM
# (shot 1), then one accent per shot start — the chase
# (line 2), the far shore (3), the eardrum close-up (4),
# the tsunami (5), the globe (6), the vanished island (7)
KICKS = [0.3, STARTS[1], STARTS[2], STARTS[3], STARTS[4],
         STARTS[5], STARTS[6]]


def kicks():
    return KICKS
