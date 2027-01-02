// The nature garden's pictures, all drawn in code for now (Scott's own art may replace some later), and its
// ground. The pond is the hall's own picture. The map is js/world/maps/garden.js.
import { hash, paintFloor, rgb } from './amazon.js';

const TILE = 16;
const K = '#2b2230';
const WOOD = '#a8703a';
const WOOD_L = '#cf9a5c';
const WOOD_D = '#744a28';
const LEAF = '#4f9a3f';
const LEAF_L = '#7cc255';
const LEAF_D = '#2f6b35';
const LEAF_K = '#1d4428';

function px(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function box(g, x, y, w, h, fill) { px(g, K, x, y, w, h); px(g, fill, x + 1, y + 1, w - 2, h - 2); }

// A leafy clump made of round blobs: dark edge, then the leaf, lit from the top left.
function leafy(g, blobs, seed) {
  const inside = (x, y, grow) => blobs.some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) <= r + grow);
  const x0 = Math.floor(Math.min(...blobs.map((b) => b[0] - b[2]))) - 1;
  const x1 = Math.ceil(Math.max(...blobs.map((b) => b[0] + b[2]))) + 1;
  const y0 = Math.floor(Math.min(...blobs.map((b) => b[1] - b[2]))) - 1;
  const y1 = Math.ceil(Math.max(...blobs.map((b) => b[1] + b[2]))) + 1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!inside(x, y, 0)) continue;
      if (!inside(x, y, -1)) { px(g, LEAF_K, x, y); continue; }
      let light = -1;
      for (const [cx, cy, r] of blobs) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) light = Math.max(light, (-(x - cx) * 0.5 - (y - cy) * 0.85) / r);
      }
      const n = light + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.7;
      px(g, n > 0.5 ? LEAF_L : n > -0.15 ? LEAF : LEAF_D, x, y);
    }
  }
}

const tree = (name, seed, fruit) => ({
  name, w: 46, h: 58,
  draw(g) {
    px(g, K, 18, 36, 10, 22); px(g, WOOD_D, 19, 36, 8, 21); px(g, WOOD, 20, 36, 3, 21); px(g, K, 16, 55, 14, 3); px(g, WOOD_D, 17, 55, 12, 2);
    leafy(g, [[13, 26, 11], [33, 26, 11], [23, 14, 13], [23, 29, 13], [12, 17, 8], [35, 17, 8]], seed);
    if (fruit) for (const [x, y] of [[10, 24], [20, 10], [31, 15], [36, 28], [24, 31], [15, 33]]) { px(g, K, x, y, 4, 4); px(g, fruit, x + 1, y, 2, 3); px(g, '#ffffff', x + 1, y, 1, 1); }
  },
});

// A raised bed with a timber edge. colours: the flowers, from left to right.
const bed = (name, colours, seed) => ({
  name, w: 64, h: 30,
  draw(g) {
    box(g, 0, 10, 64, 20, WOOD); px(g, WOOD_L, 1, 11, 62, 1); px(g, '#4b3324', 3, 13, 58, 9);
    px(g, WOOD_L, 1, 23, 62, 1); px(g, WOOD_D, 1, 28, 62, 1); px(g, K, 0, 22, 64, 1);
    for (const x of [0, 30, 60]) { box(g, x, 20, 4, 10, WOOD_L); }
    for (let row = 0; row < 3; row++) {
      for (let n = 0; n < 9; n++) {
        const x = 4 + n * 6.4 + (row % 2) * 3 + Math.floor(hash(n, row, seed) * 2) | 0;
        if (x > 57) continue;
        const y = 3 + row * 5 + Math.floor(hash(n, row, seed + 1) * 3);
        const c = colours[Math.floor(hash(n, row, seed + 2) * colours.length)];
        px(g, LEAF_D, x + 1, y + 3, 2, 6); px(g, LEAF, x - 1, y + 6, 3, 2); px(g, LEAF_L, x + 3, y + 5, 2, 2);
        px(g, K, x - 1, y, 6, 3); px(g, K, x, y - 1, 4, 5);
        px(g, c, x, y, 4, 3); px(g, '#ffe27a', x + 1, y + 1, 2, 1);
      }
    }
  },
});

