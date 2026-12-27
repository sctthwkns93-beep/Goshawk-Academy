// Pieces of the Time Dig beneath the school (project docs app/cave-design.md and app/time-dig-levels.md):
// Scott's Gemini pictures (baked by tools/bake-dig.py), and the floors, walls and furniture drawn here
// in code. They are only loaded when a child goes down the hatch (loadDigImages), so the school itself
// starts just as quickly as before.
import { MACHINE_AT, VICTORIAN_AT } from './dig-atlas.js';

const FILES = { digMachine: 'img/world/dig/machine.png', digVictorian: 'img/world/dig/victorian.png' };
const FINE = 3; // picture pixels to one game pixel

// How wide the foot of each Victorian piece is, in tiles, and how deep (0: can be walked over).
const BLOCKS = {
  barrow: [2, 1], blackboard: [2, 1], chest: [2, 1], chest_open: [2, 1], clock: [1, 1], coal: [2, 1], crate: [1, 1],
  desk: [2, 1], gas_lamp: [1, 1], post_box: [1, 1], stove: [1, 1],
};

export const DIG_PROPS = {
  // The time machine: a mechanical goshawk in its nest. It is walked into, so the map says which tiles
  // it blocks (room.blocked), and it is drawn before anyone standing on its deck (sort).
  time_machine: { sheet: 'digMachine', sx: 0, sy: 0, sw: MACHINE_AT[2], sh: MACHINE_AT[3], w: MACHINE_AT[2] / FINE, h: MACHINE_AT[3] / FINE, block: [0, 0], sort: -62 },
  ...Object.fromEntries(Object.entries(VICTORIAN_AT).map(([name, [sx, sy, sw, sh]]) => [`vic_${name}`,
    { sheet: 'digVictorian', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: BLOCKS[name] || [0, 0] }])),
  // Drawn below.
  dig_museum: { sheet: 'digDrawn', sx: 0, sy: 64, w: 80, h: 44, block: [5, 1] },
  dig_shop: { sheet: 'digDrawn', sx: 80, sy: 64, w: 80, h: 44, block: [5, 1] },
  dig_stairs: { sheet: 'digDrawn', sx: 160, sy: 64, w: 48, h: 32, block: [0, 0], layer: 'floor' },
};

// Floors and walls, in tiles on the drawn sheet, the same as FLOORS and WALLS in sprites.js.
export const DIG_FLOORS = { dig_boards: { sheet: 'digDrawn', col: 0, row: 0, w: 4, h: 4 } };
export const DIG_WALLS = { dig_panels: { sheet: 'digDrawn', col: 4, row: 0 } };

let loading = null;
export function loadDigImages() {
  if (!loading) {
    loading = Promise.all(Object.entries(FILES).map(([key, src]) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve([key, img]);
      img.onerror = () => reject(new Error(`Could not load ${src}`));
      img.src = src;
    }))).then((pairs) => ({ ...Object.fromEntries(pairs), digDrawn: drawSheet() }));
    loading.catch(() => { loading = null; }); // try again next time
  }
  return loading;
}

// The same "random" numbers every time, so the stones never change.
function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

const LINE = '#2b2230';

function drawSheet() {
  const c = document.createElement('canvas');
  c.width = 208;
  c.height = 108;
  const g = c.getContext('2d');
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  drawBoards(box);
  drawPanels(box);
  drawMuseum((colour, x, y, w, h) => box(colour, x, y + 64, w, h));
  drawShop((colour, x, y, w, h) => box(colour, x + 80, y + 64, w, h));
  drawStairs((colour, x, y, w, h) => box(colour, x + 160, y + 64, w, h));
  return c;
}

// Old floorboards, 64 x 64, joining up on every side.
function drawBoards(box) {
  const roll = dice(11);
  const tones = [['#7d5d48', '#8b6a53', '#694c3a'], ['#76573f', '#84644a', '#624635'], ['#846450', '#92715b', '#705341']];
  for (let r = 0; r < 8; r++) {
    const y = r * 8;
    const joins = [Math.floor(roll() * 28), 32 + Math.floor(roll() * 28)];
    joins.forEach((from, n) => {
      const to = n ? joins[0] + 64 : joins[1];
      const [mid, light, dark] = tones[Math.floor(roll() * 3)];
      const grain = Array.from({ length: 4 }, () => [3 + Math.floor(roll() * (to - from - 12)), 2 + Math.floor(roll() * 4), 3 + Math.floor(roll() * 5)]);
      for (const wrap of [0, -64]) { // the part past the right edge comes in on the left
        const x = from + wrap;
        box(mid, x, y, to - from, 7);
        box(light, x, y, to - from, 1);
        for (const [gx, gy, gw] of grain) box(dark, x + gx, y + gy, gw, 1);
        box('#4a3429', x, y, 1, 7); // the join, with a nail each side
        box('#4a3429', x + 2, y + 3, 1, 1);
        box('#4a3429', x - 2, y + 3, 1, 1);
      }
    });
    box('#4a3429', 0, y + 7, 64, 1);
  }
  // Tidy anything drawn past the edge of the block (the wall is drawn over it next).
  box('#000000', 64, 0, 64, 64);
}

