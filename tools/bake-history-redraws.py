# Fits Scott's five redrawn History pictures (29 Dec 2026, one sheet: mummy, skull, mouse, lid, statue) in
# place of the older ones, in the clearer 16-bit style of the Tudor chest. See art/history-style-check.md.
# Run from the repo folder: python3 tools/bake-history-redraws.py <picture>
# If bake-history-things.py, bake-dig.py, bake-romans.py or the lid's bake-weapon.py is run again,
# run this straight after it, or the old pictures come back. Needs numpy, pillow and scipy.
import json
import re
import sys
import numpy as np
from PIL import Image

dig = {}
exec(open('tools/bake-dig.py').read().split('machine = small(')[0].replace('SRC = sys.argv[1]', "SRC = ''"), dig)
roman = {}
exec(open('tools/bake-romans.py').read().split('art = {}')[0].replace('SRC = sys.argv[1]', "SRC = ''"), roman)
small, outlined = roman['small'], roman['outlined']

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int).copy()
mummy, skull, mouse, lid, statue = dig['pieces'](a, 2, 5, 14)


def atlas(path):
    return {k: json.loads(v) for k, v in re.findall(r'^  (\w+): (\[.*?\]),$', open(path).read(), re.M)}


# Old History Room: the sheet is laid out again, keeping the vase and the knight.
png, js = 'img/world/dig/history-things.png', 'js/world/dig-history-things-atlas.js'
sheet, old = Image.open(png).convert('RGBA'), atlas(js)
art = {k: sheet.crop((x, y, x + w, y + h)) for k, (x, y, w, h) in old.items()}
art['mummy'], art['skull'] = small(*mummy, tall=42), small(*skull, wide=33)
at, x = {}, 0
for name, im in art.items():
    at[name] = [x, 0, im.width, im.height]
    x += im.width + 1
sheet = Image.new('RGBA', (x, max(im.height for im in art.values())))
for name, im in art.items():
    sheet.paste(im, tuple(at[name][:2]))
sheet.save(png)
with open(js, 'w') as f:
    f.write('// Written by tools/bake-history-things.py, then tools/bake-history-redraws.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const HISTORY_THINGS_AT = {\n' + ''.join(f'  {k}: {json.dumps(v)},\n' for k, v in at.items()) + '};\n')


# The two enemies go in the old one's space on its sheet, standing on the same line.
def swap(png, js, name, im):
    sheet = Image.open(png).convert('RGBA')
    x, y, w, h = atlas(js)[name]
    assert im.width <= w and im.height <= h, (name, im.size, (w, h))
    space = Image.new('RGBA', (w, h))
    space.paste(im, ((w - im.width) // 2, h - im.height))
    sheet.paste(space, (x, y))
    sheet.save(png)


# Its whiskers come out as loose dots this small, so only the mouse itself is kept.
im = np.array(small(*mouse, wide=20))
lab, _ = dig['label'](im[..., 3] > 0, np.ones((3, 3)))
im[lab != np.bincount(lab.ravel())[1:].argmax() + 1] = 0
swap('img/world/dig/victorian.png', 'js/world/dig-atlas.js', 'mouse', Image.fromarray(im))
swap('img/world/dig/romans.png', 'js/world/dig-roman-atlas.js', 'statue', outlined(small(*statue, wide=20)))
small(*lid, wide=37).save('img/world/dig/weapons/lid.png')
print(at)
