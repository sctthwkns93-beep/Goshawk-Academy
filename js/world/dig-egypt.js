// The Ancient Egyptian level of the Time Machine, drawn in code: floors, walls and the pieces built into them.
// Everything that stands in a room is a stand-in for now (dig-stand-ins.js), until Scott has drawn it.
const LINE = '#2b2230';
const W = 256;
const H = 160;

const floor = (col) => ({ sheet: 'digEgypt', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digEgypt', col, row: 4 });
export const EGYPT_FLOORS = { egy_slabs: floor(0), egy_tiles: floor(4), egy_bank: floor(8), egy_dunes: floor(12) };
export const EGYPT_WALLS = { egy_blocks: wall(0), egy_painted: wall(3), egy_river: wall(6), egy_desert: wall(9) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer]. Wall pieces are the
// full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  egy_torch: [0, 96, 16, 32, 0, 0, 'wall'],
  egy_cat: [16, 96, 16, 32, 0, 0, 'wall'],
  egy_lotus: [32, 96, 16, 32, 0, 0, 'wall'],
  egy_name: [48, 96, 16, 32, 0, 0, 'wall'],
  egy_eye: [64, 96, 32, 32, 0, 0, 'wall'],
  egy_signs: [96, 96, 32, 32, 0, 0, 'wall'],
  egy_door: [128, 96, 32, 32, 0, 0, 'wall'],
  egy_mural: [160, 96, 32, 32, 0, 0, 'wall'],
  egy_reeds: [192, 96, 32, 32, 0, 0, 'wall'],
  egy_palms: [224, 96, 32, 32, 0, 0, 'wall'],
  egy_sailboat: [192, 64, 32, 32, 0, 0, 'wall'],
  egy_pyramids: [224, 64, 32, 32, 0, 0, 'wall'],
  egy_mat: [0, 128, 64, 32, 0, 0, 'floor'],
  egy_sun: [64, 128, 32, 32, 0, 0, 'floor'],
  egy_drift: [96, 128, 32, 32, 0, 0, 'floor'],
  egy_pond: [128, 128, 32, 32, 0, 0, 'floor'],
};
export const EGYPT_PROPS = Object.fromEntries(Object.entries(BUILT_IN)
  .map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digEgypt', sx, sy, w, h, block: [bw, bh], layer }]));

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawEgyptSheet() {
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
  [drawSlabs, drawTiles, drawBank, drawDunes].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawBlocks, drawPainted, drawRiver, drawDesert].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  const PAINT = { egy_torch: drawTorch, egy_cat: drawCat, egy_lotus: drawLotus, egy_name: drawName, egy_eye: drawEye, egy_signs: drawSigns, egy_door: drawDoor, egy_mural: drawMural,
    egy_reeds: drawReeds, egy_palms: drawPalms, egy_sailboat: drawSailboat, egy_pyramids: drawPyramids, egy_mat: drawMat, egy_sun: drawSun, egy_drift: drawDrift, egy_pond: drawPond };
  for (const [name, draw] of Object.entries(PAINT)) { const [x, y, w, h] = BUILT_IN[name]; piece(x, y, w, h, draw); }
  return c;
}

// ---------- Floors, 64 x 64, joining up on every side ----------
// A mark that carries on at the far side when it runs off the edge.
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };

