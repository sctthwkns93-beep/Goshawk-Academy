// The Roman level of the Time Dig, drawn in code: floors, walls and the pieces built into them.
// Everything that stands in a room is one of Scott's Gemini pictures; until those are here, the names
// in STAND_INS are plain sandy shapes of the right size, so the rooms can be laid out and tried.
const LINE = '#2b2230';
const W = 384;
const H = 224;

const floor = (col) => ({ sheet: 'digRoman', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digRoman', col, row: 4 });
export const ROMAN_FLOORS = { rom_gravel: floor(0), rom_mosaic: floor(4), rom_marble: floor(8) };
export const ROMAN_WALLS = { rom_fort: wall(0), rom_painted: wall(3), rom_tiles: wall(6) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]
const BUILT_IN = {
  rom_window: [0, 96, 16, 22, 0, 0, 'wall'],
  rom_arch: [16, 96, 16, 32, 0, 0, 'wall'],
  rom_banner: [32, 96, 16, 26, 0, 0, 'wall'],
  rom_spout: [48, 96, 16, 32, 0, 0, 'wall'],
  rom_fresco_bird: [64, 96, 32, 23, 0, 0, 'wall'],
  rom_fresco_dolphin: [96, 96, 32, 23, 0, 0, 'wall'],
  rom_pool: [128, 96, 64, 32, 4, 2, 'floor'],
};
const STAND_INS = {
  rom_pot: [0, 144, 16, 20, 1, 1],
  rom_crate: [16, 144, 16, 20, 1, 1],
  rom_rubble: [40, 144, 28, 16, 2, 1],
  rom_column: [72, 144, 16, 46, 1, 1],
  rom_brazier: [88, 144, 16, 28, 1, 1],
  rom_spears: [104, 144, 30, 34, 2, 1],
  rom_couch: [136, 144, 44, 24, 3, 1],
  rom_basin: [184, 144, 16, 26, 1, 1],
  rom_tree: [200, 144, 16, 34, 1, 1],
  rom_chest: [216, 144, 28, 22, 2, 1],
};
export const ROMAN_PROPS = Object.fromEntries(Object.entries({ ...BUILT_IN, ...STAND_INS })
  .map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digRoman', sx, sy, w, h, block: [bw, bh], ...(layer && { layer }) }]));

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawRomanSheet() {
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
  [drawGravel, drawMosaic, drawMarble].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawFort, drawPainted, drawTiles].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { rom_window: drawWindow, rom_arch: drawArch, rom_banner: drawBanner, rom_spout: drawSpout,
    rom_fresco_bird: (box) => drawFresco(box, BIRD), rom_fresco_dolphin: (box) => drawFresco(box, DOLPHIN), rom_pool: drawPool };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name]; piece(x, y, w, h, draw); }
  for (const [name, [x, y, w, h]] of Object.entries(STAND_INS)) piece(x, y, w, h, (box) => SHAPES[name](box, w, h));
  return c;
}

// ---------- Floors, 64 x 64, joining up on every side ----------

// The fort: trodden sandy earth and gravel.
function drawGravel(box) {
  const roll = dice(41);
  const at = () => Math.floor(roll() * 64);
  const wrap = (colour, x, y, w, h) => { for (const dx of [0, -64]) for (const dy of [0, -64]) box(colour, x + dx, y + dy, w, h); };
  box('#c3a67c', 0, 0, 64, 64);
  for (let i = 0; i < 16; i++) { // worn, paler patches
    const x = at(); const y = at(); const w = 8 + Math.floor(roll() * 10);
    wrap('#c9ad84', x, y, w, 3); wrap('#c9ad84', x + 2, y - 1, w - 4, 5);
  }
  for (let i = 0; i < 70; i++) wrap(roll() < 0.5 ? '#b4966d' : '#d2b88f', at(), at(), 1 + Math.floor(roll() * 2), 1);
  for (let i = 0; i < 18; i++) { // small stones
    const x = at(); const y = at(); const big = roll() < 0.35;
    const [mid, light] = [['#a39687', '#bdb1a1'], ['#ae9a80', '#c9b69b'], ['#978c82', '#b0a599']][Math.floor(roll() * 3)];
    const w = big ? 4 : 3;
    wrap('#98794f', x, y + (big ? 3 : 2), w, 1);
    wrap(mid, x, y, w, big ? 3 : 2);
    wrap(light, x, y, w - 1, 1);
  }
}

