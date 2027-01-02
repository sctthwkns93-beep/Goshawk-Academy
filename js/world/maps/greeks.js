// The Ancient Greek level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the market place, 8 in the temple and 8 in the theatre.
const MARKET = { floor: 'grk_paving', wall: 'grk_town' };
const TEMPLE = { floor: 'grk_marble', wall: 'grk_temple' };
const THEATRE = { floor: 'grk_stage', wall: 'grk_seats' };
const BEACH = { floor: 'grk_sand', wall: 'grk_shore' };
const STREET = [['grk_shutters', 2], ['grk_vine', 4], ['grk_vine', 9], ['grk_shutters', 12]];
const SHOPS = [['grk_awning', 1], ['grk_awning', 4], ['grk_awning', 9]];
const HOMES = [['grk_shutters', 1], ['grk_doorway', 3], ['grk_shutters', 9], ['grk_awning', 11]];
const COLUMNS = [['grk_pillar', 1], ['grk_owls', 3], ['grk_owls', 9], ['grk_pillar', 12]];
const SHRINE = [['grk_niche', 2], ['grk_lamp', 4], ['grk_lamp', 9], ['grk_niche', 11]];
const PORCH = [['grk_pillar', 1], ['grk_doorway', 3], ['grk_pillar', 8], ['grk_niche', 10], ['grk_pillar', 12]];
const DRAMA = [['grk_masks', 2], ['grk_masks', 10]];
const SCENERY = [['grk_pillar', 1], ['grk_masks', 3], ['grk_doorway', 9], ['grk_pillar', 12]];

