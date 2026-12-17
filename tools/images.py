#!/usr/bin/env python3
"""tools/images.py: every image the build ships, made from the captured originals.

  python3 -I tools/images.py brand      logo + the ball mark traced out of the logo's O
  python3 -I tools/images.py photos     the site's own lifestyle and store photos: cropped clear of baked-in
                                        banner text, then one shared grade (crisp, sun-drenched editorial: deep
                                        fairway greens, warm late-afternoon highlights, slightly lifted blacks)
  python3 -I tools/images.py products   product photos (main + alternate) for cards, 600 px WebP, ungraded

Product photography is never graded or altered: it is the product. Only lifestyle and store photos take the grade.
"""
import concurrent.futures as cf
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(PROJ, 'assets', 'source')
OUT = os.path.join(PROJ, 'src', 'assets', 'img')
POUT = os.path.join(PROJ, 'src', 'assets', 'p')
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
os.makedirs(OUT, exist_ok=True)


def save(im, name, width=None, q=82):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, name)
    im.save(path, 'WEBP', quality=q, method=6)
    return {'file': name, 'w': im.width, 'h': im.height, 'bytes': os.path.getsize(path)}


def grade(im):
    """One grade for every lifestyle photo."""
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    a = 0.04 + a * 0.96                                   # slightly lifted blacks
    s = a * a * (3 - 2 * a)
    a = a * 0.8 + s * 0.2                                 # crisp midtone contrast
    L = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])[..., None]
    w = np.clip((L - 0.55) / 0.45, 0, 1) ** 1.2           # warm late-afternoon highlights
    a = a + w * np.array([0.045, 0.018, -0.035], np.float32)
    sh = np.clip((0.35 - L) / 0.35, 0, 1)                 # shadows lean fairway green
    a = a + sh * np.array([-0.012, 0.008, -0.002], np.float32)
    g = np.clip((a[..., 1] - np.maximum(a[..., 0], a[..., 2])) * 5, 0, 1)[..., None]
    a = a * (1 - 0.10 * g) * np.array([1, 1, 1], np.float32) - g * np.array([0.03, 0.0, -0.005], np.float32)  # deep greens
    L2 = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2])[..., None]
    a = L2 + (a - L2) * 1.06                              # a touch more colour
    a = a * np.array([1.012, 1.0, 0.985], np.float32)     # sun-drenched white balance
    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))


def crop(im, x0, y0, x1, y1):
    w, h = im.size
    return im.crop((round(w * x0), round(h * y0), round(w * x1), round(h * y1)))


def brand():
    logo = Image.open(os.path.join(SRC, 'logo.png')).convert('RGBA')
    bbox = logo.getbbox()
    lg = logo.crop(bbox)
    small = lg.resize((round(lg.width * 160 / lg.height), 160), Image.LANCZOS)
    rep = {'logo': save(small, 'logo.webp', q=92)}
    # the same mark in ink, for light grounds: colour replaced, alpha kept
    ink = Image.new('RGBA', small.size, (17, 17, 17, 255)); ink.putalpha(small.getchannel('A'))
    rep['logo-black'] = save(ink, 'logo-black.webp', q=92)
    # the ball is the O of ICON. The C touches it, so column runs merge them: take the top line
    # (rows above the first empty band), the C+ball run's right edge, and the ball's own height
    al = np.asarray(lg)[..., 3] > 128
    rows = al.any(axis=1)
    top_end = next((y for y in range(1, len(rows)) if rows[y - 1] and not rows[y]), len(rows))
    top = al[:top_end]
    cols = top.any(axis=0)
    runs, start = [], None
    for x, v in enumerate(list(cols) + [False]):
        if v and start is None:
            start = x
        if not v and start is not None:
            runs.append((start, x))
            start = None
    runs = [r for r in runs if r[1] - r[0] > 40]
    x1 = runs[1][1]                                       # right edge of the C+ball run
    r0 = top_end / 2                                      # the ball spans the top line's height
    mid = top[:, int(x1 - 1.2 * r0):int(x1 - 0.8 * r0)]   # central columns: their top and bottom are the ball's
    ys = np.where(mid.any(axis=1))[0]
    y0, y1 = ys[0], ys[-1] + 1
    r = (y1 - y0) / 2
    cx, cy = x1 - r, (y0 + y1) / 2
    pad = int(r * 0.04)
    box = (int(cx - r - pad), int(cy - r - pad), int(cx + r + pad), int(cy + r + pad))
    ball = lg.crop(box)
    from PIL import ImageDraw
    m = Image.new('L', ball.size, 0)
    ImageDraw.Draw(m).ellipse((pad - 2, pad - 2, ball.width - pad + 2, ball.height - pad + 2), fill=255)
    ball.putalpha(Image.fromarray(np.minimum(np.asarray(ball)[..., 3], np.asarray(m))))
    rep['ball'] = save(ball.resize((512, 512), Image.LANCZOS), 'ball-mark.webp', q=92)
    rep['ball_box'] = box
    print(json.dumps(rep))