// The villa: a mosaic of little stone squares, with a diamond and a flower by turns inside a
// two-line border. Kept pale, so things standing on it are easy to see.
function drawMosaic(box) {
  const roll = dice(17);
  const SHADES = {
    c: ['#e6d8bb', '#ddceaf', '#ebdfc6', '#e1d3b4'],
    r: ['#bf7a5c', '#b66f52', '#c78567'],
    b: ['#7f93a0', '#768a98', '#8a9dab'],
    y: ['#d5ac64', '#cda259', '#dcb670'],
  };
  box('#c8b896', 0, 0, 64, 64);
  for (let r = 0; r < 32; r++) {
    for (let n = 0; n < 32; n++) {
      const x = n % 16; const y = r % 16;
      const flower = (Math.floor(n / 16) + Math.floor(r / 16)) % 2;
      const dx = Math.abs(x - 8); const dy = Math.abs(y - 8); // the middle is on 8, the border on 0
      let k = 'c';
      if (x === 0 || y === 0) k = (n + r) % 2 ? 'b' : 'c';
      if (x === 0 && y === 0) k = 'r';
      if (flower) {
        if (dx === dy && dx > 0 && dx < 4) k = 'r';
        if ((dx === 0 || dy === 0) && dx + dy > 0 && dx + dy < 4) k = 'b';
        if (dx + dy === 0) k = 'y';
      } else {
        if (dx + dy === 5) k = 'r';
        if (dx + dy === 2) k = 'b';
        if (dx + dy === 0) k = 'y';
      }
      const tones = SHADES[k];
      box(tones[Math.floor(roll() * tones.length)], n * 2, r * 2, 2, 2);
      if (roll() < 0.5) box('rgba(90, 66, 40, 0.13)', n * 2, r * 2 + 1, 2, 1);
    }
  }
}

