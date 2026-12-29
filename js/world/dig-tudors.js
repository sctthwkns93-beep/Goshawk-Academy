// The Tudor level of the Time Machine, drawn in code: floors, walls and the pieces built into them.
// Everything that stands in a room is one of Scott's Gemini pictures (baked by tools/bake-tudors.py).
import { TUDOR_AT } from './dig-tudor-atlas.js';

const LINE = '#2b2230';
const W = 192;
const H = 160;

const floor = (col) => ({ sheet: 'digTudor', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digTudor', col, row: 4 });
export const TUDOR_FLOORS = { tud_flags: floor(0), tud_stones: floor(4), tud_deck: floor(8) };
export const TUDOR_WALLS = { tud_hall: wall(0), tud_timber: wall(3), tud_sea: wall(6) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  tud_window: [0, 96, 16, 32, 0, 0, 'wall'],
  tud_tapestry: [16, 96, 32, 32, 0, 0, 'wall'],
  tud_rose: [48, 96, 16, 32, 0, 0, 'wall'],
  tud_pans: [64, 96, 32, 32, 0, 0, 'wall'],
  tud_herbs: [96, 96, 16, 32, 0, 0, 'wall'],
  tud_flag: [112, 96, 16, 32, 0, 0, 'wall'],
  tud_lantern: [128, 96, 16, 32, 0, 0, 'wall'],
  tud_ropes: [144, 96, 16, 32, 0, 0, 'wall'],
  tud_grating: [160, 96, 32, 32, 0, 0, 'floor'],
  tud_rug: [0, 128, 64, 32, 0, 0, 'floor'],
};
// Scott's pictures: how many tiles the foot of each is wide, and how deep (0: can be walked over). One
// a little wider than its foot hangs over evenly on both sides (foot, see dig-rooms.js).
const FEET = { barrel: [1, 1], sack: [1, 1], stool: [1, 1], feast: [3, 1], throne: [2, 1], candles: [1, 1], hearth: [3, 1], worktop: [3, 1], oven: [3, 1],
  mast: [2, 1], cannon: [2, 1], shot: [2, 1], wheel: [2, 1], anchor: [2, 1], rail: [3, 1], chest: [2, 1], chest_open: [2, 1] };
const FINE = 3; // picture pixels to one game pixel
export const TUDOR_PROPS = {
  ...Object.fromEntries(Object.entries(BUILT_IN)
    .map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digTudor', sx, sy, w, h, block: [bw, bh], layer }])),
  ...Object.fromEntries(Object.entries(TUDOR_AT).map(([name, [sx, sy, sw, sh]]) => [`tud_${name}`,
    { sheet: 'digTudors', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: FEET[name] || [0, 0], ...(FEET[name] && { foot: FEET[name][0] }) }])),
};

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawTudorSheet() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const piece = (x, y, w, h, draw) => {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    draw((colour, bx, by, bw = 1, bh = 1) => { g.fillStyle = colour; g.fillRect(bx, by, bw, bh); });
    g.restore();
  };
  [drawFlags, drawStones, drawDeck].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawHall, drawTimber, drawSea].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { tud_window: drawWindow, tud_tapestry: drawTapestry, tud_rose: drawRose, tud_pans: drawPans, tud_herbs: drawHerbs,
    tud_flag: drawFlag, tud_lantern: drawLantern, tud_ropes: drawRopes, tud_grating: drawGrating, tud_rug: drawRug };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name]; piece(x, y, w, h, draw); }
  return c;
}

// ---------- Floors, 64 x 64, joining up on every side ----------

// The great hall: big pale stone squares with a small dark diamond where the corners meet.
function drawFlags(box) {
  const roll = dice(29);
  for (let r = 0; r < 2; r++) {
    for (let n = 0; n < 2; n++) {
      const x = n * 32; const y = r * 32;
      const [mid, light, dark] = (n + r) % 2 ? ['#d9cdb2', '#e5dbc4', '#bcae90'] : ['#cfc2a5', '#dcd0b6', '#b3a485'];
      box(dark, x, y, 32, 32); box(mid, x, y, 31, 31); box(light, x, y, 31, 1); box(light, x, y, 1, 31);
      for (let i = 0; i < 12; i++) box(roll() < 0.5 ? light : dark, x + 4 + Math.floor(roll() * 23), y + 4 + Math.floor(roll() * 23), 1 + Math.floor(roll() * 3), 1);
    }
  }
  for (const cx of [0, 32, 64]) for (const cy of [0, 32, 64]) {
    for (let d = -5; d <= 5; d++) { const w = 5 - Math.abs(d); box('#4f5560', cx - w, cy + d, w * 2, 1); if (w > 1) box('#666d79', cx - w + 1, cy + d, w, 1); }
  }
}

