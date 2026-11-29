#!/usr/bin/env python3
"""NaturOparC overlay 01 sound (approved TASAN Playful Documentary Style V6). Uses the shared blocks in scripts/playful/sfx_blocks.py.
Timing = frames at 30 fps (src/naturoparc/overlays/ParkingStartV6.tsx): steps 0/6/12, airy movement 12 (dots), accent 19 ("!" lands):
a quiet warm major arpeggio (E5, G#5, B5), 40 ms apart. 1.7 s, peak -14 dBFS.
Usage: python3 scripts/naturoparc/make-parking-sfx-v6.py <outdir>  ->  parking-start-v6-sfx.wav"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "playful"))
from sfx_blocks import air, mix, pluck, seed, step, write  # noqa: E402

seed(8)
parts = [
    (0, step(0.85, 0.98, 0.28)),
    (6, step(0.70, 0.92, 0.24)),
    (12, step(0.58, 1.02, 0.20)),
    (12, air(0.45, 1300, 0.16)),  # soft movement while the stepping dots appear
    (19, pluck(659.25, 0.55, 0.28)),  # E5 ("!" lands)
    (20.2, pluck(830.61, 0.55, 0.20)),  # G#5
    (21.4, pluck(987.77, 0.6, 0.18)),  # B5
]
write(os.path.join(sys.argv[1], "parking-start-v6-sfx.wav"), mix(1.7, parts))
