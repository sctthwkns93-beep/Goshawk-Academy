# Turns Scott's empty jar picture (magenta background) into the hall's house points jar:
# one picture for each fill level, 0 to 10, side by side. The lid turns gold when full.
# Run: python3 tools/bake-jar.py <picture> img/world/house-jar.png
# Needs numpy, pillow and scipy. The picture is 4 pixels to one game pixel (drawn 30 x 50).
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion

W, H, LEVELS = 120, 200, 10
MARBLES = ['#2ec4b6', '#ff7a59', '#ffc94d', '#c38bff', '#5ab4e0', '#7fd069']

src = Image.open(sys.argv[1]).convert('RGB')
a = np.asarray(src).astype(float)
solid = np.minimum(a[..., 0], a[..., 2]) - a[..., 1] <= 90
solid = binary_erosion(solid, iterations=3)
ys, xs = np.where(solid)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
rgba = Image.fromarray(np.dstack([a.astype(np.uint8), (solid * 255).astype(np.uint8)])).crop((x0, y0, x1, y1))
# Premultiplied, so no magenta bleeds into the edges.
jar = rgba.convert('RGBa').resize((W, H), Image.BOX).convert('RGBA')
base = np.array(jar)
base[..., 3] = np.where(base[..., 3] >= 128, 255, 0)

# The inside of the glass, found on the original picture and scaled down.
def pt(x, y):
    # The points below were read off the picture at 1659 pixels wide.
    k = src.size[0] / 1659
    x, y = x * k, y * k
    return ((x - x0) * W / (x1 - x0), (y - y0) * H / (y1 - y0))
inside = [pt(*p) for p in [(590, 610), (1070, 610), (1200, 760), (1232, 880), (1232, 1590), (1190, 1660),
                           (1080, 1712), (900, 1735), (760, 1735), (580, 1712), (470, 1660), (428, 1590),
                           (428, 880), (460, 760)]]
mask = Image.new('L', (W, H), 0)
ImageDraw.Draw(mask).polygon(inside, fill=255)
mask = np.asarray(mask) > 0
rgb = base[..., :3].astype(float)
shine = mask & (rgb.min(-1) > 244)  # the bright highlights, laid back over the marbles

def marbles(level):
    layer = Image.new('RGBA', (W, H))
    g = ImageDraw.Draw(layer)
    bottom = pt(0, 1735)[1]
    top = bottom - (bottom - pt(0, 690)[1]) * level / LEVELS
    y, row = bottom - 19, 0
    left = (pt(428, 0)[0] + pt(1232, 0)[0]) / 2 - 43  # centred in the glass
    while level and y >= top - 6:
        # Whole marbles only: five to a row, four in the rows between.
        for i in range(4 if row % 2 else 5):
            x = left + i * 17 + (8.5 if row % 2 else 0)
            c = MARBLES[(i * 2 + row * 3 + (i * row) % 4) % len(MARBLES)]
            g.ellipse([x, y, x + 18, y + 18], fill=c, outline='#2b2230', width=2)
            g.rectangle([x + 4, y + 4, x + 7, y + 7], fill='white')
        y -= 15
        row += 1
    return np.array(layer)

sheet = np.zeros((H, W * (LEVELS + 1), 4), np.uint8)
for level in range(LEVELS + 1):
    out = base.copy()
    m = marbles(level)
    on = mask & (m[..., 3] > 0)
    out[on, :3] = m[on, :3]
    s = on & shine
    out[s, :3] = (out[s, :3] * 0.45 + 255 * 0.55).astype(np.uint8)
    if level == LEVELS:
        r, gr, b = (out[..., k].astype(float) for k in range(3))
        red = (r > 80) & (r - gr > 50) & (r - b > 40) & (np.arange(H)[:, None] < H * 0.25)
        light = r[red] / 225
        out[red, 0] = np.clip(255 * light, 0, 255)
        out[red, 1] = np.clip(np.maximum(200 * light, gr[red]), 0, 255)
        out[red, 2] = np.clip(np.maximum(70 * light, b[red]), 0, 255)
    sheet[:, level * W:(level + 1) * W] = out
Image.fromarray(sheet).save(sys.argv[2])
print(sheet.shape)
