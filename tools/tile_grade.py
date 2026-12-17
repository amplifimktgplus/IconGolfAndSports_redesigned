#!/usr/bin/env python3
"""tools/tile_grade.py: the sport tiles, cropped to the tile's 4:5 and given ONE grade, so the row reads as a set.

Sources: the photos the operator supplied (assets/source/supplied/tiles/) and, where none is in use, the earlier AI stills
(assets/generated/gen-act-*.png). Every image gets the same steps with the same numbers:
  1. contrast and exposure pulled most of the way toward a common range (black point, white point, middle grey),
  2. a partial grey-world balance (casts from indoor lights and blue courts eased, not erased),
  3. one gentle S-curve with lifted blacks and a soft highlight roll-off,
  4. the house split-tone: shadows toward Icon navy, highlights a touch warm,
  5. saturation eased, most on the loudest colours,
  6. one light sharpening at output size.
Writes src/assets/img/tile-<sport>.webp (800 x 1000) and tile-<sport>-480.webp, plus the EXTRAS (other supplied photos,
graded the same), and records them in images.json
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
# Golf is the operator's photo and sets the look; the other six are AI stills made in the operator's ChatGPT to match
# it (17 Dec 2026, prompts in assets/generated/prompts.json): one athlete from behind, head to mid-thigh, golden side
# light. Their 2:3 frames lose the bottom (and a little headroom) to make 4:5; badminton keeps the top for the shuttle.
GEN = os.path.join(PROJ, 'assets', 'generated')
TILES = {
    'golf': (os.path.join(SUP, 'golf.png'), (140 / 1254, 0, 1143 / 1254, 1), False),
    'tennis': (os.path.join(GEN, 'gen-tile-tennis.png'), (0, 0.05, 1, 0.8833), True),
    'badminton': (os.path.join(GEN, 'gen-tile-badminton.png'), (0, 0, 1, 0.8333), True),
    'pickleball': (os.path.join(GEN, 'gen-tile-pickleball.png'), (0, 0.05, 1, 0.8833), True),
    'padel': (os.path.join(GEN, 'gen-tile-padel.png'), (0, 0.05, 1, 0.8833), True),
    'tabletennis': (os.path.join(GEN, 'gen-tile-tabletennis.png'), (0, 0.05, 1, 0.8833), True),
    'swim': (os.path.join(GEN, 'gen-tile-swim.png'), (0, 0.05, 1, 0.8833), True),
}
W, H = 800, 1000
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
        g = grade(crop)
        for size, key in (((W, H), f'tile-{sport}'), ((480, 600), f'tile-{sport}-480')):
            o = g.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=82, method=6)
            data[key] = {'file': key + '.webp', 'w': size[0], 'h': size[1], 'bytes': os.path.getsize(p), 'ai': ai}
        after.append(g.resize((240, 300), Image.LANCZOS))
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
    print('graded:', ', '.join(TILES))


if __name__ == '__main__':
    main()
