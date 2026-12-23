"""Bakes the school character parts from the LimeZu Modern Interiors full pack (Character Generator).

Each part (body, eyes, outfit, hairstyle, accessory) is cut down to the three rows the game uses
(row 0 preview, row 1 idle, row 2 walk; frames are 16 x 32, six per direction in the order right,
up, left, down) and saved as its own small sheet in img/world/character/, so only the parts a
child wears are loaded. It also writes js/world/character-parts.js listing what exists.
The sitting pose (12 frames: 6 facing right, then 6 facing left) goes in its own small sheet under
img/world/character/sit/, loaded only in rooms with a bench to sit on.
The full pack itself is never put in the repo. Credit: limezu.itch.io

Usage: python3 tools/bake-character-art.py /path/to/unzipped/moderninteriors
"""
import sys, os, re, json
from PIL import Image

PACK = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = PACK + '/2_Characters/Character_Generator/'
DEST = os.path.join(REPO, 'img/world/character')
BODIES = [1, 2, 3, 4, 7]  # natural skin tones only (Scott, 18 Dec 2026)

def bake(src, kind, ident):
    whole = Image.open(src).convert('RGBA')
    os.makedirs(os.path.join(DEST, 'sit', kind), exist_ok=True)
    whole.crop((0, 128, 192, 160)).save(os.path.join(DEST, 'sit', kind, ident + '.png'))
    im = whole.crop((0, 0, 384, 96))
    os.makedirs(os.path.join(DEST, kind), exist_ok=True)
    im.save(os.path.join(DEST, kind, ident + '.png'))

parts = {'body': [], 'eyes': [], 'hair': {}, 'outfit': {}, 'acc': {}}
for b in BODIES:
    bake(GEN + 'Bodies/16x16/Body_%02d.png' % b, 'body', 'b%d' % b); parts['body'].append(b)
for f in sorted(os.listdir(GEN + 'Eyes/16x16')):
    n = int(re.match(r'Eyes_(\d+)', f).group(1)); bake(GEN + 'Eyes/16x16/' + f, 'eyes', 'e%d' % n); parts['eyes'].append(n)
for folder, kind, pat, key in (('Hairstyles', 'hair', r'Hairstyle_(\d+)_(\d+)', 'h'), ('Outfits', 'outfit', r'Outfit_(\d+)_(\d+)', 'o')):
    for f in sorted(os.listdir(GEN + folder + '/16x16')):
        s, c = map(int, re.match(pat, f).groups())
        bake(GEN + folder + '/16x16/' + f, kind, '%s%d_%d' % (key, s, c)); parts[kind].setdefault(s, []).append(c)
names = {}
for f in sorted(os.listdir(GEN + 'Accessories/16x16')):
    m = re.match(r'Accessory_(\d+)_(.+)_(\d+)\.png', f)
    s, name, c = int(m.group(1)), m.group(2).replace('_', ' '), int(m.group(3))
    bake(GEN + 'Accessories/16x16/' + f, 'acc', 'a%d_%d' % (s, c)); parts['acc'].setdefault(s, []).append(c); names[s] = name

with open(os.path.join(REPO, 'js/world/character-parts.js'), 'w') as out:
    out.write('// Made by tools/bake-character-art.py from the LimeZu Character Generator. Do not edit by hand.\n')
    out.write('// Which character parts exist: style number to its colour numbers.\n\n')
    for k in ('body', 'eyes'):
        out.write('export const %s = %s;\n' % (k.upper(), json.dumps(parts[k])))
    for k in ('hair', 'outfit', 'acc'):
        out.write('export const %s = %s;\n' % (k.upper(), json.dumps({str(s): v for s, v in sorted(parts[k].items())})))
    out.write('export const ACC_NAMES = %s;\n' % json.dumps({str(s): v for s, v in sorted(names.items())}))
with open(os.path.join(DEST, 'CREDITS.txt'), 'w') as out:
    out.write('Character art: LimeZu, Modern Interiors (Character Generator), limezu.itch.io\nUsed under the pack licence. Do not redistribute these files on their own.\n')
print('ok', sum(len(v) if isinstance(v, list) else sum(map(len, v.values())) for v in parts.values()))
