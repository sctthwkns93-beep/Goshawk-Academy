# Fits Scott's Gemini animals for the Amazon trip on one sheet: img/world/amazon/animals.png and
# js/world/amazon-animals-atlas.js, two pictures of each (quiet, and its big moment), all facing left.
# Also img/world/amazon/camera.png for the camera button. Three pixels to one game pixel.
# Run: python3 tools/bake-amazon-animals.py <folder>   The folder is art/amazon on the repo's amazon-art
# branch (prompts 39 and 41 to 44 in art/amazon-gemini-prompts.md). Needs numpy, pillow and scipy.
import json
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
folder = sys.argv[1]
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))
on_magenta = solid


def on_green(a):  # sheet 44, as the dolphin is pink
    return a[..., 1] - np.maximum(a[..., 0], a[..., 2]) <= 60


def no_green_edge(im):
    out = np.array(im)
    green = (out[..., 1].astype(int) - np.maximum(out[..., 0], out[..., 2]) > 16) & (out[..., 3] > 0)
    out[green] = (52, 34, 36, 255)
    return Image.fromarray(out)


# Each animal's height in its quiet picture, in game pixels. Its other picture is made to the same scale.
SHEETS = [
    ('41-toucan-macaw', [('toucan', 34), ('macaw', 38)]),
    ('42-sloth-monkey', [('sloth', 32), ('monkey', 27)]),
    ('43-frog-capybara', [('frog', 15), ('capybara', 28)]),
    ('44-dolphin-jaguar', [('dolphin', 15), ('jaguar', 25)]),
]
cut = []
for sheet, pair in SHEETS:
    a = np.asarray(Image.open(f'{folder}/{sheet}.jpg').convert('RGB')).astype(int).copy()
    solid = on_green if sheet.startswith('44') else on_magenta
    found = pieces(a, 2, 4, 6)
    for n, (name, tall) in enumerate(pair):
        quiet, moment = found[n * 2], found[n * 2 + 1]
        for which, (p, m) in (('quiet', quiet), ('moment', moment)):
            im = small(p, m, tall=max(1, round(tall * m.shape[0] / quiet[1].shape[0])))
            cut.append((f'{name}_{which}', no_green_edge(im) if solid is on_green else im))

WIDE = 640
at, x, y, row = {}, 0, 0, 0
for name, im in cut:
    if x + im.width > WIDE:
        x, y, row = 0, y + row + 1, 0
    at[name] = [x, y, im.width, im.height]
    x += im.width + 1
    row = max(row, im.height)
out = Image.new('RGBA', (WIDE, y + row))
for name, im in cut:
    out.paste(im, tuple(at[name][:2]))
out.save(f'{here}/../img/world/amazon/animals.png')
with open(f'{here}/../js/world/amazon-animals-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-amazon-animals.py. Do not edit by hand. Where each picture sits: sx, sy, sw, sh.\n')
    f.write('export const ANIMALS_AT = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in at.items()) + '};\n')
solid = on_magenta
a = np.asarray(Image.open(f'{folder}/39-camera-flag.jpg').convert('RGB')).astype(int).copy()
small(*pieces(a, 2, 4, 4)[0], wide=48).save(f'{here}/../img/world/amazon/camera.png')
print({k: (round(v[2] / 3), round(v[3] / 3)) for k, v in at.items()})
