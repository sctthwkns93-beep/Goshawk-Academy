// The Sahara trip's pictures (Scott's Gemini drawings, baked by tools/bake-sahara.py) and its ground, which is
// painted here in code. Loaded only when a child goes there (loadSaharaImages).
// Project doc: app/geography-sahara.md. The map itself is made in js/world/maps/amazon.js.
import { SAHARA_ANIMALS_AT, SAHARA_AT } from './sahara-atlas.js';
import { depthIn, hash, paintFloor, rgb, sheetLoader, wobble } from './amazon.js';

const FINE = 3; // picture pixels to one game pixel
const piece = (name, more) => { const [sx, sy, sw, sh] = SAHARA_AT[name]; return { sheet: 'sahara', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: [0, 0], ...more }; };

// fade: tall enough to hide the child, so it turns see-through while they are behind it.
export const SAHARA_PROPS = {
  sah_oasis: piece('oasis'),
  sah_paintings: piece('paintings', { fade: true, shadow: 100 }),
  sah_whale: piece('whale'),
  sah_acacia: piece('acacia', { fade: true, shadow: 44 }),
  sah_palm: piece('palm', { fade: true, shadow: 18 }),
  sah_palms: piece('palms', { fade: true, shadow: 28 }),
  sah_cliff_a: piece('cliff_a', { shadow: 42 }),
  sah_cliff_b: piece('cliff_b', { shadow: 42 }),
  sah_boulders: piece('boulders', { shadow: 34 }),
  sah_shrub: piece('shrub', { shadow: 18 }),
  sah_grass: piece('grass', { shadow: 18 }),
  sah_reeds: piece('reeds'),
  sah_skull: piece('skull', { shadow: 26 }),
  sah_scorpion_a: piece('scorpion_a'),
  sah_scorpion_b: piece('scorpion_b'),
  sah_map: piece('map', { shadow: 22 }),
  sah_hole: piece('hole', { layer: 'floor' }),
  sah_ladder: piece('ladder', { layer: 'floor' }),
  sah_ladder_flat: piece('ladder_flat', { layer: 'floor' }),
  sah_truck: piece('truck', { layer: 'floor' }),
  sah_flag: piece('flag'),
  sah_supply: piece('supply', { shadow: 18 }),
  // The animals (js/world/trek-animals.js): sah_camel_quiet, sah_camel_moment and so on.
  ...Object.fromEntries(Object.entries(SAHARA_ANIMALS_AT).map(([name, [sx, sy, sw, sh]]) => [`sah_${name}`, { sheet: 'saharaAnimals', sx, sy, sw, sh, w: sw / FINE, h: sh / FINE, block: [0, 0] }])),
};
export const loadSaharaImages = sheetLoader([['sahara', 'sahara/desert'], ['saharaAnimals', 'sahara/animals']]);

// ---------- The ground ----------
const TILE = 16;
const C = Object.fromEntries(Object.entries({
  sand: '#ecd8a6', sand2: '#e6cf99', sand3: '#f4e4b9', path: '#d2b27a', path2: '#c8a76f', path3: '#dfc38f', edge: '#bb9860',
  stone: '#b98d62', stone2: '#ae8258', stone3: '#c99e72', lip: '#d9b387', rim: '#7f5836',
  ridge: '#a0653a', ridge2: '#925a32', ridgeRim: '#5f361d',
  dune: '#e3b366', dune2: '#d6a052', dune3: '#edc27a', crest: '#f5d391', lee: '#b98043', foot: '#c79350',
  soft: '#f6e6b4', soft2: '#dcb464', soft3: '#cfa04e', soft4: '#bd8a3c', softRim: '#c08f49',
}).map(([k, v]) => [k, rgb(v)]));

