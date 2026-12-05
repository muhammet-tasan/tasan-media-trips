#!/usr/bin/env python3
"""
TASAN MEDIA Trips — thumbnail export + feed comparison (process stage S13).

Renders every variant of src/<slug>/thumbnails.json (current round; rejected rounds live in thumbnails_runde<N>.json) (Remotion Stills `Thumb-<slug>-<id>`, 3840x2160)
with ONE bundle, writes upload-ready files and a comparison sheet that shows each variant large and
at realistic YouTube feed sizes (desktop home, mobile home, mobile search; dark + light, duration badge).

Usage (repo root):
    python3 scripts/thumbnail/export.py <slug>                    # all variants, final quality
    python3 scripts/thumbnail/export.py <slug> --ids A-x,B-y      # only these
    python3 scripts/thumbnail/export.py <slug> --scale 0.5        # quick draft render (1920x1080)
    python3 scripts/thumbnail/export.py <slug> --sheet-only       # rebuild comparison from existing PNGs
Options: --title "<YouTube title>" --duration 3:19 --copy-capcut (also copy JPGs into the video's CapCut Thumbnail/ folder)

Output: out/<slug>/thumbnail/export/
    <slug>-thumb-<id>.png            master (lossless)
    <slug>-thumb-<id>_3840.jpg       upload file, YouTube recommendation 3840x2160 (limit 50 MB)
    <slug>-thumb-<id>_1280.jpg       fallback 1280x720 < 2 MB (older/mobile upload paths)
    _vergleich.jpg                   comparison sheet (large + feed sizes)
Specs checked 2026-12-05 on support.google.com/youtube/answer/72431 (standards §18.6).
"""
from __future__ import annotations

import argparse
import io
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO = Path(__file__).resolve().parents[1].parent
sys.path.insert(0, str(REPO / "scripts"))
NPX = shutil.which("npx") or "npx"
MAX_1280 = 2 * 1024 * 1024
MAX_4K = 50 * 1024 * 1024


def font(size: int, bold: bool = False):
    for name in (("arialbd.ttf" if bold else "arial.ttf"), "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def render(slug: str, ids: list[str], out: Path, scale: float) -> None:
    bundle = tempfile.mkdtemp(prefix="thumb-bundle-")
    try:
        subprocess.run([NPX, "remotion", "bundle", "src/index.ts", "--out-dir", bundle], cwd=REPO, check=True,
                       stdout=subprocess.DEVNULL)
        for i in ids:
            png = out / f"{slug}-thumb-{i}.png"
            subprocess.run([NPX, "remotion", "still", bundle, f"Thumb-{slug}-{i}", str(png), "--scale", str(scale),
                            "--image-format", "png", "--log", "error"], cwd=REPO, check=True)
            print("rendered", png.name)
    finally:
        shutil.rmtree(bundle, ignore_errors=True)  # bundle holds a full copy of public/


def jpg_under(img: Image.Image, limit: int, q: int = 92) -> bytes:
    while True:
        b = io.BytesIO()
        img.save(b, "JPEG", quality=q, optimize=True, subsampling=0 if q >= 90 else 2)
        if b.tell() <= limit or q <= 60:
            return b.getvalue()
        q -= 4


def write_jpgs(png: Path) -> dict:
    img = Image.open(png).convert("RGB")
    info = {"source": f"{img.width}x{img.height}"}
    if img.width >= 3840:
        big = img if img.size == (3840, 2160) else img.resize((3840, 2160), Image.LANCZOS)
        data = jpg_under(big, MAX_4K, 92)
        p = png.with_name(png.stem + "_3840.jpg")
        p.write_bytes(data)
        info["3840"] = f"{len(data) / 1e6:.2f} MB"
    small = img.resize((1280, 720), Image.LANCZOS)
    data = jpg_under(small, MAX_1280, 92)
    p = png.with_name(png.stem + "_1280.jpg")
    p.write_bytes(data)
    info["1280"] = f"{len(data) / 1e6:.2f} MB"
    return info


def card(thumb: Image.Image, w: int, title: str, duration: str, dark: bool, radius: int, title_px: int,
         meta: str = "TASAN Trips · Vorschau") -> Image.Image:
    """One YouTube-style feed card: thumbnail with rounded corners + duration badge, title below."""
    h = round(w * 9 / 16)
    fg, sub, bg = ((241, 241, 241), (170, 170, 170), (15, 15, 15)) if dark else ((15, 15, 15), (96, 96, 96), (255, 255, 255))
    t = thumb.resize((w, h), Image.LANCZOS)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius, fill=255)
    lines = wrap(title, font(title_px, True), w)
    ch = h + 10 + len(lines) * round(title_px * 1.3) + round(title_px * 1.5)
    c = Image.new("RGB", (w, ch), bg)
    c.paste(t, (0, 0), mask)
    d = ImageDraw.Draw(c)
    bf = font(max(10, round(w * 0.034)), True)
    bw = d.textlength(duration, font=bf) + w * 0.026
    bh = w * 0.058
    x1, y1 = w - w * 0.022, h - w * 0.022
    d.rounded_rectangle([x1 - bw, y1 - bh, x1, y1], radius=round(bh * 0.2), fill=(0, 0, 0, 200))
    d.text((x1 - bw / 2, y1 - bh / 2), duration, font=bf, fill=(255, 255, 255), anchor="mm")
    y = h + 10
    for ln in lines:
        d.text((0, y), ln, font=font(title_px, True), fill=fg)
        y += round(title_px * 1.3)
    d.text((0, y + 2), meta, font=font(round(title_px * 0.85)), fill=sub)
    return c


