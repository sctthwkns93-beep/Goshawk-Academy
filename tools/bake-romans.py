# Turns Scott's Gemini pictures for the Roman level (magenta backgrounds) into img/world/dig/romans.png,
# plus js/world/dig-roman-atlas.js, which says where each piece is. Three pixels here to one game pixel.
# Run: python3 tools/bake-romans.py <folder>   The folder holds relics1, relics2, relics3, break, scenery,
# chest, enemies, boss and boss2 (.jpg), from prompts 16 to 24 in art/time-dig-gemini-prompts.md.
# Needs numpy, pillow and scipy. Works the same way as tools/bake-dig.py.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, find_objects, label

SRC = sys.argv[1]
K = 3
DARK = (52, 34, 36, 255)


def pieces(name, rows, count, grow=9):
    a = np.asarray(Image.open(f'{SRC}/{name}.jpg').convert('RGB')).astype(int)
    s = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 60
    lab, _ = label(binary_dilation(s, iterations=grow))
    out = []
    for i, _ in enumerate(find_objects(lab), 1):
        m = s & (lab == i)
        if m.sum() < 1500:
            continue
        ys, xs = np.where(m)
        box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        out.append((int((ys.min() + ys.max()) / 2 / (a.shape[0] / rows)), xs.min(), a[box], m[box]))
    out.sort(key=lambda t: (t[0], t[1]))
    assert len(out) == count, (name, len(out), count)
    return [(p, m) for _, _, p, m in out]


def small(p, m, wide=None, tall=None):
    h, w = m.shape
    size = (wide * K, wide * K * h / w) if wide else (tall * K * w / h, tall * K)
    size = tuple(max(K, round(v / K) * K) for v in size)
    im = Image.fromarray(np.dstack([p, m * 255]).astype('uint8')).convert('RGBa').resize(size, Image.BOX).convert('RGBA')
    out = np.array(im)
    out[..., 3] = np.where(out[..., 3] > 140, 255, 0)
    pink = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 9) & (out[..., 3] > 0)
    clear = np.pad(out[..., 3] == 0, 1, constant_values=True)
    near = binary_dilation(clear, np.ones((3, 3)))[1:-1, 1:-1]
    out[pink & near] = DARK
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out)


# A dark line, two picture pixels thick, around a pale piece so it stands out on a pale floor.
def outlined(im):
    a = np.pad(np.array(im), ((K, K), (K, K), (0, 0)))
    full = a[..., 3] > 0
    a[binary_dilation(full, np.ones((3, 3)), iterations=2) & ~full] = DARK
    return Image.fromarray(a)


art = {}
RELICS = {'relics1': ['mosaic', 'coin', 'lamp', 'sandal', 'strigil'], 'relics2': ['tablet', 'bulla', 'brooch', 'dice', 'comb'],
          'relics3': ['helmet', 'amphora', 'bowl', 'doll', 'sundial']}
for sheet, names in RELICS.items():
    for name, (p, m) in zip(names, pieces(sheet, 1, 5)):
        art[f'relic_{name}'] = small(p, m, **{'wide' if m.shape[1] > m.shape[0] else 'tall': 24})
for name, piece, wide in zip(['pot', 'crate', 'rubble', 'pot_broken', 'crate_broken', 'rubble_broken'], pieces('break', 2, 6, 16), [16, 18, 30, 24, 28, 26]):
    art[name] = small(*piece, wide=wide)
for name, piece, wide in zip(['column', 'brazier', 'spears', 'couch', 'basin', 'tree'], pieces('scenery', 2, 6), [16, 20, 30, 44, 26, 21]):
    art[name] = small(*piece, wide=wide)
for name, piece, wide in zip(['chest', 'chest_open', 'scroll'], pieces('chest', 1, 3), [28, 28, 17]):
    art[name] = small(*piece, wide=wide)
for name, piece in zip(['shield', 'sandal', 'statue'], pieces('enemies', 1, 3)):
    art[name] = small(*piece, tall=26)
art['statue'] = outlined(art['statue'])
art['tortoise'] = small(*pieces('boss', 1, 1)[0], wide=96)
art['tortoise_open'] = small(*pieces('boss2', 1, 1)[0], wide=96)  # its shield roof gone, for the second half

WIDE = 480
x = y = row = 0
at = {}
for name, im in sorted(art.items(), key=lambda t: -t[1].height):
    if x + im.width > WIDE:
        x, y, row = 0, y + row + 1, 0
    at[name] = [x, y, im.width, im.height]
    x, row = x + im.width + 1, max(row, im.height)
sheet = Image.new('RGBA', (WIDE, y + row))
for name, (sx, sy, _, _) in at.items():
    sheet.paste(art[name], (sx, sy))
sheet.save('img/world/dig/romans.png')
with open('js/world/dig-roman-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-romans.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const ROMAN_AT = {\n' + ''.join(f'  {n}: {at[n]},\n' for n in sorted(at)) + '};\n')
for n in sorted(at):
    print(n, at[n][2] / K, at[n][3] / K)
