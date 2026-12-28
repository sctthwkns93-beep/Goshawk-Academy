// Pieces of the Time Machine beneath the school (project docs app/cave-design.md and app/time-dig-levels.md):
// Scott's Gemini pictures (baked by tools/bake-dig.py), and the floors, walls and furniture drawn here
// in code. They are only loaded when a child goes down the hatch (loadDigImages), so the school itself
// starts just as quickly as before.
import { GEAR, WEAPONS } from '../content/dig-weapons.js';
import { BOSS_WORDS, ERAS } from '../content/time-dig.js';
import { ROMAN_FLOORS, ROMAN_WALLS, ROMAN_PROPS, drawRomanSheet } from './dig-romans.js';
import { MACHINE_AT, HISTORY_AT, VICTORIAN_AT } from './dig-atlas.js';
import { GEOGRAPHY_AT } from './dig-geography-atlas.js';
import { HISTORY_THINGS_AT } from './dig-history-things-atlas.js';
import { VICTORIAN_RELICS_AT } from './dig-victorian-relics-atlas.js';

const FILES = { digMachine: 'img/world/dig/machine.png', digHistory: 'img/world/dig/history.png', digHistoryThings: 'img/world/dig/history-things.png', digGeography: 'img/world/dig/geography.png', digVictorian: 'img/world/dig/victorian.png', digVictorianRelics: 'img/world/dig/victorian-relics.png', digTrapdoor: 'img/world/dig/trapdoor.png', digRomans: 'img/world/dig/romans.png',
  ...Object.fromEntries(WEAPONS.map((w) => [`weapon_${w.id}`, w.file])),
  ...Object.fromEntries(GEAR.filter((g) => g.file).map((g) => [`gear_${g.id}`, g.file])) };
const FINE = 3; // picture pixels to one game pixel

// How wide the foot of each Victorian piece is, in tiles, and how deep (0: can be walked over).
const BLOCKS = {
  barrow: [3, 1], blackboard: [2, 1], chest: [2, 1], chest_open: [2, 1], clock: [1, 1], coal: [2, 1], crate: [1, 1],
  desk: [2, 1], gas_lamp: [1, 1], post_box: [1, 1], stove: [2, 1],
};
const fine = (sheet, [sx, sy, sw, sh], more) => ({ sheet, sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, ...more });