// The bath house: big polished marble squares, white and sea green.
function drawMarble(box) {
  const roll = dice(63);
  for (let r = 0; r < 4; r++) {
    for (let n = 0; n < 4; n++) {
      const x = n * 16; const y = r * 16;
      const [mid, light, dark, vein] = (n + r) % 2 ? ['#bdd6d1', '#cbe0dc', '#a6c4bf', '#adcbc6'] : ['#e9ebe6', '#f7f8f4', '#cdd2cd', '#d8dcd8'];
      box(dark, x, y, 16, 16);
      box(mid, x, y, 15, 15);
      box(light, x, y, 15, 1);
      box(light, x, y, 1, 15);
      let vx = 2 + Math.floor(roll() * 9); // a vein, wandering down
      const lean = roll() < 0.5 ? 1 : -1;
      for (let vy = 2; vy < 14; vy++) { if (roll() < 0.45) vx = Math.max(2, Math.min(13, vx + lean)); if (roll() < 0.8) box(vein, x + vx, y + vy); }
      box(light, x + 3, y + 3, 2, 1);
    }
  }
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The fort: pale stone blocks with bands of flat red tiles, as the Romans built them.
function drawFort(box) {
  box('#8d8069', 0, 0, 16, 32);
  box('#d8c9a6', 0, 0, 16, 4); // the walkway along the top
  box('#ece0c2', 0, 0, 16, 1);
  box(LINE, 0, 4, 16, 1);
  const stones = (y, cuts, h) => cuts.forEach(([x, w, tone]) => { box(tone, x, y, w, h); box('#d9ccac', x, y, w, 1); box('#a19377', x, y + h - 1, w, 1); });
  const [A, B, C] = ['#c6b896', '#bcad8a', '#cec1a0'];
  const tiles = (y) => { for (const dy of [0, 2]) { box('#7c3f33', 0, y + dy, 16, 2); for (const x of dy ? [0, 8] : [4, 12]) box('#b5614a', x, y + dy, 7, 1); if (!dy) box('#b5614a', 0, y, 3, 1); } };
  stones(6, [[0, 7, A], [8, 7, C]], 5);
  stones(12, [[0, 3, B], [4, 7, A], [12, 4, B]], 5);
  tiles(18);
  stones(23, [[0, 7, C], [8, 7, B]], 6);
  box('#6f6350', 0, 29, 16, 3);
  box('#998b72', 0, 29, 16, 1);
}

// The villa: painted plaster, deep red with gold lines above a dark band.
function drawPainted(box) {
  box('#a8402f', 0, 0, 16, 32);
  box('#efe3c8', 0, 0, 16, 4); // a white plaster moulding
  box('#fff7e2', 0, 0, 16, 1);
  for (let x = 1; x < 16; x += 4) box('#c9b993', x, 2, 2, 2);
  box(LINE, 0, 4, 16, 1);
  box('#8c3226', 0, 5, 16, 1);
  box('#e0ae4e', 0, 7, 16, 1);
  box('#b34a37', 3, 11, 2, 1);
  box('#9c392a', 11, 15, 2, 1);
  box('#e0ae4e', 0, 20, 16, 1);
  box('#efe3c8', 0, 22, 16, 1);
  box('#33303d', 0, 23, 16, 6);
  for (const [x, y] of [[7, 24], [6, 25], [8, 25], [7, 26]]) box('#e0ae4e', x, y); // a small gold flower
  box('#5b7a5c', 1, 25, 3, 1);
  box('#5b7a5c', 11, 25, 3, 1);
  box('#d9ccb0', 0, 29, 16, 3);
  box('#f3e9d2', 0, 29, 16, 1);
}

// The bath house: white marble above, sea-blue tiles below, and a rolling wave between them.
function drawTiles(box) {
  box('#dfe6e2', 0, 0, 16, 32);
  box('#c3a15a', 0, 0, 16, 4); // a brass rail along the top
  box('#e8cc85', 0, 0, 16, 1);
  box(LINE, 0, 4, 16, 1);
  box('#f3f6f3', 0, 5, 16, 1);
  box('#c4cfca', 15, 5, 1, 8);
  box('#cfd9d5', 4, 8, 3, 1); box('#cfd9d5', 7, 9, 3, 1);
  box('#2f6f86', 0, 13, 16, 7); // the wave
  box('#f3f6f3', 0, 13, 16, 1);
  const wave = ['...xx......xx...', '..x..x....x..x..', '.x..xx...x..xx..', '.x.......x......', 'xxx.....xxx.....'];
  wave.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'x') box('#f3f6f3', x, 14 + y); }));
  box('#f3f6f3', 0, 19, 16, 1);
  for (let r = 0; r < 2; r++) for (let n = 0; n < 4; n++) { // little tiles
    const tone = ['#4b93a6', '#5aa3b3', '#438a9e', '#529bab'][(n * 3 + r * 2) % 4];
    box('#2c6577', n * 4, 20 + r * 5, 4, 5);
    box(tone, n * 4, 20 + r * 5, 3, 4);
    box('#7dbcc7', n * 4, 20 + r * 5, 3, 1);
  }
  box('#b9c6c1', 0, 29, 16, 3);
  box('#e6ede9', 0, 29, 16, 1);
}

// ---------- Built into the walls and floors ----------

// The top of an arch: how far in from each side the row starts.
const CURVE = [5, 3, 2, 1, 1];
const arched = (box, colour, x, y, w, h) => { for (let r = 0; r < h; r++) { const i = CURVE[r] || 0; box(colour, x + i, y + r, w - i * 2, 1); } };

// A small arched window with an iron grille and daylight behind.
function drawWindow(box) {
  arched(box, '#7c3f33', 0, 2, 16, 18);
  arched(box, '#c96f55', 1, 3, 14, 17);
  arched(box, LINE, 3, 5, 10, 14);
  arched(box, '#a9d8e8', 4, 6, 8, 12);
  box('#d8f0f5', 5, 12, 6, 5);
  for (const x of [6, 9]) box('#5a4c4a', x, 6, 1, 12);
  for (const y of [10, 14]) box('#5a4c4a', 4, y, 8, 1);
  box('#ece0c2', 0, 19, 16, 3); box('#a19377', 0, 21, 16, 1);
}

