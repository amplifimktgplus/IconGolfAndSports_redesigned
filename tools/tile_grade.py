#!/usr/bin/env python3
"""tools/tile_grade.py: the sport tiles, cropped to the tile's 4:5 and given ONE grade, so the row reads as a set.

Sources (since 18 Dec 2026): seven real gear photos from Pexels (assets/source/stock-tiles/), one per sport, given ONE
cinematic grade (cinematic() below). The EXTRAS keep the gentler house grade (grade()), whose steps are:
  1. contrast and exposure pulled most of the way toward a common range (black point, white point, middle grey),
  2. a partial grey-world balance (casts from indoor lights and blue courts eased, not erased),
  3. one gentle S-curve with lifted blacks and a soft highlight roll-off,
  4. the house split-tone: shadows toward Icon navy, highlights a touch warm,
  5. saturation eased, most on the loudest colours,
  6. one light sharpening at output size.
Writes src/assets/img/tile-<sport>.webp (800 x 1000) and tile-<sport>-480.webp, the menus' feature photos
(menu-<name>.webp, 800 x 600, and -480; same cinematic grade; audit/review/menu-graded.jpg), plus the EXTRAS (other
supplied photos, graded the same), and records them in images.json
(ai: true only for the AI stills). audit/review/tiles-graded.jpg shows before and after.

  python3 -I tools/tile_grade.py
"""
import json
import os

import numpy as np
from PIL import Image, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SUP = os.path.join(PROJ, 'assets', 'source', 'supplied', 'tiles')
OUT = os.path.join(PROJ, 'src', 'assets', 'img')

# sport: (source file, crop box as fractions x0, y0, x1, y1 of the source, AI still?)
# 18 Dec 2026: the owner asked for tiles like Titleist's selector cards: a different gear close-up per sport, one look,
# real photographs (the AI gear stills "all look fake"). Seven Pexels photos (Pexels licence; credits in REFORGE.md),
# each cropped to 4:5 on its gear, then given the one cinematic grade below.
GEN = os.path.join(PROJ, 'assets', 'generated')
STOCK = os.path.join(PROJ, 'assets', 'source', 'stock-tiles')
TILES = {
    'golf': (os.path.join(STOCK, 'pexels-6572957.jpg'), (0.3533, 0, 0.8867, 1), False),        # ball on a tee, low sun
    'tennis': (os.path.join(STOCK, 'pexels-5739121.jpg'), (0, 0, 1, 0.8333), False),           # racket and ball on clay
    'pickleball': (os.path.join(STOCK, 'pexels-17299530.jpg'), (0.356, 0, 0.844, 1), False),   # paddle against the net
    'padel': (os.path.join(STOCK, 'pexels-40775999.jpg'), (0, 0.0836, 1, 0.9166), False),      # balls, net and shadows
    'badminton': (os.path.join(STOCK, 'pexels-12058678.jpg'), (0, 0.25, 1, 0.9423), False),    # shuttle on a wood deck
    'tabletennis': (os.path.join(STOCK, 'pexels-976873.jpg'), (0.2333, 0, 0.7667, 1), False),  # bat and ball, bokeh
    'swim': (os.path.join(STOCK, 'pexels-8028456.jpg'), (0, 0.08, 1, 0.9133), False),          # goggles and cap
}
W, H = 800, 1000
# the menus' feature photos (the 4:3 picture in the Golf, Racket and More drop-downs), same grade as the tiles and a
# different photo from every tile; they replaced the last two AI stills on the site (18 Dec 2026).
# name: (source, crop box as fractions; trimmed to exactly 4:3 from the centre)
STOCK_MENU = os.path.join(PROJ, 'assets', 'source', 'stock-menu')
MENU = {
    'menu-golf': (os.path.join(STOCK_MENU, 'pexels-11789585.jpg'), (0.0555, 0, 0.9445, 1)),   # ball by the cup, flagstick
    'menu-racket': (os.path.join(STOCK_MENU, 'pexels-20186417.jpg'), (0.08, 0, 0.97, 1)),     # ball on a navy court line
    'menu-more': (os.path.join(STOCK_MENU, 'pexels-8688138.jpg'), (0, 0, 1, 1)),             # lane rope in pool water
}
MENU_SIZES = [(800, 600), (480, 360)]  # shown at ~320 css px: 800 covers 2x screens
# other photos the operator supplied, given the same grade: name: (source, crop box as fractions, [(w, h), ...])
EXTRAS = {
    'fore-polos': (os.path.join(PROJ, 'assets', 'source', 'supplied', 'fore-polos.png'), (0, 30 / 1086, 1, 1025 / 1086), [(1440, 990), (800, 550)]),
    'fore-shoes': (os.path.join(PROJ, 'assets', 'source', 'supplied', 'fore-shoes.png'), (0, 430 / 1402, 1, 1201 / 1402), [(1120, 770), (800, 550)]),
}
# supplied product photos that keep their own light (a dark studio shot would go muddy under the lifestyle grade):
# cropped and sized only; same shape as EXTRAS
PLAIN = {
    'offer-babolat': (os.path.join(PROJ, 'assets', 'source', 'supplied', 'offer-babolat.png'), (0, 0, 1, 1), [(1620, 971), (960, 575)]),
}


