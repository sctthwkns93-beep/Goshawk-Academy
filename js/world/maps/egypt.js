// The Ancient Egyptian level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the pyramid tunnels, 8 in the painted tomb and 8 on the bank of the Nile.
const TUNNEL = { floor: 'egy_slabs', wall: 'egy_blocks' };
const TOMB = { floor: 'egy_tiles', wall: 'egy_painted' };
const NILE = { floor: 'egy_bank', wall: 'egy_river' };
const DESERT = { floor: 'egy_dunes', wall: 'egy_desert' };
const TORCHES = [['egy_torch', 2], ['egy_signs', 4], ['egy_signs', 8], ['egy_torch', 11]];
const PASSAGE = [['egy_torch', 1], ['egy_door', 3], ['egy_torch', 8], ['egy_door', 10]];
const NICHES = [['egy_cat', 1], ['egy_torch', 3], ['egy_cat', 5], ['egy_cat', 8], ['egy_torch', 10], ['egy_cat', 12]];
const HALL = [['egy_lotus', 1], ['egy_eye', 3], ['egy_eye', 9], ['egy_lotus', 12]];
const STORY = [['egy_mural', 1], ['egy_name', 4], ['egy_name', 9], ['egy_mural', 11]];
const LIBRARY = [['egy_signs', 1], ['egy_signs', 4], ['egy_lotus', 8], ['egy_signs', 10]];
const WATER = [['egy_reeds', 1], ['egy_sailboat', 4], ['egy_palms', 8], ['egy_reeds', 11]];
const GROVE = [['egy_palms', 1], ['egy_palms', 4], ['egy_sailboat', 9], ['egy_palms', 11]];

