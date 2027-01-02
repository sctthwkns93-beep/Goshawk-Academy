// The Ice Age level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the ice cave, 8 on the snowy plain and 8 in the painted cave.
const CAVE = { floor: 'ice_sheet', wall: 'ice_cliff' };
const PLAIN = { floor: 'ice_snow', wall: 'ice_plain' };
const PAINTED = { floor: 'ice_rock', wall: 'ice_cave' };
const DEN = { floor: 'ice_den', wall: 'ice_deep' };
const DRIPS = [['ice_icicles', 1], ['ice_fish', 4], ['ice_icicles', 8], ['ice_crevice', 11]];
const SLEEPER = [['ice_crevice', 1], ['ice_frozen', 3], ['ice_icicles', 9], ['ice_fish', 12]];
const GALLERY = [['ice_frozen', 1], ['ice_icicles', 4], ['ice_frozen', 8], ['ice_icicles', 11]];
const RANGE = [['ice_peaks', 1], ['ice_herd', 3], ['ice_peaks', 8], ['ice_pines', 11]];
const WOODS = [['ice_pines', 1], ['ice_elk', 4], ['ice_pines', 8], ['ice_peaks', 10]];
const CAMP = [['ice_camp', 1], ['ice_pines', 4], ['ice_herd', 8], ['ice_camp', 11]];
const BEASTS = [['ice_torch', 1], ['ice_bull', 3], ['ice_horses', 8], ['ice_torch', 11]];
const HANDS = [['ice_handprints', 1], ['ice_dots', 4], ['ice_torch', 9], ['ice_handprints', 11]];
const HUNT = [['ice_horses', 1], ['ice_bull', 4], ['ice_dots', 8], ['ice_horses', 9], ['ice_torch', 12]];

