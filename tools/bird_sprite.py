#!/usr/bin/env python3
"""tools/bird_sprite.py: a realistic flying-bird sprite for the hero sky, drawn from a small 3D model.

The bird: an ellipsoid body, a head, a wedge tail, and two tapered, swept-back wings. Each wingbeat is modelled, not
drawn: the wing turns at the shoulder (high on the upstroke, low on the downstroke), the hand lags the arm through the
stroke (it bends at the wrist), and the wing folds a little on the upstroke. The bird is seen at three-quarters from a
little below, as a passing bird is. Frames: three wingbeats that start and end with the wings level (mid-downstroke),
then one glide frame, which the CSS holds, so flapping runs into a glide without a snap. Rendered at 4x and reduced,
so the edges are soft; every frame is cut to one shared box, so the bird stays put from frame to frame. Writes
src/assets/img/bird-sprite.png (one strip) and prints the frame count and size the CSS needs (.bird in v3.css);
audit/review/bird-frames.png shows the frames large.

  python3 -I tools/bird_sprite.py
"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FW, FH = 128, 80           # the drawing canvas per frame; birds show at about 20 to 34 CSS px, so this is 2x and more
SS = 4                     # drawn at 4x, then reduced
COLOR = (38, 31, 27)       # warm dark grey: a silhouette against a golden sky is never pure black
YAW, ELEV = math.radians(float(os.environ.get('BIRD_YAW', 240))), math.radians(float(os.environ.get('BIRD_ELEV', -22)))
SCALE = 38.0               # pixels per model unit

# the right wing in its own plane (x forward, z out along the span), shoulder at z = 0
WING = [(0.10, 0.06), (0.17, 0.42), (0.03, 0.82), (-0.22, 1.16), (-0.27, 1.06), (-0.19, 0.74), (-0.17, 0.40), (-0.12, 0.06)]
TAIL = [(-0.40, 0, 0.05), (-0.70, 0, 0.14), (-0.74, 0, 0.0), (-0.70, 0, -0.14), (-0.40, 0, -0.05)]


def rot(p):
    x, y, z = p
    # yaw about the vertical, then the camera's slight upward look
    x1, z1 = x * math.cos(YAW) + z * math.sin(YAW), -x * math.sin(YAW) + z * math.cos(YAW)
    y2, z2 = y * math.cos(ELEV) - z1 * math.sin(ELEV), y * math.sin(ELEV) + z1 * math.cos(ELEV)
    return x1, y2, z2


def to_px(p):
    x, y, _ = rot(p)
    return (FW * SS / 2 + x * SCALE * SS, FH * SS / 2 - y * SCALE * SS)


def smooth(e0, e1, v):
    t = min(max((v - e0) / (e1 - e0), 0), 1)
    return t * t * (3 - 2 * t)


def wing_pts(side, phi, psi, fold):
    out = []
    for x, z in WING:
        z *= fold
        a = phi + psi * smooth(0.38, 0.95, z / fold)        # the hand bends more than the arm
        out.append((x - 0.06 * (1 - fold) * (z / 1.16), z * math.sin(a), side * z * math.cos(a)))
    return out


def frame(phi, psi, fold):
    im = Image.new('L', (FW * SS, FH * SS), 0)
    d = ImageDraw.Draw(im)
    parts = []
    # wings: the far wing first, so the near one sits over it
    for side in (1, -1):
        pts = wing_pts(side, phi, psi, fold)
        depth = sum(rot(p)[2] for p in pts) / len(pts)
        parts.append((depth, [to_px(p) for p in pts]))
    body = [(0.48 * math.cos(t), 0.11 * math.sin(t) * (1.0 if math.sin(t) > 0 else 0.85), 0.0) for t in np.linspace(0, 2 * math.pi, 40)]
    girth = [(0.0, 0.11 * math.cos(t), 0.11 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24)]
    parts.append((0, [to_px(p) for p in body]))
    parts.append((0, [to_px(p) for p in girth]))
    parts.append((0, [to_px(p) for p in TAIL]))
    head = [(0.50 + 0.085 * math.cos(t), 0.035 + 0.085 * math.sin(t), 0.0) for t in np.linspace(0, 2 * math.pi, 20)]
    parts.append((0, [to_px(p) for p in head]))
    parts.append((0, [to_px(p) for p in [(0.57, 0.06, 0), (0.66, 0.025, 0), (0.57, 0.0, 0)]]))
    for _, poly in sorted(parts, key=lambda q: -q[0]):
        d.polygon(poly, fill=255)
    small = im.resize((FW, FH), Image.LANCZOS)
    rgba = Image.new('RGBA', (FW, FH), COLOR + (0,))
    rgba.putalpha(small)
    return rgba


def main():
    frames = []
    beat = 12
    for i in range(3 * beat):                               # three wingbeats, from mid-downstroke to mid-downstroke
        t = 0.25 + i / beat
        phi = math.radians(10 + 40 * math.cos(2 * math.pi * t))
        psi = math.radians(18 * math.sin(2 * math.pi * t))
        fold = 1 - 0.2 * max(0.0, math.sin(2 * math.pi * (t - 0.5)))
        frames.append(frame(phi, psi, fold))
    glide = frame(math.radians(14), math.radians(-14), 1)   # a gull's glide: arm a little up, hand a little down; held by the CSS
    frames.append(glide)
    # one shared box around every frame, a pixel of air on each side
    boxes = [f.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox() for f in frames]
    x0 = max(min(bx[0] for bx in boxes) - 1, 0); y0 = max(min(bx[1] for bx in boxes) - 1, 0)
    x1 = min(max(bx[2] for bx in boxes) + 1, FW); y1 = min(max(bx[3] for bx in boxes) + 1, FH)
    frames = [f.crop((x0, y0, x1, y1)) for f in frames]
    w, h = x1 - x0, y1 - y0
    strip = Image.new('RGBA', (w * len(frames), h), COLOR + (0,))
    for i, f in enumerate(frames):
        strip.paste(f, (i * w, 0))
    out = os.path.join(PROJ, 'src', 'assets', 'img', 'bird-sprite.png')
    strip.save(out, optimize=True)
    # review: the first wingbeat and the glide, large, on a sky colour
    sheet = Image.new('RGB', ((beat + 1) * w * 3, h * 3), (236, 200, 160))
    for i, f in enumerate(frames[:beat] + [frames[-1]]):
        big = f.resize((w * 3, h * 3), Image.LANCZOS)
        sheet.paste(big, (i * w * 3, 0), big)
    sheet.save(os.path.join(PROJ, 'audit', 'review', 'bird-frames.png'))
    print('frames', len(frames), 'frame', (w, h), 'strip', strip.size, os.path.getsize(out), 'bytes')

if __name__ == '__main__':
    main()
