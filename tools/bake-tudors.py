# Turns Scott's Gemini pictures for the Tudor level (magenta backgrounds) into img/world/dig/tudors.png,
# plus js/world/dig-tudor-atlas.js, which says where each piece is. Three pixels here to one game pixel.
# Run: python3 tools/bake-tudors.py <folder>   The folder holds relics1, relics2, relics3, cap, break, indoors,
# ship, chest, enemies, boss, boss2 and armour (.jpg), from prompts 33 to 43 in art/time-dig-gemini-prompts.md.
# Needs numpy, pillow and scipy. Works the same way as tools/bake-romans.py.
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, find_objects, label

SRC = sys.argv[1]
K = 3
DARK = (52, 34, 36, 255)
KNIGHT = 64  # game pixels wide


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


art = {}
RELICS = {'relics1': ['hornbook', 'quill', 'book', 'ruff', 'pomander'], 'relics2': ['groat', 'lute', 'chess', 'tankard', 'plate'],
          'relics3': [None, 'longbow', 'astrolabe', 'bell', 'sandglass'], 'cap': ['cap']}
for sheet, names in RELICS.items():
    for name, (p, m) in zip(names, pieces(sheet, 1, len(names))):
        if name:  # the comb on sheet 3 is not used: the Romans have one, so the cap took its place
            art[f'relic_{name}'] = small(p, m, **{'wide' if m.shape[1] > m.shape[0] else 'tall': 24})
# The bow's string is too thin to survive being made small, so it is drawn again behind the bow.
bow = art['relic_longbow']
string = Image.new('RGBA', bow.size)
line = ImageDraw.Draw(string)
ends = [(bow.width * 0.94, bow.height * 0.07), (bow.width * 0.1, bow.height * 0.94)]
line.line(ends, fill=DARK, width=4)
line.line(ends, fill=(240, 226, 190, 255), width=2)
string.alpha_composite(bow)
art['relic_longbow'] = string
for name, piece, wide in zip(['barrel', 'sack', 'stool', 'barrel_broken', 'sack_broken', 'stool_broken'], pieces('break', 2, 6, 30), [18, 18, 18, 24, 24, 24]):
    art[name] = small(*piece, wide=wide)
for name, piece, wide in zip(['feast', 'throne', 'candles', 'hearth', 'worktop', 'oven'], pieces('indoors', 2, 6), [48, 26, 17, 46, 46, 44]):
    art[name] = small(*piece, wide=wide)
for name, piece, wide in zip(['mast', 'cannon', 'shot', 'wheel', 'anchor', 'rail'], pieces('ship', 2, 6), [34, 30, 28, 30, 26, 48]):
    art[name] = small(*piece, wide=wide)
for name, piece, wide in zip(['chest', 'chest_open', 'scroll'], pieces('chest', 1, 3), [28, 28, 17]):
    art[name] = small(*piece, wide=wide)
for name, piece in zip(['goose', 'cabbage', 'gauntlet'], pieces('enemies', 1, 3)):
    art[name] = small(*piece, tall=26)
# The Knight, and the same with his armour gone. Both pictures line up, lance to tail and lance to wheel.
art['knight'] = small(*pieces('boss', 1, 1)[0], wide=KNIGHT)
art['knight_bare'] = small(*pieces('boss2', 1, 1, 40)[0], wide=KNIGHT)
# His loose armour. The helmet's glowing eyes are painted out: his own stay behind when it flies off.
for name, (p, m), wide in zip(['helmet', 'breastplate', 'shoulder', 'glove'], pieces('armour', 1, 4), [20, 21, 19, 17]):
    if name == 'helmet':
        rows = np.arange(p.shape[0])[:, None]
        glow = (p[..., 0] > 90) & (p[..., 0] - p[..., 2] > 45) & (rows > p.shape[0] * 0.55) & (rows < p.shape[0] * 0.7)
        p = np.where(binary_dilation(glow, iterations=6)[..., None], [24, 22, 30], p)
    art[name] = small(p, m, wide=wide)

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
sheet.save('img/world/dig/tudors.png')
with open('js/world/dig-tudor-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-tudors.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    f.write('export const TUDOR_AT = {\n' + ''.join(f'  {n}: {at[n]},\n' for n in sorted(at)) + '};\n')
for n in sorted(at):
    print(n, at[n][2] / K, at[n][3] / K)
