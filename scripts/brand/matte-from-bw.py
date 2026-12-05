#!/usr/bin/env python3
"""Difference matting: recover straight-alpha RGBA frames from the SAME animation rendered over pure black and pure white.

    out = F*a + (1-a)*B        =>   black render R0 = F*a,   white render R1 = F*a + (1-a)
    alpha = 1 - mean_c(R1 - R0),   F = R0 / alpha     (computed in LINEAR light, then sRGB-encoded again)

Needed for physically rendered glass (Three.js transmission), which cannot be output with alpha directly.
Usage:  python3 scripts/brand/matte-from-bw.py <black_dir> <white_dir> <out_dir>   (PNG sequences with identical file names)
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image


def to_lin(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def to_srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055)


def matte(black: Image.Image, white: Image.Image) -> Image.Image:
    b = to_lin(np.asarray(black.convert('RGB'), dtype=np.float32) / 255.0)
    w = to_lin(np.asarray(white.convert('RGB'), dtype=np.float32) / 255.0)
    t = np.clip(w - b, 0, 1)  # per-channel transmission
    alpha = 1.0 - t.mean(axis=2, keepdims=True)
    alpha = np.clip(alpha, 0, 1)
    f = np.where(alpha > 1e-4, b / np.maximum(alpha, 1e-4), 0.0)
    out = np.concatenate([to_srgb(np.clip(f, 0, 1)), alpha], axis=2)
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    bd, wd, od = (Path(a) for a in sys.argv[1:4])
    od.mkdir(parents=True, exist_ok=True)
    for p in sorted(bd.glob('*.png')):
        q = wd / p.name
        matte(Image.open(p), Image.open(q)).save(od / p.name)
    print('done', len(list(od.glob('*.png'))), 'frames')
