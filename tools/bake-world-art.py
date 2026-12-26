"""Bakes the school world art from the LimeZu Modern Interiors full pack.

Only the pieces the maps use are cut out and packed into two small sheets
(img/world/limezu/room.png and props.png), so the full pack never goes in the
repo. It also writes js/world/atlas.js with where each named piece sits.

Usage: python3 tools/bake-world-art.py /path/to/unzipped/moderninteriors
Add a new piece by adding a line to ROOM or PROPS below and running it again.
"""
import sys, os, json
from PIL import Image

PACK = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
I16 = PACK + '/1_Interiors/16x16/'
SUB = I16 + 'Room_Builder_subfiles/'
SHEET = {
    'rb': I16 + 'Room_Builder_16x16.png',
    'floors': SUB + 'Room_Builder_Floors_16x16.png',
    'walls': SUB + 'Room_Builder_Walls_16x16.png',
    'arches': SUB + 'Room_Builder_Arched_Entryways_16x16.png',
    'int': I16 + 'Interiors_16x16.png',
    'gen': I16 + 'Theme_Sorter/1_Generic_16x16.png',
    'mus': I16 + 'Theme_Sorter/22_Museum.png',
    'liv': I16 + 'Theme_Sorter/2_LivingRoom_16x16.png',
    'bas': I16 + 'Theme_Sorter/14_Basement_16x16.png',
    'cls': I16 + 'Theme_Sorter/5_Classroom_and_library_16x16.png',
    'bday': I16 + 'Theme_Sorter/10_Birthday_party_16x16.png',
    'art': I16 + 'Theme_Sorter/7_Art_16x16.png',
    'hos': I16 + 'Theme_Sorter/19_Hospital_16x16.png',
    'hal': I16 + 'Theme_Sorter/11_Halloween_16x16.png',
    'tank': PACK + '/3_Animated_objects/16x16/spritesheets/animated_fishtank_orange.png',
    'frog': PACK + '/3_Animated_objects/16x16/spritesheets/animated_frog_idle.png',
    'scr': PACK + '/3_Animated_objects/16x16/spritesheets/animated_hospital_screen_color.png',
    'fish': I16 + 'Theme_Sorter/9_Fishing_16x16.png',
    'bath': I16 + 'Theme_Sorter/3_Bathroom_16x16.png',
    'shop': I16 + 'Theme_Sorter/21_Clothing_Store.png',
    'bdr': I16 + 'Theme_Sorter/4_Bedroom_16x16.png',
    'ups': I16 + 'Theme_Sorter/17_Visibile_Upstairs_System_16x16.png',
    'glassdoor': PACK + '/3_Animated_objects/16x16/spritesheets/animated_door_glass_double.png',
}
_cache = {}
def sheet(k):
    if k not in _cache: _cache[k] = Image.open(SHEET[k]).convert('RGBA')
    return _cache[k]

# Floors and walls, in whole tiles: (sheet, col, row, w, h).
# Floors: the block repeats across the room. Walls: 3 columns by 2 rows
# (the engine repeats the middle column).
ROOM = {
    'floor:marble': ('floors', 5, 2, 1, 1),
    'floor:parquet': ('rb', 42, 19, 2, 2),
    'floor:grey_stone': ('rb', 42, 35, 2, 2),
    'floor:yellow_tiles': ('rb', 34, 17, 1, 1),
    'floor:teal_tiles': ('rb', 42, 33, 1, 1),
    'floor:red_brick': ('rb', 42, 23, 1, 1),
    'floor:light_wood': ('floors', 1, 12, 1, 2),
    'floor:pale_wood': ('floors', 1, 25, 1, 1),
    'wall:cream': ('walls', 0, 6, 3, 2),
    'wall:orange': ('rb', 11, 39, 3, 2),
    'wall:yellow': ('rb', 0, 31, 3, 2),
    'wall:mint': ('rb', 22, 29, 3, 2),
    'wall:light_wood': ('rb', 11, 11, 3, 2),
    'wall:wood': ('rb', 11, 29, 3, 2),
    'wall:red_wood': ('rb', 11, 33, 3, 2),
    'wall:grey': ('rb', 22, 17, 3, 2),
    'wall:beige': ('rb', 0, 21, 3, 2),
    'wall:sky': ('walls', 22, 8, 3, 2),
    # The bathroom (changing room): blue tiles on the floor and walls.
    'floor:blue_tiles': ('floors', 12, 30, 1, 1),
    'wall:tile_blue': ('walls', 22, 14, 3, 2),
}

