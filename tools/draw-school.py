# Draws the outside of Goshawk Academy (pixel art) for the launch animation.
# A modern glass academy with green roofs, trees and two ponds, seen from the front.
# Run from the repo root: python3 tools/draw-school.py
# Saves into img/intro/: sky.png, clouds.png, school.png (see-through sky, doors shut), door.png (one left door leaf),
# fountain.png (8 looping frames, one fountain, drawn at the centre of each pond), and an
# evening copy of each ending in _night.png, with the lights on.
# The picture is 480 x 480. Keep the middle third clear and important: phones crop the sides.
import math, random
from pathlib import Path
import numpy as np
from PIL import Image

W = H = 480
C = 240                      # centre line
GROUND = 300                 # where the building meets the ground
DOOR = (214, 246, 26, 54)    # left door leaf: x, y, w, h (the right leaf is its mirror)
Y, X = np.mgrid[0:H, 0:W]
rng = np.random.default_rng(7)
rnd = random.Random(7)
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + .5) / 16
DITHER = BAYER[Y % 4, X % 4]


def c(s):
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


K = c('2b2230')
CREAM, CREAM_D, CREAM_L = c('efe3cf'), c('d6c5ab'), c('fbf4e6')
WOOD, WOOD_D, WOOD_L = c('c08a55'), c('9c6a3e'), c('d9a66c')
FRAME, FRAME_L = c('4a4a5e'), c('74758c')
GLASS = [c('5f9fc0'), c('7fbcd6'), c('a3d5e6'), c('cdebf2')]
LEAF = [c('24523a'), c('347247'), c('4d9450'), c('78b65a'), c('a5d36c')]
LEAF2 = [c('2b4d2e'), c('4b7433'), c('6f9a3c'), c('99bf4c'), c('c3dc6e')]
PINE = [c('1d4440'), c('28604f'), c('387d5c'), c('579a69'), c('7db57c')]
GRASS = [c('5c9c4c'), c('6fb056'), c('84c163')]
WATER = [c('3f7fa8'), c('5597bb'), c('74b3cf'), c('a5d6e4')]
STONE, STONE_D, STONE_L = c('cdbda3'), c('a8957c'), c('e2d5bd')
GOLD, NAVY = c('f5c542'), c('17315e')


NIGHT = False                    # True while drawing the evening version: windows, lamps and doorway light up


class Pic:
    def __init__(self):
        self.a = np.zeros((H, W, 4), np.uint8)

    def put(self, m, col):
        self.a[m] = col

    def box(self, x, y, w, h, col):
        self.a[max(y, 0):max(y + h, 0), max(x, 0):max(x + w, 0)] = col

    def frame(self, x, y, w, h, col, edge=K):
        self.box(x, y, w, h, edge)
        self.box(x + 1, y + 1, w - 2, h - 2, col)

    def save(self, name):
        Image.fromarray(self.a).save(OUT / name)


def steps(v, cols):
    """Turns a 0 to 1 map into bands of colour with a dithered edge between them."""
    n = len(cols)
    i = np.clip(np.floor(v * (n - 1) + DITHER), 0, n - 1).astype(int)
    return np.array(cols, np.uint8)[i]


def edge_of(m):
    p = np.pad(m, 1)
    return m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])


def foliage(p, blobs, cols, outline=True):
    """Leafy clump made of circles (x, y, r), lit from the top left, with leaf texture."""
    best = np.full((H, W), -9.0)
    m = np.zeros((H, W), bool)
    for x, y, r in blobs:
        dx, dy = (X - x) / r, (Y - y) / r
        ang = np.arctan2(dy, dx)
        inside = dx ** 2 + dy ** 2 < (1 + .07 * np.sin(ang * 7 + x)) ** 2
        light = .52 - .34 * dx - .48 * dy
        take = inside & ((light > best) | ~m)
        best[take] = light[take]
        m |= inside
    if not m.any():
        return
    leaf = NOISE
    v = np.clip(best + leaf * .34, 0, 1)
    i = np.clip((v * 5).astype(int), 0, 4)
    p.a[m] = np.array(cols, np.uint8)[i][m]
    if outline:
        p.put(edge_of(m), tuple(int(q * .62) for q in cols[0][:3]) + (255,))


