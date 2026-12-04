#!/usr/bin/env python3
"""
TASAN MEDIA Trips — thumbnail frame extraction (process stage S13).

Pulls full-resolution stills straight from the original DJI clips (never from
contact sheets or exports), picks the sharpest frame of a short burst around
each requested time, scores it and builds a labelled contact sheet so the
creative choice can be made from one image.

Candidates live in `analysis/<slug>/thumbnail_candidates.json`:
    [{"id": "turtles-pile", "clip": "0014", "t": 30.5, "note": "..."}, ...]
`clip` is the 4-digit DJI counter (or a file name); `t` = seconds in the clip.

Usage:
    python3 scripts/thumbnail/frames.py <slug>                 # extract all + sheet
    python3 scripts/thumbnail/frames.py <slug> --only a,b      # only these ids
    python3 scripts/thumbnail/frames.py <slug> --publish a,b   # copy chosen stills to public/_thumbnail/<slug>/ for Remotion
    python3 scripts/thumbnail/frames.py <slug> --sheet-only

Output (gitignored, family footage): out/<slug>/thumbnail/frames/<id>.png (3840x2160),
out/<slug>/thumbnail/frames/_candidates_sheet.jpg, frames.json (sharpness, exposure).
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "scripts"))
from video_assets import resolve  # noqa: E402

FFMPEG = REPO / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
if not FFMPEG.exists():
    FFMPEG = Path(shutil.which("ffmpeg") or "ffmpeg")

BURST = 0.4  # seconds around t that are searched for the sharpest frame
STEP = 3     # ~every 3rd frame inside the burst (output rate; Remotion's ffmpeg has no select filter)


def find_clip(raw_dir: Path, clip: str) -> Path:
    p = raw_dir / clip
    if p.exists():
        return p
    hits = sorted(x for x in raw_dir.glob(f"*_{clip}_D*.MP4") if "60fps" not in x.name)
    if not hits:
        hits = sorted(raw_dir.glob(f"*{clip}*"))
    if not hits:
        raise FileNotFoundError(f"clip {clip} not in {raw_dir}")
    return hits[0]


def sharpness(img: Image.Image) -> float:
    """Variance of a Laplacian on a 960 px grey copy — relative, comparable within one video."""
    g = np.asarray(img.convert("L").resize((960, 540)), dtype=np.float32)
    lap = -4 * g[1:-1, 1:-1] + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]
    return float(lap.var())


def exposure(img: Image.Image) -> dict:
    g = np.asarray(img.convert("L").resize((480, 270)), dtype=np.float32) / 255
    return {
        "mean": round(float(g.mean()), 3),
        "clip_hi": round(float((g > 0.98).mean()), 3),
        "clip_lo": round(float((g < 0.02).mean()), 3),
        "sat": round(float(np.asarray(img.convert("HSV").resize((480, 270)))[..., 1].mean() / 255), 3),
    }


def extract(src: Path, t: float, dst: Path) -> dict:
    with tempfile.TemporaryDirectory() as td:
        start = max(0.0, t - BURST / 2)
        cmd = [str(FFMPEG), "-v", "error", "-ss", f"{start:.3f}", "-i", str(src), "-t", f"{BURST:.3f}",
               "-r", f"{30 / STEP:.3f}", "-pix_fmt", "rgb24",
               str(Path(td) / "f_%03d.png")]
        subprocess.run(cmd, check=True)
        frames = sorted(Path(td).glob("f_*.png"))
        if not frames:
            raise RuntimeError(f"no frame at {src.name} {t}")
        scored = []
        for i, f in enumerate(frames):
            im = Image.open(f)
            im.load()
            scored.append((sharpness(im), i, f))
        best = max(scored)
        shutil.copy(best[2], dst)
        t_best = start + best[1] * STEP / 29.97
        return {"sharpness": round(best[0], 1), "t_best": round(t_best, 3),
                "burst_sharpness": [round(s[0], 1) for s in scored]}


def sheet(out_dir: Path, cands: list, meta: dict) -> Path:
    cw, ch, lh, cols = 640, 360, 34, 4
    items = [c for c in cands if (out_dir / f"{c['id']}.png").exists()]
    rows = (len(items) + cols - 1) // cols
    img = Image.new("RGB", (cols * cw, rows * (ch + lh)), (18, 18, 20))
    d = ImageDraw.Draw(img)
    try:
        font = ImageFont.truetype("arial.ttf", 17)
    except Exception:
        font = ImageFont.load_default()
    for k, c in enumerate(items):
        x, y = (k % cols) * cw, (k // cols) * (ch + lh)
        im = Image.open(out_dir / f"{c['id']}.png")
        im.thumbnail((cw, ch))
        img.paste(im, (x, y))
        m = meta.get(c["id"], {})
        d.text((x + 6, y + ch + 6), f"{k+1:02d} {c['id']}  {c['clip']}@{c['t']}s  sharp {m.get('sharpness','?')}",
               fill=(240, 220, 120), font=font)
    p = out_dir / "_candidates_sheet.jpg"
    img.save(p, quality=88)
    return p


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--only", default="")
    ap.add_argument("--publish", default="", help="comma list of ids → public/_thumbnail/<slug>/<id>.png")
    ap.add_argument("--sheet-only", action="store_true")
    a = ap.parse_args()

    assets = resolve(a.slug)
    raw_dir = Path(assets["raw_dir"])
    cands = json.loads((REPO / "analysis" / a.slug / "thumbnail_candidates.json").read_text(encoding="utf-8"))
    out_dir = REPO / "out" / a.slug / "thumbnail" / "frames"
    out_dir.mkdir(parents=True, exist_ok=True)
    meta_p = out_dir / "frames.json"
    meta = json.loads(meta_p.read_text(encoding="utf-8")) if meta_p.exists() else {}

    if a.publish:
        pub = REPO / "public" / "_thumbnail" / a.slug
        pub.mkdir(parents=True, exist_ok=True)
        for i in a.publish.split(","):
            shutil.copy(out_dir / f"{i}.png", pub / f"{i}.png")
            print("published", pub / f"{i}.png")
        return

    if not a.sheet_only:
        only = set(filter(None, a.only.split(",")))
        for c in cands:
            if only and c["id"] not in only:
                continue
            src = find_clip(raw_dir, c["clip"])
            dst = out_dir / f"{c['id']}.png"
            info = extract(src, float(c["t"]), dst)
            info.update(exposure(Image.open(dst)), clip=src.name, t=c["t"])
            meta[c["id"]] = info
            print(f"{c['id']:<22} {src.name}  t_best {info['t_best']:>7}  sharp {info['sharpness']:>7}  mean {info['mean']}")
        meta_p.write_text(json.dumps(meta, indent=1), encoding="utf-8")
    print("sheet:", sheet(out_dir, cands, meta))


if __name__ == "__main__":
    main()
