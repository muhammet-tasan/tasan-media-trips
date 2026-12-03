"""TASAN Playful Documentary Style: sound building blocks (binding, approved 2026-11-29; rules: docs/PRODUCTION_STANDARDS.md §12).
Synthesised with numpy only (rights-free, no samples). Character: soft, short, natural; at most three element types per animation
(ground/movement sound, one airy movement, one small harmonic accent); peak -14 dBFS, 1.5-2.0 s, nothing shrill, no cartoon sounds,
no identical repeats (vary level/pitch per hit). Events are placed by animation frame (30 fps), so sound and picture stay in sync.

Usage in a scene script:
    import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "playful"))
    from sfx_blocks import seed, step, air, pluck, mix, write
    seed(8)
    write("out.wav", mix(1.7, [(0, step(0.85, 0.98, 0.28)), (12, air(0.45, 1300, 0.16)), (19, pluck(659.25, 0.55, 0.28))]))
Blocks: step (soft gravel footstep), air (low-passed airy movement), pluck (kalimba/marimba-like tone);
added 2026-12-03 (S8 batch, same character): drip (water "plip"), bubble (soft underwater bloop), sniff (short nose
sniff), flap (soft wing beat), creak (small wooden creak); added 2026-12-03 (S8 review round 2): croak (pitched frog
"quak" for a melodic frog chorus), grunt (soft natural pig grunt), splash (small natural water splash with droplets),
chime (soft glassy bell tone for a quiet "reward" moment; no fanfare). Scenes are configured as event lists in
src/<slug>/overlays/effects.json and rendered by scripts/playful/fx_batch.py (no per-scene script needed any more).
"""
import os
import wave

import numpy as np

SR = 48000
FPS = 30
PEAK = 10 ** (-14 / 20)  # -14 dBFS
rng = np.random.default_rng(8)


def seed(value):
    """Reset the noise generator (makes a scene script reproducible; call once before building the parts)."""
    global rng
    rng = np.random.default_rng(value)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[k] = acc
    return y


def step(gain, pitch, crunch_gain):
    """Soft gravel step: round low thump (pitch ~1) + brief filtered crunch."""
    n = int(0.17 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(105 * pitch * (1 + 0.55 * np.exp(-38 * t))) / SR) * np.exp(-28 * t) * np.minimum(1, t / 0.005)
    noise = rng.standard_normal(n)
    crunch = (lowpass(noise, 2400) - lowpass(noise, 600)) * np.exp(-48 * t) * np.minimum(1, t / 0.003)
    crunch /= np.max(np.abs(crunch))
    return gain * (0.85 * thump + crunch_gain * crunch)


def air(dur, fc, gain):
    """Very soft airy movement (low-passed noise, smooth in/out), fc = peak cut-off in Hz."""
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    k = 20
    for c in range(k):
        s, e = c * n // k, (c + 1) * n // k
        out[s:e] = lowpass(noise[s:e], 250 + (fc - 250) * np.sin(np.pi * (c + 0.5) / k))
    out *= np.sin(np.pi * np.arange(n) / n) ** 2.2
    return gain * out / np.max(np.abs(out))


def pluck(f, dur, gain):
    """Kalimba/marimba-like tone: sine + a short bright overtone, soft decay."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.1 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-28 * t)) * np.exp(-8.5 * t) * np.minimum(1, t / 0.006)
    return gain * y


def drip(f0, gain):
    """Water drop 'plip': sine with a fast upward glide (f0 -> ~2.2 f0), very short; f0 400-900 Hz."""
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 1.2 * (1 - np.exp(-t / 0.018)))
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.034) * np.minimum(1, t / 0.002)


def bubble(f0, gain):
    """Soft underwater bloop: low sine gliding up with a little wobble; f0 250-500 Hz."""
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * (1 - np.exp(-t / 0.05))) * (1 + 0.04 * np.sin(2 * np.pi * 38 * t))
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05) * np.minimum(1, t / 0.006)


def sniff(gain, dur):
    """Short nose sniff: band-limited noise (~600-2400 Hz) with a quick swell, dur 0.12-0.22 s."""
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    band = lowpass(noise, 2400) - lowpass(noise, 600)
    x = np.arange(n) / n
    band *= np.sin(np.pi * np.minimum(1, x * 1.25)) ** 1.5
    return gain * band / np.max(np.abs(band))


def flap(gain):
    """Soft wing beat: low-passed noise whoosh (~0.12 s) on a faint low thump."""
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    noise = lowpass(rng.standard_normal(n), 900)
    noise /= np.max(np.abs(noise))
    env = np.minimum(1, t / 0.012) * np.exp(-t / 0.045)
    thump = np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.03)
    return gain * (0.8 * noise * env + 0.35 * thump)


def creak(gain, dur, rate0, rate1):
    """Small wooden creak: a train of tiny clicks (rate0 -> rate1 per second) through two wood resonances."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    rate = rate0 + (rate1 - rate0) * t / dur
    phase = np.cumsum(rate) / SR
    clicks = np.zeros(n)
    clicks[np.flatnonzero(np.diff(np.floor(phase), prepend=0) > 0)] = 1.0
    k = np.arange(int(0.03 * SR)) / SR
    res = (np.sin(2 * np.pi * 380 * k) + 0.6 * np.sin(2 * np.pi * 610 * k)) * np.exp(-k / 0.008)
    y = np.convolve(clicks * (0.7 + 0.3 * rng.random(n)), res)[:n]
    y *= np.sin(np.pi * t / dur) ** 0.8
    return gain * y / (np.max(np.abs(y)) or 1)


