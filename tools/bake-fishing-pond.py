# Cuts the fishing game's bank, lily pads, reeds and rock out of the hall pond, so the two match
# (27 Dec 2026). Run after tools/bake-pond.py:  python3 tools/bake-fishing-pond.py
# Writes img/fishing/pond-parts.png. Where each part sits is PARTS in js/screens/fishing-pond.js.
import numpy as np
from PIL import Image

pond = Image.open('img/world/pond.png').convert('RGBA')
WATER = np.array([(86, 158, 210), (67, 135, 200), (73, 142, 207)])


def drop_specks(a):
    """Clears stray bits of fewer than 6 touching pixels."""
    h, w = a.shape[:2]
    seen = set()
    for start in ((y, x) for y in range(h) for x in range(w)):
        if start in seen or not a[start][3]:
            continue
        bit, todo = [], [start]
        seen.add(start)
        while todo:
            y, x = todo.pop()
            bit.append((y, x))
            for n in ((y + j, x + i) for j in (-1, 0, 1) for i in (-1, 0, 1)):
                if 0 <= n[0] < h and 0 <= n[1] < w and n not in seen and a[n][3]:
                    seen.add(n)
                    todo.append(n)
        if len(bit) < 6:
            for p in bit:
                a[p] = 0


def cut(x, y, w, h, below=None):
    """A part of the pond with the water made see-through. below: rows from here down are all bank."""
    a = np.array(pond.crop((x, y, x + w, y + h))).astype(int)
    rgb = a[..., :3]
    water = np.zeros(rgb.shape[:2], bool)
    for c in WATER:
        water |= np.abs(rgb - c).sum(2) < 60
    # Light streaks and the darker shadow are water too: clearly more blue than red.
    water |= (rgb[..., 2] - rgb[..., 0] > 45)
    if below is not None:
        water[below:] = False
    a[water] = 0
    if below is None:
        drop_specks(a)
    return Image.fromarray(a.astype(np.uint8))


sheet = Image.new('RGBA', (160, 72))
near = cut(28, 74, 160, 22, below=9)
near.paste((0, 0, 0, 0), (0, 0, 12, 5))                 # the edge of a lily pad
sheet.paste(near, (0, 0))                               # near bank
sheet.paste(pond.crop((28, 14, 188, 27)), (0, 24))      # far bank, with its shadow on the water
sheet.paste(cut(22, 67, 16, 12), (0, 40))                # two lily pads, one in flower
sheet.paste(cut(186, 23, 19, 13), (20, 40))             # lily pads
sheet.paste(cut(199, 64, 9, 15), (42, 40))              # reeds
sheet.paste(cut(23, 27, 7, 6), (54, 40))                # rock
sheet.save('img/fishing/pond-parts.png')
