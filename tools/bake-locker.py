# Turns Scott's Gemini school locker (magenta background) into the locker used in the hall and the
# Maths room (27 Dec 2026), one pixel per picture block. The rooms draw it 16 x 32.
# Run: python3 tools/bake-locker.py <picture> img/world/locker.png
import sys
import numpy as np
from PIL import Image

W, H = 45, 93  # blocks in the picture
# The grey paint takes the child's theme colour, so its shades are set to these exact colours, which
# js/world/accent-tint.js looks for. They are what children on Original see.
GREYS = [219, 179, 143, 130, 105, 76]  # the shades in the picture, lightest first
PAINT = [(197, 214, 240), (170, 186, 214), (145, 157, 192), (134, 145, 180), (104, 112, 146), (78, 83, 110)]

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
ys = np.where(solid.sum(1) > 20)[0]
xs = np.where(solid.sum(0) > 20)[0]
x0, y0 = xs[0], ys[0]
cw, ch = (xs[-1] + 1 - x0) / W, (ys[-1] + 1 - y0) / H
print('block size', round(cw, 2), round(ch, 2))
out = np.zeros((H, W, 4), np.uint8)
for j in range(H):
    for i in range(W):
        s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch), int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw)]
        if solid[s].mean() <= .5:
            continue
        r, g, b = np.median(a[s].reshape(-1, 3), 0)
        if max(r, g, b) - min(r, g, b) <= 10 and r > 60:
            r, g, b = PAINT[min(range(6), key=lambda k: abs(GREYS[k] - r))]
        out[j, i] = [r, g, b, 255]
Image.fromarray(out).save(sys.argv[2])