def lum(a):
    return a @ np.array([.2126, .7152, .0722], dtype=np.float32)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def grade(im):
    a = np.asarray(im.convert('RGB'), dtype=np.float32) / 255
    # 1. levels halfway toward a common range, then middle grey halfway toward .42
    L = lum(a)
    lo, hi = np.percentile(L, 1), np.percentile(L, 99.5)
    lo2, hi2 = lo + (0.02 - lo) * 0.7, hi + (0.97 - hi) * 0.7
    a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1) * (hi2 - lo2) + lo2
    med = float(np.median(lum(a)))
    target = med + (0.42 - med) * 0.65
    g = np.clip(np.log(max(target, 1e-3)) / np.log(max(med, 1e-3)), 0.75, 1.35)
    a = np.clip(a, 0, 1) ** g
    # 2. partial grey-world balance (30 %)
    mean = a.reshape(-1, 3).mean(0)
    a = a * (1 + 0.45 * (mean.mean() / np.maximum(mean, 1e-3) - 1))
    # 3. gentle S-curve, lifted blacks, soft roll-off
    a = np.clip(a, 0, 1)
    s = a + 0.08 * np.sin((a - 0.5) * np.pi) * (1 - np.abs(2 * a - 1)) * 0.9
    a = 0.035 + s * (0.97 - 0.035)
    # 4. split-tone: navy shadows, warm highlights
    L = lum(a)[..., None]
    sh, hl = (1 - L) ** 2, L ** 2
    a = a + sh * np.array([-0.02, -0.004, 0.05], dtype=np.float32) + hl * np.array([0.03, 0.016, -0.016], dtype=np.float32)
    # 5. saturation eased, more on the loudest colours
    L = lum(a)[..., None]
    chroma = (a.max(-1) - a.min(-1))[..., None]
    k = 0.12 + 0.22 * smooth(0.35, 0.8, chroma)
    a = a + (L - a) * k
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))


def cinematic(im, seed=0):
    """the tiles' grade: the same exposure evening as grade(), then a moodier film look: a deeper S-curve with matte
    blacks and a rolled highlight, a teal-and-amber split, greens eased toward olive, a soft warm halation on the
    brightest areas, a vignette and a fine grain. Same numbers for every tile, so the row reads as one set."""
    a = np.asarray(im.convert('RGB'), dtype=np.float32) / 255
    L = lum(a)
    lo, hi = np.percentile(L, 1), np.percentile(L, 99.5)
    lo2, hi2 = lo + (0.02 - lo) * 0.7, hi + (0.97 - hi) * 0.7
    a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1) * (hi2 - lo2) + lo2
    med = float(np.median(lum(a)))
    target = med + (0.36 - med) * 0.75
    g = np.clip(np.log(max(target, 1e-3)) / np.log(max(med, 1e-3)), 0.75, 1.6)
    a = np.clip(a, 0, 1) ** g
    mean = a.reshape(-1, 3).mean(0)
    a = np.clip(a * (1 + 0.4 * (mean.mean() / np.maximum(mean, 1e-3) - 1)), 0, 1)
    k = 2.2
    a = 0.045 + (0.5 + 0.5 * np.tanh(k * (a - 0.5)) / np.tanh(k * 0.5)) * (0.94 - 0.045)
    L = lum(a)[..., None]
    a = a + (1 - smooth(0.0, 0.6, L)) * np.array([-0.035, 0.012, 0.05], dtype=np.float32) + smooth(0.45, 1.0, L) * np.array([0.05, 0.022, -0.038], dtype=np.float32)
    r, gr, b = a[..., 0], a[..., 1], a[..., 2]
    green = np.clip((gr - np.maximum(r, b)) * 4, 0, 1)[..., None]
    a = a * (1 - 0.35 * green) + (lum(a)[..., None] * np.array([1.02, 1.0, 0.86], dtype=np.float32)) * 0.35 * green
    L = lum(a)[..., None]
    a = L + (a - L) * 0.84
    hi_mask = smooth(0.62, 0.95, lum(a))
    glow = np.asarray(Image.fromarray((np.clip(a * hi_mask[..., None], 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(a.shape[:2]) / 60)), dtype=np.float32) / 255
    a = 1 - (1 - a) * (1 - glow * np.array([0.28, 0.2, 0.12], dtype=np.float32))
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rr = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    a = a * (1 - 0.24 * smooth(0.35, 1.0, rr))[..., None]
    rng = np.random.default_rng(4000 + seed)
    L = lum(a)
    a = a + (rng.normal(0, 0.008, (h, w)).astype(np.float32) * (1 - np.clip(np.abs(L - 0.5) * 1.3, 0, 0.85)))[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))