# Leaf texture: small 2 to 3 pixel clusters rather than single dots.
_n = rng.random((H, W))
NOISE = (np.roll(_n, 1, 1) + _n + np.roll(_n, 1, 0)) / 3
NOISE = (NOISE - .5) * 2


def tree(p, x, y, s, cols=LEAF):
    """Round tree. (x, y) is the foot of the trunk, s the size of the crown."""
    w = max(3, int(s * .2))
    p.box(x - w // 2 - 1, y - int(s * 1.1), w + 2, int(s * 1.1), K)
    p.box(x - w // 2, y - int(s * 1.1), w, int(s * 1.1), WOOD_D)
    p.box(x - w // 2, y - int(s * 1.1), max(1, w // 3), int(s * 1.1), WOOD)
    t = y - s * 1.55
    foliage(p, [(x, t, s * .72), (x - s * .5, t + s * .28, s * .52), (x + s * .52, t + s * .26, s * .52),
                (x - s * .22, t - s * .42, s * .5), (x + s * .3, t - s * .36, s * .48), (x, t + s * .42, s * .5)], cols)


def slim_tree(p, x, y, h):
    foliage(p, [(x, y - h * k, h * .17 * (1.15 - k * .75)) for k in (.2, .35, .5, .65, .8, .92)], PINE)


def hedge(p, x, y, w, h, cols=LEAF):
    r = h * .6
    foliage(p, [(x + r + i * (w - 2 * r) / max(1, round(w / r) - 1), y - h + r + rnd.random() * 1.5, r) for i in range(max(2, round(w / r)))]
            + [(x + r + i * (w - 2 * r) / max(1, round(w / r) - 1), y - r * .7, r * .8) for i in range(max(2, round(w / r)))], cols)


def flowers(p, x, y, w, h, n, cols=('ff7a8a', 'ffd34d', 'ffffff', 'b58cf0')):
    for _ in range(n):
        fx, fy = rnd.randint(x, x + w), rnd.randint(y - h, y)
        col = c(rnd.choice(cols))
        p.box(fx, fy, 2, 2, col)
        p.box(fx, fy + 1, 1, 1, tuple(int(v * .8) for v in col[:3]) + (255,))


def sky():
    p = Pic()
    p.a[:] = steps(np.clip(Y / 270, 0, 1) ** .9, [c('4a9bd4'), c('62aee0'), c('80c2e9'), c('a3d6f0'), c('c9e8f4'), c('e9f4ee')])
    return p


def cloud(p, x, y, s):
    blobs = [(x, y, s), (x - s * 1.1, y + s * .35, s * .7), (x + s * 1.15, y + s * .3, s * .75), (x + s * 2, y + s * .55, s * .45), (x - s * 1.9, y + s * .6, s * .42)]
    m = np.zeros((H, W), bool)
    for bx, by, r in blobs:
        m |= (X - bx) ** 2 + (Y - by) ** 2 < r * r
    base = int(y + s * .85)
    m &= Y < base
    v = np.clip((base - Y) / (s * 1.6), 0, 1)
    p.a[m] = steps(v, [c('c3dcec'), c('e0eef5'), c('ffffff'), c('ffffff')])[m]


def clouds():
    p = Pic()
    for x, y, s in ((92, 62, 22), (352, 44, 26), (228, 92, 13), (448, 118, 17), (20, 132, 18), (170, 26, 12)):
        cloud(p, x, y, s)
    return p


def glazing(p, x, y, w, h, nx, ny, glow=0.0):
    """A glass wall: sky reflections, a warm glow low down if lit, frames and mullions."""
    p.box(x, y, w, h, K)
    sl = np.s_[y + 1:y + h - 1, x + 1:x + w - 1]
    u, v = (X[sl] - x) / w, (Y[sl] - y) / h
    ref = .75 - .55 * v + .22 * (np.floor((X[sl] + Y[sl] * .7) / 19) % 3 == 0)
    img = steps(np.pad(np.clip(ref, 0, 1), ((y + 1, H - y - h + 1), (x + 1, W - x - w + 1))), GLASS)[sl]
    if NIGHT:                                                        # lit rooms: warm, brighter low down, a few left dark
        on = glow > 0
        img = steps(np.pad(np.clip(.25 + .75 * v, 0, 1) if on else np.zeros(u.shape), ((y + 1, H - y - h + 1), (x + 1, W - x - w + 1))),
                    [c('e89b4c'), c('f6bf62'), c('ffdc8c'), c('ffedb8')] if on else [c('3d5f86'), c('3d5f86')])[sl]
    elif glow:
        g = np.clip((v - .35) * 1.5, 0, 1) * glow
        warm = np.array([255, 226, 160, 255])
        k = (np.floor(g * 5 + DITHER[sl]) / 5)[..., None]
        img = (img * (1 - k * .75) + warm * k * .75).astype(np.uint8)
    p.a[sl] = img
    for i in range(nx + 1):
        gx = x + round(i * (w - 2) / nx)
        p.box(gx, y, 2, h, FRAME)
        p.box(gx, y + 1, 1, h - 2, FRAME_L)
    for j in range(ny + 1):
        p.box(x, y + round(j * (h - 2) / ny), w, 2, FRAME)


def green_roof(p, x, y, w):
    """A flat roof slab with planting along the top."""
    foliage(p, [(x + 5 + i * 7, y - 1 - rnd.random() * 2.5, 4 + rnd.random() * 2.2) for i in range((w - 4) // 7)], rnd.choice([LEAF, LEAF2]))
    flowers(p, x + 4, y - 2, w - 8, 3, w // 16)
    p.box(x - 4, y, w + 8, 8, K)
    p.box(x - 3, y + 1, w + 6, 6, CREAM)
    p.box(x - 3, y + 1, w + 6, 2, CREAM_L)
    p.box(x - 3, y + 6, w + 6, 1, CREAM_D)


def wing(p, x, flip):
    """Two storey classroom wing, 122 wide: timber fins upstairs, big windows, a living wall at the end."""
    w, top = 122, 196
    p.frame(x, top, w, GROUND - top, CREAM)
    p.box(x + 1, top + 8, w - 2, 4, CREAM_D)                         # shade under the roof
    for floor, fh in ((top + 14, 34), (top + 60, 38)):
        for i in range(3):
            wx = x + 5 + i * 38 if flip else x + 5 + i * 38
            glazing(p, wx, floor, 35, fh, 3, 2, .55 if (i + (floor > 230) + flip) % 3 == 0 else .12)
            p.box(wx, floor + fh, 35, 2, CREAM_D)
    p.box(x, top + 51, w, 6, K)                                      # timber band between the floors
    p.box(x + 1, top + 52, w - 2, 4, WOOD)
    p.box(x + 1, top + 52, w - 2, 1, WOOD_L)
    for i in range(0, w - 6, 8):
        p.box(x + 4 + i, top + 52, 1, 4, WOOD_D)
    lx = x + 1 if not flip else x + w - 18                           # living wall
    foliage(p, [(lx + 8 + rnd.uniform(-5, 5), yy, 6.5) for yy in range(top + 14, GROUND, 6)], LEAF, True)
    flowers(p, lx + 3, GROUND - 6, 11, 80, 12)
    green_roof(p, x, top - 6, w)


def far_block(p, x, w):
    """Lower block set further back."""
    p.frame(x, 226, w, 74, CREAM_D)
    glazing(p, x + 6, 240, w - 12, 26, max(2, w // 14), 1, .1)
    p.box(x + 1, 274, w - 2, 25, WOOD)
    for i in range(0, w - 2, 5):
        p.box(x + 1 + i, 274, 1, 25, WOOD_D)
    green_roof(p, x, 222, w)


FONT = {'G': '0111 1000 1011 1001 0111', 'O': '0110 1001 1001 1001 0110', 'S': '0111 1000 0110 0001 1110', 'H': '1001 1001 1111 1001 1001',
        'A': '0110 1001 1111 1001 1001', 'W': '10001 10001 10101 11011 10001', 'K': '1001 1010 1100 1010 1001', 'C': '0111 1000 1000 1000 0111',
        'D': '1110 1001 1001 1001 1110', 'E': '1111 1000 1110 1000 1111', 'M': '10001 11011 10101 10001 10001', 'Y': '10001 01010 00100 00100 00100', ' ': '00 00 00 00 00'}


def words(p, text, cx, y, col):
    glyphs = [FONT[t].split() for t in text]
    x = cx - (sum(len(g[0]) + 1 for g in glyphs) - 1) // 2
    for g in glyphs:
        for j, row in enumerate(g):
            for i, bit in enumerate(row):
                if bit == '1':
                    p.box(x + i, y + j, 1, 1, col)
        x += len(g[0]) + 1


def main_crest(p, cx, y):
    """The school crest from img/brand/crest.png at half size (64 x 72), keeping its own colours."""
    big = np.array(Image.open('img/brand/crest.png').convert('RGBA'))
    pal = np.unique(big[big[..., 3] > 0][:, :3], axis=0).astype(int)
    for j in range(72):
        for i in range(64):
            four = big[j * 2:j * 2 + 2, i * 2:i * 2 + 2].reshape(4, 4).astype(int)
            on = four[four[:, 3] > 0][:, :3]
            if len(on) < 2:
                continue
            # The commonest colour of the four, or the palette colour nearest to their average.
            cols, n = np.unique(on, axis=0, return_counts=True)
            col = cols[n.argmax()] if n.max() > len(on) / 2 else pal[((pal - on.mean(0)) ** 2).sum(1).argmin()]
            p.box(cx - 32 + i, y + j, 1, 1, tuple(int(v) for v in col) + (255,))


def hall(p):
    """The tall glass entrance hall in the middle."""
    x, w, top = 176, 128, 142
    glazing(p, x, top, w, GROUND - top, 8, 7, .95)
    # Plants and lamps glimpsed inside.
    for px in (186, 290):
        for ph in (0, 1):
            foliage(p, [(px - 4 + ph * 8, 284, 4.5), (px, 278, 5)], LEAF, False)
        p.frame(px - 5, 288, 10, 10, WOOD)
    for j in range(8):                                               # frames back over the plants
        p.box(x, top + round(j * (GROUND - top - 2) / 7), w, 2, FRAME)
    for i in (0, 1, 7, 8):
        p.box(x + round(i * (w - 2) / 8), top, 2, GROUND - top, FRAME)
    # Timber columns either side.
    for cx in (x - 8, x + w):
        p.frame(cx, top - 4, 8, GROUND - top + 4, WOOD)
        p.box(cx + 1, top - 3, 2, GROUND - top + 2, WOOD_L)
        p.box(cx + 6, top - 3, 1, GROUND - top + 2, WOOD_D)
    # Wide curved roof with planting on top.
    u = (X - C) / 88
    crown = 136 - 16 * np.sqrt(np.clip(1 - u ** 2, 0, 1))
    foliage(p, [(q, 137 - 16 * math.sqrt(max(0, 1 - ((q - C) / 88) ** 2)) - rnd.random() * 2, 4.5 + rnd.random() * 2) for q in range(162, 320, 7)], LEAF2)
    roof = (np.abs(u) <= .975) & (Y >= crown) & (Y <= crown + 10)
    p.put(roof, CREAM)
    p.put(roof & (Y <= crown + 3), CREAM_L)
    p.put(roof & (Y > crown + 7.5), CREAM_D)
    p.put(edge_of(roof), K)
    gap = (np.abs(X - C) < 70) & (Y > crown + 10) & (Y < top + 1)    # timber underside
    p.put(gap, WOOD_D)
    p.put(gap & ((X % 6) == 0), K)
    # The school crest on the glass.
    main_crest(p, C, 149)
    # Entrance canopy with the school name.
    p.frame(188, 226, 104, 15, NAVY)
    p.box(189, 227, 102, 1, c('2c4f8a'))
    p.box(189, 238, 102, 2, GOLD)
    words(p, 'GOSHAWK ACADEMY', C, 230, c('fff6e0'))
    p.box(192, 241, 96, 3, c('3a3346'))                              # shade below the canopy
    # Doorway: the foyer seen through the open doors.
    dx, dy, dw, dh = DOOR
    p.box(dx - 2, dy - 2, dw * 2 + 4, dh + 2, K)
    p.box(dx, dy, dw * 2, dh, c('f7e6c0' if NIGHT else 'f3e6cb'))
    p.box(dx, dy, dw * 2, 12, c('fff6d8' if NIGHT else 'fff3d0'))
    p.box(dx, dy + 34, dw * 2, 20, c('e6cf9f' if NIGHT else 'dccbb0'))
    p.box(C - 9, dy + 22, 18, 12, K); p.box(C - 8, dy + 23, 16, 10, WOOD); p.box(C - 8, dy + 23, 16, 2, WOOD_L)      # reception desk
    p.box(C - 10, dy + 40, 20, 14, c('5d8fcf')); p.box(C - 8, dy + 42, 16, 12, c('cfae55'))                        # rug
    for q in (dx + 5, dx + dw * 2 - 6):
        foliage(p, [(q, dy + 27, 4), (q, dy + 22, 3)], LEAF, False)


def door():
    """One door leaf, matching the pale glass doors inside the foyer."""
    x, y, w, h = DOOR
    p = Pic()
    p.frame(x, y, w, h, c('b9b6c4'))
    p.box(x + 1, y + 1, w - 2, 1, c('dcdae4'))
    p.box(x + 3, y + 4, w - 6, h - 12, K)
    sl = np.s_[y + 5:y + h - 9, x + 4:x + w - 4]
    p.a[sl] = GLASS[2]
    band = ((X + Y) % 23 < 6)
    g = np.zeros((H, W), bool); g[sl] = True
    p.put(g & band, GLASS[3])
    p.put(g & (Y > y + 34), c('c6dccf'))
    p.box(x + w - 4, y + 24, 2, 12, FRAME)
    return p


def path_half(y):
    """Half the width of the main path at height y: it widens towards the viewer."""
    t = np.clip((y - GROUND) / (H - GROUND), 0, 1)
    return 30 + 46 * t ** 1.25


def grounds(p):
    g = Y >= GROUND
    mow = (np.floor(np.maximum(Y - GROUND, 0) ** .8 / 9) % 2) * .3                # soft mown stripes
    p.a[g] = steps(np.clip(.35 + mow + NOISE * .3, 0, 1), GRASS)[g]
    # Terrace along the front of the building.
    t = (Y >= GROUND) & (Y < GROUND + 12)
    p.put(t, STONE_L); p.put(t & ((X + (Y > GROUND + 5) * 9) % 18 == 0), STONE); p.put(Y == GROUND + 5, STONE); p.put(Y == GROUND + 12, STONE_D)
    # Main path with paving rows that get taller nearer the viewer.
    hw = path_half(Y)
    m = g & (np.abs(X - C) <= hw)
    rows, y0, step = [], GROUND, 6.0
    while y0 < H:
        rows.append(int(y0)); y0 += step; step *= 1.16
    rows.append(H)
    for i in range(len(rows) - 1):
        a, b = rows[i], rows[i + 1]
        r = m & (Y >= a) & (Y < b)
        u = (X - C) / hw
        tile = np.floor(u * 2.5 + (i % 2) * .5 + 20).astype(int)
        shade = np.array([STONE, STONE_L, STONE, c('d6c8ae')], np.uint8)[(tile * 7 + i * 3) % 4]
        p.a[r] = shade[r]
        p.put(r & (tile != np.roll(tile, 1, 1)), STONE_D)
        p.put(r & (Y == a), STONE_D)
    p.put(g & (np.abs(np.abs(X - C) - hw) < 1.6), STONE_D)


def pond(p, cx, cy, rx, ry, flip):
    e = lambda k, dy=0: ((X - cx) / (rx + k)) ** 2 + ((Y - cy - dy) / (ry + k * .55)) ** 2
    p.put(e(13) < 1, GRASS[0])
    # Stone rim: rounded blocks all the way round.
    n = int((rx + ry) / 2.5)
    stones = sorted(((cx + (rx + 3) * math.cos(a), cy + (ry + 2) * math.sin(a)) for a in (2 * math.pi * i / n for i in range(n))), key=lambda q: q[1])
    water = e(0) < 1

    def stone(x, y):
        r = 5.4 + rnd.random() * 1.6
        s = ((X - x) / r) ** 2 + ((Y - y) / (r * .72)) ** 2 < 1
        p.put(s, rnd.choice([c('a5866c'), c('b59679'), c('94765f')]))
        p.put(s & (Y < y - 1) & (X < x + 2), c('cdb294'))
        p.put(edge_of(s), K)
    for s in stones:
        if s[1] < cy:
            stone(*s)
    v = np.clip((Y - (cy - ry)) / (2 * ry), 0, 1)
    p.a[water] = steps(np.clip(.15 + v * .6, 0, 1), WATER)[water]
    p.put(water & (e(0, 4) >= 1), c('2f6288'))                       # shade under the far bank
    # Ripples.
    for _ in range(26):
        rx0, ry0, ln = rnd.randint(int(cx - rx), int(cx + rx)), rnd.randint(int(cy - ry) + 5, int(cy + ry)), rnd.randint(4, 12)
        p.put(water & (Y == ry0) & (X >= rx0) & (X < rx0 + ln), WATER[3])
    # Lily pads and flowers.
    for lx, ly, fl in ((-.64, .28, 1), (-.46, .6, 0), (.62, .42, 1), (.72, -.1, 0)):
        x, y = cx + lx * rx * (-1 if flip else 1), cy + ly * ry
        s = ((X - x) / 7) ** 2 + ((Y - y) / 3.4) ** 2 < 1
        p.put(s, LEAF[3]); p.put(s & (Y < y - 1), LEAF[4]); p.put(edge_of(s), LEAF[0])
        if fl:
            p.box(int(x) - 2, int(y) - 4, 5, 4, c('f7a8c0')); p.box(int(x) - 1, int(y) - 5, 3, 3, c('ffffff')); p.box(int(x), int(y) - 3, 1, 1, GOLD)
    for s in stones:
        if s[1] >= cy:
            stone(*s)
    # Reeds and bulrushes on the outer side.
    side = 1 if flip else -1
    for i in range(16):
        x = int(cx + side * (rx - 12 + i * 1.6)); base = int(cy + ry * .35 + rnd.randint(-5, 6)); h = rnd.randint(18, 34)
        for k in range(h):
            p.box(x + int(side * (k / h) ** 2 * (i % 5)), base - k, 1, 1, LEAF[3] if i % 2 else LEAF[1])
        if i % 4 == 0:
            p.box(x - 1 + int(side * (i % 5)), base - h - 4, 3, 8, K); p.box(x + int(side * (i % 5)), base - h - 3, 1, 6, WOOD_D)


def lamp(p, x, y):
    p.box(x - 1, y - 30, 3, 30, K); p.box(x, y - 29, 1, 28, FRAME_L)
    p.frame(x - 4, y - 40, 9, 11, c('fffbe0' if NIGHT else 'fff0b8')); p.box(x - 5, y - 41, 11, 2, K); p.box(x - 3, y - 2, 7, 3, K)


def bench(p, x, y):
    p.frame(x, y - 12, 34, 5, WOOD); p.box(x + 1, y - 11, 32, 1, WOOD_L)
    p.frame(x, y - 6, 34, 4, WOOD_L)
    for q in (x + 3, x + 28):
        p.box(q, y - 7, 3, 8, K)


def school():
    rnd.seed(7)                                                      # the same planting every time, day or evening
    p = Pic()
    # Far trees behind the school.
    for x in range(-6, 490, 22):
        r = 15 + rnd.random() * 9
        foliage(p, [(x, 246 - r * .9, r), (x + 10, 254, r)], [c('5d9488'), c('6ea293'), c('80b09c'), c('93bea5'), c('a6cbaf')], False)
    for x, s in ((30, 34), (78, 40), (402, 41), (452, 34)):
        tree(p, x, 262, s, PINE if x in (78, 452) else LEAF)
    p.box(0, 255, W, 45, LEAF[1])
    far_block(p, 4, 58); far_block(p, 418, 58)
    wing(p, 50, False); wing(p, 308, True)
    hall(p)
    grounds(p)
    # Planting along the front, leaving the terrace clear by the doors.
    for x, w in ((2, 60), (66, 48), (118, 44), (318, 44), (366, 48), (418, 60)):
        hedge(p, x, 306, w, 13, LEAF if x % 4 else LEAF2); flowers(p, x + 4, 302, w - 8, 7, w // 5)
    for x in (170, 310):
        slim_tree(p, x, 306, 52)
    tree(p, 14, 344, 30); tree(p, 466, 344, 30, LEAF2)
    pond(p, 94, 378, 64, 30, False); pond(p, 386, 378, 64, 30, True)
    for x in (196, 284):
        lamp(p, x, 336)
    bench(p, 136, 334); bench(p, 310, 334)
    # Flower beds following the edge of the path.
    for y in range(352, 474, 11):
        hw = float(path_half(y)); s = 5 + (y - 350) * .05
        for side in (-1, 1):
            x = C + side * (hw + s + 3)
            foliage(p, [(x, y, s), (x + side * s * .9, y + 1, s * .9)], LEAF if (y // 11) % 2 else LEAF2)
            flowers(p, int(x - s * .7), int(y + 1), int(s * 1.6), int(s), 5)
    # Foreground planting frames the view.
    tree(p, 14, 474, 36, LEAF2); tree(p, 466, 474, 36)
    for x, w, h in ((-14, 96, 30), (70, 66, 20), (400, 96, 30), (346, 64, 20)):
        hedge(p, x, 484, w, h); flowers(p, x + 4, 476, w - 10, h - 10, w // 5)
    return p


FRAMES, FW, FH = 8, 72, 64       # fountain sheet: 8 looping frames side by side
PONDS = ((94, 378), (386, 378))   # pond centres; each frame sits at (x - 36, y - 48)


def fountain():
    """A small stone fountain with moving water, as a strip of looping frames."""
    sheet = np.zeros((FH, FW * FRAMES, 4), np.uint8)
    white, light, mid = c('ffffff'), c('d8f1f8'), c('9fd4e6')
    ox, wy = FW // 2, 48                                             # centre, and the water line
    for f in range(FRAMES):
        fr = np.zeros((FH, FW, 4), np.uint8)
        ph = f / FRAMES

        def dot(x, y, col, w=1, h=1):
            x, y = int(round(x)), int(round(y))
            fr[max(y, 0):max(y + h, 0), max(x, 0):max(x + w, 0)] = col
        # Rings spreading over the pond from where the water lands.
        for k in range(3):
            q = (k + ph) / 3
            rx, ry = 13 + q * 21, 4 + q * 8.5
            for d in range(0, 360, 3):
                if (d // 12 + k) % 5 < (4 if q < .5 else 2):
                    dot(ox + rx * math.cos(math.radians(d)), wy + 2 + ry * math.sin(math.radians(d)), light if q < .45 else mid)
        # Stone bowl on a short stem.
        for y, half, col in ((0, 3, STONE_D), (-1, 3, STONE_D), (-2, 3, STONE), (-3, 4, STONE), (-4, 7, STONE_D), (-5, 10, STONE), (-6, 12, STONE), (-7, 13, STONE_L)):
            dot(ox - half - 1, wy + y, K, half * 2 + 2)
            dot(ox - half, wy + y, col, half * 2)
        dot(ox - 5, wy + 1, K, 10)
        dot(ox - 13, wy - 8, K, 26); dot(ox - 11, wy - 8, WATER[3], 22)
        # Arching jets: light runs along each arc, so the water looks as if it is flowing.
        for reach, top, n in ((21, 25, 3), (11, 31, 3)):
            for side in (-1, 1):
                a0, y0 = top, wy - 8
                drop = 10 if reach > 13 else 0
                end = (1 + math.sqrt(1 + drop / a0)) / 2             # where the arc meets the pond or bowl
                N = 90
                for i in range(N):
                    t = i / N * end
                    x, y = ox - .5 + side * reach * t / end, y0 - 4 * a0 * t * (1 - t)
                    run = (i / N * n - ph) % 1
                    if i / N > .55 and run > .78:
                        continue                                     # gaps: the jet breaks into drops as it falls
                    dot(x, y, white if run < .3 else light if run < .6 else mid, 1, 2 if i / N > .5 else 1)
                if drop:                                             # splash where it lands
                    for q in (-1, 1):
                        dot(ox - .5 + side * reach + q * (1 + ph * 3), wy + 1 - math.sin(ph * math.pi) * 4, white)
                    dot(ox - 2 + side * reach, wy + 2, white, 4)
        # Middle plume, bobbing a little.
        tall = 35 + round(math.sin(ph * 2 * math.pi) * 1.5)
        for k in range(tall):
            run = (k / 9 - ph * 2) % 1
            dot(ox - 1, wy - 9 - k, white if run < .5 else light, 2 if k < tall - 5 else 1)
        for k in range(4):                                           # drops thrown off the top
            q = (ph + k / 4) % 1
            dot(ox - .5 + (-1) ** k * (1 + q * 4), wy - 9 - tall + 1 - 4 * q * (1 - q) * 5 + q * 9, white)
        sheet[:, f * FW:(f + 1) * FW] = fr
    Image.fromarray(sheet).save(OUT / 'fountain.png')


OUT = Path('img/intro')
OUT.mkdir(parents=True, exist_ok=True)


def dusk(a):
    """Evening colours: darker and bluer."""
    a = a.copy()
    rgb = a[..., :3].astype(float)
    grey = rgb.mean(-1, keepdims=True)
    a[..., :3] = np.clip((rgb * .75 + grey * .25) * (.40, .44, .68) + (10, 10, 30), 0, 255)
    return a


def evening():
    """The evening set: the same pictures in dusk colours, with the lights on."""
    global NIGHT
    day = school().a
    NIGHT = True
    lit = school().a
    glowing = (day != lit).any(-1)                                   # whatever changed is a light
    x, y, w, h = DOOR
    glowing[y:y + h, x:x + w * 2] = True
    out = dusk(day)
    out[glowing] = lit[glowing]
    # Pools of warm light round the lamps, and spilling from the doors down the path.
    pool = np.zeros((H, W))
    for lx, ly in ((196, 302), (284, 302)):
        pool = np.maximum(pool, .75 * np.clip(1 - np.hypot(X - lx, Y - ly) / 40, 0, 1))
        pool = np.maximum(pool, .6 * np.clip(1 - np.hypot((X - lx) / 34, (Y - 338) / 12), 0, 1))
    spill = np.clip(1 - (Y - GROUND) / 110, 0, 1) * np.clip(1.4 - np.abs(X - C) / path_half(Y), 0, 1) * (Y >= GROUND)
    pool = np.maximum(pool, .6 * spill)
    pool = np.maximum(pool, .35 * np.clip(1 - np.abs(Y - 304) / 16, 0, 1) * (np.abs(X - C) < 180) * (Y >= GROUND))
    # The crest and the sign are floodlit. The crest's own outline keeps the light off the glass.
    crest = np.zeros((H, W), bool); crest[149:221, C - 32:C + 32] = np.array(Image.open('img/brand/crest.png'))[::2, ::2, 3] > 0
    sign = (Y >= 226) & (Y < 241) & (X >= 188) & (X < 292)
    pool = np.where(crest | sign, .85, pool)
    k = (np.floor(pool * 8 + DITHER) / 8)[..., None] * ~glowing[..., None]
    warm = np.clip(day[..., :3] * (1.02, .86, .60), 0, 255)
    on = day[..., 3] > 0
    out[on, :3] = (out[..., :3] * (1 - k) + warm * k).astype(np.uint8)[on]
    Image.fromarray(out).save(OUT / 'school_night.png')

    p = Pic()
    p.a[:] = steps(np.clip(Y / 262, 0, 1), [c('1a2350'), c('2a2f68'), c('47407f'), c('73538f'), c('a9688f'), c('dd8a80'), c('f6b878')])
    for i in range(70):                                              # stars, thinning out towards the horizon
        sx, sy = rnd.randrange(W), int(rnd.random() ** 1.6 * 170)
        p.box(sx, sy, 1, 1, c('fff6e0'))
        if i % 9 == 0:
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                p.box(sx + dx, sy + dy, 1, 1, c('8f86b8'))
    p.save('sky_night.png')
    cl = clouds().a
    v = cl[..., :3].astype(float) / 255
    cl[..., :3] = np.clip(v ** 2.2 * (182, 136, 172) + (30, 24, 44), 0, 255)
    Image.fromarray(cl).save(OUT / 'clouds_night.png')
    f = np.array(Image.open(OUT / 'fountain.png'))
    f[..., :3] = np.clip(f[..., :3] * (.74, .74, .86) + (6, 4, 12), 0, 255)    # kept brighter, so the water still sparkles
    Image.fromarray(f).save(OUT / 'fountain_night.png')
    d = np.array(Image.open(OUT / 'door.png'))
    glass = np.zeros(d.shape[:2], bool); glass[5:h - 9, 4:w - 4] = True
    frame_ = dusk(d); frame_[..., :3] = np.clip(frame_[..., :3] * 1.25, 0, 255)
    pane = d.copy(); pane[..., :3] = np.clip(d[..., :3].mean(-1, keepdims=True) * (1.14, 1.0, .68), 0, 255)
    Image.fromarray(np.where(glass[..., None], pane, frame_).astype(np.uint8)).save(OUT / 'door_night.png')


if __name__ == '__main__':
    sky().save('sky.png'); clouds().save('clouds.png'); school().save('school.png')
    fountain()
    d = door()
    x, y, w, h = DOOR
    Image.fromarray(d.a[y:y + h, x:x + w]).save(OUT / 'door.png')
    evening()
