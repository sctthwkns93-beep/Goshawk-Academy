// The Viking level of the Time Machine, drawn in code: floors, walls and the pieces built into them.
// Everything that stands in a room is one of Scott's Gemini pictures (baked by tools/bake-vikings.py).
import { VIKING_AT } from './dig-viking-atlas.js';

const LINE = '#2b2230';
const W = 256;
const H = 160;

const floor = (col) => ({ sheet: 'digViking', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digViking', col, row: 4 });
export const VIKING_FLOORS = { vik_earth: floor(0), vik_boards: floor(4), vik_shingle: floor(8), vik_shallows: floor(12) };
export const VIKING_WALLS = { vik_logs: wall(0), vik_wattle: wall(3), vik_fjord: wall(6) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  vik_hanging: [0, 96, 32, 32, 0, 0, 'wall'],
  vik_shields: [32, 96, 32, 32, 0, 0, 'wall'],
  vik_torch: [64, 96, 16, 32, 0, 0, 'wall'],
  vik_furs: [80, 96, 16, 32, 0, 0, 'wall'],
  vik_door: [96, 96, 16, 32, 0, 0, 'wall'],
  vik_wares: [112, 96, 32, 32, 0, 0, 'wall'],
  vik_wool: [144, 96, 16, 32, 0, 0, 'wall'],
  vik_ship: [160, 96, 32, 32, 0, 0, 'wall'],
  vik_net: [192, 96, 32, 32, 0, 0, 'wall'],
  vik_banner: [224, 96, 16, 32, 0, 0, 'wall'],
  vik_mat: [0, 128, 64, 32, 0, 0, 'floor'],
  vik_puddle: [64, 128, 32, 32, 0, 0, 'floor'],
  vik_weed: [96, 128, 32, 32, 0, 0, 'floor'],
};
// Scott's pictures: how many tiles the foot of each is wide, and how deep (0: can be walked over). One
// a little wider than its foot hangs over evenly on both sides (foot, see dig-rooms.js).
const FEET = { logs: [2, 1], rack: [2, 1], rope: [1, 1], hearth: [3, 1], bench: [3, 1], loom: [2, 1], stall: [3, 1], cart: [2, 1], post: [1, 1],
  boat: [3, 1], oars: [2, 1], worktop: [3, 1], chest: [2, 1], chest_open: [2, 1] };
const FINE = 3; // picture pixels to one game pixel
export const VIKING_PROPS = {
  ...Object.fromEntries(Object.entries(BUILT_IN)
    .map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digViking', sx, sy, w, h, block: [bw, bh], layer }])),
  ...Object.fromEntries(Object.entries(VIKING_AT).map(([name, [sx, sy, sw, sh]]) => [`vik_${name}`,
    { sheet: 'digVikings', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: FEET[name] || [0, 0], ...(FEET[name] && { foot: FEET[name][0] }) }])),
};

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawVikingSheet() {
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
  [drawEarth, drawBoards, drawShingle, drawShallows].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawLogs, drawWattle, drawFjord].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { vik_hanging: drawHanging, vik_shields: drawShields, vik_torch: drawTorch, vik_furs: drawFurs, vik_door: drawDoor, vik_wares: drawWares,
    vik_wool: drawWool, vik_ship: drawShip, vik_net: drawNet, vik_banner: drawBanner, vik_mat: drawMat, vik_puddle: drawPuddle, vik_weed: drawWeed };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name]; piece(x, y, w, h, draw); }
  return c;
}

// ---------- Floors, 64 x 64, joining up on every side ----------
// A mark that carries on at the far side when it runs off the edge.
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };

// The longhouse: trodden earth strewn with dry rushes.
function drawEarth(box) {
  const roll = dice(37);
  const mark = wrapped(box);
  box('#b89468', 0, 0, 64, 64);
  for (let i = 0; i < 26; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 5 + Math.floor(roll() * 9); const c = roll() < 0.5 ? '#c2a077' : '#ad895e'; mark(c, x, y, w, 2); mark(c, x + 1, y + 2, w - 3, 1); }
  for (let i = 0; i < 34; i++) {
    const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const long = 3 + Math.floor(roll() * 4); const c = ['#d9be82', '#cba965', '#e3cd98'][Math.floor(roll() * 3)];
    if (roll() < 0.55) mark(c, x, y, long, 1); else for (let k = 0; k < long; k++) mark(c, x + k, y + (k >> 1), 1, 1);
  }
}

