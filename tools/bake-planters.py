# Turns Scott's sheet of four planters (2 by 2, magenta background) into the hall's four flower
# planters, side by side: red, blue, yellow, pink (26 Dec 2026).
# Run: python3 tools/bake-planters.py <picture> img/world/planters.png
# 4 pixels to one game pixel (each drawn 64 x 41).
import sys
import numpy as np
from PIL import Image

W, H = 256, 164
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
rgba = np.dstack([a.astype(np.uint8), (solid * 255).astype(np.uint8)])
mh, mw = a.shape[0] // 2, a.shape[1] // 2
sheet = Image.new('RGBA', (W * 4, H))
for n, (row, col) in enumerate(((0, 0), (0, 1), (1, 0), (1, 1))):
    part = rgba[row * mh:(row + 1) * mh, col * mw:(col + 1) * mw]
    ys, xs = np.where(part[..., 3] > 0)
    pic = Image.fromarray(part[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    # Premultiplied, so no magenta bleeds into the edges.
    out = np.array(pic.convert('RGBa').resize((W, H), Image.BOX).convert('RGBA'))
    out[..., 3] = np.where(out[..., 3] >= 128, 255, 0)
    sheet.paste(Image.fromarray(out), (n * W, 0))
sheet.save(sys.argv[2])