# Props, in pixels: (sheet, x, y, w, h). 'trim' cuts away empty edges;
# 'fill' paints see-through holes inside the piece (arch openings) dark.
PROPS = {
    # Kept from the free pack days (same art, found in the full pack).
    'plant': ('int', 167, 425, 18, 31),
    'plant_small': ('int', 17, 9650, 14, 23),
    'palm': ('int', 213, 416, 23, 31),
    'globe': ('int', 209, 5329, 13, 21),
    'bookcase': ('int', 80, 224, 32, 32),
    'sofa_red': ('int', 128, 288, 48, 26),
    'sofa_purple': ('int', 81, 449, 30, 31),
    'coffee_table': ('int', 117, 216, 38, 21),
    'rug_red': ('int', 114, 244, 60, 40),
    'rug_blue': ('int', 212, 178, 40, 60),
    'window': ('int', 211, 3463, 25, 20),
    'chalkboard': ('int', 2, 5415, 28, 23),
    'chart': ('int', 64, 5432, 31, 21),
    'door': ('int', 113, 139, 14, 21),
    'desk_row': ('int', 16, 5329, 64, 23),
    # Atrium (full pack).
    'arch_cream': ('arches', 0, 160, 32, 32, {'trim': True, 'fill': '#2f2a3a'}),
    'glass_doors': ('glassdoor', 0, 0, 32, 48, {'trim': True}),
    'window_tall': ('gen', 8 * 16, 43 * 16, 48, 32, {'trim': True, 'largest': True}),
    'pillar': ('mus', 4 * 16, 29 * 16, 16, 64, {'trim': True}),
    # Planters on the museum sheet start one column further left than they look (x 112),
    # are 64 wide, and the flower ones have no base of their own, so the hedge's base is added.
    'hedge': ('mus', 112, 39 * 16, 64, 43, {'trim': True}),
    'flower_bed': ('stack', [('mus', 112, 42 * 16, 64, 32), ('mus', 112, 660, 64, 7)]),
    'flower_bed_pink': ('stack', [('mus', 112, 44 * 16, 64, 32), ('mus', 112, 660, 64, 7)]),
    'tree_pot': ('gen', 6 * 16, 57 * 16, 32, 32, {'trim': True, 'largest': True}),
    'tree_pot_big': ('gen', 8 * 16, 56 * 16, 32, 48, {'trim': True, 'largest': True}),
    'palm_big': ('mus', 3, 720, 27, 27, {'trim': True}),
    'sofa_grey': ('liv', 16, 28 * 16, 48, 32, {'trim': True, 'largest': True}),
    'sofa_grey_l': ('liv', 121, 518, 22, 40, {'trim': True}),
    'sofa_grey_r': ('liv', 145, 518, 22, 40, {'trim': True}),
    'bench': ('gen', 1, 256, 30, 22, {'trim': True}),
    'rug_gold': ('gen', 8 * 16, 7 * 16, 80, 48, {'trim': True, 'largest': True}),
    # Arcade cabinets (basement sheet): two front views, and side views facing right or left.
    'arcade_front_a': ('bas', 0, 41 * 16, 16, 48, {'trim': True, 'largest': True}),
    'arcade_front_b': ('bas', 16, 41 * 16, 16, 48, {'trim': True, 'largest': True}),
    'arcade_side_r1': ('bas', 64, 41 * 16 + 4, 32, 60, {'trim': True, 'largest': True}),
    'arcade_side_l1': ('bas', 104, 41 * 16 + 4, 32, 60, {'trim': True, 'largest': True}),
    'arcade_side_r2': ('bas', 142, 41 * 16 + 4, 32, 60, {'trim': True, 'largest': True}),
    'arcade_side_r3': ('bas', 32, 41 * 16 + 8, 24, 72, {'trim': True, 'largest': True}),
    # Reception desk (hospital sheet: the wooden counter with a computer, without its side pieces).
    'reception_desk': ('hos', 80, 8, 64, 38, {'trim': True}),
    # Maths classroom (Classroom and library sheet, Birthday party bunting, Art frames).
    'desk_a': ('cls', 34, 48, 30, 24, {'trim': True}),
    'desk_b': ('cls', 66, 48, 16, 24, {'trim': True}),
    'desk_c': ('cls', 38, 80, 26, 24, {'trim': True}),
    'chair_back': ('cls', 16, 56, 16, 18, {'trim': True}),
    'desk_apple': ('cls', 16, 16, 16, 24, {'trim': True}),
    'desk_paper': ('cls', 48, 16, 16, 24, {'trim': True}),
    'desk_ink': ('cls', 64, 16, 16, 24, {'trim': True}),
    'teacher_desk': ('cls', 80, 22, 32, 28, {'trim': True}),
    'green_desk': ('cls', 168, 56, 32, 26, {'trim': True, 'largest': True}),
    'board_wall': ('cls', 208, 86, 32, 28, {'trim': True}),
    'board_easel': ('cls', 158, 78, 32, 30, {'trim': True}),
    'poster_numbers': ('cls', 206, 54, 36, 26, {'trim': True}),
    'cork_board': ('cls', 0, 96, 32, 16, {'trim': True}),
    'locker': ('cls', 190, 80, 20, 34, {'trim': True}),
    'shelf_a': ('cls', 64, 116, 32, 36, {'trim': True}),
    'shelf_b': ('cls', 192, 116, 32, 36, {'trim': True}),
    'computer': ('cls', 116, 166, 26, 42, {'trim': True}),
    'computer_row': ('cls', 48, 166, 64, 42, {'trim': True}),
    'bunting_a': ('bday', 2, 68, 30, 10, {'trim': True}),
    'bunting_b': ('bday', 35, 68, 44, 12, {'trim': True}),
    'frame_a': ('art', 193, 72, 16, 20, {'trim': True}),
    'frame_b': ('art', 209, 72, 16, 20, {'trim': True}),
    'frame_c': ('art', 225, 72, 16, 20, {'trim': True}),
    'frame_d': ('art', 241, 72, 15, 20, {'trim': True}),
    # Science lab (Hospital, Museum and Halloween sheets, animated objects).
    'skeleton': ('hos', 0, 34 * 16, 16, 48, {'trim': True, 'largest': True}),
    'fossil_case': ('mus', 160, 1120, 32, 56, {'trim': True, 'largest': True}),
    'fossil_case_wide': ('mus', 160, 976, 48, 48, {'trim': True, 'largest': True}),
    'dino_fossil': ('mus', 16, 1280, 64, 64, {'trim': True, 'largest': True}),
    'frame_butterfly': ('mus', 0, 544, 32, 32, {'trim': True, 'largest': True}),
    'frame_beetle': ('mus', 0, 656, 32, 32, {'trim': True, 'largest': True}),
    'potions': ('hal', 0, 936, 32, 24, {'trim': True}),
    'lab_desk': ('hos', 160, 1024, 48, 48, {'trim': True, 'largest': True}),
    'lab_desk_b': ('hos', 208, 1024, 48, 48, {'trim': True, 'largest': True}),
    'lab_bottles': ('hos', 144, 490, 32, 22, {'trim': True, 'largest': True}),
    'lab_screen': ('scr', 0, 0, 32, 32, {'trim': True}),
    'pot_plant_a': ('hos', 16, 176, 16, 48, {'trim': True, 'largest': True}),
    'pot_plant_b': ('hos', 32, 176, 16, 48, {'trim': True, 'largest': True}),
    'pot_plant_c': ('hos', 48, 176, 32, 48, {'trim': True, 'largest': True}),
    'pot_sunflower': ('hos', 0, 304, 16, 16, {'trim': True, 'largest': True}),
    'pot_pink': ('hos', 16, 300, 16, 20, {'trim': True, 'largest': True}),
    'pot_red': ('hos', 48, 304, 16, 16, {'trim': True, 'largest': True}),
    'pot_blue': ('hos', 64, 300, 16, 20, {'trim': True, 'largest': True}),
    'pot_purple': ('hos', 64, 318, 16, 20, {'trim': True, 'largest': True}),
    'hang_plant': ('gen', 224, 976, 16, 32, {'trim': True, 'largest': True}),
    'plant_shelf': ('mus', 176, 656, 32, 48, {'trim': True, 'largest': True}),
    'palm_small': ('mus', 0, 704, 32, 48, {'trim': True, 'largest': True}),
    'fish_tank_0': ('tank', 0, 0, 32, 32),
    'fish_tank_1': ('tank', 32, 0, 32, 32),
    'fish_tank_2': ('tank', 64, 0, 32, 32),
    'fish_tank_3': ('tank', 96, 0, 32, 32),
    'fish_tank_4': ('tank', 128, 0, 32, 32),
    'fish_tank_5': ('tank', 160, 0, 32, 32),
    'fish_tank_6': ('tank', 192, 0, 32, 32),
    'fish_tank_7': ('tank', 224, 0, 32, 32),
    'frog_0': ('frog', 0, 0, 16, 16),
    'frog_1': ('frog', 16, 0, 16, 16),
    'frog_2': ('frog', 32, 0, 16, 16),
    'frog_3': ('frog', 48, 0, 16, 16),
    'frog_4': ('frog', 64, 0, 16, 16),
    'frog_5': ('frog', 80, 0, 16, 16),
    # English library (Classroom and library sheet, Living room lamps).
    'library_s': ('cls', 0, 420, 48, 56, {'trim': True, 'largest': True}),
    'library_m': ('cls', 50, 420, 62, 56, {'trim': True, 'largest': True}),
    'library_l': ('cls', 116, 420, 74, 56, {'trim': True, 'largest': True}),
    'library_low': ('cls', 128, 262, 32, 38, {'trim': True, 'largest': True}),
    'book_stand': ('cls', 230, 234, 22, 34, {'trim': True, 'largest': True}),
    'book_pile': ('cls', 196, 274, 24, 30, {'trim': True, 'largest': True}),
    'books_loose': ('cls', 192, 302, 32, 18, {'trim': True}),
    'lily': ('mus', 12 * 16, 50 * 16, 16, 16, {'trim': True}),
    'lily_flower': ('mus', 10 * 16, 50 * 16, 16, 16, {'trim': True}),
    # The fishing spot above the pond (fishing sheet). The rod is the blue one: its handle and
    # reel are the only blue pixels, so a favourite-colour setting can swap them later.
    'fishing_chair': ('fish', 108, 66, 24, 31, {'trim': True}),
    'fishing_bucket': ('fish', 242, 25, 16, 19, {'trim': True}),
    'fishing_rod': ('fish', 113, 25, 27, 37, {'trim': True}),
    # The bathroom (layout agreed with Scott 18 Dec 2026): Bathroom and Clothing Store sheets.
    'bath_locker_blue': ('bath', 160, 592, 16, 64, {'trim': True, 'largest': True}),
    'bath_locker_blue2': ('bath', 176, 592, 16, 64, {'trim': True, 'largest': True}),
    'bath_locker_white': ('bath', 160, 672, 16, 48, {'trim': True, 'largest': True}),
    'bath_vanity': ('bath', 144, 96, 32, 32, {'trim': True, 'largest': True}),
    'bath_mirror_gold': ('shop', 48, 288, 48, 32, {'trim': True, 'largest': True}),
    'clothes_rail': ('shop', 144, 248, 48, 40, {'trim': True, 'largest': True}),
    'rug_white': ('bath', 0, 448, 32, 32, {'trim': True, 'largest': True}),
    # The dorm (agreed with Scott 20 Dec 2026, app/dorm-design.md): bed, bedside drawers, and the
    # decoration shop pieces (desk, lamps, shelf, framed pictures).
    'dorm_bed': ('bdr', 192, 336, 32, 48, {'trim': True, 'largest': True}),
    'dorm_nightstand': ('bdr', 96, 160, 16, 32, {'trim': True, 'largest': True}),
    'dorm_desk': ('liv', 48, 176, 32, 32, {'trim': True, 'largest': True}),
    'dorm_lamp_table': ('bdr', 224, 1296, 16, 32, {'trim': True, 'largest': True}),
    'dorm_lamp_floor': ('liv', 208, 192, 16, 48, {'trim': True, 'largest': True}),
    'dorm_shelf': ('bdr', 64, 1312, 32, 32, {'trim': True, 'largest': True}),
    'dorm_frame_a': ('liv', 0, 416, 16, 32, {'trim': True, 'largest': True}),
    'dorm_frame_b': ('liv', 16, 416, 16, 32, {'trim': True, 'largest': True}),
    # The dorm's two floors (Scott, 26 Dec 2026, app/dorm-rework.md): the stairs and the banisters.
    'dorm_stairs': ('ups', 8, 288, 32, 64),
    'dorm_rail_5': ('rail', 80),
    'dorm_rail_7': ('rail', 112),
    'rug_mat': ('bath', 32, 448, 32, 32, {'trim': True, 'largest': True}),
}

