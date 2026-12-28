# Makes the six Pack your bag pictures for the Amazon trip, img/world/amazon/pack-<name>.png, from Scott's
# Gemini drawing. Run: python3 tools/bake-amazon-pack.py <folder>   The folder is art/amazon on the repo's
# amazon-art branch (prompt 40 in art/amazon-gemini-prompts.md). Needs numpy, pillow and scipy.
import os
import sys
import numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
# The cutting out is bake-dig.py's own.
exec(open(f'{here}/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"))
a = np.asarray(Image.open(f'{sys.argv[1]}/40-pack-bag.jpg').convert('RGB')).astype(int).copy()
for name, (p, m) in zip(['jacket', 'bottle', 'hat', 'boots', 'scarf', 'skates'], pieces(a, 2, 6, 8)):
    im = small(p, m, tall=54) if m.shape[0] >= m.shape[1] else small(p, m, wide=54)
    out = np.array(im)
    # The hat's net is see-through, so the pink behind it showed: make it a plain pale grey.
    tint = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 6) & (out[..., 3] > 0)
    grey = out[..., :3].max(axis=2)
    if name == 'hat':
        for c in range(3):
            out[..., c] = np.where(tint, np.clip(grey.astype(int) - 14, 0, 255), out[..., c])
    Image.fromarray(out).save(f'{here}/../img/world/amazon/pack-{name}.png')
