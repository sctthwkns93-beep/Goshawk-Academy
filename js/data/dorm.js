// The dorm: decoration catalogue, where things are placed, and saving (app/dorm-design.md).
// A child buys an item once (owned_items id 'dorm_item_<id>', paid with stars like the Wardrobe)
// and it goes to its own fixed place in the room, one place per item (Scott, 26 Dec 2026). It can
// only be put away or put back. What is out is saved in child_profiles.dorm (patch 007) as
// { spots: { <spot id>: <item id> } }. Pets are added in Part E.
import { supabase } from '../supabase.js';
import { fixedId } from './ids.js';
import { addStarsLocally, isTester } from './rewards.js';

// Each item: id, name, price (50 small, 100 medium, 200 large, 500 rare), its own spot (ids in
// js/world/maps/bathroom.js, decor; never give two items the same one), and the
// props drawn for it. Prop x and y are tiles from the spot's top left; ox and oy nudge in pixels.
export const DECOR = [
  // Wall pictures and the clock (its rim takes the theme colour).
  { id: 'frame_monster', name: 'Monster picture', price: 50, spot: 'wall_1', props: [{ name: 'dorm_frame_a', x: 0, y: 0, ox: 8 }] },
  { id: 'frame_smiley', name: 'Smiley picture', price: 50, spot: 'pet_wall_2', props: [{ name: 'dorm_frame_b', x: 0, y: 0, ox: 8 }] },
  { id: 'frame_butterfly', name: 'Butterfly frame', price: 50, spot: 'wall_2', props: [{ name: 'frame_butterfly', x: 0, y: 0 }] },
  { id: 'frame_beetle', name: 'Beetle frame', price: 50, spot: 'pet_wall_1', props: [{ name: 'frame_beetle', x: 0, y: 0 }] },
  { id: 'wall_clock', name: 'Wall clock', price: 100, spot: 'wall_3', props: [{ name: 'clock_wall', x: 0, y: 0, ox: 8 }] },
  // Furniture. The dorm's teal beanbag is always teal; the one in the English room takes the theme colour.
  { id: 'desk', name: 'Desk with lamp', price: 200, spot: 'desk', props: [
    { name: 'dorm_desk', x: 0, y: 0, oy: 1 },
    { name: 'chair_back', x: 0, y: 2, ox: 6, oy: -6 },
    { name: 'dorm_lamp_table', x: 1, y: 0, ox: 2 },
  ] },
  { id: 'lamp_blue', name: 'Blue floor lamp', price: 50, spot: 'lamp', props: [{ name: 'dorm_lamp_floor', x: 0, y: -1, oy: 1 }] },
  { id: 'lamp_glow', name: 'Glowing floor lamp', price: 50, spot: 'lamp_2', props: [{ name: 'lamp_floor', x: 0, y: 0 }] },
  { id: 'toy_shelf', name: 'Toy shelf', price: 100, spot: 'shelf_2', props: [{ name: 'dorm_shelf', x: 0, y: 0, oy: 2 }] },
  { id: 'bookcase', name: 'Bookcase', price: 200, spot: 'shelf', props: [{ name: 'bookcase', x: 0, y: 0 }] },
  { id: 'beanbag_red', name: 'Red beanbag', price: 100, spot: 'beanbag', props: [{ name: 'beanbag_red', x: 0, y: 0 }] },
  { id: 'beanbag_yellow', name: 'Yellow beanbag', price: 100, spot: 'beanbag_2', props: [{ name: 'beanbag_yellow', x: 0, y: 0 }] },
  { id: 'beanbag_teal', name: 'Teal beanbag', price: 100, spot: 'beanbag_3', props: [{ name: 'beanbag_teal_plain', x: 0, y: 0 }] },
  { id: 'telescope', name: 'Telescope', price: 200, spot: 'corner', props: [{ name: 'telescope', x: 0, y: 0 }] },
  { id: 'music_box', name: 'Music box', price: 200, spot: 'music', props: [{ name: 'music_box', x: 0, y: 0 }] },
  { id: 'plant', name: 'Potted plant', price: 50, spot: 'pet_plant', props: [{ name: 'pot_plant_b', x: 0, y: 0 }] },
  // Pet extras.
  { id: 'scratch_post', name: 'Scratching post', price: 100, spot: 'post', props: [{ name: 'pet_post', x: 0, y: 0 }] },
  { id: 'pet_cushion', name: 'Pet cushion', price: 100, spot: 'pet_bed', props: [{ name: 'pet_cushion', x: 0, y: 0, oy: -2 }] },
  { id: 'pet_palace', name: 'Gold pet palace', price: 500, rare: true, spot: 'palace', props: [{ name: 'pet_palace', x: 0, y: 0 }] },
  // Streak rewards: never sold, given on the streak day in streak (the prizes are STREAK in
  // js/balance.js). The shop shows them locked with their day, to try but not to buy. The golden
  // goshawk is the only legendary item: the rarest thing in the game.
  { id: 'streak_flame', name: 'Streak flame picture', price: 0, streak: 7, spot: 'pet_wall_3', props: [{ name: 'streak_flame_pic', x: 0, y: 0, ox: 4 }] },
  { id: 'streak_rug', name: 'Flame rug', price: 0, streak: 14, spot: 'rug', props: [{ name: 'streak_rug', x: 0, y: 0, ox: 8 }] },
  { id: 'streak_trophy', name: 'Flame trophy', price: 0, streak: 21, spot: 'trophy', props: [{ name: 'streak_trophy', x: 0, y: 0 }] },
  { id: 'goshawk_statue', name: 'Golden goshawk', price: 0, streak: 100, legendary: true, spot: 'statue', props: [{ name: 'goshawk_statue', x: 0, y: 0, ox: 8, oy: 6 }] },
  { id: 'streak_lamp', name: 'Golden flame lamp', price: 0, streak: 30, spot: 'lamp_3', props: [{ name: 'streak_lamp', x: 0, y: 0 }] },
];