def largest_component(im):
    # Keeps the biggest group of joined see-through-free pixels, drops neighbours.
    w, h = im.size; a = im.getchannel('A').load(); seen = set(); best = None
    for y in range(h):
        for x in range(w):
            if a[x, y] < 20 or (x, y) in seen: continue
            stack = [(x, y)]; seen.add((x, y)); comp = []
            while stack:
                cx, cy = stack.pop(); comp.append((cx, cy))
                for nx, ny in ((cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)):
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and a[nx, ny] >= 20:
                        seen.add((nx, ny)); stack.append((nx, ny))
            if best is None or len(comp) > len(best): best = comp
    out = Image.new('RGBA', im.size)
    px = im.load(); op = out.load()
    for (x, y) in best: op[x, y] = px[x, y]
    return out

def fill_holes(im, colour):
    # Paint see-through pixels that cannot reach the edge (an arch opening).
    w, h = im.size; a = im.getchannel('A').load(); outside = set(); stack = []
    for x in range(w): stack += [(x, 0)]
    for y in range(h): stack += [(0, y), (w - 1, y)]
    while stack:
        x, y = stack.pop()
        if (x, y) in outside or not (0 <= x < w and 0 <= y < h) or a[x, y] >= 20: continue
        outside.add((x, y)); stack += [(x+1, y), (x-1, y), (x, y+1), (x, y-1)]
    c = tuple(int(colour[i:i+2], 16) for i in (1, 3, 5)) + (255,)
    px = im.load()
    for y in range(h):
        for x in range(w):
            if a[x, y] < 20 and (x, y) not in outside: px[x, y] = c
    return im

