# Turns Scott's Gemini pond (magenta background) into the hall's pond, one picture block to one
# game pixel (27 Dec 2026). The pond is 224 x 96 and stands on the bottom edge.
# Run: python3 tools/bake-pond.py <picture> img/world/pond.png
import sys
import numpy as np
from PIL import Image

W, H = 224, 93  # blocks in the picture
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
ys = np.where(solid.sum(1) > 20)[0]
xs = np.where(solid.sum(0) > 20)[0]
x0, y0 = xs[0], ys[0]
cw, ch = (xs[-1] + 1 - x0) / W, (ys[-1] + 1 - y0) / H
out = np.zeros((96, W, 4), np.uint8)
for j in range(H):
    for i in range(W):
        # The middle of each block, so soft edges never count.
        s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch) + 1, int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw) + 1]
        if solid[s].mean() > .5:
            r, g, b = np.median(a[s].reshape(-1, 3), 0)
            # A purple tinge from the magenta background, on the outline next to it (never the pink flowers).
            near = solid[max(0, int(y0 + (j - .5) * ch)):int(y0 + (j + 1.5) * ch), max(0, int(x0 + (i - .5) * cw)):int(x0 + (i + 1.5) * cw)]
            if not near.all() and min(r, b) - g > 6 and r < 190:
                r, b = min(r, g + 2), min(b, g + 18)
            out[96 - H + j, i] = [r, g, b, 255]
Image.fromarray(out).save(sys.argv[2])
