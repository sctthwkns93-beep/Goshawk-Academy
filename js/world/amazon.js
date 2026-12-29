// The Amazon trip's pictures (Scott's Gemini drawings, baked by tools/bake-amazon.py) and its ground,
// which is painted here in code. Loaded only when a child goes there (loadAmazonImages).
// Project doc: app/geography-trips.md. The map itself is made in js/world/maps/amazon.js.
import { AMAZON_AT } from './amazon-atlas.js';
import { ANIMALS_AT } from './amazon-animals-atlas.js';

const FINE = 3; // picture pixels to one game pixel
const piece = (name, more) => { const [sx, sy, sw, sh] = AMAZON_AT[name]; return { sheet: 'amazon', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: [0, 0], ...more }; };

// fade: tall enough to hide the child, so it turns see-through while they are behind it.
// What each thing blocks is worked out by the map (room.blocked), not here.
export const AMAZON_PROPS = {
  amz_tree_a: piece('tree_a', { fade: true, shadow: 44 }),
  amz_tree_b: piece('tree_b', { fade: true, shadow: 40 }),
  amz_palm: piece('palm', { fade: true, shadow: 18 }),
  amz_kapok: piece('kapok', { fade: true, shadow: 96 }),
  amz_waterfall: piece('waterfall', { fade: true }),
  amz_bush: piece('bush', { shadow: 28 }),
  amz_fern: piece('fern', { shadow: 26 }),
  amz_log: piece('log', { shadow: 36 }),
  amz_boulder: piece('boulder', { shadow: 30 }),
  amz_flowers: piece('flowers', { shadow: 22 }),
  amz_stump: piece('stump', { shadow: 26 }),
  amz_reeds: piece('reeds'),
  amz_ant_mound: piece('ant_mound'),
  amz_tent: piece('tent', { shadow: 54 }),
  amz_lost_camera: piece('lost_camera', { shadow: 28 }),
  amz_flag: piece('flag'),
  amz_supply: piece('supply', { shadow: 18 }),
  amz_lilies: piece('lilies', { layer: 'floor' }),
  amz_giant_lily: piece('giant_lily', { layer: 'floor' }),
  amz_canoe: piece('canoe', { layer: 'floor' }),
  // The animals (js/world/trek-animals.js): amz_toucan_quiet, amz_toucan_moment and so on.
  ...Object.fromEntries(Object.entries(ANIMALS_AT).map(([name, [sx, sy, sw, sh]]) => [`amz_${name}`, { sheet: 'amazonAnimals', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: [0, 0] }])),
};

// Loads a place's sheets of pictures when first asked. files: [name of the sheet, file]. Returns a function giving a promise.
export function sheetLoader(files) {
  let loading = null;
  return () => {
    if (!loading) {
      loading = Promise.all(files.map(([key, file]) => new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve([key, img]);
        img.onerror = () => reject(new Error('Could not load the pictures for the trip'));
        img.src = `img/world/${file}.png`;
      }))).then((pairs) => Object.fromEntries(pairs));
      loading.catch(() => { loading = null; }); // try again next time
    }
    return loading;
  };
}
export const loadAmazonImages = sheetLoader([['amazon', 'amazon/jungle'], ['amazonAnimals', 'amazon/animals']]);

// ---------- The ground ----------
const TILE = 16;
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const C = Object.fromEntries(Object.entries({
  grass: '#86ab58', grass2: '#7da151', grass3: '#93b765', path: '#b9925f', path2: '#ae8755', path3: '#c6a06d', edge: '#8f7a48',
  thick: '#2c5636', thick2: '#274d31', rim: '#1d3d29', bank: '#cbb27a', shallow: '#5fb0a6', water: '#3c8f92', water2: '#378689',
  mud: '#6a4a33', mud2: '#5c3f2c', mudShine: '#8d6a4c', mudRim: '#7d5b3c',
}).map(([k, v]) => [k, rgb(v)]));

