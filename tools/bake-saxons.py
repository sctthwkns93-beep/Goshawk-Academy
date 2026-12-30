# Turns Scott's Gemini pictures for the Anglo-Saxon level (magenta backgrounds) into img/world/dig/saxons.png,
# plus js/world/dig-saxon-atlas.js, which says where each piece is. Three pixels here to one game pixel.
# Run: python3 tools/bake-saxons.py <folder>   The folder holds relics1, relics2, scenery, break and boss
# (.jpg), from prompts 50 to 54 in art/time-dig-gemini-prompts.md. The chest and scroll on relics2 are not
# used: every era shares the Roman ones (Scott, 30 Dec 2026).
# Needs numpy, pillow and scipy. Works the same way as tools/bake-vikings.py.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_fill_holes, label

SRC = sys.argv[1]
K = 3
DARK = (52, 34, 36, 255)
GRENDEL = 72  # game pixels wide


# Each sheet is a grid: cols says how many pictures are in each row. A picture is everything whose middle is in its cell.
def pieces(name, cols, grow=9):
    a = np.asarray(Image.open(f'{SRC}/{name}.jpg').convert('RGB')).astype(int)
    s = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 60
    lab, n = label(binary_dilation(s, iterations=grow))
    high, wide = s.shape
    cells = {}
    for i in range(1, n + 1):
        m = s & (lab == i)
        if m.sum() < 60:
            continue
        ys, xs = np.where(m)
        r = int((ys.min() + ys.max()) / 2 / (high / len(cols)))
        c = int((xs.min() + xs.max()) / 2 / (wide / cols[r]))
        cells[r, c] = cells.get((r, c), False) | m
    out = []
    for r, count in enumerate(cols):
        for c in range(count):
            m = cells[r, c]
            ys, xs = np.where(m)
            box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            out.append((a[box], m[box]))
    return out


def small(p, m, wide=None, tall=None):
    h, w = m.shape
    size = (wide * K, wide * K * h / w) if wide else (tall * K * w / h, tall * K)
    size = tuple(max(K, round(v / K) * K) for v in size)
    im = Image.fromarray(np.dstack([p, m * 255]).astype('uint8')).convert('RGBa').resize(size, Image.BOX).convert('RGBA')
    out = np.array(im)
    out[..., 3] = np.where(out[..., 3] > 140, 255, 0)
    pink = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 9) & (out[..., 3] > 0)
    clear = np.pad(out[..., 3] == 0, 1, constant_values=True)
    near = binary_dilation(clear, np.ones((3, 3)))[1:-1, 1:-1]
    out[pink & near] = DARK
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out)


art = {}
RELICS = {'relics1': ['helmet', 'clasp', 'buckle', 'purse', 'jewel', 'lyre', 'beaker', 'cross', 'casket'],
          'relics2': ['gospels', 'penny', 'candle', 'pommel', 'whorl', 'bucket', None, None, None]}
for sheet, names in RELICS.items():
    for name, (p, m) in zip(names, pieces(sheet, [3, 3, 3])):
        if not name:
            continue
        if name == 'lyre':  # its strings are too thin to stand on nothing, so there is dark wood behind them
            inside = binary_fill_holes(binary_dilation(m, iterations=4)) & ~m
            ys, xs = np.indices(m.shape)
            inside &= (ys > m.shape[0] * 0.08) & (ys < m.shape[0] * 0.6) & (xs > m.shape[1] * 0.2) & (xs < m.shape[1] * 0.8)
            string = m & (np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > -14) & (ys > m.shape[0] * 0.1) & (ys < m.shape[0] * 0.6)
            p, m = np.where(inside[..., None], [74, 46, 36], np.where(string[..., None], [236, 210, 160], p)), m | inside
        if name == 'whorl':  # magenta shows through its loose thread
            p = np.where((np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > -8)[..., None], [226, 208, 172], p)
        art[f'relic_{name}'] = small(p, m, **{'wide' if m.shape[1] > m.shape[0] else 'tall': 24})
SCENERY = [('house', 60), ('well', 34), ('cart', 38), ('desk', 34), ('shelf', 44), ('cross', 23), ('table', 48), ('throne', 29), ('hanging', 27)]
for (name, wide), piece in zip(SCENERY, pieces('scenery', [3, 3, 3])):
    p, m = piece
    if name == 'house':  # and through the tips of its thatch
        p = np.where((np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > -4)[..., None] & (p.sum(2) > 330)[..., None], [186, 132, 70], p)
    art[name] = small(p, m, wide=wide)
BREAK = [('sheaf', 21), ('fence', 32), ('churn', 15), ('sheaf_broken', 30), ('fence_broken', 34), ('churn_broken', 31), ('piglet', 24), ('hive', 31), ('book', 28)]
for (name, wide), (p, m) in zip(BREAK, pieces('break', [3, 3, 3])):
    if name == 'churn':  # the bar across its handle looked like a cross, so only the pole is kept (Scott)
        ys, xs = np.indices(m.shape)
        pole = (np.abs(xs - m.shape[1] / 2) < 11)
        m = m & (pole | (ys > m.shape[0] * 0.36))
    if name == 'churn_broken':
        high, w = m.shape
        ys, xs = np.indices(m.shape)
        off = np.abs((ys - 0.51 * high) * 0.63 * w - (xs - 0.37 * w) * 0.34 * high) / np.hypot(0.63 * w, 0.34 * high)
        m = m & ~((xs > 0.67 * w) & (ys > 0.64 * high) & (off > 12))
    art[name] = small(p, m, wide=wide)
art['grendel'] = small(*pieces('boss', [1])[0], wide=GRENDEL)

WIDE = 480
x = y = row = 0
at = {}
for name, im in sorted(art.items(), key=lambda t: -t[1].height):
    if x + im.width > WIDE:
        x, y, row = 0, y + row + 1, 0
    at[name] = [x, y, im.width, im.height]
    x, row = x + im.width + 1, max(row, im.height)
sheet = Image.new('RGBA', (WIDE, y + row))
for name, (sx, sy, _, _) in at.items():
    sheet.paste(art[name], (sx, sy))
sheet.save('img/world/dig/saxons.png')
with open('js/world/dig-saxon-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-saxons.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const SAXON_AT = {\n' + ''.join(f'  {n}: {at[n]},\n' for n in sorted(at)) + '};\n')
for n in sorted(at):
    print(n, at[n][2] // K, at[n][3] // K, end=' | ')
