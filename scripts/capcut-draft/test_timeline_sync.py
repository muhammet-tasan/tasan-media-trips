#!/usr/bin/env python3
"""Self-test for timeline_sync.diff (no CapCut draft needed): insert, shift, trim, remove, overlay."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from timeline_sync import diff  # noqa: E402


def seg(file, start, dur, src_in, track="main"):
    return {"track": track, "file": file, "clip": file, "kind": "video", "start": start, "duration": dur,
            "src_in": src_in, "src_out": src_in + dur}


old = {"segments": [seg("A", 0, 2, 0), seg("B", 2, 3, 5), seg("C", 5, 4, 1), seg("D", 9, 2, 0), seg("RC", 9, 5, 0, "overlay1")]}
# intro (4 s) inserted after A; C trimmed at its end; D removed; E new at the end; overlay shifted with the cut
new = {"segments": [seg("A", 0, 2, 0), seg("INTRO", 2, 4, 0), seg("B", 6, 3, 5), seg("C", 9, 3, 1), seg("E", 12, 2, 0),
                    seg("RC", 12, 5, 0, "overlay1")]}
rows, removed = diff(old, new)
states = [(r["seg"]["file"], r["state"], None if r["shift"] is None else round(r["shift"], 2)) for r in rows]
expect = [("A", "unverändert", 0.0), ("INTRO", "neu", None), ("B", "verschoben", 4.0), ("C", "getrimmt", 4.0),
          ("E", "neu", None), ("RC", "verschoben", 3.0)]
assert states == expect, states
assert [o["file"] for o in removed] == ["D"], removed
print("ok: timeline_sync.diff")
