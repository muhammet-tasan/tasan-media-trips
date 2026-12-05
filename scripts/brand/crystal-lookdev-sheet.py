#!/usr/bin/env python3
"""Look-dev contact sheet: matte low-res black/white stills of a crystal look and composite them over nature plates.
Usage: python3 scripts/brand/crystal-lookdev-sheet.py <tests_dir> <out.png> <look> <frame> [<frame>...]"""
import sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
import importlib
matte = importlib.import_module('matte-from-bw').matte

d, out, look, *frames = sys.argv[1:]
d = Path(d)
plates = [Image.open(Path(__file__).parents[2] / 'public' / '_brandtest' / f'{n}.jpg').convert('RGBA').resize((960, 540)) for n in ('bright', 'dark', 'busy')]
rows = []
for fr in frames:
    rgba = matte(Image.open(d / f'{look}_black_{fr}.png'), Image.open(d / f'{look}_white_{fr}.png'))
    row = Image.new('RGB', (960 * 3, 540))
    for i, p in enumerate(plates):
        c = p.copy(); c.alpha_composite(rgba); row.paste(c.convert('RGB'), (960 * i, 0))
    rows.append(row)
sheet = Image.new('RGB', (960 * 3, 540 * len(rows)))
for i, r in enumerate(rows): sheet.paste(r, (0, 540 * i))
sheet.resize((sheet.width * 2 // 3, sheet.height * 2 // 3)).save(out)
