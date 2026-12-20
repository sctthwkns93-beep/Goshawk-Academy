"""Bakes the walking classmates and the school cat for the school world.

Classmates are built from the LimeZu Modern Interiors character generator (kids parts), the
cat from the pack's animated cat (napping) plus a small walking cat drawn here in the same
colours. Output: img/world/limezu/npcs-<fingerprint>.png and js/world/npc-art.js (do not edit
by hand).

Usage: python3 tools/bake-npc-art.py /path/to/unzipped/moderninteriors

Sheet layout (576 wide):
  y 0..127    classmate A idle, A run, B idle, B run (384 x 32 each; 24 frames: right, up, left, down x 6)
  y 128..159  cat walking: right row at y 128, left row at y 144 (4 frames of 16 x 16, frame 0 stands)
  y 160..175  cat napping (12 frames of 48 x 16)
  y 176..207  dog walking: right row at y 176, left row at y 192 (4 frames of 16 x 16)
  y 208..223  dog napping (2 frames of 24 x 16)
"""
import sys, os, hashlib, glob
from PIL import Image

PACK = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = PACK + '/2_Characters/Character_Generator/'


def load(p):
    return Image.open(p).convert('RGBA')


def kid(body, eyes, outfit, hair):
    parts = [load(GEN + 'Bodies_kids/16x16/Body_%d_kid.png' % body),
             load(GEN + 'Eyes_kids/16x16/Eyes_kids_%d.png' % eyes),
             load(GEN + 'Outfits_kids/16x16/Outfit_kid_%d.png' % outfit),
             load(GEN + 'Hairstyles_kids/16x16/Hairstyle_kid_%s.png' % hair)]
    rows = []
    for row in (1, 2):  # idle, walk
        s = Image.new('RGBA', (384, 32), (0, 0, 0, 0))
        for p in parts:
            s.alpha_composite(p.crop((0, row * 32, 384, row * 32 + 32)))
        rows.append(s)
    return rows


# Colours taken from the pack's cat so the two look like one animal.
OUT, BODY, LIGHT, DARK = (58, 58, 80, 255), (139, 139, 171, 255), (157, 163, 183, 255), (108, 110, 133, 255)


def walking_cat():
    """Four frames of a small grey cat facing right: filled shapes, then an outline."""
    frames = []
    # (front leg x offsets, back leg x offsets, leg lift) per frame
    legs = [((9, 10), (4, 5), 0), ((10, 11), (3, 4), 1), ((9, 10), (4, 5), 0), ((8, 9), (5, 6), 1)]
    tail_y = [3, 4, 3, 2]
    for f in range(4):
        px = {}
        for x in range(3, 11):               # body
            for y in range(7, 11):
                px[(x, y)] = BODY
        for x in range(4, 10):
            px[(x, 7)] = LIGHT               # lit back
        for x in range(10, 14):              # head
            for y in range(5, 10):
                px[(x, y)] = BODY
        px[(10, 4)] = BODY; px[(13, 4)] = BODY   # ears
        px[(11, 5)] = LIGHT; px[(12, 5)] = LIGHT
        px[(12, 7)] = OUT                    # eye
        px[(13, 8)] = (200, 150, 160, 255)   # nose
        for y in range(tail_y[f], 8):        # tail, up and a little curl
            px[(2, y)] = BODY
        px[(3, tail_y[f])] = BODY
        fr, bk, lift = legs[f]
        for i, x in enumerate(fr + bk):
            h = 2 if (i % 2 == lift % 2) else 1
            for y in range(11, 11 + h):
                px[(x, y)] = DARK if i >= 2 else BODY
        # outline: any empty pixel touching a filled one
        out = dict(px)
        for (x, y) in px:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in px:
                    out[(x + dx, y + dy)] = OUT
        img = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
        for (x, y), c in out.items():
            if 0 <= x < 16 and 0 <= y < 16:
                img.putpixel((x, y), c)
        frames.append(img)
    return frames


# The dorm dog (Part E1): golden, a little bigger than the cat, floppy ears, wagging tail.
DOUT, DBODY, DLIGHT, DDARK = (74, 46, 26, 255), (201, 140, 74, 255), (232, 184, 120, 255), (150, 96, 46, 255)


def outline(px, colour, size):
    out = dict(px)
    for (x, y) in px:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in px:
                out[(x + dx, y + dy)] = colour
    img = Image.new('RGBA', size, (0, 0, 0, 0))
    for (x, y), c in out.items():
        if 0 <= x < size[0] and 0 <= y < size[1]:
            img.putpixel((x, y), c)
    return img


