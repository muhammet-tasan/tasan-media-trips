"""Real recordings as SFX building blocks (PRODUCTION_STANDARDS §12.8): cut a piece out of a library sound
(scripts/playful/sfx_library.json -> sfx-library/, fetched by sfx_fetch.py), optional pitch shift, fades, high-pass.
Used in effects.json like the synthetic blocks: [frame, "sample", ["<library id>", start_s, dur_s, gain, semitones,
fade_in_s, fade_out_s, highpass_hz]]. Pieces are chosen by level envelope only; whether a recording sounds right is
the user's judgement (Claude cannot listen)."""
import json, os, subprocess
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
SR = 48000
FFMPEG = os.path.join(REPO, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")
_cache = {}


def library():
    return {e["id"]: e for e in json.load(open(os.path.join(HERE, "sfx_library.json"), encoding="utf-8"))["sounds"]}


def path_of(e):
    ext = os.path.splitext(e["url"].split("?")[0])[1] or ".bin"
    return os.path.join(REPO, "sfx-library", *e["category"].split("/"), e["id"] + ext)


def load(sound_id):
    """Whole library sound as mono float at 48 kHz."""
    if sound_id not in _cache:
        e = library()[sound_id]
        p = path_of(e)
        if not os.path.isfile(p):
            raise FileNotFoundError(f"{p} fehlt - erst: python3 scripts/playful/sfx_fetch.py {sound_id}")
        ff = FFMPEG if os.path.isfile(FFMPEG) else "ffmpeg"
        raw = subprocess.run([ff, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", "-f", "wav", "-"],
                             capture_output=True, check=True).stdout
        _cache[sound_id] = np.frombuffer(raw[44:], dtype="<i2").astype(float) / 32768
    return _cache[sound_id]


def _highpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    lp = 0.0
    for k, v in enumerate(x):
        lp = (1 - a) * v + a * lp
        y[k] = v - lp
    return y


def sample(sound_id, start, dur, gain=1.0, semitones=0.0, fade_in=0.005, fade_out=0.03, highpass=0):
    """Piece [start, start+dur) of a library sound; semitones > 0 = higher and shorter (resampling, like tape speed)."""
    x = load(sound_id)
    ratio = 2 ** (semitones / 12)
    i0 = int(start * SR)
    n_src = int(dur * SR * ratio)
    seg = x[i0:i0 + n_src]
    if ratio != 1:
        seg = np.interp(np.arange(0, len(seg) - 1, ratio), np.arange(len(seg)), seg)
    if highpass:
        seg = _highpass(seg, highpass)
    n = len(seg)
    env = np.ones(n)
    fi, fo = max(1, int(fade_in * SR)), max(1, int(fade_out * SR))
    env[:fi] = np.linspace(0, 1, min(fi, n))[:n]
    env[-fo:] *= np.linspace(1, 0, min(fo, n))
    seg = seg * env
    return gain * seg / (np.max(np.abs(seg)) or 1)


def events(sound_id, floor_db=-30.0, min_gap=0.06):
    """Level-envelope events of a library sound (10 ms RMS): [(start_s, length_s, peak_dBFS)] above `floor_db` relative to
    the loudest point. Only for choosing cut points (start/dur of a `sample`), never a judgement of how it sounds."""
    x = load(sound_id)
    hop = SR // 100
    rms = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, mode="same")[::hop] + 1e-12)
    db = 20 * np.log10(rms / (rms.max() or 1))
    on = db > floor_db
    out, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or (j + 1 < len(on) and on[j + 1:j + 1 + int(min_gap * 100)].any())):
                j += 1
            out.append((round(i / 100, 2), round((j - i) / 100, 2), round(float(db[i:j].max()), 1)))
            i = j
        i += 1
    return out


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/playful/sfx_samples.py <library id> [floor_dB]   -> duration + level events (start, length, peak)")
        sys.exit(2)
    for sid in sys.argv[1:]:
        if sid.lstrip("-").replace(".", "").isdigit():
            continue
        fl = next((float(a) for a in sys.argv[1:] if a.lstrip("-").replace(".", "").isdigit()), -30.0)
        x = load(sid)
        print(f"{sid}: {len(x) / SR:.2f} s  events(start s, length s, peak dB): {events(sid, fl)}")
