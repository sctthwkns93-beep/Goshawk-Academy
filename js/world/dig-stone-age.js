// The Stone Age level of the Time Machine, drawn in code: floors, walls and the pieces built into them, and the
// things no finished era could lend it (standing stones, the boulder, the runaway pot and the Walking Stone).
// The rest are stand-ins for now (dig-stand-ins.js). Scott's pictures will take over from both by name.
const LINE = '#2b2230';
const W = 256;
const H = 256;

const floor = (col) => ({ sheet: 'digStone', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digStone', col, row: 4 });
export const STONE_FLOORS = { stn_earth: floor(0), stn_turf: floor(4), stn_leaves: floor(8), stn_ring: floor(12) };
export const STONE_WALLS = { stn_drystone: wall(0), stn_downs: wall(3), stn_wood: wall(6), stn_dawn: wall(9) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  stn_sunrise: [192, 64, 32, 32, 0, 0, 'wall'],
  stn_farring: [224, 64, 32, 32, 0, 0, 'wall'],
  stn_fire: [0, 96, 16, 32, 0, 0, 'wall'],
  stn_antlers: [16, 96, 16, 32, 0, 0, 'wall'],
  stn_sheep: [32, 96, 16, 32, 0, 0, 'wall'],
  stn_toadstools: [48, 96, 16, 32, 0, 0, 'wall'],
  stn_doorway: [64, 96, 32, 32, 0, 0, 'wall'],
  stn_shelf: [96, 96, 32, 32, 0, 0, 'wall'],
  stn_hide: [128, 96, 32, 32, 0, 0, 'wall'],
  stn_spiral: [160, 96, 32, 32, 0, 0, 'wall'],
  stn_oak: [192, 96, 32, 32, 0, 0, 'wall'],
  stn_ferns: [224, 96, 32, 32, 0, 0, 'wall'],
  stn_rug: [0, 128, 64, 32, 0, 0, 'floor'],
  stn_track: [64, 128, 64, 32, 0, 0, 'floor'],
  stn_cup: [128, 128, 32, 32, 0, 0, 'floor'],
  stn_flowers: [160, 128, 32, 32, 0, 0, 'floor'],
  stn_mound: [192, 128, 32, 32, 0, 0, 'wall'],
  stn_deer: [224, 128, 32, 32, 0, 0, 'wall'],
};
// Things that stand in a room, or walk about in it.
const STANDING = {
  stn_walker: [0, 160, 56, 80, 0, 0],
  stn_walker_dizzy: [56, 160, 56, 80, 0, 0],
  stn_arch: [112, 160, 48, 48, 3, 1],
  stn_stone: [160, 160, 16, 38, 1, 1],
  stn_boulder: [176, 160, 22, 22, 0, 0],
  stn_runner: [200, 160, 20, 27, 0, 0],
};
export const STONE_PROPS = {
  ...Object.fromEntries(Object.entries(BUILT_IN).map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digStone', sx, sy, w, h, block: [bw, bh], layer }])),
  ...Object.fromEntries(Object.entries(STANDING).map(([name, [sx, sy, w, h, bw, bh]]) => [name, { sheet: 'digStone', sx, sy, sw: w, sh: h, w, h, block: [bw, bh] }])),
};

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawStoneSheet() {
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
  [drawEarth, drawTurf, drawLeaves, drawRing].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawDrystone, drawDowns, drawWood, drawDawn].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { stn_sunrise: drawSunrise, stn_farring: drawFarRing, stn_fire: drawFire, stn_antlers: drawAntlers, stn_sheep: drawSheep, stn_toadstools: drawToadstools,
    stn_doorway: drawDoorway, stn_shelf: drawShelf, stn_hide: drawHide, stn_spiral: drawSpiral, stn_oak: drawOak, stn_ferns: drawFerns,
    stn_rug: drawRug, stn_track: drawTrack, stn_cup: drawCup, stn_flowers: drawFlowers, stn_mound: drawMound, stn_deer: drawDeer,
    stn_walker: (box) => drawWalker(box, false), stn_walker_dizzy: (box) => drawWalker(box, true), stn_arch: drawArch, stn_stone: drawStone, stn_boulder: drawBoulder, stn_runner: drawRunner };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name] || STANDING[name]; piece(x, y, w, h, draw); }
  return c;
}