export const DIG_PROPS = {
  // The time machine: a mechanical goshawk in its nest. It is walked into, so the map says which tiles
  // it blocks (room.blocked), and it is drawn before anyone standing on its deck (sort).
  // swirl: the middle of its doorway, how wide and tall that is, and where the steps begin to hide it.
  time_machine: fine('digMachine', MACHINE_AT.machine, { block: [0, 0], sort: -62, swirl: [64.2, 74.6, 14.2, 17.8, 93] }),
  // The way down on every floor (js/world/dig-play.js), from Scott's Gemini trapdoor.
  dig_hatch: fine('digTrapdoor', [0, 0, 102, 107], { block: [0, 0] }),
  // The way home from an era: the same doorway on its own.
  time_door: fine('digMachine', MACHINE_AT.doorway, { block: [0, 0], sort: -24, swirl: [20, 21.3, 14.2, 17.8, 39.5] }),
  hist_desk_book: fine('digHistory', HISTORY_AT.desk_book, { block: [2, 1] }),
  hist_desk_pot: fine('digHistory', HISTORY_AT.desk_pot, { block: [2, 1] }),
  hist_mummy: fine('digHistoryThings', HISTORY_THINGS_AT.mummy, { block: [2, 1] }),
  hist_skull: fine('digHistoryThings', HISTORY_THINGS_AT.skull, { block: [2, 1] }),
  hist_vase: fine('digHistoryThings', HISTORY_THINGS_AT.vase, { block: [2, 1] }),
  hist_knight: fine('digHistoryThings', HISTORY_THINGS_AT.knight, { block: [2, 1] }),
  hist_map: fine('digHistory', HISTORY_AT.map, { block: [0, 0], layer: 'wall' }),
  // The Old Geography Room. The globe is walked into, like the time machine, so the map says what it blocks.
  geo_globe: fine('digGeography', GEOGRAPHY_AT.globe, { block: [0, 0], sort: -62 }),
  ...Object.fromEntries(['desk_journal', 'desk_map', 'drawers', 'trunks'].map((n) => [`geo_${n}`, fine('digGeography', GEOGRAPHY_AT[n], { block: [2, 1] })])),
  geo_telescope: fine('digGeography', GEOGRAPHY_AT.telescope, { block: [2, 1] }),
  geo_hat_stand: fine('digGeography', GEOGRAPHY_AT.hat_stand, { block: [2, 1] }),
  ...Object.fromEntries(Object.entries(VICTORIAN_AT).map(([name, at]) => [`vic_${name}`, fine('digVictorian', at, { block: BLOCKS[name] || [0, 0] })])),
  ...Object.fromEntries(Object.entries(VICTORIAN_RELICS_AT).map(([name, at]) => [`vic_${name}`, fine('digVictorianRelics', at, { block: [0, 0] })])),
  // Drawn below.
  dig_museum: { sheet: 'digDrawn', sx: 0, sy: 144, w: 304, h: 48, block: [19, 1] },
  museum_lit: { sheet: 'digDrawn', sx: 48, sy: 192, w: 26, h: 29, block: [0, 0] },
  museum_gold: { sheet: 'digDrawn', sx: 80, sy: 192, w: 28, h: 34, block: [0, 0] },
  // The way up to the upper floor, its banisters (1 and 15 tiles long), and a long rug.
  dig_stairs_up: { sheet: 'digDrawn', sx: 0, sy: 192, w: 48, h: 64, block: [0, 0], layer: 'floor' },
  dig_rail_1: { sheet: 'digDrawn', sx: 48, sy: 240, w: 16, h: 14, block: [0, 0], sort: 3 },
  dig_rail_15: { sheet: 'digDrawn', sx: 64, sy: 240, w: 240, h: 14, block: [0, 0], sort: 3 },
  dig_runner_red: { sheet: 'digDrawn', sx: 112, sy: 192, w: 176, h: 28, block: [0, 0], layer: 'floor' },
  dig_runner_blue: { sheet: 'digDrawn', sx: 80, sy: 304, w: 176, h: 28, block: [0, 0], layer: 'floor' },
  geo_journal: { sheet: 'digDrawn', sx: 0, sy: 256, w: 304, h: 48, block: [19, 1] },
  geo_shop: { sheet: 'digDrawn', sx: 0, sy: 304, w: 80, h: 44, block: [5, 1] },
  dig_shop: { sheet: 'digDrawn', sx: 80, sy: 96, w: 80, h: 44, block: [5, 1] },
  dig_stairs: { sheet: 'digDrawn', sx: 160, sy: 96, w: 48, h: 32, block: [0, 0], layer: 'floor' },
  dig_window: { sheet: 'digDrawn', sx: 240, sy: 96, w: 16, h: 20, block: [0, 0], layer: 'wall' },
  dig_house_door: { sheet: 'digDrawn', sx: 256, sy: 96, w: 16, h: 27, block: [0, 0], layer: 'wall' },
  ...ROMAN_PROPS,
};

// A figure of each boss, to stand in its box in the museum (26 x 27 inside).
const BOX_TOP = 11; // where the inside of the boxes starts
for (const [era, { picture }] of Object.entries(BOSS_WORDS)) {
  const p = DIG_PROPS[picture];
  const k = Math.min(25 / p.sw, 25 / p.sh);
  DIG_PROPS[`museum_${era}`] = { ...p, w: Math.round(p.sw * k), h: Math.round(p.sh * k), block: [0, 0] };
}

// The figures on show in the museum: one box for each era, in order, lit once its boss is beaten.
// A box whose quiz has had full marks has a gold frame. beaten(era), gold(era): true or false. at: the museum's own tile.
export function museumFigures(beaten, gold, at) {
  // left, top: where a picture goes on the museum. The engine centres it on its tiles, so that is undone.
  const place = (name, left, top, sort) => {
    const { w, h } = DIG_PROPS[name];
    return { name, ...at, ox: left - Math.floor((Math.ceil(w / 16) * 16 - w) / 2), oy: top - (Math.ceil(h / 16) * 16 - h), sort: sort + (3 - Math.ceil(h / 16)) * 16 };
  };
  return ERAS.flatMap(({ id }, i) => {
    if (!BOSS_WORDS[id] || !beaten(id)) return [];
    const x = 4 + i * 30;
    const { w, h } = DIG_PROPS[`museum_${id}`];
    return [place('museum_lit', x, BOX_TOP, 1), place(`museum_${id}`, x + Math.round((26 - w) / 2), BOX_TOP + 27 - h, 2),
      ...(gold(id) ? [place('museum_gold', x - 1, BOX_TOP - 1, 3)] : [])];
  });
}

