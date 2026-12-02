#!/usr/bin/env python3
"""TASAN Music Cut helper: analyse a music file and recommend frame-exact cut moves for CapCut.

Stage S10 "Music Cut" (docs/PRODUCTION_PROCESS.md). Analyses ONLY the chosen background music
file (musical structure), never voice-over, ambience, loudness or the mix (those stay with the
user, PRODUCTION_STANDARDS §7/§15).

Pipeline (numpy only, decoding via Remotion's bundled ffmpeg; .wav is read directly):
  onset envelope (spectral flux) -> tempo (autocorrelation, BPM) -> beat tracking (dynamic
  programming, Ellis 2007) -> bar starts (strongest beat phase, default 4/4) -> accents (strong
  onsets) -> intensity curve (RMS) -> section boundaries (novelty of band energies, snapped to bar
  starts) with intensity / timbre change -> highlight (loudest section + its strongest accent).
  CapCut's own beat grid (.beat cache referenced by the draft) is used as a cross-check if present.

Commands:
  analyze <audio> [--json out.json] [--beats-per-bar 4]
      structure of a music file (times in the music file).
  recommend [slug] [--music NAME] [--max-shift 8] [--md out.md] [--json out.json]
      reads the saved CapCut draft READ-ONLY, finds the background music clips on the timeline,
      maps the music events to timeline time and compares them with the existing cuts. Output:
      table "current cut | recommended cut | difference in frames | music event | reason | effect |
      priority", sorted from the end of the video to the start (edit bottom-up, §7).
  selftest
      synthetic click track with known tempo, bars and a section change.

Rules baked in (content first): only cuts within --max-shift frames of a musical event are
proposed; section starts > bar starts > beats > accents; a move never shortens a shot below
1 s or by more than 25 %; cuts inside a voice-over clip are marked "VO prüfen"; cuts that already
sit within 1 frame of an event are reported as "passt". Not every cut has to hit a beat.
"""
import json, math, os, subprocess, sys, wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(REPO, "scripts"))
sys.path.insert(0, os.path.join(REPO, "scripts", "capcut-draft"))

