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

// The animals (approved by Scott, 28 Dec 2026). shy: how quickly it takes fright (0 never does). every: seconds
// between its big moments. home: where it is found. hops: how high it jumps in its big moment.
export const ANIMALS = {
  toucan: { name: 'Toucan', shy: 1, every: [3, 6], home: 'tree', flies: true },
  macaw: { name: 'Scarlet macaw', shy: 1.1, every: [3.5, 6.5], home: 'tree', flies: true },
  sloth: { name: 'Sloth', shy: 0, every: [6, 10], home: 'tree' },
  monkey: { name: 'Squirrel monkey', shy: 1.1, every: [2.5, 5], home: 'ground', hops: 12 },
  frog: { name: 'Poison dart frog', shy: 1, every: [2.5, 5], home: 'wet', hops: 9 },
  capybara: { name: 'Capybara', shy: 0.8, every: [4, 7], home: 'wet' },
  dolphin: { name: 'Pink river dolphin', shy: 0.6, every: [3.5, 6], home: 'river', water: true, hops: 12 },
  jaguar: { name: 'Jaguar', shy: 1.3, every: [5, 8], home: 'far', rare: true },
};
export const CLUE_PHOTOS = 3; // different animals to photograph before the clue is earned

export const TRIP_WORDS = {
  where: (square) => `Your clue: look in grid square ${square}.`,
  earn: 'Your clue is a grid square, in two halves. Earn them both!',
  earnFirst: `First half: take photos of ${CLUE_PHOTOS} different animals.`,
  earnSecond: 'Second half: follow the compass trail. Its stone is the yellow spot on your map.',
  halfFound: (n, half) => `${n === 1 ? 'First' : 'Second'} half: ${half}`,
  bridges: 'The orange crosses are broken bridges. Mend one to cross the stream.',
  photos: (n) => `Photos ${n} of ${CLUE_PHOTOS}`,
  look: (square) => `Look in ${square}`,
  part: (a, b) => `Clue ${a} ${b}`,
  camera: 'Tap Creep to move slowly, or animals will run away. Get close, then press the camera at just the right moment.',
  first: (half, letters) => ['You have earned the first half!', `It is ${half}. That tells you how far along the bottom of the map to go.${letters ? '' : ' Along first, then up.'}`],
  second: (half) => ['You dug up the second half!', `It is ${half}. That tells you how far up the side of the map to go.`],
  clue: (square) => ['Your clue is complete!', `Look in grid square ${square}. Tap the map in the corner to find it.`],
  mended: 'The bridge is mended. Across you go!',
  mudHelped: 'Your walking boots kept you out of trouble in the mud!',
  rainHelped: 'Your rain jacket kept you dry!',
  noAnimal: 'No animal in view. Look for one and get closer.',
  fled: (name) => `The ${name.toLowerCase()} was frightened away. Try creeping!`,
  tips: { close: 'Creep closer for another star.', moment: 'Wait for its big moment for another star.' },
  perfect: 'A perfect photo!',
  yours: 'Your photos',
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
