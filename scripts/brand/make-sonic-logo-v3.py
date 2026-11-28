#!/usr/bin/env python3
"""TASAN sonic logo v3 — cinematic, fully synthesised (numpy only, no samples => no licensing questions).

Locked to the split-A choreography (src/brand/TasanSignatureLogo.tsx, constants SIG, 30 fps). One musical gesture in D major:
  0.00 s  single A forms        -> deep drone (D2/D3), slow swell
  0.47 s  the A splits          -> harmonic "opening": chord widens (A3, D4, F#4) + air riser
  0.67-1.0 S, T, N follow       -> rising voices (A4, D5, F#5) as soft pad swells
  1.40 s  full logo             -> short cinematic accent (sub boom + low brass-like swell + reverse swell before it)
  1.87-3.0 flight to the corner -> smooth whoosh (pass-by arc, pan centre -> left)
  3.00 s  landing               -> soft low thump + a quiet harmonic shimmer tail

Variants:  A "Aurora" — warm, orchestral-ambient, long luxurious tail (4.6 s)
           B "Pulse"  — tighter, modern hybrid: sub, filtered saw swells, resonant sweep, dry-ish short end (3.7 s)

Usage: python3 scripts/brand/make-sonic-logo-v3.py [--report]  ->  public/brand/audio/logo/tasan-sig-{A,B}.wav (48 kHz, stereo, 16 bit)
Keep the TIMING block in sync with SIG in TasanSignatureLogo.tsx.
"""
import sys, wave
from pathlib import Path
import numpy as np

SR = 48000
FPS = 30
# --- TIMING (seconds, from SIG frames) -----------------------------------------------------------------------------
F = lambda fr: fr / FPS
A_IN0, A_IN1 = F(0), F(12)
SPLIT0, SPLIT1 = F(14), F(34)
S_T, T_T, N_T = F(20), F(26), F(29)
ACCENT = F(42)
SWEEP0, SWEEP1 = F(40), F(60)
FLIGHT0, FLIGHT1 = F(56), F(90)
LAND = F(90)

# D major frequencies
D2, D3, A3, D4, Fs4, A4, D5, Fs5, A5, D6 = 73.42, 146.83, 220.0, 293.66, 369.99, 440.0, 587.33, 739.99, 880.0, 1174.66

rng = np.random.default_rng(11)


def make(dur):
    n = int(SR * dur)
    return n, np.arange(n) / SR


def swell(t, t0, attack, hold_end, release):
    """Raised-cosine in, sustain, raised-cosine out."""
    e = np.zeros_like(t)
    up = np.clip((t - t0) / max(attack, 1e-3), 0, 1)
    e = 0.5 - 0.5 * np.cos(np.pi * up)
    if hold_end is not None:
        dn = np.clip((t - hold_end) / max(release, 1e-3), 0, 1)
        e = e * (0.5 + 0.5 * np.cos(np.pi * dn))
    return e


def decay_env(t, t0, atk, dec):
    x = np.maximum(t - t0, 0)
    a = np.minimum(x / max(atk, 1e-3), 1.0)
    return np.where(t >= t0, a * np.exp(-x / dec), 0.0)


def saw_voice(t, freq, cutoff, detunes=(-6, 0, 6), harm=22, phase_seed=0):
    """Band-limited additive saw with a (time-varying) lowpass `cutoff` (array or float) and a few detuned copies."""
    out = np.zeros_like(t)
    r = np.random.default_rng(phase_seed)
    fc = cutoff if np.ndim(cutoff) else np.full_like(t, cutoff)
    for cents in detunes:
        f0 = freq * 2 ** (cents / 1200)
        ph = r.random() * 6.283
        for h in range(1, harm + 1):
            fh = f0 * h
            if fh > 9000:
                break
            amp = (1.0 / h) / np.sqrt(1 + (fh / np.maximum(fc, 50)) ** 4)
            out += amp * np.sin(2 * np.pi * fh * t + ph * h)
    return out / len(detunes)


def sine_voice(t, freq, detune=0.0, harmonics=((1, 1.0), (2, 0.28), (3, 0.1))):
    out = np.zeros_like(t)
    for h, a in harmonics:
        out += a * np.sin(2 * np.pi * freq * h * (1 + detune) * t)
    return out


