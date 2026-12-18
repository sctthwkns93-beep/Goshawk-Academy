// The trophy room: a small museum through the left of the two back doors in the hall.
// Layout agreed with Scott on 18 Dec 2026 (design A2): 28 x 23 tiles, the same on both sides.
// A red carpet runs up the middle from the door at the bottom to the school supplies cabinet on
// the back wall, past the big star (stars earned) and the three subject cups.
// Four badge areas, each a block of four glass cases with a tile of floor between every row:
// Maths (top left), English (top right), Science (bottom left), Academy badges (bottom right).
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
  { section: 'maths', name: 'Maths badges', colour: 'maths', at: [2, 5] },
  { section: 'english', name: 'English badges', colour: 'english', at: [17, 5] },
  { section: 'science', name: 'Science badges', colour: 'science', at: [2, 13] },
  { section: 'overall', name: 'Academy badges', colour: 'trophy', at: [17, 13] },
];

// Each case and the badges it holds. Cases with no badges yet still stand there, empty.
export const CASES = AREAS.flatMap((a) => {
  const list = BADGES.filter((b) => b.section === a.section);
  return BLOCK.map(([dx, dy], i) => ({
    id: `case_${a.section}_${i + 1}`, area: a, x: a.at[0] + dx, y: a.at[1] + dy,
    badges: list.slice(i * PER_CASE, (i + 1) * PER_CASE),
  }));
});

const TROPHY_SOON = { soon: true, popup: 'trophy' };

export const TROPHY_ROOM = {
  id: 'trophy',
  name: 'Trophy room',
  floor: 'marble',
  wall: 'red_wood',
  grid: [
    '#'.repeat(W),
    WALL_ROW,
    WALL_ROW,
    ...Array.from({ length: 19 }, () => FLOOR_ROW),
    '#'.repeat(13) + 'DD' + '#'.repeat(13),
  ],
  props: [
    { name: 'carpet_runner', x: 12, y: 4 },
    // Back wall: Maths and English certificates, the supplies cabinet in the middle, then
    // Science certificates and the best scores.
    { name: 'cert_board_maths', x: 2, y: 1 },
    { name: 'cert_board_english', x: 7, y: 1 },
    { name: 'supply_cabinet', x: 12, y: 0 },
    { name: 'cert_board_science', x: 17, y: 1 },
    { name: 'score_board', x: 22, y: 1 },
    // Down the middle of the carpet.
    // The plinth is 36 pixels wide, so it is nudged back to sit on the middle of the carpet.
    { name: 'star_plinth', x: 13, y: 9, ox: -8 },
    { name: 'cup_plinths', x: 12, y: 14 },
    ...CASES.map((c) => ({ name: 'trophy_case', x: c.x, y: c.y })),
    // Plants: one in each corner and one either side of the door.
    { name: 'plant', x: 1, y: 3 },
    { name: 'plant', x: 26, y: 3 },
    { name: 'plant', x: 1, y: 20 },
    { name: 'plant', x: 26, y: 20 },
    { name: 'plant', x: 11, y: 20 },
    { name: 'plant', x: 16, y: 20 },
  ],
  dust: true,
  spots: [
    { id: 'to_hall', x: 13, y: 22, w: 2, h: 1, label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // One name tag per badge area (on its first case), so the map names each area once.
    ...CASES.map((c) => ({
      id: c.id, x: c.x, y: c.y, w: 4, h: 2, label: 'Look in the case', colour: c.area.colour, trophyCase: c.id,
      ...(c.id.endsWith('_1') ? { tag: c.area.name } : {}),
    })),
    { id: 'supplies', x: 12, y: 2, w: 4, h: 2, label: 'Look at the school supplies', tag: 'School supplies', colour: 'trophy', ...TROPHY_SOON },
    { id: 'star', x: 13, y: 9, w: 2, h: 2, label: 'Look at the star', tag: 'Stars', colour: 'trophy', ...TROPHY_SOON },
    { id: 'cups', x: 12, y: 14, w: 4, h: 2, label: 'Look at the cups', tag: 'Mastery cups', colour: 'trophy', ...TROPHY_SOON },
    { id: 'certs_maths', x: 2, y: 1, w: 4, h: 2, label: 'Look at the Maths certificates', colour: 'maths', ...TROPHY_SOON },
    { id: 'certs_english', x: 7, y: 1, w: 4, h: 2, label: 'Look at the English certificates', colour: 'english', ...TROPHY_SOON },
    { id: 'certs_science', x: 17, y: 1, w: 4, h: 2, label: 'Look at the Science certificates', colour: 'science', ...TROPHY_SOON },
    { id: 'scores', x: 22, y: 1, w: 4, h: 2, label: 'Look at the best scores', tag: 'Best scores', colour: 'trophy', ...TROPHY_SOON },
  ],
  start: { x: 13, y: 21, dir: 'up' },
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