// A length of picket fence.
const fence = (name, w) => ({
  name, w, h: 22,
  draw(g) {
    for (const y of [7, 14]) { px(g, K, 0, y - 1, w, 5); px(g, WOOD_D, 0, y, w, 3); px(g, WOOD, 0, y, w, 1); }
    for (let x = 0; x < w; x += 8) {
      px(g, K, x + 1, 2, 6, 20); px(g, K, x + 2, 1, 4, 1); px(g, K, x + 3, 0, 2, 1);
      px(g, WOOD_L, x + 2, 3, 4, 18); px(g, WOOD_L, x + 3, 1, 2, 2); px(g, WOOD, x + 5, 3, 1, 18);
    }
  },
});

// The greenhouse: a brick foot, white frames and glass, with plants showing through. Its door is in the middle.
const GLASS = '#a9dcd8';
const greenhouse = {
  name: 'garden_greenhouse', w: 112, h: 92,
  draw(g) {
    // The roof: glass panes sloping up to a ridge.
    for (let y = 0; y < 34; y++) {
      const inset = Math.round((33 - y) * 0.42);
      px(g, K, inset, y + 2, 112 - inset * 2, 1);
      px(g, y % 11 === 10 ? '#f4f7f4' : y % 11 < 4 ? '#c6ebe6' : GLASS, inset + 2, y + 2, 108 - inset * 2, 1);
    }
    px(g, K, 13, 0, 86, 4); px(g, '#f4f7f4', 14, 1, 84, 2);
    for (let n = 0; n <= 7; n++) {
      for (let y = 4; y < 34; y++) {
        const inset = (33 - y) * 0.42;
        px(g, n % 7 === 0 ? '#dfe8e4' : '#f4f7f4', Math.round(inset + 2 + ((106 - inset * 2) * n) / 7), y + 2, 2, 1);
      }
    }
    for (const x of [24, 54, 80]) for (let n = 0; n < 9; n++) px(g, '#e6faf6', x - n, 10 + n, 2, 1);
    // The front wall.
    box(g, 2, 36, 108, 56, GLASS);
    px(g, '#8fcac5', 3, 37, 106, 3);
    for (const [x, y, r, s] of [[12, 66, 7, 3], [23, 62, 9, 4], [35, 67, 7, 5], [77, 66, 8, 6], [90, 61, 9, 7], [101, 67, 7, 8]]) leafy(g, [[x, y, r]], s);
    for (const [x, y, c] of [[11, 62, '#e0523f'], [25, 58, '#f2c14e'], [34, 64, '#e0523f'], [78, 62, '#ff8fb3'], [91, 57, '#f2c14e'], [100, 64, '#ff8fb3']]) { px(g, K, x - 1, y - 1, 5, 5); px(g, c, x, y, 3, 3); }
    for (const x of [14, 82]) for (let n = 0; n < 14; n++) px(g, 'rgba(255, 255, 255, 0.55)', x + 10 - n, 42 + n, 3, 1);
    for (const x of [2, 15, 28, 41, 69, 82, 95, 107]) px(g, '#f4f7f4', x + 1, 37, 2, 38);
    px(g, '#f4f7f4', 3, 53, 106, 2);
    for (let row = 0; row < 3; row++) {
      for (let x = 3; x < 109; x++) {
        const mortar = (x + row * 6) % 12 === 0;
        px(g, mortar ? '#d8b79a' : row === 0 ? '#c9704f' : '#b85f42', x, 76 + row * 5, 1, 4);
      }
      px(g, '#d8b79a', 3, 80 + row * 5, 106, 1);
    }
    px(g, K, 2, 75, 108, 1); px(g, K, 2, 91, 108, 1);
    // The double door.
    box(g, 42, 40, 28, 52, '#3f8f6b'); px(g, '#63b88f', 43, 41, 26, 1);
    for (const x of [45, 58]) { box(g, x, 44, 10, 26, '#bfe9e4'); px(g, '#eafbf8', x + 2, 46, 2, 12); box(g, x, 73, 10, 14, '#357d5d'); }
    px(g, K, 55, 41, 2, 50); px(g, '#f2c14e', 53, 69, 2, 3); px(g, '#f2c14e', 57, 69, 2, 3);
  },
};

