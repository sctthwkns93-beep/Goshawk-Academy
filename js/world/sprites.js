// Pixel art for the school world. Every picture is looked up by NAME, so a new
// art pack only needs this file changing (plus the image files), not the maps.
// Pack: LimeZu Modern Interiors, full version (16 x 16 tiles). Credit: limezu.itch.io
// Only the pieces we use are cut out of the pack and packed into small sheets in
// img/world/limezu/ by tools/bake-world-art.py, which also writes atlas.js (where
// each named piece sits). The full pack itself is never put in the repo.

import { FLOOR_AT, WALL_AT, PROP_AT } from './atlas.js';
// Read as a namespace so an older cached atlas.js without SHEET_FILES still loads.
import * as ATLAS from './atlas.js';
import { DRAWN } from './drawn.js';
import { GARDEN_BEHAVIOUR } from './garden-art.js';
import { NPC_SHEET } from './npc-art.js';
import { DIG_PROPS, DIG_FLOORS, DIG_WALLS } from './dig.js';
import { AMAZON_PROPS } from './amazon.js';
import { SAHARA_PROPS } from './sahara.js';

export const TILE = 16;

const BASE = 'img/world/limezu/';

export const SHEETS = {
  // The sheet files named in atlas.js, so the art always matches the positions (a cached old
  // atlas.js with a new sheet once drew lab pieces in place of the atrium pond).
  room: BASE + ((ATLAS.SHEET_FILES && ATLAS.SHEET_FILES.room) || 'room.png'),
  props: BASE + ((ATLAS.SHEET_FILES && ATLAS.SHEET_FILES.props) || 'props.png'),
  run: BASE + 'walker-run.png',
  idle: BASE + 'walker-idle.png',
  // Classmates and the school cat (see npcs.js).
  npcs: BASE + NPC_SHEET,
  // The portal in the hall floor, from Scott's pictures (made small by tools/bake-portal.py).
  portal: 'img/world/portal.png',
  portalClosed: 'img/world/portal-closed.png',
  geographyClosed: 'img/world/geography-closed.png',
  // The golden goshawk, from Scott's Gemini picture (cut out at one pixel per block, 94 x 95).
  statue: 'img/world/goshawk-statue.png',
  // The house points jar at every fill level (tools/bake-jar.py).
  jar: 'img/world/house-jar.png',
  rug: 'img/world/hall-rug.png',
  // The hall's grand staircase, from Scott's Gemini picture (tools/bake-stairs.py), and the crest above it.
  grandStairs: 'img/world/grand-stairs.png',
  crest: 'img/brand/crest.png',
  planters: 'img/world/planters.png',
  // Pot plants from Scott's Gemini pictures (tools/bake-plants.py).
  plants: 'img/world/plants.png',
  // The hall pond, from Scott's Gemini picture (tools/bake-pond.py).
  pond: 'img/world/pond.png',
  // The fishing rod, chair and bait bucket, from Scott's Gemini picture (tools/bake-fishing-spot.py).
  spot: 'img/world/fishing-spot.png',
  // The hall's side-on sofas, from Scott's Gemini picture (tools/bake-sofa.py).
  sofas: 'img/world/sofas.png',
  // The reception desk, from Scott's Gemini picture (tools/bake-desk.py).
  desk: 'img/world/reception-desk.png',
  // The classroom desks with their chairs, from Scott's Gemini picture (tools/bake-school-desks.py).
  schoolDesks: 'img/world/school-desks.png',
  // The smaller plants and flowers, from Scott's Gemini pictures (tools/bake-greenery.py).
  greenery: 'img/world/greenery.png',
  // The school locker, from Scott's Gemini picture (tools/bake-locker.py).
  locker: 'img/world/locker.png',
  // The entrance doors, floor lamp and wall lantern, from Scott's Gemini picture (tools/bake-doors-lamps.py).
  doorsLamps: 'img/world/doors-lamps.png',
  // The bosses' golden feather and the golden hourglass, from Scott's Gemini pictures (tools/bake-weapon.py,
  // with the word whole).
  goldFeather: 'img/world/gold-feather.png',
  goldHourglass: 'img/world/gold-hourglass.png',
  goldCompass: 'img/world/gold-compass.png',
};

