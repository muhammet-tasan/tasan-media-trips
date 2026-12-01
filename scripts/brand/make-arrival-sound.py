#!/usr/bin/env python3
"""TASAN brand intro — subtle sound additions for arrival + signature finish, derived ONLY from the original intro sound.
The original file is never changed; it keeps playing as is. Two stems, full composition length, sample-accurate:
  landing  = a softened echo of the original's strongest accent (3.600 s: onset of the high-band glint + its decay,
             low-passed, quieter), its onset placed exactly on the arrival frame
  finish   = the original's own tonal tail (G around 390 Hz + low body, 4.0–5.0 s), faded in softly at the T/N gather peak
             and faded out so it has died away when the watermark is completely still
No new material, no whoosh, no impact. Levels stay below the original.
Usage: python3 scripts/brand/make-arrival-sound.py <original.wav (48 kHz stereo, extracted from the Kling mp4)> <out dir>
       (extract: npx remotion ffmpeg -i public/brand/videos/kling_20260911_VIDEO_Edit__Vide_5980_0.mp4 -vn -ac 2 -ar 48000 -c:a pcm_s16le orig.wav)"""
import sys
import wave
from pathlib import Path

import numpy as np

SR, FPS = 48000, 30
FRAMES = 225  # composition length
ARRIVAL = 148.6  # flugStart 115 + 0.8 · flugDauer 42
TN_GATHER = 165.6  # T/N gather peak (arrival + 8 + 0.3 · 30)
STILL = 191  # watermark exactly still
ACCENT_S = 3.600  # strongest accent of the original (high band onset)


def read(path):
    w = wave.open(str(path))
    assert w.getframerate() == SR
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float64) / 32768


def write(path, x):
    w = wave.open(str(path), 'wb')
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()


def lowpass(x, fc):
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    return np.fft.irfft(X * (1 / np.sqrt(1 + (f / fc) ** 4))[:, None], n=x.shape[0], axis=0)


def fade(x, fin, fout):
    x = x.copy()
    n_in, n_out = int(fin * SR), int(fout * SR)
    if n_in:
        x[:n_in] *= np.sin(np.linspace(0, np.pi / 2, n_in))[:, None] ** 2
    if n_out:
        x[-n_out:] *= np.cos(np.linspace(0, np.pi / 2, n_out))[:, None] ** 2
    return x


def place(n_total, sig, at_s):
    out = np.zeros((n_total, 2))
    a = int(round(at_s * SR))
    b = min(n_total, a + sig.shape[0])
    out[a:b] = sig[: b - a]
    return out


orig = read(sys.argv[1])
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
N = int(FRAMES / FPS * SR)

# landing: 30 ms before the accent onset .. +0.9 s, softened (low-pass 5 kHz), -10 dB at the default volume, onset exactly on the arrival frame
pre = 0.03
seg = orig[int((ACCENT_S - pre) * SR): int((ACCENT_S + 0.9) * SR)]
seg = fade(lowpass(seg, 5000), 0.01, 0.45) * 10 ** (-4 / 20)  # Studio volume 0.5 (default) -> -10 dB
landing = place(N, seg, ARRIVAL / FPS - pre)

# finish: the original's tonal tail 4.0–5.0 s, fade in 0.25 s from the T/N gather peak, out by the still frame, -8 dB at the default volume
seg = orig[int(4.0 * SR): int(5.0 * SR)]
length = (STILL - TN_GATHER) / FPS + 0.35
seg = seg[: int(length * SR)]
seg = fade(lowpass(seg, 6000), 0.25, 0.55) * 10 ** (-2 / 20)  # Studio volume 0.5 (default) -> -8 dB
finish = place(N, seg, TN_GATHER / FPS)

write(out / 'tasan-arrival-landing.wav', landing)
write(out / 'tasan-arrival-finish.wav', finish)
for name, x in (('landing', landing), ('finish', finish)):
    nz = np.where(np.abs(x).max(axis=1) > 1e-4)[0]
    print(f'{name}: {nz[0] / SR:.3f}–{nz[-1] / SR:.3f} s (f{nz[0] / SR * FPS:.1f}–f{nz[-1] / SR * FPS:.1f}), peak {np.abs(x).max():.3f}')
print(f'original peak {np.abs(orig).max():.3f}')
