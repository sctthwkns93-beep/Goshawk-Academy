// The Amazon trip's words (project doc app/geography-trips.md). {square} is the mission's grid square.
// Every fact must be approved by Scott before it goes in (list: app/geography-amazon-facts.md).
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
// Five facts for each animal (approved by Scott, 28 Dec 2026). One goes with each photo, in turn.
export const ANIMAL_FACTS = {
  toucan: [
    "A toucan's huge beak is very light. It is made of the same stuff as your fingernails.",
    'A toucan can cool down by letting heat out through its beak.',
    'Its light beak helps it reach fruit on branches too thin to hold its weight.',
    'Toucans make their nests in holes in trees.',
    'Mum and dad toucan take turns to keep their eggs warm.',
  ],
  macaw: [
    'A macaw has two toes pointing forwards and two pointing backwards, to help it grip.',
    'Macaws eat clay from river banks. Scientists think it helps them digest their food.',
    'A pair of macaws usually stays together for many years.',
    'Macaws make their nests in holes in tall trees.',
    'Macaws help the forest by spreading seeds around.',
  ],
  sloth: [
    'All sloths have three toes on each back foot. Two-toed sloths have two on each front foot.',
    'Sloths move so slowly that tiny green plants called algae grow in their fur.',
    'A sloth comes down from its tree only about once a week, to have a poo.',
    'A three-toed sloth can turn its head almost all the way round.',
    'A mother three-toed sloth can give birth while hanging from a branch.',
  ],
  monkey: [
    "A squirrel monkey's tail cannot grip. It uses it to balance.",
    'Squirrel monkeys live together in groups called troops.',
    'They eat mostly fruit and insects.',
    'Squirrel monkeys rub wee on their hands and feet. It leaves a smell for others to follow.',
    'They are busy in the day and sleep in groups at night.',
  ],
  frog: [
    'Many poison dart frogs are tiny, only about 2.5 cm long.',
    'Their poison comes from the small creatures they eat, such as ants.',
    'In zoos they eat different food, so they are not poisonous there.',
    'A parent frog carries its tadpoles to water on its back.',
    'Some tadpoles grow up in tiny pools of water held inside plants.',
  ],
  capybara: [
    'The capybara is the biggest rodent in the world. It is a relative of the guinea pig.',
    'Its partly webbed feet help it to swim.',
    'A capybara can stay under water for up to five minutes.',
    'Its eyes, ears and nose are high on its head, so they can stay above the water.',
    "A capybara's teeth never stop growing.",
  ],
  dolphin: [
    'Pink river dolphins live in rivers and lakes, not in the sea.',
    'Males are often the pinkest. Scientists think scars from rough play and fights add to the colour.',
    'It makes clicks and listens for the echoes to find fish in muddy water.',
    'It has a bendy neck and can turn its head to the side.',
    'When the river floods, it can swim between the trees.',
  ],
  jaguar: [
    'The jaguar is the biggest cat in North and South America.',
    'Only tigers and lions are bigger cats.',
    "A jaguar's spots are called rosettes, and many have a dot in the middle.",
    'Jaguars are very good swimmers.',
    'Every jaguar has its own pattern, a bit like your fingerprint.',
  ],
};
// Facts about the things a child walks past. Each pops up once a trip; its five take turns. Checked against
// reliable sources (list: app/geography-amazon-facts.md).
export const SCENERY_FACTS = {
  lily: { title: 'Giant water lily', facts: [
    'The leaf of a giant water lily can be up to 2 metres across.',
    'Sharp spines under the leaves stop animals eating them.',
    'Air trapped between ridges under the leaf helps it to float.',
    'Its flower is white on the first night and pink on the second.',
    'Beetles visit the flower, and it closes with them inside for the night.',
  ] },
  ants: { title: 'Army ants', facts: [
    'Army ants do not build a nest to stay in. They keep moving.',
    'At night, army ants cling together to make a shelter out of their own bodies.',
    'Army ants can link their bodies together to make a bridge.',
    'Worker army ants can hardly see. They follow each other by smell.',
    'Some birds follow army ants and catch the insects that run away.',
  ] },
  kapok: { title: 'Kapok tree', facts: [
    'A kapok tree can grow more than 50 metres tall.',
    'Its huge roots stick out like walls. They are called buttress roots.',
    'Kapok flowers open at night, and bats visit them.',
    'Kapok seed pods are full of fluffy fibre.',
    'Kapok fluff floats. It was once used to fill life jackets.',
  ] },
  river: { title: 'The Amazon River', facts: [
    'The Amazon carries more water than any other river in the world.',
    'More than 1,000 rivers and streams flow into the Amazon.',
    'The Amazon starts high in the Andes mountains.',
    'The Amazon flows into the Atlantic Ocean.',
    'In the rainy season, the river floods into the forest around it.',
  ] },
};
// Where each of those is noticed: near a picture, near the mission, or where the trip starts. tiles: how near.
export const SCENES = [
  { topic: 'lily', props: ['amz_giant_lily'], tiles: 9 }, { topic: 'ants', props: ['amz_ant_mound'], tiles: 5 },
  { topic: 'kapok', mission: true, tiles: 6 }, { topic: 'river', start: true, tiles: 5 },
];
export const CLUE_PHOTOS = 3; // photos to take before the clue is given: any animals, any stars (Scott)

