#!/usr/bin/env python3
"""Batch workflow for playful effects (TASAN Playful Documentary Style, PRODUCTION_STANDARDS §12/§17; process stage S8/S12).

One config per video: src/<slug>/overlays/effects.json (picture elements + sound events + content anchor per effect).
The CapCut draft is read READ-ONLY (draft_reader); anchors 'clip@second in the original clip' are resolved to the CURRENT
timeline, so after any cut change (Story Cut, voice-over, Music Cut) a re-run gives new insertion times without
re-rendering anything (effects are transparent and footage-independent).

Usage:  python3 scripts/playful/fx_batch.py <slug> <command> [ids...]
  sfx      WAV per effect (48 kHz, 16 bit, stereo; blocks from sfx_blocks.py)      -> out/<slug>/overlays/effects/sfx/
  table    insertion table (content anchor -> timeline now) -> stdout + analysis/<slug>/EFFECTS.md (auto block)
  proxies  720p/30 fps proxies of the timeline segments around every effect (cached) -> out/<slug>/overlays/effects/public/
  reel     reel.json for the review composition (video order, labels, planned voice-over from narration_plan);
           with ids: only these effects (a change round)
  render   review reel (720p, with sound) + one preview per effect                  -> out/<slug>/overlays/effects/preview/
           with ids: reel <slug>-effects-review-changes_720p.mp4 + previews of these ids only (approved ones untouched)
  Per effect optional "review": {"clipVolume": 0..1, "pre": s, "post": s} (louder original sound / more context in the reel).
  Per effect optional "sfxVariants": [{"key": "a", "label": "...", "sfx": {...}}, ...] = sound alternatives for the SAME
  scene (one reel block each, files <name>_sfx-<key>.wav); after the user's choice copy the chosen one to "sfx".
  Sound block "sample" = piece of a real recording from the library (sfx_samples.py, sfx_library.json, sfx_fetch.py).
  all      sfx table proxies reel render
  insert   CapCut insertion table of the APPROVED effects with the final file names (re-reads the draft)
           -> stdout + analysis/<slug>/EFFECTS.md (block fx_insert) + out/<slug>/overlays/final/EINFUEGEN.md
  export   FINAL (only after the user's approval): ProRes 4444 alpha 3840x2160 (--scale=2) per id, empty audio removed,
           alpha check, WAV copied                                                    -> out/<slug>/overlays/final/
Nothing here writes into the CapCut draft or touches original footage; out/ is not committed (family footage).
"""
import json, os, re, shutil, subprocess, sys, wave

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(REPO, "scripts"))
sys.path.insert(0, os.path.join(REPO, "scripts", "capcut-draft"))
sys.path.insert(0, os.path.join(REPO, "scripts", "narration"))
import sfx_blocks as sb  # noqa: E402
import sfx_samples as ss  # noqa: E402
import draft_reader as dr  # noqa: E402
import narration_plan as npl  # noqa: E402
from video_assets import to_timecode  # noqa: E402