def noise_band(t, t0, t1, f_a, f_b, q=2.0, curve=1.0, f_mid=None):
    """Band-passed noise (state-variable filter) with a sweeping centre; optional pass-by arc via f_mid peak."""
    i0, i1 = int(t0 * SR), min(int(t1 * SR), len(t))
    n = i1 - i0
    x = rng.standard_normal(n)
    p = (np.arange(n) / n) ** curve
    if f_mid is None:
        fc = np.exp(np.log(f_a) + (np.log(f_b) - np.log(f_a)) * p)
    else:  # arc: a -> mid (at 55 %) -> b
        fc = np.where(p < 0.55, np.exp(np.log(f_a) + (np.log(f_mid) - np.log(f_a)) * (p / 0.55)), np.exp(np.log(f_mid) + (np.log(f_b) - np.log(f_mid)) * ((p - 0.55) / 0.45)))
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
    out[i0:i1] = y * w
    return out / (np.max(np.abs(y)) + 1e-9)


def contour(t, pts):
    """Smooth dynamic contour for the sustained layers (breakpoints in seconds -> gain)."""
    xs, ys = zip(*pts)
    g = np.interp(t, xs, ys)
    k = int(0.12 * SR)
    return np.convolve(g, np.ones(k) / k, mode='same')


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x)
    p = 0.0
    for i, v in enumerate(x):
        p = (1 - a) * v + a * p
        y[i] = p
    return y


def highpass(x, fc=40):
    return x - lowpass(x, fc)


def reverb_stereo(L, R, tail=2.2, wet=0.3, predelay=0.03):
    """Dark, wide hall: per-band decay (lows ring longer than highs), decorrelated L/R impulse responses."""
    n = len(L)
    m = int(SR * tail)
    outs = []
    for src, seed in ((L, 1), (R, 2)):
        r = np.random.default_rng(seed + 100)
        tt = np.arange(m) / SR
        ir = np.zeros(m)
        for band_decay, lp in ((tail / 3.2, 0.12), (tail / 5.0, 0.3), (tail / 8.5, 0.7)):
            noise = r.standard_normal(m)
            # one-pole lowpass of the noise sets the band's brightness
            y = np.zeros(m); p = 0.0
            for i in range(m):
                p = lp * noise[i] + (1 - lp) * p
                y[i] = p
            ir += y * np.exp(-tt / band_decay)
        d = int(predelay * SR)
        ir = np.concatenate([np.zeros(d), ir])[:m]
        ir *= np.minimum(tt / 0.02, 1.0)
        ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        L2 = np.fft.irfft(np.fft.rfft(src, n + m) * np.fft.rfft(ir, n + m))[:n]
        outs.append(L2)
    return L * (1 - wet) + outs[0] * wet * 2.2, R * (1 - wet) + outs[1] * wet * 2.2


def pan(sig, p):
    a = (p + 1) * np.pi / 4
    return sig * np.cos(a), sig * np.sin(a)


def master(L, R, peak_db=-4.5, tail_fade=0.6):
    n = len(L)
    out = np.stack([L, R])
    out = np.tanh(out * 1.05) / np.tanh(1.05)  # gentle glue
    fn = int(tail_fade * SR)
    fade = np.ones(n); fade[-fn:] = np.linspace(1, 0, fn) ** 2
    fade[:int(0.005 * SR)] = np.linspace(0, 1, int(0.005 * SR))
    out = out * fade
    out /= np.max(np.abs(out)) + 1e-9
    return out * 10 ** (peak_db / 20)


