// Pixel art for the school world. Every picture is looked up by NAME, so a new
// art pack only needs this file changing (plus the image files), not the maps.
// Pack: LimeZu Modern Interiors, full version (16 x 16 tiles). Credit: limezu.itch.io
// Only the pieces we use are cut out of the pack and packed into small sheets in
// img/world/limezu/ by tools/bake-world-art.py, which also writes atlas.js (where
// each named piece sits). The full pack itself is never put in the repo.

import { FLOOR_AT, WALL_AT, PROP_AT } from './atlas.js';

export const TILE = 16;

const BASE = 'img/world/limezu/';

export const SHEETS = {
  room: BASE + 'room.png',
  props: BASE + 'props.png',
  run: BASE + 'walker-run.png',
  idle: BASE + 'walker-idle.png',
};

// Floors: a block of tiles on the room sheet, repeated across the room.
// col and row count in tiles; w and h are the size of the repeating block.
export const FLOORS = FLOOR_AT;

// Walls: two tiles tall (top row, bottom row). The middle column repeats cleanly.
export const WALLS = WALL_AT;

// How each prop behaves. block: how many tiles wide and tall the prop stops the
// goshawk walking, counted from its bottom left tile (0 means it does not block,
// for example a rug or a picture on the wall). layer 'floor' is drawn under
// everything, 'wall' on the wall. Where it sits on the sheet comes from atlas.js.
const BEHAVIOUR = {
  plant: { block: [1, 1] },
  plant_small: { block: [1, 1] },
  palm: { block: [1, 1] },
  globe: { block: [1, 1] },
  bookcase: { block: [2, 1] },
  sofa_red: { block: [3, 1] },
  sofa_purple: { block: [2, 1] },
  coffee_table: { block: [2, 1] },
  rug_red: { block: [0, 0], layer: 'floor' },
  rug_blue: { block: [0, 0], layer: 'floor' },
  rug_gold: { block: [0, 0], layer: 'floor' },
  window: { block: [0, 0], layer: 'wall' },
  window_tall: { block: [0, 0], layer: 'wall' },
  chalkboard: { block: [0, 0], layer: 'wall' },
  chart: { block: [0, 0], layer: 'wall' },
  door: { block: [0, 0], layer: 'wall' },
  arch_cream: { block: [0, 0], layer: 'wall' },
  glass_doors: { block: [0, 0], layer: 'wall' },
  desk_row: { block: [4, 1] },
  pillar: { block: [1, 1] },
  hedge: { block: [3, 1] },
  flower_bed: { block: [3, 2] },
  tree_pot: { block: [1, 1] },
  tree_pot_big: { block: [1, 1] },
  palm_big: { block: [1, 1] },
  sofa_grey: { block: [3, 1] },
  sofa_grey_l: { block: [1, 2] },
  sofa_grey_r: { block: [1, 2] },
  bench: { block: [2, 1] },
  arcade_front_a: { block: [1, 1] },
  arcade_front_b: { block: [1, 1] },
  arcade_side_r1: { block: [2, 1] },
  arcade_side_l1: { block: [2, 1] },
  arcade_side_r2: { block: [2, 1] },
  arcade_side_r3: { block: [2, 1] },
  pond: { block: [14, 6], layer: 'floor' },
  lily: { block: [0, 0], layer: 'floor' },
  lily_flower: { block: [0, 0], layer: 'floor' },
};

export const PROPS = {
  ...Object.fromEntries(Object.entries(BEHAVIOUR).map(([name, b]) => [name, { ...PROP_AT[name], ...b }])),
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
