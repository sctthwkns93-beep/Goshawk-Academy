// The Tudor level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the great hall, 8 in the palace kitchen and 8 on the ship's deck.
const HALL = { floor: 'tud_flags', wall: 'tud_hall' };
const KITCHEN = { floor: 'tud_stones', wall: 'tud_timber' };
const SHIP = { floor: 'tud_deck', wall: 'tud_sea' };
const ROSES = [['tud_window', 2], ['tud_rose', 4], ['tud_rose', 9], ['tud_window', 11]];
const HANGINGS = [['tud_tapestry', 2], ['tud_tapestry', 10]];
const LARDER = [['tud_pans', 1], ['tud_herbs', 4], ['tud_window', 9], ['tud_herbs', 11]];
const RIGGING = [['tud_ropes', 2], ['tud_lantern', 4], ['tud_flag', 9], ['tud_ropes', 11]];
const LAMPS = [['tud_lantern', 2], ['tud_lantern', 11]];

export const TUDORS = {
  name: 'Tudor times',
  foes: ['goose', 'cabbage', 'gauntlet'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: HALL, wall: [['tud_tapestry', 9], ['tud_window', 12]], things: [['tud_candles', 12, 4], ['tud_barrel', 1, 10], ['tud_barrel', 2, 10], ['tud_stool', 12, 9], ['tud_sack', 9, 10]] },
  ],
  chest: [
    { look: HALL, wall: HANGINGS, things: [['rom_chest', 9, 5], ['tud_candles', 1, 4], ['tud_candles', 12, 4], ['tud_stool', 2, 9], ['tud_barrel', 11, 10]] },
    { look: KITCHEN, wall: LARDER, things: [['rom_chest', 9, 5], ['tud_worktop', 1, 4], ['tud_sack', 2, 9], ['tud_sack', 3, 10], ['tud_barrel', 12, 10]] },
    { look: SHIP, wall: RIGGING, things: [['rom_chest', 9, 5], ['tud_anchor', 2, 4], ['tud_barrel', 1, 10], ['tud_barrel', 2, 10], ['tud_shot', 10, 10]] },
  ],
  // The Knight's jousting hall: the floor is kept clear for the fight.
  boss: [
    { look: HALL, wall: [['tud_rose', 1], ['tud_tapestry', 2], ['tud_rose', 5], ['tud_rose', 8], ['tud_tapestry', 10], ['tud_rose', 12]], things: [] },
  ],
  designs: [
    // The great hall: throne room, feast, long gallery, musicians' corner.
    { look: HALL, wall: ROSES, things: [['tud_throne', 3, 4], ['tud_candles', 1, 4], ['tud_candles', 5, 4], ['tud_stool', 9, 4], ['tud_stool', 11, 5], ['tud_barrel', 1, 9], ['tud_stool', 3, 10], ['tud_barrel', 10, 9], ['tud_barrel', 12, 10]] },
    { look: HALL, wall: HANGINGS, things: [['tud_feast', 2, 4], ['tud_feast', 9, 4], ['tud_feast', 2, 9], ['tud_stool', 1, 5], ['tud_stool', 12, 5], ['tud_stool', 5, 10], ['tud_barrel', 10, 9], ['tud_barrel', 11, 10]] },
    { look: HALL, wall: [['tud_window', 1], ['tud_window', 3], ['tud_window', 5], ['tud_window', 8], ['tud_window', 10], ['tud_window', 12]], things: [['tud_rug', 1, 10], ['tud_candles', 1, 4], ['tud_candles', 12, 4], ['tud_stool', 3, 4], ['tud_stool', 9, 4], ['tud_barrel', 11, 9], ['tud_sack', 9, 10], ['tud_stool', 12, 10]] },
    { look: HALL, wall: [['tud_rose', 2], ['tud_tapestry', 9]], things: [['tud_stool', 2, 4], ['tud_stool', 4, 4], ['tud_stool', 3, 5], ['tud_feast', 9, 4], ['tud_candles', 12, 9], ['tud_barrel', 1, 10], ['tud_barrel', 2, 10], ['tud_stool', 9, 9]] },
    // Fireside, council table, store under the stairs, candle hall.
    { look: HALL, wall: [['tud_tapestry', 9], ['tud_rose', 12]], things: [['tud_hearth', 2, 3], ['tud_stool', 1, 5], ['tud_stool', 5, 5], ['tud_feast', 9, 5], ['tud_rug', 1, 10], ['tud_barrel', 12, 10], ['tud_barrel', 11, 10], ['tud_sack', 9, 10]] },
    { look: HALL, wall: ROSES, things: [['tud_feast', 1, 5], ['tud_feast', 10, 5], ['tud_feast', 1, 10], ['tud_feast', 10, 10], ['tud_stool', 5, 4], ['tud_stool', 8, 4], ['tud_stool', 5, 9], ['tud_barrel', 8, 10]] },
    { look: HALL, wall: [['tud_window', 3], ['tud_rose', 10]], things: [['tud_barrel', 1, 4], ['tud_barrel', 2, 4], ['tud_barrel', 1, 5], ['tud_sack', 4, 4], ['tud_sack', 9, 4], ['tud_stool', 11, 4], ['tud_stool', 12, 5], ['tud_barrel', 10, 10], ['tud_barrel', 11, 9], ['tud_candles', 2, 9]] },
    { look: HALL, wall: HANGINGS, things: [['tud_candles', 2, 5], ['tud_candles', 5, 5], ['tud_candles', 8, 5], ['tud_candles', 11, 5], ['tud_rug', 9, 10], ['tud_throne', 2, 10], ['tud_stool', 5, 9], ['tud_barrel', 12, 4], ['tud_barrel', 1, 4], ['tud_stool', 8, 9]] },
    // The palace kitchen: bakery, roasting hearth, flour store, pie room.
    { look: KITCHEN, wall: [['tud_window', 5], ['tud_pans', 9]], things: [['tud_oven', 1, 3], ['tud_worktop', 9, 4], ['tud_sack', 5, 4], ['tud_sack', 1, 10], ['tud_sack', 2, 10], ['tud_barrel', 11, 9], ['tud_stool', 9, 10]] },
    { look: KITCHEN, wall: [['tud_pans', 1], ['tud_herbs', 4], ['tud_herbs', 12]], things: [['tud_hearth', 8, 3], ['tud_worktop', 2, 5], ['tud_stool', 1, 9], ['tud_barrel', 3, 10], ['tud_barrel', 4, 9], ['tud_sack', 12, 5], ['tud_worktop', 9, 10]] },
    { look: KITCHEN, wall: LARDER, things: [['tud_sack', 1, 4], ['tud_sack', 2, 4], ['tud_sack', 1, 5], ['tud_sack', 4, 5], ['tud_barrel', 9, 4], ['tud_barrel', 11, 4], ['tud_sack', 12, 5], ['tud_sack', 2, 9], ['tud_sack', 9, 9], ['tud_sack', 10, 10], ['tud_barrel', 12, 10]] },
    { look: KITCHEN, wall: [['tud_herbs', 1], ['tud_pans', 3], ['tud_pans', 9], ['tud_herbs', 12]], things: [['tud_worktop', 1, 5], ['tud_worktop', 10, 5], ['tud_worktop', 1, 9], ['tud_stool', 5, 4], ['tud_stool', 8, 9], ['tud_sack', 10, 9], ['tud_sack', 11, 10], ['tud_barrel', 5, 10]] },
    // Twin ovens, ale cellar, cook's table, scullery.
    { look: KITCHEN, wall: [['tud_herbs', 5], ['tud_herbs', 8]], things: [['tud_oven', 1, 3], ['tud_oven', 10, 3], ['tud_sack', 1, 5], ['tud_sack', 12, 5], ['tud_worktop', 2, 9], ['tud_stool', 5, 10], ['tud_barrel', 10, 9], ['tud_barrel', 11, 10]] },
    { look: KITCHEN, wall: [['tud_window', 2], ['tud_window', 11]], things: [['tud_barrel', 1, 4], ['tud_barrel', 3, 4], ['tud_barrel', 5, 4], ['tud_barrel', 8, 4], ['tud_barrel', 10, 4], ['tud_barrel', 12, 4], ['tud_stool', 2, 9], ['tud_barrel', 4, 10], ['tud_stool', 10, 9], ['tud_sack', 12, 10]] },
    { look: KITCHEN, wall: [['tud_pans', 1], ['tud_window', 4], ['tud_window', 9]], things: [['tud_feast', 1, 5], ['tud_stool', 5, 5], ['tud_candles', 12, 4], ['tud_sack', 9, 4], ['tud_sack', 10, 5], ['tud_worktop', 9, 9], ['tud_barrel', 1, 9], ['tud_sack', 3, 10]] },
    { look: KITCHEN, wall: [['tud_herbs', 2], ['tud_pans', 9], ['tud_herbs', 11]], things: [['tud_worktop', 1, 4], ['tud_barrel', 5, 5], ['tud_stool', 9, 4], ['tud_barrel', 12, 4], ['tud_hearth', 1, 10], ['tud_sack', 9, 9], ['tud_stool', 11, 10], ['tud_sack', 12, 10]] },
    // The ship's deck: the wheel, gun deck, mast, cargo.
    { look: SHIP, wall: RIGGING, things: [['tud_wheel', 3, 4], ['tud_barrel', 1, 4], ['tud_rail', 9, 3], ['tud_barrel', 11, 5], ['tud_grating', 9, 10], ['tud_shot', 1, 9], ['tud_stool', 4, 10], ['tud_barrel', 12, 9]] },
    { look: SHIP, wall: LAMPS, things: [['tud_cannon', 1, 4], ['tud_cannon', 4, 4], ['tud_cannon', 8, 4], ['tud_cannon', 11, 4], ['tud_shot', 2, 9], ['tud_shot', 10, 9], ['tud_barrel', 4, 10], ['tud_barrel', 8, 10], ['tud_barrel', 12, 10]] },
    { look: SHIP, wall: [['tud_ropes', 2], ['tud_ropes', 4], ['tud_ropes', 9], ['tud_ropes', 11]], things: [['tud_mast', 3, 5], ['tud_mast', 9, 5], ['tud_barrel', 1, 4], ['tud_barrel', 12, 4], ['tud_sack', 1, 10], ['tud_sack', 2, 10], ['tud_barrel', 10, 9], ['tud_stool', 12, 10]] },
    { look: SHIP, wall: [['tud_flag', 3], ['tud_lantern', 10]], things: [['tud_barrel', 1, 4], ['tud_barrel', 2, 4], ['tud_barrel', 1, 5], ['tud_sack', 4, 4], ['tud_sack', 9, 4], ['tud_sack', 10, 4], ['tud_barrel', 12, 5], ['tud_grating', 2, 10], ['tud_barrel', 10, 9], ['tud_barrel', 11, 9], ['tud_sack', 12, 10]] },
    // Anchor store, powder deck, stern rail, sailors' supper.
    { look: SHIP, wall: RIGGING, things: [['tud_anchor', 1, 4], ['tud_anchor', 10, 4], ['tud_barrel', 4, 4], ['tud_mast', 2, 9], ['tud_barrel', 5, 10], ['tud_barrel', 9, 9], ['tud_stool', 11, 10], ['tud_sack', 12, 10]] },
    { look: SHIP, wall: [['tud_lantern', 3], ['tud_lantern', 10]], things: [['tud_shot', 1, 4], ['tud_cannon', 4, 4], ['tud_cannon', 8, 4], ['tud_shot', 11, 4], ['tud_grating', 2, 10], ['tud_barrel', 9, 9], ['tud_barrel', 10, 10], ['tud_barrel', 12, 9], ['tud_barrel', 1, 9]] },
    { look: SHIP, wall: [['tud_flag', 5], ['tud_flag', 8]], things: [['tud_rail', 1, 3], ['tud_rail', 10, 3], ['tud_wheel', 9, 5], ['tud_barrel', 2, 5], ['tud_stool', 4, 5], ['tud_cannon', 2, 10], ['tud_barrel', 5, 9], ['tud_sack', 9, 10], ['tud_barrel', 11, 9]] },
    { look: SHIP, wall: [['tud_ropes', 1], ['tud_lantern', 3], ['tud_lantern', 9], ['tud_ropes', 12]], things: [['tud_feast', 2, 5], ['tud_stool', 1, 4], ['tud_stool', 5, 5], ['tud_barrel', 9, 4], ['tud_barrel', 10, 4], ['tud_mast', 10, 9], ['tud_stool', 2, 9], ['tud_sack', 4, 10], ['tud_barrel', 9, 10]] },
  ],
};