export const EGYPT = {
  name: 'Ancient Egypt',
  foes: ['scarab', 'snake', 'mummy'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: TUNNEL, wall: [['egy_torch', 9], ['egy_signs', 11]], things: [['egy_coffin', 9, 4], ['egy_jars', 12, 4], ['egy_basket', 1, 10], ['egy_jars', 2, 10], ['egy_block', 9, 10], ['egy_basket', 12, 9]] },
  ],
  chest: [
    { look: TUNNEL, wall: PASSAGE, things: [['rom_chest', 9, 5], ['egy_coffin', 1, 4], ['egy_block', 1, 10], ['egy_jars', 12, 4], ['egy_basket', 12, 10], ['egy_drift', 2, 5]] },
    { look: TOMB, wall: HALL, things: [['rom_chest', 9, 5], ['egy_throne', 2, 4], ['egy_jackal', 12, 4], ['egy_jars', 1, 10], ['egy_block', 11, 10], ['egy_sun', 2, 9]] },
    { look: NILE, wall: WATER, things: [['rom_chest', 9, 5], ['egy_palm', 1, 4], ['egy_basket', 3, 5], ['egy_boat', 1, 10], ['egy_jars', 12, 10], ['egy_basket', 11, 10]] },
  ],
  // Out in the desert: the ground is kept clear for the fight.
  boss: [
    { look: DESERT, wall: [['egy_pyramids', 1], ['egy_palms', 4], ['egy_pyramids', 10]], things: [] },
  ],
  designs: [
    // The pyramid tunnels: crossroads, store room, blocked passage, row of coffins.
    { look: TUNNEL, wall: PASSAGE, things: [['egy_block', 1, 4], ['egy_jars', 5, 5], ['egy_drift', 9, 5], ['egy_coffin', 12, 4], ['egy_basket', 1, 10], ['egy_jars', 3, 9], ['egy_block', 9, 10], ['egy_basket', 12, 9]] },
    { look: TUNNEL, wall: NICHES, things: [['egy_jars', 1, 4], ['egy_jars', 2, 5], ['egy_jars', 4, 4], ['egy_basket', 9, 4], ['egy_basket', 10, 5], ['egy_jars', 12, 4], ['egy_basket', 1, 9], ['egy_basket', 2, 9], ['egy_jars', 4, 10], ['egy_table', 9, 10], ['egy_jars', 12, 10]] },
    { look: TUNNEL, wall: TORCHES, things: [['egy_block', 1, 4], ['egy_block', 4, 4], ['egy_drift', 2, 5], ['egy_block', 9, 5], ['egy_block', 11, 4], ['egy_block', 2, 10], ['egy_basket', 4, 9], ['egy_block', 9, 9], ['egy_drift', 10, 9], ['egy_jars', 12, 10]] },
    { look: TUNNEL, wall: [['egy_signs', 1], ['egy_torch', 4], ['egy_torch', 9], ['egy_signs', 11]], things: [['egy_coffin', 1, 4], ['egy_coffin', 3, 4], ['egy_coffin', 5, 4], ['egy_coffin', 9, 4], ['egy_coffin', 11, 4], ['egy_jars', 12, 5], ['egy_basket', 1, 9], ['egy_block', 3, 10], ['egy_jars', 9, 10], ['egy_basket', 11, 9]] },
    // Guard post, sand fall, builders' rest, treasure store.
    { look: TUNNEL, wall: PASSAGE, things: [['egy_jackal', 2, 4], ['egy_jackal', 5, 4], ['egy_jackal', 9, 4], ['egy_jackal', 12, 4], ['egy_mat', 1, 10], ['egy_basket', 1, 10], ['egy_jars', 4, 9], ['egy_block', 10, 10]] },
    { look: TUNNEL, wall: NICHES, things: [['egy_drift', 1, 5], ['egy_drift', 4, 4], ['egy_block', 1, 4], ['egy_basket', 5, 5], ['egy_block', 10, 4], ['egy_drift', 9, 10], ['egy_jars', 12, 5], ['egy_block', 9, 9], ['egy_drift', 2, 10], ['egy_jars', 1, 9]] },
    { look: TUNNEL, wall: [['egy_torch', 1], ['egy_door', 4], ['egy_eye', 9], ['egy_torch', 12]], things: [['egy_table', 1, 4], ['egy_basket', 5, 4], ['egy_block', 9, 4], ['egy_block', 11, 5], ['egy_mat', 9, 10], ['egy_basket', 12, 10], ['egy_block', 1, 10], ['egy_jars', 4, 9]] },
    { look: TUNNEL, wall: TORCHES, things: [['egy_throne', 1, 4], ['egy_basket', 3, 5], ['egy_coffin', 5, 4], ['egy_boat', 9, 4], ['egy_jars', 12, 5], ['egy_jars', 1, 9], ['egy_jars', 2, 9], ['egy_block', 9, 10], ['egy_basket', 12, 9]] },
    // The painted tomb: the king's room, hall of eyes, scribes at work, offering room.
    { look: TOMB, wall: STORY, things: [['egy_throne', 2, 4], ['egy_sun', 2, 5], ['egy_jackal', 1, 5], ['egy_jackal', 5, 5], ['egy_coffin', 9, 4], ['egy_coffin', 11, 4], ['egy_jars', 12, 5], ['egy_basket', 1, 10], ['egy_jars', 4, 10], ['egy_block', 9, 10]] },
    { look: TOMB, wall: HALL, things: [['egy_obelisk', 2, 4], ['egy_obelisk', 5, 4], ['egy_obelisk', 9, 4], ['egy_obelisk', 11, 4], ['egy_obelisk', 2, 10], ['egy_obelisk', 11, 10], ['egy_jars', 4, 9], ['egy_basket', 9, 9], ['egy_basket', 12, 5]] },
    { look: TOMB, wall: LIBRARY, things: [['egy_mat', 1, 5], ['egy_table', 1, 4], ['egy_basket', 5, 4], ['egy_table', 9, 4], ['egy_basket', 12, 4], ['egy_mat', 9, 10], ['egy_jars', 1, 10], ['egy_basket', 3, 9], ['egy_jars', 12, 9]] },
    { look: TOMB, wall: STORY, things: [['egy_table', 1, 5], ['egy_jars', 5, 4], ['egy_basket', 9, 5], ['egy_table', 10, 5], ['egy_jars', 1, 10], ['egy_jars', 2, 10], ['egy_basket', 3, 10], ['egy_jackal', 9, 10], ['egy_basket', 11, 9], ['egy_jars', 12, 10]] },
    // Robbers were here, sun floor, side chapel, ready for the river.
    { look: TOMB, wall: HALL, things: [['egy_block', 1, 4], ['egy_drift', 1, 5], ['egy_block', 4, 5], ['egy_coffin', 9, 4], ['egy_block', 11, 4], ['egy_jars', 1, 9], ['egy_block', 3, 10], ['egy_drift', 10, 9], ['egy_basket', 9, 10], ['egy_block', 11, 9]] },
    { look: TOMB, wall: [['egy_eye', 2], ['egy_lotus', 5], ['egy_lotus', 8], ['egy_eye', 10]], things: [['egy_sun', 2, 5], ['egy_sun', 10, 5], ['egy_jars', 1, 4], ['egy_jars', 5, 4], ['egy_jars', 9, 4], ['egy_jars', 12, 4], ['egy_sun', 2, 9], ['egy_basket', 1, 10], ['egy_block', 4, 10], ['egy_jackal', 9, 10], ['egy_jackal', 12, 10]] },
    { look: TOMB, wall: [['egy_lotus', 1], ['egy_door', 3], ['egy_name', 8], ['egy_mural', 10], ['egy_lotus', 12]], things: [['egy_jackal', 2, 4], ['egy_jackal', 5, 4], ['egy_throne', 9, 4], ['egy_jars', 12, 4], ['egy_mat', 1, 9], ['egy_basket', 1, 10], ['egy_block', 9, 10], ['egy_basket', 12, 9]] },
    { look: TOMB, wall: LIBRARY, things: [['egy_boat', 1, 4], ['egy_jars', 5, 5], ['egy_boat', 9, 4], ['egy_basket', 12, 5], ['egy_coffin', 1, 10], ['egy_basket', 3, 9], ['egy_jars', 9, 9], ['egy_coffin', 12, 10], ['egy_basket', 10, 10]] },
    // The Nile: landing place, palm shade, fishing spot, market day.
    { look: NILE, wall: WATER, things: [['egy_boat', 1, 4], ['egy_basket', 5, 4], ['egy_boat', 9, 5], ['egy_jars', 12, 4], ['egy_jars', 1, 10], ['egy_basket', 2, 9], ['egy_basket', 9, 10], ['egy_block', 11, 9]] },
    { look: NILE, wall: GROVE, things: [['egy_palm', 1, 4], ['egy_palm', 4, 4], ['egy_basket', 3, 5], ['egy_palm', 9, 4], ['egy_palm', 12, 4], ['egy_mat', 9, 9], ['egy_palm', 1, 10], ['egy_jars', 3, 9], ['egy_palm', 12, 10], ['egy_basket', 9, 10]] },
    { look: NILE, wall: WATER, things: [['egy_pond', 2, 5], ['egy_basket', 1, 4], ['egy_basket', 5, 5], ['egy_pond', 10, 5], ['egy_jars', 9, 4], ['egy_basket', 12, 4], ['egy_boat', 1, 10], ['egy_basket', 4, 9], ['egy_palm', 9, 10], ['egy_basket', 12, 9]] },
    { look: NILE, wall: GROVE, things: [['egy_table', 1, 4], ['egy_basket', 5, 5], ['egy_table', 9, 4], ['egy_jars', 12, 5], ['egy_jars', 1, 10], ['egy_jars', 2, 10], ['egy_mat', 1, 9], ['egy_table', 9, 10], ['egy_basket', 12, 10]] },
    // Stone from upriver, potter's yard, lotus pools, temple landing.
    { look: NILE, wall: WATER, things: [['egy_block', 1, 4], ['egy_block', 3, 5], ['egy_palm', 5, 4], ['egy_boat', 9, 4], ['egy_block', 11, 5], ['egy_block', 2, 10], ['egy_jars', 4, 9], ['egy_block', 9, 9], ['egy_basket', 12, 10]] },
    { look: NILE, wall: [['egy_palms', 2], ['egy_reeds', 4], ['egy_reeds', 8], ['egy_palms', 10]], things: [['egy_jars', 1, 4], ['egy_jars', 2, 4], ['egy_jars', 3, 5], ['egy_jars', 9, 5], ['egy_jars', 10, 4], ['egy_palm', 12, 4], ['egy_table', 1, 10], ['egy_jars', 4, 9], ['egy_jars', 9, 10], ['egy_basket', 11, 9], ['egy_jars', 12, 10]] },
    { look: NILE, wall: [['egy_reeds', 1], ['egy_reeds', 3], ['egy_reeds', 9], ['egy_reeds', 11]], things: [['egy_pond', 1, 5], ['egy_pond', 4, 5], ['egy_basket', 3, 4], ['egy_pond', 9, 5], ['egy_palm', 12, 4], ['egy_jars', 9, 4], ['egy_pond', 3, 10], ['egy_basket', 1, 9], ['egy_block', 9, 10], ['egy_jars', 12, 9]] },
    { look: NILE, wall: GROVE, things: [['egy_obelisk', 1, 4], ['egy_obelisk', 5, 4], ['egy_sun', 2, 5], ['egy_jackal', 9, 4], ['egy_jackal', 12, 4], ['egy_basket', 10, 5], ['egy_block', 1, 10], ['egy_jars', 4, 9], ['egy_boat', 9, 10], ['egy_basket', 12, 10]] },
  ],
};