// Floors: a block of tiles on the room sheet, repeated across the room.
// col and row count in tiles; w and h are the size of the repeating block.
// sheet: the picture they are on, when it is not the room sheet.
export const FLOORS = { ...FLOOR_AT, ...DIG_FLOORS };

// Walls: two tiles tall (top row, bottom row). The middle column repeats cleanly.
export const WALLS = { ...WALL_AT, ...DIG_WALLS };

// How each prop behaves. block: how many tiles wide and tall the prop stops the
// goshawk walking, counted from its bottom left tile (0 means it does not block,
// for example a rug or a picture on the wall). layer 'floor' is drawn under
// everything, 'wall' on the wall. Where it sits on the sheet comes from atlas.js.
const BEHAVIOUR = {
  plant: { block: [1, 1], sway: 0.62 },
  plant_small: { block: [1, 1], sway: 0.6 },
  palm: { block: [1, 1], sway: 0.62 },
  globe: { block: [1, 1] },
  bookcase: { block: [2, 1] },
  sofa_red: { block: [3, 1] },
  sofa_purple: { block: [2, 1] },
  coffee_table: { block: [2, 1] },
  rug_red: { block: [0, 0], layer: 'floor' },
  rug_blue: { block: [0, 0], layer: 'floor' },
  rug_gold: { block: [0, 0], layer: 'floor' },
  window: { block: [0, 0], layer: 'wall' },
  window_tall: { block: [0, 0], layer: 'wall' },
  chalkboard: { block: [0, 0], layer: 'wall' },
  chart: { block: [0, 0], layer: 'wall' },
  door: { block: [0, 0], layer: 'wall' },
  arch_cream: { block: [0, 0], layer: 'wall' },
  glass_doors: { block: [0, 0], layer: 'wall' },
  desk_row: { block: [4, 1] },
  pillar: { block: [1, 1] },
  hedge: { block: [4, 2], sway: 0.62 },
  flower_bed: { block: [4, 2], sway: 0.65 },
  flower_bed_pink: { block: [4, 2], sway: 0.65 },
  tree_pot: { block: [1, 1], sway: 0.62 },
  tree_pot_big: { block: [1, 1], sway: 0.66 },
  palm_big: { block: [1, 1], sway: 0.6 },
  sofa_grey: { block: [3, 1] },
  sofa_grey_l: { block: [1, 2] },
  sofa_grey_r: { block: [1, 2] },
  bench: { block: [2, 1] },
  arcade_front_a: { block: [1, 1] },
  arcade_front_b: { block: [1, 1] },
  arcade_side_r1: { block: [2, 1] },
  arcade_side_l1: { block: [2, 1] },
  arcade_side_r2: { block: [2, 1] },
  arcade_side_r3: { block: [2, 1] },
  pond: { block: [14, 6], layer: 'floor' },
  lily: { block: [0, 0], layer: 'floor' },
  lily_flower: { block: [0, 0], layer: 'floor' },
  // Maths classroom, from the pack.
  desk_a: { block: [2, 1] },
  desk_b: { block: [1, 1] },
  desk_c: { block: [2, 1] },
  chair_back: { block: [1, 1] },
  desk_apple: { block: [1, 1] },
  desk_paper: { block: [1, 1] },
  desk_ink: { block: [1, 1] },
  teacher_desk: { block: [2, 1] },
  green_desk: { block: [2, 1] },
  board_wall: { block: [0, 0], layer: 'wall' },
  board_easel: { block: [2, 1] },
  poster_numbers: { block: [0, 0], layer: 'wall' },
  cork_board: { block: [0, 0], layer: 'wall' },
  locker: { block: [1, 1] },
  shelf_a: { block: [2, 1] },
  shelf_b: { block: [2, 1] },
  computer: { block: [2, 1] },
  computer_row: { block: [4, 1] },
  bunting_a: { block: [0, 0], layer: 'wall' },
  bunting_b: { block: [0, 0], layer: 'wall' },
  frame_a: { block: [0, 0], layer: 'wall' },
  frame_b: { block: [0, 0], layer: 'wall' },
  frame_c: { block: [0, 0], layer: 'wall' },
  frame_d: { block: [0, 0], layer: 'wall' },
  // Science lab, from the pack.
  skeleton: { block: [1, 1] },
  fossil_case: { block: [2, 1] },
  fossil_case_wide: { block: [3, 1] },
  dino_fossil: { block: [4, 2] },
  frame_butterfly: { block: [0, 0], layer: 'wall' },
  frame_beetle: { block: [0, 0], layer: 'wall' },
  potions: { block: [2, 1] },
  lab_desk: { block: [3, 1] },
  lab_desk_b: { block: [3, 1] },
  lab_bottles: { block: [2, 1] },
  lab_screen: { block: [0, 0], layer: 'wall' },
  pot_plant_a: { block: [1, 1] },
  pot_plant_b: { block: [1, 1] },
  pot_plant_c: { block: [1, 1] },
  pot_sunflower: { block: [1, 1] },
  pot_pink: { block: [1, 1] },
  pot_red: { block: [1, 1] },
  pot_blue: { block: [1, 1] },
  pot_purple: { block: [1, 1] },
  hang_plant: { block: [1, 1] },
  reception_desk: { block: [4, 2] },
  plant_shelf: { block: [2, 1] },
  palm_small: { block: [1, 1] },
  // The fish tank's eight frames and the frog's six (only frame 0 shows until the
  // animations are added).
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [`fish_tank_${i}`, { block: [2, 1] }])),
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`frog_${i}`, { block: [1, 1] }])),
  // English library, from the pack.
  library_s: { block: [3, 1] },
  library_m: { block: [4, 1] },
  library_l: { block: [5, 1] },
  library_low: { block: [2, 1] },
  book_stand: { block: [1, 1] },
  book_pile: { block: [1, 1] },
  books_loose: { block: [0, 0], layer: 'floor' },
  // The fishing spot: things to walk past, never blocking.
  fishing_chair: { block: [0, 0] },
  fishing_bucket: { block: [0, 0] },
  fishing_rod: { block: [0, 0] },
  // The bathroom.
  bath_locker_blue: { block: [1, 1] },
  bath_locker_blue2: { block: [1, 1] },
  bath_locker_white: { block: [1, 1] },
  bath_vanity: { block: [2, 1] },
  bath_mirror_gold: { block: [0, 0], layer: 'wall' },
  clothes_rail: { block: [2, 1] },
  rug_white: { block: [0, 0], layer: 'floor' },
  rug_mat: { block: [0, 0], layer: 'floor' },
  // The dorm (app/dorm-design.md). The bed and bedside drawers are fixed; the rest are decoration
  // shop pieces (Part D). A table lamp sits on top of the desk or drawers (sort draws it after them).
  dorm_bed: { block: [2, 3] },
  dorm_nightstand: { block: [1, 1] },
  dorm_stairs: { block: [0, 0], layer: 'floor' },
  dorm_rail_5: { block: [0, 0] },
  dorm_rail_7: { block: [0, 0] },
  dorm_desk: { block: [2, 1] },
  dorm_lamp_table: { block: [0, 0], sort: 4 },
  dorm_lamp_floor: { block: [1, 1] },
  dorm_shelf: { block: [2, 1] },
  dorm_frame_a: { block: [0, 0], layer: 'wall' },
  dorm_frame_b: { block: [0, 0], layer: 'wall' },
};

