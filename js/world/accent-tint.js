// Paints the child's theme colour onto a few small details in the school (list agreed with
// Scott on 18 Dec 2026, see app/bathroom-design.md 2m). It works on copies of the picture
// sheets when a room loads: on each listed prop, only the exact source colours named below are
// swapped for a shade of the chosen colour, so nothing else on the sheet changes. With
// Original nothing is touched and every item looks exactly as it was drawn.
import { PROPS } from './sprites.js';
import { accentShades } from '../data/accent.js';

// Shades of the chosen colour that a source colour can become.
//   pale, light, base, dim, dark, deep: the colour from lightest to darkest.
//   softpale, softlight, softmid, soft, softdark, softdeep, softdeepest: the same, mixed with the sofa grey, so big soft
//   things are not too loud.

// For each prop: source colour to role, and optionally which pixels may change (x, y inside the
// prop). byLight: every pixel in the area changes, darker ones to darker shades.
const SOFA = { '#acb1c5': 'softlight', '#a2a8be': 'soft', '#9097b1': 'softdark', '#8a8eab': 'softdark', '#868ba8': 'softdark', '#7f7da0': 'softdeep' };
// The hall's side-on sofas (these exact colours are set by tools/bake-sofa.py). Piping and feet stay.
const SOFA_NEW = { '#d8dce8': 'softpale', '#b8bed0': 'softlight', '#aab0c5': 'softmid', '#939ab4': 'soft', '#717794': 'softdark', '#4f536e': 'softdeepest' };
const BATH_LOCKER = { '#89bcc6': 'light', '#73b8c6': 'light', '#74aabf': 'base', '#73a1c0': 'base', '#5085b4': 'dark' };

export const TINTS = {
  // Hall.
  // Handle and float top (these exact colours are set by tools/bake-fishing-spot.py).
  fishing_rod: { map: { '#4995e3': 'base', '#2d6ac4': 'dark', '#ffaa96': 'pale', '#f04a3a': 'base', '#c82838': 'dark' } },
  sofa_grey: { map: SOFA },
  sofa_grey_l: { map: SOFA_NEW },
  sofa_grey_r: { map: SOFA_NEW },
  // Hall and Maths room (these exact colours are set by tools/bake-locker.py). Brass and vents stay.
  locker: { map: { '#c5d6f0': 'pale', '#aabad6': 'light', '#919dc0': 'base', '#8691b4': 'dim', '#687092': 'dark', '#4e536e': 'deep' } },
  banner: { map: { '#2a5b8f': 'dark', '#4a7fbf': 'base' } }, // the cloth; the gold diamond stays
  // Bathroom: the taps, and the three blue lockers (the white ones stay white).
  shower: { map: { '#b8a8a0': 'base' } },
  bath_locker_blue: { map: BATH_LOCKER },
  bath_locker_blue2: { map: BATH_LOCKER },
  // Dorm: the stripes on the bed cover (the pale cover and pillow stay as they are).
  dorm_bed: { map: { '#50a7e8': 'light', '#4995e3': 'base', '#4280dd': 'dark', '#3d56d2': 'deep' } },
  // Every classroom: the rim of the wall clock (not the dots on its face).
  // The clock is drawn with soft blended edges, so its outer ring is recoloured by brightness.
  clock_wall: { byLight: true, where: (x, y) => Math.hypot(x - 6.5, y - 6.5) > 4.6 },
  // Maths room.
  bunting_a: { map: {
    '#e63f38': 'base', '#74b453': 'base', '#4995e3': 'base', '#f2b22b': 'base',
    '#fc5c46': 'light', '#9bc246': 'light', '#50a7e8': 'light', '#f8d239': 'light',
    '#d93232': 'dark', '#529760': 'dark', '#4280dd': 'dark', '#ed931e': 'dark',
    '#6b383b': 'deep', '#465e62': 'deep', '#3d56d2': 'deep', '#7e6151': 'deep',
  } },
  coat_rack: { map: { '#e0523f': 'base', '#3f7fe0': 'dark', '#4cb86b': 'light' } }, // the three coats
  abacus: { map: { '#e0523f': 'base', '#3f7fe0': 'dark', '#f2c14e': 'light' } }, // the beads
  // English room.
  typewriter: { map: { '#e0523f': 'base', '#f58a78': 'light', '#b83a2b': 'dark' } }, // body only
  beanbag_teal: { map: { '#2ec4b6': 'base', '#8ae6dc': 'light', '#1f9a8f': 'dark' } },
  book_stand: { map: { '#b99e86': 'base', '#ca8854': 'base', '#d0be9c': 'light', '#9c786b': 'dark', '#916662': 'dark' }, where: (x, y) => y <= 10 }, // the book's cover, not the stand
  // Science room.
  lab_bottles: { map: {
    '#50a7e8': 'base', '#1652b9': 'dark',
    '#eea5b8': 'light', '#f8c7cf': 'pale', '#c56b9a': 'base', '#94566f': 'dark',
    '#b8d040': 'base', '#ace89b': 'light', '#d8ffb7': 'pale', '#9bc246': 'base', '#568d61': 'dark', '#4e6e61': 'deep',
  } }, // the liquids
  telescope: { map: { '#3d4f8a': 'base', '#6a7fc4': 'light' } }, // the tube
};

