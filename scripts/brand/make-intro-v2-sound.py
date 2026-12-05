#!/usr/bin/env python3
"""TASAN brand intro V2 — sound. The ORIGINAL Kling intro audio stays untouched (0 - 5.0 s); everything after it is built
from its own material and its own pitches so it reads as one sonic logo:
  * the original's tonal centre is G (peaks at ~392 / 740 / 988 Hz = G4, F#5, B5) -> all added tones are G-major pitches;
  * launch: the original glint shimmer (3.45-3.95 s), reversed, swells into the take-off;
  * flight: noise through a band-pass that follows the real flight speed (out/brand/intro-v2/speed.json, exported from the
    same spring as the picture), panned with the logo toward the left;
  * landing: soft low G pluck + felt thump on arrival;
  * transformation: two airy tucks (T and N folding away), then a three-note bell motif G4 - D5 - G5/B5 with a little of the
    original shimmer underneath as the symbol locks in. Short tail.
Usage: python3 scripts/brand/make-intro-v2-sound.py <kling.wav 48 kHz stereo> <speed.json> <out.wav>"""
import json
import sys
import wave

import numpy as np

SR = 48000
FPS = 30
FRAMES = 278
N = int(FRAMES / FPS * SR)
LAUNCH, ARRIVE, X0 = 156, 181, 204
rng = np.random.default_rng(7)


def t2s(frame):
    return int(frame / FPS * SR)


def read(path):
    w = wave.open(path)
    assert w.getframerate() == SR
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float64) / 32768
    return x if x.shape[1] == 2 else np.repeat(x, 2, axis=1)


def band(x, lo, hi):
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g[:, None], n=x.shape[0], axis=0)


def place(out, sig, at, gain=1.0):
    a = max(0, at)
    b = min(out.shape[0], at + sig.shape[0])
    out[a:b] += sig[: b - a] * gain


def pan(mono, p):  # p: -1 left .. +1 right (scalar or array), equal power
    th = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([mono * np.cos(th), mono * np.sin(th)], axis=1)


def bell(freq, dur, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 1.25), (2.0, 0.32, 0.7), (2.76, 0.16, 0.45), (5.4, 0.06, 0.2)]
    y = sum(a * np.sin(2 * np.pi * freq * r * t + r) * np.exp(-t / d) for r, a, d in parts)
    y *= np.minimum(1, t / 0.004)
    det = sum(a * np.sin(2 * np.pi * freq * r * 1.003 * t) * np.exp(-t / d) for r, a, d in parts[:2]) * np.minimum(1, t / 0.004)
    return np.stack([y + 0.35 * det, y * 0.9 + 0.5 * det], axis=1) * amp / 1.4


def pluck(freq, dur, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    y = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.12)) * np.exp(-t / 0.32) * np.minimum(1, t / 0.008)
    return pan(y * amp, -0.35)


def reverb(x, secs=1.1, wet=0.16):
    n = int(secs * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t / (secs / 5))[:, None]
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    L = x.shape[0] + n
    y = np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[: x.shape[0]]
    return x + wet * y


kling = read(sys.argv[1])
speed = np.array(json.load(open(sys.argv[2])), np.float64)
out = np.zeros((N, 2))
add = np.zeros((N, 2))  # everything new -> gets the shared room

# 1) original sound, untouched, with a short fade only at its very end
k = kling[: t2s(151)].copy()
fade = int(0.25 * SR)
k[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
place(out, k, 0)

# 2) launch swell: the original glint shimmer reversed, ending exactly on the take-off
sh = band(kling[int(3.45 * SR): int(3.95 * SR)], 1800, None)[::-1].copy()
sh *= np.linspace(0, 1, sh.shape[0])[:, None] ** 2
place(add, sh, t2s(LAUNCH + 1) - sh.shape[0], 2.4)

# 3) flight: speed-following band-passed air, panned with the logo
f0, f1 = t2s(LAUNCH - 2), t2s(ARRIVE + 14)
n = f1 - f0
noise = rng.standard_normal(n)
fr_idx = (np.arange(n) / SR * FPS + (LAUNCH - 2)).astype(int).clip(0, len(speed) - 1)
v = speed[fr_idx] / speed.max()
win, hop = 2048, 512
X = []
freqs = np.fft.rfftfreq(win, 1 / SR)
y = np.zeros(n + win)
wsum = np.zeros(n + win)
hw = np.hanning(win)
for i in range(0, n - win, hop):
    vv = v[i + win // 2]
    fc = 260 + 2600 * vv ** 1.2
    g = np.exp(-0.5 * (np.log(np.maximum(freqs, 20) / fc) / 0.55) ** 2)
    seg = np.fft.irfft(np.fft.rfft(noise[i:i + win] * hw) * g, win)
    y[i:i + win] += seg * hw
    wsum[i:i + win] += hw ** 2
y = y[:n] / np.maximum(wsum[:n], 1e-3)
env = v ** 0.85
env = np.convolve(env, np.ones(1200) / 1200, mode='same')
air = y * env
air /= np.abs(air).max() + 1e-9
p = np.interp(np.arange(n), [0, n * 0.25, n], [0.0, -0.45, -0.7])
place(add, pan(air, p), f0, 0.5)

# 4) landing: low G pluck (G3 + G4) and a felt thump on arrival
place(add, pluck(196.0, 0.9, 0.16), t2s(ARRIVE))
place(add, pluck(392.0, 0.7, 0.05), t2s(ARRIVE))
th = band(rng.standard_normal((int(0.09 * SR), 1)), 40, 220)[:, 0] * np.exp(-np.arange(int(0.09 * SR)) / SR / 0.025)
place(add, pan(th / np.abs(th).max(), -0.5), t2s(ARRIVE), 0.2)

# 5) transformation: T and N fold away (two airy tucks), then the bell motif as the symbol locks
for fr, pp in ((X0 + 5, -0.75), (X0 + 7, -0.55)):
    m = int(0.12 * SR)
    tk = band(rng.standard_normal((m, 1)), 2500, 9000)[:, 0] * np.sin(np.linspace(0, np.pi, m)) ** 2
    place(add, pan(tk / np.abs(tk).max(), pp), t2s(fr), 0.05)
place(add, bell(392.0, 1.4, 0.075), t2s(X0 + 12))  # A peaks meet
place(add, bell(587.33, 1.3, 0.065), t2s(X0 + 17))  # S tilts down
place(add, bell(783.99, 1.6, 0.075), t2s(X0 + 22))  # symbol locks
place(add, bell(987.77, 1.2, 0.03), t2s(X0 + 22))
sh2 = band(kling[int(3.55 * SR): int(4.15 * SR)], 3000, None)
sh2 *= np.exp(-np.arange(sh2.shape[0]) / SR / 0.22)[:, None]
place(add, sh2, t2s(X0 + 22), 0.9)

out += reverb(add)
tail = int(0.3 * SR)
out[-tail:] *= np.linspace(1, 0, tail)[:, None]
peak = np.abs(out).max()
if peak > 0.95:
    out = np.tanh(out / peak * 1.2) / np.tanh(1.2) * 0.95
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
w = wave.open(sys.argv[3], 'wb')
w.setnchannels(2)
w.setsampwidth(2)
w.setframerate(SR)
w.writeframes(pcm.tobytes())
w.close()
print('wrote', sys.argv[3], f'{N / SR:.2f}s peak {peak:.2f}')