def wrap(text: str, f, width: int, max_lines: int = 2) -> list[str]:
    words, lines, cur = text.split(), [], ""
    probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    for wd in words:
        nxt = (cur + " " + wd).strip()
        if probe.textlength(nxt, font=f) <= width:
            cur = nxt
        else:
            lines.append(cur)
            cur = wd
    lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip() + " …"
    return lines


def sheet(slug: str, ids: list[str], names: dict, out: Path, title: str, duration: str) -> Path:
    thumbs = {i: Image.open(out / f"{slug}-thumb-{i}.png").convert("RGB") for i in ids}
    W, pad = 2400, 40
    blocks: list[Image.Image] = []

    def label(txt: str, dark=True, size=34) -> Image.Image:
        im = Image.new("RGB", (W, size + 30), (15, 15, 15) if dark else (255, 255, 255))
        ImageDraw.Draw(im).text((pad, 12), txt, font=font(size, True), fill=(230, 230, 230) if dark else (20, 20, 20))
        return im

    # 1) large: 2 per row at 1160 px
    blocks.append(label("Grosse Darstellung (Bildschirm/TV)"))
    cols, lw = 2, (W - 3 * pad) // 2
    for r in range(0, len(ids), cols):
        row = Image.new("RGB", (W, round(lw * 9 / 16) + 70), (15, 15, 15))
        for k, i in enumerate(ids[r:r + cols]):
            x = pad + k * (lw + pad)
            row.paste(thumbs[i].resize((lw, round(lw * 9 / 16)), Image.LANCZOS), (x, 0))
            ImageDraw.Draw(row).text((x, round(lw * 9 / 16) + 14), names.get(i, i), font=font(30, True), fill=(230, 230, 230))
        blocks.append(row)

    # 2) feed rows: desktop home (360 px), mobile home (full width ≈ 390 pt shown at 1:1 px), mobile search (168 px)
    for dark in (True, False):
        bg = (15, 15, 15) if dark else (255, 255, 255)
        mode = "dunkel" if dark else "hell"
        for lbl, w, rad, tp in (("Desktop-Startseite, 360 px breit", 360, 12, 16),
                                ("Handy-Suche/Empfehlungen, 168 px breit", 168, 8, 12)):
            blocks.append(label(f"{lbl} ({mode})", dark, 26))
            cards = [card(thumbs[i], w, title, duration, dark, rad, tp) for i in ids]
            hh = max(c.height for c in cards)
            row = Image.new("RGB", (W, hh + 20), bg)
            for k, c in enumerate(cards):
                row.paste(c, (pad + k * (w + 36), 0))
            blocks.append(row)
    blocks.append(label("Handy-Startseite, volle Breite ≈ 390 px (dunkel)", True, 26))
    cards = [card(thumbs[i], 390, title, duration, True, 0, 17) for i in ids]
    row = Image.new("RGB", (W, max(c.height for c in cards) + 30), (15, 15, 15))
    for k, c in enumerate(cards):
        row.paste(c, (pad + k * (390 + 70), 0))
    blocks.append(row)

    total = sum(b.height for b in blocks)
    s = Image.new("RGB", (W, total), (15, 15, 15))
    y = 0
    for b in blocks:
        s.paste(b, (0, y))
        y += b.height
    p = out / "_vergleich.jpg"
    s.save(p, quality=90)
    return p


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--ids", default="")
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--sheet-only", action="store_true")
    ap.add_argument("--title", default="")
    ap.add_argument("--duration", default="")
    ap.add_argument("--copy-capcut", action="store_true")
    a = ap.parse_args()

    cfg = json.loads((REPO / "src" / a.slug / "thumbnails.json").read_text(encoding="utf-8"))
    ids = [i for i in (a.ids.split(",") if a.ids else cfg.keys()) if i]
    names = {i: cfg[i].get("name", i) for i in cfg}
    out = REPO / "out" / a.slug / "thumbnail" / "export"
    out.mkdir(parents=True, exist_ok=True)
    meta_p = REPO / "analysis" / a.slug / "thumbnail_meta.json"
    meta = json.loads(meta_p.read_text(encoding="utf-8")) if meta_p.exists() else {}
    title = a.title or meta.get("title", a.slug)
    duration = a.duration or meta.get("duration", "0:00")

    if not a.sheet_only:
        render(a.slug, ids, out, a.scale)
        for i in ids:
            print(i, write_jpgs(out / f"{a.slug}-thumb-{i}.png"))
    all_ids = [i for i in cfg if (out / f"{a.slug}-thumb-{i}.png").exists()]
    print("sheet:", sheet(a.slug, all_ids, names, out, title, duration))

    if a.copy_capcut:
        from video_assets import resolve
        dst = Path(resolve(a.slug)["capcut_folder"]) / "Thumbnail" / "TASAN-Thumbnails"
        dst.mkdir(parents=True, exist_ok=True)
        for f in out.glob(f"{a.slug}-thumb-*.jpg"):
            shutil.copy(f, dst / f.name)
        shutil.copy(out / "_vergleich.jpg", dst / f"{a.slug}-thumbnails_vergleich.jpg")
        print("copied to", dst)


if __name__ == "__main__":
    main()
