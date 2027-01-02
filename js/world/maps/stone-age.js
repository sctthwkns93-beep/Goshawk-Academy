// The Stone Age level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the village, 8 at the stone circle and 8 in the forest.
const HOME = { floor: 'stn_earth', wall: 'stn_drystone' };
const CIRCLE = { floor: 'stn_turf', wall: 'stn_downs' };
const FOREST = { floor: 'stn_leaves', wall: 'stn_wood' };
const RING = { floor: 'stn_ring', wall: 'stn_dawn' };
const LANE = [['stn_fire', 1], ['stn_doorway', 3], ['stn_fire', 8], ['stn_doorway', 10]];
const KITCHEN = [['stn_shelf', 1], ['stn_fire', 4], ['stn_antlers', 9], ['stn_shelf', 11]];
const WORKSHOP = [['stn_hide', 2], ['stn_antlers', 5], ['stn_hide', 9], ['stn_antlers', 12]];
const CARVED = [['stn_antlers', 1], ['stn_spiral', 3], ['stn_spiral', 9], ['stn_antlers', 12]];
const HILL = [['stn_farring', 1], ['stn_sheep', 4], ['stn_mound', 9], ['stn_sheep', 12]];
const TOMBS = [['stn_mound', 1], ['stn_mound', 4], ['stn_farring', 8], ['stn_mound', 11]];
const FLOCK = [['stn_sheep', 1], ['stn_sheep', 3], ['stn_farring', 4], ['stn_sheep', 8], ['stn_farring', 10], ['stn_sheep', 12]];
const GLADE = [['stn_ferns', 1], ['stn_deer', 4], ['stn_oak', 8], ['stn_toadstools', 11]];
const OAKS = [['stn_oak', 1], ['stn_toadstools', 3], ['stn_ferns', 4], ['stn_oak', 9], ['stn_ferns', 11]];
const THICKET = [['stn_toadstools', 1], ['stn_ferns', 2], ['stn_oak', 4], ['stn_ferns', 8], ['stn_deer', 11]];

