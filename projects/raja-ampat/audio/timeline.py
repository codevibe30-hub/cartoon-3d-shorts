"""Raja Ampat mix timeline: the voice line starts and the
kick times, read from the actual voice assembly, never hand-copied."""
import json, os

_VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "..", "voice", "line_starts.json")))
STARTS = _VOICE["starts"]
TOTAL = _VOICE["total"]

# the moments the picture lands a hit: the hook claim (shot 1),
# then one accent per shot start — the Four Kings (2), the
# coral garden (3), Cape Kri (4), the grounded ship (5),
# the meeting currents (6), the farewell (7)
KICKS = [0.35, STARTS[1], STARTS[2], STARTS[3], STARTS[4],
         STARTS[5], STARTS[6]]


def kicks():
    return KICKS
