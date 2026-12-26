"""Turns the small fish pictures in tools/fish/ into js/content/fish-pixels.js.

The pictures were made in Gemini by Scott (26 Dec 2026) and cut out at one pixel per block.
They are kept as text in the code so the game can draw them at once, with nothing to download.
To change a fish: replace its PNG (see-through background), then run  python3 tools/bake-fish-art.py
"""
from collections import Counter
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
CLOSE = 12  # colours nearer than this are the same shade (the pictures arrive with slight speckle)

out = []
for path in sorted((HERE / 'fish').glob('*.png')):
    im = Image.open(path).convert('RGBA')
    px = [im.getpixel((x, y)) for y in range(im.height) for x in range(im.width)]
    shades = []
    for colour, _ in Counter(p[:3] for p in px if p[3]).most_common():
        if not any(max(abs(a - b) for a, b in zip(colour, s)) < CLOSE for s in shades):
            shades.append(colour)
    assert len(shades) <= len(KEYS), path.name
    def key(p):
        if not p[3]:
            return '.'
        return KEYS[min(range(len(shades)), key=lambda i: sum((a - b) ** 2 for a, b in zip(p, shades[i])))]
    text = ''.join(key(p) for p in px)
    rows = [text[i:i + im.width] for i in range(0, len(text), im.width)]
    out.append(f"  {path.stem}: {{\n    colours: '{' '.join('%02x%02x%02x' % s for s in shades)}',\n    rows: [\n"
               + ''.join(f"      '{r}',\n" for r in rows) + '    ],\n  },\n')
    print(path.stem, im.size, len(shades), 'colours')

(HERE.parent / 'js/content/fish-pixels.js').write_text(
    '// Written by tools/bake-fish-art.py from the pictures in tools/fish/. Do not edit by hand.\n'
    '// Each letter is one pixel: A is the first colour in the list, B the second and so on; a dot is see-through.\n'
    "export const FISH_PIXELS = {\n" + ''.join(out) + '};\n')