export const GREEKS = {
  name: 'Ancient Greece',
  foes: ['owl', 'olive', 'octopus'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: MARKET, wall: [['grk_shutters', 9], ['grk_vine', 11]], things: [['grk_stall', 10, 4], ['grk_pots', 1, 10], ['grk_grapes', 2, 10], ['grk_grapes', 12, 9], ['grk_rubble', 9, 10]] },
  ],
  chest: [
    { look: MARKET, wall: STREET, things: [['rom_chest', 9, 5], ['grk_tree', 1, 4], ['grk_stall', 1, 10], ['grk_pots', 12, 4], ['grk_grapes', 12, 10], ['grk_leaves', 3, 5]] },
    { look: TEMPLE, wall: COLUMNS, things: [['rom_chest', 9, 5], ['grk_column', 1, 5], ['grk_column', 4, 5], ['grk_altar', 12, 4], ['grk_rubble', 1, 10], ['grk_pots', 12, 10], ['grk_mosaic', 9, 9]] },
    { look: THEATRE, wall: DRAMA, things: [['rom_chest', 9, 5], ['grk_costumes', 2, 4], ['grk_bench', 1, 10], ['grk_pots', 12, 10], ['grk_grapes', 11, 10]] },
  ],
  // The beach at Troy: the ground is kept clear for the fight.
  boss: [
    { look: BEACH, wall: [['grk_sail', 1], ['grk_sail', 4], ['grk_sail', 10]], things: [] },
  ],
  designs: [
    // The market place: shopping street, olive square, weavers, potters.
    { look: MARKET, wall: SHOPS, things: [['grk_stall', 1, 4], ['grk_stall', 9, 4], ['grk_grapes', 5, 5], ['grk_grapes', 12, 5], ['grk_pots', 1, 10], ['grk_pots', 2, 9], ['grk_rubble', 9, 10], ['grk_grapes', 12, 9]] },
    { look: MARKET, wall: STREET, things: [['grk_tree', 2, 4], ['grk_tree', 11, 4], ['grk_leaves', 3, 5], ['grk_grapes', 5, 4], ['grk_grapes', 9, 5], ['grk_tree', 2, 10], ['grk_tree', 11, 10], ['grk_leaves', 9, 9], ['grk_pots', 4, 9]] },
    { look: MARKET, wall: HOMES, things: [['grk_loom', 1, 4], ['grk_loom', 4, 4], ['grk_grapes', 9, 4], ['grk_loom', 11, 4], ['grk_grapes', 1, 9], ['grk_pots', 3, 10], ['grk_rug', 9, 9], ['grk_pots', 12, 10]] },
    { look: MARKET, wall: SHOPS, things: [['grk_pots', 1, 4], ['grk_pots', 2, 4], ['grk_pots', 3, 5], ['grk_pots', 5, 4], ['grk_stall', 9, 5], ['grk_pots', 1, 9], ['grk_pots', 2, 9], ['grk_rubble', 4, 10], ['grk_pots', 9, 10], ['grk_grapes', 11, 9], ['grk_pots', 12, 10]] },
    // Front doors, building site, grape harvest, corner shop.
    { look: MARKET, wall: HOMES, things: [['grk_bench', 1, 5], ['grk_tree', 5, 4], ['grk_grapes', 9, 4], ['grk_pots', 12, 4], ['grk_leaves', 2, 9], ['grk_rubble', 1, 10], ['grk_bench', 9, 10], ['grk_grapes', 12, 10]] },
    { look: MARKET, wall: STREET, things: [['grk_column', 1, 4], ['grk_rubble', 3, 4], ['grk_column', 9, 4], ['grk_rubble', 11, 5], ['grk_rubble', 1, 9], ['grk_pots', 4, 10], ['grk_column', 12, 10], ['grk_rubble', 9, 9]] },
    { look: MARKET, wall: [['grk_vine', 1], ['grk_vine', 4], ['grk_vine', 8], ['grk_vine', 11]], things: [['grk_grapes', 1, 4], ['grk_grapes', 2, 5], ['grk_grapes', 4, 4], ['grk_stall', 9, 4], ['grk_grapes', 1, 10], ['grk_grapes', 3, 9], ['grk_grapes', 5, 10], ['grk_tree', 9, 10], ['grk_leaves', 10, 9], ['grk_grapes', 12, 10]] },
    { look: MARKET, wall: [['grk_awning', 2], ['grk_shutters', 9], ['grk_shutters', 11]], things: [['grk_stall', 2, 4], ['grk_pots', 1, 5], ['grk_bench', 9, 4], ['grk_grapes', 12, 4], ['grk_stall', 9, 10], ['grk_rubble', 1, 9], ['grk_grapes', 4, 10], ['grk_pots', 12, 10]] },
    // The temple: owl hall, the altar, long rug, fallen columns.
    { look: TEMPLE, wall: SHRINE, things: [['grk_column', 1, 4], ['grk_column', 4, 4], ['grk_column', 9, 4], ['grk_column', 12, 4], ['grk_column', 1, 10], ['grk_column', 12, 10], ['grk_pots', 3, 9], ['grk_rubble', 9, 10]] },
    { look: TEMPLE, wall: SHRINE, things: [['grk_altar', 2, 4], ['grk_altar', 11, 4], ['grk_mosaic', 3, 5], ['grk_pots', 1, 5], ['grk_pots', 12, 5], ['grk_grapes', 9, 4], ['grk_altar', 2, 10], ['grk_altar', 11, 10], ['grk_grapes', 4, 9], ['grk_pots', 9, 10]] },
    { look: TEMPLE, wall: PORCH, things: [['grk_rug', 1, 5], ['grk_pots', 1, 4], ['grk_pots', 5, 4], ['grk_altar', 9, 4], ['grk_rubble', 11, 4], ['grk_rug', 9, 10], ['grk_column', 1, 10], ['grk_grapes', 3, 9], ['grk_pots', 12, 9]] },
    { look: TEMPLE, wall: COLUMNS, things: [['grk_rubble', 1, 4], ['grk_rubble', 3, 5], ['grk_column', 9, 4], ['grk_rubble', 11, 4], ['grk_rubble', 1, 9], ['grk_column', 4, 10], ['grk_rubble', 9, 10], ['grk_pots', 12, 9]] },
    // Offerings, dolphin floor, quiet corner, side hall.
    { look: TEMPLE, wall: SHRINE, things: [['grk_bench', 1, 4], ['grk_grapes', 5, 4], ['grk_altar', 9, 4], ['grk_grapes', 10, 5], ['grk_pots', 12, 4], ['grk_grapes', 1, 10], ['grk_pots', 2, 10], ['grk_grapes', 4, 10], ['grk_bench', 9, 10], ['grk_pots', 12, 10]] },
    { look: TEMPLE, wall: [['grk_owls', 3], ['grk_owls', 10]], things: [['grk_mosaic', 2, 5], ['grk_mosaic', 10, 5], ['grk_column', 1, 4], ['grk_column', 5, 4], ['grk_column', 9, 4], ['grk_column', 12, 4], ['grk_rubble', 2, 10], ['grk_mosaic', 9, 9], ['grk_pots', 12, 10]] },
    { look: TEMPLE, wall: [['grk_owls', 2], ['grk_niche', 9], ['grk_pillar', 11]], things: [['grk_bench', 2, 4], ['grk_pots', 1, 5], ['grk_column', 9, 5], ['grk_pots', 11, 4], ['grk_pots', 12, 4], ['grk_rug', 1, 9], ['grk_rubble', 4, 10], ['grk_bench', 9, 9], ['grk_grapes', 12, 10]] },
    { look: TEMPLE, wall: [['grk_lamp', 1], ['grk_owls', 3], ['grk_lamp', 9], ['grk_owls', 11]], things: [['grk_rubble', 2, 4], ['grk_altar', 5, 4], ['grk_loom', 9, 4], ['grk_pots', 12, 5], ['grk_column', 2, 10], ['grk_pots', 4, 9], ['grk_column', 11, 10], ['grk_grapes', 9, 9]] },
    // The theatre: dressing room, front row, the chorus, prop store.
    { look: THEATRE, wall: SCENERY, things: [['grk_costumes', 1, 4], ['grk_costumes', 4, 4], ['grk_loom', 9, 4], ['grk_grapes', 12, 5], ['grk_pots', 1, 9], ['grk_rug', 1, 10], ['grk_costumes', 9, 10], ['grk_pots', 12, 10]] },
    { look: THEATRE, wall: DRAMA, things: [['grk_bench', 1, 4], ['grk_bench', 9, 4], ['grk_pots', 5, 5], ['grk_grapes', 12, 5], ['grk_bench', 2, 9], ['grk_bench', 9, 9], ['grk_grapes', 1, 10], ['grk_pots', 12, 10]] },
    { look: THEATRE, wall: SCENERY, things: [['grk_altar', 3, 5], ['grk_pots', 1, 4], ['grk_pots', 5, 4], ['grk_altar', 10, 5], ['grk_rubble', 11, 4], ['grk_mosaic', 2, 9], ['grk_grapes', 1, 10], ['grk_mosaic', 10, 9], ['grk_grapes', 9, 10]] },
    { look: THEATRE, wall: DRAMA, things: [['grk_rubble', 1, 4], ['grk_pots', 4, 4], ['grk_grapes', 5, 5], ['grk_costumes', 9, 4], ['grk_rubble', 11, 5], ['grk_costumes', 1, 10], ['grk_pots', 4, 9], ['grk_pots', 9, 9], ['grk_grapes', 11, 10], ['grk_grapes', 12, 10]] },
    // Backstage, the painted set, picnic seats, last rehearsal.
    { look: THEATRE, wall: [['grk_doorway', 2], ['grk_masks', 9], ['grk_lamp', 12]], things: [['grk_column', 1, 4], ['grk_column', 4, 4], ['grk_costumes', 9, 5], ['grk_pots', 12, 4], ['grk_rubble', 1, 9], ['grk_bench', 9, 10], ['grk_grapes', 4, 10]] },
    { look: THEATRE, wall: [['grk_pillar', 2], ['grk_pillar', 4], ['grk_pillar', 9], ['grk_pillar', 11]], things: [['grk_tree', 1, 4], ['grk_rubble', 3, 4], ['grk_tree', 12, 4], ['grk_pots', 9, 5], ['grk_leaves', 10, 5], ['grk_tree', 1, 10], ['grk_grapes', 3, 9], ['grk_rubble', 9, 9], ['grk_tree', 12, 10]] },
    { look: THEATRE, wall: [['grk_masks', 1], ['grk_vine', 4], ['grk_vine', 8], ['grk_masks', 11]], things: [['grk_bench', 1, 5], ['grk_grapes', 5, 4], ['grk_grapes', 9, 4], ['grk_bench', 10, 5], ['grk_grapes', 1, 10], ['grk_bench', 2, 10], ['grk_pots', 9, 10], ['grk_leaves', 10, 9], ['grk_grapes', 12, 9]] },
    { look: THEATRE, wall: SCENERY, things: [['grk_stall', 1, 4], ['grk_pots', 5, 5], ['grk_bench', 9, 5], ['grk_altar', 12, 4], ['grk_rug', 9, 10], ['grk_pots', 9, 9], ['grk_rubble', 1, 10], ['grk_grapes', 4, 9], ['grk_pots', 12, 10]] },
  ],
};
