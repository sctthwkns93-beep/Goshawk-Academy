// The Ancient Greek level of the Time Machine, drawn in code: floors, walls and the pieces built into them.
// Everything that stands in a room is a stand-in for now (dig-stand-ins.js), until Scott has drawn it.
const LINE = '#2b2230';
const W = 256;
const H = 160;

const floor = (col) => ({ sheet: 'digGreek', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digGreek', col, row: 4 });
export const GREEK_FLOORS = { grk_paving: floor(0), grk_marble: floor(4), grk_stage: floor(8), grk_sand: floor(12) };
export const GREEK_WALLS = { grk_town: wall(0), grk_temple: wall(3), grk_seats: wall(6), grk_shore: wall(9) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  grk_awning: [0, 96, 32, 32, 0, 0, 'wall'],
  grk_vine: [32, 96, 32, 32, 0, 0, 'wall'],
  grk_shutters: [64, 96, 16, 32, 0, 0, 'wall'],
  grk_niche: [80, 96, 16, 32, 0, 0, 'wall'],
  grk_doorway: [96, 96, 32, 32, 0, 0, 'wall'],
  grk_masks: [128, 96, 32, 32, 0, 0, 'wall'],
  grk_pillar: [160, 96, 16, 32, 0, 0, 'wall'],
  grk_lamp: [176, 96, 16, 32, 0, 0, 'wall'],
  grk_owls: [192, 96, 32, 32, 0, 0, 'wall'],
  grk_sail: [224, 96, 32, 32, 0, 0, 'wall'],
  grk_rug: [0, 128, 64, 32, 0, 0, 'floor'],
  grk_mosaic: [64, 128, 32, 32, 0, 0, 'floor'],
  grk_leaves: [96, 128, 32, 32, 0, 0, 'floor'],
};
export const GREEK_PROPS = Object.fromEntries(Object.entries(BUILT_IN)
  .map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digGreek', sx, sy, w, h, block: [bw, bh], layer }]));

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawGreekSheet() {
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
  [drawPaving, drawMarble, drawStage, drawSand].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawTown, drawTemple, drawSeats, drawShore].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { grk_awning: drawAwning, grk_vine: drawVine, grk_shutters: drawShutters, grk_niche: drawNiche, grk_doorway: drawDoorway, grk_masks: drawMasks,
    grk_pillar: drawPillar, grk_lamp: drawLamp, grk_owls: drawOwls, grk_sail: drawSail, grk_rug: drawRug, grk_mosaic: drawMosaic, grk_leaves: drawLeaves };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name]; piece(x, y, w, h, draw); }
  return c;
}

// ---------- Floors, 64 x 64, joining up on every side ----------
// A mark that carries on at the far side when it runs off the edge.
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };

// The market place: warm, uneven paving stones with dust between.
function drawPaving(box) {
  const roll = dice(23);
  const mark = wrapped(box);
  box('#c9ad7d', 0, 0, 64, 64);
  const ROWS = [[0, 14, [0, 18, 34, 50], [18, 16, 16, 14]], [14, 17, [8, 28, 42], [20, 14, 30]], [31, 15, [0, 15, 36, 49], [15, 21, 13, 15]], [46, 18, [6, 24, 46], [18, 22, 24]]];
  const TONES = [['#dfc697', '#ecd8b0', '#cdb283'], ['#d8bd8c', '#e6cfa3', '#c6a977'], ['#e4cda1', '#f0deb9', '#d2b88b']];
  let n = 0;
  for (const [y, h, xs, ws] of ROWS) xs.forEach((x, i) => {
    const [mid, light, dark] = TONES[n++ % 3];
    mark(mid, x + 1, y + 1, ws[i] - 2, h - 2); mark(light, x + 2, y + 1, ws[i] - 4, 1); mark(dark, x + 2, y + h - 2, ws[i] - 4, 1);
    for (let k = 0; k < 2; k++) mark(dark, x + 3 + Math.floor(roll() * (ws[i] - 9)), y + 4 + Math.floor(roll() * (h - 8)), 3, 1);
  });
}

