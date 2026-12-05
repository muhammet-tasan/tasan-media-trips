#!/usr/bin/env python3
"""TASAN sonic logo v6 — scored to the brand motion choreography (src/brand/motion/choreo.ts, route concept, 30 fps).

Synthesised with numpy (no samples => no licensing questions), orchestral / glass / air palette — no UI blips, no game sounds.
Every major movement has its own sound, locked to the frame numbers in the table exported by
`node scripts/brand/export-choreo-table.mjs route out/brand/logo/v6/choreo-route.json`:

   0.07 s  A materialises out of blur          pedal D + strings rise from nothing
   0.57 s  squeeze (anticipation of the split)  short reverse-swell "inhale"
   0.73 s  A splits                             crystal strike + chord opens (D major), stereo width
   0.93 / 1.20 / 1.30 s  S, T, N                one more voice each (B, E, A -> D6/9 stack)
   1.93 s  wordmark complete                    soft impact (sub + felt timpani), light-sweep shimmer follows 1.87-2.67 s
   2.57 s  pull-back (anticipation of flight)   reverse swell, tension rises
   2.93 s  launch -> 3.73 s arrival             whoosh DRIVEN BY THE REAL SPEED CURVE (band centre, level, pan follow x/speed)
   3.73 s  lock-in                              felt thump + glass strike (D6/A5) + resolved Dadd9 shimmer
   4.03 s  settle (counter-movement bottoms out) one tiny soft glass note, then it is still
   4.85 s  end (logo static from 4.67 s)        no long tail

  A "Epic"        strings + low brass swell + timpani + hall
  B "Atmospheric" choir-formant pad + airy strings + soft sub heartbeat

Usage: python3 scripts/brand/make-sonic-logo-v6.py <choreo-route.json> [--report]
  -> public/brand/audio/logo/tasan-route-{A,B}.wav (48 kHz stereo 16 bit).   Auditioned numerically only (levels, onsets): judge by ear.
"""
import importlib.util
import json
import sys
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('v5', HERE / 'make-sonic-logo-v5.py')
v5 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(v5)
SR, FPS = v5.SR, 30
tgrid, contour, raised, decay, ensemble, choir, noise_band, lowpass, highpass, drum, hall, reverse_swell, master, write = (
    v5.tgrid, v5.contour, v5.raised, v5.decay, v5.ensemble, v5.choir, v5.noise_band, v5.lowpass, v5.highpass, v5.drum, v5.hall, v5.reverse_swell, v5.master, v5.write)
D2, A2, D3, A3, D4, Fs4, B4, E5, A5, D6 = v5.D2, v5.A2, v5.D3, v5.A3, v5.D4, v5.Fs4, v5.B4, v5.E5, v5.A5, v5.D6
rng = v5.rng

TAB = json.load(open(sys.argv[1]))
TL = TAB['TL']
rows = TAB['rows']
S = lambda fr: fr / FPS
A_IN, SQ0, SPLIT = S(TL['aIn'][0]), S(TL['squeeze'][0]), S(TL['split'][0])
T_S, T_T, T_N = S(TL['sIn'][0]), S(TL['tIn'][0]), S(TL['nIn'][0])
COMPLETE = S(TL['complete'])
ANTIC, LAUNCH, LAND = S(TL['antic'][0]), S(TL['launch'][0]), S(TL['land'])
SETTLE_BOTTOM = S(TL['land'] + 9)
STILL = S(TL['still'])
DUR = STILL + 0.2
for mod in (v5,):  # the primitives above read these module globals
    mod.LAND, mod.FL0, mod.FL1 = LAND, LAUNCH, LAND


class Mix(v5.Mix):
    def add_pan(self, x, pan):
        a = (pan + 1) * np.pi / 4
        self.L += x * np.cos(a)
        self.R += x * np.sin(a)


def glass(t, t0, f0, dec=0.8, gain=1.0):
    """Struck crystal glass: inharmonic modes (free-bar ratios), short bright tick, decays shorten with partial number."""
    x = np.maximum(t - t0, 0)
    out = np.zeros_like(t)
    for ratio, amp, k in ((1.0, 1.0, 1.0), (2.76, 0.5, 0.55), (5.4, 0.3, 0.32), (8.93, 0.14, 0.18)):
        out += amp * np.sin(2 * np.pi * f0 * ratio * x) * np.exp(-x / (dec * k))
    tick = highpass(rng.standard_normal(len(t)), 3500) * decay(t, t0, 0.0005, 0.006)
    return (out * (t >= t0) + 0.35 * tick) * gain