def cut(spec):
    if spec[0] == 'rail':
        # ('rail', width): the pack's wooden banister, its middle repeated (every 4 pixels) to any width.
        seg = sheet('ups').crop((146, 329, 191, 343)); w, h = seg.size
        out = Image.new('RGBA', (spec[1], h))
        out.paste(seg.crop((0, 0, 8, h)), (0, 0))
        for x in range(8, spec[1] - 8): out.paste(seg.crop((8 + (x - 8) % 4, 0, 9 + (x - 8) % 4, h)), (x, 0))
        out.paste(seg.crop((w - 8, 0, w, h)), (spec[1] - 8, 0))
        return out
    if spec[0] == 'stack':
        # ('stack', [(sheet, x, y, w, h), ...]): pieces joined top to bottom (same width).
        parts = [sheet(k).crop((x, y, x + w, y + h)) for (k, x, y, w, h) in spec[1]]
        out = Image.new('RGBA', (parts[0].width, sum(p.height for p in parts)))
        yy = 0
        for p in parts: out.paste(p, (0, yy)); yy += p.height
        return out
    k, x, y, w, h = spec[:5]; opt = spec[5] if len(spec) > 5 else {}
    im = sheet(k).crop((x, y, x + w, y + h))
    if opt.get('largest'): im = largest_component(im)
    if opt.get('trim'):
        box = im.getchannel('A').point(lambda v: 255 if v >= 20 else 0).getbbox()
        im = im.crop(box)
    if opt.get('fill'): im = fill_holes(im, opt['fill'])
    return im