FFMPEG = os.path.join(REPO, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
FPS = 30
PRE, POST, CARD = 1.2, 0.8, 15  # review context before/after an effect (s), number card (frames)
BLOCK_START, BLOCK_END = "<!-- fx_batch:start -->", "<!-- fx_batch:end -->"
BLOCKS = {"step": sb.step, "air": sb.air, "pluck": sb.pluck, "drip": sb.drip, "bubble": sb.bubble, "sniff": sb.sniff, "flap": sb.flap, "creak": sb.creak,
          "croak": sb.croak, "grunt": sb.grunt, "splash": sb.splash, "chime": sb.chime,
          "sample": ss.sample}


def ff(*args):
    cmd = [FFMPEG if os.path.isfile(FFMPEG) else "ffmpeg", "-y", "-v", "error", *args]
    subprocess.run(cmd, check=True)


class Ctx:
    def __init__(self, slug):
        self.info = dr.resolve_draft(slug)
        self.slug = self.info["slug"]
        self.cfg_path = os.path.join(REPO, "src", self.slug, "overlays", "effects.json")
        self.cfg = json.load(open(self.cfg_path, encoding="utf-8"))
        self.draft = dr.load(self.info["draft"])
        self.main = dr.main_track(self.draft)
        self.base = os.path.join(REPO, "out", self.slug, "overlays", "effects")
        self.pub = os.path.join(self.base, "public")
        for d in ("sfx", "public", "preview"):
            os.makedirs(os.path.join(self.base, d), exist_ok=True)

    def tc(self, s):
        return to_timecode(s, self.draft["fps"])

    def name(self, e):
        return f"{self.slug}-overlay-{e['id'][2:]}_{e['name']}"

    def start(self, e):
        """Timeline seconds of effect frame 0. Optional 'after' anchor picks the first occurrence after it
        (a clip used twice, e.g. in the hook and in the main part)."""
        if not e.get("after"):
            return npl.resolve(self.draft, e["anchor"])
        t_after = npl.resolve(self.draft, e["after"]) or 0.0
        name, _, src = e["anchor"].partition("@")
        src = float(src or 0)
        for s in self.main:
            if s["start"] >= t_after - 0.02 and s["clip"] == name and s["source_start"] - 0.02 <= src <= s["source_start"] + s["duration"] * s["speed"] + 0.02:
                return s["start"] + (src - s["source_start"]) / s["speed"]
        return None

    def effects(self, ids=None):
        return [e for e in self.cfg["effects"] if not ids or e["id"] in ids]


def build_sfx(c, s, base, pub_name):
    sb.seed(s.get("seed", 8))
    parts = [(fr, BLOCKS[b](*args)) for fr, b, args in s["events"]]
    path = os.path.join(c.base, "sfx", base + ".wav")
    sb.write(path, sb.mix(s["length"], parts))
    shutil.copy(path, os.path.join(c.pub, pub_name))


def cmd_sfx(c, ids):
    for e in c.effects(ids):
        if e.get("sfx"):
            build_sfx(c, e["sfx"], c.name(e) + "_sfx", e["id"] + ".wav")
        for v in e.get("sfxVariants", []):
            build_sfx(c, v["sfx"], f"{c.name(e)}_sfx-{v['key']}", f"{e['id']}-{v['key']}.wav")
    # approved component effects bring their own (approved) sound
    for e in c.effects(ids):
        if e.get("sfxFile"):
            final = os.path.join(REPO, "out", c.slug, "overlays", "final")
            pre = f"{c.slug}-overlay-{e['id'][2:]}_"
            hits = [f for f in os.listdir(final) if f.startswith(pre) and f.endswith("_sfx.wav")] if os.path.isdir(final) else []
            if hits:
                shutil.copy(os.path.join(final, hits[0]), os.path.join(c.pub, e["id"] + ".wav"))


def rows(c):
    out = []
    for e in c.cfg["effects"]:
        t0 = c.start(e)
        seg = dr.segment_at(c.draft, t0 + 0.001)[0] if t0 is not None else None
        out.append((e, t0, seg))
    return sorted(out, key=lambda r: (r[1] is None, r[1] or 0))  # video order (new effects may have higher ids)


def cmd_table(c, ids):
    kinds = {"animation": "Animation + SFX", "sfx": "nur SFX", "none": "kein Effekt", "approved": "Animation + SFX (freigegeben)"}
    lines = [BLOCK_START, f"Automatisch erzeugt von `scripts/playful/fx_batch.py {c.slug} table` aus Entwurf `{os.path.basename(c.info['draft'])}` "
             f"({int(c.draft['fps'])} fps, {c.tc(c.draft['duration'])}). Nicht von Hand ändern — Inhalt und Anker stehen in `src/{c.slug}/overlays/effects.json`.", "",
             "| # | Marker | Effekt | Art | Inhalt-Anker | **Einfügen bei** (Timeline jetzt) | Dauer | Segment | Dateien (Basisname) | Priorität | Status |",
             "|---|---|---|---|---|---|---|---|---|---|---|"]
    for e, t0, seg in rows(c):
        dur = f"{e['duration'] / FPS:.2f} s ({e['duration']} F)" if e["kind"] != "none" else "–"
        when = c.tc(t0) if t0 is not None else "**nicht im Schnitt**"
        files = f"`{c.name(e)}`" if e["kind"] != "none" else "–"
        lines.append(f"| {e['id'][2:]} | {e['marker']} | {e['title']} | {kinds.get(e['kind'], e['kind'])} | `{e['anchor']}` | {when} | {dur} | {seg or '–'} | {files} | {e.get('priority', '–')} | {e.get('status', '')} |")
    lines.append(BLOCK_END)
    text = "\n".join(lines)
    print(text)
    path = os.path.join(REPO, "analysis", c.slug, "EFFECTS.md")
    if os.path.isfile(path):
        doc = open(path, encoding="utf-8").read()
        if BLOCK_START in doc:
            doc = doc[: doc.index(BLOCK_START)] + text + doc[doc.index(BLOCK_END) + len(BLOCK_END):]
            open(path, "w", encoding="utf-8").write(doc)


def window(c, e, t0):
    dur = e["duration"] / FPS
    r = e.get("review", {})
    ws, we = (t0 - 0.5, t0 + dur) if e["kind"] == "none" else (t0 - r.get("pre", PRE), t0 + dur + r.get("post", POST))
    return max(0.0, ws), min(c.main[-1]["end"], we)


def proxy_name(i, s):
    """Cache key = segment number + clip + source range: a trimmed or replaced segment gets a new proxy automatically."""
    clip = re.sub(r"[^0-9A-Za-z]", "", s["clip"] or "x")[-8:]
    return f"seg{i:02d}_{clip}_{round(s['source_start'] * 100)}_{round(s['duration'] * 100)}.mp4"


def needed_segments(c):
    need = {}
    for e, t0, _ in rows(c):
        if t0 is None:
            continue
        ws, we = window(c, e, t0)
        for i, s in enumerate(c.main, 1):
            if s["end"] > ws and s["start"] < we and s["clip"] and s["kind"] != "compound":
                need[i] = s
    return need


def cmd_proxies(c, ids):
    raw_dir = c.info.get("raw_dir") or ""
    for i, s in sorted(needed_segments(c).items()):
        dst = os.path.join(c.pub, proxy_name(i, s))
        if os.path.isfile(dst) and os.path.getsize(dst) > 0:
            continue
        src = s["path"] if os.path.isfile(s["path"]) else os.path.join(raw_dir, s["file"])
        if not os.path.isfile(src):
            print("fehlt:", s["file"])
            continue
        ff("-ss", f"{s['source_start']:.3f}", "-t", f"{s['duration'] * s['speed'] + 0.1:.3f}", "-i", src, "-vf", "scale=1280:720", "-r", "30",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ar", "48000", dst)
        print("proxy", proxy_name(i, s), s["file"], f"{s['duration']:.2f} s")


def clean_vo(text):
    text = re.sub(r"<br>.*", "", text).replace("**", "")
    return re.sub(r"\s*//\s*", " … ", re.sub(r"\s+/\s+", " ", text)).strip()


def cmd_reel(c, ids):
    narr = os.path.join(REPO, "analysis", c.slug, "narration_scenes.json")
    passages = []
    if os.path.isfile(narr):
        _, passages, _, _ = npl.plan(c.draft, json.load(open(narr, encoding="utf-8")), c.slug)
    blocks = []
    kinds = {"animation": "Animation", "sfx": "nur Soundeffekt", "none": "bewusst kein Effekt", "approved": "freigegeben"}
    for e, t0, seg in rows(c):
        if t0 is None or (ids and e["id"] not in ids):
            continue
        ws, we = window(c, e, t0)
        clips = []
        for i, s in enumerate(c.main, 1):
            a, b = max(ws, s["start"]), min(we, s["end"])
            if b - a > 0.01 and os.path.isfile(os.path.join(c.pub, proxy_name(i, s))):
                clips.append({"src": proxy_name(i, s), "at": CARD + round((a - ws) * FPS), "from": round((a - s["start"]) * FPS), "dur": round((b - a) * FPS)})
        vo = []
        for p in passages:
            if p["start"] < we and p["start"] + p["est"] > ws:
                at = CARD + round((p["start"] - ws) * FPS)
                vo.append({"text": f"{p['id']}: {clean_vo(p['text'])}", "at": max(CARD, at), "dur": round(p["est"] * FPS) - max(0, CARD - at)})
        dur_s = f"{e['duration'] / FPS:.1f} s" if e["kind"] != "none" else ""
        idea = e.get("idea", "")
        variants = e.get("sfxVariants") or [None]
        for v in variants:
            blocks.append({
            "num": e["id"][2:] + (v["key"].upper() if v else ""), "id": e["id"],
            "label": f"{e['marker']} · {e['title']}" + (f" · Variante {v['key'].upper()}: {v['label']}" if v else ""),
            "preview": c.name(e) + (f"_variante-{v['key']}" if v else "") + "_preview720.mp4",
            "sub": f"Inhalt jetzt {c.tc(t0)} · Seg. {seg} · {kinds.get(e['kind'], e['kind'])} {dur_s} · Prio {e.get('priority', '–')}",
            "note": (v.get("note", "") if v else "") or ((idea[:150] + "…") if len(idea) > 150 else idea),
            "duration": CARD + round((we - ws) * FPS), "card": CARD, "clips": clips, "clipVolume": e.get("review", {}).get("clipVolume", 0.55),
            "effectAt": CARD + round((t0 - ws) * FPS), "effectDur": e["duration"],
            "hasVisual": e["kind"] in ("animation", "approved"),
            "sfx": (f"{e['id']}-{v['key']}.wav" if v else e["id"] + ".wav") if os.path.isfile(os.path.join(c.pub, f"{e['id']}-{v['key']}.wav" if v else e["id"] + ".wav")) else None,
            "vo": vo,
        })
    data = {"title": f"{c.slug} effects review", "blocks": blocks}
    json.dump(data, open(os.path.join(c.pub, "reel.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"reel.json: {len(blocks)} Blöcke, {sum(b['duration'] for b in blocks) / FPS:.1f} s")
    return data


def cmd_render(c, ids):
    reel = os.path.join(c.base, "preview", f"{c.slug}-effects-review{'-changes' if ids else ''}_720p.mp4")
    entry = os.path.join("src", c.slug, "overlays", "index.ts")
    comp = "".join(w.capitalize() for w in c.slug.split("-")) + "FxReview"
    subprocess.run(f'npx remotion render {entry} {comp} "{reel}" --public-dir="{c.pub}" --log=error', shell=True, check=True, cwd=REPO)
    data = json.load(open(os.path.join(c.pub, "reel.json"), encoding="utf-8"))
    at = 0
    effects = {e["id"]: e for e in c.cfg["effects"]}
    for b in data["blocks"]:
        e = effects[b["id"]]
        if e["kind"] in ("animation", "sfx") and (not ids or e["id"] in ids):
            out = os.path.join(c.base, "preview", b.get("preview") or c.name(e) + "_preview720.mp4")
            ff("-ss", f"{(at + b['card']) / FPS:.3f}", "-t", f"{(b['duration'] - b['card']) / FPS:.3f}", "-i", reel,
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", out)
        at += b["duration"]
    print("reel:", reel)


def alpha_ok(mov):
    from PIL import Image
    probe = os.path.join(os.path.dirname(mov), "_alpha.png")
    res = []
    for t in ("0", "0.6"):
        ff("-ss", t, "-i", mov, "-frames:v", "1", "-pix_fmt", "rgba", probe)
        a = Image.open(probe).getchannel("A").getextrema()
        res.append(a)
    os.remove(probe)
    return res


def cmd_export(c, ids):
    if not ids:
        sys.exit("export braucht ausdrückliche ids (nur freigegebene Effekte), z. B. fx02 fx06")
    final = os.path.join(REPO, "out", c.slug, "overlays", "final")
    os.makedirs(final, exist_ok=True)
    entry = os.path.join("src", c.slug, "overlays", "index.ts")
    comp = "".join(w.capitalize() for w in c.slug.split("-")) + "Fx"
    for e in c.effects(ids):
        if e["kind"] != "animation":
            continue
        tmp = os.path.join(final, c.name(e) + "_tmp.mov")
        mov = os.path.join(final, c.name(e) + ".mov")
        props = json.dumps({"id": e["id"]}).replace('"', '\\"')
        subprocess.run(f'npx remotion render {entry} {comp} "{tmp}" --props="{props}" --config=remotion.alpha.config.ts --scale=2 --log=error', shell=True, check=True, cwd=REPO)
        ff("-i", tmp, "-an", "-c:v", "copy", mov)
        os.remove(tmp)
        print(c.name(e), "alpha (frame 0, 0.6 s):", alpha_ok(mov))
    cmd_sfx(c, ids)
    for e in c.effects(ids):
        src = os.path.join(c.base, "sfx", c.name(e) + "_sfx.wav")
        if os.path.isfile(src):
            shutil.copy(src, os.path.join(final, os.path.basename(src)))


INS_START, INS_END = "<!-- fx_insert:start -->", "<!-- fx_insert:end -->"


def final_file(c, e, suffix):
    """Final file of an effect: <name><suffix> or, for older approved exports with another name, any <slug>-overlay-<nn>_*<suffix>."""
    final = os.path.join(REPO, "out", c.slug, "overlays", "final")
    want = c.name(e) + suffix
    if os.path.isfile(os.path.join(final, want)):
        return want
    pre = f"{c.slug}-overlay-{e['id'][2:]}_"
    hits = sorted(f for f in os.listdir(final) if f.startswith(pre) and f.endswith(suffix) and "_tmp" not in f and not f.endswith("_preview.mp4")) if os.path.isdir(final) else []
    hits = [f for f in hits if suffix != ".mov" or f.count("_") == want.count("_")] or hits
    return hits[0] if hits else None


def cmd_insert(c, ids):
    fps = c.draft["fps"]
    lines = [INS_START, f"Automatisch erzeugt von `scripts/playful/fx_batch.py {c.slug} insert` aus Entwurf `{os.path.basename(c.info['draft'])}` "
             f"({int(fps)} fps, {c.tc(c.draft['duration'])}). Nur freigegebene Effekte; Dateien in `out/{c.slug}/overlays/final/`. "
             "Zeiten = Timeline jetzt (Inhalt-Anker), nicht die CapCut-Marker.", "",
             "| Nr. | Effekt | **Einfügen bei** | Ende | Dauer | Animation (Overlay-Spur) | Soundeffekt (Audiospur) | Hinweis |",
             "|---|---|---|---|---|---|---|---|"]
    for e, t0, seg in rows(c):
        if e.get("status") != "approved":
            continue
        mov = final_file(c, e, ".mov") if e["kind"] in ("animation", "approved") else None
        wav = final_file(c, e, "_sfx.wav")
        dur = e["duration"]
        sfx_len = None
        if wav:
            with wave.open(os.path.join(REPO, "out", c.slug, "overlays", "final", wav)) as w:
                sfx_len = w.getnframes() / w.getframerate()
        d_txt = f"{dur / FPS:.2f} s ({dur} F)" + (f"; Ton {sfx_len:.1f} s" if sfx_len else "")
        end = c.tc(t0 + dur / FPS) if t0 is not None else "–"
        lines.append(f"| {e['id'][2:]} | {e['title']} | **{c.tc(t0) if t0 is not None else 'nicht im Schnitt'}** | {end} | {d_txt} | "
                     f"{('`' + mov + '`') if mov else ('– (nur Ton)' if e['kind'] == 'sfx' else '**fehlt**')} | {('`' + wav + '`') if wav else '**fehlt**'} | {e.get('insertNote', '')} |")
    lines.append(INS_END)
    text = "\n".join(lines)
    print(text)
    path = os.path.join(REPO, "analysis", c.slug, "EFFECTS.md")
    if os.path.isfile(path):
        doc = open(path, encoding="utf-8").read()
        if INS_START in doc:
            doc = doc[: doc.index(INS_START)] + text + doc[doc.index(INS_END) + len(INS_END):]
        else:
            doc = doc.rstrip() + "\n\n## CapCut-Einfügetabelle (finale Dateien, automatisch)\n\n" + text + "\n"
        open(path, "w", encoding="utf-8").write(doc)
    final = os.path.join(REPO, "out", c.slug, "overlays", "final")
    if os.path.isdir(final):
        open(os.path.join(final, "EINFUEGEN.md"), "w", encoding="utf-8").write(f"# {c.slug} — Effekte in CapCut einfügen\n\n" + text + "\n")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 3 or sys.argv[1] in ("-h", "--help"):
        print(__doc__)
        return 2
    c = Ctx(sys.argv[1])
    cmd, ids = sys.argv[2], sys.argv[3:]
    steps = ["sfx", "table", "proxies", "reel", "render"] if cmd == "all" else [cmd]
    for s in steps:
        {"sfx": cmd_sfx, "table": cmd_table, "proxies": cmd_proxies, "reel": cmd_reel, "render": cmd_render, "export": cmd_export, "insert": cmd_insert}[s](c, ids)
    return 0


if __name__ == "__main__":
    sys.exit(main())
