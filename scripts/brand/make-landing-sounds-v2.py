#!/usr/bin/env python3
"""TASAN brand intro - three landing sounds built from scratch, each with a DIFFERENT sound source and synthesis method
(not one recipe with other frequencies/envelopes). Full composition length (200 frames @30), sample-accurate on the
arrival f148.6, separate stems so they are never masked/attenuated by the bed's level envelope (that was why earlier
landing sounds were inaudible: mixed into the bed at about -37 dB RMS, the same level as the decaying chord).

  organic     MODAL synthesis: a small wooden body (8 inharmonic plate modes 1 : 2.32 : 4.25 : 6.63 ...) struck by a
              felt-filtered noise exciter + GRANULAR rustle (~120 sparse band-passed noise grains, like fabric/leaves
              settling). No tonal chord, no reverb. Dry, close, short (~0.6 s).
  cinematic   CONVOLUTION space: a deep pitch-dropping sub boom (65 -> 38 Hz) and a soft noise impact, convolved with a
              synthetic stereo hall impulse response (decorrelated L/R, RT60 ~2.8 s, darkening over time) + a REVERSED
              reverb swell that leads 0.35 s into the arrival. Wide, low, long (~2.5 s).
  futuristic  FM synthesis: inharmonic FM bell (carrier G5 784 Hz, modulator ratio 1.41, index 6 -> 0) + a 140 ms FM
              glide (pitch 2.4 kHz -> 784 Hz) + RING-MODULATED shimmer, with a stereo ping-pong DELAY (3 taps, 165 ms).
              Bright, synthetic, spatial echoes (~1.4 s).
Usage: python3 scripts/brand/make-landing-sounds-v2.py <out dir>"""
import sys
import wave
from pathlib import Path

import numpy as np

SR, FPS, FRAMES = 48000, 30, 200
N = int(round(FRAMES / FPS * SR))
LAND = 148.6 / FPS
PEAK = 10 ** (-16 / 20)  # each stem peaks at -16 dBFS: clearly audible, below the original's -8.5 dBFS peak
rng = np.random.default_rng(23)


def lp(x, fc, order=2):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / fc) ** (2 * order)), n=len(x))


def bp(x, fc, q):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) * np.exp(-0.5 * (np.log(np.maximum(f, 1) / fc) * q) ** 2), n=len(x))


def place(st, lead):
    out = np.zeros((N, 2))
    a = int(round((LAND - lead) * SR))
    n = min(len(st), N - a)
    out[a:a + n] = st[:n]
    k = int(0.05 * SR)  # tail fade so nothing is cut
    out[a + n - k:a + n] *= np.linspace(1, 0, k)[:, None]
    return out / np.abs(out).max() * PEAK


def organic():
    T = int(0.9 * SR)
    t = np.arange(T) / SR
    exc = lp(rng.standard_normal(T), 1200) * np.exp(-t / 0.004)  # felt contact, ~4 ms
    y = np.zeros(T)
    f0 = 182.0
    for ratio, amp, dec in ((1, 1, .22), (2.32, .6, .12), (4.25, .35, .07), (6.63, .22, .05), (9.6, .12, .03),
                            (13.1, .07, .02), (1.52, .3, .16), (3.1, .2, .09)):
        # each mode = 2-pole resonator driven by the exciter (modal synthesis), implemented as convolution with its IR
        ir = np.sin(2 * np.pi * f0 * ratio * t) * np.exp(-t / dec)
        y += amp * np.convolve(exc, ir)[:T]
    y /= np.abs(y).max()
    gr = np.zeros(T)  # granular rustle
    for _ in range(120):
        p = int(abs(rng.normal(0.05, 0.12)) * SR)
        L = int(rng.uniform(0.006, 0.02) * SR)
        if p + L < T:
            g = bp(rng.standard_normal(L), rng.uniform(1800, 5000), 2.5) * np.hanning(L) * rng.uniform(0.2, 1)
            gr[p:p + L] += g * np.exp(-p / SR / 0.15)
    gr /= np.abs(gr).max() + 1e-9
    m = 0.85 * y + 0.35 * gr
    st = np.stack([m, np.roll(m, int(0.0008 * SR))], axis=1)  # tiny width only, close and dry
    return place(st, 0.0)


