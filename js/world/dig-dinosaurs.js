// The Dinosaurs level of the Time Machine, drawn in code: floors, walls and the pieces built into them, and the
// things no finished era could lend it (the ferns, fossils, nest, bones, three enemies and the T. rex).
// The rest are stand-ins for now (dig-stand-ins.js). Scott's pictures will take over from both by name.
const LINE = '#2b2230';
const W = 256;
const H = 324;

const floor = (col) => ({ sheet: 'digDino', col, row: 0, w: 4, h: 4 });
const wall = (col) => ({ sheet: 'digDino', col, row: 4 });
export const DINO_FLOORS = { din_moss: floor(0), din_mire: floor(4), din_ash: floor(8), din_earth: floor(12) };
export const DINO_WALLS = { din_trees: wall(0), din_marsh: wall(3), din_slope: wall(6), din_dusk: wall(9) };

// name: [sheet x, sheet y, width, height, tiles it blocks across and deep, layer, what draws it]. Wall pieces are
// the full height of the wall, so each is drawn just where it should hang.
const BUILT_IN = {
  din_longneck: [192, 64, 32, 32, 0, 0, 'wall', drawLongneck],
  din_volcano: [224, 64, 32, 32, 0, 0, 'wall', drawVolcano],
  din_eyes: [0, 96, 16, 32, 0, 0, 'wall', drawEyes],
  din_spiral: [16, 96, 16, 32, 0, 0, 'wall', drawSpiral],
  din_glow: [32, 96, 16, 32, 0, 0, 'wall', drawGlow],
  din_flower: [48, 96, 16, 32, 0, 0, 'wall', drawFlower],
  din_vines: [64, 96, 32, 32, 0, 0, 'wall', drawVines],
  din_palms: [96, 96, 32, 32, 0, 0, 'wall', drawPalms],
  din_flyers: [128, 96, 32, 32, 0, 0, 'wall', drawFlyers],
  din_lavafall: [160, 96, 32, 32, 0, 0, 'wall', drawLavafall],
  din_bones: [192, 96, 32, 32, 0, 0, 'wall', drawBones],
  din_herd: [224, 96, 32, 32, 0, 0, 'wall', drawHerd],
  din_puddle: [0, 128, 32, 32, 0, 0, 'floor', drawPuddle],
  din_tracks: [32, 128, 32, 32, 0, 0, 'floor', drawTracks],
  din_cracks: [64, 128, 32, 32, 0, 0, 'floor', drawCracks],
  din_leaves: [96, 128, 32, 32, 0, 0, 'floor', drawLeaves],
  din_reeds: [128, 128, 32, 32, 0, 0, 'wall', drawReeds],
  din_fall: [160, 128, 32, 32, 0, 0, 'wall', drawFall],
};
// Things that stand in a room, or walk about in it. One a little wider than the tiles it blocks is kept centred
// over them (foot, see dig-rooms.js).
const STANDING = {
  din_rex: [0, 160, 84, 64, 0, 0, (box) => drawRex(box, false)],
  din_rex_dizzy: [84, 160, 84, 64, 0, 0, (box) => drawRex(box, true)],
  din_nest: [170, 160, 50, 27, 3, 1, drawNest],
  din_ribs: [170, 188, 52, 36, 3, 1, drawRibs],
  din_rock: [224, 160, 14, 13, 0, 0, drawRock],
  din_horsetail: [226, 176, 16, 42, 1, 1, drawHorsetail],
  din_tree: [0, 226, 34, 48, 1, 1, drawTree],
  din_cycad: [36, 226, 26, 32, 1, 1, drawCycad],
  din_vent: [64, 226, 20, 30, 1, 1, drawVent],
  din_fern: [86, 226, 24, 25, 1, 1, drawFern],
  din_fern_broken: [112, 226, 28, 11, 0, 0, drawFernBroken],
  din_fossil: [142, 226, 32, 23, 2, 1, drawFossil],
  din_fossil_broken: [176, 226, 32, 12, 0, 0, drawFossilBroken],
  din_skull: [210, 226, 36, 27, 2, 1, drawSkull],
  din_trike: [0, 278, 34, 30, 0, 0, drawTrike],
  din_ptero: [36, 278, 38, 28, 0, 0, drawPtero],
  din_dragonfly: [76, 278, 36, 27, 0, 0, drawDragonfly],
};
export const DINO_PROPS = {
  ...Object.fromEntries(Object.entries(BUILT_IN).map(([name, [sx, sy, w, h, bw, bh, layer]]) => [name, { sheet: 'digDino', sx, sy, w, h, block: [bw, bh], layer }])),
  ...Object.fromEntries(Object.entries(STANDING).map(([name, [sx, sy, w, h, bw, bh]]) => [name, { sheet: 'digDino', sx, sy, sw: w, sh: h, w, h, block: [bw, bh], ...(bw && { foot: bw }) }])),
};

function dice(seed) {
  let n = seed;
  return () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
}

