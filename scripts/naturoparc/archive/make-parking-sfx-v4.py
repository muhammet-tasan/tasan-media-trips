#!/usr/bin/env python3
"""TASAN Editorial Playful sound character V4 (provisional): quiet, natural, short. Synthesised (rights-free).
Blocks: step (soft gravel footstep = low round thump + brief filtered crunch), air (very soft low-passed swoosh),
pluck (kalimba/marimba-like sine tone with short decay).
Rules: <= 2.0 s, peak -14 dBFS, no horns/whistles/sharp transients, content mostly below ~3 kHz, a maximum of three
event types per animation (steps, swoosh, one two-note motif). Timing = frames at 30 fps (ParkingStartV4.tsx).
Usage: python3 scripts/naturoparc/make-parking-sfx-v4.py <outdir>  ->  parking-start-v4-sfx.wav"""
import os
import sys
import wave

import numpy as np

SR = 48000
FPS = 30
PEAK = 10 ** (-14 / 20)
rng = np.random.default_rng(5)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[k] = acc
    return y


def step(gain=1.0, pitch=1.0):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(120 * pitch * (1 + 0.6 * np.exp(-40 * t))) / SR) * np.exp(-30 * t) * np.minimum(1, t / 0.004)
    noise = rng.standard_normal(n)
    crunch = (lowpass(noise, 3200) - lowpass(noise, 600)) * np.exp(-55 * t) * np.minimum(1, t / 0.002)
    crunch /= np.max(np.abs(crunch))
    return gain * (0.9 * thump + 0.35 * crunch)


def air(dur=0.5, fc=1800, gain=1.0):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    k = 18
    for c in range(k):
        s, e = c * n // k, (c + 1) * n // k
        out[s:e] = lowpass(noise[s:e], 300 + (fc - 300) * np.sin(np.pi * (c + 0.5) / k))
    out *= np.sin(np.pi * np.arange(n) / n) ** 2
    return gain * out / np.max(np.abs(out))


def pluck(f, dur=0.45, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.12 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-25 * t)) * np.exp(-9 * t) * np.minimum(1, t / 0.005)
    return gain * y


def mix(length, parts):
    out = np.zeros(int(length * SR))
    for frame, sig in parts:
        i = int(frame / FPS * SR)
        j = min(len(out), i + len(sig))
        if i < len(out):
            out[i:j] += sig[: j - i]
    out *= np.minimum(1, (len(out) - np.arange(len(out))) / (0.12 * SR))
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
    (0, step(0.8, 1.0)),
    (6, step(0.7, 0.93)),
    (12, step(0.6, 1.0)),
    (16, air(0.5, 1800, 0.22)),  # brush stroke
    (21, pluck(659.25, 0.45, 0.30)),  # "Los"  (E5)
    (25, pluck(987.77, 0.55, 0.26)),  # "geht's!" (B5)
    (44, air(0.3, 1200, 0.08)),  # soft exit
]
write(os.path.join(out, "parking-start-v4-sfx.wav"), mix(1.9, parts))