// Paints the whole desert floor once. kind[y][x]: 't' stony ground, 'g' sand, 'p' trail, 'w' the high dunes,
// 'r' the ridge, 'b' a place to climb it.
export function paintDesert(land) {
  const { W, H, kind, muds, bridges, seed } = land;
  const { c, g } = paintFloor(land, { dune: (k) => k === 'w', ridge: (k) => 'rb'.includes(k), thick: (k) => 'trb'.includes(k), path: (k) => k === 'p' }, ({ read, bump, speck, patch, x, y, tx, ty }) => {
    const dune = read('dune') + bump;
    if (dune > 0.5) { // long waves, light up one side and dark down the other
      if (dune < 0.58) return C.foot;
      const wave = (((y + x * 0.22 + Math.sin(x / 31 + seed) * 11 + Math.sin(x / 13 + y / 40) * 3) / 44) % 1 + 1) % 1;
      const grain = (speck - 0.5) * 0.16; // the shades run into each other, as sand does
      return wave < 0.045 ? C.crest : wave + grain < 0.24 ? C.lee : wave + grain < 0.5 ? C.dune2 : wave + grain < 0.86 ? C.dune : C.dune3;
    }
    const ridge = read('ridge') + bump;
    if (ridge > 0.5) return ridge < 0.6 ? C.ridgeRim : patch > 0 ? C.ridge2 : C.ridge;
    const thick = read('thick') + bump;
    if (thick > 0.5) return thick < 0.57 ? C.rim : thick < 0.66 ? C.lip : speck > 0.93 ? C.stone3 : patch > 0.04 ? C.stone2 : C.stone;
    const soft = depthIn(muds, tx, ty, bump);
    if (soft > 0.45) { // a hollow of loose sand, darker towards the middle
      const deep = soft + (speck - 0.5) * 0.1;
      return soft < 0.5 ? C.softRim : soft < 0.56 ? C.soft : speck > 0.94 ? C.soft : deep > 0.86 ? C.soft4 : deep > 0.72 ? C.soft3 : C.soft2;
    }
    const path = read('path') + bump;
    if (path > 0.45) return path < 0.52 ? C.edge : speck > 0.94 ? C.path3 : speck < 0.07 || patch > 0.16 ? C.path2 : C.path;
    const ripple = (((y + wobble(x, y, 16, seed + 6) * 14) / 7) % 1 + 1) % 1;
    return speck > 0.97 ? C.sand3 : ripple < 0.16 && patch > -0.1 ? C.sand2 : C.sand;
  });
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = kind[y][x];
      if (!'tgp'.includes(k) || muds.some((m) => Math.hypot((x - m.x) / m.rx, (y - m.y) / m.ry) < 1.6)) continue;
      for (let n = 0; n < (k === 't' ? 4 : 1); n++) {
        const px = x * TILE + Math.floor(hash(x, y, seed + 10 + n) * 12);
        const py = y * TILE + Math.floor(hash(x, y, seed + 20 + n) * 12);
        const r = hash(x, y, seed + 30 + n);
        if (k === 't') { // stones and cracks
          if (r < 0.5) { box('#7f5836', px, py + 2, 4, 1); box('#d3a97c', px, py, 4, 2); } else if (r < 0.72) { box('#8f6741', px, py, 5, 1); box('#8f6741', px + 4, py + 1, 1, 2); }
        } else if (r > 0.72) { box('#a98350', px, py + 1, 3, 1); box('#f7ebc6', px, py, 2, 1); } // pebbles
      }
    }
  }
  for (const b of bridges) paintClimb(box, b);
  return c;
}

// A place to climb the ridge: a smooth face of rock in bands. Its rope ladder is a picture, added once it is found.
function paintClimb(box, { x, y, w, h }) {
  const X = x * TILE; const Y = y * TILE; const wide = w * TILE; const tall = h * TILE;
  box('#5f361d', X, Y - 2, wide, tall + 4);
  // Rough blocks of different sizes, two tiles wide in all.
  [[11, 12, 7], [17, 13], [7, 13, 10], [14, 16]].forEach((row, r) => {
    let left = X + 1;
    row.forEach((size, n) => {
      const top = Y - 1 + r * 9 + (n % 2);
      box(['#c98a50', '#bb7a43', '#d1945a'][(r * 2 + n) % 3], left, top, size, 9);
      box('#e4ae74', left + 1, top, size - 2, 2);
      box('#a06434', left, top + 7, size, 2);
      left += size;
    });
  });
}
// The ladder that goes on it.
export const ladderFor = (b) => (b.up ? { name: 'sah_ladder', x: b.x, y: b.y - 1, ox: 8 } : { name: 'sah_ladder_flat', x: b.x - 1, y: b.y + 1, ox: 8, oy: -8 });
