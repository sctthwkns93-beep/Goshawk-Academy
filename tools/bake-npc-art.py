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


sheet = Image.new('RGBA', (576, 176), (0, 0, 0, 0))
a_idle, a_run = kid(2, 3, 2, '3_2')
b_idle, b_run = kid(4, 5, 4, '5_3')
for i, s in enumerate([a_idle, a_run, b_idle, b_run]):
    sheet.alpha_composite(s, (0, i * 32))
for i, f in enumerate(walking_cat()):
    sheet.alpha_composite(f, (i * 16, 128))
    sheet.alpha_composite(f.transpose(Image.FLIP_LEFT_RIGHT), (i * 16, 144))
sheet.alpha_composite(load(PACK + '/3_Animated_objects/16x16/spritesheets/animated_cat.png'), (0, 160))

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
