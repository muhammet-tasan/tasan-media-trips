#!/usr/bin/env python3
"""Contact sheet from a PNG sequence.  Usage: contact-sheet.py <dir> <out.png> <cols> <tile_w> <first_idx_base> f1 f2 ...
(<first_idx_base> = number in the first file name, e.g. 0 for element-000.png; names are element-%03d.png)"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d, out, cols, tw, base, *fr = sys.argv[1:]
cols, tw, base = int(cols), int(tw), int(base)
fr = [int(x) for x in fr]
ims = []
for f in fr:
    p = Path(d) / f'element-{f + base:03d}.png'
    im = Image.open(p).convert('RGB'); th = round(tw * im.height / im.width); im = im.resize((tw, th), Image.LANCZOS)
    ImageDraw.Draw(im).text((6, 4), str(f), fill=(255, 255, 0)); ims.append(im)
rows = -(-len(ims) // cols); th = ims[0].height
sheet = Image.new('RGB', (cols * tw, rows * th))
for i, im in enumerate(ims): sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
sheet.save(out)
