"""Mends pack pieces that were cut out with a side or top missing (Scott, 23 Dec 2026).

Used in two ways:
  python3 tools/mend_world_art.py       mends the sheet already in the repo (the pack is not needed)
  tools/bake-world-art.py               calls mend() itself, so a new bake keeps these repairs
Mending checks each piece's size first, so running it twice does no harm.
"""
import glob, hashlib, json, os, re, shutil
from PIL import Image

INK = {'K': '3a3a50', 'B': '6b5052', 'R': '916662', 'S': 'b18a74', 'T': 'b99e86', 'D': 'd0be9c', 'L': 'e0d0b2'}
# The front of the dinosaur's skull, which the first cut left out: 9 columns, from row 12 of the piece.
SNOUT = [
    '.......KK',
    '......KDL',
    '.....KDLL',
    '....KDLLD',
    '...KDLLDD',
    '..KDLLDDT',
    '..KLLLLDT',
    '.KDLKRLDD',
    '.KLLRKLLL',
    '.KLLLLLLL',
    '.KDLLLLDR',
    '.KTDLDLDT',
    '..KLKLKLB',
    '..KLKLKBT',
    '...KBKBTD',
    '..KTTTDTK',
    '...KKKKK.',
]


def rgb(code): return tuple(int(code[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def dino(im):
    out = Image.new('RGBA', (im.width + 9, im.height))
    out.paste(im, (9, 0))
    for y, row in enumerate(SNOUT):
        for x, c in enumerate(row):
            if c != '.': out.putpixel((x, y + 12), rgb(INK[c]))
    return out


def shelf(im):
    # The right hand side: a closing post like the left one, and the left plant mirrored in front of it.
    out = Image.new('RGBA', (32, im.height))
    out.paste(im.crop((0, 0, 24, im.height)), (0, 0))
    for y in range(im.height - 1):
        if y < 9:
            for x in range(24, 27): out.putpixel((x, y), im.getpixel((x, y)))
            out.putpixel((27, y), im.getpixel((16, y)))
        else:
            for x, frm in ((24, 19), (25, 18), (26, 17)):
                out.putpixel((x, y), im.getpixel((frm, min(y, 13))))
    # Leaves and planter: everything left of the shelf's own post, flipped.
    left = im.crop((0, 0, 16, im.height)).transpose(Image.FLIP_LEFT_RIGHT)
    for y in range(im.height):
        for x in range(16):
            p = left.getpixel((x, y))
            if p[3] >= 20: out.putpixel((16 + x, y), p)
    return out


def biggest_part(im):
    # Drops loose specks of a neighbouring piece.
    w, h = im.size; a = im.getchannel('A').load(); seen = set(); best = []
    for y in range(h):
        for x in range(w):
            if a[x, y] < 20 or (x, y) in seen: continue
            stack = [(x, y)]; seen.add((x, y)); part = []
            while stack:
                cx, cy = stack.pop(); part.append((cx, cy))
                for n in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= n[0] < w and 0 <= n[1] < h and n not in seen and a[n] >= 20:
                        seen.add(n); stack.append(n)
            if len(part) > len(best): best = part
    out = Image.new('RGBA', im.size)
    for p in best: out.putpixel(p, im.getpixel(p))
    return out    # same size as before, so nothing moves


def mend(pieces):
    """pieces: { name: picture }. Returns only the ones that changed."""
    done = {}
    if pieces['tree_pot'].size == (14, 25): done['tree_pot'] = pieces['pot_plant_b'].copy()  # the same tree, whole
    if pieces['dino_fossil'].size == (57, 47): done['dino_fossil'] = dino(pieces['dino_fossil'])
    if pieces['plant_shelf'].size == (30, 42): done['plant_shelf'] = shelf(pieces['plant_shelf'])
    for name in ('locker', 'teacher_desk'):
        clean = biggest_part(pieces[name])
        if name == 'locker': clean.paste((0, 0, 0, 0), (0, 0, 2, clean.height))  # the edge of the locker next door
        if clean.tobytes() != pieces[name].tobytes(): done[name] = clean
    return done


def main():
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    art = os.path.join(repo, 'img/world/limezu')
    path = os.path.join(repo, 'js/world/atlas.js')
    js = open(path).read()
    found = re.search(r'export const PROP_AT = (\{.*?\});\n', js)
    at = json.loads(found.group(1))
    sheet = Image.open(art + '/props.png').convert('RGBA')
    pieces = {n: sheet.crop((d['sx'], d['sy'], d['sx'] + d['w'], d['sy'] + d['h'])) for n, d in at.items()}
    done = mend(pieces)
    if not done: print('Nothing to mend'); return
    # Mended pieces go on a new row at the bottom, so nothing else moves.
    out = Image.new('RGBA', (sheet.width, sheet.height + max(p.height for p in done.values()) + 2))
    out.paste(sheet, (0, 0))
    x = 0
    for name, p in done.items():
        assert x + p.width <= sheet.width, 'the new row is full'
        out.paste(p, (x, sheet.height)); at[name] = {'sx': x, 'sy': sheet.height, 'w': p.width, 'h': p.height}
        x += p.width + 2
    out.save(art + '/props.png')
    was = re.search(r'props-[0-9a-f]{8}\.png', js).group(0)
    now = 'props-%s.png' % hashlib.md5(open(art + '/props.png', 'rb').read()).hexdigest()[:8]
    shutil.copyfile(art + '/props.png', art + '/' + now)
    # The last sheet is kept for phones still holding the older atlas.js; earlier ones go.
    for f in glob.glob(art + '/props-*.png'):
        if os.path.basename(f) not in (was, now): os.remove(f)
    js = js.replace(found.group(1), json.dumps(at)).replace(was, now)
    open(path, 'w').write(js)
    print('Mended', ', '.join(done), '->', now)


if __name__ == '__main__': main()
