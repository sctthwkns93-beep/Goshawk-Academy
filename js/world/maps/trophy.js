// The trophy room: a small museum off the back of the hall (left of the two back doors).
// 32 x 22 tiles. A red carpet runs up the middle from the door at the bottom to the school
// supplies cabinet on the back wall, past the big star (stars earned) and the subject cups.
// Four badge areas, one in each corner: Maths (top left), English (top right), Science
// (bottom left) and Academy badges (bottom right). Each area has up to four glass cases of four
// trophies, made from the badge list, so new badges get a place automatically.
// Certificate boards and the best scores board hang on the back wall.
// Every display starts empty and fills as the child earns things (filled in by world.js).
import { BADGES } from '../../data/badges.js';

const FLOOR_ROW = '#' + '.'.repeat(30) + '#';
const WALL_ROW = '#' + 'W'.repeat(30) + '#';

// Badges per case, and where each area's cases go (top left tile of each, 4 x 2 tiles).
// Two tiles of floor are left between cases so there is room to walk.
export const PER_CASE = 4;
export const AREAS = [
  { section: 'maths', name: 'Maths badges', colour: 'maths', slots: [[2, 5], [8, 5], [2, 9], [8, 9]] },
  { section: 'english', name: 'English badges', colour: 'english', slots: [[20, 5], [26, 5], [20, 9], [26, 9]] },
  { section: 'science', name: 'Science badges', colour: 'science', slots: [[2, 13], [8, 13], [2, 17], [8, 17]] },
  { section: 'overall', name: 'Academy badges', colour: 'trophy', slots: [[20, 13], [26, 13], [20, 17], [26, 17]] },
];

// Each case: which badges it holds (in the order of the badge list). A slot with no badges
// gets a potted tree instead, ready for when more badges are added.
export const CASES = AREAS.flatMap((a) => {
  const list = BADGES.filter((b) => b.section === a.section);
  return a.slots.map(([x, y], i) => ({
    id: `case_${a.section}_${i + 1}`, area: a, x, y, badges: list.slice(i * PER_CASE, (i + 1) * PER_CASE),
  }));
});

const used = CASES.filter((c) => c.badges.length);
const spare = CASES.filter((c) => !c.badges.length);

const TROPHY_SOON = { soon: true, popup: 'trophy' };

export const TROPHY_ROOM = {
  id: 'trophy',
  name: 'Trophy room',
  floor: 'marble',
  wall: 'red_wood',
  grid: [
    '#'.repeat(32),
    WALL_ROW,
    WALL_ROW,
    ...Array.from({ length: 18 }, () => FLOOR_ROW),
    '#'.repeat(15) + 'DD' + '#'.repeat(15),
  ],
  props: [
    { name: 'carpet_runner', x: 14, y: 4 },
    // Back wall: certificates, the supplies cabinet in the middle, best scores on the right.
    { name: 'cert_board_maths', x: 2, y: 1 },
    { name: 'cert_board_science', x: 8, y: 1 },
    { name: 'supply_cabinet', x: 14, y: 0 },
    { name: 'cert_board_english', x: 20, y: 1 },
    { name: 'score_board', x: 26, y: 1 },
    // The middle of the room.
    { name: 'star_plinth', x: 15, y: 8 },
    { name: 'cup_plinths', x: 14, y: 13 },
    // Glass cases, and trees where there is no case yet.
    ...used.map((c) => ({ name: 'trophy_case', x: c.x, y: c.y })),
    ...spare.map((c) => ({ name: 'tree_pot_big', x: c.x + 1, y: c.y + 1 })),
    // Plants in the corners and by the door.
    { name: 'plant', x: 1, y: 3 },
    { name: 'plant', x: 30, y: 3 },
    { name: 'plant_small', x: 1, y: 20 },
    { name: 'plant_small', x: 30, y: 20 },
    { name: 'pot_sunflower', x: 13, y: 20 },
    { name: 'pot_sunflower', x: 18, y: 20 },
  ],
  dust: true,
  spots: [
    { id: 'to_hall', x: 15, y: 21, w: 2, h: 1, label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // One name tag per badge area (on its first case), so the map shows each area once.
    ...used.map((c) => ({
      id: c.id, x: c.x, y: c.y, w: 4, h: 2, label: 'Look in the case', colour: c.area.colour,
      ...(c.id.endsWith('_1') ? { tag: c.area.name } : {}), ...TROPHY_SOON,
    })),
    { id: 'supplies', x: 14, y: 2, w: 4, h: 2, label: 'Look at the school supplies', tag: 'School supplies', colour: 'trophy', ...TROPHY_SOON },
    { id: 'star', x: 15, y: 8, w: 2, h: 2, label: 'Look at the star', tag: 'Stars', colour: 'trophy', ...TROPHY_SOON },
    { id: 'cups', x: 14, y: 13, w: 4, h: 2, label: 'Look at the cups', tag: 'Mastery cups', colour: 'trophy', ...TROPHY_SOON },
    { id: 'certs_maths', x: 2, y: 1, w: 4, h: 2, label: 'Look at the Maths certificates', colour: 'maths', ...TROPHY_SOON },
    { id: 'certs_science', x: 8, y: 1, w: 4, h: 2, label: 'Look at the Science certificates', colour: 'science', ...TROPHY_SOON },
    { id: 'certs_english', x: 20, y: 1, w: 4, h: 2, label: 'Look at the English certificates', colour: 'english', ...TROPHY_SOON },
    { id: 'scores', x: 26, y: 1, w: 4, h: 2, label: 'Look at the best scores', tag: 'Best scores', colour: 'trophy', ...TROPHY_SOON },
  ],
  start: { x: 15, y: 20, dir: 'up' },
};