// The kitchen: worn grey stones of different lengths, with wisps of straw.
function drawStones(box) {
  const roll = dice(53);
  box('#8f8b83', 0, 0, 64, 64);
  [[0, 20, 38], [10, 34, 52], [0, 16, 44], [8, 28, 50]].forEach((cuts, r) => {
    cuts.forEach((from, i) => {
      const to = cuts[i + 1] || 64 + cuts[0];
      const [mid, light] = [['#b9b4a8', '#cbc6ba'], ['#aeaa9f', '#c1bdb1'], ['#c2bcae', '#d2cdc0']][Math.floor(roll() * 3)];
      for (const wrap of [0, -64]) {
        box(mid, from + wrap, r * 16, to - from - 1, 15);
        box(light, from + wrap, r * 16, to - from - 1, 1);
        box(light, from + wrap, r * 16, 1, 14);
      }
      for (let k = 0; k < 4; k++) box(light, (from + 3 + Math.floor(roll() * (to - from - 8))) % 64, r * 16 + 3 + Math.floor(roll() * 10), 2, 1);
    });
  });
  for (let i = 0; i < 12; i++) box(roll() < 0.5 ? '#d9b860' : '#c4a049', Math.floor(roll() * 58), Math.floor(roll() * 62), 3 + Math.floor(roll() * 3), 1);
}

// The ship: scrubbed pale oak planks with dark tar between them.
function drawDeck(box) {
  const roll = dice(71);
  for (let r = 0; r < 8; r++) {
    const [mid, light, dark] = [['#d8b98a', '#e4c99e', '#c3a271'], ['#cfae7e', '#dcbf92', '#b99766'], ['#dcc094', '#e8d0a9', '#c7a97a']][(r * 2 + (r > 3 ? 1 : 0)) % 3];
    const y = r * 8;
    box(mid, 0, y, 64, 8);
    box(light, 0, y, 64, 1);
    for (let i = 0; i < 5; i++) box(dark, Math.floor(roll() * 54), y + 2 + Math.floor(roll() * 4), 4 + Math.floor(roll() * 6), 1); // the grain
    box('#7d6242', 0, y + 7, 64, 1);
    const joint = [10, 42, 26, 58, 2, 34, 18, 50][r];
    box('#7d6242', joint, y, 1, 7);
    for (const x of [joint - 3, joint + 3]) box('#8d6f4b', (x + 64) % 64, y + 3, 1, 2); // wooden pegs
  }
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The great hall: green cloth hangings over carved oak panels.
function drawHall(box) {
  box('#2f6a4c', 0, 0, 16, 32);
  box('#8a5a32', 0, 0, 16, 4); // an oak beam
  box('#b07a46', 0, 0, 16, 1);
  box(LINE, 0, 4, 16, 1);
  box('#255a40', 0, 5, 16, 1);
  for (const [x, y] of [[4, 9], [12, 14]]) { // a small gold sprig
    box('#d5b054', x, y - 1); box('#d5b054', x - 1, y, 3, 1); box('#d5b054', x, y + 1, 1, 2);
    box('#3b7d5b', x - 2, y + 2, 2, 1); box('#3b7d5b', x + 1, y + 2, 2, 1);
  }
  box('#d5b054', 0, 17, 16, 1);
  box('#6b4224', 0, 18, 16, 14);
  box('#9a683b', 0, 18, 16, 1);
  box('#845530', 1, 20, 14, 9);
  for (const x of [3, 6, 9, 12]) { box('#9a683b', x, 21, 1, 7); box('#6b4224', x + 1, 21, 1, 7); } // folds, like cloth
  box('#4f2f1a', 0, 29, 16, 3);
  box('#845530', 0, 29, 16, 1);
}

// The kitchen: whitewashed plaster between dark oak timbers.
function drawTimber(box) {
  box('#efe6d2', 0, 0, 16, 32);
  box('#5a3b25', 0, 0, 16, 4);
  box('#7b5434', 0, 0, 16, 1);
  box(LINE, 0, 4, 16, 1);
  box('#dccfb4', 0, 5, 16, 1);
  box('#dccfb4', 4, 10, 4, 1); box('#dccfb4', 9, 15, 5, 1); box('#fbf5e6', 10, 9, 3, 1);
  box('#5a3b25', 0, 19, 16, 4); // a beam across
  box('#7b5434', 0, 19, 16, 1);
  box('#3f2817', 0, 22, 16, 1);
  box('#3f2817', 2, 20); box('#3f2817', 13, 20);
  box('#dccfb4', 0, 23, 16, 1);
  box('#8f8b83', 0, 28, 16, 4);
  box('#b9b4a8', 0, 28, 16, 1);
  box('#6f6b64', 7, 28, 1, 4);
}

// The ship: open sky and sea beyond her wooden side.
function drawSea(box) {
  box('#a9d9ee', 0, 0, 16, 32);
  box('#c4e7f4', 0, 5, 16, 5);
  box('#ffffff', 2, 3, 7, 2); box('#ffffff', 4, 2, 4, 1); // a little cloud
  box('#3d86a8', 0, 11, 16, 7);
  box('#5aa3c0', 0, 11, 16, 1);
  box('#8fcbdc', 2, 13, 4, 1); box('#8fcbdc', 10, 15, 4, 1);
  box(LINE, 0, 17, 16, 1);
  box('#a8703f', 0, 18, 16, 2); // the top of her side
  box('#c98f58', 0, 18, 16, 1);
  box('#8a5832', 0, 20, 16, 9);
  box('#6b4224', 0, 20, 16, 1); box('#6b4224', 0, 24, 16, 1); box('#9d683c', 0, 21, 16, 1); box('#9d683c', 0, 25, 16, 1);
  box('#6b4224', 7, 20, 2, 9); box('#9d683c', 7, 20, 1, 9);
  box('#4f2f1a', 0, 29, 16, 3);
  box('#7a4c2b', 0, 29, 16, 1);
}

// ---------- Built into the walls and floors ----------

// A window of little diamond panes in a stone frame.
function drawWindow(box) {
  box('#8f8672', 1, 5, 14, 14); box('#cfc5ab', 1, 5, 14, 1); box('#b8ad93', 2, 6, 12, 12);
  box(LINE, 3, 7, 10, 10); box('#a9d8e8', 4, 8, 8, 8); box('#d8f0f5', 4, 12, 8, 4);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 4 === 0 || (x - y + 8) % 4 === 0) box('#56616d', 4 + x, 8 + y);
  box('#e6ddc6', 0, 18, 16, 1); box('#8f8672', 0, 19, 16, 1);
}

