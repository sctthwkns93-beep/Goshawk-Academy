// Pictures borrowed from finished eras of the Time Machine, so a new era can be played before Scott has drawn
// its own (2 Jan 2027). Each new name has the size and the foot of the piece it borrows.
// WHEN THE REAL PICTURES ARRIVE: bake them with the same names (see tools/bake-saxons.py) and spread that era's
// props after these in js/world/dig.js. A real picture then takes over from its stand-in, piece by piece.
// [borrowed from, how wide it should be in game pixels (left out: its own size)]
const BORROWED = {
  // Ancient Greece
  grk_horse: ['vik_prow', 72],
  grk_olive: ['tud_cabbage'], grk_octopus: ['vic_ink'], grk_owl: ['vik_puffin'],
  grk_grapes: ['tud_sack'], grk_grapes_broken: ['tud_sack_broken'],
  grk_pots: ['rom_pot'], grk_pots_broken: ['rom_pot_broken'],
  grk_rubble: ['rom_rubble'], grk_rubble_broken: ['rom_rubble_broken'],
  grk_stall: ['vik_stall'], grk_loom: ['vik_loom'], grk_column: ['rom_column'], grk_tree: ['rom_tree'],
  grk_altar: ['rom_brazier'], grk_bench: ['vik_bench'], grk_costumes: ['sax_desk'],
  grk_relic_vase: ['rom_relic_amphora'], grk_relic_wreath: ['vik_relic_ring'], grk_relic_discus: ['tud_relic_plate'],
  grk_relic_helmet: ['rom_relic_helmet'], grk_relic_mask: ['rom_statue', 20], grk_relic_coin: ['rom_relic_coin'],
  grk_relic_shard: ['rom_relic_mosaic'], grk_relic_clock: ['tud_relic_sandglass'], grk_relic_flask: ['rom_relic_lamp'],
  grk_relic_pipes: ['vik_relic_horn'], grk_relic_knucklebones: ['rom_relic_dice'], grk_relic_ship: ['vik_boat', 24],
  grk_relic_column: ['rom_column', 9], grk_relic_mirror: ['tud_relic_astrolabe'], grk_relic_doll: ['rom_relic_doll'],
};

export function standIns(props) {
  return Object.fromEntries(Object.entries(BORROWED).map(([name, [from, wide]]) => {
    const p = props[from];
    const k = wide ? wide / p.w : 1;
    return [name, { ...p, w: p.w * k, h: p.h * k }];
  }));
}