export const ICE_AGE = {
  name: 'Ice Age',
  foes: ['imp', 'roller', 'mammoth'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: CAVE, wall: [['ice_fish', 9], ['ice_icicles', 11]], things: [['ice_rack', 9, 4], ['ice_pile', 12, 4], ['ice_block', 1, 10], ['ice_pile', 2, 10], ['ice_rocks', 9, 10], ['ice_block', 12, 9]] },
  ],
  chest: [
    { look: CAVE, wall: SLEEPER, things: [['rom_chest', 9, 5], ['ice_spike', 1, 4], ['ice_block', 3, 5], ['ice_pile', 1, 10], ['ice_block', 12, 4], ['ice_rocks', 11, 10], ['ice_cracks', 2, 9]] },
    { look: PLAIN, wall: CAMP, things: [['rom_chest', 9, 5], ['ice_tent', 1, 4], ['ice_pine', 12, 4], ['ice_rocks', 1, 10], ['ice_pile', 12, 10], ['ice_prints', 9, 9]] },
    { look: PAINTED, wall: BEASTS, things: [['rom_chest', 9, 5], ['ice_fire', 2, 4], ['ice_tusks', 1, 10], ['ice_pile', 12, 4], ['ice_rocks', 11, 10], ['ice_paint', 3, 4]] },
  ],
  // Deep in the bear's den: the ground is kept clear for the fight.
  boss: [
    { look: DEN, wall: [['ice_icicles', 1], ['ice_crevice', 4], ['ice_icicles', 8], ['ice_crevice', 11]], things: [] },
  ],
  designs: [
    // The ice cave: dripping hall, the sleeper, slippery pools, ice store.
    { look: CAVE, wall: DRIPS, things: [['ice_spike', 1, 4], ['ice_block', 3, 5], ['ice_spike', 5, 4], ['ice_block', 9, 4], ['ice_cracks', 10, 5], ['ice_spike', 12, 4], ['ice_block', 1, 10], ['ice_pile', 4, 9], ['ice_rocks', 9, 10], ['ice_spike', 12, 9]] },
    { look: CAVE, wall: SLEEPER, things: [['ice_tusks', 1, 4], ['ice_block', 5, 5], ['ice_block', 9, 4], ['ice_block', 10, 5], ['ice_spike', 12, 4], ['ice_cracks', 2, 9], ['ice_pile', 1, 10], ['ice_rocks', 4, 10], ['ice_block', 9, 9], ['ice_pile', 12, 10]] },
    { look: CAVE, wall: GALLERY, things: [['ice_hole', 2, 5], ['ice_pile', 1, 4], ['ice_rack', 4, 4], ['ice_hole', 10, 5], ['ice_block', 9, 4], ['ice_pile', 12, 4], ['ice_hole', 3, 9], ['ice_block', 1, 9], ['ice_spike', 9, 10], ['ice_block', 11, 9]] },
    { look: CAVE, wall: DRIPS, things: [['ice_block', 1, 4], ['ice_block', 2, 4], ['ice_block', 4, 5], ['ice_block', 9, 5], ['ice_block', 11, 4], ['ice_block', 12, 4], ['ice_block', 1, 10], ['ice_block', 3, 9], ['ice_spike', 5, 10], ['ice_block', 9, 10], ['ice_block', 10, 10], ['ice_block', 12, 9]] },
    // Fallen ice, warm corner, forest of spikes, old bones.
    { look: CAVE, wall: GALLERY, things: [['ice_rocks', 1, 4], ['ice_cracks', 3, 5], ['ice_block', 5, 4], ['ice_rocks', 9, 5], ['ice_spike', 12, 4], ['ice_spike', 1, 9], ['ice_rocks', 3, 10], ['ice_cracks', 9, 9], ['ice_block', 9, 10], ['ice_pile', 12, 10]] },
    { look: CAVE, wall: SLEEPER, things: [['ice_fire', 2, 4], ['ice_fur', 1, 5], ['ice_pile', 5, 4], ['ice_rack', 9, 4], ['ice_block', 12, 5], ['ice_fur', 9, 9], ['ice_pile', 9, 10], ['ice_block', 1, 10], ['ice_block', 4, 9], ['ice_fire', 12, 10]] },
    { look: CAVE, wall: DRIPS, things: [['ice_spike', 1, 4], ['ice_spike', 3, 4], ['ice_spike', 5, 5], ['ice_spike', 9, 4], ['ice_spike', 11, 5], ['ice_block', 12, 4], ['ice_spike', 2, 10], ['ice_block', 4, 9], ['ice_spike', 9, 9], ['ice_rocks', 11, 10]] },
    { look: CAVE, wall: GALLERY, things: [['ice_tusks', 1, 4], ['ice_tusks', 9, 4], ['ice_block', 5, 5], ['ice_pile', 12, 5], ['ice_cracks', 1, 9], ['ice_rocks', 2, 10], ['ice_tusks', 9, 10], ['ice_block', 5, 9]] },
    // The snowy plain: camp, pine shelter, mammoth trail, fishing.
    { look: PLAIN, wall: CAMP, things: [['ice_tent', 1, 4], ['ice_fire', 5, 5], ['ice_tent', 9, 4], ['ice_pile', 12, 5], ['ice_fur', 1, 9], ['ice_pile', 1, 10], ['ice_rack', 4, 10], ['ice_rocks', 9, 10], ['ice_pile', 12, 9]] },
    { look: PLAIN, wall: WOODS, things: [['ice_pine', 1, 4], ['ice_pine', 4, 4], ['ice_pile', 2, 5], ['ice_pine', 9, 4], ['ice_pile', 11, 5], ['ice_pine', 12, 4], ['ice_pine', 2, 10], ['ice_rocks', 4, 9], ['ice_pile', 9, 9], ['ice_pine', 11, 10]] },
    { look: PLAIN, wall: RANGE, things: [['ice_prints', 1, 5], ['ice_prints', 4, 5], ['ice_pile', 1, 4], ['ice_rocks', 3, 4], ['ice_prints', 8, 5], ['ice_prints', 11, 5], ['ice_pile', 10, 4], ['ice_pine', 12, 4], ['ice_pile', 1, 9], ['ice_pile', 3, 10], ['ice_prints', 9, 9], ['ice_rocks', 10, 10]] },
    { look: PLAIN, wall: WOODS, things: [['ice_hole', 1, 5], ['ice_rack', 1, 4], ['ice_pile', 5, 4], ['ice_hole', 10, 5], ['ice_pile', 9, 4], ['ice_pine', 12, 4], ['ice_fire', 2, 10], ['ice_block', 4, 9], ['ice_hole', 9, 9], ['ice_block', 9, 10], ['ice_pile', 12, 10]] },
    // Tusk store, snowball field, flint hunt, windbreak.
    { look: PLAIN, wall: RANGE, things: [['ice_tusks', 2, 4], ['ice_pile', 1, 5], ['ice_tusks', 9, 4], ['ice_pile', 12, 5], ['ice_rocks', 1, 10], ['ice_fire', 4, 9], ['ice_tusks', 9, 10], ['ice_pile', 12, 8]] },
    { look: PLAIN, wall: RANGE, things: [['ice_pile', 1, 4], ['ice_pile', 2, 5], ['ice_pile', 4, 4], ['ice_pile', 9, 5], ['ice_pile', 10, 4], ['ice_pile', 12, 4], ['ice_pile', 1, 9], ['ice_pile', 3, 10], ['ice_pile', 5, 9], ['ice_prints', 2, 9], ['ice_pile', 9, 10], ['ice_pile', 11, 9]] },
    { look: PLAIN, wall: WOODS, things: [['ice_rocks', 1, 4], ['ice_rocks', 4, 5], ['ice_pine', 9, 4], ['ice_rocks', 11, 4], ['ice_pile', 10, 5], ['ice_rocks', 2, 10], ['ice_pile', 5, 9], ['ice_rocks', 9, 9], ['ice_pine', 12, 10]] },
    { look: PLAIN, wall: CAMP, things: [['ice_pine', 1, 4], ['ice_rack', 2, 4], ['ice_block', 5, 5], ['ice_tent', 9, 4], ['ice_pile', 12, 4], ['ice_block', 1, 10], ['ice_block', 2, 10], ['ice_block', 3, 9], ['ice_fire', 9, 10], ['ice_fur', 9, 9], ['ice_pile', 12, 10]] },
    // The painted cave: hall of beasts, the painter's, hand wall, fireside.
    { look: PAINTED, wall: BEASTS, things: [['ice_rocks', 1, 4], ['ice_paint', 3, 5], ['ice_pile', 5, 4], ['ice_fire', 9, 4], ['ice_slab', 10, 4], ['ice_rocks', 1, 10], ['ice_pile', 4, 9], ['ice_paint', 9, 9], ['ice_rocks', 10, 10]] },
    { look: PAINTED, wall: HUNT, things: [['ice_slab', 1, 4], ['ice_paint', 4, 5], ['ice_slab', 9, 4], ['ice_rocks', 11, 5], ['ice_paint', 1, 9], ['ice_rocks', 1, 10], ['ice_fire', 4, 9], ['ice_paint', 9, 9], ['ice_block', 9, 10], ['ice_rocks', 11, 10]] },
    { look: PAINTED, wall: HANDS, things: [['ice_fire', 1, 4], ['ice_rocks', 3, 4], ['ice_paint', 2, 5], ['ice_rocks', 9, 5], ['ice_fire', 12, 4], ['ice_spike', 1, 10], ['ice_rocks', 3, 9], ['ice_spike', 9, 10], ['ice_rocks', 11, 9]] },
    { look: PAINTED, wall: BEASTS, things: [['ice_fur', 1, 5], ['ice_rack', 2, 4], ['ice_rocks', 4, 4], ['ice_fire', 9, 5], ['ice_slab', 10, 4], ['ice_fur', 1, 9], ['ice_rocks', 1, 10], ['ice_fire', 4, 10], ['ice_fur', 9, 9], ['ice_rocks', 10, 10]] },
    // Bear bones, flint workshop, side cave, the melt.
    { look: PAINTED, wall: HANDS, things: [['ice_tusks', 1, 4], ['ice_rocks', 4, 5], ['ice_tusks', 9, 4], ['ice_pile', 12, 4], ['ice_rocks', 1, 10], ['ice_tusks', 3, 10], ['ice_fire', 9, 9], ['ice_rocks', 11, 10]] },
    { look: PAINTED, wall: HUNT, things: [['ice_rocks', 1, 4], ['ice_rocks', 3, 5], ['ice_slab', 9, 4], ['ice_rocks', 11, 5], ['ice_rocks', 1, 8], ['ice_slab', 2, 10], ['ice_rocks', 9, 10], ['ice_fire', 12, 9]] },
    { look: PAINTED, wall: HANDS, things: [['ice_spike', 1, 4], ['ice_spike', 2, 5], ['ice_rocks', 4, 4], ['ice_paint', 9, 5], ['ice_block', 9, 4], ['ice_block', 11, 4], ['ice_fire', 12, 5], ['ice_block', 1, 10], ['ice_paint', 3, 9], ['ice_block', 5, 10], ['ice_rocks', 9, 9], ['ice_spike', 12, 10]] },
    { look: PAINTED, wall: BEASTS, things: [['ice_block', 1, 4], ['ice_hole', 2, 5], ['ice_block', 4, 4], ['ice_spike', 5, 5], ['ice_hole', 9, 5], ['ice_pile', 9, 4], ['ice_rocks', 11, 4], ['ice_pile', 1, 8], ['ice_pile', 2, 10], ['ice_rocks', 4, 10], ['ice_block', 9, 10], ['ice_pile', 12, 9]] },
  ],
};
