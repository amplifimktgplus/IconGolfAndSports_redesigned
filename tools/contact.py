#!/usr/bin/env python3
"""tools/contact.py: one contact sheet for reviewing a set of images at a glance.

  python3 -I tools/contact.py <out.jpg> <image> [image ...]
Each tile shows the file name and its pixel size, so a low-resolution source is visible.
"""
import os
import sys

from PIL import Image, ImageDraw

out, files = sys.argv[1], sys.argv[2:]
TW, TH, COLS = 420, 300, 4
rows = (len(files) + COLS - 1) // COLS
sheet = Image.new('RGB', (COLS * TW, rows * (TH + 26)), (24, 28, 26))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    try:
        im = Image.open(f)
        size = im.size
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, (60, 64, 62, 255))
        im = Image.alpha_composite(bg, im).convert('RGB')
        im.thumbnail((TW - 8, TH - 8))
    except Exception as e:  # shown on the sheet, not hidden
        size, im = ('?', '?'), Image.new('RGB', (TW - 8, TH - 8), (90, 20, 20))
        d.text((10, 10), str(e)[:60], fill=(255, 255, 255))
    x, y = (i % COLS) * TW, (i // COLS) * (TH + 26)
    sheet.paste(im, (x + 4 + (TW - 8 - im.width) // 2, y + 4 + (TH - 8 - im.height) // 2))
    d.text((x + 6, y + TH + 6), f'{os.path.basename(f)}  {size[0]}x{size[1]}', fill=(230, 230, 210))
sheet.save(out, quality=82)
print(out, sheet.size)
