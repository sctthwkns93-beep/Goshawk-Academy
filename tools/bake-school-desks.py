# Turns Scott's Gemini picture of four school desks with their chairs (one row, magenta background)
# into one small sheet, one pixel per picture block (27 Dec 2026): empty, open book, apple, pencils.
# Run: python3 tools/bake-school-desks.py <picture> img/world/school-desks.png
import sys
import numpy as np
from PIL import Image

W, H = 46, 61  # blocks for each desk, with room for the things that stand above it
a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
cols = np.where(solid.sum(0) > 4)[0]
runs = [r for r in np.split(cols, np.where(np.diff(cols) > 40)[0] + 1) if len(r) > 100]
assert len(runs) == 4, len(runs)
block = np.mean([r[-1] + 1 - r[0] for r in runs]) / W
bottom = np.where(solid.sum(1) > 20)[0][-1] + 1
print('block size', round(block, 2))
sheet = Image.new('RGBA', (W * 4, H))
for n, run in enumerate(runs):
    x0, y0 = run[0], bottom - H * block
    out = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            s = np.s_[max(0, int(y0 + (j + .3) * block)):int(y0 + (j + .7) * block) + 1, int(x0 + (i + .3) * block):int(x0 + (i + .7) * block) + 1]
            if solid[s].mean() > .5:
                r, g, b = np.median(a[s].reshape(-1, 3), 0)
                out[j, i] = [r, g, b, 255]
    sheet.paste(Image.fromarray(out), (n * W, 0))
sheet.save(sys.argv[2])
