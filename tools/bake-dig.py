# Turns Scott's Gemini pictures for the Time Machine (magenta backgrounds) into the sheets the game draws
# from: machine.png, history.png and victorian.png in img/world/dig, plus js/world/dig-atlas.js, which
# says where each piece is. Three pixels here to one game pixel.
# Run: python3 tools/bake-dig.py <folder>   The folder holds machine, history, relics, boss, break, chest,
# scenery, enemies and crate-desk (.jpg), named after the prompts in art/time-dig-gemini-prompts.md.
# Needs numpy, pillow and scipy.
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, find_objects, label

SRC = sys.argv[1]
K = 3


def load(name):
    return np.asarray(Image.open(f'{SRC}/{name}.jpg').convert('RGB')).astype(int).copy()


def solid(a):
    return np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 60


# The separate pictures on a sheet, left to right, top row first.
def pieces(a, rows, count, grow):
    s = solid(a)
    lab, _ = label(binary_dilation(s, iterations=grow))
    out = []
    for i, o in enumerate(find_objects(lab), 1):
        m = s & (lab == i)
        if m.sum() < 1500:
            continue
        ys, xs = np.where(m)
        box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        row = int((ys.min() + ys.max()) / 2 / (a.shape[0] / rows))
        out.append((row, xs.min(), a[box], m[box]))
    out.sort(key=lambda t: (t[0], t[1]))
    assert len(out) == count, (len(out), count)
    return [(p, m) for _, _, p, m in out]


# One picture made small. wide or tall: its size in game pixels.
def small(p, m, wide=None, tall=None):
    h, w = m.shape
    size = (wide * K, max(1, round(wide * K * h / w))) if wide else (max(1, round(tall * K * w / h)), tall * K)
    # Whole game pixels, so the picture sits on the grid.
    size = tuple(max(K, round(v / K) * K) for v in size)
    im = Image.fromarray(np.dstack([p, m * 255]).astype('uint8')).convert('RGBa').resize(size, Image.BOX).convert('RGBA')
    out = np.array(im)
    out[..., 3] = np.where(out[..., 3] > 140, 255, 0)
    # Any pink left on the edge takes the dark outline colour instead.
    pink = (np.minimum(out[..., 0], out[..., 2]).astype(int) - out[..., 1] > 24) & (out[..., 3] > 0)
    clear = np.pad(out[..., 3] == 0, 1, constant_values=True)
    near = binary_dilation(clear, np.ones((3, 3)))[1:-1, 1:-1]
    out[pink & near] = (52, 34, 36, 255)
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out)


def whole(a):
    s = solid(a)
    ys, xs = np.where(s)
    box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return a[box], s[box]


machine = small(*whole(load('machine')), wide=128)

# The doorway alone, for the way home from each era: its brass ring and its steps.
a = load('machine')
y, x = np.mgrid[:a.shape[0], :a.shape[1]]
door = ((x - 512) / 123) ** 2 + ((y - 527) / 131) ** 2 <= 1
door |= (abs(x - 512) <= 93) & (y > 634) & (y <= 740)
door &= solid(a)
ys, xs = np.where(door)
box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
doorway = small(a[box], door[box], wide=40)

# The Old History Room's own furniture.
history = {}
for name, piece, wide in zip(['desk_book', 'desk_pot', 'map', 'bookcase'], pieces(load('history'), 2, 4, 9), [30, 30, 38, 30]):
    history[name] = small(*piece, wide=wide)

art = {}
r = load('relics')
# The real Penny Black had no holes round it, so its toothed edge is trimmed to a straight one.
stamp = r[244:397, 386:521].copy()
stamp[:4] = stamp[-4:] = stamp[:, :4] = stamp[:, -4:] = (74, 50, 40)
r[180:460, 360:545] = (255, 0, 255)
r[244:397, 386:521] = stamp
for name, (p, m) in zip(['slate', 'stamp', 'sweep_brush', 'penny_farthing', 'cracker'], pieces(r, 1, 5, 9)):
    big = 'wide' if m.shape[1] > m.shape[0] else 'tall'
    art[f'relic_{name}'] = small(p, m, **{big: 24})
b = load('boss')
b[:167] = (255, 0, 255)  # the smoke goes: moving smoke is drawn in code
art['steam_engine'] = small(*whole(b), wide=80)
br = pieces(load('break'), 2, 6, 16)
art['coal'] = small(*br[0], wide=26)
art['coal_broken'] = small(*br[3], wide=24)
cd = pieces(load('crate-desk'), 2, 4, 16)
for name, piece, wide in [('crate', cd[0], 16), ('desk', cd[1], 26), ('crate_broken', cd[2], 26), ('desk_broken', cd[3], 32)]:
    art[name] = small(*piece, wide=wide)
for name, piece, wide in zip(['chest', 'chest_open', 'scroll'], pieces(load('chest'), 1, 3, 9), [26, 26, 16]):
    art[name] = small(*piece, wide=wide)
for name, piece, tall in zip(['gas_lamp', 'blackboard', 'post_box', 'stove', 'barrow', 'clock'], pieces(load('scenery'), 2, 6, 9), [48, 36, 32, 38, 30, 41]):
    art[name] = small(*piece, tall=tall)
for name, piece in zip(['soot', 'ink', 'mouse'], pieces(load('enemies'), 1, 3, 9)):
    art[name] = small(*piece, wide=20)

# Pack them in rows, tallest first.
def pack(pictures, wide, path):
    x = y = row = 0
    at = {}
    for name, im in sorted(pictures.items(), key=lambda t: -t[1].height):
        if x + im.width > wide:
            x, y, row = 0, y + row + 1, 0
        at[name] = [x, y, im.width, im.height]
        x, row = x + im.width + 1, max(row, im.height)
    sheet = Image.new('RGBA', (wide, y + row))
    for name, (sx, sy, _, _) in at.items():
        sheet.paste(pictures[name], (sx, sy))
    sheet.save(path)
    return at


atlas = {
    'MACHINE_AT': pack({'machine': machine, 'doorway': doorway}, machine.width + 1 + doorway.width, 'img/world/dig/machine.png'),
    'HISTORY_AT': pack(history, 230, 'img/world/dig/history.png'),
    'VICTORIAN_AT': pack(art, 480, 'img/world/dig/victorian.png'),
}
with open('js/world/dig-atlas.js', 'w') as f:
    f.write('// Written by tools/bake-dig.py. Do not edit by hand. Where each piece sits: sx, sy, sw, sh.\n')
    for const, at in atlas.items():
        f.write(f'export const {const} = {{\n')
        for name in sorted(at):
            f.write(f'  {name}: {at[name]},\n')
        f.write('};\n')
print(atlas)