// Floors and walls, in tiles on the drawn sheet, the same as FLOORS and WALLS in sprites.js.
const floor = (col) => ({ sheet: 'digDrawn', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digDrawn', col, row: 4 });
export const DIG_FLOORS = { dig_boards: floor(0), dig_flags: floor(4), dig_cobbles: floor(8), dig_pine: floor(12), ...ROMAN_FLOORS };
export const DIG_WALLS = { geo_paper: { sheet: 'digDrawn', col: 16, row: 19 }, dig_panels: wall(0), dig_brick: wall(3), dig_plaster: wall(6), dig_stone: wall(9), ...ROMAN_WALLS };

let loading = null;
export function loadDigImages() {
  if (!loading) {
    loading = Promise.all(Object.entries(FILES).map(([key, src]) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve([key, img]);
      img.onerror = () => reject(new Error(`Could not load ${src}`));
      img.src = src;
    }))).then((pairs) => ({ ...Object.fromEntries(pairs), digDrawn: drawSheet(), digRoman: drawRomanSheet() }));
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
  c.width = 304;
  c.height = 352;
  const g = c.getContext('2d');
  // Each piece is drawn from its own 0, 0, and cannot spill over its neighbours.
  const piece = (x, y, w, h, draw, ...more) => {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    draw((colour, bx, by, bw, bh) => { g.fillStyle = colour; g.fillRect(bx, by, bw, bh); }, ...more);
    g.restore();
  };
  piece(0, 0, 64, 64, drawBoards, OLD_OAK, '#4a3429', 11);
  piece(64, 0, 64, 64, drawFlags);
  piece(128, 0, 64, 64, drawCobbles);
  piece(192, 0, 64, 64, drawBoards, PALE_PINE, '#7a5a3f', 29);
  piece(0, 64, 48, 32, drawPanels);
  piece(48, 64, 48, 32, drawBrick);
  piece(96, 64, 48, 32, drawPlaster);
  piece(144, 64, 48, 32, drawStone);
  piece(0, 144, 304, 48, drawMuseum);
  piece(48, 192, 26, 29, drawLit);
  piece(80, 192, 28, 34, drawGoldFrame);
  piece(0, 192, 48, 64, drawStairsUp);
  piece(48, 240, 16, 14, drawRail, 16);
  piece(64, 240, 240, 14, drawRail, 240);
  piece(112, 192, 176, 28, drawRunner, '#8e2f35', '#6f2229');
  piece(80, 304, 176, 28, drawRunner, '#2c5f7d', '#1f465e');
  piece(0, 256, 304, 48, drawJournal);
  piece(0, 304, 80, 44, drawGeoShop);
  piece(256, 304, 48, 32, drawPaper);
  piece(80, 96, 80, 44, drawShop);
  piece(160, 96, 48, 32, drawStairs);
  piece(240, 96, 16, 20, drawWindow);
  piece(256, 96, 16, 27, drawHouseDoor);
  return c;
}

// Old floorboards, 64 x 64, joining up on every side.
const OLD_OAK = [['#7d5d48', '#8b6a53', '#694c3a'], ['#76573f', '#84644a', '#624635'], ['#846450', '#92715b', '#705341']];
const PALE_PINE = [['#b08a62', '#bf9a70', '#997552'], ['#a8825b', '#b8926a', '#916d4b'], ['#b8936b', '#c6a37b', '#a07c58']];
function drawBoards(box, tones, gap, seed) {
  const roll = dice(seed);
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
        box(gap, x, y, 1, 7); // the join, with a nail each side
        box(gap, x + 2, y + 3, 1, 1);
        box(gap, x - 2, y + 3, 1, 1);
      }
    });
    box(gap, 0, y + 7, 64, 1);
  }
}

