#!/usr/bin/env python3
"""Synthesises the sound effect for the NaturOparC parking overlay (no external samples, rights-free).
Beat sheet = src/naturoparc/overlays/ParkingStart.tsx (30 fps): whoosh 0 s, sign plop 0.27 s, brake squeak 0.53 s,
two toots 0.87 s + 1.03 s, sparkle chime + confetti pop 1.47 s. Length 2.0 s, 48 kHz stereo 16-bit WAV.
Usage: python3 scripts/naturoparc/make-parking-sfx.py out/naturoparc/overlays/parking-start-sfx.wav"""
import sys, wave
import numpy as np

SR = 48000
N = int(2.0 * SR)
rng = np.random.default_rng(7)
out = np.zeros(N)


def add(sig, t0, gain=1.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    out[i:j] += gain * sig[: j - i]


def env(n, a=0.005, d=None, curve=3.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.exp(-curve * t / (d or (n / SR)))
    return e


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for k, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[k] = acc
    return y


# 1) whoosh: filtered noise with rising then falling cutoff (0.0 - 0.5 s)
n = int(0.5 * SR)
noise = rng.standard_normal(n)
w = np.zeros(n)
chunks = 25
for c in range(chunks):
    s, e = c * n // chunks, (c + 1) * n // chunks
    fc = 300 + 2600 * np.sin(np.pi * (c + 0.5) / chunks)
    w[s:e] = lowpass(noise[s:e], fc)
w *= np.sin(np.pi * np.arange(n) / n) ** 1.5
add(w / np.max(np.abs(w)), 0.0, 0.45)

# 2) sign plop (0.27 s): sine sweep down-up bubble
n = int(0.14 * SR)
t = np.arange(n) / SR
f = 260 + 700 * (t / 0.14) ** 0.6
plop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.004, 0.09, 4)
add(plop, 0.27, 0.5)

# 3) brake squeak (0.53 s): short high gliding tone
n = int(0.16 * SR)
t = np.arange(n) / SR
f = 2200 - 900 * (t / 0.16)
sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.16) ** 1.5
add(sq, 0.53, 0.14)

# 4) two cartoon toots (0.87 s, 1.03 s): two-tone horn, slightly square
for t0, base in ((0.87, 440.0), (1.03, 494.0)):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    h = np.sign(np.sin(2 * np.pi * base * t)) * 0.5 + np.sign(np.sin(2 * np.pi * base * 1.26 * t)) * 0.5
    h = lowpass(h, 2200) * env(n, 0.006, 0.12, 2.2)
    add(h, t0, 0.38)

# 5) confetti pop + sparkle chime (1.47 s): pop then rising bell arpeggio C6 E6 G6 C7
n = int(0.06 * SR)
t = np.arange(n) / SR
pop = np.sin(2 * np.pi * (900 - 6000 * t) * t) * np.exp(-60 * t)
add(pop, 1.47, 0.6)
for k, fr in enumerate((1046.5, 1318.5, 1568.0, 2093.0)):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    bell = (np.sin(2 * np.pi * fr * t) + 0.35 * np.sin(2 * np.pi * fr * 2.76 * t)) * np.exp(-6 * t)
    add(bell * env(n, 0.003, 0.5, 1.0), 1.47 + 0.07 * k, 0.28)

# gentle fade-out, normalise to -3 dBFS
out *= np.minimum(1, (N - np.arange(N)) / (0.15 * SR))
out *= 0.708 / np.max(np.abs(out))
pcm = (out * 32767).astype("<i2")
stereo = np.repeat(pcm[:, None], 2, axis=1)
with wave.open(sys.argv[1], "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(stereo.tobytes())
print("written", sys.argv[1], round(N / SR, 2), "s")