// The temple: big polished squares, white and the palest blue.
function drawMarble(box) {
  const roll = dice(67);
  for (let r = 0; r < 4; r++) for (let n = 0; n < 4; n++) {
    const x = n * 16; const y = r * 16;
    const [mid, light, dark] = (r + n) % 2 ? ['#cfdde8', '#e1ebf2', '#b7c8d6'] : ['#ece8df', '#faf8f2', '#d5cfc2'];
    box('#b3b1ac', x, y, 16, 16); box(mid, x, y, 15, 15); box(light, x, y, 15, 1); box(light, x, y, 1, 15); box(dark, x + 1, y + 14, 14, 1);
    let vx = x + 3 + Math.floor(roll() * 5); // a vein in the marble
    for (let i = 0; i < 4; i++) { box(dark, vx, y + 3 + i * 2, 2, 1); vx += roll() < 0.6 ? 2 : 0; }
  }
}

// The theatre: beaten earth, with pale arcs scuffed into it by the dancers.
function drawStage(box) {
  const roll = dice(89);
  const mark = wrapped(box);
  box('#c98d5e', 0, 0, 64, 64);
  for (let i = 0; i < 22; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 8 + Math.floor(roll() * 12); const c = roll() < 0.5 ? '#d39a6c' : '#bd8152'; mark(c, x, y, w, 3); mark(c, x + 2, y + 3, w - 4, 1); mark(c, x + 2, y - 1, w - 4, 1); }
  for (const [x, y] of [[8, 12], [40, 40]]) for (let i = 0; i < 9; i++) mark('#dfab7e', x + i * 2, y + Math.round(Math.sin((i / 8) * Math.PI) * 4), 2, 1);
  for (let i = 0; i < 16; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#a86f43', x, y, 2, 1); mark('#e2b48a', x, y - 1, 1, 1); }
}

// The beach at Troy: sand, ripples and a few shells.
function drawSand(box) {
  const roll = dice(31);
  const mark = wrapped(box);
  box('#e9d3a0', 0, 0, 64, 64);
  for (let i = 0; i < 16; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 9 + Math.floor(roll() * 10); mark('#dcc38c', x, y, w, 1); mark('#f4e3ba', x + 1, y - 1, w - 2, 1); }
  for (let i = 0; i < 26; i++) mark('#cfb47b', Math.floor(roll() * 64), Math.floor(roll() * 64), 1, 1);
  for (const [x, y, c] of [[12, 20, '#f6efe4'], [45, 9, '#f0b7a4'], [33, 50, '#f6efe4']]) { mark(c, x, y, 3, 2); mark(c, x + 1, y - 1, 1, 1); mark('#b99a6a', x, y + 2, 3, 1); }
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// A band of the Greek key pattern, one tile long.
function key(box, y, colour, back) {
  box(back, 0, y, 16, 7);
  for (const o of [0, 8]) { box(colour, o, y + 1, 7, 1); box(colour, o, y + 1, 1, 5); box(colour, o + 6, y + 1, 1, 4); box(colour, o + 2, y + 4, 5, 1); box(colour, o + 2, y + 3, 1, 1); box(colour, o + 1, y + 5, 8, 1); }
}

// The market: whitewashed houses with a red roof edge.
function drawTown(box) {
  box('#f3ecdd', 0, 0, 16, 32);
  box('#b9532f', 0, 0, 16, 6);
  for (const x of [0, 8]) { box('#d9754b', x + 1, 0, 3, 5); box('#8d3b20', x + 7, 0, 1, 6); box('#eb9670', x + 1, 0, 1, 5); }
  box(LINE, 0, 6, 16, 1); box('#d3c7b0', 0, 7, 16, 2);
  for (const [x, y, w] of [[2, 12, 4], [9, 17, 5], [4, 22, 3]]) box('#e2d8c4', x, y, w, 1);
  box('#3f7fb0', 0, 26, 16, 5); box('#62a0cd', 0, 26, 16, 1); box(LINE, 0, 25, 16, 1); box('#2c5f88', 0, 31, 16, 1);
}

// The temple: white stone under a blue and gold key pattern.
function drawTemple(box) {
  box('#e6e1d6', 0, 0, 16, 32);
  key(box, 0, '#f2c75a', '#2f5f93'); box(LINE, 0, 7, 16, 1);
  for (let r = 0; r < 3; r++) { const y = 8 + r * 6; const at = r % 2 ? 4 : 12; box('#f7f4ec', 0, y, 16, 1); box('#c6bfb0', 0, y + 5, 16, 1); box('#c6bfb0', at, y, 1, 6); box('#f7f4ec', at + 1, y, 1, 5); }
  box('#a9a294', 0, 26, 16, 6); box('#c6bfb0', 0, 26, 16, 1); box('#8b8578', 0, 31, 16, 1);
}

// The theatre: rows of stone seats climbing the hill, under a blue sky.
function drawSeats(box) {
  box('#9fd3ec', 0, 0, 16, 6); box('#c9e7f4', 0, 3, 16, 2); box('#7c9f58', 0, 5, 16, 3); box('#96b970', 0, 5, 16, 1);
  for (let r = 0; r < 4; r++) { const y = 8 + r * 6; box('#efe2c6', 0, y, 16, 2); box('#d2c19c', 0, y + 2, 16, 3); box('#9d8a66', 0, y + 5, 16, 1); box('#b8a57e', (r % 2) * 8 + 3, y + 2, 1, 3); }
}

// The beach: the sea, and the walls of Troy far away.
function drawShore(box) {
  box('#8fcdea', 0, 0, 16, 32); box('#c5e6f3', 0, 6, 16, 3);
  box('#cbb58c', 0, 7, 16, 6); box('#ddc9a2', 0, 7, 16, 1); for (const x of [0, 6, 12]) box('#cbb58c', x, 5, 3, 2); box('#b19a70', 4, 9, 1, 4); box('#b19a70', 11, 9, 1, 4);
  box('#2f86b5', 0, 13, 16, 13); box('#58a9d0', 1, 15, 6, 1); box('#58a9d0', 9, 18, 5, 1); box('#58a9d0', 3, 21, 7, 1);
  box('#eef8fb', 0, 25, 16, 2); box('#eef8fb', 3, 24, 5, 1); box('#eef8fb', 11, 27, 4, 1); box('#d3ba84', 0, 27, 16, 5); box('#eef8fb', 0, 27, 3, 1);
}

// ---------- Built into the walls and floors ----------

function disc(box, colour, cx, cy, rx, ry = rx) {
  for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); box(colour, cx - w, cy + y, w * 2 + 1, 1); }
}