// The pyramid tunnels: great worn slabs of sandstone.
function drawSlabs(box) {
  const roll = dice(41);
  const mark = wrapped(box);
  box('#8f6f45', 0, 0, 64, 64);
  const ROWS = [[0, 21, [0, 32], [32, 32]], [21, 22, [14, 40], [26, 38]], [43, 21, [4, 28, 50], [24, 22, 18]]];
  const TONES = [['#c49a62', '#d6b07a', '#ab8350'], ['#bb915a', '#cea871', '#a27a48'], ['#cda46c', '#deba85', '#b28a57']];
  let n = 0;
  for (const [y, h, xs, ws] of ROWS) xs.forEach((x, i) => {
    const [mid, light, dark] = TONES[n++ % 3];
    mark(mid, x + 1, y + 1, ws[i] - 2, h - 2); mark(light, x + 2, y + 1, ws[i] - 4, 1); mark(light, x + 1, y + 2, 1, h - 5); mark(dark, x + 2, y + h - 2, ws[i] - 4, 1);
    for (let k = 0; k < 4; k++) mark(k % 2 ? light : dark, x + 4 + Math.floor(roll() * (ws[i] - 11)), y + 4 + Math.floor(roll() * (h - 8)), 2 + Math.floor(roll() * 3), 1);
  });
}

// The painted tomb: cream squares, with a small blue and gold diamond where four of them meet.
function drawTiles(box) {
  const roll = dice(13);
  for (let r = 0; r < 4; r++) for (let n = 0; n < 4; n++) {
    const x = n * 16; const y = r * 16;
    const [mid, light, dark] = (r + n) % 2 ? ['#e3cfa2', '#f0e0bb', '#cdb684'] : ['#eadbb5', '#f6ebcd', '#d4c194'];
    box('#b79d6a', x, y, 16, 16); box(mid, x, y, 15, 15); box(light, x, y, 15, 1); box(light, x, y, 1, 15); box(dark, x + 1, y + 14, 14, 1);
    for (let i = 0; i < 2; i++) box(dark, x + 4 + Math.floor(roll() * 7), y + 4 + Math.floor(roll() * 7), 2, 1);
  }
  for (const [cx, cy] of [[15, 15], [47, 15], [15, 47], [47, 47]]) for (let d = -3; d <= 3; d++) { const w = 3 - Math.abs(d); box('#2b6a9c', cx - w, cy + d, w * 2 + 1, 1); if (w > 1) box('#f0c04a', cx - w + 2, cy + d, (w - 2) * 2 + 1, 1); }
}