// An arched wooden door.
function drawArch(box) {
  arched(box, '#7c3f33', 0, 4, 16, 28);
  arched(box, '#c96f55', 1, 5, 14, 27);
  for (const [x, y] of [[1, 13], [1, 19], [1, 25], [13, 13], [13, 19], [13, 25]]) box('#7c3f33', x, y, 2, 1);
  arched(box, LINE, 2, 7, 12, 25);
  arched(box, '#7a5233', 3, 8, 10, 24);
  for (const x of [5, 8, 11]) box('#5c3b24', x, 10, 1, 22);
  for (const y of [15, 25]) { box('#3f3a45', 3, y, 10, 2); box('#6b6672', 3, y, 10, 1); }
  box('#e2b653', 10, 20, 2, 2);
}

// A red army banner with a gold laurel wreath.
function drawBanner(box) {
  box('#8a6426', 0, 2, 16, 2); box('#e2b653', 0, 2, 16, 1);
  box('#e2b653', 0, 1, 1, 4); box('#e2b653', 15, 1, 1, 4);
  box('#7c241f', 2, 4, 12, 17); box('#b13a2f', 3, 4, 10, 16); box('#c64c3d', 3, 4, 2, 16);
  for (const [x, y] of [[6, 8], [5, 9], [4, 10], [4, 11], [4, 12], [5, 13], [6, 14], [9, 8], [10, 9], [11, 10], [11, 11], [11, 12], [10, 13], [9, 14], [7, 15], [8, 15]]) box('#f3d06b', x, y);
  box('#f3d06b', 3, 18, 10, 1);
  for (let x = 2; x < 14; x += 2) { box('#e2b653', x, 21, 1, 3); box('#8a6426', x, 24, 1, 1); }
}

// A bronze lion's head, spouting water into the bath below it.
function drawSpout(box) {
  arched(box, '#8fa8a4', 1, 3, 14, 15);
  arched(box, '#eef3ef', 2, 4, 12, 13);
  box('#7a4d22', 4, 6, 8, 9); box('#7a4d22', 3, 7, 10, 7);
  box('#b9803c', 5, 7, 6, 6); box('#d9a256', 6, 7, 4, 2);
  box(LINE, 6, 9); box(LINE, 9, 9); box('#7a4d22', 7, 10, 2, 1); box(LINE, 7, 12, 2, 1);
  box('#9fdcea', 7, 13, 2, 19); box('#e4f8fb', 7, 13, 1, 19);
}

// Wall paintings in the villa.
const FRESCO = { b: '#3f6f8c', d: '#29506b', w: '#f5ecd6', g: '#5f8a5a', y: '#e0ae4e', r: '#a8402f', k: LINE };
const BIRD = { sky: '#d9e2cf', rows: ['..............gg........', '......bbb....g..g.......', '.....bbkbyy..g..gg......', '.....bbbb.....gg..g.....', '...bbbbbbb.....g.gg.....', '..dbbbwwbb....gg........', '.dddbwwwb....g..........', 'dd..bwwb...gg...........', '......y..ggg............', 'ggggggggggggggggggggggg.', '..g....g.....g....g.....'] };
const DOLPHIN = { sky: '#9cc9cf', rows: ['........dddd............', '......bbbbbbbd..........', '....bbbbbbbbbbbd........', '...bbkbbbbbbbbbbd...d...', '.yybbbbbbbbbbbbbbd.dd...', '....wwwwwwwbbbbbbdddd...', '......wwwww..bbbbddd....', '.......bb......bbd......', 'ww....ww....ww....ww....', '..wwww..wwww..wwww..wwww', '........................'] };
function drawFresco(box, { sky, rows }) {
  box('#8a6426', 0, 0, 32, 20); box('#e2b653', 0, 0, 32, 1);
  box('#efe3c8', 1, 1, 30, 18); box('#33303d', 2, 2, 28, 16); box(sky, 3, 3, 26, 14);
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (FRESCO[ch]) box(FRESCO[ch], 4 + x, 5 + y); }));
}

