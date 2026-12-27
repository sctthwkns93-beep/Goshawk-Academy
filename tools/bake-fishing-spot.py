# Turns Scott's Gemini picture of the fishing rod, chair and bait bucket (one row, magenta background)
# into one small sheet, one pixel per picture block (27 Dec 2026). The rooms draw them at half size.
# Run: python3 tools/bake-fishing-spot.py <picture> img/world/fishing-spot.png
import sys
import numpy as np
from PIL import Image

# Blocks wide and high in the picture, then the size of its place on the sheet (standing on the
# bottom edge, from the left for the rod, in the middle for the others).
ITEMS = [('rod', 36, 64, 38, 64), ('chair', 44, 57, 44, 58), ('bucket', 25, 29, 26, 30)]
# The rod's handle and the float's top take the child's theme colour, so they are set to these exact
# colours, which js/world/accent-tint.js looks for.
BLUES = [(73, 149, 227), (45, 106, 196)]
REDS = [(255, 170, 150), (240, 74, 58), (200, 40, 56)]

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
cols = np.where(solid.sum(0) > 4)[0]
# Split where there is a wide empty gap (over 60 pixels).
runs = [r for r in np.split(cols, np.where(np.diff(cols) > 60)[0] + 1) if len(r) > 30]
assert len(runs) == 3, len(runs)
sheet = Image.new('RGBA', (sum(i[3] for i in ITEMS), 64))
x = 0
for run, (name, W, H, sw, sh) in zip(runs, ITEMS):
    x0, x1 = run[0], run[-1] + 1
    ys = np.where(solid[:, x0:x1].sum(1) > 4)[0]
    y0, y1 = ys[0], ys[-1] + 1
    cw, ch = (x1 - x0) / W, (y1 - y0) / H
    out = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch), int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw)]
            if solid[s].mean() <= .5:
                continue
            r, g, b = np.median(a[s].reshape(-1, 3), 0)
            if name == 'rod':
                if b - r > 90:
                    r, g, b = min(BLUES, key=lambda c: abs(c[1] - g))
                elif r - g > 55 and r - b > 55 and j > H * .7 and i > 20:
                    r, g, b = min(REDS, key=lambda c: abs(c[0] - r) + abs(c[1] - g) + abs(c[2] - b))
            out[j, i] = [r, g, b, 255]
    sheet.paste(Image.fromarray(out), (x + (0 if name == 'rod' else (sw - W) // 2), 64 - H))
    x += sw
sheet.save(sys.argv[2])