// The Nile bank: rich dark mud with grass growing over it.
function drawBank(box) {
  const roll = dice(77);
  const mark = wrapped(box);
  box('#8fa653', 0, 0, 64, 64);
  for (let i = 0; i < 9; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = 12 + Math.floor(roll() * 12); mark('#a58255', x + 2, y, w - 4, 7); mark('#a58255', x, y + 2, w, 3); mark('#b6956a', x + 3, y + 1, w - 8, 1); mark('#8d6c43', x + 3, y + 6, w - 6, 1); }
  for (let i = 0; i < 34; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#728a3e', x, y, 1, 3); mark('#aec26d', x + 1, y + 1, 1, 2); mark('#728a3e', x + 2, y + 1, 1, 2); }
  for (let i = 0; i < 4; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#fff6dd', x, y, 2, 2); mark('#f0c04a', x, y + 1, 1, 1); }
}

// The desert: deep golden sand blown into long curved ripples.
function drawDunes(box) {
  const roll = dice(59);
  const mark = wrapped(box);
  box('#e6bd72', 0, 0, 64, 64);
  for (let r = 0; r < 4; r++) for (let x = 0; x < 64; x += 2) { const y = r * 16 + 4 + Math.round(Math.sin((x / 64) * Math.PI * 2 + r * 1.6) * 3); if ((x + r * 14) % 64 < 46) { mark('#d5a85b', x, y, 2, 1); mark('#f3d497', x, y - 1, 2, 1); } }
  for (let i = 0; i < 30; i++) mark(i % 3 ? '#cf9f52' : '#f8e0ac', Math.floor(roll() * 64), Math.floor(roll() * 64), 1, 1);
}

// ---------- Walls, two tiles tall, repeating every tile ----------

// The tunnels: heavy blocks, lit from above.
function drawBlocks(box) {
  box('#8a6a42', 0, 0, 16, 32);
  for (let r = 0; r < 4; r++) { const y = r * 8; const at = r % 2 ? 0 : 8; for (const x of [at - 16, at]) { box('#c79d64', x + 1, y + 1, 15, 6); box('#dcb780', x + 1, y + 1, 15, 1); box('#a67f4d', x + 1, y + 6, 15, 1); } box('#b38a56', at ? 3 : 10, y + 3, 3, 1); }
  box('#6d5131', 0, 30, 16, 2);
}

// The tomb: plaster with painted bands of blue, red and gold.
function drawPainted(box) {
  box('#f0dfb4', 0, 0, 16, 32);
  box('#2b6a9c', 0, 0, 16, 2); box('#f0c04a', 0, 2, 16, 1);
  for (const x of [0, 4, 8, 12]) { box('#c2452f', x, 3, 2, 3); box('#2f8f7c', x + 2, 3, 2, 3); }
  box(LINE, 0, 6, 16, 1); box('#dcc894', 3, 12, 5, 1); box('#dcc894', 10, 18, 4, 1);
  box(LINE, 0, 25, 16, 1); box('#f0c04a', 0, 26, 16, 1); box('#2b6a9c', 0, 27, 16, 4); for (const x of [2, 10]) { box('#f6ebcd', x, 28, 4, 1); box('#f6ebcd', x + 1, 29, 2, 1); } box('#1d4a70', 0, 31, 16, 1);
}

// The river: blue water, with green fields and the desert beyond.
function drawRiver(box) {
  box('#8fd0ec', 0, 0, 16, 32); box('#c8e9f5', 0, 5, 16, 2);
  box('#e3bd78', 0, 7, 16, 4); box('#f0d196', 0, 7, 16, 1); box('#7fa44a', 0, 10, 16, 3); box('#9bbd62', 0, 10, 16, 1);
  box('#2f8fb0', 0, 13, 16, 14); box('#5cb3cc', 2, 16, 6, 1); box('#5cb3cc', 10, 19, 5, 1); box('#5cb3cc', 1, 22, 5, 1); box('#257593', 7, 24, 7, 1);
  box('#6f8a3c', 0, 27, 16, 5); box('#92ad55', 0, 27, 16, 1); for (const x of [2, 7, 13]) box('#92ad55', x, 25, 1, 3);
}

// The desert: a hot sky over the dunes.
function drawDesert(box) {
  box('#8fd0ec', 0, 0, 16, 32); box('#c8e9f5', 0, 9, 16, 5); box('#f6e6bd', 0, 14, 16, 3);
  box('#d9a95c', 0, 17, 16, 15); box('#efc985', 0, 17, 16, 2); box('#e6bd72', 0, 22, 16, 10); box('#f6d99c', 0, 22, 16, 1); box('#d5a85b', 2, 27, 8, 1);
}

// ---------- Built into the walls and floors ----------

function disc(box, colour, cx, cy, rx, ry = rx) {
  for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); box(colour, cx - w, cy + y, w * 2 + 1, 1); }
}
// A triangle standing on its base, the right side in shadow.
function peak(box, x, y, half, light, dark) {
  for (let i = 0; i <= half; i++) { const top = y - half + i; box(LINE, x - i - 1, top, i * 2 + 3, 1); box(light, x - i, top, i + 1, 1); box(dark, x + 1, top, i, 1); }
}

// A burning torch.
function drawTorch(box) {
  box(LINE, 5, 17, 6, 10); box('#8d5c35', 6, 18, 4, 8); box('#b88a58', 6, 18, 1, 8); box(LINE, 4, 16, 8, 4); box('#f0c04a', 5, 17, 6, 2);
  disc(box, '#ff8a2a', 8, 12, 4, 4); box('#ff8a2a', 7, 5, 2, 4); disc(box, '#ffd24a', 8, 13, 2, 3); box('#fff3b0', 7, 13, 2, 3);
}