// How each code drawn prop (drawn.js) behaves, same meaning as BEHAVIOUR.
const DRAWN_BEHAVIOUR = {
  ...GARDEN_BEHAVIOUR, // js/world/garden-art.js
  // The landing upstairs (js/world/landing-art.js).
  landing_carpet_l: { block: [0, 0], layer: 'floor' },
  landing_carpet_r: { block: [0, 0], layer: 'floor' },
  landing_steps: { block: [0, 0], layer: 'floor' },
  landing_rail_side: { block: [5, 1] },
  landing_rail_mid: { block: [10, 1] },
  door_wood: { block: [0, 0], layer: 'wall' },
  bench_side_r: { block: [1, 2] },
  bench_side_l: { block: [1, 2] },
  desk_top: { block: [0, 0] },
  big_board: { block: [0, 0], layer: 'wall' },
  maths_board: { block: [0, 0], layer: 'wall' },
  poster_times: { block: [0, 0], layer: 'wall' },
  clock_wall: { block: [0, 0], layer: 'wall' },
  st_number: { block: [0, 0], layer: 'wall' },
  st_fractions: { block: [0, 0], layer: 'wall' },
  st_addsub: { block: [2, 1] },
  st_muldiv: { block: [2, 1] },
  st_measure: { block: [2, 1] },
  st_shape: { block: [2, 1] },
  machine_tables: { block: [2, 1] },
  // The hall party. The flags hang overhead, in front of everyone.
  balloons_a0: { block: [1, 1] }, balloons_a1: { block: [1, 1] }, balloons_b0: { block: [1, 1] }, balloons_b1: { block: [1, 1] },
  party_flags: { block: [0, 0], sort: 9999 },
  party_table: { block: [3, 1] },
  // The arcade machine in each room (js/world/drawn.js).
  arcade_maths: { block: [2, 1] },
  arcade_english: { block: [2, 1] },
  arcade_science: { block: [2, 1] },
  arcade_hall: { block: [2, 1] },
  cubes: { block: [1, 1] },
  abacus: { block: [2, 1] },
  coat_rack: { block: [1, 1] },
  rug_numbers: { block: [0, 0], layer: 'floor' },
  window_side: { block: [0, 0], layer: 'wall' },
  sign_games: { block: [1, 1] },
  owl_teacher: { block: [1, 1] },
  work_board: { block: [0, 0], layer: 'wall' },
  science_board: { block: [0, 0], layer: 'wall' },
  dr_axel: { block: [1, 1] },
  volcano: { block: [2, 1] },
  magnet_table: { block: [2, 1] },
  telescope: { block: [2, 1] },
  plant_machine: { block: [2, 1] },
  window_side_r: { block: [0, 0], layer: 'wall' },
  glass_wall: { block: [1, 1] },
  cactus: { block: [1, 1] },
  flytrap: { block: [1, 1] },
  mushroom: { block: [1, 1] },
  pitcher_plant: { block: [1, 1] },
  // the English library.
  english_board: { block: [0, 0], layer: 'wall' },
  mr_inkwell: { block: [2, 1] },
  typewriter: { block: [2, 1] },
  letter_wall: { block: [0, 0], layer: 'wall' },
  window_big: { block: [0, 0], layer: 'wall' },
  beanbag_red: { block: [2, 1] },
  beanbag_yellow: { block: [2, 1] },
  beanbag_teal: { block: [2, 1] },
  beanbag_teal_plain: { block: [2, 1] },
  rug_rainbow: { block: [0, 0], layer: 'floor' },
  // The atrium.
  water_cooler: { block: [1, 1] },
  // Phase F: things that appear as the child masters units.
  banner: { block: [0, 0], layer: 'wall' },
  flower_tub: { block: [1, 1] },
  // Lost property: small, nothing blocks walking.
  lost_lunchbox: { block: [0, 0] },
  lost_bottle: { block: [0, 0] },
  lost_book: { block: [0, 0] },
  lost_ball: { block: [0, 0] },
  lost_pencils: { block: [0, 0] },
  // Lamps: light is where the glow is centred (x, y from the top left) and its radius, in pixels. soft: weaker than usual (1).
  lamp_floor: { block: [1, 1], light: { x: 5, y: 6, r: 38 } },
  lamp_wall: { block: [0, 0], layer: 'wall', light: { x: 5, y: 8, r: 30 } },
  notice_board: { block: [0, 0], layer: 'wall' },
  // The trophy room.
  // Each case lights up from inside in the evening (rooms with daylight).
  trophy_case: { block: [4, 2], light: { x: 32, y: 9, r: 30 } },
  // The alcove glows in the evening, like the cases.
  album_cabinet: { block: [4, 1], light: { x: 32, y: 28, r: 34 } },
  album_lamp: { block: [0, 0] },
  streak_flame_pic: { block: [0, 0], layer: 'wall' },
  // window: where the picture goes inside a frame (x, y, w, h), for a child's own (js/content/world/frames.js).
  art_frame: { block: [0, 0], layer: 'wall', window: [4, 4, 14, 10] },
  photo_frame: { block: [0, 0], layer: 'wall', window: [3, 3, 8, 10] },
  photo_frame_2: { block: [0, 0], layer: 'wall', window: [3, 3, 8, 10] },
  streak_lamp: { block: [1, 1], light: { x: 6, y: 6, r: 44 } },
  streak_rug: { block: [0, 0], layer: 'floor' },
  streak_trophy: { block: [1, 1], light: { x: 8, y: 4, r: 30 } },
  star_plinth: { block: [2, 1] },
  cup_plinths: { block: [4, 1] },
  carpet_runner: { block: [0, 0], layer: 'floor' },
  cert_board_maths: { block: [0, 0], layer: 'wall' },
  cert_board_english: { block: [0, 0], layer: 'wall' },
  cert_board_science: { block: [0, 0], layer: 'wall' },
  score_board: { block: [0, 0], layer: 'wall' },
  trophy_cup: { block: [0, 0] },
  trophy_medal: { block: [0, 0] },
  trophy_star: { block: [0, 0] },
  trophy_flame: { block: [0, 0] },
  trophy_book: { block: [0, 0] },
  trophy_crown: { block: [0, 0] },
  museum_star_glow: { block: [0, 0] },
  trophy_statue: { block: [2, 1] },
  music_box: { block: [2, 1] },
  gold_coin: { block: [0, 0], layer: 'floor' },
  cheese_string: { block: [0, 0], layer: 'floor' },
  treasure_glow: { block: [0, 0], layer: 'floor', light: { x: 10, y: 10, r: 16 } },
  museum_star_l: { block: [0, 0] },
  plate_0: { block: [0, 0] },
  plate_1: { block: [0, 0] },
  plate_2: { block: [0, 0] },
  plate_3: { block: [0, 0] },
  plate_4: { block: [0, 0] },
  plate_5: { block: [0, 0] },
  plate_6: { block: [0, 0] },
  plate_7: { block: [0, 0] },
  plate_8: { block: [0, 0] },
  plate_9: { block: [0, 0] },
  plate_k: { block: [0, 0] },
  cup_bronze: { block: [0, 0] },
  cup_silver: { block: [0, 0] },
  cup_gold: { block: [0, 0] },
  ...Object.fromEntries(['3f7fe0', '4cb86b', 'e0523f', '9a63d4', 'f08a3a', '2ec4b6', 'e0a93a', '4a5fc4'].map((c) => [`cert_pin_${c}`, { block: [0, 0], layer: 'wall' }])),
  score_lit: { block: [0, 0], layer: 'wall' },
  // The bathroom. The mirror is the room's centrepiece. A shower blocks its back two tiles
  // (lift 1: the blocking starts one tile up), so the tray row is free to step into.
  big_mirror: { block: [3, 1] },
  shower: { block: [2, 2], lift: 1, sort: -1 },
  changing_bench: { block: [3, 1] },
  // Dorm pet extras from the decoration shop.
  pet_post: { block: [1, 1] },
  pet_cushion: { block: [0, 0], layer: 'floor' },
  pet_palace: { block: [2, 1] },
  pet_bowls: { block: [0, 0], layer: 'floor' },
  budgie_perch: { block: [1, 1] },
  guinea_pen: { block: [3, 1] },
  // Tapped to open the dorm's shop: paint pots in the bedroom, a paw crate in the pet area.
  paint_pots: { block: [2, 1] },
  paw_crate: { block: [2, 1] },
};

