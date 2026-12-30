// The Anglo-Saxon level of the Time Machine, drawn in code: floors, walls and the pieces built into them.
// Everything that stands in a room is one of Scott's Gemini pictures (baked by tools/bake-saxons.py).
import { SAXON_AT } from './dig-saxon-atlas.js';

const LINE = '#2b2230';
const W = 256;
const H = 160;

const floor = (col) => ({ sheet: 'digSaxon', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digSaxon', col, row: 4 });
export const SAXON_FLOORS = { sax_grass: floor(0), sax_slabs: floor(4), sax_planks: floor(8), sax_marsh: floor(12) };
export const SAXON_WALLS = { sax_fields: wall(0), sax_stone: wall(3), sax_gilded: wall(6), sax_dusk: wall(9) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  sax_tree: [0, 96, 32, 32, 0, 0, 'wall'],
  sax_washing: [32, 96, 32, 32, 0, 0, 'wall'],
  sax_window: [64, 96, 16, 32, 0, 0, 'wall'],
  sax_niche: [80, 96, 16, 32, 0, 0, 'wall'],
  sax_arch: [96, 96, 32, 32, 0, 0, 'wall'],
  sax_antlers: [128, 96, 32, 32, 0, 0, 'wall'],
  sax_shield: [160, 96, 16, 32, 0, 0, 'wall'],
  sax_torch: [176, 96, 16, 32, 0, 0, 'wall'],
  sax_reeds: [192, 96, 16, 32, 0, 0, 'wall'],
  sax_moon: [208, 96, 32, 32, 0, 0, 'wall'],
  sax_flowers: [0, 128, 32, 32, 0, 0, 'floor'],
  sax_mud: [32, 128, 32, 32, 0, 0, 'floor'],
  sax_sunbeam: [64, 128, 32, 32, 0, 0, 'floor'],
  sax_carpet: [96, 128, 64, 32, 0, 0, 'floor'],
};
// Scott's pictures: how many tiles the foot of each is wide, and how deep (0: can be walked over). One
// a little wider than its foot hangs over evenly on both sides (foot, see dig-rooms.js).
const FEET = { house: [4, 1], well: [2, 1], cart: [2, 1], desk: [2, 1], shelf: [3, 1], cross: [1, 1], table: [3, 1], throne: [2, 1],
  sheaf: [1, 1], fence: [2, 1], churn: [1, 1] };
const FINE = 3; // picture pixels to one game pixel
export const SAXON_PROPS = {
  ...Object.fromEntries(Object.entries(BUILT_IN)
    .map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digSaxon', sx, sy, w, h, block: [bw, bh], layer }])),
  ...Object.fromEntries(Object.entries(SAXON_AT).map(([name, [sx, sy, sw, sh]]) => [`sax_${name}`,
    { sheet: 'digSaxons', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: FEET[name] || [0, 0], ...(FEET[name] && { foot: FEET[name][0] }), ...(name === 'hanging' && { layer: 'wall' }) }])),
};

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawSaxonSheet() {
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
  [drawGrass, drawSlabs, drawPlanks, drawMarsh].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawFields, drawStone, drawGilded, drawDusk].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { sax_tree: drawTree, sax_washing: drawWashing, sax_window: drawWindow, sax_niche: drawNiche, sax_arch: drawArch, sax_antlers: drawAntlers, sax_shield: drawShield,
    sax_torch: drawTorch, sax_reeds: drawReeds, sax_moon: drawMoon, sax_flowers: drawFlowers, sax_mud: drawMud, sax_sunbeam: drawSunbeam, sax_carpet: drawCarpet };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name]; piece(x, y, w, h, draw); }
  return c;
}

// ---------- Floors, 64 x 64, joining up on every side ----------
// A mark that carries on at the far side when it runs off the edge.
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };

// The village: short grass, worn in places.
function drawGrass(box) {
  const roll = dice(41);
  const mark = wrapped(box);
  box('#93b565', 0, 0, 64, 64);
  for (let i = 0; i < 20; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 7 + Math.floor(roll() * 10); const c = roll() < 0.5 ? '#9dbe70' : '#89ab5c'; mark(c, x, y, w, 3); mark(c, x + 2, y + 3, w - 4, 1); mark(c, x + 2, y - 1, w - 4, 1); }
  for (let i = 0; i < 34; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#769a4c', x, y, 1, 2); mark('#769a4c', x + 2, y, 1, 2); mark('#aecb82', x + 1, y - 1, 1, 2); }
}

// The monastery: big pale slabs.
function drawSlabs(box) {
  const roll = dice(59);
  const TONES = [['#d3c8b2', '#e2d9c6', '#c2b69e'], ['#cbbfa8', '#dbd0bb', '#baad94'], ['#d9cfbb', '#e8e0cf', '#c8bda6']];
  for (let r = 0; r < 4; r++) for (let n = 0; n < 2; n++) {
    const y = r * 16; const x = n * 32 + (r % 2) * 16;
    const [mid, light, dark] = TONES[(r * 2 + n) % 3];
    for (const ox of [0, -64]) {
      box('#a2957d', x + ox, y, 32, 16); box(mid, x + ox, y, 31, 15); box(light, x + ox, y, 31, 1); box(light, x + ox, y, 1, 15); box(dark, x + ox + 1, y + 14, 30, 1);
    }
    for (let i = 0; i < 3; i++) { const fx = x + 3 + Math.floor(roll() * 22); const fy = y + 3 + Math.floor(roll() * 9); const w = 2 + Math.floor(roll() * 4); for (const ox of [0, -64]) box(dark, fx + ox, fy, w, 1); }
  }
}

// The mead hall: wide golden boards, polished by many feet.
function drawPlanks(box) {
  const roll = dice(71);
  for (let r = 0; r < 4; r++) {
    const [mid, light, dark] = [['#cf9d5d', '#dfb277', '#bd8a4b'], ['#c69352', '#d7a86b', '#b38042'], ['#d6a767', '#e6bd83', '#c49354'], ['#ca9857', '#dbad71', '#b88546']][r];
    const y = r * 16;
    box(mid, 0, y, 64, 16); box(light, 0, y, 64, 1); box(dark, 0, y + 14, 64, 1); box('#8c6032', 0, y + 15, 64, 1);
    for (let i = 0; i < 7; i++) box(roll() < 0.6 ? dark : light, Math.floor(roll() * 50), y + 3 + Math.floor(roll() * 10), 6 + Math.floor(roll() * 9), 1);
    const joint = [20, 50, 8, 38][r];
    box('#8c6032', joint, y, 1, 15);
    for (const x of [joint - 3, joint + 3]) for (const dy of [4, 10]) box('#7a5029', x, y + dy);
  }
}

// Grendel's marsh: mossy ground with wet patches.
function drawMarsh(box) {
  const roll = dice(103);
  const mark = wrapped(box);
  box('#7f9a76', 0, 0, 64, 64);
  for (let i = 0; i < 18; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 8 + Math.floor(roll() * 11); const c = roll() < 0.5 ? '#89a57e' : '#758f6e'; mark(c, x, y, w, 3); mark(c, x + 2, y + 3, w - 4, 1); mark(c, x + 2, y - 1, w - 4, 1); }
  for (const [x, y, w] of [[6, 10, 13], [38, 28, 16], [14, 46, 11], [50, 55, 10]]) { mark('#64887f', x, y, w, 4); mark('#64887f', x + 2, y - 1, w - 4, 6); mark('#86aca4', x + 2, y + 1, w - 6, 1); }
  for (let i = 0; i < 18; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#5f7a58', x, y, 1, 2); mark('#5f7a58', x + 2, y, 1, 2); mark('#a3bb8c', x + 1, y - 1, 1, 2); }
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The village: striped fields and woods beyond a low hedge.
function drawFields(box) {
  box('#bfe3f0', 0, 0, 16, 32); box('#d9eff5', 0, 4, 16, 3);
  box('#7fa673', 0, 8, 16, 5); for (const [x, w, y] of [[0, 5, 7], [1, 3, 6], [7, 6, 7], [8, 4, 6]]) box('#7fa673', x, y, w, 1);
  box('#93b984', 1, 7, 2, 1); box('#93b984', 8, 7, 2, 1);
  box('#dcc36b', 0, 12, 16, 9); box('#ecd88c', 0, 12, 16, 1);
  for (let x = 0; x < 16; x += 4) { box('#c5a94f', x, 13, 1, 8); box('#ecd88c', x + 2, 14, 1, 7); }
  box(LINE, 0, 20, 16, 1); box('#4e7a3f', 0, 21, 16, 9);
  for (const [x, y] of [[0, 20], [5, 19], [10, 20]]) { box(LINE, x, y, 5, 1); box('#5f8f4b', x, y + 1, 5, 3); box('#7cab5f', x + 1, y + 1, 3, 1); }
  for (const [x, y] of [[2, 25], [7, 24], [12, 26], [5, 28], [14, 23]]) { box('#7cab5f', x, y, 2, 1); box('#3b6031', x, y + 1, 2, 1); }
  box('#3b6031', 0, 29, 16, 1); box('#6d9147', 0, 30, 16, 2);
}

// The monastery: neat pale blocks under a carved band.
function drawStone(box) {
  box('#c9bda6', 0, 0, 16, 32);
  box('#8f8370', 0, 0, 16, 6); box('#b3a68f', 0, 0, 16, 1); box(LINE, 0, 6, 16, 1);
  for (let x = 0; x < 16; x += 8) for (const [dx, dy] of [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 3], [6, 4], [7, 3], [2, 2], [6, 2]]) box('#ddd1ba', x + dx, dy);
  for (let r = 0; r < 4; r++) {
    const y = 7 + r * 5 + (r > 2 ? 0 : 0); const at = r % 2 ? 4 : 11;
    box('#ddd2bd', 0, y, 16, 1); box('#a3967f', 0, y + 4, 16, 1); box('#a3967f', at, y, 1, 5); box('#ddd2bd', at + 1, y, 1, 4);
  }
  box('#b8ab93', 5, 9, 3, 2); box('#b8ab93', 9, 20, 4, 1);
  box('#7d7261', 0, 27, 16, 5); box('#968a76', 0, 27, 16, 1); box('#665c4e', 0, 31, 16, 1);
}

// The mead hall: deep red boards between posts, with a band of gold.
function drawGilded(box) {
  box('#8e2f2b', 0, 0, 16, 32);
  for (const x of [3, 7, 11]) { box('#74221f', x, 7, 1, 18); box('#a8433b', x + 1, 7, 1, 18); }
  box('#b8802d', 0, 0, 16, 7); box('#f0cc6c', 0, 0, 16, 1); box('#7d521a', 0, 6, 16, 1); box(LINE, 0, 7, 16, 1);
  for (const o of [0, 8]) for (const [x, y] of [[0, 2], [1, 3], [2, 4], [3, 4], [4, 3], [5, 2], [6, 2], [7, 2], [1, 2], [3, 2], [5, 4], [6, 4], [7, 3]]) box('#f0cc6c', o + x, y); // plaited gold
  box('#6d3f20', 13, 7, 3, 25); box('#93592f', 13, 7, 1, 25); box(LINE, 12, 8, 1, 17); box('#e2b653', 13, 14, 3, 1); box('#e2b653', 13, 16, 3, 1);
  box(LINE, 0, 25, 16, 1); box('#6d3f20', 0, 26, 16, 6); box('#93592f', 0, 26, 16, 1); box('#e2b653', 0, 28, 16, 1); box('#4d2b15', 0, 31, 16, 1);
}

// The marsh at dusk, with the reeds dark against the sky.
function drawDusk(box) {
  box('#6a6f9e', 0, 0, 16, 32); box('#8c84ab', 0, 5, 16, 4); box('#c79aa6', 0, 9, 16, 3); box('#e8b795', 0, 12, 16, 3);
  box('#4c5f6e', 0, 13, 16, 4); for (const [x, w, y] of [[1, 6, 12], [2, 3, 11], [9, 5, 12]]) box('#4c5f6e', x, y, w, 1);
  box('#5f8794', 0, 17, 16, 8); box('#e0b79f', 3, 18, 6, 1); box('#86aab0', 9, 21, 5, 1); box('#86aab0', 1, 23, 4, 1);
  box(LINE, 0, 24, 16, 1); box('#4d6b4a', 0, 25, 16, 7);
  for (const [x, h] of [[1, 6], [4, 9], [6, 5], [9, 8], [12, 5], [14, 7]]) { box('#36503a', x, 26 - h, 1, h + 3); box('#6b8d5e', x + 1, 28 - h, 1, h - 1); }
  box('#6b8d5e', 0, 29, 16, 1); box('#36503a', 0, 31, 16, 1);
}

// ---------- Built into the walls and floors ----------

function disc(box, colour, cx, cy, rx, ry = rx) {
  for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); box(colour, cx - w, cy + y, w * 2 + 1, 1); }
}