// A tapestry: a white hart under a tree.
const HART = ['....gg..................', '..gggggg.......w.w......', '.gggGgggg......www......', '.ggggggGg......ww.......', '..gGgggg..wwwwwww.......', '....tt....wwwwwww....r..', '....tt....w.w.w.w...rgr.', '.r..tt....w.w.w.w....g..', 'GGGGGGGGGGGGGGGGGGGGGGGG'];
function drawTapestry(box) {
  const K = { g: '#6fa05a', G: '#4d7f49', w: '#f6efdd', t: '#8a5832', r: '#d8573f' };
  box('#8a6426', 0, 5, 32, 2); box('#e2b653', 0, 5, 32, 1); // its pole
  box('#7c241f', 1, 7, 30, 16); box('#b13a2f', 2, 7, 28, 15); box('#e2b653', 3, 8, 26, 13); box('#2f4a6b', 4, 9, 24, 11);
  HART.forEach((row, y) => [...row].forEach((ch, x) => { if (K[ch]) box(K[ch], 4 + x, 11 + y); }));
  for (let x = 1; x < 31; x += 2) box('#e2b653', x, 23, 1, 2);
}

// The Tudor rose, red outside and white inside, on a shield.
function drawRose(box) {
  box(LINE, 1, 5, 14, 11); box(LINE, 2, 16, 12, 2); box(LINE, 4, 18, 8, 2); box(LINE, 6, 20, 4, 1);
  box('#e2b653', 2, 6, 12, 10); box('#e2b653', 3, 16, 10, 1); box('#e2b653', 5, 17, 6, 2);
  box('#f3e2b0', 2, 6, 12, 1);
  box('#c23a30', 6, 7, 4, 10); box('#c23a30', 3, 10, 10, 4); box('#c23a30', 4, 8, 8, 8);
  box('#fbf5e6', 6, 10, 4, 4); box('#fbf5e6', 7, 9, 2, 6); box('#fbf5e6', 5, 11, 6, 2);
  box('#e2a23a', 7, 11, 2, 2);
  for (const [x, y] of [[4, 8], [11, 8], [4, 15], [11, 15]]) box('#4d7f49', x, y);
}

