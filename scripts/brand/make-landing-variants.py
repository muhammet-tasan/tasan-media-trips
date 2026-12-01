#!/usr/bin/env python3
"""TASAN brand intro — three self-made landing sounds (no material from the original; only its key, G, is shared).
Full composition length (225 frames @30), sample-accurate: the main event sits on the arrival frame 148.6, a short
lead-in supports the deceleration before it. Levels comparable to the previous landing stem (Studio volume 0.5).
  A  Soft Cinematic Impact — felt low thump (pitch drop 88 → 52 Hz), soft noise body, short sub tail; slow attack, no click
  B  Warm Tonal Accent     — soft felt mallet on G2 + G3 + D4 (fifth), warm, low-passed, ~1.3 s decay
  C  Soft Air & Settle     — filtered air that slows down (band 1.4 kHz → 280 Hz) into a very gentle low settle
Usage: python3 scripts/brand/make-landing-variants.py <out dir>"""
import sys
import wave
from pathlib import Path

import numpy as np

SR, FPS, FRAMES = 48000, 30, 225
ARRIVAL = 148.6 / FPS
N = int(FRAMES / FPS * SR)
rng = np.random.default_rng(11)


def write(path, x):
    w = wave.open(str(path), 'wb')
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()


def lp(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), n=len(x))


def env(t, attack, decay):
    return np.minimum(1, t / attack) ** 2 * np.exp(-np.maximum(0, t - attack) / decay)


def stereo(mono, width=0.15):
    d = int(0.004 * SR)
    r = np.concatenate([np.zeros(d), mono[:-d]])
    return np.stack([mono, (1 - width) * mono + width * r], axis=1)


def place(sig, at_s):
    out = np.zeros((N, 2))
    a = int(round(at_s * SR))
    out[a:a + len(sig)] = sig[: N - a]
    return out


def fade_tail(x, secs=0.05):
    n = int(secs * SR)
    x[-n:] *= np.linspace(1, 0, n)[:, None] if x.ndim == 2 else np.linspace(1, 0, n)
    return x


def variant_a():
    lead = 0.22
    T = int((lead + 1.2) * SR)
    t = np.arange(T) / SR
    ti = t - lead  # time relative to the arrival
    # felt thump: pitch drops 88 -> 52 Hz, 12 ms attack, ~0.35 s decay
    f = 52 + 36 * np.exp(-np.maximum(0, ti) / 0.08)
    ph = 2 * np.pi * np.cumsum(f) / SR
    thump = np.sin(ph) * env(np.maximum(0, ti), 0.012, 0.35) * (ti >= 0)
    # soft noise body (low-passed 260 Hz) and a short lead-in swell
    body = lp(rng.standard_normal(T), 260) * env(np.maximum(0, ti), 0.015, 0.09) * (ti >= 0)
    swell = lp(rng.standard_normal(T), 420) * np.clip(1 + ti / lead, 0, 1) ** 3 * (ti < 0)
    y = 0.9 * thump + 0.45 * body / (np.abs(body).max() + 1e-9) + 0.12 * swell / (np.abs(swell).max() + 1e-9)
    return fade_tail(stereo(y / np.abs(y).max())) * 0.13, lead


def variant_b():
    T = int(1.8 * SR)
    t = np.arange(T) / SR
    y = np.zeros(T)
    for freq, amp, dec in ((98.0, 1.0, 1.1), (196.0, 0.55, 0.8), (293.66, 0.32, 0.6), (392.0, 0.12, 0.45)):
        partial = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 1.003 * t + 1.1)  # gentle detune = warmth
        y += amp * partial * env(t, 0.018, dec)
    # felt mallet contact: very short, low-passed noise, quiet
    y += 0.25 * lp(rng.standard_normal(T), 900) * env(t, 0.004, 0.025)
    y = lp(y, 1800)
    return fade_tail(stereo(y / np.abs(y).max(), 0.25)) * 0.146, 0.0


def variant_c():
    lead = 0.42
    T = int((lead + 0.9) * SR)
    t = np.arange(T) / SR
    ti = t - lead
    # air that slows down: STFT band-pass whose centre falls 1400 -> 280 Hz, amplitude swells into the arrival, then decays
    noise = rng.standard_normal(T)
    win, hop = 2048, 512
    freqs = np.fft.rfftfreq(win, 1 / SR)
    hw = np.hanning(win)
    air = np.zeros(T + win)
    norm = np.zeros(T + win)
    for i in range(0, T - win, hop):
        tc = (i + win / 2) / SR - lead
        fc = 280 + 1120 * np.clip(-tc / lead, 0, 1) ** 1.5
        g = np.exp(-0.5 * (np.log(np.maximum(freqs, 20) / fc) / 0.45) ** 2)
        air[i:i + win] += np.fft.irfft(np.fft.rfft(noise[i:i + win] * hw) * g, win) * hw
        norm[i:i + win] += hw ** 2
    air = air[:T] / np.maximum(norm[:T], 1e-3)
    a_env = np.where(ti < 0, np.clip(1 + ti / lead, 0, 1) ** 2, np.exp(-ti / 0.22))
    air = air / (np.abs(air).max() + 1e-9) * a_env
    # very gentle low settle on the arrival
    settle = np.sin(2 * np.pi * 61 * np.maximum(0, ti)) * env(np.maximum(0, ti), 0.03, 0.18) * (ti >= 0)
    y = 0.55 * air + 0.7 * settle
    return fade_tail(stereo(y / np.abs(y).max(), 0.35)) * 0.149, lead


out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
for name, fn in (('A', variant_a), ('B', variant_b), ('C', variant_c)):
    sig, lead = fn()
    stem = place(sig, ARRIVAL - lead)
    write(out / f'tasan-landing-{name}.wav', stem)
    nz = np.where(np.abs(stem).max(axis=1) > 1e-4)[0]
    rms = np.sqrt((stem[int(ARRIVAL * SR):int((ARRIVAL + 0.4) * SR)] ** 2).mean())
    print(f'{name}: {nz[0] / SR * FPS:.1f}–{nz[-1] / SR * FPS:.1f} f, main event f148.6, peak {np.abs(stem).max():.3f}, RMS(0.4 s after arrival) {20 * np.log10(rms):.1f} dB')
