// The Amazon trip's words (project doc app/geography-trips.md). {square} is the mission's grid square.
// Facts about the rainforest come in a later step, once Scott has approved each one.
export const MISSIONS = {
  camera: {
    name: 'Find the lost camera',
    start: 'An explorer dropped a camera somewhere in the jungle.',
    found: ['You found the lost camera!', 'It is muddy, but it still works. The explorer will be so pleased.'],
    prop: 'amz_lost_camera',
  },
  waterfall: {
    name: 'Find the hidden waterfall',
    start: 'There is a waterfall hidden deep among the trees.',
    found: ['You found the hidden waterfall!', 'What a sight! It was worth the walk.'],
    prop: 'amz_waterfall',
  },
  kapok: {
    name: 'Find the giant kapok tree',
    start: 'Somewhere in this jungle stands a giant kapok tree, far taller than the trees around it.',
    found: ['You found the giant kapok tree!', 'Look at the size of those roots!'],
    prop: 'amz_kapok',
  },
};

export const TRIP_WORDS = {
  where: (square) => `Your clue: look in grid square ${square}.`,
  how: 'Tap the map in the corner to see the grid and where you are.',
  dangers: 'Walk round deep mud, wait for the marching ants to pass, and shelter under a big tree when it rains. Each one can cost you a supply.',
  go: 'Set off',
  flag: 'Plant the flag',
  stay: 'Keep exploring',
  home: 'Go home',
  done: ['Mission complete!', 'Your flag is flying over the Amazon. You can keep exploring, or take the canoe home.'],
  canoe: ['Your canoe', 'Paddle back to the Old Geography Room? The jungle will be different next time you come.'],
  out: ['You have run out of supplies', 'You paddle safely home for a rest and some dinner. A new trip is ready whenever you are.'],
  mud: 'Squelch! Deep mud. You lost a supply.',
  ants: 'Ouch! You stepped on the marching ants. You lost a supply.',
  rainSoon: 'A downpour is coming! Run and shelter under a big tree.',
  rain: 'Soaked! The rain spoiled a supply.',
  dry: 'Well done, you stayed dry!',
  supply: 'You found a supply!',
  full: 'Your bag is full. Come back if you need this.',
};

// Grid squares. Years 2 and 3 have a letter and a number (C4). Years 4 and up have four figure grid
// references, as on an Ordnance Survey map: the number along the bottom first, then up the side.
export const usesLetters = (year) => Number(year) < 4;
export function squareName(grid, sx, sy) { // sx from the left, sy from the bottom, both from 0
  return grid.letters ? `${'ABCDEFGHIJ'[sx]}${sy + 1}` : `${grid.east + sx}${grid.north + sy}`;
}
