"""TASAN Review Check — modular transparent export + technical check. Nothing is rendered unless you call it.

Remotion delivers graphics only (transparent, footage-independent); backgrounds, cuts, voice-over and music live in
CapCut (docs/PRODUCTION_STANDARDS.md §10 / §12.11 / §14.6). Every part is its own composition, so each file starts
fully transparent and ends when its exit animation has finished:
  <Prefix>                 whole Review Check (intro + all sections)
  <Prefix>-Intro           intro only
  <Prefix>-Abschnitt-<n>   one review section

Usage (repo root; the bundle is built once per call):
  python3 scripts/review-check/export.py render ReviewCheck-NaturOparC --teile 1                 # quick test: section 1, 1080p
  python3 scripts/review-check/export.py render ReviewCheck-NaturOparC --teile alle --aufloesung 2160 --final
  python3 scripts/review-check/export.py render ReviewCheck-NaturOparC --teile intro,3,gesamt --format webm
  python3 scripts/review-check/export.py vergleich ReviewCheck-NaturOparC --teil 1               # short format comparison
  python3 scripts/review-check/export.py check out/naturoparc/review-check/<file>
Options: --format prores (ProRes 4444 + alpha, default) | webm (VP9 + alpha) · --aufloesung 1080 (test, default) | 2160
(final production) · --final hides the draft badge · --frames A-B renders an excerpt of a single part.
Files: out/<slug>/review-check/<slug>-review-check_<nn-part>_<res>p.<mov|webm>; with --final in .../review-check/final/
(out/ is never committed). CapCut: ProRes 4444 alpha confirmed by the user (2026-12-02).
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NPX = shutil.which('npx') or 'npx'
FORMATS = {
    # DEFAULT. ProRes 4444: 4:4:4 colour + alpha, intra codec for editing, practically lossless (PSNR > 60 dB);
    # remotion.overlay.config.ts = 8-bit alpha; Rec. 709 tags added afterwards by a lossless remux (tag_bt709)
    'prores': {'ext': 'mov', 'args': ['--config=remotion.overlay.config.ts']},
    # Option. VP9 + alpha (WebM): ~100x smaller, but 4:2:0 + lossy — paper texture smoothed, edge errors up to 60/255,
    # faint alpha (<= 2/255) outside the graphics; whether CapCut reads WebM alpha must be tested
    'webm': {'ext': 'webm', 'args': ['--codec=vp9', '--pixel-format=yuva420p', '--image-format=png', '--color-space=bt709']},
}


def run(args, capture=False, quiet=False):
    if not quiet:
        print('>', ' '.join(args), flush=True)
    r = subprocess.run([NPX] + args, cwd=ROOT, capture_output=capture or quiet, text=True)
    if r.returncode != 0:
        sys.stderr.write((r.stderr or '') + (r.stdout or '')[-2000:])
        sys.exit(r.returncode)
    return r.stdout or ''


def slugify(text):
    t = unicodedata.normalize('NFKD', text.replace('ß', 'ss').replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue')
                              .replace('Ä', 'Ae').replace('Ö', 'Oe').replace('Ü', 'Ue'))
    t = re.sub(r'[^a-zA-Z0-9]+', '-', t.encode('ascii', 'ignore').decode()).strip('-').lower()
    return t[:40].rstrip('-')


def video_slug(prefix, slug):
    return slug or prefix.split('-')[1].lower()


def section_names(slug):
    p = os.path.join(ROOT, 'src', slug, 'review-check.json')
    if not os.path.exists(p):
        return {}
    inhalt = json.load(open(p, encoding='utf-8'))['inhalt']
    n = min(inhalt.get('anzahlFragen', len(inhalt['fragen'])), len(inhalt['fragen']))
    return {i + 1: slugify(q.get('ueberschrift') or q.get('frage') or f'abschnitt-{i + 1}') for i, q in enumerate(inhalt['fragen'][:n])}


def bundle():
    d = tempfile.mkdtemp(prefix='rc-bundle-')
    run(['remotion', 'bundle', 'src/index.ts', '--out-dir', d], quiet=True)
    return d


def compositions(serve):
    out = run(['remotion', 'compositions', serve], capture=True, quiet=True)
    return [l.split()[0] for l in out.splitlines() if re.match(r'^\S+\s+\d+\s+\d+x\d+\s', l.strip())]


def parts_for(prefix, teile, comps, names):
    sections = sorted(int(c.rsplit('-', 1)[1]) for c in comps if c.startswith(prefix + '-Abschnitt-'))
    wanted = []
    for t in [x.strip() for x in teile.split(',')]:
        if t == 'alle':
            wanted += ['intro'] + [str(n) for n in sections] + ['gesamt']
        else:
            wanted.append(t)
    result = []
    for t in dict.fromkeys(wanted):
        if t == 'gesamt':
            result.append((prefix, 'gesamt'))
        elif t == 'intro':
            result.append((prefix + '-Intro', '00-intro'))
        elif t.isdigit() and int(t) in sections:
            n = int(t)
            result.append((f'{prefix}-Abschnitt-{n}', f'{n:02d}-{names.get(n, "abschnitt")}'))
        else:
            sys.exit(f'unknown part "{t}" (available: intro, {", ".join(map(str, sections))}, gesamt, alle)')
    return result


def render_part(serve, comp, out, fmt, scale, final, frames=None):
    args = ['remotion', 'render', serve, comp, out, '--muted', f'--scale={scale}'] + FORMATS[fmt]['args']
    if final:
        args.append('--props={"entwurfsHinweis":false}')
    if frames:
        args.append(f'--frames={frames}')
    run(args, quiet=True)
    if fmt == 'prores':
        tag_bt709(out)


def tag_bt709(path):
    """Lossless remux that writes Rec. 709 colour tags into the MOV (Remotion leaves ProRes untagged)."""
    tmp = path + '.tagged.mov'
    run(['remotion', 'ffmpeg', '-v', 'error', '-y', '-i', path, '-c', 'copy', '-color_primaries', 'bt709', '-color_trc', 'bt709',
         '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+write_colr', tmp], quiet=True)
    os.replace(tmp, path)


def probe(path):
    out = run(['remotion', 'ffprobe', '-v', 'error', '-show_entries',
               'stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,color_space,color_primaries,color_transfer:stream_tags=alpha_mode',
               '-show_entries', 'format=duration,size', '-of', 'default=nw=1', path], capture=True, quiet=True)
    return dict(l.split('=', 1) for l in out.strip().splitlines() if '=' in l)


def alpha_stats(path, frame):
    try:
        from PIL import Image
    except ImportError:
        return None
    png = os.path.join(tempfile.mkdtemp(), 'f.png')
    dec = ['-c:v', 'libvpx-vp9'] if path.lower().endswith('.webm') else []
    run(['remotion', 'ffmpeg', '-v', 'error', '-y'] + dec + ['-i', path, '-ss', f'{max(0, frame / 30 - 0.01):.4f}', '-frames:v', '1', '-pix_fmt', 'rgba', png], capture=True, quiet=True)
    if not os.path.exists(png):
        return None
    a = Image.open(png).getchannel('A')
    h = a.histogram()
    t = sum(h)
    return {'transparent': h[0] / t, 'opaque': h[255] / t, 'partial': (t - h[0] - h[255]) / t, 'png': png}


def check(path, frame=100):
    p = probe(path)
    mb = int(p.get('size', 0)) / 1e6
    dur = float(p.get('duration', 0) or 0)
    alpha = 'yuva' in p.get('pix_fmt', '') or p.get('TAG:alpha_mode') == '1'
    print(f'{os.path.basename(path)}: {p.get("codec_name")} {p.get("profile", "")} {p.get("width")}x{p.get("height")} '
          f'{p.get("r_frame_rate")} {p.get("pix_fmt")} colour={p.get("color_space", "?")}/{p.get("color_primaries", "?")}/{p.get("color_transfer", "?")} '
          f'{dur:.2f}s {mb:.1f} MB ({mb / dur if dur else 0:.1f} MB/s) alpha={"yes" if alpha else "NO"}')
    for n in (0, frame):
        s = alpha_stats(path, n)
        if s:
            print(f'  frame {n}: transparent {s["transparent"]:.1%} | opaque {s["opaque"]:.1%} | partial {s["partial"]:.1%}')
    print('  technical check only — CapCut display must be judged in CapCut')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('mode', choices=['render', 'vergleich', 'check'])
    ap.add_argument('target', help='composition prefix (render/vergleich) or file (check)')
    ap.add_argument('--teile', default='alle', help='alle | intro | gesamt | section numbers, comma separated')
    ap.add_argument('--teil', default='1', help='vergleich: which part to compare (default section 1)')
    ap.add_argument('--format', choices=list(FORMATS), default='prores')
    ap.add_argument('--aufloesung', choices=['1080', '2160'], default='1080')
    ap.add_argument('--final', action='store_true', help='hide the draft badge')
    ap.add_argument('--frames', help='excerpt A-B (single part only)')
    ap.add_argument('--frame', type=int, default=100, help='check: frame for the alpha analysis')
    ap.add_argument('--slug')
    a = ap.parse_args()

    if a.mode == 'check':
        check(a.target, a.frame)
        return
    slug = video_slug(a.target, a.slug)
    outdir = os.path.join(ROOT, 'out', slug, 'review-check', *(['final'] if a.final and a.mode == 'render' else []))
    os.makedirs(outdir, exist_ok=True)
    print('bundling once …', flush=True)
    serve = bundle()
    try:
        export(a, slug, outdir, serve)
    finally:
        shutil.rmtree(serve, ignore_errors=True)  # the bundle contains a full copy of public/ (~400 MB)


def export(a, slug, outdir, serve):
    comps = compositions(serve)
    names = section_names(slug)
    if a.mode == 'vergleich':
        comp, label = parts_for(a.target, a.teil, comps, names)[0]
        for fmt, res in [('prores', '1080'), ('webm', '1080'), ('prores', '2160'), ('webm', '2160')]:
            out = os.path.join(outdir, f'vergleich_{slug}-review-check_{label}_{res}p_{fmt}.{FORMATS[fmt]["ext"]}')
            render_part(serve, comp, out, fmt, 1 if res == '1080' else 2, a.final)
            check(out, a.frame)
        return
    parts = parts_for(a.target, a.teile, comps, names)
    if a.frames and len(parts) != 1:
        sys.exit('--frames only with a single part')  # (bundle is removed by main's finally)
    for comp, label in parts:
        out = os.path.join(outdir, f'{slug}-review-check_{label}_{a.aufloesung}p.{FORMATS[a.format]["ext"]}')
        print(f'rendering {comp} -> {os.path.relpath(out, ROOT)}', flush=True)
        render_part(serve, comp, out, a.format, 1 if a.aufloesung == '1080' else 2, a.final, a.frames)
        check(out, a.frame)


if __name__ == '__main__':
    main()
