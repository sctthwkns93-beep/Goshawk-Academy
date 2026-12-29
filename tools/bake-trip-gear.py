# Makes the explorer's shop pictures, img/world/amazon/gear/<id>.png, from Scott's Gemini drawing of all five
# in a row (prompt 6 in art/geography-gemini-prompts.md). Run: python3 tools/bake-trip-gear.py <picture>
# Needs numpy, pillow and scipy.
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int).copy()
for name, (p, m) in zip(['mix', 'soft_shoes', 'binoculars', 'first_aid', 'golden_camera'], pieces(a, 1, 5, 8)):
    im = small(p, m, tall=74) if m.shape[0] >= m.shape[1] else small(p, m, wide=74)
    im.save(f'{here}/../img/world/amazon/gear/{name}.png')
