#!/usr/bin/env python3
"""tools/promo_images.py: the pictures for the home page's promo reel (18 Dec 2026).

The owner asked for the live site's slider banners to be remade ("those look really cheap"). The words, buttons and
layout are now built in code (src/pages/home.mjs promoReel()); this script only cuts the photography out of Icon's
own slider images (assets/source/live-banners/, downloaded from the live site's slider), leaving every baked-in
word, button and badge behind, and writes it at two sizes. Product photos on white come straight from the catalogue
(src/assets/p/), except the Rocket table, whose photo carries a printed ROCKET logo above the table: that is trimmed.

  python3 -I tools/promo_images.py
"""
import importlib.util
import json
import os
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LIVE = os.path.join(PROJ, 'assets', 'source', 'live-banners')
OUT = os.path.join(PROJ, 'src', 'assets', 'img')

# name: (source, crop box as fractions x0, y0, x1, y1, [widths])
CUTS = {
    # slide 4, BLUE TEES SERIES 4 ULTRA: the rangefinder and its case in the bag, right of the lettered panel. The owner
    # held this slide up as the model for all of them (18 Dec 2026): one real photograph across the card.
    'promo-bluetees': (os.path.join(LIVE, 'slide4-ZGobiVB.webp'), (0.535, 0, 1, 1), [930, 560]),
}
# the other slides' photographs, after the cut-outs on lit stages "failed so hard" (the products were small catalogue
# photos blown up past their size, soft on a Retina screen): real photos from Pexels at 2,600 px
# (assets/source/stock-banners/, credits in REFORGE.md), mirrored and cropped so the subject sits right of the words,
# and given the tiles' cinematic grade (tools/tile_grade.py cinematic). name: (file, mirror?, crop box, [widths])
BANNERS = os.path.join(PROJ, 'assets', 'source', 'stock-banners')
# The owner's own banner art (21 Dec 2026), made at the card's size (1180 x 600) with the lettering left off: four slides
# now stand on it ("use this file to replace bg image here"). Finished graphics, so they are used as supplied: resized
# only, no cinematic grade, at a higher WebP quality. assets/source/supplied/reel-*.png
SUPPLIED = os.path.join(PROJ, 'assets', 'source', 'supplied')
PLAIN = {'promo-ph-offer', 'promo-ph-table', 'promo-ph-strike', 'promo-ph-sale'}
# textured grounds (clay, grass, sky) weigh a lot under the grain: these hold their look at a lower WebP quality
QUALITY = {'promo-ph-offer': 85, 'promo-ph-table': 85, 'promo-ph-strike': 85, 'promo-ph-sale': 85, 'promo-ph-l6': 58}
PHOTOS = {
    'promo-ph-arrivals': ('pexels-7438726.jpg', False, (0, 0.08, 0.8, 0.96), [2400, 1200, 760]),   # three shuttlecocks on a dark floor
    'promo-ph-offer': (os.path.join(SUPPLIED, 'reel-offer.png'), False, (0, 0, 1, 1), [1180, 760]),     # Dunlop AO and Babolat on a navy court
    'promo-ph-table': (os.path.join(SUPPLIED, 'reel-rocket.png'), False, (0, 0, 1, 1), [1180, 760]),    # a player and two Rocket tables
    'promo-ph-strike': (os.path.join(SUPPLIED, 'reel-babolat.png'), False, (0, 0, 1, 1), [1180, 760]),  # a Babolat player on Babolat yellow
    'promo-ph-sale': (os.path.join(SUPPLIED, 'reel-gfore.png'), False, (0, 0, 1, 1), [1180, 760]),      # G/FORE bags on a ship's deck
    'promo-ph-l6': ('pexels-6230537.jpg', False, (0, 0, 1, 1), [2400, 1200, 760]),                # a links course (slide hidden 21 Dec 2026)
}
# catalogue product photos at their full 1000 px (the main photo of each product, assets/source/promo-products/all/,
# fetched from the store's image server), trimmed to the product and kept on their white ground, so they sit on the
# light slides the way they sit in the product cards (multiply): name: (file, crop box as fractions, [max sides])
ALL = os.path.join(PROJ, 'assets', 'source', 'promo-products', 'all')
PRODUCTS = {}  # retired 18 Dec 2026: every slide is dark now and uses the cut-outs below (CUTOUTS)


# product photos cut out of their white ground, for the dark slides (the owner asked for the Babolat slide to look
# "more dramatic/cinematic", 18 Dec 2026): name: (file, [max sides]); saved as WebP with an alpha channel
# name: (file, crop box as fractions, [max sides]). Every slide went dark on 18 Dec 2026, its picture filling the
# whole card ("banner graphics ... should utilize entire card space"), so every product photo is cut out.
CUTOUTS = {}  # retired 18 Dec 2026 with the lit stages; cutout() stays for the next time a product needs its white taken out


