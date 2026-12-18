#!/usr/bin/env python3
"""tools/promo_images.py: the pictures for the home page's promo reel (18 Dec 2026).

The owner asked for the live site's slider banners to be remade ("those look really cheap"). The words, buttons and
layout are now built in code (src/pages/home.mjs promoReel()); this script only cuts the photography out of Icon's
own slider images (assets/source/live-banners/, downloaded from the live site's slider), leaving every baked-in
word, button and badge behind, and writes it at two sizes. Product photos on white come straight from the catalogue
(src/assets/p/), except the Rocket table, whose photo carries a printed ROCKET logo above the table: that is trimmed.

  python3 -I tools/promo_images.py
"""
import json
import os

from PIL import Image, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
LIVE = os.path.join(PROJ, 'assets', 'source', 'live-banners')
OUT = os.path.join(PROJ, 'src', 'assets', 'img')

# name: (source, crop box as fractions x0, y0, x1, y1, [widths])
CUTS = {
    # slide 1, NEW ARRIVALS: the two Rocket Fuel rackets and shuttles under the stadium light, no lettering
    'promo-newarrivals': (os.path.join(LIVE, 'slide1-xohKY2Q.webp'), (0.565, 0, 0.955, 1), [620, 420]),
    # slide 4, BLUE TEES SERIES 4 ULTRA: the rangefinder and its case in the bag, right of the lettered panel
    'promo-bluetees': (os.path.join(LIVE, 'slide4-ZGobiVB.webp'), (0.535, 0, 1, 1), [930, 560]),
    # slide 6, VOICE CADDIE L6: the two L6 renders and the flare between them, clear of the lettering and badges
    'promo-l6': (os.path.join(LIVE, 'slide6-ZhbHlQx.webp'), (0.291, 0.01, 0.705, 0.865), [1000, 600]),
}
# catalogue product photos at their full 1000 px (the main photo of each product, assets/source/promo-products/all/,
# fetched from the store's image server), trimmed to the product and kept on their white ground, so they sit on the
# light slides the way they sit in the product cards (multiply): name: (file, crop box as fractions, [max sides])
ALL = os.path.join(PROJ, 'assets', 'source', 'promo-products', 'all')
PRODUCTS = {
    'promo-p-fx500': ('801586616-5445783508.jpg', (0, 0, 1, 1), [900, 520]),         # Dunlop FX 500 (2026)
    'promo-p-puredrive': ('725149751-5824788486.jpg', (0, 0, 1, 1), [900, 520]),     # Babolat Pure Drive Gen 11 (2025)
    'promo-p-aoballs': ('799539121-5423084633.jpg', (0, 0, 1, 1), [600, 360]),       # Dunlop Australian Open, 3 pet
    'promo-p-purestrike': ('782578001-5392467613.jpg', (0, 0, 1, 1), [1000, 600]),   # Babolat Pure Strike 100 Gen4 (2025)
    'promo-p-rockettable': ('217898031-1527150210.jpg', (0, 0.27, 1, 1), [1000, 600]),  # Rocket 15 mm table, no printed logo
    'promo-p-gfore-twilight': ('496435964-3253431495.jpg', (0, 0, 1, 1), [700, 420]),
    'promo-p-gfore-blue': ('560043925-3644445408.jpg', (0, 0, 1, 1), [700, 420]),
    'promo-p-gfore-stone': ('560037621-3644445422.jpg', (0, 0, 1, 1), [700, 420]),
}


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
    data.pop('promo-rocket-table', None)
    json.dump(data, open(data_path, 'w'), indent=1)


if __name__ == '__main__':
    main()
