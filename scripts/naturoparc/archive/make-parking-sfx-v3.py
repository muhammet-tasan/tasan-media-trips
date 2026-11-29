#!/usr/bin/env python3
"""TASAN Comic sound character V3 (provisional): short, soft-but-characterful cartoon foley, synthesised (rights-free).
Blocks: bwoop (pitch-gliding sine), boing (spring), whoosh (low-passed noise), puff (soft noise burst), marimba note,
wood tok, flap (band-passed noise burst), chirp (gliding sine with vibrato), zip (rising glide).
Rules: <= 2.5 s, peak -12 dBFS, no square/saw waves, no horns, nothing above ~3 kHz except the quiet chirps.
Timing = frames of the animations at 30 fps (ParkingStartV3A.tsx / ParkingStartV3B.tsx).
Usage: python3 scripts/naturoparc/make-parking-sfx-v3.py <outdir>  ->  parking-start-v3a-sfx.wav, parking-start-v3b-sfx.wav"""
import os
import sys
import wave

import numpy as np

SR = 48000
FPS = 30
PEAK = 10 ** (-12 / 20)
rng = np.random.default_rng(23)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for k, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[k] = acc
    return y


def env(n, attack=0.004, decay=8.0):
    t = np.arange(n) / SR
    return np.minimum(1, t / attack) * np.exp(-decay * t)


def glide(f0, f1, dur, harm=0.2, attack=0.01, shape=1.0, gain=1.0, fade=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur) ** shape
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) + harm * np.sin(2 * ph)
    e = np.minimum(1, t / attack) * (np.sin(np.pi * t / dur) ** 0.7 if fade else 1)
    return gain * y * e


def whoosh(dur, fc=900, gain=1.0):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    k = 16
    for c in range(k):
        s, e = c * n // k, (c + 1) * n // k
        out[s:e] = lowpass(noise[s:e], 200 + (fc - 200) * np.sin(np.pi * (c + 0.5) / k))
    out *= np.sin(np.pi * np.arange(n) / n) ** 2
    return gain * out / np.max(np.abs(out))


def puff(dur=0.13, fc=1200, gain=1.0):
    n = int(dur * SR)
    y = lowpass(rng.standard_normal(n), fc) * np.sin(np.pi * np.arange(n) / n) ** 1.5
    return gain * y / np.max(np.abs(y))


def boing(f0=200, dur=0.55, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.5 * np.exp(-4.5 * t) * np.cos(2 * np.pi * 7.5 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, 6.0)
    return gain * y


def tok(f=150, dur=0.16, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    ff = f * (1 + 0.5 * np.exp(-30 * t))
    return gain * np.sin(2 * np.pi * np.cumsum(ff) / SR) * env(n, 0.003, 26)


def wood(f=620, dur=0.12, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.4 * t)) * env(n, 0.001, 45)
    return gain * y


def note(f, dur=0.3, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) + 0.16 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-20 * t)) * env(n, 0.004, 11)
    return gain * y


def flap(gain=1.0):
    n = int(0.06 * SR)
    x = rng.standard_normal(n)
    y = (lowpass(x, 2600) - lowpass(x, 700)) * np.sin(np.pi * np.arange(n) / n)
    return gain * y / np.max(np.abs(y))


def chirp(f0, f1, dur=0.11, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur) + 60 * np.sin(2 * np.pi * 28 * t)
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.8


def mix(length, parts):
    out = np.zeros(int(length * SR))
    for frame, sig in parts:
        i = int(frame / FPS * SR)
        j = min(len(out), i + len(sig))
        if i < len(out):
            out[i:j] += sig[: j - i]
    out *= np.minimum(1, (len(out) - np.arange(len(out))) / (0.1 * SR))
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

# ---- A: car ---------------------------------------------------------------------------------------------------
penta = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0]
parts = [
    (0, whoosh(0.55, 1000, 0.55)),
    (0, glide(110, 250, 0.4, 0.3, 0.02, 0.6, 0.5)),  # engine "bwoop" on zoom-in
]
for fr in (7, 10, 13, 16):
    parts.append((fr, puff(0.13, 1100, 0.22)))  # dust puffs
parts += [(18, tok(150, 0.16, 0.75)), (18, boing(210, 0.55, 0.45))]  # stop + suspension rebound
parts.append((36, wood(1800, 0.04, 0.12)))  # blink tick
for i, ch in enumerate("Los geht's!"):
    if ch in " '":
        continue
    parts.append((24 + 1.5 * i, note(penta[i], 0.28, 0.32)))  # letters pop, rising pentatonic
parts += [(34, note(2093.0, 0.4, 0.14))]
parts += [(53, glide(260, 160, 0.12, 0.2, 0.01, 1.0, 0.3)), (55, glide(220, 900, 0.3, 0.25, 0.01, 1.4, 0.4)), (55, whoosh(0.35, 1100, 0.4))]
write(os.path.join(out, "parking-start-v3a-sfx.wav"), mix(2.3, parts))

# ---- B: signpost + bird ----------------------------------------------------------------------------------------
parts = [(0, glide(820, 260, 0.3, 0.15, 0.02, 0.8, 0.22)), (0, whoosh(0.3, 800, 0.25))]  # falling sign
parts += [(9, tok(95, 0.3, 0.85)), (9, puff(0.2, 700, 0.3)), (9.5, boing(150, 0.55, 0.3))]  # impact
parts += [(15, wood(560, 0.12, 0.22)), (22, wood(470, 0.12, 0.16)), (29, wood(420, 0.1, 0.1))]  # plank swings
for fr in np.arange(14, 34, 3.3):
    parts.append((fr, flap(0.16)))  # wing flaps in flight
parts += [(34, tok(210, 0.12, 0.3)), (34, wood(700, 0.1, 0.25)), (35, wood(430, 0.12, 0.16))]  # landing jolts post/plank
parts += [(38, chirp(1500, 2200, 0.11, 0.22)), (41, chirp(1700, 2300, 0.09, 0.18)), (44, chirp(1450, 2100, 0.12, 0.2))]
for fr in np.arange(57, 69, 3.0):
    parts.append((fr, flap(0.14)))  # take-off flaps
parts += [(58, glide(420, 140, 0.25, 0.2, 0.01, 0.8, 0.25)), (58, puff(0.22, 700, 0.3))]  # sign sinks "poof"
write(os.path.join(out, "parking-start-v3b-sfx.wav"), mix(2.5, parts))
