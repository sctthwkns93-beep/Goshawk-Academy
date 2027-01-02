// The Dinosaurs level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the fern jungle, 8 in the swamp and 8 at the foot of the volcano.
const JUNGLE = { floor: 'din_moss', wall: 'din_trees' };
const SWAMP = { floor: 'din_mire', wall: 'din_marsh' };
const VOLCANO = { floor: 'din_ash', wall: 'din_slope' };
const VALLEY = { floor: 'din_earth', wall: 'din_dusk' };
const TANGLE = [['din_vines', 1], ['din_eyes', 4], ['din_vines', 8], ['din_flower', 11]];
const WATCHED = [['din_flower', 1], ['din_fall', 3], ['din_eyes', 9], ['din_vines', 11]];
const DEEP = [['din_vines', 1], ['din_flower', 5], ['din_eyes', 8], ['din_fall', 10]];
const SHORE = [['din_palms', 1], ['din_longneck', 4], ['din_reeds', 8], ['din_palms', 11]];
const WADING = [['din_reeds', 1], ['din_herd', 4], ['din_longneck', 8], ['din_reeds', 11]];
const MISTY = [['din_flyers', 1], ['din_palms', 4], ['din_flyers', 9], ['din_reeds', 11]];
const LAVA = [['din_lavafall', 1], ['din_spiral', 5], ['din_bones', 8], ['din_glow', 11]];
const CLIFF = [['din_bones', 1], ['din_glow', 4], ['din_lavafall', 9], ['din_spiral', 12]];
const QUARRY = [['din_spiral', 1], ['din_bones', 3], ['din_spiral', 8], ['din_bones', 10]];

