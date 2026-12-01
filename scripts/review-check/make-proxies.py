"""Create the background proxies for a video's TASAN Review Check.

Reads src/<slug>/review-check.json -> "proxies" ({name: {clip, start, dauer}}), finds the raw DJI clip
via scripts/video_assets.py (portable paths) and writes muted 1920x1080 / 30 fps H.264 proxies to
public/_footage/<slug>/review-check/<name>.mp4 (gitignored; never committed). Final 4K renders read the
same files — regenerate with --height 2160 before a final export if the background must be 4K sharp.

Usage:  python3 scripts/review-check/make-proxies.py naturoparc [--force] [--height 1080]
"""
import argparse, glob, json, os, subprocess, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'scripts'))
import video_assets  # noqa: E402

FFMPEG = os.path.join(REPO, 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('slug')
    ap.add_argument('--force', action='store_true', help='overwrite existing proxies')
    ap.add_argument('--height', type=int, default=1080, choices=[1080, 2160])
    a = ap.parse_args()

    cfg = json.load(open(os.path.join(REPO, 'src', a.slug, 'review-check.json'), encoding='utf-8'))
    proxies = {k: v for k, v in cfg.get('proxies', {}).items() if not k.startswith('_')}
    raw_dir = video_assets.resolve(a.slug).get('raw_dir')
    if not raw_dir:
        sys.exit(f'raw folder for {a.slug} not found (see PROJECT_STATUS.md -> Video Assets)')
    ff = FFMPEG if os.path.exists(FFMPEG) else 'ffmpeg'
    out_dir = os.path.join(REPO, 'public', '_footage', a.slug, 'review-check')
    os.makedirs(out_dir, exist_ok=True)
    width = a.height * 16 // 9
    ok, missing = [], []
    for name, p in proxies.items():
        out = os.path.join(out_dir, f'{name}.mp4')
        if os.path.exists(out) and not a.force:
            ok.append(f'{name} (exists)'); continue
        hits = glob.glob(os.path.join(raw_dir, f"*_{p['clip']}_D.MP4"))
        if not hits:
            missing.append(f"{name}: raw clip {p['clip']} not in {raw_dir}"); continue
        cmd = [ff, '-y', '-loglevel', 'error', '-ss', str(p['start']), '-i', hits[0], '-t', str(p['dauer']),
               '-map', '0:v:0', '-an', '-s', f'{width}x{a.height}', '-r', '30', '-c:v', 'libx264', '-preset', 'medium',
               '-crf', '24', '-g', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
               '-movflags', '+faststart', out]
        subprocess.run(cmd, check=True)
        ok.append(name)
    print(json.dumps({'out_dir': out_dir, 'written_or_present': ok, 'missing': missing}, indent=1))
    if missing:
        sys.exit(2)


if __name__ == '__main__':
    main()