def pack(pieces, width, step):
    # Simple shelf packing; step 16 keeps room tiles on the tile grid.
    x = y = row = 0; pos = {}
    for name, im in pieces:
        w = -(-im.width // step) * step; h = -(-im.height // step) * step
        if x + w > width: x = 0; y += row; row = 0
        pos[name] = (x, y, im); x += w; row = max(row, h)
    out = Image.new('RGBA', (width, y + row))
    for name, (px, py, im) in pos.items(): out.paste(im, (px, py))
    return out, {n: (p[0], p[1], p[2].width, p[2].height) for n, p in pos.items()}

def crop_tiles(spec):
    k, c, r, w, h = spec
    return sheet(k).crop((c * 16, r * 16, (c + w) * 16, (r + h) * 16))

def pond(w, h):
    # Rock-edged pond built from the museum pond tiles, w by h tiles (at least 4 by 4).
    m = sheet('mus'); out = Image.new('RGBA', (w * 16, h * 16))
    cols = [11, 12] + [13] * (w - 4) + [14, 15]
    rows = [46, 47] + [48] * (h - 3) + [49]
    for j, r in enumerate(rows):
        for i, c in enumerate(cols):
            out.alpha_composite(m.crop((c * 16, r * 16, c * 16 + 16, r * 16 + 16)), (i * 16, j * 16))
    return out

room_img, room_pos = pack([(n, crop_tiles(s)) for n, s in ROOM.items()], 160, 16)
# Pieces whose cut lost a side or a top are repaired here (tools/mend_world_art.py).
from mend_world_art import mend
props_cut = {n: cut(s) for n, s in PROPS.items()}
props_cut.update(mend(props_cut))
prop_img, prop_pos = pack(list(props_cut.items()) + [('pond', pond(14, 6))], 256, 2)

dest = os.path.join(REPO, 'img/world/limezu')
os.makedirs(dest, exist_ok=True)
room_img.save(dest + '/room.png')
prop_img.save(dest + '/props.png')

# Each baked sheet is also saved under a name with a short fingerprint of its contents
# (props-1a2b3c4d.png), and atlas.js names those files. A phone that still has an older atlas.js
# in its cache then loads the older sheet that matches it, never a new sheet with old positions
# (that mix once drew lab pieces in place of the atrium pond). The plain room.png and props.png
# stay for older copies of the app. Hashed files from the previous bake are kept for the same
# reason; older ones are removed.
import hashlib, glob, re, shutil
def fingerprint(path):
    return hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]
