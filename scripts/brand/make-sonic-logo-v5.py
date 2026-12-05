#!/usr/bin/env python3
"""TASAN sonic logo v5 — a short cinematic composition (fully synthesised with numpy, no samples => no licensing questions).

Locked to the crystal choreography (src/brand/TasanCrystalV5.tsx, constants CRY5, 30 fps). One harmonic story in D major over a
D pedal: every letter ADDS a voice to the chord stack (D5 -> A3 D4 F#4 -> +B4 -> +E5 -> +A5), the full logo resolves with a
cadence + impact, the flight is a soft pass-by, the landing leaves a quiet Dadd9 shimmer.

  0.00 s  one A forms          deep pedal D (D2/A2), ensemble strings enter very softly
  0.47 s  A splits             chord opens: D major (A3 D4 F#4), stereo width, reverse-reverb air
  0.67 s  S    / 0.87 T / 0.97 N   B4, E5, A5 join (D6/9 stack), swell rises
  1.40 s  full logo            REVERSE REVERB swell -> impact (sub + modal timpani + low swell), cadence to open D
  1.87-3.0 flight              soft layered whoosh (body + air), pass-by arc, pan centre -> left
  3.00 s  landing              warm low thump, Dadd9 shimmer (E5 A5 D6) in a long hall

  A "Epic"        strings + low brass swell + timpani + big hall; the impact is clearly the peak
  B "Atmospheric" choir-formant pad + airy strings + soft sub heartbeat; elegant, spacious, no hard percussion

Techniques: ensemble oscillators (8 detuned voices, delayed vibrato, additive saw with a moving lowpass), vowel formants for the
choir, modal membrane synthesis for the drum, reverse-reverb build-up, multi-band decorrelated hall, bus glue (tanh), dynamic
contour for the sustained layers.  NOTE: auditioned numerically only (levels, onsets, spectrogram) — final judgement by ear.

Usage: python3 scripts/brand/make-sonic-logo-v5.py [--report] -> public/brand/audio/logo/tasan-cry2-{A,B}.wav (48 kHz stereo 16 bit)
Keep the TIMING block in sync with CRY in TasanCrystal3D.tsx.
"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 48000
FPS = 30
F = lambda fr: fr / FPS
# --- TIMING (seconds, from CRY frames) -----------------------------------------------------------------------------
A_IN = F(0)
SPLIT = F(14)
T_S, T_T, T_N = F(20), F(26), F(29)
ACCENT = F(42)
FL0, FL1 = F(56), F(90)
LAND = F(88)  # arrival of the (now overshoot-free) flight

N2 = lambda semis, base=440.0: base * 2 ** (semis / 12)
D2, A2, D3, A3, D4, Fs4, B4, E5, A5, D6 = 73.42, 110.0, 146.83, 220.0, 293.66, 369.99, 493.88, 659.26, 880.0, 1174.66
rng = np.random.default_rng(21)


def tgrid(dur):
    n = int(SR * dur)
    return n, np.arange(n) / SR


def smooth(x, ms):
    k = max(1, int(ms / 1000 * SR))
    return np.convolve(x, np.ones(k) / k, mode='same')


def contour(t, pts, ms=120):
    xs, ys = zip(*pts)
    return smooth(np.interp(t, xs, ys), ms)


def raised(t, t0, att, t1=None, rel=0.5):
    """Raised-cosine swell: in over `att` from t0, optional release over `rel` from t1."""
    up = np.clip((t - t0) / max(att, 1e-3), 0, 1)
    e = 0.5 - 0.5 * np.cos(np.pi * up)
    if t1 is not None:
        dn = np.clip((t - t1) / max(rel, 1e-3), 0, 1)
        e = e * (0.5 + 0.5 * np.cos(np.pi * dn))
    return e


def decay(t, t0, atk, dec):
    x = np.maximum(t - t0, 0)
    return np.where(t >= t0, np.minimum(x / max(atk, 1e-3), 1) * np.exp(-x / dec), 0.0)


def ensemble(t, freq, env, voices=8, spread=14.0, vib=7.0, harm=14, cutoff=2200.0, tilt=1.15, seed=0, window=None):
    """String-ensemble pad: detuned additive saws with per-voice delayed vibrato and a (time-varying) lowpass."""
    r = np.random.default_rng(seed)
    out = np.zeros_like(t)
    if window is None:
        idx = np.where(env > 1e-4)[0]
        if len(idx) == 0:
            return out
        i0, i1 = idx[0], idx[-1] + 1
    else:
        i0, i1 = window
    tt = t[i0:i1]
    fc = cutoff[i0:i1] if np.ndim(cutoff) else np.full_like(tt, cutoff)
    for v in range(voices):
        det = (r.random() * 2 - 1) * spread  # cents
        vr = 4.6 + r.random() * 1.6
        vd = vib * (0.6 + 0.8 * r.random())
        vib_c = vd * np.sin(2 * np.pi * vr * tt + r.random() * 6.28) * np.clip((tt - tt[0]) / 0.5, 0, 1)
        f_inst = freq * 2 ** ((det + vib_c) / 1200)
        ph = 2 * np.pi * np.cumsum(f_inst) / SR + r.random() * 6.28
        for h in range(1, harm + 1):
            if freq * h > 9000:
                break
            amp = (1.0 / h ** tilt) / np.sqrt(1 + (freq * h / np.maximum(fc, 80)) ** 4)
            out[i0:i1] += amp * np.sin(h * ph)
    out *= env / voices
    return out


VOWELS = {'a': [(800, 90, 1.0), (1150, 110, 0.5), (2900, 200, 0.25)], 'o': [(450, 70, 1.0), (800, 90, 0.4), (2830, 200, 0.12)], 'u': [(325, 60, 1.0), (700, 80, 0.3), (2530, 200, 0.08)]}


def choir(t, freq, env, vowels=('o', 'a'), morph=(0.0, 1.0), voices=5, spread=18.0, seed=0):
    """Vowel-formant pad: detuned harmonic stack shaped by moving formant peaks (an 'ooh -> aah' choir-like timbre)."""
    r = np.random.default_rng(seed)
    out = np.zeros_like(t)
    idx = np.where(env > 1e-4)[0]
    if len(idx) == 0:
        return out
    i0, i1 = idx[0], idx[-1] + 1
    tt = t[i0:i1]
    m = np.clip((tt - morph[0]) / max(morph[1] - morph[0], 1e-3), 0, 1)
    for v in range(voices):
        det = (r.random() * 2 - 1) * spread
        vib_c = 8 * np.sin(2 * np.pi * (4.8 + r.random()) * tt + r.random() * 6.28) * np.clip((tt - tt[0]) / 0.6, 0, 1)
        ph = 2 * np.pi * np.cumsum(freq * 2 ** ((det + vib_c) / 1200)) / SR + r.random() * 6.28
        for h in range(1, 28):
            fh = freq * h
            if fh > 6000:
                break
            w = 0.04 / h
            for (f1, bw, g1), (f2, _, g2) in zip(VOWELS[vowels[0]], VOWELS[vowels[1]]):
                fm = f1 + (f2 - f1) * m
                w = w + (g1 + (g2 - g1) * m) * np.exp(-0.5 * ((fh - fm) / bw) ** 2)
            out[i0:i1] += w * np.sin(h * ph) / h ** 0.35
    return out * env / voices * 0.55


def noise_band(t, t0, t1, fa, fb, q=2.0, curve=1.0, fmid=None):
    i0, i1 = int(t0 * SR), min(int(t1 * SR), len(t))
    n = i1 - i0
    x = rng.standard_normal(n)
    p = (np.arange(n) / n) ** curve
    if fmid is None:
        fc = np.exp(np.log(fa) + (np.log(fb) - np.log(fa)) * p)
    else:
        fc = np.where(p < 0.5, np.exp(np.log(fa) + (np.log(fmid) - np.log(fa)) * (p / 0.5)), np.exp(np.log(fmid) + (np.log(fb) - np.log(fmid)) * ((p - 0.5) / 0.5)))
    f = 2 * np.sin(np.pi * np.minimum(fc, SR * 0.4) / SR)
    low = band = 0.0
    y = np.zeros(n)
    damp = 1.0 / q
    for k in range(n):
        low += f[k] * band
        high = x[k] - low - damp * band
        band += f[k] * high
        y[k] = band
    w = np.sin(np.pi * np.arange(n) / n) ** 2
    out = np.zeros(len(t))
    out[i0:i1] = y * w / (np.max(np.abs(y)) + 1e-9)
    return out


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    p = 0.0
    for i, v in enumerate(x):
        p = (1 - a) * v + a * p
        y[i] = p
    return y


def highpass(x, fc=38):
    return x - lowpass(x, fc)


MEMBRANE = [(1.0, 1.0, 1.0), (1.5, 0.55, 0.7), (1.99, 0.4, 0.5), (2.44, 0.28, 0.4), (2.91, 0.2, 0.3), (3.4, 0.12, 0.25)]


def drum(t, t0, f0, dec, drop=0.25, gain=1.0):
    """Modal membrane (timpani-like): inharmonic modes with a short downward pitch glide + a felt-mallet noise tick."""
    x = np.maximum(t - t0, 0)
    out = np.zeros_like(t)
    for ratio, amp, dshare in MEMBRANE:
        f = f0 * ratio * (1 + drop * np.exp(-x / 0.05))
        ph = 2 * np.pi * np.cumsum(np.where(t >= t0, f, 0)) / SR
        out += amp * np.sin(ph) * np.exp(-x / (dec * dshare)) * (t >= t0)
    tick = lowpass(rng.standard_normal(len(t)), 900) * decay(t, t0, 0.001, 0.02)
    return (out + 1.6 * tick) * gain


def hall(L, R, tail=3.0, wet=0.35, predelay=0.04, bands=((0.10, 1.0), (0.28, 0.7), (0.62, 0.45), (1.0, 0.25))):
    """Multi-band decorrelated hall: lows ring longer than highs; fast build-up with early reflections."""
    n = len(L)
    m = int(SR * tail)
    outs = []
    for src, seed in ((L, 1), (R, 2)):
        r = np.random.default_rng(seed + 300)
        tt = np.arange(m) / SR
        ir = np.zeros(m)
        for lp, share in bands:
            nz = r.standard_normal(m)
            y = np.zeros(m); p = 0.0
            for i in range(m):
                p = lp * nz[i] + (1 - lp) * p
                y[i] = p
            ir += y * np.exp(-tt / (tail * share / 3.6)) * share
        d = int(predelay * SR)
        ir = np.concatenate([np.zeros(d), ir])[:m]
        # early reflections
        for k in range(14):
            pos = int((0.012 + r.random() * 0.07) * SR) + d
            if pos < m:
                ir[pos] += (r.random() * 2 - 1) * 2.2 * 0.9 ** k
        ir *= np.minimum(tt / 0.012, 1.0)
        ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        outs.append(np.fft.irfft(np.fft.rfft(src, n + m) * np.fft.rfft(ir, n + m))[:n])
    return L * (1 - wet) + outs[0] * wet * 2.4, R * (1 - wet) + outs[1] * wet * 2.4, outs


def reverse_swell(t, t_end, length, source, tail=1.6):
    """Reverse reverb: hall tail of a short burst, time-reversed so it swells INTO `t_end`."""
    n = len(t)
    b = np.zeros(n)
    k = int(0.06 * SR)
    b[:k] = source[:k]
    Lw, Rw, outs = hall(b, b.copy(), tail=tail, wet=1.0)
    wet = (outs[0] + outs[1]) * 0.5
    seg = wet[: int(length * SR)][::-1]
    out = np.zeros(n)
    e = int(t_end * SR)
    s0 = max(0, e - len(seg))
    out[s0:e] = seg[len(seg) - (e - s0):]
    return out / (np.max(np.abs(out)) + 1e-9)


def pan2(x, p):
    a = (p + 1) * np.pi / 4
    return x * np.cos(a), x * np.sin(a)


class Mix:
    def __init__(self, n):
        self.L = np.zeros(n)
        self.R = np.zeros(n)

    def add(self, x, p=0.0, g=1.0):
        l, r = pan2(x * g, p)
        self.L += l
        self.R += r


def master(L, R, peak_db=-4.5, fade=0.9):
    n = len(L)
    o = np.stack([L, R])
    o = np.tanh(o * 1.05) / np.tanh(1.05)
    fn = int(fade * SR)
    f = np.ones(n); f[-fn:] = np.linspace(1, 0, fn) ** 2
    f[:int(0.004 * SR)] = np.linspace(0, 1, int(0.004 * SR))
    o = o * f
    o /= np.max(np.abs(o)) + 1e-9
    return o * 10 ** (peak_db / 20)


def whoosh(t, mix, gain=1.0, body=0.34, air=0.22):
    """Soft layered pass-by: low body + airy top with offset arcs; pan centre -> left; slight lowpass doppler on the tail."""
    a = noise_band(t, FL0 - 0.05, FL1 - 0.1, 260, 520, q=1.3, fmid=1100)
    b = noise_band(t, FL0 + 0.05, FL1 - 0.14, 1500, 2600, q=1.8, fmid=6200)
    pe = np.clip((t - FL0) / (FL1 - FL0), 0, 1)
    mix.L += (a * body + b * air) * (0.55 + 0.45 * pe) * gain
    mix.R += (a * body + b * air) * (1.0 - 0.75 * pe) * gain


def variant_a():
    """EPIC: strings + low brass + timpani + big hall."""
    n, t = tgrid(4.15)
    m = Mix(n)
    bed = contour(t, [(0, 0), (0.45, 0.2), (1.0, 0.5), (1.36, 0.66), (1.46, 1.0), (1.95, 0.42), (2.8, 0.2), (2.95, 0.34), (3.55, 0.12), (4.15, 0)])
    # pedal + strings stack: each letter adds a voice
    ped = ensemble(t, D2, raised(t, A_IN, 0.7, 2.95, 0.9), 6, 9, 5, 12, cutoff=300 + 900 * raised(t, 0, 2.0), seed=1) + 0.7 * ensemble(t, A2, raised(t, A_IN + 0.05, 0.7, 2.95, 0.9), 6, 9, 5, 12, cutoff=360 + 900 * raised(t, 0, 2.0), seed=2)
    m.add(ped * bed, 0, 0.55)
    m.add(np.sin(2 * np.pi * D2 * t) * raised(t, A_IN, 0.5, 2.95, 0.9) * bed, 0, 0.3)
    stack = [(D3, A_IN + 0.12, -0.3), (A3, SPLIT, -0.5), (D4, SPLIT + 0.03, 0.45), (Fs4, SPLIT + 0.07, -0.15), (B4, T_S, 0.5), (E5, T_T + 0.03, -0.45), (A5, T_N + 0.03, 0.3)]
    for k, (f, on, p) in enumerate(stack):
        cut = 900 + 3200 * raised(t, on, 1.0)
        v = ensemble(t, f, raised(t, on, 0.42 if f > 400 else 0.55, 2.95, 0.9), 8, 14, 7, 14, cutoff=cut, seed=10 + k)
        m.add(v * bed, p, 0.14 if f < 400 else 0.1)
    m.add(noise_band(t, SPLIT - 0.05, SPLIT + 0.55, 800, 5600, q=1.5, curve=1.3), 0.1, 0.07)
    # reverse reverb swell into the accent
    src = noise_band(t, 0.0, 0.2, 400, 4000, q=1.0) * 0.8
    m.add(reverse_swell(t, ACCENT, 0.7, src, 1.2), 0.0, 0.5)
    # impact: sub + timpani + low brass-like swell + cadence to open D
    boom = np.sin(2 * np.pi * (44 + 36 * np.exp(-np.maximum(t - ACCENT, 0) / 0.11)) * np.maximum(t - ACCENT, 0)) * decay(t, ACCENT, 0.004, 0.85)
    m.add(boom, 0, 0.62)
    m.add(drum(t, ACCENT, D2, 0.9, 0.18, 1.0), 0, 0.42)
    brass_cut = 380 + 2000 * decay(t, ACCENT - 0.04, 0.06, 0.55)
    brass = ensemble(t, D3, decay(t, ACCENT - 0.04, 0.1, 1.0), 6, 11, 4, 18, cutoff=brass_cut, tilt=0.9, seed=31) + 0.8 * ensemble(t, A3, decay(t, ACCENT - 0.03, 0.1, 0.9), 6, 11, 4, 16, cutoff=brass_cut, tilt=0.9, seed=32) + 0.5 * ensemble(t, D4, decay(t, ACCENT - 0.02, 0.1, 0.85), 6, 11, 4, 16, cutoff=brass_cut, tilt=0.9, seed=33)
    m.add(brass, 0, 0.34)
    m.add(noise_band(t, ACCENT - 0.02, ACCENT + 0.9, 4000, 9000, q=0.9) * decay(t, ACCENT, 0.02, 0.5), 0, 0.06)
    whoosh(t, m, 1.0, 0.36, 0.2)
    # landing: warm thump + Dadd9 shimmer
    m.add(np.sin(2 * np.pi * (D2 + 55 * np.exp(-np.maximum(t - LAND, 0) / 0.07)) * np.maximum(t - LAND, 0)) * decay(t, LAND, 0.004, 0.38), -0.3, 0.5)
    for f, p, gn in ((E5, -0.5, 0.07), (A5, 0.5, 0.06), (D6, 0.0, 0.04)):
        m.add(ensemble(t, f, decay(t, LAND + 0.01, 0.12, 0.5), 6, 8, 5, 6, cutoff=3500, seed=int(f)), p, gn * 1.3)
    L, R, _ = hall(m.L, m.R, tail=2.0, wet=0.34)
    return master(highpass(L), highpass(R), fade=0.65)


def variant_b():
    """ATMOSPHERIC: choir-formant pad + airy strings + soft sub heartbeat, spacious."""
    n, t = tgrid(4.05)
    m = Mix(n)
    bed = contour(t, [(0, 0), (0.5, 0.22), (1.05, 0.5), (1.38, 0.62), (1.5, 0.92), (2.0, 0.45), (2.8, 0.24), (2.95, 0.34), (3.5, 0.12), (4.05, 0)])
    m.add(np.sin(2 * np.pi * D2 * t) * raised(t, A_IN, 0.6, 2.95, 0.9) * bed, 0, 0.42)
    m.add(ensemble(t, D3, raised(t, A_IN + 0.05, 0.8, 2.95, 0.9), 6, 10, 5, 10, cutoff=420 + 1100 * raised(t, 0, 2.2), seed=41) * bed, 0, 0.3)
    notes = [(A3, SPLIT, -0.45), (D4, SPLIT + 0.04, 0.4), (Fs4, SPLIT + 0.08, -0.2), (B4, T_S, 0.45), (E5, T_T + 0.03, -0.4), (A5, T_N + 0.03, 0.3)]
    for k, (f, on, p) in enumerate(notes):
        env = raised(t, on, 0.55, 2.95, 0.9)
        m.add(choir(t, f, env, ('o', 'a'), (on, on + 1.6), voices=5, seed=50 + k) * bed, p, 0.34)
        m.add(ensemble(t, f * 2, env * 0.5, 6, 10, 6, 8, cutoff=2600, seed=70 + k) * bed, -p, 0.05)
    m.add(noise_band(t, SPLIT - 0.05, SPLIT + 0.6, 600, 6200, q=1.4, curve=1.3), 0.1, 0.06)
    src = noise_band(t, 0.0, 0.2, 400, 5000, q=1.0) * 0.8
    m.add(reverse_swell(t, ACCENT, 0.8, src, 1.5), 0.0, 0.42)
    # soft heartbeat impact (two low pulses) + open-D cadence in the choir
    for dt, g in ((0.0, 0.55), (0.17, 0.32)):
        m.add(np.sin(2 * np.pi * (52 + 30 * np.exp(-np.maximum(t - ACCENT - dt, 0) / 0.09)) * np.maximum(t - ACCENT - dt, 0)) * decay(t, ACCENT + dt, 0.006, 0.45), 0, g)
    m.add(choir(t, D3, decay(t, ACCENT - 0.05, 0.16, 1.1), ('a', 'o'), (ACCENT, ACCENT + 1.0), voices=6, seed=90), 0, 0.32)
    m.add(choir(t, A3, decay(t, ACCENT - 0.04, 0.16, 1.0), ('a', 'o'), (ACCENT, ACCENT + 1.0), voices=6, seed=91), 0.2, 0.26)
    whoosh(t, m, 1.0, 0.24, 0.26)
    m.add(np.sin(2 * np.pi * (D2 * 1.5 + 60 * np.exp(-np.maximum(t - LAND, 0) / 0.06)) * np.maximum(t - LAND, 0)) * decay(t, LAND, 0.005, 0.3), -0.25, 0.42)
    for f, p, gn in ((E5, -0.5, 0.2), (A5, 0.5, 0.16), (D6, 0.0, 0.1)):
        m.add(choir(t, f, decay(t, LAND + 0.01, 0.14, 0.55), ('o', 'u'), (LAND, LAND + 0.7), voices=4, seed=int(f)), p, gn)
    L, R, _ = hall(m.L, m.R, tail=2.1, wet=0.38)
    return master(highpass(L, 42), highpass(R, 42), fade=0.7)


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
        write(out_dir / f'tasan-cry2-{name}.wav', a)
        if '--report' in sys.argv:
            rms = 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
            print(name, 'peak dBFS', round(20 * np.log10(np.max(np.abs(a))), 2), 'rms dBFS', round(rms, 1), 'dur', round(a.shape[1] / SR, 2))
        print('wrote', out_dir / f'tasan-cry2-{name}.wav')