// An apple tree behind the hedge.
function drawTree(box) {
  box(LINE, 13, 15, 6, 8); box('#7a4f2e', 14, 15, 4, 8); box('#9a6a3e', 14, 15, 1, 8);
  for (const [x, y, r] of [[9, 11, 7], [22, 11, 7], [16, 7, 7]]) disc(box, LINE, x, y, r + 1, r);
  for (const [x, y, r] of [[9, 11, 6], [22, 11, 6], [16, 7, 6]]) disc(box, '#4e7a3f', x, y, r);
  for (const [x, y, r] of [[8, 9, 4], [21, 9, 4], [15, 5, 4]]) disc(box, '#6f9d52', x, y, r, 3);
  for (const [x, y] of [[6, 13], [13, 11], [19, 13], [25, 12], [11, 5], [20, 5], [16, 9]]) { box('#c0402f', x, y, 2, 2); box('#ee8a74', x, y); }
}

// Tunics drying on a line.
function drawWashing(box) {
  for (const x of [1, 29]) { box(LINE, x - 1, 7, 4, 16); box('#8d6139', x, 8, 2, 15); box('#b88a58', x, 8, 1, 15); }
  box('#efe3c4', 3, 9, 26, 1);
  for (const [x, mid, light] of [[4, '#2f6fa0', '#5b97c4'], [18, '#c0402f', '#dd6a55']]) {
    box(LINE, x, 9, 11, 5); box(LINE, x + 2, 9, 7, 12); box(mid, x + 1, 10, 9, 3); box(mid, x + 3, 10, 5, 10); box(light, x + 3, 11, 1, 8); box('#e2b653', x + 3, 18, 5, 1); box('#e2b653', x + 5, 10, 1, 3);
  }
}