// A repeatable number from 0 to 1 for a place, so each jungle always looks the same when it is redrawn.
export function hash(x, y, k) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function wobble(x, y, size, k) { // smooth bumps, -0.5 to 0.5
  const gx = x / size; const gy = y / size;
  const ix = Math.floor(gx); const iy = Math.floor(gy);
  const fx = gx - ix; const fy = gy - iy;
  const a = hash(ix, iy, k) * (1 - fx) + hash(ix + 1, iy, k) * fx;
  const b = hash(ix, iy + 1, k) * (1 - fx) + hash(ix + 1, iy + 1, k) * fx;
  return a * (1 - fy) + b * fy - 0.5;
}

// Paints a whole floor, a pixel at a time. masks: name, then whether a tile is of that kind, given what it is.
// colour({ read, bump, speck, patch, tx, ty, x, y }) gives each pixel its [r, g, b]; read(name) is 1 well inside that kind of
// ground and 0 well outside, blended between the middles of tiles, so every edge is a soft curve.
export function paintFloor({ W, H, kind, seed }, masks, colour) {
  const c = document.createElement('canvas');
  c.width = W * TILE;
  c.height = H * TILE;
  const g = c.getContext('2d');
  const img = g.createImageData(c.width, c.height);
  const at = (x, y) => kind[Math.max(0, Math.min(H - 1, y))][Math.max(0, Math.min(W - 1, x))];
  const field = {};
  for (const [name, is] of Object.entries(masks)) {
    field[name] = new Float32Array((W + 2) * (H + 2));
    for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) field[name][(y + 1) * (W + 2) + x + 1] = is(at(x, y)) ? 1 : 0;
  }
  for (let y = 0; y < c.height; y++) {
    const ty = (y - 7.5) / TILE; const iy = Math.floor(ty); const fy = ty - iy;
    for (let x = 0; x < c.width; x++) {
      const tx = (x - 7.5) / TILE; const ix = Math.floor(tx); const fx = tx - ix;
      const o = (iy + 1) * (W + 2) + ix + 1;
      const read = (name) => { const f = field[name]; return (f[o] * (1 - fx) + f[o + 1] * fx) * (1 - fy) + (f[o + W + 2] * (1 - fx) + f[o + W + 3] * fx) * fy; };
      const col = colour({ read, x, y, tx, ty,
        bump: wobble(x, y, 7, seed) * 0.3 + wobble(x, y, 3, seed + 1) * 0.12,
        speck: hash(x >> 1, y >> 1, seed + 2),
        patch: wobble(x, y, 22, seed + 3) });
      const i = (y * c.width + x) * 4;
      img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return { c, g };
}
// How far into the nearest patch of mud (or soft sand) a place is: 1 in the middle, about 0.5 at its edge.
export function depthIn(muds, tx, ty, bump) {
  let deep = 0;
  for (const m of muds) { const dx = (tx - m.x) / m.rx; const dy = (ty - m.y) / m.ry; if (dx < 2 && dx > -2 && dy < 2 && dy > -2) deep = Math.max(deep, 1 - Math.hypot(dx, dy) * 0.5 + bump * 0.5); }
  return deep;
}

// Paints the whole jungle floor once. The land comes from the map maker.
// kind[y][x]: 't' thick jungle, 'g' open ground, 'p' trail, 'w' water, 'b' bridge.
export function paintJungle(land) {
  const { W, H, kind, muds, bridges, seed } = land;
  const { c, g } = paintFloor(land, { water: (k) => 'wb'.includes(k), thick: (k) => k === 't', path: (k) => k === 'p' }, ({ read, bump, speck, patch, tx, ty }) => {
    const water = read('water') + bump;
    if (water > 0.5) return water < 0.6 ? C.bank : water < 0.72 ? C.shallow : patch > 0.08 ? C.water2 : C.water;
    const thick = read('thick') + bump;
    if (thick > 0.5) return thick < 0.6 ? C.rim : patch > 0 ? C.thick2 : C.thick;
    const mud = depthIn(muds, tx, ty, bump);
    if (mud > 0.45) return mud < 0.52 ? C.mudRim : speck > 0.93 ? C.mudShine : patch > 0.05 ? C.mud2 : C.mud;
    const path = read('path') + bump;
    if (path > 0.45) return path < 0.53 ? C.edge : speck > 0.94 ? C.path3 : speck < 0.07 || patch > 0.16 ? C.path2 : C.path;
    return speck > 0.95 ? C.grass3 : patch > 0.06 ? C.grass2 : C.grass;
  });
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = kind[y][x];
      if (muds.some((m) => Math.hypot((x - m.x) / m.rx, (y - m.y) / m.ry) < 1.6)) continue;
      const X = x * TILE; const Y = y * TILE;
      for (let n = 0; n < (k === 't' ? 5 : 2); n++) {
        const px = X + Math.floor(hash(x, y, seed + 10 + n) * 13);
        const py = Y + Math.floor(hash(x, y, seed + 20 + n) * 13);
        const r = hash(x, y, seed + 30 + n);
        if (k === 't') { // dark leaves
          const tone = ['#356642', '#3f754a', '#224630'][Math.floor(r * 3)];
          box(tone, px, py, 4, 2); box(tone, px + 1, py - 1, 2, 4); box('#1d3d29', px, py + 3, 4, 1);
        } else if (k === 'g') { // tufts of grass, now and then a small flower
          box('#5f8a40', px, py, 1, 3); box('#5f8a40', px + 2, py + 1, 1, 2); box('#a5c877', px + 1, py - 1, 1, 3);
          if (r > 0.93) { box('#fff6d8', px + 4, py, 2, 2); box('#f2b632', px + 4, py + 1, 1, 1); }
        } else if (k === 'p' && r > 0.45) { // fallen leaves and pebbles
          if (r > 0.72) { box('#7d9a4a', px, py, 3, 1); box('#94632f', px + 1, py + 1, 2, 1); } else { box('#8f6d43', px, py + 1, 3, 1); box('#d8b987', px, py, 2, 1); }
        }
      }
    }
  }
  for (const b of bridges) paintBridge(box, b, !b.mended);
  return c;
}
// A bridge mended during the trip.
export function mendBridge(ground, b) {
  const g = ground.getContext('2d');
  paintBridge((colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); }, b, false);
}

