# Fits Scott's four Gemini things for the Old History Room's entrance (prompt 33) on one sheet:
# img/world/dig/history-things.png and js/world/dig-history-things-atlas.js.
# Run: python3 tools/bake-history-things.py <picture>
# Needs numpy, pillow and scipy. Three pixels to one game pixel, like bake-dig.py.
import json
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int).copy()
x, at, cut = 0, {}, []
for name, tall, piece in zip(['mummy', 'skull', 'vase', 'knight'], [42, 40, 42, 46], pieces(a, 2, 4, 5)):
    im = small(*piece, tall=tall)
    at[name] = [x, 0, im.width, im.height]
    cut.append((x, im))
    x += im.width + 1
sheet = Image.new('RGBA', (x, max(im.height for _, im in cut)))
for left, im in cut:
    sheet.paste(im, (left, 0))
sheet.save(f'{here}/../img/world/dig/history-things.png')
with open(f'{here}/../js/world/dig-history-things-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-history-things.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const HISTORY_THINGS_AT = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in at.items()) + '};\n')
print({k: (v[2] / 3, v[3] / 3) for k, v in at.items()})
