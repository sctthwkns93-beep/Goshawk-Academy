# Turns Scott's goshawk rug picture (magenta background) into the hall's foyer rug (26 Dec 2026).
# Run: python3 tools/bake-rug.py <picture> img/world/hall-rug.png
# 4 pixels to one game pixel (drawn 60 x 36).
import sys
import numpy as np
from PIL import Image

src = Image.open(sys.argv[1]).convert('RGB')
a = np.array(src).astype(int)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
ys, xs = np.where(solid)
rgba = Image.fromarray(np.dstack([a.astype(np.uint8), (solid * 255).astype(np.uint8)]))
rgba = rgba.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
# Premultiplied, so no magenta bleeds into the edges.
rug = np.array(rgba.convert('RGBa').resize((240, 144), Image.LANCZOS).convert('RGBA'))
rug[..., 3] = np.where(rug[..., 3] >= 110, 255, 0)
Image.fromarray(rug).save(sys.argv[2])