SR = 22050
HOP = 512
FFMPEG = os.path.join(REPO, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")


# ---------------------------------------------------------------- decoding
def load_audio(path):
    """Mono float32 at SR. WAV via the wave module, everything else via Remotion's ffmpeg."""
    if path.lower().endswith(".wav"):
        with wave.open(path) as w:
            n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
            raw = w.readframes(n)
        dt = {1: np.int8, 2: np.int16, 4: np.int32}[sw]
        x = np.frombuffer(raw, dtype=dt).astype(np.float32) / float(np.iinfo(dt).max)
        x = x.reshape(-1, ch).mean(axis=1)
        if sr != SR:
            t = np.arange(0, len(x) / sr, 1 / SR)
            x = np.interp(t, np.arange(len(x)) / sr, x).astype(np.float32)
        return x
    cmd = [FFMPEG] if os.path.isfile(FFMPEG) else ["npx", "remotion", "ffmpeg"]
    # Remotion's ffmpeg has no raw PCM muxers (f32le/s16le) -> decode to a temporary 16-bit WAV
    import tempfile
    fd, tmp = tempfile.mkstemp(suffix=".wav")
    os.close(fd)
    try:
        cmd += ["-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", tmp]
        subprocess.run(cmd, capture_output=True, check=True, shell=(cmd[0] == "npx"))
        return load_audio(tmp)
    finally:
        os.remove(tmp)


# ---------------------------------------------------------------- features
def stft_mag(x, n_fft=2048):
    pad = np.pad(x, n_fft // 2)
    frames = 1 + (len(pad) - n_fft) // HOP
    idx = np.arange(n_fft)[None, :] + HOP * np.arange(frames)[:, None]
    return np.abs(np.fft.rfft(pad[idx] * np.hanning(n_fft), axis=1)).astype(np.float32)


def band_energies(mag, n_bands=8):
    freqs = np.fft.rfftfreq(2048, 1 / SR)
    edges = np.geomspace(40, SR / 2, n_bands + 1)
    return np.stack([mag[:, (freqs >= lo) & (freqs < hi)].sum(axis=1) for lo, hi in zip(edges[:-1], edges[1:])], axis=1)


def onset_envelope(mag, max_hz=None):
    """Spectral flux. max_hz limits the bands: beats are tracked on < 2 kHz (kick/bass/chords),
    because broadband flux locks onto off-beat hi-hats (verified against CapCut's beat grid)."""
    if max_hz:
        mag = mag[:, np.fft.rfftfreq(2048, 1 / SR) < max_hz]
    logm = np.log1p(100 * mag)
    flux = np.maximum(0, np.diff(logm, axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    flux -= np.convolve(flux, np.ones(16) / 16, mode="same")  # remove slow trend
    flux = np.maximum(flux, 0)
    return flux / (flux.std() + 1e-9)


def frames_to_s(f):
    return np.asarray(f) * HOP / SR


def estimate_tempo(onset, lo=60, hi=180, prior=110):
    o = onset - onset.mean()
    ac = np.correlate(o, o, mode="full")[len(o) - 1:]
    fps = SR / HOP
    lags = np.arange(int(fps * 60 / hi), int(fps * 60 / lo) + 1)
    bpm = 60 * fps / lags
    weight = np.exp(-0.5 * (np.log2(bpm / prior) / 1.0) ** 2)
    score = ac[lags] * weight
    i = int(np.argmax(score))
    # parabolic refinement of the lag
    if 0 < i < len(lags) - 1:
        a, b, c = ac[lags[i - 1]], ac[lags[i]], ac[lags[i + 1]]
        d = 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
        return 60 * fps / (lags[i] + d)
    return float(bpm[i])


def track_beats(onset, bpm, tightness=100.0):
    period = 60 * SR / HOP / bpm
    win = np.exp(-0.5 * (np.arange(-int(period), int(period) + 1) * 32 / period) ** 2)
    local = np.convolve(onset, win, mode="same")
    n = len(local)
    cum, back = local.copy(), -np.ones(n, dtype=int)
    lo, hi = int(round(period / 2)), int(round(2 * period))
    for t in range(hi, n):
        prev = np.arange(t - hi, t - lo + 1)
        sc = cum[prev] - tightness * np.log((t - prev) / period) ** 2
        j = int(np.argmax(sc))
        cum[t] += sc[j]
        back[t] = prev[j]
    tail = cum[-int(period * 2):]
    t = n - int(period * 2) + int(np.argmax(tail))
    beats = []
    while t >= 0:
        beats.append(t)
        t = back[t]
    beats = np.array(beats[::-1])
    if not len(beats):
        return beats
    strong = np.where(local[beats] > 0.1 * local.max())[0]  # trim silent intro/outro only, keep the grid
    return beats[strong[0]:strong[-1] + 1] if len(strong) else beats


def bar_starts(beats, onset, low, beats_per_bar=4):
    if len(beats) < beats_per_bar * 2:
        return beats[:1], 0
    lowflux = np.maximum(0, np.diff(np.log1p(low / (low.mean() + 1e-9)), prepend=0))
    lowflux /= lowflux.max() + 1e-9
    win = lambda sig, f: sig[max(0, f - 2):f + 3].max()
    strength = np.array([win(onset, f) / (onset.max() + 1e-9) + 2 * win(lowflux, f) for f in beats])
    phase = int(np.argmax([strength[k::beats_per_bar].mean() for k in range(beats_per_bar)]))
    return beats[phase::beats_per_bar], phase


def smooth(x, n):
    return np.convolve(x, np.ones(n) / n, mode="same")


def sections(bands, rms, bars_s, min_len=6.0):
    """Novelty on log band energies (checkerboard kernel), peaks snapped to bar starts."""
    fps = SR / HOP
    block = int(fps * 0.5)
    nb = len(rms) // block
    if nb < 8:
        return []
    feat = np.log1p(bands[: nb * block].reshape(nb, block, -1).mean(axis=1))
    feat = np.stack([smooth(f, 5) for f in feat.T], axis=1)  # ~2.5 s: ignore bar-internal patterns
    feat = (feat - feat.mean(0)) / (feat.std(0) + 1e-9)
    feat /= np.linalg.norm(feat, axis=1, keepdims=True) + 1e-9
    S = feat @ feat.T
    k = 8  # 4 s on each side
    g = np.outer(np.r_[-np.ones(k), np.ones(k)], np.r_[-np.ones(k), np.ones(k)])  # +same, -cross quadrants
    nov = np.zeros(nb)
    for i in range(k, nb - k):
        nov[i] = (S[i - k:i + k, i - k:i + k] * g).sum()
    nov = np.maximum(nov, 0)
    thr = max(nov.mean() + 1.0 * nov.std(), 0.3 * nov.max())
    peaks = [i for i in range(1, nb - 1) if nov[i] >= thr and nov[i] == nov[max(0, i - 6):i + 7].max()]
    out = []
    for p in sorted(peaks, key=lambda i: -nov[i]):  # strongest first, then enforce the minimum length
        t = p * 0.5
        if len(bars_s):
            t = float(bars_s[np.argmin(np.abs(bars_s - t))])
        if all(abs(t - o) >= min_len for o in out) and t > 1.0:
            out.append(t)
    return sorted(out)


def analyze(path, beats_per_bar=4, capcut_beats=None):
    x = load_audio(path)
    dur = len(x) / SR
    mag = stft_mag(x)
    bands = band_energies(mag)
    onset = onset_envelope(mag)            # accents (broadband)
    beat_env = onset_envelope(mag, 2000)   # beat grid
    rms = np.sqrt((mag ** 2).mean(axis=1))
    bpm = estimate_tempo(beat_env)
    beats = track_beats(beat_env, bpm)
    if len(beats) > 4:  # tempo from the slope of the beat grid (frame quantisation averages out)
        bpm = 60.0 / float(np.polyfit(np.arange(len(beats)), frames_to_s(beats), 1)[0])
    bars, phase = bar_starts(beats, beat_env, bands[:, :2].sum(axis=1), beats_per_bar)
    beats_s, bars_s = frames_to_s(beats), frames_to_s(bars)
    # accents: strong onset peaks
    thr = np.percentile(onset, 97)
    acc = [i for i in range(2, len(onset) - 2) if onset[i] >= thr and onset[i] == onset[i - 2:i + 3].max()]
    accents = sorted(((float(frames_to_s(i)), float(onset[i])) for i in acc), key=lambda a: -a[1])[:40]
    # intensity curve, 0..1 per second
    fps = SR / HOP
    inten = smooth(rms, int(fps * 2))
    inten = (inten - inten.min()) / (np.ptp(inten) + 1e-9)
    per_s = [round(float(inten[min(len(inten) - 1, int(s * fps))]), 2) for s in range(int(dur) + 1)]
    centroid = (mag * np.fft.rfftfreq(2048, 1 / SR)).sum(1) / (mag.sum(1) + 1e-9)
    bounds = sections(bands, rms, bars_s)
    edges = [0.0] + bounds + [dur]
    secs = []
    for a, b in zip(edges[:-1], edges[1:]):
        fa, fb = int(a * fps), max(int(a * fps) + 1, int(b * fps))
        secs.append({"start": round(a, 3), "end": round(b, 3),
                     "intensity": round(float(inten[fa:fb].mean()), 2),
                     "brightness_hz": round(float(np.median(centroid[fa:fb])), 0)})
    for prev, cur in zip(secs[:-1], secs[1:]):
        d_int = cur["intensity"] - prev["intensity"]
        d_col = cur["brightness_hz"] / max(prev["brightness_hz"], 1) - 1
        kind = []
        if d_int > 0.12: kind.append("Intensität steigt")
        if d_int < -0.12: kind.append("Intensität fällt")
        if abs(d_col) > 0.15: kind.append("Klangfarbe/Instrumentierung wechselt")
        cur["change"] = ", ".join(kind) or "neuer Abschnitt"
    high = max(secs, key=lambda s: s["intensity"]) if secs else None
    climax = None
    if high:
        inside = [a for a in accents if high["start"] <= a[0] < high["end"]]
        climax = {"section_start": high["start"], "accent": round(inside[0][0], 3) if inside else high["start"]}
    res = {"file": os.path.basename(path), "duration": round(dur, 3), "bpm": round(bpm, 1),
           "beats_per_bar": beats_per_bar, "beats": [round(float(b), 3) for b in beats_s],
           "bars": [round(float(b), 3) for b in bars_s],
           "accents": [{"t": round(t, 3), "strength": round(s, 2)} for t, s in sorted(accents)],
           "sections": secs, "climax": climax, "intensity_per_second": per_s}
    if capcut_beats:
        cb = np.array(capcut_beats)
        if len(cb) and len(beats_s):
            dev = np.array([np.min(np.abs(cb - b)) for b in beats_s])
            res["capcut_beats"] = {"count": len(cb), "bpm": round(60 / float(np.median(np.diff(cb))), 1),
                                   "median_deviation_ms": round(float(np.median(dev)) * 1000, 1),
                                   "share_within_50ms": round(float((dev < 0.05).mean()), 2)}
    return res


# ---------------------------------------------------------------- recommendations
EVENT_RANK = {"Abschnittsbeginn": 0, "Taktanfang": 1, "Beat": 2, "Akzent": 3}
EFFECT = {
    "Abschnittsbeginn": "neuer Musikteil und neues Bild beginnen gemeinsam - spürbarer Neustart, Kapitelgefühl",
    "Taktanfang": "Bildwechsel auf der betonten Eins - Schnitt fühlt sich ruhig und gewollt an",
    "Beat": "Bildwechsel im Puls der Musik - flüssiger Rhythmus",
    "Akzent": "Bildwechsel trifft einen hörbaren Schlag - Betonung, Energie",
}


def music_events_on_timeline(an, clip):
    """Map music-file events to timeline seconds for one placed music clip."""
    ev = []
    lo, hi = clip["source_start"], clip["source_start"] + clip["duration"] * clip["speed"]
    to_tl = lambda t: clip["start"] + (t - clip["source_start"]) / clip["speed"]
    for s in an["sections"][1:]:
        if lo <= s["start"] < hi: ev.append((to_tl(s["start"]), "Abschnittsbeginn", s.get("change", "")))
    for b in an["bars"]:
        if lo <= b < hi: ev.append((to_tl(b), "Taktanfang", ""))
    for b in an["beats"]:
        if lo <= b < hi: ev.append((to_tl(b), "Beat", ""))
    for a in an["accents"]:
        if lo <= a["t"] < hi: ev.append((to_tl(a["t"]), "Akzent", ""))
    return ev


def recommend(draft, analyses, max_shift=8, vo_clips=()):
    import draft_reader as dr
    from video_assets import to_timecode
    fps = draft["fps"]
    tc = lambda s: to_timecode(s, fps)
    events, cover = [], []
    for clip, an in analyses:
        events += music_events_on_timeline(an, clip)
        cover.append((clip["start"], clip["end"]))
    rows = []
    for i, a, b in dr.cuts(draft):
        t = b["start"]
        if not any(lo <= t < hi for lo, hi in cover):
            continue
        near = [(abs(e[0] - t) * fps, EVENT_RANK[e[1]], e) for e in events if abs(e[0] - t) * fps <= max_shift]
        if not near:
            continue
        # strongest event type wins, distance breaks ties; beats only if close
        near.sort(key=lambda n: (n[1], n[0]))
        dist, rank, ev = near[0]
        if ev[1] == "Beat" and dist > 4:
            continue
        delta = round((ev[0] - t) * fps)
        target = t + delta / fps
        label = lambda seg: seg["clip"] and f"Clip {seg['clip']}" or os.path.splitext(seg["file"])[0]
        scene = f"{label(a)} → {label(b)} (Seg. {i}/{i + 1})"
        row = {"cut": tc(t), "cut_s": t, "segment": i + 1, "scene": scene, "target": tc(target),
               "delta": delta, "event": ev[1] + (f" ({ev[2]})" if ev[2] else "")}
        shorter = a if delta < 0 else b
        new_len = shorter["duration"] - abs(delta) / fps
        if abs(delta) <= 1:
            row.update(prio="passt", reason="liegt bereits auf dem Musikereignis", effect="-")
        elif new_len < 1.0 or abs(delta) / fps > 0.25 * shorter["duration"]:
            continue
        else:
            prio = {"Abschnittsbeginn": "Hoch", "Taktanfang": "Mittel"}.get(ev[1], "Niedrig")
            row.update(prio=prio, effect=EFFECT[ev[1]],
                       reason=f"Schnitt liegt {abs(delta)} Frames {'vor' if delta > 0 else 'nach'} dem {ev[1]}; "
                              f"{'vorherige Szene' if delta > 0 else 'nächste Szene'} um {abs(delta)} Frames verlängern")
        if any(c["start"] <= t < c["end"] for c in vo_clips):
            row["prio"] += " (VO prüfen)"
        sfx = [c["name"] for c in draft["audio_clips"] if c["duration"] < 3 and abs(c["start"] - t) * fps <= 3]
        if sfx and row["prio"] != "passt":
            row["reason"] += f"; SFX „{sfx[0]}“ am Schnitt mitverschieben"
        rows.append(row)
    # musical highlights without a cut nearby
    hints = []
    for e in events:
        if e[1] == "Abschnittsbeginn" and not any(abs(b["start"] - e[0]) < 0.5 for _, _, b in dr.cuts(draft)):
            hints.append(f"{tc(e[0])}: {e[2] or 'neuer Musikabschnitt'} ohne Schnitt in der Nähe - "
                         "Highlight/Szenenwechsel dorthin legen, wenn der Inhalt es trägt")
    rows.sort(key=lambda r: -r["cut_s"])
    return rows, hints


def render_md(rows, hints, analyses, draft):
    from video_assets import to_timecode
    fps = draft["fps"]
    lines = [f"Music Cut — Entwurf `{os.path.basename(draft['draft_dir'])}`, {fps:g} fps "
             f"(Differenzen in Projekt-Frames; abweichende Original-fps spielen hier keine Rolle)", ""]
    for clip, an in analyses:
        cb = an.get("capcut_beats")
        lines.append(f"- Musik „{clip['name']}“ {to_timecode(clip['start'], fps)}–{to_timecode(clip['end'], fps)}: "
                     f"{an['bpm']} BPM, {an['beats_per_bar']}/4-Takt angenommen, {len(an['sections'])} Abschnitte"
                     + (f"; CapCut-Beatraster {cb['bpm']} BPM, Abweichung Median {cb['median_deviation_ms']} ms" if cb else ""))
    lines += ["", "Abarbeitung vom Ende zum Anfang. Inhalt, Bewegung, Sprechertext und Dramaturgie gehen vor — "
              "eine Empfehlung ist ein Angebot, kein Muss.", "",
              "| Aktueller Schnitt | Szene | Empfohlener Schnitt | Differenz | Musikereignis | Grund | Erwartete Wirkung | Priorität |",
              "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        lines.append(f"| {r['cut']} | {r['scene']} | {r['target']} | {r['delta']:+d} Frames | {r['event']} | {r['reason']} | {r['effect']} | {r['prio']} |")
    if not rows:
        lines.append("| – | keine Schnitte im Bereich der Musik nahe genug an einem Musikereignis | | | | | | |")
    if hints:
        lines += ["", "Musikalische Höhepunkte ohne Schnitt:"] + [f"- {h}" for h in hints]
    return "\n".join(lines)


# ---------------------------------------------------------------- commands
def cmd_recommend(args):
    import draft_reader as dr
    slug = next((a for a in args if not a.startswith("--") and a not in opts_values(args)), None)
    info = dr.resolve_draft(slug)
    draft = dr.load(info["draft"])
    want = opt(args, "--music")
    music = [c for c in draft["audio_clips"] if c["type"] in ("music", "extract_music") and c["duration"] > 5
             and (not want or want.lower() in c["name"].lower())]
    if not music:
        sys.exit("no background music clip (> 5 s) found in the draft" + (f" matching '{want}'" if want else ""))
    vo = [c for c in draft["audio_clips"] if c["type"] in ("record", "voice", "text_to_audio")]
    cache, analyses = {}, []
    for c in music:
        if c["path"] not in cache:
            beats = dr.read_capcut_beats(c["capcut_beats"]) if c["capcut_beats"] else None
            cache[c["path"]] = analyze(c["path"], capcut_beats=beats)
        analyses.append((c, cache[c["path"]]))
    rows, hints = recommend(draft, analyses, int(opt(args, "--max-shift") or 8), vo)
    text = render_md(rows, hints, analyses, draft)
    print(text)
    if opt(args, "--md"):
        open(opt(args, "--md"), "w", encoding="utf-8").write(text + "\n")
    if opt(args, "--json"):
        json.dump({"rows": rows, "hints": hints, "analyses": [a for _, a in analyses]},
                  open(opt(args, "--json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def selftest():
    import tempfile
    bpm, bars, sr = 120.0, 24, SR
    beat = 60 / bpm
    n = int(sr * beat * 4 * bars) + sr
    x = np.zeros(n, dtype=np.float32)
    rng = np.random.default_rng(1)
    for k in range(bars * 4):
        i = int(k * beat * sr) + int(0.5 * sr)
        amp = 1.0 if k % 4 == 0 else 0.45
        click = np.sin(2 * np.pi * (80 if k % 4 == 0 else 1000) * np.arange(2000) / sr) * np.exp(-np.arange(2000) / 300)
        x[i:i + 2000] += amp * click
    half = int(sr * (0.5 + beat * 4 * bars / 2))
    x[half:] += 0.08 * rng.standard_normal(n - half).astype(np.float32)  # second half: louder, brighter
    path = os.path.join(tempfile.gettempdir(), "tasan_music_cut_selftest.wav")
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    an = analyze(path)
    first_bar = 0.5
    expected_bars = first_bar + np.arange(bars) * beat * 4
    bar_err = np.median([np.min(np.abs(expected_bars - b)) for b in an["bars"]])
    ok_tempo = abs(an["bpm"] - bpm) < 1.5
    ok_bars = bar_err < 0.03
    ok_sec = any(abs(s["start"] - (0.5 + beat * 4 * bars / 2)) < 2.5 for s in an["sections"][1:])
    print(f"tempo {an['bpm']} (expect {bpm}) {'OK' if ok_tempo else 'FAIL'}; "
          f"bar starts median error {bar_err * 1000:.0f} ms {'OK' if ok_bars else 'FAIL'}; "
          f"section change near {0.5 + beat * 4 * bars / 2:.1f} s {'OK' if ok_sec else 'FAIL'} "
          f"(found {[s['start'] for s in an['sections']]})")
    os.remove(path)
    return 0 if (ok_tempo and ok_bars and ok_sec) else 1


def opt(args, name):
    return args[args.index(name) + 1] if name in args and args.index(name) + 1 < len(args) else None


def opts_values(args):
    return {args[i + 1] for i, a in enumerate(args) if a.startswith("--") and i + 1 < len(args)}


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    if not args or args[0] in ("-h", "--help"):
        print(__doc__); return 0
    if args[0] == "selftest":
        return selftest()
    if args[0] == "analyze":
        an = analyze(args[1], int(opt(args, "--beats-per-bar") or 4))
        out = opt(args, "--json")
        if out:
            json.dump(an, open(out, "w", encoding="utf-8"), indent=1)
        short = {k: v for k, v in an.items() if k not in ("beats", "bars", "accents", "intensity_per_second")}
        short["first_bars"] = an["bars"][:8]
        print(json.dumps(short, indent=1, ensure_ascii=False))
        return 0
    if args[0] == "recommend":
        cmd_recommend(args[1:]); return 0
    print(__doc__); return 2


if __name__ == "__main__":
    sys.exit(main())