export function drawDinoSheet() {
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
  [drawMoss, drawMire, drawAsh, drawEarth].forEach((draw, i) => piece(i * 64, 0, 64, 64, draw));
  [drawTrees, drawMarsh, drawSlope, drawDusk].forEach((draw, i) => { for (let col = 0; col < 3; col++) piece(i * 48 + col * 16, 64, 16, 32, draw); });
  for (const list of [BUILT_IN, STANDING]) for (const p of Object.values(list)) piece(p[0], p[1], p[2], p[3], p[p.length - 1]);
  return c;
}

function disc(box, colour, cx, cy, rx, ry = rx) {
  for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); box(colour, cx - w, cy + y, w * 2 + 1, 1); }
}
// A rounded lump with a dark edge.
function lump(box, colour, x, y, rx, ry = rx) { disc(box, LINE, x, y, rx + 1, ry + 1); disc(box, colour, x, y, rx, ry); }
// A bending stroke: points from one end to the other, each [x, y, half thickness]. Edge first, then the colour.
function stroke(box, colour, points, edge = LINE) {
  const dots = [];
  for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]]; const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.3) || 1; for (let k = 0; k <= n; k++) dots.push(a.map((v, j) => v + ((b[j] - v) * k) / n)); }
  if (edge) for (const [x, y, r] of dots) disc(box, edge, Math.round(x), Math.round(y), Math.round(r) + 1);
  for (const [x, y, r] of dots) disc(box, colour, Math.round(x), Math.round(y), Math.round(r));
}
// One fern frond, arching out from its root, with leaflets hanging from it.
function frond(box, x, y, way, long, rise, light = '#6fb04a', dark = '#3f7d3a') {
  for (let i = 0; i <= long; i++) { const px = x + way * i; const py = Math.round(y - Math.sin((i / long) * Math.PI * 0.72) * rise); const leaf = Math.round(Math.sin(((i + 1) / (long + 2)) * Math.PI) * 3) + 1; box(LINE, px, py - 1, 1, leaf + 3); box(light, px, py, 1, 1); box(i % 2 ? dark : light, px, py + 1, 1, leaf); }
}

// ---------- Floors, 64 x 64, joining up on every side ----------
const wrapped = (box) => (colour, x, y, w, h) => { for (const ox of [0, -64]) for (const oy of [0, -64]) box(colour, x + ox, y + oy, w, h); };
function patches(mark, roll, n, colours, wide = 14) { for (let i = 0; i < n; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); const w = wide + Math.floor(roll() * 14); const c = colours[i % colours.length]; mark(c, x + 3, y, w - 6, 9); mark(c, x, y + 3, w, 3); } }