export const GARDEN_ART = [
  greenhouse,
  tree('garden_tree', 11),
  tree('garden_apple', 23, '#e0523f'),
  { name: 'garden_bush', w: 30, h: 20, draw(g) { leafy(g, [[8, 12, 7], [21, 12, 7], [15, 8, 7]], 31); } },
  bed('garden_bed_a', ['#e0523f', '#f2c14e', '#ffffff'], 41),
  bed('garden_bed_b', ['#9a63d4', '#ff8fb3', '#ffffff'], 43),
  bed('garden_bed_c', ['#5a8fe8', '#f2c14e', '#ff8fb3'], 47),
  fence('garden_fence', 64),
  fence('garden_fence_s', 16),
  // The way back to the hall: an arch over the gap in the fence, with climbing roses.
  {
    name: 'garden_arch', w: 52, h: 50,
    draw(g) {
      for (const x of [0, 45]) { box(g, x, 8, 7, 42, WOOD); px(g, WOOD_L, x + 1, 9, 2, 40); }
      box(g, 0, 4, 52, 8, WOOD); px(g, WOOD_L, 1, 5, 50, 2);
      leafy(g, [[5, 7, 6], [14, 5, 5], [23, 4, 4], [32, 5, 5], [42, 5, 5], [48, 9, 4], [3, 18, 3], [48, 21, 3], [4, 29, 3]], 53);
      for (const [x, y] of [[4, 5], [13, 2], [22, 4], [31, 3], [41, 4], [47, 10], [2, 17], [48, 20], [4, 29]]) { px(g, K, x - 1, y - 1, 5, 5); px(g, '#ff8fb3', x, y, 3, 3); px(g, '#ffd3e0', x, y, 1, 1); }
    },
  },
  // The bird table: a little roof over a tray, on a post.
  {
    name: 'garden_bird_table', w: 30, h: 46,
    draw(g) {
      box(g, 13, 26, 5, 20, WOOD); px(g, WOOD_L, 14, 27, 1, 18); box(g, 7, 42, 17, 4, WOOD_D);
      for (let y = 0; y < 10; y++) { const w = 6 + y * 2.4 | 0; px(g, K, 15 - w / 2 - 1 | 0, y, w + 3, 1); px(g, y % 3 === 2 ? '#8c4a36' : '#b8644a', 15 - w / 2 | 0, y, w + 1, 1); }
      px(g, K, 1, 10, 29, 1);
      for (const x of [5, 22]) { px(g, K, x, 11, 4, 11); px(g, WOOD_L, x + 1, 11, 2, 11); }
      box(g, 1, 21, 28, 6, WOOD); px(g, WOOD_L, 2, 22, 26, 1);
      for (const x of [10, 13, 15, 18, 20]) px(g, '#f2d48a', x, 20, 2, 1);
    },
  },
  // A feeder of seed hanging from a crook.
  {
    name: 'garden_feeder', w: 18, h: 44,
    draw(g) {
      px(g, K, 13, 2, 3, 42); px(g, '#6d6b7c', 14, 3, 1, 40); px(g, K, 5, 0, 10, 3); px(g, '#6d6b7c', 6, 1, 8, 1); px(g, K, 5, 2, 1, 5);
      box(g, 2, 7, 8, 3, '#3f8f6b'); box(g, 2, 9, 8, 14, '#f2d48a');
      for (const [x, y] of [[4, 12], [6, 14], [4, 16], [7, 18], [5, 20]]) px(g, '#b98a3e', x, y, 1, 1);
      px(g, '#fff4cf', 3, 10, 1, 12); box(g, 0, 22, 12, 3, '#3f8f6b');
    },
  },
  // The bug hotel: shelves of canes, logs, cones and bricks under a roof.
  {
    name: 'garden_bug_hotel', w: 46, h: 48,
    draw(g) {
      for (let y = 0; y < 13; y++) { const h = 3 + y * 1.55; px(g, K, 23 - h - 1 | 0, y, h * 2 + 2 | 0, 1); px(g, y % 4 === 3 ? '#5b7f3a' : '#79a04c', 23 - h | 0, y, h * 2 | 0, 1); }
      px(g, K, 1, 13, 44, 1);
      box(g, 4, 13, 38, 33, WOOD_D); px(g, K, 5, 44, 4, 4); px(g, K, 37, 44, 4, 4);
      const cell = (x, y, w, h, back) => { px(g, K, x, y, w, h); px(g, back, x + 1, y + 1, w - 2, h - 2); };
      cell(6, 15, 17, 14, '#3a2a22'); cell(23, 15, 17, 14, '#3a2a22'); cell(6, 29, 11, 15, '#3a2a22'); cell(17, 29, 12, 15, '#3a2a22'); cell(29, 29, 11, 15, '#3a2a22');
      for (let y = 17; y < 27; y += 4) for (let x = 8; x < 21; x += 4) { px(g, '#dcb878', x, y, 3, 3); px(g, K, x + 1, y + 1, 1, 1); }
      for (const [x, y] of [[25, 17], [31, 16], [26, 23], [33, 22]]) { px(g, WOOD_D, x, y, 6, 5); px(g, WOOD_L, x + 1, y + 1, 4, 3); px(g, K, x + 2, y + 2, 1, 1); }
      for (const y of [31, 36]) for (const x of [8, 12]) { px(g, '#8a5a34', x, y, 3, 5); px(g, '#b98350', x, y + 1, 3, 1); px(g, '#b98350', x, y + 3, 3, 1); }
      for (const y of [31, 37]) { px(g, '#c9704f', 19, y, 8, 5); px(g, K, 21, y + 2, 1, 1); px(g, K, 24, y + 2, 1, 1); }
      for (let n = 0; n < 9; n++) px(g, n % 2 ? '#e6cd8a' : '#c9a85c', 31 + (n % 3) * 2, 31 + n, 3, 2);
    },
  },
  // The hunt noticeboard, on two posts with a small roof.
  {
    name: 'garden_board', w: 48, h: 44,
    draw(g) {
      for (const x of [5, 38]) { box(g, x, 10, 5, 34, WOOD); px(g, WOOD_L, x + 1, 11, 1, 32); }
      box(g, 2, 7, 44, 27, WOOD); px(g, WOOD_L, 3, 8, 42, 1); px(g, '#d8b27a', 5, 10, 38, 21); px(g, '#c49a60', 5, 30, 38, 1);
      for (let y = 0; y < 7; y++) { const e = 6 - y; px(g, K, e >> 1, y, 48 - (e >> 1) * 2, 1); px(g, y % 3 === 2 ? '#2f6f54' : '#3f8f6b', (e >> 1) + 1, y, 46 - (e >> 1) * 2, 1); }
      px(g, K, 0, 7, 48, 1);
      for (const [x, y, w, h, c] of [[8, 13, 10, 12, '#fffdf4'], [21, 12, 9, 9, '#dff0c9'], [32, 15, 9, 12, '#fff3c4']]) { px(g, '#a47c46', x + 1, y + 1, w, h); px(g, c, x, y, w, h); px(g, '#e0523f', x + (w >> 1), y, 2, 2); }
      // A leaf, an acorn and a feather, for what the hunts will be about.
      px(g, LEAF, 11, 17, 4, 4); px(g, LEAF_D, 12, 18, 1, 5); px(g, WOOD, 24, 16, 3, 3); px(g, WOOD_D, 23, 15, 5, 1);
      for (let n = 0; n < 6; n++) px(g, '#7aa7d9', 34 + n, 24 - n, 2, 1);
    },
  },
];

