// The trophy room: a small museum through the left of the two back doors in the hall.
// Layout agreed with Scott on 18 Dec 2026 (design A2): 28 x 24 tiles, the same on both sides.
// A walkway of floor runs along the whole back wall (behind the plants and the cabinet).
// A red carpet runs up the middle from the door at the bottom to the album cabinet on
// the back wall, past the big star (stars earned) and the three subject cups.
// Glass cases with a tile of floor between every row: Maths (top left), English (top right),
// Science (bottom left, the upper two), Time Machine (bottom left, the lower two), Academy badges (bottom right).
// Each case holds four trophies, in the order of the badge list.
// Certificate boards (Maths, English, Science) and the best scores board hang on the back wall.
// Every display starts empty and fills as the child earns things (filled in by world.js,
// trophyDress: a trophy prop stands on the case for each badge earned).
import { BADGES } from '../../data/badges.js';

const W = 28;
const FLOOR_ROW = '#' + '.'.repeat(W - 2) + '#';
const WALL_ROW = '#' + 'W'.repeat(W - 2) + '#';

export const PER_CASE = 4;
// Top left tile of each case (4 x 2 tiles). Left and right mirror each other across the carpet.
const BLOCK = [[0, 0], [5, 0], [0, 4], [5, 4]];
export const AREAS = [
  { section: 'maths', name: 'Maths badges', colour: 'maths', at: [2, 6] },
  { section: 'english', name: 'English badges', colour: 'english', at: [17, 6] },
  { section: 'science', name: 'Science badges', colour: 'science', at: [2, 14], cases: 2 },
  { section: 'dig', name: 'Time Machine badges', colour: 'dig', at: [2, 18], cases: 2 },
  { section: 'overall', name: 'Academy badges', colour: 'trophy', at: [17, 14] },
];

// Each case and the badges it holds. Cases with no badges yet still stand there, empty.
export const CASES = AREAS.flatMap((a) => {
  const list = BADGES.filter((b) => b.section === a.section);
  return BLOCK.slice(0, a.cases || BLOCK.length).map(([dx, dy], i) => ({
    id: `case_${a.section}_${i + 1}`, area: a, x: a.at[0] + dx, y: a.at[1] + dy,
    badges: list.slice(i * PER_CASE, (i + 1) * PER_CASE),
  }));
});

