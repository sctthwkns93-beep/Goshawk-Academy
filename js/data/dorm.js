// The dorm: decoration catalogue, where things are placed, and saving (app/dorm-design.md).
// A child buys an item once (owned_items id 'dorm_item_<id>', paid with stars like the Wardrobe)
// and places it on one decoration spot at a time. Placements are saved in child_profiles.dorm
// (patch 007) as { spots: { <spot id>: <item id> } }. Pets are added in Part E.
import { supabase } from '../supabase.js';

// Which items fit which spots (spot ids are in js/world/maps/bathroom.js, decor).
const WALL = ['wall_1', 'wall_2', 'wall_3'];

// Each item: id, name, price (50 small, 100 medium, 200 large, 500 rare), spots it fits, and the
// props drawn for it. Prop x and y are tiles from the spot's top left; ox and oy nudge in pixels.
export const DECOR = [
  // Wall pictures and the clock (its rim takes the theme colour).
  { id: 'frame_monster', name: 'Monster picture', price: 50, spots: WALL, props: [{ name: 'dorm_frame_a', x: 0, y: 0, ox: 8, oy: 1 }] },
  { id: 'frame_smiley', name: 'Smiley picture', price: 50, spots: WALL, props: [{ name: 'dorm_frame_b', x: 0, y: 0, ox: 8, oy: 1 }] },
  { id: 'frame_butterfly', name: 'Butterfly frame', price: 50, spots: WALL, props: [{ name: 'frame_butterfly', x: 0, y: 0, oy: 2 }] },
  { id: 'frame_beetle', name: 'Beetle frame', price: 50, spots: WALL, props: [{ name: 'frame_beetle', x: 0, y: 0, oy: 2 }] },
  { id: 'wall_clock', name: 'Wall clock', price: 100, spots: WALL, props: [{ name: 'clock_wall', x: 0, y: 0, ox: 8, oy: 2 }] },
  // Furniture.
  { id: 'desk', name: 'Desk with lamp', price: 200, spots: ['desk'], props: [
    { name: 'dorm_desk', x: 0, y: 0, oy: 1 },
    { name: 'chair_back', x: 0, y: 2, ox: 6, oy: -6 },
    { name: 'dorm_lamp_table', x: 1, y: 0, ox: 2 },
  ] },
  { id: 'lamp_blue', name: 'Blue floor lamp', price: 50, spots: ['lamp'], props: [{ name: 'dorm_lamp_floor', x: 0, y: -1, oy: 1 }] },
  { id: 'lamp_glow', name: 'Glowing floor lamp', price: 50, spots: ['lamp'], props: [{ name: 'lamp_floor', x: 0, y: 0 }] },
  { id: 'toy_shelf', name: 'Toy shelf', price: 100, spots: ['shelf'], props: [{ name: 'dorm_shelf', x: 0, y: 0, oy: 2 }] },
  { id: 'bookcase', name: 'Bookcase', price: 200, spots: ['shelf'], props: [{ name: 'bookcase', x: 0, y: 0 }] },
  { id: 'beanbag_red', name: 'Red beanbag', price: 100, spots: ['beanbag'], props: [{ name: 'beanbag_red', x: 0, y: 0 }] },
  { id: 'beanbag_yellow', name: 'Yellow beanbag', price: 100, spots: ['beanbag'], props: [{ name: 'beanbag_yellow', x: 0, y: 0 }] },
  { id: 'beanbag_teal', name: 'Teal beanbag', price: 100, spots: ['beanbag'], props: [{ name: 'beanbag_teal', x: 0, y: 0 }] },
  // Pet extras.
  { id: 'scratch_post', name: 'Scratching post', price: 100, spots: ['post'], props: [{ name: 'pet_post', x: 0, y: 0 }] },
  { id: 'pet_cushion', name: 'Pet cushion', price: 100, spots: ['pet_bed'], props: [{ name: 'pet_cushion', x: 0, y: 0, oy: -2 }] },
  { id: 'pet_palace', name: 'Gold pet palace', price: 500, rare: true, spots: ['palace'], props: [{ name: 'pet_palace', x: 0, y: 0 }] },
];

const BY_ID = Object.fromEntries(DECOR.map((d) => [d.id, d]));
export const decorItem = (id) => BY_ID[id] || null;
export const decorShopId = (id) => `dorm_item_${id}`;
export const decorFor = (spotId) => DECOR.filter((d) => d.spots.includes(spotId)).sort((a, b) => a.price - b.price);

// The child's saved dorm, always with a spots object. Unknown items are ignored.
export function dormOf(child) {
  const d = (child && child.dorm && typeof child.dorm === 'object') ? child.dorm : {};
  const spots = {};
  for (const [spot, id] of Object.entries(d.spots || {})) if (BY_ID[id]) spots[spot] = id;
  return { ...d, spots };
}

// Props for every placed item, to add to the room (spots: the room's decor list).
export function placedProps(decorSpots, dorm) {
  const out = [];
  for (const s of decorSpots || []) {
    const item = BY_ID[dorm.spots[s.id]];
    if (!item) continue;
    for (const p of item.props) out.push({ ...p, x: s.x + p.x, y: s.y + p.y });
  }
  return out;
}

// Put an item on a spot (moving it off any other spot), or clear the spot (itemId null).
export function placeItem(dorm, spotId, itemId) {
  const spots = { ...dorm.spots };
  if (itemId) for (const [s, id] of Object.entries(spots)) if (id === itemId) delete spots[s];
  if (itemId) spots[spotId] = itemId; else delete spots[spotId];
  return { ...dorm, spots };
}

// Save the dorm. Throws Error('needs_patch') when the database has not had patch 007 yet.
export async function saveDorm(child, dorm) {
  const { error } = await supabase.from('child_profiles').update({ dorm }).eq('id', child.id);
  if (error) {
    if (/dorm/.test(error.message || '') || error.code === '42703' || error.code === 'PGRST204') throw new Error('needs_patch');
    throw error;
  }
  child.dorm = dorm;
}
