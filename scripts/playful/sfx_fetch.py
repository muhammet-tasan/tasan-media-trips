#!/usr/bin/env python3
"""Download the external sounds listed in scripts/playful/sfx_library.json into sfx-library/<category>/<id>.<ext>
(gitignored: the repo is public and not every licence allows redistributing the raw files). Idempotent: existing
files are skipped. Only downloads; nothing is executed from the downloaded data (audio is decoded by ffmpeg later).
Usage: python3 scripts/playful/sfx_fetch.py [id ...]"""
import json, os, sys, urllib.request

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LIB = os.path.join(REPO, "sfx-library")


def path_of(e):
    ext = os.path.splitext(e["url"].split("?")[0])[1] or ".bin"
    return os.path.join(LIB, *e["category"].split("/"), e["id"] + ext)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    want = set(sys.argv[1:])
    sounds = json.load(open(os.path.join(REPO, "scripts", "playful", "sfx_library.json"), encoding="utf-8"))["sounds"]
    for e in sounds:
        if want and e["id"] not in want:
            continue
        dst = path_of(e)
        if os.path.isfile(dst) and os.path.getsize(dst) > 0:
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        req = urllib.request.Request(e["url"], headers={"User-Agent": "Mozilla/5.0 (sfx_fetch)"})
        data = urllib.request.urlopen(req, timeout=60).read()
        if data[:15].lower().startswith((b"<!doctype", b"<html")):
            print("FEHLER (HTML statt Audio):", e["id"])
            continue
        open(dst, "wb").write(data)
        print(f"{e['id']}: {len(data) / 1e6:.1f} MB  [{e['license'].split(' (')[0]}]")
    return 0


if __name__ == "__main__":
    sys.exit(main())
