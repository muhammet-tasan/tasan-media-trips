#!/usr/bin/env python3
"""Nature-plate preview of the TRANSPARENT brand-motion export exactly as CapCut reads it: decodes the ProRes-4444 .mov (alpha) back to
RGBA frames, composites over real footage plates (public/_brandtest/{bright,dark,busy}.mp4), writes 1080p MP4s with the sonic logo,
plus an optional side-by-side with an older version.
Usage: python3 scripts/brand/motion-nature-preview.py <v6_dir> <mov name> <old_mov relative path> [old_frames]"""
import subprocess, sys, wave, shutil
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
FF = ['npx', 'remotion', 'ffmpeg', '-y', '-loglevel', 'error']
v6 = Path(sys.argv[1]).resolve()
mov = sys.argv[2]
old = Path(sys.argv[3]).resolve()
old_n = int(sys.argv[4]) if len(sys.argv) > 4 else 96
tmp = v6 / '_prev'
shutil.rmtree(tmp, ignore_errors=True)
tmp.mkdir()
N = 146  # 4.87 s @ 30 fps


def rel(p): return Path(p).relative_to(ROOT).as_posix()


def run(args): subprocess.run(FF + args, check=True, cwd=ROOT, shell=True)


def decode(src, name):
    d = tmp / name; d.mkdir()
    run(['-i', rel(src), '-s', '1920x1080', '-pix_fmt', 'rgba', rel(d / 'f-%03d.png')])
    return d, len(list(d.glob('f-*.png')))


def plate(n):
    d = tmp / ('p_' + n); d.mkdir()
    run(['-i', f'public/_brandtest/{n}.mp4', '-frames:v', str(N), '-s', '1920x1080', rel(d / 'p-%03d.png')])
    return d


def comp(p, fg):
    a = np.asarray(Image.open(p).convert('RGB'), dtype=np.float32) / 255
    f = np.asarray(Image.open(fg).convert('RGBA'), dtype=np.float32) / 255
    al = f[..., 3:4]
    return Image.fromarray(((f[..., :3] * al + a * (1 - al)) * 255 + 0.5).astype(np.uint8))


new_d, new_n = decode(v6 / mov, 'new')
old_d, old_cnt = decode(old, 'old')
print('decoded frames', new_n, old_cnt)
fg = lambda d, n, i: d / f'f-{min(i + 1, n):03d}.png'
plates = {n: plate(n) for n in ('bright', 'dark', 'busy')}
seq = tmp / 'seq'; seq.mkdir()
k = 0
for n, pd in plates.items():
    for i in range(N):
        comp(pd / f'p-{i + 1:03d}.png', fg(new_d, new_n, i)).save(seq / f's-{k:04d}.png'); k += 1
cmpd = tmp / 'cmp'; cmpd.mkdir()
for i in range(N):
    pl = plates['busy'] / f'p-{i + 1:03d}.png'
    l = comp(pl, fg(old_d, old_cnt, i)).resize((960, 540), Image.LANCZOS)
    r = comp(pl, fg(new_d, new_n, i)).resize((960, 540), Image.LANCZOS)
    c = Image.new('RGB', (1920, 540)); c.paste(l, (0, 0)); c.paste(r, (960, 0)); c.save(cmpd / f'c-{i:03d}.png')
wavdir = ROOT / 'public/brand/audio/logo'
for X in 'AB':
    w = wave.open(str(wavdir / f'tasan-route-{X}.wav')); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2)
    seg = np.zeros((int(N / 30 * 48000), 2), '<i2'); m = min(len(a), len(seg)); seg[:m] = a[:m]
    out = tmp / f'a3{X}.wav'
    with wave.open(str(out), 'wb') as o:
        o.setnchannels(2); o.setsampwidth(2); o.setframerate(48000); o.writeframes(np.tile(seg, (3, 1)).tobytes())
    run(['-framerate', '30', '-i', rel(seq / 's-%04d.png'), '-i', rel(out), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', rel(v6 / f'TASAN_Route_Natur_Sound-{X}.mp4')])
# comparison with sound A (single plate)
wa = tmp / 'a1A.wav'
w = wave.open(str(wavdir / 'tasan-route-A.wav')); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2)
seg = np.zeros((int(N / 30 * 48000), 2), '<i2'); m = min(len(a), len(seg)); seg[:m] = a[:m]
with wave.open(str(wa), 'wb') as o:
    o.setnchannels(2); o.setsampwidth(2); o.setframerate(48000); o.writeframes(seg.tobytes())
run(['-framerate', '30', '-i', rel(cmpd / 'c-%03d.png'), '-i', rel(wa), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', rel(v6 / 'Vergleich_Kristall2_vs_Route_Laub.mp4')])
for tag, idx in (('a', 60), ('b', 146 + 100), ('c', 292 + 135)):
    shutil.copy(seq / f's-{idx:04d}.png', v6 / f'_still_{tag}.png')
shutil.rmtree(tmp, ignore_errors=True)
print('ok')
