#!/usr/bin/env python3
"""tools/cine_grade.py: one cinematic grade for the location photos and the journal photos.

Every photo gets the same treatment, so a set reads as one film:
  1. exposure and white balance evened out (each photo pulled part of the way to a shared range, a shared mid-grey and a
     neutral grey), so a dim shop and a bright storefront start from the same place;
  2. a filmic curve: lifted blacks, a gentle S, a soft roll-off into the highlights;
  3. a teal-and-amber split: cool shadows, warm highlights;
  4. saturation eased a little; a faint vignette; a fine grain, seeded so a rebuild is identical.
A photo marked `clean` (a heavily compressed one, such as the Makati Sports Club shop photo) first has its flat areas
smoothed, which takes out colour banding while edges stay sharp.

Sources stay in assets/source (gitignored). Outputs are WebP in src/assets/img; their records are merged into
src/data/images.json (nothing else in that file changes). Review sheets: audit/review/cine-graded-<set>.jpg.

  python3 -I -B tools/cine_grade.py locations journal
"""
import json
import os

import numpy as np
from PIL import Image, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(PROJ, 'assets', 'source')
OUT = os.path.join(PROJ, 'src', 'assets', 'img')

# name: (source under assets/source, crop box as fractions x0, y0, x1, y1, output widths, clean first?)
# The crops for Icon's own location photos are the ones tools/images.py has always used.
LOCATIONS = {
    # each branch's own photo, as Icon's branches page pairs them (each location tile: its photo, then its address);
    # the crop travels with the photo. The Makati Sports Club photo the owner sent is this same picture (0.998
    # correlation), a larger copy with banding, so Icon's original is graded instead.
    'store-sanjuan': ('location-Qj2eZr-9cibr3T-2000x2000.jpg', (0, 0.05, 1, 0.8), [1000, 640], False),
    'store-alabang': ('location-7vVgFc-tBmlCrr-2000x2000.jpg', (0, 0.06, 1, 0.82), [1000, 640], False),
    'store-qc': ('location-fiHY5y-3aJhIy8-2000x2000.jpg', (0, 0, 1, 1), [1100, 640], False),
    'store-clark': ('location-cXQhJf-xJ3vHUo-2000x2000.jpg', (0, 0.05, 1, 0.85), [1000, 640], False),
    'store-makati': ('location-QkkQ8G-eA4cceH-2000x2000.jpg', (0, 0.295, 1, 0.717), [1000, 640], False),
    'store-about': ('location-Qj2eZr-9cibr3T-2000x2000.jpg', (0, 0.05, 1, 0.8), [1000, 640], False),
    'front-sanjuan': ('cover-gameon.jpg', (0.02, 0.02, 0.485, 0.435), [900, 600], False),
    'front-alabang': ('cover-gameon.jpg', (0.515, 0.02, 0.98, 0.435), [900, 600], False),
    'front-qc': ('cover-gameon.jpg', (0.02, 0.51, 0.485, 0.925), [900, 600], False),
    'front-clark': ('cover-gameon.jpg', (0.515, 0.51, 0.98, 0.925), [900, 600], False),
}
# the journal: free photos from Pexels (Pexels license: free use, no attribution required), found by web search;
# credits in REFORGE.md. 4:3 frames are trimmed to the cards' 3:2 from the centre.
JOURNAL = {
    'journal-tennis': (os.path.join('journal', 'pexels-36423227.jpg'), (0, 0.055, 1, 0.945), [1600, 900], False),
    'journal-pickleball': (os.path.join('journal', 'pexels-38208389.jpg'), (0, 0, 1, 1), [1600, 900], False),
    'journal-bags': (os.path.join('journal', 'pexels-15376335.jpg'), (0, 0, 1, 1), [1600, 900], False),
    'journal-shoes': (os.path.join('journal', 'pexels-32031151.jpg'), (0, 0.055, 1, 0.945), [1600, 900], False),
    'journal-padel': (os.path.join('journal', 'pexels-35646550.jpg'), (0, 0.055, 1, 0.945), [1600, 900], False),
}
# the About us page, told as a story (21 Dec 2026). The owner asked for more pictures there that "match the color grading
# of other images", so every one of them goes through this same grade, from its original: the owner's storefront, three
# shops from inside (Icon's own branch photos, new crops), the owner's golf and racket photos, and Icon's own G/FORE bags
# and court shot (the court shot cropped clear of its lettering, "Faster to the ball.", which ends at 42% of its width).
ABOUT = {
    'about-hero': (os.path.join('supplied', 'hero-store.png'), (0, 0, 1, 1), [1671, 1000], False),
    'about-in-sanjuan': ('location-Qj2eZr-9cibr3T-2000x2000.jpg', (0, 0.03, 1, 0.967), [1000, 640], False),
    'about-in-makati': ('location-QkkQ8G-eA4cceH-2000x2000.jpg', (0, 0.12, 1, 0.823), [900, 640], True),
    'about-in-qc': ('location-fiHY5y-3aJhIy8-2000x2000.jpg', (0, 0, 1, 1), [1600, 900], False),
    'about-golf': (os.path.join('supplied', 'fore-polos.png'), (0, 0.06, 1, 0.95), [1448, 900], False),
    'about-racket': (os.path.join('supplied', 'offer-babolat.png'), (0, 0, 1, 1), [1620, 900], False),
    'about-bags': ('cover-bhvisw.jpg', (0, 0, 1, 1), [1080, 640], False),
    'about-shoes': (os.path.join('supplied', 'fore-shoes.png'), (0, 0, 1, 1), [1122, 640], False),
    'about-court': ('cta-shoes.png', (0.46, 0, 1, 1), [877, 640], False),
}
SETS = {'locations': LOCATIONS, 'journal': JOURNAL, 'about': ABOUT}


