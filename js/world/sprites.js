// Pixel art for the school world. Every picture is looked up by NAME, so a new
// art pack only needs this file changing (plus the image files), not the maps.
// Current pack: LimeZu Modern Interiors, free version (16 x 16 tiles), in
// img/world/limezu-free/ with its licence. Swap for the full pack later.

export const TILE = 16;

const BASE = 'img/world/limezu-free/';

export const SHEETS = {
  room: BASE + 'room-builder.png',
  props: BASE + 'interiors.png',
  run: BASE + 'walker-run.png',
  idle: BASE + 'walker-idle.png',
};

// Floors: a block of tiles on the room sheet, repeated across the room.
// col and row count in tiles; w and h are the size of the repeating block.
export const FLOORS = {
  parquet: { col: 11, row: 13, w: 2, h: 2 },
  grey_stone: { col: 11, row: 11, w: 2, h: 2 },
  yellow_tiles: { col: 11, row: 7, w: 1, h: 1 },
  teal_tiles: { col: 11, row: 9, w: 1, h: 1 },
  red_brick: { col: 11, row: 5, w: 1, h: 1 },
};

// Walls: two tiles tall (top row, bottom row). The middle column repeats cleanly.
export const WALLS = {
  orange: { col: 0, row: 5 },
  yellow: { col: 0, row: 7 },
  mint: { col: 0, row: 9 },
  light_wood: { col: 0, row: 11 },
  wood: { col: 0, row: 13 },
  red_wood: { col: 0, row: 15 },
  grey: { col: 0, row: 17 },
  beige: { col: 0, row: 19 },
};

// Props: a rectangle in pixels on the props sheet.
// block: how many tiles wide and tall the prop stops the goshawk walking,
// counted from its bottom left tile (0 means it does not block, for example a rug
// or a picture on the wall). layer 'floor' is drawn under everything.
export const PROPS = {
  plant: { sx: 167, sy: 713, w: 18, h: 31, block: [1, 1] },
  plant_small: { sx: 193, sy: 722, w: 14, h: 23, block: [1, 1] },
  palm: { sx: 213, sy: 704, w: 23, h: 31, block: [1, 1] },
  globe: { sx: 209, sy: 577, w: 13, h: 21, block: [1, 1] },
  bookcase: { sx: 80, sy: 224, w: 32, h: 32, block: [2, 1] },
  sofa_red: { sx: 128, sy: 288, w: 48, h: 26, block: [3, 1] },
  sofa_purple: { sx: 81, sy: 737, w: 30, h: 31, block: [2, 1] },
  coffee_table: { sx: 117, sy: 216, w: 38, h: 21, block: [2, 1] },
  rug_red: { sx: 114, sy: 244, w: 60, h: 40, block: [0, 0], layer: 'floor' },
  rug_blue: { sx: 212, sy: 178, w: 40, h: 60, block: [0, 0], layer: 'floor' },
  window: { sx: 115, sy: 391, w: 25, h: 20, block: [0, 0], layer: 'wall' },
  chalkboard: { sx: 210, sy: 647, w: 28, h: 23, block: [0, 0], layer: 'wall' },
  chart: { sx: 208, sy: 616, w: 31, h: 21, block: [0, 0], layer: 'wall' },
  door: { sx: 113, sy: 139, w: 14, h: 21, block: [0, 0], layer: 'wall' },
  double_door: { sx: 176, sy: 387, w: 32, h: 28, block: [0, 0], layer: 'wall' },
  desk_row: { sx: 16, sy: 577, w: 64, h: 23, block: [4, 1] },
  // Drawn in code (see CUSTOM below), not from the pack.
  cone: { sheet: 'custom', sx: 0, sy: 0, w: 12, h: 14, block: [1, 1] },
};

// Small pictures drawn in code, one character per pixel. Key in PALETTE.
const PALETTE = { k: '#2b2230', o: '#ff7a1a', d: '#d4570c', w: '#f6f3ea', g: '#5b5560' };
const CUSTOM = {
  cone: {
    x: 0, y: 0,
    rows: [
      '.....kk.....',
      '....kook....',
      '....kodk....',
      '...kwwwwk...',
      '...kwwwwk...',
      '...koodok...',
      '..koooodok..',
      '..kwwwwwwk..',
      '..kwwwwwwk..',
      '.koooooodok.',
      '.koooooodok.',
      'kggggggggggk',
      'kggggggggggk',
      '.kkkkkkkkkk.',
    ],
  },
};

// Builds one small picture sheet from CUSTOM, so drawn props work like pack props.
function buildCustomSheet() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  for (const pic of Object.values(CUSTOM)) {
    pic.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (!PALETTE[ch]) return;
      g.fillStyle = PALETTE[ch];
      g.fillRect(pic.x + x, pic.y + y, 1, 1);
    }));
  }
  return c;
}

// The walking character: 6 frames per direction, 16 x 32 each, in the order
// right, up, left, down. Stand-in until the goshawk sprite is drawn.
export const WALKER = { w: 16, h: 32, frames: 6, order: ['right', 'up', 'left', 'down'] };

const cache = new Map();

export function loadImages() {
  return Promise.all(Object.entries(SHEETS).map(([key, src]) => {
    if (cache.has(key)) return cache.get(key);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve([key, img]);
      img.onerror = () => reject(new Error('Could not load ' + src));
      img.src = src;
    });
    cache.set(key, p);
    return p;
  })).then((pairs) => ({ ...Object.fromEntries(pairs), custom: buildCustomSheet() }));
}