def tracked_band(t0, t1, fc_fn, q=1.6, hp=0.0):
    """Noise through a state-variable band-pass whose centre frequency follows fc_fn(time)."""
    i0, i1 = int(t0 * SR), int(t1 * SR)
    tt = np.arange(i0, i1) / SR
    fc = fc_fn(tt)
    f = 2 * np.sin(np.pi * np.minimum(fc, SR * 0.4) / SR)
    x = rng.standard_normal(len(tt))
    low = band = 0.0
    y = np.zeros(len(tt))
    damp = 1.0 / q
    for k in range(len(tt)):
        low += f[k] * band
        high = x[k] - low - damp * band
        band += f[k] * high
        y[k] = band
    out = np.zeros(int(DUR * SR) + 2)
    out[i0:i1] = y / (np.max(np.abs(y)) + 1e-9)
    return out[: int(DUR * SR)]


def curve(t, key, default=0.0):
    fr = np.array([r['f'] for r in rows], dtype=float)
    return np.interp(t * FPS, fr, np.array([r[key] for r in rows], dtype=float), left=default, right=default)


def flight_layers(t, m, body=0.3, air=0.22, gain=1.0):
    """Pass-by driven by the real speed curve: band centre ~ speed, level ~ speed^1.6, pan follows the logo's x position."""
    t0, t1 = ANTIC + 0.2, LAND + 0.1
    spd = lambda tt: curve(tt, 'speed')
    a = tracked_band(t0, t1, lambda tt: 220 + 1500 * (spd(tt) / 75) ** 1.1, q=1.2)
    b = tracked_band(t0, t1, lambda tt: 1400 + 6200 * (spd(tt) / 75) ** 1.0, q=1.8)
    lvl = (curve(t, 'speed') / 75.0).clip(0, 1.2) ** 1.6
    lvl = np.convolve(lvl, np.ones(int(0.03 * SR)) / int(0.03 * SR), mode='same')
    pan = np.clip((curve(t, 'x', 960) - 960) / 960.0, -1, 1) * 0.9
    m.add_pan((a * body + b * air) * lvl * gain, pan)


def light_sweep(t, m, gain=0.05):
    """The studio softbox crossing the finished wordmark (1.87-2.67 s): a high shimmer that glides left -> right."""
    x = tracked_band(S(56), S(80), lambda tt: 2600 + 4200 * np.clip((tt - S(56)) / (S(80) - S(56)), 0, 1), q=2.4)
    env = np.sin(np.pi * np.clip((t - S(56)) / (S(80) - S(56)), 0, 1)) ** 2
    m.add_pan(x * env * gain, np.clip((t - S(56)) / (S(80) - S(56)), 0, 1) * 1.2 - 0.6)


def ring_shimmer(t, m, gain=0.04):
    """Waypoint ring expanding from the landing spot (112-138): airy band that opens and fades; pan left (the corner)."""
    x = tracked_band(LAND, S(138), lambda tt: 3800 + 3600 * np.clip((tt - LAND) / (S(138) - LAND), 0, 1), q=2.2)
    env = np.exp(-np.maximum(t - LAND, 0) / 0.22) * (t >= LAND)
    m.add(x * env, -0.55, gain)


def spatial(m, tail, wet):
    """Hall on everything above ~180 Hz only: the low end (thump, timpani, sub) stays dry and exactly on the picture, so the hall's early
    reflections cannot echo the landing a tenth of a second later."""
    loL, loR = lowpass(lowpass(m.L, 180), 180), lowpass(lowpass(m.R, 180), 180)
    wL, wR, _ = hall(m.L - loL, m.R - loR, tail=tail, wet=wet)
    return wL + loL * 1.0, wR + loR * 1.0


