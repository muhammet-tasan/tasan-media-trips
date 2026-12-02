#!/usr/bin/env python3
"""Check whether the user's effect markers still point at their content after cut changes.

CapCut markers are pinned to the TIMELINE: when clips before them are trimmed or moved,
the marker stays and the content slides away. The binding list analysis/<slug>/effect_markers.json
anchors every marker to its CONTENT (clip number + time in the original clip). This script reads
the saved draft READ-ONLY and reports, per marker:
  - where the marked content sits in the current timeline (HH:MM:SS:FF, project fps),
  - where the CapCut marker sits now, and the difference in frames,
  - status: ok (<= 1 frame) | verschoben (marker must be moved) | nicht im Schnitt (content cut out)
    | mehrdeutig (content used twice, nearest use chosen) | unlesbar (inside a compound clip).
It never writes the draft and never deletes a marker from the list.

Usage:
  python3 scripts/capcut-draft/marker_check.py [slug] [--md analysis/<slug>/MARKER_CHECK.md]
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import draft_reader as dr  # noqa: E402
from video_assets import to_timecode  # noqa: E402


def tc_to_s(tc, fps):
    h, m, s, f = (int(x) for x in tc.split(":"))
    return h * 3600 + m * 60 + s + f / round(fps)


def locate(draft, clip, src_s):
    """All timeline positions where (clip, time in original clip) is visible on the main track."""
    hits = []
    for i, s in enumerate(dr.main_track(draft), 1):
        if s["clip"] != clip:
            continue
        src_end = s["source_start"] + s["duration"] * s["speed"]
        if s["source_start"] - 1e-6 <= src_s < src_end:
            hits.append((i, s["start"] + (src_s - s["source_start"]) / s["speed"]))
    return hits


def check(draft, baseline):
    fps = draft["fps"]
    marks = {m["title"]: m["time"] for m in draft["markers"]}
    compounds = [(i, s) for i, s in enumerate(dr.main_track(draft), 1) if s["kind"] == "compound"]
    rows = []
    for m in baseline["markers"]:
        src = tc_to_s(m["source_tc"], baseline.get("fps", fps))
        base_t = tc_to_s(m["baseline_timeline"], baseline.get("fps", fps))
        now_mark = marks.get(m["title"])
        hits = locate(draft, m["clip"], src)
        row = {"title": m["title"], "content": m["content"], "status_effect": m.get("status", ""),
               "marker_now": now_mark, "content_now": None, "segment": None, "delta_frames": None}
        if not hits:
            ref = now_mark if now_mark is not None else base_t
            seg_i, seg = dr.segment_at(draft, ref)
            row["state"] = "unlesbar (Kombinationsclip)" if seg and seg["kind"] == "compound" else "nicht im Schnitt"
            if seg and seg["kind"] == "compound":
                row["segment"] = seg_i
        else:
            ref = now_mark if now_mark is not None else base_t
            seg_i, t = min(hits, key=lambda h: abs(h[1] - ref))
            row.update(content_now=t, segment=seg_i)
            if now_mark is None:
                row["state"] = "Marker fehlt im Entwurf"
            else:
                row["delta_frames"] = round((t - now_mark) * fps)
                row["state"] = "ok" if abs(row["delta_frames"]) <= 1 else "verschoben"
            if len(hits) > 1:
                row["state"] += " (Inhalt mehrfach im Schnitt, nächste Stelle gewählt)"
        rows.append(row)
    extra = sorted(set(marks) - {m["title"] for m in baseline["markers"]})
    return rows, extra, compounds


def render(rows, extra, draft, baseline_path):
    tc = lambda s: to_timecode(s, draft["fps"]) if s is not None else "–"
    out = [f"Marker-Prüfung — Entwurf `{os.path.basename(draft['draft_dir'])}`, {draft['fps']:g} fps, "
           f"Dauer {tc(draft['duration'])}; Liste `{os.path.relpath(baseline_path)}`", "",
           "| Marker | Inhalt | Marker jetzt | Inhalt jetzt (Segment) | Differenz | Status | Effekt |",
           "|---|---|---|---|---|---|---|"]
    for r in rows:
        diff = f"{r['delta_frames']:+d} Frames" if r["delta_frames"] is not None else "–"
        seg = f"{tc(r['content_now'])} (Seg. {r['segment']})" if r["content_now"] is not None else (
            f"– (Seg. {r['segment']})" if r["segment"] else "–")
        out.append(f"| {r['title']} | {r['content']} | {tc(r['marker_now'])} | {seg} | {diff} | {r['state']} | {r['status_effect']} |")
    if extra:
        out += ["", "Neue Marker im Entwurf, noch nicht in der Liste (Inhalt bestimmen und eintragen): " + ", ".join(extra)]
    moved = [r for r in rows if r["state"].startswith("verschoben")]
    out += ["", f"Ergebnis: {sum(r['state'].startswith('ok') for r in rows)} ok, {len(moved)} verschoben, "
            f"{sum(r['state'].startswith('nicht') for r in rows)} nicht im Schnitt, "
            f"{sum(r['state'].startswith('unlesbar') for r in rows)} unlesbar. "
            "Verschobene Marker in CapCut auf die Zeit „Inhalt jetzt“ setzen (vom Ende zum Anfang); "
            "Overlays/SFX immer an „Inhalt jetzt“ anlegen, nie an der alten Markerzeit."]
    return "\n".join(out)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    md = sys.argv[sys.argv.index("--md") + 1] if "--md" in sys.argv else None
    if md in args:
        args.remove(md)
    info = dr.resolve_draft(args[0] if args else None)
    baseline_path = os.path.join(dr.REPO, "analysis", info["slug"], "effect_markers.json")
    if not os.path.isfile(baseline_path):
        sys.exit(f"no marker list yet: {baseline_path}")
    draft = dr.load(info["draft"])
    rows, extra, _ = check(draft, json.load(open(baseline_path, encoding="utf-8")))
    text = render(rows, extra, draft, baseline_path)
    print(text)
    if md:
        open(md, "w", encoding="utf-8").write(text + "\n")


if __name__ == "__main__":
    main()