// A round topped window of coloured glass, as at Jarrow.
function drawWindow(box) {
  box(LINE, 3, 9, 10, 15); box(LINE, 4, 8, 8, 1); box('#ede4d1', 4, 9, 8, 15); box(LINE, 5, 10, 6, 12); box(LINE, 6, 9, 4, 1);
  const G = ['.by.', 'brgy', 'gbyr', 'yrbg', 'bgry', 'ryb.'];
  const K = { b: '#4f9bd0', y: '#f2cf62', r: '#d2503f', g: '#5fb07a' };
  G.forEach((row, y) => [...row].forEach((ch, x) => { if (K[ch]) box(K[ch], 6 + x, 10 + y * 2, 1, 2); }));
  box('#f6f0e2', 3, 23, 10, 1); box('#a3967f', 3, 24, 10, 1);
}

// A candle burning in a little niche.
function drawNiche(box) {
  box(LINE, 4, 11, 8, 13); box(LINE, 5, 10, 6, 1); box('#6e6252', 5, 11, 6, 12); box('#e9b565', 6, 12, 4, 6);
  box('#fff3d2', 7, 17, 2, 6); box('#e4d4ab', 8, 17, 1, 6); box('#ff9d3a', 7, 13, 2, 4); box('#ffe694', 7, 14, 1, 2); box('#ede4d1', 4, 23, 8, 1);
}

// A wooden door under a round stone arch.
function drawArch(box) {
  disc(box, LINE, 16, 17, 12, 11); disc(box, '#ede4d1', 16, 17, 11, 10); disc(box, LINE, 16, 17, 9, 8);
  box(LINE, 4, 17, 25, 15); box('#ede4d1', 5, 17, 23, 15); box(LINE, 7, 17, 19, 15);
  disc(box, '#8d5c35', 16, 17, 8, 7); box('#8d5c35', 8, 17, 17, 15);
  for (const x of [11, 15, 19, 22]) box('#6b4326', x, 12, 1, 20);
  for (const y of [18, 27]) { box('#3a3540', 8, y, 12, 2); box('#77727f', 8, y, 12, 1); }
  box('#e2b653', 21, 22, 2, 3);
  for (const [x, y] of [[5, 21], [5, 26], [26, 21], [26, 26]]) box('#a3967f', x, y, 2, 1);
}

// Great antlers over the hall, like Heorot, the hall of the hart in Beowulf.
const ANTLER = ['a.......a.......', 'aa......aa...a..', '.aa..a..aa..aa..', '..aa.aa.aa.aa...', '...aaaaaaaaa....', '.....aaaaa......', '.......aaaa.....', '.........aaa....'];
function drawAntlers(box) {
  for (const [ox, oy, colour] of [[0, 1, LINE], [1, 0, LINE], [-1, 0, LINE], [0, -1, LINE], [0, 0, '#ecdcb6']]) {
    ANTLER.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'a') { box(colour, 1 + x + ox, 9 + y + oy); box(colour, 30 - x + ox, 9 + y + oy); } }));
  }
  disc(box, LINE, 16, 19, 5, 5); disc(box, '#8d5c35', 16, 19, 4, 4); disc(box, '#e2b653', 16, 19, 2, 2);
}