# name -> (source file, crop box as fractions, output widths). Crops keep clear of the text baked into banners.
PHOTOS = {
    'hero-golf': ('slide-4.jpg', (0.07, 0.12, 0.49, 1.0), [1100, 700]),
    'hero-racket': ('cta-shoes.png', (0.45, 0.0, 1.0, 1.0), [1300, 760]),
    'launch-spin': ('cta-sx.png', (0.33, 0.0, 1.0, 1.0), [900]),
    'golf-bags': ('cover-bhvisw.jpg', (0.0, 0.0, 1.0, 1.0), [1080, 700]),
    'fore-her': ('cover-shoes.png' if os.path.exists(os.path.join(SRC, 'cover-shoes.png')) else 'cover-shoes.jpg', (0.47, 0.0, 0.99, 1.0), [1000, 640]),
    'fore-him': ('cover-polos.jpg', (0.0, 0.0, 0.49, 1.0), [850, 640]),
    'leather': ('slide-5.jpg', (0.52, 0.0, 1.0, 1.0), [960, 600]),
    'couple-wide': ('slide-4.jpg', (0.0, 0.1, 0.56, 1.0), [840]),
    'store-sanjuan': ('location-7vVgFc-tBmlCrr-2000x2000.jpg', (0, 0.06, 1, 0.82), [1000, 640]),
    'store-alabang': ('location-fiHY5y-3aJhIy8-2000x2000.jpg', (0, 0, 1, 1), [1100, 640]),
    'store-qc': ('location-cXQhJf-xJ3vHUo-2000x2000.jpg', (0, 0.05, 1, 0.85), [1000, 640]),
    'store-clark': ('location-QkkQ8G-eA4cceH-2000x2000.jpg', (0, 0.12, 1, 0.68), [900, 640]),
    'store-about': ('location-Qj2eZr-9cibr3T-2000x2000.jpg', (0, 0.05, 1, 0.8), [1000, 640]),
    # the storefront collage: four exteriors with captions under each; captions cropped away
    'front-sanjuan': ('cover-gameon.jpg', (0.02, 0.02, 0.485, 0.435), [900, 600]),
    'front-alabang': ('cover-gameon.jpg', (0.515, 0.02, 0.98, 0.435), [900, 600]),
    'front-qc': ('cover-gameon.jpg', (0.02, 0.51, 0.485, 0.925), [900, 600]),
    'front-clark': ('cover-gameon.jpg', (0.515, 0.51, 0.98, 0.925), [900, 600]),
}
CHARTS = ['cover-paGBaV-sgurTWw-2000x2000.png', 'cover-4u5dWC-BS6eTNr-2000x2000.png', 'cover-GF3HQW-ESLGhBs-2000x2000.png', 'cover-x2Ehd8-vPxPFGO-2000x2000.png']