// The market: a street of split logs laid side by side, as at Jorvik.
function drawBoards(box) {
  const roll = dice(61);
  for (let r = 0; r < 8; r++) {
    const [mid, light, dark] = [['#bda483', '#cdb696', '#a68d6d'], ['#b39a7a', '#c4ac8c', '#9c8364'], ['#c6ae8d', '#d5c0a1', '#ae9675']][(r * 2 + (r > 3 ? 1 : 0)) % 3];
    const y = r * 8;
    box(mid, 0, y, 64, 8); box(light, 0, y + 1, 64, 1); box(dark, 0, y + 6, 64, 1); box('#6f5a44', 0, y + 7, 64, 1);
    for (let i = 0; i < 4; i++) box(dark, Math.floor(roll() * 54), y + 3 + Math.floor(roll() * 2), 4 + Math.floor(roll() * 6), 1);
    const joint = [22, 54, 6, 38, 14, 46, 30, 60][r];
    box('#6f5a44', joint, y, 1, 7);
    if (r % 3 === 1) { box(dark, (joint + 24) % 60, y + 3, 3, 2); box('#8a7156', (joint + 25) % 60, y + 3); } // a knot
  }
}

// The boatyard: pale sand and small round pebbles.
function drawShingle(box) {
  const roll = dice(83);
  const mark = wrapped(box);
  box('#d8c9a6', 0, 0, 64, 64);
  for (let i = 0; i < 40; i++) mark(roll() < 0.5 ? '#e3d6b7' : '#cbbb96', Math.floor(roll() * 64), Math.floor(roll() * 64), 2 + Math.floor(roll() * 5), 1);
  for (let i = 0; i < 34; i++) {
    const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 3 + Math.floor(roll() * 3);
    const [mid, light] = [['#aaa9a4', '#c6c5bf'], ['#b9a58a', '#d0bfa5'], ['#959ba3', '#b2b8bf']][Math.floor(roll() * 3)];
    mark('#a8976f', x, y + 2, w, 1); mark(mid, x, y, w, 2); mark(light, x, y, w - 1, 1);
  }
}