// A round shield with a gold bird on it.
function drawShield(box) {
  disc(box, LINE, 8, 16, 7, 7); disc(box, '#e2b653', 8, 16, 6, 6); disc(box, '#2c6a78', 8, 16, 5, 5);
  box('#f0cc6c', 4, 14, 9, 1); box('#f0cc6c', 5, 13, 2, 1); box('#f0cc6c', 10, 13, 2, 1); disc(box, LINE, 8, 16, 2, 2); disc(box, '#d7dde2', 8, 16, 1, 1); box('#f0cc6c', 7, 19, 3, 1);
}

// A torch in a gold holder.
function drawTorch(box) {
  box('#b8802d', 5, 18, 6, 2); box('#f0cc6c', 5, 18, 6, 1); box('#b8802d', 7, 20, 2, 4); box('#6d3f20', 7, 12, 2, 6);
  box('#e0572a', 5, 7, 6, 5); box('#e0572a', 6, 5, 3, 2); box('#ffa53a', 6, 8, 4, 4); box('#ffe28a', 7, 9, 2, 3); box('#ffa53a', 8, 4, 1, 2);
}

// Tall bulrushes.
function drawReeds(box) {
  for (const [x, y] of [[3, 7], [8, 3], [12, 9]]) { box('#36503a', x, y, 1, 26 - y); box(LINE, x - 1, y, 3, 7); box('#7a4f2e', x, y + 1, 1, 5); box('#a8794a', x - 1, y + 1, 1, 4); }
  box('#6b8d5e', 5, 14, 1, 14); box('#6b8d5e', 6, 11, 1, 5); box('#6b8d5e', 14, 15, 1, 12); box('#6b8d5e', 1, 16, 1, 11);
}

// The moon coming up, with a wisp of cloud.
function drawMoon(box) {
  disc(box, '#fff3cf', 16, 6, 5, 5); disc(box, '#f0dcaa', 18, 7, 2, 2); box('#f0dcaa', 13, 4, 2, 1); box('#f0dcaa', 14, 9, 2, 1);
  box('#b7a9c4', 4, 8, 13, 1); box('#b7a9c4', 7, 7, 6, 1); box('#b7a9c4', 19, 4, 9, 1);
}

// Daisies and buttercups in the grass.
function drawFlowers(box) {
  for (const [x, y, c] of [[4, 6, '#ffffff'], [13, 3, '#f6d34d'], [22, 8, '#ffffff'], [8, 15, '#f6d34d'], [18, 17, '#ffffff'], [27, 19, '#f6d34d'], [5, 25, '#ffffff'], [15, 26, '#f6d34d'], [24, 27, '#ffffff']]) {
    box('#5f8a3f', x, y + 2, 1, 2); box(c, x - 1, y, 3, 1); box(c, x, y - 1, 1, 3); box(c === '#ffffff' ? '#f0b840' : '#d99a24', x, y);
  }
}

// A good muddy wallow.
function drawMud(box) {
  disc(box, '#8a6a45', 16, 16, 14, 9); disc(box, '#73563a', 16, 16, 12, 7); disc(box, '#8a6a45', 11, 14, 3, 1); disc(box, '#8a6a45', 20, 18, 4, 1);
  box('#a98a62', 8, 11, 6, 1); box('#a98a62', 19, 15, 5, 1); box('#57402b', 12, 19, 7, 1);
}

// Coloured light from the glass, falling on the slabs.
function drawSunbeam(box) {
  const G = [['#a9cfe6', '#f4e2a4', '#e8b0a4'], ['#b2d9bd', '#a9cfe6', '#f4e2a4'], ['#e8b0a4', '#b2d9bd', '#a9cfe6'], ['#f4e2a4', '#e8b0a4', '#b2d9bd']];
  G.forEach((row, r) => row.forEach((c, n) => { for (let y = 0; y < 6; y++) box(c, 4 + n * 7 + r * 2 + (y >> 1), 3 + r * 7 + y, 6, 1); }));
}

// A long red carpet edged with gold.
function drawCarpet(box) {
  box(LINE, 1, 4, 62, 24); box('#e2b653', 2, 5, 60, 22); box('#a83c2d', 4, 7, 56, 18); box('#8e2f2b', 4, 24, 56, 1);
  for (let x = 8; x < 50; x += 13) { for (let i = 0; i < 5; i++) { box('#e2b653', x + 4 - i, 11 + i, 1 + i * 2, 1); box('#e2b653', x + i, 16 + i, 9 - i * 2, 1); } box('#2c6a78', x + 3, 14, 3, 4); }
  for (let y = 5; y < 27; y += 2) { box('#f0cc6c', 0, y, 2, 1); box('#f0cc6c', 62, y, 2, 1); }
}