def variant_a():
    dur = 4.7
    n, t = make(dur)
    L = np.zeros(n); R = np.zeros(n)

    def add(sig, p=0.0, g=1.0):
        l, r = pan(sig * g, p)
        nonlocal L, R
        L += l; R += r

    bed = contour(t, [(0, 0), (0.45, 0.22), (1.0, 0.45), (1.38, 0.6), (1.5, 1.0), (1.95, 0.42), (2.9, 0.2), (3.1, 0.34), (4.2, 0.06), (4.7, 0)])

    def addb(sig, p=0.0, g=1.0):
        add(sig * bed, p, g)

    # 1. deep drone, opens its filter with the story
    cut = 260 + 1500 * swell(t, 0.0, 1.8, None, 1) ** 1.5
    drone = (saw_voice(t, D2, cut, (-5, 4), 18, 1) * 0.9 + saw_voice(t, D3, cut * 1.2, (-4, 5), 16, 2) * 0.5)
    drone *= swell(t, A_IN0, 0.55, 3.55, 1.0)
    addb(drone, -0.1, 0.3)
    addb(np.sin(2 * np.pi * D2 * t) * swell(t, A_IN0, 0.5, 3.3, 1.2), 0, 0.24)
    # 2. opening bloom when the A splits: widened chord, stereo spread
    for f, p, off in ((A3, -0.45, 0.0), (D4, 0.4, 0.04), (Fs4, -0.2, 0.1)):
        v = saw_voice(t, f, 1300 + 1800 * swell(t, SPLIT0, 0.9, None, 1), (-7, 0, 7), 14, int(f))
        addb(v * swell(t, SPLIT0 + off, 0.5, 3.45, 1.1), p, 0.2)
    add(noise_band(t, SPLIT0 - 0.05, SPLIT1 + 0.45, 700, 5200, q=1.6, curve=1.4), 0.1, 0.1)
    # 3. build voices: S, T, N lift the harmony (soft pad swells, no plucks)
    for f, on, p in ((A4, S_T, -0.15), (D5, T_T + 0.05, -0.4), (Fs5, N_T + 0.05, 0.4)):
        v = sine_voice(t, f, 0.001, ((1, 1.0), (2, 0.3), (3, 0.14))) * swell(t, on, 0.32, 3.2, 1.2)
        addb(v, p, 0.12)
    # 4. cinematic accent on the full logo: reverse swell -> low swell + sub boom
    add(noise_band(t, ACCENT - 0.45, ACCENT + 0.02, 500, 4200, q=1.4, curve=2.0), 0.0, 0.2)
    brass = saw_voice(t, D3, 1100 * decay_env(t, ACCENT, 0.05, 0.9) + 300, (-9, 0, 9), 20, 7) + 0.7 * saw_voice(t, A3, 900 * decay_env(t, ACCENT, 0.05, 0.8) + 280, (-8, 8), 16, 8)
    add(brass * decay_env(t, ACCENT - 0.02, 0.09, 0.95), 0, 0.28)
    boom = np.sin(2 * np.pi * (46 + 34 * np.exp(-(np.maximum(t - ACCENT, 0)) / 0.12)) * np.maximum(t - ACCENT, 0)) * decay_env(t, ACCENT, 0.004, 0.7)
    add(boom, 0, 0.58)
    add(lowpass(rng.standard_normal(n), 180) * decay_env(t, ACCENT, 0.002, 0.09), 0, 0.5)
    # 5. whoosh on the flight: pass-by arc, centre -> left
    wh = noise_band(t, FLIGHT0 - 0.05, FLIGHT1 + 0.15, 380, 700, q=1.5, f_mid=3000)
    l, r = pan(wh, 0.0)
    pan_env = np.clip((t - FLIGHT0) / (FLIGHT1 - FLIGHT0), 0, 1)
    L += wh * (0.5 + 0.5 * pan_env) * 0.34
    R += wh * (1.0 - 0.7 * pan_env) * 0.34
    add(sine_voice(t, D5, 0, ((1, 1.0),)) * swell(t, FLIGHT0, 0.6, FLIGHT1 + 0.2, 0.8) * (0.4 + 0.6 * np.sin(np.clip((t - FLIGHT0) / (FLIGHT1 - FLIGHT0), 0, 1) * np.pi)), -0.3, 0.05)
    # 6. landing: soft thump + harmonic shimmer tail
    thump = np.sin(2 * np.pi * (D2 + 60 * np.exp(-np.maximum(t - LAND, 0) / 0.07)) * np.maximum(t - LAND, 0)) * decay_env(t, LAND, 0.004, 0.32)
    add(thump, -0.3, 0.5)
    for f, p, gn in ((D5, -0.5, 0.09), (A5, 0.5, 0.07), (D6, 0.0, 0.04)):
        add(sine_voice(t, f, 0.0015, ((1, 1.0), (2, 0.18))) * decay_env(t, LAND + 0.01, 0.14, 1.1), p, gn)
    L, R = reverb_stereo(L, R, tail=2.4, wet=0.34)
    return master(highpass(L, 38), highpass(R, 38), tail_fade=1.0)