def main():
    data_path = os.path.join(PROJ, 'src', 'data', 'images.json')
    data = json.load(open(data_path))
    before, after = [], []
    for sport, (src, (fx0, fy0, fx1, fy1), ai) in TILES.items():
        im = Image.open(src).convert('RGB')
        w, h = im.size
        box = (round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h))
        crop = im.crop(box)
        # true 4:5: trim whichever side runs long, from the centre
        cw, ch = crop.size
        if cw / ch > 0.8:
            nw = round(ch * 0.8); crop = crop.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
        elif cw / ch < 0.8:
            nh = round(cw / 0.8); crop = crop.crop((0, (ch - nh) // 2, cw, (ch - nh) // 2 + nh))
        before.append(crop.resize((240, 300), Image.LANCZOS))
        g = cinematic(crop, len(before))
        for size, key in (((W, H), f'tile-{sport}'), ((480, 600), f'tile-{sport}-480')):
            o = g.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=74, method=6)  # textured courts and wood weigh a lot at 82; 74 holds the look
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': ai}
        after.append(g.resize((240, 300), Image.LANCZOS))
    mb, ma = [], []
    for i, (name, (src, (fx0, fy0, fx1, fy1))) in enumerate(MENU.items()):
        im = Image.open(src).convert('RGB'); w, h = im.size
        crop = im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h)))
        cw, ch = crop.size
        if cw / ch > 4 / 3:
            nw = round(ch * 4 / 3); crop = crop.crop(((cw - nw) // 2, 0, (cw - nw) // 2 + nw, ch))
        elif cw / ch < 4 / 3:
            nh = round(cw * 3 / 4); crop = crop.crop((0, (ch - nh) // 2, cw, (ch - nh) // 2 + nh))
        g = cinematic(crop, 20 + i)
        mb.append(crop.resize((320, 240), Image.LANCZOS)); ma.append(g.resize((320, 240), Image.LANCZOS))
        for j, size in enumerate(MENU_SIZES):
            key = name if j == 0 else f'{name}-{size[0]}'
            o = g.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=66, method=6)  # grass and water texture: 66 holds the look at menu size
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
    ms = Image.new('RGB', (328 * len(ma) - 8, 488), (255, 255, 255))
    for i, (b, a) in enumerate(zip(mb, ma)):
        ms.paste(b, (i * 328, 0)); ms.paste(a, (i * 328, 248))
    ms.save(os.path.join(PROJ, 'audit', 'review', 'menu-graded.jpg'), quality=85)
    for name, (src, (fx0, fy0, fx1, fy1), sizes) in EXTRAS.items():
        im = Image.open(src).convert('RGB'); w, h = im.size
        g = grade(im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h))))
        for i, size in enumerate(sizes):
            key = name if i == 0 else f'{name}-{size[0]}'
            o = g.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=82, method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
    for name, (src, (fx0, fy0, fx1, fy1), sizes) in PLAIN.items():
        im = Image.open(src).convert('RGB'); w, h = im.size
        c = im.crop((round(fx0 * w), round(fy0 * h), round(fx1 * w), round(fy1 * h)))
        for i, size in enumerate(sizes):
            key = name if i == 0 else f'{name}-{size[0]}'
            o = c if c.size == size else c.resize(size, Image.LANCZOS)
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=84, method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': False}
    json.dump(data, open(data_path, 'w'), indent=1)
    sheet = Image.new('RGB', (240 * len(after) + 8 * (len(after) - 1), 300 * 2 + 8), (255, 255, 255))
    for i, (b, a) in enumerate(zip(before, after)):
        sheet.paste(b, (i * 248, 0)); sheet.paste(a, (i * 248, 308))
    sheet.save(os.path.join(PROJ, 'audit', 'review', 'tiles-graded.jpg'), quality=82)
    print('graded:', ', '.join(TILES), '| menus:', ', '.join(MENU))


if __name__ == '__main__':
    main()