def cinematic():
    lead, T = 0.35, int(3.0 * SR)
    t = np.arange(T) / SR
    ti = t - lead
    on = ti >= 0
    tt = np.maximum(0, ti)
    boom = np.sin(2 * np.pi * np.cumsum(38 + 27 * np.exp(-tt / 0.15)) / SR) * np.minimum(1, tt / 0.03) ** 2 * np.exp(-tt / 0.7) * on
    hit = lp(rng.standard_normal(T), 700) * np.exp(-tt / 0.05) * on
    dry = boom + 0.4 * hit / np.abs(hit).max()
    # synthetic hall IR: decorrelated stereo noise, RT60 ~2.8 s, high frequencies decaying faster
    Ti = int(2.8 * SR)
    ti_ir = np.arange(Ti) / SR
    irs = []
    for _ in range(2):
        n = rng.standard_normal(Ti)
        irs.append(0.6 * lp(n, 2500) * np.exp(-ti_ir / 0.25) + lp(n, 600) * np.exp(-ti_ir / 0.42))
    wet = [np.convolve(dry, ir)[:T] for ir in irs]
    wet = [w / np.abs(w).max() for w in wet]
    # reversed reverb swell into the arrival: reverse of the impact's own reverb, ending exactly on the arrival
    sw_n = int(lead * SR)
    swell = np.convolve(hit[int(lead * SR):int(lead * SR) + int(0.05 * SR)], irs[0][:sw_n])[:sw_n][::-1]
    swell = swell / (np.abs(swell).max() + 1e-9) * np.linspace(0, 1, sw_n) ** 2
    L = 0.8 * dry / np.abs(dry).max() + 0.7 * wet[0]
    R = 0.8 * dry / np.abs(dry).max() + 0.7 * wet[1]
    L[:sw_n] += 0.35 * swell
    R[:sw_n] += 0.35 * swell
    return place(np.stack([lp(L, 3000), lp(R, 3000)], axis=1), lead)


def futuristic():
    T = int(1.6 * SR)
    t = np.arange(T) / SR
    fc, ratio = 784.0, 1.41
    idx = 6 * np.exp(-t / 0.18)
    bell = np.sin(2 * np.pi * fc * t + idx * np.sin(2 * np.pi * fc * ratio * t)) * np.minimum(1, t / 0.002) * np.exp(-t / 0.45)
    gl_f = 784 + 1600 * np.clip(1 - t / 0.14, 0, 1) ** 2
    glide = np.sin(2 * np.pi * np.cumsum(gl_f) / SR + 2 * np.sin(2 * np.pi * 220 * t)) * np.exp(-t / 0.06)
    ring = np.sin(2 * np.pi * 2349 * t) * np.sin(2 * np.pi * 37 * t) * np.exp(-t / 0.3) * np.minimum(1, t / 0.02)
    m = bell + 0.45 * glide + 0.18 * ring
    m /= np.abs(m).max()
    d = int(0.165 * SR)  # ping-pong delay
    L, R = m.copy(), np.zeros(T)
    for k, g in ((1, .45), (2, .25), (3, .13)):
        tgt = R if k % 2 else L
        tgt[k * d:] += g * lp(m, 4000 - 900 * k)[:T - k * d]
    return place(np.stack([L, R], axis=1), 0.0)


def write(path, x):
    w = wave.open(str(path), 'wb')
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    w.close()


out = Path(sys.argv[1])
for name, fn in (('organic', organic), ('cinematic', cinematic), ('futuristic', futuristic)):
    s = fn()
    write(out / f'tasan-landing2-{name}.wav', s)
    nz = np.where(np.abs(s).max(axis=1) > 1e-4)[0]
    r = np.sqrt((s[int(LAND * SR):int((LAND + 0.3) * SR)] ** 2).mean())
    spec = np.abs(np.fft.rfft(s[int(LAND * SR):int((LAND + 0.5) * SR)].mean(axis=1)))
    f = np.fft.rfftfreq(int(0.5 * SR), 1 / SR)
    cen = (spec * f).sum() / spec.sum()
    print(f'{name}: f{nz[0] / SR * FPS:.1f}-f{nz[-1] / SR * FPS:.1f}, peak -16 dBFS, RMS 0.3 s after arrival {20 * np.log10(r):.1f} dB, spectral centroid {cen:.0f} Hz, L/R corr {np.corrcoef(s[:, 0], s[:, 1])[0, 1]:.2f}')