// Where each drawn prop sits on the custom sheet (the cone takes the top left corner).
const SHEET_W = 256;
const DRAWN_AT = {};
let sheetH = 64;
{
  let x = 14;
  let y = 0;
  let row = 14;
  for (const d of DRAWN) {
    if (x + d.w > SHEET_W) { x = 0; y += row + 2; row = 0; }
    DRAWN_AT[d.name] = { sx: x, sy: y, w: d.w, h: d.h };
    x += d.w + 2;
    row = Math.max(row, d.h);
  }
  sheetH = Math.max(64, y + row + 2);
}

export const PROPS = {
  ...Object.fromEntries(Object.entries(BEHAVIOUR).map(([name, b]) => [name, { ...PROP_AT[name], ...b }])),
  ...Object.fromEntries(Object.entries(DRAWN_BEHAVIOUR).map(([name, b]) => [name, { sheet: 'custom', ...DRAWN_AT[name], ...b }])),
  // The way down to the cave: a brass and wood hatch children walk on to (27 Dec 2026). The raised
  // lid is drawn again on its own, in front of anyone behind it, and blocks the way so nobody is lost behind it.
  portal: { sheet: 'portal', sx: 0, sy: 0, sw: 192, sh: 216, w: 64, h: 72, block: [0, 0] },
  portal_lid: { sheet: 'portal', sx: 192, sy: 0, sw: 192, sh: 216, w: 64, h: 72, block: [3, 2], blockX: 1, lift: 2, sort: -44 },
  // Shut, with its hourglass shaped keyhole: until the day's golden hourglass is found, or when a parent has
  // switched the Time Machine off.
  portal_closed: { sheet: 'portalClosed', sx: 0, sy: 0, sw: 192, sh: 147, w: 64, h: 49, block: [0, 0] },
  // The Geography hatch, shut, with its compass shaped keyhole. Open, it will look the same as the portal.
  geography_closed: { sheet: 'geographyClosed', sx: 0, sy: 0, sw: 192, sh: 147, w: 64, h: 49, block: [0, 0] },
  // The golden goshawk statue: shown at three quarters of its picture's size (sw, sh: the picture;
  // see fineSprite). blockX: only the plinth blocks the way, this many tiles in from the left.
  goshawk_statue: { sheet: 'statue', sx: 0, sy: 0, sw: 94, sh: 95, w: 70, h: 71, block: [2, 1], blockX: 2, light: { x: 35, y: 30, r: 56, soft: 0.35 } },
  // The house points jar, by how full it is, from Scott's picture (tools/bake-jar.py).
  ...Object.fromEntries(Array.from({ length: 11 }, (_, n) => [`house_jar_${n}`, { sheet: 'jar', sx: n * 120, sy: 0, sw: 120, sh: 200, w: 30, h: 50, block: [2, 1] }])),
  // The hall's foyer rug, from Scott's goshawk rug picture (tools/bake-rug.py).
  // The golden hourglass that opens the hatch (js/data/dig-feather.js). sort: behind whatever hides it.
  gold_hourglass: { sheet: 'goldHourglass', sx: 0, sy: 0, sw: 76, sh: 110, w: 9, h: 13, block: [0, 0], sort: -1 },
  // The golden compass that opens the Geography hatch (js/data/compass.js).
  gold_compass: { sheet: 'goldCompass', sx: 0, sy: 0, sw: 92, sh: 111, w: 11, h: 13, block: [0, 0], sort: -1 },
  // The golden feather a beaten boss drops (js/world/dig-play.js).
  gold_feather: { sheet: 'goldFeather', sx: 0, sy: 0, sw: 95, sh: 102, w: 15, h: 16, block: [0, 0], sort: -1 },
  rug_hall: { sheet: 'rug', sx: 0, sy: 0, sw: 240, sh: 144, w: 60, h: 36, block: [0, 0], layer: 'floor' },
  // The grand staircase: only a picture on the wall (the way up is its spot). lights: its two lanterns.
  grand_stairs: { sheet: 'grandStairs', sx: 0, sy: 0, sw: 1408, sh: 704, w: 192, h: 96, block: [0, 0], layer: 'wall', lights: [{ x: 69, y: 20, r: 30 }, { x: 123, y: 20, r: 30 }] },
  // A post of the staircase, cut from the same picture, for the banister on the landing.
  landing_post: { sheet: 'grandStairs', sx: 359, sy: 502, sw: 51, sh: 198, w: 7, h: 27, block: [0, 0], sort: 1 },
  hall_crest: { sheet: 'crest', sx: 0, sy: 0, sw: 128, sh: 144, w: 24, h: 27, block: [0, 0], layer: 'wall' },
  // The hall pond, the same size as the pack's.
  pond: { sheet: 'pond', sx: 0, sy: 0, w: 224, h: 96, block: [14, 6], layer: 'floor' },
  garden_pond: { sheet: 'pond', sx: 0, sy: 0, sw: 224, sh: 96, w: 224, h: 96, block: [14, 6], layer: 'floor' }, // outdoors, floor pictures need sw and sh
  // The fishing spot, at half its picture size.
  fishing_rod: { sheet: 'spot', sx: 0, sy: 0, sw: 38, sh: 64, w: 19, h: 32, block: [0, 0] },
  fishing_chair: { sheet: 'spot', sx: 38, sy: 6, sw: 44, sh: 58, w: 22, h: 29, block: [0, 0], shadow: 20 },
  fishing_bucket: { sheet: 'spot', sx: 82, sy: 34, sw: 26, sh: 30, w: 13, h: 15, block: [0, 0], shadow: 12 },
  // The hall sofas, at half their picture size: one faces right, one left.
  sofa_grey_r: { sheet: 'sofas', sx: 0, sy: 0, sw: 44, sh: 80, w: 22, h: 40, block: [1, 2] },
  sofa_grey_l: { sheet: 'sofas', sx: 44, sy: 0, sw: 44, sh: 80, w: 22, h: 40, block: [1, 2] },
  // The reception desk, with everything on it.
  reception_desk: { sheet: 'desk', sx: 0, sy: 0, sw: 101, sh: 65, w: 64, h: 41, block: [4, 2] },
  // The entrance doors and the lamps. light: the middle of the shade, where the evening glow is.
  glass_doors: { sheet: 'doorsLamps', sx: 0, sy: 0, sw: 107, sh: 130, w: 26, h: 32, block: [0, 0], layer: 'wall' },
  lamp_floor: { sheet: 'doorsLamps', sx: 108, sy: 76, sw: 17, sh: 54, w: 10, h: 32, block: [1, 1], light: { x: 5, y: 5, r: 38 } },
  lamp_wall: { sheet: 'doorsLamps', sx: 126, sy: 104, sw: 12, sh: 26, w: 9, h: 20, block: [0, 0], layer: 'wall', light: { x: 4.5, y: 14, r: 30 } },
  // The school locker (hall and Maths room).
  locker: { sheet: 'locker', sx: 0, sy: 0, sw: 45, sh: 93, w: 16, h: 32, block: [1, 1] },
  // A classroom desk with its chair tucked in, two tiles wide. It is three tiles tall, so y in a map is
  // two rows above the chair's legs.
  ...Object.fromEntries(['empty', 'book', 'apple', 'pencils'].map((d, n) => [`school_desk_${d}`, { sheet: 'schoolDesks', sx: n * 46, sy: 0, sw: 46, sh: 61, w: 26, h: 34, block: [2, 1] }])),
  // The smaller plants and flowers, at about half their picture size.
  plant_small: { sheet: 'greenery', sx: 0, sy: 0, sw: 30, sh: 50, w: 15, h: 25, block: [1, 1], sway: 0.6 },
  pot_plant_a: { sheet: 'greenery', sx: 0, sy: 0, sw: 30, sh: 50, w: 15, h: 25, block: [1, 1] },
  pot_plant_b: { sheet: 'greenery', sx: 31, sy: 0, sw: 30, sh: 64, w: 15, h: 32, block: [1, 1] },
  pot_plant_c: { sheet: 'greenery', sx: 62, sy: 0, sw: 47, sh: 66, w: 23, h: 32, block: [1, 1] },
  palm: { sheet: 'greenery', sx: 110, sy: 0, sw: 48, sh: 67, w: 23, h: 32, block: [1, 1], sway: 0.62 },
  palm_small: { sheet: 'greenery', sx: 159, sy: 0, sw: 57, sh: 57, w: 27, h: 27, block: [1, 1] },
  pot_sunflower: { sheet: 'greenery', sx: 217, sy: 0, sw: 28, sh: 37, w: 12, h: 16, block: [1, 1] },
  pot_blue: { sheet: 'greenery', sx: 246, sy: 0, sw: 30, sh: 37, w: 13, h: 16, block: [1, 1] },
  pot_purple: { sheet: 'greenery', sx: 277, sy: 0, sw: 32, sh: 35, w: 14, h: 16, block: [1, 1] },
  flower_tub: { sheet: 'greenery', sx: 310, sy: 0, sw: 38, sh: 52, w: 16, h: 22, block: [1, 1] },
  hang_plant_wall: { sheet: 'greenery', sx: 349, sy: 0, sw: 23, sh: 42, w: 10, h: 18, block: [0, 0], layer: 'wall' },
  // Broad-leaved pot plant, in place of the pack's (tools/bake-plants.py), at half its picture size.
  plant: { sheet: 'plants', sx: 0, sy: 0, sw: 34, sh: 43, w: 17, h: 22, block: [1, 1], sway: 0.62 },
  // The tall potted tree. It is three tiles tall, so y in a map is two rows above its pot.
  tree_pot: { sheet: 'plants', sx: 34, sy: 0, sw: 22, sh: 59, w: 14, h: 38, block: [1, 1], sway: 0.62 },
  // The four flower planters round the hall pond, from Scott's picture (tools/bake-planters.py).
  ...Object.fromEntries(['red', 'blue', 'yellow', 'pink'].map((c, n) => [`planter_${c}`, { sheet: 'planters', sx: n * 256, sy: 0, sw: 256, sh: 164, w: 64, h: 41, block: [4, 2] }])),
  // The Time Machine beneath the school (js/world/dig.js).
  ...DIG_PROPS,
  ...AMAZON_PROPS,
  ...SAHARA_PROPS,
  // Drawn in code (see CUSTOM below), not from the pack.
  cone: { sheet: 'custom', sx: 0, sy: 0, w: 12, h: 14, block: [1, 1] },
};