export const TROPHY_ROOM = {
  id: 'trophy',
  name: 'Trophy room',
  floor: 'marble',
  wall: 'red_wood',
  grid: [
    '#'.repeat(W),
    WALL_ROW,
    WALL_ROW,
    ...Array.from({ length: 20 }, () => FLOOR_ROW),
    '#'.repeat(13) + 'DD' + '#'.repeat(13),
  ],
  props: [
    { name: 'carpet_runner', x: 12, y: 5 },
    // Back wall: Maths and English certificates, the album cabinet in the middle, then
    // Science certificates and the best scores.
    { name: 'cert_board_maths', x: 2, y: 1 },
    { name: 'cert_board_english', x: 7, y: 1 },
    { name: 'album_cabinet', x: 12, y: 1 },
    { name: 'cert_board_science', x: 17, y: 1 },
    { name: 'score_board', x: 22, y: 1 },
    // Down the middle of the carpet.
    // The plinth is 36 pixels wide, so it is nudged back to sit on the middle of the carpet.
    { name: 'star_plinth', x: 13, y: 10, ox: -8 },
    { name: 'cup_plinths', x: 12, y: 15 },
    ...CASES.map((c) => ({ name: 'trophy_case', x: c.x, y: c.y })),
    // Side windows (the sunbeams come in through them).
    { name: 'window_side', x: 0, y: 7 },
    { name: 'window_side', x: 0, y: 16 },
    { name: 'window_side_r', x: 27, y: 7 },
    { name: 'window_side_r', x: 27, y: 16 },
    // A small plant either side of the album cabinet.
    { name: 'pot_plant_b', x: 11, y: 3 },
    { name: 'pot_plant_b', x: 16, y: 3 },
    // Either side of the door: the golden goshawk statue and the music box.
    { name: 'trophy_statue', x: 10, y: 20 },
    { name: 'music_box', x: 16, y: 20 },
    // Plants in each corner.
    { name: 'plant', x: 1, y: 4 },
    { name: 'plant', x: 26, y: 4, ox: -16 },
    { name: 'plant', x: 1, y: 21 },
    { name: 'plant', x: 26, y: 21, ox: -16 },
  ],
  // Tall windows in both side walls, with sunlight across the floor and dust floating in it.
  // The light follows the real clock like the hall, and the cases glow in the evening.
  dust: true,
  daylight: true,
  beams: [
    { dir: 'right', x: 1, y: 7, w: 2, len: 10, slant: 2 },
    { dir: 'right', x: 1, y: 16, w: 2, len: 10, slant: 2 },
    { dir: 'left', x: 27, y: 7, w: 2, len: 10, slant: 2 },
    { dir: 'left', x: 27, y: 16, w: 2, len: 10, slant: 2 },
  ],
  // Robo, the polishing robot vacuum, trundles round the walkways (js/world/npcs.js, kind 'robot').
  npcs: [
    { id: 'robo', kind: 'robot', name: 'Robo', colour: '#5b6170',
      jokes: [['Beep boop! Just polishing the trophies.'], ['Do not mind me. I am hoovering up the glitter.'], ['Bzzz... Who left fingerprints on the glass?'], ['Beep! Trophy room clean and shiny. Mission complete!']],
      route: [{ x: 1, y: 13 }, { x: 11, y: 13 }, { x: 11, y: 17 }, { x: 16, y: 17 }, { x: 16, y: 13 }, { x: 26, y: 13 }, { x: 25, y: 5 }, { x: 16, y: 5 }, { x: 12, y: 5 }, { x: 3, y: 5 }] },
  ],
  spots: [
    { id: 'to_hall', x: 13, y: 23, w: 2, h: 1, label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // One name tag per badge area (on its first case), so the map names each area once.
    ...CASES.map((c) => ({
      id: c.id, x: c.x, y: c.y, w: 4, h: 2, label: 'Look in the case', colour: c.area.colour, trophyCase: c.id,
      ...(c.id.endsWith('_1') ? { tag: c.area.name } : {}),
      // A small name plate fixed to the top of every case, like the signs over the hall doors (Scott, 28 Dec 2026).
      sign: [c.x + 2, c.y - 0.25], signText: c.area.name.replace(' badges', ''),
    })),
    { id: 'fx_statue', x: 10, y: 20, w: 2, h: 2, label: 'Polish the statue', look: 'statue', fx: 'statue' },
    { id: 'fx_musicbox', x: 16, y: 20, w: 2, h: 2, label: 'Wind up the music box', look: 'musicbox', fx: 'musicbox', factDelay: 2400 },
    { id: 'album', x: 12, y: 3, w: 4, h: 2, label: 'Open the album', tag: 'Album', tagDown: 19, colour: 'trophy', museum: 'album' },
    { id: 'star', x: 13, y: 9, w: 2, h: 3, label: 'Look at the star', tag: 'Stars', colour: 'trophy', museum: 'star' },
    { id: 'cups', x: 12, y: 15, w: 4, h: 2, label: 'Look at the cups', tag: 'Mastery cups', colour: 'trophy', museum: 'cups' },
    // The certificate boards open the same certificates page as the classrooms' work boards.
    { id: 'certs_maths', x: 2, y: 1, w: 4, h: 2, label: 'Look at the Maths certificates', colour: 'maths', open: 'certificates', surface: 'workbook', subject: 'maths' },
    { id: 'certs_english', x: 7, y: 1, w: 4, h: 2, label: 'Look at the English certificates', colour: 'english', open: 'certificates', surface: 'workbook', subject: 'english' },
    { id: 'certs_science', x: 17, y: 1, w: 4, h: 2, label: 'Look at the Science certificates', colour: 'science', open: 'certificates', surface: 'workbook', subject: 'science' },
    { id: 'scores', x: 22, y: 1, w: 4, h: 2, label: 'Look at my best scores', tag: 'Best scores', colour: 'trophy', museum: 'scores' },
  ],
  start: { x: 13, y: 22, dir: 'up' },
};

// Which trophy shape stands in the case for each badge icon.
export const TROPHY_FOR_ICON = {
  trophy: 'trophy_cup', crown: 'trophy_crown', medal: 'trophy_medal', target: 'trophy_medal', check: 'trophy_medal',
  star: 'trophy_star', compass: 'trophy_star', flame: 'trophy_flame', bolt: 'trophy_flame', rocket: 'trophy_flame', book: 'trophy_book',
};

// The trophies a child has earned, as props standing on the cases' four stands.
// earned: Map of badge id to date. Each trophy is drawn just after its case (sort), so the glass
// frames it and the goshawk still walks in front of it.
export function trophyProps(earned) {
  return CASES.flatMap((c) => c.badges.map((b, i) => (earned.has(b.id)
    ? { name: TROPHY_FOR_ICON[b.icon] || 'trophy_cup', x: c.x, y: c.y, ox: 1 + i * 15, oy: -4, sort: 17 }
    : null)).filter(Boolean));
}

// Where the certificate boards hang (left tile on the back wall) for each subject.
const CERT_BOARDS = { maths: 2, english: 7, science: 17 };

// Everything else on show, from museumState() in js/data/trophies.js. Pixel nudges (ox, oy) line
// each piece up with the plinth, board or cubby it sits on; sort draws it just after that furniture.
export function museumProps(state) {
  if (!state) return [];
  const out = [];
  // The big star stands on its plinth, centred on the carpet, with a glow behind it once it shines.
  // Sparkles at 1,000 stars come from world.js.
  if (state.star) {
    if (state.star.look !== 'plain') out.push({ name: 'museum_star_glow', x: 13, y: 9, ox: -8, oy: -15, sort: 16 });
    out.push({ name: 'museum_star_l', x: 13, y: 9, ox: 0, oy: -5, sort: 17 });
  }
  // The plaque on the plinth always shows how many stars the child has earned. Each digit is its
  // own little prop, 3 pixels wide with a pixel between, centred in the yellow plaque (22 pixels
  // wide inside, so up to five digits with a yellow edge). From 100,000 it shows thousands (120k) so it always fits.
  if (state.stars != null) {
    const n = Math.max(0, Math.floor(state.stars));
    const text = n >= 100000 ? `${Math.floor(n / 1000)}k` : String(n);
    const left = Math.floor((22 - (text.length * 4 - 1)) / 2) - 1;
    [...text].forEach((ch, i) => out.push({ name: `plate_${ch}`, x: 13, y: 10, ox: left + i * 4, oy: 7, sort: 20 }));
  }
  // Cups on the three plinths: Maths, English, Science.
  (state.cups || []).forEach((cup, i) => {
    if (cup && cup.tier) out.push({ name: `cup_${cup.tier}`, x: 12, y: 14, ox: 2 + i * 22, oy: 15, sort: 33 });
  });
  // Earned certificates pinned on their board: six (3 across, 2 down), and a seventh for Year 6
  // Maths pinned on top in the middle.
  for (const [subject, bx] of Object.entries(CERT_BOARDS)) {
    const areas = (state.certs && state.certs[subject]) || [];
    areas.filter((a) => a.earned).slice(0, 7).forEach((a, i) => {
      const [ox, oy] = i < 6 ? [6 + (i % 3) * 18, 4 + Math.floor(i / 3) * 10] : [15, 9];
      out.push({ name: `cert_pin_${(a.colour || '#3f7fe0').slice(1)}`, x: bx, y: 1, ox, oy });
    });
  }
  // A lamp along the top of the album cabinet for each album prize: six kinds of fish, all the fish, supplies, pets, treasures.
  ['fish', 'more_fish', 'supplies', 'pets', 'treasures'].forEach((page, i) => {
    if ((state.goldPages || []).includes(page)) out.push({ name: 'album_lamp', x: 12, y: 1, ox: 3 + i * 11, oy: 1, sort: 49 });
  });
  // Best scores board: a line lights up for each subject's quick-fire best.
  const b = state.bests;
  if (b) [b.quickfire, b.english && b.english.quickfire, b.science && b.science.quickfire].forEach((v, i) => {
    if (v) out.push({ name: 'score_lit', x: 22, y: 1, ox: 46, oy: 3 + i * 6 });
  });
  return out;
}

// Where a trophy catches the light (world pixels): the top right of the trophy on stand i of a case.
export function trophyGlintAt(c, i) {
  return { x: c.x * 16 + 4 + i * 15 + 7, y: c.y * 16 + 3 };
}
