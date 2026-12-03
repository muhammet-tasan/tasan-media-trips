#!/usr/bin/env python3
"""Timeline sync: what changed in the CapCut draft since the last accepted analysis? (read-only on the draft)

Compares the current draft with the cut snapshot analysis/<slug>/cut_snapshot.json (written with --accept after an
analysis) and classifies every main-track segment and overlay by its CONTENT (file + source in/out), not by its
timeline position:
  unverändert  same content, same timeline position
  verschoben   same content, other timeline position (only the time changed -> reuse every analysis, no new look)
  getrimmt     same file, overlapping source range, other in/out point (look again only if the new range shows
               something the analysis does not cover)
  neu          content not in the snapshot (look at it: frames, content)
  entfernt     snapshot content no longer in the cut
Contiguous shifted segments are grouped ("ab 00:00:28:18 alles +4.00 s"). Afterwards it runs the content-anchored
checks that already exist: effect markers (marker_check.py, effect_markers.json) and the narration plan
(scripts/narration/narration_plan.py, narration_scenes.json) - both are anchored to clip + source time, so their
timecodes update themselves; only their warnings are shown.

Usage:
  python3 scripts/capcut-draft/timeline_sync.py [slug]                 # compare with the snapshot
  python3 scripts/capcut-draft/timeline_sync.py [slug] --accept        # ... and store the current cut as new snapshot
  python3 scripts/capcut-draft/timeline_sync.py [slug] --against <draft_content.json(.bak)>   # compare with any saved copy
Exit code: 0 nothing to look at again, 1 new/trimmed/removed content or warnings, 2 no snapshot yet.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import draft_reader as dr  # noqa: E402
from video_assets import to_timecode  # noqa: E402

TOL = 0.04  # s, a bit more than one frame at 30 fps


def key_of(s):
    return s["file"] or s.get("path", "")


def snapshot(draft):
    main = dr.main_track(draft)
    def row(s, track):
        return {"track": track, "file": key_of(s), "clip": s["clip"], "kind": s["kind"],
                "start": round(s["start"], 3), "duration": round(s["duration"], 3),
                "src_in": round(s["source_start"], 3), "src_out": round(s["source_start"] + s["duration"] * s["speed"], 3)}
    segs = [row(s, "main") for s in main]
    for k, t in enumerate(draft["video_tracks"]):
        if t is not main:
            segs += [row(s, f"overlay{k}") for s in t]
    return {"draft": os.path.basename(draft["draft_dir"]), "saved": draft["saved"], "fps": draft["fps"],
            "duration": round(draft["duration"], 3), "segments": segs}


def diff(old, new):
    """Match new segments to old ones by content. Returns rows (new order) + removed old segments."""
    pool = list(enumerate(old["segments"]))
    used, rows = set(), []
    for s in new["segments"]:
        best = None
        for i, o in pool:
            if i in used or o["file"] != s["file"] or (o["track"] == "main") != (s["track"] == "main"):
                continue
            same = abs(o["src_in"] - s["src_in"]) <= TOL and abs(o["src_out"] - s["src_out"]) <= TOL
            overlap = min(o["src_out"], s["src_out"]) - max(o["src_in"], s["src_in"])
            score = (2 if same else 1 if overlap > TOL else 0, -abs(o["start"] - s["start"]))
            if score[0] and (best is None or score > best[0]):
                best = (score, i, o)
        if best is None:
            rows.append({"seg": s, "state": "neu", "old": None, "shift": None})
            continue
        (kind, _), i, o = best
        used.add(i)
        shift = s["start"] - o["start"]
        if kind == 2:
            state = "unverändert" if abs(shift) <= TOL else "verschoben"
        else:
            state = "getrimmt"
        rows.append({"seg": s, "state": state, "old": o, "shift": shift})
    removed = [o for i, o in pool if i not in used]
    return rows, removed


def render(rows, removed, fps, old, new):
    tc = lambda t: to_timecode(t, fps)
    name = lambda s: s["clip"] or os.path.splitext(s["file"])[0][:34]
    out = [f"Timeline-Sync — Entwurf `{new['draft']}`: Snapshot {old.get('label', '')} "
           f"({tc(old['duration'])}, {sum(1 for s in old['segments'] if s['track'] == 'main')} Segmente) → jetzt "
           f"({tc(new['duration'])}, {sum(1 for s in new['segments'] if s['track'] == 'main')} Segmente)", ""]
    counts = {}
    for r in rows:
        counts[r["state"]] = counts.get(r["state"], 0) + 1
    out.append("Bilanz: " + ", ".join(f"{v} {k}" for k, v in counts.items()) + (f", {len(removed)} entfernt" if removed else ""))
    # shift groups on the main track
    groups, cur = [], None
    for idx, r in enumerate([r for r in rows if r["seg"]["track"] == "main"], 1):
        sh = round(r["shift"], 2) if r["state"] in ("verschoben", "unverändert") else None
        if cur and sh is not None and cur["shift"] == sh:
            cur["to"] = idx
        else:
            cur = {"shift": sh, "from": idx, "to": idx, "start": r["seg"]["start"]} if sh is not None else None
            if cur:
                groups.append(cur)
    moved = [g for g in groups if abs(g["shift"]) > TOL]
    if moved:
        out.append("Verschiebungen (Inhalt gleich, nur Zeit neu — Analysen weiterverwenden): " + "; ".join(
            f"Seg. {g['from']}–{g['to']} ab {tc(g['start'])} {g['shift']:+.2f} s" for g in moved))
    look = [(i, r) for i, r in enumerate(rows, 1) if r["state"] in ("neu", "getrimmt")]
    if look or removed:
        out += ["", "**Neu ansehen (nur diese):**", "", "| Spur | Segment | Zeit jetzt | Inhalt | Status | vorher |", "|---|---|---|---|---|---|"]
        mains = [r for r in rows if r["seg"]["track"] == "main"]
        for _, r in look:
            s = r["seg"]
            n = mains.index(r) + 1 if r in mains else "–"
            before = (f"Quelle {r['old']['src_in']:.2f}–{r['old']['src_out']:.2f} s ({r['old']['duration']:.2f} s)" if r["old"] else "–")
            out.append(f"| {s['track']} | {n} | {tc(s['start'])}–{tc(s['start'] + s['duration'])} | {name(s)} "
                       f"Quelle {s['src_in']:.2f}–{s['src_out']:.2f} s ({s['duration']:.2f} s) | {r['state']} | {before} |")
        for o in removed:
            out.append(f"| {o['track']} | – | vorher {tc(o['start'])} | {name(o)} Quelle {o['src_in']:.2f}–{o['src_out']:.2f} s | entfernt | – |")
    else:
        out += ["", "Keine inhaltliche Änderung — keine Neuanalyse nötig."]
    return out, bool(look or removed)


def run_tool(args):
    r = subprocess.run([sys.executable] + args, capture_output=True, text=True, encoding="utf-8", cwd=REPO)
    return r.returncode, r.stdout


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    if "-h" in args or "--help" in args:
        print(__doc__)
        return 0
    against = args[args.index("--against") + 1] if "--against" in args else None
    pos = [a for a in args if not a.startswith("--") and a != against]
    info = dr.resolve_draft(pos[0] if pos else None)
    slug = info["slug"]
    snap_path = os.path.join(REPO, "analysis", slug, "cut_snapshot.json")
    new = snapshot(dr.load(info["draft"]))
    if against:
        old = snapshot(dr.load(info["draft"], against))
        old["label"] = f"`{os.path.basename(against)}`"
    elif os.path.isfile(snap_path):
        old = json.load(open(snap_path, encoding="utf-8"))
        old["label"] = f"`cut_snapshot.json` ({old.get('label_note', '')})"
    else:
        old = None
    if old is None:
        print(f"Kein Snapshot ({snap_path}). Nach der Analyse mit --accept anlegen.")
        changed = True
    else:
        rows, removed = diff(old, new)
        lines, changed = render(rows, removed, new["fps"], old, new)
        print("\n".join(lines))
    # content-anchored follow-up checks (they recompute their timecodes themselves)
    warn = False
    if os.path.isfile(os.path.join(REPO, "analysis", slug, "effect_markers.json")):
        code, txt = run_tool([os.path.join(HERE, "marker_check.py"), slug])
        res = [l for l in txt.splitlines() if l.startswith("Ergebnis")]
        print("\nEffektmarker:", res[0] if res else txt.strip()[-300:])
    nplan = os.path.join(REPO, "scripts", "narration", "narration_plan.py")
    if os.path.isfile(os.path.join(REPO, "analysis", slug, "narration_scenes.json")) and os.path.isfile(nplan):
        code, txt = run_tool([nplan, "plan", slug])
        w = [l for l in txt.splitlines() if l.startswith("**Warnungen") or "Sprechanteil" in l]
        print("Erzählplan:", " · ".join(w) if w else "keine Warnungen")
        warn = warn or code != 0
    if "--accept" in args:
        import datetime
        new["label_note"] = "angenommen " + datetime.datetime.now().strftime("%Y-%m-%d %H:%M") + \
            ", Entwurf gespeichert " + datetime.datetime.fromtimestamp(new["saved"]).strftime("%Y-%m-%d %H:%M")
        with open(snap_path, "w", encoding="utf-8") as f:
            json.dump(new, f, ensure_ascii=False, indent=1)
        print(f"\nSnapshot gespeichert: {os.path.relpath(snap_path, REPO)}")
    if old is None:
        return 2
    return 1 if (changed or warn) else 0


if __name__ == "__main__":
    sys.exit(main())