// The fern jungle: soft moss with small leaves and dots of light.
function drawMoss(box) {
  const roll = dice(31); const mark = wrapped(box);
  box('#7fa554', 0, 0, 64, 64); patches(mark, roll, 11, ['#769b4d', '#88af5c']);
  for (let i = 0; i < 26; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#648a42', x, y, 1, 2); mark('#648a42', x + 2, y, 1, 2); mark('#9cc16c', x + 1, y - 1, 1, 2); }
  for (const [x, y] of [[9, 12], [44, 26], [22, 47], [56, 54]]) { mark('#a8854f', x, y, 4, 1); mark('#8b6c3e', x + 1, y + 1, 3, 1); }
}
// The swamp: dark wet earth with shallow puddles.
function drawMire(box) {
  const roll = dice(67); const mark = wrapped(box);
  box('#8a7a52', 0, 0, 64, 64); patches(mark, roll, 10, ['#80704a', '#94845b']);
  for (const [x, y, w] of [[6, 10, 15], [38, 22, 18], [14, 42, 17], [46, 52, 13]]) { mark('#6f7f5e', x + 2, y, w - 4, 6); mark('#6f7f5e', x, y + 2, w, 2); mark('#9db08a', x + 4, y + 1, w - 10, 1); mark('#5f6e50', x + 2, y + 5, w - 4, 1); }
  for (let i = 0; i < 16; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#6b9146', x, y, 1, 3); mark('#7fa554', x + 1, y - 1, 1, 3); }
}
// The foot of the volcano: grey ash over dark stone, with a warm speck here and there.
function drawAsh(box) {
  const roll = dice(19); const mark = wrapped(box);
  box('#8b8083', 0, 0, 64, 64); patches(mark, roll, 11, ['#81767a', '#978c8e']);
  for (let i = 0; i < 12; i++) { const x = Math.floor(roll() * 64); const y = Math.floor(roll() * 64); mark('#665c62', x + 1, y + 3, 5, 1); mark('#a89d9e', x, y, 5, 2); mark('#766b70', x, y + 2, 6, 1); }
  for (const [x, y] of [[18, 16], [50, 38], [8, 50]]) { mark('#5f555b', x, y, 7, 1); mark('#5f555b', x + 6, y + 1, 1, 3); mark('#d9743c', x + 2, y, 3, 1); }
}
// The T. rex's ground: trodden earth, kept plain for the fight.
function drawEarth(box) {
  const roll = dice(41); const mark = wrapped(box);
  box('#c3a271', 0, 0, 64, 64); patches(mark, roll, 9, ['#cbab7b', '#bb9a69'], 16);
  for (let i = 0; i < 22; i++) mark(i % 2 ? '#ad8b5b' : '#d8bb8d', Math.floor(roll() * 64), Math.floor(roll() * 64), 3, 1);
}

// ---------- Walls, two tiles tall, repeating every tile ----------
// The jungle: dark leaves above, trunks between.
function drawTrees(box) {
  box('#2f5a3a', 0, 0, 16, 32); box('#234730', 0, 14, 16, 18); box('#5c4630', 3, 10, 4, 20); box('#775c3f', 3, 10, 1, 20); box('#4a3827', 12, 12, 3, 18);
  for (const [x, y, c] of [[3, 5, '#3f7a46'], [11, 7, '#366b3e'], [7, 2, '#56964f'], [15, 3, '#3f7a46'], [0, 9, '#366b3e']]) { disc(box, c, x, y, 5, 4); box('#7cb661', x - 2, y - 2, 3, 1); }
  for (const x of [0, 5, 9, 13]) { box('#56964f', x, 25, 1, 5); box('#3f7a46', x + 1, 27, 2, 3); } box('#1c3626', 0, 30, 16, 2);
}
// The swamp: a misty green sky over still water.
function drawMarsh(box) {
  box('#a9c9a4', 0, 0, 16, 32); box('#c4dcb6', 0, 6, 16, 6); box('#dcebc8', 0, 12, 16, 3); box('#5f8d68', 0, 14, 16, 4); for (const [x, h] of [[1, 4], [5, 2], [9, 5], [13, 3]]) box('#5f8d68', x, 14 - h, 3, h + 1);
  box('#5b8f8c', 0, 18, 16, 10); box('#7fb0a6', 0, 18, 16, 1); box('#7fb0a6', 2, 22, 6, 1); box('#7fb0a6', 10, 25, 4, 1); box('#4d7a78', 6, 24, 5, 1); box('#6b9146', 0, 28, 16, 4); box('#8ab35c', 0, 28, 16, 1); box('#4a6a35', 0, 31, 16, 1);
}
// The volcano's foot: piled dark rock with a warm glow low down.
function drawSlope(box) {
  box('#5a4a52', 0, 0, 16, 32); box('#6f5c64', 1, 2, 8, 8); box('#84707a', 1, 2, 8, 1); box('#64525b', 10, 4, 6, 9); box('#7b6770', 10, 4, 6, 1); box('#64525b', 0, 12, 6, 9); box('#7b6770', 0, 12, 6, 1); box('#6f5c64', 7, 14, 9, 8); box('#84707a', 7, 14, 9, 1); box('#6f5c64', 1, 23, 9, 6); box('#84707a', 1, 23, 9, 1); box('#64525b', 11, 23, 5, 6);
  box('#3b2f37', 0, 10, 16, 1); box('#3b2f37', 0, 21, 16, 2); box('#e0702e', 3, 22, 5, 1); box('#ffb04a', 4, 22, 2, 1); box('#3b2f37', 0, 29, 16, 3); box('#4a3c45', 0, 0, 16, 2);
}
// The T. rex's valley: a sunset over dark hills.
function drawDusk(box) {
  box('#f0a35a', 0, 0, 16, 32); box('#e8834e', 0, 0, 16, 5); box('#f7c477', 0, 10, 16, 5); box('#fbdd9a', 0, 14, 16, 3); box('#8a5a6a', 0, 17, 16, 6); box('#8a5a6a', 2, 15, 9, 2); box('#a06f78', 2, 15, 9, 1); box('#5d4358', 0, 22, 16, 7); box('#5d4358', 9, 20, 7, 2); box('#74566a', 9, 20, 7, 1);
  for (const x of [1, 4, 8, 12]) { box('#3f6b3f', x, 26, 1, 4); box('#56964f', x + 1, 27, 2, 3); } box('#3a2d3a', 0, 30, 16, 2);
}

// ---------- Built into the walls and floors ----------
// A long-necked dinosaur, far off.
function drawLongneck(box) {
  const C = '#4f7a72'; stroke(box, C, [[8, 21, 2], [6, 14, 1], [6, 7, 1]], null); box(C, 2, 5, 6, 3); box('#dcebc8', 4, 6, 1, 1); disc(box, C, 16, 21, 9, 5); stroke(box, C, [[23, 20, 2], [30, 24, 0]], null); for (const x of [10, 13, 19, 22]) box(C, x, 23, 2, 7); disc(box, '#6b978c', 15, 18, 6, 1);
}
// A smoking volcano.
function drawVolcano(box) {
  for (const [x, y, r] of [[16, 6, 3], [20, 4, 4], [25, 3, 4]]) disc(box, '#8b7f88', x, y, r, r - 1);
  for (let i = 0; i < 18; i++) { const w = 3 + Math.round(i * 0.7); box('#5b4650', 16 - w, 11 + i, w + 2, 1); box('#463540', 18, 11 + i, w - 1, 1); } box('#ffb04a', 13, 11, 7, 2); box('#e0502e', 14, 13, 2, 7); box('#ffb04a', 14, 13, 1, 4); box('#e0502e', 18, 13, 2, 11); box('#e0502e', 12, 18, 2, 6); box('#463540', 0, 28, 32, 1);
}
// Two eyes watching from the leaves.
function drawEyes(box) { disc(box, '#16281c', 8, 17, 6, 5); for (const x of [4, 9]) { box('#ffe08a', x, 15, 3, 4); box(LINE, x + 1, 16, 1, 3); } box('#56964f', 2, 20, 12, 1); box('#7cb661', 3, 12, 3, 1); }
// A spiral shell in the rock.
function drawSpiral(box) { disc(box, '#3b2f37', 8, 17, 7, 7); disc(box, '#d9c39a', 8, 17, 6, 6); disc(box, '#a98d62', 8, 17, 4, 4); disc(box, '#d9c39a', 8, 17, 3, 3); disc(box, '#8b7048', 8, 17, 1, 1); for (const [x, y] of [[8, 11], [13, 15], [12, 21], [4, 22], [2, 16]]) box('#a98d62', x, y, 1, 2); box('#f3e4bf', 5, 12, 3, 1); }
// A glowing split in the rock.
function drawGlow(box) { for (let i = 0; i < 20; i++) { const w = Math.round(Math.sin((i / 20) * Math.PI) * 3) + 1; const x = 8 + Math.round(Math.sin(i * 0.8) * 1.5); box('#3b2f37', x - w - 1, 8 + i, w * 2 + 2, 1); box('#e0502e', x - w, 8 + i, w * 2, 1); if (w > 1) box('#ffb04a', x - w + 1, 8 + i, w * 2 - 2, 1); } }
// A big early flower.
function drawFlower(box) { box('#3f7a46', 7, 16, 2, 12); disc(box, '#56964f', 4, 23, 3, 1); disc(box, '#56964f', 11, 21, 3, 1); for (const [x, y] of [[8, 9], [4, 13], [12, 13], [8, 16]]) disc(box, '#fff3d6', x, y, 3, 2); disc(box, '#ffc23a', 8, 13, 2, 2); }
// Hanging vines.
function drawVines(box) { for (const [x, h] of [[2, 15], [8, 22], [14, 12], [20, 24], [26, 17], [30, 10]]) { box('#2c5a34', x, 0, 1, h); for (let y = 2; y < h; y += 4) { box('#6fb04a', x - 2, y, 2, 2); box('#56964f', x + 1, y + 2, 2, 2); } } box('#3f7a46', 0, 0, 32, 3); box('#7cb661', 0, 2, 32, 1); }
// Palm-like trees by the water.
function drawPalms(box) { for (const [x, y, h] of [[8, 29, 19], [22, 29, 15], [28, 28, 10]]) { box('#4a3827', x - 1, y - h, 3, h); box('#775c3f', x - 1, y - h, 1, h); for (const s of [-1, 1]) for (const [l, r] of [[7, 4], [6, 1]]) for (let i = 1; i <= l; i++) box(r > 2 ? '#56964f' : '#3f7a46', x + s * i, y - h - Math.round(Math.sin((i / l) * 2.4) * r), 1, 2); } }
// Pterosaurs gliding.
function drawFlyers(box) { for (const [x, y, s] of [[9, 8, 1], [22, 13, 0], [14, 17, 0]]) { const c = '#6b4a5a'; for (let i = 0; i < 5 + s * 2; i++) { box(c, x - 1 - i, y - Math.round(Math.sin(i * 0.5) * 2), 1, 3 - Math.floor(i / 3)); box(c, x + 1 + i, y - Math.round(Math.sin(i * 0.5) * 2), 1, 3 - Math.floor(i / 3)); } box(c, x, y - 1, 1, 4); box(c, x, y + 3, 3, 1); } }
// Lava running down.
function drawLavafall(box) { for (let y = 0; y < 30; y++) { const x = 16 + Math.round(Math.sin(y * 0.3) * 2); box('#3b2f37', x - 7, y, 14, 1); box('#d2452a', x - 5, y, 10, 1); box('#ff8a2a', x - 3, y, 6, 1); if (y % 5 < 3) box('#ffd24a', x - 1, y, 2, 1); } disc(box, '#d2452a', 16, 28, 11, 2); disc(box, '#ffb04a', 16, 28, 7, 1); }
// A skeleton in the rock.
function drawBones(box) { const B = '#eadcb8'; stroke(box, B, [[11, 14, 0], [18, 12, 0], [25, 15, 0], [30, 22, 0]], null); for (const x of [12, 15, 18, 21]) { box(B, x, 13, 1, 7); box(B, x - 1, 19, 1, 2); } box(B, 3, 10, 8, 5); box(B, 1, 13, 4, 3); box(LINE, 7, 11, 2, 2); box(LINE, 2, 15, 5, 1); stroke(box, B, [[22, 17, 0], [20, 23, 0], [23, 27, 0]], null); stroke(box, B, [[13, 19, 0], [11, 24, 0], [14, 27, 0]], null); }
// Horned dinosaurs, far off.
function drawHerd(box) { for (const [x, y, s] of [[5, 20, 0], [17, 18, 1], [27, 21, 0]]) { const c = '#7a5f4a'; disc(box, c, x + 2, y, 4 + s, 2 + s); disc(box, '#a07f5e', x - 3 - s, y - 1, 2, 3); box(c, x - 6 - s, y, 3, 2); box('#fff6dd', x - 7 - s, y - 2, 2, 1); for (const d of [0, 2, 5]) box(c, x + d, y + 1, 1, 5 + s); } }
// Tall reeds.
function drawReeds(box) { for (let x = 1; x < 32; x += 3) { const h = 12 + ((x * 7) % 9); box('#4a6a35', x, 30 - h, 1, h); box('#8ab35c', x + 1, 32 - h, 1, h - 2); if (x % 2) { box('#7a4f2e', x - 1, 27 - h, 2, 5); } } }
// A waterfall.
function drawFall(box) { box('#3c5a48', 4, 0, 24, 30); box('#6fb6d6', 7, 0, 18, 29); for (let x = 7; x < 25; x += 3) { box('#a9dcee', x, (x * 5) % 9, 1, 14); box('#e6f8ff', x + 1, 12 + ((x * 3) % 7), 1, 8); } disc(box, '#ffffff', 16, 28, 12, 2); disc(box, '#cdeaf5', 16, 29, 9, 1); for (const x of [3, 27]) { disc(box, '#5a7a5c', x, 10, 3, 4); disc(box, '#5a7a5c', x, 22, 3, 4); } }
// A mud puddle.
function drawPuddle(box) { disc(box, '#5a4630', 16, 16, 14, 10); disc(box, '#79603f', 16, 16, 12, 8); disc(box, '#8f7350', 14, 14, 7, 3); box('#b89a70', 10, 13, 5, 1); for (const [x, y] of [[21, 18], [11, 20], [23, 13]]) { disc(box, '#5a4630', x, y, 2, 1); box('#b89a70', x - 1, y - 1, 1, 1); } }
// Three-toed footprints.
function drawTracks(box) { for (const [x, y] of [[9, 9], [22, 15], [9, 25]]) { const C = 'rgba(50, 36, 30, 0.3)'; disc(box, C, x, y + 3, 3, 2); box(C, x - 1, y - 5, 3, 6); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) box(C, x + s * (2 + i) - (s < 0 ? 1 : 0), y - i, 2, 2); } }
// Glowing cracks in the ground.
function drawCracks(box) { for (const [x, y, w, h] of [[2, 15, 7, 2], [8, 13, 6, 2], [13, 12, 2, 5], [14, 16, 8, 2], [21, 16, 2, 5], [22, 20, 8, 2], [13, 7, 2, 6], [15, 7, 4, 2], [12, 17, 2, 6], [8, 22, 5, 2]]) { box('#4a3a42', x - 1, y - 1, w + 2, h + 2); } for (const [x, y, w, h] of [[2, 15, 7, 1], [8, 13, 6, 1], [13, 12, 1, 5], [14, 16, 8, 1], [21, 16, 1, 5], [22, 20, 8, 1], [13, 7, 1, 6], [12, 17, 1, 6], [8, 22, 5, 1]]) { box('#ff8a2a', x, y, w, h); box('#ffd24a', x + 1, y, Math.max(1, w - 4), 1); } }
// Fallen leaves.
function drawLeaves(box) { for (const [x, y, c] of [[6, 8, '#b9803c'], [18, 5, '#5d8f3e'], [25, 14, '#b9803c'], [11, 18, '#5d8f3e'], [20, 24, '#8f6a34'], [5, 26, '#8f6a34']]) { disc(box, c, x, y, 4, 1); box('#e0b86a', x - 3, y, 6, 1); } }

// ---------- Standing in the room ----------
// A nest of earth and leaves with four big eggs.
function drawNest(box) {
  for (const [x, c] of [[12, '#f0e2c0'], [38, '#d7e6cf'], [25, '#f3d9b0']]) { lump(box, c, x, 10, 6, 8); box('#ffffff', x - 3, 5, 2, 4); for (const [dx, dy] of [[1, 3], [-2, 9], [2, 8]]) box('#a98d62', x + dx, dy, 2, 1); }
  disc(box, LINE, 25, 20, 24, 7); disc(box, '#8b6a42', 25, 20, 23, 6); disc(box, '#a98655', 25, 17, 20, 2); for (let i = 0; i < 15; i++) { box(i % 3 ? '#6b4f30' : '#6fb04a', 4 + i * 3, 17 + ((i * 5) % 8), 4, 1); }
}
// A huge ribcage, half buried.
function drawRibs(box) {
  const B = '#eee2c3'; for (const [x, h] of [[6, 20], [15, 27], [25, 30], [35, 27], [44, 20]]) { stroke(box, B, [[x, 33, 1], [x - 3, 33 - h * 0.5, 1], [x + 1, 34 - h, 1]]); box('#ffffff', x - 3, Math.round(30 - h * 0.5), 1, 5); }
  stroke(box, '#d9c9a2', [[3, 13, 1], [14, 6, 2], [26, 3, 2], [38, 6, 2], [48, 13, 1]]); for (let x = 7; x < 46; x += 5) box('#b8a67c', x, Math.round(3 + ((x - 26) / 24) ** 2 * 10), 1, 3); box(LINE, 1, 35, 50, 1); for (const x of [4, 20, 38]) disc(box, '#8f7a58', x, 34, 5, 1);
}
// A rock shaken loose, still glowing a little.
function drawRock(box) { lump(box, '#6b5860', 7, 6, 5, 5); disc(box, '#8b7780', 6, 4, 3, 2); box('#ff8a2a', 4, 8, 5, 1); box('#ffd24a', 8, 6, 1, 2); }
// A giant horsetail plant.
function drawHorsetail(box) { box(LINE, 6, 1, 5, 41); for (let y = 2; y < 41; y += 6) { box('#6fb04a', 7, y, 3, 6); box('#a5d172', 7, y, 1, 6); box('#3f7d3a', 7, y + 5, 3, 1); const w = 2 + Math.floor(y / 9); for (const s of [-1, 1]) for (let i = 1; i <= w; i++) { box(LINE, 8 + s * (i + 1), y + 2 - Math.floor(i / 2), 1, 3); box('#56964f', 8 + s * (i + 1), y + 3 - Math.floor(i / 2), 1, 1); } } box(LINE, 7, 0, 3, 1); }
// A tree fern.
function drawTree(box) {
  box(LINE, 13, 16, 8, 32); box('#6b4e33', 14, 16, 6, 31); box('#8d6b48', 14, 16, 2, 31); for (let y = 19; y < 46; y += 4) { box('#4a3424', 14, y, 3, 1); box('#4a3424', 17, y + 2, 3, 1); }
  for (const s of [-1, 1]) { frond(box, 17, 17, s, 15, 3); frond(box, 17, 15, s, 14, 9); frond(box, 17, 13, s, 8, 11, '#8cc95e', '#56964f'); } disc(box, '#8cc95e', 17, 13, 2, 2);
}
// A cycad: a stout trunk with a fountain of stiff leaves.
function drawCycad(box) {
  disc(box, LINE, 13, 25, 7, 6); disc(box, '#7a5a3a', 13, 25, 6, 5); for (let y = 21; y < 30; y += 3) for (let x = 8 + (y % 2) * 2; x < 19; x += 4) box('#4f3925', x, y, 2, 1); for (const s of [-1, 1]) { frond(box, 13, 20, s, 11, 5, '#5da06a', '#356f4c'); frond(box, 13, 18, s, 9, 11, '#5da06a', '#356f4c'); } box(LINE, 10, 10, 7, 11); box('#e0a03c', 11, 11, 5, 9); box('#f6cd6a', 11, 11, 2, 8); for (let y = 12; y < 20; y += 3) box('#a8702a', 12, y, 3, 1);
}
// A steaming rock chimney.
function drawVent(box) { for (const [x, y, r] of [[10, 9, 3], [13, 5, 3], [9, 2, 2]]) disc(box, 'rgba(240, 236, 232, 0.8)', x, y, r, r - 1); for (let y = 0; y < 18; y++) { const w = 4 + Math.round((y / 17) ** 1.5 * 5); box(LINE, 10 - w - 1, 12 + y, w * 2 + 2, 1); if (y < 17) { box('#6b5860', 10 - w, 12 + y, w * 2, 1); box('#8b7780', 10 - w, 12 + y, Math.round(w * 0.6), 1); } } box(LINE, 6, 12, 8, 3); box('#ff8a2a', 7, 13, 6, 1); box('#4a3a42', 8, 20, 4, 1); box('#4a3a42', 11, 25, 5, 1); }
// A giant fern to cut down.
function drawFern(box) { for (const s of [-1, 1]) { frond(box, 12, 22, s, 11, 6); frond(box, 12, 20, s, 9, 13); frond(box, 12, 17, s, 5, 14, '#8cc95e', '#56964f'); } box(LINE, 9, 21, 7, 4); box('#56964f', 10, 20, 5, 4); box('#8cc95e', 11, 12, 2, 10); }
function drawFernBroken(box) { frond(box, 13, 7, -1, 12, 2); frond(box, 15, 7, 1, 12, 2); frond(box, 9, 6, 1, 9, 2, '#8cc95e', '#56964f'); box(LINE, 11, 5, 6, 5); box('#8cc95e', 12, 5, 4, 3); }
// A rock with a spiral shell in it.
function drawFossil(box) {
  lump(box, '#8b8288', 9, 14, 8, 7); lump(box, '#8b8288', 22, 13, 8, 8); lump(box, '#9c9399', 15, 10, 10, 9); disc(box, '#b6adb2', 12, 5, 6, 2); box('#6b6269', 4, 19, 24, 2); box(LINE, 1, 22, 30, 1);
  disc(box, '#5f4c34', 17, 12, 7, 7); disc(box, '#e2cb9c', 17, 12, 6, 6); disc(box, '#a98652', 17, 12, 4, 4); disc(box, '#e2cb9c', 17, 12, 3, 3); disc(box, '#8b6a3e', 17, 12, 1, 1); box('#fff3d6', 14, 7, 3, 1);
}
function drawFossilBroken(box) { for (const [x, y, rx, ry] of [[5, 8, 4, 2], [13, 7, 4, 3], [21, 8, 4, 2], [28, 8, 2, 2]]) { lump(box, '#8b8288', x, y, rx, ry); box('#b6adb2', x - 2, y - ry + 1, 3, 1); } box(LINE, 15, 2, 7, 5); box('#e2cb9c', 16, 3, 5, 3); box('#a98652', 17, 4, 3, 1); }
// A horned dinosaur's skull, seen from the front.
function drawSkull(box) {
  const B = '#eee2c3'; const D = '#c9b78d'; disc(box, LINE, 18, 12, 16, 12); disc(box, B, 18, 12, 15, 11); disc(box, D, 18, 13, 11, 8); for (const x of [4, 9, 18, 27, 32]) box('#ffffff', x - 1, x === 18 ? 1 : Math.abs(x - 18) > 10 ? 6 : 3, 3, 2);
  for (const s of [-1, 1]) stroke(box, '#fff6dd', [[18 + s * 5, 13, 1], [18 + s * 10, 5, 1], [18 + s * 11, 2, 0]]); lump(box, B, 18, 18, 7, 6); box(LINE, 12, 15, 4, 4); box(LINE, 21, 15, 4, 4); box(LINE, 15, 22, 7, 5); box(B, 16, 22, 5, 4); stroke(box, '#fff6dd', [[18, 20, 1], [18, 15, 0]]);
}

// A cheeky little face: two big eyes.
function eyes(box, x, y, gap) { for (const ex of [x, x + gap]) { box(LINE, ex - 1, y - 1, 6, 6); box('#ffffff', ex, y, 4, 4); box(LINE, ex + 1, y + 1, 2, 3); box('#ffffff', ex + 1, y + 1, 1, 1); } }

// The baby triceratops, facing the front.
function drawTrike(box) {
  const C = '#d98f4a'; const L = '#f0b673'; const D = '#a8652e';
  lump(box, D, 17, 21, 10, 7); for (const x of [8, 20]) { box(LINE, x - 1, 23, 8, 7); box(C, x, 23, 6, 6); box('#fff6dd', x + 1, 28, 1, 1); box('#fff6dd', x + 4, 28, 1, 1); }
  disc(box, LINE, 17, 10, 16, 10); disc(box, '#5d9e8c', 17, 10, 15, 9); disc(box, '#86c4ad', 17, 10, 12, 7); for (const x of [4, 9, 17, 25, 30]) { const y = x === 17 ? 0 : Math.abs(x - 17) > 10 ? 5 : 2; box(LINE, x - 2, y, 5, 4); box('#fff6dd', x - 1, y + 1, 3, 3); }
  lump(box, C, 17, 16, 10, 8); disc(box, L, 17, 11, 6, 2); for (const s of [-1, 1]) stroke(box, '#fff6dd', [[17 + s * 6, 9, 1], [17 + s * 8, 4, 0]]); eyes(box, 9, 12, 11); stroke(box, '#fff6dd', [[17, 17, 1], [17, 13, 0]]); box(LINE, 13, 20, 9, 4); box(L, 14, 20, 7, 3); box(D, 15, 22, 5, 1);
}
// The cheeky pterosaur, wings out, facing the front.
function drawPtero(box) {
  const C = '#5f7fc2'; const L = '#8fabdf'; const D = '#40589a';
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const top = Math.round(12 - Math.sin((i / 16) * Math.PI) * 9); const long = Math.round(13 - i * 0.55 + (i % 6 < 3 ? 1 : -1)); const x = 19 + s * (i + 2); box(LINE, x, top - 1, 1, long + 2); box('#f0b673', x, top, 1, long); box(D, x, top, 1, 2); }
  lump(box, C, 19, 17, 6, 8); disc(box, L, 19, 19, 3, 5); for (const x of [15, 20]) { box(LINE, x, 24, 4, 4); box('#f0b673', x + 1, 25, 2, 2); } stroke(box, '#e0603c', [[19, 7, 2], [19, 2, 1]]); lump(box, C, 19, 11, 7, 5); eyes(box, 13, 8, 8); box(LINE, 16, 13, 7, 6); box('#ffc23a', 17, 13, 5, 4); box('#d98f2a', 18, 16, 3, 1); box('#ffffff', 17, 17, 1, 1);
}
// The giant dragonfly, facing the front.
function drawDragonfly(box) {
  for (const s of [-1, 1]) for (const [y, dy] of [[9, -4], [15, 3]]) { const pts = [[18 + s * 5, y, 2], [18 + s * 13, y + dy, 2]]; stroke(box, '#bfe8ee', pts); stroke(box, '#f0fcff', [[18 + s * 6, y - 1, 0], [18 + s * 13, y + dy - 1, 0]], null); box('#5fa8b8', 18 + s * 10, y + Math.round(dy / 2), 1, 3); }
  for (let i = 0; i < 4; i++) lump(box, i % 2 ? '#3f9a5c' : '#67c27c', 18, 24 - i * 3, 2 + (i > 1 ? 1 : 0), 2); lump(box, '#3f9a5c', 18, 11, 5, 5); for (const x of [13, 23]) { lump(box, '#e0502e', x, 8, 4, 4); box('#ff9a7a', x - 2, 5, 3, 2); box(LINE, x - (x < 18 ? 0 : 1), 8, 2, 3); } box(LINE, 15, 14, 7, 1); box('#ffffff', 16, 15, 1, 1); box('#ffffff', 20, 15, 1, 1);
}

