// The Anglo-Saxon level of the Time Machine: its room designs (see dig-rooms.js for how to read them).
// 24 dig rooms: 8 in the village, 8 in the monastery and 8 in the mead hall.
const VILLAGE = { floor: 'sax_grass', wall: 'sax_fields' };
const MONKS = { floor: 'sax_slabs', wall: 'sax_stone' };
const HALL = { floor: 'sax_planks', wall: 'sax_gilded' };
const MARSH = { floor: 'sax_marsh', wall: 'sax_dusk' };
const ORCHARD = [['sax_tree', 1], ['sax_tree', 4], ['sax_tree', 10]];
const WASHDAY = [['sax_washing', 2], ['sax_tree', 10]];
const GLASS = [['sax_window', 2], ['sax_window', 4], ['sax_window', 9], ['sax_window', 11]];
const CLOISTER = [['sax_arch', 2], ['sax_niche', 5], ['sax_niche', 8], ['sax_arch', 10]];
const CHAPEL = [['sax_niche', 1], ['sax_window', 3], ['sax_window', 10], ['sax_niche', 12]];
const FEAST = [['sax_torch', 1], ['sax_hanging', 3], ['sax_hanging', 9], ['sax_torch', 12]];
const HEOROT = [['sax_shield', 1], ['sax_antlers', 3], ['sax_antlers', 9], ['sax_shield', 12]];
const GUARD = [['sax_shield', 2], ['sax_torch', 4], ['sax_torch', 9], ['sax_shield', 11]];

