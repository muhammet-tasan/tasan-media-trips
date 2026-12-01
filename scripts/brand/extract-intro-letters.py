#!/usr/bin/env python3
"""TASAN brand intro V2 — lift the ORIGINAL wordmark out of the Kling intro as clean alpha layers.

The letters stand still in the source between ~2.9 s and 3.6 s; a per-pixel median over those frames removes the travelling
light dot and compression flicker. Alpha = luminance key against the near-black source background, colour = flat off-white
(the source letters are neutral white), so the typography stays pixel-identical to the original.
Writes public/brand/intro-v2/{T,A1,S,A2,N,line}.png (each cropped, 2 px margin) and prints their source-pixel boxes.
Usage: python3 scripts/brand/extract-intro-letters.py <dir with k-001.png ... (ffmpeg dump of the Kling mp4)>"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path('public/brand/intro-v2')
OUT.mkdir(parents=True, exist_ok=True)


def stack(files):
    return np.median(np.stack([np.asarray(Image.open(SRC / f'k-{n:03d}.png').convert('RGB')).astype(np.float32) for n in files]), axis=0)


def key(rgb, lo=16.0, hi=205.0):
    lum = rgb.max(axis=2)
    return np.clip((lum - lo) / (hi - lo), 0, 1)


letters = stack(range(71, 87))  # letters static, dot elsewhere most of the time
line = stack(list(range(56, 71)) + list(range(77, 81)))  # dot travels fast here -> median removes it (it rests at the left end in 71-76)

a_let = key(letters)
a_let[:350] = 0
a_let[520:] = 0
a_line = key(line, 10.0, 150.0)
a_line[:580] = 0
a_line[610:] = 0
a_line[:, :400] = 0
a_line[:, 1520:] = 0

# split the letters by empty columns
cols = a_let[350:520].max(axis=0) > 0.08
runs, x = [], 0
while x < cols.size:
    if cols[x]:
        x0 = x
        while x < cols.size and cols[x]:
            x += 1
        runs.append((x0, x - 1))
    x += 1
runs = [r for r in runs if r[1] - r[0] > 20]
assert len(runs) == 5, runs
boxes = {}
COL = np.array([246, 248, 250], np.float32)


def save(name, alpha, x0, x1):
    ys = np.where(alpha[:, x0:x1 + 1].max(axis=1) > 0.02)[0]
    y0, y1 = ys.min() - 2, ys.max() + 2
    x0, x1 = x0 - 2, x1 + 2
    a = alpha[y0:y1 + 1, x0:x1 + 1]
    img = np.concatenate([np.broadcast_to(COL, a.shape + (3,)), a[..., None] * 255], axis=2)
    Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(OUT / f'{name}.png')
    boxes[name] = {'x': int(x0), 'y': int(y0), 'w': int(x1 - x0 + 1), 'h': int(y1 - y0 + 1)}


for name, (x0, x1) in zip(['T', 'A1', 'S', 'A2', 'N'], runs):
    m = np.zeros_like(a_let)
    m[:, x0:x1 + 1] = a_let[:, x0:x1 + 1]
    save(name, m, x0, x1)
lx = np.where(a_line.max(axis=0) > 0.05)[0]
save('line', a_line, lx.min(), lx.max())
print(json.dumps(boxes))

# the complete original wordmark (letters + underline in their original layout) as two single files for styleframes
WM = Path('public/brand/wordmark-original')
WM.mkdir(parents=True, exist_ok=True)
x0, x1 = boxes['T']['x'], boxes['N']['x'] + boxes['N']['w'] - 1
y0 = min(b['y'] for b in boxes.values())
for name, alpha in (('tasan-wordmark-line', np.maximum(a_let, a_line)), ('tasan-wordmark', a_let)):
    y1 = (boxes['line']['y'] + boxes['line']['h'] - 1) if name.endswith('line') else max(boxes[k]['y'] + boxes[k]['h'] - 1 for k in ('T', 'A1', 'S', 'A2', 'N'))
    a = alpha[y0:y1 + 1, x0:x1 + 1]
    img = np.concatenate([np.broadcast_to(COL, a.shape + (3,)), a[..., None] * 255], axis=2)
    Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(WM / f'{name}.png')
    print(name, a.shape[1], 'x', a.shape[0])

# single letters (same pixels as above) + the A dot as its own shape, for storyboard / animatic states
LET = WM / 'letters'
LET.mkdir(exist_ok=True)
for name in ('T', 'A1', 'S', 'A2', 'N', 'line'):
    Image.open(OUT / f'{name}.png').save(LET / f'{name}.png')
b = boxes['A1']
win = a_let[b['y'] + 78:b['y'] + 106, b['x'] + 66:b['x'] + 94]  # window around the dot inside the first A
ys, xs = np.where(win > 0.02)
dy0, dy1, dx0, dx1 = ys.min() - 2, ys.max() + 2, xs.min() - 2, xs.max() + 2
dot = win[dy0:dy1 + 1, dx0:dx1 + 1]
img = np.concatenate([np.broadcast_to(COL, dot.shape + (3,)), dot[..., None] * 255], axis=2)
Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(LET / 'dot.png')
print('dot', json.dumps({'x': int(b['x'] + 66 + dx0), 'y': int(b['y'] + 78 + dy0), 'w': int(dot.shape[1]), 'h': int(dot.shape[0])}))