def walking_dog():
    """Four frames of the dog facing right."""
    frames = []
    legs = [((10, 11), (3, 4), 0), ((11, 12), (2, 3), 1), ((10, 11), (3, 4), 0), ((9, 10), (4, 5), 1)]
    tail = [(1, 4), (0, 5), (1, 4), (2, 4)]
    for f in range(4):
        px = {}
        for x in range(2, 12):               # body
            for y in range(7, 11):
                px[(x, y)] = DBODY
        for x in range(3, 11):
            px[(x, 7)] = DLIGHT              # lit back
            px[(x, 10)] = DLIGHT             # pale belly
        for x in range(10, 14):              # head
            for y in range(3, 8):
                px[(x, y)] = DBODY
        for x in (14, 15):                   # snout
            for y in (6, 7):
                px[(x, y)] = DLIGHT
        px[(15, 6)] = DOUT                   # nose
        px[(12, 4)] = DOUT                   # eye
        for y in range(3, 8):                # floppy ear
            px[(10, y)] = DDARK
        px[(11, 7)] = DDARK
        tx, ty = tail[f]                     # tail, wagging
        for i in range(3):
            px[(min(2, tx + i), ty + i)] = DBODY
        fr, bk, lift = legs[f]
        for i, x in enumerate(fr + bk):
            h = 3 if (i % 2 == lift % 2) else 2
            for y in range(11, 11 + h):
                px[(x, y)] = DDARK if i >= 2 else DBODY
        frames.append(outline(px, DOUT, (16, 16)))
    return frames


def napping_dog():
    """Two frames (breathing) of the dog lying down asleep, chin on its paws, 24 x 16."""
    frames = []
    for f in range(2):
        px = {}
        top = 8 - f
        for x in range(2, 15):               # body lying down
            for y in range(top, 14):
                px[(x, y)] = DBODY
        for x in range(3, 14):
            px[(x, top)] = DLIGHT            # lit back
        px[(2, top)] = None; px[(14, top)] = None
        for x in range(13, 19):              # head, a little higher than the body
            for y in range(6, 12):
                px[(x, y)] = DBODY
        for x in (19, 20):                   # snout resting on the paws
            for y in (10, 11):
                px[(x, y)] = DLIGHT
        px[(20, 10)] = DOUT                  # nose
        px[(16, 8)] = DOUT; px[(17, 8)] = DOUT   # closed eye
        for y in range(6, 12):               # floppy ear
            px[(14, y)] = DDARK
        for x in range(14, 21):              # front paws stretched out
            px[(x, 12)] = DLIGHT
            px[(x, 13)] = DBODY
        for x in range(0, 3):                # tail on the floor
            px[(x, 13)] = DBODY
        px = {k: v for k, v in px.items() if v}
        frames.append(outline(px, DOUT, (24, 16)))
    return frames

sheet = Image.new('RGBA', (576, 224), (0, 0, 0, 0))
a_idle, a_run = kid(2, 3, 2, '3_2')
b_idle, b_run = kid(4, 5, 4, '5_3')
for i, s in enumerate([a_idle, a_run, b_idle, b_run]):
    sheet.alpha_composite(s, (0, i * 32))
for i, f in enumerate(walking_cat()):
    sheet.alpha_composite(f, (i * 16, 128))
    sheet.alpha_composite(f.transpose(Image.FLIP_LEFT_RIGHT), (i * 16, 144))
sheet.alpha_composite(load(PACK + '/3_Animated_objects/16x16/spritesheets/animated_cat.png'), (0, 160))
# The dorm dog: walking right (y 176), left (y 192), napping (y 208, two 24 x 16 frames).
for i, f in enumerate(walking_dog()):
    sheet.alpha_composite(f, (i * 16, 176))
    sheet.alpha_composite(f.transpose(Image.FLIP_LEFT_RIGHT), (i * 16, 192))
for i, f in enumerate(napping_dog()):
    sheet.alpha_composite(f, (i * 24, 208))

dest = os.path.join(REPO, 'img/world/limezu')
tmp = dest + '/npcs.png'
sheet.save(tmp)
name = 'npcs-%s.png' % hashlib.md5(open(tmp, 'rb').read()).hexdigest()[:8]
os.replace(tmp, dest + '/' + name)
for f in glob.glob(dest + '/npcs-*.png'):
    if os.path.basename(f) != name:
        os.remove(f)
open(os.path.join(REPO, 'js/world/npc-art.js'), 'w').write(
    '// Made by tools/bake-npc-art.py. Do not edit by hand.\n\n'
    "export const NPC_SHEET = '%s';\n" % name)
print('wrote', name)
