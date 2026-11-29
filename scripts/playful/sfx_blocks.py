"""TASAN Playful Documentary Style: sound building blocks (binding, approved 2026-11-29; rules: docs/PRODUCTION_STANDARDS.md §12).
Synthesised with numpy only (rights-free, no samples). Character: soft, short, natural; at most three element types per animation
(ground/movement sound, one airy movement, one small harmonic accent); peak -14 dBFS, 1.5-2.0 s, nothing shrill, no cartoon sounds,
no identical repeats (vary level/pitch per hit). Events are placed by animation frame (30 fps), so sound and picture stay in sync.

Usage in a scene script:
    import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "playful"))
    from sfx_blocks import seed, step, air, pluck, mix, write
    seed(8)
    write("out.wav", mix(1.7, [(0, step(0.85, 0.98, 0.28)), (12, air(0.45, 1300, 0.16)), (19, pluck(659.25, 0.55, 0.28))]))
Blocks: step (soft gravel footstep), air (low-passed airy movement), pluck (kalimba/marimba-like tone).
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
