"""Giethoorn mix timeline: the voice line starts and the kick
times, read from the actual voice assembly, never hand-copied."""
import json, os

_VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "..", "voice", "line_starts.json")))
STARTS = _VOICE["starts"]
TOTAL = _VOICE["total"]

# the moments the picture lands a hit: the hook claim, the name,
# the boat-ride, the car ban, THE 176 BRIDGES (re-hook), the
# whisper boat, Venice-of-the-North, THE GOAT-HORN TWIST, 1170,
# the punchline loop
KICKS = [0.35, STARTS[1], STARTS[2], STARTS[3], STARTS[4],
         STARTS[5], STARTS[6], STARTS[7], STARTS[8], STARTS[9]]


def kicks():
    return KICKS
