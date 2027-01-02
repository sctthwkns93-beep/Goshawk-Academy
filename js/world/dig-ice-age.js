// The Ice Age level of the Time Machine, drawn in code: floors, walls and the pieces built into them, and the
// things no finished era could lend it (anything made of snow or ice, the mammoth, the tent and the bear).
// The rest are stand-ins for now (dig-stand-ins.js). Scott's pictures will take over from both by name.
const LINE = '#2b2230';
const W = 256;
const H = 288;

const floor = (col) => ({ sheet: 'digIce', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digIce', col, row: 4 });
export const ICE_FLOORS = { ice_sheet: floor(0), ice_snow: floor(4), ice_rock: floor(8), ice_den: floor(12) };
export const ICE_WALLS = { ice_cliff: wall(0), ice_plain: wall(3), ice_cave: wall(6), ice_deep: wall(9) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  ice_handprints: [192, 64, 32, 32, 0, 0, 'wall'],
  ice_bull: [224, 64, 32, 32, 0, 0, 'wall'],
  ice_torch: [0, 96, 16, 32, 0, 0, 'wall'],
  ice_fish: [16, 96, 16, 32, 0, 0, 'wall'],
  ice_dots: [32, 96, 16, 32, 0, 0, 'wall'],
  ice_crevice: [48, 96, 16, 32, 0, 0, 'wall'],
  ice_icicles: [64, 96, 32, 32, 0, 0, 'wall'],
  ice_frozen: [96, 96, 32, 32, 0, 0, 'wall'],
  ice_herd: [128, 96, 32, 32, 0, 0, 'wall'],
  ice_peaks: [160, 96, 32, 32, 0, 0, 'wall'],
  ice_pines: [192, 96, 32, 32, 0, 0, 'wall'],
  ice_horses: [224, 96, 32, 32, 0, 0, 'wall'],
  ice_hole: [0, 128, 32, 32, 0, 0, 'floor'],
  ice_prints: [32, 128, 32, 32, 0, 0, 'floor'],
  ice_cracks: [64, 128, 32, 32, 0, 0, 'floor'],
  ice_paint: [96, 128, 32, 32, 0, 0, 'floor'],
  ice_fur: [128, 128, 64, 32, 0, 0, 'floor'],
  ice_elk: [192, 128, 32, 32, 0, 0, 'wall'],
  ice_camp: [224, 128, 32, 32, 0, 0, 'wall'],
};
// Things that stand in a room, or walk about in it. One a little wider than the tiles it blocks is kept centred
// over them (foot, see dig-rooms.js).
const STANDING = {
  ice_bear: [0, 160, 68, 64, 0, 0],
  ice_bear_dizzy: [68, 160, 68, 64, 0, 0],
  ice_tent: [136, 160, 50, 46, 3, 1],
  ice_tusks: [188, 160, 48, 34, 3, 1],
  ice_spike: [238, 160, 16, 34, 1, 1],
  ice_pine: [0, 228, 24, 44, 1, 1],
  ice_block: [24, 228, 20, 22, 1, 1],
  ice_block_broken: [44, 228, 28, 14, 0, 0],
  ice_pile: [72, 228, 22, 17, 1, 1],
  ice_pile_broken: [94, 228, 28, 10, 0, 0],
  ice_imp: [122, 228, 18, 28, 0, 0],
  ice_roller: [140, 228, 24, 24, 0, 0],
  ice_mammoth: [164, 228, 30, 29, 0, 0],
  ice_icicle: [194, 228, 18, 42, 0, 0],
  ice_shard: [212, 228, 8, 18, 0, 0],
  ice_rocks: [222, 228, 31, 18, 2, 1],
  ice_rocks_broken: [222, 248, 30, 12, 0, 0],
};
export const ICE_PROPS = {
  ...Object.fromEntries(Object.entries(BUILT_IN).map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digIce', sx, sy, w, h, block: [bw, bh], layer }])),
  ...Object.fromEntries(Object.entries(STANDING).map(([name, [sx, sy, w, h, bw, bh]]) => [name, { sheet: 'digIce', sx, sy, sw: w, sh: h, w, h, block: [bw, bh], ...(bw && { foot: bw }) }])),
};

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawIceSheet() {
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
  [drawSheetIce, drawSnow, drawRock, drawDen].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawCliff, drawPlain, drawCave, drawDeep].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { ice_handprints: drawHands, ice_bull: drawBull, ice_torch: drawTorch, ice_fish: drawFish, ice_dots: drawDots, ice_crevice: drawCrevice, ice_icicles: drawIcicles, ice_frozen: drawFrozen,
    ice_herd: drawHerd, ice_peaks: drawPeaks, ice_pines: drawPines, ice_horses: drawHorses, ice_hole: drawHole, ice_prints: drawPrints, ice_cracks: drawCracks, ice_paint: drawPaint, ice_fur: drawFur,
    ice_elk: drawElk, ice_camp: drawCamp, ice_bear: (box) => drawBear(box, false), ice_bear_dizzy: (box) => drawBear(box, true), ice_tent: drawTent, ice_tusks: drawTusks, ice_spike: drawSpike,
    ice_pine: drawPine, ice_block: drawBlock, ice_block_broken: drawBlockBroken, ice_pile: drawPile, ice_pile_broken: drawPileBroken, ice_imp: drawImp, ice_roller: drawRoller, ice_mammoth: drawMammoth, ice_rocks: drawRocks, ice_rocks_broken: drawRocksBroken,
    ice_icicle: (box) => icicle(box, 9, 0, 8, 41), ice_shard: (box) => icicle(box, 4, 0, 3, 17) };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name] || STANDING[name]; piece(x, y, w, h, draw); }
  return c;
}

