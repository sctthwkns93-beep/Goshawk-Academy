# Turns Scott's Gemini reception desk (magenta background) into the hall's desk, one pixel per picture
# block (27 Dec 2026). The hall draws it 64 pixels wide (see sprites.js).
# Run: python3 tools/bake-desk.py <picture> img/world/reception-desk.png
import sys
import numpy as np
from PIL import Image

W, H = 101, 65  # blocks in the picture
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
ys = np.where(solid.sum(1) > 20)[0]
xs = np.where(solid.sum(0) > 20)[0]
x0, y0 = xs[0], ys[0]
cw, ch = (xs[-1] + 1 - x0) / W, (ys[-1] + 1 - y0) / H
print('block size', cw, ch)
out = np.zeros((H, W, 4), np.uint8)
for j in range(H):
    for i in range(W):
        s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch), int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw)]
        if solid[s].mean() > .5:
            out[j, i] = [*np.median(a[s].reshape(-1, 3), 0), 255]
Image.fromarray(out).save(sys.argv[2])