// How each one behaves (same meaning as DRAWN_BEHAVIOUR in sprites.js).
export const GARDEN_BEHAVIOUR = {
  garden_greenhouse: { block: [7, 5] },
  garden_tree: { block: [1, 1], blockX: 1 },
  garden_apple: { block: [1, 1], blockX: 1 },
  garden_bush: { block: [2, 1] },
  garden_bed_a: { block: [4, 2] },
  garden_bed_b: { block: [4, 2] },
  garden_bed_c: { block: [4, 2] },
  garden_fence: { block: [0, 0] },
  garden_fence_s: { block: [0, 0] },
  garden_arch: { block: [0, 0] },
  garden_bird_table: { block: [2, 1] },
  garden_feeder: { block: [1, 1] },
  garden_bug_hotel: { block: [3, 1] },
  garden_board: { block: [3, 1] },
};

// ---------- The ground ----------
const C = Object.fromEntries(Object.entries({
  grass: '#82b655', grass2: '#78ac4d', grass3: '#93c565', path: '#d9c193', path2: '#cdb283', path3: '#e6d3ab', edge: '#a58a59',
  tar: '#5d6070', tar2: '#565968', tar3: '#6c6f80', kerb: '#b9b6ae', hedge: '#3f8240', hedge2: '#33703a', hedge3: '#5ba34b', rim: '#1d4428',
}).map(([k, v]) => [k, rgb(v)]));

