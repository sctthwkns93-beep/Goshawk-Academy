// The Viking level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the longhouse, 8 at Jorvik market and 8 in the boatyard.
const HOUSE = { floor: 'vik_earth', wall: 'vik_logs' };
const MARKET = { floor: 'vik_boards', wall: 'vik_wattle' };
const YARD = { floor: 'vik_shingle', wall: 'vik_fjord' };
const BAY = { floor: 'vik_shallows', wall: 'vik_fjord' };
const HALL = [['vik_torch', 1], ['vik_hanging', 3], ['vik_shields', 9], ['vik_torch', 12]];
const FURS = [['vik_furs', 2], ['vik_torch', 4], ['vik_torch', 9], ['vik_furs', 11]];
const SHOPS = [['vik_door', 2], ['vik_wares', 4], ['vik_wool', 9], ['vik_door', 11]];
const LANE = [['vik_wares', 1], ['vik_door', 4], ['vik_door', 9], ['vik_wares', 11]];
const SHORE = [['vik_banner', 1], ['vik_ship', 3], ['vik_net', 10]];
const FLAGS = [['vik_banner', 2], ['vik_banner', 11]];

export const VIKINGS = {
  name: 'Viking times',
  foes: ['herring', 'puffin', 'ram'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: HOUSE, wall: [['vik_shields', 9], ['vik_torch', 12]], things: [['vik_post', 12, 4], ['vik_logs', 1, 10], ['vik_rope', 12, 9], ['vik_rope', 9, 10], ['vik_rope', 4, 10]] },
  ],
  chest: [
    { look: HOUSE, wall: HALL, things: [['rom_chest', 9, 5], ['vik_post', 1, 4], ['vik_post', 12, 4], ['vik_bench', 1, 10], ['vik_logs', 11, 10]] },
    { look: MARKET, wall: SHOPS, things: [['rom_chest', 9, 5], ['vik_stall', 1, 4], ['vik_rope', 2, 9], ['vik_rack', 3, 10], ['vik_rope', 12, 10]] },
    { look: YARD, wall: SHORE, things: [['rom_chest', 9, 5], ['vik_oars', 2, 4], ['vik_rope', 1, 10], ['vik_rope', 2, 10], ['vik_logs', 10, 10]] },
  ],
  // The Dragon Prow's bay: the water is kept clear for the fight.
  boss: [
    { look: BAY, wall: [['vik_banner', 1], ['vik_ship', 3], ['vik_net', 9], ['vik_banner', 12]], things: [] },
  ],
  designs: [
    // The longhouse: fireside, weaving room, sleeping benches, chief's hall.
    { look: HOUSE, wall: [['vik_shields', 9], ['vik_torch', 12]], things: [['vik_hearth', 2, 4], ['vik_rope', 1, 5], ['vik_bench', 9, 4], ['vik_logs', 1, 10], ['vik_logs', 3, 9], ['vik_mat', 9, 10], ['vik_rope', 12, 9]] },
    { look: HOUSE, wall: FURS, things: [['vik_loom', 2, 4], ['vik_loom', 10, 4], ['vik_bench', 1, 10], ['vik_rope', 5, 5], ['vik_rope', 8, 4], ['vik_rope', 4, 9], ['vik_logs', 11, 10], ['vik_rope', 9, 9]] },
    { look: HOUSE, wall: HALL, things: [['vik_bench', 1, 4], ['vik_bench', 10, 4], ['vik_bench', 1, 9], ['vik_bench', 10, 10], ['vik_logs', 4, 5], ['vik_rope', 8, 5], ['vik_rope', 5, 10], ['vik_logs', 8, 9]] },
    { look: HOUSE, wall: [['vik_hanging', 2], ['vik_hanging', 10]], things: [['vik_post', 1, 4], ['vik_post', 5, 4], ['vik_post', 8, 4], ['vik_post', 12, 4], ['vik_bench', 2, 5], ['vik_mat', 9, 6], ['vik_logs', 1, 10], ['vik_rack', 10, 10], ['vik_rope', 4, 9]] },
    // Smoke house, wood store, feast fire, spinning corner.
    { look: HOUSE, wall: [['vik_torch', 3], ['vik_torch', 10]], things: [['vik_rack', 1, 4], ['vik_rack', 4, 4], ['vik_rack', 8, 4], ['vik_rack', 11, 4], ['vik_hearth', 1, 10], ['vik_logs', 9, 9], ['vik_rope', 12, 10]] },
    { look: HOUSE, wall: [['vik_furs', 3], ['vik_shields', 9]], things: [['vik_logs', 1, 4], ['vik_logs', 3, 4], ['vik_logs', 1, 5], ['vik_logs', 11, 4], ['vik_logs', 9, 5], ['vik_post', 5, 4], ['vik_rope', 2, 9], ['vik_logs', 4, 10], ['vik_logs', 10, 10]] },
    { look: HOUSE, wall: [['vik_furs', 1], ['vik_hanging', 3], ['vik_furs', 12]], things: [['vik_hearth', 9, 4], ['vik_bench', 2, 5], ['vik_rope', 12, 5], ['vik_bench', 9, 10], ['vik_mat', 1, 10], ['vik_logs', 1, 9], ['vik_rope', 5, 9]] },
    { look: HOUSE, wall: FURS, things: [['vik_loom', 1, 4], ['vik_rope', 3, 5], ['vik_rope', 5, 4], ['vik_bench', 9, 5], ['vik_post', 12, 4], ['vik_loom', 10, 10], ['vik_rope', 8, 9], ['vik_logs', 1, 10], ['vik_rack', 3, 9]] },
    // Jorvik market: baker and fishmonger, carter's yard, rope seller, fish lane.
    { look: MARKET, wall: SHOPS, things: [['vik_stall', 1, 4], ['vik_stall', 10, 4], ['vik_rope', 4, 5], ['vik_rack', 8, 5], ['vik_cart', 1, 10], ['vik_rope', 4, 9], ['vik_logs', 10, 9], ['vik_rope', 12, 10]] },
    { look: MARKET, wall: LANE, things: [['vik_cart', 1, 4], ['vik_cart', 4, 4], ['vik_logs', 9, 4], ['vik_logs', 11, 5], ['vik_puddle', 2, 10], ['vik_rope', 1, 9], ['vik_cart', 10, 10], ['vik_rope', 8, 9]] },
    { look: MARKET, wall: SHOPS, things: [['vik_stall', 2, 5], ['vik_rope', 1, 4], ['vik_rope', 5, 4], ['vik_rope', 9, 4], ['vik_rope', 10, 5], ['vik_rope', 12, 4], ['vik_worktop', 9, 9], ['vik_rope', 2, 9], ['vik_rope', 3, 10], ['vik_rope', 12, 10]] },
    { look: MARKET, wall: [['vik_door', 3], ['vik_door', 10]], things: [['vik_rack', 1, 4], ['vik_rack', 4, 4], ['vik_stall', 9, 4], ['vik_puddle', 9, 7], ['vik_rack', 1, 10], ['vik_rack', 3, 9], ['vik_rope', 9, 10], ['vik_rack', 11, 9]] },
    // Craft workshop, market cross, weaver's stall, back alley.
    { look: MARKET, wall: LANE, things: [['vik_worktop', 1, 4], ['vik_worktop', 10, 4], ['vik_rope', 4, 5], ['vik_logs', 8, 5], ['vik_worktop', 1, 10], ['vik_logs', 4, 9], ['vik_rope', 10, 9], ['vik_logs', 11, 10]] },
    { look: MARKET, wall: SHOPS, things: [['vik_post', 5, 4], ['vik_post', 8, 4], ['vik_stall', 1, 5], ['vik_stall', 10, 5], ['vik_stall', 1, 10], ['vik_stall', 10, 10], ['vik_rope', 5, 9], ['vik_rope', 8, 10], ['vik_rope', 4, 10]] },
    { look: MARKET, wall: [['vik_wool', 2], ['vik_wool', 4], ['vik_wool', 9], ['vik_wool', 11]], things: [['vik_loom', 1, 4], ['vik_stall', 9, 4], ['vik_rope', 4, 4], ['vik_rope', 12, 5], ['vik_rack', 1, 9], ['vik_puddle', 3, 10], ['vik_cart', 9, 10], ['vik_rope', 12, 9]] },
    { look: MARKET, wall: [['vik_door', 2], ['vik_wares', 9], ['vik_door', 12]], things: [['vik_logs', 1, 4], ['vik_logs', 3, 5], ['vik_rack', 9, 4], ['vik_rope', 11, 4], ['vik_rope', 12, 5], ['vik_puddle', 9, 10], ['vik_cart', 2, 9], ['vik_rope', 5, 10], ['vik_logs', 11, 10]] },
    // The boatyard: half built boat, oar maker, timber yard, fishing beach.
    { look: YARD, wall: SHORE, things: [['vik_boat', 2, 4], ['vik_rope', 1, 5], ['vik_worktop', 9, 4], ['vik_logs', 1, 10], ['vik_rope', 4, 9], ['vik_weed', 9, 10], ['vik_logs', 11, 9]] },
    { look: YARD, wall: [['vik_net', 1], ['vik_ship', 9]], things: [['vik_oars', 1, 4], ['vik_oars', 4, 4], ['vik_worktop', 10, 5], ['vik_rope', 8, 4], ['vik_logs', 2, 9], ['vik_rope', 5, 10], ['vik_oars', 9, 10], ['vik_rope', 12, 9]] },
    { look: YARD, wall: FLAGS, things: [['vik_logs', 1, 4], ['vik_logs', 3, 4], ['vik_logs', 2, 5], ['vik_logs', 9, 4], ['vik_logs', 11, 4], ['vik_worktop', 9, 9], ['vik_rope', 1, 9], ['vik_logs', 3, 10], ['vik_rope', 12, 10]] },
    { look: YARD, wall: [['vik_ship', 3], ['vik_net', 10]], things: [['vik_rack', 1, 4], ['vik_rack', 3, 5], ['vik_rack', 9, 4], ['vik_rope', 12, 4], ['vik_weed', 1, 10], ['vik_boat', 9, 10], ['vik_rope', 4, 9], ['vik_rope', 5, 10]] },
    // Two boats, rope walk, figurehead carver, tide line.
    { look: YARD, wall: FLAGS, things: [['vik_boat', 1, 4], ['vik_boat', 10, 4], ['vik_rope', 5, 4], ['vik_rope', 8, 5], ['vik_logs', 1, 10], ['vik_rope', 3, 9], ['vik_logs', 9, 9], ['vik_rack', 11, 10]] },
    { look: YARD, wall: [['vik_net', 1], ['vik_banner', 4], ['vik_net', 10]], things: [['vik_rope', 1, 4], ['vik_rope', 3, 4], ['vik_rope', 5, 4], ['vik_rope', 8, 4], ['vik_rope', 10, 4], ['vik_rope', 12, 4], ['vik_boat', 1, 9], ['vik_oars', 10, 10], ['vik_rope', 5, 10], ['vik_rope', 8, 9]] },
    { look: YARD, wall: SHORE, things: [['vik_post', 2, 4], ['vik_post', 4, 4], ['vik_worktop', 9, 4], ['vik_post', 12, 4], ['vik_logs', 1, 5], ['vik_logs', 9, 9], ['vik_rope', 12, 10], ['vik_logs', 3, 10], ['vik_rope', 1, 9]] },
    { look: YARD, wall: [['vik_banner', 2], ['vik_ship', 9]], things: [['vik_weed', 1, 5], ['vik_rack', 3, 4], ['vik_rope', 5, 5], ['vik_boat', 9, 5], ['vik_weed', 9, 10], ['vik_rope', 12, 4], ['vik_oars', 1, 10], ['vik_logs', 3, 9], ['vik_rack', 11, 9]] },
  ],
};
