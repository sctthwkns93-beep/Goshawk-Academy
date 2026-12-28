// The Roman level of the Time Dig: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the fort, 8 in the villa and 8 in the bath house. Tester only for now (trial in js/content/time-dig.js).
const FORT = { floor: 'rom_gravel', wall: 'rom_fort' };
const VILLA = { floor: 'rom_mosaic', wall: 'rom_painted' };
const BATHS = { floor: 'rom_marble', wall: 'rom_tiles' };
const GATE = [['rom_banner', 2], ['rom_arch', 4], ['rom_arch', 9], ['rom_banner', 11]];
const SLITS = [['rom_window', 2], ['rom_banner', 4], ['rom_banner', 9], ['rom_window', 11]];
const PAINTINGS = [['rom_fresco_bird', 2], ['rom_fresco_dolphin', 10]];
const SPOUTS = [['rom_spout', 3], ['rom_window', 9], ['rom_window', 11]];

export const ROMANS = {
  name: 'Roman times',
  foes: ['shield', 'sandal', 'statue'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: FORT, wall: [['rom_arch', 9], ['rom_banner', 11]], things: [['rom_spears', 10, 4], ['rom_crate', 1, 10], ['rom_crate', 2, 10], ['rom_pot', 12, 9], ['rom_rubble', 9, 10]] },
  ],
  chest: [
    { look: FORT, wall: SLITS, things: [['rom_chest', 9, 5], ['rom_brazier', 12, 4], ['rom_spears', 2, 4], ['rom_crate', 2, 9], ['rom_rubble', 10, 9]] },
    { look: VILLA, wall: PAINTINGS, things: [['rom_chest', 9, 5], ['rom_column', 1, 4], ['rom_column', 12, 4], ['rom_couch', 2, 9], ['rom_pot', 11, 10], ['rom_pot', 12, 10]] },
    { look: BATHS, wall: [['rom_window', 2], ['rom_window', 4], ['rom_window', 11]], things: [['rom_chest', 9, 5], ['rom_basin', 3, 4], ['rom_pool', 2, 9], ['rom_pot', 12, 10], ['rom_rubble', 9, 10]] },
  ],
  // The Tortoise's parade ground: the floor is kept clear for the fight.
  boss: [
    { look: FORT, wall: [['rom_banner', 1], ['rom_window', 3], ['rom_banner', 5], ['rom_banner', 8], ['rom_window', 10], ['rom_banner', 12]], things: [] },
  ],
  designs: [
    // The fort: gate, store, watch room, broken wall.
    { look: FORT, wall: GATE, things: [['rom_brazier', 3, 3], ['rom_brazier', 10, 3], ['rom_spears', 1, 5], ['rom_crate', 11, 5], ['rom_crate', 12, 5], ['rom_pot', 2, 9], ['rom_pot', 3, 10], ['rom_rubble', 9, 10]] },
    { look: FORT, wall: SLITS, things: [['rom_crate', 1, 4], ['rom_crate', 2, 4], ['rom_crate', 1, 5], ['rom_crate', 9, 4], ['rom_crate', 11, 5], ['rom_crate', 12, 5], ['rom_pot', 1, 9], ['rom_pot', 2, 9], ['rom_pot', 4, 10], ['rom_crate', 10, 9], ['rom_crate', 11, 10]] },
    { look: FORT, wall: SLITS, things: [['rom_spears', 2, 4], ['rom_spears', 10, 4], ['rom_brazier', 4, 9], ['rom_brazier', 9, 9], ['rom_crate', 1, 10], ['rom_crate', 2, 10], ['rom_pot', 12, 10], ['rom_pot', 11, 9]] },
    { look: FORT, wall: [['rom_window', 2], ['rom_arch', 9]], things: [['rom_rubble', 3, 4], ['rom_rubble', 1, 5], ['rom_rubble', 10, 5], ['rom_rubble', 2, 10], ['rom_rubble', 9, 9], ['rom_crate', 12, 10], ['rom_spears', 11, 3]] },
    // Barracks, armoury, training yard, supply yard.
    { look: FORT, wall: [['rom_window', 1], ['rom_arch', 3], ['rom_arch', 10], ['rom_window', 12]], things: [['rom_couch', 1, 4], ['rom_couch', 10, 4], ['rom_couch', 1, 9], ['rom_couch', 10, 9], ['rom_crate', 5, 4], ['rom_crate', 8, 4], ['rom_pot', 5, 9], ['rom_crate', 8, 10]] },
    { look: FORT, wall: [['rom_banner', 3], ['rom_banner', 10]], things: [['rom_spears', 1, 3], ['rom_spears', 4, 3], ['rom_spears', 8, 3], ['rom_spears', 11, 3], ['rom_crate', 2, 9], ['rom_crate', 3, 9], ['rom_brazier', 5, 10], ['rom_crate', 10, 9], ['rom_rubble', 11, 5]] },
    { look: FORT, wall: SLITS, things: [['rom_column', 3, 5], ['rom_column', 10, 5], ['rom_pot', 5, 4], ['rom_pot', 8, 4], ['rom_spears', 2, 9], ['rom_rubble', 9, 9], ['rom_pot', 12, 10], ['rom_crate', 5, 10]] },
    { look: FORT, wall: GATE, things: [['rom_pot', 1, 4], ['rom_pot', 2, 5], ['rom_pot', 4, 4], ['rom_crate', 9, 5], ['rom_crate', 10, 5], ['rom_brazier', 12, 3], ['rom_crate', 1, 9], ['rom_rubble', 3, 10], ['rom_pot', 9, 9], ['rom_pot', 11, 10]] },
    // The villa: entrance hall, dining room, courtyard, kitchen store.
    { look: VILLA, wall: PAINTINGS, things: [['rom_column', 1, 4], ['rom_column', 5, 4], ['rom_column', 8, 4], ['rom_column', 12, 4], ['rom_pot', 3, 4], ['rom_pot', 10, 4], ['rom_pot', 2, 9], ['rom_pot', 11, 9], ['rom_tree', 4, 10], ['rom_tree', 9, 10]] },
    { look: VILLA, wall: PAINTINGS, things: [['rom_couch', 2, 4], ['rom_couch', 9, 4], ['rom_couch', 2, 10], ['rom_brazier', 12, 5], ['rom_pot', 1, 5], ['rom_pot', 9, 9], ['rom_pot', 11, 10], ['rom_crate', 12, 10]] },
    { look: VILLA, wall: [['rom_window', 2], ['rom_arch', 4], ['rom_arch', 9], ['rom_window', 11]], things: [['rom_tree', 1, 4], ['rom_tree', 12, 4], ['rom_column', 3, 5], ['rom_column', 10, 5], ['rom_column', 3, 9], ['rom_column', 10, 9], ['rom_pot', 1, 9], ['rom_pot', 12, 9], ['rom_rubble', 4, 10], ['rom_pot', 8, 10]] },
    { look: VILLA, wall: [['rom_window', 2], ['rom_window', 4], ['rom_fresco_bird', 9]], things: [['rom_pot', 1, 3], ['rom_pot', 2, 4], ['rom_pot', 4, 4], ['rom_crate', 9, 4], ['rom_crate', 10, 4], ['rom_brazier', 12, 3], ['rom_pot', 1, 9], ['rom_crate', 3, 10], ['rom_pot', 4, 10], ['rom_rubble', 10, 9]] },
    // Garden room, picture gallery, great hall, storage room.
    { look: VILLA, wall: [['rom_window', 2], ['rom_window', 4], ['rom_window', 9], ['rom_window', 11]], things: [['rom_tree', 1, 4], ['rom_tree', 3, 4], ['rom_tree', 10, 4], ['rom_tree', 12, 4], ['rom_basin', 4, 5], ['rom_pot', 8, 5], ['rom_pot', 2, 9], ['rom_pot', 4, 10], ['rom_rubble', 9, 9], ['rom_tree', 12, 10]] },
    { look: VILLA, wall: [['rom_fresco_dolphin', 1], ['rom_fresco_bird', 4], ['rom_fresco_dolphin', 8], ['rom_fresco_bird', 11]], things: [['rom_pot', 3, 3], ['rom_pot', 10, 3], ['rom_couch', 2, 9], ['rom_column', 9, 9], ['rom_column', 12, 9], ['rom_crate', 1, 5], ['rom_pot', 12, 5]] },
    { look: VILLA, wall: [['rom_banner', 3], ['rom_banner', 10]], things: [['rom_column', 2, 4], ['rom_column', 4, 4], ['rom_column', 9, 4], ['rom_column', 11, 4], ['rom_brazier', 2, 9], ['rom_brazier', 11, 9], ['rom_pot', 4, 9], ['rom_pot', 9, 9], ['rom_rubble', 4, 10], ['rom_pot', 8, 10]] },
    { look: VILLA, wall: [['rom_arch', 3], ['rom_window', 10]], things: [['rom_crate', 1, 4], ['rom_crate', 1, 5], ['rom_pot', 5, 4], ['rom_pot', 9, 3], ['rom_pot', 11, 4], ['rom_pot', 12, 3], ['rom_crate', 2, 10], ['rom_crate', 3, 10], ['rom_pot', 5, 9], ['rom_couch', 9, 9]] },
    // The bath house: warm pool, twin pools, washing room, old baths.
    { look: BATHS, wall: SPOUTS, things: [['rom_pool', 2, 4], ['rom_basin', 9, 4], ['rom_basin', 11, 4], ['rom_pot', 2, 9], ['rom_pot', 3, 9], ['rom_crate', 10, 9], ['rom_tree', 12, 10]] },
    { look: BATHS, wall: [['rom_spout', 3], ['rom_spout', 9]], things: [['rom_pool', 2, 4], ['rom_pool', 8, 4], ['rom_column', 1, 10], ['rom_column', 12, 10], ['rom_pot', 3, 9], ['rom_pot', 4, 10], ['rom_pot', 9, 9], ['rom_rubble', 10, 10]] },
    { look: BATHS, wall: [['rom_window', 2], ['rom_window', 4], ['rom_window', 9], ['rom_window', 11]], things: [['rom_basin', 2, 4], ['rom_basin', 4, 4], ['rom_brazier', 12, 3], ['rom_crate', 10, 5], ['rom_pool', 8, 9], ['rom_pot', 1, 9], ['rom_crate', 2, 9], ['rom_pot', 4, 10]] },
    { look: BATHS, wall: [['rom_spout', 10], ['rom_window', 2]], things: [['rom_pool', 9, 4], ['rom_column', 4, 4], ['rom_rubble', 1, 4], ['rom_rubble', 2, 9], ['rom_pot', 5, 10], ['rom_rubble', 9, 10], ['rom_pot', 12, 9], ['rom_crate', 1, 10]] },
    // Plunge baths, steam room, changing room, long bath.
    { look: BATHS, wall: [['rom_window', 2], ['rom_window', 11]], things: [['rom_pool', 2, 9], ['rom_pool', 8, 9], ['rom_column', 4, 4], ['rom_column', 9, 4], ['rom_pot', 2, 4], ['rom_pot', 11, 4], ['rom_crate', 12, 5]] },
    { look: BATHS, wall: [['rom_window', 3], ['rom_window', 10]], things: [['rom_brazier', 1, 3], ['rom_brazier', 5, 3], ['rom_brazier', 8, 3], ['rom_brazier', 12, 3], ['rom_basin', 3, 5], ['rom_pot', 10, 5], ['rom_rubble', 2, 9], ['rom_pot', 5, 10], ['rom_crate', 9, 9], ['rom_crate', 10, 9]] },
    { look: BATHS, wall: [['rom_arch', 2], ['rom_window', 4], ['rom_window', 9], ['rom_arch', 11]], things: [['rom_couch', 1, 5], ['rom_couch', 10, 5], ['rom_couch', 2, 10], ['rom_tree', 5, 4], ['rom_tree', 8, 4], ['rom_pot', 8, 9], ['rom_crate', 10, 10], ['rom_pot', 12, 9]] },
    { look: BATHS, wall: [['rom_spout', 3], ['rom_window', 9], ['rom_window', 11]], things: [['rom_pool', 2, 4], ['rom_pool', 2, 9], ['rom_column', 8, 4], ['rom_column', 12, 4], ['rom_pot', 10, 4], ['rom_basin', 11, 10], ['rom_rubble', 8, 10], ['rom_pot', 9, 9]] },
  ],
};
