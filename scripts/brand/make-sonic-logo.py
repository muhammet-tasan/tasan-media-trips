#!/usr/bin/env python3
"""TASAN sonic logo — fully synthesised (numpy only, no samples => no licensing questions).

Two variants, both locked to the Frost V2 animation timeline (src/brand/TasanLogoFrostV2.tsx, 30 fps):
  A  "Crystal"  — five glass-bell notes (one per letter, rising A-major add9 arpeggio, panned left->right),
                  airy riser during the build, high glint at the light sweep, soft down-whoosh during the move
                  to the corner, glass tap on landing.
  B  "Warm"     — calmer and lower: slow sub swell, one detuned singing-glass chord, a single glint, a very soft
                  whoosh and a warm tap + tiny crystal tick on landing. Fewer events, more premium.

Usage:  python3 scripts/brand/make-sonic-logo.py          -> public/brand/audio/logo/tasan-sonic-{A,B}.wav (48 kHz stereo, 16 bit)
        python3 scripts/brand/make-sonic-logo.py --report  additionally prints peak/RMS/onsets for checking.
Keep the TIMING block in sync with the constants at the top of TasanLogoFrostV2.tsx.
"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 48000
FPS = 30
DUR = 3.0  # seconds incl. tail

# --- TIMING (frames @30 fps) — mirror of TasanLogoFrostV2.tsx -------------------------------------------------------
LETTER_START = 2      # first letter starts forming
LETTER_STAGGER = 3
LETTER_DUR = 18
SWEEP_START = 24
SWEEP_END = 46
MOVE_START = 40
MOVE_END = 70
T = lambda f: f / FPS
LETTER_ON = [T(LETTER_START + LETTER_STAGGER * i + 8) for i in range(5)]  # bell lands when the wipe is ~half way
GLINT = T(32)
MOVE0, MOVE1 = T(MOVE_START), T(MOVE_END)
LAND = T(MOVE_END)

rng = np.random.default_rng(7)  # deterministic render
N = int(SR * DUR)
t = np.arange(N) / SR


def env_ad(t0, atk, dec, length=None):
    """Exponential decay envelope starting at t0 with a short linear attack."""
    e = np.zeros(N)
    i0 = int(t0 * SR)
    n = N - i0 if length is None else min(int(length * SR), N - i0)
    tt = np.arange(n) / SR
    a = np.minimum(tt / max(atk, 1e-4), 1.0)
    e[i0:i0 + n] = a * np.exp(-tt / dec)
    return e


def bell(freq, t0, dec, gain=1.0, partials=None, detune=0.0):
    """Glass/bell tone: inharmonic partials with shorter decay for the upper ones."""
    partials = partials or [(1.0, 1.0, 1.0), (2.76, 0.32, 0.55), (5.40, 0.14, 0.33), (8.93, 0.06, 0.2)]
    out = np.zeros(N)
    for ratio, amp, dshare in partials:
        f = freq * ratio * (1 + detune * (rng.random() - 0.5))
        out += amp * np.sin(2 * np.pi * f * t + rng.random() * 6.28) * env_ad(t0, 0.003, dec * dshare)
    return out * gain


def noise_filtered(t0, t1, f_start, f_end, q=3.0, gain=1.0, curve=1.0):
    """Band-passed noise with a sweeping centre frequency (state-variable filter), smooth in/out envelope."""
    i0, i1 = int(t0 * SR), min(int(t1 * SR), N)
    n = i1 - i0
    x = rng.standard_normal(n)
    pos = (np.arange(n) / n) ** curve
    fc = np.exp(np.log(f_start) + (np.log(f_end) - np.log(f_start)) * pos)
    f = 2 * np.sin(np.pi * np.minimum(fc, SR * 0.45) / SR)
    low = band = 0.0
    y = np.zeros(n)
    damp = 1.0 / q
    for k in range(n):
        low += f[k] * band
        high = x[k] - low - damp * band
        band += f[k] * high
        y[k] = band
    w = np.sin(np.pi * np.arange(n) / n) ** 2  # raised-sine window = swell in / swell out
    out = np.zeros(N)
    out[i0:i1] = y * w
    return out * gain / (np.max(np.abs(y)) + 1e-9)


def reverb(x, tail=1.1, wet=0.22):
    n = int(SR * tail)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * tail / 5.5))
    ir *= np.linspace(0.0, 1.0, n) ** 0.15 * 1.0  # fast, soft pre-onset
    ir /= np.sqrt(np.sum(ir ** 2))
    y = np.fft.irfft(np.fft.rfft(x, N + n) * np.fft.rfft(ir, N + n))[:N]
    return x * (1 - wet) + y * wet * 2.0


def stereo(mono, pan):  # pan -1..1, constant power
    a = (pan + 1) * np.pi / 4
    return np.stack([mono * np.cos(a), mono * np.sin(a)])


def highpass(x, fc=60):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    prev_x = prev_y = 0.0
    for i, v in enumerate(x):
        prev_y = a * (prev_y + v - prev_x)
        prev_x = v
        y[i] = prev_y
    return y


def master(L, R, peak_db=-4.0):
    fade = np.ones(N)
    fn = int(0.35 * SR)
    fade[-fn:] = np.linspace(1, 0, fn) ** 2
    fade[:int(0.004 * SR)] = np.linspace(0, 1, int(0.004 * SR))
    out = np.stack([L, R]) * fade
    out /= np.max(np.abs(out)) + 1e-9
    return out * 10 ** (peak_db / 20)


def variant_a():
    notes = [440.0, 659.25, 880.0, 1108.73, 1318.51]  # A4 E5 A5 C#6 E6
    pans = [-0.6, -0.3, 0.0, 0.3, 0.6]
    L = np.zeros(N); R = np.zeros(N)
    # airy riser while the letters form
    riser = noise_filtered(0.0, T(LETTER_START + 4 * LETTER_STAGGER + LETTER_DUR), 500, 4200, q=2.2, gain=0.20, curve=1.6)
    for ch, p in ((L, -0.2), (R, 0.2)):
        ch += riser * (0.5 + 0.5 * (1 - abs(p)))
    for f, on, p in zip(notes, LETTER_ON, pans):
        s = stereo(bell(f, on, 0.9, 0.34), p)
        L += s[0]; R += s[1]
    # sub warmth under the first note
    sub = np.sin(2 * np.pi * 110 * t) * env_ad(T(LETTER_START), 0.12, 0.9) * 0.16
    L += sub; R += sub
    # glint at the light sweep: high ping + two sparkles
    g = bell(2637.0, GLINT, 1.3, 0.26) + bell(3520.0, GLINT + 0.07, 0.7, 0.1) + bell(4186.0, GLINT + 0.14, 0.5, 0.06)
    s = stereo(g, 0.15); L += s[0]; R += s[1]
    # down-whoosh while it travels into the corner
    wh = noise_filtered(MOVE0, MOVE1 + 0.1, 3800, 500, q=2.6, gain=0.26, curve=0.9)
    s = stereo(wh, -0.5); L += s[0] * 1.0; R += s[1] * 0.45
    # landing: soft glass tap (pitch-dropping sine) + tiny glint
    tap = np.sin(2 * np.pi * (220 + 160 * np.exp(-(t - LAND) / 0.03)) * (t - LAND)) * env_ad(LAND, 0.002, 0.11) * 0.42
    tap += bell(1760.0, LAND, 0.35, 0.16)
    s = stereo(tap, -0.5); L += s[0]; R += s[1]
    L = reverb(L, 1.1, 0.24); R = reverb(R, 1.2, 0.24)
    return master(highpass(L), highpass(R))


def variant_b():
    L = np.zeros(N); R = np.zeros(N)
    # slow sub swell A2 + E3 that blooms during the build and releases with the move
    sw = env_ad(0.0, 1.0, 0.8, length=2.2)
    pad = (np.sin(2 * np.pi * 110 * t) * 0.5 + np.sin(2 * np.pi * 164.81 * t) * 0.28 + np.sin(2 * np.pi * 220 * t) * 0.14) * sw
    L += pad * 0.42; R += pad * 0.42
    # singing glass: detuned A4 + E5 + C#6, beating gently
    for f, d, gn in ((440.0, 0.0, 0.26), (441.6, 0.0, 0.2), (659.25, 0.0, 0.18), (1108.73, 0.0, 0.1)):
        s = np.sin(2 * np.pi * f * t) * env_ad(LETTER_ON[0], 0.12, 1.15) * gn
        L += s; R += s
    # one glint at the sweep
    s = stereo(bell(1760.0, GLINT, 1.5, 0.22) + bell(2637.0, GLINT + 0.03, 0.9, 0.08), 0.1); L += s[0]; R += s[1]
    # very soft whoosh
    wh = noise_filtered(MOVE0, MOVE1 + 0.12, 2200, 380, q=1.6, gain=0.15, curve=0.9)
    L += wh * 0.9; R += wh * 0.6
    # warm landing tap + crystal tick
    tap = np.sin(2 * np.pi * (146.8 + 90 * np.exp(-(t - LAND) / 0.04)) * (t - LAND)) * env_ad(LAND, 0.003, 0.16) * 0.5
    tick = bell(3520.0, LAND + 0.012, 0.28, 0.1)
    L += tap + tick * 0.8; R += tap + tick * 1.0
    L = reverb(L, 1.3, 0.3); R = reverb(R, 1.4, 0.3)
    return master(highpass(L, 45), highpass(R, 45))


def write(path: Path, a):
    pcm = (np.clip(a, -1, 1).T * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == '__main__':
    out_dir = Path(__file__).resolve().parents[2] / 'public' / 'brand' / 'audio' / 'logo'
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, fn in (('A', variant_a), ('B', variant_b)):
        a = fn()
        write(out_dir / f'tasan-sonic-{name}.wav', a)
        if '--report' in sys.argv:
            rms = 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
            print(name, 'peak dBFS', round(20 * np.log10(np.max(np.abs(a))), 2), 'rms dBFS', round(rms, 1), 'dur', DUR)
        print('wrote', out_dir / f'tasan-sonic-{name}.wav')
