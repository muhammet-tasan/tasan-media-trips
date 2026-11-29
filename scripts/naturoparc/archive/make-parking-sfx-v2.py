#!/usr/bin/env python3
"""TASAN Comic sound character (provisional), V2 of the NaturOparC parking overlay. Soft, short, no horns, no noise bursts.
Building blocks: soft_whoosh (low-passed noise, <= 700 Hz), tok (round low thump), note (marimba-like sine, soft decay).
Rules: 0.9-1.5 s, peak -14 dBFS, no sharp transients, content below ~2 kHz, no square/saw waves.
Usage: python3 scripts/naturoparc/make-parking-sfx-v2.py <outdir>  ->  parking-start-v2a-sfx.wav, parking-start-v2b-sfx.wav"""
import os
import sys
import wave

import numpy as np

SR = 48000
PEAK = 10 ** (-14 / 20)  # -14 dBFS
rng = np.random.default_rng(11)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[k] = acc
    return y


def soft_whoosh(dur, fc_peak=700, gain=1.0):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    chunks = 20
    for c in range(chunks):
        s, e = c * n // chunks, (c + 1) * n // chunks
        out[s:e] = lowpass(noise[s:e], 180 + (fc_peak - 180) * np.sin(np.pi * (c + 0.5) / chunks))
    out *= np.sin(np.pi * np.arange(n) / n) ** 2  # smooth in/out, no attack
    return gain * out / np.max(np.abs(out))


def tok(freq=150, dur=0.16, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = freq * (1 + 0.5 * np.exp(-30 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-24 * t) * np.minimum(1, t / 0.004)
    return gain * y


def note(freq, dur=0.5, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * freq * t) + 0.18 * np.sin(2 * np.pi * freq * 3.93 * t) * np.exp(-20 * t)) * np.exp(-7 * t) * np.minimum(1, t / 0.006)
    return gain * y


def mix(length, parts):
    out = np.zeros(int(length * SR))
    for t0, sig in parts:
        i = int(t0 * SR)
        j = min(len(out), i + len(sig))
        out[i:j] += sig[: j - i]
    out *= np.minimum(1, (len(out) - np.arange(len(out))) / (0.12 * SR))  # fade-out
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
# A: glide in (0.0), stop "tok" (0.53 = frame 16), two soft notes with the label (0.87 = frame 26)
a = mix(1.5, [(0.0, soft_whoosh(0.5, 700, 0.55)), (0.53, tok(150, 0.16, 0.8)), (0.87, note(880, 0.55, 0.55)), (0.99, note(1318.5, 0.5, 0.42))])
write(os.path.join(out, "parking-start-v2a-sfx.wav"), a)
# B: very soft whoosh (0.0), arrival pop (0.70 = frame 21), one note with the text (0.93 = frame 28)
b = mix(1.3, [(0.0, soft_whoosh(0.62, 520, 0.4)), (0.70, tok(190, 0.14, 0.55)), (0.93, note(1174.7, 0.5, 0.6))])
write(os.path.join(out, "parking-start-v2b-sfx.wav"), b)
