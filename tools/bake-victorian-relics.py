# Turns Scott's second and third Gemini sheets of Victorian relics (magenta backgrounds) into
# img/world/dig/victorian-relics.png, plus js/world/dig-victorian-relics-atlas.js, which says where each is.
# Run: python3 tools/bake-victorian-relics.py <sheet2> <sheet3>   Prompts 29 and 30 in
# art/time-dig-gemini-prompts.md. Needs numpy, pillow and scipy. Works the same way as tools/bake-dig.py.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, find_objects, label

K = 3  # picture pixels to one game pixel
DARK = (52, 34, 36, 255)


def pieces(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    s = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 60
    lab, _ = label(binary_dilation(s, iterations=9))
    out = []
    for i, _ in enumerate(find_objects(lab), 1):
        m = s & (lab == i)
        if m.sum() < 1500:
            continue
        ys, xs = np.where(m)
        box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        out.append((xs.min(), a[box], m[box]))
    out.sort(key=lambda t: t[0])
    assert len(out) == 5, (path, len(out))
    return [(p, m) for _, p, m in out]


def small(p, m, mesh=False):
    h, w = m.shape
    if mesh:  # the background showing through the miner's lamp's mesh turns dark, not see-through
        pink = np.minimum(p[..., 0], p[..., 2]) - p[..., 1] > 9
        inside = np.zeros_like(m)
        inside[int(h * .27):int(h * .56), int(w * .1):int(w * .9)] = True
        p = p.copy()
        p[pink & inside] = (58, 46, 42)
        m = m | (pink & inside)
    big = 24 * K
    size = (big, big * h / w) if w > h else (big * w / h, big)
    size = tuple(max(K, round(v / K) * K) for v in size)
    im = Image.fromarray(np.dstack([p, m * 255]).astype('uint8')).convert('RGBa').resize(size, Image.BOX).convert('RGBA')
    out = np.array(im)
    out[..., 3] = np.where(out[..., 3] > 140, 255, 0)
    pink = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 9) & (out[..., 3] > 0)
    out[pink] = DARK  # nothing on these sheets is really pink
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out)


NAMES = [['magic_lantern', 'pocket_watch', 'telephone', 'box_camera', 'toy_train'],
         ['nurse_lamp', 'miner_lamp', 'zoetrope', 'flat_iron', 'police_helmet']]
art = {f'relic_{n}': small(*piece, mesh=n == 'miner_lamp')
       for path, names in zip(sys.argv[1:3], NAMES) for n, piece in zip(names, pieces(path))}
at = {}
x = 0
for name, im in art.items():
    at[name] = [x, 0, im.width, im.height]
    x += im.width + 1
sheet = Image.new('RGBA', (x, max(im.height for im in art.values())))
for name, (sx, sy, _, _) in at.items():
    sheet.paste(art[name], (sx, sy))
sheet.save('img/world/dig/victorian-relics.png')
with open('js/world/dig-victorian-relics-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-victorian-relics.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const VICTORIAN_RELICS_AT = {\n' + ''.join(f'  {n}: {at[n]},\n' for n in at) + '};\n')
print(at)
