#!/usr/bin/env python3
"""tools/fetch_media.py: fonts and the site's own photography, at full size.

Fonts come from Google Fonts (variable woff2, latin subset) and are self-hosted.
Photos come from the image CDNs that served the live site (not the throttled page host):
each instant-site image is fetched at its largest published variant (2000x2000 box).
Untouched originals land in assets/source/; nothing here alters a pixel.

  python3 -I tools/fetch_media.py <project-dir> [extra-url ...]
"""
import concurrent.futures as cf
import json
import os
import subprocess
import sys

PROJ = os.path.abspath(sys.argv[1])
SRC = os.path.join(PROJ, 'assets', 'source')
FONTS = os.path.join(PROJ, 'src', 'assets', 'fonts')
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

FONT_FILES = {
    'big-shoulders-display.woff2': 'https://fonts.gstatic.com/s/bigshouldersdisplay/v24/fC1_PZJEZG-e9gHhdI4-NBbfd2ys3SjJCx1czNDuDJAM2w.woff2',
    'instrument-serif.woff2': 'https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjnTLgNs.woff2',
    'instrument-serif-italic.woff2': 'https://fonts.gstatic.com/s/instrumentserif/v5/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjjH7Motmp5g.woff2',
    'inter-tight.woff2': 'https://fonts.gstatic.com/s/intertight/v9/NGSwv5HMAFg6IuGlBNMjxLsH8ahuQ2e8.woff2',
}

A = 'https://dfvc2y3mjtc8v.cloudfront.net/30618039/'
B = 'https://dhgf5mcbrms62.cloudfront.net/30618039/'
# name -> (cdn base, block/id, ext). Every one is an image the live home page shows.
SITE = {
    'slide-1': (A, 'slider-dg2GrJ/nVtGz6l', 'jpg'), 'slide-2': (A, 'slider-dg2GrJ/xohKY2Q', 'jpg'),
    'slide-3': (A, 'slider-dg2GrJ/hOA0IXV', 'jpg'), 'slide-4': (A, 'slider-dg2GrJ/GQLY0BI', 'jpg'),
    'slide-5': (A, 'slider-dg2GrJ/ZGobiVB', 'jpg'), 'slide-6': (A, 'slider-dg2GrJ/1BiJhTM', 'jpg'),
    'slide-7': (B, 'slider-dg2GrJ/ZhbHlQx', 'png'), 'slide-8': (A, 'slider-dg2GrJ/Vkn7Nxl', 'jpg'),
    'slide-9': (A, 'slider-dg2GrJ/4yiDuch', 'jpg'),
    'cover-gameon': (B, 'cover-scjtgG/IP4sGkA', 'jpg'), 'cover-bhvisw': (B, 'cover-bhvisw/7p5SHd3', 'jpg'),
    'cover-shoes': (A, 'cover-t6fGjR/qAMHTu3', 'jpg'), 'cover-polos': (A, 'cover-N5KCz5/kPJYMWC', 'jpg'),
    'cta-shoes': (A, 'call-to-action-pxLdBW/G3BHrq1', 'png'), 'cta-sx': (A, 'call-to-action-6kk7no/Ji75foc', 'png'),
    'logo': (B, 'header-GKD8Mj/0fjX4NK', 'png'),
}


def get(url, dest):
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return dest, 'kept'
    # curl, because this machine's Python has no CA bundle (urllib failed certificate checks)
    r = subprocess.run(['curl', '-sSL', '--fail', '--max-time', '90', '-A', UA, '-o', dest, url], capture_output=True, text=True)
    if r.returncode != 0:  # recorded, never silently dropped
        if os.path.exists(dest):
            os.remove(dest)
        return dest, f'FAILED curl {r.returncode} {r.stderr.strip()[:120]}'
    return dest, f'{os.path.getsize(dest)} B'


def main():
    os.makedirs(SRC, exist_ok=True)
    os.makedirs(FONTS, exist_ok=True)
    jobs = [(u, os.path.join(FONTS, n)) for n, u in FONT_FILES.items()]
    for name, (base, block, ext) in SITE.items():
        # the largest published variant first; the 1200 box is the fallback
        jobs.append((f'{base}{block}-2000x2000.{ext}', os.path.join(SRC, f'{name}.{ext}')))
    for extra in sys.argv[2:]:
        jobs.append((extra, os.path.join(SRC, extra.rstrip('/').split('/')[-2] + '-' + extra.split('/')[-1])))
    log = {}
    with cf.ThreadPoolExecutor(6) as ex:
        for dest, res in ex.map(lambda j: get(*j), jobs):
            log[os.path.relpath(dest, PROJ)] = res
    for name, (base, block, ext) in SITE.items():
        d = os.path.join(SRC, f'{name}.{ext}')
        if not os.path.exists(d):
            dest, res = get(f'{base}{block}-1200x1200.{ext}', d)
            log[os.path.relpath(dest, PROJ)] = 'fallback 1200: ' + res
    with open(os.path.join(PROJ, 'audit', 'media-fetch.json'), 'w') as f:
        json.dump(log, f, indent=1)
    bad = {k: v for k, v in log.items() if 'FAILED' in str(v)}
    print(f'{len(log)} files, {len(bad)} failed')
    for k, v in bad.items():
        print(' ', k, v)


if __name__ == '__main__':
    main()
