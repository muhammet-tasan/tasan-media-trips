#!/usr/bin/env python3
"""Offline test for marker_check.check() with a synthetic draft (no CapCut needed).
Run: python3 scripts/capcut-draft/test_marker_check.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import marker_check as mc  # noqa: E402


def seg(start, dur, clip, src, kind="video"):
    return {"start": start, "duration": dur, "end": start + dur, "source_start": src, "speed": 1.0,
            "file": f"DJI_X_{clip}_D.MP4", "clip": clip, "kind": kind}


draft = {"fps": 30.0, "duration": 20.0, "draft_dir": "x",
         "video_tracks": [[seg(0, 4, "0001", 10), seg(4, 3, "0002", 0), seg(7, 5, "0003", 2),
                           seg(12, 3, "UUID", 0, "compound")]],
         "markers": [{"title": "A", "time": 5.0}, {"title": "B", "time": 8.0}, {"title": "C", "time": 13.0},
                     {"title": "N", "time": 1.0}]}
baseline = {"fps": 30, "markers": [
    {"title": "A", "baseline_timeline": "00:00:05:00", "clip": "0002", "source_tc": "00:00:01:00", "content": "", "status": "open"},
    {"title": "B", "baseline_timeline": "00:00:09:00", "clip": "0003", "source_tc": "00:00:04:00", "content": "", "status": "open"},
    {"title": "C", "baseline_timeline": "00:00:13:00", "clip": "0009", "source_tc": "00:00:01:00", "content": "", "status": "open"},
    {"title": "D", "baseline_timeline": "00:00:02:00", "clip": "0007", "source_tc": "00:00:01:00", "content": "", "status": "open"}]}
rows, extra, _ = mc.check(draft, baseline)
r = {x["title"]: x for x in rows}
assert r["A"]["state"] == "ok" and r["A"]["delta_frames"] == 0, r["A"]
assert r["B"]["state"] == "verschoben" and r["B"]["delta_frames"] == 30, r["B"]   # content at 9.0, marker at 8.0
assert r["C"]["state"].startswith("unlesbar"), r["C"]
assert r["D"]["state"] == "nicht im Schnitt", r["D"]
assert extra == ["N"], extra
print("marker_check: all tests passed")
