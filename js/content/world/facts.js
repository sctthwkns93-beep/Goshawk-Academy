// Fun facts for objects children can look at in the school world (spot field look: 'globe').
// Each line has a stable id so a recorded voice file can replace read aloud later.
// Tapping the same object again shows the next fact. UK spelling, no em dashes.

export const LOOK = {
  // The trophy room.
  statue: {
    title: 'The golden goshawk',
    facts: [
      ['world.fact.statue.1', 'A goshawk can weave between trees at top speed. Its short, wide wings and long tail help it steer.'],
      ['world.fact.statue.2', 'Goshawks have bright orange or red eyes. Young goshawks have yellow eyes, which darken as they grow up.'],
      ['world.fact.statue.3', 'A female goshawk is bigger than a male, sometimes almost twice as heavy.'],
      ['world.fact.statue.4', 'Goshawks build big nests of sticks high in tall trees, and often use the same nest year after year.'],
    ],
  },
  musicbox: {
    title: 'The music box',
    facts: [
      ['world.fact.musicbox.1', 'A fanfare is a short, loud tune, usually played on trumpets, to celebrate something special. Ta-da!'],
      ['world.fact.musicbox.2', 'Inside a music box, a turning drum covered in tiny pins plucks a row of thin metal teeth to play the tune.'],
      ['world.fact.musicbox.3', 'The very first music boxes were made in Switzerland more than 200 years ago.'],
      ['world.fact.musicbox.4', 'The highest note this music box plays is called top C. It is eight notes above the first note of the fanfare.'],
    ],
  },
  // Verbshire, the English library (spots with look and fx).
  letters: {
    title: 'Magnetic letters',
    facts: [
      ['world.fact.letters.1', 'Kerfuffle means a fuss or a commotion. There was a big kerfuffle when the class hamster escaped!'],
      ['world.fact.letters.2', 'Flabbergasted means completely amazed. I was flabbergasted when my brother tidied his room.'],
      ['world.fact.letters.3', 'Hullabaloo means lots of noise and excitement. The crowd made a hullabaloo when the goal went in.'],
      ['world.fact.letters.4', 'Collywobbles are a nervous, fluttery feeling in your tummy. I had the collywobbles before the swimming gala.'],
      ['world.fact.letters.5', 'To lollygag means to dawdle and waste time. Stop lollygagging and put your shoes on!'],
      ['world.fact.letters.6', 'Discombobulated means confused and in a muddle. The maze left me completely discombobulated.'],
      ['world.fact.letters.7', 'Gobbledygook is talk that sounds clever but makes no sense. The robot\'s instructions were pure gobbledygook.'],
      ['world.fact.letters.8', 'To skedaddle means to run away quickly. The cat skedaddled when the dog barked.'],
    ],
  },
  book: {
    title: 'The flying book',
    facts: [
      ['world.fact.book.1', 'The word library comes from liber, the Latin word for book.'],
      ['world.fact.book.2', 'The oldest printed book with a date in it is the Diamond Sutra. It was printed in China in the year 868.'],
      ['world.fact.book.3', 'Around 1450, Johannes Gutenberg built a printing press in Germany. Books could then be made far faster than copying them by hand.'],
      ['world.fact.book.4', 'The British Library in London holds more than 150 million items, including books, maps and newspapers.'],
      ['world.fact.book.5', 'Someone who loves books can be called a bibliophile.'],
      ['world.fact.book.6', 'World Book Day in the UK is usually on the first Thursday in March. Lots of children dress up as their favourite characters.'],
    ],
  },
  typewriter: {
    title: 'The giant typewriter',
    facts: [
      ['world.fact.typewriter.1', 'Seven slippery snails slid slowly sideways. Words that start with the same sound like this are called alliteration.'],
      ['world.fact.typewriter.2', 'The grumpy giraffe wore purple wellies to the disco. Grumpy and purple are adjectives: they describe nouns.'],
      ['world.fact.typewriter.3', 'Splat! Crash! Boing! The jelly bounced off the ceiling. Words that sound like their meaning are called onomatopoeia.'],
      ['world.fact.typewriter.4', 'My pet dragon sneezed and toasted all my homework. It was a very good excuse, but nobody believed it.'],
      ['world.fact.typewriter.5', 'Quickly and quietly, the hedgehog tiptoed past the sleeping lion. Quickly and quietly are adverbs: they tell you how it moved.'],
      ['world.fact.typewriter.6', 'The quick brown fox jumps over the lazy dog. This sentence uses every letter of the alphabet!'],
      ['world.fact.typewriter.7', 'Gran knitted a scarf so long that it reached the bus stop.'],
    ],
  },
  bookcase: {
    title: 'The restless bookcase',
    facts: [
      ['world.fact.bookcase.1', 'Roald Dahl wrote his stories in a little hut at the bottom of his garden, sitting in an old armchair with a board on his lap.'],
      ['world.fact.bookcase.2', 'Lewis Carroll, who wrote Alice\'s Adventures in Wonderland, was really called Charles Dodgson. He taught maths at Oxford University.'],
      ['world.fact.bookcase.3', 'Beatrix Potter\'s story of Peter Rabbit began as a picture letter she sent to a little boy who was ill in bed.'],
      ['world.fact.bookcase.4', 'Dr Seuss wrote Green Eggs and Ham using only 50 different words, to win a bet.'],
      ['world.fact.bookcase.5', 'Winnie-the-Pooh was named after a real black bear called Winnipeg, who lived at London Zoo.'],
      ['world.fact.bookcase.6', 'J.K. Rowling had the idea for Harry Potter on a delayed train from Manchester to London in 1990.'],
      ['world.fact.bookcase.7', 'Michael Morpurgo, who wrote War Horse, was the Children\'s Laureate from 2003 to 2005.'],
    ],
  },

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
