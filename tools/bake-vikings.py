# Turns Scott's Gemini pictures for the Viking level (magenta backgrounds) into img/world/dig/vikings.png,
# plus js/world/dig-viking-atlas.js, which says where each piece is. Three pixels here to one game pixel.
# Run: python3 tools/bake-vikings.py <folder>   The folder holds relics1, relics2, scenery, break, things
# and boss (.jpg), from prompts 44 to 49 in art/time-dig-gemini-prompts.md.
# Needs numpy, pillow and scipy. Works the same way as tools/bake-tudors.py.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, binary_fill_holes, label

SRC = sys.argv[1]
K = 3
DARK = (52, 34, 36, 255)
PROW = 80  # game pixels wide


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
RELICS = {'relics1': ([4, 4], ['stone', 'vane', 'shield', 'axe', 'helmet', 'hammer', 'horn', 'ring']),
          'relics2': ([4, 3], ['beads', 'pin', 'key', 'scales', None, 'king', 'weight'])}
for sheet, (cols, names) in RELICS.items():
    for name, (p, m) in zip(names, pieces(sheet, cols)):
        if name:  # the skate on sheet 2 looked like a sledge, so it was drawn again on the things sheet
            art[f'relic_{name}'] = small(p, m, **{'wide' if m.shape[1] > m.shape[0] else 'tall': 24})
SCENERY = [('hearth', 48), ('bench', 44), ('loom', 36), ('stall', 47), ('cart', 36), ('post', 16), ('boat', 48), ('oars', 38), ('worktop', 46)]
for (name, wide), (p, m) in zip(SCENERY, pieces('scenery', [3, 3, 3])):
    if name == 'loom':  # its threads are too thin to stand on nothing, so the cloth side of the wall shows behind them
        rows, cols = np.indices(m.shape)
        inside = binary_fill_holes(m) & ~m & (rows > m.shape[0] * 0.08) & (rows < m.shape[0] * 0.8) & (cols > m.shape[1] * 0.2) & (cols < m.shape[1] * 0.8)
        pinkish = m & (np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > -14)  # threads with magenta showing through
        light = np.clip(p.sum(2, keepdims=True) / 3 / 190, 0.5, 1) * [226, 200, 160]
        p, m = np.where(inside[..., None], [104, 74, 54], np.where(pinkish[..., None], light, p)).astype(int), m | inside
    art[name] = small(p, m, wide=wide)
for (name, wide), piece in zip([('logs', 30), ('rack', 32), ('rope', 19), ('logs_broken', 34), ('rack_broken', 34), ('rope_broken', 27)], pieces('break', [3, 3])):
    art[name] = small(*piece, wide=wide)
THINGS = [('herring', 26), ('puffin', 26), ('ram', 27), ('oar', 0), ('chest', 0), ('chest_open', 0), ('scroll', 0), ('relic_skate', 0)]
for (name, tall), piece in zip(THINGS, pieces('things', [4, 4])):
    art[name] = small(*piece, tall=tall) if tall else small(*piece, wide={'oar': 42, 'scroll': 17, 'relic_skate': 24}.get(name, 28))
art['herring'] = art['herring'].transpose(Image.FLIP_LEFT_RIGHT)  # the game turns pictures that face left
# The Dragon Prow without its water, which the game draws and moves: only below the shields, whatever is not wood.
# Where a wave hid the bottom of the hull, planks are painted in.
p = np.asarray(Image.open(f'{SRC}/boss.jpg').convert('RGB')).astype(int)
ys, xs = np.indices(p.shape[:2])
m = np.minimum(p[..., 0], p[..., 2]) - p[..., 1] <= 60
wood = (p[..., 0] - p[..., 2] > 45) & (p[..., 0] < 215)
side = np.clip(np.abs(xs - 512) / 366, 0, 1)
keel = 944 - 26 * side - 118 * side ** 2.4  # the bottom edge of the hull
hull = (side < 1) & (ys > 735) & (ys < keel) & (ys < 735 + (1 - side) * 1600)
plank = (keel - ys) % 46
paint = np.where((plank < 7)[..., None], [84, 45, 27], np.where((plank > 38)[..., None], [156, 91, 48], [132, 73, 40]))
paint = np.where((keel - ys < 9)[..., None], [60, 34, 28], paint)
bare = binary_dilation(hull & ~wood, iterations=4) & hull & ~((np.abs(xs - 512) < 30) & wood)
bare &= ~((ys < 800) & (p.sum(2) < 260))  # keep the nails and lines between the planks
p = np.where(bare[..., None], paint, p)
m = (m & (ys <= 735)) | hull
lab, n = label(m)
m = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1
ys, xs = np.where(m)
box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
art['prow'] = small(p[box], m[box], wide=PROW)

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
sheet.save('img/world/dig/vikings.png')
with open('js/world/dig-viking-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-vikings.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const VIKING_AT = {\n' + ''.join(f'  {n}: {at[n]},\n' for n in sorted(at)) + '};\n')
for n in sorted(at):
    print(n, at[n][2] // K, at[n][3] // K, end=' | ')