// Dark wooden panelling, two tiles tall; the middle column of three repeats, as in the pack.
function drawPanels(box) {
  for (let col = 0; col < 3; col++) {
    const x = 64 + col * 16;
    box('#5d3b2b', x, 0, 16, 32);
    box('#8a5f42', x, 0, 16, 4); // a beam along the top
    box('#a5764f', x, 0, 16, 1);
    box(LINE, x, 4, 16, 1);
    for (const px of [0, 8]) { // two boards to a tile
      box('#6b4632', x + px, 5, 7, 14);
      box('#7a523b', x + px, 5, 1, 14);
      box('#3f271f', x + px + 7, 5, 1, 14);
    }
    box('#60402f', x + 3, 9, 1, 4);
    box('#60402f', x + 12, 13, 1, 4);
    box('#94683f', x, 19, 16, 2); // a rail
    box('#b5834f', x, 19, 16, 1);
    box('#3f271f', x, 21, 16, 1);
    box('#6b4632', x + 2, 23, 12, 5); // a panel below it
    box('#4a2e24', x + 2, 23, 12, 1);
    box('#7a523b', x + 2, 27, 12, 1);
    box('#4a2e24', x, 29, 16, 3);
    box('#7a523b', x, 29, 16, 1);
  }
}

// The museum: five cubbies on each of two shelves, waiting for relics.
function drawMuseum(box) {
  box(LINE, 0, 0, 80, 44);
  box('#8a5a34', 1, 1, 78, 42);
  box('#b07a48', 1, 1, 78, 2);
  box('#6b4327', 1, 40, 78, 3);
  for (const y of [5, 22]) {
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 15;
      box(LINE, x, y, 12, 13);
      box('#3d2a2c', x + 1, y + 1, 10, 11);
      box('#533a37', x + 1, y + 10, 10, 2);
      box('#e2b653', x + 3, y + 14, 6, 2); // a brass name plate
      box('#fbe08c', x + 3, y + 14, 6, 1);
    }
  }
}

// The shop: tools hanging on a board above a workbench.
function drawShop(box) {
  box(LINE, 2, 0, 76, 26);
  box('#a9794c', 3, 1, 74, 24);
  box('#c39260', 3, 1, 74, 1);
  for (let x = 7; x < 76; x += 6) for (const y of [5, 11, 17]) box('#8a5f3a', x, y, 1, 1);
  // Brush, trowel, pickaxe, ice pick, fossil hammer.
  box('#6b4327', 12, 4, 2, 9); box('#e2b653', 11, 12, 4, 2); box('#f0e2bd', 10, 14, 6, 6);
  box('#6b4327', 27, 4, 2, 7); box('#8f9aa8', 27, 11, 2, 2); box('#c3ccd6', 25, 13, 6, 4); box('#c3ccd6', 26, 17, 4, 2); box('#c3ccd6', 27, 19, 2, 2);
  box('#6b4327', 41, 5, 2, 16); box('#8f9aa8', 36, 5, 12, 3); box('#c3ccd6', 36, 5, 12, 1); box('#8f9aa8', 34, 7, 3, 3); box('#8f9aa8', 47, 7, 3, 3);
  box('#6b4327', 56, 12, 3, 8); box('#c3ccd6', 57, 3, 1, 9); box('#8f9aa8', 56, 9, 3, 3);
  box('#6b4327', 69, 8, 2, 13); box('#8f9aa8', 66, 4, 8, 4); box('#c3ccd6', 66, 4, 8, 1);
  // The bench.
  box(LINE, 0, 25, 80, 19);
  box('#b07a48', 1, 26, 78, 5);
  box('#c9925c', 1, 26, 78, 1);
  box('#7a4d2c', 1, 31, 78, 12);
  for (const x of [20, 40, 60]) box('#5e3a22', x, 32, 1, 10);
  for (const x of [9, 29, 49, 69]) { box('#e2b653', x, 35, 3, 2); box('#fbe08c', x, 35, 3, 1); }
  // A till and a bag of coins on top.
  box(LINE, 60, 19, 12, 9); box('#c9973a', 61, 20, 10, 7); box('#f3d06b', 61, 20, 10, 1); box('#fffdf2', 63, 22, 6, 2);
  box(LINE, 8, 21, 8, 7); box('#9c6b3f', 9, 22, 6, 5); box('#f3d06b', 10, 23, 3, 2);
}

// Wooden stairs back up to the hall.
function drawStairs(box) {
  box(LINE, 0, 0, 48, 32);
  for (let i = 0; i < 5; i++) {
    const y = 1 + i * 6;
    const light = ['#7d5233', '#8d5f3c', '#9f6d46', '#b27d52', '#c68f61'][i];
    box(light, 5, y, 38, 5);
    box('#dcab7b', 5, y, 38, 1);
    box('#4d3020', 5, y + 5, 38, 1);
  }
  for (const x of [1, 43]) { box('#c9973a', x, 0, 4, 32); box('#f3d06b', x, 0, 1, 32); box('#8a6426', x + 3, 0, 1, 32); }
}