function disc(box, colour, cx, cy, rx, ry = rx) {
  for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); box(colour, cx - w, cy + y, w * 2 + 1, 1); }
}

// ---------- Floors, 64 x 64, joining up on every side ----------
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };

// The village: earth trodden hard, with flat stones let into it.
function drawEarth(box) {
  const roll = dice(23);
  const mark = wrapped(box);
  box('#b08d62', 0, 0, 64, 64);
  for (let i = 0; i < 26; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark(i % 2 ? '#a07d54' : '#bd9b70', x, y, 5 + Math.floor(roll() * 7), 2); }
  for (const [x, y, w, h] of [[4, 5, 15, 10], [34, 12, 18, 11], [14, 33, 17, 12], [46, 40, 15, 10], [58, 60, 14, 9], [30, 54, 12, 8]]) {
    mark('#84663f', x + 1, y, w - 2, h); mark('#84663f', x, y + 1, w, h - 2); mark('#a8a296', x + 1, y + 1, w - 2, h - 2); mark('#c3bdb0', x + 2, y + 1, w - 4, 1); mark('#c3bdb0', x + 1, y + 2, 1, h - 5); mark('#8d877c', x + 2, y + h - 2, w - 4, 1); mark('#96907f', x + 5, y + 4, 4, 1);
  }
  for (let i = 0; i < 16; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#d9bf7a', x, y, 3, 1); }
}

// The stone circle: short downland grass, worn to the chalk in places.
function drawTurf(box) {
  const roll = dice(91);
  const mark = wrapped(box);
  box('#86b04f', 0, 0, 64, 64);
  for (let i = 0; i < 12; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 12 + Math.floor(roll() * 12); mark('#7ca648', x + 2, y, w - 4, 7); mark('#7ca648', x, y + 2, w, 3); }
  for (let i = 0; i < 40; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#668e38', x, y, 1, 2); mark('#a4ca68', x + 1, y - 1 < 0 ? 63 : y - 1, 1, 2); }
  for (const [x, y] of [[10, 14], [44, 30], [22, 50]]) { mark('#cfd3b4', x, y, 8, 3); mark('#eceede', x + 1, y, 5, 2); }
  for (let i = 0; i < 5; i++) { const x = Math.floor(roll() * 62); const y = Math.floor(roll() * 62); mark('#ffffff', x, y, 2, 2); mark('#f4c542', x, y + 1, 1, 1); }
}

// The forest: dark soil under fallen leaves.
function drawLeaves(box) {
  const roll = dice(67);
  const mark = wrapped(box);
  box('#6f6a3a', 0, 0, 64, 64);
  for (let i = 0; i < 12; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 10 + Math.floor(roll() * 12); mark('#667f3a', x + 2, y, w - 4, 6); mark('#667f3a', x, y + 2, w, 2); }
  const LEAF = ['#b5793a', '#c99a45', '#93582f', '#a8863c'];
  for (let i = 0; i < 46; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const c = LEAF[i % 4]; mark('#55502c', x, y + 2, 4, 1); mark(c, x, y, 3, 2); mark(c, x + 1, y - 1 < 0 ? 63 : y - 1, 2, 1); }
  for (let i = 0; i < 7; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#55502c', x, y + 1, 9, 1); mark('#8b6844', x, y, 9, 1); }
}

// Inside the great ring: grass with swept chalk showing through, kept plain for the fight.
function drawRing(box) {
  const roll = dice(37);
  const mark = wrapped(box);
  box('#9fb870', 0, 0, 64, 64);
  for (let i = 0; i < 10; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 16 + Math.floor(roll() * 14); mark('#a9c07c', x + 3, y, w - 6, 9); mark('#a9c07c', x, y + 3, w, 3); }
  for (let i = 0; i < 26; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#87a258', x, y, 1, 2); mark('#bccf92', x + 1, y, 1, 1); }
  for (let i = 0; i < 9; i++) mark('#dfe3c8', Math.floor(roll() * 64), Math.floor(roll() * 64), 3, 1);
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The village: thin flat stones laid without mortar, under a turf roof.
function drawDrystone(box) {
  box('#6b655c', 0, 0, 16, 32);
  box('#6f9a42', 0, 0, 16, 5); box('#8cb658', 0, 0, 16, 2); for (const x of [2, 7, 12]) box('#527530', x, 5, 2, 2);
  const ROWS = [[7, 4, 5], [12, 4, 12], [17, 5, 2], [23, 3, 9], [27, 4, 14]];
  ROWS.forEach(([y, h, at], i) => { for (const x of [at - 16, at]) { box(i % 2 ? '#a39c8f' : '#948d81', x + 1, y, 15, h); box('#bdb6a8', x + 1, y, 15, 1); box('#7d776c', x + 1, y + h - 1, 15, 1); } });
  box('#4f4a43', 0, 31, 16, 1);
}

// The downs: a wide sky over green hills.
function drawDowns(box) {
  box('#8fd0ec', 0, 0, 16, 32); box('#c4e7f4', 0, 8, 16, 6); box('#8fb87c', 0, 14, 16, 6); box('#a8cb90', 0, 14, 16, 1);
  box('#79a648', 0, 20, 16, 12); box('#98c463', 0, 20, 16, 1); for (const [x, y] of [[3, 24], [11, 27], [6, 29]]) box('#628c38', x, y, 3, 1); box('#628c38', 0, 31, 16, 1);
}

// The forest: trunk behind trunk, going back into the dark.
function drawWood(box) {
  box('#2e4a34', 0, 0, 16, 32); box('#3d5f3c', 0, 0, 16, 7); for (const x of [1, 6, 11]) box('#527a45', x, 2, 4, 3); box('#3d5f3c', 3, 7, 5, 2);
  box('#4a4434', 9, 7, 3, 22); box('#5c543f', 9, 7, 1, 22); box('#6b5137', 2, 6, 5, 25); box('#85674a', 3, 6, 1, 25); box('#503b27', 6, 6, 1, 25); box('#503b27', 4, 14, 2, 1); box('#503b27', 3, 22, 2, 1);
  box('#4d6b33', 0, 28, 16, 4); for (const x of [0, 5, 9, 13]) box('#6b8d44', x, 27, 2, 2); box('#3b5328', 0, 31, 16, 1);
}

// The great ring at sunrise.
function drawDawn(box) {
  box('#7fb6dc', 0, 0, 16, 32); box('#b9d3dc', 0, 6, 16, 4); box('#f4d9a6', 0, 10, 16, 4); box('#f8bf7c', 0, 14, 16, 4);
  box('#6f8f63', 0, 18, 16, 5); box('#8aab78', 0, 18, 16, 1); box('#86a457', 0, 23, 16, 9); box('#a9c47a', 0, 23, 16, 1); box('#6c8a42', 0, 31, 16, 1);
}

// ---------- Built into the walls and floors ----------

// The sun coming up between two stones.
function drawSunrise(box) {
  disc(box, '#ffe9a8', 16, 16, 9, 9); disc(box, '#ffd24a', 16, 16, 6, 6); box('#6f8f63', 0, 18, 32, 5); box('#8aab78', 0, 18, 32, 1); box('#86a457', 0, 23, 32, 9); box('#a9c47a', 0, 23, 32, 1); box('#6c8a42', 0, 31, 32, 1); box('#f8dc8c', 12, 24, 9, 1); box('#d9cf85', 13, 26, 7, 1);
  for (const x of [1, 25]) tall(box, x, 8, 6, 20);
}
// A standing stone: left, top, width, height.
function tall(box, x, y, w, h) {
  box(LINE, x, y + 1, w, h - 1); box(LINE, x + 1, y, w - 2, 1); box('#a9a79e', x + 1, y + 1, w - 2, h - 2); box('#c8c6bb', x + 1, y + 1, 1, h - 2); box('#7f7d76', x + w - 2, y + 2, 1, h - 3);
}

// A ring of stones, far off on the hill.
function drawFarRing(box) {
  for (const [x, y, h] of [[3, 15, 5], [9, 13, 6], [22, 13, 6], [28, 15, 5]]) tall(box, x - 1, y, 4, h);
  for (const [x, h] of [[6, 10], [12, 11], [18, 11], [24, 10]]) tall(box, x, 26 - h, 4, h);
  box(LINE, 11, 12, 12, 4); box('#c8c6bb', 12, 13, 10, 1); box('#a9a79e', 12, 14, 10, 1);
}

// A fire in a stone bowl on a ledge.
function drawFire(box) {
  box(LINE, 3, 19, 10, 6); box('#8d877c', 4, 20, 8, 4); box('#b5afa2', 4, 20, 8, 1); box(LINE, 1, 25, 14, 3); box('#a39c8f', 2, 26, 12, 1);
  disc(box, '#ff8a2a', 8, 15, 4, 4); box('#ff8a2a', 7, 8, 2, 4); disc(box, '#ffd24a', 8, 16, 2, 3); box('#fff3b0', 7, 16, 2, 3);
}

// Red deer antlers hung on the stones.
function drawAntlers(box) {
  box(LINE, 5, 21, 6, 5); box('#8d5c35', 6, 22, 4, 3);
  for (const s of [0, 1]) { const at = (x, y, w, h) => { const l = s ? 16 - x - w : x; box(LINE, l - 1, y - 1, w + 2, h + 2); }; const on = (x, y, w, h) => box('#e5d3ac', s ? 16 - x - w : x, y, w, h);
    const BITS = [[5, 16, 2, 6], [3, 12, 2, 6], [2, 8, 2, 5], [5, 11, 1, 3]]; BITS.forEach((b) => at(...b)); BITS.forEach((b) => on(...b)); }
}

// A woolly brown sheep on the hill.
function drawSheep(box) {
  box(LINE, 3, 21, 1, 4); box(LINE, 10, 21, 1, 4); disc(box, LINE, 7, 18, 6, 4); disc(box, '#b79a78', 7, 18, 5, 3); box('#d3ba98', 4, 16, 5, 1);
  box(LINE, 11, 14, 5, 6); box('#5c4634', 12, 15, 3, 4); box('#ffffff', 13, 16, 1, 1); box(LINE, 11, 13, 2, 2);
}

// Red toadstools at the foot of a tree.
function drawToadstools(box) {
  for (const [x, y, r] of [[5, 22, 4], [12, 25, 3]]) { box(LINE, x - 1, y, 4, 8); box('#f3ead3', x, y, 2, 7); disc(box, LINE, x + 1, y - 1, r, 3); disc(box, '#d5402f', x + 1, y - 1, r - 1, 2); box('#ffffff', x - 1, y - 2, 1, 1); box('#ffffff', x + 2, y - 1, 1, 1); }
}

// A low stone doorway with a hide hung across it.
function drawDoorway(box) {
  box(LINE, 5, 8, 22, 24); box('#c3bdb0', 6, 9, 20, 4); box('#a39c8f', 6, 12, 20, 1); box('#a8a296', 6, 13, 4, 19); box('#a8a296', 22, 13, 4, 19); box('#c3bdb0', 6, 13, 1, 19); box(LINE, 9, 13, 14, 19);
  box('#a8703f', 10, 14, 12, 15); box('#c08a54', 11, 14, 2, 14); box('#8a5930', 17, 14, 2, 15); box('#8a5930', 21, 15, 1, 13); box('#a8703f', 12, 29, 3, 1); box('#a8703f', 18, 29, 2, 1); box('#f0e2c0', 13, 19, 2, 2); box('#f0e2c0', 15, 21, 2, 2); box('#f0e2c0', 13, 23, 2, 2);
}

// Stone shelves with pots, a bowl and a carved ball.
function drawShelf(box) {
  box(LINE, 1, 8, 30, 21); box('#5a544c', 2, 9, 28, 19); for (const y of [17, 27]) { box('#c3bdb0', 1, y, 30, 1); box('#948d81', 1, y + 1, 30, 1); } box('#a39c8f', 15, 9, 2, 19); box('#a39c8f', 2, 9, 1, 19); box('#a39c8f', 29, 9, 1, 19);
  const pot = (x, y, w, h) => { box(LINE, x, y, w, h); box('#b96f43', x + 1, y + 1, w - 2, h - 1); box('#d98f5f', x + 1, y + 1, 1, h - 1); for (let i = y + 3; i < y + h; i += 2) box('#8a4c2b', x + 1, i, w - 2, 1); };
  pot(4, 11, 7, 6); pot(19, 10, 8, 7); pot(5, 20, 8, 7); disc(box, LINE, 21, 24, 3, 3); disc(box, '#9ca7a4', 21, 24, 2, 2); box('#d0dad6', 20, 23, 1, 1); box('#d0dad6', 22, 24, 1, 1); box('#e5d3ac', 25, 26, 4, 1);
}

// An animal skin stretched on a frame to dry.
function drawHide(box) {
  for (const x of [4, 26]) { box(LINE, x - 1, 7, 4, 24); box('#8d6844', x, 8, 2, 22); } for (const y of [8, 26]) { box(LINE, 2, y - 1, 28, 4); box('#a57d54', 3, y, 26, 2); }
  box(LINE, 9, 12, 14, 12); box(LINE, 7, 11, 4, 4); box(LINE, 21, 11, 4, 4); box(LINE, 7, 21, 4, 4); box(LINE, 21, 21, 4, 4); box('#d3a877', 10, 13, 12, 10); for (const [x, y] of [[8, 12], [22, 12], [8, 22], [22, 22]]) box('#d3a877', x, y, 2, 2); box('#e7c698', 11, 14, 3, 7); box('#b98c5c', 18, 15, 3, 4);
  for (const [x, y] of [[6, 11], [25, 11], [6, 24], [25, 24]]) box('#f0e2c0', x, y, 1, 1);
}

// A big stone carved with spirals.
function drawSpiral(box) {
  box(LINE, 3, 9, 26, 20); box(LINE, 1, 12, 30, 15); box('#a9a79e', 4, 10, 24, 18); box('#a9a79e', 2, 13, 28, 13); box('#c8c6bb', 4, 10, 24, 1); box('#7f7d76', 4, 27, 24, 1);
  for (const cx of [9, 22]) { const C = '#5f5d57'; box(C, cx - 4, 14, 9, 1); box(C, cx + 4, 14, 1, 9); box(C, cx - 4, 23, 9, 1); box(C, cx - 4, 17, 1, 7); box(C, cx - 4, 17, 7, 1); box(C, cx + 2, 17, 1, 4); box(C, cx - 2, 20, 5, 1); box(C, cx - 2, 19, 1, 1); }
}

// The trunk of a huge old oak.
function drawOak(box) {
  box('#3d5f3c', 0, 0, 32, 9); for (const [x, y] of [[1, 2], [7, 5], [13, 1], [20, 4], [26, 2]]) { box('#527a45', x, y, 6, 3); box('#6b9655', x + 1, y, 3, 1); }
  box(LINE, 7, 6, 18, 22); box(LINE, 4, 25, 24, 6); box('#7a5b3c', 8, 6, 16, 22); box('#7a5b3c', 5, 26, 22, 4); box('#97744f', 9, 6, 3, 21); box('#5c4229', 21, 6, 3, 23); for (const [x, y, h] of [[13, 8, 7], [18, 11, 9], [14, 20, 6]]) box('#5c4229', x, y, 1, h);
  disc(box, LINE, 16, 15, 3, 3); disc(box, '#33251a', 16, 15, 2, 2); box('#ffd24a', 15, 15, 1, 1); box('#ffd24a', 17, 15, 1, 1);
}

// A bank of ferns.
function drawFerns(box) {
  for (const [x, top, c, l] of [[6, 15, '#3f6b34', '#5d8f47'], [25, 14, '#3f6b34', '#5d8f47'], [15, 11, '#4c7d3c', '#79ad58']]) {
    box(c, x, top, 1, 32 - top);
    for (let i = 0; i < 5; i++) { const w = 3 + i; const y = top + 1 + i * 3; for (let k = 1; k <= w; k++) { const d = Math.floor((k * k) / 12); box(c, x - k, y + d, 1, 2); box(c, x + k, y + d, 1, 2); box(l, x - k, y + d, 1, 1); box(l, x + k, y + d, 1, 1); } }
  }
}

// A rug of soft brown skin.
function drawRug(box) {
  const shape = (c, n) => { box(c, 10 - n, 6 - n, 44 + n * 2, 20 + n * 2); for (const [x, y] of [[3, 3], [51, 3], [3, 23], [51, 23]]) box(c, x - n, y - n, 10 + n * 2, 6 + n * 2); box(c, 0, 13 - n, 12, 6 + n * 2); };
  shape(LINE, 1); shape('#a8703f', 0); box('#c08a54', 14, 9, 36, 14); box('#d3a06c', 20, 12, 24, 8);
  for (const [x, y] of [[13, 8], [30, 7], [47, 10], [16, 21], [38, 22], [50, 20]]) box('#8a5930', x, y, 3, 1);
}

// A walkway of split planks across the wet ground.
function drawTrack(box) {
  box('#4f5a3a', 0, 5, 64, 22); box('#5f7a86', 0, 7, 64, 18); for (const [x, y] of [[4, 9], [30, 23], [50, 8]]) box('#86a4ae', x, y, 7, 1);
  for (let x = 2; x < 64; x += 20) { box(LINE, x, 3, 4, 26); box('#6b4e33', x + 1, 4, 2, 24); }
  for (const [y, at] of [[11, 27], [16, 44]]) { box(LINE, 0, y - 1, 64, 6); box('#a57d54', 0, y, 64, 4); box('#c39a6c', 0, y, 64, 1); box('#7d5c3b', 0, y + 3, 64, 1); box(LINE, at, y, 1, 4); box('#7d5c3b', at - 15, y + 2, 9, 1); }
}

// A flat rock carved with cups and rings.
function drawCup(box) {
  disc(box, '#5f7a3a', 16, 17, 15, 12); disc(box, '#7f7d76', 16, 16, 14, 11); disc(box, '#a9a79e', 16, 15, 13, 10); disc(box, '#bab8ae', 14, 13, 9, 6);
  for (const [x, y] of [[11, 14], [22, 17]]) { disc(box, '#6f6d66', x, y, 5, 4); disc(box, '#b1afa5', x, y, 4, 3); disc(box, '#6f6d66', x, y, 2, 2); disc(box, '#b1afa5', x, y, 1, 1); box('#4d4b46', x, y, 1, 1); } box('#6f6d66', 18, 9, 2, 2); box('#6f6d66', 12, 21, 2, 2);
}

// A patch of wild flowers.
function drawFlowers(box) {
  for (const [x, y, c] of [[5, 7, '#f4c542'], [14, 4, '#ffffff'], [24, 8, '#5b8fd6'], [9, 16, '#ffffff'], [19, 15, '#f4c542'], [27, 20, '#ffffff'], [6, 25, '#5b8fd6'], [16, 26, '#f4c542']]) { box('#3f6b2c', x, y + 2, 1, 5); box('#3f6b2c', x - 2, y + 4, 5, 1); box(c, x - 2, y - 1, 5, 3); box(c, x - 1, y - 2, 3, 5); box('#c2702f', x - 1, y, 2, 1); }
}

// A grassy burial mound with a stone doorway.
function drawMound(box) {
  disc(box, '#56782f', 16, 26, 15, 12); box('#79a648', 0, 27, 32, 5); disc(box, '#8cb658', 16, 26, 14, 11); disc(box, '#a4ca68', 12, 20, 7, 3); box('#79a648', 0, 27, 32, 5); box('#628c38', 0, 31, 32, 1);
  tall(box, 9, 18, 5, 11); tall(box, 18, 18, 5, 11); box(LINE, 14, 20, 4, 9); box(LINE, 8, 15, 16, 5); box('#c8c6bb', 9, 16, 14, 1); box('#a9a79e', 9, 17, 14, 2);
}

// A red deer looking out between the trees.
function drawDeer(box) {
  const C = '#a8623a'; const L = '#c98557';
  for (const x of [10, 13, 20, 23]) { box(LINE, x - 1, 22, 4, 9); box('#8a4c2b', x, 22, 2, 8); }
  box(LINE, 8, 16, 18, 9); box(C, 9, 17, 16, 7); box(L, 10, 17, 13, 2); box('#f0e2c0', 24, 18, 2, 3);
  box(LINE, 5, 11, 7, 10); box(C, 6, 12, 5, 9); box(LINE, 1, 9, 9, 6); box(C, 2, 10, 7, 4); box(LINE, 2, 12, 1, 1); box('#ffffff', 5, 11, 1, 1); box(L, 7, 8, 3, 2);
  for (const [x, y, w, h] of [[6, 2, 1, 7], [4, 3, 2, 1], [4, 1, 1, 2], [9, 1, 1, 8], [10, 4, 3, 1], [12, 1, 1, 3]]) box('#e5d3ac', x, y, w, h);
}

// ---------- Standing in the room ----------

// Two tall stones with a third laid across the top.
function drawArch(box) {
  for (const x of [3, 33]) { tall(box, x, 12, 12, 36); box('#8f8d85', x + 4, 22, 4, 1); box('#8f8d85', x + 3, 35, 5, 1); box('#7f9a58', x + 1, 44, 5, 3); }
  box(LINE, 0, 1, 48, 13); box(LINE, 1, 0, 46, 15); box('#a9a79e', 1, 2, 46, 11); box('#a9a79e', 2, 1, 44, 13); box('#c8c6bb', 2, 1, 44, 2); box('#7f7d76', 2, 12, 44, 2); box('#8f8d85', 12, 6, 7, 1); box('#8f8d85', 30, 9, 6, 1); box('#7f9a58', 36, 1, 7, 2);
}

// One standing stone.
function drawStone(box) {
  box(LINE, 1, 4, 14, 34); box(LINE, 3, 1, 10, 4); box(LINE, 4, 0, 7, 2); box('#a9a79e', 2, 5, 12, 32); box('#a9a79e', 4, 2, 8, 4); box('#a9a79e', 5, 1, 5, 2); box('#c8c6bb', 3, 4, 2, 31); box('#c8c6bb', 5, 1, 4, 1); box('#7f7d76', 12, 6, 2, 31);
  box('#8f8d85', 6, 12, 4, 1); box('#8f8d85', 8, 23, 3, 1); box('#7f9a58', 2, 33, 6, 4); box('#9dbb70', 3, 33, 3, 1); box('#7f9a58', 9, 8, 3, 2);
}

// A cross little face: two eyes under a frown, and a mouth.
function face(box, x, y) {
  for (const ex of [x, x + 6]) { box('#ffffff', ex, y, 4, 4); box(LINE, ex + 1, y + 1, 2, 3); }
  box(LINE, x - 1, y - 2, 3, 1); box(LINE, x + 1, y - 1, 3, 1); box(LINE, x + 8, y - 2, 3, 1); box(LINE, x + 6, y - 1, 3, 1); box(LINE, x + 3, y + 6, 4, 1); box(LINE, x + 2, y + 7, 1, 1); box(LINE, x + 7, y + 7, 1, 1);
}

// The rolling boulder.
function drawBoulder(box) {
  disc(box, LINE, 11, 11, 10, 10); disc(box, '#8f8d85', 11, 11, 9, 9); disc(box, '#a9a79e', 10, 10, 7, 7); disc(box, '#c8c6bb', 7, 6, 3, 2); box('#6f6d66', 15, 15, 3, 1); box('#6f6d66', 4, 15, 3, 1); box('#7f9a58', 13, 2, 4, 2); face(box, 6, 9);
}

// The runaway pot: patterned clay on two small feet.
function drawRunner(box) {
  for (const x of [4, 12]) { box(LINE, x - 1, 23, 6, 4); box('#8a4c2b', x, 24, 4, 2); }
  disc(box, LINE, 10, 14, 9, 10); disc(box, '#c27a4b', 10, 14, 8, 9); box('#e0a074', 3, 10, 2, 8); box('#9a5832', 16, 10, 2, 9); box(LINE, 3, 1, 15, 5); box('#d98f5f', 4, 2, 13, 3); box('#9a5832', 4, 4, 13, 1);
  for (let x = 3; x < 17; x += 4) { if (x > 3 && x < 15) { box('#7a4023', x - 1, 7, 2, 1); box('#7a4023', x + 1, 8, 2, 1); } } box('#7a4023', 5, 21, 11, 1); face(box, 5, 12);
}

// The Walking Stone: a great old stone with a mossy top, a grumpy face and two stubby feet.
function drawWalker(box, dizzy) {
  const M = '#a9a79e'; const L = '#c8c6bb'; const D = '#7f7d76';
  for (const x of [8, 31]) { box(LINE, x, 70, 17, 9); box(LINE, x + 1, 79, 15, 1); box(D, x + 1, 71, 15, 8); box(M, x + 2, 72, 12, 3); }
  // Its outline, widest near the ground: [top, height, left, width].
  const SHAPE = [[0, 2, 19, 15], [2, 3, 14, 25], [5, 6, 10, 33], [11, 14, 8, 38], [25, 24, 6, 43], [49, 25, 4, 48]];
  for (const [y, h, x, w] of SHAPE) box(LINE, x, y, w, h + 1);
  for (const [y, h, x, w] of SHAPE) { const t = y ? y : 1; box(M, x + 1, t, w - 2, h); box(L, x + 1, t, 4, h); box(D, x + w - 6, t, 5, h); }
  box(LINE, 4, 74, 48, 1); box(D, 5, 71, 46, 3);
  // Moss, cracks and an old carved ring.
  box('#6f9a42', 15, 2, 23, 3); box('#6f9a42', 11, 5, 9, 4); box('#6f9a42', 27, 5, 13, 3); box('#8cb658', 20, 1, 12, 2); box('#8cb658', 13, 5, 5, 1); box('#6f9a42', 6, 60, 8, 5); box('#8cb658', 7, 60, 5, 1);
  for (const [x, y, w, h] of [[38, 14, 1, 6], [37, 20, 1, 4], [12, 50, 6, 1], [18, 51, 1, 5], [40, 55, 5, 1]]) box('#65635d', x, y, w, h);
  disc(box, '#8b8981', 28, 62, 6, 5); disc(box, M, 28, 62, 4, 3); disc(box, '#8b8981', 28, 62, 2, 1);
  if (dizzy) {
    for (const x of [13, 31]) { box(LINE, x - 1, 24, 13, 13); box('#ffffff', x, 25, 11, 11); const S = LINE; box(S, x + 1, 26, 9, 1); box(S, x + 9, 26, 1, 8); box(S, x + 2, 34, 8, 1); box(S, x + 2, 29, 1, 5); box(S, x + 2, 29, 5, 1); box(S, x + 6, 29, 1, 3); box(S, x + 4, 31, 3, 1); }
    disc(box, LINE, 27, 45, 6, 5); disc(box, '#7a3030', 27, 45, 5, 4); box('#e07a7a', 24, 47, 7, 2);
  } else {
    for (const x of [14, 31]) { box(LINE, x - 1, 26, 12, 11); box('#ffffff', x, 27, 10, 9); box(LINE, x + 3, 30, 5, 6); box('#ffffff', x + 4, 31, 2, 2); }
    for (let i = 0; i < 6; i++) { box('#55534e', 12 + i * 2, 21 + i, 3, 4); box('#55534e', 41 - i * 2, 21 + i, 3, 4); }
    box(LINE, 19, 44, 17, 3); box(LINE, 17, 46, 3, 3); box(LINE, 35, 46, 3, 3); box('#65635d', 20, 43, 15, 1);
  }
}