// A striped awning over a shop window.
function drawAwning(box) {
  box(LINE, 3, 14, 26, 11); box('#5b4331', 4, 15, 24, 9); box('#8d6139', 4, 22, 24, 2);
  for (const [x, c] of [[7, '#d8863f'], [13, '#7d9b3c'], [19, '#b4493a'], [24, '#d8863f']]) { disc(box, LINE, x, 20, 3, 3); disc(box, c, x, 20, 2, 2); }
  box(LINE, 1, 8, 30, 9);
  for (let i = 0; i < 7; i++) { const c = i % 2 ? '#f6efe0' : '#2f7fb5'; box(c, 2 + i * 4, 9, 4, 6); box(c, 3 + i * 4, 15, 2, 1); }
  box('#ffffff', 2, 9, 28, 1);
}

// A vine with purple flowers climbing the wall.
function drawVine(box) {
  box('#6f4b2c', 15, 12, 2, 20); box('#6f4b2c', 9, 12, 14, 1);
  for (const [x, y, r] of [[6, 11, 5], [14, 9, 5], [22, 10, 5], [27, 14, 3], [3, 15, 3], [16, 17, 4]]) disc(box, '#4f7f40', x, y, r, r - 1);
  for (const [x, y, r] of [[6, 10, 3], [14, 8, 3], [22, 9, 3]]) disc(box, '#74a559', x, y, r, 2);
  for (const [x, y] of [[3, 12], [8, 8], [11, 13], [17, 7], [20, 13], [26, 9], [28, 15], [14, 18]]) { box('#b04bb0', x, y, 3, 2); box('#de8ade', x, y, 1, 1); }
}

// A small window with blue shutters.
function drawShutters(box) {
  box(LINE, 1, 11, 14, 12); box('#3d3340', 5, 12, 6, 10);
  for (const x of [2, 11]) { box('#3f8fc4', x, 12, 3, 10); for (let y = 13; y < 22; y += 2) box('#2a6a98', x, y, 3, 1); }
  box('#c9b48c', 1, 23, 14, 2); box(LINE, 1, 25, 14, 1); box('#d2503f', 6, 20, 2, 2); box('#5f9f4f', 8, 20, 2, 2);
}