// A rope bridge: planks across the stream, with a rope down each side. b: { x, y, w, h, up }, in tiles;
// up: the child walks up and down it, not side to side. broken: only its two ends are left.
function paintBridge(box, { x, y, w, h, up }, broken) {
  const X = x * TILE; const Y = y * TILE; const wide = w * TILE; const tall = h * TILE;
  const long = up ? tall : wide; const deep = up ? wide : tall;
  // a: along the bridge, d: across it.
  const put = (colour, a, d, la, ld) => (up ? box(colour, X + d, Y + a, ld, la) : box(colour, X + a, Y + d, la, ld));
  if (broken) {
    for (const a of [-4, 1, long - 6, long - 1]) { put('#3a2618', a, 2, 5, deep - 4); put('#a87545', a, 3, 4, deep - 6); }
    for (const d of [1, deep - 3]) { put('#d9bf8c', -5, d, 12, 2); put('#d9bf8c', long - 7, d, 12, 2); put('#d9bf8c', 6, d + 1, 2, 5); put('#d9bf8c', long - 9, d + 1, 2, 5); }
    put('#a87545', long / 2 - 5, deep / 2 + 3, 9, 3); // a plank adrift
    for (const a of [-7, long + 3]) for (const d of [-1, deep - 5]) { put('#3a2618', a, d, 5, 6); put('#8a5a34', a + 1, d + 1, 3, 4); }
    return;
  }
  put('rgba(20, 40, 50, 0.35)', 0, deep - 1, long, 4);
  for (let a = -4; a < long + 4; a += 5) {
    put('#3a2618', a, 2, 5, deep - 4);
    put((a / 5) % 2 ? '#a87545' : '#b98350', a, 3, 4, deep - 6);
    put('#cf9c66', a, 3, 1, deep - 6);
  }
  for (const d of [1, deep - 3]) {
    put('#3a2618', -5, d - 1, long + 10, 4);
    put('#d9bf8c', -5, d, long + 10, 2);
    for (let a = -3; a < long + 4; a += 8) put('#8f6d43', a, d, 2, 2);
  }
  for (const a of [-7, long + 3]) for (const d of [-1, deep - 5]) { put('#3a2618', a, d, 5, 6); put('#8a5a34', a + 1, d + 1, 3, 4); }
}
