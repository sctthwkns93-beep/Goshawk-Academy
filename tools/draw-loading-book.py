# Draws the loading screen's book: a strip of 8 frames with pages turning over, right to left.
# Saves img/brand/loading-book.png. index.html holds a copy inside the page (base64) so it shows
# before anything else has loaded: after a change, run this and it updates that copy too.
import base64, io, math, re
from PIL import Image, ImageDraw

W, H, N = 64, 48, 8
CX, TOP, PAGE_W, PAGE_H = 32, 17, 26, 24
NAVY, GOLD = (35, 58, 120), (240, 192, 64)
PAPER, SHADE, EDGE, LINE = (255, 250, 236), (232, 219, 190), (201, 184, 150), (176, 160, 134)

def curve(u):                       # how much a flat page bows up near the spine
    return round(3 * math.sin(math.pi * min(1, u / PAGE_W)) )

def flat(d, side):
    for u in range(PAGE_W + 1):
        x = CX + side * u
        t = TOP + 2 - curve(u)
        d.line([(x, t), (x, t + PAGE_H)], fill=PAPER if u > 3 else SHADE)
        d.point((x, t), fill=EDGE); d.point((x, t + PAGE_H), fill=EDGE)
        if 5 <= u <= PAGE_W - 4:
            for k in range(4):
                if not (k == 3 and u > 15):
                    d.point((x, t + 5 + k * 5), fill=LINE)

def turning(d, p):                  # p: 0 flat on the right, 1 flat on the left
    a = math.pi * p
    seen = {}
    for i in range(PAGE_W * 4 + 1):
        u = i / 4
        x = round(CX + u * math.cos(a))
        lift = math.sin(a) * (u * 0.5) + curve(u) * abs(math.cos(a))
        seen[x] = (round(TOP + 2 - lift), u)
    xs = sorted(seen)
    for x in xs:
        t, u = seen[x]
        d.line([(x, t), (x, t + PAGE_H)], fill=PAPER if p > 0.5 else SHADE)
        d.point((x, t), fill=EDGE); d.point((x, t + PAGE_H), fill=EDGE)
    tip = xs[-1] if p < 0.5 else xs[0]
    t = seen[tip][0]
    d.line([(tip, t), (tip, t + PAGE_H)], fill=LINE)

strip = Image.new('RGBA', (W * N, H), (0, 0, 0, 0))
for f in range(N):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([CX - 30, TOP + 1, CX + 30, TOP + PAGE_H + 5], fill=GOLD)
    d.rectangle([CX - 29, TOP + 2, CX + 29, TOP + PAGE_H + 4], fill=NAVY)
    d.rectangle([CX - 2, TOP + PAGE_H + 3, CX + 2, TOP + PAGE_H + 5], fill=GOLD)
    flat(d, 1); flat(d, -1)
    d.line([(CX, TOP + 2), (CX, TOP + 2 + PAGE_H)], fill=EDGE)
    # Two pages in the air at once, half a turn apart, so the strip loops without a jump.
    for p in sorted([(f / N) / 2, (f / N) / 2 + 0.5], key=lambda v: abs(v - 0.5), reverse=True):
        if p > 0:
            turning(d, p)
    strip.paste(im, (f * W, 0))

strip = strip.quantize(32)
strip.save('img/brand/loading-book.png')
data = base64.b64encode(open('img/brand/loading-book.png', 'rb').read()).decode()
page = open('index.html', encoding='utf-8').read()
page = re.sub(r'(--book: url\(data:image/png;base64,)[^)]*', lambda m: m.group(1) + data, page)
open('index.html', 'w', encoding='utf-8').write(page)
print(len(data), 'characters')
