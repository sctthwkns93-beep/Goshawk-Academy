// The dorm: decoration catalogue, where things are placed, and saving (app/dorm-design.md).
// A child buys an item once (owned_items id 'dorm_item_<id>', paid with stars like the Wardrobe)
// and places it on one decoration spot at a time. Placements are saved in child_profiles.dorm
// (patch 007) as { spots: { <spot id>: <item id> } }. Pets are added in Part E.
import { supabase } from '../supabase.js';
import { fixedId } from './ids.js';
import { addStarsLocally } from './rewards.js';

// Which items fit which spots (spot ids are in js/world/maps/bathroom.js, decor).
const WALL = ['wall_1', 'wall_2', 'wall_3', 'pet_wall_1', 'pet_wall_2'];
const BEANBAG = ['beanbag', 'beanbag_2'];

// Each item: id, name, price (50 small, 100 medium, 200 large, 500 rare), spots it fits, and the
// props drawn for it. Prop x and y are tiles from the spot's top left; ox and oy nudge in pixels.
export const DECOR = [
  // Wall pictures and the clock (its rim takes the theme colour).
  { id: 'frame_monster', name: 'Monster picture', price: 50, spots: WALL, props: [{ name: 'dorm_frame_a', x: 0, y: 0, ox: 8 }] },
  { id: 'frame_smiley', name: 'Smiley picture', price: 50, spots: WALL, props: [{ name: 'dorm_frame_b', x: 0, y: 0, ox: 8 }] },
  { id: 'frame_butterfly', name: 'Butterfly frame', price: 50, spots: WALL, props: [{ name: 'frame_butterfly', x: 0, y: 0 }] },
  { id: 'frame_beetle', name: 'Beetle frame', price: 50, spots: WALL, props: [{ name: 'frame_beetle', x: 0, y: 0 }] },
  { id: 'wall_clock', name: 'Wall clock', price: 100, spots: WALL, props: [{ name: 'clock_wall', x: 0, y: 0, ox: 8 }] },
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
  { id: 'beanbag_red', name: 'Red beanbag', price: 100, spots: BEANBAG, props: [{ name: 'beanbag_red', x: 0, y: 0 }] },
  { id: 'beanbag_yellow', name: 'Yellow beanbag', price: 100, spots: BEANBAG, props: [{ name: 'beanbag_yellow', x: 0, y: 0 }] },
  { id: 'beanbag_teal', name: 'Teal beanbag', price: 100, spots: BEANBAG, props: [{ name: 'beanbag_teal', x: 0, y: 0 }] },
  { id: 'telescope', name: 'Telescope', price: 200, spots: ['corner'], props: [{ name: 'telescope', x: 0, y: 0 }] },
  { id: 'music_box', name: 'Music box', price: 200, spots: ['music'], props: [{ name: 'music_box', x: 0, y: 0 }] },
  { id: 'plant', name: 'Potted plant', price: 50, spots: ['pet_plant'], props: [{ name: 'pot_plant_b', x: 0, y: 0 }] },
  // Pet extras.
  { id: 'scratch_post', name: 'Scratching post', price: 100, spots: ['post'], props: [{ name: 'pet_post', x: 0, y: 0 }] },
  { id: 'pet_cushion', name: 'Pet cushion', price: 100, spots: ['pet_bed'], props: [{ name: 'pet_cushion', x: 0, y: 0, oy: -2 }] },
  { id: 'pet_palace', name: 'Gold pet palace', price: 500, rare: true, spots: ['palace'], props: [{ name: 'pet_palace', x: 0, y: 0 }] },
  // Streak rewards: never sold, given at streak day 7 and day 30 (js/data/daily.js). Hidden in the
  // shop until owned.
  { id: 'streak_flame', name: 'Streak flame picture', price: 0, streak: true, spots: WALL, props: [{ name: 'streak_flame_pic', x: 0, y: 0, ox: 4 }] },
  { id: 'streak_lamp', name: 'Golden flame lamp', price: 0, streak: true, spots: ['lamp'], props: [{ name: 'streak_lamp', x: 0, y: 0 }] },
];