export const TRIP_WORDS = {
  // The three steps of every trip.
  steps: (mission) => [`Take ${CLUE_PHOTOS} photos of animals to get your clue.`, 'Mend a broken bridge. They are the orange crosses on your map.', `${mission}, then answer 3 questions.`],
  // What can be tapped: the way home, and a bridge that is down.
  spots: { ride: ['Go home in the canoe', 'Canoe'], cross: ['Mend the bridge', 'Broken bridge'], stone: ['Read the compass stone', 'Compass stone'] },
  map: 'Map of the jungle',
  noWay: 'Could not open the way to the jungle. Check the internet connection and try again.',
  wait: 'Marching ants! Wait for a gap, then tap again.',
  photos: (n) => `Photos ${n} of ${CLUE_PHOTOS}`,
  look: (square) => `Look in ${square}`,
  camera: 'Creep up slowly. You get one photo of each animal, then it leaves. Wait for the right moment!',
  // letters: Years 2 and 3, whose square is gold on the map. Older children read the reference themselves.
  clue: (square, letters) => ['You have your clue!', letters ? `Look in square ${square}. It is gold on your map.` : `Look in grid square ${square}. Go along to ${square.slice(0, 2)}, then up to ${square.slice(2)}.`],
  mended: 'The bridge is mended. Across you go!',
  needRope: ['The bridge is broken!', 'You need a rope to mend it. One is buried near the compass stone, the yellow spot on your map.'],
  rope: ['You dug up a rope!', 'Take it to a broken bridge.'],
  noAnimal: 'No animal in view. Look for one and get closer.',
  fled: (name) => `The ${name.toLowerCase()} was frightened away. Try creeping!`,
  tips: { close: 'Next time, creep closer for another star.', moment: 'Next time, wait for its big moment for another star.' },
  perfect: 'A perfect photo!',
  yours: 'Your photos',
  newAnimal: (stars) => `New in your journal! +${stars} stars`,
  better: 'A better one for your journal!',
  coins: (n) => `+${n} coins`,
  earned: (n) => `Coins earned on this trip: ${n}`,
  prize: (stars, coins) => `You earned ${stars ? `${stars} ${stars === 1 ? 'star' : 'stars'} and ` : ''}${coins} coins.`,
  dropped: (n) => (n ? `You dropped ${n} ${n === 1 ? 'coin' : 'coins'} on the way.` : 'You kept all your coins.'),
  go: 'Set off',
  flag: 'Plant the flag',
  // The questions at the mission.
  quizReady: (got, of) => `Answer 3 questions to plant your flag. You need 2 right. ${got ? `You have ${got} of ${of} notes to help you.` : 'You have no notes yet. They are the white paper on your map.'}`,
  quizGo: 'Start',
  passed: (right, of) => ['Well done, explorer!', right ? `You got ${right} out of ${of}. Time to plant your flag!` : 'You got it! Time to plant your flag!'],
  failed: (right, of) => ['Not quite yet', `You got ${right} out of ${of}. You missed a note that would help. Find the white paper on your map, then come back.`],
  failedGo: 'Find the note',
  needNote: 'Find the note you missed first. It is the white paper on your map.',
  noteStep: 'Find the note you missed. It is the white paper on your map.',
  againStep: 'Go back and answer one more question.',
  // The explorer's notes.
  notesTip: 'Pick up the 3 white notes on the way. They will help with the questions.',
  notes: (got, of) => `Notes ${got} of ${of}`,
  notesTitle: 'Your notes',
  noNotes: 'You have no notes yet. Look for the white paper on your map.',
  noteTaken: 'It is in your Notes now. It will help with the questions.',
  noteHelps: 'This is the one you need! Now go back and answer one more question.',
  noteMore: 'Keep looking for the other white paper on your map.',
  noteAgain: (right, of) => `You got ${right} out of ${of}. Read this note again, then answer one more question.`,
  noteLabel: 'Find the note',
  againLabel: 'Now go back',
  stay: 'Keep exploring',
  home: 'Go home',
  done: ['Mission complete!', 'Your flag is flying over the Amazon.'],
  canoe: ['Your canoe', 'Paddle back to the Old Geography Room? The jungle will be different next time you come.'],
  out: ['You have run out of supplies', 'You paddle safely home for a rest and some dinner. A new trip is ready whenever you are.'],
  mud: 'Squelch! The mud slows you down.',
  mudHelped: 'Your walking boots are great in the mud!',
  ants: 'Ouch! You stepped on the marching ants. You lost a supply.',
  antsSaved: 'Marching ants! Your first aid kit saved your supply.',
  kitSaved: 'Your first aid kit saved your supply.',
  paws: 'The paw prints are animals, seen with your binoculars.',
  rain: 'Rain! You are soaked, and it slows you down.',
  rainHelped: 'Rain! Your jacket keeps you dry.',
  supply: 'You found a supply!',
  full: 'Your bag is full. Come back if you need this.',
};

// Grid squares. Years 2 and 3 have a letter and a number (C4). Years 4 and up have four figure grid
// references, as on an Ordnance Survey map: the number along the bottom first, then up the side.
export const usesLetters = (year) => Number(year) < 4;
export function squareName(grid, sx, sy) { // sx from the left, sy from the bottom, both from 0
  return grid.letters ? `${'ABCDEFGHIJ'[sx]}${sy + 1}` : `${grid.east + sx}${grid.north + sy}`;
}
