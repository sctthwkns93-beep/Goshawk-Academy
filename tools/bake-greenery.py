# Turns Scott's two Gemini pictures of plants (five green plants, five flowers and a hanging plant,
# each in one row on magenta) into one small sheet, one pixel per picture block (27 Dec 2026).
# Run: python3 tools/bake-greenery.py <green plants> <flowers> img/world/greenery.png
# It prints where each one sits, for js/world/sprites.js.
import sys
import numpy as np
from PIL import Image

GREEN = [('small', 30, 50), ('medium', 30, 64), ('large', 47, 66), ('palm', 48, 67), ('leaning', 57, 57)]
FLOWERS = [('sunflowers', 28, 37), ('blue', 30, 37), ('lavender', 32, 35), ('tub', 38, 52), ('hanging', 23, 42)]


def clean_edges(out):
    """Takes the purple tinge of the background off the outermost blocks (no plant has a purple edge)."""
    H, W = out.shape[:2]
    seen = np.pad(out[..., 3] > 0, 1)
    for j in range(H):
        for i in range(W):
            if not out[j, i, 3] or seen[j:j + 3, i:i + 3].all():
                continue
            r, g, b = (int(v) for v in out[j, i, :3])
            if r > g + 8 and b > g + 8:
                out[j, i, :3] = (47, 49, 66) if g < 95 else (min(r, g + 6), g, b)


pics = []
for path, items in ((sys.argv[1], GREEN), (sys.argv[2], FLOWERS)):
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
    cols = np.where(solid.sum(0) > 2)[0]
    runs = [r for r in np.split(cols, np.where(np.diff(cols) > 25)[0] + 1) if len(r) > 40]
    assert len(runs) == len(items), len(runs)
    for run, (name, W, H) in zip(runs, items):
        x0, x1 = run[0], run[-1] + 1
        ys = np.where(solid[:, x0:x1].sum(1) > 2)[0]
        y0, y1 = ys[0], ys[-1] + 1
        cw, ch = (x1 - x0) / W, (y1 - y0) / H
        out = np.zeros((H, W, 4), np.uint8)
        for j in range(H):
            for i in range(W):
                s = np.s_[int(y0 + (j + .3) * ch):int(y0 + (j + .7) * ch) + 1, int(x0 + (i + .3) * cw):int(x0 + (i + .7) * cw) + 1]
                if solid[s].mean() <= .5:
                    continue
                r, g, b = np.median(a[s].reshape(-1, 3), 0)
                out[j, i] = [r, g, b, 255]
        clean_edges(out)
        pics.append((name, Image.fromarray(out)))
sheet = Image.new('RGBA', (sum(p.width + 1 for _, p in pics), max(p.height for _, p in pics)))
x = 0
for name, p in pics:
    sheet.paste(p, (x, 0))
    print(name, 'sx', x, 'sw', p.width, 'sh', p.height)
    x += p.width + 1
sheet.save(sys.argv[3])
