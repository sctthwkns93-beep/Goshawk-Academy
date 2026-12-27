# Turns Scott's Gemini sofa (faces right, magenta background) into the hall's two side-on sofas: as
# drawn, then flipped (27 Dec 2026). One pixel per picture block; the rooms draw them at half size.
# Run: python3 tools/bake-sofa.py <picture> img/world/sofas.png
import sys
import numpy as np
from PIL import Image, ImageOps

W, H = 44, 80  # blocks in the picture
# The grey fabric takes the child's theme colour, so its shades are set to these exact colours, which
# js/world/accent-tint.js looks for (SOFA_NEW). They are what children on Original see.
GREYS = [225, 189, 172, 148, 112, 78]  # the shades in the picture, lightest first
FABRIC = [(216, 220, 232), (184, 190, 208), (170, 176, 197), (147, 154, 180), (113, 119, 148), (79, 83, 110)]
OUTLINE = (47, 49, 66)

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
ys = np.where(solid.sum(1) > 20)[0]
xs = np.where(solid.sum(0) > 20)[0]
x0, y0 = xs[0], ys[0]
cw, ch = (xs[-1] + 1 - x0) / W, (ys[-1] + 1 - y0) / H
out = np.zeros((H, W, 4), np.uint8)
for j in range(H):
    for i in range(W):
        s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch), int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw)]
        if solid[s].mean() <= .5:
            continue
        r, g, b = np.median(a[s].reshape(-1, 3), 0)
        if max(r, g, b) - min(r, g, b) <= 10 and r > 60:
            r, g, b = FABRIC[min(range(6), key=lambda k: abs(GREYS[k] - r))]
        elif max(r, g, b) < 90 and b > r + 8:
            r, g, b = OUTLINE
        out[j, i] = [r, g, b, 255]
# The outline has a one block nick on the right edge.
for j in range(1, H - 1):
    if not out[j, W - 1, 3] and out[j - 1, W - 1, 3] and out[j + 1, W - 1, 3]:
        out[j, W - 1] = [*OUTLINE, 255]
right = Image.fromarray(out)
sheet = Image.new('RGBA', (W * 2, H))
sheet.paste(right, (0, 0))
sheet.paste(ImageOps.mirror(right), (W, 0))
sheet.save(sys.argv[2])
