# Turns Scott's cleaned staircase picture (see-through background, 1 Jan 2027) into the hall's grand stairs.
# Run: python3 tools/bake-stairs.py <picture> img/world/grand-stairs.png
# 1408 x 704, drawn 192 x 96. Takes off stray specks left by the cut out, and fills the two lanterns'
# see-through middles with lamplight. The crest is a picture of its own (img/brand/crest.png).
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

a = np.array(Image.open(sys.argv[1]).convert('RGBA'))
solid = a[..., 3] >= 128
# Thin whiskers and crumbs along the cut edges go; anything with a body to it stays.
body = ndimage.binary_opening(solid, np.ones((5, 5)))
solid &= ndimage.binary_dilation(body, np.ones((3, 3)), iterations=2)
names, n = ndimage.label(solid)
sizes = ndimage.sum(solid, names, range(1, n + 1))
solid = np.isin(names, [i + 1 for i, s in enumerate(sizes) if s > 400])
# Lantern glass: holes wholly inside the top part of the picture.
holes = ndimage.binary_fill_holes(solid) & ~solid
holes[200:] = False
a[holes, :3] = (255, 236, 170)
solid |= holes
a[..., 3] = solid * 255
a[~solid] = 0
out = Image.fromarray(a).quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
out.save(sys.argv[2], optimize=True)
