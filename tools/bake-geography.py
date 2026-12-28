# Fits Scott's Gemini pictures for the Old Geography Room (magenta backgrounds) on one sheet:
# img/world/dig/geography.png and js/world/dig-geography-atlas.js. Three pixels to one game pixel.
# Run: python3 tools/bake-geography.py <globe> <furniture>   (art/geography-gemini-prompts.md, 1B and 5)
# Needs numpy, pillow and scipy.
import json
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))


def picture(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(int).copy()


globe = small(*whole(picture(sys.argv[1])), tall=143)
sizes = [('desk_journal', {'wide': 34}), ('desk_map', {'wide': 34}), ('drawers', {'wide': 34}), ('telescope', {'tall': 36}), ('trunks', {'wide': 30}), ('hat_stand', {'tall': 40})]
at, x, y = {'globe': [0, 0, globe.width, globe.height]}, globe.width + 1, 0
cut = [(0, 0, globe)]
for (name, size), piece in zip(sizes, pieces(picture(sys.argv[2]), 2, 6, 5)):
    im = small(*piece, **size)
    if y + im.height > globe.height:
        x, y = x + 103, 0
    at[name] = [x, y, im.width, im.height]
    cut.append((x, y, im))
    y += im.height + 1
sheet = Image.new('RGBA', (x + 103, globe.height))
for left, top, im in cut:
    sheet.paste(im, (left, top))
sheet.save(f'{here}/../img/world/dig/geography.png')
with open(f'{here}/../js/world/dig-geography-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-geography.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const GEOGRAPHY_AT = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in at.items()) + '};\n')
print({k: (v[2] / 3, v[3] / 3) for k, v in at.items()})