function mix(a, b, amount) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return x.map((v, i) => Math.round(v + (y[i] - v) * amount));
}

const toHex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

function rolesFor(key) {
  const s = accentShades(key);
  if (!s) return null;
  const grey = '#a2a8be';
  const out = {
    pale: mix(s.base, '#ffffff', 0.6), light: mix(s.base, '#ffffff', 0.3), base: mix(s.base, '#000000', 0),
    dim: mix(s.base, '#000000', 0.1), dark: mix(s.base, '#000000', 0.25), deep: mix(s.base, '#000000', 0.45),
  };
  out.softlight = mix(toHex(...out.light), '#c4c8d6', 0.3);
  out.soft = mix(s.base, grey, 0.3);
  out.softdark = mix(s.base, '#7c829c', 0.35);
  out.softdeep = mix(s.base, '#5c607a', 0.45);
  // Two lighter steps and a deep one for the finer sofas.
  out.softpale = mix(toHex(...out.light), '#ffffff', 0.45);
  out.softmid = mix(toHex(...out.light), toHex(...out.soft), 0.5);
  out.softdeepest = mix(s.base, '#2f3142', 0.6);
  return out;
}

// A copy of one sheet with every listed prop on it recoloured.
function tintSheet(img, sheetKey, shades) {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  for (const [name, t] of Object.entries(TINTS)) {
    const d = PROPS[name];
    if (!d || (d.sheet || 'props') !== sheetKey) continue;
    // sw, sh: the size on the sheet, when the picture is finer than it is drawn.
    const dw = d.sw || d.w;
    const dh = d.sh || d.h;
    const data = g.getImageData(d.sx, d.sy, dw, dh);
    const px = data.data;
    for (let y = 0; y < dh; y++) {
      for (let x = 0; x < dw; x++) {
        const i = (y * dw + x) * 4;
        if (px[i + 3] === 0) continue;
        let role;
        if (t.byLight) {
          const l = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
          role = l < 0.3 ? 'deep' : l < 0.5 ? 'dark' : l < 0.75 ? 'base' : 'light';
        } else role = t.map[toHex(px[i], px[i + 1], px[i + 2])];
        if (!role || (t.where && !t.where(x, y))) continue;
        const [r, gg, b] = shades[role];
        px[i] = r; px[i + 1] = gg; px[i + 2] = b;
      }
    }
    g.putImageData(data, d.sx, d.sy);
  }
  return c;
}

// The room pictures with the child's colour painted on (the same pictures for Original).
const made = new Map();
export function tintImages(images, key) {
  const shades = rolesFor(key);
  if (!shades) return images;
  const out = { ...images };
  for (const sheet of ['props', 'custom', 'spot', 'sofas', 'locker']) {
    if (!images[sheet]) continue;
    const cacheKey = `${sheet}:${key}`;
    const hit = made.get(cacheKey);
    if (hit && hit.src === images[sheet]) { out[sheet] = hit.canvas; continue; }
    const canvas = tintSheet(images[sheet], sheet, shades);
    made.set(cacheKey, { src: images[sheet], canvas });
    out[sheet] = canvas;
  }
  return out;
}

