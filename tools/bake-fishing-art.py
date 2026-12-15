"""Bakes the few pack pieces the fishing game uses (three rods and a bucket).

Cuts them out of the LimeZu Modern Interiors full pack (Fishing theme sheet) and packs
them in a row into img/fishing/pack.png, each in a 32 x 40 cell. The full pack never goes
in the repo. Fish, float, ripples and school supplies are drawn in code (js/content/fishing-art.js).

Usage: python3 tools/bake-fishing-art.py /path/to/unzipped/moderninteriors
"""
import sys, os
from PIL import Image

PACK = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = PACK + '/1_Interiors/16x16/Theme_Sorter/9_Fishing_16x16.png'
CELL_W, CELL_H = 32, 40
# Search boxes (x0, y0, x1, y1) on the sheet; each is trimmed to the piece inside it.
PIECES = [
    ('rod_blue', (113, 25, 140, 62)),
    ('rod_orange', (145, 25, 172, 62)),
    ('rod_red', (177, 25, 204, 62)),
    ('bucket', (242, 25, 258, 44)),
]

sheet = Image.open(SRC).convert('RGBA')
out = Image.new('RGBA', (CELL_W * len(PIECES), CELL_H), (0, 0, 0, 0))
for i, (name, box) in enumerate(PIECES):
    piece = sheet.crop(box)
    bbox = piece.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    piece = piece.crop(bbox)
    assert piece.width <= CELL_W and piece.height <= CELL_H, (name, piece.size)
    # Bottom centred in its cell.
    out.paste(piece, (i * CELL_W + (CELL_W - piece.width) // 2, CELL_H - piece.height))
    print(name, piece.size)
os.makedirs(REPO + '/img/fishing', exist_ok=True)
out.save(REPO + '/img/fishing/pack.png')