// A painted pot in a niche.
function drawNiche(box) {
  disc(box, '#b9b2a2', 8, 14, 6, 5); box('#b9b2a2', 2, 14, 13, 11); disc(box, '#7f7869', 8, 14, 5, 4); box('#7f7869', 3, 14, 11, 10);
  disc(box, LINE, 8, 18, 4, 4); box(LINE, 6, 12, 5, 3); box(LINE, 6, 22, 5, 2);
  disc(box, '#c8642f', 8, 18, 3, 3); box('#c8642f', 7, 13, 3, 3); box(LINE, 5, 18, 7, 1); box('#e78d55', 6, 16, 1, 2); box('#f7f4ec', 2, 24, 13, 1);
}

// A tall doorway between two columns, with a pointed roof.
function drawDoorway(box) {
  for (let i = 0; i < 6; i++) { box(LINE, 15 - i * 2.5, 8 + i - 1, 2 + i * 5, 2); box('#f2ede1', 16 - i * 2.5, 8 + i, i * 5, 1); }
  box(LINE, 2, 13, 28, 4); box('#f2ede1', 3, 14, 26, 2); box('#2f5f93', 3, 15, 26, 1);
  box(LINE, 9, 16, 14, 16); box('#6d4326', 10, 17, 12, 15); box('#4b2d18', 15, 17, 2, 15); box('#8d5c35', 11, 19, 3, 5); box('#8d5c35', 18, 19, 3, 5); box('#f2c75a', 14, 25, 1, 2); box('#f2c75a', 17, 25, 1, 2);
  for (const x of [3, 23]) { box(LINE, x, 16, 6, 16); box('#f2ede1', x + 1, 17, 4, 15); box('#cfc8b9', x + 2, 18, 1, 13); box('#cfc8b9', x + 4, 18, 1, 13); }
}

// The smiling mask and the sad one.
function drawMasks(box) {
  for (const [x, face, light, happy] of [[9, '#f0c879', '#ffe3a8', true], [23, '#9fc4dc', '#c8e1ef', false]]) {
    disc(box, LINE, x, 16, 6, 7); disc(box, face, x, 16, 5, 6); box(light, x - 3, 11, 5, 1); disc(box, '#7a4a28', x, 10, 4, 1);
    box(LINE, x - 3, 14, 2, 2); box(LINE, x + 2, 14, 2, 2);
    if (happy) { box(LINE, x - 3, 18, 7, 1); box(LINE, x - 2, 19, 5, 2); } else { box(LINE, x - 2, 18, 5, 2); box(LINE, x - 3, 20, 2, 1); box(LINE, x + 2, 20, 2, 1); }
  }
  box('#b04a3a', 9, 24, 1, 4); box('#b04a3a', 23, 24, 1, 4);
}

// A fluted column standing against the wall.
function drawPillar(box) {
  box(LINE, 1, 7, 14, 5); box('#f7f4ec', 2, 8, 12, 2); box('#d9d3c5', 3, 10, 10, 1);
  box(LINE, 3, 11, 10, 17); box('#efeadf', 4, 12, 8, 16); for (const x of [5, 7, 9, 11]) box('#c9c2b2', x, 12, 1, 16);
  box(LINE, 1, 27, 14, 5); box('#f7f4ec', 2, 28, 12, 1); box('#d9d3c5', 2, 29, 12, 2);
}

// An oil lamp on a bracket.
function drawLamp(box) {
  box('#8a6a2f', 7, 19, 2, 6); box('#8a6a2f', 5, 24, 6, 1);
  box(LINE, 3, 15, 11, 5); box('#c8642f', 4, 16, 8, 3); box('#e78d55', 4, 16, 8, 1);
  box('#ff9d3a', 11, 11, 3, 4); box('#ffe694', 12, 12, 1, 3); box('#ff9d3a', 12, 9, 1, 2);
}

