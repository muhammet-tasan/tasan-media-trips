#!/usr/bin/env python3
"""Small helper to change ONE value in src/<slug>/overlays/effects.json without hand-editing JSON (keeps the compact format).
Usage: python3 scripts/playful/fx_config.py <slug> <fx-id> <element-index|-> <key>=<json-value> [...]
  e.g. python3 scripts/playful/fx_config.py naturoparc fx11 0 length=300 angle=45      (element 0 of fx11)
       python3 scripts/playful/fx_config.py naturoparc fx11 - status='"approved"'         (effect-level field)"""
import json, os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))


def dump(d):
    txt = json.dumps(d, ensure_ascii=False, indent=2)
    for _ in range(3):  # innermost arrays on one line
        txt = re.sub(r'\[\s*((?:-?[\d.]+|"[^"\n]*"|\[[^\[\]\n]*\])(?:,\s*(?:-?[\d.]+|"[^"\n]*"|\[[^\[\]\n]*\]))*)\s*\]',
                     lambda m: "[" + re.sub(r"\s*\n\s*", " ", m.group(1)) + "]", txt)
    return txt + "\n"


def main():
    if len(sys.argv) < 5:
        print(__doc__)
        return 2
    slug, fid, idx, sets = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
    path = os.path.join(REPO, "src", slug, "overlays", "effects.json")
    d = json.load(open(path, encoding="utf-8"))
    e = next(x for x in d["effects"] if x["id"] == fid)
    target = e if idx == "-" else e["elements"][int(idx)]
    for kv in sets:
        k, _, v = kv.partition("=")
        target[k] = json.loads(v)
    open(path, "w", encoding="utf-8").write(dump(d))
    print(fid, idx, {k: target[k] for k in (kv.partition("=")[0] for kv in sets)})
    return 0


if __name__ == "__main__":
    sys.exit(main())
