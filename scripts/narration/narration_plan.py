#!/usr/bin/env python3
"""Narration planning helper (process stage S7, PRODUCTION_STANDARDS §15).

Reads the saved CapCut draft READ-ONLY and a scene grouping file analysis/<slug>/narration_scenes.json,
and prints the timing skeleton of the narration concept: per scene the timeline range (HH:MM:SS:FF,
project fps), segments, source clips, effect markers inside, other audio (music/SFX/recordings) and the
AVAILABLE SPEAKING TIME = scene duration - lead-in - tail - time kept free on purpose, plus the word
budget (default 2.4 words/s). Scenes are anchored to clip numbers, so after a cut change the script
recomputes the times (it warns when a scene's first/last clip no longer matches its segments).

Also: `words "<text>"` estimates the speaking time of a draft sentence (pause marks: / = 0.3 s, // = 0.8 s).

Usage:
  python3 scripts/narration/narration_plan.py plan [slug] [--md out.md] [--wps 2.4]
  python3 scripts/narration/narration_plan.py words "Text mit / Pause und // langer Pause"

narration_scenes.json format:
  {"lead_in": 0.3, "tail": 0.5, "scenes": [
     {"id": "C", "name": "Ankunft", "segments": [8, 10], "voice": "ja|nein|optional",
      "keep_free": 2.0, "keep_free_why": "Overlay 'Los geht's!'", "first_clip": "0002", "last_clip": "0004"}]}
"segments" = first and last main-track segment number (1-based) in the current draft.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(REPO, "scripts", "capcut-draft"))
import draft_reader as dr  # noqa: E402
import marker_check  # noqa: E402
from video_assets import to_timecode  # noqa: E402

WPS = 2.4


def speak_time(text, wps=WPS):
    long_p = text.count("//")
    short_p = text.replace("//", "").count("/")
    words = len(re.findall(r"[\wÄÖÜäöüß'’-]+", text.replace("/", " ")))
    return words, words / wps + 0.3 * short_p + 0.8 * long_p


def marker_positions(draft, slug):
    """Effect markers at their CONTENT position (effect_markers.json + marker_check), else raw CapCut times."""
    path = os.path.join(REPO, "analysis", slug or "", "effect_markers.json")
    if slug and os.path.isfile(path):
        rows, _, _ = marker_check.check(draft, json.load(open(path, encoding="utf-8")))
        return [(r["title"], r["content_now"]) for r in rows if r["content_now"] is not None], True
    return [(m["title"], m["time"]) for m in draft["markers"]], False


def plan(draft, cfg, wps=WPS, slug=None):
    fps = draft["fps"]
    marks_all, anchored = marker_positions(draft, slug)
    main_end = dr.main_track(draft)[-1]["end"] if dr.main_track(draft) else 0
    overlays = [s for t in draft["video_tracks"] if t is not dr.main_track(draft) for s in t]
    tc = lambda s: to_timecode(s, fps)
    segs = dr.main_track(draft)
    lead, tail = cfg.get("lead_in", 0.3), cfg.get("tail", 0.5)
    rows, warn = [], []
    for sc in cfg["scenes"]:
        a, b = sc["segments"]
        if b > len(segs):
            warn.append(f"scene {sc['id']}: segment {b} does not exist (draft has {len(segs)})")
            continue
        part = segs[a - 1:b]
        start, end = part[0]["start"], part[-1]["end"]
        clips = []
        for s in part:
            c = s["clip"] or ("Kombi" if s["kind"] == "compound" else os.path.splitext(s["file"])[0][:24])
            if c not in clips:
                clips.append(c)
        for key, seg in (("first_clip", part[0]), ("last_clip", part[-1])):
            if sc.get(key) and seg["clip"] != sc[key]:
                warn.append(f"scene {sc['id']}: {key} {sc[key]} expected, draft has {seg['clip'] or seg['file']} - regroup")
        last = sc is cfg["scenes"][-1]
        ov = [o for o in overlays if o["start"] < end and o["end"] > start]
        if last:  # an overlay running past the main track belongs to the last scene
            end_ext = max([end] + [o["end"] for o in ov])
            if end_ext > end + 0.05:
                warn.append(f"scene {sc['id']}: overlay runs {end_ext - main_end:.1f} s past the last video clip "
                            f"({tc(main_end)}–{tc(end_ext)}) - background footage needed in CapCut")
                end = end_ext
        marks = [t.replace("Marker ", "M") for t, pos in marks_all if start <= pos < end]
        audio = sorted({f"{c['type']}: {c['name']}" for c in draft["audio_clips"] if c["start"] < end and c["end"] > start})
        dur = end - start
        avail = 0.0 if sc.get("voice") == "nein" else max(0.0, dur - lead - tail - sc.get("keep_free", 0))
        rows.append({"overlays": ", ".join(os.path.splitext(o["file"])[0][:32] for o in ov),
                     "id": sc["id"], "name": sc["name"], "range": f"{tc(start)}–{tc(end)}", "start": start, "end": end,
                     "segments": f"{a}–{b}" if a != b else str(a), "clips": ", ".join(clips), "duration": dur,
                     "markers": ", ".join(marks), "audio": "; ".join(audio), "voice": sc.get("voice", "optional"),
                     "available": avail, "words": int(avail * wps), "keep_free_why": sc.get("keep_free_why", "")})
    if not anchored and draft["markers"]:
        warn.append("markers shown at their raw CapCut time (no effect_markers.json) - they may sit next to their content")
    return rows, warn


def render(rows, warn, draft, wps):
    out = [f"Erzähl-Zeitgerüst — Entwurf `{os.path.basename(draft['draft_dir'])}`, {draft['fps']:g} fps, "
           f"Dauer {to_timecode(draft['duration'], draft['fps'])}; Sprechtempo {wps} Wörter/s", "",
           "| Szene | Zeitbereich | Seg. | Clips | Overlays | Dauer | Marker (am Inhalt) | Sprechertext | verfügbar | max. Wörter | frei gehalten |",
           "|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        out.append(f"| {r['id']} {r['name']} | {r['range']} | {r['segments']} | {r['clips']} | {r['overlays'] or '–'} | {r['duration']:.1f} s | "
                   f"{r['markers'] or '–'} | {r['voice']} | {r['available']:.1f} s | {r['words']} | {r['keep_free_why'] or '–'} |")
    total = sum(r["duration"] for r in rows)
    speak = sum(r["available"] for r in rows)
    out += ["", f"Summe: {total:.1f} s Szenen, davon höchstens {speak:.1f} s Sprechertext ({speak / total * 100 if total else 0:.0f} %)."]
    if warn:
        out += ["", "**Warnungen:** " + " · ".join(warn)]
    return "\n".join(out)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    wps = float(args[args.index("--wps") + 1]) if "--wps" in args else WPS
    if args[0] == "words":
        w, t = speak_time(args[1], wps)
        print(f"{w} Wörter ≈ {t:.1f} s")
        return 0
    if args[0] == "plan":
        rest = [a for a in args[1:] if not a.startswith("--") and a not in (
            args[args.index("--md") + 1] if "--md" in args else None, str(wps) if "--wps" in args else None)]
        info = dr.resolve_draft(rest[0] if rest else None)
        cfg_path = os.path.join(REPO, "analysis", info["slug"], "narration_scenes.json")
        cfg = json.load(open(cfg_path, encoding="utf-8"))
        draft = dr.load(info["draft"])
        rows, warn = plan(draft, cfg, wps, info["slug"])
        text = render(rows, warn, draft, wps)
        print(text)
        if "--md" in args:
            open(args[args.index("--md") + 1], "w", encoding="utf-8").write(text + "\n")
        return 1 if warn else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
