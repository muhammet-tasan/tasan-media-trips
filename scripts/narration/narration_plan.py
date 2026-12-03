#!/usr/bin/env python3
"""Narration plan (process stages S7/S8, PRODUCTION_STANDARDS §15): timed voice-over script from the CapCut draft.

Reads the saved CapCut draft READ-ONLY and analysis/<slug>/narration_scenes.json. Scenes and voice-over passages are
anchored to CONTENT - "clip@seconds in the original clip" (e.g. "0008@4.2"; also a file-name prefix for renders such
as "NaturoparcRouteCheck@1.5", and "ov:<file prefix>@<s>" for overlays such as the Review Check) - so after any cut
change every timecode, window and word budget is recomputed without a new analysis (see also
scripts/capcut-draft/timeline_sync.py, which tells which scenes really changed).

For each passage: exact timeline range, scene, text (emphasis **bold**, pauses / = 0.3 s and // = 0.8 s), words,
estimated speaking time (2.4 words/s; a year like 1976 counts as 3 words), available window, reserve and status
(ok: reserve >= max(0.5 s, 15 %), knapp: >= 0, zu lang), energy, animation/marker interplay. Effect markers come from
effect_markers.json at their CONTENT position; a passage that covers a marker is flagged unless it sets
"over_marker": true (the pause/animation is part of the joke). Speech share = estimated speaking time in the main
part / its duration (target 25-35 %, standards §15).

Usage:
  python3 scripts/narration/narration_plan.py plan [slug] [--write] [--wps 2.4]   # --write updates NARRATION.md block
  python3 scripts/narration/narration_plan.py words "Text mit / Pause und // langer Pause"
Exit code 1 when a passage is too long, an anchor is not found or a marker is covered.

narration_scenes.json:
  {"main_part": {"from": "<ref>", "to": "<ref>"}, "lead_in": 0.3,
   "scenes": [{"id": "D", "name": "...", "from": "<ref>", "voice": "ja|nein", "silent_why": "..."}],
   "passages": [{"id": "P1", "scene": "D", "at": "<ref>", "until": "<ref>", "text": "...", "energy": "...",
                 "animation": "...", "over_marker": false, "alt": "optional alternative"}]}
A scene ends where the next one starts; the last one at the end of the cut (incl. overlays).
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(REPO, "scripts", "capcut-draft"))
import draft_reader as dr  # noqa: E402
import marker_check  # noqa: E402
from video_assets import to_timecode  # noqa: E402

WPS = 2.4
BLOCK_START, BLOCK_END = "<!-- narration_plan:start -->", "<!-- narration_plan:end -->"


def speak_time(text, wps=WPS):
    plain = text.replace("**", "")
    long_p = plain.count("//")
    short_p = plain.replace("//", "").count("/")
    tokens = re.findall(r"[\wÄÖÜäöüß'’-]+", plain.replace("/", " "))
    words = sum(3 if re.fullmatch(r"1[89]\d\d|20\d\d", t) else 1 for t in tokens)
    return words, words / wps + 0.3 * short_p + 0.8 * long_p


def resolve(draft, ref):
    """'0008@4.2' / 'NaturoparcRouteCheck@1.5' (main track) or 'ov:<prefix>@<s>' (overlay) -> timeline seconds."""
    overlay = ref.startswith("ov:")
    name, _, src = ref[3:].partition("@") if overlay else ref.partition("@")
    src = float(src or 0)
    main = dr.main_track(draft)
    tracks = [s for t in draft["video_tracks"] if t is not main for s in t] if overlay else main
    for s in tracks:
        if s["clip"] == name or (s["file"] or "").startswith(name):
            src_end = s["source_start"] + s["duration"] * s["speed"]
            if s["source_start"] - 0.02 <= src <= src_end + 0.02:
                return s["start"] + (src - s["source_start"]) / s["speed"]
    return None


def marker_positions(draft, slug):
    path = os.path.join(REPO, "analysis", slug or "", "effect_markers.json")
    if slug and os.path.isfile(path):
        base = json.load(open(path, encoding="utf-8"))
        rows, _, _ = marker_check.check(draft, base)
        info = {m["title"]: m for m in base["markers"]}
        return [(r["title"], r["content_now"], info[r["title"]].get("content", "")) for r in rows if r["content_now"] is not None]
    return [(m["title"], m["time"], "") for m in draft["markers"]]


def plan(draft, cfg, slug=None, wps=WPS):
    fps = draft["fps"]
    tc = lambda s: to_timecode(s, fps)
    warn = []
    main = dr.main_track(draft)
    cut_end = max([main[-1]["end"] if main else 0] + [s["end"] for t in draft["video_tracks"] for s in t])
    marks = marker_positions(draft, slug)
    scenes = []
    for sc in cfg["scenes"]:
        t = resolve(draft, sc["from"])
        if t is None:
            warn.append(f"Szene {sc['id']}: Anker {sc['from']} nicht im Schnitt")
            continue
        scenes.append(dict(sc, start=t))
    scenes.sort(key=lambda s: s["start"])
    for a, b in zip(scenes, scenes[1:] + [None]):
        a["end"] = b["start"] if b else cut_end
        a["markers"] = [m for m in marks if a["start"] <= m[1] < a["end"]]
    passages = []
    for p in cfg.get("passages", []):
        t0, t1 = resolve(draft, p["at"]), resolve(draft, p["until"])
        if t0 is None or t1 is None:
            warn.append(f"{p['id']}: Anker {p['at'] if t0 is None else p['until']} nicht im Schnitt")
            continue
        words, est = speak_time(p["text"], wps)
        window = t1 - t0
        reserve = window - est
        status = "ok" if reserve >= max(0.5, 0.15 * est) else "knapp" if reserve >= 0 else "zu lang"
        covered = [m for m in marks if t0 <= m[1] <= t1 + est * 0]  # markers inside the window
        if covered and not p.get("over_marker"):
            warn.append(f"{p['id']}: Fenster enthält {', '.join(m[0] for m in covered)}")
        if status == "zu lang":
            warn.append(f"{p['id']}: {est:.1f} s Text in {window:.1f} s Fenster")
        passages.append(dict(p, start=t0, end=t1, words=words, est=est, window=window, reserve=reserve,
                             status=status, covered=covered))
    passages.sort(key=lambda p: p["start"])
    for a, b in zip(passages, passages[1:]):
        if a["start"] + a["est"] > b["start"]:
            warn.append(f"{a['id']} läuft in {b['id']}")
    share = None
    if cfg.get("main_part"):
        m0, m1 = resolve(draft, cfg["main_part"]["from"]), resolve(draft, cfg["main_part"]["to"])
        if m0 is not None and m1 is not None:
            spoken = sum(p["est"] for p in passages if m0 <= p["start"] < m1)
            share = (m0, m1, spoken, spoken / (m1 - m0) if m1 > m0 else 0)
    return scenes, passages, share, warn


def render(draft, scenes, passages, share, warn, wps):
    fps = draft["fps"]
    tc = lambda s: to_timecode(s, fps)
    out = [f"Automatisch erzeugt von `scripts/narration/narration_plan.py plan --write` aus Entwurf "
           f"`{os.path.basename(draft['draft_dir'])}` ({fps:g} fps, {tc(draft['duration'])}); Sprechtempo {wps} Wörter/s. "
           "Nicht von Hand ändern — Texte und Anker stehen in `narration_scenes.json`.", ""]
    if share:
        m0, m1, spoken, frac = share
        out.append(f"**Sprechanteil Hauptteil** ({tc(m0)}–{tc(m1)}, {m1 - m0:.1f} s): {spoken:.1f} s ≈ **{frac * 100:.0f} %** "
                   "(Ziel 25–35 %, Standards §15).")
        out.append("")
    out += ["### Szenen", "", "| Szene | Zeitbereich | Dauer | Effektmarker (am Inhalt) | Sprechertext |", "|---|---|---|---|---|"]
    for s in scenes:
        n = [p["id"] for p in passages if p["start"] < s["end"] and p["start"] + p["est"] > s["start"]]
        voice = ", ".join(n) if n else f"— still: {s.get('silent_why', '')}"
        mk = ", ".join(f"{m[0].replace('Marker ', 'M')} {tc(m[1])}" for m in s["markers"]) or "–"
        out.append(f"| {s['id']} {s['name']} | {tc(s['start'])}–{tc(s['end'])} | {s['end'] - s['start']:.1f} s | {mk} | {voice} |")
    out += ["", "### Sprechertexte", "",
            "| # | Zeitbereich | Szene | Sprechertext | Wörter | geschätzt | verfügbar | Reserve | Energie / Emotion | Animation / Marker |",
            "|---|---|---|---|---|---|---|---|---|---|"]
    for p in passages:
        flag = {"ok": "✓", "knapp": "knapp", "zu lang": "**zu lang**"}[p["status"]]
        anim = p.get("animation", "") or "–"
        if p["covered"]:
            anim += " · im Fenster: " + ", ".join(m[0] for m in p["covered"])
        alt = f"<br>*Alternative:* {p['alt']}" if p.get("alt") else ""
        out.append(f"| {p['id']} | {tc(p['start'])}–{tc(p['end'])} | {p['scene']} | {p['text']}{alt} | {p['words']} | "
                   f"{p['est']:.1f} s | {p['window']:.1f} s | {p['reserve']:+.1f} s {flag} | {p.get('energy', '')} | {anim} |")
    if warn:
        out += ["", "**Warnungen:** " + " · ".join(warn)]
    return "\n".join(out)


def write_block(path, text):
    raw = open(path, "rb").read().decode("utf-8")
    nl = "\r\n" if "\r\n" in raw else "\n"
    s = raw.replace("\r\n", "\n")
    if BLOCK_START not in s or BLOCK_END not in s:
        raise SystemExit(f"{path}: Block {BLOCK_START} … {BLOCK_END} fehlt")
    a, b = s.index(BLOCK_START) + len(BLOCK_START), s.index(BLOCK_END)
    new = s[:a] + "\n" + text + "\n" + s[b:]
    if new != s:
        open(path, "wb").write(new.replace("\n", nl).encode("utf-8"))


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
        pos = [a for a in args[1:] if not a.startswith("--") and a != str(wps)]
        info = dr.resolve_draft(pos[0] if pos else None)
        base = os.path.join(REPO, "analysis", info["slug"])
        cfg = json.load(open(os.path.join(base, "narration_scenes.json"), encoding="utf-8"))
        draft = dr.load(info["draft"])
        scenes, passages, share, warn = plan(draft, cfg, info["slug"], wps)
        text = render(draft, scenes, passages, share, warn, wps)
        print(text)
        if "--write" in args:
            write_block(os.path.join(base, "NARRATION.md"), text)
        return 1 if warn else 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
