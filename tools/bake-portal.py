# Turns Scott's two Gemini hatch pictures (open and closed, magenta background, 1024 x 1024, both drawn
# in exactly the same place) into the hall's portal (27 Dec 2026).
# Run: python3 tools/bake-portal.py <open picture> <closed picture> img/world
# Put - in place of the open picture to change only the shut hatch, as for its hourglass keyhole (28 Dec 2026).
# Add a name at the end for another shut hatch: - <closed picture> img/world geography-closed.png
# portal.png holds the open hatch, then its raised lid again on its own, so that a child behind the
# lid is hidden by it. portal-closed.png is the shut hatch. Three pixels here to one game pixel.
import sys
import numpy as np
from PIL import Image

LEFT, RIGHT, BOTTOM = 121, 903, 948  # the wooden ring in the pictures
WIDE = 192  # 64 game pixels
UNIT = (RIGHT - LEFT) / WIDE


def cut(path, high, lid=False):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 60
    if lid:
        y, x = np.mgrid[:a.shape[0], :a.shape[1]]
        oval = ((x - 512) / 245) ** 2 + ((y - 245) / 176) ** 2 <= 1
        hinges = (y > 350) & (y < 466) & ((abs(x - 429) < 28) | (abs(x - 594) < 28))
        solid &= (y < 356) | oval | hinges
    out = np.zeros((high, WIDE, 4), np.uint8)
    for j in range(high):
        for i in range(WIDE):
            y0, x0 = BOTTOM - (high - j) * UNIT, LEFT + i * UNIT
            box = np.s_[max(0, round(y0)):round(y0 + UNIT), round(x0):round(x0 + UNIT)]
            if solid[box].mean() > 0.6:
                out[j, i] = (*np.median(a[box][solid[box]], 0), 255)
    # Any pink left on the edge takes the dark outline colour instead.
    pink = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 12) & (out[..., 3] > 0)
    clear = np.pad(out[..., 3] == 0, 2, constant_values=True)
    near = np.zeros_like(pink)
    for dy in range(5):
        for dx in range(5):
            near |= clear[dy:dy + high, dx:dx + WIDE]
    out[pink & near] = (70, 38, 24, 255)
    return Image.fromarray(out)


opened, closed, folder = sys.argv[1:4]
shut = sys.argv[4] if len(sys.argv) > 4 else 'portal-closed.png'
if opened != '-':
    sheet = Image.new('RGBA', (WIDE * 2, 216))
    sheet.paste(cut(opened, 216), (0, 0))
    sheet.paste(cut(opened, 216, lid=True), (WIDE, 0))
    sheet.save(f'{folder}/portal.png')
cut(closed, 147).save(f'{folder}/{shut}')