def variant_b():
    dur = 3.9
    n, t = make(dur)
    L = np.zeros(n); R = np.zeros(n)

    def add(sig, p=0.0, g=1.0):
        l, r = pan(sig * g, p)
        nonlocal L, R
        L += l; R += r

    bed = contour(t, [(0, 0), (0.45, 0.25), (1.0, 0.5), (1.38, 0.62), (1.5, 1.0), (1.9, 0.38), (2.9, 0.16), (3.05, 0.3), (3.6, 0.04), (3.9, 0)])

    def addb(sig, p=0.0, g=1.0):
        add(sig * bed, p, g)

    # 1. sub + filtered fifth, slow
    sub = np.sin(2 * np.pi * D2 * t) * swell(t, A_IN0, 0.45, 3.0, 0.9)
    addb(sub, 0, 0.5)
    pad = saw_voice(t, D3, 220 + 1700 * swell(t, 0, 1.4, None, 1) ** 2, (-8, 0, 8), 18, 3) + 0.6 * saw_voice(t, A3, 240 + 1500 * swell(t, 0.3, 1.2, None, 1) ** 2, (-6, 6), 16, 4)
    addb(pad * swell(t, A_IN0 + 0.05, 0.6, 3.0, 0.9), 0.0, 0.26)
    # 2. opening: resonant sweep + widening
    add(noise_band(t, SPLIT0 - 0.05, SPLIT1 + 0.35, 350, 6500, q=3.2, curve=1.2), 0.0, 0.16)
    wide = saw_voice(t, D4, 1800, (-14, -5, 5, 14), 16, 5) * swell(t, SPLIT0, 0.5, 3.0, 0.9)
    addb(wide, -0.55, 0.13)
    addb(wide, 0.55, 0.13)
    # 3. build: stepped low swells (filtered saws), clearly harmonic
    for f, on, gn in ((A3, S_T, 0.16), (D4, T_T + 0.03, 0.16), (A4, N_T + 0.04, 0.14)):
        cutoff = 350 + 2600 * decay_env(t, on, 0.12, 0.35)
        addb(saw_voice(t, f, cutoff, (-7, 7), 16, int(f)) * decay_env(t, on, 0.1, 0.55), 0.0, gn * 1.2)
    # 4. tight cinematic accent: reverse noise -> boom -> short low chord
    add(noise_band(t, ACCENT - 0.4, ACCENT + 0.01, 300, 7000, q=2.4, curve=2.2), 0.0, 0.2)
    boom = np.sin(2 * np.pi * (42 + 40 * np.exp(-np.maximum(t - ACCENT, 0) / 0.09)) * np.maximum(t - ACCENT, 0)) * decay_env(t, ACCENT, 0.003, 0.55)
    add(boom, 0, 0.62)
    chord = saw_voice(t, D3, 900, (-9, 9), 18, 9) + 0.8 * saw_voice(t, A3, 900, (-9, 9), 16, 10) + 0.6 * saw_voice(t, Fs4, 1000, (-9, 9), 14, 11)
    add(chord * decay_env(t, ACCENT, 0.03, 0.7), 0.0, 0.3)
    add(lowpass(rng.standard_normal(n), 220) * decay_env(t, ACCENT, 0.002, 0.07), 0, 0.5)
    # 5. whoosh with a resonant, slightly pitched character
    wh = noise_band(t, FLIGHT0 - 0.04, FLIGHT1 + 0.1, 300, 600, q=3.4, f_mid=2600)
    pe = np.clip((t - FLIGHT0) / (FLIGHT1 - FLIGHT0), 0, 1)
    L += wh * (0.55 + 0.45 * pe) * 0.3
    R += wh * (1.0 - 0.75 * pe) * 0.3
    # 6. landing: warm thump + faint octave tick tail
    thump = np.sin(2 * np.pi * (D2 * 1.5 + 70 * np.exp(-np.maximum(t - LAND, 0) / 0.06)) * np.maximum(t - LAND, 0)) * decay_env(t, LAND, 0.003, 0.26)
    add(thump, -0.25, 0.5)
    add(sine_voice(t, A5, 0.001, ((1, 1.0), (3, 0.1))) * decay_env(t, LAND + 0.012, 0.03, 0.4), 0.3, 0.07)
    L, R = reverb_stereo(L, R, tail=1.7, wet=0.22)
    return master(highpass(L, 38), highpass(R, 38), tail_fade=0.6)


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
        write(out_dir / f'tasan-sig-{name}.wav', a)
        if '--report' in sys.argv:
            rms = 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
            print(name, 'peak dBFS', round(20 * np.log10(np.max(np.abs(a))), 2), 'rms dBFS', round(rms, 1), 'dur', round(a.shape[1] / SR, 2))
        print('wrote', out_dir / f'tasan-sig-{name}.wav')
