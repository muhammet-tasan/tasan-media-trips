#!/usr/bin/env python3
"""TASAN brand intro — ONE continuous sound track: the original sound, musically continued past its abrupt end.
Analysis of the original (Kling intro audio, 5.04 s): G major with added 9th (G2 ≈ 98, D3 146, D4 294, G4 392, A4 440,
D5 587, G5 785 Hz); level ~ −26 dB until 4.9 s, then it is simply cut at 5.04 s — right at the logo's arrival (f148.6).
Continuation:
  0 – 4.70 s   original, sample-identical
  4.70 – 4.95  equal-power cross-fade into a re-synthesis of the SAME chord (partials measured 4.40–4.90 s, matched level)
  4.953 s      landing = a musical resolution, not an effect: the suspended 9th (A4) resolves onto the root (G4), and a warm
               low bloom of the root (G1 + G2) gives body — deliberately the dark/warm counterpart of the bright glint peak
  after        natural decay (high partials first), silent well before the composition ends (200 frames = 6.667 s)
Level follows the picture: untouched until the flight start f115 (climax 3.60 s unchanged), then continuously −8 dB
until the arrival, −15 dB right after the landing (the bloom is only a soft colour), then fading out, never rising again.
Usage: python3 scripts/brand/make-continuous-sound.py <original.wav 48 kHz stereo> <out.wav>"""
import sys
import wave

import numpy as np

SR, FPS, FRAMES = 48000, 30, 200
N = int(round(FRAMES / FPS * SR))
XF0, XF1 = 4.70, 4.95  # cross-fade window
LAND = 148.6 / FPS  # arrival
# --flat (user decision 2026-12-02): plain sustained continuation of the original chord - no resolution, no landing
# tone, no decay, no level envelope; the composition fades it out linearly (prop ausblendenAb) to the scene end
FLAT = len(sys.argv) > 3 and sys.argv[3] == '--flat'
rng = np.random.default_rng(5)

w = wave.open(sys.argv[1])
assert w.getframerate() == SR
orig = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float64) / 32768

# --- measure the chord in the last stable part of the original (4.40–4.90 s)
seg = orig[int(4.40 * SR): int(4.90 * SR)].mean(axis=1)
win = np.hanning(len(seg))
spec = np.fft.rfft(seg * win)
freqs = np.fft.rfftfreq(len(seg), 1 / SR)
CHORD = [97.5, 146.0, 196.0, 294.0, 392.5, 440.0, 587.0, 785.0]


def amp_at(f0):
    band = (freqs > f0 * 0.97) & (freqs < f0 * 1.03)
    return 2 * np.abs(spec[band]).max() / win.sum()


amps = {f: amp_at(f) for f in CHORD}
t = np.arange(N) / SR


def partial(f, a, decay, phase):
    # two slightly detuned voices + slow drift = alive, not a test tone
    drift = 1 + 0.0015 * np.sin(2 * np.pi * 0.37 * t + phase)
    y = np.sin(2 * np.pi * f * np.cumsum(drift) / SR + phase) + 0.6 * np.sin(2 * np.pi * f * 1.0025 * t + 2 * phase)
    return a / 1.6 * y * (1.0 if FLAT else np.exp(-np.maximum(0, t - LAND) / decay))


cont = np.zeros(N)
for i, f in enumerate(CHORD):
    a = amps[f]
    decay = 1.25 * (196 / max(f, 196)) ** 0.6  # higher partials die sooner
    if f == 440.0 and not FLAT:  # suspended 9th: resolves onto the root at the landing
        g = 1 - np.clip((t - LAND + 0.04) / 0.22, 0, 1) ** 2
        cont += partial(f, a, decay, i) * g
        cont += partial(392.5, a * 0.8, decay * 1.2, i + 5) * np.clip((t - LAND + 0.04) / 0.22, 0, 1) ** 2
    else:
        cont += partial(f, a, decay, i)