def _resonate(x, fc, bw):
    """Two-pole resonator (formant), fc/bw in Hz, unity-ish gain at fc."""
    r = np.exp(-np.pi * bw / SR)
    a1, a2 = -2 * r * np.cos(2 * np.pi * fc / SR), r * r
    y = np.zeros(len(x))
    y1 = y2 = 0.0
    g = 1 - r
    for k, v in enumerate(x):
        y0 = g * v - a1 * y1 - a2 * y2
        y[k] = y0
        y2, y1 = y1, y0
    return y


def _pulses(f0, n, jitter):
    """Glottal-like pulse train with per-period jitter; f0 = array (Hz per sample) or float."""
    f = np.broadcast_to(np.asarray(f0, dtype=float), (n,)) * (1 + jitter * rng.standard_normal(n).cumsum() / np.sqrt(n))
    phase = np.cumsum(f) / SR
    idx = np.flatnonzero(np.diff(np.floor(phase), prepend=0) > 0)
    x = np.zeros(n)
    x[idx] = 1.0
    k = np.arange(int(0.0025 * SR)) / SR
    return np.convolve(x, np.exp(-k / 0.0006))[:n]


def croak(f0, gain, dur=0.2, glide=-0.08):
    """Frog 'quak': pulsed voice at f0 (pitch of the chorus note, ~140-280 Hz) through 'a'-like formants, raspy
    amplitude ripple, slight pitch glide (glide = relative change over the call). dur 0.14-0.35 s."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    src = _pulses(f0 * (1 + glide * t / dur), n, 0.01)
    y = _resonate(src, 720, 160) + 0.8 * _resonate(src, 1250, 200) + 0.25 * _resonate(src, 2600, 320)
    env = np.minimum(1, t / 0.012) * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.5 * np.exp(-1.5 * t / dur)
    env *= 1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t))
    y *= env
    return gain * y / (np.max(np.abs(y)) or 1)


def grunt(gain, dur=0.28, f0=92):
    """Soft natural pig grunt: low irregular pulses (~80-110 Hz) through nasal formants plus a little breath,
    pulsed roughness, quick onset and a falling tail. Two grunts of different length read as a contented 'hrmf'."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    src = _pulses(f0 * (1 + 0.12 * np.exp(-t / 0.05) - 0.1 * t / dur), n, 0.05)
    voiced = _resonate(src, 320, 120) + 0.7 * _resonate(src, 880, 180) + 0.2 * _resonate(src, 2100, 300)
    breath = lowpass(rng.standard_normal(n), 1400)
    voiced /= np.max(np.abs(voiced)) or 1
    breath /= np.max(np.abs(breath)) or 1
    y = voiced + 0.22 * breath
    env = np.minimum(1, t / 0.015) * np.exp(-2.2 * t / dur) * (1 - 0.4 * (0.5 + 0.5 * np.sin(2 * np.pi * 15 * t)))
    y *= env
    return gain * y / (np.max(np.abs(y)) or 1)


def splash(gain, dur=0.45):
    """Small natural water splash: band-limited noise burst (fast attack, ~90 ms body) plus a few random droplets."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    body = lowpass(noise, 4200) - lowpass(noise, 380)
    body *= np.minimum(1, t / 0.004) * np.exp(-t / 0.09)
    body /= np.max(np.abs(body)) or 1
    y = 0.9 * body
    for _ in range(4):
        i = int(rng.uniform(0.05, dur - 0.15) * SR)
        d = drip(rng.uniform(520, 980), rng.uniform(0.15, 0.35))
        y[i:i + len(d)] += d[: n - i]
    return gain * y / (np.max(np.abs(y)) or 1)


def chime(f, gain, dur=1.4):
    """Soft glassy bell tone (slightly inharmonic partials, gentle attack, long soft decay) for a quiet 'reward'."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / (dur * 0.38))
         + 0.28 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (dur * 0.16))
         + 0.08 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / (dur * 0.07)))
    return gain * y * np.minimum(1, t / 0.008)


def mix(length, parts):
    """parts = [(frame at 30 fps, signal)]; fade-out 0.15 s; normalised to -14 dBFS peak."""
    out = np.zeros(int(length * SR))
    for frame, sig in parts:
        i = int(round(frame / FPS * SR))
        j = min(len(out), i + len(sig))
        if i < len(out):
            out[i:j] += sig[: j - i]
    out *= np.minimum(1, (len(out) - np.arange(len(out))) / (0.15 * SR))
    out *= PEAK / np.max(np.abs(out))
    return out


def write(path, sig):
    """16-bit 48 kHz stereo WAV (dual mono); prints length, peak and RMS."""
    pcm = (sig * 32767).astype("<i2")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(np.repeat(pcm[:, None], 2, axis=1).tobytes())
    rms = 20 * np.log10(np.sqrt(np.mean(sig ** 2)))
    print(os.path.basename(path), round(len(sig) / SR, 2), "s  peak", round(20 * np.log10(np.max(np.abs(sig))), 1), "dBFS  rms", round(rms, 1), "dBFS")