export const DINOSAURS = {
  name: 'Dinosaurs',
  foes: ['dragonfly', 'pterosaur', 'trike'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: JUNGLE, wall: [['din_eyes', 9], ['din_vines', 11]], things: [['din_tree', 9, 4], ['din_fern', 11, 4], ['din_fern', 12, 5], ['din_logs', 1, 10], ['din_leaves', 3, 9], ['din_fossil', 9, 10], ['din_fern', 12, 9]] },
  ],
  chest: [
    { look: JUNGLE, wall: WATCHED, things: [['rom_chest', 9, 5], ['din_tree', 1, 4], ['din_fern', 3, 5], ['din_nest', 1, 10], ['din_fern', 12, 4], ['din_logs', 11, 10], ['din_leaves', 9, 9]] },
    { look: SWAMP, wall: SHORE, things: [['rom_chest', 9, 5], ['din_horsetail', 1, 4], ['din_puddle', 2, 5], ['din_logs', 1, 10], ['din_cycad', 12, 4], ['din_fern', 12, 10], ['din_tracks', 9, 9]] },
    { look: VOLCANO, wall: QUARRY, things: [['rom_chest', 9, 5], ['din_ribs', 1, 4], ['din_vent', 12, 4], ['din_fossil', 1, 10], ['din_cracks', 3, 9], ['din_fossil', 11, 10]] },
  ],
  // The T. rex's valley: the ground is kept clear for the fight.
  boss: [
    { look: VALLEY, wall: [['din_volcano', 1], ['din_flyers', 4], ['din_flyers', 8], ['din_volcano', 11]], things: [] },
  ],
  designs: [
    // The fern jungle: clearing, the nest, fallen trees, fern maze.
    { look: JUNGLE, wall: TANGLE, things: [['din_tree', 1, 4], ['din_fern', 3, 4], ['din_fern', 5, 5], ['din_logs', 9, 4], ['din_tree', 12, 4], ['din_leaves', 2, 9], ['din_fern', 1, 9], ['din_cycad', 4, 10], ['din_fern', 9, 10], ['din_tree', 11, 10]] },
    { look: JUNGLE, wall: WATCHED, things: [['din_nest', 1, 4], ['din_fern', 5, 5], ['din_fern', 9, 4], ['din_nest', 10, 4], ['din_tracks', 2, 9], ['din_fern', 1, 10], ['din_logs', 4, 10], ['din_leaves', 9, 9], ['din_fern', 9, 10], ['din_cycad', 12, 10]] },
    { look: JUNGLE, wall: DEEP, things: [['din_logs', 1, 4], ['din_logs', 3, 5], ['din_tree', 9, 4], ['din_logs', 10, 5], ['din_fern', 12, 4], ['din_logs', 1, 9], ['din_fern', 4, 10], ['din_logs', 9, 10], ['din_fern', 12, 9]] },
    { look: JUNGLE, wall: TANGLE, things: [['din_fern', 1, 4], ['din_fern', 2, 5], ['din_fern', 4, 4], ['din_fern', 5, 5], ['din_fern', 9, 5], ['din_fern', 10, 4], ['din_fern', 12, 4], ['din_fern', 1, 9], ['din_fern', 3, 10], ['din_fern', 5, 9], ['din_leaves', 9, 9], ['din_fern', 9, 10], ['din_fern', 11, 9]] },
    // Lost skull, trail, cycad grove, old stones.
    { look: JUNGLE, wall: WATCHED, things: [['din_skull', 1, 4], ['din_fern', 4, 4], ['din_leaves', 4, 5], ['din_tree', 9, 4], ['din_fern', 11, 5], ['din_fern', 1, 8], ['din_logs', 2, 10], ['din_skull', 9, 10], ['din_fern', 12, 9]] },
    { look: JUNGLE, wall: DEEP, things: [['din_tracks', 1, 5], ['din_tree', 1, 4], ['din_fern', 4, 4], ['din_tracks', 4, 5], ['din_tracks', 9, 5], ['din_fern', 9, 4], ['din_tree', 12, 4], ['din_fern', 2, 10], ['din_tree', 5, 10], ['din_tracks', 9, 9], ['din_logs', 9, 10], ['din_fern', 12, 10]] },
    { look: JUNGLE, wall: TANGLE, things: [['din_cycad', 1, 4], ['din_cycad', 3, 5], ['din_fern', 5, 4], ['din_cycad', 9, 5], ['din_fern', 10, 4], ['din_cycad', 12, 4], ['din_fern', 1, 10], ['din_cycad', 3, 9], ['din_leaves', 9, 9], ['din_cycad', 9, 10], ['din_logs', 11, 10]] },
    { look: JUNGLE, wall: DEEP, things: [['din_fossil', 1, 4], ['din_tree', 4, 4], ['din_fern', 5, 5], ['din_fossil', 9, 5], ['din_fern', 12, 4], ['din_tree', 1, 10], ['din_fossil', 3, 10], ['din_fern', 9, 9], ['din_tree', 10, 10], ['din_fern', 12, 9]] },
    // The swamp: wading pools, reed bank, log crossing, drinking place.
    { look: SWAMP, wall: SHORE, things: [['din_puddle', 1, 5], ['din_horsetail', 1, 4], ['din_fern', 4, 4], ['din_puddle', 9, 5], ['din_horsetail', 9, 4], ['din_fern', 12, 5], ['din_logs', 1, 10], ['din_puddle', 3, 9], ['din_puddle', 10, 9], ['din_fern', 9, 10], ['din_horsetail', 12, 10]] },
    { look: SWAMP, wall: WADING, things: [['din_horsetail', 1, 4], ['din_horsetail', 2, 5], ['din_fern', 4, 4], ['din_horsetail', 5, 5], ['din_logs', 9, 4], ['din_horsetail', 12, 4], ['din_fern', 1, 9], ['din_horsetail', 3, 10], ['din_puddle', 4, 9], ['din_horsetail', 9, 10], ['din_fern', 11, 9]] },
    { look: SWAMP, wall: MISTY, things: [['din_logs', 1, 4], ['din_puddle', 3, 5], ['din_logs', 4, 5], ['din_logs', 9, 5], ['din_horsetail', 12, 4], ['din_horsetail', 1, 10], ['din_logs', 2, 9], ['din_puddle', 9, 9], ['din_logs', 10, 10]] },
    { look: SWAMP, wall: SHORE, things: [['din_tracks', 1, 5], ['din_cycad', 1, 4], ['din_fern', 3, 4], ['din_tracks', 4, 5], ['din_puddle', 9, 5], ['din_fern', 9, 4], ['din_cycad', 12, 4], ['din_fern', 1, 10], ['din_puddle', 2, 9], ['din_horsetail', 5, 10], ['din_tracks', 9, 9], ['din_logs', 11, 10]] },
    // Sunken bones, egg bank, mud flats, lagoon edge.
    { look: SWAMP, wall: WADING, things: [['din_ribs', 1, 4], ['din_fern', 5, 5], ['din_puddle', 9, 5], ['din_horsetail', 9, 4], ['din_logs', 11, 4], ['din_fern', 1, 10], ['din_puddle', 2, 9], ['din_logs', 4, 9], ['din_ribs', 9, 10]] },
    { look: SWAMP, wall: MISTY, things: [['din_nest', 1, 4], ['din_horsetail', 5, 4], ['din_fern', 9, 4], ['din_cycad', 11, 4], ['din_fern', 12, 5], ['din_logs', 1, 9], ['din_horsetail', 4, 10], ['din_nest', 9, 10], ['din_fern', 12, 8]] },
    { look: SWAMP, wall: WADING, things: [['din_puddle', 1, 5], ['din_puddle', 4, 5], ['din_fern', 1, 4], ['din_logs', 3, 4], ['din_puddle', 9, 5], ['din_logs', 9, 4], ['din_cycad', 12, 4], ['din_puddle', 1, 9], ['din_fern', 3, 10], ['din_logs', 9, 9], ['din_puddle', 11, 9], ['din_fern', 12, 10]] },
    { look: SWAMP, wall: SHORE, things: [['din_fossil', 1, 4], ['din_horsetail', 4, 5], ['din_fossil', 9, 4], ['din_horsetail', 12, 5], ['din_tracks', 1, 9], ['din_fern', 1, 10], ['din_fossil', 3, 10], ['din_cycad', 9, 9], ['din_fossil', 11, 10]] },
    // The volcano foot: steaming field, bone bed, fossil cliff, lava cracks.
    { look: VOLCANO, wall: LAVA, things: [['din_vent', 1, 4], ['din_cracks', 2, 5], ['din_fossil', 4, 5], ['din_vent', 9, 4], ['din_fossil', 11, 4], ['din_fossil', 1, 10], ['din_vent', 4, 9], ['din_cracks', 9, 9], ['din_vent', 9, 10], ['din_fossil', 11, 10]] },
    { look: VOLCANO, wall: CLIFF, things: [['din_ribs', 1, 4], ['din_fossil', 4, 5], ['din_skull', 9, 4], ['din_vent', 12, 4], ['din_fossil', 1, 8], ['din_skull', 3, 10], ['din_cracks', 9, 9], ['din_ribs', 9, 10]] },
    { look: VOLCANO, wall: QUARRY, things: [['din_fossil', 1, 4], ['din_fossil', 3, 5], ['din_fossil', 9, 5], ['din_fossil', 11, 4], ['din_vent', 1, 10], ['din_fossil', 2, 9], ['din_fossil', 9, 10], ['din_fossil', 11, 8]] },
    { look: VOLCANO, wall: LAVA, things: [['din_cracks', 1, 5], ['din_fossil', 1, 4], ['din_vent', 5, 4], ['din_cracks', 9, 5], ['din_logs', 9, 4], ['din_vent', 12, 4], ['din_vent', 1, 8], ['din_logs', 2, 10], ['din_cracks', 4, 9], ['din_cracks', 10, 9], ['din_fossil', 9, 10], ['din_vent', 12, 10]] },
    // Burnt wood, last nest, skull pass, warm stones.
    { look: VOLCANO, wall: CLIFF, things: [['din_logs', 1, 4], ['din_vent', 3, 4], ['din_logs', 4, 5], ['din_logs', 9, 5], ['din_fossil', 11, 4], ['din_cracks', 2, 9], ['din_logs', 1, 10], ['din_vent', 5, 9], ['din_logs', 9, 9], ['din_vent', 12, 10]] },
    { look: VOLCANO, wall: LAVA, things: [['din_nest', 1, 4], ['din_vent', 5, 5], ['din_fossil', 9, 4], ['din_fern', 12, 5], ['din_fern', 1, 9], ['din_fossil', 3, 10], ['din_tracks', 9, 9], ['din_nest', 10, 10]] },
    { look: VOLCANO, wall: QUARRY, things: [['din_skull', 1, 4], ['din_vent', 4, 4], ['din_fossil', 4, 5], ['din_vent', 9, 5], ['din_skull', 10, 4], ['din_skull', 1, 10], ['din_fossil', 4, 9], ['din_fossil', 9, 9], ['din_skull', 11, 10]] },
    { look: VOLCANO, wall: CLIFF, things: [['din_tracks', 1, 5], ['din_fossil', 2, 4], ['din_vent', 5, 5], ['din_vent', 9, 4], ['din_tracks', 9, 5], ['din_fossil', 11, 5], ['din_logs', 1, 9], ['din_vent', 4, 10], ['din_fossil', 9, 10], ['din_tracks', 10, 9], ['din_vent', 12, 9]] },
  ],
};