// A black cat statue sitting in a niche.
function drawCat(box) {
  box('#6d5131', 1, 9, 14, 17); box('#4a3722', 2, 10, 12, 15); box('#e8cf9a', 1, 26, 14, 2);
  box('#262030', 5, 12, 2, 3); box('#262030', 9, 12, 2, 3); box('#262030', 5, 14, 6, 4); box('#262030', 6, 18, 4, 2); box('#262030', 4, 20, 8, 6);
  box('#4d4560', 5, 20, 1, 5); box('#ffd24a', 6, 15, 1, 1); box('#ffd24a', 9, 15, 1, 1); box('#f0c04a', 6, 18, 4, 1);
}

// A painted column with a lotus flower top.
function drawLotus(box) {
  box(LINE, 1, 7, 14, 6); box('#2f8f7c', 2, 8, 12, 4); for (const x of [2, 6, 10]) { box('#f0c04a', x, 8, 3, 1); box('#7fcbb5', x + 1, 9, 1, 3); }
  box(LINE, 3, 12, 10, 17); box('#eadbb5', 4, 13, 8, 15); box('#cdb684', 10, 13, 2, 15); box('#f9f0d6', 5, 13, 1, 15);
  for (const [y, c] of [[14, '#c2452f'], [17, '#2b6a9c'], [25, '#c2452f']]) box(c, 4, y, 8, 2);
  box(LINE, 1, 28, 14, 4); box('#dcc894', 2, 29, 12, 2);
}

// A royal name in its loop. The signs are made up.
function drawName(box) {
  box(LINE, 3, 8, 10, 17); box('#f0c04a', 4, 9, 8, 15); box(LINE, 2, 10, 1, 13); box(LINE, 13, 10, 1, 13); box('#fbeec4', 5, 10, 6, 13);
  disc(box, '#c2452f', 8, 12, 1, 1); box('#2b6a9c', 6, 15, 4, 1); box('#2b6a9c', 6, 17, 1, 2); box('#2b6a9c', 9, 17, 1, 2); box('#2f8f7c', 6, 20, 4, 2); box('#f0c04a', 2, 25, 12, 2); box(LINE, 2, 27, 12, 1);
}

// The Eye of Horus.
function drawEye(box) {
  box('#2b6a9c', 4, 10, 22, 2); box('#2b6a9c', 26, 11, 2, 2);
  box(LINE, 5, 14, 20, 1); box(LINE, 3, 15, 4, 1); box(LINE, 24, 15, 5, 1); box('#ffffff', 6, 15, 18, 3); box('#ffffff', 9, 18, 12, 1); box(LINE, 3, 16, 4, 1); box(LINE, 6, 18, 4, 1); box(LINE, 20, 18, 5, 1); box(LINE, 9, 19, 12, 1);
  disc(box, '#2f8f7c', 15, 16, 2, 2); box(LINE, 15, 16, 1, 1);
  box('#2b6a9c', 11, 20, 2, 6); box('#2b6a9c', 18, 20, 2, 3); box('#2b6a9c', 20, 22, 2, 2); box('#2b6a9c', 22, 24, 4, 1); box('#2b6a9c', 26, 22, 1, 2); box('#2b6a9c', 24, 21, 2, 1);
}

