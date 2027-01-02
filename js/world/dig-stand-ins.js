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
  // Ancient Egypt
  egy_sphinx: ['rom_statue', 64], egy_sphinx_yawn: ['rom_statue', 64],
  egy_scarab: ['vic_soot'], egy_snake: ['vik_herring'], egy_mummy: ['tud_gauntlet'],
  egy_basket: ['tud_sack'], egy_basket_broken: ['tud_sack_broken'],
  egy_jars: ['rom_pot'], egy_jars_broken: ['rom_pot_broken'],
  egy_block: ['rom_rubble'], egy_block_broken: ['rom_rubble_broken'],
  egy_coffin: ['vik_post'], egy_obelisk: ['rom_column'], egy_palm: ['rom_tree'], egy_jackal: ['rom_brazier'],
  egy_throne: ['tud_throne'], egy_table: ['sax_table'], egy_boat: ['vik_boat'],
  egy_relic_scarab: ['rom_relic_brooch'], egy_relic_papyrus: ['tud_scroll', 24], egy_relic_canopic: ['rom_relic_amphora'],
  egy_relic_tablet: ['rom_relic_tablet'], egy_relic_cat: ['vik_relic_king'], egy_relic_ankh: ['vik_relic_hammer'],
  egy_relic_collar: ['vik_relic_beads'], egy_relic_senet: ['rom_relic_dice'], egy_relic_palette: ['tud_relic_quill'],
  egy_relic_shabti: ['rom_relic_doll'], egy_relic_sistrum: ['tud_relic_bell'], egy_relic_kohl: ['sax_relic_bucket'],
  egy_relic_headrest: ['sax_relic_whorl'], egy_relic_boat: ['vik_boat', 24], egy_relic_goldmask: ['rom_relic_helmet'],
  // Stone Age (its standing stones, boulder, runaway pot and boss are drawn in dig-stone-age.js)
  stn_goat: ['vik_ram'],
  stn_basket: ['tud_sack'], stn_basket_broken: ['tud_sack_broken'],
  stn_pots: ['rom_pot'], stn_pots_broken: ['rom_pot_broken'],
  stn_logs: ['vik_logs'], stn_logs_broken: ['vik_logs_broken'],
  stn_hearth: ['rom_brazier'], stn_rack: ['vik_loom'], stn_dresser: ['sax_desk'], stn_boat: ['vik_boat'],
  stn_bench: ['sax_table'], stn_tree: ['rom_tree'],
  stn_relic_axe: ['vik_relic_axe'], stn_relic_groovedpot: ['rom_relic_amphora'], stn_relic_ball: ['tud_relic_pomander'],
  stn_relic_pick: ['vik_relic_hammer'], stn_relic_beads: ['vik_relic_beads'], stn_relic_arrowhead: ['rom_relic_bulla'],
  stn_relic_quern: ['sax_relic_whorl'], stn_relic_sickle: ['rom_relic_strigil'], stn_relic_pin: ['vik_relic_pin'],
  stn_relic_drum: ['sax_relic_casket'], stn_relic_bow: ['tud_relic_longbow'], stn_relic_boat: ['vik_boat', 24],
  stn_relic_dresser: ['sax_desk', 24], stn_relic_plank: ['vik_oar', 24], stn_relic_scraper: ['vik_relic_stone'],
  // Ice Age (everything made of snow or ice, the flint, mammoth, tent, tusks and bear are drawn in dig-ice-age.js)
  ice_fire: ['rom_brazier'], ice_rack: ['vik_loom'], ice_slab: ['vik_worktop'],
  ice_relic_tusk: ['vik_relic_horn'], ice_relic_handaxe: ['vik_relic_stone'], ice_relic_painting: ['rom_relic_mosaic'],
  ice_relic_needle: ['vik_relic_pin'], ice_relic_flute: ['sax_relic_candle'], ice_relic_harpoon: ['vik_relic_key'],
  ice_relic_thrower: ['tud_relic_longbow'], ice_relic_lionman: ['vik_relic_king'], ice_relic_horse: ['tud_relic_chess'],
  ice_relic_ochre: ['rom_relic_bowl'], ice_relic_shells: ['vik_relic_beads'], ice_relic_rhino: ['vik_relic_skate'],
  ice_relic_antler: ['rom_relic_comb'], ice_relic_tooth: ['rom_relic_bulla'], ice_relic_flints: ['sax_relic_whorl'],
  // Dinosaurs (the ferns, fossils, nest, bones, enemies and T. rex are drawn in dig-dinosaurs.js)
  din_logs: ['vik_logs'], din_logs_broken: ['vik_logs_broken'],
  dino_relic_ammonite: ['sax_relic_whorl'], dino_relic_rextooth: ['rom_relic_bulla'], dino_relic_egg: ['rom_relic_lamp'],
  dino_relic_amber: ['tud_relic_pomander'], dino_relic_poo: ['vik_relic_stone'], dino_relic_thumb: ['vik_relic_pin'],
  dino_relic_horn: ['vik_relic_horn'], dino_relic_plate: ['tud_relic_plate'], dino_relic_claw: ['rom_relic_strigil'],
  dino_relic_club: ['vik_relic_hammer'], dino_relic_ichthyo: ['rom_relic_mosaic'], dino_relic_paddle: ['vik_oar', 24],
  dino_relic_wing: ['rom_relic_comb'], dino_relic_footprint: ['rom_relic_tablet'], dino_relic_thigh: ['vik_relic_skate'],
};

export function standIns(props) {
  return Object.fromEntries(Object.entries(BORROWED).map(([name, [from, wide]]) => {
    const p = props[from];
    const k = wide ? wide / p.w : 1;
    return [name, { ...p, w: p.w * k, h: p.h * k }];
  }));
}