// The shop's tabs (js/screens/dorm-shop.js). Each decoration's tab follows from where it goes.
export const SHOP_TABS = [
  { id: 'pets', name: 'Pets', icon: '🐾' },
  { id: 'wall', name: 'Walls', icon: '🖼️' },
  { id: 'furniture', name: 'Furniture', icon: '🛋️' },
  { id: 'petthings', name: 'Pet things', icon: '🧶' },
];
const PET_SPOTS = ['post', 'pet_bed', 'palace'];
for (const d of DECOR) d.tab = d.spots === WALL ? 'wall' : PET_SPOTS.includes(d.spots[0]) ? 'petthings' : 'furniture';

const BY_ID = Object.fromEntries(DECOR.map((d) => [d.id, d]));
export const decorItem = (id) => BY_ID[id] || null;
export const decorShopId = (id) => `dorm_item_${id}`;
// Spots nothing in the shop fits yet are left out, so Decorate mode never outlines an empty choice.
// A wall spot's outline goes round the middle of the wall, where its picture hangs.
export const decorSpots = (room) => (room.decor || []).filter((s) => DECOR.some((d) => d.spots.includes(s.id)))
  .map((s) => (s.kind === 'wall' ? { ...s, y: s.y + 0.5, h: 1.3 } : s));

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
    for (const p of item.props) out.push({ ...p, x: s.x + p.x, y: s.y + p.y, ...(s.kind === 'wall' ? { hang: s.y } : {}) });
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

// ---------- Pets (Part E) ----------
// Bought with stars at the Dorm shop, then named. One of each kind, but up to two cats and
// two dogs (Scott, 26 Dec 2026: a pet keeps its colour for good, so a child can save for another). The
// cats and dogs wander; the budgie lives on its perch, the fish in their tank and the guinea pig in its
// pen. Saved in dorm.pets by slot: { cat: { name, arrived, colour }, cat_2: {...} }.
export const PETS = [
  { kind: 'budgie', name: 'Budgie', price: 100, names: ['Kiwi', 'Sunny', 'Pip', 'Mango', 'Bluebell'] },
  { kind: 'guinea', name: 'Guinea pig', price: 200, names: ['Nibbles', 'Peanut', 'Clover', 'Truffle', 'Popcorn'] },
  { kind: 'cat', name: 'Cat', price: 200, names: ['Whiskers', 'Mittens', 'Luna', 'Pepper', 'Socks'] },
  { kind: 'fish', name: 'Fish tank', price: 200, names: ['Bubbles', 'Goldie', 'Splash', 'Finn', 'Coral'] },
  { kind: 'dog', name: 'Dog', price: 500, names: ['Biscuit', 'Buddy', 'Rolo', 'Daisy', 'Scout'] },
];
// Every pet a child can have. slot: where it is saved; the first of a kind uses the kind itself.
// after: the slot that must be filled first. title: its name on the shop tile.
export const PET_SLOTS = PETS.flatMap((p) => [
  { ...p, slot: p.kind, title: p.name },
  ...(p.kind === 'cat' || p.kind === 'dog' ? [{ ...p, slot: `${p.kind}_2`, after: p.kind, title: `Second ${p.name.toLowerCase()}` }] : []),
]);
export const petShopId = (slot) => `dorm_pet_${slot}`;
export const petsOf = (dorm) => (dorm && dorm.pets && typeof dorm.pets === 'object' ? dorm.pets : {});

