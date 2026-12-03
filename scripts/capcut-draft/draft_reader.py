#!/usr/bin/env python3
"""Read a CapCut draft READ-ONLY: video cuts, audio clips (music/SFX/voice-over), markers, fps.

Shared reader for the review tools (marker check, music cut). It never writes the draft.
The CapCut draft format is undocumented and version dependent (docs/CAPCUT_DRAFT_RESEARCH.md);
everything here was derived from reading real drafts (CapCut 9.x, plain JSON).

Times inside the draft are microseconds; this module returns seconds (float) and offers
CapCut-native timecodes HH:MM:SS:FF via scripts/video_assets.to_timecode.

Usage:
  python3 scripts/capcut-draft/draft_reader.py              # active video from PROJECT_STATUS.md
  python3 scripts/capcut-draft/draft_reader.py naturoparc --json
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(REPO, "scripts"))
import video_assets  # noqa: E402

US = 1_000_000.0
UUID_CLIP = re.compile(r"^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}_video\.mp4$")
CLIP_NO = re.compile(r"_(\d{4})_D\.MP4$", re.IGNORECASE)


def clip_number(filename):
    """DJI_20260906202219_0004_D.MP4 -> '0004' (None for other files)."""
    m = CLIP_NO.search(filename or "")
    return m.group(1) if m else None


def load(draft_dir, content_file=None):
    """Parse draft_content.json (or another saved copy, e.g. draft_content.json.bak) into plain dicts (seconds). Read-only."""
    path = content_file or os.path.join(draft_dir, "draft_content.json")
    d = json.load(open(path, encoding="utf-8"))
    mats = d.get("materials", {})
    videos = {v["id"]: v for v in mats.get("videos", [])}
    audios = {a["id"]: a for a in mats.get("audios", [])}
    beats = {b["id"]: b for b in mats.get("beats", [])}
    out = {
        "draft_dir": draft_dir,
        "saved": os.path.getmtime(path),
        "fps": float(d.get("fps") or 30.0),
        "duration": d.get("duration", 0) / US,
        "video_tracks": [], "audio_clips": [], "markers": [],
    }
    for t in d.get("tracks", []):
        if t.get("type") == "video":
            segs = []
            for s in sorted(t.get("segments", []), key=lambda s: s["target_timerange"]["start"]):
                v = videos.get(s.get("material_id"), {})
                name = os.path.basename(v.get("path", "")) or v.get("material_name", "")
                tr, sr = s["target_timerange"], s.get("source_timerange") or {"start": 0}
                segs.append({
                    "start": tr["start"] / US, "duration": tr["duration"] / US,
                    "end": (tr["start"] + tr["duration"]) / US,
                    "source_start": sr["start"] / US, "speed": float(s.get("speed") or 1.0),
                    "file": name, "path": v.get("path", ""), "clip": clip_number(name),
                    "kind": "compound" if UUID_CLIP.match(name) else v.get("type", "video"),
                })
            out["video_tracks"].append(segs)
        elif t.get("type") == "audio":
            for s in t.get("segments", []):
                a = audios.get(s.get("material_id"), {})
                tr, sr = s["target_timerange"], s.get("source_timerange") or {"start": 0}
                beat_path = None
                for ref in s.get("extra_material_refs", []):
                    if ref in beats:
                        beat_path = (beats[ref].get("ai_beats") or {}).get("beats_path") or None
                out["audio_clips"].append({
                    "name": a.get("name", ""), "type": a.get("type", ""), "path": a.get("path", ""),
                    "start": tr["start"] / US, "duration": tr["duration"] / US,
                    "end": (tr["start"] + tr["duration"]) / US,
                    "source_start": sr["start"] / US, "speed": float(s.get("speed") or 1.0),
                    "capcut_beats": beat_path,
                })
    out["audio_clips"].sort(key=lambda c: c["start"])
    for m in (d.get("time_marks") or {}).get("mark_items", []):
        out["markers"].append({"title": m.get("title", ""), "time": m["time_range"]["start"] / US})
    out["markers"].sort(key=lambda m: m["time"])
    return out


def main_track(draft):
    """The main video track = the one with the most segments (overlays sit on other tracks)."""
    return max(draft["video_tracks"], key=len) if draft["video_tracks"] else []


def cuts(draft):
    """Timeline positions (s) of the cuts between consecutive main-track segments."""
    segs = main_track(draft)
    return [(i, segs[i - 1], segs[i]) for i in range(1, len(segs))]


def segment_at(draft, t):
    for i, s in enumerate(main_track(draft), 1):
        if s["start"] <= t < s["end"]:
            return i, s
    return None, None


def read_capcut_beats(path):
    """CapCut's own beat cache (.beat = JSON {"time": [ms, ...]}) -> seconds, or []."""
    try:
        return [t / 1000.0 for t in json.load(open(path, encoding="utf-8")).get("time", [])]
    except Exception:
        return []


def resolve_draft(slug=None):
    info = video_assets.resolve(slug)
    if not info.get("draft"):
        sys.exit("no CapCut draft found: " + "; ".join(info.get("problems", []) + info.get("notes", [])))
    return info


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    info = resolve_draft(args[0] if args else None)
    d = load(info["draft"])
    if "--json" in sys.argv:
        print(json.dumps(d, indent=1, ensure_ascii=False))
        return
    fps, tc = d["fps"], lambda s: video_assets.to_timecode(s, d["fps"])
    segs = main_track(d)
    print(f"draft {os.path.basename(info['draft'])}  fps {fps:g}  duration {tc(d['duration'])}  "
          f"main-track segments {len(segs)}  markers {len(d['markers'])}  audio clips {len(d['audio_clips'])}")
    for i, s in enumerate(segs, 1):
        print(f"  {i:3d}  {tc(s['start'])}  {s['duration']:6.2f}s  {s['file']}  src {tc(s['source_start'])}"
              + ("  [compound clip: content not readable]" if s["kind"] == "compound" else ""))
    for c in d["audio_clips"]:
        print(f"  audio  {tc(c['start'])}-{tc(c['end'])}  {c['type']:6s} {c['name']}")
    for m in d["markers"]:
        print(f"  marker {tc(m['time'])}  {m['title']}")


if __name__ == "__main__":
    main()
