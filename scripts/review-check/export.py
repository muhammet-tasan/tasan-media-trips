"""TASAN Review Check — export helper (render + technical check). Nothing is rendered unless you call it.

Two deliverables (docs/PRODUCTION_STANDARDS.md §10 / §12.11 / §14.6):
  mp4        complete sequence WITH our footage (focus pull, grade) -> H.264 4K, standard §10 (remotion.config.ts)
  alpha      overlay WITHOUT footage (composition ...-Transparent) -> ProRes 4444 + alpha, 1920x1080, muted
  alpha-test a short excerpt of the overlay (one section) to check CapCut's ProRes 4444 alpha handling first
  check      ffprobe + alpha analysis of an existing .mov/.mp4

Usage (from the repo root; final exports only after design approval):
  python3 scripts/review-check/export.py alpha-test ReviewCheck-NaturOparC-Transparent --frames 150-365
  python3 scripts/review-check/export.py alpha ReviewCheck-NaturOparC-Transparent
  python3 scripts/review-check/export.py mp4 ReviewCheck-NaturOparC
  python3 scripts/review-check/export.py check out/naturoparc/review-check/<file>.mov [--frame 120]
Output: out/<slug>/review-check/ (out/ is never committed). Slug = part after "ReviewCheck-" (lower case) or --slug.
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NPX = shutil.which('npx') or 'npx'


def run(args, capture=False):
    print('>', ' '.join(args), flush=True)
    r = subprocess.run([NPX] + args, cwd=ROOT, capture_output=capture, text=True)
    if r.returncode != 0:
        if capture:
            sys.stderr.write(r.stderr or '')
        sys.exit(r.returncode)
    return r.stdout if capture else ''


def out_path(comp, slug, suffix, ext):
    slug = slug or comp.split('-')[1].lower()
    d = os.path.join(ROOT, 'out', slug, 'review-check')
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, f'{comp}{suffix}.{ext}')


def check(path, frame=None):
    probe = run(['remotion', 'ffprobe', '-v', 'error', '-show_entries',
                 'stream=codec_type,codec_name,profile,width,height,r_frame_rate,pix_fmt,color_space,color_range',
                 '-show_entries', 'format=duration,size', '-of', 'default=nw=1', path], capture=True)
    print(probe.strip())
    if 'codec_type=audio' in probe:
        print('WARN: file has an audio stream (overlays should be rendered --muted)')
    if not path.lower().endswith('.mov'):
        return
    has_alpha = 'yuva' in probe
    print('alpha channel in pixel format:', 'yes' if has_alpha else 'NO')
    try:
        from PIL import Image
    except ImportError:
        print('Pillow missing: alpha pixel analysis skipped')
        return
    tmp = tempfile.mkdtemp()
    frames = [0, frame if frame is not None else 120]
    for n in frames:
        png = os.path.join(tmp, f'f{n}.png')
        run(['remotion', 'ffmpeg', '-v', 'error', '-y', '-i', path, '-ss', f'{n / 30:.4f}', '-frames:v', '1', '-pix_fmt', 'rgba', png], capture=True)
        if not os.path.exists(png):
            print(f'frame {n}: not available')
            continue
        a = Image.open(png).getchannel('A')
        hist = a.histogram()
        total = sum(hist)
        print(f'frame {n}: alpha min {a.getextrema()[0]} max {a.getextrema()[1]} | transparent {hist[0] / total:.1%} | '
              f'opaque {hist[255] / total:.1%} | partial {(total - hist[0] - hist[255]) / total:.1%}')
    print('Pixel check is technical only — whether CapCut shows edges/shadows correctly must be judged in CapCut.')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('mode', choices=['alpha-test', 'alpha', 'mp4', 'check'])
    ap.add_argument('target', help='composition id (render modes) or file path (check)')
    ap.add_argument('--frames', help='frame range, e.g. 150-365 (alpha-test: required)')
    ap.add_argument('--scale', type=float, help='render scale (mp4 default 2 = 4K; alpha default 1 = 1920x1080, §12.11)')
    ap.add_argument('--slug')
    ap.add_argument('--frame', type=int, help='check: frame for the alpha analysis (default 120)')
    a = ap.parse_args()

    if a.mode == 'check':
        check(a.target, a.frame)
        return
    if a.mode == 'alpha-test' and not a.frames:
        ap.error('alpha-test needs --frames (one section, see analysis/<slug>/REVIEW_CHECK.md)')
    entry = 'src/index.ts'
    if a.mode == 'mp4':
        out = out_path(a.target, a.slug, '', 'mp4')
        args = ['remotion', 'render', entry, a.target, out, f'--scale={a.scale or 2}']
    else:
        out = out_path(a.target, a.slug, '_alpha-test' if a.mode == 'alpha-test' else '_alpha', 'mov')
        args = ['remotion', 'render', entry, a.target, out, '--config=remotion.alpha.config.ts', '--muted', f'--scale={a.scale or 1}']
    if a.frames:
        args.append(f'--frames={a.frames}')
    run(args)
    check(out, a.frame)
    print('written:', os.path.relpath(out, ROOT))


if __name__ == '__main__':
    main()