// The shop's tabs (js/screens/dorm-shop.js). Each decoration's tab follows from where it goes.
export const SHOP_TABS = [
  { id: 'pets', name: 'Pets', icon: '🐾' },
  { id: 'wall', name: 'Walls', icon: '🖼️' },
  { id: 'furniture', name: 'Furniture', icon: '🛋️' },
  { id: 'petthings', name: 'Pet things', icon: '🧶' },
];
const PET_SPOTS = ['post', 'pet_bed', 'palace'];
for (const d of DECOR) d.tab = /wall/.test(d.spot) ? 'wall' : PET_SPOTS.includes(d.spot) ? 'petthings' : 'furniture';

const BY_ID = Object.fromEntries(DECOR.map((d) => [d.id, d]));
export const decorItem = (id) => BY_ID[id] || null;
export const decorShopId = (id) => `dorm_item_${id}`;

// The child's saved dorm, always with a spots object. Unknown items are ignored, and every item is put
// on its own spot, wherever it was saved (before 26 Dec 2026 some could be moved about).
export function dormOf(child) {
  const d = (child && child.dorm && typeof child.dorm === 'object') ? child.dorm : {};
  const spots = {};
  for (const id of Object.values(d.spots || {})) if (BY_ID[id]) spots[BY_ID[id].spot] = id;
  // The tester has won every streak prize already (Scott, 26 Dec 2026): all out to begin with, then
  // put away or put back like anything else (unlocked is saved with the first change).
  if (child && isTester(child.id) && !d.unlocked) {
    for (const item of DECOR) if (item.streak) spots[item.spot] = item.id;
    return { ...d, spots, unlocked: true };
  }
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

// Put an item out in its own place, or put it away (out: false).
export function placeItem(dorm, itemId, out = true) {
  const spots = { ...dorm.spots };
  const { spot } = BY_ID[itemId];
  if (out) spots[spot] = itemId; else delete spots[spot];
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
  return /^[A-Za-z][A-Za-z '-]{0,11}$/.test(name) ? name : null;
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
