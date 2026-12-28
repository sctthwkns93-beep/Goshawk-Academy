# Fits Scott's Gemini pictures for the Amazon trip (magenta backgrounds) on one sheet:
# img/world/amazon/jungle.png and js/world/amazon-atlas.js. Three pixels to one game pixel.
# Run: python3 tools/bake-amazon.py <folder>   The folder is art/amazon on the repo's amazon-art branch
# (prompts 36 to 39 and 45 in art/amazon-gemini-prompts.md). The animals and the bag come in a later step.
# Needs numpy, pillow and scipy.
import json
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
folder = sys.argv[1]
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))


def picture(name):
    return np.asarray(Image.open(f'{folder}/{name}.jpg').convert('RGB')).astype(int).copy()


def no_coconuts(p, m):
    # Coconut palms are not rainforest trees, so the coconuts turn into shaded leaves.
    h, w = m.shape
    y0, y1, x0, x1 = int(h * 0.26), int(h * 0.455), int(w * 0.34), int(w * 0.60)
    box = p[y0:y1, x0:x1]
    brown = (box[..., 0] > box[..., 1] + 8) & m[y0:y1, x0:x1]
    yy, xx = np.mgrid[0:box.shape[0], 0:box.shape[1]]
    vein = (((yy + np.abs(xx - box.shape[1] / 2) * 0.8) // 9) % 2)[..., None]  # leaf shaped stripes
    box[brown] = np.where(vein, [40, 92, 44], [33, 78, 41])[brown]
    return p, m


SHEETS = [
    ('36-jungle-trees', 2, 6, [('tree_a', {'tall': 88}), ('tree_b', {'tall': 82}), ('palm', {'tall': 70}), ('bush', {'wide': 34}), ('fern', {'wide': 34}), ('log', {'wide': 42})]),
    ('37-riverside', 2, 6, [('boulder', {'wide': 32}), ('lilies', {'wide': 34}), ('reeds', {'tall': 32}), ('flowers', {'wide': 28}), ('stump', {'wide': 30}), ('ant_mound', {'wide': 34})]),
    ('38-landmarks', 2, 4, [('kapok', {'tall': 140}), ('waterfall', {'tall': 116}), ('canoe', {'wide': 60}), ('tent', {'wide': 62})]),
    ('39-camera-flag', 2, 4, [('camera', {'wide': 26}), ('flag', {'tall': 42}), ('lost_camera', {'wide': 34}), ('supply', {'wide': 20})]),
]
# How close two parts of one picture may be and still count as one (the loose lily pads and paddles).
GROW = {'37-riverside': 9}
cut = []
for name, rows, count, wanted in SHEETS:
    for (piece, size), (p, m) in zip(wanted, pieces(picture(name), rows, count, GROW.get(name, 4))):
        if piece == 'palm':
            p, m = no_coconuts(p, m)
        cut.append((piece, small(p, m, **size)))
cut.append(('giant_lily', small(*whole(picture('45-giant-lily')), wide=72)))

# Tallest first, in rows.
WIDE = 1100
cut.sort(key=lambda c: -c[1].height)
at, x, y, row = {}, 0, 0, 0
for name, im in cut:
    if x + im.width > WIDE:
        x, y, row = 0, y + row + 1, 0
    at[name] = [x, y, im.width, im.height]
    x += im.width + 1
    row = max(row, im.height)
sheet = Image.new('RGBA', (WIDE, y + row))
for name, im in cut:
    sheet.paste(im, tuple(at[name][:2]))
os.makedirs(f'{here}/../img/world/amazon', exist_ok=True)
sheet.save(f'{here}/../img/world/amazon/jungle.png')
dict(cut)['supply'].save(f'{here}/../img/world/amazon/supply.png')  # for the counter at the top of the screen
with open(f'{here}/../js/world/amazon-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-amazon.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const AMAZON_AT = {\n' + ''.join(f'  {k}: {json.dumps(at[k])},\n' for k in sorted(at)) + '};\n')
print({k: (round(v[2] / 3), round(v[3] / 3)) for k, v in sorted(at.items())})
