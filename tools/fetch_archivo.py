#!/usr/bin/env python3
"""tools/fetch_archivo.py: self-host Archivo (variable: width 62-125 %, weight 100-900), roman only, latin + latin-ext.

  python3 -I tools/fetch_archivo.py   -> src/assets/fonts/archivo-latin.woff2, archivo-latin-ext.woff2, and prints
                                         the unicode-range of each for the @font-face rules
"""
import os
import re
import subprocess

PROJ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FONTS = os.path.join(PROJ, 'src', 'assets', 'fonts')
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
CSS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap'


def main():
    css = subprocess.run(['curl', '-sS', '-f', '--max-time', '30', '-A', UA, CSS], capture_output=True, text=True, check=True).stdout
    for sub in ('latin', 'latin-ext'):
        m = re.search(r'/\* %s \*/\s*@font-face\s*{([^}]*)}' % re.escape(sub), css)
        url = re.search(r'url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)', m.group(1)).group(1)
        rng = re.search(r'unicode-range:\s*([^;]+);', m.group(1)).group(1)
        dest = os.path.join(FONTS, 'archivo-%s.woff2' % sub)
        subprocess.run(['curl', '-sS', '-f', '--max-time', '60', '-A', UA, '-o', dest, url], check=True)
        print(sub, os.path.getsize(dest), 'bytes;', 'unicode-range:', rng)


if __name__ == '__main__':
    main()