# soft noise floor like the original's (low-passed), fading with the chord
nz = np.fft.irfft(np.fft.rfft(rng.standard_normal(N)) / np.sqrt(1 + (np.fft.rfftfreq(N, 1 / SR) / 900) ** 4), n=N)
floor = np.sqrt((orig[int(4.4 * SR): int(4.9 * SR)].mean(axis=1) ** 2).mean()) * 0.12
cont += nz / np.abs(nz).max() * floor * (1.0 if FLAT else np.exp(-np.maximum(0, t - LAND) / 0.6))
# landing tone (user choice 2026-12-02: "cinematic soft"): a soft, deep cinematic touch-down — a low sub "whoomp" whose
# pitch settles 70 -> 49 Hz (G1), slow 45 ms attack (no click), plus a dark, wide air tail (noise low-passed at 500 Hz)
# that breathes out over ~1 s. Quiet: no new peak, it sits under the decaying chord.
tl = np.maximum(0, t - LAND)
on = t >= LAND
fsub = 49 + 21 * np.exp(-tl / 0.12)
sub = np.sin(2 * np.pi * np.cumsum(fsub) / SR) * np.minimum(1, tl / 0.045) ** 2 * np.exp(-tl / 0.55) * on
spl = np.fft.rfftfreq(N, 1 / SR)
tail = np.fft.irfft(np.fft.rfft(rng.standard_normal(N)) / np.sqrt(1 + (spl / 500) ** 4), n=N)
tail = tail / np.abs(tail).max() * np.minimum(1, tl / 0.12) ** 2 * np.exp(-tl / 0.45) * on
land = sub + 0.5 * tail
if len(sys.argv) < 4:  # --bed: no built-in landing tone (landing stems are separate since 2026-12-02)
    cont += amps[97.5] * 1.4 * land / np.abs(land).max()
# level match: the re-synthesis holds the tonal partials only -> scale it to the original's RMS in 4.40–4.90 s (no dip)
ref = orig[int(4.40 * SR): int(4.90 * SR)].mean(axis=1)
mine = cont[int(4.40 * SR): int(4.90 * SR)]
cont *= min(2.5, np.sqrt((ref ** 2).mean()) / (np.sqrt((mine ** 2).mean()) + 1e-12))
# final fade so the track is truly silent at its end
if not FLAT:
    cont *= np.clip((6.35 - t) / 0.5, 0, 1) ** 2

# --- assemble: original until the cross-fade, equal-power cross-fade, continuation (same in both channels + light width)
out = np.zeros((N, 2))
n_o = min(len(orig), N)
out[:n_o] = orig[:n_o]
xf = np.clip((t - XF0) / (XF1 - XF0), 0, 1)
g_o = np.cos(xf * np.pi / 2)[:, None]
g_c = np.sin(xf * np.pi / 2)[:, None]
d = int(0.003 * SR)
cont_st = np.stack([cont, np.concatenate([np.zeros(d), cont[:-d]]) * 0.9 + cont * 0.1], axis=1)
out = out * g_o + cont_st * g_c

# --- the sound follows the picture: from the flight start (f115, after the untouched climax at 3.60 s) the energy falls
# continuously while the logo shrinks (0 → −8 dB until the arrival), drops once more on the landing (→ −15 dB within
# 6 frames, the soft bloom is only a gentle colour inside this drop), then fades to silence by f186 — never rising again.
fr = t * FPS
db = np.where(fr < 115, 0.0,
     np.where(fr < 148.6, -8.0 * (0.5 - 0.5 * np.cos(np.pi * (fr - 115) / 33.6)),
     np.where(fr < 154.6, -8.0 - 7.0 * (0.5 - 0.5 * np.cos(np.pi * (fr - 148.6) / 6.0)), -15.0)))
gain = 10 ** (db / 20) * np.where(fr < 154.6, 1.0, np.cos(np.clip((fr - 154.6) / (186 - 154.6), 0, 1) * np.pi / 2) ** 2)
if not FLAT:
    out *= gain[:, None]

wo = wave.open(sys.argv[2], 'wb')
wo.setnchannels(2)
wo.setsampwidth(2)
wo.setframerate(SR)
wo.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
wo.close()


def rms_db(a, b):
    s = out[int(a * SR): int(b * SR)]
    return 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-12)


print('measured chord amplitudes:', {f: round(20 * np.log10(a + 1e-12), 1) for f, a in amps.items()})
print('RMS original 4.4–4.7 s %.1f dB | cross-fade 4.7–4.95 %.1f | landing 4.95–5.3 %.1f | 5.5–6.0 %.1f | 6.35–end %.1f' % (rms_db(4.4, 4.7), rms_db(4.7, 4.95), rms_db(4.95, 5.3), rms_db(5.5, 6.0), rms_db(6.35, N / SR)))
print('peak %.1f dBFS, identical to the original until the flight start (f115): %s' % (20 * np.log10(np.abs(out).max()), bool(np.allclose(out[: int(115 / FPS * SR)], orig[: int(115 / FPS * SR)], atol=1e-4))))
