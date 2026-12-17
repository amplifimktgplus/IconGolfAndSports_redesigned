#!/usr/bin/env python3
"""tools/brand_logos.py: the brand logos, from the brand images Icon's own store shows (its category images).

  python3 -I tools/brand_logos.py fetch    download each brand's store image into assets/source/brands/
  python3 -I tools/brand_logos.py sheet    contact sheet for review: audit/review/brand-logos.jpg
  python3 -I tools/brand_logos.py build    cut each logo from its background into src/assets/brands/<slug>.png
                                           (alpha = the mark, any colour; CSS makes it white or ink)
Reads audit/brands.json (name, slug, image) written from src/data.mjs.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(PROJ, 'assets', 'source', 'brands')
OUT = os.path.join(PROJ, 'src', 'assets', 'brands')
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
BRANDS = json.load(open(os.path.join(PROJ, 'audit', 'brands.json')))


def src_path(b):
    ext = os.path.splitext(b['image'].split('?')[0])[1].lower() or '.jpg'
    return os.path.join(SRC, b['slug'] + ext)


def fetch():
    os.makedirs(SRC, exist_ok=True)
    for b in BRANDS:
        p = src_path(b)
        if os.path.exists(p) and os.path.getsize(p) > 0:
            continue
        r = subprocess.run(['curl', '-sS', '-f', '-L', '--max-time', '40', '-A', UA, '-o', p, b['image']], capture_output=True, text=True)
        print(b['slug'], 'ok' if r.returncode == 0 else 'FAIL %s %s' % (r.returncode, r.stderr.strip()[:80]))


def sheet():
    tiles = []
    for b in BRANDS:
        p = src_path(b)
        if not os.path.exists(p):
            continue
        im = Image.open(p).convert('RGBA')
        bg = Image.new('RGBA', im.size, (200, 200, 200, 255))
        bg.alpha_composite(im)
        t = bg.convert('RGB')
        t.thumbnail((220, 150))
        c = Image.new('RGB', (240, 190), (255, 255, 255))
        c.paste(t, ((240 - t.width) // 2, 8))
        ImageDraw.Draw(c).text((8, 170), '%s %dx%d' % (b['slug'], im.width, im.height), fill=(200, 0, 0))
        tiles.append(c)
    cols = 6
    rows = (len(tiles) + cols - 1) // cols
    s = Image.new('RGB', (cols * 240, rows * 190), (255, 255, 255))
    for i, t in enumerate(tiles):
        s.paste(t, ((i % cols) * 240, (i // cols) * 190))
    s.save(os.path.join(PROJ, 'audit', 'review', 'brand-logos.jpg'), quality=82)
    print('sheet', s.size)


def cut(im, override=None):
    """alpha from the distance to the background colour (read from the border), so a dark logo on white and a light
    logo on a dark field both come out as the mark alone; then trim to the mark with a small margin"""
    rgba = im.convert('RGBA')
    a = np.asarray(rgba, dtype=np.float32)
    rgb, alpha = a[..., :3], a[..., 3] / 255
    if override == 'warm':                              # a coloured fill inside a black outline (Loudmouth): keep the fill
        mask = np.clip((((rgb[..., 0] + rgb[..., 1]) / 2 - rgb[..., 2]) - 60) / 60, 0, 1) * (rgb[..., 0] > 120) * alpha
    elif alpha.min() < 0.5 and (alpha < 0.1).mean() > 0.2 and not override:
        mask = alpha                                    # already transparent: keep its own alpha
    else:
        border = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
        bgc = np.median(border, axis=0) if override is None else np.array(override, dtype=np.float32)
        d = np.sqrt(((rgb - bgc) ** 2).sum(-1))
        mask = np.clip((d - 28) / 60, 0, 1) * alpha
    m = Image.fromarray((mask * 255).astype(np.uint8))
    box = m.point(lambda v: 255 if v > 40 else 0).getbbox()
    if not box:
        return None
    pad = 4                                             # the same clear margin on every side, even where the store's
    m = m.crop(box)                                     # own image runs the mark to its edge (FootJoy, Sof Sole)
    framed = Image.new('L', (m.width + 2 * pad, m.height + 2 * pad), 0)
    framed.paste(m, (pad, pad))
    m = framed
    out = Image.new('RGBA', m.size, (17, 17, 17, 0))
    out.putalpha(m)
    if out.height > 160:                                # store at a sensible size: 160 px tall at most
        out = out.resize((round(out.width * 160 / out.height), 160), Image.LANCZOS)
    return out


def build():
    os.makedirs(OUT, exist_ok=True)
    over = json.load(open(os.path.join(PROJ, 'tools', 'brand_logos.json'))) if os.path.exists(os.path.join(PROJ, 'tools', 'brand_logos.json')) else {}
    rep = {}
    for b in BRANDS:
        p = src_path(b)
        cfg = over.get(b['slug'], {})
        if cfg.get('skip') or not os.path.exists(p):
            rep[b['slug']] = None
            continue
        im = Image.open(p)
        if cfg.get('crop'):
            x0, y0, x1, y1 = cfg['crop']
            W, H = im.size
            im = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
        o = cut(im, cfg.get('bg'))
        if o is None:
            rep[b['slug']] = None
            continue
        o.save(os.path.join(OUT, b['slug'] + '.png'), optimize=True)
        rep[b['slug']] = {'w': o.width, 'h': o.height, 'ratio': round(o.width / o.height, 3)}
    json.dump(rep, open(os.path.join(PROJ, 'src', 'data', 'brand-logos.json'), 'w'), indent=1)
    print(json.dumps(rep))


if __name__ == '__main__':
    {'fetch': fetch, 'sheet': sheet, 'build': build}[sys.argv[1]]()