def lum(a):
    return a @ np.array([.2126, .7152, .0722], dtype=np.float32)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def clean(a):
    """smooth flat areas only: takes out banding and blocks from a heavily compressed photo, keeps edges"""
    u8 = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    blur = np.asarray(u8.filter(ImageFilter.GaussianBlur(2.4)), dtype=np.float32) / 255
    L = np.asarray(Image.fromarray((lum(a) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), dtype=np.float32) / 255
    gy, gx = np.gradient(L)
    flat = 1 - smooth(0.008, 0.04, np.sqrt(gx * gx + gy * gy))
    return a * (1 - flat[..., None]) + blur * flat[..., None]


def cinematic(a):
    a = np.clip(a, 0, 1)
    # 1. even out: levels 70% of the way to a shared range, mid-grey 60% of the way to .40, grey world at 45%
    L = lum(a)
    lo, hi = np.percentile(L, 0.6), np.percentile(L, 99.4)
    t_lo, t_hi = lo + (0.015 - lo) * 0.7, hi + (0.97 - hi) * 0.7
    a = (a - lo) / max(hi - lo, 1e-4) * (t_hi - t_lo) + t_lo
    a = np.clip(a, 0, 1)
    m = float(np.median(lum(a)))
    g = np.log(0.40 + (m - 0.40) * 0.4) / np.log(max(min(m, 0.95), 0.05))
    a = np.power(a, g)
    mean = a.reshape(-1, 3).mean(0)
    a = a * (1 + ((mean.mean() / np.maximum(mean, 1e-4)) - 1) * 0.45)
    a = np.clip(a, 0, 1)
    # 2. filmic curve per channel: a gentle S between lifted blacks and soft whites
    k = 1.7
    s = 0.5 + 0.5 * np.tanh(k * (a - 0.5)) / np.tanh(k * 0.5)
    a = 0.045 + (0.955 - 0.045) * s
    # 3. split: cool shadows, warm highlights
    L = lum(a)[..., None]
    a = a + (1 - smooth(0.0, 0.55, L)) * np.array([-0.026, 0.006, 0.032], dtype=np.float32)
    a = a + smooth(0.45, 1.0, L) * np.array([0.032, 0.013, -0.03], dtype=np.float32)
    # 4. saturation eased
    L = lum(a)[..., None]
    a = L + (a - L) * 0.88
    # faint vignette
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    a = a * (1 - 0.13 * smooth(0.42, 1.0, r))[..., None]
    return np.clip(a, 0, 1)


def grain(a, seed):
    rng = np.random.default_rng(seed)
    L = lum(a)
    n = rng.normal(0, 0.012, a.shape[:2]).astype(np.float32) * (1 - np.clip(np.abs(L - 0.5) * 1.3, 0, 0.85))
    return np.clip(a + n[..., None], 0, 1)


def run(items, label='locations'):
    data_path = os.path.join(PROJ, 'src', 'data', 'images.json')
    data = json.load(open(data_path))
    before, after = [], []
    for idx, (name, (src, (fx0, fy0, fx1, fy1), widths, do_clean)) in enumerate(items.items()):
        im = Image.open(os.path.join(SRC, src)).convert('RGB')
        W, H = im.size
        im = im.crop((round(fx0 * W), round(fy0 * H), round(fx1 * W), round(fy1 * H)))
        if im.width > 2200:
            im = im.resize((2200, round(im.height * 2200 / im.width)), Image.LANCZOS)
        a = np.asarray(im, dtype=np.float32) / 255
        if do_clean:
            a = clean(a)
        g = cinematic(a)
        gi = Image.fromarray((g * 255).astype(np.uint8))
        for i, w in enumerate(widths):
            key = name if i == 0 else f'{name}-{w}'
            o = gi.resize((w, round(gi.height * w / gi.width)), Image.LANCZOS) if gi.width > w else gi
            o = o.filter(ImageFilter.UnsharpMask(radius=1.1, percent=50, threshold=2))
            o = Image.fromarray((grain(np.asarray(o, dtype=np.float32) / 255, 1000 + idx * 10 + i) * 255).astype(np.uint8))
            p = os.path.join(OUT, key + '.webp')
            o.save(p, 'WEBP', quality=82, method=6)
            data[key] = {'file': key + '.webp', 'w': o.width, 'h': o.height, 'bytes': os.path.getsize(p)}
        before.append(im.resize((300, round(im.height * 300 / im.width))))
        after.append(gi.resize((300, round(gi.height * 300 / gi.width))))
    json.dump(data, open(data_path, 'w'), indent=1)
    hmax = max(x.height for x in before)
    sheet = Image.new('RGB', (308 * len(before), hmax * 2 + 8), (255, 255, 255))
    for i, (b, a) in enumerate(zip(before, after)):
        sheet.paste(b, (i * 308, 0)); sheet.paste(a, (i * 308, hmax + 8))
    sheet.save(os.path.join(PROJ, 'audit', 'review', f'cine-graded-{label}.jpg'), quality=80)
    print('graded:', ', '.join(items))


if __name__ == '__main__':
    import sys
    which = sys.argv[1:] or ['locations']
    for k in which:
        if SETS[k]:
            run(SETS[k], k)
