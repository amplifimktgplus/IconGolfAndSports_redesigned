#!/usr/bin/env python3
"""tools/hero_mask.py: the storefront hero, from the image the operator supplied (never altered, only re-encoded).

Writes src/assets/img/hero-store.webp (and a 1100 px copy) and two maps, both at half size:
  hero-mask.png  what the hero shader reads.
                 R = foliage that sways (canopies, the palm crown, bushes).
                 G = lit surfaces whose leaf shadows move (facade, side wall, pavement).
                 B = the light on those surfaces, blurred (sqrt-encoded): the shader shifts it with the wind,
                     so the photo's OWN shadows sway while the surface itself stays put.
  hero-sky.png   alpha = open sky; the birds fly behind the leaves and never cross the building.
The storefront, its glass, its lettering, the hanging sign and the trunks are outside R, so they never move.
Coordinates are in the supplied image's pixels (1671 x 941).

  python3 -I tools/hero_mask.py
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(PROJ, 'assets', 'source', 'supplied', 'hero-store.png')
OUT = os.path.join(PROJ, 'src', 'assets', 'img')

SWAY = [
    ('poly', [(0, 0), (625, 0), (612, 58), (540, 98), (430, 96), (340, 150), (305, 232), (245, 330), (205, 384), (120, 372), (60, 425), (0, 432)], 255),
    ('poly', [(0, 380), (145, 398), (152, 520), (122, 705), (0, 725)], 190),
    ('ellipse', (262, 188, 488, 402), 235),                     # palm crown
    ('ellipse', (330, 680, 450, 752), 170),                     # bush at the palm's foot
    ('ellipse', (-20, 715, 110, 805), 170),                     # bush, bottom left
    ('poly', [(975, 0), (1671, 0), (1671, 300), (1565, 330), (1455, 305), (1385, 205), (1305, 135), (1255, 132), (1175, 112), (1095, 92), (1015, 42)], 255),
    ('poly', [(1408, 612), (1671, 598), (1671, 765), (1428, 765)], 200),  # planter plants
]
PAD = 10
STILL = [  # never moves, plus a margin so displaced leaves never pull these pixels along
    (358, 268, 490, 348),      # hanging ICON sign
    (378, 380, 402, 712),      # palm trunk
    (1495, 300, 1671, 660),    # right tree trunk
    (480, 140, 1318, 808),     # the storefront
]
SHADE = [  # lit surfaces whose shadows move, with a strength
    ((487, 145, 1305, 800), 255),     # facade
    ((1312, 100, 1488, 800), 255),    # side wall
    ((0, 800, 1420, 941), 235),       # pavement
    ((1420, 880, 1671, 941), 235),
    ((0, 745, 480, 800), 200),
]
HOLES = [  # glass, the awning and its lights: kept exact, and kept out of the light map
    (510, 310, 770, 476), (775, 310, 1005, 476), (1007, 310, 1276, 476),
    (476, 462, 1324, 548),
    (503, 537, 771, 785), (775, 537, 1008, 805), (1011, 537, 1290, 785),
    (476, 796, 1330, 806),     # the facade's foot: facade and pavement keep separate light maps
]
SKY = [(0, 0), (1671, 0), (1671, 96), (1300, 96), (1300, 141), (482, 141), (482, 372), (300, 372), (220, 350), (0, 350)]


def shapes(size, items, fill=None):
    im = Image.new('L', size, 0)
    d = ImageDraw.Draw(im)
    for it in items:
        kind, geo, val = (it[0], it[1], it[2]) if isinstance(it[0], str) else ('rect', it[0], it[1])
        val = fill if fill is not None else val
        if kind == 'poly':
            d.polygon(geo, fill=val)
        elif kind == 'ellipse':
            d.ellipse(geo, fill=val)
        else:
            d.rectangle(geo, fill=val)
    return im


def gblur(a, sigma):
    """separable Gaussian on a float array"""
    r = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    a = np.apply_along_axis(lambda m: np.convolve(np.pad(m, r, mode='edge'), k, 'valid'), 0, a)
    return np.apply_along_axis(lambda m: np.convolve(np.pad(m, r, mode='edge'), k, 'valid'), 1, a)


def main():
    im = Image.open(SRC).convert('RGB')
    W, H = im.size
    rep = {}
    for w, q, name in ((W, 90, 'hero-store'), (1100, 86, 'hero-store-1100')):
        o = im if w >= W else im.resize((w, round(H * w / W)), Image.LANCZOS)
        p = os.path.join(OUT, name + '.webp')
        o.save(p, 'WEBP', quality=q, method=6)
        rep[name] = {'file': name + '.webp', 'w': o.width, 'h': o.height, 'bytes': os.path.getsize(p)}

    # R: blur the foliage first, then cut the still things out with a short feather
    r = np.asarray(shapes((W, H), SWAY).filter(ImageFilter.GaussianBlur(14)), dtype=np.float32) / 255
    still = shapes((W, H), [((a - PAD, b - PAD, c + PAD, e + PAD), 255) for a, b, c, e in STILL], 255)
    still = np.asarray(still.filter(ImageFilter.GaussianBlur(3)), dtype=np.float32) / 255
    r = r * (1 - still)

    # G and B: the lit surfaces, minus glass, awning and anything dark on the facade (the letters, frames)
    lum = np.asarray(im.convert('L'), dtype=np.float32) / 255
    surf = np.asarray(shapes((W, H), SHADE), dtype=np.float32) / 255
    holes = np.asarray(shapes((W, H), [((a - 6, b - 6, c + 6, e + 6), 255) for a, b, c, e in HOLES], 255), dtype=np.float32) / 255
    dark = np.zeros_like(lum)
    dark[140:810, 480:1495] = (lum[140:810, 480:1495] < 0.24).astype(np.float32)
    dark = np.asarray(Image.fromarray((dark * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)), dtype=np.float32) / 255
    valid = (surf > 0).astype(np.float32) * (1 - holes) * (1 - dark)
    g = np.asarray(Image.fromarray((surf * valid * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)), dtype=np.float32) / 255
    g = g * (1 - holes)

    # everything at half size from here; the light map is a normalised blur over valid surface only
    h2, w2 = H // 2, W // 2
    half = lambda a: np.asarray(Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).resize((w2, h2), Image.LANCZOS), dtype=np.float32) / 255
    lum2, val2 = half(lum), half(valid)
    num, den = gblur(lum2 * val2, 2.6), gblur(val2, 2.6)
    mean = float((lum2 * val2).sum() / max(val2.sum(), 1))
    light = np.where(den > 0.04, num / np.maximum(den, 1e-6), mean)
    b = np.sqrt(np.clip(light, 0, 1))
    mask = np.dstack([half(r), half(g), b])
    Image.fromarray(np.clip(mask * 255 + .5, 0, 255).astype(np.uint8), 'RGB').save(os.path.join(OUT, 'hero-mask.png'), optimize=True)

    # sky: inside the open-sky outline and bright enough not to be a leaf
    reg = np.asarray(shapes((W, H), [('poly', SKY, 255)]).filter(ImageFilter.GaussianBlur(3)), dtype=np.float32) / 255
    bright = np.clip((lum - 0.36) / 0.2, 0, 1)
    sky = half(reg * bright)
    sky = np.asarray(Image.fromarray((sky * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)), dtype=np.uint8)
    Image.merge('LA', (Image.new('L', (w2, h2), 0), Image.fromarray(sky))).save(os.path.join(OUT, 'hero-sky.png'), optimize=True)

    for n in ('hero-mask', 'hero-sky'):
        p = os.path.join(OUT, n + '.png')
        rep[n] = {'file': n + '.png', 'w': w2, 'h': h2, 'bytes': os.path.getsize(p)}
    # review picture: sway red, shade green, sky blue, over the photo
    rv = np.asarray(im.resize((w2, h2)), dtype=np.float32) / 255
    over = np.dstack([half(r), half(g), sky.astype(np.float32) / 255])
    Image.fromarray((np.clip(rv * .55 + over * .45, 0, 1) * 255).astype(np.uint8)).save(os.path.join(PROJ, 'audit', 'review', 'hero-mask-preview.jpg'), quality=80)
    mf = os.path.join(PROJ, 'src', 'data', 'images.json')
    data = json.load(open(mf))
    data.update({k: v for k, v in rep.items() if k.startswith('hero-store')})
    json.dump(data, open(mf, 'w'), indent=1)
    print(json.dumps(rep))


if __name__ == '__main__':
    main()