// A sunken bath: marble edge, steps at one end, and blue water. It cannot be walked on.
function drawPool(box) {
  box('#8fa8a4', 0, 0, 64, 32); box('#f3f6f3', 0, 0, 64, 30); box('#cdd8d3', 2, 2, 60, 27);
  for (let x = 8; x < 64; x += 8) box('#cdd8d3', x, 0, 1, 30);
  box(LINE, 4, 4, 56, 23);
  box('#2f6f86', 5, 5, 54, 21); box('#25596d', 5, 5, 54, 4);
  box('#4aa0b5', 5, 11, 54, 15); box('#5db3c4', 5, 17, 54, 9);
  for (let n = 0; n < 3; n++) { box(['#dfe8e4', '#b5d3d3', '#84bcc6'][n], 5 + n * 4, 9, 4, 17); box('#6b9aa3', 8 + n * 4, 9, 1, 17); }
  for (const [x, y, w] of [[22, 13, 6], [34, 11, 5], [47, 14, 7], [27, 19, 8], [41, 21, 6], [20, 23, 5], [52, 20, 4]]) { box('#bfeaf0', x, y, w, 1); box('#8ed3df', x + 2, y + 1, w - 2, 1); }
}

// ---------- Stand-ins: plain shapes until the Gemini pictures are drawn ----------
const S = { mid: '#d9c7a3', light: '#efe2c6', dark: '#a8926a' };
const slab = (box, x, y, w, h) => { box(LINE, x, y, w, h); box(S.mid, x + 1, y + 1, w - 2, h - 2); box(S.light, x + 1, y + 1, w - 2, 1); box(S.dark, x + 1, y + h - 2, w - 2, 1); };
const SHAPES = {
  rom_pot: (box) => { slab(box, 5, 0, 6, 4); slab(box, 2, 5, 12, 11); slab(box, 4, 15, 8, 5); box(S.mid, 5, 3, 6, 3); slab(box, 4, 3, 8, 3); box(S.mid, 5, 14, 6, 3); },
  rom_crate: (box, w, h) => { slab(box, 0, 0, w, h); for (const y of [6, 12]) box(S.dark, 1, y, w - 2, 1); slab(box, 0, 0, 4, h); slab(box, w - 4, 0, 4, h); },
  rom_rubble: (box) => { slab(box, 8, 1, 11, 8); slab(box, 1, 7, 11, 9); slab(box, 17, 6, 10, 10); slab(box, 10, 9, 9, 7); },
  rom_column: (box) => { slab(box, 3, 4, 10, 38); box(S.dark, 6, 6, 1, 35); box(S.dark, 9, 6, 1, 35); slab(box, 0, 0, 16, 6); slab(box, 0, 40, 16, 6); },
  rom_brazier: (box) => { box('#e58b3a', 5, 1, 6, 9); box('#ffd873', 6, 4, 4, 6); slab(box, 1, 8, 14, 6); for (const x of [2, 7, 12]) box(LINE, x, 14, 2, 14); },
  rom_spears: (box) => { for (const x of [5, 12, 19, 25]) { box(LINE, x - 1, 0, 3, 6); box(S.light, x, 1, 1, 4); box(S.dark, x, 6, 1, 26); } slab(box, 0, 12, 30, 4); slab(box, 0, 28, 30, 5); },
  rom_couch: (box, w, h) => { slab(box, 0, 0, 7, h - 2); slab(box, 4, 8, w - 4, 9); slab(box, 6, 5, 11, 6); for (const x of [2, 22, w - 5]) box(LINE, x, h - 7, 3, 7); },
  rom_basin: (box) => { slab(box, 0, 3, 16, 8); box('#6fbccb', 2, 4, 12, 3); slab(box, 5, 10, 6, 12); slab(box, 2, 21, 12, 5); },
  rom_tree: (box) => { box(LINE, 2, 0, 12, 18); box('#8f9f74', 3, 1, 10, 16); box('#a9b78d', 4, 2, 4, 5); box(LINE, 7, 18, 2, 6); slab(box, 3, 23, 10, 11); },
  rom_chest: (box, w, h) => { slab(box, 0, 0, w, 10); slab(box, 0, 9, w, h - 9); slab(box, 11, 6, 6, 7); box('#e2b653', 13, 8, 2, 3); },
};