// Copper pans hanging from a rail.
function drawPans(box) {
  box('#3a3540', 1, 7, 30, 2); box('#6b6672', 1, 7, 30, 1);
  [[3, 6, '#c8743c', '#ec9f63'], [12, 8, '#b9803c', '#e2b36a'], [23, 6, '#c8743c', '#ec9f63']].forEach(([x, w, mid, light]) => {
    box('#3a3540', x + w / 2 - 1, 9, 2, 3);
    box(LINE, x - 1, 11, w + 2, 7); box(LINE, x, 18, w, 1);
    box(mid, x, 12, w, 6); box(light, x, 12, 2, 4); box('#8b4a22', x + w - 1, 12, 1, 6);
  });
}

// Garlic and herbs, hung up to dry.
function drawHerbs(box) {
  box('#7b5434', 1, 6, 14, 1);
  for (const [x, g1, g2] of [[2, '#5f9450', '#86b86d'], [11, '#6b8f3f', '#94b55c']]) { box('#a5824e', x + 1, 7, 1, 2); box(g1, x, 9, 3, 7); box(g2, x, 10, 1, 4); box(g1, x - 1, 12, 5, 3); box(g2, x + 2, 13); }
  box('#a5824e', 7, 7, 1, 10);
  for (const y of [9, 12, 15]) { box('#8d7f68', 5, y, 5, 3); box('#fbf5e6', 6, y, 3, 2); }
}

// The flag of Saint George, on a short staff.
function drawFlag(box) {
  box('#5a3b25', 2, 1, 2, 18); box('#8a5a32', 2, 1, 1, 18); box('#e2b653', 1, 0, 4, 2);
  box(LINE, 4, 3, 12, 11); box('#f6f3ea', 4, 4, 11, 9); box('#d5d2ca', 10, 4, 1, 9);
  box('#c8362c', 8, 4, 2, 9); box('#c8362c', 4, 7, 11, 3);
}

// A ship's lantern, lit.
function drawLantern(box) {
  box('#4a3423', 7, 1, 2, 5); box(LINE, 4, 5, 8, 2); box('#b9803c', 5, 5, 6, 1);
  box(LINE, 3, 7, 10, 11); box('#ffd98a', 4, 8, 8, 8); box('#fff3c4', 6, 9, 4, 6); box('#f08a35', 7, 11, 2, 4);
  for (const x of [5, 10]) box('#8a6426', x, 8, 1, 8);
  box('#b9803c', 4, 16, 8, 1);
}

// Rope ladders going up to the sails.
function drawRopes(box) {
  for (let y = 0; y < 19; y++) { const i = Math.round((18 - y) * 0.28); for (const x of [1 + i, 14 - i]) { box('#6b4a2a', x, y); box('#c9a46a', x + (x < 8 ? 1 : -1), y); } if (y % 4 === 2) box('#a5824e', 2 + i, y, 12 - i * 2, 1); }
}

// A wooden grating over the hold. It can be walked on.
function drawGrating(box) {
  box('#6b4224', 0, 0, 32, 32); box('#a8703f', 1, 1, 30, 30); box('#c98f58', 1, 1, 30, 1); box(LINE, 4, 4, 24, 24);
  for (let n = 0; n < 4; n++) { box('#8a5832', 4, 7 + n * 6, 24, 3); box('#b57d49', 4, 7 + n * 6, 24, 1); }
  for (let n = 0; n < 4; n++) { box('#8a5832', 7 + n * 6, 4, 3, 24); box('#b57d49', 7 + n * 6, 4, 1, 24); }
}

// A red rug with a gold border, for the great hall.
function drawRug(box) {
  for (let y = 3; y < 29; y += 2) { box('#e2cf9e', 0, y, 2, 1); box('#e2cf9e', 62, y, 2, 1); }
  box('#7c241f', 2, 2, 60, 28); box('#b13a2f', 3, 3, 58, 26); box('#e2b653', 5, 5, 54, 22); box('#9c3128', 6, 6, 52, 20);
  for (const cx of [16, 32, 48]) for (let d = -6; d <= 6; d++) { const w = 6 - Math.abs(d); box('#e2b653', cx - w, 16 + d, w * 2, 1); if (w > 1) box('#2f6a4c', cx - w + 1, 16 + d, w * 2 - 2, 1); if (w > 4) box('#fbf5e6', cx - 1, 16 + d, 2, 1); }
}