export const SAXONS = {
  name: 'Anglo-Saxon times',
  foes: ['piglet', 'hive', 'book'],
  // In the start room the top left corner is kept for the way home.
  start: [
    { look: VILLAGE, wall: [['sax_tree', 10]], things: [['sax_well', 11, 4], ['sax_fence', 1, 10], ['sax_sheaf', 4, 10], ['sax_sheaf', 12, 9], ['sax_churn', 9, 10], ['sax_flowers', 9, 9]] },
  ],
  chest: [
    { look: VILLAGE, wall: ORCHARD, things: [['rom_chest', 9, 5], ['sax_cart', 1, 4], ['sax_sheaf', 4, 4], ['sax_fence', 1, 10], ['sax_sheaf', 11, 10], ['sax_flowers', 9, 10]] },
    { look: MONKS, wall: GLASS, things: [['rom_chest', 9, 5], ['sax_shelf', 1, 4], ['sax_churn', 1, 10], ['sax_churn', 2, 10], ['sax_sunbeam', 9, 10], ['sax_cross', 11, 4]] },
    { look: HALL, wall: HEOROT, things: [['rom_chest', 9, 5], ['sax_throne', 2, 4], ['sax_table', 1, 10], ['sax_churn', 12, 10], ['sax_sheaf', 11, 10]] },
  ],
  // Grendel's marsh: the ground is kept clear for the fight.
  boss: [
    { look: MARSH, wall: [['sax_reeds', 1], ['sax_reeds', 4], ['sax_moon', 9], ['sax_reeds', 12]], things: [] },
  ],
  designs: [
    // The village: green, harvest, farmyard, orchard.
    { look: VILLAGE, wall: [['sax_tree', 10]], things: [['sax_house', 1, 4], ['sax_well', 9, 4], ['sax_sheaf', 12, 5], ['sax_fence', 1, 10], ['sax_sheaf', 3, 10], ['sax_flowers', 9, 10], ['sax_churn', 12, 9]] },
    { look: VILLAGE, wall: ORCHARD, things: [['sax_cart', 2, 4], ['sax_sheaf', 1, 5], ['sax_sheaf', 4, 5], ['sax_sheaf', 9, 4], ['sax_sheaf', 11, 4], ['sax_sheaf', 10, 5], ['sax_cart', 10, 10], ['sax_sheaf', 2, 9], ['sax_sheaf', 4, 10], ['sax_sheaf', 9, 9]] },
    { look: VILLAGE, wall: WASHDAY, things: [['sax_fence', 1, 4], ['sax_fence', 3, 4], ['sax_mud', 2, 6], ['sax_churn', 9, 4], ['sax_churn', 11, 5], ['sax_fence', 9, 9], ['sax_mud', 10, 10], ['sax_fence', 1, 10], ['sax_sheaf', 4, 9]] },
    { look: VILLAGE, wall: ORCHARD, things: [['sax_well', 2, 4], ['sax_flowers', 4, 5], ['sax_fence', 9, 4], ['sax_fence', 11, 4], ['sax_cart', 1, 10], ['sax_sheaf', 4, 9], ['sax_flowers', 9, 10], ['sax_churn', 12, 10]] },
    // Dairy, two carts, pig pen, end house.
    { look: VILLAGE, wall: [['sax_washing', 9]], things: [['sax_house', 1, 4], ['sax_churn', 5, 5], ['sax_churn', 9, 4], ['sax_churn', 12, 4], ['sax_churn', 11, 5], ['sax_flowers', 1, 10], ['sax_fence', 3, 9], ['sax_churn', 9, 10], ['sax_fence', 11, 10]] },
    { look: VILLAGE, wall: [['sax_tree', 3], ['sax_tree', 9]], things: [['sax_cart', 1, 4], ['sax_cart', 4, 5], ['sax_cart', 10, 4], ['sax_sheaf', 8, 5], ['sax_fence', 1, 9], ['sax_sheaf', 4, 10], ['sax_mud', 9, 10], ['sax_sheaf', 12, 9]] },
    { look: VILLAGE, wall: WASHDAY, things: [['sax_churn', 1, 4], ['sax_flowers', 3, 5], ['sax_sheaf', 5, 4], ['sax_well', 10, 4], ['sax_fence', 1, 9], ['sax_fence', 3, 9], ['sax_mud', 2, 10], ['sax_fence', 9, 9], ['sax_sheaf', 11, 10], ['sax_churn', 12, 10]] },
    { look: VILLAGE, wall: [['sax_washing', 3]], things: [['sax_house', 9, 4], ['sax_fence', 1, 4], ['sax_sheaf', 4, 5], ['sax_sheaf', 8, 5], ['sax_flowers', 2, 10], ['sax_sheaf', 1, 9], ['sax_cart', 10, 10], ['sax_churn', 5, 10]] },
    // The monastery: writing room, library, chapel, kitchen.
    { look: MONKS, wall: GLASS, things: [['sax_desk', 1, 4], ['sax_desk', 4, 4], ['sax_desk', 9, 4], ['sax_shelf', 1, 10], ['sax_sunbeam', 9, 9], ['sax_churn', 12, 5], ['sax_fence', 11, 10], ['sax_churn', 5, 9]] },
    { look: MONKS, wall: CHAPEL, things: [['sax_shelf', 1, 4], ['sax_shelf', 9, 4], ['sax_churn', 4, 5], ['sax_shelf', 1, 9], ['sax_shelf', 10, 9], ['sax_churn', 12, 5], ['sax_sheaf', 5, 10], ['sax_sheaf', 8, 10]] },
    { look: MONKS, wall: CHAPEL, things: [['sax_cross', 2, 4], ['sax_cross', 11, 4], ['sax_sunbeam', 4, 5], ['sax_sunbeam', 8, 5], ['sax_fence', 1, 9], ['sax_sheaf', 4, 10], ['sax_fence', 11, 9], ['sax_churn', 9, 10]] },
    { look: MONKS, wall: CLOISTER, things: [['sax_churn', 1, 4], ['sax_churn', 4, 4], ['sax_churn', 5, 5], ['sax_table', 9, 5], ['sax_sheaf', 12, 4], ['sax_sheaf', 1, 10], ['sax_sheaf', 2, 9], ['sax_table', 9, 10], ['sax_churn', 12, 10]] },
    // Cloister, the herb garden store, Eadfrith's corner, the long table.
    { look: MONKS, wall: CLOISTER, things: [['sax_cross', 2, 4], ['sax_cross', 11, 4], ['sax_fence', 4, 5], ['sax_fence', 8, 5], ['sax_cross', 2, 10], ['sax_cross', 11, 10], ['sax_sheaf', 4, 9], ['sax_sheaf', 9, 9]] },
    { look: MONKS, wall: [['sax_niche', 2], ['sax_arch', 9], ['sax_niche', 12]], things: [['sax_sheaf', 1, 4], ['sax_sheaf', 2, 4], ['sax_sheaf', 3, 5], ['sax_cart', 4, 4], ['sax_churn', 12, 4], ['sax_fence', 1, 10], ['sax_fence', 3, 10], ['sax_shelf', 9, 10], ['sax_sheaf', 12, 10]] },
    { look: MONKS, wall: [['sax_window', 3], ['sax_window', 9], ['sax_window', 11]], things: [['sax_desk', 2, 5], ['sax_churn', 1, 4], ['sax_shelf', 9, 4], ['sax_sunbeam', 2, 9], ['sax_churn', 1, 10], ['sax_desk', 9, 10], ['sax_fence', 11, 10], ['sax_sheaf', 5, 10]] },
    { look: MONKS, wall: GLASS, things: [['sax_table', 1, 4], ['sax_table', 9, 4], ['sax_churn', 5, 5], ['sax_churn', 12, 5], ['sax_table', 2, 10], ['sax_sunbeam', 9, 10], ['sax_sheaf', 1, 10], ['sax_fence', 11, 9]] },
    // The mead hall: king's seat, feast, shield hall, stores.
    { look: HALL, wall: HEOROT, things: [['sax_throne', 2, 4], ['sax_churn', 1, 5], ['sax_churn', 4, 5], ['sax_table', 9, 4], ['sax_carpet', 1, 9], ['sax_table', 9, 10], ['sax_sheaf', 12, 10], ['sax_churn', 5, 10]] },
    { look: HALL, wall: FEAST, things: [['sax_table', 1, 4], ['sax_table', 10, 4], ['sax_table', 1, 9], ['sax_table', 10, 9], ['sax_churn', 5, 5], ['sax_churn', 8, 5], ['sax_sheaf', 5, 10], ['sax_churn', 8, 10], ['sax_sheaf', 1, 10]] },
    { look: HALL, wall: GUARD, things: [['sax_fence', 1, 4], ['sax_fence', 4, 5], ['sax_throne', 9, 4], ['sax_churn', 12, 4], ['sax_table', 1, 10], ['sax_carpet', 9, 10], ['sax_churn', 5, 9], ['sax_sheaf', 12, 9]] },
    { look: HALL, wall: GUARD, things: [['sax_churn', 1, 4], ['sax_churn', 2, 4], ['sax_churn', 1, 5], ['sax_sheaf', 4, 4], ['sax_sheaf', 5, 4], ['sax_fence', 9, 5], ['sax_churn', 12, 4], ['sax_churn', 1, 10], ['sax_sheaf', 3, 10], ['sax_table', 9, 10], ['sax_churn', 12, 10]] },
    // Two seats, harp corner, hangings, late supper.
    { look: HALL, wall: FEAST, things: [['sax_throne', 1, 4], ['sax_throne', 11, 4], ['sax_churn', 4, 4], ['sax_churn', 9, 4], ['sax_carpet', 2, 9], ['sax_sheaf', 1, 10], ['sax_table', 9, 10], ['sax_sheaf', 12, 10]] },
    { look: HALL, wall: [['sax_antlers', 2], ['sax_hanging', 9], ['sax_torch', 12]], things: [['sax_table', 2, 5], ['sax_sheaf', 1, 4], ['sax_churn', 9, 5], ['sax_fence', 11, 4], ['sax_churn', 1, 10], ['sax_fence', 3, 9], ['sax_carpet', 9, 9], ['sax_churn', 12, 10]] },
    { look: HALL, wall: [['sax_hanging', 1], ['sax_hanging', 4], ['sax_hanging', 8], ['sax_hanging', 11]], things: [['sax_churn', 1, 4], ['sax_churn', 5, 4], ['sax_table', 9, 5], ['sax_carpet', 1, 10], ['sax_sheaf', 5, 9], ['sax_table', 9, 10], ['sax_churn', 12, 10], ['sax_sheaf', 12, 4]] },
    { look: HALL, wall: HEOROT, things: [['sax_table', 2, 4], ['sax_churn', 1, 5], ['sax_table', 9, 5], ['sax_sheaf', 12, 4], ['sax_table', 1, 10], ['sax_fence', 4, 9], ['sax_throne', 11, 10], ['sax_churn', 9, 9]] },
  ],
};
