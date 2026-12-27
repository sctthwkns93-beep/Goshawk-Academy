# Turns Scott's Gemini pot plants (magenta background) into one small sheet, side by side, at one
# pixel per picture block (27 Dec 2026). They are drawn smaller in the rooms (see sprites.js).
# Run: python3 tools/bake-plants.py img/world/plants.png <picture>:<blocks wide>x<blocks high> ...
# In this order: the pot plant (34x43 blocks), then the tall tree (22x59 blocks).
import sys
import numpy as np
from PIL import Image

pics = []
for arg in sys.argv[2:]:
    path, size = arg.rsplit(':', 1)
    W, H = (int(n) for n in size.split('x'))
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
    ys, xs = np.where(solid)
    x0, y0 = xs.min(), ys.min()
    cw, ch = (xs.max() + 1 - x0) / W, (ys.max() + 1 - y0) / H
    out = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            # The middle of each block, so soft edges never count.
            s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch), int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw)]
            if solid[s].mean() > .5:
                out[j, i] = [*np.median(a[s].reshape(-1, 3), 0), 255]
    pics.append(Image.fromarray(out))
sheet = Image.new('RGBA', (sum(p.width for p in pics), max(p.height for p in pics)))
x = 0
for p in pics:
    sheet.paste(p, (x, 0))
    x += p.width
sheet.save(sys.argv[1])
