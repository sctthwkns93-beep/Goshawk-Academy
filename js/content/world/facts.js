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
  volcano: {
    title: 'The volcano',
    facts: [
      ['world.fact.volcano.1', 'A volcano is an opening in the Earth\'s crust where hot melted rock, called magma, comes up from deep underground.'],
      ['world.fact.volcano.2', 'Melted rock that comes out of a volcano is called lava. It can be hotter than 1,000 °C.'],
      ['world.fact.volcano.3', 'When lava cools down it turns into solid rock. That is a change of state, from liquid to solid.'],
      ['world.fact.volcano.4', 'Mount Vesuvius in Italy erupted almost 2,000 years ago and buried the town of Pompeii in ash.'],
    ],
  },
  magnets: {
    title: 'The magnet',
    facts: [
      ['world.fact.magnets.1', 'Magnets attract things made of iron or steel, like these paperclips. Most other metals, like aluminium and copper, are not magnetic.'],
      ['world.fact.magnets.2', 'Every magnet has a north pole and a south pole. Opposite poles attract and the same poles repel.'],
      ['world.fact.magnets.3', 'A magnet can pull without touching. Its force even works through paper.'],
      ['world.fact.magnets.4', 'The Earth acts like a giant magnet. That is why a compass needle points north.'],
    ],
  },
  telescope: {
    title: 'Through the telescope',
    facts: [
      ['world.fact.telescope.1', 'The Moon goes round the Earth about once every 27 days. It does not make its own light. It reflects light from the Sun.', 'moon'],
      ['world.fact.telescope.2', 'Saturn is the sixth planet from the Sun. Its rings are made of billions of pieces of ice and rock.', 'saturn'],
      ['world.fact.telescope.3', 'The round craters on the Moon were made by rocks from space crashing into it.', 'moon'],
      ['world.fact.telescope.4', 'Galileo was one of the first people to study the sky with a telescope, over 400 years ago. He saw that Saturn looked strange, because of its rings.', 'saturn'],
    ],
  },
  plant: {
    title: 'The plant growing machine',
    facts: [
      ['world.fact.plant.1', 'Plants need light, water, air, nutrients from the soil and room to grow well.'],
      ['world.fact.plant.2', 'When a seed starts to grow into a seedling, it is called germination.'],
      ['world.fact.plant.3', 'Plants make their own food in their leaves, using sunlight.'],
      ['world.fact.plant.4', 'Flowers make seeds. Insects like bees carry pollen from one flower to another.'],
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

// Small pictures shown on a fact card (third field of a fact line).
export const FACT_PICS = {
  moon: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#1d1b2a"/><circle cx="28" cy="28" r="20" fill="#d9d6cc" stroke="#2b2230" stroke-width="2"/><circle cx="21" cy="22" r="4" fill="#b9b4a6"/><circle cx="33" cy="33" r="5" fill="#b9b4a6"/><circle cx="34" cy="20" r="2.5" fill="#b9b4a6"/><circle cx="22" cy="35" r="2" fill="#b9b4a6"/></svg>',
  saturn: '<svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" fill="#1d1b2a"/><ellipse cx="28" cy="29" rx="24" ry="7" fill="none" stroke="#e8d29a" stroke-width="3"/><circle cx="28" cy="28" r="12" fill="#e8b25a" stroke="#2b2230" stroke-width="2"/><path d="M17 25h22M16.5 30h23" stroke="#c98d3a" stroke-width="2"/><path d="M5 31a24 7 0 0 0 46 0" fill="none" stroke="#e8d29a" stroke-width="3"/><circle cx="10" cy="12" r="1" fill="#fff"/><circle cx="46" cy="44" r="1" fill="#fff"/></svg>',
};
