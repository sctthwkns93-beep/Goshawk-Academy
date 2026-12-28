# Turns Scott's Gemini trapdoor (magenta background, 1024 x 1024) into the way down on every floor of the
# Time Machine (27 Dec 2026). Three pixels here to one game pixel.
# Run: python3 tools/bake-trapdoor.py <picture> img/world/dig/trapdoor.png
import sys
import numpy as np
from PIL import Image

WIDE = 102  # 34 game pixels
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 60
rows = np.where(solid.sum(1) > 8)[0]
cols = np.where(solid.sum(0) > 8)[0]
top, left = rows[0], cols[0]
unit = (cols[-1] + 1 - left) / WIDE
high = round((rows[-1] + 1 - top) / unit)
out = np.zeros((high, WIDE, 4), np.uint8)
for j in range(high):
    for i in range(WIDE):
        box = np.s_[round(top + j * unit):round(top + (j + 1) * unit), round(left + i * unit):round(left + (i + 1) * unit)]
        s = solid[box]
        if s.size and s.mean() > 0.5:
            out[j, i] = (*a[box][s].mean(0), 255)
# Any pink left on an edge takes the dark outline colour instead.
pink = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 12) & (out[..., 3] > 0)
out[pink] = (58, 34, 24, 255)
Image.fromarray(out).save(sys.argv[2])
print(out.shape, 'pink pixels mended', int(pink.sum()))