// The Dragon Prow's bay: clear shallow water with sand showing through.
function drawShallows(box) {
  const roll = dice(97);
  const mark = wrapped(box);
  box('#7cc3cc', 0, 0, 64, 64);
  for (let i = 0; i < 18; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 8 + Math.floor(roll() * 14); const c = roll() < 0.5 ? '#8accd2' : '#70b8c4'; mark(c, x, y, w, 2); mark(c, x + 2, y + 2, w - 4, 1); }
  for (let i = 0; i < 15; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 4 + Math.floor(roll() * 6); mark('#a9dfe2', x, y, w, 1); mark('#a9dfe2', x + w, y + 1, 2, 1); mark('#a9dfe2', x - 2, y + 1, 2, 1); }
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The longhouse: thick round logs under a carved beam.
function drawLogs(box) {
  box('#7a4f2e', 0, 0, 16, 32);
  box('#5a371f', 0, 0, 16, 6); box('#8f6038', 0, 0, 16, 1); box(LINE, 0, 6, 16, 1);
  for (const [x, y] of [[0, 3], [1, 2], [2, 2], [3, 3], [4, 4], [5, 4], [6, 3], [7, 2]]) { box('#d5a24e', x, y); box('#d5a24e', x + 8, y); } // a wavy carving
  for (const y of [7, 13, 19]) { box('#a06c40', 0, y, 16, 1); box('#8d5c35', 0, y + 1, 16, 2); box('#6b4326', 0, y + 4, 16, 1); box('#472b18', 0, y + 5, 16, 1); }
  box('#6b4326', 3, 9, 5, 1); box('#6b4326', 9, 15, 5, 1); box('#6b4326', 2, 21, 4, 1);
  box('#6f6b68', 0, 25, 16, 7); box('#8c8884', 0, 25, 16, 1); // stones along the foot
  box('#8c8884', 1, 26, 6, 3); box('#827e7a', 9, 26, 6, 3); box('#4d494b', 0, 29, 16, 1); box('#7b7773', 0, 30, 3, 2); box('#827e7a', 5, 30, 7, 2); box('#4d494b', 13, 30, 1, 2);
}

// The market: walls of woven sticks under the edge of a thatched roof.
function drawWattle(box) {
  box('#c79f5a', 0, 0, 16, 7);
  for (let x = 0; x < 16; x += 2) { box('#ddb972', x, 0, 1, 6); box('#a37e41', x + 1, 2, 1, 5); }
  box('#7c5c2c', 0, 7, 16, 1); box(LINE, 0, 8, 16, 1);
  box('#8a6844', 0, 9, 16, 23);
  for (let r = 0; r < 7; r++) for (let n = 0; n < 2; n++) {
    const over = (r + n) % 2 === 0; const x = n * 8; const y = 10 + r * 3;
    box(over ? '#b98f60' : '#94704a', x, y, 8, 2); box(over ? '#d0a877' : '#a57f56', x, y, 8, 1); box('#5f452b', x, y + 2, 8, 1);
  }
  for (const x of [3, 11]) for (let r = 0; r < 7; r++) if ((r + (x > 8 ? 1 : 0)) % 2) { box('#6b4c2e', x, 10 + r * 3, 2, 3); box('#8f6a43', x, 10 + r * 3, 1, 3); }
}

// The boatyard: a fjord, with hills beyond the water and a low fence in front.
function drawFjord(box) {
  box('#bfe0ec', 0, 0, 16, 32); box('#d6edf4', 0, 5, 16, 4);
  box('#7f9db3', 0, 8, 16, 5);
  for (const [x, w, y] of [[2, 12, 7], [4, 8, 6], [5, 5, 5], [6, 3, 4]]) box('#7f9db3', x, y, w, 1);
  box('#f4fafc', 6, 4, 3, 1); box('#f4fafc', 5, 5, 4, 1); box('#f4fafc', 6, 6, 1, 1); // snow on top
  box('#5d8a68', 0, 11, 16, 2); box('#6f9d77', 0, 11, 5, 1); box('#6f9d77', 9, 11, 4, 1);
  box('#3f87a3', 0, 13, 16, 9); box('#64a7bd', 0, 13, 16, 1); box('#7dbccc', 2, 16, 5, 1); box('#7dbccc', 10, 18, 4, 1);
  box(LINE, 0, 20, 16, 1); box('#a8794a', 0, 21, 16, 3); box('#c5955f', 0, 21, 16, 1); box('#6e4a2b', 0, 24, 16, 1);
  box('#cdbd97', 0, 25, 16, 7); box('#8d6139', 0, 27, 16, 2); box('#b0824f', 0, 27, 16, 1);
  for (const x of [3, 11]) { box(LINE, x - 1, 19, 4, 11); box('#8d6139', x, 19, 2, 10); box('#c5955f', x, 19, 1, 10); }
  box('#b8a67e', 0, 31, 16, 1);
}

// ---------- Built into the walls and floors ----------

// A woven hanging of a longship at sea.
const SHIP = ['...........m............', '......rrwwrrwwrr........', '......rrwwrrwwrr........', '......rrwwrrwwrr........', '..b....rwwrrwwr.....b...', '..bb.......m.......bb...', '...bbbbbbbbbbbbbbbbb....', '....byybyybyybyybbb.....', 'ssSSssSSssSSssSSssSSssSS', 'SSssSSssSSssSSssSSssSSss'];
function drawHanging(box) {
  const K = { m: '#5a371f', r: '#c0402f', w: '#f6efdd', b: '#7a4f2e', y: '#e2b653', s: '#3f87a3', S: '#64a7bd' };
  box('#5a371f', 0, 7, 32, 2); box('#b0824f', 0, 7, 32, 1);
  box('#23405e', 1, 9, 30, 15); box('#e2b653', 2, 9, 28, 14); box('#efe3c4', 4, 10, 24, 12);
  SHIP.forEach((row, y) => [...row].forEach((ch, x) => { if (K[ch]) box(K[ch], 4 + x, 11 + y); }));
  for (let x = 1; x < 31; x += 2) box('#e2b653', x, 24, 1, 2);
}

// Two painted round shields over crossed spears.
function drawShields(box) {
  for (let i = 0; i < 20; i++) { box('#8d5c35', 6 + i, 5 + i, 2, 1); box('#8d5c35', 25 - i, 5 + i, 2, 1); }
  for (const [cx, a, b] of [[8, '#c0402f', '#f6efdd'], [24, '#2f6fa0', '#e2b653']]) {
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
      const d = Math.hypot(x, y);
      if (d > 7.4) continue;
      box(d > 6.4 ? LINE : d > 5.4 ? '#9aa3ac' : d < 2.3 ? (x + y < 0 ? '#d7dde2' : '#8b949d') : (x < 0) === (y < 0) ? a : b, cx + x, 16 + y);
    }
  }
}