// A wall of picture writing. The signs are made up, so they say nothing.
function drawSigns(box) {
  box(LINE, 1, 8, 30, 17); box('#f6e7bd', 2, 9, 28, 15); for (const x of [8, 15, 22]) box('#d2b472', x + 1, 9, 1, 15);
  const R = '#c2452f'; const B = '#2b6a9c'; const G = '#2f7f5c';
  box(B, 3, 11, 5, 1); box(B, 3, 12, 1, 1); box(B, 5, 12, 1, 1); box(B, 7, 12, 1, 1); disc(box, R, 5, 16, 2, 2); box(G, 3, 20, 5, 1); box(G, 5, 21, 1, 2); // water, sun, tree
  box(G, 11, 11, 3, 3); box(G, 13, 10, 2, 2); box(G, 11, 14, 1, 2); box(R, 10, 18, 5, 2); box(B, 11, 21, 1, 2); box(B, 13, 21, 1, 2); // a bird
  box(R, 18, 10, 3, 1); box(R, 17, 11, 1, 2); box(R, 21, 11, 1, 2); box(R, 18, 13, 3, 1); box(R, 19, 14, 1, 3); box(R, 17, 14, 5, 1); box(B, 17, 19, 5, 1); box(B, 17, 21, 5, 1); // an ankh
  box(B, 24, 11, 5, 3); box('#f6e7bd', 25, 12, 3, 1); box(G, 24, 17, 1, 3); box(G, 26, 16, 1, 4); box(G, 28, 17, 1, 3); box(R, 24, 21, 5, 2);
}

// A stone doorway with a winged sun over it.
function drawDoor(box) {
  box(LINE, 3, 8, 26, 24); box('#dcb780', 4, 9, 24, 23); box('#b38a56', 26, 9, 2, 23); box('#f0d6a2', 4, 9, 24, 1);
  box(LINE, 9, 16, 14, 16); box('#3a2a22', 10, 17, 12, 15); box('#59402e', 11, 19, 10, 13); box('#3a2a22', 13, 22, 6, 10);
  for (let i = 0; i < 4; i++) { box(i % 2 ? '#2b6a9c' : '#2f8f7c', 5 + i * 2, 12 - (i > 2 ? 0 : 1), 2, 3); box(i % 2 ? '#2b6a9c' : '#2f8f7c', 25 - i * 2, 12 - (i > 2 ? 0 : 1), 2, 3); } disc(box, '#c2452f', 16, 12, 2, 2); box('#f0c04a', 15, 11, 1, 1);
}

// A painting of two people and a tray of fruit, in the Egyptian way: bodies to the front, faces to the side.
function drawMural(box) {
  box(LINE, 1, 8, 30, 17); box('#f6e7bd', 2, 9, 28, 15); box('#2f8f7c', 2, 22, 28, 2);
  for (const [x, way] of [[8, 1], [23, -1]]) {
    box('#1f1a26', x - 2, 10, 4, 4); box('#b9703f', x + (way > 0 ? 0 : -2), 11, 2, 2); box('#b9703f', x - 2, 14, 4, 3); box('#ffffff', x - 2, 16, 4, 4); box('#b9703f', x - 2, 20, 1, 2); box('#b9703f', x + 1, 20, 1, 2);
    box('#b9703f', x + (way > 0 ? 2 : -5), 15, 3, 1); box('#f0c04a', x - 2, 14, 4, 1);
  }
  box('#8d5c35', 13, 16, 6, 1); box('#8d5c35', 15, 17, 2, 5); box('#c2452f', 13, 14, 2, 2); box('#f0c04a', 15, 13, 2, 3); box('#2f7f5c', 17, 14, 2, 2);
}

// Tall papyrus reeds at the water's edge.
function drawReeds(box) {
  for (const [x, top] of [[3, 13], [8, 8], [13, 11], [18, 7], [23, 12], [28, 10]]) {
    box('#4f7a34', x, top + 3, 1, 29 - top); box('#7fa44a', x + 1, top + 5, 1, 27 - top);
    box('#a8c455', x - 2, top + 1, 6, 2); box('#a8c455', x - 3, top, 2, 1); box('#a8c455', x + 3, top, 2, 1); box('#d6de86', x, top - 1, 2, 2);
  }
}

// Two date palms.
function drawPalms(box) {
  for (const [x, y] of [[10, 14], [22, 11]]) {
    for (let i = 0; i < 20 - (y - 11); i++) box(i % 3 ? '#9a6b3c' : '#74502c', x, y + i, 2, 1);
    for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) box('#4f8a3c', x + (s > 0 ? 1 + i : -i), y - 3 + Math.floor((i * i) / 9), 1, 2); for (let i = 0; i < 5; i++) box('#78ad52', x + (s > 0 ? 1 + i : -i), y - 5 + Math.floor((i * i) / 12), 1, 1); }
    box('#c2702f', x - 1, y, 1, 2); box('#c2702f', x + 2, y, 1, 2);
  }
}