def variant_a():
    n, t = tgrid(DUR)
    m = Mix(n)
    bed = contour(t, [(0, 0), (0.5, 0.22), (1.0, 0.5), (1.5, 0.66), (COMPLETE, 1.0), (2.3, 0.5), (2.6, 0.55), (LAUNCH, 0.7), (LAND - 0.3, 0.6), (LAND - 0.07, 0.34), (LAND + 0.05, 0.9), (4.1, 0.3), (DUR, 0)], ms=50)
    hold, rel = LAND + 0.15, 0.55
    ped = ensemble(t, D2, raised(t, A_IN, 0.7, hold, rel), 6, 9, 5, 12, cutoff=300 + 900 * raised(t, 0, 2.0), seed=1) + 0.7 * ensemble(t, A2, raised(t, A_IN + 0.05, 0.7, hold, rel), 6, 9, 5, 12, cutoff=360 + 900 * raised(t, 0, 2.0), seed=2)
    m.add(ped * bed, 0, 0.55)
    m.add(np.sin(2 * np.pi * D2 * t) * raised(t, A_IN, 0.5, hold, rel) * bed, 0, 0.3)
    stack = [(D3, A_IN + 0.12, -0.3), (A3, SPLIT, -0.5), (D4, SPLIT + 0.03, 0.45), (Fs4, SPLIT + 0.07, -0.15), (B4, T_S, 0.5), (E5, T_T + 0.03, -0.45), (A5, T_N + 0.03, 0.3)]
    for k, (f, on, p) in enumerate(stack):
        cut = 900 + 3200 * raised(t, on, 1.0)
        v = ensemble(t, f, raised(t, on, 0.42 if f > 400 else 0.55, hold, rel), 8, 14, 7, 14, cutoff=cut, seed=10 + k)
        m.add(v * bed, p, 0.14 if f < 400 else 0.1)
    # blur-in of the first A: breathy air that sharpens into the pedal
    m.add(noise_band(t, A_IN, A_IN + 0.7, 500, 3200, q=1.2, curve=1.4) * raised(t, A_IN, 0.6), 0.0, 0.05)
    # squeeze -> split: inhale, then the crystal strike and the opening air
    src = noise_band(t, 0.0, 0.2, 400, 4000, q=1.0) * 0.8
    m.add(reverse_swell(t, SPLIT, SPLIT - SQ0 + 0.18, src, 1.0), 0.0, 0.5)
    m.add(glass(t, SPLIT + 0.02, D6, 0.9, 0.5), 0.15, 0.1)
    m.add(glass(t, SPLIT + 0.02, A5 * 0.5 * 3 / 3, 1.1, 0.5), -0.25, 0.05)
    m.add(noise_band(t, SPLIT - 0.05, SPLIT + 0.55, 800, 5600, q=1.5, curve=1.3), 0.1, 0.06)
    # the wordmark completes: sub + felt timpani + brass swell, cadence to open D
    boom = np.sin(2 * np.pi * (44 + 36 * np.exp(-np.maximum(t - COMPLETE, 0) / 0.11)) * np.maximum(t - COMPLETE, 0)) * decay(t, COMPLETE, 0.004, 0.75)
    m.add(boom, 0, 0.55)
    m.add(drum(t, COMPLETE, D2, 0.8, 0.18, 1.0), 0, 0.36)
    cut = 380 + 2000 * decay(t, COMPLETE - 0.04, 0.06, 0.5)
    brass = ensemble(t, D3, decay(t, COMPLETE - 0.04, 0.1, 0.9), 6, 11, 4, 18, cutoff=cut, tilt=0.9, seed=31) + 0.8 * ensemble(t, A3, decay(t, COMPLETE - 0.03, 0.1, 0.8), 6, 11, 4, 16, cutoff=cut, tilt=0.9, seed=32) + 0.5 * ensemble(t, D4, decay(t, COMPLETE - 0.02, 0.1, 0.75), 6, 11, 4, 16, cutoff=cut, tilt=0.9, seed=33)
    m.add(brass, 0, 0.3)
    light_sweep(t, m, 0.05)
    # pull-back: reverse swell into the launch
    src2 = noise_band(t, 0.0, 0.25, 200, 2500, q=1.0) * 0.9
    m.add(reverse_swell(t, LAUNCH, LAUNCH - ANTIC + 0.2, src2, 1.2), -0.1, 0.55)
    # the flight
    flight_layers(t, m, 0.36, 0.2, 1.0)
    # lock-in: felt thump + glass + resolved Dadd9
    thump = np.sin(2 * np.pi * (D2 * 0.75 + 55 * np.exp(-np.maximum(t - LAND, 0) / 0.06)) * np.maximum(t - LAND, 0)) * decay(t, LAND, 0.004, 0.32)
    m.add(thump, -0.3, 0.9)
    m.add(drum(t, LAND, D2 * 1.5, 0.35, 0.12, 0.6), -0.2, 0.18)
    m.add(glass(t, LAND + 0.005, D6, 0.7, 0.9), -0.45, 0.24)
    m.add(glass(t, LAND + 0.005, A5, 0.8, 0.8), -0.3, 0.16)
    for f, p, gn in ((E5, -0.5, 0.07), (A5, 0.5, 0.06), (D6, 0.0, 0.04)):
        m.add(ensemble(t, f, decay(t, LAND + 0.01, 0.035, 0.5), 6, 8, 5, 6, cutoff=3500, seed=int(f)), p, gn * 1.1)
    m.add(glass(t, SETTLE_BOTTOM, A5, 0.35, 0.35), -0.4, 0.05)  # the counter-movement coming to rest
    ring_shimmer(t, m, 0.035)
    L, R = spatial(m, 2.0, 0.34)
    return master(highpass(L), highpass(R), fade=0.55)


