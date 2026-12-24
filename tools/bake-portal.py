# Turns the big portal picture (magenta background) into the small one the hall uses.
# Run: python3 tools/bake-portal.py <picture> img/world/portal.png
# Needs numpy, pillow and scipy. The width below is in game pixels (16 to a floor tile).
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion

WIDTH = 48
COLOURS = 28

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 40
ys, xs = np.where(solid)
y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
# Lose the outermost few pixels, where the magenta has bled into the outline.
solid = binary_erosion(solid, iterations=3)
height = round(WIDTH * (y1 - y0) / (x1 - x0))
out = np.zeros((height, WIDTH, 4), np.uint8)
for j in range(height):
    for i in range(WIDTH):
        box = np.s_[y0 + j * (y1 - y0) // height:y0 + (j + 1) * (y1 - y0) // height,
                    x0 + i * (x1 - x0) // WIDTH:x0 + (i + 1) * (x1 - x0) // WIDTH]
        inside = solid[box]
        if inside.mean() >= 0.45:
            # Mostly the average, pulled towards the darkest part so the gaps between stones survive.
            c = a[box][inside]
            dark = c[c.sum(1) <= np.percentile(c.sum(1), 25)].mean(0)
            out[j, i] = (*(c.mean(0) * 0.85 + dark * 0.15), 255)
alpha = out[..., 3] > 0
# The dark outline all the way round, like the pack's furniture.
edge = alpha & ~binary_erosion(alpha)
out[edge] = (0x2b, 0x22, 0x30, 255)
rgb = Image.fromarray(out[..., :3]).quantize(COLOURS, dither=Image.Dither.NONE).convert('RGB')
final = np.dstack([np.asarray(rgb), out[..., 3]])
final[~alpha] = 0
Image.fromarray(final).save(sys.argv[2])
print(WIDTH, height)
