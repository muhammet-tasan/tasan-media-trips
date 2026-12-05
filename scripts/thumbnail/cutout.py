#!/usr/bin/env python3
"""
TASAN MEDIA Trips — subject cutout for thumbnail compositing (process stage S13).

Frees an animal/object from one of OUR OWN full-resolution stills (scripts/thumbnail/frames.py)
with a local segmentation model (rembg, runs offline after the first model download; nothing
is generated, pixels stay the original photo — only the alpha channel is computed).

Usage:
    python3 scripts/thumbnail/cutout.py <slug> <frame-id> [--box x0,y0,x1,y1] [--model isnet-general-use]
                                        [--feather 1.5] [--name <out-id>] [--keep-largest] [--erase x0,y0,x1,y1]
  --box   region of the still (fractions 0..1) given to the model, to pick one subject among several
Output: public/_thumbnail/<slug>/cut-<name>.png (RGBA, trimmed to the subject, gitignored)
        + preview on grey/black out/<slug>/thumbnail/cutouts/cut-<name>_check.jpg (edge check)
Install once: pip install --user "rembg[cpu]"
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

REPO = Path(__file__).resolve().parents[2]


def largest_component(a: np.ndarray) -> np.ndarray:
    from scipy import ndimage
    lab, n = ndimage.label(a > 128)
    if n <= 1:
        return a
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = 1 + int(np.argmax(sizes))
    m = ndimage.binary_dilation(lab == keep, iterations=6)
    return (a * m).astype(np.uint8)


def main() -> None:
    from rembg import new_session, remove

    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("frame")
    ap.add_argument("--box", default="0,0,1,1")
    ap.add_argument("--model", default="isnet-general-use")
    ap.add_argument("--feather", type=float, default=1.2)
    ap.add_argument("--name", default="")
    ap.add_argument("--keep-largest", action="store_true")
    ap.add_argument("--erase", action="append", default=[],
                    help="x0,y0,x1,y1 (fractions of --box) to clear from the mask, e.g. a plant stem touching the animal")
    a = ap.parse_args()

    src = REPO / "out" / a.slug / "thumbnail" / "frames" / f"{a.frame}.png"
    img = Image.open(src).convert("RGB")
    W, H = img.size
    x0, y0, x1, y1 = [float(v) for v in a.box.split(",")]
    box = (round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H))
    region = img.crop(box)
    sess = new_session(a.model)
    mask = remove(region, session=sess, only_mask=True, post_process_mask=True)
    m = np.asarray(mask.convert("L"))
    for e in a.erase:
        ex0, ey0, ex1, ey1 = [float(v) for v in e.split(",")]
        m = m.copy()
        m[round(ey0 * m.shape[0]):round(ey1 * m.shape[0]), round(ex0 * m.shape[1]):round(ex1 * m.shape[1])] = 0
    if a.keep_largest:
        m = largest_component(m)
    alpha = Image.fromarray(m).filter(ImageFilter.GaussianBlur(a.feather)) if a.feather > 0 else Image.fromarray(m)
    rgba = region.copy()
    rgba.putalpha(alpha)
    bb = rgba.getbbox()
    rgba = rgba.crop(bb)
    name = a.name or a.frame
    out = REPO / "public" / "_thumbnail" / a.slug / f"cut-{name}.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    rgba.save(out)
    # placement info in source-still coordinates (fractions), for exact re-composition over the original
    meta = {"frame": a.frame, "model": a.model, "w": rgba.width, "h": rgba.height,
            "x": (box[0] + bb[0]) / W, "y": (box[1] + bb[1]) / H, "wFrac": rgba.width / W, "hFrac": rgba.height / H}
    out.with_suffix(".json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    chk_dir = REPO / "out" / a.slug / "thumbnail" / "cutouts"
    chk_dir.mkdir(parents=True, exist_ok=True)
    t = rgba.copy()
    t.thumbnail((1400, 1400))
    chk = Image.new("RGB", (t.width * 2, t.height), (128, 128, 128))
    chk.paste(t, (0, 0), t)
    black = Image.new("RGB", t.size, (10, 10, 10))
    black.paste(t, (0, 0), t)
    chk.paste(black, (t.width, 0))
    chk.save(chk_dir / f"cut-{name}_check.jpg", quality=85)
    print(out, meta)


if __name__ == "__main__":
    main()
