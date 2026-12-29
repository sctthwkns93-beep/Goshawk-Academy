// What the explorer's shop in the Old Geography Room sells for coins (stock and prices approved by Scott,
// 29 Dec 2026). None of it helps with the questions, and none does the job of anything in the bag.
// The purse is shared with the Time Machine's shop. Bought things are kept in dig.owned, and one that is
// used up in dig[id] until the next trip (js/data/dig-save.js).
// file: Scott's pictures, cut out by tools/bake-trip-gear.py.
export const TRIP_GEAR = [
  { id: 'mix', name: 'Trail mix', price: 150, file: 'img/world/amazon/gear/mix.png', usedUp: true, ready: 'Ready for your next trip', does: 'Start your next trip with 1 extra supply.' },
  { id: 'soft_shoes', name: 'Soft shoes', price: 300, file: 'img/world/amazon/gear/soft_shoes.png', plural: true, does: 'Creep faster without scaring the animals. Yours to keep.' },
  { id: 'first_aid', name: 'First aid kit', price: 500, file: 'img/world/amazon/gear/first_aid.png', does: 'Saves the first supply you would lose on every trip. Yours to keep.' },
  { id: 'binoculars', name: 'Binoculars', price: 500, file: 'img/world/amazon/gear/binoculars.png', plural: true, does: 'See where the animals are on your map. Yours to keep.' },
  { id: 'golden_camera', name: 'Golden camera', price: 1000, file: 'img/world/amazon/gear/golden_camera.png', does: 'An animal\'s big moment lasts twice as long. Yours to keep.' },
];
export const MIX_SUPPLIES = 1;

// What this child takes on a trip.
export function tripGear(dig) {
  const has = (id) => Boolean((dig.owned || {})[id]);
  return { mix: Boolean(dig.mix), shoes: has('soft_shoes'), kit: has('first_aid'), binoculars: has('binoculars'), golden: has('golden_camera') };
}