// A pet's name: 1 to 12 letters, spaces, hyphens or apostrophes. Returns the tidy name or null.
export function cleanPetName(text) {
  const name = String(text || '').replace(/\s+/g, ' ').trim();
  return /^[A-Za-z][A-Za-z '\-]{0,11}$/.test(name) ? name : null;
}

// colour: one of the pet's colours (js/world/pet-colours.js).
export function addPet(dorm, slot, name, day, colour) {
  return { ...dorm, pets: { ...petsOf(dorm), [slot]: { name, arrived: day, ...(colour ? { colour } : {}) } } };
}

// Where pets nap and wander in the dorm, and the npcs entries for the room (js/world/npcs.js).
const WANDER = [
  { x: 23, y: 14 }, { x: 25, y: 13 }, { x: 28, y: 15 }, { x: 30, y: 14 }, { x: 24, y: 17 },
  { x: 29, y: 18 }, { x: 20, y: 17 }, { x: 14, y: 12 }, { x: 10, y: 13 }, { x: 24, y: 6 }, { x: 27, y: 6 },
];
export function petNpcs(room, dorm) {
  const pets = petsOf(dorm);
  const bowls = room.petPlaces && room.petPlaces.bowls;
  const out = [];
  // Each cat and dog has its own place to nap and its own side of the bowls.
  const homes = {
    cat: { eatAt: { x: 27, y: 13 }, ...(dorm.spots.pet_bed ? { spot: { x: 26.5, y: 17 }, drop: { x: 27, y: 17 } } : { spot: { x: 28, y: 15 } }) },
    cat_2: { eatAt: { x: 26, y: 13 }, spot: { x: 24, y: 17 } },
    dog: { eatAt: { x: 28, y: 13 }, spot: { x: 24, y: 14 } },
    dog_2: { eatAt: { x: 29, y: 13 }, spot: { x: 30, y: 14 } },
  };
  for (const [slot, home] of Object.entries(homes)) {
    const pet = pets[slot];
    if (pet) out.push({ kind: 'pet', species: slot.split('_')[0], id: `pet_${slot}`, name: pet.name, colour: pet.colour, bowls, wander: WANDER, ...home });
  }
  const places = room.petPlaces || {};
  if (pets.budgie && places.perch) out.push({ kind: 'pet', species: 'budgie', id: 'pet_budgie', name: pets.budgie.name, colour: pets.budgie.colour, place: places.perch });
  if (pets.fish && places.tank) out.push({ kind: 'pet', species: 'fish', id: 'pet_fish', name: pets.fish.name, colour: pets.fish.colour, place: places.tank });
  if (pets.guinea && places.pen) out.push({ kind: 'pet', species: 'guinea', id: 'pet_guinea', name: pets.guinea.name, colour: pets.guinea.colour, place: places.pen });
  return out;
}

// The dorm with this child's things in it: placed decorations, pets, and what each pet needs (bowls for
// the cat and dog, the perch, the tank, the pen). Used by the school, the school map and the dorm shop.
export function furnish(room, dorm) {
  const pets = petNpcs(room, dorm);
  const pl = room.petPlaces || {};
  const is = (...kinds) => pets.some((p) => kinds.includes(p.species));
  const extra = [];
  if (is('cat', 'dog')) extra.push({ name: 'pet_bowls', x: pl.bowls.x, y: pl.bowls.y, ox: 8, oy: 5 });
  if (is('budgie')) extra.push({ name: 'budgie_perch', x: pl.perch.x, y: pl.perch.y });
  if (is('fish')) extra.push({ name: 'fish_tank_0', x: pl.tank.x, y: pl.tank.y });
  if (is('guinea')) extra.push({ name: 'guinea_pen', x: pl.pen.x, y: pl.pen.y });
  return { ...room, npcs: [...(room.npcs || []), ...pets], props: [...room.props, ...placedProps(room.decor, dorm), ...extra] };
}

// The care star: 1 star the first time each pet is looked after each day. The fixed id means it
// can never be paid twice, even from two devices. Returns true when a star was paid now.
export async function petCareStar(childId, slot, day) {
  const ref = `pet:${day}:${slot}`;
  const had = await supabase.from('star_transactions').select('ref').eq('child_id', childId).eq('ref', ref).limit(1);
  if (had.error) throw had.error;
  if (had.data.length) return false;
  const { error } = await supabase.from('star_transactions').upsert(
    { id: fixedId(`${childId}|${ref}`), child_id: childId, amount: 1, reason: 'bonus', ref },
    { onConflict: 'id', ignoreDuplicates: true });
  if (error) throw error;
  addStarsLocally(childId, 1);
  return true;
}
