#!/usr/bin/env python3
"""TASAN brand motion — final compositing of the transparent 4K overlay (all maths in LINEAR light, premultiplied).

Inputs (all PNG sequences rendered by out/brand/logo/v6/render_full.sh):
  back/ front/                 2D graphic layers (straight sRGB RGBA, transparent)
  {black,white}_{A,S,TN}/      3D crystal, build phase (f < 62), one pass per letter group -> each gets its own blur-in
  {black,white}_all/           3D crystal, f >= 62
  {black,white}_{om04,om02,op02,op04}/  sub-frame renders of the flight (f 86..124) -> motion blur by accumulation (5 samples, 0.8 frame shutter)
Matte: black render = F*a (premultiplied colour), white render = F*a + (1-a)  =>  alpha = 1 - mean_c(white - black).
Order bottom -> top: back layer, logo, front layer.  Output: straight-alpha RGBA PNGs in <v6>/seq/out/.
Usage: python3 scripts/brand/composite-crystal6.py <v6_dir> choreo-route.json [first last]"""
import json, re, sys
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from PIL import Image

V = Path(sys.argv[1])
TABLE = json.load(open(sys.argv[2]))['rows']
SEQ = V / 'seq'
OUT = SEQ / 'out'
OFFS = ['om04', 'om02', 'op02', 'op04']
SCALE = 2.0  # 4K = 2 x design size (blur values are given in 1080p px)
BUILD_END = 62


def lin(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - 0.055)


_index = {}


def path(d, f):
    if d not in _index:
        _index[d] = {int(re.findall(r'(\d+)', p.stem)[-1]): p for p in (SEQ / d).glob('element-*.png')}
    return _index[d][f]


def rgb(p):
    return lin(np.asarray(Image.open(p).convert('RGB'), dtype=np.float32) / 255.0)


def matte_pm(d_black, d_white, f):
    """-> premultiplied linear RGB (H,W,3) and alpha (H,W,1)."""
    b = rgb(path(d_black, f))
    w = rgb(path(d_white, f))
    t = np.clip(w - b, 0, 1)
    a = np.clip(1.0 - t.mean(axis=2, keepdims=True), 0, 1)
    pm = np.minimum(b, a)  # premultiplied colour can never exceed alpha
    return pm, a


def layer_pm(d, f):
    im = np.asarray(Image.open(path(d, f)).convert('RGBA'), dtype=np.float32) / 255.0
    a = im[..., 3:4]
    return lin(im[..., :3]) * a, a


def gauss(arr, sigma, theta=None):
    """Gaussian blur by FFT on the bounding box of the content (arr: H,W,C float). theta: oriented 1-D blur along that direction (rad)."""
    if sigma < 0.15:
        return arr
    alpha = arr[..., -1]
    ys, xs = np.where(alpha > 1e-3)
    if len(ys) == 0:
        return arr
    pad = int(3 * sigma) + 2
    y0, y1 = max(0, ys.min() - pad), min(arr.shape[0], ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(arr.shape[1], xs.max() + pad + 1)
    crop = arr[y0:y1, x0:x1]
    h, w = crop.shape[:2]
    fy = np.fft.fftfreq(h)[:, None]
    fx = np.fft.rfftfreq(w)[None, :]
    q = (fx ** 2 + fy ** 2) if theta is None else (fx * np.cos(theta) + fy * np.sin(theta)) ** 2
    g = np.exp(-2 * (np.pi * sigma) ** 2 * q).astype(np.float32)
    out = np.zeros_like(arr)
    out[y0:y1, x0:x1] = np.fft.irfft2(np.fft.rfft2(crop, axes=(0, 1)) * g[..., None], s=(h, w), axes=(0, 1)).astype(np.float32)
    return out


def over(top_pm, top_a, bot_pm, bot_a):
    return top_pm + bot_pm * (1 - top_a), top_a + bot_a * (1 - top_a)


def logo_at(f):
    row = TABLE[f]
    if f < BUILD_END:
        pm = np.zeros((2160, 3840, 3), np.float32)
        a = np.zeros((2160, 3840, 1), np.float32)
        for p, sig in (('A', row['bA']), ('S', row['bS']), ('TN', 0.5 * (row['bT'] + row['bN']))):
            q, qa = matte_pm(f'black_{p}', f'white_{p}', f)
            if sig * SCALE > 0.15:
                packed = gauss(np.concatenate([q, qa], axis=2), sig * SCALE)
                q, qa = packed[..., :3], packed[..., 3:4]
            pm, a = over(q, qa, pm, a)
        return pm, a
    samples = [('all', f, 1.0)]
    if 86 <= f <= 124:  # triangular weights over a ~0.5 frame shutter, then a small oriented blur closes the gaps between the 5 samples
        samples = [('all', f, 0.4), ('om02', f, 0.2), ('op02', f, 0.2), ('om04', f, 0.1), ('op04', f, 0.1)]
    acc_pm = 0
    acc_a = 0
    for d, ff, wgt in samples:
        q, qa = matte_pm(f'black_{d}', f'white_{d}', ff)
        acc_pm = acc_pm + q * wgt
        acc_a = acc_a + qa * wgt
    pm, a = acc_pm, acc_a
    if 86 <= f <= 124 and row['speed'] > 8:
        r0, r1 = TABLE[max(f - 1, 0)], TABLE[min(f + 1, len(TABLE) - 1)]
        theta = float(np.arctan2(r1['y'] - r0['y'], r1['x'] - r0['x']))
        packed = gauss(np.concatenate([pm, a], axis=2), 0.055 * row['speed'] * SCALE, theta)
        pm, a = packed[..., :3], packed[..., 3:4]
    if row['blur'] * SCALE > 0.15:
        packed = gauss(np.concatenate([pm, a], axis=2), row['blur'] * SCALE)
        pm, a = packed[..., :3], packed[..., 3:4]
    return pm, a


def frame(f):
    lp, la = logo_at(f)
    bp, ba = layer_pm('back', f)
    fp, fa = layer_pm('front', f)
    mp, ma = over(lp, la, bp, ba)
    op, oa = over(fp, fa, mp, ma)
    straight = np.where(oa > 1e-4, op / np.maximum(oa, 1e-4), 0)
    out = np.concatenate([srgb(straight), oa], axis=2)
    Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(OUT / f'f-{f:03d}.png', compress_level=1)
    return f


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    first = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    last = int(sys.argv[4]) if len(sys.argv) > 4 else len(TABLE) - 1
    with Pool(3) as pool:
        for f in pool.imap_unordered(frame, range(first, last + 1)):
            if f % 12 == 0:
                print('frame', f, flush=True)
    print('composited', first, '-', last)
