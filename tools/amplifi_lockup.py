"""The Amplifi "Powered by" lockup for every footer (the owner, 21 Dec 2026: "I want this included in every footer,
even if it is small").

The supplied art (assets/source/supplied/amplifi-powered-by.png, 727 x 95) is cream type and an orange plus on a white
ground, with no transparency. The footer is dark, so this lifts the art off the white: each pixel's coverage is read
along the line from white to its ink (cream for the words, orange for the plus) and kept as alpha over the pure ink
colour, so the soft edges stay soft. The art is then cropped to its ink with a 2px margin.

Run: python3 -I -B tools/amplifi_lockup.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/source/supplied/amplifi-powered-by.png'
OUT = ROOT / 'src/assets/img/amplifi-powered-by.webp'

px = np.asarray(Image.open(SRC).convert('RGB')).astype(float)
d = 255.0 - px                                   # how far each pixel sits from the white ground

# the inks, measured from the art: the cream is its commonest non-white colour, the orange the median of the plus's core
CREAM = np.array([255.0, 250.0, 241.0])
core = (d[..., 1] > 100)
ORANGE = np.median(px[core], axis=0) if core.any() else np.array([228.0, 98.0, 21.0])

# the plus: anything redder or greener-shifted than the cream can be, grown by 2px to take in its soft edge
plus = (d[..., 0] > 4) | (d[..., 1] > 12)
plus = np.asarray(Image.fromarray((plus * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0


def coverage(ink):
    v = 255.0 - ink
    return np.clip((d @ v) / float(v @ v), 0.0, 1.0)


alpha = np.where(plus, coverage(ORANGE), coverage(CREAM))
rgb = np.where(plus[..., None], ORANGE, CREAM)

ys, xs = np.nonzero(alpha > 0.02)
y0, y1 = max(ys.min() - 2, 0), min(ys.max() + 3, px.shape[0])
x0, x1 = max(xs.min() - 2, 0), min(xs.max() + 3, px.shape[1])
out = np.dstack([rgb, alpha[..., None] * 255.0])[y0:y1, x0:x1]
Image.fromarray(np.round(out).astype(np.uint8), 'RGBA').save(OUT, 'WEBP', lossless=True, quality=100, method=6)
print(f'{OUT.relative_to(ROOT)}: {x1 - x0} x {y1 - y0}, orange {ORANGE.round().astype(int).tolist()}, {OUT.stat().st_size} bytes')
