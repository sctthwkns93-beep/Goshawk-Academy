// Fun facts for objects children can look at in the school world (spot field look: 'globe').
// Each line has a stable id so a recorded voice file can replace read aloud later.
// Tapping the same object again shows the next fact. UK spelling, no em dashes.

export const LOOK = {
  // Fossil Falls experiments (spots with look and fx: tapping also plays an animation).
  fish: {
    title: 'The fish tank',
    facts: [
      ['world.fact.fish.1', 'Fish breathe with gills. Water flows over the gills and they take in the oxygen that is dissolved in it.'],
      ['world.fact.fish.2', 'Fish are vertebrates. That means they have a backbone, just like you.'],
      ['world.fact.fish.3', 'Most fish have a swim bladder, a small bag of gas inside them that helps them float at the right depth.'],
      ['world.fact.fish.4', 'Goldfish can see more colours than people can, including some ultraviolet light.'],
    ],
  },
  beakers: {
    title: 'Bubbling beakers',
    facts: [
      ['world.fact.beakers.1', 'Mix bicarbonate of soda with vinegar and it fizzes. The bubbles are carbon dioxide, a new material, so it is an irreversible change.'],
      ['world.fact.beakers.2', 'The bubbles in a fizzy drink are carbon dioxide gas that was dissolved in the liquid.'],
      ['world.fact.beakers.3', 'Beakers have lines on the side to measure how much liquid is inside, in millilitres.'],
      ['world.fact.beakers.4', 'Scientists wear goggles in the lab to keep their eyes safe from splashes.'],
    ],
  },
  globe: {
    title: 'The globe',
    facts: [
      ['world.fact.globe.1', 'The Earth is about 40,000 km all the way round the middle.'],
      ['world.fact.globe.2', 'About 7 out of every 10 parts of the Earth\'s surface are covered by water.'],
      ['world.fact.globe.3', 'There are 7 continents and 5 oceans on Earth.'],
      ['world.fact.globe.4', 'The Earth takes about 365 and a quarter days to go round the Sun. The extra quarters make a leap year every 4 years.'],
    ],
  },
  clock: {
    title: 'The class clock',
    facts: [
      ['world.fact.clock.1', 'This clock shows the real time. Can you read it?'],
      ['world.fact.clock.2', 'There are 60 seconds in a minute and 60 minutes in an hour, so there are 3,600 seconds in an hour.'],
      ['world.fact.clock.3', 'There are 86,400 seconds in one day.'],
      ['world.fact.clock.4', 'The minute hand turns a right angle, a quarter turn, every 15 minutes.'],
    ],
  },
  abacus: {
    title: 'The abacus',
    facts: [
      ['world.fact.abacus.1', 'People have used counting frames like this for thousands of years.'],
      ['world.fact.abacus.2', 'Each row of beads can stand for ones, tens or hundreds, just like place value.'],
      ['world.fact.abacus.3', 'Long before calculators, people added and took away by sliding beads.'],
    ],
  },
  cubes: {
    title: 'Counting cubes',
    facts: [
      ['world.fact.cubes.1', 'A cube has 6 faces, 12 edges and 8 vertices.'],
      ['world.fact.cubes.2', '10 cubes make a ten. 10 tens make a hundred. That is place value!'],
      ['world.fact.cubes.3', 'Stack 27 small cubes in 3 layers of 3 by 3 and you make one big cube.'],
    ],
  },
  books: {
    title: 'The bookshelf',
    facts: [
      ['world.fact.books.1', 'The equals sign was invented by a Welsh maths teacher, Robert Recorde, in 1557.'],
      ['world.fact.books.2', 'A googol is 1 followed by 100 zeros.'],
      ['world.fact.books.3', 'Zero was first used as a number in India, about 1,400 years ago.'],
    ],
  },
  teacher: {
    title: 'The teacher\'s desk',
    facts: [
      ['world.fact.teacher.1', 'Tip: if you get stuck, draw a picture of the problem.'],
      ['world.fact.teacher.2', 'Tip: check by doing the opposite. If 6 × 4 = 24, then 24 ÷ 4 should be 6.'],
      ['world.fact.teacher.3', 'Mistakes help your brain grow. Every wrong answer is a chance to learn.'],
    ],
  },
};
