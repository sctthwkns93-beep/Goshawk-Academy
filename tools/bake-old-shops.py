# Fits Scott's two Gemini shops (prompts 34 and 35, art/old-rooms-gemini-prompts.md) on one sheet,
# img/world/dig/shops.png: History on the left, Geography on the right, each 80 game pixels wide.
# Run: python3 tools/bake-old-shops.py <history shop> <geography shop>
# Needs numpy, pillow and scipy. Three pixels to one game pixel, like bake-dig.py.
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))

shops = [small(*whole(np.asarray(Image.open(p).convert('RGB')).astype(int).copy()), wide=80) for p in sys.argv[1:3]]
assert shops[0].size == shops[1].size, [s.size for s in shops]
w, h = shops[0].size
sheet = Image.new('RGBA', (w * 2, h))
for i, im in enumerate(shops):
    sheet.paste(im, (i * w, 0))
sheet.save(f'{here}/../img/world/dig/shops.png')
print(w, h)