def photos():
    rep = {}
    for name, (src, box, widths) in PHOTOS.items():
        im = Image.open(os.path.join(SRC, src)).convert('RGB')
        g = grade(crop(im, *box))
        for i, w in enumerate(widths):
            rep[f'{name}{"" if i == 0 else "-" + str(w)}'] = save(g, f'{name}{"" if i == 0 else "-" + str(w)}.webp', width=w, q=80)
    for i, c in enumerate(CHARTS):
        im = Image.open(os.path.join(SRC, c)).convert('RGB')
        rep[f'chart-{i + 1}'] = save(im, f'chart-{i + 1}.webp', q=88)
    with open(os.path.join(PROJ, 'src', 'data', 'images.json'), 'w') as f:
        json.dump(rep, f, indent=1)
    print(len(rep), 'images;', sum(v['bytes'] for v in rep.values()) // 1024, 'KB')


def fetch_one(job):
    url, dest = job
    if os.path.exists(dest):
        return dest, 'kept'
    tmp = dest + '.src'
    r = subprocess.run(['curl', '-sSL', '--fail', '--max-time', '60', '-A', UA, '-o', tmp, url], capture_output=True)
    if r.returncode != 0:
        return dest, f'FAILED {r.returncode}'
    try:
        im = Image.open(tmp).convert('RGBA')
        bg = Image.new('RGBA', im.size, (255, 255, 255, 255))
        im = Image.alpha_composite(bg, im).convert('RGB')
        im.thumbnail((600, 600), Image.LANCZOS)
        im.save(dest, 'WEBP', quality=80, method=5)
        return dest, 'ok'
    except Exception as e:
        return dest, f'FAILED {e}'
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def products():
    os.makedirs(POUT, exist_ok=True)
    cat = json.load(open(os.path.join(PROJ, 'src', 'data', 'catalog.json')))
    jobs = []
    for p in cat['products']:
        imgs = list(p.get('images') or [])
        for g in p.get('gallery') or []:
            if g not in imgs:
                imgs.append(g)
        for k, u in enumerate(imgs[:2]):
            jobs.append((u, os.path.join(POUT, f"{p['id']}{'' if k == 0 else '-2'}.webp")))
    res = {}
    with cf.ThreadPoolExecutor(8) as ex:
        for dest, r in ex.map(fetch_one, jobs):
            res[os.path.basename(dest)] = r
    bad = {k: v for k, v in res.items() if v.startswith('FAILED')}
    with open(os.path.join(PROJ, 'audit', 'product-images.json'), 'w') as f:
        json.dump({'total': len(res), 'failed': bad}, f, indent=1)
    print(len(res), 'product images,', len(bad), 'failed')


XMP_AI = ('<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
          '<rdf:Description xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/>'
          '</rdf:RDF></x:xmpmeta><?xpacket end="w"?>')


def generated():
    """ChatGPT stills: resized, labelled as AI media in XMP, listed in images.json. The first set has no people; the
    gen-act-* set (sport tiles) shows a sharp ball over a blurred, faceless player. Prompts: assets/generated/prompts.json."""
    gdir = os.path.join(PROJ, 'assets', 'generated')
    mf = os.path.join(PROJ, 'src', 'data', 'images.json')
    rep = json.load(open(mf)) if os.path.exists(mf) else {}
    for f in sorted(os.listdir(gdir)):
        if not (f.startswith('gen-') and f.endswith('.png')):
            continue
        name = f[:-4]
        im = Image.open(os.path.join(gdir, f)).convert('RGB')
        widths = [im.width, 900 if im.width > im.height else 640]
        for i, w in enumerate(widths):
            key = name if i == 0 else f'{name}-{w}'
            out = im if w >= im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            path = os.path.join(OUT, key + '.webp')
            out.save(path, 'WEBP', quality=80, method=6, xmp=XMP_AI.encode())
            rep[key] = {'file': key + '.webp', 'w': out.width, 'h': out.height, 'bytes': os.path.getsize(path), 'ai': True}
    # og card from the storefront photo Icon supplied; favicon = the ICON ball on an Icon-navy rounded square
    store = os.path.join(PROJ, 'assets', 'source', 'supplied', 'hero-store.png')
    if os.path.exists(store):
        im = Image.open(store).convert('RGB')
        k = 1200 / im.width
        r = im.resize((1200, round(im.height * k)), Image.LANCZOS)
        top = (r.height - 630) // 2
        r.crop((0, top, 1200, top + 630)).save(os.path.join(OUT, 'og.jpg'), quality=86, optimize=True)
    from PIL import ImageDraw
    fav = Image.new('RGBA', (192, 192), (0, 0, 0, 0))
    m = Image.new('L', (192, 192), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, 191, 191), 40, fill=255)
    fav.paste(Image.new('RGBA', (192, 192), (21, 33, 48, 255)), (0, 0), m)
    fav.alpha_composite(Image.open(os.path.join(OUT, 'ball-mark.webp')).convert('RGBA').resize((136, 136), Image.LANCZOS), (28, 28))
    fav.save(os.path.join(OUT, 'favicon.png'), optimize=True)
    json.dump(rep, open(mf, 'w'), indent=1)
    print('generated set:', sorted(k for k in rep if k.startswith('gen-')))


if __name__ == '__main__':
    {'brand': brand, 'photos': photos, 'products': products, 'generated': generated}[sys.argv[1]]()
