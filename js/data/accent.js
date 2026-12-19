// The child's theme colour (Scott, 18 Dec 2026): it tints a few small details in the school
// (fishing rod handle, shower taps, sofa cushions, locker doors, hall banners). It never changes
// the menu screens. "Original" keeps every item exactly as it was drawn.
// Chosen in the Wardrobe's Colour tab, saved in the child's avatar as avatar.accent (a key below).
// Bought colours are saved in owned_items as 'cg_colour_red' and so on.
// Prices: Original, blue, green, pink free; red, orange, purple, teal 50;
// lilac, mint, navy 100; gold 500 (the rare one, like outfit 30 and the bee).
// No yellow (Scott, 19 Dec 2026): it looked too close to gold. A saved 'yellow' falls back to Original.

export const ACCENTS = [
  { key: 'original', name: 'Original', hex: null, price: 0 },
  { key: 'blue', name: 'Blue', hex: '#3f7fe0', price: 0 },
  { key: 'green', name: 'Green', hex: '#4cb86b', price: 0 },
  { key: 'pink', name: 'Pink', hex: '#f07ab0', price: 0 },
  { key: 'red', name: 'Red', hex: '#e0473a', price: 50 },
  { key: 'orange', name: 'Orange', hex: '#f08a3a', price: 50 },
  { key: 'purple', name: 'Purple', hex: '#9a5cd6', price: 50 },
  { key: 'teal', name: 'Teal', hex: '#2ec4b6', price: 50 },
  { key: 'lilac', name: 'Lilac', hex: '#c4a8f0', price: 100 },
  { key: 'mint', name: 'Mint', hex: '#8fe3c2', price: 100 },
  { key: 'navy', name: 'Navy', hex: '#2a4384', price: 100 },
  { key: 'gold', name: 'Gold', hex: '#e8b72e', price: 500 },
];

export const ACCENT_KEYS = ACCENTS.map((a) => a.key);
export const DEFAULT_ACCENT = 'original';

const byKey = (key) => ACCENTS.find((a) => a.key === key);

// A valid colour key, falling back to Original.
export const accentKey = (key) => (byKey(key) ? key : DEFAULT_ACCENT);
export const accentOf = (child) => accentKey(child && child.avatar && child.avatar.accent);
export const accentName = (key) => byKey(accentKey(key)).name;
export const accentPrice = (key) => (byKey(key) ? byKey(key).price : 0);

// Mix a colour towards another: amount 0 keeps a, 1 gives b.
function mix(a, b, amount) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * amount).toString(16).padStart(2, '0')).join('');
}

// The three shades used to paint a detail, or null for Original (draw it as it always was).
export function accentShades(key) {
  const a = byKey(accentKey(key));
  if (!a.hex) return null;
  return { base: a.hex, light: mix(a.hex, '#ffffff', 0.4), dark: mix(a.hex, '#000000', 0.35) };
}

// The fishing rod handle colours: the chosen shades, or the rod's own dark wood for Original.
const WOOD = { base: '#4a3220', light: '#6b4a2e', dark: '#2e1f14' };
export const handleShades = (key) => accentShades(key) || WOOD;

// The top of the float: the chosen colour, or the classic red for Original.
export const floatTop = (key) => (accentShades(key) ? accentShades(key).base : '#e0473a');

// Draw a small pixel fishing rod on a 2D context: the handle (grip) in the chosen colour, a
// little reel at the hand, the wooden rod up to a silver tip and, if line > 0, the line hanging
// from the tip with a float (top in the chosen colour, bottom white). Coordinates are canvas pixels.
export function drawRod(ctx, { hx, hy, tx, ty, key, line = 0, grip = 5 }) {
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const len = Math.hypot(tx - hx, ty - hy);
  const ux = (tx - hx) / len, uy = (ty - hy) / len;
  // The rod itself, from the hand to the tip: darker near the hand.
  for (let i = 0; i <= Math.ceil(len); i++) {
    const t = i / len;
    px(hx + ux * i, hy + uy * i, t < 0.35 ? '#5a3d24' : '#8a5e36');
  }
  px(tx, ty, '#d8d8e0');
  // The line and float. The float's top matches the handle (Scott, 18 Dec 2026); Original keeps
  // the classic red top.
  const s = handleShades(key);
  for (let i = 1; i <= line; i++) px(tx, ty + i, 'rgba(255,255,255,0.85)');
  if (line) { px(tx, ty + line + 1, floatTop(key)); px(tx, ty + line + 2, '#ffffff'); }
  // The handle: two pixels wide, behind the hand, with a light edge (and a glint for gold).
  // A steep rod is thickened sideways, a flat one downwards.
  const steep = Math.abs(ux) < 0.6;
  for (let i = 1; i <= grip; i++) {
    const x = hx - ux * i, y = hy - uy * i;
    px(x, y, i === 2 || i === 3 ? s.light : s.base);
    if (steep) px(x + 1, y, s.dark); else px(x, y + 1, s.dark);
  }
  px(hx - ux * (grip + 1), hy - uy * (grip + 1), s.dark); // end cap
  if (key === 'gold') px(hx - ux * 3, hy - uy * 3, '#fff6c0');
  // The reel, a small silver wheel at the hand.
  px(hx + 1, hy, '#b8bcc8'); px(hx + 1, hy + 1, '#7c8090'); px(hx + 2, hy, '#7c8090');
}