// Small pictures drawn in code, one character per pixel. Key in PALETTE.
const PALETTE = { k: '#2b2230', o: '#ff7a1a', d: '#d4570c', w: '#f6f3ea', g: '#5b5560' };
const CUSTOM = {
  cone: {
    x: 0, y: 0,
    rows: [
      '.....kk.....',
      '....kook....',
      '....kodk....',
      '...kwwwwk...',
      '...kwwwwk...',
      '...koodok...',
      '..koooodok..',
      '..kwwwwwwk..',
      '..kwwwwwwk..',
      '.koooooodok.',
      '.koooooodok.',
      'kggggggggggk',
      'kggggggggggk',
      '.kkkkkkkkkk.',
    ],
  },
};

// A prop whose picture is finer than the room's art (def.sw, def.sh), made smaller smoothly for a screen
// with this many pixels to one art pixel. Dropping pixels instead would leave it ragged.
const fine = new WeakMap(); // by picture, as a child's colour gives a sheet of its own
export function fineSprite(images, def, pixel) {
  const w = Math.max(1, Math.round(def.w * pixel));
  const h = Math.max(1, Math.round(def.h * pixel));
  const img = images[def.sheet];
  if (!fine.has(img)) fine.set(img, new Map());
  const sizes = fine.get(img);
  const key = `${def.sx}:${def.sy}:${w}`;
  if (sizes.has(key)) return sizes.get(key);
  // Bigger first with hard edges, then down to size, so every edge stays crisp.
  const k = Math.ceil((w * 2) / def.sw);
  const big = document.createElement('canvas');
  big.width = def.sw * k;
  big.height = def.sh * k;
  const b = big.getContext('2d');
  b.imageSmoothingEnabled = false;
  b.drawImage(img, def.sx, def.sy, def.sw, def.sh, 0, 0, big.width, big.height);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(big, 0, 0, w, h);
  sizes.set(key, c);
  return c;
}