// The T. rex, side on and facing right: a great head, a thick tail and two silly little arms.
function drawRex(box, dizzy) {
  const C = '#5f9a4a'; const L = '#86bf62'; const D = '#3f7038'; const B = '#ecdca4';
  // Far leg and arm, tail, then body.
  stroke(box, D, [[44, 42, 6], [47, 51, 4], [44, 58, 3]]); box(LINE, 41, 58, 16, 6); box(D, 42, 59, 14, 4); for (const x of [47, 51, 55]) box(B, x, 61, 2, 2);
  stroke(box, C, [[34, 38, 11], [20, 35, 7], [10, 28, 4], [3, 19, 1]]); stroke(box, L, [[32, 30, 2], [19, 29, 1], [10, 24, 1]], null);
  stroke(box, D, [[55, 38, 2], [61, 41, 1], [64, 39, 1]]);
  lump(box, C, 38, 36, 17, 13); stroke(box, C, [[46, 32, 11], [54, 21, 9]]); disc(box, B, 47, 42, 8, 5); stroke(box, B, [[50, 40, 3], [57, 30, 3]], null);
  disc(box, L, 34, 27, 11, 2); for (const [x, y, h] of [[14, 29, 6], [22, 27, 9], [30, 24, 10], [38, 23, 9], [45, 18, 8]]) { box(D, x, y, 3, h); box(D, x + 1, y + h, 1, 2); }
  // Near leg.
  lump(box, C, 30, 44, 9, 9); disc(box, L, 28, 39, 5, 3); stroke(box, C, [[31, 50, 4], [29, 57, 3]]); box(LINE, 23, 57, 18, 7); box(C, 24, 58, 16, 5); for (const x of [28, 33, 38]) { box(LINE, x - 1, 60, 4, 4); box(B, x, 61, 3, 2); }
  // Near arm: tiny.
  stroke(box, C, [[54, 41, 2], [60, 45, 1], [63, 43, 1]]); box(B, 64, 41, 1, 2); box(B, 65, 43, 1, 2);
  // Head: jaw first.
  const open = dizzy ? 4 : 1;
  box(LINE, 54, 22 + open, 24, 8); box(LINE, 78, 22 + open, 2, 6); box(D, 55, 22 + open, 23, 7); box(D, 78, 22 + open, 1, 5); box(B, 57, 26 + open, 20, 2); box('#8c2f3c', 58, 20, 20, 3 + open);
  lump(box, C, 58, 13, 11, 11); box(LINE, 58, 4, 22, 18); box(LINE, 80, 6, 2, 16); box(LINE, 82, 8, 2, 12); box(C, 58, 5, 22, 16); box(C, 80, 7, 1, 14); box(C, 81, 8, 2, 12); box(L, 58, 5, 20, 3); box(L, 79, 7, 2, 3); disc(box, L, 56, 5, 5, 2); box(D, 58, 17, 24, 1); box(LINE, 77, 9, 2, 2);
  for (const x of [60, 65, 70, 75, 79]) { box('#ffffff', x, 21, 3, 2); box('#ffffff', x + 1, 23, 1, 1); } for (const x of [63, 69, 75]) { box('#ffffff', x, 20 + open, 2, 2); }
  if (dizzy) {
    box(LINE, 58, 3, 13, 12); box('#ffffff', 59, 4, 11, 10); for (const [x, y, w, h] of [[60, 5, 9, 1], [68, 5, 1, 8], [61, 12, 8, 1], [61, 7, 1, 6], [61, 7, 6, 1], [66, 7, 1, 4], [63, 10, 4, 1], [63, 9, 1, 1]]) box(LINE, x, y, w, h);
    box(LINE, 69, 25, 10, 9); box('#e98a92', 70, 24, 8, 9); box('#c94f5a', 74, 24, 1, 8);
  } else {
    box(LINE, 60, 6, 9, 8); box('#ffffff', 61, 7, 7, 6); box(LINE, 64, 8, 3, 5); box('#ffffff', 65, 9, 1, 1); for (let i = 0; i < 6; i++) box(LINE, 57 + i * 2, 2 + i, 4, 3); for (let i = 0; i < 5; i++) box(D, 58 + i * 2, 2 + i, 2, 2);
  }
}