// A burning torch in an iron holder.
function drawTorch(box) {
  box('#3a3540', 5, 18, 6, 2); box('#3a3540', 7, 20, 2, 4); box('#8d5c35', 7, 12, 2, 8); box('#5a371f', 6, 11, 4, 3);
  box('#e0572a', 5, 6, 6, 5); box('#e0572a', 6, 4, 3, 2); box('#ffa53a', 6, 7, 4, 4); box('#ffe28a', 7, 8, 2, 3); box('#ffa53a', 8, 3, 1, 2);
}

// A warm fur, hung up by its legs.
const FUR = ['.kk......kk.', 'kbbk....kbbk', 'kbbbkkkkbbbk', '.kbbbbbbbbk.', '..kblcclbk..', '..kblcclbk..', '..kblcclbk..', '.kbblcclbbk.', '.kbblcclbbk.', '.kbbllllbbk.', 'kbbbbbbbbbbk', 'kbbkkbbkkbbk', 'kbk..kbk.kbk', '.k...kbk..k.', '.....kbk....', '......k.....'];
function drawFurs(box) {
  const K = { k: LINE, b: '#8a6241', l: '#a87d56', c: '#e9dcc2' };
  FUR.forEach((row, y) => [...row].forEach((ch, x) => { if (K[ch]) box(K[ch], 2 + x, 8 + y); }));
  for (const x of [3, 12]) box('#d5a24e', x, 8, 1, 1);
}

// A plank door with iron hinges.
function drawDoor(box) {
  box(LINE, 1, 9, 14, 23); box('#5a371f', 2, 10, 12, 22); box('#9a6a3e', 3, 11, 10, 21);
  for (const x of [5, 8, 11]) box('#6b4326', x, 11, 1, 21);
  for (const y of [14, 26]) { box('#3a3540', 3, y, 8, 2); box('#77727f', 3, y, 8, 1); }
  box('#e2b653', 11, 20, 2, 2);
}

// A shelf of pots, a horn and a wooden bowl.
function drawWares(box) {
  box('#5a371f', 1, 20, 30, 2); box('#b0824f', 1, 20, 30, 1); box('#5a371f', 4, 22, 2, 3); box('#5a371f', 26, 22, 2, 3);
  box(LINE, 2, 12, 8, 8); box('#c26a41', 3, 13, 6, 7); box('#df8d62', 3, 13, 2, 5); box(LINE, 3, 11, 6, 1);
  box(LINE, 12, 15, 9, 5); box('#a8794a', 13, 16, 7, 4); box('#cfa06a', 13, 16, 7, 1);
  box(LINE, 23, 11, 7, 9); box('#6f8f9e', 24, 12, 5, 8); box('#96b4c1', 24, 12, 2, 6); box('#e2b653', 24, 15, 5, 1);
}

// Skeins of dyed wool.
function drawWool(box) {
  box('#5a371f', 0, 9, 16, 2); box('#b0824f', 0, 9, 16, 1);
  [[1, '#c0402f', '#dd6a55'], [6, '#e2b653', '#f3d58a'], [11, '#2f6fa0', '#5b97c4']].forEach(([x, mid, light], i) => { const h = 10 + (i % 2) * 2; box(LINE, x - 1, 11, 6, h + 1); box(mid, x, 11, 4, h); box(light, x + 1, 11, 1, h - 1); box(LINE, x, 13, 4, 1); });
}

