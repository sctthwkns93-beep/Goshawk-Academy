// What the Wardrobe offers and what each thing costs. Skin, eyes and hair are always free.
// One outfit is free (in all its colours); every other outfit and every extra costs stars, in
// bands of 50, 100 and 200. Buying a style buys all its colours. Bought items are saved in
// owned_items as 'cg_outfit_16' or 'cg_acc_4' (theme colours as 'cg_colour_red').
// PRICES ARE PROPOSALS (18 Dec 2026): Scott to confirm.
import { BODY, EYES, HAIR, OUTFIT, ACC, ACC_NAMES } from '../world/character-parts.js';
import { ACCENT_KEYS, accentKey, accentName, accentPrice } from './accent.js';

export const FREE_OUTFIT = 1;

const band = (list, price) => Object.fromEntries(list.map((n) => [n, price]));
// Everyday clothes 50, smarter or sportier 100, costumes and the fanciest 200.
const OUTFIT_PRICE = {
  ...band([2, 3, 4, 5, 10, 11, 12, 13, 14], 50),
  ...band([6, 7, 8, 9, 15, 16, 17, 18, 19, 20, 21, 22, 23], 100),
  ...band([24, 25, 26, 27, 28, 29, 31, 32, 33], 200),
  // The rarest outfit (Scott, 18 Dec 2026: one 500 star item in each menu).
  30: 500,
};
// Extras: glasses and caps 50, hats and backpacks 100, the silly ones 200.
const ACC_PRICE = {
  ...band([4, 11, 15, 16], 50),
  ...band([3, 5, 6, 8, 12, 13, 14, 17, 18], 100),
  ...band([1, 7, 9, 10, 19], 200),
  // The rarest extra: the bee.
  2: 500,
};

const nums = (o) => Object.keys(o).map(Number).sort((a, b) => a - b);

// Each category: its styles, the colours of a style, and how it sits in a character.
export const CATEGORIES = [
  { key: 'body', label: 'Skin', icon: '✋', styles: BODY, colours: () => null,
    get: (c) => c.body, set: (c, s) => ({ ...c, body: s }) },
  { key: 'eyes', label: 'Eyes', icon: '👁️', styles: EYES, colours: () => null,
    get: (c) => c.eyes, set: (c, s) => ({ ...c, eyes: s }) },
  { key: 'hair', label: 'Hair', icon: '✂️', styles: nums(HAIR), colours: (s) => HAIR[s],
    get: (c) => c.hair[0], colourOf: (c) => c.hair[1],
    set: (c, s, col) => ({ ...c, hair: [s, col || (HAIR[s].includes(c.hair[1]) ? c.hair[1] : HAIR[s][0])] }) },
  { key: 'outfit', label: 'Outfit', icon: '👕', styles: nums(OUTFIT), colours: (s) => OUTFIT[s],
    get: (c) => c.outfit[0], colourOf: (c) => c.outfit[1],
    set: (c, s, col) => ({ ...c, outfit: [s, col || (c.outfit[0] === s ? c.outfit[1] : OUTFIT[s][0])] }) },
  // Style 0 is "nothing".
  { key: 'acc', label: 'Extras', icon: '🎩', styles: [0, ...nums(ACC)], colours: (s) => (s ? ACC[s] : null),
    get: (c) => (c.acc ? c.acc[0] : 0), colourOf: (c) => (c.acc ? c.acc[1] : null),
    set: (c, s, col) => ({ ...c, acc: s ? [s, col || (c.acc && c.acc[0] === s ? c.acc[1] : ACC[s][0])] : null }) },
  // The theme colour (js/data/accent.js). In the Wardrobe the look carries it as look.accent;
  // it is saved separately as avatar.accent. Styles here are colour keys, not numbers.
  { key: 'colour', label: 'Colour', icon: '🎨', styles: ACCENT_KEYS, colours: () => null,
    get: (c) => accentKey(c.accent), set: (c, s) => ({ ...c, accent: s }) },
];

export function price(cat, style) {
  if (cat === 'outfit') return style === FREE_OUTFIT ? 0 : OUTFIT_PRICE[style] || 100;
  if (cat === 'acc') return style ? ACC_PRICE[style] || 100 : 0;
  if (cat === 'colour') return accentPrice(style);
  return 0;
}

// The one rarest item in a menu (it gets a gold shimmer).
export const isRare = (cat, style) => price(cat, style) >= 500;

export const itemId = (cat, style) => `cg_${cat}_${style}`;

// The shop item for buyItem() in js/data/rewards.js.
export const shopItem = (cat, style) => ({ id: itemId(cat, style), price: price(cat, style) });

export const isOwned = (owned, cat, style) => price(cat, style) === 0 || owned.has(itemId(cat, style));

export function styleName(cat, style) {
  if (cat === 'acc') return style ? ACC_NAMES[style] : 'Nothing';
  if (cat === 'colour') return accentName(style);
  return `${CATEGORIES.find((c) => c.key === cat).label} ${style}`;
}
