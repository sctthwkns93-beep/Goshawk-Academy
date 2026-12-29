# Fits Scott's Gemini pictures for the Sahara trip (magenta backgrounds) on two sheets in img/world/sahara:
# desert.png (things) and animals.png (two pictures of each animal: quiet, and its big moment, facing left),
# with js/world/sahara-atlas.js, which says where each piece is. Also pack-headscarf.png for Pack your bag.
# Three pixels to one game pixel. The supplies and the flag are copied from the Amazon's sheet.
# Run: python3 tools/bake-sahara.py <folder>   The folder is art/sahara on the repo's sahara-art branch
# (prompts 46 to 53 in art/sahara-gemini-prompts.md). Needs numpy, pillow and scipy.
import json
import os
import re
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
folder = sys.argv[1]
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))
out_dir = f'{here}/../img/world/sahara'
os.makedirs(out_dir, exist_ok=True)


def picture(name):
    return np.asarray(Image.open(f'{folder}/{name}.jpg').convert('RGB')).astype(int).copy()


# Thin stalks and sandy edges mixed with the pink behind them: back to a dry sandy colour.
def no_pink(im):
    out = np.array(im).astype(int)
    r, g, b = out[..., 0], out[..., 1], out[..., 2]
    tint = (out[..., 3] > 0) & (b > g * 0.8) & (r > g * 1.12)
    out[..., 0] = np.where(tint, np.minimum(r, g * 1.3), r)
    out[..., 2] = np.where(tint, g * 0.62, b)
    return Image.fromarray(out.astype('uint8'))


SANDY = {'grass', 'shrub', 'whale', 'oasis', 'hole'}
THINGS = [
    ('46-desert-plants', 6, [('palm', {'tall': 70}), ('palms', {'tall': 60}), ('acacia', {'wide': 74}), ('shrub', {'wide': 32}), ('grass', {'wide': 28}), ('reeds', {'tall': 24})]),
    ('47-rocks-scorpion', 6, [('cliff_a', {'wide': 46}), ('cliff_b', {'wide': 46}), ('boulders', {'wide': 36}), ('skull', {'wide': 30}), ('scorpion_a', {'wide': 22}), ('scorpion_b', {'wide': 22})]),
    ('48-landmarks', 4, [('oasis', {'wide': 116}), ('paintings', {'wide': 108}), ('whale', {'wide': 120}), ('truck', {'wide': 74})]),
    ('49-ladder-map-scarf', 4, [('ladder', {'tall': 46}), ('map', {'wide': 26}), ('hole', {'wide': 36}), None]),
]
# Each animal's height in its quiet picture, in game pixels. Its other picture is made to the same scale.
ANIMALS = [
    ('50-camel-fennec', [('camel', 48), ('fennec', 26)]),
    ('51-jerboa-gazelle', [('jerboa', 19), ('gazelle', 38)]),
    ('52-addax-lizard', [('addax', 42), ('lizard', 17)]),
    ('53-sandcat-cheetah', [('sandcat', 25), ('cheetah', 27)]),
]
things = []
for name, count, wanted in THINGS:
    for want, (p, m) in zip(wanted, pieces(picture(name), 2, count, 6)):
        if want:
            im = small(p, m, **want[1])
            things.append((want[0], no_pink(im) if want[0] in SANDY else im))
        else:
            small(p, m, tall=54).save(f'{out_dir}/pack-headscarf.png')
things.append(('ladder_flat', dict(things)['ladder'].rotate(90, expand=True)))  # to climb over sideways
jungle = Image.open(f'{here}/../img/world/amazon/jungle.png')
atlas = open(f'{here}/../js/world/amazon-atlas.js').read()
for name in ('supply', 'flag'):
    x, y, w, h = json.loads(re.search(rf'{name}: (\[.*?\])', atlas).group(1))
    things.append((name, jungle.crop((x, y, x + w, y + h))))
animals = []
for name, pair in ANIMALS:
    found = pieces(picture(name), 2, 4, 6)
    for n, (animal, tall) in enumerate(pair):
        quiet = found[n * 2]
        for which, (p, m) in (('quiet', quiet), ('moment', found[n * 2 + 1])):
            animals.append((f'{animal}_{which}', small(p, m, tall=max(1, round(tall * m.shape[0] / quiet[1].shape[0])))))


def pack(cut, wide, file):  # tallest first, in rows
    cut.sort(key=lambda c: -c[1].height)
    at, x, y, row = {}, 0, 0, 0
    for name, im in cut:
        if x + im.width > wide:
            x, y, row = 0, y + row + 1, 0
        at[name] = [x, y, im.width, im.height]
        x += im.width + 1
        row = max(row, im.height)
    sheet = Image.new('RGBA', (wide, y + row))
    for name, im in cut:
        sheet.paste(im, tuple(at[name][:2]))
    sheet.save(f'{out_dir}/{file}.png', optimize=True)
    return at


def written(name, at):
    return f'export const {name} = {{\n' + ''.join(f'  {k}: {json.dumps(at[k])},\n' for k in sorted(at)) + '};\n'


a, b = pack(things, 1000, 'desert'), pack(animals, 640, 'animals')
with open(f'{here}/../js/world/sahara-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-sahara.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write(written('SAHARA_AT', a) + written('SAHARA_ANIMALS_AT', b))
print({k: (round(v[2] / 3), round(v[3] / 3)) for k, v in {**a, **b}.items()})
