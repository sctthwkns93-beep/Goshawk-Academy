// The still parts of the fishing game's pond, made to match the pond in the hall: its water, stones,
// lily pads and reeds (cut out by tools/bake-fishing-pond.py) and the hall's paving. Painted once for
// each screen size, so they cost very little per frame.
import { flagstones } from '../world/ground.js';

export const POND_PARTS = 'img/fishing/pond-parts.png';

// Where each part sits on the sheet: x, y, w, h.
const PARTS = {
  near: [0, 0, 160, 22],
  far: [0, 24, 160, 13],
  lilyFlower: [0, 40, 16, 12],
  lilies: [20, 40, 19, 13],
  reeds: [42, 40, 9, 15],
  rock: [54, 40, 7, 6],
};
const EDGE = '#569ed2';
const DEEP = '#4387c8';
const BETWEEN = '#4a91d0';
const TILE = 16;

function sheetOf(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return [c, g];
}

// parts: the loaded POND_PARTS picture. Returns { water, bank }: the water goes under the fish, and
// the bank (with everything that floats or grows) goes over them.
export function pondScene(parts, { lw, lh, waterH }) {
  const [water, w] = sheetOf(lw, lh);
  w.fillStyle = EDGE;
  w.fillRect(0, 0, lw, waterH);
  // The deep middle: a rounded box with stepped edges, like the hall pond.
  const deep = (inset, colour) => {
    const x0 = Math.round(lw * 0.09) + inset, x1 = lw - x0;
    const y0 = 22 + inset, y1 = waterH - 12 - inset;
    const r = Math.min(22, (y1 - y0) / 2);
    w.fillStyle = colour;
    for (let y = y0; y < y1; y++) {
      const d = Math.max(0, r - Math.min(y - y0 + 0.5, y1 - y - 0.5));
      const cut = Math.round((r - Math.sqrt(Math.max(0, r * r - d * d))) / 2) * 2;
      w.fillRect(x0 + cut, y, x1 - x0 - cut * 2, 1);
    }
  };
  deep(0, BETWEEN);
  deep(3, DEEP);

  const [bank, b] = sheetOf(lw, lh);
  const put = (name, x, y, flip = false) => {
    const [sx, sy, sw, sh] = PARTS[name];
    b.save();
    b.translate(Math.round(x) + (flip ? sw : 0), Math.round(y));
    if (flip) b.scale(-1, 1);
    b.drawImage(parts, sx, sy, sw, sh, 0, 0, sw, sh);
    b.restore();
  };
  // A long strip repeated from the middle outwards. Its stones repeat every 16 pixels, so it joins up.
  const strip = (name, y) => {
    const width = PARTS[name][2];
    for (let x = Math.round((lw - width) / 2) - width * Math.ceil(lw / width); x < lw; x += width) put(name, x, y);
  };
  // Paving, starting under the stones.
  for (let y = waterH + 6, row = 0; y < lh; y += TILE, row++) {
    for (let x = 0, col = 0; x < lw; x += TILE, col++) flagstones(b, x, y, col + 12, row + 8);
  }
  strip('far', 0);
  put('lilyFlower', lw * 0.06, waterH * 0.7);
  put('lilies', lw * 0.76, waterH * 0.24);
  put('rock', lw * 0.1, 15);
  put('reeds', 3, 9);
  put('reeds', lw * 0.68, waterH - 15, true);
  strip('near', waterH - 9);
  return { water, bank };
}