function disc(box, colour, cx, cy, rx, ry = rx) {
  for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); box(colour, cx - w, cy + y, w * 2 + 1, 1); }
}
// An icicle hanging point down: its middle, top, half its width at the top, and its length.
function icicle(box, cx, top, half, long) {
  for (let i = 0; i <= long; i++) { const w = Math.round(half * (1 - i / long) ** 0.8); box(LINE, cx - w - (i < long ? 1 : 0), top + i, w * 2 + (i < long ? 3 : 1), 1); if (i < long - 1) { box('#9fd6ee', cx - w, top + i, w * 2 + 1, 1); if (w > 0) { box('#e6f8ff', cx - w, top + i, Math.max(1, Math.floor(w * 0.7)), 1); box('#62aacb', cx + w - Math.floor(w * 0.3), top + i, Math.floor(w * 0.3) + 1, 1); } } }
}
// A slope-sided hill or peak with snow on top.
function peak(box, x, y, half, rise, light, dark, snow) {
  for (let i = 0; i <= half * rise; i++) { const w = Math.floor(i / rise); const at = y - Math.floor(half * rise) + i; box(light, x - w, at, w + 1, 1); box(dark, x + 1, at, w, 1); if (i < snow + (i % 2)) { box('#ffffff', x - w, at, w + 1, 1); box('#cfe2ee', x + 1, at, w, 1); } }
}

// ---------- Floors, 64 x 64, joining up on every side ----------
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };

// The ice cave: smooth blue ice with long shines and fine cracks.
function drawSheetIce(box) {
  const roll = dice(29);
  const mark = wrapped(box);
  box('#a9d8ea', 0, 0, 64, 64);
  for (let i = 0; i < 9; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 14 + Math.floor(roll() * 14); mark('#9bcfe4', x + 3, y, w - 6, 8); mark('#9bcfe4', x, y + 3, w, 3); }
  for (const [x, y, n] of [[8, 10, 9], [40, 6, 6], [26, 34, 10], [52, 44, 7], [10, 52, 6]]) for (let i = 0; i < n; i++) { mark('#d6f0f8', x + i, y - i + 64, 2, 1); mark('#d6f0f8', x + i + 4, y - i + 64, 1, 1); mark('#d6f0f8', x + i, y - i, 2, 1); mark('#d6f0f8', x + i + 4, y - i, 1, 1); }
  for (const [x, y] of [[30, 12], [4, 34], [44, 56]]) { mark('#7fb9d2', x, y, 6, 1); mark('#7fb9d2', x + 5, y + 1, 4, 1); mark('#7fb9d2', x + 8, y + 2, 1, 4); mark('#7fb9d2', x + 9, y + 1, 5, 1); }
}

// The snowy plain: soft snow, blown into low ridges, with a few stalks of grass.
function drawSnow(box) {
  const roll = dice(83);
  const mark = wrapped(box);
  box('#eef5fa', 0, 0, 64, 64);
  for (let r = 0; r < 4; r++) for (let x = 0; x < 64; x += 2) { const y = r * 16 + 6 + Math.round(Math.sin((x / 64) * Math.PI * 2 + r * 1.9) * 3); if ((x + r * 18) % 64 < 38) { mark('#d3e2ee', x, y, 2, 2); mark('#ffffff', x, y - 1, 2, 1); } }
  for (let i = 0; i < 16; i++) mark('#dce9f2', Math.floor(roll() * 64), Math.floor(roll() * 64), 2, 1);
  for (const [x, y] of [[12, 20], [47, 31], [25, 55]]) { mark('#b59a5e', x, y, 1, 4); mark('#b59a5e', x + 2, y - 1, 1, 5); mark('#cdb679', x + 4, y + 1, 1, 3); mark('#ffffff', x - 1, y + 4, 7, 1); }
}

