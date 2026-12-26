# Cuts the hall's foyer rug out of Scott's repainted hall picture (26 Dec 2026).
# Run: python3 tools/bake-rug.py <hall picture> img/world/hall-rug.png
import sys
import numpy as np
from PIL import Image

src = Image.open(sys.argv[1]).convert('RGB')
k = src.width / 2496  # the box below was read off the picture at 2496 pixels wide
rug = src.resize((240, 152), Image.LANCZOS, box=(1129.2 * k, 1278 * k, 1365.5 * k, 1426 * k))
a = np.array(rug).astype(int)
alpha = np.full(a.shape[:2], 255, np.uint8)
# The two ends are tassels: keep the gold threads and let the floor show between them.
for cols in (slice(0, 8), slice(232, 240)):
    alpha[:, cols] = np.where(a[:, cols, 0] - a[:, cols, 2] > 45, 255, 0)
Image.fromarray(np.dstack([a.astype(np.uint8), alpha])).save(sys.argv[2])
