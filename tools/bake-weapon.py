# Turns one of Scott's Gemini weapon pictures (magenta background, handle bottom left, pointing up to the
# right) into a Time Machine weapon: one pixel here for each block of the picture. It is used on the
# combat button and in the child's hand. Add the weapon to js/content/dig-weapons.js as well.
# Run: python3 tools/bake-weapon.py <picture> img/world/dig/weapons/<id>.png [block size, usually 8]
# Add the word whole after the block size to trim it to its own shape instead of a square, as for the
# bosses' golden feather (img/world/gold-feather.png), the golden hourglass and the golden compass (img/world/gold-compass.png).
import sys
import numpy as np
from PIL import Image

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
B = int(sys.argv[3]) if len(sys.argv) > 3 else 8
n = a.shape[0] // B
out = np.zeros((n, n, 4), np.uint8)
for j in range(n):
    for i in range(n):
        c = a[j * B + 2:(j + 1) * B - 2, i * B + 2:(i + 1) * B - 2].reshape(-1, 3)
        r, g, b = np.median(c, 0)
        if min(r, b) - g <= 60:
            out[j, i] = (r, g, b, 255)
ys, xs = np.where(out[..., 3] > 0)
size = max(ys.max() - ys.min(), xs.max() - xs.min()) + 1
cut = out[ys.max() + 1 - size:ys.max() + 1, xs.min():xs.min() + size]  # square, from the handle's corner
if 'whole' in sys.argv:
    cut = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
Image.fromarray(cut).save(sys.argv[2])
print(cut.shape)