const NUMBERS = ['010110010010111', '110001010100111', '110001010001110', '101101111001001', '111100110001110', '011100111101111', '111001010010010', '111101111101111', '111101111001110'];

// kind[y][x]: 'g' lawn, 't' tarmac, 'h' hedge. pathDepth(x, y): how many tiles inside a path a place is.
export function paintGarden({ W, H, kind, pathDepth, seed, hopscotch }) {
  const { c, g } = paintFloor({ W, H, kind, seed }, { hedge: (k) => k === 'h', tar: (k) => k === 't' }, ({ read, bump, speck, patch, x, y }) => {
    const path = pathDepth(x / TILE, y / TILE) + bump * 0.35;
    if (path > 0) return path < 0.1 ? C.edge : speck > 0.92 ? C.path3 : speck < 0.08 || patch > 0.16 ? C.path2 : C.path;
    const hedge = read('hedge') + bump * 0.6;
    if (hedge > 0.5) return hedge < 0.6 ? C.rim : speck > 0.72 ? C.hedge3 : speck < 0.3 ? C.hedge2 : C.hedge;
    const tar = read('tar');
    if (tar > 0.4) return tar < 0.5 ? C.kerb : speck > 0.93 ? C.tar3 : patch > 0.05 ? C.tar2 : C.tar;
    // Mown stripes, very faint.
    return speck > 0.95 ? C.grass3 : (x >> 5) % 2 ? C.grass2 : C.grass;
  });
  const dot = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const deep = pathDepth(x + 0.5, y + 0.5);
      if (deep > -0.8 && deep < 0.8) continue; // nothing on a path's edge
      const k = deep > 0 ? 'p' : kind[y][x];
      for (let n = 0; n < (k === 'h' ? 4 : 1); n++) {
        const X = x * TILE + Math.floor(hash(x, y, seed + 10 + n) * 12);
        const Y = y * TILE + Math.floor(hash(x, y, seed + 20 + n) * 12);
        const r = hash(x, y, seed + 30 + n);
        if (k === 'h') { dot('#6db556', X, Y, 3, 1); dot('#6db556', X + 1, Y - 1, 1, 1); dot('#27592f', X, Y + 2, 4, 1); if (r > 0.94) { dot('#ffffff', X, Y, 2, 2); } }
        else if (k === 'g') {
          if (r < 0.45) { dot('#5f943c', X, Y, 1, 3); dot('#5f943c', X + 2, Y + 1, 1, 2); dot('#a8d67a', X + 1, Y - 1, 1, 3); }
          else if (r > 0.86) { dot('#ffffff', X, Y + 1, 3, 1); dot('#ffffff', X + 1, Y, 1, 3); dot('#f2c14e', X + 1, Y + 1, 1, 1); } // a daisy
        } else if (k === 'p' && r > 0.6) { dot('#b39768', X, Y + 1, 3, 1); dot('#f0e2c0', X, Y, 2, 1); }
      }
    }
  }
  // Hopscotch, painted on the tarmac: 1 at the bottom, pairs at 4 and 5, and 7 and 8.
  const S = 15;
  const colours = ['#ffd65a', '#ff8f7a', '#8fd8ff', '#b6ec8a'];
  let row = 0;
  for (const nums of [[1], [2], [3], [4, 5], [6], [7, 8], [9]]) {
    nums.forEach((n, i) => {
      const X = hopscotch.x * TILE + Math.round(i * S - (nums.length * S) / 2);
      const Y = hopscotch.y * TILE - (row + 1) * S;
      const colour = colours[n % 4];
      dot(colour, X, Y, S + 1, 1); dot(colour, X, Y + S, S + 1, 1); dot(colour, X, Y, 1, S + 1); dot(colour, X + S, Y, 1, S + 1);
      [...NUMBERS[n - 1]].forEach((b, j) => { if (b === '1') dot('#ffffff', X + 5 + (j % 3) * 2, Y + 3 + Math.floor(j / 3) * 2, 2, 2); });
    });
    row += 1;
  }
  return c;
}