def cutout(im):
    """the product without its studio white: the white reached from the border goes, and so does every pocket of pure
    white the product closes in (the gaps in a string bed, the throat of a racket). A pocket goes only if it is truly
    white on average, so a white grip, which is light grey in the photo, stays. Edges are feathered and the white is
    taken back out of their colour, so no pale fringe shows on a dark ground."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w = a.shape[:2]
    d = 255 - a.min(axis=2)
    paper = (d < 9) & ((a.max(axis=2) - a.min(axis=2)) < 9)
    seen = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if paper[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if paper[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < h and 0 <= xx < w and paper[yy, xx] and not seen[yy, xx]:
                seen[yy, xx] = True; q.append((yy, xx))
    pocket = paper & ~seen
    lab = np.zeros((h, w), np.int32)
    n = 0
    for y0, x0 in zip(*np.nonzero(pocket)):
        if lab[y0, x0]:
            continue
        n += 1; lab[y0, x0] = n; q.append((y0, x0))
        while q:
            y, x = q.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < h and 0 <= xx < w and pocket[yy, xx] and not lab[yy, xx]:
                    lab[yy, xx] = n; q.append((yy, xx))
    mean = np.bincount(lab.ravel(), weights=d.ravel(), minlength=n + 1) / np.maximum(np.bincount(lab.ravel(), minlength=n + 1), 1)
    bg = seen | ((mean < 6)[lab] & pocket)
    al = np.asarray(Image.fromarray(np.where(bg, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)), dtype=np.float32) / 255
    ramp = np.clip((d - 4) / 22, 0, 1)
    al = np.clip(np.where(bg, 0, np.where(al > 0.99, 1, al * ramp)), 0, 1)
    fg = np.clip(np.where(al[..., None] > 0.02, (a - (1 - al[..., None]) * 255) / np.maximum(al[..., None], 0.02), a), 0, 255)
    out = Image.fromarray(np.dstack([fg, al * 255]).astype(np.uint8), 'RGBA')
    box = out.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if box:
        p = 6
        out = out.crop((max(0, box[0] - p), max(0, box[1] - p), min(w, box[2] + p), min(h, box[3] + p)))
    return out


def trim(im, pad=0.04):
    """crop a product photo on white to the product, with a little white around it"""
    g = im.convert('L').point(lambda v: 255 if v < 244 else 0)
    box = g.getbbox()
    if not box:
        return im
    x0, y0, x1, y1 = box
    p = round(max(x1 - x0, y1 - y0) * pad)
    return im.crop((max(0, x0 - p), max(0, y0 - p), min(im.width, x1 + p), min(im.height, y1 + p)))


def main():
    data_path = os.path.join(PROJ, 'src', 'data', 'images.json')
    data = json.load(open(data_path))
    for name, (src, (fx0, fy0, fx1, fy1), widths) in CUTS.items():
        im = Image.open(src).convert('RGB'); w, h = im.size
        c = im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h)))
        for i, tw in enumerate(widths):
            key = name if i == 0 else f'{name}-{tw}'
            size = (tw, round(c.height * tw / c.width))
            o = c if c.size == size else c.resize(size, Image.LANCZOS)
            if o.width < c.width:
                o = o.filter(ImageFilter.UnsharpMask(radius=1, percent=40, threshold=2))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=80, method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
        print(name, c.size, '->', widths)
    for name, (file, (fx0, fy0, fx1, fy1), sides) in PRODUCTS.items():
        im = Image.open(os.path.join(ALL, file)).convert('RGB'); w, h = im.size
        c = trim(im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h))))
        for i, side in enumerate(sides):
            key = name if i == 0 else f'{name}-{side}'
            r = min(1, side / max(c.size))
            size = (round(c.width * r), round(c.height * r))
            o = c if r == 1 else c.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1, percent=35, threshold=2))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=84, method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
        print(name, c.size, '->', sides)
    for name, (file, (fx0, fy0, fx1, fy1), sides) in CUTOUTS.items():
        im = Image.open(os.path.join(ALL, file)).convert('RGB'); w, h = im.size
        c = cutout(im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h))))
        for i, side in enumerate(sides):
            key = name if i == 0 else f'{name}-{side}'
            r = min(1, side / max(c.size))
            size = (round(c.width * r), round(c.height * r))
            o = c if r == 1 else c.resize(size, Image.LANCZOS)
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=86, method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
        print(name, c.size, '->', sides, '(cut out)')
    spec = importlib.util.spec_from_file_location('tile_grade', os.path.join(PROJ, 'tools', 'tile_grade.py'))
    tg = importlib.util.module_from_spec(spec); spec.loader.exec_module(tg)
    for i, (name, (file, mirror, (fx0, fy0, fx1, fy1), widths)) in enumerate(PHOTOS.items()):
        im = Image.open(os.path.join(BANNERS, file)).convert('RGB')  # an absolute path (the supplied art) is kept as is
        if mirror:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        w, h = im.size
        g = im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h)))
        if name not in PLAIN:
            g = tg.cinematic(g, 60 + i)
        made = set()
        for j, tw in enumerate(widths):
            tw = min(tw, g.width)
            key = name if j == 0 else f'{name}-{tw}'
            size = (tw, round(g.height * tw / g.width))
            o = g if g.size == size else g.resize(size, Image.LANCZOS)
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=QUALITY.get(name, 68), method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
            made.add(key)
        # sizes left over from an earlier picture under the same name: img() offers every name-<width> in the srcset,
        # so a stale one would still be served to some screens
        for k in [k for k in data if k not in made and k.startswith(name + '-') and k[len(name) + 1:].isdigit()]:
            f = os.path.join(OUT, data.pop(k)['file'])
            if os.path.exists(f):
                os.remove(f)
            print('  removed stale', k)
        print(name, g.size, '->', widths)
    data.pop('promo-rocket-table', None)
    # retired with the lit stages: the cut-outs and the crops of Icon's other slides
    for k in [k for k in data if k.startswith('promo-x-') or k.startswith('promo-newarrivals') or k.startswith('promo-l6')]:
        f = os.path.join(OUT, data.pop(k)['file'])
        if os.path.exists(f):
            os.remove(f)
    for k in [k for k in data if k.startswith('promo-p-')]:  # the light slides' photos on white, retired
        f = os.path.join(OUT, data.pop(k)['file'])
        if os.path.exists(f):
            os.remove(f)
    json.dump(data, open(data_path, 'w'), indent=1)


if __name__ == '__main__':
    main()