// The painted cave: warm worn rock.
function drawRock(box) {
  const roll = dice(53);
  const mark = wrapped(box);
  box('#a98d70', 0, 0, 64, 64);
  for (let i = 0; i < 11; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 14 + Math.floor(roll() * 14); mark(i % 2 ? '#9f8266' : '#b3987c', x + 3, y, w - 6, 9); mark(i % 2 ? '#9f8266' : '#b3987c', x, y + 3, w, 3); }
  for (let i = 0; i < 12; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#86694f', x + 1, y + 3, 5, 1); mark('#c4ab90', x, y, 5, 2); mark('#98795d', x, y + 2, 6, 1); }
  for (const [x, y] of [[20, 14], [50, 40], [8, 48]]) { mark('#86694f', x, y, 7, 1); mark('#86694f', x + 6, y + 1, 1, 3); mark('#86694f', x + 7, y + 3, 5, 1); }
}

// The bear's den: pale packed snow over ice, kept plain for the fight.
function drawDen(box) {
  const roll = dice(97);
  const mark = wrapped(box);
  box('#cfe3ee', 0, 0, 64, 64);
  for (let i = 0; i < 9; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 16 + Math.floor(roll() * 14); mark('#d9ebf4', x + 3, y, w - 6, 9); mark('#d9ebf4', x, y + 3, w, 3); }
  for (let i = 0; i < 20; i++) mark(i % 2 ? '#bdd5e3' : '#eef7fb', Math.floor(roll() * 64), Math.floor(roll() * 64), 3, 1);
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The ice cave: tall faces of blue ice.
function drawCliff(box) {
  box('#6fb4d0', 0, 0, 16, 32); box('#8fcbe1', 0, 0, 5, 30); box('#b6e1f0', 0, 2, 2, 26); box('#5a9dbb', 5, 0, 1, 32); box('#7cc0d9', 6, 4, 6, 26); box('#a5d8ea', 6, 4, 1, 24); box('#4f8fae', 12, 2, 4, 28); box('#6fb4d0', 12, 2, 1, 26);
  box('#f4fbff', 0, 0, 16, 3); for (const [x, h] of [[1, 3], [6, 5], [11, 2]]) box('#f4fbff', x, 3, 3, h); box('#3f7a98', 0, 30, 16, 2); box('#d8eef6', 0, 29, 16, 1);
}

// The plain: a pale winter sky over white hills.
function drawPlain(box) {
  box('#9cc9e6', 0, 0, 16, 32); box('#c3dff0', 0, 7, 16, 6); box('#e2eff7', 0, 12, 16, 3); box('#c9dcea', 0, 15, 16, 7); box('#e4eff6', 0, 15, 16, 1); box('#f2f8fc', 0, 21, 16, 11); box('#ffffff', 0, 21, 16, 1);
  box('#d3e2ee', 2, 26, 7, 1); box('#d3e2ee', 10, 29, 4, 1); box('#bcd0df', 0, 31, 16, 1);
}

// The painted cave: pale smooth rock, just right to paint on.
function drawCave(box) {
  box('#d2b48c', 0, 0, 16, 32); box('#8b6b4e', 0, 0, 16, 4); for (const [x, h] of [[0, 3], [5, 5], [10, 2], [13, 4]]) box('#8b6b4e', x, 4, 3, h); box('#a98767', 0, 0, 16, 1);
  box('#dfc5a0', 1, 11, 6, 2); box('#c5a57c', 9, 16, 6, 1); box('#c5a57c', 2, 23, 5, 1); box('#dfc5a0', 10, 21, 4, 1); box('#9c7a5a', 0, 28, 16, 4); box('#b8966f', 0, 28, 16, 1); box('#7a5c43', 0, 31, 16, 1);
}

// The den: dark blue ice, far underground.
function drawDeep(box) {
  box('#3c6f90', 0, 0, 16, 32); box('#4d85a6', 1, 4, 5, 25); box('#6aa3c0', 1, 4, 1, 23); box('#325f7d', 7, 2, 2, 28); box('#467c9d', 9, 6, 6, 24); box('#6aa3c0', 9, 6, 1, 20); box('#2a5069', 0, 0, 16, 3);
  for (const [x, h] of [[2, 5], [7, 3], [12, 6]]) { box('#a5d8ea', x, 3, 2, h); box('#e6f8ff', x, 3, 1, h - 1); } box('#d9ebf4', 0, 29, 16, 2); box('#9dbccd', 0, 31, 16, 1);
}

// ---------- Built into the walls and floors ----------
const RED = '#a8442a'; const DARK = '#4a2f26';

// A burning torch.
function drawTorch(box) {
  box(LINE, 6, 17, 5, 10); box('#8d5c35', 7, 18, 3, 8); box(LINE, 5, 16, 7, 3); box('#c7b38e', 6, 17, 5, 1);
  disc(box, '#ff8a2a', 8, 12, 4, 4); box('#ff8a2a', 7, 5, 2, 4); disc(box, '#ffd24a', 8, 13, 2, 3); box('#fff3b0', 7, 13, 2, 3);
}

// Hand shapes left in red and white paint.
function drawHands(box) {
  for (const [x, y, c] of [[3, 15, RED], [13, 11, '#f6ead2'], [22, 16, DARK]]) { box(c, x + 1, y + 4, 5, 5); for (const [dx, h] of [[1, 4], [3, 5], [5, 3]]) box(c, x + dx, y + 4 - h, 1, h + 1); box(c, x - 1, y + 4, 2, 1); box(c, x - 1, y + 3, 1, 1); }
}

// A beast in paint: a body, four legs, and a head.
function painted(box, c, x, y, w, h) { disc(box, c, x + w / 2 | 0, y, w / 2 | 0, h / 2 | 0); for (const dx of [2, 5, w - 5, w - 2]) box(c, x + dx, y + 1, 1, h); }

// A great bull.
function drawBull(box) {
  painted(box, DARK, 6, 17, 20, 9); disc(box, DARK, 20, 14, 5, 4); disc(box, RED, 15, 17, 7, 3); box(DARK, 25, 15, 4, 5); box(DARK, 27, 12, 1, 3); box(DARK, 28, 10, 1, 3); box(DARK, 24, 11, 1, 3); box(DARK, 23, 10, 1, 2); box('#f6ead2', 26, 16, 1, 1); box(DARK, 4, 15, 2, 1); box(DARK, 4, 16, 1, 5);
}

// Two running horses.
function drawHorses(box) {
  for (const [x, y, c, m] of [[2, 15, '#c98a3c', DARK], [14, 21, RED, DARK]]) { painted(box, c, x, y, 13, 5); box(c, x + 10, y - 5, 3, 6); box(c, x + 12, y - 6, 4, 3); box(m, x + 10, y - 6, 1, 6); box(m, x + 11, y - 7, 2, 1); box(m, x - 1, y - 1, 2, 1); box(m, x - 2, y, 1, 4); }
}

// Lines of red dots.
function drawDots(box) {
  for (let r = 0; r < 4; r++) for (let n = 0; n < 3; n++) box(r % 2 ? DARK : RED, 2 + n * 5, 11 + r * 4, 2, 2);
}

// A frozen fish, caught in the ice.
function drawFish(box) {
  box('#d6f0f8', 1, 11, 14, 14); box('#a5d8ea', 2, 12, 12, 12); disc(box, '#3f7a98', 7, 18, 4, 3); disc(box, '#e58a4a', 7, 18, 3, 2); box('#e58a4a', 11, 16, 2, 5); box('#3f7a98', 13, 16, 1, 5); box('#ffffff', 5, 17, 1, 1); box('#ffffff', 3, 13, 3, 1);
}

// A dark split in the ice, with two eyes in it.
function drawCrevice(box) {
  for (let i = 0; i < 22; i++) { const w = Math.round(Math.sin((i / 22) * Math.PI) * 4) + 1; box('#d6f0f8', 8 - w - 1, 8 + i, w * 2 + 2, 1); box('#1d3a4e', 8 - w, 8 + i, w * 2, 1); } box('#ffe08a', 6, 19, 1, 2); box('#ffe08a', 9, 19, 1, 2);
}

// A row of icicles along the top of the wall.
function drawIcicles(box) {
  for (const [x, half, long] of [[4, 2, 11], [10, 3, 18], [17, 2, 13], [23, 3, 21], [29, 1, 10]]) icicle(box, x, 2, half, long);
  box('#f4fbff', 0, 0, 32, 4); box('#d6f0f8', 0, 4, 32, 1);
}

// A mammoth asleep in the ice, just a shape.
function drawFrozen(box) {
  box('#d6f0f8', 1, 7, 30, 22); box('#8fcbe1', 2, 8, 28, 20); disc(box, '#4f7f98', 17, 17, 9, 6); disc(box, '#4f7f98', 9, 15, 5, 5); for (const x of [11, 15, 20, 24]) box('#4f7f98', x, 20, 3, 7); box('#4f7f98', 5, 17, 2, 8);
  box('#e6f8ff', 7, 20, 1, 4); box('#e6f8ff', 8, 23, 3, 1); box('#2f5a70', 8, 14, 1, 1); for (let i = 0; i < 6; i++) { box('#c9ecf7', 22 + i, 14 - i, 2, 1); box('#c9ecf7', 3 + i, 14 - i, 1, 1); }
}

// Mammoths walking far off.
function drawHerd(box) {
  for (const [x, y, s] of [[3, 19, 0], [14, 17, 1], [25, 20, 0]]) { const c = '#6b4a38'; disc(box, c, x + 2, y, 3 + s, 2 + s); disc(box, c, x - 1 - s, y - 1 - s, 2, 2); for (const d of [0, 2, 4]) box(c, x + d, y + 1, 1, 4 + s); box(c, x - 3 - s, y, 1, 4); box('#fff6dd', x - 2 - s, y + 2, 2, 1); }
}

// Snowy mountains.
function drawPeaks(box) {
  peak(box, 23, 20, 8, 1.3, '#8fa9bd', '#6f8aa0', 6); peak(box, 10, 20, 10, 1.4, '#9db5c7', '#7892a8', 8); box('#e4eff6', 0, 20, 32, 2); box('#f2f8fc', 0, 21, 32, 11); box('#ffffff', 0, 21, 32, 1); box('#d3e2ee', 6, 27, 9, 1); box('#bcd0df', 0, 31, 32, 1);
}

// Pine trees with snow on them.
function drawPines(box) {
  for (const [x, y, n] of [[6, 27, 3], [25, 27, 3], [15, 30, 4]]) fir(box, x, y, n, 5);
}
function fir(box, x, foot, layers, half) {
  box(LINE, x - 2, foot - 2, 4, 4); box('#6b4e33', x - 1, foot - 2, 2, 3);
  for (let l = 0; l < layers; l++) for (let i = 0; i < 6; i++) { const w = Math.round(((i + 1) / 6) * (half - l * (half / (layers + 2)))); const y = foot - 7 - l * 5 + i; box(LINE, x - w - 1, y, w * 2 + 2, 1); box(i < 3 ? '#f4fbff' : '#3f6b57', x - w, y, w * 2, 1); if (i >= 3) box('#5d8f74', x - w, y, Math.max(1, w - 1), 1); }
}

// A giant deer on the ridge.
function drawElk(box) {
  const C = '#7a5138'; for (const x of [11, 14, 21, 24]) box(C, x, 20, 2, 8); disc(box, C, 18, 18, 8, 4); box('#9a6c4c', 13, 15, 9, 1); box(C, 8, 12, 4, 7); box(C, 5, 11, 6, 3);
  for (const s of [-1, 1]) { const x = 8 + s * 2; box('#e5d3ac', s > 0 ? x : x - 4, 7, 5, 2); box('#e5d3ac', s > 0 ? x + 3 : x - 6, 5, 4, 3); for (const d of [0, 2, 4]) box('#e5d3ac', s > 0 ? x + 2 + d : x - 2 - d, 3, 1, 4); } box('#e5d3ac', 8, 8, 1, 4);
}

// A camp of skin tents, with smoke rising.
function drawCamp(box) {
  for (const [x, y, h] of [[9, 27, 9], [23, 26, 8]]) { for (let i = 0; i < h; i++) { const w = Math.floor(i * 0.8); box(LINE, x - w - 1, y - h + i, w * 2 + 3, 1); box('#b98c5c', x - w, y - h + i, w + 1, 1); box('#946b43', x + 1, y - h + i, w, 1); } box(LINE, x - 1, y - 4, 3, 4); box('#6b4e33', x - 1, y - h - 2, 1, 2); box('#6b4e33', x + 1, y - h - 2, 1, 2); }
  for (const [x, y] of [[16, 20], [17, 16], [15, 12]]) disc(box, '#dfe8ee', x, y, 2, 1); box('#ff8a2a', 15, 24, 3, 3); box('#ffd24a', 16, 25, 1, 2);
}

// A fishing hole cut in the ice.
function drawHole(box) {
  disc(box, '#ffffff', 16, 16, 14, 11); disc(box, '#8fbdd0', 16, 17, 12, 9); disc(box, '#22506b', 16, 17, 11, 8); disc(box, '#2f6a88', 14, 15, 6, 3); box('#9fd6ee', 11, 14, 4, 1); box('#9fd6ee', 19, 20, 3, 1);
}
// Big round footprints.
function drawPrints(box) {
  for (const [x, y] of [[7, 6], [20, 11], [9, 19], [22, 25]]) { disc(box, '#b9cddd', x, y, 4, 3); disc(box, '#c9dae7', x, y + 1, 3, 2); box('#ffffff', x - 3, y + 3, 7, 1); for (const d of [-3, 0, 3]) box('#b9cddd', x + d, y - 4, 2, 1); }
}
// Cracked ice.
function drawCracks(box) {
  for (const [x, y, w, h] of [[2, 15, 7, 1], [8, 14, 6, 1], [13, 13, 1, 4], [14, 16, 8, 1], [21, 17, 1, 4], [22, 20, 8, 1], [14, 8, 1, 6], [15, 7, 4, 1], [18, 3, 1, 5], [12, 17, 1, 6], [9, 22, 4, 1], [8, 22, 1, 6]]) { box('#5f9fbe', x, y, w, h); box('#e6f8ff', x + 1, y + 1, w, h); }
}
// A painter's spot: flat stones of red, yellow and black.
function drawPaint(box) {
  for (const [x, y, c, l] of [[9, 11, '#a8442a', '#cf6a48'], [22, 13, '#d49a2e', '#f0c25a'], [14, 23, '#33282a', '#5a4a4a']]) { disc(box, '#6f5640', x, y + 1, 7, 4); disc(box, '#b9b2a4', x, y, 6, 4); disc(box, c, x, y, 4, 2); box(l, x - 2, y - 1, 3, 1); } box('#8d5c35', 24, 22, 6, 1); box('#a8442a', 29, 21, 2, 2);
}
// A thick white fur.
function drawFur(box) {
  const shape = (c, n) => { box(c, 9 - n, 6 - n, 46 + n * 2, 20 + n * 2); for (const [x, y] of [[2, 3], [51, 3], [2, 23], [51, 23]]) box(c, x - n, y - n, 11 + n * 2, 6 + n * 2); };
  shape(LINE, 1); shape('#d9cdb8', 0); box('#ece3d2', 12, 8, 40, 15); for (let y = 9; y < 23; y += 4) for (let x = 14 + (y % 3) * 2; x < 50; x += 7) { box('#c7b89f', x, y, 2, 1); box('#ffffff', x + 3, y + 1, 2, 1); }
}

// ---------- Standing in the room ----------

// A tent of skins held up by mammoth tusks.
function drawTent(box) {
  for (let i = 0; i < 40; i++) { const w = Math.round(4 + 20 * Math.sqrt(i / 40)); const y = 5 + i; box(LINE, 25 - w - 1, y, w * 2 + 2, 1); box('#b98c5c', 25 - w, y, w * 2, 1); box('#d3a877', 25 - w, y, Math.round(w * 0.5), 1); box('#946b43', 25 + Math.round(w * 0.55), y, Math.round(w * 0.45), 1); }
  box(LINE, 1, 45, 48, 1); for (const [x, y, h] of [[13, 16, 28], [35, 18, 27]]) box('#8a5f3a', x, y, 1, h); for (let y = 18; y < 42; y += 5) { box('#f0e2c0', 12, y, 3, 1); box('#f0e2c0', 34, y + 2, 3, 1); }
  for (let i = 0; i < 19; i++) { const w = 2 + Math.floor(i * 0.35); box(LINE, 25 - w - 1, 26 + i, w * 2 + 2, 1); box('#4a3326', 25 - w, 26 + i, w * 2, 1); } box('#ff9a3a', 23, 40, 4, 4); box('#ffd24a', 24, 41, 2, 3);
  for (const s of [-1, 1]) for (const [dx, y, h] of [[1, 1, 6], [3, 0, 3], [9, 24, 6], [10, 29, 8], [9, 36, 9]]) { const x = 25 + s * dx - (s > 0 ? 0 : 1); box(LINE, x - 1, y, 4, h); box('#f3ead3', x, y, 2, h); }
  box('#f4fbff', 19, 6, 12, 2); box('#f4fbff', 15, 9, 6, 2); box('#f4fbff', 30, 10, 5, 2);
}

// A mammoth skull: a high dome with one big hole for the trunk, and tusks sweeping out from under it.
function drawTusks(box) {
  const C = '#f3ead3'; const D = '#cdbf9e';
  disc(box, LINE, 24, 11, 10, 11); disc(box, C, 24, 11, 9, 10); box(LINE, 15, 16, 19, 12); box(C, 16, 16, 17, 11); box('#ffffff', 19, 3, 6, 2); box(D, 31, 8, 2, 17); box(D, 16, 25, 17, 2);
  disc(box, LINE, 24, 13, 5, 3); disc(box, '#4a4038', 24, 13, 4, 2); for (const x of [16, 30]) { box(LINE, x, 17, 3, 4); box('#4a4038', x, 18, 2, 2); } box(D, 23, 18, 3, 8);
  for (const s of [0, 1]) { const at = (c, x, y, w, h) => box(c, s ? 49 - x - w : x, y, w, h); const BITS = [[15, 24, 5, 6], [10, 28, 8, 5], [5, 27, 7, 5], [2, 22, 5, 7], [1, 17, 4, 6], [3, 13, 3, 5]]; for (const [x, y, w, h] of BITS) at(LINE, x - 1, y - 1, w + 2, h + 2); for (const [x, y, w, h] of BITS) at('#e3cfa0', x, y, w, h); for (const [x, y, w] of [[15, 24, 4], [10, 28, 6], [5, 27, 5], [2, 22, 3], [1, 17, 2]]) at('#fff6dd', x, y, w, 2); }
}

// A heap of grey flint, white where it has split.
const flints = (box, list) => { for (const [x, y, rx, ry] of list) { disc(box, LINE, x, y, rx, ry); disc(box, '#6d7480', x, y, rx - 1, ry - 1); disc(box, '#8d95a1', x - 1, y - 1, Math.max(1, rx - 3), Math.max(1, ry - 3)); box('#e8ecef', x - Math.floor(rx / 2), y - ry + 2, Math.max(2, rx - 2), 1); box('#4f5560', x + 1, y + ry - 2, Math.max(2, rx - 3), 1); } };
function drawRocks(box) { flints(box, [[8, 8, 7, 5], [20, 7, 7, 6], [15, 5, 6, 5], [6, 13, 6, 4], [24, 12, 6, 5], [15, 12, 7, 5]]); }
function drawRocksBroken(box) { flints(box, [[4, 8, 4, 3], [11, 5, 4, 3], [19, 8, 5, 3], [25, 6, 3, 3], [13, 9, 3, 2]]); }

// A spike of ice growing up from the floor.
function drawSpike(box) {
  for (const [cx, top, half] of [[8, 0, 5], [3, 17, 2], [13, 14, 2]]) for (let y = top; y < 34; y++) { const w = Math.round(((y - top) / (34 - top)) ** 0.8 * half) + (cx === 8 ? 1 : 0); box(LINE, cx - w - 1, y, w * 2 + 3, 1); if (y > top) { box('#8fcbe1', cx - w, y, w * 2 + 1, 1); box('#e6f8ff', cx - w, y, Math.max(1, Math.floor(w * 0.7)), 1); box('#5a9dbb', cx + Math.ceil(w * 0.5), y, Math.floor(w * 0.5) + 1, 1); } }
}

// A snowy pine tree.
function drawPine(box) { fir(box, 12, 42, 7, 10); }

// A block of ice.
function drawBlock(box) {
  box(LINE, 0, 1, 20, 21); box('#d6f0f8', 1, 2, 18, 5); box('#8fcbe1', 1, 7, 18, 14); box('#b6e1f0', 1, 7, 2, 14); box('#5a9dbb', 17, 7, 2, 14); box('#5a9dbb', 1, 20, 18, 1); for (let i = 0; i < 6; i++) { box('#e6f8ff', 6 + i, 15 - i, 2, 1); box('#e6f8ff', 10 + i, 17 - i, 1, 1); } box('#ffffff', 3, 3, 8, 1);
}
function drawBlockBroken(box) {
  for (const [x, y, w, h] of [[1, 6, 9, 7], [11, 3, 8, 10], [20, 7, 7, 6], [7, 9, 6, 5]]) { box(LINE, x - 1, y - 1, w + 2, h + 2); box('#8fcbe1', x, y, w, h); box('#e6f8ff', x, y, w, 2); box('#5a9dbb', x + w - 1, y + 2, 1, h - 2); }
}

// A heap of snow.
function drawPile(box) {
  disc(box, LINE, 11, 16, 11, 12); disc(box, LINE, 9, 7, 6, 6); disc(box, '#dfeaf3', 11, 16, 10, 11); disc(box, '#dfeaf3', 9, 7, 5, 5); disc(box, '#ffffff', 8, 12, 6, 7); disc(box, '#ffffff', 8, 6, 3, 3); box('#b9cddd', 14, 13, 5, 1); box('#b9cddd', 4, 15, 14, 1); box(LINE, 0, 16, 22, 1);
}
function drawPileBroken(box) {
  disc(box, '#b9cddd', 13, 7, 13, 2); for (const [x, y, r] of [[6, 5, 4], [14, 6, 5], [22, 6, 4]]) { disc(box, '#b9cddd', x, y, r, 3); disc(box, '#ffffff', x, y - 1, r - 1, 2); }
}

// A cross little face: two eyes under a frown, and a mouth.
function face(box, x, y, gap = 6) {
  for (const ex of [x, x + gap]) { box('#ffffff', ex, y, 4, 4); box(LINE, ex + 1, y + 1, 2, 3); }
  box(LINE, x - 1, y - 2, 3, 1); box(LINE, x + 1, y - 1, 3, 1); box(LINE, x + gap + 2, y - 2, 3, 1); box(LINE, x + gap, y - 1, 3, 1); box(LINE, x + gap / 2, y + 6, 4, 1);
}

// The icicle imp: a fat icicle upside down, on two small feet.
function drawImp(box) {
  for (const x of [4, 10]) { box(LINE, x - 1, 24, 6, 4); box('#5a9dbb', x, 25, 4, 2); }
  for (let y = 0; y < 25; y++) { const w = Math.round(8 * Math.min(1, (y / 15) ** 0.9)); box(LINE, 9 - w - (y ? 0 : 0), y, Math.max(1, w * 2), 1); if (w > 1 && y < 24) { box('#9fd6ee', 10 - w, y, w * 2 - 2, 1); box('#e6f8ff', 10 - w, y, Math.max(1, Math.floor(w * 0.5)), 1); box('#62aacb', 8 + Math.ceil(w * 0.6), y, Math.floor(w * 0.4), 1); } }
  face(box, 4, 13);
}

// The snowball roller.
function drawRoller(box) {
  disc(box, LINE, 12, 12, 11, 11); disc(box, '#cbdbe8', 12, 12, 10, 10); disc(box, '#eef5fa', 11, 11, 8, 8); disc(box, '#ffffff', 8, 7, 4, 3); for (const [x, y, w] of [[3, 15, 4], [17, 17, 3], [15, 4, 4]]) box('#a9c0d2', x, y, w, 1); box('#6b4e33', 18, 7, 4, 1); box('#6b4e33', 20, 5, 1, 2); face(box, 7, 10);
}

// The baby mammoth: a ball of red brown wool, with a curly trunk and little tusks.
function drawMammoth(box) {
  const C = '#9a5f3c'; const L = '#bb7d54'; const D = '#74432a';
  for (const x of [5, 18]) { box(LINE, x - 1, 22, 9, 7); box(D, x, 22, 7, 6); box('#e5d3ac', x + 1, 27, 2, 1); box('#e5d3ac', x + 4, 27, 2, 1); }
  for (const x of [3, 26]) { disc(box, LINE, x, 12, 4, 5); disc(box, D, x, 12, 3, 4); }
  disc(box, LINE, 15, 14, 12, 12); disc(box, C, 15, 14, 11, 11); disc(box, L, 13, 8, 7, 4); box(LINE, 11, 0, 8, 4); box(D, 12, 1, 6, 4); box(L, 13, 1, 2, 3); for (const [x, y] of [[6, 19], [10, 22], [20, 22], [23, 18]]) box(D, x, y, 2, 3);
  for (const x of [8, 18]) { box('#ffffff', x, 10, 4, 4); box(LINE, x + 1, 11, 2, 3); } box(LINE, 12, 14, 7, 10); box(L, 13, 14, 5, 9); for (const y of [17, 20]) box(C, 13, y, 5, 1); box(LINE, 17, 20, 5, 5); box(L, 17, 21, 4, 3);
  for (const x of [8, 20]) { box(LINE, x - 1, 16, 4, 6); box('#fff6dd', x, 16, 2, 5); }
}

// The Woolly Cave Bear, sitting up and facing the front.
function drawBear(box, dizzy) {
  const C = '#7d5638'; const L = '#a0734e'; const D = '#573925';
  const lump = (c, x, y, rx, ry) => { disc(box, LINE, x, y, rx + 1, ry + 1); disc(box, c, x, y, rx, ry); };
  // Shoulders, body and paws.
  lump(D, 12, 45, 10, 14); lump(D, 55, 45, 10, 14); disc(box, LINE, 34, 42, 26, 21); disc(box, C, 34, 42, 25, 20); disc(box, L, 34, 50, 14, 12);
  for (let i = 0; i < 11; i++) { const a = -0.3 + i * 0.35; const x = Math.round(34 + Math.cos(a) * 21); const y = Math.round(42 + Math.sin(a) * 16); box(D, x, y, 1, 4); box(D, x + 1, y + 2, 1, 3); }
  for (const x of [15, 52]) { lump(C, x, 56, 10, 6); box(L, x - 6, 51, 9, 2); for (const d of [-6, -1, 4]) { box(LINE, x + d - 1, 58, 4, 5); box('#f3ead3', x + d, 59, 2, 4); } }
  // Ears and head.
  for (const x of [17, 50]) { lump(C, x, 8, 6, 6); disc(box, '#c98f6b', x, 9, 3, 3); }
  disc(box, LINE, 33, 22, 22, 18); disc(box, C, 33, 22, 21, 17); disc(box, L, 33, 10, 13, 4); for (const [x, y] of [[13, 26], [16, 31], [51, 27], [48, 32]]) { box(D, x, y, 2, 3); box(D, x + 1, y + 2, 2, 3); }
  for (const x of [29, 33, 37]) { box(D, x, 2, 2, 5); box(LINE, x, 1, 2, 2); }
  lump('#cfa67c', 33, 30, 11, 7); box(LINE, 28, 23, 11, 5); box('#4a3a40', 29, 24, 9, 3); box('#8f7c86', 30, 24, 3, 1); box(LINE, 33, 28, 1, 3);
  if (dizzy) {
    for (const x of [17, 39]) { box(LINE, x - 1, 13, 12, 11); box('#ffffff', x, 14, 10, 9); box(LINE, x + 1, 15, 8, 1); box(LINE, x + 8, 15, 1, 7); box(LINE, x + 2, 21, 7, 1); box(LINE, x + 2, 17, 1, 5); box(LINE, x + 2, 17, 5, 1); box(LINE, x + 6, 17, 1, 3); box(LINE, x + 4, 19, 3, 1); }
    disc(box, LINE, 33, 34, 5, 3); disc(box, '#c94f5a', 33, 34, 4, 2); box('#e98a92', 31, 35, 5, 4); box(LINE, 30, 37, 1, 2); box(LINE, 36, 37, 1, 2);
  } else {
    for (const x of [19, 39]) { box(LINE, x - 1, 15, 10, 8); box('#ffffff', x, 16, 8, 6); box(LINE, x + 2, 17, 4, 5); box('#ffffff', x + 3, 18, 1, 1); }
    for (let i = 0; i < 5; i++) { box(D, 16 + i * 2, 11 + i, 4, 3); box(D, 47 - i * 2, 11 + i, 4, 3); }
    box(LINE, 27, 32, 13, 2); box(LINE, 25, 33, 3, 2); box(LINE, 39, 33, 3, 2); for (const x of [28, 37]) { box('#ffffff', x, 34, 2, 3); }
  }
}
