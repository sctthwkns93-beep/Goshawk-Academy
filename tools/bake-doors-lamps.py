# Turns Scott's Gemini picture of the entrance doors, floor lamp and wall lantern (one row, magenta
# background) into one small sheet (27 Dec 2026). The doors have some half blocks, so they are
# kept at two pixels per picture block; the lamps at one.
# Run: python3 tools/bake-doors-lamps.py <picture> img/world/doors-lamps.png
import sys
import numpy as np
from PIL import Image

ITEMS = [('doors', 107, 130), ('floor lamp', 17, 54), ('wall lantern', 12, 26)]
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
cols = np.where(solid.sum(0) > 4)[0]
runs = [r for r in np.split(cols, np.where(np.diff(cols) > 60)[0] + 1) if len(r) > 30]
assert len(runs) == 3, len(runs)
sheet = Image.new('RGBA', (sum(i[1] for i in ITEMS) + 2, 130))
x = 0
for run, (name, W, H) in zip(runs, ITEMS):
    x0, x1 = run[0], run[-1] + 1
    ys = np.where(solid[:, x0:x1].sum(1) > 4)[0]
    y0, y1 = ys[0], ys[-1] + 1
    cw, ch = (x1 - x0) / W, (y1 - y0) / H
    print(name, 'block', round(cw, 2), round(ch, 2), 'at', x)
    out = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch) + 1, int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw) + 1]
            if solid[s].mean() > .5:
                out[j, i] = [*np.median(a[s].reshape(-1, 3), 0), 255]
    sheet.paste(Image.fromarray(out), (x, 130 - H))
    x += W + 1
sheet.save(sys.argv[2])