export const STONE_AGE = {
  name: 'Stone Age',
  foes: ['boulder', 'goat', 'runaway'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: HOME, wall: [['stn_fire', 9], ['stn_shelf', 11]], things: [['stn_dresser', 9, 4], ['stn_basket', 12, 4], ['stn_pots', 1, 10], ['stn_basket', 2, 10], ['stn_logs', 9, 10], ['stn_pots', 12, 9]] },
  ],
  chest: [
    { look: HOME, wall: KITCHEN, things: [['rom_chest', 9, 5], ['stn_dresser', 1, 4], ['stn_basket', 1, 10], ['stn_pots', 12, 4], ['stn_logs', 11, 10], ['stn_rug', 2, 9]] },
    { look: CIRCLE, wall: HILL, things: [['rom_chest', 9, 5], ['stn_arch', 2, 4], ['stn_stone', 12, 4], ['stn_logs', 1, 10], ['stn_pots', 12, 10], ['stn_cup', 9, 9]] },
    { look: FOREST, wall: GLADE, things: [['rom_chest', 9, 5], ['stn_tree', 1, 4], ['stn_basket', 3, 5], ['stn_boat', 1, 10], ['stn_logs', 11, 10], ['stn_flowers', 9, 9]] },
  ],
  // Inside the great ring at sunrise: the ground is kept clear for the fight.
  boss: [
    { look: RING, wall: [['stn_farring', 1], ['stn_sunrise', 4], ['stn_farring', 8], ['stn_farring', 11]], things: [] },
  ],
  designs: [
    // The village: a lane, a kitchen, the skin worker's, the potter's.
    { look: HOME, wall: LANE, things: [['stn_logs', 1, 4], ['stn_pots', 5, 5], ['stn_hearth', 9, 4], ['stn_basket', 11, 5], ['stn_pots', 12, 4], ['stn_basket', 1, 9], ['stn_hearth', 4, 10], ['stn_logs', 9, 9], ['stn_basket', 12, 10]] },
    { look: HOME, wall: KITCHEN, things: [['stn_dresser', 1, 4], ['stn_hearth', 4, 5], ['stn_bench', 9, 4], ['stn_pots', 12, 5], ['stn_rug', 1, 9], ['stn_pots', 1, 10], ['stn_pots', 2, 10], ['stn_basket', 5, 9], ['stn_dresser', 9, 10], ['stn_basket', 12, 10]] },
    { look: HOME, wall: WORKSHOP, things: [['stn_rack', 1, 4], ['stn_rack', 4, 4], ['stn_basket', 3, 5], ['stn_rack', 9, 4], ['stn_pots', 12, 4], ['stn_rug', 9, 9], ['stn_basket', 9, 10], ['stn_logs', 1, 10], ['stn_hearth', 4, 9], ['stn_basket', 12, 9]] },
    { look: HOME, wall: LANE, things: [['stn_pots', 1, 4], ['stn_pots', 2, 5], ['stn_pots', 3, 4], ['stn_hearth', 5, 4], ['stn_pots', 9, 5], ['stn_pots', 10, 4], ['stn_logs', 11, 4], ['stn_bench', 1, 10], ['stn_pots', 5, 9], ['stn_pots', 9, 10], ['stn_basket', 11, 9]] },
    // Sleeping quarters, feast day, the carver's house, wood store.
    { look: HOME, wall: CARVED, things: [['stn_rug', 1, 5], ['stn_basket', 1, 4], ['stn_hearth', 5, 4], ['stn_rug', 9, 5], ['stn_dresser', 11, 4], ['stn_rug', 1, 10], ['stn_pots', 1, 9], ['stn_basket', 4, 10], ['stn_logs', 10, 10]] },
    { look: HOME, wall: KITCHEN, things: [['stn_bench', 1, 4], ['stn_pots', 5, 4], ['stn_bench', 9, 4], ['stn_basket', 12, 5], ['stn_hearth', 2, 9], ['stn_basket', 4, 10], ['stn_bench', 9, 10], ['stn_pots', 12, 8]] },
    { look: HOME, wall: CARVED, things: [['stn_cup', 2, 5], ['stn_stone', 1, 4], ['stn_stone', 5, 4], ['stn_basket', 3, 4], ['stn_rack', 9, 4], ['stn_pots', 12, 5], ['stn_cup', 9, 9], ['stn_logs', 1, 9], ['stn_pots', 4, 10], ['stn_stone', 12, 10]] },
    { look: HOME, wall: WORKSHOP, things: [['stn_logs', 1, 4], ['stn_logs', 3, 5], ['stn_logs', 9, 5], ['stn_logs', 11, 4], ['stn_logs', 1, 10], ['stn_hearth', 4, 9], ['stn_logs', 9, 10], ['stn_basket', 12, 9]] },
    // The stone circle: avenue, arches, altar, raising a stone.
    { look: CIRCLE, wall: HILL, things: [['stn_stone', 2, 4], ['stn_stone', 5, 4], ['stn_stone', 8, 4], ['stn_stone', 11, 4], ['stn_stone', 2, 9], ['stn_stone', 5, 10], ['stn_stone', 8, 10], ['stn_stone', 11, 9], ['stn_basket', 1, 10], ['stn_logs', 11, 10]] },
    { look: CIRCLE, wall: FLOCK, things: [['stn_arch', 1, 4], ['stn_pots', 5, 5], ['stn_arch', 9, 4], ['stn_flowers', 9, 5], ['stn_basket', 12, 5], ['stn_arch', 2, 10], ['stn_basket', 1, 8], ['stn_logs', 10, 10]] },
    { look: CIRCLE, wall: TOMBS, things: [['stn_cup', 2, 5], ['stn_hearth', 1, 4], ['stn_hearth', 5, 4], ['stn_arch', 9, 4], ['stn_cup', 10, 9], ['stn_pots', 1, 10], ['stn_pots', 2, 10], ['stn_basket', 4, 9], ['stn_stone', 9, 10], ['stn_basket', 12, 10]] },
    { look: CIRCLE, wall: HILL, things: [['stn_logs', 1, 4], ['stn_logs', 3, 5], ['stn_stone', 5, 4], ['stn_arch', 9, 4], ['stn_track', 1, 9], ['stn_logs', 1, 10], ['stn_logs', 9, 9], ['stn_basket', 11, 10], ['stn_stone', 12, 10]] },
    // Flower meadow, the old tomb, feast at midsummer, fallen stones.
    { look: CIRCLE, wall: FLOCK, things: [['stn_flowers', 1, 5], ['stn_flowers', 4, 4], ['stn_basket', 2, 4], ['stn_tree', 5, 5], ['stn_flowers', 9, 5], ['stn_tree', 11, 4], ['stn_basket', 12, 5], ['stn_flowers', 2, 9], ['stn_basket', 1, 9], ['stn_basket', 4, 10], ['stn_logs', 9, 10], ['stn_flowers', 11, 9]] },
    { look: CIRCLE, wall: TOMBS, things: [['stn_stone', 1, 4], ['stn_cup', 2, 5], ['stn_stone', 4, 4], ['stn_hearth', 9, 5], ['stn_stone', 10, 4], ['stn_pots', 12, 4], ['stn_logs', 2, 10], ['stn_pots', 5, 9], ['stn_stone', 9, 9], ['stn_basket', 10, 10], ['stn_stone', 12, 9]] },
    { look: CIRCLE, wall: HILL, things: [['stn_bench', 1, 4], ['stn_basket', 5, 4], ['stn_hearth', 9, 4], ['stn_bench', 10, 5], ['stn_rug', 1, 9], ['stn_pots', 1, 10], ['stn_basket', 3, 9], ['stn_hearth', 5, 10], ['stn_bench', 9, 10], ['stn_pots', 12, 8]] },
    { look: CIRCLE, wall: TOMBS, things: [['stn_arch', 2, 5], ['stn_basket', 1, 4], ['stn_cup', 8, 5], ['stn_logs', 11, 4], ['stn_stone', 10, 5], ['stn_cup', 1, 9], ['stn_stone', 1, 10], ['stn_pots', 3, 10], ['stn_logs', 4, 9], ['stn_arch', 9, 10], ['stn_basket', 12, 8]] },
    // The forest: clearing, marsh walkway, boat builders, charcoal.
    { look: FOREST, wall: GLADE, things: [['stn_tree', 1, 4], ['stn_tree', 4, 4], ['stn_basket', 2, 5], ['stn_logs', 9, 4], ['stn_tree', 12, 4], ['stn_flowers', 2, 9], ['stn_tree', 1, 10], ['stn_pots', 4, 10], ['stn_logs', 9, 10], ['stn_tree', 12, 9]] },
    { look: FOREST, wall: THICKET, things: [['stn_track', 1, 5], ['stn_basket', 1, 4], ['stn_tree', 5, 4], ['stn_track', 9, 5], ['stn_basket', 10, 4], ['stn_tree', 12, 4], ['stn_track', 1, 9], ['stn_logs', 2, 10], ['stn_track', 9, 9], ['stn_pots', 9, 10], ['stn_tree', 12, 10]] },
    { look: FOREST, wall: OAKS, things: [['stn_boat', 1, 4], ['stn_logs', 4, 5], ['stn_boat', 9, 4], ['stn_basket', 12, 4], ['stn_logs', 1, 9], ['stn_hearth', 4, 10], ['stn_logs', 9, 10], ['stn_basket', 11, 8], ['stn_tree', 12, 10]] },
    { look: FOREST, wall: GLADE, things: [['stn_hearth', 2, 4], ['stn_logs', 3, 4], ['stn_tree', 1, 5], ['stn_hearth', 9, 5], ['stn_logs', 10, 4], ['stn_tree', 12, 4], ['stn_logs', 1, 10], ['stn_hearth', 3, 9], ['stn_basket', 5, 10], ['stn_logs', 9, 9], ['stn_tree', 11, 10]] },
    // Hunters' camp, stone among the trees, nut gatherers, by the lake.
    { look: FOREST, wall: THICKET, things: [['stn_rack', 1, 4], ['stn_basket', 3, 5], ['stn_hearth', 5, 4], ['stn_rack', 9, 4], ['stn_basket', 12, 5], ['stn_rug', 1, 9], ['stn_basket', 1, 10], ['stn_tree', 4, 10], ['stn_logs', 9, 10], ['stn_pots', 12, 9]] },
    { look: FOREST, wall: OAKS, things: [['stn_stone', 2, 4], ['stn_cup', 3, 5], ['stn_stone', 5, 4], ['stn_tree', 1, 5], ['stn_tree', 9, 4], ['stn_stone', 11, 4], ['stn_pots', 12, 5], ['stn_logs', 1, 10], ['stn_stone', 5, 9], ['stn_stone', 9, 9], ['stn_basket', 11, 10]] },
    { look: FOREST, wall: THICKET, things: [['stn_basket', 1, 4], ['stn_basket', 2, 5], ['stn_tree', 4, 4], ['stn_basket', 9, 4], ['stn_tree', 10, 5], ['stn_basket', 12, 4], ['stn_basket', 1, 9], ['stn_tree', 3, 10], ['stn_basket', 5, 9], ['stn_bench', 9, 10], ['stn_basket', 12, 10]] },
    { look: FOREST, wall: OAKS, things: [['stn_track', 1, 5], ['stn_boat', 1, 4], ['stn_pots', 5, 5], ['stn_tree', 9, 4], ['stn_rack', 11, 4], ['stn_flowers', 9, 5], ['stn_pots', 1, 10], ['stn_basket', 3, 9], ['stn_boat', 9, 10], ['stn_logs', 11, 8]] },
  ],
};
