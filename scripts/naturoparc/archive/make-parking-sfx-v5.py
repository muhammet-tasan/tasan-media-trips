#!/usr/bin/env python3
"""TASAN Playful Documentary sound character V5 (provisional): few, soft, natural elements. Synthesised (rights-free).
Elements (max. three types per animation): soft gravel steps, one low airy movement, one small harmonic accent.
Rules: <= 2.0 s, peak -14 dBFS, nothing above ~3.5 kHz except the accent's soft overtone, no whistles/horns/cartoon sounds,
no repeated identical samples (steps vary in level and pitch), accent = a quiet open fifth (E5 + B5), slightly arpeggiated.
Timing = frames at 30 fps (ParkingStartV5.tsx): steps 0/6/12, line 14-30, accent 19 ("!" lands).
Usage: python3 scripts/naturoparc/make-parking-sfx-v5.py <outdir>  ->  parking-start-v5-sfx.wav"""
import os
import sys
import wave

import numpy as np

SR = 48000
FPS = 30
PEAK = 10 ** (-14 / 20)
rng = np.random.default_rng(8)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[k] = acc
    return y


def step(gain, pitch, crunch_gain):
    n = int(0.17 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(105 * pitch * (1 + 0.55 * np.exp(-38 * t))) / SR) * np.exp(-28 * t) * np.minimum(1, t / 0.005)
    noise = rng.standard_normal(n)
    crunch = (lowpass(noise, 2800) - lowpass(noise, 700)) * np.exp(-48 * t) * np.minimum(1, t / 0.003)
    crunch /= np.max(np.abs(crunch))
    return gain * (0.85 * thump + crunch_gain * crunch)


def air(dur, fc, gain):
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
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.1 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-28 * t)) * np.exp(-8.5 * t) * np.minimum(1, t / 0.006)
    return gain * y


def mix(length, parts):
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
    pcm = (sig * 32767).astype("<i2")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(np.repeat(pcm[:, None], 2, axis=1).tobytes())
    rms = 20 * np.log10(np.sqrt(np.mean(sig ** 2)))
    print(os.path.basename(path), round(len(sig) / SR, 2), "s  peak", round(20 * np.log10(np.max(np.abs(sig))), 1), "dBFS  rms", round(rms, 1), "dBFS")


out = sys.argv[1]
parts = [
    (0, step(0.85, 1.00, 0.30)),
    (6, step(0.70, 0.94, 0.26)),
    (12, step(0.58, 1.03, 0.22)),
    (14, air(0.5, 1500, 0.20)),
    (19, pluck(659.25, 0.5, 0.30)),  # E5
    (19.8, pluck(987.77, 0.55, 0.20)),  # B5, slightly later = soft arpeggio
]
write(os.path.join(out, "parking-start-v5-sfx.wav"), mix(1.7, parts))
