#!/usr/bin/env python3
"""Nature-plate preview of the TRANSPARENT crystal export exactly as CapCut would use it: decodes the ProRes-4444 .mov (alpha) back to
RGBA frames, composites over real footage plates (bright sky / dark forest / busy foliage, public/_brandtest/*.mp4), writes
1080p MP4s with the sonic logo and an optional v4-vs-v5 side-by-side.
Usage: python3 scripts/brand/crystal-nature-preview.py <v5_dir> <v4_dir>"""
import subprocess, sys, wave, shutil
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
FF = ['npx', 'remotion', 'ffmpeg', '-y', '-loglevel', 'error']
v5, v4 = (Path(a).resolve() for a in sys.argv[1:3])
tmp = v5 / '_prev'
shutil.rmtree(tmp, ignore_errors=True)
tmp.mkdir()
N = 125  # 4.15 s @ 30 fps


def run(args):
    subprocess.run(FF + args, check=True, cwd=ROOT, shell=True)


def rel(p): return Path(p).relative_to(ROOT).as_posix()


def decode_alpha(mov, name):
    d = tmp / name; d.mkdir()
    run(['-i', rel(mov), '-s', '1920x1080', '-pix_fmt', 'rgba', rel(d / 'f-%03d.png')])
    return d


def decode_plate(n):
    d = tmp / ('plate_' + n); d.mkdir()
    run(['-i', f'public/_brandtest/{n}.mp4', '-frames:v', str(N), '-s', '1920x1080', rel(d / 'p-%03d.png')])
    return d


def comp(plate, fg):
    p = np.asarray(Image.open(plate).convert('RGB'), dtype=np.float32) / 255
    f = np.asarray(Image.open(fg).convert('RGBA'), dtype=np.float32) / 255
    a = f[..., 3:4]
    return Image.fromarray(((f[..., :3] * a + p * (1 - a)) * 255 + 0.5).astype(np.uint8))


a5 = decode_alpha(v5 / 'TASAN_Kristall2_alpha.mov', 'a5')
a4 = decode_alpha(v4 / 'TASAN_Kristall_alpha.mov', 'a4')
plates = {n: decode_plate(n) for n in ('bright', 'dark', 'busy')}


def fgpath(d, i): return d / f'f-{min(i + 1, 96):03d}.png'


seq = tmp / 'seq'; seq.mkdir()
k = 0
for n, pd in plates.items():
    for i in range(N):
        comp(pd / f'p-{i + 1:03d}.png', fgpath(a5, i)).save(seq / f's-{k:04d}.png'); k += 1
cmp_ = tmp / 'cmp'; cmp_.mkdir()
for i in range(N):
    pl = pd = plates['busy'] / f'p-{i + 1:03d}.png'
    l = comp(pl, fgpath(a4, i)).resize((960, 540), Image.LANCZOS); r = comp(pl, fgpath(a5, i)).resize((960, 540), Image.LANCZOS)
    c = Image.new('RGB', (1920, 540)); c.paste(l, (0, 0)); c.paste(r, (960, 0)); c.save(cmp_ / f'c-{i:03d}.png')

wavdir = ROOT / 'public/brand/audio/logo'
for X in 'AB':
    w = wave.open(str(wavdir / f'tasan-cry2-{X}.wav')); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2)
    seg = np.zeros((int(N / 30 * 48000), 2), '<i2'); m = min(len(a), len(seg)); seg[:m] = a[:m]
    out = tmp / f'a3{X}.wav'
    with wave.open(str(out), 'wb') as o:
        o.setnchannels(2); o.setsampwidth(2); o.setframerate(48000); o.writeframes(np.tile(seg, (3, 1)).tobytes())
    run(['-framerate', '30', '-i', rel(seq / 's-%04d.png'), '-i', rel(out), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', rel(v5 / f'TASAN_Kristall2_Natur_Sound-{X}.mp4')])
run(['-framerate', '30', '-i', rel(cmp_ / 'c-%03d.png'), '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', rel(v5 / 'Vergleich_Kristall_v1_vs_v2_Laub.mp4')])
# stills for review
for n, i in (('bright', 40), ('dark', 44), ('busy', 50)):
    pass
for tag, idx in (('a', 40), ('b', 125 + 50), ('c', 250 + 90)):
    shutil.copy(seq / f's-{idx:04d}.png', v5 / f'_still_{tag}.png')
shutil.rmtree(tmp, ignore_errors=True)
print('ok')
