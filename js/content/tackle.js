// Rods and bait for the fishing game (app/fishing-game-brief.md, version 2 step 3).
// Bought once with stars and kept for good. Bought things are saved in owned_items as
// 'fishing_rod_bamboo' or 'fishing_bait_worms'. Agreed with Scott, 26 Dec 2026.
//   zone: how much bigger the green reel bar is. drain: how fast the catch meter empties (1 is normal).
//   wait: how long a bite takes (1 is normal). rare: how many times likelier the rare fish are.
//   rod: the rod's main, light and dark colours.
import { canvasOf, pen, outline } from './fishing-art.js';

export const TACKLE = {
  rod: [
    { id: 'willow', name: 'Willow rod', price: 0, about: 'A trusty first rod.', rod: ['#8a5c34', '#a97747', '#6b4526'] },
    { id: 'bamboo', name: 'Bamboo rod', price: 100, about: 'The green bar is a bit bigger.', zone: 1.15, rod: ['#c8a548', '#e6cb7c', '#8f7430'] },
    { id: 'carbon', name: 'Carbon rod', price: 200, about: 'The green bar is much bigger.', zone: 1.25, rod: ['#4b5568', '#8793a8', '#343b4a'] },
    { id: 'golden', name: 'Golden rod', price: 500, about: 'A much bigger bar, and the meter empties slowly.', zone: 1.25, drain: 0.85, rod: ['#f2b632', '#ffe28a', '#b97f12'] },
  ],
  bait: [
    { id: 'bread', name: 'Bread', price: 0, about: 'Every fish likes bread.' },
    { id: 'worms', name: 'Worms', price: 100, about: 'Fish bite sooner.', wait: 0.55 },
    { id: 'lure', name: 'Shiny lure', price: 200, about: 'Rare fish are twice as likely.', rare: 2 },
  ],
};

export const tackleItem = (kind, id) => TACKLE[kind].find((t) => t.id === id) || TACKLE[kind][0];
// The shop item for buyItem() in js/data/rewards.js.
export const tackleShopItem = (kind, t) => ({ id: `fishing_${kind}_${t.id}`, price: t.price });
export const hasTackle = (owned, kind, t) => t.price === 0 || owned.has(tackleShopItem(kind, t).id);

function drawRod([main, light, dark], id) {
  const c = canvasOf(30, 30);
  const { px, rect, line } = pen(c.getContext('2d'));
  line(3, 26, 26, 3, main); line(4, 26, 26, 4, dark); line(3, 25, 25, 3, light);
  if (id === 'bamboo') [8, 13, 18, 23].forEach((i) => { px(i, 29 - i, dark); px(i + 1, 29 - i, dark); px(i, 28 - i, dark); });
  // Cork handle and reel.
  for (let i = 0; i < 7; i++) { px(2 + i, 27 - i, '#d9a066'); px(3 + i, 27 - i, '#b57b45'); px(2 + i, 26 - i, '#eec39a'); }
  rect(9, 21, 5, 5, id === 'golden' ? '#b97f12' : '#6f7d93'); rect(10, 22, 3, 3, id === 'golden' ? '#ffe28a' : '#c9ced6'); px(11, 23, '#2f3142');
  // Line and float.
  for (let y = 5; y < 17; y++) px(26, y, '#ffffff');
  rect(25, 17, 3, 2, '#e4572e'); rect(25, 19, 3, 2, '#ffffff');
  if (id === 'golden') [[8, 5], [18, 2], [21, 22]].forEach(([x, y]) => { px(x, y, '#ffffff'); px(x - 1, y, '#ffe28a'); px(x + 1, y, '#ffe28a'); px(x, y - 1, '#ffe28a'); px(x, y + 1, '#ffe28a'); });
  outline(c);
  return c;
}

const BAIT_DRAW = {
  bread({ rect, px }) {
    rect(3, 3, 14, 5, '#b8743a'); rect(4, 2, 12, 1, '#b8743a'); rect(4, 8, 12, 9, '#b8743a');
    rect(4, 4, 12, 3, '#f6dfb0'); rect(5, 3, 10, 1, '#f6dfb0'); rect(5, 7, 10, 9, '#f6dfb0');
    [[7, 6], [12, 5], [9, 10], [13, 12], [7, 13]].forEach(([x, y]) => px(x, y, '#e0bd82'));
  },
  worms({ rect, px }) {
    // One fat worm, wriggling, on a scrap of soil.
    rect(2, 15, 16, 3, '#6b4526'); rect(4, 14, 12, 1, '#6b4526'); [[5, 16], [10, 15], [14, 16]].forEach(([x, y]) => px(x, y, '#a97747'));
    const heights = [9, 10, 11, 11, 10, 8, 6, 5, 5, 6, 8, 9, 9, 8, 6];
    heights.forEach((y, i) => { rect(2 + i, y - 1, 1, 4, i % 4 === 3 ? '#d9768c' : '#f29bb0'); px(2 + i, y - 1, '#ffc4d0'); px(2 + i, y + 2, '#c9627a'); });
    px(16, 5, '#2f3142');
  },
  lure({ px, rect, ellipse }) {
    // A little metal fish with a red tail and one hook.
    ellipse(11, 8, 6, 3, '#a9c4e4'); rect(7, 6, 9, 1, '#ffffff'); rect(8, 7, 7, 1, '#dfeaf7'); rect(8, 11, 7, 1, '#6f93c4');
    rect(1, 4, 2, 2, '#e4572e'); rect(2, 5, 2, 7, '#e4572e'); rect(1, 11, 2, 2, '#e4572e'); rect(4, 7, 1, 3, '#b8341a');
    px(14, 8, '#ffffff'); px(15, 8, '#2f3142'); rect(9, 9, 3, 1, '#f2b632');
    [[10, 13], [10, 14], [10, 15], [11, 16], [12, 16], [13, 15], [13, 14]].forEach(([x, y]) => px(x, y, '#c9ced6'));
  },
};

const cache = new Map();
export function tackleSprite(kind, t) {
  const key = `${kind}:${t.id}`;
  if (!cache.has(key)) {
    let c;
    if (kind === 'rod') c = drawRod(t.rod, t.id);
    else { c = canvasOf(20, 20); BAIT_DRAW[t.id](pen(c.getContext('2d'))); outline(c); }
    cache.set(key, c);
  }
  return cache.get(key);
}