def variant_b():
    n, t = tgrid(DUR)
    m = Mix(n)
    bed = contour(t, [(0, 0), (0.5, 0.24), (1.05, 0.5), (1.5, 0.62), (COMPLETE, 0.95), (2.35, 0.45), (2.7, 0.5), (LAUNCH, 0.66), (LAND - 0.3, 0.56), (LAND - 0.07, 0.32), (LAND + 0.05, 0.85), (4.1, 0.28), (DUR, 0)], ms=50)
    hold, rel = LAND + 0.15, 0.55
    m.add(np.sin(2 * np.pi * D2 * t) * raised(t, A_IN, 0.6, hold, rel) * bed, 0, 0.4)
    m.add(ensemble(t, D3, raised(t, A_IN + 0.05, 0.8, hold, rel), 6, 10, 5, 10, cutoff=420 + 1100 * raised(t, 0, 2.2), seed=41) * bed, 0, 0.3)
    notes = [(A3, SPLIT, -0.45), (D4, SPLIT + 0.04, 0.4), (Fs4, SPLIT + 0.08, -0.2), (B4, T_S, 0.45), (E5, T_T + 0.03, -0.4), (A5, T_N + 0.03, 0.3)]
    for k, (f, on, p) in enumerate(notes):
        env = raised(t, on, 0.55, hold, rel)
        m.add(choir(t, f, env, ('o', 'a'), (on, on + 1.6), voices=5, seed=50 + k) * bed, p, 0.34)
        m.add(ensemble(t, f * 2, env * 0.5, 6, 10, 6, 8, cutoff=2600, seed=70 + k) * bed, -p, 0.05)
    src = noise_band(t, 0.0, 0.2, 400, 5000, q=1.0) * 0.8
    m.add(reverse_swell(t, SPLIT, SPLIT - SQ0 + 0.2, src, 1.2), 0.0, 0.45)
    m.add(glass(t, SPLIT + 0.02, D6, 1.0, 0.5), 0.15, 0.09)
    m.add(noise_band(t, SPLIT - 0.05, SPLIT + 0.6, 600, 6200, q=1.4, curve=1.3), 0.1, 0.05)
    for dt, g in ((0.0, 0.5), (0.17, 0.3)):  # soft heartbeat as the wordmark completes
        m.add(np.sin(2 * np.pi * (52 + 30 * np.exp(-np.maximum(t - COMPLETE - dt, 0) / 0.09)) * np.maximum(t - COMPLETE - dt, 0)) * decay(t, COMPLETE + dt, 0.006, 0.4), 0, g)
    m.add(choir(t, D3, decay(t, COMPLETE - 0.05, 0.16, 1.0), ('a', 'o'), (COMPLETE, COMPLETE + 1.0), voices=6, seed=90), 0, 0.3)
    m.add(choir(t, A3, decay(t, COMPLETE - 0.04, 0.16, 0.9), ('a', 'o'), (COMPLETE, COMPLETE + 1.0), voices=6, seed=91), 0.2, 0.24)
    light_sweep(t, m, 0.045)
    src2 = noise_band(t, 0.0, 0.25, 250, 3500, q=1.0) * 0.9
    m.add(reverse_swell(t, LAUNCH, LAUNCH - ANTIC + 0.2, src2, 1.4), -0.1, 0.45)
    flight_layers(t, m, 0.24, 0.26, 1.0)
    m.add(np.sin(2 * np.pi * (D2 * 1.5 + 60 * np.exp(-np.maximum(t - LAND, 0) / 0.06)) * np.maximum(t - LAND, 0)) * decay(t, LAND, 0.005, 0.28), -0.25, 0.75)
    m.add(glass(t, LAND + 0.005, D6, 0.9, 0.8), -0.45, 0.2)
    for f, p, gn in ((E5, -0.5, 0.2), (A5, 0.5, 0.16), (D6, 0.0, 0.1)):
        m.add(choir(t, f, decay(t, LAND + 0.01, 0.05, 0.55), ('o', 'u'), (LAND, LAND + 0.7), voices=4, seed=int(f)), p, gn * 0.9)
    m.add(glass(t, SETTLE_BOTTOM, A5, 0.4, 0.3), -0.4, 0.045)
    ring_shimmer(t, m, 0.03)
    L, R = spatial(m, 2.1, 0.38)
    return master(highpass(L, 42), highpass(R, 42), fade=0.6)


if __name__ == '__main__':
    out_dir = HERE.parents[1] / 'public' / 'brand' / 'audio' / 'logo'
    out_dir.mkdir(parents=True, exist_ok=True)
    for name, fn in (('A', variant_a), ('B', variant_b)):
        a = fn()
        write(out_dir / f'tasan-route-{name}.wav', a)
        if '--report' in sys.argv:
            rms = 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9)
            print(name, 'peak dBFS', round(20 * np.log10(np.max(np.abs(a))), 2), 'rms dBFS', round(rms, 1), 'dur', round(a.shape[1] / SR, 2))
        print('wrote', out_dir / f'tasan-route-{name}.wav')