// A boat with one tall sail, out on the river.
function drawSailboat(box) {
  box('#5b3b22', 15, 6, 1, 14); for (let i = 0; i < 11; i++) { box(LINE, 16, 6 + i, i + 2, 1); box('#fbf3dc', 16, 6 + i, i + 1, 1); } box('#dccba0', 18, 15, 7, 1);
  box(LINE, 5, 19, 22, 4); box(LINE, 3, 17, 3, 3); box(LINE, 26, 16, 3, 4); box('#c79d4f', 6, 19, 20, 3); box('#c79d4f', 4, 18, 2, 1); box('#c79d4f', 27, 17, 1, 2); box('#e6c27a', 6, 19, 20, 1); box('#bfe6ee', 4, 23, 24, 1);
}

// The pyramids, far away across the sand.
function drawPyramids(box) {
  peak(box, 24, 18, 6, '#ecc98a', '#bd9152'); peak(box, 11, 19, 10, '#f3d69c', '#c79b5b');
  for (const [x, y, w] of [[7, 15, 3], [4, 18, 4], [8, 12, 2]]) box('#d9b573', x, y, w, 1); box('#efc985', 0, 19, 32, 2);
}

// A long woven reed mat.
function drawMat(box) {
  box(LINE, 2, 4, 60, 24); box('#d9b566', 3, 5, 58, 22);
  for (let y = 5; y < 27; y += 2) for (let x = 3 + ((y - 5) % 4); x < 61; x += 4) box('#c09a4c', x, y, 2, 1);
  for (const x of [8, 53]) { box('#c2452f', x, 5, 3, 22); box('#2b6a9c', x + (x < 30 ? 4 : -2), 5, 1, 22); }
  for (let y = 6; y < 27; y += 3) { box('#d9b566', 0, y, 2, 1); box('#d9b566', 62, y, 2, 1); }
}

// A great sun set into the floor.
function drawSun(box) {
  disc(box, '#a8833f', 16, 16, 15, 14); disc(box, '#2b6a9c', 16, 16, 14, 13);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; for (let d = 7; d < 12; d++) box('#f0c04a', Math.round(16 + Math.cos(a) * d), Math.round(16 + Math.sin(a) * d * 0.93), 1, 1); }
  disc(box, '#f0c04a', 16, 16, 6, 6); disc(box, '#e07a2f', 16, 16, 4, 4); box('#ffe694', 13, 13, 2, 2);
}

// Sand blown in through a crack.
function drawDrift(box) {
  disc(box, '#cfa35a', 15, 18, 14, 9); disc(box, '#e6bd72', 15, 17, 13, 8); disc(box, '#f3d497', 13, 15, 8, 4); for (const [x, y] of [[4, 8], [27, 9], [29, 25], [6, 28], [22, 27]]) box('#e6bd72', x, y, 2, 1);
}

// A shallow pool with lotus flowers.
function drawPond(box) {
  disc(box, '#6b5533', 16, 16, 15, 12); disc(box, '#2f8fb0', 16, 16, 14, 11); disc(box, '#5cb3cc', 14, 13, 8, 4);
  for (const [x, y] of [[9, 18], [21, 13], [20, 22]]) { disc(box, '#4f8a3c', x, y, 3, 2); box('#2f8fb0', x + 1, y, 3, 1); }
  for (const [x, y] of [[9, 16], [21, 11]]) { box('#ffffff', x - 2, y, 5, 2); box('#ffffff', x - 1, y - 1, 3, 1); box('#f0c04a', x, y, 1, 1); }
}