// Dark wooden panelling, two tiles tall; the middle column of three repeats, as in the pack.
function drawPanels(box) {
  for (let col = 0; col < 3; col++) {
    const x = col * 16;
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

// Worn flagstones, 64 x 64, joining up on every side.
function drawFlags(box) {
  const roll = dice(7);
  const tones = [['#958c88', '#a59c97', '#837a78'], ['#8d8583', '#9d9592', '#7b7373'], ['#9d938c', '#ada39b', '#8a807b']];
  box('#655d62', 0, 0, 64, 64);
  [[0, [22, 18, 24]], [16, [16, 26, 22]], [32, [26, 20, 18]], [48, [18, 24, 22]]].forEach(([y, widths], r) => {
    let x = r * 7;
    for (const w of widths) {
      const [mid, light, dark] = tones[Math.floor(roll() * 3)];
      const specks = Array.from({ length: 4 }, () => [2 + Math.floor(roll() * (w - 5)), 3 + Math.floor(roll() * 9), roll() < 0.5 ? light : dark]);
      for (const wrap of [0, -64]) { // the part past the right edge comes in on the left
        box(mid, x + wrap, y, w - 1, 15);
        box(light, x + wrap, y, w - 1, 1);
        box(light, x + wrap, y, 1, 15);
        box(dark, x + wrap, y + 14, w - 1, 1);
        box(dark, x + wrap + w - 2, y, 1, 15);
        for (const [sx, sy, tone] of specks) box(tone, x + wrap + sx, y + sy, 2, 1);
      }
      x += w;
    }
  });
}

// An old brick wall, two tiles tall; the middle column of three repeats, as in the pack.
function drawBrick(box) {
  const tones = ['#8a4b41', '#7d433b', '#955348', '#753e38'];
  const roll = dice(23);
  box('#4a2d31', 0, 0, 48, 32);
  const rows = Array.from({ length: 6 }, () => [tones[Math.floor(roll() * 4)], tones[Math.floor(roll() * 4)]]);
  for (let col = 0; col < 3; col++) {
    const x = col * 16;
    rows.forEach(([a, b], r) => {
      const y = 5 + r * 4;
      if (r % 2) { box(a, x, y, 7, 3); box(b, x + 8, y, 7, 3); } else { box(a, x, y, 3, 3); box(b, x + 4, y, 7, 3); box(a, x + 12, y, 4, 3); }
    });
    box('#6e4a30', x, 0, 16, 4); // a beam along the top
    box('#8a6040', x, 0, 16, 1);
    box(LINE, x, 4, 16, 1);
    box('#5a5058', x, 29, 16, 3); // a stone skirting
    box('#746973', x, 29, 16, 1);
  }
}

// The museum: ten boxes in one row, one for each era's boss, newest to oldest like a timeline.
function drawMuseum(box) {
  box(LINE, 0, 0, 304, 48);
  box('#8a5a34', 1, 1, 302, 46);
  box('#b07a48', 1, 1, 302, 2);
  box('#6b4327', 1, 8, 302, 1);
  box('#6b4327', 1, 45, 302, 2);
  for (let i = 0; i < 10; i++) {
    const x = 3 + i * 30;
    box(LINE, x, BOX_TOP - 1, 28, 31);
    box('#3d2a2c', x + 1, BOX_TOP, 26, 29);
    box('#533a37', x + 1, BOX_TOP + 26, 26, 3);
    box('#e2b653', x + 7, 42, 14, 2); // a brass name plate
    box('#fbe08c', x + 7, 42, 14, 1);
  }
  for (const x of [0, 301]) for (const y of [0, 45]) box('#c9973a', x, y, 3, 3);
}

// Geography's journal: the same cupboard, with a pin and a faint space for a photo in each box.
function drawJournal(box) {
  drawMuseum(box);
  for (let i = 0; i < 10; i++) {
    const x = 4 + i * 30;
    box('#5e4745', x + 3, BOX_TOP + 5, 20, 18);
    box('#47322f', x + 4, BOX_TOP + 6, 18, 13);
    box('#8f7a6b', x + 12, BOX_TOP + 3, 2, 3);
  }
}

// Green striped paper above dark wood panels, two tiles tall; the middle column of three repeats.
function drawPaper(box) {
  for (let col = 0; col < 3; col++) {
    const x = col * 16;
    box('#2f5a45', x, 0, 16, 32);
    for (const s of [0, 8]) { box('#376850', x + s, 5, 4, 14); box('#28503d', x + s + 6, 5, 1, 14); }
    box('#5d3b2b', x, 0, 16, 4);
    box('#a5764f', x, 0, 16, 1);
    box(LINE, x, 4, 16, 1);
    box('#94683f', x, 19, 16, 2);
    box('#b5834f', x, 19, 16, 1);
    box('#3f271f', x, 21, 16, 1);
    box('#5a3829', x, 22, 16, 7);
    box('#6b4632', x + 2, 23, 12, 5);
    box('#4a2e24', x + 2, 23, 12, 1);
    box('#4a2e24', x, 29, 16, 3);
    box('#7a523b', x, 29, 16, 1);
  }
}

// Geography's shop: boots, a water bottle, a camera and binoculars on the board. A stand-in until both
// shops are redesigned.
function drawGeoShop(box) {
  drawShop(box);
  box('#2c4f6b', 3, 1, 74, 24);
  box('#3d6786', 3, 1, 74, 1);
  box('#4a2e1c', 8, 9, 5, 9); box('#6b4327', 9, 9, 3, 8); box('#4a2e1c', 8, 16, 9, 4); box('#6b4327', 9, 16, 7, 2);
  box(LINE, 24, 5, 8, 15); box('#5fa35a', 25, 8, 6, 11); box('#86c27c', 25, 8, 2, 11); box('#e2b653', 26, 6, 4, 2);
  box(LINE, 38, 6, 12, 12); box('#8f9aa8', 39, 7, 10, 10); box('#24344a', 41, 9, 6, 6); box('#8fd0ee', 42, 10, 2, 2);
  box(LINE, 55, 4, 7, 12); box(LINE, 63, 4, 7, 12); box('#6b4327', 56, 5, 5, 10); box('#6b4327', 64, 5, 5, 10);
  box('#e2b653', 56, 12, 5, 3); box('#e2b653', 64, 12, 5, 3); box(LINE, 61, 7, 3, 3);
  // The till and coins again, in front of the board.
  box(LINE, 60, 19, 12, 9); box('#c9973a', 61, 20, 10, 7); box('#f3d06b', 61, 20, 10, 1); box('#fffdf2', 63, 22, 6, 2);
  box(LINE, 8, 21, 8, 7); box('#9c6b3f', 9, 22, 6, 5); box('#f3d06b', 10, 23, 3, 2);
}

// The light in a box with a figure in it.
function drawLit(box) {
  box('#e8c67e', 0, 0, 26, 29);
  box('#f8e2a6', 4, 0, 18, 26);
  box('#fff3cc', 8, 0, 10, 21);
  box('#a9794c', 0, 26, 26, 3);
}

// A gold frame round a box (28 x 31), with its name plate, for full marks in the era's quiz.
function drawGoldFrame(box) {
  for (const [x, y, w, h] of [[0, 0, 28, 3], [0, 28, 28, 3], [0, 0, 3, 31], [25, 0, 3, 31]]) box('#f2b632', x, y, w, h);
  box('#ffe9a6', 0, 0, 28, 1);
  box('#ffe9a6', 0, 0, 1, 31);
  box('#a86f0c', 1, 30, 27, 1);
  box('#a86f0c', 27, 1, 1, 30);
  for (const [x, y] of [[0, 0], [25, 0], [0, 28], [25, 28]]) box('#fffdf2', x, y, 3, 3);
  box('#fbe08c', 7, 32, 14, 2);
}

// Wooden stairs up to the higher floor, lighter towards the bottom.
function drawStairsUp(box) {
  box(LINE, 0, 0, 48, 64);
  ['#6b4530', '#744b34', '#7d5233', '#865938', '#8f603d', '#996843', '#a37049', '#ad784e', '#b88255', '#c38c5d'].forEach((tone, i) => {
    const y = 1 + Math.floor(i * 6.3);
    box(tone, 5, y, 38, 6);
    box('#dcab7b', 5, y, 38, 1);
    box('#4d3020', 5, y + 5, 38, 1);
  });
  for (const x of [1, 43]) { box('#c9973a', x, 0, 4, 64); box('#f3d06b', x, 0, 1, 64); box('#8a6426', x + 3, 0, 1, 64); }
}

// A banister along the edge of the higher floor, with brass topped posts.
function drawRail(box, w) {
  box(LINE, 0, 0, w, 5);
  box('#8a5a34', 0, 1, w, 3);
  box('#b98050', 0, 1, w, 1);
  box(LINE, 0, 11, w, 3);
  box('#6b4327', 0, 12, w, 1);
  for (let x = 2; x < w - 2; x += 6) { box(LINE, x, 5, 3, 6); box('#a06a3e', x + 1, 5, 1, 6); }
  for (const x of w > 32 ? [0, w - 5] : [w / 2 - 3]) {
    box(LINE, x, 0, 5, 14);
    box('#e2b653', x + 1, 1, 3, 3);
    box('#fbe08c', x + 1, 1, 2, 1);
    box('#8a5a34', x + 1, 4, 3, 9);
  }
}

// A long rug with a gold edge, 176 x 28.
function drawRunner(box, mid, dark) {
  box('#c9973a', 0, 0, 176, 28);
  box(dark, 2, 2, 172, 24);
  box('#e2b653', 5, 5, 166, 18);
  box(mid, 6, 6, 164, 16);
  for (let x = 16; x < 166; x += 14) { box('#e2b653', x, 12, 4, 4); box(dark, x + 1, 13, 2, 2); }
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

// Rounded cobbles, 64 x 64, joining up on every side.
function drawCobbles(box) {
  const roll = dice(5);
  const tones = [['#8b8690', '#a19ca6', '#716c77'], ['#807b86', '#96919b', '#68636f'], ['#948e94', '#aaa4a9', '#7a747b'], ['#86808a', '#9c969f', '#6d6872']];
  box('#57525e', 0, 0, 64, 64);
  for (let r = 0; r < 8; r++) {
    for (let n = 0; n < 8; n++) {
      const [mid, light, dark] = tones[Math.floor(roll() * 4)];
      const y = r * 8;
      for (const wrap of [0, -64]) {
        const x = n * 8 + (r % 2 ? 4 : 0) + wrap;
        box(mid, x + 1, y, 5, 7);
        box(mid, x, y + 1, 7, 5);
        box(light, x + 1, y, 5, 1);
        box(light, x, y + 1, 1, 3);
        box(dark, x + 1, y + 6, 5, 1);
        box(dark, x + 6, y + 3, 1, 3);
      }
    }
  }
}

// A Victorian schoolroom wall: cream plaster above, green paint below. Two tiles tall, like the rest.
function drawPlaster(box) {
  for (let col = 0; col < 3; col++) {
    const x = col * 16;
    box('#e6d9b8', x, 0, 16, 32);
    box('#7a4d2c', x, 0, 16, 4);
    box('#9a673e', x, 0, 16, 1);
    box(LINE, x, 4, 16, 1);
    box('#d9caa4', x + 3, 9, 2, 1);
    box('#d9caa4', x + 11, 14, 2, 1);
    box('#2f4a3f', x, 18, 16, 1);
    box('#4f7a66', x, 19, 16, 10);
    box('#5f8d77', x, 19, 16, 1);
    box('#446c5a', x + 15, 20, 1, 9);
    box('#5a3a26', x, 29, 16, 3);
    box('#7a4d2c', x, 29, 16, 1);
  }
}

// A cellar's rough stone wall, two tiles tall.
function drawStone(box) {
  for (let col = 0; col < 3; col++) {
    const x = col * 16;
    box('#46414d', x, 0, 16, 32);
    box('#5f5966', x, 0, 16, 3);
    box('#746e7b', x, 0, 16, 1);
    [[4, 0, 9, '#6f6975'], [4, 10, 5, '#7b747f'], [11, 0, 4, '#7b747f'], [11, 5, 10, '#68626e'], [18, 0, 7, '#68626e'], [18, 8, 7, '#756e7a'], [25, 0, 3, '#756e7a'], [25, 4, 11, '#6f6975']]
      .forEach(([y, sx, w, tone]) => { box(tone, x + sx, y, w, 6); box('#8b8490', x + sx, y, w, 1); box('#57515d', x + sx, y + 5, w, 1); });
    box('#3a3540', x, 31, 16, 1);
  }
}

// A lit sash window, and a front door with a knocker.
function drawWindow(box) {
  box('#e6dcc6', 0, 0, 16, 20);
  box(LINE, 1, 1, 14, 16);
  box('#f7c65c', 2, 2, 12, 14);
  box('#ffe39a', 2, 2, 12, 5);
  box('#e6dcc6', 7, 2, 2, 14);
  box('#e6dcc6', 2, 8, 12, 2);
  box('#b9ab90', 0, 18, 16, 2);
}
function drawHouseDoor(box) {
  box('#e6dcc6', 0, 0, 16, 27);
  box(LINE, 2, 2, 12, 25);
  box('#ffe39a', 3, 3, 10, 3);
  box('#2f5a7a', 3, 7, 10, 20);
  box('#3f7398', 3, 7, 10, 1);
  for (const [x, y, h] of [[4, 9, 6], [9, 9, 6], [4, 17, 8], [9, 17, 8]]) { box('#24475f', x, y, 3, h); box('#3f7398', x, y + h - 1, 3, 1); }
  box('#f3d06b', 7, 12, 2, 2);
  box('#f3d06b', 11, 17, 1, 2);
}