sheet_files = {}
for kind in ('room', 'props'):
    h = fingerprint(dest + '/%s.png' % kind)
    sheet_files[kind] = '%s-%s.png' % (kind, h)
    shutil.copyfile(dest + '/%s.png' % kind, dest + '/' + sheet_files[kind])
atlas_path = os.path.join(REPO, 'js/world/atlas.js')
previous = set(re.findall(r'(?:room|props)-[0-9a-f]{8}\.png', open(atlas_path).read())) if os.path.exists(atlas_path) else set()
for f in glob.glob(dest + '/room-*.png') + glob.glob(dest + '/props-*.png'):
    if os.path.basename(f) not in previous and os.path.basename(f) not in sheet_files.values():
        os.remove(f)
for name in ('run', 'idle_anim'):
    Image.open(PACK + '/2_Characters/Old/Single_Characters_Legacy/16x16/Bob_%s_16x16.png' % name).save(
        dest + '/walker-%s.png' % ('run' if name == 'run' else 'idle'))

floors = {n[6:]: {'col': p[0] // 16, 'row': p[1] // 16, 'w': p[2] // 16, 'h': p[3] // 16}
          for n, p in room_pos.items() if n.startswith('floor:')}
walls = {n[5:]: {'col': p[0] // 16, 'row': p[1] // 16} for n, p in room_pos.items() if n.startswith('wall:')}
props = {n: {'sx': p[0], 'sy': p[1], 'w': p[2], 'h': p[3]} for n, p in prop_pos.items()}
js = ('// Made by tools/bake-world-art.py from the LimeZu Modern Interiors full pack.\n'
      '// Do not edit by hand: change the script and run it again.\n\n'
      'export const FLOOR_AT = ' + json.dumps(floors) + ';\n\n'
      'export const WALL_AT = ' + json.dumps(walls) + ';\n\n'
      'export const PROP_AT = ' + json.dumps(props) + ';\n\n'
      '// The sheet files these positions belong to (see the fingerprint note in the script).\n'
      'export const SHEET_FILES = ' + json.dumps(sheet_files) + ';\n')
open(os.path.join(REPO, 'js/world/atlas.js'), 'w').write(js)
print('room', room_img.size, 'props', prop_img.size)
