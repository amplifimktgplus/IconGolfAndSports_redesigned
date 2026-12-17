#!/usr/bin/env python3
"""tools/splash_logo.py: the ICON logo cut into the pieces the splash animates (I, C, the ball, N, GOLF & SPORTS).

Source: assets/source/logo.png (Icon's own logo, 4030 x 2000, white with alpha). The ball is found the same way
tools/images.py finds it for ball-mark.webp (the C touches it, so it is the circle at the right end of the C+ball
run, as tall as the top line). The C keeps everything of its run outside that circle. Each piece is saved white
at 800 px logo width, and src/data/splash.json records each piece's box as a share of the whole logo.

  python3 -I tools/splash_logo.py
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(PROJ, 'src', 'assets', 'img')
SCALE_W = 800


def runs(v):
    out, on = [], False
    for i, x in enumerate(v):
        if x and not on:
            on, s = True, i
        if not x and on:
            on = False
            out.append((s, i))
    if on:
        out.append((s, len(v)))
    return out


def main():
    lg = Image.open(os.path.join(PROJ, 'assets', 'source', 'logo.png')).convert('LA')
    W, H = lg.size
    a = np.asarray(lg)[..., 1]
    rows = (a > 76).sum(1)
    top_end = next(y for y in range(H) if rows[y] == 0)                    # first empty row under ICON
    sub_start = next(y for y in range(top_end, H) if rows[y] > 0)
    tr = [r for r in runs((a[:top_end] > 76).sum(0) > 0) if r[1] - r[0] > 20]
    (i0, i1), (c0, x1), (n0, n1) = tr[0], tr[1], tr[2]
    r0 = top_end / 2
    mid = a[:top_end, int(x1 - 1.2 * r0):int(x1 - 0.8 * r0)] > 76
    ys = np.where(mid.any(1))[0]
    y0, y1 = ys.min(), ys.max()
    r = (y1 - y0) / 2
    cx, cy = x1 - r, (y0 + y1) / 2

    white = Image.new('L', (W, H), 255)
    full = Image.merge('LA', (white, lg.getchannel('A')))
    circle = Image.new('L', (W, H), 0)
    ImageDraw.Draw(circle).ellipse((cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3), fill=255)
    pieces = {
        'i': (i0, 0, i1, top_end, None),
        'c': (c0, 0, int(cx + r) + 4, top_end, 'outside'),
        'o': (int(cx - r - 4), int(cy - r - 4), int(cx + r + 4), int(cy + r + 4), 'inside'),
        'n': (n0, 0, n1, top_end, None),
        'sub': (0, sub_start, W, H, None),
    }
    k = SCALE_W / W
    layout = {'w': SCALE_W, 'h': round(H * k), 'pieces': {}}
    for name, (x0, yy0, x1_, yy1, mode) in pieces.items():
        p = full.crop((x0, yy0, x1_, yy1))
        if mode:
            m = circle.crop((x0, yy0, x1_, yy1))
            alpha = np.asarray(p.getchannel('A')).astype(np.float32)
            keep = np.asarray(m).astype(np.float32) / 255
            alpha = alpha * (keep if mode == 'inside' else 1 - keep)
            p.putalpha(Image.fromarray(alpha.astype(np.uint8)))
        p = p.convert('RGBA').resize((max(1, round(p.width * k)), max(1, round(p.height * k))), Image.LANCZOS)
        p.save(os.path.join(OUT, 'splash-%s.webp' % name), 'WEBP', quality=92, method=6)
        layout['pieces'][name] = {'x': round(x0 / W * 100, 3), 'y': round(yy0 / H * 100, 3), 'w': round((x1_ - x0) / W * 100, 3),
                                  'h': round((yy1 - yy0) / H * 100, 3), 'pw': p.width, 'ph': p.height}
    json.dump(layout, open(os.path.join(PROJ, 'src', 'data', 'splash.json'), 'w'), indent=1)
    print(json.dumps(layout))


if __name__ == '__main__':
    main()
