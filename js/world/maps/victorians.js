// The Victorian level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms, all used once before any comes up again, so none repeats on the way down to the boss (about
// 15 are seen). Any of them may be flipped left to right.
const STREET = { floor: 'dig_cobbles', wall: 'dig_brick' };
const SCHOOL = { floor: 'dig_pine', wall: 'dig_plaster' };
const CELLAR = { floor: 'dig_flags', wall: 'dig_stone' };
const HOUSES = [['dig_window', 2], ['dig_house_door', 4], ['dig_house_door', 9], ['dig_window', 11]];
const WINDOWS = [['dig_window', 2], ['dig_window', 4], ['dig_window', 9], ['dig_window', 11]];

export const VICTORIANS = {
  name: 'Victorian times',
  foes: ['soot', 'ink', 'mouse'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: STREET, wall: [['dig_house_door', 9], ['dig_window', 11]], things: [['vic_gas_lamp', 10, 4], ['vic_post_box', 12, 3], ['vic_crate', 1, 10], ['vic_crate', 2, 10], ['vic_coal', 11, 10]] },
  ],
  chest: [
    { look: SCHOOL, wall: [['dig_window', 4], ['dig_window', 9]], things: [['vic_chest', 9, 5], ['vic_clock', 1, 3], ['vic_desk', 2, 9], ['vic_desk', 10, 9]] },
    { look: CELLAR, things: [['vic_chest', 9, 5], ['vic_crate', 11, 5], ['vic_crate', 2, 3], ['vic_crate', 3, 3], ['vic_coal', 2, 10], ['vic_coal', 10, 9]] },
    { look: STREET, wall: HOUSES, things: [['vic_chest', 9, 5], ['vic_gas_lamp', 3, 4], ['vic_barrow', 1, 9], ['vic_crate', 11, 10]] },
  ],
  // The Grumpy Steam Engine's shed: the floor is kept clear for the fight.
  boss: [
    { look: STREET, wall: [['dig_window', 2], ['dig_window', 4], ['dig_window', 9], ['dig_window', 11]], things: [] },
  ],
  designs: [
    // The street.
    { look: STREET, wall: HOUSES, things: [['vic_gas_lamp', 3, 4], ['vic_gas_lamp', 10, 4], ['vic_post_box', 12, 3], ['vic_crate', 2, 9], ['vic_crate', 3, 9], ['vic_crate', 2, 10], ['vic_coal', 10, 9]] },
    { look: STREET, wall: HOUSES, things: [['vic_barrow', 1, 4], ['vic_barrow', 9, 5], ['vic_crate', 1, 10], ['vic_crate', 2, 10], ['vic_crate', 4, 9], ['vic_gas_lamp', 9, 9], ['vic_crate', 12, 10]] },
    { look: STREET, wall: WINDOWS, things: [['vic_post_box', 5, 3], ['vic_coal', 2, 5], ['vic_barrow', 9, 9], ['vic_gas_lamp', 3, 9], ['vic_crate', 11, 4], ['vic_crate', 12, 4], ['vic_crate', 12, 5]] },
    { look: STREET, wall: HOUSES, things: [['vic_crate', 2, 4], ['vic_crate', 4, 4], ['vic_crate', 9, 4], ['vic_crate', 11, 4], ['vic_gas_lamp', 2, 9], ['vic_gas_lamp', 11, 9], ['vic_coal', 4, 10], ['vic_coal', 8, 10]] },
    { look: STREET, wall: WINDOWS, things: [['vic_barrow', 1, 4], ['vic_barrow', 10, 4], ['vic_crate', 5, 5], ['vic_barrow', 1, 9], ['vic_gas_lamp', 5, 9], ['vic_barrow', 10, 10], ['vic_crate', 8, 9], ['vic_crate', 9, 9]] },
    { look: STREET, wall: [['dig_house_door', 2], ['dig_window', 4], ['dig_house_door', 11]], things: [['vic_coal', 4, 4], ['vic_coal', 8, 4], ['vic_coal', 10, 5], ['vic_gas_lamp', 1, 4], ['vic_coal', 1, 9], ['vic_crate', 4, 10], ['vic_crate', 5, 10], ['vic_coal', 9, 9], ['vic_crate', 12, 10]] },
    { look: STREET, wall: [['dig_window', 1], ['dig_house_door', 3], ['dig_window', 10], ['dig_window', 12]], things: [['vic_gas_lamp', 5, 3], ['vic_post_box', 8, 3], ['vic_crate', 1, 4], ['vic_crate', 1, 5], ['vic_crate', 2, 5], ['vic_barrow', 9, 10], ['vic_coal', 2, 9]] },
    { look: STREET, wall: HOUSES, things: [['vic_crate', 3, 4], ['vic_crate', 5, 5], ['vic_crate', 9, 5], ['vic_gas_lamp', 11, 4], ['vic_gas_lamp', 1, 9], ['vic_crate', 3, 9], ['vic_crate', 5, 10], ['vic_crate', 9, 9], ['vic_post_box', 12, 9]] },
    // The school.
    { look: SCHOOL, wall: [['dig_window', 9], ['dig_window', 11]], things: [['vic_blackboard', 3, 3], ['vic_desk', 1, 5], ['vic_desk', 4, 5], ['vic_desk', 9, 5], ['vic_desk', 1, 9], ['vic_desk', 4, 9], ['vic_desk', 9, 9], ['vic_desk', 11, 9]] },
    { look: SCHOOL, wall: [['dig_window', 4], ['dig_window', 9]], things: [['vic_stove', 11, 3], ['vic_clock', 2, 3], ['vic_coal', 11, 5], ['vic_desk', 2, 9], ['vic_desk', 9, 9]] },
    { look: SCHOOL, wall: [['dig_window', 2], ['dig_window', 11]], things: [['vic_clock', 5, 3], ['vic_blackboard', 9, 3], ['vic_desk', 2, 5], ['vic_crate', 11, 5], ['vic_desk', 1, 10], ['vic_desk', 3, 10], ['vic_desk', 9, 10], ['vic_desk', 11, 10]] },
    { look: SCHOOL, wall: [['dig_window', 2], ['dig_window', 4], ['dig_window', 11]], things: [['vic_clock', 9, 3], ['vic_crate', 1, 4], ['vic_crate', 2, 4], ['vic_crate', 1, 5], ['vic_desk', 10, 5], ['vic_crate', 11, 9], ['vic_crate', 12, 9], ['vic_crate', 12, 10], ['vic_desk', 2, 9]] },
    { look: SCHOOL, wall: WINDOWS, things: [['vic_desk', 1, 4], ['vic_desk', 4, 4], ['vic_desk', 8, 4], ['vic_desk', 11, 4], ['vic_desk', 1, 9], ['vic_desk', 4, 9], ['vic_desk', 8, 9], ['vic_desk', 11, 9]] },
    { look: SCHOOL, wall: [['dig_window', 9], ['dig_window', 11]], things: [['vic_clock', 1, 3], ['vic_stove', 4, 3], ['vic_coal', 2, 5], ['vic_desk', 9, 5], ['vic_crate', 12, 4], ['vic_crate', 1, 9], ['vic_crate', 3, 10], ['vic_desk', 9, 10]] },
    { look: SCHOOL, wall: [['dig_window', 4], ['dig_window', 12]], things: [['vic_stove', 1, 3], ['vic_blackboard', 9, 3], ['vic_desk', 3, 5], ['vic_desk', 8, 5], ['vic_desk', 11, 5], ['vic_crate', 1, 9], ['vic_desk', 3, 10], ['vic_coal', 10, 9]] },
    { look: SCHOOL, wall: [['dig_window', 2], ['dig_window', 9]], things: [['vic_clock', 5, 3], ['vic_blackboard', 11, 3], ['vic_desk', 2, 4], ['vic_crate', 8, 5], ['vic_crate', 9, 5], ['vic_desk', 1, 10], ['vic_crate', 4, 9], ['vic_desk', 9, 9], ['vic_crate', 12, 10]] },
    // The cellars.
    { look: CELLAR, things: [['vic_stove', 2, 3], ['vic_stove', 10, 3], ['vic_coal', 4, 4], ['vic_coal', 9, 5], ['vic_coal', 1, 10], ['vic_coal', 3, 9], ['vic_crate', 11, 10], ['vic_crate', 12, 10]] },
    { look: CELLAR, things: [['vic_crate', 2, 4], ['vic_crate', 3, 4], ['vic_crate', 5, 3], ['vic_crate', 9, 5], ['vic_crate', 10, 5], ['vic_crate', 12, 3], ['vic_crate', 2, 9], ['vic_crate', 4, 10], ['vic_crate', 5, 10], ['vic_crate', 10, 9], ['vic_crate', 11, 9], ['vic_crate', 11, 10]] },
    { look: CELLAR, things: [['vic_coal', 1, 3], ['vic_coal', 3, 3], ['vic_coal', 2, 5], ['vic_coal', 9, 3], ['vic_coal', 11, 5], ['vic_barrow', 9, 10], ['vic_coal', 1, 9], ['vic_crate', 4, 9]] },
    { look: CELLAR, things: [['vic_blackboard', 2, 3], ['vic_desk', 9, 4], ['vic_clock', 12, 3], ['vic_crate', 1, 5], ['vic_desk', 2, 10], ['vic_crate', 9, 10], ['vic_coal', 11, 9]] },
    { look: CELLAR, things: [['vic_crate', 1, 3], ['vic_crate', 2, 3], ['vic_crate', 1, 4], ['vic_crate', 11, 3], ['vic_crate', 12, 3], ['vic_crate', 12, 4], ['vic_coal', 4, 5], ['vic_coal', 8, 9], ['vic_crate', 1, 10], ['vic_crate', 2, 10], ['vic_crate', 12, 10]] },
    { look: CELLAR, things: [['vic_stove', 4, 3], ['vic_stove', 8, 3], ['vic_coal', 1, 5], ['vic_coal', 11, 5], ['vic_coal', 4, 9], ['vic_coal', 8, 9], ['vic_crate', 1, 10], ['vic_crate', 12, 10]] },
    { look: CELLAR, things: [['vic_clock', 1, 3], ['vic_desk', 3, 4], ['vic_clock', 12, 3], ['vic_barrow', 8, 5], ['vic_crate', 1, 9], ['vic_desk', 3, 10], ['vic_crate', 9, 9], ['vic_blackboard', 11, 9]] },
    { look: CELLAR, things: [['vic_coal', 1, 3], ['vic_coal', 1, 4], ['vic_coal', 4, 3], ['vic_barrow', 9, 4], ['vic_crate', 12, 5], ['vic_coal', 2, 9], ['vic_crate', 5, 10], ['vic_crate', 9, 10], ['vic_crate', 10, 9]] },
  ],
};