// Builds one small picture sheet from CUSTOM, so drawn props work like pack props.
function buildCustomSheet() {
  const c = document.createElement('canvas');
  c.width = SHEET_W;
  c.height = sheetH;
  const g = c.getContext('2d');
  for (const d of DRAWN) {
    g.save();
    g.translate(DRAWN_AT[d.name].sx, DRAWN_AT[d.name].sy);
    d.draw(g);
    g.restore();
  }
  for (const pic of Object.values(CUSTOM)) {
    pic.rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (!PALETTE[ch]) return;
      g.fillStyle = PALETTE[ch];
      g.fillRect(pic.x + x, pic.y + y, 1, 1);
    }));
  }
  return c;
}

// The walking character: 6 frames per direction, 16 x 32 each, in the order
// right, up, left, down. Stand-in until the goshawk sprite is drawn.
export const WALKER = { w: 16, h: 32, frames: 6, order: ['right', 'up', 'left', 'down'] };

const cache = new Map();

export function loadImages() {
  return Promise.all(Object.entries(SHEETS).map(([key, src]) => {
    if (cache.has(key)) return cache.get(key);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve([key, img]);
      img.onerror = () => reject(new Error('Could not load ' + src));
      img.src = src;
    });
    cache.set(key, p);
    return p;
  })).then((pairs) => ({ ...Object.fromEntries(pairs), custom: buildCustomSheet() }));
}
