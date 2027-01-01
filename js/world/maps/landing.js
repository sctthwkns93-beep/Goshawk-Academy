// The landing at the top of the grand staircase (Scott, 1 Jan 2027): the way to Maths, English and Science,
// with two more doors for rooms to come. Only for children who have the second floor (js/data/second-floor.js).
// Grid key and props are the same as in atrium.js. Plan: the project doc app/second-floor-build-plan.md.
const door = (x, y, ox = -8) => ({ name: 'door_wood', x, y, ox, oy: 9 });
const soon = (id, x) => ({ id, x, y: 2, w: 1, h: 2, soon: true, label: 'Look at the door', tag: 'Coming soon', colour: 'hall', sign: [x + 0.5, 2.45] });
const down = (id, x) => ({ id, x, y: 10, w: 4, h: 1, go: 'atrium', label: 'Go down to the hall', colour: 'hall' });
// Each frame's id is fixed: hall_1 and hall_2 were beside the English door downstairs (js/content/world/frames.js).
const FRAMES = [['hall_1', 11, 0, 4], ['hall_2', 17, 0, -4], ['landing_1', 5, 2, 5], ['landing_2', 23, 2, -5]];

export const LANDING = {
  id: 'landing',
  name: 'Upstairs',
  floor: 'marble',
  wall: 'cream',
  grid: [
    '##########WWWWWWWWWW##########',
    '##########WWWWWWWWWW##########',
    '#WWWWWWWWW..........WWWWWWWWW#',
    '#WWWWWWWWW..........WWWWWWWWW#',
    '#............................#',
    '#............................#',
    '#............................#',
    '#............................#',
    '#............................#',
    '#............................#',
    '######DDDD##########DDDD######',
    '##############################',
    '##############################',
  ],
  props: [
    door(14, 0, 0), door(8, 2), door(21, 2), door(3, 2), door(26, 2),
    ...FRAMES.map(([frame, x, y, ox]) => ({ name: 'art_frame', x, y, ox, oy: -7, frame })),
    { name: 'plant', x: 11, y: 1, ox: 4, oy: 3 },
    { name: 'plant', x: 17, y: 1, ox: -4, oy: 3 },
    { name: 'cone', x: 3, y: 4 },
    { name: 'cone', x: 26, y: 4 },
    { name: 'tree_pot', x: 1, y: 5, oy: -5 },
    { name: 'tree_pot', x: 28, y: 5, oy: -5 },
    { name: 'landing_carpet_l', x: 2, y: 5, oy: 4 },
    { name: 'landing_carpet_r', x: 15, y: 5, oy: 4 },
    // The banister along the edge, with a post each side of both stairs.
    { name: 'landing_steps', x: 6, y: 10, ox: -8, oy: -8 },
    { name: 'landing_steps', x: 20, y: 10, ox: -8, oy: -8 },
    { name: 'landing_rail_side', x: 1, y: 8 },
    { name: 'landing_rail_mid', x: 10, y: 8 },
    { name: 'landing_rail_side', x: 24, y: 8 },
    { name: 'landing_post', x: 5, y: 8, ox: 8 }, { name: 'landing_post', x: 10, y: 8, ox: -7 },
    { name: 'landing_post', x: 19, y: 8, ox: 8 }, { name: 'landing_post', x: 24, y: 8, ox: -7 },
  ],
  shadows: true,
  daylight: true,
  spots: [
    { id: 'to_sumerset', x: 14, y: 0, w: 2, h: 2, go: 'sumerset', label: 'Go into Maths', tag: 'Maths', colour: 'maths', sign: [15, 0.5] },
    { id: 'to_verbshire', x: 8, y: 2, w: 1, h: 2, go: 'verbshire', label: 'Go into English', tag: 'English', colour: 'english', sign: [8.5, 2.45] },
    { id: 'to_fossil_falls', x: 21, y: 2, w: 1, h: 2, go: 'fossil_falls', label: 'Go into Science', tag: 'Science', colour: 'science', sign: [21.5, 2.45] },
    soon('soon_left', 3), soon('soon_right', 26),
    down('to_hall', 6), down('to_hall_right', 20),
    ...FRAMES.map(([frame, x, y], i) => ({ id: `art${i + 1}`, x, y, w: 2, h: 3, label: 'Look at the picture', frame })),
  ],
  start: { x: 8, y: 8, dir: 'up' },
  entries: {
    atrium: { x: 8, y: 8, dir: 'up' },
    sumerset: { x: 14, y: 2, dir: 'down' },
    verbshire: { x: 8, y: 4, dir: 'down' },
    fossil_falls: { x: 21, y: 4, dir: 'down' },
  },
};

// Maths, English and Science with their way out leading here instead of to the hall.
const UPSTAIRS = ['sumerset', 'verbshire', 'fossil_falls'];
export const isUpstairs = (id) => UPSTAIRS.includes(id);
export const leadUpstairs = (room) => ({
  ...room,
  spots: room.spots.map((s) => (s.go === 'atrium' ? { ...s, go: 'landing', label: 'Back to the landing', tag: 'Landing' } : s)),
});