// Athena's owls, carved between two olive branches.
function drawOwls(box) {
  box(LINE, 1, 9, 30, 15); box('#2f5f93', 2, 10, 28, 13); box('#f2c75a', 2, 10, 28, 1); box('#f2c75a', 2, 22, 28, 1);
  for (const x of [9, 22]) {
    disc(box, LINE, x, 17, 5, 5); box(LINE, x - 5, 11, 3, 3); box(LINE, x + 3, 11, 3, 3); // ears, wings and body
    disc(box, '#c08a4e', x, 17, 4, 4); box('#c08a4e', x - 4, 12, 2, 2); box('#c08a4e', x + 3, 12, 2, 2); box('#8d5c35', x - 4, 16, 1, 4); box('#8d5c35', x + 4, 16, 1, 4);
    box('#fff3cf', x - 3, 14, 3, 3); box('#fff3cf', x + 1, 14, 3, 3); box(LINE, x - 2, 15); box(LINE, x + 2, 15); box('#ff9d3a', x, 16, 1, 2);
    for (const y of [18, 20]) box('#ecd0a0', x - 1, y, 3, 1);
  }
  for (const [x, y] of [[3, 13], [4, 16], [3, 19], [27, 13], [26, 16], [27, 19], [15, 13], [16, 16], [15, 19]]) box('#8fc06a', x, y, 2, 1);
}

// A Greek ship drawn up at the water's edge.
function drawSail(box) {
  box('#5b3b22', 15, 4, 2, 18); box(LINE, 5, 5, 22, 11); box('#f6efe0', 6, 6, 20, 9); for (const x of [9, 15, 21]) box('#c0402f', x, 6, 3, 9);
  box(LINE, 2, 18, 28, 7); box('#8d5c35', 3, 19, 26, 5); box('#b88a58', 3, 19, 26, 1); box(LINE, 1, 14, 3, 6); box('#8d5c35', 2, 15, 1, 5); box(LINE, 28, 13, 3, 7); box('#8d5c35', 29, 14, 1, 5);
  box('#ffffff', 5, 21, 3, 2); box(LINE, 6, 21, 1, 2);
}

// A long blue rug with the key pattern down both sides.
function drawRug(box) {
  box(LINE, 1, 3, 62, 26); box('#f2e6c8', 2, 4, 60, 24); box('#2f6f9f', 4, 11, 56, 10);
  const along = (x0, y0) => { for (let x = x0; x < 58; x += 8) { box('#2f6f9f', x, y0, 6, 1); box('#2f6f9f', x, y0, 1, 4); box('#2f6f9f', x + 5, y0, 1, 3); box('#2f6f9f', x + 2, y0 + 2, 4, 1); box('#2f6f9f', x, y0 + 4, 8, 1); } };
  along(4, 5); along(4, 22);
  for (let x = 10; x < 56; x += 14) { disc(box, '#f2c75a', x + 2, 16, 3, 3); disc(box, '#2f6f9f', x + 2, 16, 1, 1); }
}

// A round pebble mosaic of a leaping dolphin.
function drawMosaic(box) {
  disc(box, '#8b8578', 16, 16, 15, 14); disc(box, '#f2ede1', 16, 16, 14, 13); disc(box, '#2f6f9f', 16, 16, 12, 11); disc(box, '#bfe0ee', 16, 16, 10, 9);
  for (const [x, y, w] of [[10, 15, 4], [11, 13, 7], [12, 12, 8], [14, 11, 6], [18, 14, 5], [20, 16, 3], [21, 18, 3]]) box('#3b5f86', x, y, w, 2);
  box('#3b5f86', 15, 9, 2, 2); box('#3b5f86', 20, 20, 5, 1); box('#3b5f86', 8, 16, 3, 1); box('#ffffff', 11, 14, 1, 1);
  for (const x of [9, 14, 19]) box('#ffffff', x, 22, 3, 1);
}

// Olives and leaves blown off a tree.
function drawLeaves(box) {
  for (const [x, y] of [[5, 7], [17, 4], [25, 12], [10, 17], [20, 21], [6, 26], [27, 26]]) { box('#6f8f4a', x, y, 4, 1); box('#9dbb74', x + 1, y - 1, 3, 1); }
  for (const [x, y] of [[12, 9], [23, 6], [4, 15], [16, 25], [27, 19]]) { box('#4a3a5a', x, y, 2, 2); box('#8a76a0', x, y, 1, 1); }
}