// A longship sailing far out on the fjord.
function drawShip(box) {
  box('#5a371f', 15, 2, 1, 13); box(LINE, 8, 3, 15, 8);
  for (let x = 0; x < 13; x++) box(x % 4 < 2 ? '#c0402f' : '#f6efdd', 9 + x, 4, 1, 6);
  box(LINE, 5, 13, 21, 1); box('#7a4f2e', 6, 13, 19, 3); box('#a06c40', 6, 13, 19, 1);
  box('#7a4f2e', 4, 10, 2, 4); box('#7a4f2e', 3, 9, 2, 1); box('#7a4f2e', 25, 10, 2, 4); box('#7a4f2e', 26, 9, 2, 1);
  for (let x = 8; x < 24; x += 3) box('#e2b653', x, 14, 2, 1);
  box('#cfeaf0', 4, 16, 24, 1);
}

// A fishing net hung along the fence, with floats.
function drawNet(box) {
  for (let y = 0; y < 9; y++) for (let x = 0; x < 28; x++) if (((x + y) % 4 === 0 || (x - y + 12) % 4 === 0) && y < 6 + Math.sin(x / 4) * 2.5) box('#efe3c4', 2 + x, 21 + y);
  box('#8a6a42', 1, 20, 30, 1);
  for (const x of [3, 10, 17, 24]) { box(LINE, x, 19, 4, 4); box('#d8733c', x + 1, 20, 2, 2); }
}

// A raven banner on a pole.
const RAVEN = ['...kk.....', '..kkkk....', '.ykkkkkk..', '...kkkkkk.', '..kkkkkkkk', '...kk..kk.'];
function drawBanner(box) {
  box('#5a371f', 1, 0, 2, 24); box('#b0824f', 1, 0, 1, 24);
  box(LINE, 3, 1, 13, 12); box('#f6efdd', 3, 2, 12, 10); box('#c0402f', 3, 2, 12, 1); box('#c0402f', 3, 11, 12, 1);
  RAVEN.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') box(ch === 'k' ? '#2b2230' : '#e2b653', 4 + x, 4 + y); }));
}

// A plaited rush mat.
function drawMat(box) {
  box('#8f7038', 1, 3, 62, 26); box('#cbab68', 2, 4, 60, 24);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 15; x++) { const over = (x + y) % 2; box(over ? '#ddc486' : '#b8954f', 2 + x * 4, 4 + y * 4, 3, 3); box(over ? '#ead7a3' : '#c8a661', 2 + x * 4, 4 + y * 4, 3, 1); }
  box('#a83c2d', 6, 4, 2, 24); box('#a83c2d', 56, 4, 2, 24);
}

// A puddle left by the rain.
function drawPuddle(box) {
  for (let y = -8; y <= 8; y++) { const w = Math.round(14 * Math.sqrt(1 - (y / 8.5) ** 2)); box('#7f6a52', 16 - w, 16 + y, w * 2, 1); if (w > 3 && y > -7) box(y < 0 ? '#8fb7c2' : '#a5cad2', 18 - w, 16 + y, w * 2 - 4, 1); }
  box('#dcf0f3', 9, 13, 7, 1); box('#dcf0f3', 18, 18, 5, 1);
}

// Seaweed and shells washed up by the tide.
function drawWeed(box) {
  for (const [x, y, w] of [[3, 13, 9], [6, 11, 5], [10, 15, 11], [18, 13, 9], [14, 18, 8], [22, 16, 6]]) { box('#3f6b45', x, y, w, 2); box('#6a9a5b', x, y, w - 2, 1); }
  for (const [x, y] of [[5, 19], [25, 10]]) { box('#b98a72', x, y, 5, 3); box('#f6e6d6', x, y - 1, 4, 3); box('#dcb8a0', x + 1, y, 1, 2); box('#dcb8a0', x + 3, y, 1, 2); }
}
